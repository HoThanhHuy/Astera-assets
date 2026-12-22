(() => {
  "use strict";
  // Astera / Newark — original GBA-era top-down pixel-art prototype.
  // Rendering is a native 2D tilemap; no 3D meshes, Collada, or WebGL.
  const canvas=document.getElementById("renderCanvas");
  const ctx=canvas.getContext("2d",{alpha:false});
  const hud=document.getElementById("hud");
  const help=document.getElementById("help");
  const T=16, W=48, H=36, VIEW_W=30, VIEW_H=20;
  const tiles=Array.from({length:H},()=>Array(W).fill("grass"));
  const solid=Array.from({length:H},()=>Array(W).fill(false));
  const buildings=[];
  let px=23.5, py=26.5, facing="down", moving=false, last=0;
  const keys=new Set();
  const palette={grass:"#68a85a",grass2:"#73b761",darkgrass:"#4e914b",sand:"#e8d19a",water:"#4d9eb4",water2:"#62b2c0",deep:"#347d9b",path:"#c5ad7a",wood:"#9a6847"};
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function tile(x,y,v){if(x>=0&&y>=0&&x<W&&y<H)tiles[y][x]=v;}
  function block(x,y,w,h){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(xx>=0&&yy>=0&&xx<W&&yy<H)solid[yy][xx]=true;}
  function building(x,y,w,h,roof,kind="house"){
    buildings.push({x,y,w,h,roof,kind});block(x,y,w,h);
  }
  // Coastal outline: sea to the east and south, with a curved sandy shore.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(x>=40 || y>=31 || (x>36&&y>25))tile(x,y,"water");
    if(x>=39&&y>=28)tile(x,y,"deep");
  }
  for(let y=0;y<H;y++){
    const edge= y<19?38 : y<25?37 : y<30?36:35;
    for(let x=edge;x<40;x++)tile(x,y,"sand");
  }
  for(let x=0;x<W;x++)for(let y=0;y<H;y++){
    if(y>=29&&x<37)tile(x,y,"sand");
  }
  // North road is the only land exit.
  for(let x=21;x<=26;x++)for(let y=0;y<13;y++)tile(x,y,"path");
  for(let y=12;y<=27;y++)for(let x=22;x<=25;x++)tile(x,y,"path");
  // Town square and branching footpaths.
  for(let y=14;y<=28;y++)for(let x=7;x<=35;x++)if(y===20||y===27||x===13||x===30)tile(x,y,"path");
  for(let x=15;x<=31;x++)tile(x,16,"path");
  // Beach approach and pier.
  for(let y=26;y<=30;y++)for(let x=31;x<=37;x++)tile(x,y,"sand");
  for(let x=35;x<=43;x++)for(let y=28;y<=29;y++)tile(x,y,"wood");
  for(let x=42;x<=45;x++)for(let y=27;y<=30;y++)tile(x,y,"wood");
  // Houses: 14 homes plus the research centre (15 buildings total).
  building(7,7,5,4,"#bd7652"); building(14,5,5,4,"#c78b55");
  building(29,6,5,4,"#b96d55"); building(34,12,4,4,"#c58b54");
  building(5,15,5,4,"#b96d55"); building(14,11,5,4,"#c58b54");
  building(28,12,5,4,"#bd7652"); building(7,23,5,4,"#c58b54");
  building(15,23,5,4,"#b96d55"); building(28,22,5,4,"#c78b55");
  building(33,18,4,4,"#bd7652"); building(5,28,5,3,"#c58b54");
  building(20,29,5,3,"#b96d55"); building(28,28,5,3,"#c78b55");
  building(17,16,8,5,"#e7e2d3","lab");
  // Decorative palms, shrubs, flowers and rocks.
  const palms=[[37,5],[37,9],[3,9],[11,5],[33,25],[4,21],[26,5],[9,31],[32,31]];
  const rocks=[[39,17],[38,22],[34,30],[41,25]];
  const shrubs=[[11,10],[25,8],[4,13],[32,10],[11,19],[26,19],[4,26],[25,27],[37,14],[30,31]];
  const camera={x:0,y:0};
  function drawTile(tx,ty,x,y){
    const t=tiles[ty]?.[tx]||"grass";
    const colors={grass:palette.grass,grass2:palette.grass2,darkgrass:palette.darkgrass,sand:palette.sand,water:palette.water,deep:palette.deep,path:palette.path,wood:palette.wood};
    rect(x,y,T,T,colors[t]||palette.grass);
    if(t==="grass"&&((tx*7+ty*11)%5===0)){rect(x+3,y+5,2,2,palette.grass2);rect(x+11,y+11,2,2,palette.darkgrass);}
    if(t==="sand"&&((tx+ty*3)%4===0)){rect(x+4,y+4,2,1,"#f3dfb2");rect(x+11,y+12,2,1,"#d9bd83");}
    if(t==="water"){
      const wave=(tx*3+ty*5)%7;
      rect(x+2+wave,y+5,5,1,"#91d3d2");rect(x+8-wave/2,y+12,4,1,"#347f9e");
      if((tx+ty)%5===0)rect(x+7,y+2,3,1,"#b0e0d7");
    }
    if(t==="path"){rect(x,y+2,T,1,"#d4bd8e");if((tx+ty)%3===0)rect(x+5,y+9,2,1,"#b39a6d");}
    if(t==="wood"){rect(x,y+3,T,1,"#c18b60");rect(x,y+11,T,1,"#805638");}
  }
  function drawBuilding(b){
    const x=b.x*T-camera.x,y=b.y*T-camera.y,w=b.w*T,h=b.h*T;
    // Drop shadow, walls, roof ridge, door and windows.
    rect(x+3,y+5,w,h,"#47724b");
    rect(x+2,y+2,w-4,h-3,b.kind==="lab"?"#ded8c5":"#e5d3ad");
    rect(x,y,w,Math.max(13,h*.36),b.roof);
    rect(x+2,y+2,w-4,3,b.kind==="lab"?"#f2eee0":"#d89b70");
    rect(x+w/2-5,y+h-12,10,12,"#76513b");
    rect(x+w/2-1,y+h-7,2,2,"#e7c56b");
    rect(x+5,y+h*.48,7,6,"#77b7c0");rect(x+w-12,y+h*.48,7,6,"#77b7c0");
    rect(x+4,y+h*.48,9,1,"#f0e9d5");rect(x+w-13,y+h*.48,9,1,"#f0e9d5");
    if(b.kind==="lab"){
      rect(x+8,y-5,w-16,6,"#f3eee0");
      rect(x+10,y-4,w-20,2,"#8b5e48");
      rect(x+w/2-4,y+h-13,8,13,"#557f91");
      rect(x+8,y+7,w-16,2,"#fff8e7");
      rect(x+w/2-42,y-19,84,10,"#f6f0dc");rect(x+w/2-42,y-19,84,1,"#8e5544");
      ctx.fillStyle="#294d60";ctx.font="bold 5px monospace";ctx.textAlign="center";
      ctx.fillText("POKEMON LAB",x+w/2,y-12);
    }
  }
  function drawDecor(){
    palms.forEach(([tx,ty])=>{let x=tx*T-camera.x,y=ty*T-camera.y;rect(x+6,y+5,4,9,"#79563a");rect(x+1,y+1,13,6,"#267b50");rect(x+3,y-2,8,5,"#39965b");rect(x+5,y+3,2,2,"#70b75a");});
    shrubs.forEach(([tx,ty])=>{let x=tx*T-camera.x,y=ty*T-camera.y;rect(x+3,y+7,10,5,"#397c45");rect(x+5,y+4,7,6,"#4f994e");rect(x+7,y+5,2,2,"#8bc86b");});
    rocks.forEach(([tx,ty])=>{let x=tx*T-camera.x,y=ty*T-camera.y;rect(x+3,y+7,10,6,"#9c9d8c");rect(x+5,y+5,6,3,"#c4c2aa");});
  }
  function drawPlayer(){
    const x=Math.round(px*T-camera.x),y=Math.round(py*T-camera.y);
    // Emerald-era compact overworld trainer sprite, drawn with crisp pixel clusters.
    rect(x-5,y+8,10,3,"#47764b");
    rect(x-4,y-7,8,8,"#f0c69b");rect(x-5,y-9,10,4,"#27394c");
    rect(x-6,y-11,12,4,"#d64e42");rect(x-5,y-13,10,3,"#d64e42");
    rect(x-4,y-1,8,8,"#315f9b");rect(x-5,y+6,4,4,"#273b5b");rect(x+1,y+6,4,4,"#273b5b");
    if(facing==="left")rect(x-5,y-4,2,2,"#263a4c");
    else if(facing==="right")rect(x+3,y-4,2,2,"#263a4c");
    else {rect(x-3,y-4,2,2,"#263a4c");rect(x+2,y-4,2,2,"#263a4c");}
  }
  function canMove(nx,ny){
    const tx=Math.floor(nx),ty=Math.floor(ny);
    if(tx<0||ty<0||tx>=W||ty>=H)return false;
    if(solid[ty][tx])return false;
    for(const b of buildings)if(nx>b.x-.25&&nx<b.x+b.w+.25&&ny>b.y-.25&&ny<b.y+b.h+.25)return false;
    return true;
  }
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.floor(innerWidth*dpr));canvas.height=Math.max(1,Math.floor(innerHeight*dpr));
    canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";
    ctx.imageSmoothingEnabled=false;
  }
  function render(){
    const vw=Math.min(VIEW_W,W),vh=Math.min(VIEW_H,H);
    camera.x=Math.max(0,Math.min(W*T-vw*T,px*T-vw*T/2));
    camera.y=Math.max(0,Math.min(H*T-vh*T,py*T-vh*T/2));
    const scale=Math.max(1,Math.floor(Math.min(canvas.width/(vw*T),canvas.height/(vh*T))));
    const outW=vw*T*scale,outH=vh*T*scale,ox=Math.floor((canvas.width-outW)/2),oy=Math.floor((canvas.height-outH)/2);
    ctx.fillStyle="#1d5367";ctx.fillRect(0,0,canvas.width,canvas.height);
    const old=ctx.getTransform();ctx.setTransform(scale,0,0,scale,ox,oy);
    const sx=Math.floor(camera.x/T),sy=Math.floor(camera.y/T);
    for(let y=sy;y<sy+vh+1;y++)for(let x=sx;x<sx+vw+1;x++)drawTile(x,y,x*T-camera.x,y*T-camera.y);
    drawDecor();
    buildings.slice().sort((a,b)=>a.y-b.y).forEach(drawBuilding);
    drawPlayer();
    // Small destination marker at the north road edge.
    rect(23*T-camera.x,2*T-camera.y,2,5,"#fff1a6");
    ctx.setTransform(old);
    ctx.fillStyle="#fff8e8";ctx.font="bold 12px monospace";ctx.textAlign="left";
    ctx.fillText("NEWARK",16,canvas.height-18);
  }
  function loop(t){
    const dt=Math.min(.05,(t-last)/1000||0);last=t;
    let dx=0,dy=0;
    if(keys.has("w")||keys.has("arrowup"))dy--;
    if(keys.has("s")||keys.has("arrowdown"))dy++;
    if(keys.has("a")||keys.has("arrowleft"))dx--;
    if(keys.has("d")||keys.has("arrowright"))dx++;
    moving=!!(dx||dy);
    if(moving){
      facing=Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down");
      const len=Math.hypot(dx,dy);dx/=len;dy/=len;
      const speed=3.1*dt;
      if(canMove(px+dx*speed,py))px+=dx*speed;
      if(canMove(px,py+dy*speed))py+=dy*speed;
    }
    render();requestAnimationFrame(loop);
  }
  window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){keys.add(k);e.preventDefault();}});
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur",()=>keys.clear());
  window.addEventListener("resize",resize);
  hud.innerHTML="<strong>NEWARK</strong><small>ASTERA · THE GREAT BLUE COAST</small>";
  help.textContent="W A S D / ↑ ← ↓ →  ·  Di chuyển";
  resize();requestAnimationFrame(loop);
})();