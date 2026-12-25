import * as T from 'three';
import {random} from './art.js';

function texture(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'));
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 t.magFilter=t.minFilter=T.NearestFilter;return t;
}
export function dressRoom(room){
 let R=random(840);
 const floor=texture(64,64,c=>{
  let shades=['#94613f','#9c6845','#a3704a','#986443','#a5744d','#90603f','#a06c46','#986442'];
  for(let i=0;i<8;i++){
   let x=i*8;c.fillStyle=shades[i];c.fillRect(x,0,8,64);
   c.fillStyle='#70472f';c.fillRect(x,0,1,64);
   c.fillStyle='#b58056';c.fillRect(x+1,0,1,64);
   for(let y=(i%4)*8;y<64;y+=32){c.fillStyle='#70472f';c.fillRect(x,y,8,1);}
   for(let j=0;j<20;j++){
    c.fillStyle=j%3?'#a8744d':'#875737';
    c.fillRect(x+2+Math.floor(R()*5),Math.floor(R()*64),1,2+Math.floor(R()*8));
   }
  }
 });
 floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(3,3);
 let floorMesh=new T.Mesh(new T.PlaneGeometry(11.5,14.4),new T.MeshLambertMaterial({map:floor}));
 floorMesh.rotation.x=-Math.PI/2;floorMesh.position.set(0,.526,1.9);room.add(floorMesh);
 const wall=texture(64,64,c=>{
  for(let i=0;i<8;i++){
   let y=i*8;c.fillStyle=['#805039','#85543a','#794932','#88583c'][i%4];c.fillRect(0,y,64,8);
   c.fillStyle='#603b2b';c.fillRect(0,y,64,1);c.fillStyle='#986447';c.fillRect(0,y+1,64,1);
   for(let j=0;j<12;j++){c.fillStyle=j%2?'#8e5a3c':'#70452e';c.fillRect(Math.floor(R()*64),y+2+Math.floor(R()*5),2+Math.floor(R()*7),1);}
  }
 });
 wall.wrapS=wall.wrapT=T.RepeatWrapping;wall.repeat.set(3,1.5);
 let back=new T.Mesh(new T.PlaneGeometry(11.4,3.2),new T.MeshLambertMaterial({map:wall}));
 back.position.set(0,2.04,-5.04);room.add(back);
 const rug=texture(80,48,c=>{
  c.fillStyle='#426665';c.fillRect(0,0,80,48);
  c.fillStyle='#bb8657';c.fillRect(0,0,80,2);c.fillRect(0,46,80,2);c.fillRect(0,0,2,48);c.fillRect(78,0,2,48);
  c.fillStyle='#304d50';c.fillRect(3,3,74,2);c.fillRect(3,43,74,2);
  for(let y=8;y<42;y+=12)for(let x=9;x<76;x+=12){
   for(let dy=-4;dy<=4;dy++){
    let w=5-Math.abs(dy);c.fillStyle='#b88c62';c.fillRect(x-w/2,y+dy,Math.max(1,w),1);
   }
   c.fillStyle='#8f5e48';c.fillRect(x-1,y-1,2,2);
  }
  for(let i=0;i<250;i++){c.fillStyle=i%2?'#527573':'#385b5b';c.fillRect(Math.floor(R()*76)+2,Math.floor(R()*38)+5,1,1);}
 });
 let rugMesh=new T.Mesh(new T.PlaneGeometry(3.83,2.43),new T.MeshLambertMaterial({map:rug}));
 rugMesh.rotation.x=-Math.PI/2;rugMesh.position.set(0,.571,-2);room.add(rugMesh);
}
