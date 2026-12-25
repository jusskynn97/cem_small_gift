import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A small, rounded winter companion with articulated limbs.
export function createCompanion(scene){
 const root=new T.Group();scene.add(root);
 function joint(parent,x,y,z){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;}
 const body=joint(root,0,.68,0),head=joint(body,0,.83,0),arms=[],legs=[];
 const materials=new Map(),ball=new T.SphereGeometry(1,14,10);
 function material(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.88}));return materials.get(c);}
 function oval(p,c,x,y,z,a,b,d){let m=new T.Mesh(ball,material(c));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m;}
 function round(p,c,x,y,z,a,b,d,rad=.09){let m=new T.Mesh(new RoundedBoxGeometry(a,b,d,2,rad),material(c));m.position.set(x,y,z);p.add(m);return m;}
 const coat='#bf7881',light='#e5aa9e',cream='#f3dfbe',hair='#704234',shine='#985943',skin='#f2c5a1',boot='#754938';
 for(let d of [-1,1]){
  let leg=joint(root,d*.17,.69,0);legs.push(leg);
  round(leg,'#55465b',0,-.26,0,.23,.54,.25,.1);
  round(leg,boot,0,-.48,.015,.29,.35,.31,.09);
  round(leg,cream,0,-.36,.01,.30,.11,.32,.05);
  round(leg,boot,0,-.59,.08,.31,.22,.46,.1);
  round(leg,'#4e3430',0,-.68,.08,.32,.07,.47,.03);
 }
 round(body,coat,0,.35,0,.70,.78,.46,.19);
 round(body,light,0,.02,0,.72,.12,.48,.055);
 for(let j=0;j<3;j++){
  oval(body,cream,0,.2+j*.18,.246,.055,.055,.035);
  for(let d of [-1,1])round(body,light,d*.25,.2+j*.17,.218,.14,.025,.025,.01);
 }
 oval(body,cream,0,.76,0,.34,.14,.27);
 head.position.y=.82;
 oval(head,hair,0,.33,-.10,.47,.48,.39);
 oval(head,skin,0,.29,.10,.41,.40,.33);
 // Soft side locks, fringe and a tiny braid.
 for(let d of [-1,1]){
  oval(head,hair,d*.38,.26,-.02,.12,.32,.23);
  oval(head,skin,d*.41,.25,.05,.09,.11,.08);
  oval(head,'#d59860',d*.43,.16,.08,.045,.05,.045);
 }
 for(let j=0;j<5;j++){
  let lock=oval(head,j%2?hair:shine,-.30+j*.15,.52,.29,.12,.17,.105);
  lock.rotation.z=-.45;
 }
 for(let d of [-1,1]){
  oval(head,'#50302d',d*.17,.29,.382,.105,.137,.057);
  oval(head,'#2f2630',d*.17,.29,.423,.071,.102,.035);
  oval(head,'#fff0d8',d*.17-.025,.34,.452,.026,.032,.018);
  oval(head,'#e99e89',d*.275,.16,.343,.093,.045,.027);
 }
 oval(head,'#dc9c82',0,.20,.416,.052,.045,.045);
 oval(head,'#a95b57',0,.115,.385,.066,.023,.027);
 // Ribbed beanie with a soft folded brim.
 oval(head,'#a25768',0,.63,-.035,.47,.29,.41);
 oval(head,light,0,.53,.005,.48,.13,.415);
 for(let j=0;j<22;j++){
  let a=j*Math.PI*2/22;
  oval(head,cream,Math.sin(a)*.454,.53,Math.cos(a)*.39,.021,.073,.021);
 }
 oval(head,cream,-.05,.91,-.05,.15,.15,.15);
 for(let d of [-1,1]){
  let arm=joint(body,d*.43,.65,0);arms.push(arm);
  oval(arm,coat,0,-.23,0,.155,.33,.17);
  oval(arm,cream,0,-.48,0,.14,.09,.15);
  oval(arm,light,0,-.58,.015,.13,.15,.13);
 }
 let scarf=joint(body,-.14,.77,-.21);
 round(scarf,cream,0,-.25,0,.21,.53,.13,.05);
 round(scarf,light,0,-.48,0,.22,.10,.14,.04);
 return {root,body,head,arms,legs,scarf};
}
