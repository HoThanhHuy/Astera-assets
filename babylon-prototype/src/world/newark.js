function createNewarkWorld(B, scene) {
  const makeMat = (name, hex) => {
    const m = new B.StandardMaterial(name, scene);
    m.diffuseColor = B.Color3.FromHexString(hex);
    m.specularColor = new B.Color3(0.06, 0.06, 0.06);
    return m;
  };
  const M = {
    grass: makeMat("grass", "#78ad62"), meadow: makeMat("meadow", "#8cbd70"),
    road: makeMat("warm stone road", "#d7bd8c"), sand: makeMat("beach sand", "#e8cf91"),
    sea: makeMat("The Great Blue", "#3f9db4"), foam: makeMat("shoreline", "#a9d9d0"),
    wood: makeMat("pier wood", "#98704a"), dark: makeMat("dark wood", "#684c38"),
    leaf: makeMat("leaf", "#477e4e"), leaf2: makeMat("leaf light", "#6c9c55"),
    trunk: makeMat("tree trunk", "#76513a"), wall: makeMat("warm plaster", "#f5e8ce"),
    window: makeMat("windows", "#8ac3c7"), red: makeMat("roof terracotta", "#a95445"),
    blue: makeMat("roof slate", "#526f83"), green: makeMat("roof green", "#64845a"),
    cream: makeMat("roof cream", "#c49b65"), lab: makeMat("research centre", "#e8e5d5"),
    labRoof: makeMat("research roof", "#bd5147"), sign: makeMat("sign", "#f2e7c9")
  };
  const blocks = [];
  const box = (name, x, y, z, w, h, d, material) => {
    const mesh = B.MeshBuilder.CreateBox(name, { width:w, height:h, depth:d }, scene);
    mesh.position.set(x,y,z); mesh.material = material; return mesh;
  };
  const ground = (name,x,z,w,d,material) => box(name,x,-.28,z,w,.5,d,material);
  const block = (x,z,w,d) => blocks.push({ minX:x-w/2, maxX:x+w/2, minZ:z-d/2, maxZ:z+d/2 });

  // Island and its only overland connection: a road leaving to the north.
  ground("Newark mainland",0,0,66,70,M.grass);
  ground("town green",0,1,18,15,M.meadow);
  ground("main north road",0,-17,7,39,M.road);
  ground("town cross street",-1,-2,55,4.5,M.road);
  ground("east internal lane",20,0,4.5,24,M.road);
  ground("west internal lane",-21,0,4.5,24,M.road);
  ground("north route beyond town",0,-37,7,10,M.road);
  ground("beach",0,28,66,10,M.sand);
  ground("sea",0,40,100,16,M.sea);
  ground("shore foam",0,33.2,68,1.2,M.foam);

  // Fifteen houses, arranged in residential clusters.
  const roofSet = [M.red,M.blue,M.green,M.cream];
  const homes = [
    [-27,-19],[-18,-19],[-27,-10],[-18,-10],[-27,1],[-18,1],[-27,12],[-18,12],
    [20,-19],[27,-19],[20,-10],[27,-10],[20,1],[27,1],[22,13]
  ];
  homes.forEach(([x,z],i) => {
    const root = new B.TransformNode("Newark house "+(i+1),scene);
    root.position.set(x,0,z);
    const body = box("house plaster",0,1.55,0,5.1,3.1,4.6,M.wall); body.parent=root;
    const roof = B.MeshBuilder.CreateCylinder("pitched roof",{diameter:7.25,height:3,tessellation:4},scene);
    roof.rotation.z=Math.PI/2; roof.rotation.y=Math.PI/4; roof.scaling.z=.72;
    roof.position.set(0,3.65,0); roof.material=roofSet[i%4]; roof.parent=root;
    const door=box("front door",0,.95,2.34,.85,1.9,.12,M.dark); door.parent=root;
    for(const xx of [-1.55,1.55]){
      const win=box("front window",xx,1.85,2.36,.9,.85,.12,M.window); win.parent=root;
      const sill=box("window sill",xx,1.36,2.43,1.15,.12,.22,M.dark); sill.parent=root;
    }
    const chimney=box("chimney",1.45,4.25,-.7,.65,1.6,.7,M.cream); chimney.parent=root;
    const step=box("front step",0,.22,2.85,1.8,.35,1.1,M.road); step.parent=root;
    block(x,z,6.2,5.8);
  });

  // Pokémon Research Centre: prominent landmark on the northern side of town.
  box("research centre body",9,2.05,-15,12,4.1,8,M.lab);
  const labRoof=B.MeshBuilder.CreateCylinder("research centre roof",{diameter:14,height:3.1,tessellation:4},scene);
  labRoof.rotation.z=Math.PI/2; labRoof.rotation.y=Math.PI/4; labRoof.scaling.z=.75;
  labRoof.position.set(9,5.3,-15); labRoof.material=M.labRoof;
  box("research centre entrance",9,1.2,-10.85,2.1,2.4,.2,M.dark);
  for(const x of [5,13]){
    box("lab window",x,2.2,-10.82,1.8,1.5,.2,M.window);
    box("lab sill",x,1.4,-10.7,2,.16,.35,M.dark);
  }
  box("research centre sign",9,3.5,-10.72,6.5,.9,.18,M.sign);
  block(9,-15,13,9);

  // Beach pier and small harbour hut; the harbour is scenery, not a map exit.
  ground("pier walkway",8,39,5,18,M.wood);
  ground("pier end",8,48,13,5,M.wood);
  for(let z=32;z<49;z+=4) box("pier plank seam",8,.01,z,5.1,.05,.1,M.dark);
  for(const x of [5.7,10.3]) for(let z=32;z<=48;z+=5){
    const post=B.MeshBuilder.CreateCylinder("pier post",{diameter:.38,height:1.1,tessellation:8},scene);
    post.position.set(x,.55,z); post.material=M.dark;
  }
  box("harbour hut",15,1.5,29,4,3,4,M.wall);
  box("harbour hut roof",15,3.4,29,5,.7,5,M.blue);
  block(15,29,4.8,4.8);

  // Trees and garden details.
  const tree=(x,z,s=1)=>{
    const t=B.MeshBuilder.CreateCylinder("tree trunk",{diameter:.7*s,height:1.6*s,tessellation:8},scene);
    t.position.set(x,.8*s,z);t.material=M.trunk;
    const crown=B.MeshBuilder.CreateSphere("tree crown",{diameter:3.2*s,segments:10},scene);
    crown.position.set(x,2.45*s,z);crown.material=M.leaf;
    const crown2=B.MeshBuilder.CreateSphere("tree crown light",{diameter:2*s,segments:10},scene);
    crown2.position.set(x-.65*s,2.25*s,z-.25*s);crown2.material=M.leaf2;
    block(x,z,2.4*s,2.4*s);
  };
  [[-31,-25],[-24,-26],[-12,-26],[13,-26],[23,-26],[31,-25],[-32,21],[-11,22],[13,22],[31,21],[-32,8],[32,9],[-12,10],[12,10]]
    .forEach(p=>tree(p[0],p[1],.85));
  for(const x of [-29,-25,-20,20,25,29]){
    for(const z of [-13,18]){
      const shrub=B.MeshBuilder.CreateSphere("garden shrub",{diameter:1.8,segments:8},scene);
      shrub.position.set(x,.65,z);shrub.material=M.leaf2;
    }
  }
  const flowerColors=["#e7a4a0","#f0d46e","#d6b4db"].map((c,i)=>makeMat("flower "+i,c));
  for(let i=0;i<28;i++){
    const x=-7+(i%7)*2.2,z=-3+Math.floor(i/7)*2.1;
    const f=B.MeshBuilder.CreateSphere("plaza flower",{diameter:.36,segments:8},scene);
    f.position.set(x,.12,z);f.material=flowerColors[i%3];
  }

  return {
    blocks,
    bounds:{minX:-32,maxX:32,minZ:-33,maxZ:31},
    northExit:{minX:-3.5,maxX:3.5,minZ:-34.5,maxZ:-32.5},
    spawn:{x:0,z:10}
  };
}

window.AsteraWorld = { createNewarkWorld };
