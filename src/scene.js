import * as T from 'three';
import {exhibitionPhoto,titles,random} from './art.js';
import {voxelCompanion,voxelSanta} from './voxel-characters.js';
import {makeWinterWindow,makeSnowTransom} from './winter-window.js';
import {dressRoom} from './interior-textures.js';
export function buildScene(scene){
 const R=random(2512), cube=new T.BoxGeometry(1,1,1), mats=new Map(), batch=[], hits=[], clouds=[], arts=[],outsideObjects=[];
 let layer='shared';
 const C={snow:'#d8e6ed',white:'#f3f6ed',ice:'#a4bfda',wood:'#794630',edge:'#4b2c2b',light:'#b97748',gold:'#eab568',red:'#aa3433',dark:'#25354c'};
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c);}
 function group(parent=scene){let g=new T.Group();parent.add(g);return g;}
 function box(x,y,z,a,b,c,col,parent=null,rot=0){
  if(!parent){let o=new T.Object3D();o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.z=rot;o.updateMatrix();batch.push([o.matrix.clone(),new T.Color(col),layer]);return;}
  let m=new T.Mesh(cube,mat(col));m.position.set(x,y,z);m.scale.set(a,b,c);m.rotation.z=rot;parent.add(m);return m;
 }
 function hit(x,y,z,a,b,c,kind,id=0){
  let m=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
  m.position.set(x,y,z);m.scale.set(a,b,c);m.userData={kind,id};scene.add(m);hits.push(m);return m;
 }
 function slab(points,top,depth,col,bevel){
  let shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  let geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,steps:1});
  let m=new T.Mesh(geo,mat(col));m.rotation.x=-Math.PI/2;m.position.y=top-depth;scene.add(m);outsideObjects.push(m);
 }
 layer='outside';
 let outline=[[-8.5,-4.6],[-7.6,-5.8],[-4,-6.1],[3.5,-6.1],[7.8,-5.3],[8.7,-3.8],[8.9,1.8],[8.1,4.5],[5.8,5.7],[-3.5,6],[-7.7,5],[-8.9,2.8]];
 slab(outline.map(([x,z])=>[x*.94,z*.94]),-.65,1.1,'#46536a',.18);
 slab(outline.map(([x,z])=>[x*.87,z*.87]),-1.65,.65,'#354158',.16);
 slab(outline,-.19,.45,'#91afc5',.12);
 slab(outline,.05,.23,C.snow,.12);
 for(let i=0;i<52;i++){
  let a=R()*Math.PI*2,x=Math.cos(a)*8.1,z=Math.sin(a)*5.3;
  box(x,-.9-R()*.9,z,.25+R()*.65,.3+R()*.6,.28+R()*.55,['#4d5b70','#61738a','#53657a'][i%3]);
 }
 // Wind-scoured patches and scattered crystals.
 for(let i=0;i<95;i++){
  let x=(R()-.5)*16.4,z=(R()-.5)*10.5;
  if(z<.6&&Math.abs(x)<5.9)continue;
  box(x,.19,z,.12+R()*.45,.025,.1+R()*.27,i%3?C.white:C.ice);
 }
 // Gallery floor and individual boards.
 layer='shared';
 box(0,.28,-2.55,11.7,.28,5.8,C.edge);
 for(let i=0;i<26;i++){
  let x=-5.55+i*.443;
  box(x,.455,-2.55,.425,.12,5.55,['#a6643e','#b87748','#c18752','#ad7046'][i%4]);
  for(let j=0;j<2;j++)box(x,.52,-4.6+j*2.7+(i%3)*.2,.36,.012,.025,'#754731');
 }
 // Back wall, glazed lights and timber frame.
 box(0,2.04,-5.22,11.5,3.15,.24,C.wood);
 for(let y=.7;y<3.7;y+=.36)box(0,y,-5.075,11.3,.035,.045,'#653c30');
 for(let x=-5.65;x<=5.7;x+=2.82){
  box(x,2.12,-5.02,.22,3.5,.33,C.edge);
  box(x,2.12,-4.83,.095,3.35,.05,C.light);
 }
 layer='shellSide';
 for(let side of [-1,1]){
  let x=side*5.72;
  box(x,.8,-2.55,.22,.65,5.4,C.wood);
  for(let z of [-5.1,-2.6,.03]){
   box(x,2.08,z,.25,3.25,.24,C.edge);
   box(x,2.08,z,.27,3.1,.1,C.light);
  }
  box(x,3.62,-2.55,.26,.22,5.55,C.edge);
  for(let z of [-3.85,-1.25]){
   let glass=new T.Mesh(new T.PlaneGeometry(2.3,2.5),new T.MeshBasicMaterial({color:'#e3ae70',transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}));
   glass.rotation.y=Math.PI/2;glass.position.set(x,2.2,z);scene.add(glass);outsideObjects.push(glass);
  }
 }
 layer='shared';
 // Roof is open toward the visitor, exposing the artwork.
 let frontTrim=group();
 box(0,3.65,.12,11.9,.24,.28,C.edge,frontTrim);
 box(0,3.8,.12,12,.13,.33,C.light,frontTrim);
 // Evergreen garland and tiny warm bulbs along the gallery entrance.
 for(let i=0;i<90;i++){
  let x=-5.55+i*11.1/89,y=3.47-.19*Math.abs(Math.sin((x+5.55)*Math.PI/2.22));
  box(x,y,.29,.18,.17,.16,i%3?'#31594c':'#416c55',frontTrim);
  if(i%5===0){box(x,y-.1,.38,.1,.12,.1,'#ffd58a',frontTrim);}
  if(i%13===0)box(x,y+.04,.4,.12,.12,.1,'#bd4138',frontTrim);
 }
 // Diagonal joinery supports under the front beam.
 for(let side of [-1,1]){
  box(side*5.31,3.29,.12,.78,.15,.22,C.wood,frontTrim,side*-.65);
 }
 for(let x of [-5.7,5.7]){
  box(x,2.07,.12,.28,3.3,.28,C.edge,frontTrim);
  box(x,3.4,-2.55,.2,.2,5.5,C.wood);
 }
 // Rear pitched roof with layered snowy shingles, slope around x axis.
 let roof=group();roof.position.set(0,4.25,-4.05);roof.rotation.x=-.39;
 box(0,0,0,12.2,.22,3.1,C.edge,roof);
 for(let i=0;i<22;i++)for(let j=0;j<5;j++){
  let x=-5.85+i*.555,z=-1.22+j*.61;
  box(x,.15,z,.54,.11,.59,(i+j)%4===0?'#b6cbd9':'#d4e2e8',roof);
 }
 let ridge=group();box(0,4.88,-2.63,12.25,.18,.27,C.white,ridge);
 // Five illuminated framed paintings.
 for(let i=0;i<5;i++){
  let x=-4.45+i*2.22;
  box(x,2.12,-4.8,1.88,1.82,.18,C.edge);
  box(x,2.12,-4.68,1.74,1.68,.1,C.gold);
  box(x,2.12,-4.61,1.6,1.54,.07,'#63392d');
  let art=new T.Mesh(new T.PlaneGeometry(1.48,1.42),new T.MeshBasicMaterial({map:exhibitionPhoto(i)}));
  art.position.set(x,2.12,-4.565);scene.add(art);arts.push(art);
  let plaque=document.createElement('canvas');plaque.width=160;plaque.height=20;
  let ink=plaque.getContext('2d');ink.fillStyle='#44302c';ink.fillRect(0,0,160,20);
  ink.fillStyle='#cda46b';ink.fillRect(0,0,160,2);ink.fillRect(0,18,160,2);
  ink.font='bold 11px monospace';ink.textAlign='center';ink.textBaseline='middle';ink.fillStyle='#ffe4b0';ink.fillText(titles[i],80,10,152);
  let pt=new T.CanvasTexture(plaque);pt.colorSpace=T.SRGBColorSpace;pt.magFilter=T.NearestFilter;
  let label=new T.Mesh(new T.PlaneGeometry(1.55,.19),new T.MeshBasicMaterial({map:pt}));
  label.position.set(x,1.11,-4.56);scene.add(label);
  box(x,3.13,-4.62,.12,.18,.26,C.edge);
  box(x,3.13,-4.4,.63,.14,.27,C.gold);
  box(x,3.045,-4.39,.48,.035,.19,'#ffe4a0');
  hit(x,2.12,-4.51,1.9,1.85,.2,'art',i);
 }
 // A stone hearth on the east wall leaves the gallery wall clear.
 const hx=5.45,hz=-1.1;
 let fireplace=group();fireplace.position.set(hx,.53,hz);fireplace.rotation.y=-1.05;fireplace.visible=false;
 box(0,.08,.25,2.05,.16,1.35,'#645455',fireplace);
 box(0,.19,.23,1.88,.08,1.2,'#9a8371',fireplace);
 box(0,.85,-.23,1.55,1.35,.54,'#796558',fireplace);
 box(0,.8,.06,.98,1.06,.08,'#30272a',fireplace);
 for(let side of [-1,1])for(let j=0;j<5;j++){
  box(side*.65,.32+j*.25,.19,.32,.23,.43,['#a58a73','#947c69','#b09a80'][j%3],fireplace);
 }
 for(let i=0;i<5;i++)box(-.6+i*.3,1.46,.19,.28,.23,.43,i%2?'#a18b76':'#b39b82',fireplace);
 box(0,1.64,.16,1.93,.18,.91,'#58372d',fireplace);
 box(0,1.75,.16,2.02,.07,.95,'#986340',fireplace);
 box(0,2.39,-.24,.91,1.24,.54,'#897565',fireplace);
 for(let i=0;i<5;i++)box(0,1.93+i*.23,.045,.91,.025,.035,'#655247',fireplace);
 box(-.15,.33,.34,.65,.14,.16,'#67402d',fireplace,.12);
 box(.13,.37,.32,.61,.13,.16,'#805136',fireplace,-.12);
 const fire=group(fireplace);fire.position.set(0,.36,.3);
 for(let i=0;i<9;i++){
  let flame=new T.Mesh(cube,new T.MeshBasicMaterial({color:['#ed7135','#ffb34b','#ffe09a'][i%3]}));
  flame.scale.set(.09+R()*.05,.25+R()*.35,.1);
  flame.position.set((R()-.5)*.7,.13+R()*.12,(R()-.5)*.14);fire.add(flame);
 }
 // Stepping stones into gallery.
 layer='outside';
 for(let i=0;i<5;i++){
  let z=4.8-i*1.04,x=.05+Math.sin(i*.8)*.35;
  box(x,.23,z,1.65,.15,.75,C.edge);
  for(let j=0;j<3;j++)box(x-.52+j*.52,.33,z,.49,.12,.72,['#aa7451','#bc8960','#a77450'][j]);
 }
 function pine(x,z,h){
  box(x,.24+h*.13,z,.25,h*.27,.25,'#654231');
  for(let k=0;k<5;k++){
   let y=.32+h*(.2+k*.15),w=h*(.52-k*.082);
   box(x,y,z,w,h*.13,w,'#25544f');
   box(x,y+.03,z,w*1.19,h*.075,w*.47,'#30655b');
   box(x,y+.04,z,w*.47,h*.075,w*1.18,'#32685e');
   box(x,y+h*.078,z,w*.89,h*.045,w*.89,'#bcd3d7');
   box(x,y+h*.09,z,w*1.06,h*.035,w*.45,C.snow);
   box(x,y+h*.09,z,w*.44,h*.035,w*1.06,C.snow);
  }
  box(x,.32+h*.95,z,.18,h*.12,.18,C.white);
 }
 [[-7.4,-3.8,3.5],[-7.4,-1.5,2.9],[-7.8,.7,2.5],[-6.8,1.4,2.1],[7.3,-4,3.7],[7.6,-1.6,3.2],[7.5,.7,2.7],[6.7,2.2,2.4],[-5.8,-5.6,2.5],[5.8,-5.6,2.4]].forEach(v=>pine(...v));
 function lamp(x,z){
  box(x,.3,z,.56,.23,.56,C.edge);box(x,1.17,z,.12,1.65,.12,C.edge);
  box(x,1.93,z,.5,.11,.5,C.edge);box(x,2.22,z,.36,.5,.36,'#ffca72');
  for(let dx of [-.2,.2])for(let dz of [-.2,.2])box(x+dx,2.23,z+dz,.055,.55,.055,C.edge);
  box(x,2.51,z,.57,.12,.57,C.edge);box(x,2.62,z,.34,.13,.34,C.wood);
  let l=new T.PointLight('#ffba62',12,4,2);l.position.set(x,2.25,z);scene.add(l);outsideObjects.push(l);
 }
 [[-5.9,3.9],[5.7,3.8],[-3.2,1],[3.4,1]].forEach(v=>lamp(...v));
 // Mailbox No. 25.
 let mx=-5.1,mz=3.3;
 box(mx,.84,mz,.18,1.3,.18,C.edge);box(mx,1.55,mz,.86,.61,.7,C.red);
 box(mx,1.89,mz,.73,.17,.73,'#cc5245');box(mx,2,mz,.48,.1,.7,C.snow);
 box(mx,1.64,mz+.36,.54,.07,.035,C.edge);
 let num=document.createElement('canvas');num.width=48;num.height=24;let ng=num.getContext('2d');ng.fillStyle='#a93431';ng.fillRect(0,0,48,24);ng.fillStyle='#fff0c4';ng.font='bold 16px monospace';ng.textAlign='center';ng.fillText('25',24,18);
 let nt=new T.CanvasTexture(num);nt.colorSpace=T.SRGBColorSpace;nt.magFilter=T.NearestFilter;
 let nm=new T.Mesh(new T.PlaneGeometry(.4,.2),new T.MeshBasicMaterial({map:nt}));nm.position.set(mx,1.43,mz+.38);scene.add(nm);outsideObjects.push(nm);
 hit(mx,1.35,mz,1.1,1.8,1,'mail');
 // Snowman.
 let sx=-3.6,sz=2.4;
 function snowBall(x,y,z,r,col){let m=new T.Mesh(new T.SphereGeometry(r,8,6),mat(col));m.position.set(x,y,z);scene.add(m);outsideObjects.push(m);}
 snowBall(sx,.68,sz,.55,C.snow);snowBall(sx,1.35,sz,.41,C.white);
 box(sx,1.68,sz,.78,.1,.7,C.edge);box(sx,1.9,sz,.49,.4,.48,C.dark);
 for(let dx of [-.14,.14])box(sx+dx,1.43,sz+.36,.09,.1,.08,C.dark);
 box(sx,1.31,sz+.42,.12,.1,.26,'#e18b43');
 box(sx,1.09,sz,.75,.14,.7,C.red);
 let snowScarf=group();snowScarf.position.set(sx+.28,1.08,sz+.28);
 outsideObjects.push(snowScarf);
 box(0,-.18,0,.17,.4,.12,C.red,snowScarf);
 for(let j=0;j<2;j++)box(sx,.64+j*.22,sz+.51,.09,.09,.08,C.dark);
 for(let d of [-1,1]){box(sx+d*.58,1,sz,.55,.09,.09,C.wood,null,d*.35);}
 // Gift box and ribbon.
 let gift=group();gift.position.set(-3.2,.54,.95);gift.scale.setScalar(.72);gift.visible=false;
 box(0,.47,0,.95,.86,.95,C.red,gift);
 box(0,.49,0,.2,.9,.97,C.gold,gift);box(0,.49,0,.97,.9,.18,C.gold,gift);
 let lid=group(gift);lid.position.set(0,.86,-.48);
 box(0,.05,.48,1.08,.19,1.08,'#c74436',lid);
 box(0,.16,.48,.21,.12,1.08,C.gold,lid);box(0,.16,.48,1.08,.12,.19,C.gold,lid);
 box(-.2,.31,.48,.35,.2,.23,C.gold,lid,.38);box(.2,.31,.48,.35,.2,.23,C.gold,lid,-.38);
 hit(-3.2,.98,.95,.9,1.1,.9,'gift');
 layer='shared';
 // The closed exterior is removed from the camera path once the visitor enters.
 const exterior=group();
 for(let side of [-1,1]){
  let x=side*3.35;
  box(x,2.08,.15,4.65,3.12,.27,C.wood,exterior);
  for(let y=.7;y<3.6;y+=.29)box(x,y,.301,4.6,.035,.025,'#623b2d',exterior);
  // Deep frames, warm panes and crossbars.
  box(x,2.22,.34,2.2,1.84,.14,C.edge,exterior);
  box(x,2.22,.43,1.94,1.6,.08,'#e1a964',exterior);
  for(let dx of [-.5,.5])for(let dy of [-.4,.4])
   box(x+dx,2.22+dy,.49,.85,.68,.035,dy>0?'#ffd18a':'#c88a50',exterior);
  box(x,2.22,.53,.095,1.65,.09,C.edge,exterior);
  box(x,2.22,.53,2,.1,.09,C.edge,exterior);
  box(x,1.32,.48,2.38,.16,.4,C.light,exterior);
  box(x,1.42,.54,2.22,.08,.32,C.snow,exterior);
  for(let px of [side*.98,side*5.66])box(px,2.1,.34,.21,3.25,.24,C.edge,exterior);
 }
 box(0,3.34,.15,2.1,.57,.28,C.wood,exterior);
 box(0,.56,.25,2.05,.15,.65,C.edge,exterior);
 let door=group(exterior);door.position.set(-.84,.59,.32);
 box(.84,1.31,0,1.68,2.62,.17,'#73432f',door);
 for(let i=0;i<5;i++)box(.18+i*.33,1.31,.1,.31,2.57,.035,i%2?'#985c39':'#885033',door);
 box(.84,1.9,.13,1.12,.92,.08,C.edge,door);
 box(.84,1.9,.18,.94,.74,.04,'#eeb875',door);
 box(.84,1.9,.21,.065,.77,.05,C.edge,door);
 box(.84,1.9,.21,.95,.065,.05,C.edge,door);
 box(.84,.54,.15,1.35,.12,.06,C.edge,door);
 box(1.42,1.18,.22,.13,.16,.14,C.gold,door);
 box(-.95,1.9,.37,.18,2.8,.24,C.edge,exterior);
 box(.95,1.9,.37,.18,2.8,.24,C.edge,exterior);
 box(0,3.29,.37,2.08,.18,.25,C.edge,exterior);
 let frontRoof=group(exterior);frontRoof.position.set(0,4.25,-1.16);frontRoof.rotation.x=.39;
 box(0,0,0,12.2,.22,3.1,C.edge,frontRoof);
 for(let j=0;j<5;j++){
  box(0,.15,-1.22+j*.61,12.13,.13,.59,j%2?'#c7d9e3':'#d8e6ed',frontRoof);
  for(let i=0;i<20;i++)box(-5.8+i*.61,.222,-1.22+j*.61,.025,.012,.49,'#adc3d4',frontRoof);
 }
 let doorHit=hit(0,1.9,.44,1.85,2.85,.45,'door');
 // Decorated indoor Christmas tree and presents.
 let tree=group();tree.position.set(-4.55,.53,-1.65);tree.scale.set(.76,1,.76);
 box(0,.13,0,.55,.26,.55,C.wood,tree);
 for(let k=0;k<5;k++){
  let radius=1.03-k*.17,y=.52+k*.44;
  box(0,y,0,radius*1.5,.48,radius*1.5,k%2?'#28644f':'#205644',tree);
  box(0,y+.23,0,radius*1.1,.22,radius*1.1,'#28644f',tree);
  for(let j=0;j<7;j++){
   let a=j*Math.PI*2/7+k*.45;
   box(Math.round(Math.sin(a)*radius*6)/8,y-.22,Math.round(Math.cos(a)*radius*6)/8,radius*.42,.22,radius*.42,j%2?'#28634e':'#34715a',tree);
  }
  for(let j=0;j<5;j++){
   let a=j*1.2566+k*.6;
   let ball=new T.Mesh(cube,mat(['#c94b45','#e4b865','#e2b2a4'][(j+k)%3]));ball.scale.setScalar(.13);
   ball.position.set(Math.sin(a)*radius*.71,y-.16,Math.cos(a)*radius*.71);tree.add(ball);
  }
 }
 box(0,2.72,0,.18,.3,.18,C.gold,tree);
 box(0,2.73,0,.4,.11,.15,'#ffcf72',tree);
 box(0,2.73,0,.11,.4,.15,'#ffcf72',tree);
 let bulbMat=new T.MeshBasicMaterial({color:'#ffe09a'}),bulbGeo=new T.SphereGeometry(.045,6,4);
 for(let i=0;i<42;i++){
  let u=i/42,a=i*1.12,r=1.0*(1-u)*.83+.08;
  let bulb=new T.Mesh(bulbGeo,bulbMat);bulb.position.set(Math.cos(a)*r,.38+u*2.22,Math.sin(a)*r);tree.add(bulb);
 }
 for(let i=0;i<90;i++){
  let x=-5.55+i*11.1/89,y=3.27-.10*Math.abs(Math.sin((x+5.55)*Math.PI/2.22));
  box(x,y,-4.89,.16,.12,.1,i%4?'#315c49':'#52735a');
  if(i%6===0)box(x,y-.06,-4.81,.07,.09,.07,'#ffd185');
 }
 for(let i=0;i<3;i++){
  let x=-4.9+i*.6,z=-.85+(i%2)*.18,co=['#aa3a3a','#487969','#b77a52'][i];
  box(x,.76,z,.5,.45,.5,co);box(x,.77,z,.11,.46,.51,C.gold);box(x,.99,z,.51,.06,.11,C.gold);
 }
 // Interior-facing surfaces keep the room continuous as the camera crosses the threshold.
 let room=group();room.visible=false;
 dressRoom(room);
 box(0,.31,4.5,11.5,.3,9,C.edge,room);
 for(let i=0;i<26;i++)box(-5.55+i*.443,.455,4.5,.425,.12,9,['#a6643e','#b87748','#c18752','#ad7046'][i%4],room);
 function panel(w,h,x,y,z,rx,ry,color){
  let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({color,side:T.FrontSide}));
  m.position.set(x,y,z);m.rotation.set(rx,ry,0);room.add(m);
 }
 const windowSnow=[];
 for(let side of [-1,1]){
  let z=side<0 ? .4 : .8,ry=side<0?Math.PI/2:-Math.PI/2;
  if(side>0){
   panel(14.4,3.2,side*5.82,2.2,1.9,0,ry,'#805039');
   continue;
  }
  // Leave a real opening in the side wall for the window.
  panel(14.4,1.3,side*5.82,1.0,1.9,0,ry,'#805039');
  panel(14.4,.6,side*5.82,3.65,1.9,0,ry,'#805039');
  let a=-5.3,b=z-1.4,c=z+1.4,d=9.1;
  panel(b-a,1.7,side*5.82,2.5,(a+b)/2,0,ry,'#805039');
  panel(d-c,1.7,side*5.82,2.5,(c+d)/2,0,ry,'#805039');
  windowSnow.push(makeWinterWindow(room,box,side,z));
 }
 windowSnow.push(makeSnowTransom(room,box));
 panel(11.6,14.4,0,3.92,1.9,Math.PI/2,0,'#79503b');
 panel(11.6,3.6,0,2.15,9.1,0,Math.PI,'#805039');
 room.children[room.children.length-2].material=new T.MeshBasicMaterial({color:'#49332b',side:T.FrontSide});
 for(let z=-4.6;z< -2.5;z+=1.35)box(0,3.78,z,11.55,.18,.22,C.edge,room);
 for(let z of [-1.4,.6,2.6,4.6])box(0,3.78,z,11.55,.18,.22,'#573b30',room);
 for(let x of [-3.8,0,3.8])box(x,3.86,1.1,.13,.12,11.2,'#5f4032',room);
 // Interior joinery, a woven rug and brass details.
 box(0,.528,-2.0,4.2,.018,2.8,'#65444a',room);
 box(0,.54,-2.0,4.02,.018,2.62,'#b37b58',room);
 box(0,.55,-2.0,3.84,.018,2.44,'#526e6c',room);
 for(let i=0;i<12;i++){
  let x=-1.72+i*.31;
  box(x,.564,-3.13,.13,.012,.08,'#d4a06b',room);
  box(x,.564,-.87,.13,.012,.08,'#d4a06b',room);
 }
 for(let x=-5.5;x<5.6;x+=.55){
  box(x,.88,-4.97,.49,.64,.09,'#75452f',room);
  box(x,1.19,-4.9,.5,.06,.13,'#b07b4e',room);
 }
 for(let side of [-1,1]){
  for(let z=-4.5;z<3;z+=.6)box(side*5.75,1.0,z,.1,.9,.56,'#70432e',room);
  box(side*5.69,1.47,-.8,.16,.1,8,'#ad7549',room);
 }
 // Characters are articulated groups with separate limbs, scarf and head.
 function person(isSanta){
  let root=group(),body=group(root),head=group(body),arms=[],legs=[];
  let coat=isSanta?'#b83232':'#ae795e',trim=isSanta?'#f5e4c5':'#e4bd91',skin='#e9b68c';
  for(let d of [-1,1]){
   let leg=group(root);leg.position.set(d*.18,.69,0);legs.push(leg);
   box(0,-.28,0,.26,.58,.29,isSanta?'#553b36':'#544052',leg);
   box(0,-.59,.07,.31,.22,.48,'#49312c',leg);
  }
  body.position.y=.68;
  box(0,.37,0,.7,.78,.43,coat,body);
  box(0,.04,0,.74,.14,.46,trim,body);
  if(isSanta){box(0,.25,.23,.72,.12,.05,C.edge,body);box(0,.25,.27,.17,.16,.06,C.gold,body);box(0,.52,.23,.1,.4,.05,trim,body);}
  else {for(let i=0;i<4;i++)box(0,.16+i*.17,.23,.57,.025,.035,'#c89872',body);}
  box(0,.77,0,.6,.17,.46,isSanta?trim:'#d39655',body);
  head.position.y=.83;
  box(0,.29,0,.56,.57,.51,skin,head);
  box(0,.57,-.04,.63,.2,.56,isSanta?'#ece1cf':'#694331',head);
  if(isSanta){
   box(0,.09,.23,.54,.32,.24,'#f1e5cf',head);
   box(0,.68,0,.69,.14,.61,trim,head);
   box(-.04,.85,-.02,.55,.24,.5,coat,head);
   box(-.22,.98,-.03,.31,.19,.39,coat,head);
   box(-.39,.92,-.02,.18,.18,.18,trim,head);
   for(let d of [-1,1]){
    box(d*.17,.35,.29,.21,.16,.045,'#624333',head);
    box(d*.17,.35,.318,.14,.1,.025,'#d5b694',head);
   }
   box(0,.36,.32,.13,.035,.03,C.edge,head);
  }else{
   box(0,.3,-.24,.6,.58,.24,'#64422f',head);
   box(0,.59,0,.68,.18,.58,'#85566a',head);
   box(0,.73,-.01,.53,.16,.48,'#986477',head);
   box(0,.84,-.02,.17,.14,.17,trim,head);
  }
  for(let d of [-1,1])box(d*.15,.33,.265,.075,.08,.04,C.dark,head);
  for(let d of [-1,1]){
   let arm=group(body);arm.position.set(d*.43,.67,0);arms.push(arm);
   box(0,-.24,0,.25,.53,.3,coat,arm);box(0,-.49,0,.25,.12,.3,trim,arm);box(0,-.59,0,.2,.17,.22,skin,arm);
  }
  let scarf=group(body);scarf.position.set(-.17,.77,-.22);
  if(!isSanta){box(0,-.27,0,.2,.56,.12,'#d39655',scarf);box(0,-.56,0,.2,.1,.12,C.gold,scarf);}
  return {root,body,head,arms,legs,scarf};
 }
 let santa=voxelSanta(scene);santa.root.position.set(3.15,.53,.05);santa.root.rotation.y=-.35;
 hit(3.15,1.5,.05,1.25,2.2,1,'santa');
 let girl=voxelCompanion(scene);girl.root.position.set(-1.45,.2,2.5);girl.root.rotation.y=.35;
 let lantern=group(girl.arms[1]);lantern.position.set(0,-.63,.16);
 box(0,-.04,0,.08,.18,.08,C.edge,lantern);
 box(0,-.27,0,.34,.37,.34,'#ffcf79',lantern);
 box(0,-.48,0,.4,.09,.4,C.edge,lantern);box(0,-.07,0,.4,.08,.4,C.edge,lantern);
 let handLight=new T.PointLight('#ffca83',1.6,2,2);handLight.position.set(0,-.26,0);lantern.add(handLight);
 let girlHit=hit(-1.45,1.2,2.5,1.1,2.2,1,'girl');
 // Heavy-day clouds, built from stepped blocks.
 let cloudNames=['Heavy Days','Overthinking','Quiet Nights','Doing It Alone'];
 [[-6.7,4.3,1.6],[-3.5,5.3,-1],[1,5.65,-2.7],[6.8,4.7,.4]].forEach(([x,y,z],i)=>{
  let g=group();g.position.set(x,y,z);
  let shades=['#475878','#637798','#8093b1'];
  box(0,0,0,1.65,.38,.72,shades[0],g);
  box(-.36,.26,0,.75,.35,.64,shades[1],g);
  box(.25,.33,0,.65,.45,.65,shades[2],g);
  box(.75,.12,0,.5,.29,.57,shades[1],g);
  box(-.53,.44,.32,.23,.09,.06,'#aebfda',g);
  box(.28,.52,.32,.24,.08,.06,'#aebfda',g);
  let h=hit(x,y,z,1.95,.9,.85,'cloud',i);
  clouds.push({g,h,base:new T.Vector3(x,y,z),name:cloudNames[i]});
 });
 let inst=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xffffff}),batch.length);
 batch.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c);});scene.add(inst);
 // Soft contact patches anchor the small objects to the snow and floor.
 let shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=64;
 let sg=shadeCanvas.getContext('2d'),grad=sg.createRadialGradient(32,32,2,32,32,31);
 grad.addColorStop(0,'rgba(23,31,50,.42)');grad.addColorStop(.55,'rgba(23,31,50,.17)');grad.addColorStop(1,'rgba(23,31,50,0)');
 sg.fillStyle=grad;sg.fillRect(0,0,64,64);
 let shadeTex=new T.CanvasTexture(shadeCanvas);shadeTex.colorSpace=T.SRGBColorSpace;
 let shadeMat=new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 function shadow(x,y,z,w,d){let m=new T.Mesh(new T.PlaneGeometry(w,d),shadeMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);if(y<.3)outsideObjects.push(m);}
 [[-7.4,-3.8,2.3],[-7.4,-1.5,2],[-7.8,.7,1.8],[-6.8,1.4,1.6],[7.3,-4,2.4],[7.6,-1.6,2.1],[7.5,.7,1.9],[6.7,2.2,1.7],[-3.6,2.4,1.5],[-5.1,3.3,1.3],[2.25,2.2,1.6]].forEach(([x,z,w])=>shadow(x,.19,z,w,w*.8));
 shadow(-3.2,.535,.95,1.1,.8);
 let ambient=new T.HemisphereLight('#c2d9ff','#a98579',1.15);scene.add(ambient);
 let sun=new T.DirectionalLight('#d9e8ff',1.45);sun.position.set(-6,13,9);scene.add(sun);
 let warm=new T.PointLight('#ffad58',23,9,2);warm.position.set(0,3,-2.2);scene.add(warm);
 let hearth=new T.PointLight('#ffb36b',18,5,2);hearth.position.set(5.05,1.6,hz+.2);scene.add(hearth);
 let treeLight=new T.PointLight('#ffc16b',0,3.6,2);treeLight.position.set(-4.25,1.7,-1.25);scene.add(treeLight);
 let windowLight=new T.PointLight('#9fcfff',0,7,2);windowLight.position.set(0,3.2,-4.1);scene.add(windowLight);
 // Small pixelated light sprites give lanterns and picture lights a soft glow.
 let glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=32;
 let gg=glowCanvas.getContext('2d'),gl=gg.createRadialGradient(16,16,1,16,16,15);
 gl.addColorStop(0,'rgba(255,220,143,.6)');gl.addColorStop(.25,'rgba(255,170,74,.26)');gl.addColorStop(1,'rgba(255,145,48,0)');
 gg.fillStyle=gl;gg.fillRect(0,0,32,32);
 let gt=new T.CanvasTexture(glowCanvas);gt.colorSpace=T.SRGBColorSpace;gt.magFilter=T.NearestFilter;
 let gm=new T.SpriteMaterial({map:gt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6});
 function glow(x,y,z,size){let s=new T.Sprite(gm);s.position.set(x,y,z);s.scale.set(size,size,1);scene.add(s);return s;}
 [[-5.9,2.2,3.9],[5.7,2.2,3.8],[-3.2,2.2,1],[3.4,2.2,1]].forEach(p=>outsideObjects.push(glow(...p,1.8)));
 for(let i=0;i<5;i++)glow(-4.45+i*2.22,3.08,-4.25,1.15);
 let hearthGlow=glow(5.05,1.25,hz+.2,1.15);hearthGlow.visible=false;
 let floor=new T.Mesh(new T.PlaneGeometry(18,12),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}));
 floor.rotation.x=-Math.PI/2;floor.position.y=.2;scene.add(floor);
 // Three depth layers of deterministic, wrapping snow.
 let flakes=Array.from({length:360},(_,i)=>({x:(R()-.5)*21,y:R()*9,z:(R()-.5)*15,p:R()*6.28,s:.022+R()*.036,v:.27+R()*.62}));
 let snow=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#e3f0fa'}),flakes.length);snow.frustumCulled=false;scene.add(snow);
 let dummy=new T.Object3D();
 function snowAt(t){windowSnow.forEach(update=>update(t));flakes.forEach((f,i)=>{
  dummy.position.set(f.x+Math.sin(t*.7+f.p)*.28+Math.sin(t*.2)*.35,((f.y-t*f.v)%9+9)%9+.15,f.z);
  dummy.scale.setScalar(f.s);dummy.updateMatrix();snow.setMatrixAt(i,dummy.matrix);
 });snow.instanceMatrix.needsUpdate=true;}
 let zero=new T.Matrix4().makeScale(0,0,0);
 let interiorSet=false;
 function setInterior(on){
  if(interiorSet===on)return;interiorSet=on;
  frontTrim.visible=roof.visible=ridge.visible=!on;
  gift.visible=on;
  fireplace.visible=hearthGlow.visible=on;
  outsideObjects.forEach(o=>o.visible=!on);
  batch.forEach(([m,c,l],i)=>{if(l==='outside'||l==='shellSide')inst.setMatrixAt(i,on?zero:m);});
  inst.instanceMatrix.needsUpdate=true;snow.visible=!on;
  warm.intensity=on?5:23;hearth.intensity=on?5:0;
  treeLight.intensity=on?2.8:0;windowLight.intensity=on?1.8:0;
  ambient.color.set(on?'#ffe1b9':'#c2d9ff');ambient.groundColor.set(on?'#b98568':'#a98579');
  sun.color.set(on?'#ffdfb4':'#d9e8ff');sun.intensity=on ? .6 : 1.45;
 }
 return {hits,clouds,arts,santa,girl,girlHit,snowScarf,lid,fire,hearth,ambient,warm,gift,floor,snowAt,exterior,door,doorHit,room,setInterior};
}
