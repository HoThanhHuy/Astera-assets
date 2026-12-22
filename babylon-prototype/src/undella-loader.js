(() => {
  const $ = (id) => document.getElementById(id);
  const status = $("mapStatus");
  const picker = $("mapFile");
  const canvas = $("renderCanvas");
  const B = window.THREE;
  let renderer, scene, camera, town, player, keys = new Set(), frame = 0, mapBounds = null;

  const say = (s) => { status.textContent = s; };


  // BW2-style fixed-angle perspective camera that follows the player.
  let cameraDistance = 24;
  const cameraOffset = new B.Vector3(0, 0, 1);

  function setupFollowCamera(bounds) {
    mapBounds = bounds.clone();
    const size = bounds.getSize(new B.Vector3());
    const span = Math.max(size.x, size.z, 1);
    cameraDistance = Math.max(12, span * 0.34);
    cameraOffset.set(0, cameraDistance * 0.72, cameraDistance * 0.9);
    camera = new B.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, span * 10);
    camera.position.copy(player.position).add(cameraOffset);
    camera.lookAt(player.position.x, player.position.y, player.position.z);
    camera.updateProjectionMatrix();
  }

  // ColladaLoader needs the DAE text; keep texture paths virtualized through LoadingManager.
  async function loadZip(file) {
    try {
      say("Đang giải nén Undella Town...");
      const zip = await JSZip.loadAsync(file);
      const daeName = Object.keys(zip.files).find(n => !zip.files[n].dir && n.toLowerCase().endsWith(".dae"));
      if (!daeName) throw new Error("ZIP không có file .dae");
      const root = daeName.slice(0, daeName.lastIndexOf("/") + 1);
      const blobs = new Map();
      await Promise.all(Object.keys(zip.files).filter(n => !zip.files[n].dir && /\.(png|jpe?g|webp)$/i.test(n)).map(async n => {
        const ext=n.split(".").pop().toLowerCase(), mime=ext==="jpg"||ext==="jpeg"?"image/jpeg":ext==="webp"?"image/webp":"image/png";
        blobs.set(n, URL.createObjectURL(new Blob([await zip.files[n].async("uint8array")],{type:mime})));
      }));
      const manager = new B.LoadingManager();
      manager.setURLModifier(url => {
        const clean=decodeURIComponent(url.split(/[?#]/)[0]).replace(/\\/g,"/");
        let found=[clean,root+clean,clean.replace(/^\.\//,"")].find(x=>blobs.has(x));
        if(!found){const base=clean.split("/").pop();found=[...blobs.keys()].find(x=>x.split("/").pop()===base);}
        return found?blobs.get(found):url;
      });
      say("Đang dựng cảnh 3D...");
      const daeText=await zip.files[daeName].async("text");
      const loader=new B.ColladaLoader(manager);
      const collada=loader.parse(daeText,"");
      town=collada.scene;

      // Claude's renderer draws both sides of every triangle (WebGL's default
      // when face-culling is not enabled). Three.js normally culls back faces.
      // Some BW2/Collada ground sections have inconsistent winding, which can
      // make one half of a large floor disappear. Match Claude's two-sided draw.
      let meshCount=0, materialCount=0;
      town.traverse(o=>{
        if(!o.isMesh)return;
        meshCount++;
        const mats=Array.isArray(o.material)?o.material:[o.material];
        mats.forEach(m=>{
          if(!m)return;
          materialCount++;
          m.side=B.DoubleSide;
          m.needsUpdate=true;
        });
      });
      town.updateMatrixWorld(true);
      const box=new B.Box3().setFromObject(town);
      const size=box.getSize(new B.Vector3()), center=box.getCenter(new B.Vector3());
      town.position.sub(center);
      town.position.y -= (box.min.y-center.y);
      town.scale.setScalar(1);
      scene.add(town);

      // Identify blue building materials and restyle them as a research facility.
      const blueMeshes=[];
      town.traverse(o=>{
        if(!o.isMesh)return;
        const mats=Array.isArray(o.material)?o.material:[o.material];
        const blue=mats.some(m=>m&&m.color&&m.color.b>m.color.r*1.18&&m.color.b>m.color.g*1.03&&m.color.b>.22);
        const b=new B.Box3().setFromObject(o), s=b.getSize(new B.Vector3());
        if(blue&&s.x<45&&s.z<45&&s.y<30) blueMeshes.push(o);
      });
      if(blueMeshes.length){
        blueMeshes.forEach(o=>{
          const mats=Array.isArray(o.material)?o.material:[o.material];
          mats.forEach(m=>{
            if(m&&m.color&&m.color.b>m.color.r*1.18&&m.color.b>m.color.g*1.03){
              m.color.set("#e9e4d6");
              if(m.emissive)m.emissive.set("#17130c");
              m.needsUpdate=true;
            }
          });
        });
        const targetBox=new B.Box3();
        blueMeshes.forEach(o=>targetBox.expandByObject(o));
        const c=targetBox.getCenter(new B.Vector3()), s=targetBox.getSize(new B.Vector3());
        const signCanvas=document.createElement("canvas"); signCanvas.width=1024; signCanvas.height=256;
        const ctx=signCanvas.getContext("2d");
        ctx.fillStyle="#f6edda";ctx.fillRect(0,0,1024,256);
        ctx.strokeStyle="#8c4b3c";ctx.lineWidth=18;ctx.strokeRect(12,12,1000,232);
        ctx.fillStyle="#294d60";ctx.font="bold 78px Georgia";ctx.textAlign="center";
        ctx.fillText("POKÉMON RESEARCH CENTRE",512,155);
        const tex=new B.CanvasTexture(signCanvas);
        const sign=new B.Mesh(new B.PlaneGeometry(Math.max(4,Math.min(s.x*.8,15)),Math.max(1.2,Math.min(s.y*.25,3))),new B.MeshBasicMaterial({map:tex,side:B.DoubleSide}));
        sign.position.set(c.x,targetBox.max.y-s.y*.25,targetBox.max.z+.08);
        scene.add(sign);
        say("Đã nhận diện " + blueMeshes.length + " phần mesh xanh; đã đổi diện mạo thành Research Centre.");
      } else {
        say("Đã nạp map. Chưa tự nhận diện được tòa nhà xanh; cần chỉnh thủ công sau khi xem cảnh.");
      }

      const span=Math.max(size.x,size.y,size.z);
      // Three.js r128 does not include CapsuleGeometry; build a capsule from
      // a cylinder and two spheres so the placeholder works with this CDN version.
      const playerMat=new B.MeshStandardMaterial({color:"#2f6b91"});
      const pr=Math.max(.28,span*.006);
      const ph=Math.max(.9,span*.018);
      player=new B.Group();
      const torso=new B.Mesh(new B.CylinderGeometry(pr,pr,ph,12),playerMat);
      player.add(torso);
      const capGeo=new B.SphereGeometry(pr,12,8);
      const capTop=new B.Mesh(capGeo,playerMat);capTop.position.y=ph/2;player.add(capTop);
      const capBottom=new B.Mesh(capGeo,playerMat);capBottom.position.y=-ph/2;player.add(capBottom);
      player.position.set(0,Math.max(.5,span*.008),0);scene.add(player);
      setupFollowCamera(new B.Box3().setFromObject(town));
      say("Map Undella đã nạp ("+meshCount+" mesh, "+materialCount+" vật liệu). Dùng WASD / phím mũi tên để di chuyển. " + (blueMeshes.length?"Research Centre đã được đổi màu.":""));
      $("mapPicker").style.display="none";
      if(!frame) animate();
      window._asteraTextureUrls=[...blobs.values()];
    } catch(e) {
      console.error(e);
      say("Lỗi nạp map: "+e.message+" — thử kiểm tra ZIP Undella Town.");
    }
  }

  function init() {
    renderer=new B.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(innerWidth,innerHeight);
    renderer.outputEncoding=B.sRGBEncoding;
    scene=new B.Scene();scene.background=new B.Color("#9bcbd0");
    scene.add(new B.HemisphereLight(0xffffff,0x758c6c,1.5));
    const sun=new B.DirectionalLight(0xffffff,1.2);sun.position.set(100,180,80);scene.add(sun);
    camera=new B.PerspectiveCamera(38,innerWidth/innerHeight,.1,10000);
    window.addEventListener("resize",()=>{
      renderer.setSize(innerWidth,innerHeight);
      if(camera){
        camera.aspect=innerWidth/Math.max(1,innerHeight);
        camera.updateProjectionMatrix();
      }
    });
    window.addEventListener("keydown",e=>keys.add(e.key.toLowerCase()));
    window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
    picker.addEventListener("change",e=>{if(e.target.files[0])loadZip(e.target.files[0]);});
    $("mapPickButton").addEventListener("click",()=>picker.click());
  }
  function animate(){
    frame=requestAnimationFrame(animate);
    if(player){
      const step= Math.max(0.08, Math.min(0.35, cameraDistance*.012));
      if(keys.has("w")||keys.has("arrowup"))player.position.z-=step;
      if(keys.has("s")||keys.has("arrowdown"))player.position.z+=step;
      if(keys.has("a")||keys.has("arrowleft"))player.position.x-=step;
      if(keys.has("d")||keys.has("arrowright"))player.position.x+=step;
      const desired=player.position.clone().add(cameraOffset);
      camera.position.lerp(desired,0.12);
      camera.lookAt(player.position.x,player.position.y,player.position.z);
    }
    renderer.render(scene,camera);
  }
  init();
})();
