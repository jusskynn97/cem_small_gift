import * as T from 'three';

// Shapes are sampled onto a shared voxel grid per articulated joint.
function voxelKit(step){
 const parts=new Map(),cube=new T.BoxGeometry(step,step,step);
 function joint(parent,x,y,z){let g=new T.Group();parent.add(g);g.position.set(x,y,z);parts.set(g,new Map());return g;}
 function fill(p,col,x,y,z,a,b,c,round){
  let cells=parts.get(p);
  for(let ix=Math.ceil((x-a)/step);ix<=Math.floor((x+a)/step);ix++)
   for(let iy=Math.ceil((y-b)/step);iy<=Math.floor((y+b)/step);iy++)
    for(let iz=Math.ceil((z-c)/step);iz<=Math.floor((z+c)/step);iz++){
     let d=((ix*step-x)/a)**2+((iy*step-y)/b)**2+((iz*step-z)/c)**2;
     if(round&&d>1)continue;
     cells.set(ix+','+iy+','+iz,{ix,iy,iz,col});
    }
 }
 function finish(){
  let material=new T.MeshLambertMaterial({color:0xffffff,flatShading:true});
  for(let [p,cells] of parts){
   let surface=[...cells.values()].filter(({ix,iy,iz})=>[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(([a,b,c])=>!cells.has((ix+a)+','+(iy+b)+','+(iz+c))));
   let mesh=new T.InstancedMesh(cube,material,surface.length),o=new T.Object3D();
   surface.forEach(({ix,iy,iz,col},i)=>{o.position.set(ix*step,iy*step,iz*step);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(col));});
   p.add(mesh);
  }
 }
 return {joint,oval:(p,c,x,y,z,a,b,d)=>fill(p,c,x,y,z,a,b,d,true),
  box:(p,c,x,y,z,a,b,d)=>fill(p,c,x,y,z,a/2,b/2,d/2,false),finish};
}
export function voxelCompanion(scene){
 let k=voxelKit(.055),{joint,oval,box}=k,root=joint(scene,0,0,0),body=joint(root,0,.68,0),head=joint(body,0,.82,0),arms=[],legs=[];
 let coat='#b97180',light='#dfa294',cream='#f0daba',hair='#704232',skin='#efbd98',boot='#684333';
 for(let d of [-1,1]){
  let l=joint(root,d*.17,.69,0);legs.push(l);
  box(l,'#57475b',0,-.25,0,.23,.52,.25);
  box(l,boot,0,-.47,0,.29,.32,.31);box(l,cream,0,-.34,0,.31,.1,.33);
  box(l,boot,0,-.59,.08,.31,.2,.47);box(l,'#49312b',0,-.69,.08,.32,.07,.48);
 }
 oval(body,coat,0,.35,0,.37,.47,.26);box(body,light,0,.02,0,.69,.12,.46);
 for(let j=0;j<4;j++){
  box(body,light,-.22,.17+j*.15,.24,.18,.035,.035);
  box(body,light,.22,.17+j*.15,.24,.18,.035,.035);
 }
 for(let j=0;j<3;j++)box(body,cream,0,.2+j*.18,.265,.085,.085,.055);
 oval(body,cream,0,.76,0,.34,.15,.28);
 oval(head,hair,0,.32,-.1,.46,.47,.38);oval(head,skin,0,.28,.09,.4,.38,.33);
 for(let d of [-1,1]){
  box(head,hair,d*.39,.25,-.02,.15,.5,.3);
  box(head,'#352733',d*.16,.29,.405,.115,.18,.07);
  box(head,'#f8eadb',d*.22,.275,.44,.07,.09,.07);
  box(head,'#fff4e3',d*.165,.33,.495,.065,.065,.065);
  box(head,'#d88f7d',d*.27,.15,.35,.15,.07,.055);
 }
 box(head,'#a45b52',0,.105,.39,.1,.035,.04);
 for(let i=0;i<5;i++)box(head,i%2?hair:'#93553d',-.3+i*.15,.49,.3,.16,.18,.16);
 oval(head,'#a1586b',0,.65,-.03,.47,.27,.4);
 box(head,light,0,.52,0,.88,.16,.76);
 for(let i=0;i<9;i++)box(head,cream,-.36+i*.09,.52,.395,.035,.12,.04);
 oval(head,cream,-.05,.91,-.05,.15,.15,.15);
 for(let d of [-1,1]){
  let a=joint(body,d*.43,.65,0);arms.push(a);
  oval(a,coat,0,-.23,0,.16,.33,.17);box(a,cream,0,-.48,0,.27,.11,.29);
  box(a,light,0,-.59,.01,.23,.21,.24);
 }
 let scarf=joint(body,-.14,.77,-.21);
 box(scarf,cream,0,-.25,0,.21,.53,.13);box(scarf,light,0,-.48,0,.22,.1,.14);
 k.finish();return {root,body,head,arms,legs,scarf};
}
export function voxelSanta(scene){
 let k=voxelKit(.06),{joint,oval,box}=k,root=joint(scene,0,0,0),body=joint(root,0,.68,0),head=joint(body,0,.82,0),arms=[],legs=[];
 let red='#a83a3e',lit='#c44b48',fur='#ead7b5',white='#f4e7cc',skin='#e4a783',dark='#50342e',gold='#d9a653';
 for(let d of [-1,1]){
  let l=joint(root,d*.18,.69,0);legs.push(l);
  box(l,red,0,-.25,0,.26,.53,.29);box(l,dark,0,-.48,0,.3,.32,.33);
  box(l,dark,0,-.61,.08,.32,.21,.49);
 }
 oval(body,red,0,.34,0,.42,.48,.29);
 box(body,fur,0,.02,0,.75,.14,.52);box(body,dark,0,.22,.01,.77,.14,.55);
 box(body,gold,0,.22,.3,.17,.16,.07);box(body,dark,0,.22,.34,.08,.08,.04);
 for(let y of [.41,.59])box(body,gold,.04,y,.28,.085,.085,.06);
 oval(body,fur,0,.76,0,.33,.13,.26);
 oval(head,skin,0,.3,0,.38,.39,.33);oval(head,white,0,.02,.22,.32,.34,.21);
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4;oval(head,i%2?fur:white,Math.sin(a)*.22,.04+Math.cos(a)*.17,.29,.1,.13,.1);
 }
 for(let d of [-1,1]){
  box(head,'#4c3029',d*.14,.35,.315,.085,.085,.05);
  box(head,gold,d*.15,.4,.34,.21,.035,.04);
  box(head,gold,d*.15,.27,.34,.21,.035,.04);
  box(head,gold,d*.25,.335,.34,.035,.15,.04);
  oval(head,white,d*.15,.16,.32,.17,.075,.1);
 }
 oval(head,skin,0,.22,.36,.105,.1,.1);
 oval(head,red,0,.58,-.03,.39,.24,.34);box(head,fur,0,.53,0,.77,.14,.65);
 oval(head,lit,-.17,.73,-.05,.24,.23,.23);oval(head,red,-.34,.7,-.06,.14,.16,.15);
 oval(head,white,-.44,.61,-.06,.13,.13,.13);
 for(let d of [-1,1]){
  let a=joint(body,d*.43,.65,0);arms.push(a);
  oval(a,red,0,-.22,0,.16,.33,.18);box(a,fur,0,-.48,0,.29,.12,.31);
  box(a,lit,0,-.59,0,.25,.23,.25);
 }
 k.finish();return {root,body,head,arms,legs};
}
