import * as T from 'three';
import {random} from './art.js';

// All effects live in world space and share the scene's depth and pixel pass.
export function effects(scene,getCamera){
 const R=random(881),cube=new T.BoxGeometry(1,1,1),material=new T.MeshBasicMaterial({color:0xffffff});
 const mesh=new T.InstancedMesh(cube,material,1200);mesh.frustumCulled=false;scene.add(mesh);
 const temp=new T.Object3D(),particles=[],flies=[],embers=[];
 const gold=['#ffe2a0','#ffbf62','#f3a14a','#fff1c4'];
 const heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
 const col=new T.Color();
 for(let i=0;i<45;i++)flies.push({p:new T.Vector3((R()-.5)*15,.7+R()*3.8,(R()-.5)*10),phase:R()*6.28});
 for(let i=0;i<24;i++)embers.push({phase:R(),x:(R()-.5)*.7,z:(R()-.5)*.35});
 function burst(type,pos){
  if(particles.length>750)particles.splice(0,200);
  let n=type==='halo'?28:type==='heart'?3:type==='chest'?65:38;
  for(let i=0;i<n;i++){
   let a=R()*Math.PI*2,u=R(),v=.5+R()*1.5;
   if(type==='heart'){
    let origin=pos.clone().add(new T.Vector3((R()-.5)*.6,.4+R()*.4,(R()-.5)*.6));
    particles.push({origin,velocity:new T.Vector3((R()-.5)*.3,.65+R()*.3,0),age:0,life:1.8,size:.07,color:'#ffc48c',heart:true,phase:R()*6.28});
   }else{
    let velocity=type==='halo'?new T.Vector3(Math.cos(i/n*6.283)*1.05,.13,Math.sin(i/n*6.283)*1.05):
     new T.Vector3(Math.cos(a)*v*.75, .7+u*2.0,Math.sin(a)*v*.75);
    particles.push({origin:pos.clone(),velocity,age:0,life:.8+R()*1.25,size:.025+R()*.047,color:gold[i%4],phase:R()*6.28,fall:type==='confetti'||type==='chest'});
   }
  }
 }
 function render(t,dt,inside=false){
  let n=0;
  function pixel(x,y,z,s,c,sx=1,sy=1,sz=1,q=null){
   if(n>=1200||s<.004)return;
   temp.position.set(x,y,z);temp.scale.set(s*sx,s*sy,s*sz);
   if(q)temp.quaternion.copy(q);else temp.quaternion.identity();
   temp.updateMatrix();mesh.setMatrixAt(n,temp.matrix);mesh.setColorAt(n,col.set(c));n++;
  }
  for(let f of inside?[]:flies){
   let k=(Math.sin(t*1.6+f.phase)+1)*.5;if(k<.42)continue;
   let x=f.p.x+Math.sin(t*.7+f.phase)*.26,y=f.p.y+Math.sin(t*1.1+f.phase)*.18,z=f.p.z;
   pixel(x,y,z,.025+k*.027,'#ffcf76');
   if(k>.83)pixel(x,y,z,.024,'#ffe8a5',2.5,.5,.5);
  }
  for(let e of embers){
   let u=(t*.26+e.phase)%1,k=Math.sin(u*Math.PI);
   pixel(4.98+e.z,.95+u*1.2,-2.15+e.x+Math.sin(t*2+e.phase*20)*u*.15,.03*k,'#ffb454');
  }
  for(let i=particles.length-1;i>=0;i--){
   let p=particles[i];p.age+=dt;if(p.age>=p.life){particles.splice(i,1);continue;}
   let u=p.age/p.life,k=Math.min(1,(1-u)*3),v=p.origin.clone().addScaledVector(p.velocity,p.age);
   if(p.fall)v.y-=.62*p.age*p.age;
   if(p.heart){
    let camera=getCamera(),right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
    for(let y=0;y<heart.length;y++)for(let x=0;x<7;x++)if(heart[y][x]==='1'){
     let q=v.clone().addScaledVector(right,(x-3)*p.size*k).addScaledVector(up,(3-y)*p.size*k);
     pixel(q.x,q.y,q.z,p.size*k,p.color);
    }
   }else{
    let s=p.size*k*(.8+.2*Math.sin(t*12+p.phase));pixel(v.x,v.y,v.z,s,p.color);
    if(s>.045)pixel(v.x,v.y,v.z,s*.7,p.color,2.2,.55,.55);
   }
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 return {burst,render,resize(){}};
}
