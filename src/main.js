import * as T from 'three';
import {createDioramaOrbit} from './vendor/diorama/orbit.js';
import {PixelPass} from './pixel.js';
import {buildScene} from './scene.js';
import {effects} from './effects.js';
import {titles,notes,photoTexture} from './art.js';
import {drawWinterView} from './winter-window.js';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import './style.css';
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
   <h1>A Small Reminder <em>for <span id="recipient">Cem</span></em></h1>
   <p>A little winter world, made just for you.</p></div>
  </section>
  <section class="stage" aria-label="Interactive winter diorama">
   <div class="sky" aria-hidden="true"><div class="stars"></div><div class="moon"></div></div>
   <div class="viewport" id="viewport"><canvas id="world" aria-label="3D winter gallery. Select the door to enter." tabindex="0"></canvas><div id="labels"></div><button id="doorLabel" class="cloud-label">Enter house</button><button id="giftLabel" hidden>Open gift</button></div>
   <details class="visit-guide"><summary><span class="guide-icon">?</span><span><small>VISIT GUIDE</small><strong id="guideCurrent"></strong><span id="guideHint"></span></span><span class="guide-chevron">▾</span></summary><ol id="guideSteps"></ol></details>
   <div class="room-title" aria-hidden="true"><span>THE WINTER GALLERY</span><strong>Inside the house</strong></div>
   <div class="room-mobile-art"><strong>Gallery collection</strong><div id="mobileArtList"></div></div>
   <div class="ritual"><div class="ritual-icon">${icon('snow')}</div><div><small>WINTER RITUAL</small><strong id="progressText">Clear the heavy clouds</strong><div class="dots" id="dots"></div></div></div>
   <div class="scene-tag"><span class="live-dot"></span> WINTER COURTYARD</div>
  </section>
  <footer class="dock">
   <div class="hint">${icon('orbit')} <span>Drag to orbit <b>·</b> WASD to walk <b>·</b> Click the door to enter</span></div>
   <div class="presets" aria-label="Camera presets"><button data-view="overview" class="selected">Overview</button><button data-view="gallery">Gallery</button><button data-view="fireplace">Fireplace</button><button data-view="reset" title="Reset camera" aria-label="Reset camera">${icon('reset')}</button></div>
   <nav class="room-nav" aria-label="Explore the room"><button data-room="room" class="selected">Room</button><button data-room="art">Artworks</button><button data-room="fire">Hearth</button><button data-room="tree">Tree</button><button data-room="santa">Santa</button><button data-room="window">Window</button></nav>
   <div class="dock-actions"><button id="exit" class="ghost" hidden>Leave house</button><button id="audio" class="ghost" aria-label="Audio">${icon('sound')} <span>Audio</span></button><button id="curator" class="ghost" aria-label="Curator mode">${icon('edit')} <span>Curator</span></button><button id="spark" class="ghost">${icon('spark')} <span>Keep a Spark</span></button><button id="enterMain" class="primary">Enter house <span aria-hidden="true">→</span></button></div>
  </footer>
 </main>
 <canvas class="room-fade" id="curtain" width="160" height="90" aria-hidden="true"></canvas>
 <dialog id="modal"><div class="dialog-head"><span id="modalType" class="eyebrow"></span><button id="close" class="icon-btn" aria-label="Close">${icon('close')}</button></div><div id="modalBody"></div></dialog>
 <input id="track" type="file" accept=".mp3,.wav,.webm,audio/*" hidden/>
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
let cleared=new Set(),keys=new Set(),walkTarget=null,heading=.35,wave=-10,giftOpened=Infinity,t=0,last=performance.now(),fxTime=0,qaPaused=false,focusActive=false;
let giftName='Cem';
let artTitles=[...titles],artNotes=[...notes];
let reply='Dear Cem,\n\nI received your letter. I know how heavy the days can feel when you have been carrying so much for so long. I want you to know that you have never been forgotten.\n\nYou have made it through every difficult day so far. Rest when you need to. Take the small joys with you. There is always a little warmth waiting here for you.\n\nWith love,\nSanta';
let original='Dear Santa,\n\nAdulthood has been heavy lately. I’m 25, and sometimes I feel like everyone else knows the way forward.\n\nI don’t need a big present. Even just a small reminder that I’m not forgotten would mean so much.\n\nWith hope,\nCem';
const cloudsLabels=model.clouds.map((c,i)=>{let el=document.createElement('button');el.className='cloud-label';el.textContent=c.name;el.addEventListener('click',()=>clearCloud(i));$('#labels').append(el);return el;});
cloudsLabels.forEach((el,i)=>{el.classList.add('clear-cloud');el.setAttribute('aria-label',model.clouds[i].name);el.title='Click to clear this cloud';});
const guideItems=[
 ['Move','Click the snow to walk there, or use WASD / arrow keys.'],
 ['Rotate','Drag the scene to rotate your view.'],
 ['Clear clouds','Click each glowing cloud to clear all four.'],
 ['Enter the house','Click the door or Enter house.'],
 ['Open the gift','Click the gift in the middle of the room.'],
 ['Explore the art','Click a painting or choose Artworks.']
];
const guideDone=new Set();
function updateGuide(){
 let current;
 if(inside){
  current=!guideDone.has(2)?2:!guideDone.has(4)?4:!guideDone.has(5)?5:-1;
 }else{
  current=guideDone.has(2)?(guideDone.has(4)&&guideDone.has(5)?-1:3):guideItems.findIndex((_,i)=>i<3&&!guideDone.has(i));
 }
 $('#guideCurrent').textContent=current<0?'Visit complete':(current+1)+' / 6 · '+guideItems[current][0];
 $('#guideHint').textContent=inside&&current===2?'Leave the house to clear the glowing clouds.':current<0?'You can keep exploring the gallery.':guideItems[current][1];
 $('#guideSteps').replaceChildren(...guideItems.map(([title,description],i)=>{
  let li=document.createElement('li');li.className=guideDone.has(i)?'done':i===current?'current':'';
  let strong=document.createElement('strong');strong.textContent=title;
  let p=document.createElement('span');p.textContent=description;li.append(strong,p);return li;
 }));
}
function guideMark(i){if(!guideDone.has(i)){guideDone.add(i);updateGuide();}}
updateGuide();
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
 if(inside||trip)return;
 orbit.controls.minDistance=2.5;
 transition=null;walkTarget=null;keys.clear();trip={kind:'enter',view,start:t,girl:model.girl.root.position.clone(),cam:camera.position.clone(),target:orbit.controls.target.clone(),zoom:camera.zoom};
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
 transition=null;walkTarget=null;keys.clear();trip={kind:'leave',start:t,girl:model.girl.root.position.clone(),cam:camera.position.clone(),target:orbit.controls.target.clone(),zoom:camera.zoom};
 setTraveling(true);
}
function roomView(view){
 if(!inside||trip)return;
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
  if(e>=2.8){trip=null;setTraveling(false);setCurtain(0);model.door.rotation.y=0;currentView='overview';$('#doorLabel').hidden=false;}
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
 let floor=ray.intersectObject(model.floor)[0];
 if(floor){let p=floor.point;if(validWalk(p.x,p.z))walkTarget=p.clone();}
}
function openGift(){
 if(!inside||trip)return;
 if(cleared.size<4){notify('Leave the house and clear the four clouds to unlock your gift.');return;}
 giftOpened=t;wave=t;guideMark(4);fx.burst('chest',model.gift.position);showLetter(true);
}
let dragStart=null;
canvas.addEventListener('pointerdown',e=>{if(!inside&&!trip)dragStart={x:e.clientX,y:e.clientY};});
window.addEventListener('pointermove',e=>{
 if(dragStart&&Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>12){guideMark(1);dragStart=null;}
});
window.addEventListener('pointerup',()=>{dragStart=null;});
window.addEventListener('pointercancel',()=>{dragStart=null;});
canvas.addEventListener('pointermove',e=>{rayAt(e);canvas.style.cursor=ray.intersectObjects(model.hits,false).some(h=>h.object.userData.kind!=='cloud'||!cleared.has(h.object.userData.id))?'pointer':'grab';});
function clearCloud(i){
 if(cleared.has(i))return;cleared.add(i);let c=model.clouds[i];c.g.visible=false;c.h.visible=false;cloudsLabels[i].hidden=true;
 fx.burst('confetti',c.g.position);fx.burst('heart',c.g.position);updateProgress();
 if(cleared.size===4){guideMark(2);notify('The Christmas gift is unlocked.');}
}
function notify(msg){let el=$('#toast');el.textContent=msg;el.classList.add('on');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('on'),3200);}
const modal=$('#modal'),body=$('#modalBody');
function open(type){$('#modalType').textContent=type;modal.classList.toggle('art-panel',type.startsWith('GALLERY')||type==='ART COLLECTION'||type==='SNOWFALL WINDOW');if(!modal.open)modal.showModal();keys.clear();walkTarget=null;}
function close(){modal.close();}
$('#close').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close();});modal.addEventListener('close',()=>{
 if(inside){currentView='room';document.querySelectorAll('[data-room]').forEach(b=>b.classList.toggle('selected',b.dataset.room==='room'));}
 else if(focusActive)preset(currentView);
 focusActive=false;
});
function node(tag,txt,cls){let n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;return n;}
function saveGift(){
 try{let photos=model.arts.map(a=>{let im=a.material.map.image;if(im.toDataURL)return im.toDataURL();let c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);return c.toDataURL();});
  localStorage.setItem('winter-gift',JSON.stringify({giftName,reply,artTitles,artNotes,photos}));return true;
 }catch{return false;}
}
function focusArt(i){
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
 let resolution=document.createElement('select');resolution.className='resolution';resolution.setAttribute('aria-label','Pixel resolution');
 for(let size of [32,48,64]){let o=document.createElement('option');o.value=size;o.textContent=size+' × '+size+' pixels';resolution.append(o);}resolution.value='48';body.append(resolution);
 let label=node('label','Replace this artwork','file-label'),input=document.createElement('input');input.type='file';input.accept='image/*';label.append(input);body.append(label);
 input.onchange=async()=>{if(!input.files[0])return;try{let tex=await photoTexture(input.files[0],+resolution.value);model.arts[i].material.map.dispose();model.arts[i].material.map=tex;model.arts[i].material.needsUpdate=true;preview.src=tex.image.toDataURL();refreshMobileArt();notify(saveGift()?'Artwork updated and saved.':'Artwork updated for this session.');}catch{notify('Could not read that image.');}};
 open('GALLERY · 0'+(i+1));
}
function showLetter(santa){body.replaceChildren(node('h2',santa?'A reply from Santa':'A letter to Santa'),node('p',santa?reply:original,'letter-text'));open(santa?'CHRISTMAS GIFT':'MAILBOX NO. 25');}
$('#spark').onclick=()=>{let pts=[model.santa.root.position,model.girl.root.position,...model.arts.map(a=>a.position)];pts.forEach(p=>fx.burst('halo',p.clone().add(new T.Vector3(0,.7,0))));fx.burst('confetti',model.gift.position);notify('A little warmth, just for you.');};
function validWalk(x,z){
 if(inside)return false;
 if(z<.7)return false;
 if(x< -7.1||x>7||z< -4.5||z>5.1)return false;
 if(Math.abs(x)>5.3&&z<.4)return false;
 if(x>3.5&&z<-.8)return false;
 if(x>1.5&&x<3&&z>1.5&&z<2.9)return false;
 if(Math.hypot(x+3.6,z-2.4)<.85||Math.hypot(x+5.1,z-3.3)<.7)return false;
 return true;
}
window.addEventListener('keydown',e=>{
 if(inside||trip||modal.open||/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)||e.altKey)return;
 let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);walkTarget=null;}
 if(k==='r')preset('reset');
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
// Local audio playback is opt-in. Uploaded tracks stay in this browser session.
let audioUrl=null,playing=false,volume=.45,tone=null,player=null,gain=null;
async function initAudio(){
 if(!tone){tone=await import('tone');gain=new tone.Gain(volume).toDestination();}
 await tone.start();
}
function audioPanel(){
 body.replaceChildren(node('h2','Gallery audio'),node('p','Choose a personal ambient track to accompany your visit.','letter-text'));
 let row=document.createElement('div');row.className='audio-row';
 let toggle=node('button',playing?'Pause track':'Play track','primary');toggle.onclick=async()=>{if(!player){$('#track').click();return;}try{await initAudio();if(playing){player.stop();playing=false;}else{player.start();playing=true;}toggle.textContent=playing?'Pause track':'Play track';}catch{notify('Unable to play this track.');}};
 let upload=node('button','Upload Custom Track','ghost');upload.onclick=()=>$('#track').click();row.append(toggle,upload);body.append(row);
 let label=node('label','Volume','volume-label'),range=document.createElement('input');range.type='range';range.min=0;range.max=1;range.step=.01;range.value=volume;range.oninput=()=>{volume=+range.value;if(gain)gain.gain.rampTo(volume,.15);};label.append(range);body.append(label);open('SOUND ROOM');
}
$('#audio').onclick=audioPanel;
$('#track').onchange=async()=>{let f=$('#track').files[0];if(!f)return;
 try{await initAudio();if(player){player.stop();player.dispose();player=null;}if(audioUrl)URL.revokeObjectURL(audioUrl);
  audioUrl=URL.createObjectURL(f);player=new tone.Player({loop:true,fadeIn:.8,fadeOut:.5}).connect(gain);
  await player.load(audioUrl);player.start();playing=true;notify('Custom track is playing.');audioPanel();
 }catch{player?.dispose();player=null;playing=false;notify('Unable to play this track.');}
 $('#track').value='';
};
function curator(){
 body.replaceChildren(node('h2','Edit your gift'),node('p','Personalize the gallery for someone special. Changes are saved in this browser.','letter-text'));
 let form=document.createElement('form');form.className='edit-form';
 function field(label,value,multi=false){let l=node('label',label),el=document.createElement(multi?'textarea':'input');el.value=value;l.append(el);form.append(l);return el;}
 let name=field('Recipient name',giftName),letter=field('Santa’s reply',reply,true);
 let fields=artTitles.map((s,i)=>({title:field('Artwork '+(i+1)+' title',s),note:field('Caption',artNotes[i]),file:null}));
 fields.forEach((f,i)=>{let l=node('label','Photo for frame '+(i+1)),input=document.createElement('input');input.type='file';input.accept='image/*';l.append(input);form.append(l);f.file=input;});
 let save=node('button','Save gift','primary');save.type='submit';form.append(save);body.append(form);
 form.onsubmit=async e=>{e.preventDefault();giftName=name.value.trim()||'Cem';$('#recipient').textContent=giftName;reply=letter.value;
  for(let i=0;i<5;i++){artTitles[i]=fields[i].title.value;artNotes[i]=fields[i].note.value;let file=fields[i].file.files[0];if(file){try{let tex=await photoTexture(file,48);model.arts[i].material.map.dispose();model.arts[i].material.map=tex;model.arts[i].material.needsUpdate=true;}catch{notify('Could not read a photo.');}}}
  let saved=saveGift();close();notify(saved?'Your gift has been saved.':'Changes are available for this session.');
 };
 open('CURATOR MODE');
}
$('#curator').onclick=curator;
try{let saved=JSON.parse(localStorage.getItem('winter-gift'));if(saved){giftName=saved.giftName;reply=saved.reply;artTitles=saved.artTitles;artNotes=saved.artNotes;$('#recipient').textContent=giftName;saved.photos?.forEach((src,i)=>{if(!src)return;let im=new Image();im.onload=()=>{let tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=tex.minFilter=T.NearestFilter;tex.needsUpdate=true;model.arts[i].material.map.dispose();model.arts[i].material.map=tex;model.arts[i].material.needsUpdate=true;};im.src=src;});}}catch{}
function frame(now){
 let dt=qaPaused?0:Math.min(.05,(now-last)/1000);last=now;t+=dt;
 updateTrip();
 if(transition){let a=Math.min(1,(t-transition.start)/.8),s=a*a*(3-2*a);camera.position.lerpVectors(transition.from,transition.to,s);orbit.controls.target.lerpVectors(transition.fromT,transition.toT,s);camera.zoom=T.MathUtils.lerp(transition.fromZ,transition.toZ,s);camera.updateProjectionMatrix();if(a===1)transition=null;}
 orbit.controls.update();
 let g=model.girl,dx=0,dz=0;
 if(keys.has('w')||keys.has('arrowup'))dz-=1;if(keys.has('s')||keys.has('arrowdown'))dz+=1;
 if(keys.has('a')||keys.has('arrowleft'))dx-=1;if(keys.has('d')||keys.has('arrowright'))dx+=1;
 if(walkTarget){dx=walkTarget.x-g.root.position.x;dz=walkTarget.z-g.root.position.z;if(Math.hypot(dx,dz)<.2){walkTarget=null;dx=dz=0;}}
 let moving=Math.hypot(dx,dz)>0;
 if(moving){let n=Math.hypot(dx,dz);dx/=n;dz/=n;let x=g.root.position.x+dx*dt*1.7,z=g.root.position.z+dz*dt*1.7;
  if(validWalk(x,z)){g.root.position.x=x;g.root.position.z=z;heading=Math.atan2(dx,dz);guideMark(0);}else{walkTarget=null;moving=false;}}
 if(!trip)g.root.rotation.y=heading;
 let stride=(moving||trip)?Math.sin(t*10)*.55:Math.sin(t*1.6)*.018;
 if(!trip&&inside)g.root.position.y=.53;
 model.girlHit.position.x=g.root.position.x;model.girlHit.position.z=g.root.position.z;model.girlHit.position.y=g.root.position.y+1;
 g.legs[0].rotation.x=stride;g.legs[1].rotation.x=-stride;
 g.arms[0].rotation.x=-stride*.6;g.arms[1].rotation.x=stride*.45;
 g.scarf.rotation.z=Math.sin(t*2.1)*.13;g.head.rotation.y=Math.sin(t*.7)*.16;g.body.rotation.z=Math.sin(t*1.8)*.018;
 model.snowScarf.rotation.z=Math.sin(t*1.5)*.12;
 model.lid.rotation.x=-Math.min(1,Math.max(0,(t-giftOpened)*2))*1.85;
 let s=model.santa;s.head.rotation.y=Math.sin(t*.6)*.12;s.arms[0].rotation.z=t-wave<3?-1.9+Math.sin((t-wave)*10)*.3:Math.sin(t*1.4)*.025;
 model.hearth.intensity=(inside?5:18)+Math.sin(t*9)*(inside ? .4 : 1.4)+Math.sin(t*14)*.4;model.fire.scale.y=.92+Math.sin(t*8)*.08;
 model.ambient.intensity=1.15+cleared.size*.07;
 model.snowAt(t);
 model.clouds.forEach((c,i)=>{c.g.visible=!inside&&!trip&&!cleared.has(i);c.g.position.x=c.base.x+Math.sin(t*.35+i)*.16;c.h.position.x=c.g.position.x;let p=c.g.position.clone().add(new T.Vector3(0,.8,0)).project(camera);let el=cloudsLabels[i];el.hidden=inside||!!trip||cleared.has(i);el.style.left=(p.x*.5+.5)*100+'%';el.style.top=(-p.y*.5+.5)*100+'%';});
 let doorLabel=$('#doorLabel'),dp=new T.Vector3(0,3.05,.6).project(camera);
 doorLabel.hidden=inside||!!trip||camera.position.z<1;
 doorLabel.style.left=(dp.x*.5+.5)*100+'%';doorLabel.style.top=(-dp.y*.5+.5)*100+'%';
 let giftLabel=$('#giftLabel'),gp=model.gift.position.clone().add(new T.Vector3(0,1.35,0)).project(camera);
 giftLabel.hidden=!inside||!!trip;giftLabel.style.left=(gp.x*.5+.5)*100+'%';giftLabel.style.top=(-gp.y*.5+.5)*100+'%';
 fx.render(t,dt,inside);post.render(scene,camera);
 let windowCanvas=$('#windowCanvas');if(windowCanvas&&modal.open)drawWinterView(windowCanvas,t);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.galleryQA={scene,get camera(){return camera;},get orbit(){return orbit;},get transitioning(){return !!trip;},model,preset,clearCloud,setTime(value){qaPaused=true;t=Math.max(0,value);},resume(){qaPaused=false;},get time(){return t;}};
