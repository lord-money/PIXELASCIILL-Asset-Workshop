import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './workshop.css';

type MaterialName = 'bark' | 'heartwood' | 'leaf-dark' | 'leaf' | 'leaf-light';
interface TreeVoxel { x:number; y:number; z:number; material:MaterialName }
interface TreeAsset {
  name:string;
  asset_id:string;
  version:number;
  dimensions:{x:number;y:number;z:number};
  materials:Record<MaterialName,{label:string;color:string}>;
  voxels:TreeVoxel[];
}
const canvas=document.querySelector<HTMLCanvasElement>('#preview')!;
const shell=document.querySelector<HTMLDivElement>('#preview-shell')!;
const asciiPanel=document.querySelector<HTMLPreElement>('#ascii-preview')!;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#0c171c');
scene.fog=new THREE.Fog('#0c171c',34,78);
const camera=new THREE.PerspectiveCamera(42,1,.1,150);
camera.position.set(19,15,22);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;
controls.dampingFactor=.065;
controls.target.set(0,7,0);
controls.minDistance=6;
controls.maxDistance=52;
controls.maxPolarAngle=Math.PI*.49;
scene.add(new THREE.HemisphereLight('#c8e4dc','#283526',2.0));
const keyLight=new THREE.DirectionalLight('#fff0d4',3.1);
keyLight.position.set(-12,22,13);
keyLight.castShadow=true;
keyLight.shadow.mapSize.set(1024,1024);
keyLight.shadow.camera.left=-18;keyLight.shadow.camera.right=18;
keyLight.shadow.camera.top=24;keyLight.shadow.camera.bottom=-8;
scene.add(keyLight);
const fillLight=new THREE.DirectionalLight('#8db8c9',.8);
fillLight.position.set(13,8,-12);scene.add(fillLight);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:'#18231f',roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.54;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(30,30,'#456052','#283c35');
grid.position.y=-.525;scene.add(grid);
const treeGroup=new THREE.Group();scene.add(treeGroup);
const palette:Record<MaterialName,THREE.MeshStandardMaterial>={
 bark:new THREE.MeshStandardMaterial({color:'#795238',roughness:1}),
 heartwood:new THREE.MeshStandardMaterial({color:'#b17a45',roughness:.92}),
 'leaf-dark':new THREE.MeshStandardMaterial({color:'#28583b',roughness:1}),
 leaf:new THREE.MeshStandardMaterial({color:'#3d8a4c',roughness:1}),
 'leaf-light':new THREE.MeshStandardMaterial({color:'#82b95a',roughness:.95})
};
let wireframe=false;
let asciiMode=false;
let asset:TreeAsset;
function makeAscii(data:TreeAsset):string{
 const minX=Math.min(...data.voxels.map(v=>v.x)),maxX=Math.max(...data.voxels.map(v=>v.x));
 const maxY=Math.max(...data.voxels.map(v=>v.y)),minY=Math.min(...data.voxels.map(v=>v.y));
 const view=new Map<string,TreeVoxel>();
 for(const voxel of data.voxels){const key=voxel.x+','+voxel.y;const previous=view.get(key);if(!previous||voxel.z>previous.z)view.set(key,voxel);}
 const glyph:Record<MaterialName,string>={bark:'▓',heartwood:'║','leaf-dark':'░',leaf:'▒','leaf-light':'*'};
 const rows:string[]=[];
 for(let y=maxY;y>=minY;y--){let line='';for(let x=minX;x<=maxX;x++){const voxel=view.get(x+','+y);line+=voxel?glyph[voxel.material]:' ';}rows.push(line.split('').map(ch=>ch===' '?'  ':ch+ch).join(''));}
 return rows.join('\n');
}
function populate(data:TreeAsset):void{
 treeGroup.clear();
 const geometry=new THREE.BoxGeometry(.96,.96,.96);
 const types:MaterialName[]=['bark','heartwood','leaf-dark','leaf','leaf-light'];
 for(const type of types){
  const entries=data.voxels.filter(v=>v.material===type);
  if(entries.length===0)continue;
  const mesh=new THREE.InstancedMesh(geometry,palette[type],entries.length);
  mesh.castShadow=true;mesh.receiveShadow=true;
  const dummy=new THREE.Object3D();
  entries.forEach((voxel,index)=>{
   dummy.position.set(voxel.x,voxel.y,voxel.z);
   dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;
  treeGroup.add(mesh);
 }
}
function setMode(mode:'3d'|'ascii'):void{
 asciiMode=mode==='ascii';
 canvas.hidden=asciiMode;
 asciiPanel.hidden=!asciiMode;
 shell.classList.toggle('ascii-mode',asciiMode);
 document.querySelectorAll<HTMLButtonElement>('[data-action="3d"],[data-action="ascii"]').forEach(button=>{
  const active=button.dataset.action===mode;
  button.classList.toggle('active',active);
  button.setAttribute('aria-pressed',String(active));
 });
}
function resize():void{
 const width=Math.max(1,shell.clientWidth),height=Math.max(1,shell.clientHeight);
 camera.aspect=width/height;camera.updateProjectionMatrix();
 renderer.setSize(width,height,false);
}
async function start():Promise<void>{
 const response=await fetch('./assets/trees/oak.json');
 if(!response.ok)throw new Error('Could not load the oak tree asset.');
 asset=await response.json() as TreeAsset;
 populate(asset);
 asciiPanel.textContent=makeAscii(asset);
 const counts=new Map<MaterialName,number>();
 for(const voxel of asset.voxels)counts.set(voxel.material,(counts.get(voxel.material)||0)+1);
 const count=document.querySelector<HTMLElement>('#voxel-count');
 if(count)count.textContent=asset.voxels.length.toLocaleString();
 const dimensions=document.querySelector<HTMLElement>('#dimensions');
 if(dimensions)dimensions.textContent=asset.dimensions.x+' × '+asset.dimensions.y+' × '+asset.dimensions.z;
 const materials=document.querySelector<HTMLElement>('#materials');
 if(materials)materials.innerHTML=(Object.keys(asset.materials) as MaterialName[]).map(type=>{
  const item=asset.materials[type];return '<div class="material-row"><span class="swatch" style="background:'+item.color+'"></span>'+item.label+'<small>'+(counts.get(type)||0)+'</small></div>';
 }).join('');
 resize();
}
document.querySelector<HTMLButtonElement>('[data-action="grid"]')?.addEventListener('click',event=>{
 const button=event.currentTarget as HTMLButtonElement;grid.visible=!grid.visible;button.setAttribute('aria-pressed',String(grid.visible));
});
document.querySelector<HTMLButtonElement>('[data-action="wireframe"]')?.addEventListener('click',event=>{
 const button=event.currentTarget as HTMLButtonElement;wireframe=!wireframe;
 Object.values(palette).forEach(material=>material.wireframe=wireframe);
 button.setAttribute('aria-pressed',String(wireframe));
});
document.querySelector<HTMLButtonElement>('[data-action="reset"]')?.addEventListener('click',()=>{
 camera.position.set(19,15,22);controls.target.set(0,7,0);controls.update();
});
document.querySelector<HTMLButtonElement>('[data-action="3d"]')?.addEventListener('click',()=>setMode('3d'));
document.querySelector<HTMLButtonElement>('[data-action="ascii"]')?.addEventListener('click',()=>setMode('ascii'));
const observer=new ResizeObserver(resize);observer.observe(shell);
renderer.setAnimationLoop(()=>{
 if(!asciiMode){controls.update();renderer.render(scene,camera);}
});
start().catch(error=>{
 const message=error instanceof Error?error.message:'Unknown asset loading error';
 const panel=document.querySelector<HTMLElement>('.status');if(panel)panel.textContent='LOAD ERROR';
 asciiPanel.hidden=false;asciiPanel.textContent=message;
});
