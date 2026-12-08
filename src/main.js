import waypoints from '../waypoints.json';
import { routeLegs, routeBetween, routeLength, pointOnRoute } from './route.js';
import { createStudentAvatar } from './avatar.js';
import { CollisionWorld } from './collision.js';
import { FreeRoamController } from './movement.js';
import './style.css';
const appBase = new URL(import.meta.env.BASE_URL, location.origin);
const staticUrl = path => new URL(path.replace(/^\//, ''), appBase).href;
const THREE = await import(staticUrl('vendor/three.module.js'));
const { mergeGeometries } = await import(staticUrl('vendor/addons/utils/BufferGeometryUtils.js'));

const canvas = document.querySelector('#campus');
const loading = document.querySelector('#loading');
const loadingText = document.querySelector('#loading-text');
const progress = document.querySelector('#progress-fill');
const notice = document.querySelector('#asset-notice');
const stopNav = document.querySelector('#stops');
const card = document.querySelector('#tour-panel');
const welcome = document.querySelector('#welcome');
const minimap = document.querySelector('#minimap');
const tourProgress = document.querySelector('#tour-progress');
const tourStatus = document.querySelector('#tour-status');
const announcement = document.querySelector('#tour-announcement');
const sceneName = document.querySelector('#scene-name');

const stops = waypoints;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const discoveryKey='campus-walk-discoveries-v1';
const purposes=['Campus entrance and orientation','Central meeting place and path connection','Reading, research, and group study','Teaching and hands-on experiments','Student gatherings and events','Games, practice, and celebrations'];
let discovered=new Set();
try{const saved=JSON.parse(localStorage.getItem(discoveryKey)||'[]');if(Array.isArray(saved))discovered=new Set(saved.filter(id=>stops.some(stop=>stop.id===id)))}catch{}
const discoveryPopup=document.querySelector('#discovery-popup');
const discoveryList=document.querySelector('#discoveries-list');
let nearbyDiscovery=null,discoveryTimeout=null,hideTimeout=null;
function closeDiscovery(){clearTimeout(discoveryTimeout);discoveryPopup.classList.remove('visible');clearTimeout(hideTimeout);hideTimeout=setTimeout(()=>{discoveryPopup.hidden=true},reducedMotion.matches?0:260)}
function showDiscovery(i){
  const stop=stops[i];clearTimeout(discoveryTimeout);clearTimeout(hideTimeout);
  document.querySelector('#discovery-title').textContent=stop.title;
  document.querySelector('#discovery-description').textContent=stop.description;
  document.querySelector('#discovery-purpose').textContent=purposes[i];
  const photo=document.querySelector('#discovery-photo');photo.src=staticUrl(stop.photo);photo.alt=`View of ${stop.title} on the fictional campus`;
  discoveryPopup.hidden=false;requestAnimationFrame(()=>discoveryPopup.classList.add('visible'));
  discoveryTimeout=setTimeout(closeDiscovery,8000);
}
function refreshDiscoveries(){
  document.querySelector('#discovery-count').textContent=`${discovered.size}/${stops.length}`;
  const items=document.querySelector('#discovery-items');items.replaceChildren();
  stops.forEach((stop,i)=>{const button=document.createElement('button');button.type='button';button.textContent=`${discovered.has(stop.id)?'✦':'○'} ${stop.title}`;button.disabled=!discovered.has(stop.id);button.addEventListener('click',()=>{showDiscovery(i);discoveryList.hidden=true;document.querySelector('#discoveries-toggle').setAttribute('aria-expanded','false')});items.append(button)});
  document.querySelectorAll('.minimap-pin').forEach((pin,i)=>{pin.classList.toggle('discovered',discovered.has(stops[i].id));pin.title=`${stops[i].title}${discovered.has(stops[i].id)?' · discovered':''}`});
}
function checkDiscovery(){
  if(!started||navigationMode!=='free'||tourMotion)return;
  if(nearbyDiscovery!==null){const stop=stops[nearbyDiscovery];if(Math.hypot(focus.x-stop.position[0],focus.z-stop.position[2])>6.5){nearbyDiscovery=null;closeDiscovery()}else return}
  let closest=-1,distance=5;
  stops.forEach((stop,i)=>{const d=Math.hypot(focus.x-stop.position[0],focus.z-stop.position[2]);if(d<distance){distance=d;closest=i}});
  if(closest<0)return;
  nearbyDiscovery=closest;
  const stop=stops[closest];if(discovered.has(stop.id))return;
  discovered.add(stop.id);try{localStorage.setItem(discoveryKey,JSON.stringify([...discovered]))}catch{}
  refreshDiscoveries();showDiscovery(closest);
  announcement.textContent=discovered.size===stops.length?'Campus complete! You discovered all six landmarks.':`Discovered ${stop.title}. ${discovered.size} of ${stops.length} locations found.`;
  if(discovered.size===stops.length)document.querySelector('#discovery-count').title='Campus complete — all six landmarks discovered';
}
document.querySelector('#discovery-close').addEventListener('click',closeDiscovery);
document.querySelector('#discoveries-toggle').addEventListener('click',e=>{discoveryList.hidden=!discoveryList.hidden;e.currentTarget.setAttribute('aria-expanded',String(!discoveryList.hidden))});
document.querySelector('#reset-discoveries').addEventListener('click',()=>{discovered.clear();try{localStorage.removeItem(discoveryKey)}catch{}nearbyDiscovery=stops.findIndex(stop=>Math.hypot(focus.x-stop.position[0],focus.z-stop.position[2])<5);if(nearbyDiscovery<0)nearbyDiscovery=null;closeDiscovery();refreshDiscoveries();announcement.textContent='Discoveries reset.'});

let mobile = matchMedia('(max-width: 900px)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.3 : 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0xcbd8c4);
const scene = new THREE.Scene();
const collisionWorld = new CollisionWorld();
const freeController = new FreeRoamController(collisionWorld);
let collisionReady = false;
scene.background = new THREE.Color(0xcbd8c4);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 350);
const focus = new THREE.Vector3(9, 0, -5);
const targetFocus = focus.clone();
const lookTarget = focus.clone();
const targetLookTarget = focus.clone();
let tourMotion = null;
let started = false;
let minimumCameraY = Infinity;
let cameraFloorY = 16;
let azimuth = Math.PI * .2, elevation = .72, distance = mobile ? 103 : 92;
let targetAzimuth = azimuth, targetElevation = elevation, targetDistance = distance;
let kitPlace = null, kitLook = null, publicKitScene = null, activeStop = -1;
let viewMode = 'third-person';
let navigationMode = 'free';
let cameraYaw = 0, targetCameraYaw = 0, cameraPitch = 0, targetCameraPitch = 0;
let cameraRadius = mobile ? 7 : 5.4, targetCameraRadius = cameraRadius;
let cameraSensitivity=1, invertY=false, graphicsQuality="Auto", jumpHeight=0, jumpVelocity=0, jumpQueued=false;
let cameraOrbitUntil = 0;
let cameraBlocked = false;
let avatarOccluded = false;
let lastCollision = null;
const joystickAxis = { x: 0, y: 0 };
let mobileRun = false;
let panelCollapsed = false;
const savedFreePosition = new THREE.Vector3();
let walkRoute = routeLegs.flatMap((leg, index) => index ? leg.slice(1) : leg);
let walkDistance = 0;
let walkYaw = 0, walkPitch = 0;
const student = createStudentAvatar(THREE);
scene.add(student.root);
let avatarHeading = 0;
let avatarState = { phase: 0, walkWeight: 0, state: 'idle' };
let previousAvatarX = focus.x, previousAvatarZ = focus.z;
let avatarTeleport = true;
let cameraSnap = true;
const followLook=new THREE.Vector3(focus.x,1.45,focus.z);
let lastFrame = performance.now();
let elapsedTime = 0;
const mat = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness });
const swayingTrees=[], campusClouds=[], campusNPCs=[];
const leafA = mat(0x537c59), leafB = mat(0x739367);
const grass = mat(0x71966c), lawnLight = mat(0x82a374), paving = mat(0xd7c4a3), pathEdge = mat(0x9caa88), wallCream = mat(0xd9c5a5), wallWarm = mat(0xc7a67e), roof = mat(0x61716d), roofDark = mat(0x4e605c), glass = new THREE.MeshStandardMaterial({ color: 0x83b3ad, metalness: .13, roughness: .28 }), wood = mat(0x8b674d), gold = mat(0xd9b678), white = mat(0xf3ead5), track = mat(0xb4785b);

function mesh(geometry, material, x, y, z, cast = true) {
  const o = new THREE.Mesh(geometry, material);
  o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o;
}
function box(w, h, d, material, x, y, z, cast = true) { return mesh(new THREE.BoxGeometry(w,h,d), material,x,y,z,cast); }
function cylinder(r1,r2,h,material,x,y,z,segments=8) { return mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material,x,y,z); }
function path(points,width=3.2,material=paving) {
  for(let i=0;i<points.length-1;i++){
    const [a,b]=[points[i],points[i+1]];
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const p=box(width,.08,len,material,(a[0]+b[0])/2,.07,(a[1]+b[1])/2,false);
    p.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  }
}
function building(x,z,w,d,h,style='academic'){
  collisionWorld.addRect(x,z,w,d,0,'building');
  const color=style==='science'?wallCream:style==='union'?wallWarm:wallCream;
  box(w,h,d,color,x,h/2,z);
  box(w+1.2,.55,d+1.2,style==='science'?roofDark:roof,x,h+.27,z);
  box(w+1,.35,d+1,white,x,.2,z);
  const count=Math.max(2,Math.floor(w/3));
  for(let row=0;row<Math.floor(h/3);row++) for(let i=0;i<count;i++){
    const xx=x-w/2+(i+.5)*w/count;
    box(1.35,1.6,.07,glass,xx,2+row*3,z+d/2+.04,false);
    box(1.35,1.6,.07,glass,xx,2+row*3,z-d/2-.04,false);
    box(1.45,.12,.18,white,xx,1.15+row*3,z+d/2+.15,false);
  }
  box(2.2,2.7,.12,wood,x,1.35,z+d/2+.1,false);
  if(style==='science') for(let i=-1;i<=1;i++) box(.32,h, .42, white,x+i*w*.32,h/2,z+d/2+.28);
  if(style==='union') {box(w*.55,.22,2.5,roofDark,x,3.15,z+d/2+1); box(2.8,1,.2,gold,x,4.7,z+d/2+.13,false);}
}
function simpleTree(x,z,scale=1){
  collisionWorld.addCircle(x,z,.22*scale,'tree');
  cylinder(.16*scale,.22*scale,2.7*scale,wood,x,1.35*scale,z,6);
  const crown=mesh(new THREE.IcosahedronGeometry(1.55*scale,0),leafA,x,3.45*scale,z);
  crown.rotation.y=(x*z)%3;
  const upper=mesh(new THREE.IcosahedronGeometry(1.15*scale,0),leafB,x+.5*scale,4.05*scale,z-.35*scale);
  if(swayingTrees.length<14){crown.userData.animated=true;upper.userData.animated=true;swayingTrees.push({crown,upper,phase:x*.17+z*.11})}
}
function bench(x,z,rotation=0){
  collisionWorld.addRect(x,z,2,.65,rotation,'bench');
  const seat=box(2,.18,.55,wood,x,.65,z);seat.rotation.y=rotation;
  for(const dx of [-.72,.72]) box(.12,.65,.12,roofDark,x+dx,.33,z);
  const back=box(2,.7,.13,wood,x,1.03,z-.28);back.rotation.y=rotation;
}
function lamp(x,z){
  collisionWorld.addCircle(x,z,.15,'lamp');
  cylinder(.09,.13,4.4,roofDark,x,2.2,z,8);
  box(.75,.2,.75,roofDark,x,4.48,z);
  box(.56,.45,.56,gold,x,4.2,z);
  box(.88,.13,.88,roofDark,x,4.48,z);
}
function sign(x,z,title){
  collisionWorld.addCircle(x,z,.12,'sign');
  cylinder(.09,.1,2.1,roofDark,x,1.05,z);
  box(3,.74,.13,roofDark,x,2.15,z);
  const surface=document.createElement('canvas');surface.width=512;surface.height=128;
  const ctx=surface.getContext('2d');ctx.fillStyle='#24433b';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f7e9c9';ctx.font='bold 38px sans-serif';ctx.textAlign='center';ctx.fillText(title.toUpperCase(),256,78);
  const tex=new THREE.CanvasTexture(surface);tex.colorSpace=THREE.SRGBColorSpace;
  const panel=mesh(new THREE.PlaneGeometry(2.85,.65),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}),x,2.15,z+.08,false);
  panel.castShadow=false;
}
function mergeStatic(){
  const groups=new Map();
  for(const o of [...scene.children]){
    if(!o.isMesh || o.userData.animated || !o.geometry || !o.material || Array.isArray(o.material))continue;
    const sig=`${o.material.uuid}:${o.geometry.index?'i':'n'}:${Object.keys(o.geometry.attributes).sort().join(',')}`;
    if(!groups.has(sig))groups.set(sig,[]);groups.get(sig).push(o);
  }
  for(const objects of groups.values()){
    if(objects.length<3)continue;
    const geos=objects.map(o=>{o.updateMatrix();const g=o.geometry.clone();g.applyMatrix4(o.matrix);return g});
    const merged=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());
    if(!merged)continue;
    const batch=new THREE.Mesh(merged,objects[0].material);batch.castShadow=objects[0].castShadow;batch.receiveShadow=true;
    for(const o of objects){scene.remove(o);o.geometry.dispose()}
    scene.add(batch);
  }
}
function campusBase(){
  mesh(new THREE.PlaneGeometry(160,140),grass,8,-.06,-6,false).rotation.x=-Math.PI/2;
  // Connected routes from the entry through the quad to each destination.
  path([[-19,8],[-19,18],[-5,18],[8,18],[29,18]],3.4);
  path([[-19,18],[-19,-2],[2,-2],[20,-9],[43,-9]],3.4);
  path([[-19,-2],[-24,-15],[-24,-30]],3.4);
  path([[8,18],[8,3],[20,-9]],3.4);
  path([[29,15],[43,5],[43,-9]],3.4);
  path([[29,15],[29,18]],3.4);
  // The outer promenade is the eye-level route around the dense kit interior.
  path([[-31,9],[-31,19],[-28,19],[-28,21],[20,21],[20,2],[43,2]],3.2);
  path([[43,2],[43,5],[29,15],[20,15],[20,21]],3.2);
  path([[20,21],[-31,21],[-31,-15],[-24,-15]],3.2);
  // Plaza and oval athletic pitch.
  mesh(new THREE.CylinderGeometry(11.5,11.5,.1,48),paving,-18,.1,18,false);
  mesh(new THREE.CylinderGeometry(8.5,8.5,.12,48),lawnLight,-24,.03,-30,false).scale.set(2.15,1,1.45);
  const outer=mesh(new THREE.RingGeometry(12.8,15.6,64),track,-24,.1,-30,false);outer.rotation.x=-Math.PI/2;outer.scale.set(1.6,1,1);
  const inner=mesh(new THREE.RingGeometry(10.9,11,64),white,-24,.12,-30,false);inner.rotation.x=-Math.PI/2;inner.scale.set(1.6,1,1);
  building(20,-17,17,12,10);building(43,-19,17,13,12,'science');building(31,24,17,12,8,'union');
  building(-7,-21,12,9,8);building(-38,4,10,10,7);
  for(let i=0;i<50;i++){
    const a=i*2.399963,rad=25+((i*17)%30),x=7+Math.cos(a)*rad,z=-5+Math.sin(a)*rad*.75;
    if(Math.abs(x-20)<12&&Math.abs(z+17)<12 || Math.abs(x-43)<12&&Math.abs(z+19)<12 || Math.abs(x-31)<13&&Math.abs(z-24)<11 || Math.abs(x+24)<21&&Math.abs(z+30)<14) continue;
    simpleTree(x,z,.75+(i%4)*.11);
  }
  for(const [x,z] of [[-12,24],[4,24],[12,8],[27,7],[36,4],[-37,-12]]){
    box(2.4,.22,.85,wood,x,.14,z,false);
    for(let i=0;i<5;i++){const dx=(i-2)*.43;mesh(new THREE.IcosahedronGeometry(.27,0),i%2?leafB:leafA,x+dx,.46,z,false);mesh(new THREE.IcosahedronGeometry(.085,0),i%2?gold:white,x+dx,.68,z,false)}
  }
  for(const [x,z] of [[-10,19],[-24,20],[-7,-4],[8,-1],[13,18],[35,8],[32,-11]]) bench(x,z);
  for(const [x,z] of [[-19,1],[-11,18],[3,18],[14,3],[33,18],[38,-8],[-24,-18]]) lamp(x,z);
  sign(20,-8,'Library');sign(43,-9,'Science Hall');sign(31,15,'Student Union');sign(-39,-24,'Athletic Field');
  // Fine low walls and planting beds define the paths.
  for(const [x,z,w,d] of [[11,27,8,2],[41,29,10,2],[52,3,2,9],[-44,15,2,11]]){
    collisionWorld.addRect(x,z,w,d,0,'landscape wall');
    box(w,.6,d,pathEdge,x,.3,z);for(let i=0;i<Math.max(w,d)/2;i++) simpleTree(x-w/2+1+i*1.9,z,.4);
  }
  for(const z of [-30,-26,-34]) collisionWorld.addRect(-5,z,3.8,1.3,-Math.PI/2,'bleachers');
  for(const [x,z] of [[13,-9],[30,9],[37,-5]]) collisionWorld.addRect(x,z,2,.7,0,'campus bench');
  for(const [x,z] of [[14,-4],[32,7],[42,-7]]) collisionWorld.addCircle(x,z,.18,'campus lamp');
  for(const [x,z] of [[7,-13],[36,29],[52,-18]]) collisionWorld.addCircle(x,z,.35,'tree grate');
  collisionWorld.addRect(16,-5,1.7,.8,Math.PI/2,'book stack');
  collisionWorld.addRect(51,-8,3,1,Math.PI,'computer bench');
  collisionWorld.addRect(26,11,4,2.5,0,'union stage');
}

function addLivingCampus(){
  const cloudMaterial=new THREE.MeshBasicMaterial({color:0xfff3dc,transparent:true,opacity:.31,depthWrite:false});
  for(let i=0;i<5;i++){
    const cloud=new THREE.Group();
    for(let j=0;j<3;j++){
      const puff=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),cloudMaterial);
      puff.position.set((j-1)*3,Math.sin(j*2+i)*.35,0);puff.scale.set(3.3,1.05,1.7);cloud.add(puff);
    }
    cloud.position.set(-75+i*27,29+i%2*5,-44+i*17);scene.add(cloud);campusClouds.push(cloud);
  }
  const colors=['#a8564a','#d7a34d','#4b6f9c','#8b65a2','#69855f'];
  for(let i=0;i<5;i++){
    const npc=createStudentAvatar(THREE);npc.setClothingColor(colors[i]);npc.root.scale.setScalar(.93);
    npc.root.userData.npc=true;scene.add(npc.root);
    campusNPCs.push({avatar:npc,distance:i*routeLength(walkRoute)/5,heading:0,direction:i%2?-1:1});
  }
}
function addLocalKitColliders(place){
  for(const shape of place.boxes()){
    if(!shape.hull||!shape.low||shape.low.min.y>=1.8||shape.low.max.y<=.1)continue;
    collisionWorld.addPolygon(shape.hull.map(([x,z])=>[x-30,z-14]),'Polyfork structure');
  }
  collisionReady=true;
}
function addPublicMeshColliders(root){
  registerMeshColliders(root,'Polyfork mesh');
  // The library issue desk has a low gate between mesh pieces; reserve the
  // whole ground-level counter so a capsule cannot slip between them.
  collisionWorld.addRect(-12.1,-4.2,4.2,1.9,0,'library issue desk');
  collisionReady=true;
}
function registerMeshColliders(root,id){
  root.updateMatrixWorld(true);
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry?.attributes?.position)return;
    object.geometry.computeBoundingBox();
    const box=object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld);
    if(box.max.y<=.18||box.min.y>=1.8) return;
    const width=box.max.x-box.min.x,depth=box.max.z-box.min.z;
    if(width<.015&&depth<.015)return;
    if(id==='Polyfork mesh'&&width*depth>14&&addDetailedMeshFootprint(object,id))return;
    collisionWorld.addRect((box.min.x+box.max.x)/2,(box.min.z+box.max.z)/2,Math.max(.02,width),Math.max(.02,depth),0,id);
  });
}

function addDetailedMeshFootprint(object,id){
  const position=object.geometry.attributes.position,index=object.geometry.index;
  if(!position)return false;
  const occupied=new Set(),cell=.45,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  const mark=(x,y,z)=>{if(y>=.15&&y<=1.8)occupied.add(`${Math.round(x/cell)},${Math.round(z/cell)}`)};
  const edge=(u,v)=>{
    const steps=Math.max(1,Math.ceil(u.distanceTo(v)/.23));
    for(let k=0;k<=steps;k++){const t=k/steps;mark(u.x+(v.x-u.x)*t,u.y+(v.y-u.y)*t,u.z+(v.z-u.z)*t)}
  };
  const count=index?index.count:position.count;
  for(let i=0;i<count;i+=3){
    a.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(object.matrixWorld);
    b.fromBufferAttribute(position,index?index.getX(i+1):i+1).applyMatrix4(object.matrixWorld);
    c.fromBufferAttribute(position,index?index.getX(i+2):i+2).applyMatrix4(object.matrixWorld);
    if(Math.min(a.y,b.y,c.y)>1.8||Math.max(a.y,b.y,c.y)<.15)continue;
    edge(a,b);edge(b,c);edge(c,a);
  }
  if(!occupied.size)return false;
  for(const key of occupied){const [ix,iz]=key.split(',').map(Number);collisionWorld.addRect(ix*cell,iz*cell,cell,cell,0,id)}
  return true;
}
async function addOfficialLandscapeParts(){
  const specs=[
    ['bleacher-stand-run',[[-5,-30,-Math.PI/2],[-5,-26,-Math.PI/2],[-5,-34,-Math.PI/2]]],
    ['campus-bench',[[13,-9,0],[30,9,0],[37,-5,0]]],
    ['campus-lamp-post',[[14,-4,0],[32,7,0],[42,-7,0]]],
    ['tree-in-pit-grate',[[7,-13,0],[36,29,0],[52,-18,0]]],
    ['library-book-stack-double-sided',[[16,-5,Math.PI/2]]],
    ['computer-bench-run-lit-monitors',[[51,-8,Math.PI]]],
    ['union-stage-with-backdrop',[[26,11,0]]],
  ];
  for(const [key,positions] of specs){
    const url=staticUrl(`kit/${key}.mjs`);
    const {createAsset}=await import(/* @vite-ignore */ url);
    for(const [x,z,rotation] of positions){const part=createAsset({THREE});part.position.set(x,.05,z);part.rotation.y=rotation;part.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(part);registerMeshColliders(part,key)}
  }
}
async function loadOfficialKit(){
  const res=await fetch(staticUrl('kit/LAYOUT.json'),{method:'HEAD'});
  if(!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error('Official University kit files are missing. Extract the downloaded zip into public/kit.');
  const kitUrl=staticUrl('kit/kit.mjs');
  const stageUrl=staticUrl('kit/stage.mjs');
  const [{buildKit},{stage}]=await Promise.all([import(/* @vite-ignore */ kitUrl),import(/* @vite-ignore */ stageUrl)]);
  loadingText.textContent='Building 1,490 campus details...';progress.style.width='55%';
  kitPlace=await buildKit({folder:staticUrl('kit/'),keep:[],people:'none'});
  addLocalKitColliders(kitPlace);
  kitPlace.group.position.set(-30,0,-14);scene.add(kitPlace.group);
  cameraFloorY=Math.max(16,kitPlace.bounds.max.y+2);
  kitLook=stage(renderer,scene,{time:'golden',toneMapping:'none',shadowMap:mobile?1024:2048,shadowSpan:140});
  kitLook.shadows(kitPlace.group);
  // University has no terrain program; the kit's floor tiles and our flat turf form the campus ground.
  kitLook.follow(camera);
  await addOfficialLandscapeParts();
  progress.style.width='90%';
}
function batchPublicScene(root){
  // Keep small spatial batches so frustum culling still works near buildings.
  root.updateMatrixWorld(true);
  const batches=new Map(), oldMeshes=[];
  root.traverse(o=>{
    if(!o.isMesh||Array.isArray(o.material)||!o.geometry?.attributes?.position)return;
    const m=o.material, color=m.color?.getHexString()||'none';
    const attrs=Object.keys(o.geometry.attributes).sort().join(',');
    const box=new THREE.Box3().setFromObject(o), center=box.getCenter(new THREE.Vector3());
    const cell=`${Math.floor(center.x/4)},${Math.floor(center.z/4)}`;
    const sig=[cell,color,m.roughness,m.metalness,m.opacity,m.transparent,m.side,attrs,!!o.geometry.index].join(':');
    if(!batches.has(sig))batches.set(sig,[]);batches.get(sig).push(o);
  });
  let mergedCount=0;
  for(const objects of batches.values()){
    if(objects.length<2)continue;
    const geometries=objects.map(o=>{const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);return g});
    const combined=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());
    if(!combined)continue;
    const mesh=new THREE.Mesh(combined,objects[0].material);
    mesh.castShadow=true;mesh.receiveShadow=true;
    scene.add(mesh);mergedCount+=objects.length;
    for(const o of objects){o.parent.remove(o);oldMeshes.push(o)}
  }
  window.__campusBatchCount=mergedCount;
}
async function loadPublicMeshes(){
  const {GLTFLoader}=await import(staticUrl('vendor/addons/loaders/GLTFLoader.js'));
  const loader=new GLTFLoader();
  loadingText.textContent='Loading the university scene...';
  const compressed=await fetch(staticUrl('assets/scene.glb.gz'));
  if(!compressed.ok)throw new Error(`Scene download failed (${compressed.status})`);
  if(!('DecompressionStream' in window))throw new Error('This browser needs DecompressionStream for the compressed campus scene.');
  let bytes=await compressed.arrayBuffer();
  const header=new Uint8Array(bytes,0,2);
  if(header[0]===0x1f&&header[1]===0x8b){
    bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  progress.style.width='88%';
  const gltf=await loader.parseAsync(bytes,staticUrl('assets/'));
  publicKitScene=gltf.scene;
  publicKitScene.position.set(-30,0,-14);
  publicKitScene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  scene.add(publicKitScene);
  addPublicMeshColliders(publicKitScene);
  batchPublicScene(publicKitScene);
  const specs=[
    ['bleacher-stand-run',[[-5,-30,-Math.PI/2],[-5,-26,-Math.PI/2],[-5,-34,-Math.PI/2]]],
    ['campus-bench',[[13,-9,0],[30,9,0],[37,-5,0]]],
    ['campus-lamp-post',[[14,-4,0],[32,7,0],[42,-7,0]]],
    ['tree-in-pit-grate',[[7,-13,0],[36,29,0],[52,-18,0]]],
    ['library-book-stack-double-sided',[[16,-5,Math.PI/2]]],
    ['computer-bench-run-lit-monitors',[[51,-8,Math.PI]]],
    ['union-stage-with-backdrop',[[26,11,0]]],
  ];
  for(const [key,positions] of specs){
    const source=(await loader.loadAsync(staticUrl(`assets/${key}.glb`))).scene;
    for(const [x,z,rotation] of positions){const part=source.clone(true);part.position.set(x,.05,z);part.rotation.y=rotation;part.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(part);registerMeshColliders(part,key)}
  }
  fallbackLighting();
  progress.style.width='90%';
}
function fallbackLighting(){
  scene.background=new THREE.Color(0xf4d3a6);
  scene.fog=new THREE.Fog(0xf4d3a6,100,240);
  scene.add(new THREE.HemisphereLight(0xeef4e8,0x78846b,2));
  const sun=new THREE.DirectionalLight(0xffd8a0,2.7);sun.position.set(-35,65,25);sun.castShadow=true;
  sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);
  sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;sun.shadow.camera.near=1;sun.shadow.camera.far=200;sun.shadow.bias=-.0002;scene.add(sun);
}
const mapBounds = { minX: -55, maxX: 60, minZ: -45, maxZ: 40 };
function mapPoint(x,z){
  return [8+(x-mapBounds.minX)/(mapBounds.maxX-mapBounds.minX)*144,
          8+(z-mapBounds.minZ)/(mapBounds.maxZ-mapBounds.minZ)*94];
}
function updateMinimap(x,z){
  const [mx,my]=mapPoint(x,z);
  const dot=document.querySelector('#minimap-current');
  dot.style.left=`${mx/160*100}%`;dot.style.top=`${my/110*100}%`;
}
function setupMinimap(){
  const svg=document.querySelector('#minimap-lines');
  for(const leg of routeLegs){
    const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    line.setAttribute('points',leg.map(([x,z])=>mapPoint(x,z).join(',')).join(' '));
    line.setAttribute('fill','none');line.setAttribute('stroke','#b9a16f');line.setAttribute('stroke-width','1.5');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');
    svg.append(line);
  }
  stops.forEach((stop,i)=>{
    const [x,baseY]=mapPoint(stop.position[0],stop.position[2]);
    const y=baseY+(i===0?-5:i===1?5:0);
    const pin=document.createElement('button');pin.type='button';pin.className='minimap-pin';
    pin.style.left=`${x/160*100}%`;pin.style.top=`${y/110*100}%`;
    pin.setAttribute('aria-label',`Jump to stop ${stop.order}: ${stop.title}`);
    pin.title=stop.title;pin.textContent=stop.order;
    pin.addEventListener('click',()=>selectStop(i,{instant:true}));document.querySelector('#minimap-pins').append(pin);
  });
  updateMinimap(focus.x,focus.z);
}
function updateProgress(){
  tourProgress.replaceChildren();
  stops.forEach((stop,i)=>{
    const button=document.createElement('button');button.type='button';button.className='progress-stop';
    button.textContent=String(stop.order).padStart(2,'0');button.title=stop.title;
    button.setAttribute('aria-label',`Jump to stop ${stop.order}: ${stop.title}`);
    if(i===activeStop){button.classList.add('active');button.setAttribute('aria-current','step')}
    if(i<activeStop)button.classList.add('visited');
    button.addEventListener('click',()=>selectStop(i,{instant:true}));tourProgress.append(button);
  });
  document.querySelectorAll('.stop').forEach((button,i)=>{
    button.classList.toggle('active',i===activeStop);
    if(i===activeStop)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('.minimap-pin').forEach((button,i)=>{
    button.classList.toggle('active',i===activeStop);
    if(i===activeStop)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
  });
  document.querySelector('#back-tour').disabled=activeStop===0;
  const next=document.querySelector('#next-tour');next.disabled=activeStop===stops.length-1;
  next.textContent=activeStop===stops.length-1?'Tour complete':'Next →';
}
function remainingMotionPoints(motion){
  const points=[[focus.x,focus.z]];
  let passed=0;
  for(let i=1;i<motion.points.length;i++){
    const a=motion.points[i-1],b=motion.points[i];
    const segment=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(passed+segment>motion.progress+1e-4){
      points.push(...motion.points.slice(i));break;
    }
    passed+=segment;
  }
  return points;
}
function nearestWalkDistance(x,z){
  let best=0, bestError=Infinity, passed=0;
  for(let i=1;i<walkRoute.length;i++){
    const a=walkRoute[i-1],b=walkRoute[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(!length)continue;
    const t=THREE.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(length*length),0,1);
    const error=(x-a[0]-t*dx)**2+(z-a[1]-t*dz)**2;
    if(error<bestError){bestError=error;best=passed+t*length}
    passed+=length;
  }
  return best;
}
function syncWalkToFocus(){walkDistance=nearestWalkDistance(focus.x,focus.z)}
const viewOrder=['third-person','walking','cinematic'];
const viewNames={'third-person':'Third-person',walking:'First-person',cinematic:'Cinematic'};
function setPanelCollapsed(collapsed){
  panelCollapsed=collapsed;
  card.classList.toggle('collapsed',collapsed);
  const toggle=document.querySelector('#panel-toggle');
  toggle.textContent=collapsed?'Show details':'Hide details';
  toggle.setAttribute('aria-expanded',String(!collapsed));
  const compact=document.querySelector('#compact-stop');
  compact.hidden=!collapsed;
}
document.querySelector('#panel-toggle').addEventListener('click',()=>setPanelCollapsed(!panelCollapsed));
const tourSidebar=document.querySelector('#tour-sidebar');
const sidebarOpenButton=document.querySelector('#sidebar-open');
const sidebarCloseButton=document.querySelector('#sidebar-close');
let sidebarCollapsed=false;
function setSidebarCollapsed(collapsed){
  sidebarCollapsed=collapsed;
  document.querySelector('#app').classList.toggle('sidebar-collapsed',collapsed);
  tourSidebar.inert=collapsed;
  tourSidebar.setAttribute('aria-hidden',String(collapsed));
  sidebarOpenButton.hidden=!collapsed;
  if(collapsed&&tourSidebar.contains(document.activeElement))sidebarOpenButton.focus({preventScroll:true});
  else if(!collapsed&&document.activeElement===sidebarOpenButton)sidebarCloseButton.focus({preventScroll:true});
  announcement.textContent=collapsed?'Tour stops panel hidden. Press H or choose Tour stops to reopen.':'Tour stops panel shown.';
}
sidebarCloseButton.addEventListener('click',()=>setSidebarCollapsed(true));
sidebarOpenButton.addEventListener('click',()=>setSidebarCollapsed(false));

function setNavigationMode(mode){
  if(mode==='free'&&!collisionReady){notice.hidden=false;notice.textContent='Campus collision data is unavailable. Guided tour remains available.';return}
  navigationMode=mode;
  tourMotion=null;
  freeController.reset();
  targetFocus.copy(focus);
  const button=document.querySelector('#tour-mode');
  button.textContent=mode==='free'?'Guided tour':'Free roam';
  button.setAttribute('aria-label',mode==='free'?'Start the guided tour':'Switch to free roam');
  document.querySelector('#app').dataset.navigation=mode;
  if(mode==='guided'&&started){selectStop(Math.max(activeStop,0),{instant:true});setPanelCollapsed(false)}
  if(mode==='free'&&mobile&&started)setPanelCollapsed(true);
  announcement.textContent=mode==='free'?'Free roam enabled. Use WASD to explore.':'Guided tour enabled. Use Next and Back to follow the route.';
}
document.querySelector('#tour-mode').addEventListener('click',()=>setNavigationMode(navigationMode==='free'?'guided':'free'));
function setViewMode(mode){
  const previousMode=viewMode;
  if(mode==='cinematic'&&navigationMode==='free')savedFreePosition.copy(focus);
  viewMode=mode;
  walkYaw=0;walkPitch=0;
  syncWalkToFocus();
  if(previousMode==='cinematic'&&mode!=='cinematic'&&!tourMotion){
    if(navigationMode==='free')focus.copy(savedFreePosition);
    else{const [x,z]=pointOnRoute(walkRoute,walkDistance);focus.set(x,.05,z)}
    targetFocus.copy(focus);
    avatarTeleport=true;
  }
  const button=document.querySelector('#view-toggle');
  const next=viewOrder[(viewOrder.indexOf(mode)+1)%viewOrder.length];
  button.textContent=`${viewNames[next]} view`;
  button.setAttribute('aria-label',`Switch to ${viewNames[next].toLowerCase()} view`);
  document.querySelector('#app').dataset.view=mode;
  cameraSnap=reducedMotion.matches||previousMode==='cinematic';
  announcement.textContent=`${viewNames[mode]} view selected.`;
}
document.querySelector('#view-toggle').addEventListener('click',()=>setViewMode(viewOrder[(viewOrder.indexOf(viewMode)+1)%viewOrder.length]));
function selectStop(i,{instant=false}={}){
  if(i<0||i>=stops.length)return;
  instant=instant||navigationMode==='free';
  const from=activeStop;
  const stop=stops[i];
  if(!started){
    started=true;welcome.hidden=true;document.querySelector('#app').classList.add('tour-started');
    card.hidden=false;minimap.hidden=false;
    focus.set(...stop.position);targetFocus.copy(focus);
    lookTarget.set(...stop.lookAt);targetLookTarget.copy(lookTarget);
    targetDistance=mobile?31:34;targetElevation=.64;targetAzimuth=Math.PI*.18;
    if(navigationMode==='free'&&mobile)setPanelCollapsed(true);
  } else if(instant || reducedMotion.matches || from<0 || (from===i&&!tourMotion)){
    tourMotion=null;focus.set(...stop.position);targetFocus.copy(focus);
    lookTarget.set(...stop.lookAt);targetLookTarget.copy(lookTarget);
    avatarTeleport=true;cameraSnap=true;
  } else {
    const prior=tourMotion;
    const base=routeBetween(prior?.to??from,i);
    const prefix=prior?remainingMotionPoints(prior):[[focus.x,focus.z]];
    const points=[...prefix,...base.slice(1)];
    const total=routeLength(points);
    tourMotion={points,total,progress:0,from,to:i};
    tourStatus.textContent=`WALKING TO STOP ${String(stop.order).padStart(2,'0')}`;
  }
  activeStop=i;
  if(!tourMotion&&viewMode!=='cinematic'){
    const desired=Math.atan2(stop.lookAt[0]-stop.position[0],stop.lookAt[2]-stop.position[2]);
    const choices=[0,.7,-.7,1.4,-1.4,Math.PI].map(offset=>{
      const yaw=desired+offset;
      const clearance=collisionReady?collisionWorld.cameraDistance(focus.x,focus.z,focus.x-Math.sin(yaw)*5,focus.z-Math.cos(yaw)*5):5;
      return {yaw,clearance,score:clearance-Math.abs(offset)*.6};
    });
    const best=choices.sort((a,b)=>b.score-a.score)[0];
    cameraYaw=targetCameraYaw=best.yaw;cameraPitch=targetCameraPitch=0;cameraSnap=true;
  }
  freeController.reset();
  document.querySelector('#compact-stop').textContent=stop.title;
  if(!tourMotion)syncWalkToFocus();
  targetDistance=mobile?31:34;targetElevation=.64;targetAzimuth=Math.PI*.18;
  sceneName.textContent=stop.title.toUpperCase();
  document.querySelector('#card-index').textContent=`STOP ${String(stop.order).padStart(2,'0')} / ${String(stops.length).padStart(2,'0')} · ${stop.durationSec} SEC`;
  document.querySelector('#card-title').textContent=stop.title;
  document.querySelector('#card-copy').textContent=stop.description;
  const photo=document.querySelector('#card-photo');photo.src=staticUrl(stop.photo);photo.alt=`View of ${stop.title} in the fictional campus`;
  photo.onerror=()=>{photo.hidden=true;photo.parentElement.classList.add('photo-unavailable')};
  photo.onload=()=>{photo.hidden=false;photo.parentElement.classList.remove('photo-unavailable')};
  if(reducedMotion.matches||instant){distance=targetDistance;azimuth=targetAzimuth;elevation=targetElevation;lookTarget.copy(targetLookTarget);}
  if(!tourMotion)tourStatus.textContent=navigationMode==='free'?'FREE ROAM · EXPLORE':'EXPLORE THIS STOP';
  updateProgress();announcement.textContent=`Stop ${stop.order} of ${stops.length}: ${stop.title}. ${stop.description}`;
}
for(let i=0;i<stops.length;i++){
  const button=document.createElement('button');button.className='stop';button.type='button';
  button.innerHTML=`<span class="stop-num">${String(stops[i].order).padStart(2,'0')}</span><span class="stop-name">${stops[i].title}</span><span class="stop-arrow">↗</span>`;
  button.addEventListener('click',()=>selectStop(i,{instant:true}));stopNav.append(button);
}
setupMinimap();
document.querySelector('#start-tour').addEventListener('click',()=>{setNavigationMode('free');selectStop(0)});
document.querySelector('#start-guided').addEventListener('click',()=>{setNavigationMode('guided');selectStop(0)});
document.querySelector('#next-tour').addEventListener('click',()=>selectStop(activeStop+1));
document.querySelector('#back-tour').addEventListener('click',()=>selectStop(activeStop-1));
document.querySelector('#restart-tour').addEventListener('click',()=>selectStop(0,{instant:true}));
const cameraSettings=document.querySelector('#camera-settings');
document.querySelector('#camera-settings-toggle').addEventListener('click',e=>{cameraSettings.hidden=!cameraSettings.hidden;document.querySelector('#app').classList.toggle('settings-open',!cameraSettings.hidden);e.currentTarget.setAttribute('aria-expanded',String(!cameraSettings.hidden));if(!cameraSettings.hidden)keys.clear()});
const preferenceKey='campus-walk-preferences-v1';
function savePreferences(){try{localStorage.setItem(preferenceKey,JSON.stringify({invertY,graphicsQuality,cameraSensitivity,clothingColor:document.querySelector('#clothing-color').value}))}catch{}}
try{
  const saved=JSON.parse(localStorage.getItem(preferenceKey)||'{}');
  if(typeof saved.invertY==='boolean'){invertY=saved.invertY;document.querySelector('#invert-y').checked=invertY}
  if(['Auto','Low','Medium','High'].includes(saved.graphicsQuality)){graphicsQuality=saved.graphicsQuality;document.querySelector('#graphics-quality').value=graphicsQuality}
  if(Number.isFinite(saved.cameraSensitivity)){cameraSensitivity=THREE.MathUtils.clamp(saved.cameraSensitivity,.4,2);document.querySelector('#camera-sensitivity').value=cameraSensitivity;document.querySelector('#camera-sensitivity-value').textContent=`${cameraSensitivity.toFixed(1)}×`}
  if(/^#[0-9a-f]{6}$/i.test(saved.clothingColor||'')){document.querySelector('#clothing-color').value=saved.clothingColor;student.setClothingColor(saved.clothingColor)}
}catch{}
document.querySelector('#invert-y').addEventListener('change',e=>{invertY=e.target.checked;savePreferences()});
document.querySelector('#clothing-color').addEventListener('input',e=>{student.setClothingColor(e.target.value);savePreferences()});
document.querySelector('#graphics-quality').addEventListener('change',e=>{graphicsQuality=e.target.value;resize();savePreferences()});
document.querySelector('#fullscreen-toggle').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{announcement.textContent='Fullscreen is unavailable in this browser.'})});
let audioContext=null, masterGain=null, windSource=null, birdTimer=0, lastFootPhase=0, birdCount=0, footstepCount=0;
const volumeControl=document.querySelector('#audio-volume');
function noiseBuffer(seconds=1){
  const buffer=audioContext.createBuffer(1,Math.floor(audioContext.sampleRate*seconds),audioContext.sampleRate);
  const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  return buffer;
}
function oneShotNoise(duration,frequency,gain){
  const source=audioContext.createBufferSource();source.buffer=noiseBuffer(duration+.05);
  const filter=audioContext.createBiquadFilter();filter.type='lowpass';filter.frequency.value=frequency;
  const envelope=audioContext.createGain(),now=audioContext.currentTime;
  envelope.gain.setValueAtTime(.0001,now);envelope.gain.exponentialRampToValueAtTime(gain,now+.012);
  envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(filter).connect(envelope).connect(masterGain);source.start(now);source.stop(now+duration+.02);
}
function birdCall(){
  birdCount++;
  const now=audioContext.currentTime;
  for(let i=0;i<2;i++){
    const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';
    const t=now+i*.16;o.frequency.setValueAtTime(1700,t);o.frequency.exponentialRampToValueAtTime(2800,t+.09);o.frequency.exponentialRampToValueAtTime(1850,t+.18);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.016,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
    o.connect(g).connect(masterGain);o.start(t);o.stop(t+.2);
  }
}
function updateAudio(){
  const volume=Number(volumeControl.value)/100;
  if(volume>0&&!audioContext){
    audioContext=new AudioContext();masterGain=audioContext.createGain();masterGain.connect(audioContext.destination);
    const filter=audioContext.createBiquadFilter();filter.type='lowpass';filter.frequency.value=220;
    const windGain=audioContext.createGain();windGain.gain.value=.018;
    windSource=audioContext.createBufferSource();windSource.buffer=noiseBuffer(3);windSource.loop=true;
    windSource.connect(filter).connect(windGain).connect(masterGain);windSource.start();
  }
  if(audioContext){audioContext.resume();masterGain.gain.setTargetAtTime(volume,audioContext.currentTime,.1)}
  document.querySelector('#audio-mute').textContent=volume?'Mute ambience':'Unmute ambience';
}
function updateCampusAudio(delta){
  if(!audioContext||Number(volumeControl.value)===0||audioContext.state!=='running')return;
  birdTimer-=delta;if(birdTimer<=0){birdCall();birdTimer=5+Math.random()*5}
  if(started&&navigationMode==='free'&&avatarState.walkWeight>.35){
    const current=Math.floor(avatarState.phase/Math.PI);
    if(current!==lastFootPhase){footstepCount++;oneShotNoise(.095,avatarState.runWeight>.5?580:390,.13);lastFootPhase=current}
  }else lastFootPhase=Math.floor(avatarState.phase/Math.PI);
}
volumeControl.addEventListener('input',updateAudio);
document.querySelector('#audio-mute').addEventListener('click',()=>{volumeControl.value=Number(volumeControl.value)>0?0:35;updateAudio()});
document.querySelector('#mobile-jump').addEventListener('pointerdown',e=>{jumpQueued=true;e.preventDefault()});
document.querySelector('#camera-sensitivity').addEventListener('input',e=>{cameraSensitivity=Number(e.target.value);document.querySelector('#camera-sensitivity-value').textContent=`${cameraSensitivity.toFixed(1)}×`;savePreferences()});
let dragging=false,px=0,py=0;
canvas.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;try{canvas.setPointerCapture(e.pointerId)}catch{}});
canvas.addEventListener('pointerup',()=>dragging=false);
canvas.addEventListener('pointercancel',()=>dragging=false);
canvas.addEventListener('pointermove',e=>{
  if(!dragging)return;
  const dx=e.clientX-px,dy=e.clientY-py;
  if(viewMode==='cinematic'){
    targetAzimuth-=dx*.005;targetElevation=THREE.MathUtils.clamp(targetElevation+dy*.004,.23,1.28);
  }else{
    targetCameraYaw-=dx*.006*cameraSensitivity;
    targetCameraPitch=THREE.MathUtils.clamp(targetCameraPitch-dy*.005*cameraSensitivity*(invertY?-1:1),-1.32,1.32);
    cameraOrbitUntil=performance.now()+2200;
  }
  px=e.clientX;py=e.clientY;
});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(viewMode==='cinematic')targetDistance=THREE.MathUtils.clamp(targetDistance+e.deltaY*.04,15,135);else if(viewMode==='third-person')targetCameraRadius=THREE.MathUtils.clamp(targetCameraRadius+e.deltaY*.012,2.5,12)},{passive:false});
const keys=new Set();
addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='Escape'&&!cameraSettings.hidden){cameraSettings.hidden=true;document.querySelector('#app').classList.remove('settings-open');document.querySelector('#camera-settings-toggle').setAttribute('aria-expanded','false');return}
  if(!started)return;
  if(e.target instanceof HTMLElement && e.target.closest('input,select'))return;
  if(e.code==='KeyH'){e.preventDefault();setSidebarCollapsed(!sidebarCollapsed);return}
  if(!cameraSettings.hidden)return;
  if(e.target instanceof HTMLElement && e.target.closest('button'))return;
  if(e.code==='Space'){jumpQueued=true;e.preventDefault();return}
  if(e.code==='ArrowRight'||e.code==='KeyN'){e.preventDefault();selectStop(Math.min(activeStop+1,stops.length-1));return}
  if(e.code==='ArrowLeft'||e.code==='KeyB'){e.preventDefault();selectStop(Math.max(activeStop-1,0));return}
  if(e.code==='KeyR'){e.preventDefault();selectStop(0,{instant:true});return}
  if(e.code==='KeyG'){e.preventDefault();setNavigationMode(navigationMode==='free'?'guided':'free');return}
  if(e.code==='KeyV'){e.preventDefault();setViewMode(viewOrder[(viewOrder.indexOf(viewMode)+1)%viewOrder.length]);return}
  if(/^Digit[1-6]$/.test(e.code)){e.preventDefault();selectStop(Number(e.code.at(-1))-1,{instant:true});return}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){
    if(navigationMode==='guided'&&e.code!=='ShiftLeft'&&e.code!=='ShiftRight')setNavigationMode('free');
    keys.add(e.code);e.preventDefault();
  }
});
addEventListener('keyup',e=>keys.delete(e.code));
const joystick=document.querySelector('#joystick'),knob=document.querySelector('#joystick-knob');
function updateJoystick(e){
  const rect=joystick.getBoundingClientRect(),r=rect.width*.35;
  let x=(e.clientX-(rect.left+rect.width/2))/r,y=(rect.top+rect.height/2-e.clientY)/r;
  const length=Math.hypot(x,y);if(length>1){x/=length;y/=length}
  joystickAxis.x=x;joystickAxis.y=y;
  knob.style.transform=`translate(${x*r}px,${-y*r}px)`;
}
joystick.addEventListener('pointerdown',e=>{if(navigationMode==='guided')setNavigationMode('free');try{joystick.setPointerCapture(e.pointerId)}catch{};updateJoystick(e);e.preventDefault()});
joystick.addEventListener('pointermove',e=>{if(joystick.hasPointerCapture(e.pointerId))updateJoystick(e)});
for(const event of ['pointerup','pointercancel'])joystick.addEventListener(event,()=>{joystickAxis.x=0;joystickAxis.y=0;knob.style.transform='translate(0,0)'});
const runButton=document.querySelector('#mobile-run');
runButton.addEventListener('pointerdown',e=>{mobileRun=true;try{runButton.setPointerCapture(e.pointerId)}catch{};e.preventDefault()});
for(const event of ['pointerup','pointercancel','lostpointercapture'])runButton.addEventListener(event,()=>mobileRun=false);
runButton.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')mobileRun=true});
runButton.addEventListener('keyup',()=>mobileRun=false);
function resize(){const w=innerWidth,h=innerHeight,wasMobile=mobile;mobile=w<=900;if(wasMobile!==mobile){cameraRadius=targetCameraRadius=mobile?7:5.4;if(started&&navigationMode==='free')setPanelCollapsed(mobile)}renderer.setPixelRatio(graphicsQuality==='Low'?.75:graphicsQuality==='Medium'?1:graphicsQuality==='High'?1.8:mobile?1.25:1.35);renderer.shadowMap.enabled=graphicsQuality!=='Low';renderer.shadowMap.needsUpdate=true;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
function animate(){
  requestAnimationFrame(animate);
  const now=performance.now(),delta=Math.min((now-lastFrame)/1000,.05);lastFrame=now;elapsedTime+=delta;
  const lookBlend=reducedMotion.matches?1:1-Math.exp(-delta*14);
  cameraYaw+=Math.atan2(Math.sin(targetCameraYaw-cameraYaw),Math.cos(targetCameraYaw-cameraYaw))*lookBlend;
  cameraPitch=THREE.MathUtils.lerp(cameraPitch,targetCameraPitch,lookBlend);
  cameraRadius=THREE.MathUtils.lerp(cameraRadius,targetCameraRadius,reducedMotion.matches?1:1-Math.exp(-delta*9));
  if(tourMotion){
    tourMotion.progress=Math.min(tourMotion.total,tourMotion.progress+delta*(viewMode==='cinematic'?14:4.2));
    const here=pointOnRoute(tourMotion.points,tourMotion.progress);
    const ahead=pointOnRoute(tourMotion.points,Math.min(tourMotion.total,tourMotion.progress+7));
    focus.set(here[0],.05,here[1]);targetFocus.copy(focus);
    targetLookTarget.set(ahead[0],1.8,ahead[1]);
    if(tourMotion.progress>=tourMotion.total){
      const stop=stops[tourMotion.to];
      focus.set(...stop.position);targetFocus.copy(focus);
      syncWalkToFocus();
      targetLookTarget.set(...stop.lookAt);
      tourStatus.textContent='EXPLORE THIS STOP';tourMotion=null;
      announcement.textContent=`Arrived at ${stop.title}.`;
    }
  }
  if(jumpQueued&&jumpHeight<=0&&started&&viewMode!=='cinematic'){jumpVelocity=5.2;jumpQueued=false}
  jumpQueued=false;
  if(jumpHeight>0||jumpVelocity>0){jumpVelocity-=13*delta;jumpHeight=Math.max(0,jumpHeight+jumpVelocity*delta);if(jumpHeight===0)jumpVelocity=0}
  const motionFactor=reducedMotion.matches?0:1;
  for(const tree of swayingTrees){const sway=Math.sin(elapsedTime*.55+tree.phase)*.025*motionFactor;tree.crown.rotation.z=sway;tree.upper.rotation.z=sway*.8}
  for(const cloud of campusClouds){cloud.position.x+=delta*.55*motionFactor;if(cloud.position.x>85)cloud.position.x=-85}
  for(const npc of campusNPCs){npc.distance+=delta*1.25*motionFactor*npc.direction;if(npc.distance>=routeLength(walkRoute)){npc.distance=routeLength(walkRoute);npc.direction=-1}else if(npc.distance<=0){npc.distance=0;npc.direction=1}const here=pointOnRoute(walkRoute,npc.distance),ahead=pointOnRoute(walkRoute,THREE.MathUtils.clamp(npc.distance+npc.direction*.5,0,routeLength(walkRoute)));const heading=Math.atan2(ahead[0]-here[0],ahead[1]-here[1]);npc.heading+=Math.atan2(Math.sin(heading-npc.heading),Math.cos(heading-npc.heading))*Math.min(1,delta*5);npc.avatar.root.position.set(here[0],.05,here[1]);npc.avatar.root.rotation.y=npc.heading;npc.avatar.update(delta,reducedMotion.matches?0:1.25,reducedMotion.matches)}
  const running=keys.has('ShiftLeft')||keys.has('ShiftRight')||mobileRun;
  if(navigationMode==='free'&&viewMode!=='cinematic'&&!tourMotion&&collisionReady&&started){
    const horizontal=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+joystickAxis.x;
    const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)+joystickAxis.y;
    const result=freeController.update(focus.x,focus.z,horizontal,forward,cameraYaw,delta,running);
    focus.set(result.x,.05,result.z);targetFocus.copy(focus);
    lastCollision=result.hit;
    if(Math.hypot(horizontal,forward)>.05)tourStatus.textContent=running?'RUNNING · FREE ROAM':'WALKING · FREE ROAM';
    else tourStatus.textContent='FREE ROAM · EXPLORE';
  }
  if(viewMode==='cinematic'){
  const speed=delta*13;
  if(keys.has('KeyW')||keys.has('ArrowUp')){targetFocus.x-=Math.sin(azimuth)*speed;targetFocus.z-=Math.cos(azimuth)*speed}
  if(keys.has('KeyS')||keys.has('ArrowDown')){targetFocus.x+=Math.sin(azimuth)*speed;targetFocus.z+=Math.cos(azimuth)*speed}
  if(keys.has('KeyA')){targetFocus.x-=Math.cos(azimuth)*speed;targetFocus.z+=Math.sin(azimuth)*speed}
  if(keys.has('KeyD')){targetFocus.x+=Math.cos(azimuth)*speed;targetFocus.z-=Math.sin(azimuth)*speed}
  targetFocus.x=THREE.MathUtils.clamp(targetFocus.x,-65,70);targetFocus.z=THREE.MathUtils.clamp(targetFocus.z,-60,60);
  }
  if(!tourMotion)focus.lerp(targetFocus,reducedMotion.matches?1:.055);
  const moved=avatarTeleport?0:Math.hypot(focus.x-previousAvatarX,focus.z-previousAvatarZ);
  const avatarSpeed=delta>0?moved/delta:0;
  const destination=stops[activeStop];
  let desiredHeading=avatarHeading;
  if(moved>.002)desiredHeading=Math.atan2(focus.x-previousAvatarX,focus.z-previousAvatarZ);
  else if(navigationMode==='guided'&&destination&&Math.hypot(destination.position[0]-focus.x,destination.position[2]-focus.z)<.7){
    const next=pointOnRoute(walkRoute,Math.min(routeLength(walkRoute),walkDistance+2));
    const prior=pointOnRoute(walkRoute,Math.max(0,walkDistance-2));
    const dx=next[0]-focus.x||focus.x-prior[0],dz=next[1]-focus.z||focus.z-prior[1];
    if(Math.hypot(dx,dz)>.01)desiredHeading=Math.atan2(dx,dz);
  }
  const headingDelta=Math.atan2(Math.sin(desiredHeading-avatarHeading),Math.cos(desiredHeading-avatarHeading));
  avatarHeading+=headingDelta*(reducedMotion.matches||avatarTeleport?1:1-Math.exp(-delta*8));
  if(navigationMode==='guided'&&performance.now()>cameraOrbitUntil){
    const angle=Math.atan2(Math.sin(avatarHeading-cameraYaw),Math.cos(avatarHeading-cameraYaw));
    cameraYaw+=angle*(reducedMotion.matches?1:1-Math.exp(-delta*2.7));targetCameraYaw=cameraYaw;
  }
  student.root.position.set(focus.x,.05+jumpHeight,focus.z);
  student.root.rotation.y=avatarHeading;
  student.root.visible=viewMode==='third-person';
  avatarState=student.update(delta,student.root.visible?avatarSpeed:0,reducedMotion.matches,running&&navigationMode==='free'&&avatarSpeed>4,delta?headingDelta/delta:0);
  updateCampusAudio(delta);
  previousAvatarX=focus.x;previousAvatarZ=focus.z;avatarTeleport=false;
  azimuth=THREE.MathUtils.lerp(azimuth,targetAzimuth,reducedMotion.matches?1:.08);
  elevation=THREE.MathUtils.lerp(elevation,targetElevation,reducedMotion.matches?1:.08);
  distance=THREE.MathUtils.lerp(distance,targetDistance,reducedMotion.matches?1:.06);
  lookTarget.lerp(targetLookTarget,reducedMotion.matches?1:.08);
  const flat=distance*Math.cos(elevation);
  const routeBlend=tourMotion?Math.min(1,tourMotion.progress/3,(tourMotion.total-tourMotion.progress)/3):0;
  const orbitX=focus.x+Math.sin(azimuth)*flat,orbitZ=focus.z+Math.cos(azimuth)*flat;
  cameraBlocked=false;avatarOccluded=false;
  if(viewMode==='third-person'){
    const forwardX=Math.sin(cameraYaw),forwardZ=Math.cos(cameraYaw);
    const horizontalRadius=Math.max(1.1,cameraRadius*Math.cos(cameraPitch));
    const desiredX=focus.x-forwardX*horizontalRadius-Math.cos(cameraYaw)*.8;
    const desiredZ=focus.z-forwardZ*horizontalRadius+Math.sin(cameraYaw)*.8;
    const wantedLength=Math.hypot(desiredX-focus.x,desiredZ-focus.z);
    const allowed=collisionReady?collisionWorld.cameraDistance(focus.x,focus.z,desiredX,desiredZ):wantedLength;
    cameraBlocked=allowed<wantedLength-.1;
    if(allowed<2.2){student.root.visible=false;avatarOccluded=true}
    const ratio=wantedLength?Math.min(1,allowed/wantedLength):0;
    const follow=new THREE.Vector3(focus.x+(desiredX-focus.x)*ratio,Math.max(1.7,1.8+jumpHeight-cameraRadius*Math.sin(cameraPitch)),focus.z+(desiredZ-focus.z)*ratio);
    camera.position.lerp(follow,cameraSnap||reducedMotion.matches?1:1-Math.exp(-delta*5.5));
    const cameraLength=Math.hypot(camera.position.x-focus.x,camera.position.z-focus.z);
    if(collisionReady&&cameraLength>.2){
      const clear=collisionWorld.cameraDistance(focus.x,focus.z,camera.position.x,camera.position.z);
      if(clear<cameraLength){const t=clear/cameraLength;camera.position.x=focus.x+(camera.position.x-focus.x)*t;camera.position.z=focus.z+(camera.position.z-focus.z)*t;cameraBlocked=true}
    }
    camera.position.y=Math.max(1.7,camera.position.y);
    const sight=new THREE.Vector3(focus.x+forwardX*4,1.6+Math.tan(cameraPitch)*4,focus.z+forwardZ*4);
    followLook.lerp(sight,cameraSnap||reducedMotion.matches?1:1-Math.exp(-delta*8));
    camera.lookAt(followLook);
    cameraSnap=false;
  }else if(viewMode==='walking'){
    camera.position.set(focus.x,1.78+jumpHeight,focus.z);
    camera.lookAt(focus.x+Math.sin(cameraYaw)*8,1.78+jumpHeight+Math.tan(cameraPitch)*8,focus.z+Math.cos(cameraYaw)*8);
  }else{
    camera.position.set(THREE.MathUtils.lerp(orbitX,focus.x,routeBlend),Math.max(cameraFloorY,focus.y+distance*Math.sin(elevation)),THREE.MathUtils.lerp(orbitZ,focus.z,routeBlend));
    camera.lookAt(lookTarget);
  }
  minimumCameraY=Math.min(minimumCameraY,camera.position.y);
  updateMinimap(focus.x,focus.z);
  kitPlace?.tick(elapsedTime);kitLook?.update();renderer.render(scene,camera);
  checkDiscovery();
  window.__campusMetrics={fps:Math.round(1/Math.max(delta,.001)),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,kitLoaded:!!kitPlace||!!publicKitScene,assetSource:kitPlace?'Polyfork buildKit':publicKitScene?'CC BY GLB scene':'none',activeStop:activeStop<0?null:stops[activeStop].title,tourMoving:!!tourMotion,navigationMode,viewMode,collisionReady,collisionCount:collisionWorld.shapes.length,lastCollision,cameraBlocked,avatarOccluded,avatarVisible:student.root.visible,avatarState:avatarState.state,avatarWalkWeight:+avatarState.walkWeight.toFixed(3),avatarRunWeight:+avatarState.runWeight.toFixed(3),avatarPhase:+avatarState.phase.toFixed(3),avatarHeading:+avatarHeading.toFixed(3),avatarPosition:[+student.root.position.x.toFixed(2),+student.root.position.z.toFixed(2)],cameraYaw:+cameraYaw.toFixed(3),cameraPitch:+cameraPitch.toFixed(3),cameraRadius:+cameraRadius.toFixed(2),jumpHeight:+jumpHeight.toFixed(2),graphicsQuality,renderPixelRatio:renderer.getPixelRatio(),shadowsEnabled:renderer.shadowMap.enabled,npcCount:campusNPCs.length,npcPositions:campusNPCs.map(n=>[+n.avatar.root.position.x.toFixed(1),+n.avatar.root.position.z.toFixed(1)]),treeSway:+(swayingTrees[0]?.crown.rotation.z||0).toFixed(4),cloudX:+(campusClouds[0]?.position.x||0).toFixed(2),birdCount,footstepCount,audioState:audioContext?.state||'off',audioVolume:Number(volumeControl.value),batchedMeshes:window.__campusBatchCount||0,cameraDirection:[+camera.getWorldDirection(new THREE.Vector3()).x.toFixed(3),+camera.getWorldDirection(new THREE.Vector3()).y.toFixed(3),+camera.getWorldDirection(new THREE.Vector3()).z.toFixed(3)],cameraY:+camera.position.y.toFixed(2),minimumCameraY:+minimumCameraY.toFixed(2),focus:[+focus.x.toFixed(2),+focus.z.toFixed(2)],cameraXZ:[+camera.position.x.toFixed(2),+camera.position.z.toFixed(2)],routeBlend:+routeBlend.toFixed(2),route:tourMotion?.points??null,reducedMotion:reducedMotion.matches};
}
async function boot(){
  campusBase();mergeStatic();addLivingCampus();progress.style.width='28%';
  try{if(import.meta.env.PROD)await loadPublicMeshes();else await loadOfficialKit()}catch(err){
    if(!import.meta.env.PROD)try{await loadPublicMeshes()}catch(fallbackError){fallbackLighting();notice.hidden=false;notice.textContent=`Asset loading: ${fallbackError.message} The campus outline remains available.`;window.__campusAssetError=fallbackError.message}
    else{fallbackLighting();notice.hidden=false;notice.textContent=`Asset loading: ${err.message} The campus outline remains available.`;window.__campusAssetError=err.message}
  }
  if(collisionReady){
    window.__campusCollisionProbe=(x,z)=>collisionWorld.blocked(x,z,.36);
    window.__campusCollisionStats=collisionWorld.shapes.map(s=>({id:s.id,width:+(s.maxX-s.minX).toFixed(1),depth:+(s.maxZ-s.minZ).toFixed(1),center:[+((s.maxX+s.minX)/2).toFixed(1),+((s.maxZ+s.minZ)/2).toFixed(1)]})).sort((a,b)=>b.width*b.depth-a.width*a.depth).slice(0,20);
    const blocked=[];let samples=0;
    for(let d=0;d<=routeLength(walkRoute);d+=.25){const [x,z]=pointOnRoute(walkRoute,d);samples++;const hit=collisionWorld.blocked(x,z,.36);if(hit)blocked.push([+x.toFixed(2),+z.toFixed(2),hit])}
    window.__campusRouteAudit={samples,blocked};
  }
  progress.style.width='100%';loadingText.textContent='Welcome to campus';
  refreshDiscoveries();
  const reveal=()=>{loading.classList.add('done');welcome.hidden=false;document.querySelector('#start-tour').focus({preventScroll:true})};
  if(reducedMotion.matches)reveal();else setTimeout(reveal,350);
  animate();
}
boot();
