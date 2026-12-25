import * as T from 'three';
export const titles=['A Quiet Shore','The Peaceful Sea','Cem’s Childhood','Our First Meeting','A Still Moment'];
export const notes=[
 'A quiet shore, a gentle breeze. May you find a little peace here and let the world slow down.',
 'Follow the sea toward the horizon. There is room to breathe and enjoy this peaceful moment.',
 'A glimpse of your childhood, Cem. That little you is still part of your story, and deserves tenderness.',
 'The first time we met, Cem. This is where our story began, and I am glad our paths crossed.',
 'Sit by the water for a while. Let the quiet settle around you and enjoy being here.'
];
export function random(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function texture(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;return t;}
export function exhibitionPhoto(id){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=192;
 let ctx=canvas.getContext('2d'),tex=texture(canvas),im=new Image();
 function backdrop(){
  ctx.fillStyle='#382c30';ctx.fillRect(0,0,192,192);
  ctx.fillStyle='#ad865b';ctx.fillRect(4,4,184,184);
  ctx.fillStyle='#49363a';ctx.fillRect(6,6,180,180);
 }
 backdrop();
 im.onload=()=>{
  backdrop();let scale=Math.min(174/im.width,174/im.height);
  let w=Math.round(im.width*scale),h=Math.round(im.height*scale);
  ctx.drawImage(im,Math.round((192-w)/2),Math.round((192-h)/2),w,h);tex.needsUpdate=true;
 };
 im.src=import.meta.env.BASE_URL+['1.jpg','2.jpg','3.png','4.jpg','5.jpg'][id];
 return tex;
}
export function painting(id){
 let c=document.createElement('canvas');c.width=c.height=48;let g=c.getContext('2d'),r=random(id+62);
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 const disc=(x,y,rad,col)=>{for(let j=-rad;j<=rad;j++){let w=Math.floor(Math.sqrt(rad*rad-j*j));rect(x-w,y+j,2*w+1,1,col);}};
 const line=(x,y,X,Y,col)=>{let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,col);};
 if(id===4){
  rect(0,0,48,48,'#192440');
  for(let y=0;y<42;y++){
   let col=y<12?'#202b4d':y<23?'#28385c':y<33?'#344764':'#425b70';
   rect(0,y,48,1,col);
  }
  for(let x=0;x<48;x++){
   let y=18+Math.round(Math.sin(x*.12)*5);
   rect(x,y,1,2,'#507775');rect(x,y+2,1,2,'#42636e');
  }
  for(let i=0;i<95;i++)rect(r()*48,r()*36,1,1,['#e8d4ad','#9fb8cc','#b5a9c8'][i%3]);
  let stars=[[7,10],[15,6],[22,12],[30,8],[37,15]];
  for(let i=1;i<stars.length;i++)line(...stars[i-1],...stars[i],'#7792ad');
  for(let [x,y] of stars){rect(x-1,y,3,1,'#ffe8ad');rect(x,y-1,1,3,'#ffe8ad');}
  poly([[0,42],[8,35],[17,40],[27,34],[38,39],[48,34],[48,48],[0,48]],'#263b50');
  poly([[0,46],[13,41],[23,45],[38,39],[48,43],[48,48],[0,48]],'#536f7b');
 }else if(id===3){
  rect(0,0,48,48,'#50627e');
  for(let y=0;y<27;y++)rect(0,y,48,1,['#364c6a','#536887','#8396aa','#c3adb1','#e4bd9a'][Math.min(4,Math.floor(y/6))]);
  disc(36,17,5,'#ffe0a6');
  poly([[0,26],[10,9],[20,24],[29,16],[42,28],[48,19],[48,48],[0,48]],'#607991');
  poly([[3,21],[10,9],[17,21],[11,18],[8,20],[7,17]],'#d3dad9');
  poly([[14,33],[29,16],[43,31],[48,26],[48,48],[0,48]],'#3d576c');
  poly([[21,25],[29,16],[36,25],[30,22],[27,24]],'#b0c4ca');
  poly([[0,32],[11,29],[24,33],[36,29],[48,32],[48,48],[0,48]],'#91abb1');
  poly([[0,39],[15,34],[27,37],[48,33],[48,48],[0,48]],'#d1dbd5');
  poly([[13,48],[22,41],[31,37],[27,34],[29,37],[26,42],[25,48]],'#d2ae85');
  for(let i=0;i<35;i++)rect(r()*48,39+r()*9,2,1,'#a7bec0');
 }else if(id===2){
  rect(0,0,48,48,'#49334a');rect(0,32,48,16,'#875744');
  for(let i=0;i<25;i++)rect(r()*48,33+r()*15,2,1,'#a16b4e');
  disc(33,28,6,'#e8b76f');disc(33,28,3,'#49334a');
  rect(10,23,25,12,'#e5b978');rect(12,35,20,3,'#c99054');rect(10,22,25,3,'#ffe3a4');rect(13,24,19,2,'#754736');
  for(let i=0;i<3;i++)for(let j=0;j<5;j++)rect(16+i*6+Math.sin(j)*2,19-j*3,1,2,'#caa496');
 }else{
  let skies=[['#394e70','#617da0','#a1a8bb','#edba94'],['#30395e','#555880','#8a7895','#d79683'],[],['#314560','#5b7690','#9cafb6','#e8c49b'],['#171f43','#29385e','#465476','#73768b']];
  let s=skies[id];for(let y=0;y<48;y++)rect(0,y,48,1,s[Math.min(3,Math.floor(y/11))]);
  disc(id===4?34:31,id===4?10:16,id===4?5:6,id===4?'#f4e3ba':'#ffda9a');
  for(let i=0;i<42;i++){let x=r()*48,y=r()*23;if(id===4||y<12)rect(x,y,1,1,r()>.5?'#f3d6ad':'#a6abc0');}
  poly([[0,29],[8,17],[17,25],[25,18],[40,29],[48,22],[48,48],[0,48]],'#53657c');
  poly([[1,27],[8,17],[15,24],[9,22],[7,24],[5,23]],'#c2cbd0');
  poly([[15,33],[28,23],[36,29],[48,24],[48,48],[0,48]],'#354c62');
  poly([[0,37],[12,31],[24,34],[35,30],[48,35],[48,48],[0,48]],'#829aa6');
  poly([[0,40],[13,35],[22,38],[35,33],[48,37],[48,48],[0,48]],'#c5d2cf');
  poly([[18,48],[23,41],[31,37],[28,41],[28,48]],'#e4c29a');
  for(let i=0;i<8;i++){let x= i<4?i*4:34+(i-4)*5,y=35+r()*7,h=4+r()*9;rect(x,y-h,1,h,'#263f48');for(let j=0;j<4;j++){let w=j+1;rect(x-w,y-h+j*2,w*2+1,2,'#345b5d');rect(x-w,y-h+j*2,w,1,'#b9cbc6');}}
  if(id===1){rect(20,30,10,7,'#80523f');poly([[18,30],[25,24],[32,30]],'#e1d2b4');rect(23,32,3,3,'#ffc56f');}
  for(let i=0;i<25;i++)rect(r()*48,39+r()*9,2,1,'#9eafb6');
 }
 return texture(c);
}
export function photoTexture(file,size){
 return new Promise((resolve,reject)=>{let url=URL.createObjectURL(file),im=new Image();im.onload=()=>{let c=document.createElement('canvas');c.width=c.height=size;let g=c.getContext('2d');let s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,size,size);URL.revokeObjectURL(url);resolve(texture(c));};im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Could not read image'));};im.src=url;});
}
