import { createNewarkWorld } from "./world/newark.js";
import { createPlayer, updatePlayer } from "./entities/player.js";

const B=window.BABYLON;
const canvas=document.getElementById("renderCanvas");
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,antialias:true});
const scene=new B.Scene(engine);
scene.clearColor=new B.Color4(.60,.79,.82,1);
const camera=new B.ArcRotateCamera("camera",-Math.PI/2,1.02,66,new B.Vector3(0,0,0),scene);
camera.lowerRadiusLimit=66;camera.upperRadiusLimit=66;
camera.panningSensibility=0;camera.inputs.clear();camera.attachControl(canvas,true);
const hemi=new B.HemisphericLight("sky",new B.Vector3(0,1,0),scene);hemi.intensity=.92;
const sun=new B.DirectionalLight("sun",new B.Vector3(-.45,-1,.35),scene);
sun.position=new B.Vector3(25,45,-25);sun.intensity=1.1;

const world=createNewarkWorld(B,scene);
const player=createPlayer(B,scene,world.spawn);
const keys=new Set();
const help=document.getElementById("help");
let exitMessageShown=false;
window.addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) e.preventDefault();
  keys.add(key);
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>keys.clear());

let last=performance.now();
engine.runRenderLoop(()=>{
  const now=performance.now(),dt=Math.min((now-last)/1000,.04);last=now;
  const result=updatePlayer(B,player,keys,world,dt);
  const target=new B.Vector3(player.position.x,0,player.position.z);
  camera.setTarget(B.Vector3.Lerp(camera.target,target,.075));
  if(result.enteredNorth&&!exitMessageShown){
    exitMessageShown=true;
    help.textContent="Phía bắc: Tuyến đường tiếp theo sẽ được phát triển ở bước sau.";
  }
  scene.render();
});
window.addEventListener("resize",()=>engine.resize());
setTimeout(()=>{
  const loading=document.getElementById("loading");
  loading.style.opacity="0";
  setTimeout(()=>loading.remove(),550);
},350);
