function createPlayer(B, scene, spawn) {
  const root = new B.TransformNode("player",scene);
  root.position.set(spawn.x,0,spawn.z);
  const coat=new B.StandardMaterial("traveller coat",scene);
  coat.diffuseColor=B.Color3.FromHexString("#3d678b");
  const skin=new B.StandardMaterial("traveller skin",scene);
  skin.diffuseColor=B.Color3.FromHexString("#e5b58c");
  const hair=new B.StandardMaterial("traveller hair",scene);
  hair.diffuseColor=B.Color3.FromHexString("#473c36");
  const scarfMat=new B.StandardMaterial("traveller scarf",scene);
  scarfMat.diffuseColor=B.Color3.FromHexString("#d46b4d");
  const torso=B.MeshBuilder.CreateCapsule("traveller",{height:2,radius:.48,tessellation:8},scene);
  torso.position.y=1;torso.material=coat;torso.parent=root;
  const head=B.MeshBuilder.CreateSphere("traveller head",{diameter:.8,segments:10},scene);
  head.position.y=2.1;head.material=skin;head.parent=root;
  const cap=B.MeshBuilder.CreateSphere("traveller hair",{diameter:.78,segments:10},scene);
  cap.position.y=2.43;cap.scaling.y=.55;cap.material=hair;cap.parent=root;
  const scarf=B.MeshBuilder.CreateBox("traveller scarf",{width:.75,height:.22,depth:.2},scene);
  scarf.position.set(0,1.55,.42);scarf.material=scarfMat;scarf.parent=root;
  return root;
}

function updatePlayer(B, player, keys, world, dt) {
  let dx=0,dz=0;
  if(keys.has("w")||keys.has("arrowup")) dz-=1;
  if(keys.has("s")||keys.has("arrowdown")) dz+=1;
  if(keys.has("a")||keys.has("arrowleft")) dx-=1;
  if(keys.has("d")||keys.has("arrowright")) dx+=1;
  if(!dx&&!dz) return {enteredNorth:false};
  const length=Math.hypot(dx,dz);dx/=length;dz/=length;
  const speed=9.5;
  const radius=.55;
  const collides=(x,z)=>{
    if(x<world.bounds.minX+radius||x>world.bounds.maxX-radius) return true;
    if(z>world.bounds.maxZ-radius) return true;
    const inNorthExit=x>=world.northExit.minX&&x<=world.northExit.maxX&&z>=world.northExit.minZ;
    if(z<world.bounds.minZ&&!inNorthExit) return true;
    return world.blocks.some(b=>x+radius>b.minX&&x-radius<b.maxX&&z+radius>b.minZ&&z-radius<b.maxZ);
  };
  const nx=player.position.x+dx*speed*dt;
  const nz=player.position.z+dz*speed*dt;
  // Axis-separated movement lets the player slide along building corners.
  if(!collides(nx,player.position.z)) player.position.x=nx;
  if(!collides(player.position.x,nz)) player.position.z=nz;
  player.rotation.y=Math.atan2(dx,dz);
  const inNorthExit=player.position.x>=world.northExit.minX&&player.position.x<=world.northExit.maxX&&player.position.z<world.northExit.maxZ;
  return {enteredNorth:inNorthExit};
}

window.AsteraPlayer = { createPlayer, updatePlayer };
