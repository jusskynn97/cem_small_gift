import * as T from 'three';
import {createDioramaOrbit} from './vendor/diorama/orbit.js';
import {PixelPass} from './pixel.js';
import {buildScene} from './scene.js';
import {effects} from './effects.js';
import {titles,notes} from './art.js';
import {drawWinterView} from './winter-window.js';
import {createGalleryAudio} from './gallery-audio.js';
import {inject} from '@vercel/analytics';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import './style.css';

// Initialize Vercel Analytics
inject();
const icons={
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 edit:'<path d="m4 20 4-1L20 7l-3-3L5 16zM14 7l3 3"/>',
 spark:'<path d="m12 2 2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1z"/>',
 orbit:'<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>'
};
function icon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" shape-rendering="crispEdges" aria-hidden="true">${icons[k]}</svg>`;}
document.querySelector('#app').innerHTML=`
 <main>
  <div class="gallery-brand"><span class="brand-symbol">${icon('snow')}</span><div><strong>The Winter Gallery</strong><small>CHRISTMAS EXHIBITION</small></div></div>
  <section class="intro"><div class="intro-content"><div class="eyebrow"><i></i> A CHRISTMAS ART EXHIBITION <i></i></div>
   <h1>A Small Gift <em>for <span id="recipient">Cem</span></em></h1>
   <p>A little winter world, made just for you.</p></div>
  </section>
  <section class="stage" aria-label="Interactive winter diorama">
   <div class="sky" aria-hidden="true"><div class="stars"></div><div class="moon"></div></div>
   <div class="viewport" id="viewport"><canvas id="world" aria-label="3D winter gallery. Select the door to enter." tabindex="0"></canvas><div id="labels"></div><button id="doorLabel" class="cloud-label" aria-label="Enter house">▣</button><button id="giftLabel" aria-label="Open gift" hidden>◆</button><div id="guideCue" aria-hidden="true"></div>
   <svg id="rotateGuide" aria-hidden="true" hidden><defs><marker id="rotateHead" markerWidth="18" markerHeight="18" refX="13" refY="9" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1L16 9 1 17 5 9Z" fill="#ffe1a0" stroke="#553925" stroke-width="2"/></marker></defs><path class="rotate-outline"/><path class="rotate-line" marker-end="url(#rotateHead)"/><path class="rotate-flow"/><circle r="7" fill="#fff1c6" stroke="#684323" stroke-width="3"><animateMotion dur="2.4s" repeatCount="indefinite"/></circle></svg></div>
   <div class="visit-guide" role="group" aria-label="Visual visit guide"><div id="guideSteps"></div></div>
   <div class="room-title" aria-hidden="true"><span>THE WINTER GALLERY</span><strong>Inside the house</strong></div>
   <div class="room-mobile-art"><strong>Gallery collection</strong><div id="mobileArtList"></div></div>
   <div class="ritual"><div class="ritual-icon">${icon('snow')}</div><div><small>WINTER RITUAL</small><strong id="progressText">Clear the heavy clouds</strong><div class="dots" id="dots"></div></div></div>
   <div class="scene-tag"><span class="live-dot"></span> WINTER COURTYARD</div>
  </section>
  <footer class="dock">
   <div class="presets" aria-label="Camera presets"><button data-view="overview" class="selected">Overview</button><button data-view="gallery">Gallery</button><button data-view="fireplace">Fireplace</button><button data-view="reset" title="Reset camera" aria-label="Reset camera">${icon('reset')}</button></div>
   <nav class="room-nav" aria-label="Explore the room"><button data-room="room" class="selected">Room</button><button data-room="art">Artworks</button><button data-room="fire">Hearth</button><button data-room="tree">Tree</button><button data-room="santa">Santa</button><button data-room="window">Window</button></nav>
   <div class="dock-actions"><button id="exit" class="ghost" hidden>Leave house</button><button id="audio" class="ghost" aria-label="Audio">${icon('sound')} <span>Audio</span></button><button id="spark" class="ghost">${icon('spark')} <span>Keep a Spark</span></button><button id="enterMain" class="primary">Enter house <span aria-hidden="true">→</span></button></div>
  </footer>
 </main>
 <canvas class="room-fade" id="curtain" width="160" height="90" aria-hidden="true"></canvas>
 <dialog id="modal"><div class="dialog-head"><span id="modalType" class="eyebrow"></span><button id="close" class="icon-btn" aria-label="Close">${icon('close')}</button></div><div id="modalBody"></div></dialog>
 <dialog id="guideStory" aria-label="A note for your visit"><div class="story-stars" aria-hidden="true">✦ ◆ ✦</div><p id="storyText"></p><button id="storyNext" class="primary" aria-label="Continue">Continue →</button></dialog>
 <div id="toast" role="status"></div>`;
const $=s=>document.querySelector(s);
const stage=$('#viewport'),canvas=$('#world');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(1);renderer.autoClear=false;
const scene=new T.Scene();let camera=new T.OrthographicCamera(-10,10,8,-8,.1,120);
const target=new T.Vector3(0,1.25,0),heroOffset=new T.Vector3(12,12,20);
camera.position.copy(target).add(heroOffset);camera.lookAt(target);
const model=buildScene(scene),post=new PixelPass(renderer);
let currentView='overview',transition=null,baseHeight=15,inside=false,trip=null;
let orbit=createDioramaOrbit(camera,canvas,{target,minDistance:5,maxDistance:48,minPolarAngle:.3,maxPolarAngle:1.48,onSelect:select,onChange:()=>{}});
orbit.controls.enableZoom=true;
const fx=effects(scene,()=>camera);
function refreshMobileArt(){
 let list=$('#mobileArtList');list.replaceChildren();
 model.arts.forEach((a,i)=>{
  let b=document.createElement('button'),im=document.createElement('img'),src=a.material.map.image;
  im.src=src.toDataURL?src.toDataURL():src.src;im.alt='';
  b.setAttribute('aria-label',artTitles[i]);b.append(im);b.onclick=()=>focusArt(i);list.append(b);
 });
}
let cleared=new Set(),heading=.35,wave=-10,t=0,last=performance.now(),fxTime=0,qaPaused=false,focusActive=false;

let artTitles=[...titles],artNotes=[...notes];
const reply=`Hello Cem,

I've read your letter, and please don't worry, you haven't bothered me at all. 

To be honest, I know that life's burdens aren't like things you can simply pack away and throw out overnight. I'm not going to give you empty promises and say that everything will magically get better tomorrow. I just want you to know that no matter how cold the world outside may be, there will always be "this warm home" waiting for you. And I promise, you won't be forgotten here. Just look at "the wall" over there - that is you.

You don't have to be perfectly good, successful, or "worthy" to ask for a little care and attention. I haven't brought a big box of presents this year. Instead, I just want to give you the one thing you asked for: a little reminder that whenever life feels too heavy, you don't have to deal with everything on your own in silence. I'm still here, and there will always be a place for you in "this home", where I'll be ready to listen to your stories whenever you need someone to talk to.

This Christmas, remember to enjoy a good meal and get a really good night's sleep.

— Your Santa`;
let original='Dear Santa,\n\nAdulthood has been heavy lately. I’m 25, and sometimes I feel like everyone else knows the way forward.\n\nI don’t need a big present. Even just a small reminder that I’m not forgotten would mean so much.\n\nWith hope,\nCem';
const cloudsLabels=model.clouds.map((c,i)=>{let el=document.createElement('button');el.className='cloud-label';el.textContent=c.name;el.addEventListener('click',()=>clearCloud(i));$('#labels').append(el);return el;});
cloudsLabels.forEach((el,i)=>{el.classList.add('clear-cloud');el.textContent=model.clouds[i].name;el.setAttribute('aria-label',model.clouds[i].name);});
const guideNames=['Rotate','Clear clouds','Enter house','Open gift','Explore art'];
const guideIcons=[
 icons.orbit,icons.snow,
 '<path d="M5 22V3h14v19M9 22V6l7 2v14M13 14h1"/>',
 '<path d="M3 10h18v4H3zM5 14v8h14v-8M12 10v12M12 10c-8-1-6-8-2-5l2 5c8-1 6-8 2-5z"/>',
 '<path d="M3 4h18v16H3zM6 16l5-6 4 5 3-3 3 4M15 8h3"/>'
];
const guideDone=new Set();
const guideStory=$('#guideStory');
const guideNotes={
 1:"I can feel how heavy things have been lately. Let's clear those clouds together.",
 2:"The sky feels lighter already. There is a warm place waiting for you inside.",
 3:"Come in and rest for a moment. I left a little gift for you in the corner.",
 4:"A small reminder that you are remembered. There are paintings here for you to explore, too.",
 5:"Take your time with these pictures. You can always return to this little winter gallery."
};
let guidePending=null;
let guideCurrent=1;
function canGuide(i){
 return guidePending===null&&!guideStory.open&&(guideDone.has(i)||i===1||guideDone.has(i-1));
}
function updateGuide(){
 let next=guideNames.findIndex((_,i)=>!guideDone.has(i+1));
 guideCurrent=inside?(!guideDone.has(4)?4:!guideDone.has(5)?5:-1):next<0?-1:next+1;
 if(!inside&&cleared.size>0&&cleared.size<model.clouds.length)guideCurrent=2;
 if(!inside&&guideDone.has(2)&&!guideDone.has(3))guideCurrent=3;
 if(inside&&guideCurrent>=0&&guideCurrent<4)guideCurrent=-1;
 $('#guideSteps').replaceChildren(...guideNames.map((name,index)=>{
  let i=index+1;
  let el=document.createElement('span');el.className='guide-step '+(guideDone.has(i)?'done':i===guideCurrent?'current':'');
  el.setAttribute('role','img');el.setAttribute('aria-label',name+(guideDone.has(i)?' completed':i===guideCurrent?' current step':''));el.title=name;
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true">'+guideIcons[index]+'</svg>';return el;
 }));
 cloudsLabels.forEach(b=>b.disabled=!canGuide(2));
 $('#doorLabel').disabled=$('#enterMain').disabled=!canGuide(3);
 $('#giftLabel').disabled=!canGuide(4);
}
function guideMark(i){
 if(!guideDone.has(i)&&canGuide(i)){guideDone.add(i);guidePending=i;updateGuide();}
}
$('#storyNext').onclick=()=>{guideStory.close();guidePending=null;updateGuide();};
guideStory.addEventListener('cancel',e=>e.preventDefault());
function showPendingStory(){
 if(guidePending===null||guideStory.open||trip||$('#modal').open||dragStart)return;
 $('#storyText').textContent=guideNotes[guidePending];guideStory.showModal();
}
updateGuide();
function updateGuideCue(){
 const cue=$('#guideCue');
 const arrow=$('#rotateGuide');
 arrow.toggleAttribute('hidden',true);
 if(guideCurrent<0||trip||modal.open||guidePending!==null||guideStory.open){cue.hidden=true;return;}
 if(guideCurrent===1){
  cue.hidden=true;arrow.toggleAttribute('hidden',false);
  const w=stage.clientWidth,h=stage.clientHeight;
  let corners=[];
  for(let x of [-8.5,8.5])for(let z of [-5.8,5.8]){
   let p=new T.Vector3(x,0,z).project(camera);
   corners.push({x:(p.x*.5+.5)*w,y:(-p.y*.5+.5)*h});
  }
  let left=Math.max(w*.06,Math.min(...corners.map(p=>p.x)));
  let right=Math.min(w*.94,Math.max(...corners.map(p=>p.x)));
  let y=Math.min(h*.84,Math.max(h*.65,Math.max(...corners.map(p=>p.y))+9));
  let bend=Math.min(95,h*.13);
  let d='M '+left+' '+(y-bend)+' C '+(left+(right-left)*.23)+' '+(y+35)+' '+(left+(right-left)*.77)+' '+(y+35)+' '+right+' '+(y-bend);
  arrow.setAttribute('viewBox','0 0 '+w+' '+h);
  arrow.querySelectorAll('path.rotate-outline,path.rotate-line,path.rotate-flow').forEach(p=>p.setAttribute('d',d));
  if(arrow.dataset.path!==d){
   arrow.dataset.path=d;arrow.querySelector('animateMotion').setAttribute('path',d);
  }
  return;
 }
 const remainingClouds=model.clouds.filter((_,i)=>!cleared.has(i));
 const nextCloud=remainingClouds.find(c=>{
  let p=c.g.position.clone().project(camera);return Math.abs(p.x)<.9&&Math.abs(p.y)<.85;
 })||remainingClouds[0]||model.clouds[0];
 let points=[
  null,new T.Vector3(0,1.4,2.7),
  nextCloud.g.position.clone().add(new T.Vector3(0,.18,0)),
  new T.Vector3(0,2,.5),model.gift.position.clone().add(new T.Vector3(0,.85,0)),
  model.arts[2].position.clone()
 ];
 let p=points[guideCurrent].project(camera);
 if(Math.abs(p.x)> .95||Math.abs(p.y)>.92){cue.hidden=true;return;}
 cue.hidden=false;cue.className='guide-cue '+(guideCurrent===1?'drag':guideCurrent===2?'cloud':'tap');
 cue.style.left=(p.x*.5+.5)*100+'%';cue.style.top=(-p.y*.5+.5)*100+'%';
 if(cue.dataset.mode!==String(guideCurrent===1)){
  cue.dataset.mode=String(guideCurrent===1);
  cue.innerHTML='<span class="cue-ring"></span><span class="cue-hand"><svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 2h3v3h3v3h3v3h3v3h4v6h-3v3H9v-3H6v-4H3V9h3v4h2V5H4z" fill="#fff0cf" stroke="#302634" stroke-width="2"/></svg></span>';
 }
}
$('#giftLabel').onclick=()=>openGift();
function updateProgress(){
 $('#progressText').textContent=cleared.size===4?'Your gift is unlocked':'Clear the heavy clouds';
 $('#dots').innerHTML=Array.from({length:4},(_,i)=>`<span class="${i<cleared.size?'filled':''}"></span>`).join('')+`<small>${cleared.size} / 4</small>`;
}
updateProgress();
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
 post.resize(w,h,camera.isPerspectiveCamera);fx.resize(w,h);
 let aspect=w/h;baseHeight=aspect<1.25?Math.max(19,23/aspect):14.2;
 if(camera.isPerspectiveCamera){camera.aspect=aspect;camera.fov=aspect<1?52:58;}
 else{camera.left=-baseHeight*aspect/2;camera.right=baseHeight*aspect/2;camera.top=baseHeight/2;camera.bottom=-baseHeight/2;}
 camera.updateProjectionMatrix();
}
function switchCamera(room){
 const oldTarget=orbit.controls.target.clone(),oldPos=camera.position.clone();orbit.dispose();
 camera=room?new T.PerspectiveCamera(58,1,.08,120):new T.OrthographicCamera(-10,10,8,-8,.1,120);
 camera.position.copy(oldPos);camera.lookAt(oldTarget);
 orbit=createDioramaOrbit(camera,canvas,{target:oldTarget,minDistance:room?2:5,maxDistance:room?9:48,minPolarAngle:room ? .9 : .3,maxPolarAngle:room?1.8:1.48,onSelect:select});
 if(room){orbit.controls.enabled=false;}
 resize();
}
new ResizeObserver(resize).observe(stage);resize();
function moveCamera(pos,tar,zoom=1){
 transition={from:camera.position.clone(),to:pos,fromT:orbit.controls.target.clone(),toT:tar,fromZ:camera.zoom,toZ:zoom,start:t};
}
function preset(name){
 if(trip)return;
 if(!inside&&name!=='overview'&&name!=='reset'){enter(name);return;}
 if(inside&&(name==='overview'||name==='reset')){leave();return;}
 if(inside){roomView(name==='fireplace'?'fire':'room');return;}
 currentView=name==='reset'?'overview':name;
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view===currentView));
 if(currentView==='overview')moveCamera(target.clone().add(heroOffset),target.clone(),1);
 if(currentView==='gallery'){let q=new T.Vector3(0,1.9,-2.8);moveCamera(new T.Vector3(0,5.5,13.8),q,2.05);}
 if(currentView==='fireplace'){let q=new T.Vector3(4.2,1.7,-1.8);moveCamera(new T.Vector3(.2,5.7,10.6),q,3.1);}
}
function enter(view='gallery'){
 if(inside||trip||!canGuide(3))return;
 orbit.controls.minDistance=2.5;
 transition=null;trip={kind:'enter',view,start:t,girl:model.girl.root.position.clone(),cam:camera.position.clone(),target:orbit.controls.target.clone(),zoom:camera.zoom};
 $('#doorLabel').hidden=true;
 setTraveling(true);
}
function setTraveling(active){
 document.body.classList.toggle('traveling',active);
 document.querySelectorAll('[data-room],#exit,#enterMain,#doorLabel,[data-view]').forEach(b=>b.disabled=active);
}
function leave(){
 if(!inside||trip)return;
 model.girl.root.visible=true;
 transition=null;trip={kind:'leave',start:t,girl:model.girl.root.position.clone(),cam:camera.position.clone(),target:orbit.controls.target.clone(),zoom:camera.zoom};
 setTraveling(true);
}
function roomView(view){
 if(!inside||trip)return;
 if(view==='art'&&!canGuide(5))return;
 if(view==='santa'&&!canGuide(4))return;
 if(view==='art'){showArtIndex();return;}
 currentView=view;
 document.querySelectorAll('[data-room]').forEach(b=>b.classList.toggle('selected',b.dataset.room===view));
 if(view==='santa'){showLetter(true);return;}
 if(view==='fire'||view==='tree'){showRoomDetail(view);return;}
 if(view==='window'){showRoomWindow();return;}
 currentView='room';
}
document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>roomView(b.dataset.room));
$('#doorLabel').onclick=()=>enter();$('#enterMain').onclick=()=>enter();$('#exit').onclick=leave;
function smooth(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);}
const curtain=$('#curtain'),curtainCtx=curtain.getContext('2d');
function setCurtain(amount){
 curtain.style.display=amount>0?'block':'none';
 if(amount<=0)return;
 let c=curtainCtx;
 if(amount>=1){c.fillStyle='#2b2029';c.fillRect(0,0,160,90);return;}
 c.clearRect(0,0,160,90);
 for(let y=0;y<90;y+=2)for(let x=0;x<160;x+=2){
  let hash=((x*73+y*151+19)%97)/97;
  let distance=Math.max(Math.abs(x-80)/80,Math.abs(y-45)/45);
  if(distance*.83+hash*.17<amount){
   c.fillStyle=hash>.78?'#392a30':'#2b2029';c.fillRect(x,y,2,2);
  }
 }
}
function updateTrip(){
 if(!trip){setCurtain(0);return;}
 let e=t-trip.start,g=model.girl.root;
 if(trip.kind==='enter'){
  let walk=smooth(e/1.5),open=smooth((e-1.15)/.65);
  if(!trip.switched){
   g.position.lerpVectors(trip.girl,new T.Vector3(0,.53,.35),walk);
   g.rotation.y=Math.PI*(walk>.97?1:.9);model.door.rotation.y=open*1.5;
  }
  let cover=smooth((e-1.8)/.52),reveal=smooth((e-2.32)/.55);
  setCurtain(e<2.32?cover:1-reveal);
  if(e>=2.32&&!trip.switched){
   setCurtain(1);trip.switched=true;inside=true;
   model.exterior.visible=false;model.room.visible=true;model.setInterior(true);
   document.body.classList.add('interior');switchCamera(true);
   camera.position.set(0,2.1,5.3);orbit.controls.target.set(0,1.75,-2.6);camera.zoom=1;orbit.controls.update();
   g.position.set(0,.53,-.45);$('#exit').hidden=false;
  }
  if(trip.switched){
   let w=smooth((e-2.32)/.98);
   g.position.lerpVectors(new T.Vector3(0,.53,-.45),new T.Vector3(-3.15,.53,.05),w);g.rotation.y=-1.8;
  }
  if(e>=3.3){
   let view=trip.view;trip=null;setTraveling(false);guideMark(3);updateGuide();heading=.35;currentView='room';setCurtain(0);refreshMobileArt();
   document.querySelectorAll('[data-room]').forEach(b=>b.classList.toggle('selected',b.dataset.room==='room'));
   if(view==='fireplace')roomView('fire');
  }
 }else{
  let w=smooth(e/1.1);
  if(!trip.switched){g.position.lerpVectors(trip.girl,new T.Vector3(0,.53,-.45),w);g.rotation.y=Math.PI;}
  let cover=smooth((e-1.1)/.52),reveal=smooth((e-1.62)/.55);
  setCurtain(e<1.62?cover:1-reveal);
  if(e>=1.62&&!trip.switched){
   setCurtain(1);trip.switched=true;inside=false;switchCamera(false);updateGuide();
   camera.position.copy(target).add(heroOffset);camera.zoom=1;orbit.controls.target.copy(target);orbit.controls.update();
   model.exterior.visible=true;model.room.visible=false;model.setInterior(false);model.door.rotation.y=1.5;
   document.body.classList.remove('interior');$('#exit').hidden=true;
   g.position.set(0,.53,.35);
  }
  if(trip.switched){
   let out=smooth((e-1.62)/1.05);
   g.position.lerpVectors(new T.Vector3(0,.53,.35),new T.Vector3(-1.45,.2,2.5),out);g.rotation.y=0;
   model.door.rotation.y=1.5*(1-smooth((e-2.35)/.4));
  }
  if(e>=2.8){trip=null;setTraveling(false);updateGuide();setCurtain(0);model.door.rotation.y=0;currentView='overview';$('#doorLabel').hidden=false;}
 }
 camera.updateProjectionMatrix();orbit.controls.update();
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>preset(b.dataset.view));
canvas.addEventListener('pointerdown',()=>{transition=null;});
const ray=new T.Raycaster(),ndc=new T.Vector2();
function rayAt(e){let b=canvas.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(ndc,camera);}
function select(e){
 if(trip)return;
 rayAt(e);
 let hit=ray.intersectObjects(model.hits,false).find(h=>{
  let {kind,id}=h.object.userData;
  if(kind==='door')return !inside;
  if(!inside&&['art','santa','gift'].includes(kind))return false;
  if(inside&&['cloud','mail'].includes(kind))return false;
  if(kind==='girl'&&!model.girl.root.visible)return false;
  return kind!=='cloud'||!cleared.has(id);
 });
 if(hit){let {kind,id}=hit.object.userData;let p=hit.object.position.clone();
  if(kind==='door'){enter();return;}
  if(kind==='cloud'){clearCloud(id);return;}
  if(kind==='art'){focusArt(id);return;}
  if(kind==='mail'){fx.burst('halo',p);showLetter(false);return;}
  if(kind==='gift'){openGift();return;}
  if(kind==='santa'){wave=t;fx.burst('chest',p);showLetter(true);return;}
  if(kind==='girl'){fx.burst('heart',model.girl.root.position.clone().add(new T.Vector3(0,2,0)));notify('Your companion is ready to walk with you.');return;}
 }
}
function openGift(){
 if(!inside||trip||!canGuide(4))return;
 if(cleared.size<4){notify('Leave the house and clear the four clouds to unlock your gift.');return;}
 wave=t;guideMark(4);showLetter(true);
}
let dragStart=null;
canvas.addEventListener('pointerdown',e=>{if(!inside&&!trip)dragStart={x:e.clientX,y:e.clientY};});
window.addEventListener('pointermove',e=>{
 if(dragStart&&Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>12)dragStart.moved=true;
});
window.addEventListener('pointerup',()=>{if(dragStart?.moved)guideMark(1);dragStart=null;});
window.addEventListener('pointercancel',()=>{dragStart=null;});
canvas.addEventListener('pointermove',e=>{rayAt(e);canvas.style.cursor=ray.intersectObjects(model.hits,false).some(h=>h.object.userData.kind!=='cloud'||!cleared.has(h.object.userData.id))?'pointer':'grab';});
function clearCloud(i){
 if(cleared.has(i)||!canGuide(2))return;
 let c=model.clouds[i];
 cleared.add(i);c.g.visible=false;c.h.visible=false;cloudsLabels[i].hidden=true;
 fx.burst('confetti',c.g.position);fx.burst('heart',c.g.position);
 updateProgress();
 if(cleared.size===model.clouds.length)guideMark(2);
 updateGuide();
}
function notify(msg){let el=$('#toast');el.textContent=msg;el.classList.add('on');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('on'),3200);}
const modal=$('#modal'),body=$('#modalBody');
function open(type){$('#modalType').textContent=type;modal.classList.toggle('art-panel',type.startsWith('GALLERY')||type==='ART COLLECTION'||type==='SNOWFALL WINDOW');if(!modal.open)modal.showModal();}
function close(){modal.close();}
$('#close').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close();});modal.addEventListener('close',()=>{
 if(['CHRISTMAS GIFT','MAILBOX NO. 25'].includes($('#modalType').textContent)){
  let p=inside?model.gift.position.clone().add(new T.Vector3(0,1,0)):model.girl.root.position.clone().add(new T.Vector3(0,1,0));
  fx.burst('chest',p);fx.burst('halo',p);
 }
 if(inside){currentView='room';document.querySelectorAll('[data-room]').forEach(b=>b.classList.toggle('selected',b.dataset.room==='room'));}
 else if(focusActive)preset(currentView);
 focusActive=false;
});
function node(tag,txt,cls){let n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;return n;}
function focusArt(i){
 if(!canGuide(5))return;
 if(inside){showArt(i);return;}
 model.girl.root.visible=true;
 let q=model.arts[i].position.clone();focusActive=true;
 if(inside)moveCamera(q.clone().add(new T.Vector3(0,.12,2.65)),q,1);
 else moveCamera(q.clone().add(new T.Vector3(2,1.1,6)),q,1.5);
 fx.burst('halo',q);showArt(i);
}
function showRoomDetail(view){
 let fire=view==='fire';
 body.replaceChildren(node('h2',fire?'The hearth':'The Christmas tree'),
  node('p',fire?'A gentle fire warms the gallery. Take a moment to rest by its glow.':'The tree is dressed in golden lights, with little gifts waiting beneath its branches.','letter-text'));
 open(fire?'HEARTH':'CHRISTMAS TREE');
}
function showRoomWindow(){
 let view=document.createElement('canvas');view.id='windowCanvas';view.width=320;view.height=168;view.setAttribute('aria-label','Animated snowy landscape');
 body.replaceChildren(node('h2','Snowfall window'),view,node('p','Watch the snow drift across the quiet mountains.','letter-text'));
 drawWinterView(view,t);open('SNOWFALL WINDOW');
}
function showArtIndex(){
 if(!canGuide(5))return;
 body.replaceChildren(node('h2','The art collection'),node('p','Choose a painting to view it up close.','letter-text'));
 let grid=document.createElement('div');grid.className='art-index';
 model.arts.forEach((a,i)=>{
  let b=document.createElement('button'),im=document.createElement('img'),source=a.material.map.image;
  im.src=source.toDataURL?source.toDataURL():source.src;im.alt='';
  b.append(im,node('span',artTitles[i]));b.onclick=()=>focusArt(i);grid.append(b);
 });
 body.append(grid);open('ART COLLECTION');
}
function showArt(i){
 guideMark(5);
 body.replaceChildren();body.append(node('h2',artTitles[i]),node('p',artNotes[i],'letter-text'));
 let preview=document.createElement('img'),source=model.arts[i].material.map.image;
 preview.className='art-preview';preview.alt=artTitles[i];preview.src=source.toDataURL?source.toDataURL():source.src;body.prepend(preview);
 open('GALLERY · 0'+(i+1));
}
function showLetter(santa){body.replaceChildren(node('h2',santa?'A reply from Santa':'A letter to Santa'),node('p',santa?reply:original,'letter-text'));open(santa?'CHRISTMAS GIFT':'MAILBOX NO. 25');}
$('#spark').onclick=()=>{let pts=[model.santa.root.position,model.girl.root.position,...model.arts.map(a=>a.position)];pts.forEach(p=>fx.burst('halo',p.clone().add(new T.Vector3(0,.7,0))));fx.burst('confetti',model.gift.position);notify('A little warmth, just for you.');};
const galleryAudio=createGalleryAudio();
function audioPanel(){
 body.replaceChildren(node('h2','Audio'));
 let values=galleryAudio.getVolumes();
 for(let [key,title] of [['ambience','Environment volume'],['music','Music volume']]){
  let label=node('label',title,'volume-label'),value=node('span',Math.round(values[key]*100)+'%');
  let range=document.createElement('input');range.type='range';range.min=0;range.max=1;range.step=.01;range.value=values[key];
  range.setAttribute('aria-label',title);
  range.oninput=()=>{galleryAudio.setVolume(key,+range.value);value.textContent=Math.round(+range.value*100)+'%';};
  label.append(value,range);body.append(label);
 }
 open('SOUND ROOM');
}
$('#audio').onclick=audioPanel;
function frame(now){
 let dt=qaPaused?0:Math.min(.05,(now-last)/1000);last=now;t+=dt;
 updateTrip();
 galleryAudio.update(inside,dt);
 showPendingStory();
 if(transition){let a=Math.min(1,(t-transition.start)/.8),s=a*a*(3-2*a);camera.position.lerpVectors(transition.from,transition.to,s);orbit.controls.target.lerpVectors(transition.fromT,transition.toT,s);camera.zoom=T.MathUtils.lerp(transition.fromZ,transition.toZ,s);camera.updateProjectionMatrix();if(a===1)transition=null;}
 orbit.controls.update();
 let g=model.girl;
 if(!trip)g.root.rotation.y=heading;
 let stride=trip?Math.sin(t*10)*.55:Math.sin(t*1.6)*.018;
 if(!trip&&inside)g.root.position.y=.53;
 model.girlHit.position.x=g.root.position.x;model.girlHit.position.z=g.root.position.z;model.girlHit.position.y=g.root.position.y+1;
 g.legs[0].rotation.x=stride;g.legs[1].rotation.x=-stride;
 g.arms[0].rotation.x=-stride*.6;g.arms[1].rotation.x=stride*.45;
 g.scarf.rotation.z=Math.sin(t*2.1)*.13;g.head.rotation.y=Math.sin(t*.7)*.16;g.body.rotation.z=Math.sin(t*1.8)*.018;
 model.snowScarf.rotation.z=Math.sin(t*1.5)*.12;
 let s=model.santa;s.head.rotation.y=Math.sin(t*.6)*.12;s.arms[0].rotation.z=t-wave<3?-1.9+Math.sin((t-wave)*10)*.3:Math.sin(t*1.4)*.025;
 model.hearth.intensity=inside?5+Math.sin(t*9)*.4+Math.sin(t*14)*.4:0;model.fire.scale.y=.92+Math.sin(t*8)*.08;
 model.ambient.intensity=1.15+cleared.size*.07;
 model.snowAt(t);
 model.clouds.forEach((c,i)=>{c.g.visible=!inside&&!trip&&!cleared.has(i);c.g.position.x=c.base.x+Math.sin(t*.35+i)*.16;c.h.position.x=c.g.position.x;let p=c.g.position.clone().add(new T.Vector3(0,.8,0)).project(camera);let el=cloudsLabels[i];el.hidden=inside||!!trip||cleared.has(i);el.style.left=(p.x*.5+.5)*100+'%';el.style.top=(-p.y*.5+.5)*100+'%';});
 let doorLabel=$('#doorLabel'),dp=new T.Vector3(0,3.05,.6).project(camera);
 doorLabel.hidden=inside||!!trip||camera.position.z<1;
 doorLabel.style.left=(dp.x*.5+.5)*100+'%';doorLabel.style.top=(-dp.y*.5+.5)*100+'%';
 let giftLabel=$('#giftLabel'),gp=model.gift.position.clone().add(new T.Vector3(0,1,0)).project(camera);
 giftLabel.hidden=!inside||!!trip;giftLabel.style.left=(gp.x*.5+.5)*100+'%';giftLabel.style.top=(-gp.y*.5+.5)*100+'%';
 fx.render(t,dt,inside);post.render(scene,camera);
 updateGuideCue();
 let windowCanvas=$('#windowCanvas');if(windowCanvas&&modal.open)drawWinterView(windowCanvas,t);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.galleryQA={scene,get camera(){return camera;},get orbit(){return orbit;},get transitioning(){return !!trip;},model,preset,clearCloud,setTime(value){qaPaused=true;t=Math.max(0,value);},resume(){qaPaused=false;},get time(){return t;}};
