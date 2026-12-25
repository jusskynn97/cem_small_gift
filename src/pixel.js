import * as T from 'three';

// Classic pixel pass adapted from diorama's templates/post.js (MIT).
const colors = [
 '#ffffff','#f5f5ec','#e4edf0','#cddce5','#b7cbdc','#97b2c9','#7796b4','#577997',
 '#3e5c7b','#2b4262','#1d3050','#14243e','#101b32','#0c1427','#202c42','#293950',
 '#354961','#456079','#59778b','#718f9e','#8ba7ae','#b1c1bd','#d6d5bd','#eee3c9',
 '#fff2d6','#ffe5b0','#ffd489','#ffbf60','#eaa047','#cc803a','#a55f32','#81452c',
 '#62342a','#492a28','#332226','#241c25','#735043','#90634b','#ad7956','#cc9568',
 '#e5b285','#f4cfa3','#ffdfbc','#b43c38','#d74b42','#f16a53','#8b3035','#602735',
 '#a5504b','#d37d64','#edaa85','#ffd0a0','#20545a','#28716d','#368a80','#55a39a',
 '#77b8ae','#324e67','#486d8c','#658ba9','#89a9c1','#664b74','#87668b','#bc91a0'
];
export class PixelPass {
 constructor(renderer) {
  this.r=renderer;
  this.rt=new T.WebGLRenderTarget(2,2,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true});
  this.mat=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,
   uniforms:{tex:{value:this.rt.texture}, res:{value:new T.Vector2(2,2)}, snap:{value:.7}, pal:{value:colors.map(c=>{let n=parseInt(c.slice(1),16);return new T.Vector3((n>>16)/255,((n>>8)&255)/255,(n&255)/255)})}},
   vertexShader:`out vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`precision highp float;
   in vec2 v; out vec4 frag; uniform sampler2D tex; uniform vec2 res; uniform vec3 pal[64]; uniform float snap;
   float b2(vec2 p){p=floor(p);return fract(p.x*.5+p.y*p.y*.75);}
   float b4(vec2 p){return b2(p*.5)*.25+b2(p);}
   float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
   void main(){
    vec2 px=1./res;vec4 s=texture(tex,v);
    if(s.a<.08){frag=vec4(0.);return;}
    vec3 c=pow(max(s.rgb,vec3(0.)),vec3(1./2.2));
    c=mix(vec3(lum(c)),c,1.02);
    float l=lum(s.rgb);
    float e=max(max(abs(l-lum(texture(tex,v+vec2(px.x,0.)).rgb)),abs(l-lum(texture(tex,v-vec2(px.x,0.)).rgb))),max(abs(l-lum(texture(tex,v+vec2(0.,px.y)).rgb)),abs(l-lum(texture(tex,v-vec2(0.,px.y)).rgb))));
    c=mix(c,vec3(.07,.075,.12),smoothstep(.22,.7,e)*.12);
    c+=(b4(gl_FragCoord.xy)-.5)*(.004+.024*smoothstep(.01,.12,e))*snap;
    float best=1e6;vec3 col=pal[0];
    for(int i=0;i<64;i++){vec3 d=(c-pal[i])*vec3(1.,1.12,.93);float q=dot(d,d);if(q<best){best=q;col=pal[i];}}
    frag=vec4(mix(c,col,snap),1.);
   }`});
  this.scene=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  this.scene.add(new T.Mesh(new T.PlaneGeometry(2,2),this.mat));
 }
 resize(w,h,detail=false){const scale=Math.min(detail ? .9 : .85,1600/w,1000/h);let x=Math.max(2,Math.round(w*scale)),y=Math.max(2,Math.round(h*scale));this.rt.setSize(x,y);this.mat.uniforms.res.value.set(x,y);this.mat.uniforms.snap.value=detail ? .4 : .65;this.r.setSize(x,y,false);}
 render(scene,cam){let r=this.r;r.setRenderTarget(this.rt);r.setClearColor(0x000000,0);r.clear();r.render(scene,cam);r.setRenderTarget(null);r.setClearColor(0x000000,0);r.clear();r.render(this.scene,this.cam);}
}
