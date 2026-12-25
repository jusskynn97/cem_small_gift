import * as T from 'three';
import {random} from './art.js';

// A recessed, layered winter landscape. Local +Z faces the room.
export function makeWinterWindow(parent,box,side,z){
 const g=new T.Group();parent.add(g);g.position.set(side*5.78,2.5,z);
 g.rotation.y=side<0?Math.PI/2:-Math.PI/2;
 const R=random(side<0?240:481);
 const wood='#59392d',trim='#a87548';
 for(let d of [-1,1]){
  box(d*1.48,0,.04,.18,1.98,.25,wood,g);
  box(d*1.39,0,.18,.055,1.72,.07,trim,g);
  box(0,d*.89,.06,3.08,.16,.26,wood,g);
 }
 box(0,-.99,.15,3.3,.14,.48,trim,g);
 box(0,-.90,-.08,2.78,.055,.36,'#d3e1e9',g);
 box(0,0,.13,.085,1.65,.1,wood,g);
 box(0,.17,.13,2.8,.075,.1,wood,g);
 function flat(w,h,x,y,z,col){
  let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));
  m.position.set(x,y,z);g.add(m);return m;
 }
 flat(12,8,0,0,-3.6,'#304b6b');
 for(let i=0;i<7;i++)flat(12,.3,0,1.7-i*.3,-3.57,['#243b5b','#294262','#304b6b','#395573','#46617c','#526e85','#607b90'][i]);
 let moon=new T.Mesh(new T.CircleGeometry(.22,16),new T.MeshBasicMaterial({color:'#f3d7a1',side:T.DoubleSide}));
 moon.position.set(.87,.62,-3.53);g.add(moon);
 flat(12,2,0,-1.6,-3.5,'#58728b');
 // Distant stepped mountain silhouettes.
 function ridge(points,z,col){
  let s=new T.Shape();s.moveTo(-6,-3);for(let [x,y] of points)s.lineTo(x,y);
  s.lineTo(6,-3);s.closePath();
  let m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));
  m.position.z=z;g.add(m);
 }
 ridge([[-6,-.4],[-4,.45],[-3,.1],[-2,.7],[-1.2,.7],[-1.2,.35],[0,.35],[0,.65],[1,.65],[1,1],[2,.4],[3,.7],[4,-.1],[6,.4]],-3.2,'#819ab2');
 ridge([[-6,-.6],[-4,.05],[-2,.3],[-1,-.1],[0,.08],[1,.36],[2,.1],[3,.4],[4,-.1],[6,.2]],-2.7,'#a8bdca');
 ridge([[-6,-.9],[-4,-.5],[-2,-.65],[-1,-.4],[1,-.6],[3,-.36],[5,-.55],[6,-.4]],-1.9,'#d0dce1');
 for(let i=0;i<19;i++){
  let x=-3.4+i*.38, h=.24+R()*.48,zz=-2.05+R()*.65;
  let pine=new T.Mesh(new T.ConeGeometry(h*.28,h,5),new T.MeshBasicMaterial({color:i%2?'#365a66':'#486b75'}));
  pine.position.set(x,-.72+h*.5,zz);g.add(pine);
  let cap=new T.Mesh(new T.ConeGeometry(h*.13,h*.4,5),new T.MeshBasicMaterial({color:'#c4d6df'}));
  cap.position.set(x,-.72+h*.82,zz);g.add(cap);
 }
 for(let i=0;i<28;i++){
  let star=flat(.017,.017,(R()-.5)*6,.65+R()*1.4,-3.5,i%3?'#c1d5e5':'#f2d8a0');
 }
 let glass=new T.Mesh(new T.PlaneGeometry(2.77,1.63),new T.MeshBasicMaterial({
  color:'#a5d0e5',transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide
 }));glass.position.z=.09;g.add(glass);
 const flakes=Array.from({length:100},()=>({x:(R()-.5)*2.72,y:(R()-.5)*1.6,z:-.14-R()*2.6,p:R()*6.28,s:.012+R()*.025,v:.18+R()*.34}));
 let snow=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:'#f1f7fa'}),flakes.length);
 snow.frustumCulled=false;g.add(snow);
 const o=new T.Object3D();
 return t=>{
  flakes.forEach((f,i)=>{
   let x=f.x+Math.sin(t*.8+f.p)*.055;
   let y=((f.y+.8-t*f.v)%1.6+1.6)%1.6-.8;
   o.position.set(x,y,f.z);o.scale.setScalar(f.s);o.updateMatrix();snow.setMatrixAt(i,o.matrix);
  });snow.instanceMatrix.needsUpdate=true;
 };
}

// A shallow panoramic window above the paintings keeps snowfall visible
// from the fixed gallery camera.
export function makeSnowTransom(parent,box){
 const g=new T.Group();parent.add(g);
 box(0,3.58,-4.98,11.45,.58,.12,'#50352d',g);
 let pane=new T.Mesh(new T.PlaneGeometry(11.15,.42),new T.MeshBasicMaterial({color:'#395676'}));
 pane.position.set(0,3.58,-4.905);g.add(pane);
 let R=random(503),snow=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:'#e4f0f4'}),110);
 snow.frustumCulled=false;g.add(snow);
 for(let x=-5.55;x<=5.6;x+=1.85)box(x,3.58,-4.86,.075,.49,.08,'#765039',g);
 box(0,3.34,-4.86,11.35,.055,.12,'#a3764e',g);
 box(0,3.82,-4.86,11.35,.055,.12,'#a3764e',g);
 let flakes=Array.from({length:110},()=>({x:(R()-.5)*11.1,y:R()*.38,p:R()*6.28,s:.018+R()*.022,v:.08+R()*.13}));
 let o=new T.Object3D();
 return t=>{
  flakes.forEach((f,i)=>{
   o.position.set(f.x+Math.sin(t*.7+f.p)*.06,3.39+((f.y-t*f.v)%.38+.38)%.38,-4.88);
   o.scale.setScalar(f.s);o.updateMatrix();snow.setMatrixAt(i,o.matrix);
  });snow.instanceMatrix.needsUpdate=true;
 };
}

const winterBackdrops=new WeakMap();
export function drawWinterView(canvas,t){
 let cached=winterBackdrops.get(canvas);
 if(!cached){
  let back=document.createElement('canvas');back.width=320;back.height=168;
  let c=back.getContext('2d'),R=random(611);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const poly=(pts,color)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
  for(let y=0;y<168;y++)rect(0,y,320,1,y<35?'#243858':y<65?'#304a68':y<100?'#526d84':'#7890a3');
  for(let i=0;i<100;i++)rect(R()*320,R()*90,1,1,'#d3dfe7');
  c.fillStyle='#f1d7a1';c.beginPath();c.arc(246,32,12,0,Math.PI*2);c.fill();
  poly([[0,96],[42,40],[83,79],[130,30],[184,83],[229,48],[280,88],[320,57],[320,168],[0,168]],'#8da6b9');
  poly([[84,80],[130,30],[159,65],[133,52],[120,60],[113,55]],'#d8e3e8');
  poly([[0,105],[45,76],[90,100],[158,72],[213,103],[275,80],[320,100],[320,168],[0,168]],'#607f91');
  poly([[0,123],[62,111],[121,121],[200,106],[260,118],[320,108],[320,168],[0,168]],'#c6d7df');
  for(let i=0;i<44;i++){
   let x=R()*320,y=111+R()*37,h=7+R()*23;
   for(let j=0;j<4;j++){
    let w=(j+1)*h*.075,yy=y-h+j*h*.21;
    poly([[x,yy],[x-w,yy+h*.34],[x+w,yy+h*.34]],'#365965');
    rect(x-w*.45,yy+h*.2,w*.7,1,'#c4d5da');
   }
  }
  cached={back,flakes:Array.from({length:130},()=>({x:R()*320,y:R()*168,p:R()*6.28,v:7+R()*15,s:R()>.8?2:1}))};
  winterBackdrops.set(canvas,cached);
 }
 let c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(cached.back,0,0);
 c.fillStyle='#eef5f8';
 for(let f of cached.flakes){let x=(f.x+Math.sin(t*.8+f.p)*5+320)%320,y=((f.y+t*f.v)%168+168)%168;c.fillRect(Math.round(x),Math.round(y),f.s,f.s);}
}
