(() => {
  const $ = (id) => document.getElementById(id);
  const status = $("mapStatus");
  const picker = $("mapFile");
  const canvas = $("renderCanvas");
  const B = window.THREE;
  let renderer, scene, camera, town, player, keys = new Set(), frame = 0;

  const say = (s) => { status.textContent = s; };
  const start = async (file) => {
    say("Đang giải nén Undella Town...");
    try {
      const zip = await JSZip.loadAsync(file);
      const daeName = Object.keys(zip.files).find(n => !zip.files[n].dir && n.toLowerCase().endsWith(".dae"));
      if (!daeName) throw new Error("Không tìm thấy file DAE trong ZIP.");
      const root = daeName.slice(0, daeName.lastIndexOf("/") + 1);
      const blobs = new Map();
      await Promise.all(Object.keys(zip.files).filter(n => !zip.files[n].dir && /\.(png|jpe?g|webp)$/i.test(n)).map(async n => {
        const ext = n.split(".").pop().toLowerCase();
        const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "webp" ? "image/webp" : "image/png";
        blobs.set(n, URL.createObjectURL(new Blob([await zip.files[n].async("uint8array")], {type:mime})));
      }));
      const manager = new B.LoadingManager();
      manager.setURLModifier(url => {
        const clean = decodeURIComponent(url.split(/[?#]/)[0]).replace(/\\/g,"/");
        const candidates = [clean, root + clean, clean.replace(/^\.\//,"")];
        let found = candidates.find(x => blobs.has(x));
        if (!found) {
          const base = clean.split("/").pop();
          found = [...blobs.keys()].find(x => x.split("/").pop() === base);
        }
        return found ? blobs.get(found) : url;
      });
      say("Đang nạp mô hình và texture...");
      const loader = new B.ColladaLoader(manager);
      const data = await new Promise((resolve,reject) => loader.load(URL.createObjectURL(new Blob([zip.files[daeName].async ? "" : ""])), resolve, undefined, reject));
    } catch(e) {
      console.error(e);
      say("Chưa nạp được map: " + e.message);
    }
  };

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
      town.rotation.x=-Math.PI/2;
      town.updateMatrixWorld(true);
      const box=new B.Box3().setFromObject(town);
      const size=box.getSize(new B.Vector3()), center=box.getCenter(new B.Vector3());
      town.position.sub(center);
      town.position.y -= box.min.y;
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

      const span=Math.max(size.x,size.z);
      camera.position.set(span*.78,span*.9,span*.95);
      camera.near=.1;camera.far=span*10;camera.lookAt(0,0,0);camera.updateProjectionMatrix();
      player=new B.Mesh(new B.CapsuleGeometry(Math.max(.35,span*.008),Math.max(.45,span*.012),4,8),new B.MeshStandardMaterial({color:"#2f6b91"}));
      player.position.set(0,Math.max(.5,span*.008),0);scene.add(player);
      say("Map Undella đã nạp. Dùng WASD / phím mũi tên để di chuyển. " + (blueMeshes.length?"Research Centre đã được đổi màu.":""));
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
    camera=new B.PerspectiveCamera(42,innerWidth/innerHeight,.1,10000);
    window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
    window.addEventListener("keydown",e=>keys.add(e.key.toLowerCase()));
    window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
    picker.addEventListener("change",e=>{if(e.target.files[0])loadZip(e.target.files[0]);});
    $("mapPickButton").addEventListener("click",()=>picker.click());
  }
  function animate(){
    frame=requestAnimationFrame(animate);
    if(player){
      const step= Math.max(0.08, Math.min(0.35, camera.position.length()*.0018));
      if(keys.has("w")||keys.has("arrowup"))player.position.z-=step;
      if(keys.has("s")||keys.has("arrowdown"))player.position.z+=step;
      if(keys.has("a")||keys.has("arrowleft"))player.position.x-=step;
      if(keys.has("d")||keys.has("arrowright"))player.position.x+=step;
      const desired=new B.Vector3(player.position.x+camera.position.x*.0,camera.position.y,player.position.z+camera.position.z);
      camera.position.lerp(desired,.025);camera.lookAt(player.position.x,0,player.position.z);
    }
    renderer.render(scene,camera);
  }
  init();
})();
