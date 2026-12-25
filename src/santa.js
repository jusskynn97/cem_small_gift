import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createSanta(scene){
 const root=new T.Group();scene.add(root);
 const joint=(p,x,y,z)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g;};
 const body=joint(root,0,.68,0),head=joint(body,0,.83,0),arms=[],legs=[];
 const mats=new Map(),sphere=new T.SphereGeometry(1,16,12);
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.86}));return mats.get(c);}
 function oval(p,c,x,y,z,a,b,d){let m=new T.Mesh(sphere,mat(c));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m;}
 function round(p,c,x,y,z,a,b,d,r){let m=new T.Mesh(new RoundedBoxGeometry(a,b,d,2,r),mat(c));m.position.set(x,y,z);p.add(m);return m;}
 const red='#a8373b',bright='#c64b48',fur='#e9d7b7',white='#f4e6cc',skin='#e7ab88',boot='#503635',gold='#d6a352';
 for(let d of [-1,1]){
  let l=joint(root,d*.18,.69,0);legs.push(l);
  round(l,red,0,-.25,0,.26,.55,.29,.11);
  round(l,boot,0,-.48,0,.29,.31,.33,.09);
  round(l,'#70463c',0,-.36,0,.31,.1,.35,.04);
  round(l,boot,0,-.61,.08,.32,.22,.49,.09);
 }
 oval(body,red,0,.34,0,.4,.49,.28);
 round(body,fur,0,.02,0,.76,.16,.52,.07);
 round(body,'#513333',0,.22,.01,.76,.14,.53,.06);
 round(body,gold,0,.22,.285,.18,.16,.055,.025);
 round(body,'#5a3930',0,.22,.319,.1,.09,.02,.01);
 for(let y of [.4,.58])oval(body,gold,.04,y,.265,.045,.045,.035);
 oval(body,fur,0,.76,0,.32,.13,.26);
 head.position.y=.81;
 oval(head,skin,0,.30,0,.38,.39,.33);
 oval(head,white,0,.03,.22,.32,.33,.21);
 for(let i=0;i<9;i++){
  let a=i*Math.PI*2/9;
  oval(head,i%2?fur:white,Math.sin(a)*.23,.05+Math.cos(a)*.18,.29,.11,.13,.11);
 }
 oval(head,white,0,-.19,.25,.16,.17,.13);
 for(let d of [-1,1]){
  oval(head,white,d*.15,.16,.32,.17,.075,.1).rotation.z=d*.22;
  oval(head,'#694135',d*.14,.34,.295,.052,.065,.035);
  oval(head,'#d18b77',d*.28,.2,.23,.085,.065,.045);
  let rim=new T.Mesh(new T.TorusGeometry(.105,.015,6,16),mat(gold));
  rim.position.set(d*.15,.34,.33);head.add(rim);
 }
 oval(head,skin,0,.22,.35,.11,.1,.105);
 round(head,gold,0,.34,.33,.09,.025,.025,.01);
 oval(head,red,0,.58,-.03,.39,.24,.34);
 oval(head,fur,0,.53,0,.42,.13,.36);
 let hat=oval(head,bright,-.16,.73,-.05,.25,.24,.24);hat.rotation.z=.55;
 oval(head,red,-.32,.72,-.06,.15,.17,.16);
 oval(head,white,-.42,.62,-.06,.13,.13,.13);
 for(let d of [-1,1]){
  let a=joint(body,d*.43,.65,0);arms.push(a);
  oval(a,red,0,-.22,0,.16,.33,.18);
  oval(a,fur,0,-.47,0,.16,.10,.17);
  oval(a,bright,0,-.59,0,.14,.16,.14);
  oval(a,bright,-d*.1,-.56,.04,.07,.1,.08);
 }
 return {root,body,head,arms,legs};
}
