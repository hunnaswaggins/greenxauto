/* GreenXAuto 3D builder. Native WebGL2, original model, five live projected design maps. */
(()=>{'use strict';const $=id=>document.getElementById(id),C=$('render3'),O=$('overlay3'),overlay=O.getContext('2d'),gl=C.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
let model=GX3DModel.createSedan();const specs=GX3DModel.specifications,modelById=new Map(specs.map(s=>[s.id,s]));const V=['left','right','top','front','rear'],catalog=(window.GX_CATALOG||[]).filter(p=>!p.legacy&&p.category!=='Combos'),byId=new Map(catalog.map(p=>[p.id,p]));let L=model.length,W=model.width,H=model.height;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=x=>x*Math.PI/180,add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map(v=>v*b),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),color=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'}),label=v=>v==='top'?'Overhead':v[0].toUpperCase()+v.slice(1),domain=v=>v==='top'?[L,W]:v==='front'||v==='rear'?[W,H]:[L,H];
let state={format:'gx3d-build',version:1,model:model.id,paint:'#eceef0',layers:[]},selected=null,view='orbit',orbit={az:-.91,el:.39,distance:6.05,target:[0,.70,0]},snapZoom=1,snapPan=[0,0],cam=null,history=[],future=[],dirty=true,queued=false,drag=null,sliderOld=null,exporting=false;const pointers=new Map(),cache=new Map(),textureMaps={};let textureError=false;
const status=s=>feedback(s);const snapshot=()=>JSON.stringify(state),active=()=>state.layers.find(x=>x.id===selected),product=a=>a&&byId.get(a.productId),fixed=a=>product(a)?.fixedSizeIn||0,isEngine=p=>p?.category==='Fake Engines',saveKey='gx3d-build-v1';
function record(old=snapshot()){if(old===snapshot())return;history.push(old);if(history.length>30)history.shift();future=[]}function mutate(fn){let old=snapshot();fn();record(old);refresh()}

function matrixMul(a,b){let o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=a[k*4+j]*b[i*4+k];return o}function look(eye,target,up){let f=norm(sub(target,eye)),r=norm(cross(f,up)),u=cross(r,f);return {r,u,f,m:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1])}}
function ortho(w,h){let n=.05,f=220;return new Float32Array([2/w,0,0,0,0,2/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}function perspective(aspect){let n=.05,f=220,s=1/Math.tan(rad(model.make?32:31)/2);return new Float32Array([s/aspect,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const mini=$('mini3'),home=$('orbit3'),miniCtx=mini.getContext('2d');
const poses={left:[0,0],right:[Math.PI,0],top:[0,Math.PI/2],front:[-Math.PI/2,0],rear:[Math.PI/2,0]};
const dirs={left:[0,0,1],right:[0,0,-1],top:[0,1,0],front:[-1,0,0],rear:[1,0,0]};
function defaultDistance(){
  if(model.studio)return Math.max(L*(model.trailer?1.35:1.42),H*2.84);
  return (model.make?7.45:6.05)*Math.max(L/4.7,H/1.85);
}
function freshOrbit(){
  if(model.signature){
    orbit={az:-.794,el:.212,distance:L*1.356,target:[-.067,H*.493,0]};
    return
  }
  if(model.studio){
    orbit={az:model.trailer?-.544:-.831,el:model.trailer?.164:.193,distance:defaultDistance(),target:[0,H*.5,0]};
    return
  }
  if(model.id==='tesla-cybertruck-awd-v1'){
    orbit={az:-.835,el:.204,distance:7.68,target:[0,H*.495,0]};
    return;
  }
  if(model.id==='tesla-model3-2024-highland-v1'){
    orbit={az:-.872,el:.178,distance:6.53,target:[0,H*.50,0]};
    return;
  }
  orbit={az:model.make?-.96:-.91,el:model.make?.31:.39,distance:defaultDistance(),target:[0,H*(model.make?.50:.467),0]};
}
function setView(v){
  view=v;C.style.cursor='grab';snapZoom=1;snapPan=[0,0];
  document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.camera===v)));
  $('camera-label').textContent=v==='orbit'?'3D / FREE ORBIT':label(v).toUpperCase()+' / LOCKED EDIT';
  $('gesture').textContent=v==='orbit'?'Drag to rotate · Wheel to zoom · Shift-drag to pan':'Drag artwork to edit · Drag anywhere else to orbit';
  drawNow();refreshControls();
}
function projectCamera(eye,target,up,projection,w,h){
  const b=look(eye,target,up);
  return {...b,eye,target,w,h,vp:matrixMul(projection,b.m)};
}
// An explicit up vector keeps the heading stable straight above the roof.
function basis(az,el){
  const s=Math.sin(az),c=Math.cos(az),u=Math.sin(el),v=Math.cos(el);
  return {direction:[s*v,u,c*v],up:[-s*u,v,-c*u]};
}
// Match the fixed edit view nearest to the current orbit. Use the live orbit
// angles even if the latest pointer move has not been drawn yet.
function placementView(){
  if(view!=='orbit')return view;
  const d=orbit.entry?.turn===0?orbit.entry.dir:basis(orbit.az,orbit.el).direction;
  return V.reduce((best,v)=>dot(d,dirs[v])>dot(d,dirs[best])?v:best)
}
function orbitFromHere(){
  if(view==='orbit')return;
  const [az,el]=poses[view],lockedCam=camera();
  const distance=defaultDistance()/snapZoom;
  orbit={az,el,target:lockedCam.target.slice(),distance,
    entry:{height:lockedCam.h,initial:distance,turn:0,dir:dirs[view],up:view==='top'?[0,0,-1]:[0,1,0]}};
  setView('orbit');
}
function camera(){
  const aspect=C.width/C.height;
  if(view!=='orbit'){
    const dir=dirs[view],up=view==='top'?[0,0,-1]:[0,1,0];
    let target=[0,H/2,0];
    const base=look(add(target,mul(dir,Math.max(8,L*.78))),target,up);
    target=add(target,add(mul(base.r,snapPan[0]),mul(base.u,snapPan[1])));
    const d=domain(view),h=Math.max((d[0]+(model.trailer&&d[0]===L?1.62:.65))/aspect,d[1]+.65)/snapZoom,w=h*aspect;
    return projectCamera(add(target,mul(dir,Math.max(8,L*.78))),target,up,ortho(w,h),w,h);
  }
  const {target,entry}=orbit;
  let {direction,up}=basis(orbit.az,orbit.el);
  let distance=Math.max(orbit.distance,model.trailer?3.6:L*.55)*Math.max(1,(model.studio?1.52:1.28)/aspect),projection=perspective(aspect);
  // The offline preview begins with a long-lens view, then eases into the regular orbit as the user rotates.
  if(orbit.reference!==undefined){
    const t=clamp(orbit.reference/.89,0,1),mix=t*t*(3-2*t);
    const factor=orbit.distance/defaultDistance(),startHeight=5.23*factor/Math.min(aspect,1.91);
    const height=startHeight+(2*distance/projection[5]-startHeight)*mix;
    distance=26.48464*factor*(1-mix)+distance*mix;
    projection[5]=2*distance/height;projection[0]=projection[5]/aspect;
  }
  // Match the exact locked projection until the first rotation. Blend into perspective
  // as the user turns, keeping apparent size at the target plane continuous.
  if(entry){
    const f=clamp(entry.turn/.52,0,1),t=f*f*(3-2*f);
    if(!f){direction=entry.dir;up=entry.up}
    const lockedDistance=Math.max(8,L*.78);distance=lockedDistance+(distance-lockedDistance)*t;
    const h0=entry.height*orbit.distance/entry.initial;
    const h=h0+(2*distance/projection[5]-h0)*t;
    const base=ortho(h*aspect,h);
    for(const k of [10,11,14,15])base[k]+=(projection[k]/distance-base[k])*t;
    projection=base;
  }
  return projectCamera(add(target,mul(direction,distance)),target,up,projection);
}
function turn(dx,dy,gesture){
  if(!dx&&!dy)return;
  // Vertical motion can leave a snapped limit in either direction.
  if(dy && !gesture.pitch)gesture.pitch=(orbit.el>=Math.PI/2-.0001&&dy>0 || orbit.el<=.005&&dy<0)?-1:1;
  const before=orbit.el;
  orbit.az-=dx*.009;
  orbit.el=clamp(before+dy*.007*(gesture.pitch||1),0,Math.PI/2);
  if(orbit.reference!==undefined){
    orbit.reference+=Math.hypot(dx*.009,orbit.el-before);
    if(orbit.reference>=.89)delete orbit.reference;
  }
  if(orbit.entry){
    orbit.entry.turn+=Math.hypot(dx*.009,orbit.el-before);
    if(orbit.entry.turn>=.52)delete orbit.entry;
  }
}

let software=null,loc={},meshes=[],floor=null,meshBuffer;const vs=`#version 300 es
precision highp float;in vec3 aPos;in vec3 aNormal;uniform mat4 uVP;out vec3 p;out vec3 n;void main(){p=aPos;n=aNormal;gl_Position=uVP*vec4(p,1.);}`;
const fs=`#version 300 es
precision highp float;in vec3 p;in vec3 n;out vec4 outColor;uniform vec3 uColor;uniform vec3 uEye;uniform int uMode;uniform sampler2D uLeft,uRight,uTop,uFront,uRear;uniform vec3 uDims;uniform vec3 uChassis;
vec3 layer(vec3 base,sampler2D tex,vec2 uv,float weight){if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return base;vec4 t=texture(tex,uv);return mix(base,t.rgb,t.a*weight);}
float band(float t,float w){float v=t/w;return exp(-v*v);}
void main(){if(uMode==2){float shade=exp(-pow(abs(p.x)/(uDims.x*.48),4.)-pow(abs(p.z)/(uDims.y*.48),4.))*.52;
if(uChassis.z>0.){
  float wheel=min(abs(p.x-uChassis.x),abs(p.x-uChassis.y));
  float tire=abs(p.z)-uDims.y*.5+.142;
  shade+=.69*band(wheel,.72*uChassis.z)*band(tire,.157)+.29*band(wheel,1.31*uChassis.z)*band(tire,.29);
}
if(abs(uDims.x-4.79)<.0001 || abs(uDims.x-5.057)<.0001 || abs(uDims.x-5.021)<.0001){
  bool my=uDims.x<4.9, mx=uDims.x>5.04;
  vec2 d=vec2(abs(p.x+(my?.061:mx?.058:.0695))-(my?1.445:mx?1.4825:1.48),abs(p.z)-(my?.818:mx?.854:.845));
  shade+=.65*band(d.x,.24)*band(d.y,.182)+.27*band(d.x,.48)*band(d.y,.29);
}
if(abs(uDims.x-5.6829)<.0001){
  vec2 d=vec2(abs(p.x+.14565)-1.8175,abs(p.z)-.886);
  shade+=.63*band(d.x,.305)*band(d.y,.19)+.27*band(d.x,.6)*band(d.y,.34);
}
if(abs(uDims.x-4.695)<.0001||abs(uDims.x-4.72)<.0001){
  vec2 delta=vec2(abs(p.x+(abs(uDims.x-4.72)<.0001?.0545:.0685))-1.4375,abs(p.z)-(abs(uDims.x-4.72)<.0001?.792:.79));
  shade+=.48*band(delta.x,.285)*band(delta.y,.18)+.23*band(delta.x,.5)*band(delta.y,.25);
}
vec2 grid=abs(fract(p.xz*1.0-.5)-.5)/max(fwidth(p.xz),vec2(.001));float line=(1.-min(min(grid.x,grid.y),1.))*.12;outColor=vec4(mix(vec3(.38,.53,.45),vec3(.015,.025,.02),clamp(shade*2.,0.,1.)),clamp(shade+line*exp(-length(p.xz)*.16),0.,.72));return;}
vec3 N=normalize(n),base=uColor;float L=uDims.x,W=uDims.y,H=uDims.z;float x=p.x/L+.5,z=p.z/W+.5,y=1.-p.y/H;
if(uMode==17)base=layer(base,uTop,vec2(x,z),1.);
if(uMode==1||uMode==5||uMode==16||uMode==18||uMode==19){base=layer(base,uLeft,vec2(x,y),smoothstep(.22,.66,N.z));base=layer(base,uRight,vec2(1.-x,y),smoothstep(.22,.66,-N.z));if(uMode!=18)base=layer(base,uFront,vec2(z,y),smoothstep(.30,.72,-N.x));if(uMode!=16||L<20.)base=layer(base,uRear,vec2(1.-z,y),smoothstep(.30,.72,N.x));base=layer(base,uTop,vec2(x,z),smoothstep(.24,.70,N.y));}
vec3 light=normalize(vec3(-.55,1.,.65)),eye=normalize(uEye-p);float diff=max(dot(N,light),0.);float hemi=.48+.25*max(N.y,0.)+.10*max(-N.z,0.);float spec=pow(max(dot(reflect(-light,N),eye),0.),uMode==1?35.:19.);float rim=pow(1.-max(dot(N,eye),0.),3.)*.10;vec3 result=base*(hemi+diff*.27)+vec3(spec*.17+rim);

if(uMode>=3){
  vec3 R=reflect(-eye,N);
  float ne=clamp(dot(N,eye),0.,1.),fres=pow(1.-ne,4.);
  float sky=smoothstep(-.12,.40,R.y);
  float strip=band(R.y-.48-.07*R.x,.19);
  float softbox=band(R.y-.77,.16)*band(R.x+.40,.38);
  float bounce=band(R.y+.43,.22);
  float high=band(R.y-.19-.04*R.z,.068);
  if(uMode==19){
    float side=smoothstep(.69,.908,abs(p.z)*2./W);
    float paintLift=smoothstep(.086,.481,p.y);
    float coat=pow(max(dot(R,light),0.),88.);
    float reflection=band(R.y-.347-.097*R.x,.079);
    float fade=band(p.y/H-.396-.02*p.x+.057*R.y,.112)*side;
    float lamp=band(p.y/H-.574-.029*p.x+.05*R.y,.021)*side*band(p.x,.995);
    float shade=(.476+.153*diff+.077*max(N.y,0.)+.235*sky+.079*bounce+.062*strip+.055*(1.-N.x))*(.716+.284*paintLift)*(1.-.147*fade);
    float sat=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
    float specular=(.036*sky+.065*strip+.049*high+.033*bounce+.16*softbox+.21*coat+.086*fres+.058*reflection+.068*lamp)*(.60+.40*paintLift);
    float pearl=(1.-smoothstep(.12,.61,sat))*smoothstep(.43,.94,base.g);
    result=base*shade*(1.-.047*pearl)+vec3(.91,.951,1.)*specular*(1.-.29*pearl);
    if(dot(N,eye)<-.08)result*=.29;
  }else if(uMode==16||uMode==18){
    float sill=smoothstep(.055,.362,p.y);
    float lineGlow=band(R.y-.292-.08*R.z,.052);
    float coat=pow(max(dot(R,light),0.),78.);
    float tone=(.518+.146*diff+.087*max(N.y,0.)+.205*sky+.076*bounce+.058*strip+.046*(1.-N.x))*(.72+.28*sill);
    float edge=(.026*sky+.058*strip+.042*high+.023*bounce+.131*softbox+.19*coat+.078*fres+.046*lineGlow)*(.59+.41*sill);
    if(uChassis.z>0.){
      float side=smoothstep(.725,.955,abs(p.z)*2./W);
      float wheel=min(abs(p.x-uChassis.x),abs(p.x-uChassis.y));
      float arch=length(vec2(wheel,max(0.,p.y-uChassis.z)));
      tone*=1.-side*(.161*band(p.y/H-.387-.015*p.x+.034*R.y,.128)+.117*band(arch-uChassis.z-.056,.037));
      edge+=.045*side*band(p.y/H-.533-.012*p.x+.014*R.y,.024)+.048*band(R.y-.341-.075*R.x,.148);
    }
    if(uMode==18){tone=.753+.105*diff+.102*sky+.052*p.y/H;edge*=.23;}
    result=base*tone+vec3(.94,.961,1.)*edge;
    if(dot(N,eye)<-.08)result*=.29;
  }else if(uMode==17){
    result=base*(.78+.12*sky+.13*diff)+vec3(.028*strip+.018*fres);
  }else if(uMode==5&&abs(L-5.6829)<.0001){
    // Anisotropic satin grain with soft, broad studio reflections across flat steel.
    float side=abs(N.z),Z=abs(p.z);
    float horizon=R.y+.037*p.x-.07*R.x+.022*p.z;
    float window=band(horizon-.235,.31);
    float shade=.483+.115*diff+.06*N.y+.206*sky+.11*window+.083*bounce;
    float silver=1.-smoothstep(.08,.45,max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)));
    float pattern=sin(2350.*p.y+11.*p.x+4.*p.z)+.37*sin(3115.*p.y+5.*p.z);
    float grain=pattern*.009*smoothstep(.0,.9,side)*silver;
    float post=band(R.x-.19*R.z+.15,.37);
    float sweep=band(R.y+.17-.06*R.x,.105);
    float env=.044*sky+.072*strip+.076*high+.105*fres+.09*softbox+.052*post+.032*window+.055*sweep;
    float fade=.74+.26*smoothstep(.29,.73,p.y);
    float arch=abs(abs(p.x+.14565)-1.8175);
    float archTop=min(1.055,1.568-1.645*arch);
    float ao=1.-.25*band(max(arch-.58,p.y-archTop),.057)*smoothstep(.87,.97,Z);
    ao*=1.-.19*band(p.x+1.36,.139)*band(p.y-1.10,.125)*side;
    float ambient=.045*band(p.x+1.7,.83)*side+.075*band(p.x-2.12,.90)*side;
    float broad=band(p.y-.75-.05*p.x-.24*eye.y+.076*R.x,.275);
    float roofPlane=smoothstep(.2,.83,N.y);
    float roofLight=band(p.z-.7*eye.z-.13*p.x,.95)*roofPlane;
    float cap=band(p.z+.21*R.z+.35,.73)*(1.-side);

    float brush=grain*clamp(1.-330.*fwidth(p.y),0.,1.);
    float metal=.467+.064*diff+.154*sky+.084*window+.102*ambient+.037*bounce;
    metal+=.083*post+.188*broad-.065*roofLight+.085*cap+.04*R.x;
    metal+=.04*side*band(p.x+1.69,.64)-.033*band(p.x+1.,.55)+.03*band(p.x-.89,.82);
    float value=mix(shade+ambient,metal+brush,silver);
    result=(base*vec3(1.,.99,.972)*value+vec3(.938,.976,1.)*env*mix(.67,.52,silver))*fade*ao;
    // Broad vertical reflection across the folded stainless powergate.
    float frontPanel=smoothstep(.80,.94,-N.x)*(1.-smoothstep(.18,.29,abs(N.y)));
    float wing=smoothstep(.12,.37,side)*frontPanel;
    result*=1.-wing*(.088+.035*band(R.z,.52));
    result+=vec3(.028,.030,.032)*frontPanel*band(R.z-.4*R.x,.37);
    if(dot(eye,N)<-.01)result*=.24;
  }else if(uMode==5){
    float coat=pow(max(dot(R,light),0.),76.);
    float sill=smoothstep(.09,.45,p.y);
    float lightness=(.435+.125*diff+.085*max(N.y,0.)+.267*sky+.079*bounce+.067*strip+.12*(1.-N.x)*.5)*(.68+.32*sill);
    float bright=max(base.r,max(base.g,base.b));
    float neutral=1.-smoothstep(.12,.55,bright-min(base.r,min(base.g,base.b)));
    float top=clamp(.97-.25*neutral,.5,.99);
    lightness=min(lightness,top)+max(0.,lightness-top)*mix(.45,.66,neutral);
    float reflections=.025*sky+.062*strip+.063*high+.029*bounce+.14*softbox+.17*coat+.089*fres;
    result=base*lightness+vec3(.94,.97,1.)*reflections*(.52+.48*sill)*(1.-.38*neutral*bright);
    // Soft contact immediately below the swept mirror and in both wheel wells.
    float shadow=band((p.x+ .731) + .12*(p.y-.84),.081)*band(p.y-.858,.15)*smoothstep(.84,.91,abs(p.z));
    float arch=length(vec2(abs(p.x+(abs(uDims.x-4.72)<.0001?.0545:.0685))-1.4375,min(0.,.3353-p.y)));
    result*=1.-.14*shadow-.13*band(arch-.375,.032)*smoothstep(.85,.898,abs(p.z));
    // A soft horizon reflection runs over the concave door skin.
    float panel=smoothstep(.855,.906,abs(p.z))*smoothstep(-1.14,-.79,p.x)*(1.-smoothstep(.71,1.11,p.x));
    float curve=.52+.041*p.x-.108*p.x*p.x+.072*R.y;
    result*=1.-panel*(.184-.06*neutral)*band(p.y-curve,.189);
    result+=vec3(.074,.069,.068)*panel*band(p.y-.813-.068*p.x+.046*p.x*p.x,.036)*(.64+.36*sky);
    // Ambient occlusion under the liftgate pull and around the number plate.
    float bay=smoothstep(2.10,2.22,p.x)*(1.-smoothstep(.24,.652,abs(p.z)));
    result*=1.-bay*(.33*band(p.y-.795,.098)+.16*band(p.y-.864,.027));
    if(p.y>.925&&p.x<1.32&&dot(eye,N)<-.24)result*=.22;
  }else if(uMode==3||uMode==6){
    float pane=band(R.x+.42,.26)*sky;
    result=base*(.23+.44*sky)+vec3(.016,.036,.065)*sky+
      vec3(.83,.91,1.)*(.082*strip+.055*pane+.19*fres+.16*softbox+.035*high);
    if(uChassis.z>0.)result+=vec3(.076,.087,.082)*(.52+.48*sky)+vec3(.052)*softbox;
    if(uMode==6)result+=vec3(.012,.058,.099)*smoothstep(1.27,1.46,p.y);
    if(uMode==3){
      // Pre-weight the tint so the editor can blend in the cabin while keeping the car opaque to hit testing.
      result=dot(N,eye)<0.?vec3(.025,.036,.06):result*(.49+.15*fres)+vec3(.014,.046,.085)*smoothstep(1.08,1.425,p.y);
    }
  }else if(uMode==14){
    result=base*(.926+.055*sky)+vec3(.056*strip+.044*fres);
  }else if(uMode==15){
    result=base*(.46+.55*sky+.10*diff)+vec3(.023*strip+.034*high+.033*fres+.127*softbox);
  }else if(uMode==7){
    result=base*(.55+.26*sky+.12*diff+.07*bounce)+vec3(.07*strip+.06*high+.11*softbox+.052*fres);
  }else if(uMode==8){
    result=base*(.59+.68*sky+.37*diff)+vec3(.045*strip+.026*bounce+.052*fres);
  }else if(uMode==9){
    result=base*(.42+.33*max(N.y,0.)+.35*diff)+vec3(.024*fres);
  }else if(uMode==10){
    result=base*(.29+.71*sky+.21*bounce)+vec3(.1*high+.17*strip+.22*softbox+.13*fres);
  }else{
    float cut=uMode==12?1.:0.;
    float depth=(uMode==12||uMode==13)?.32:.42;
    result=base*(depth+.58*sky+.21*diff+.24*bounce+.04*cut)+vec3(.17*strip+.18*high+.2*softbox+.08*fres+.13*spec);
    if(uMode==4)result*=.83;
  }
}
outColor=vec4(clamp(result,0.,1.),1.);
}`;
function shader(t,s){let a=gl.createShader(t);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a}let prog;if(gl){try{prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog)}catch(e){console.error(e);$('gl-error').hidden=false;return}
for(let x of ['uVP','uEye','uChassis','uColor','uMode','uDims','uLeft','uRight','uTop','uFront','uRear'])loc[x]=gl.getUniformLocation(prog,x);const posLoc=gl.getAttribLocation(prog,'aPos'),normLoc=gl.getAttribLocation(prog,'aNormal');meshBuffer=function(m){let vao=gl.createVertexArray(),buffers=[];gl.bindVertexArray(vao);for(let [a,b] of [[posLoc,m.positions],[normLoc,m.normals]]){let buf=gl.createBuffer();buffers.push(buf);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b),gl.STATIC_DRAW);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0)}return {vao,buffers,n:m.positions.length/3}};meshes=Object.entries(model.meshes).map(([m,data])=>({m,...meshBuffer(data)}));floor=meshBuffer({positions:[-12,0,-12,12,0,-12,12,0,12,-12,0,-12,12,0,12,-12,0,12],normals:Array(6).fill([0,1,0]).flat()});gl.uniform3f(loc.uDims,L,W,H);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);}
const textureCap=(gl?Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048):3072);
for(let i=0;i<V.length;i++){let v=V[i],d=domain(v),c=document.createElement('canvas');c.width=Math.round(d[0]*Math.min(250,textureCap/Math.max(...d)));c.height=Math.round(d[1]*Math.min(250,textureCap/Math.max(...d)));let tex=null;if(gl){tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,c.width,c.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.uniform1i(loc['u'+v[0].toUpperCase()+v.slice(1)],i);}textureMaps[v]={c,ctx:c.getContext('2d',{willReadFrequently:!gl}),tex,i}}
if(!gl){try{software=GX3DSoftware.createSoftware(C,model);document.querySelector('.live-dot').textContent='● SOFTWARE 3D';}catch(e){console.error(e);$('gl-error').hidden=false;return}}
function syncModel(){
 const sameBody=state.model===model.id;
 const retainCamera=sameBody&&model.key==='challenger';
 if(sameBody&&!!model.widebody===!!(retainCamera&&state.widebody)&&!!model.trailer===!!(model.semi&&state.trailer)&&!!model.hatch===!!(model.body==='wagon'&&state.hatch))return false;model=GX3DModel.createVehicle(state.model,state);L=model.length;W=model.width;H=model.height;if(gl){for(let a of meshes){gl.deleteVertexArray(a.vao);for(let b of a.buffers)gl.deleteBuffer(b)}meshes=Object.entries(model.meshes).map(([m,data])=>({m,...meshBuffer(data)}));gl.uniform3f(loc.uDims,L,W,H);}else software=GX3DSoftware.createSoftware(C,model);for(let v of V){let d=domain(v),t=textureMaps[v];t.key=null;t.c.width=Math.round(d[0]*Math.min(250,textureCap/Math.max(...d)));t.c.height=Math.round(d[1]*Math.min(250,textureCap/Math.max(...d)));}
 if(!retainCamera){freshOrbit();snapZoom=1;snapPan=[0,0]}
 dirty=true;return true;
}
function updateVehicleUI(){let s=model;
 const button=$('config3'),info=$('option-info3'),cfg=$('build-config3');
 cfg.hidden=!(s.semi||s.body==='wagon'||s.key==='challenger');
 $('body-note3').hidden=!cfg.hidden;
 if(s.key==='challenger'){
   button.textContent=s.widebody?'Switch to stock':'Switch to Widebody';
   info.textContent=s.widebody?'Widebody · Flared arches and 305 mm tires':'Stock R/T · Standard arches and 245 mm tires';
 }else if(s.semi){
   button.textContent=s.trailer?'Detach trailer':'Attach trailer';
   info.textContent=s.trailer?'53 ft box · Use either side or the rear for trailer artwork.':'Sleeper tractor · Add a 53 ft box trailer.'+((state.parked||[]).length?' Trailer artwork saved.':'');
 }else if(s.body==='wagon'){
   button.textContent=s.hatch?'Switch to wagon':'Switch to hatchback';
   info.textContent=s.hatch?'Compact hatchback · Short rear overhang':'Five-door wagon · Extended roof and rails';
 }
$('vehicle-name3').textContent=s.name;$('vehicle-dim3').textContent=`${s.make?'Independent model-specific reference · ':''}${s.length.toFixed(2)} m long · ${s.width.toFixed(2)} m wide · ${s.height.toFixed(2)} m high · illustrative`;$('hood-note3').textContent=s.hoodDepth<.762?'Drag to move or change the projection angle. Check the fit on this short hood.':'Drag to move or change the projection angle. Print size stays fixed.';}
function asset(a){return a.kind==='text'?null:a.kind==='upload'?a.src:product(a)?.asset}
let loadedSequence=0;
function imgFor(src){
  if(!src)return null;
  if(cache.has(src))return cache.get(src);
  const entry={im:null,stamp:0,failed:false};
  cache.set(src,entry);
  entry.promise=new Promise(resolve=>{
    function request(retry){
      const im=new Image();entry.im=im;
      im.onload=()=>{
        entry.stamp=++loadedSequence;resolve(true);
        if(state.layers.some(x=>asset(x)===src||product(x)?.thumb===src)){
          dirty=true;queue();refresh(false)
        }
      };
      im.onerror=()=>{
        if(!retry&&!src.startsWith('data:')){request(true);return}
        entry.failed=true;resolve(false);
        if(state.layers.some(x=>asset(x)===src)){
          textureError=true;dirty=true;queue();
          feedback('A decal failed to load. Select it in Layers to retry.',true)
        }
      };
      im.src=retry?src+(src.includes('?')?'&':'?')+'gxretry=1':src
    }
    request(false)
  });
  return entry
}
function artFor(a){
  const src=asset(a);
  if(!src)return null;
  const original=imgFor(src);
  if(original.stamp)return original;
  const thumb=product(a)?.thumb;
  if(thumb&&thumb!==src)return imgFor(thumb);
  return original
}
function imageAspect(a){
  if(a.kind==='text')return Math.max(1.7,Math.min(16,(a.text||'TEXT').length*.63));
  if(fixed(a))return 1;
  const im=artFor(a)?.im;
  return im?.naturalHeight?Math.max(.01,im.naturalWidth/im.naturalHeight):1
}
function paintMaps(){
  textureError=false;
  const changed={};
  for(const viewId of V){
    const target=textureMaps[viewId],{c,ctx,tex,i}=target,ppm=c.width/domain(viewId)[0];
    const batch=state.layers.filter(a=>a.view===viewId).map(a=>[a,artFor(a)]);
    const key=JSON.stringify(batch.map(([a,art])=>[a.id,a.kind,a.productId,a.u,a.v,a.rotation,a.width,a.tint,a.text,a.flip,a.opacity,art?.stamp]));
    if(target.key===key)continue;
    ctx.clearRect(0,0,c.width,c.height);
    for(const [a,art] of batch){
      const w=a.width*.0254*ppm,h=w/imageAspect(a);
      ctx.save();
      try{
        ctx.translate(a.u*c.width,a.v*c.height);ctx.rotate(rad(a.rotation));ctx.scale(a.flip?-1:1,1);
        ctx.globalAlpha=a.opacity/100;
        if(a.kind==='text'){
          ctx.fillStyle=a.tint;ctx.font='900 '+Math.max(2,h*.80)+'px system-ui, sans-serif';
          ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a.text||'TEXT',0,0,w)
        }else if(art?.stamp&&art.im?.naturalWidth){
          if(product(a)?.tintable){
            const scale=Math.min(1,2048/Math.max(w,h));
            const t=document.createElement('canvas');t.width=Math.max(1,Math.ceil(w*scale));t.height=Math.max(1,Math.ceil(h*scale));
            const g=t.getContext('2d');g.drawImage(art.im,0,0,t.width,t.height);g.globalCompositeOperation='source-in';
            g.fillStyle=a.tint;g.fillRect(0,0,t.width,t.height);ctx.drawImage(t,-w/2,-h/2,w,h)
          }else ctx.drawImage(art.im,-w/2,-h/2,w,h)
        }
      }catch(err){console.error('Artwork render failed',err);textureError=true;feedback('Artwork could not be drawn. Reselect this layer to retry.',true)}
      finally{ctx.restore()}
    }
    if(gl){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}
    target.key=key;changed[viewId]=target
  }
  if(software&&Object.keys(changed).length)software.sync(changed);
  dirty=false
}

function world(v,u,t){let x=(u-.5)*L,z=(u-.5)*W,y=(1-t)*H;return v==='top'?[x,H/2,(t-.5)*W]:v==='left'?[x,y,0]:v==='right'?[-x,y,0]:v==='front'?[0,y,z]:[0,y,-z]}
function screenToUV(x,y){let p=add(cam.target,add(mul(cam.r,(x/C.clientWidth-.5)*cam.w),mul(cam.u,(.5-y/C.clientHeight)*cam.h)));return view==='top'?[p[0]/L+.5,p[2]/W+.5]:view==='left'?[p[0]/L+.5,1-p[1]/H]:view==='right'?[.5-p[0]/L,1-p[1]/H]:view==='front'?[p[2]/W+.5,1-p[1]/H]:[.5-p[2]/W,1-p[1]/H]}
function screenPoint(p){let d=sub(p,cam.target);return [(dot(d,cam.r)/cam.w+.5)*O.width,(.5-dot(d,cam.u)/cam.h)*O.height]}
function selection(){overlay.clearRect(0,0,O.width,O.height);let a=active();if(view==='orbit'||!a||a.view!==view)return;let p=screenPoint(world(view,a.u,a.v)),w=a.width*.0254/cam.w*O.width,h=a.width*.0254/imageAspect(a)/cam.h*O.height;overlay.save();overlay.translate(...p);overlay.rotate(rad(a.rotation));overlay.strokeStyle='#b9ff42';overlay.lineWidth=1.7*Math.min(devicePixelRatio||1,2);overlay.setLineDash([7,4]);overlay.strokeRect(-w/2,-h/2,w,h);overlay.setLineDash([]);for(let x of [-w/2,w/2])for(let y of [-h/2,h/2]){overlay.fillStyle='#b9ff42';if(!fixed(a)){let r=4*Math.min(devicePixelRatio||1,2);overlay.fillRect(x-r,y-r,r*2,r*2)}}overlay.restore()}
// Draw the same VAOs twice in a single WebGL context. Capture the small pass into
// the corner button before the full pass so exports always contain only the car.
// The dedicated sedan draws its glazing last over the solid cabin.
const finish={glass:3,chrome:4,alloy:4,headlamp:4,paint:5,roof:6,tail:7,brightRed:7,reflector:7,rubber:8,interior:9,seat:9,optic:10,satin:11,cut:12,rim:13,matrix:10,led:14,garnet:7,anodized:15,vane:11,tread:8,tonneau:17,lightbar:14,turn:14,boxPanel:18};
function drawGL(cameraData,width,height,ground){
  gl.viewport(0,0,width,height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(loc.uVP,false,cameraData.vp);
  gl.uniform3fv(loc.uEye,cameraData.eye);
  gl.uniform3fv(loc.uChassis,model.rim?[model.ax[0]-L*.5,model.ax[1]-L*.5,model.r]:[0,0,0]);
  if(ground){
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);gl.uniform1i(loc.uMode,2);gl.bindVertexArray(floor.vao);gl.drawArrays(gl.TRIANGLES,0,floor.n);
    gl.depthMask(true);gl.disable(gl.BLEND);
  }
  for(const a of meshes){
    const mode=model.studio&&a.m==='paint'?(model.signature?19:16):(finish[a.m]||0);
    gl.uniform1i(loc.uMode,mode);
    if(mode===3){
      gl.enable(gl.BLEND);
      gl.blendColor(0,0,0,.40);
      gl.blendFuncSeparate(gl.ONE,gl.CONSTANT_ALPHA,gl.ONE,gl.ZERO);
    }
    gl.uniform3fv(loc.uColor,a.m==='paint'?color(state.paint):model.materials[a.m]);
    gl.bindVertexArray(a.vao);gl.drawArrays(gl.TRIANGLES,0,a.n);
    if(mode===3)gl.disable(gl.BLEND);
  }
}
let lastMini='',miniSoft=null,miniModel=null;
function drawMiniature(){
  if(!miniCtx||exporting||C.width<2||C.height<2)return;
  const follow=view==='orbit';
  const az=follow?orbit.az:-.76,el=follow?orbit.el:.41;
  const key=[model.id,L,state.paint,az,el,view].join('/');
  if(key===lastMini)return;
  // Avoid a second large rasterization on every software drag frame.
  if(software && (pointers.size || thumbDrag) && lastMini)return;
  const {direction,up}=basis(az,el);
  const target=[0,H*.5,0],eye=add(target,mul(direction,Math.max(9,L*.78))),b=look(eye,target,up);
  const span=v=>Math.abs(v[0])*L+Math.abs(v[1])*H+Math.abs(v[2])*W;
  const aspect=mini.width/mini.height;
  const width=Math.max(span(b.r),span(b.u)*aspect)*1.02;
  const small=projectCamera(eye,target,up,ortho(width,width/aspect));
  if(software){
    if(!miniSoft || miniModel!==model){
      miniSoft=GX3DSoftware.createSoftware(mini,model);miniModel=model;
    }
    miniSoft.render(small,color(state.paint),'left');
  }else{
    const factor=Math.min(1,C.width/mini.width,C.height/mini.height);
    const w=Math.floor(mini.width*factor),h=Math.floor(mini.height*factor);
    if(!w||!h)return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0,0,w,h);
    try{
      drawGL(small,w,h,false);
      miniCtx.clearRect(0,0,mini.width,mini.height);
      miniCtx.drawImage(C,0,C.height-h,w,h,0,0,mini.width,mini.height);
    }finally{gl.disable(gl.SCISSOR_TEST)}
  }
  lastMini=key;
}
let miniFailed=false;
function render(){
  queued=false;
  let dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(C.clientWidth*dpr)),h=Math.max(1,Math.round(C.clientHeight*dpr));
  if(captureSize){w=captureSize==='small'?640:960;h=captureSize==='small'?360:540}
  if(C.width!==w||C.height!==h){C.width=O.width=w;C.height=O.height=h}
  if(dirty){paintMaps();if(gl)lastMini=''}
  cam=camera();
  if(!miniFailed){
    try{drawMiniature()}catch(err){miniFailed=true;console.warn('Corner preview unavailable',err)}
  }
  const floorVisible=view!=='top'&&!(view==='orbit'&&orbit.entry?.turn===0&&orbit.el===Math.PI/2);
  if(software)software.render(cam,color(state.paint),floorVisible?view:'top');
  else drawGL(cam,C.width,C.height,floorVisible);
  selection();
}
// In a fixed view the mesh writes opaque pixels. Ground and shadow alpha never
// exceed .72. The outline and interaction handles live on a separate canvas.
const samplePixel=new Uint8Array(4);
function isBackground(p){
  const x=clamp(Math.floor(p[0]*C.width/C.clientWidth),0,C.width-1);
  const y=clamp(Math.floor(p[1]*C.height/C.clientHeight),0,C.height-1);
  try{
    if(gl){
      if(gl.isContextLost())return false;
      gl.readPixels(x,C.height-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,samplePixel);
      return samplePixel[3]<205;
    }
    return C.getContext('2d').getImageData(x,y,1,1).data[3]<205;
  }catch(err){return false}
}

function queue(){
  if(queued)return;
  queued=true;
  requestAnimationFrame(()=>{if(queued)render()})
}
function drawNow(){queued=false;render()}
new ResizeObserver(queue).observe(C);C.addEventListener('webglcontextlost',e=>{e.preventDefault();$('gl-error').hidden=false;status('Graphics context lost. Save if possible and reload the page.');});
function options(el,items){el.replaceChildren();for(let [value,name] of items){let o=document.createElement('option');o.value=value;o.textContent=name;el.append(o)}}function unique(a){return [...new Set(a)]}
function updateCategories(){let c=$('collection3').value;options($('category3'),[['all','All categories'],...unique(catalog.filter(p=>c==='all'||p.collection===c).map(p=>p.category)).map(c=>[c,c])]);renderCatalog()}
// The studio keeps its own native draft. Cart snapshots include visible layers only.
const cart=window.GX_CART, q=new URLSearchParams(location.search);
const listed=new Map((window.GX_VEHICLE_DATA?.models||[]).map(v=>[v.id,v]));
let attached=cart.mode(),starting=true,saveTimer=null,cartTab=q.get('category')==='my-cart',captureSize=false;
const node=(tag,content)=>{const n=document.createElement(tag);if(content!==undefined)n.textContent=content;return n};
function feedback(t,bad=false){
  $('status3').textContent=t;$('status3').classList.toggle('warn3',bad);
  $('cart-hint3').classList.toggle('warn3',bad);
  if(bad)$('cart-hint3').textContent=t;
  else if(!exporting)$('cart-hint3').textContent=state.layers.length?'Includes all layers and five views.':'Add artwork to start.'
}
function persist(){
  clearTimeout(saveTimer);saveTimer=null;
  if(resumeSource){
    if(!countAll()){$('draft3').textContent='Previous draft available';return true}
    try{localStorage.setItem('gx3d-previous-draft',JSON.stringify(resumeSource))}
    catch{feedback('Could not back up the previous draft. Export a copy before continuing.',true);return false}
    offerDraft(null)
  }
  const ok=cart.saveDraft(state);
  $('draft3').textContent=ok?'✓ Autosaved in this browser':'Draft storage unavailable';
  if(!ok)feedback('Storage is full or blocked. Export your build to keep a backup.',true);
  return ok;
}
function scheduleDraft(){
  if(starting||exporting)return;
  clearTimeout(saveTimer);$('draft3').textContent='Saving…';saveTimer=setTimeout(persist,140);
}
window.addEventListener('pagehide',()=>{if(saveTimer)persist()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)persist()});
function syncBasket(){
  const count=state.layers.length,parked=state.parked?.length||0;
  if($('mobile-count'))$('mobile-count').textContent=count;
  const action=exporting?'Preparing…':attached==='3d'?'Update cart':'Add to cart';
  for(const id of ['send3','side-send3','mobile-send3'])$(id).disabled=exporting||!count;
  $('send3').textContent=action+(exporting?'':' →');
  $('cart-action3').textContent=$('mobile-send3').textContent=action;
  $('side-count3').textContent=count?count+' layer'+(count===1?'':'s')+' · Subtotal':'Build subtotal';
  $('side-total3').textContent=money(state.layers.reduce((n,a)=>n+(product(a)?.price||0),0));
  if(!$('cart-hint3').classList.contains?.('warn3'))$('cart-hint3').textContent=exporting?'Rendering five views…':count?'Includes all layers and five views.':'Add artwork to start.';
  const paid=state.layers.filter(a=>product(a)?.price>0).length;
  $('subtotal-note').textContent=count?[
    paid?paid+' priced decal'+(paid===1?'':'s'):'',
    count>paid?(count-paid)+' preview only':'',
    '5 views included',parked?parked+' hidden layer'+(parked===1?'':'s')+' excluded':''
  ].filter(Boolean).join(' · '):'Choose a graphic or add lettering to preview your build.';
}
// The searchable directory contains one row per make/model. Render variants
// are keyed separately, so adding a generation does not duplicate the parent.
const versions=window.GX_VEHICLE_DATA?.variants||{},parentById=new Map();
for(const [id,rows] of Object.entries(versions))for(const row of rows)parentById.set(row.id,id);
const regular=specs.filter(s=>!s.make),normalizeName=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const directory=Array.from(listed.values(),m=>({...m,index:normalizeName(m.make+' '+m.model)}));
const genericName=s=>s.body==='wagon'?'Wagon / Hatchback':s.name.split(' · ')[0];
const finder=$('finder3'),searchField=$('query3'),makePicker=$('makes3'),results=$('results3');
options(makePicker,[['','All makes'],...unique(directory.map(m=>m.make)).map(m=>[m,m])]);
function reference(s=state){const ref=listed.get(s.vehicleChoice);return ref?ref.make+' '+ref.model:''}
function showRef(){
  const ref=reference(),parent=parentById.get(model.id),sub=versions[parent]||[];
  $('vehicle-name3').textContent=ref||model.name.replace(' · R6','');
  $('find3').setAttribute('aria-pressed',String(!!(ref||parent)));
  $('generic3').setAttribute('aria-pressed',String(!(ref||parent)));
  $('variants3').hidden=sub.length<2;
  if(sub.length>1)$('variants3').textContent='Sub-models · '+sub.find(x=>x.id===model.id).name+' ▾';
  $('body-note3').textContent=ref?'Shown on the '+model.name+' reference. Check dimensions on your car.':parent?'Dedicated 3D model · Check dimensions before ordering.':'Pick a make and model or choose from '+regular.length+' generic bodies.';
  if(ref&&model.body==='wagon')$('option-info3').textContent='Using '+model.name+' as a visual reference.';
}
function jumpTo(id){
  if(window.matchMedia?.('(max-width:950px)').matches)$(id).scrollIntoView({block:'start',behavior:'smooth'});
}
function finderMode(kind,title,caption,note){
  results.className=kind;results.replaceChildren();results.scrollTop=0;
  $('finder-title').textContent=title;$('finder-caption').textContent=caption;
  $('finder-note').textContent=note;
  $('search-tools3').hidden=$('reset-search3').hidden=kind!=='cars';
  if(!finder.open)finder.showModal();
}
function row(title,subtitle,dedicated,chosen,fn){
  const b=node('button'),info=node('small',subtitle);
  if(dedicated)info.className='exact';
  b.type='button';b.append(node('span',title),info);
  if(chosen)b.setAttribute('aria-current','true');
  b.onclick=fn;
  return b;
}
function chooseBody(s,choice){
  finder.close();
  if(!s){feedback('This vehicle has no body mapping yet. Choose a generic body style.',true);return}
  pickBody(s,choice)
}
function variantsFor(id){
  const m=listed.get(id),sub=versions[id];
  if(!m||!sub?.length)return;
  finderMode('variants',m.make+' '+m.model,'SUB-MODELS','Choose the version to load. Your paint and layers carry over.');
  $('matches3').textContent='Choose a sub-model';
  for(const v of sub)results.append(row(v.name,v.years||'',true,v.id===model.id,()=>chooseBody(modelById.get(v.id))));
  const back=node('button','← Back to vehicle list');back.type='button';back.onclick=()=>openDirectory(false);results.append(back);
}
function findVehicles(){
  const term=normalizeName(searchField.value),make=makePicker.value;
  const found=directory.filter(m=>(!make||m.make===make)&&m.index.includes(term));
  results.replaceChildren();
  const all=document.createDocumentFragment();
  for(const m of found){
    const sub=versions[m.id]||[],s=sub.length?modelById.get(sub[0].id):regular.find(x=>x.body===m.body);
    const notes=sub.length>1?sub.length+' sub-models →':sub.length?s?.batch16?'Dedicated 3D · '+sub[0].years+' '+sub[0].name:'Dedicated 3D':s?genericName(s)+' reference':'No body mapping';
    const current=(state.vehicleChoice||parentById.get(model.id))===m.id;
    all.append(row(m.make+' '+m.model,notes,!!sub.length,current,()=>{
      if(sub.length>1)variantsFor(m.id);
      else chooseBody(s,sub.length?undefined:m.id)
    }));
  }
  results.append(all);
  if(!found.length)results.append(node('p','No matching cars. Try a different spelling or clear the make filter.'));
  results.scrollTop=0;
  $('matches3').textContent=found.length+' of '+directory.length+' vehicles';
}
function openDirectory(reset=true){
  finderMode('cars','Find your car','VEHICLE DIRECTORY','A reference uses a similar body style. Dedicated cars use their own geometry.');
  if(reset){searchField.value='';makePicker.value=''}
  findVehicles();searchField.focus()
}
$('find3').onclick=()=>openDirectory();
$('reset-search3').onclick=()=>openDirectory();
$('variants3').onclick=()=>variantsFor(parentById.get(state.model));
$('generic3').onclick=()=>{
  finderMode('bodies','Generic Body Styles','BODY LIBRARY','Switch between wagon and hatchback or attach a semi trailer in the studio.');
  $('matches3').textContent=regular.length+' body styles';
  for(const s of regular)results.append(row(genericName(s),s.name.split(' · ')[1]||s.body,false,!state.vehicleChoice&&model.id===s.id,()=>chooseBody(s)))
};
searchField.oninput=findVehicles;makePicker.onchange=findVehicles;
$('close3').onclick=()=>finder.close();

$('files3').onclick=()=>{$('more3').hidden=!$('more3').hidden;$('files3').setAttribute('aria-expanded',String(!$('more3').hidden))};
function switchShelf(on){cartTab=on;$('search3').value='';$('products3').scrollTop=0;renderCatalog()}
$('mine3').onclick=()=>switchShelf(true);$('all3').onclick=()=>switchShelf(false);
window.addEventListener('gx-cart-change',()=>{attached=cart.mode();syncBasket();if(cartTab)renderCatalog()});
window.addEventListener('pageshow',e=>{if(e.persisted){attached=cart.mode();cart.badge();syncBasket();if(cartTab)renderCatalog()}});
function renderCatalog(){
  $('all3').setAttribute('aria-pressed',String(!cartTab));$('mine3').setAttribute('aria-pressed',String(cartTab));
  $('filters3').hidden=cartTab;
  const c=$('collection3').value,k=$('category3').value,search=$('search3').value.toLowerCase().trim();
  const counts=new Map();
  if(cartTab)for(const l of cart.effective())counts.set(l.productId,(counts.get(l.productId)||0)+l.quantity);
  const a=catalog.filter(p=>(cartTab?counts.has(p.id):((c==='all'||p.collection===c)&&(k==='all'||p.category===k)))&&
    (!search||(p.name+' '+p.category+' '+p.collection).toLowerCase().includes(search)))
    .sort((a,b)=>Number(!!b.price)-Number(!!a.price)||Number(!!a.placeholder)-Number(!!b.placeholder));
  const div=$('products3');div.replaceChildren();$('catalog-count').textContent=a.length;
  for(const p of a){
    const b=node('button');b.className='gx3-product';b.title='Place '+p.name+' · '+p.category;
    const im=node('img');im.src=p.thumb||p.asset;im.alt='';im.loading='lazy';im.draggable=false;
    const n=node('b',(p.placeholder?p.category+' · ':'')+p.name);
    const price=node('small',(p.price?money(p.price)+(p.fixedSizeIn?' · '+p.fixedSizeIn+'″':''):p.placeholder?'Sample · Free':'Free preview')+(cartTab?' · '+counts.get(p.id)+' in cart':''));
    if(p.price)price.className='sell';b.append(im,n,price);
    b.draggable=true;b.ondragstart=e=>{e.dataTransfer.setData('application/x-gx-product',p.id);e.dataTransfer.effectAllowed='copy'};
    b.ondragend=()=>$('stage3').classList.remove('drop3');
    b.onclick=()=>{addProduct(p);jumpTo('studio')};div.append(b);
  }
  if(!a.length){const p=node('p',cartTab&&!search?'No catalog items here yet. Custom art is in Layers.':'No matching designs.');p.className='gx3-empty';div.append(p)}
}
C.addEventListener('dragover',e=>{
  if(exporting||!Array.from(e.dataTransfer.types).includes('application/x-gx-product'))return;
  e.preventDefault();e.dataTransfer.dropEffect='copy';$('stage3').classList.add('drop3')
});
C.addEventListener('dragleave',()=>$('stage3').classList.remove('drop3'));
C.addEventListener('drop',e=>{
  e.preventDefault();$('stage3').classList.remove('drop3');if(exporting)return;
  const p=byId.get(e.dataTransfer.getData('application/x-gx-product'));if(!p)return;
  const pos=point(e);
  if(isEngine(p)||!cam){addProduct(p);return}
  const surface=surfaceAt(pos);
  const plane=view==='orbit'&&surface?[...V].sort((a,b)=>surface.direction[b]-surface.direction[a])[0]:view;
  if(plane!=='orbit'&&validPanel(surface,plane)){
    const [u,v]=surface.uv[plane];addProduct(p,{view:plane,u:clamp(u,0,1),v:clamp(v,0,1)})
  }else{
    addProduct(p);status('That spot is outside a paintable panel. Centered on the nearest view.')
  }
});
// Intersect the displayed triangles at the pointer using homogeneous screen
// coordinates. This handles the orthographic/perspective transition too.
function surfaceAt(point){
  if(!cam)return null;
  const mx=point[0]/C.clientWidth*2-1,my=1-point[1]/C.clientHeight*2,M=cam.vp;
  const a=M[0]-mx*M[3],b=M[4]-mx*M[7],c=M[8]-mx*M[11],d=M[12]-mx*M[15];
  const e=M[1]-my*M[3],f=M[5]-my*M[7],g=M[9]-my*M[11],h=M[13]-my*M[15];
  let best=Infinity,hit=null;
  for(const [material,mesh] of Object.entries(model.meshes)){
    const p=mesh.positions,n=mesh.normals;
    for(let j=0;j<p.length;j+=9){
      const x0=p[j],y0=p[j+1],z0=p[j+2],x1=p[j+3],y1=p[j+4],z1=p[j+5],x2=p[j+6],y2=p[j+7],z2=p[j+8];
      const X=a*x0+b*y0+c*z0+d,U=a*x1+b*y1+c*z1+d,R=a*x2+b*y2+c*z2+d;
      if((X>0&&U>0&&R>0)||(X<0&&U<0&&R<0))continue;
      const Y=e*x0+f*y0+g*z0+h,T=e*x1+f*y1+g*z1+h,S=e*x2+f*y2+g*z2+h;
      const A=U*S-R*T,B=R*Y-X*S,D=X*T-U*Y,den=A+B+D;
      if(!den||A/den<0||B/den<0||D/den<0)continue;
      const at=(l,m,k)=>(l*A+m*B+k*D)/den;
      const x=at(x0,x1,x2),y=at(y0,y1,y2),z=at(z0,z1,z2),w=M[3]*x+M[7]*y+M[11]*z+M[15];
      if(w<=0)continue;
      const depth=(M[2]*x+M[6]*y+M[10]*z+M[14])/w;
      if(depth<-1||depth>1||depth>=best)continue;
      best=depth;
      const normal=k=>at(n[j+k],n[j+3+k],n[j+6+k]);
      const nx=normal(0),ny=normal(1),nz=normal(2);
      hit={material,uv:{left:[.5+x/L,1-y/H],right:[.5-x/L,1-y/H],front:[.5+z/W,1-y/H],rear:[.5-z/W,1-y/H],top:[.5+x/L,.5+z/W]},
        direction:{left:nz,right:-nz,top:ny,front:-nx,rear:nx}}
    }
  }
  return hit
}
function validPanel(surface,v){
  return surface&&((surface.material==='tonneau'&&v==='top')||
    (['paint','boxPanel'].includes(surface.material)&&surface.direction[v]>.33&&!(surface.material==='boxPanel'&&v==='front')))
}
function orbitText(p){
  if(!state.layers.some(a=>a.kind==='text'))return null;
  const s=surfaceAt(p);if(!s)return null;
  for(const v of [...V].sort((a,b)=>s.direction[b]-s.direction[a])){
    if(!validPanel(s,v))continue;
    const found=hit(...s.uv[v],v,true);if(found)return found
  }
  return null
}
function editAtPoint(p){
  if(!cam||exporting)return;
  const a=view==='orbit'?orbitText(p):hit(...screenToUV(...p),view,true);
  if(a)openLetter(a)
}
C.addEventListener('dblclick',e=>{e.preventDefault();editAtPoint(point(e))});

function handleAt(p){
  const a=active();if(!a||a.view!==view||fixed(a)||!cam)return null;
  const center=screenPoint(world(view,a.u,a.v));
  const dx=p[0]-center[0]*C.clientWidth/O.width,dy=p[1]-center[1]*C.clientHeight/O.height;
  const th=rad(a.rotation),x=dx*Math.cos(th)+dy*Math.sin(th),y=dy*Math.cos(th)-dx*Math.sin(th);
  const hw=a.width*.0254/cam.w*C.clientWidth/2,hh=hw/imageAspect(a);
  if(Math.hypot(Math.abs(x)-hw,Math.abs(y)-hh)>11)return null;
  return {mode:'scale',id:a.id,width:a.width,center:[p[0]-dx,p[1]-dy],dist:Math.max(1,Math.hypot(dx,dy)),old:snapshot()}
}
C.addEventListener('pointermove',e=>{
  if(view==='orbit'||!cam||drag||exporting) return;
  C.style.cursor=handleAt(point(e))?'nwse-resize':hit(...screenToUV(...point(e)))?'move':'grab'
});
function layerName(a){return a.kind==='text'?a.text:a.kind==='upload'?a.name:product(a)?.name||'Catalog decal'}
// Put free artwork on a visible panel when a projection is first selected.
// Engine artwork starts at the dedicated hood anchor, then moves like any other layer.
function panelCenter(v,body=model){
  const L=body.length,H=body.height,model=body;
  if(v==='top')return {u:model.hood[0]/L+.5,v:.5};
  if(model.edit){
    const [x,y,front,rear,frontZ=0,rearZ=0]=model.edit;
    if(v==='front')return {u:.5+frontZ/model.width,v:1-front/H};
    if(v==='rear')return {u:.5-rearZ/model.width,v:1-rear/H};
    return {u:v==='right'?1-x/L:x/L,v:1-y/H}
  }
  if(model.signature){
    if(v==='front')return {u:.5,v:1-({ 'model-y':.562,'model-x':.637,'model-s':.478 }[model.key])/H};
    if(v==='rear')return {u:.5,v:1-({ 'model-y':.602,'model-x':.562,'model-s':.401 }[model.key])/H};
    if(v==='left'||v==='right'){
      const at=model.key==='model-y'?2.016:model.key==='model-x'?2.118:2.166;
      return {u:v==='right'?1-at/L:at/L,v:.568};
    }
  }
  if(model.rim){
    if(v==='left'||v==='right'){
      const at=model.cargo?3.232:model.pickup?2.024:model.key==='supercar'?2.134:
        (model.ax[0]+model.r+.099+model.door)*.5;
      const level=model.cargo?1.779:model.pickup?.789:model.key==='supercar'?.505:model.g+.282*H;
      return {u:v==='right'?1-at/L:at/L,v:1-level/H}
    }
    if(v==='front'){
      const nose=({'truck':.368,'truck-regular':.35,'cargo-van':.91,'suv':.52,'supercar':.413,'minivan':.422,'wagon':.395})[model.key]??.379;
      return {u:.5,v:1-nose/H}
    }
    if(v==='rear'){
      const rear=model.pickup?.864:model.cargo?1.73:model.key==='supercar'?.365:model.key==='suv'?.522:.328;
      return {u:.5,v:1-rear/H}
    }
  }
  if(model.studio){
    if(v==='left'||v==='right'){
      const pos=model.trailer?13.24:model.semi?3.09:model.cargo?3.25:model.pickup?2.113:model.key==='supercar'?2.25:L*.474;
      const height=model.trailer?2.669:model.semi?1.34:model.cargo?1.786:model.pickup?.814:model.key==='supercar'?.51:model.g+.298*H;
      return {u:v==='left'?pos/L:1-pos/L,v:1-height/H};
    }
    if(model.trailer&&v==='rear')return {u:.5,v:1-2.661/H};
    if(model.semi)return {u:.5,v:v==='rear'?.398:.158}
  }
  if(model.id==='tesla-cybertruck-awd-v1'){
    if(v==='rear')return {u:.5,v:1-.944/H};
    if(v==='front')return {u:.5,v:1-.818/H};
  }
  if(v==='front'||v==='rear')return {u:.5,v:1-(v==='front'?.502:.475)/H};
  return {u:.5,v:.57};
}
function countAll(){return state.layers.length+(state.parked||[]).length}
function remapRig(from,to){
  const leaving=!!from.trailer;
  const parked=[],kept=[];
  for(const a of state.layers){
    if(isEngine(product(a))&&!a.manual){hood(a,to);kept.push(a);continue}
    const x=from.length*(a.view==='right'?1-a.u:a.u);
    // Hidden layers stay in the build. Classify by the centre of the graphic.
    if(a.view==='rear'||(leaving&&a.view!=='front'&&x>=5.233)){
      parked.push(a);continue
    }
    if(a.view==='front')a.u=.5+(a.u-.5)*from.width/to.width;
    else a.u=a.view==='right'?1-x/to.length:x/to.length;
    a.v=a.view==='top'?.5+(a.v-.5)*from.width/to.width:1-(1-a.v)*from.height/to.height;
    a.u=clamp(a.u,0,1);a.v=clamp(a.v,0,1);kept.push(a)
  }
  state.layers=kept.concat(state.parked||[]);
  state.parked=parked;
}
const resolve=spec=>GX3DModel.resolveSpec(spec,state);
// Keep default placements attached to the corresponding panel when changing
// cars. Leave custom placements where the designer put them.
function fitLayers(next){
  for(const a of state.layers){
    if(isEngine(product(a))&&!a.manual){hood(a,next);continue}
    const from=panelCenter(a.view);
    if(Math.abs(a.u-from.u)<1e-6&&Math.abs(a.v-from.v)<1e-6)Object.assign(a,panelCenter(a.view,next))
  }
}
$('config3').onclick=()=>{
  if(exporting)return;
  if(model.key==='challenger'){
    mutate(()=>{
      if(state.widebody)delete state.widebody;else state.widebody=true;
      fitLayers(resolve(modelById.get(model.id)));
    });
    drawNow();
    status(model.name+' selected.');
    return;
  }
  if(!model.semi&&model.body!=='wagon')return;
  const key=model.semi?'trailer':'hatch';
  mutate(()=>{
    state[key]=!state[key];
    const next=resolve(modelById.get(model.id));
    if(model.semi)remapRig(model,next);
    else fitLayers(next);
    selected=null
  });
  setView(view);
  status(model.semi?(model.trailer?'Trailer attached. Select a side to design on the box.':'Trailer detached. Reattach it to restore its artwork.'):model.name+' selected.')
};
// Load the selected shape before switching. A failed request leaves the current design intact.
async function withMesh(id,done){
  const pane=document.querySelector('.gx3-workspace');
  if(pane)pane.inert=true;$('stage3').classList.add('loading-model');
  feedback('Loading '+modelById.get(id).name+'…');
  $('camera-label').textContent='LOADING VEHICLE…';
  try{await GX3DModel.loadMesh(id)}
  catch{
    
    $('camera-label').textContent=view==='orbit'?'3D / FREE ORBIT':label(view).toUpperCase()+' / LOCKED EDIT';
    feedback('That model could not load. Check your connection and try again. Your current draft is unchanged.',true);
    return false
  }finally{if(pane)pane.inert=false;$('stage3').classList.remove('loading-model')}
  done();return true;
}
function pickBody(next,choice){
  if(!next||exporting)return;if(next.id===state.model&&choice===state.vehicleChoice){showRef();return}
  if(GX3DModel.needsMesh?.(next.id))return withMesh(next.id,()=>pickBody(next,choice));
  mutate(()=>{
    if(model.trailer&&next.id!==state.model){state.trailer=false;remapRig(model,resolve(modelById.get(model.id)))}
    if(next.id!==state.model){state.hatch=false;delete state.widebody}
    state.model=next.id;
    if(choice)state.vehicleChoice=choice;else delete state.vehicleChoice;
    fitLayers(resolve(next));
    selected=null
  });
  setView(view);status(model.name+' selected. Review placement on the new body.'+(model.hoodDepth<.762&&state.layers.some(a=>fixed(a))?' Short hood may clip engine artwork.':''))
}
function initLayer(kind,v){return {id:uid(),kind,view:v,...panelCenter(v),width:26,rotation:0,opacity:100,tint:'#b9ff42',flip:false,manual:false}}
// manual tracks whether to follow a new car's hood anchor. It never blocks editing.
function moved(a){if(isEngine(product(a)))a.manual=true}
function hood(a,m=model){a.view='top';a.u=m.hood[0]/m.length+.5;a.v=m.hood[1]/m.width+.5;a.rotation=90;a.manual=false;a.width=fixed(a)||a.width}
const letteringPresets={'simple-names':'NAME','business-name':'YOUR BUSINESS','racing-racing':'7'};
function addProduct(p,drop){
  if(countAll()>=60){status('Maximum 60 layers per build.');return}
  const v=isEngine(p)?'top':drop?.view||placementView();
  const a={...initLayer('catalog',v),productId:p.id};
  if(letteringPresets[p.id]&&!p.price){
    a.kind='text';a.text=letteringPresets[p.id];a.width=p.id==='racing-racing'?17:34
  }
  if(p.fixedSizeIn)a.width=p.fixedSizeIn;
  if(isEngine(p))hood(a);
  else if(drop)Object.assign(a,drop);
  if(asset(a)&&cache.get(asset(a))?.failed)cache.delete(asset(a));
  mutate(()=>{state.layers.push(a);selected=a.id});
  setView(a.view);
  status(p.name+(isEngine(p)?' centered on the hood. Drag to reposition.':' added to '+label(v)+'. Drag to reposition.'))
}
function addText(){
  if(countAll()>=60){feedback('Maximum 60 layers per build.',true);return}
  const v=placementView();
  const a={...initLayer('text',v),text:'GREENXAUTO',width:model.trailer&&['left','right'].includes(v)?144:34};
  mutate(()=>{state.layers.push(a);selected=a.id});setView(v);
  $('text3').focus();$('text3').select();status('Lettering added. Edit it in Layers.')
}
// Keep layer controls alive across click, pointer-up and image decode.
// Replacing the row between the first and second click breaks double-click.
const layerRows=new Map();
let listKey='',lastRowTap=null,editingId=null,canvasTap=null;
function layerRow(x){
  let row=layerRows.get(x.id);
  if(row)return row;
  const button=node('button'),icon=node('span'),caption=node('span'),title=node('b'),detail=node('small');
  button.type='button';caption.append(title,detail);button.append(icon,caption);
  button.dataset.layer=x.id;
  button.onclick=e=>{
    const l=state.layers.find(t=>t.id===x.id);if(!l)return;
    const now=performance.now();
    if(asset(l)&&cache.get(asset(l))?.failed){cache.delete(asset(l));imgFor(asset(l));feedback('Retrying artwork…')}
    if(l.kind==='text'&&(e.detail>=2||(lastRowTap?.id===l.id&&now-lastRowTap.time<420))){
      lastRowTap=null;openLetter(l);return;
    }
    lastRowTap={id:l.id,time:now};
    selected=l.id;
    if(view!==l.view)setView(l.view);else refresh(false);
    if(l.kind!=='text')jumpTo('studio')
  };
  button.ondblclick=()=>openLetter(state.layers.find(l=>l.id===x.id));
  button.onkeydown=e=>{if(e.key==='F2'){e.preventDefault();openLetter(state.layers.find(l=>l.id===x.id))}};
  row={button,icon,title,detail};layerRows.set(x.id,row);return row
}
function renderLayers(){
  const list=$('layers3'),order=state.layers.slice().reverse(),ids=new Set(order.map(a=>a.id));
  for(const id of layerRows.keys())if(!ids.has(id))layerRows.delete(id);
  const key=JSON.stringify([...ids]);
  $('layers-count').textContent=String(order.length);
  const items=[];
  for(const x of order){
    const r=layerRow(x),p=product(x),src=x.kind==='text'?null:p?.thumb||asset(x);
    r.button.className='gx3-layer'+(x.id===selected?' active':'');
    r.button.setAttribute('aria-pressed',String(x.id===selected));
    if(r.src!==src||r.type!==x.kind){
      r.icon.replaceChildren();r.src=src;r.type=x.kind;
      if(src){const thumb=node('img');thumb.alt='';thumb.src=src;r.icon.append(thumb)}
      else r.icon.textContent='T';
    }
    r.title.textContent=layerName(x)||'Empty lettering';
    r.button.title=r.title.textContent+(x.kind==='text'?' · Double-click to edit':'');
    r.detail.textContent=label(x.view)+' · '+Math.round(x.width)+' in'+(p?.price?' · '+money(p.price):x.kind==='text'?' · Edit text':'');
    r.detail.className=x.kind==='text'?'text-label':'';
    items.push(r.button);
  }
  if(key!==listKey){
    if(!items.length){const empty=node('p','Select a decal, add lettering or upload artwork.');empty.className='gx3-empty';items.push(empty)}
    list.replaceChildren(...items);list.scrollTop=0;listKey=key
  }
}
function openLetter(a){
  if(!a||a.kind!=='text'||exporting||$('letter-modal').open)return;
  selected=editingId=a.id;lastRowTap=null;canvasTap=null;
  if(view!==a.view)setView(a.view);else refresh(false);
  const input=$('letter-input'),racing=a.productId==='racing-racing';
  input.maxLength=racing?8:80;input.inputMode=racing?'numeric':'text';input.value=a.text;
  $('letter-title').textContent=racing?'Edit racing number':'Edit text';
  $('letter-error').textContent='';
  $('letter-modal').showModal();input.focus();input.select();
}
function closeLetter(){editingId=null;$('letter-modal').close()}
$('cancel-letter').onclick=closeLetter;
$('letter-modal').onclose=()=>{editingId=null};
$('apply-letter').onclick=()=>{
  const a=state.layers.find(l=>l.id===editingId);
  if(!a)return closeLetter();
  const val=$('letter-input').value.trim();
  if(!val||a.productId==='racing-racing'&&!/^\d{1,8}$/.test(val)){
    $('letter-error').textContent=a.productId==='racing-racing'?'Use up to eight digits.':'Type some text to continue.';return;
  }
  closeLetter();mutate(()=>{a.text=val;$('text3').value=val});status('Lettering updated.')
};
$('letter-input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('apply-letter').click()}};
$('edit-text3').onclick=()=>openLetter(active());
function doubleTap(a,p,now){
  const before=canvasTap;
  canvasTap=a?.kind==='text'?{id:a.id,x:p[0],y:p[1],time:now}:null;
  if(canvasTap&&before&&before.id===a.id&&now-before.time<430&&Math.hypot(p[0]-before.x,p[1]-before.y)<16){
    canvasTap=null;openLetter(a);return true
  }
  return false
}
// Drawing is scheduled before any DOM work. An optional panel cannot freeze the canvas.
function refresh(mark=true){
  const changed=syncModel();
  if(mark||changed)dirty=true;
  queue();
  if(mark)scheduleDraft();
  refreshControls(changed)
}
function refreshControls(changed=false){
  const a=active();if(!a)selected=null;
  renderLayers();
  if(changed)updateVehicleUI();
  showRef();syncBasket();
  updateInspector(a)
}

$('center3').onclick=()=>{
  const a=active();if(!a)return;
  mutate(()=>{Object.assign(a,panelCenter(a.view));moved(a)});setView(a.view);feedback('Centered on the '+label(a.view).toLowerCase()+' panel.')
};
function updateInspector(a){$('edit3').hidden=!a;$('paint3').value=state.paint;$('undo3').disabled=!history.length;$('redo3').disabled=!future.length;let sum=state.layers.reduce((n,x)=>n+(product(x)?.price||0),0);$('total3').textContent=money(sum);if(a){let p=product(a),f=!!fixed(a);$('name3').textContent=layerName(a);$('footprint3').textContent='≈ '+a.width.toFixed(1)+' × '+(a.width/imageAspect(a)).toFixed(1)+' in projected';$('lock3').hidden=!isEngine(p);$('center3').hidden=isEngine(p)&&a.view==='top';$('layer-view3').value=a.view;$('size3').max=Math.max(model.trailer?636:120,a.width);$('size3').value=a.width;$('size3').disabled=f;$('rotation3').value=a.rotation;$('opacity3').value=a.opacity;$('tint3').value=a.tint;$('tint3').disabled=!(a.kind==='text'||p?.tintable);$('text-group').hidden=a.kind!=='text';if(document.activeElement!==$('text3'))$('text3').value=a.text||'';$('size-value3').textContent=a.width.toFixed(1)+' in';$('rotation-value3').textContent=a.rotation+'°';$('opacity-value3').textContent=a.opacity+'%';$('up3').disabled=state.layers.indexOf(a)===state.layers.length-1;$('down3').disabled=state.layers.indexOf(a)===0}}
options($('collection3'),[['all','All collections'],...unique(catalog.map(p=>p.collection)).map(c=>[c,c])]);$('collection3').onchange=updateCategories;$('category3').onchange=renderCatalog;$('search3').oninput=renderCatalog;updateCategories();options($('layer-view3'),V.map(v=>[v,label(v)]));$('add-text').onclick=addText;
for(let h of ['#eceef0','#20262a','#d12b36','#2864c5','#a4d34c','#b9a28b']){let b=document.createElement('button');b.style.background=h;b.title='Paint '+h;b.setAttribute('aria-label',b.title);b.onclick=()=>mutate(()=>state.paint=h);$('swatches').append(b)}
function slider(id,fn){let el=$(id);el.addEventListener('pointerdown',()=>sliderOld=snapshot());el.addEventListener('focus',()=>{if(sliderOld===null)sliderOld=snapshot()});el.oninput=()=>{if(sliderOld===null)sliderOld=snapshot();fn(el.value);refresh()};function finish(){if(sliderOld!==null){record(sliderOld);sliderOld=null;refresh(false)}}el.onchange=finish;el.onblur=finish}
slider('paint3',v=>state.paint=v);slider('size3',v=>{let a=active();if(a&&!fixed(a))a.width=+v});slider('rotation3',v=>{let a=active();if(a){a.rotation=+v;moved(a)}});slider('opacity3',v=>{let a=active();if(a)a.opacity=+v});slider('tint3',v=>{let a=active();if(a)a.tint=v});slider('text3',v=>{let a=active();if(a?.kind==='text'){a.text=a.productId==='racing-racing'?v.replace(/[^0-9]/g,'').slice(0,8):v.slice(0,80);$('text3').value=a.text}});
$('layer-view3').onchange=e=>{
  const a=active(),next=e.target.value;
  if(!a||!V.includes(next)||a.view===next)return;
  mutate(()=>{a.view=next;Object.assign(a,panelCenter(next));moved(a)});
  setView(next)
};
$('hood3').onclick=()=>{
  const a=active();if(a&&isEngine(product(a))){mutate(()=>hood(a));setView('top')}
};
$('flip3').onclick=()=>{const a=active();if(a)mutate(()=>a.flip=!a.flip)};
$('duplicate3').onclick=()=>{
  const a=active();if(!a||countAll()>=60)return;
  const b={...a,id:uid()};
  if(isEngine(product(b)))hood(b);else b.u=clamp(b.u+.04,0,1);
  mutate(()=>{state.layers.push(b);selected=b.id});
  if(view!==b.view)setView(b.view)
};
$('delete3').onclick=()=>mutate(()=>{state.layers=state.layers.filter(a=>a.id!==selected);selected=null});function shift(n){let a=active(),i=state.layers.indexOf(a),j=i+n;if(i>=0&&j>=0&&j<state.layers.length)mutate(()=>{[state.layers[i],state.layers[j]]=[state.layers[j],state.layers[i]]})}$('up3').onclick=()=>shift(1);$('down3').onclick=()=>shift(-1);$('undo3').onclick=()=>{if(history.length){future.push(snapshot());state=JSON.parse(history.pop());refresh()}};$('redo3').onclick=()=>{if(future.length){history.push(snapshot());state=JSON.parse(future.pop());refresh()}};$('clear3').onclick=()=>{if(countAll()&&confirm('Remove every layer, including saved trailer artwork?'))mutate(()=>{state.layers=[];state.parked=[];selected=null})};
function loadImageFile(file){if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('Choose a PNG, JPEG or WebP under 12 MB.');return new Promise((resolve,reject)=>{let url=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{let f=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*f));c.height=Math.max(1,Math.round(im.height*f));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const png=c.toDataURL('image/png'),compressed=c.toDataURL('image/webp',.89);resolve(compressed.length<png.length?compressed:png)}catch(e){reject(e)}finally{URL.revokeObjectURL(url)}};im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Image could not be decoded.'))};im.src=url})}
$('upload3').onchange=async e=>{try{let f=e.target.files[0];if(!f||countAll()>=60)return;const v=placementView(),src=await loadImageFile(f),a={...initLayer('upload',v),src,name:f.name.slice(0,100)};mutate(()=>{state.layers.push(a);selected=a.id});setView(a.view);status('Artwork imported.')}catch(e){status(e.message)}finally{$('upload3').value=''}};
function point(e){let r=C.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}function hit(u,v,plane=view,textOnly=false){let d=domain(plane);for(let a of [...state.layers].reverse()){if(a.view!==plane||(textOnly&&a.kind!=='text'))continue;let x=(u-a.u)*d[0],y=(v-a.v)*d[1],t=-rad(a.rotation),rx=x*Math.cos(t)-y*Math.sin(t),ry=x*Math.sin(t)+y*Math.cos(t);if(Math.abs(rx)<=a.width*.0254/2+.025&&Math.abs(ry)<=a.width*.0254/imageAspect(a)/2+.025)return a}return null}
function pan(dx,dy){
  if(view==='orbit'){
    const scale=orbit.entry?.turn===0?orbit.entry.height*orbit.distance/orbit.entry.initial/C.clientHeight:orbit.distance*.0012;
    orbit.target=add(orbit.target,add(mul(cam.r,-dx*scale),mul(cam.u,dy*scale))).map(v=>clamp(v,-Math.max(4,L*.54),Math.max(4,L*.54)))
  }else{
    snapPan[0]=clamp(snapPan[0]-dx/C.clientWidth*cam.w,-Math.max(3,L*.52),Math.max(3,L*.52));
    snapPan[1]=clamp(snapPan[1]+dy/C.clientHeight*cam.h,-3,3);
  }
}
function zoom(f){
  if(view==='orbit'){
    const minDistance=model.trailer?3.6:Math.max(2.4,L*.50);
    orbit.distance=clamp(orbit.distance*f,orbit.entry?Math.min(defaultDistance()/4,minDistance):minDistance,Math.max(15,L*3.2));
  }else snapZoom=clamp(snapZoom/f,.6,model.trailer?9:4);
  queue();
}
let thumbDrag=null,suppressClick=false;
C.addEventListener('pointerdown',e=>{
  if(exporting||!cam||thumbDrag)return;
  e.preventDefault();C.focus({preventScroll:true});C.setPointerCapture(e.pointerId);
  const p=point(e);pointers.set(e.pointerId,p);
  if(pointers.size>1){if(drag?.old){record(drag.old);scheduleDraft()}drag=null;return}
  if(e.shiftKey||e.button===1||e.button===2){drag={mode:'pan'};return}
  if(view==='orbit'){C.style.cursor='grabbing';drag={mode:'orbit',down:p};return}
  const resize=handleAt(p);
  if(resize){drag=resize;return}
  const uv=screenToUV(...p),a=hit(...uv);
  if(a?.kind==='text'&&doubleTap(a,p,performance.now())){pointers.delete(e.pointerId);drag=null;return}
  if(!a){
    // Drag anywhere off artwork to orbit. Only a background click switches
    // immediately. Wait on touch so a second finger can still pan and pinch.
    const background=isBackground(p);
    if(background&&e.pointerType!=='touch'){
      orbitFromHere();drag={mode:'orbit'};
    }else{
      drag={mode:'pending',start:p,background};
    }
    return;
  }
  selected=a.id;
  drag={mode:'layer',id:a.id,du:a.u-uv[0],dv:a.v-uv[1],old:snapshot()};
  refresh(false);
});
C.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)||!cam||exporting)return;
  let p=point(e),old=pointers.get(e.pointerId);
  if(pointers.size===2){
    const q=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];
    const d0=Math.hypot(old[0]-q[0],old[1]-q[1]),d1=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d1>4&&d0>4)zoom(d0/d1);
    pan((p[0]-old[0])*.5,(p[1]-old[1])*.5);
  }else if(drag){
    if(drag.mode==='pending'){
      old=drag.start;
      if(Math.hypot(p[0]-old[0],p[1]-old[1])<4)return;
      orbitFromHere();drag={mode:'orbit'};
    }
    const dx=p[0]-old[0],dy=p[1]-old[1];
    if(drag.mode==='orbit'){if(drag.down&&Math.hypot(p[0]-drag.down[0],p[1]-drag.down[1])>5)drag.down=null;turn(dx,dy,drag)}
    else if(drag.mode==='pan')pan(dx,dy);
    else if(drag.mode==='scale'){
      const a=active();
      if(a&&a.id===drag.id&&!fixed(a)){
        const ratio=Math.hypot(p[0]-drag.center[0],p[1]-drag.center[1])/drag.dist;
        a.width=clamp(Math.round(2*drag.width*ratio)/2,2,model.trailer?636:Math.max(120,drag.width));
        $('size3').value=a.width;$('size-value3').textContent=a.width.toFixed(1)+' in';dirty=true
      }
    }else if(drag.mode==='layer'){
      const a=state.layers.find(x=>x.id===drag.id),uv=screenToUV(...p);
      if(a){
        const u=clamp(uv[0]+drag.du,0,1),v=clamp(uv[1]+drag.dv,0,1);
        if(u!==a.u||v!==a.v){a.u=u;a.v=v;moved(a);dirty=true}
      }
    }
  }
  pointers.set(e.pointerId,p);queue()
});
// Test coverage only on release, never on the high-frequency drag path.
// Permit graphics to span a seam or extend past a panel.
function onPanel(a){
  const w=.0254*a.width,h=w/imageAspect(a),r=rad(a.rotation),c=Math.cos(r),s=Math.sin(r);
  const [width,height]=domain(view);
  for(const [x,y] of [[0,0],[.33,0],[-.33,0],[0,.33],[0,-.33],[.33,.33],[-.33,.33],[.33,-.33],[-.33,-.33]]){
    const u=a.u+(x*w*c-y*h*s)/width,v=a.v+(x*w*s+y*h*c)/height;
    if(u<0||v<0||u>1||v>1)continue;
    const p=screenPoint(world(view,u,v));
    const hit=surfaceAt([p[0]*C.clientWidth/O.width,p[1]*C.clientHeight/O.height]);
    if(validPanel(hit,view))return true
  }
  return false
}
function end(e){
  if(!pointers.delete(e.pointerId)||pointers.size)return;
  if(drag?.mode==='layer'&&e.type==='pointerup'){
    const a=active(),prior=JSON.parse(drag.old).layers.find(x=>x.id===drag.id);
    if(a&&a.id===drag.id&&prior&&(a.u!==prior.u||a.v!==prior.v)&&!onPanel(a)){
      a.u=prior.u;a.v=prior.v;a.manual=prior.manual;dirty=true;
      feedback('That spot has no paintable surface. The design is back where it started.')
    }
  }
  if(drag?.old){record(drag.old);scheduleDraft()}
  if(drag?.mode==='pending'&&e.type==='pointerup'&&!exporting){
    if(drag.background)orbitFromHere();
    else selected=null;
  }
  if(drag?.mode==='orbit'&&drag.down&&e.type==='pointerup'&&e.pointerType==='touch'){
    const p=drag.down,now=performance.now();
    if(canvasTap?.id==='orbit'&&now-canvasTap.time<430&&Math.hypot(canvasTap.x-p[0],canvasTap.y-p[1])<18){
      canvasTap=null;editAtPoint(p)
    }else canvasTap={id:'orbit',x:p[0],y:p[1],time:now}
  }
  drag=null;C.style.cursor='grab';refresh(false);
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(event,end);
C.addEventListener('contextmenu',e=>e.preventDefault());
C.addEventListener('wheel',e=>{if(exporting)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-200,200)*.0015))},{passive:false});
C.addEventListener('keydown',e=>{
  if(exporting||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return;
  e.preventDefault();if(['+','-','='].includes(e.key)){zoom(e.key==='-'?1.1:.9);return}
  let dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
  if(view==='orbit'){turn(-dx*11.11,-dy*11.43,{});queue()}
  else{let a=active();if(a&&a.view===view)mutate(()=>{moved(a);a.u=clamp(a.u+dx*.005,0,1);a.v=clamp(a.v+dy*.005,0,1)})}
});
for(const b of document.querySelectorAll('[data-camera]')){
  if(b.dataset.camera!=='orbit')b.onclick=()=>{
    if(exporting)return;
    if(drag?.old){record(drag.old);scheduleDraft()}
    pointers.clear();drag=null;thumbDrag=null;setView(b.dataset.camera)
  };
}
// The shortcut works as a normal button and as a small orbit handle.
home.onclick=e=>{
  if(suppressClick&&e?.detail!==0){suppressClick=false;return}
  if(exporting||pointers.size)return;
  freshOrbit();setView('orbit');C.focus({preventScroll:true});
};
home.addEventListener('pointerdown',e=>{
  if(e.button!==0||exporting||thumbDrag||pointers.size||!cam)return;
  suppressClick=false;home.setPointerCapture(e.pointerId);
  thumbDrag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
});
home.addEventListener('pointermove',e=>{
  if(thumbDrag?.id!==e.pointerId||exporting)return;
  const dx=e.clientX-thumbDrag.x,dy=e.clientY-thumbDrag.y;
  if(!thumbDrag.moved){
    if(Math.hypot(dx,dy)<4)return;
    thumbDrag.moved=true;suppressClick=true;
    if(view!=='orbit'){freshOrbit();orbit.az=-.76;orbit.el=.41;setView('orbit')}
  }
  turn(dx*1.55,dy*1.55,thumbDrag);thumbDrag.x=e.clientX;thumbDrag.y=e.clientY;queue();
});
for(const kind of ['pointerup','lostpointercapture','pointercancel']){
  home.addEventListener(kind,e=>{if(thumbDrag?.id===e.pointerId){thumbDrag=null;queue()}});
}
$('reset-camera').onclick=()=>{freshOrbit();snapZoom=1;snapPan=[0,0];queue()};

function validate(s){
  const list=s?.parked??[];
  if(!Array.isArray(list)||!Array.isArray(s?.layers)||s.layers.length+list.length>60)throw Error('Invalid layer list.');
  const base=validateBase(s),ids=new Set(base.layers.map(a=>a.id));
  base.parked=validateBase({...s,layers:list}).layers;
  if(base.parked.some(a=>ids.has(a.id)))throw Error('Duplicate layer ID.');
  const ref=listed.get(s.vehicleChoice),spec=modelById.get(base.model);
  if(ref&&ref.body===spec.body&&!spec.make)base.vehicleChoice=ref.id;
  if(spec.body!=='wagon')base.hatch=false;
  if(spec.key==='challenger'&&s.widebody===true)base.widebody=true;
  return base
}
function validateBase(s){if(s?.format!=='gx3d-build'||s.version!==1||!modelById.has(s.model)||!/^#[0-9a-f]{6}$/i.test(s.paint)||!Array.isArray(s.layers)||s.layers.length>60)throw Error('Not a compatible GreenXAuto 3D v1 build.');let ids=new Set();let layers=s.layers.map(a=>{if(!a||!['catalog','upload','text'].includes(a.kind)||!V.includes(a.view)||typeof a.id!=='string'||!a.id||a.id.length>120||ids.has(a.id)||!/^#[0-9a-f]{6}$/i.test(a.tint)||![a.u,a.v,a.width,a.rotation,a.opacity].every(Number.isFinite))throw Error('Invalid layer in build.');ids.add(a.id);let b={id:a.id.slice(0,120),kind:a.kind,view:a.view,u:clamp(a.u,0,1),v:clamp(a.v,0,1),width:clamp(a.width,2,636),rotation:clamp(a.rotation,-180,180),opacity:clamp(a.opacity,10,100),tint:a.tint,flip:a.flip===true,manual:a.manual===true};if(a.kind==='catalog'){if(!byId.has(a.productId))throw Error('A saved catalog design is no longer available.');b.productId=a.productId;if(fixed(b))b.width=fixed(b);if(isEngine(product(b))){if(b.view!=='top')b.manual=true;if(!b.manual)hood(b,GX3DModel.resolveSpec(modelById.get(s.model),{hatch:s.hatch===true,trailer:s.trailer===true,widebody:s.widebody===true}))}}else if(a.kind==='text'){b.text=String(a.text??'TEXT').slice(0,80);if(Object.hasOwn(letteringPresets,a.productId)&&byId.get(a.productId)?.price===0)b.productId=a.productId}else{if(typeof a.src!=='string'||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(a.src)||a.src.length>4500000)throw Error('Invalid uploaded artwork.');b.src=a.src;b.name=String(a.name||'Artwork').slice(0,100)}return b});return {format:'gx3d-build',version:1,model:s.model,hatch:s.hatch===true,trailer:s.trailer===true&&s.model==="generic-semi-v1",paint:s.paint,layers}}
function restore(s){$('cart-copy3').hidden=true;let n=validate(s?.format==='gx-build-package'?s.build:s);
if(GX3DModel.needsMesh?.(n.model))return withMesh(n.model,()=>restore(n));mutate(()=>{state=n;selected=null});setView('top');status('3D build restored.')}
// Older single-slot local saves can still be loaded from Files.
try{$('load3').hidden=!localStorage.getItem(saveKey)}catch{}
$('load3').onclick=()=>{try{let s=localStorage.getItem(saveKey);if(!s)throw Error('No local 3D save found.');restore(JSON.parse(s))}catch(e){status(e.message)}};$('import3').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>16*1024*1024)throw Error('Build file exceeds 16 MB.');restore(JSON.parse(await f.text()))}catch(e){status(e.message)}finally{$('import3').value=''}};
function download(blob,name){let a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}function buildBlob(){return new Blob([JSON.stringify(state,null,2)],{type:'application/json'})}$('json3').onclick=()=>download(buildBlob(),'greenxauto-3d-build.json');
async function readyImages(){let assets=state.layers.map(a=>imgFor(asset(a))?.promise).filter(Boolean);let ok=await Promise.all(assets);if(ok.some(x=>!x))throw Error('One or more artwork images are missing. Export canceled.');dirty=true;render()}
function pngBlob(){let canvas=document.createElement('canvas');canvas.width=C.width;canvas.height=C.height;let c=canvas.getContext('2d'),g=c.createRadialGradient(C.width*.48,C.height*.38,0,C.width*.48,C.height*.38,Math.max(C.width,C.height)*.66);g.addColorStop(0,'#35453e');g.addColorStop(.5,'#17231f');g.addColorStop(1,'#0a110e');c.fillStyle=g;c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(C,0,0);return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG export failed.')),'image/png'))}
// Standard uncompressed ZIP, no external library. CRC32 for each file.
const crcTable=Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});function crc(b){let c=0xffffffff;for(let x of b)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}async function zip(files){let blocks=[],central=[],offset=0,enc=new TextEncoder();for(let [name,blob] of files){let n=enc.encode(name),b=new Uint8Array(await blob.arrayBuffer()),sum=crc(b),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);h.set(n,30);blocks.push(h,b);let d=new Uint8Array(46+n.length),q=new DataView(d.buffer);q.setUint32(0,0x02014b50,true);q.setUint16(4,20,true);q.setUint16(6,20,true);q.setUint32(16,sum,true);q.setUint32(20,b.length,true);q.setUint32(24,b.length,true);q.setUint16(28,n.length,true);q.setUint32(42,offset,true);d.set(n,46);central.push(d);offset+=h.length+b.length}let size=central.reduce((n,b)=>n+b.length,0),end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);return new Blob([...blocks,...central,end],{type:'application/zip'})}
async function exportBuild(all){if(exporting)return;exporting=true;let old={view,snapZoom,snapPan:[...snapPan]},buttons=[...document.querySelectorAll('button,input,select')],disabled=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);try{status('Preparing artwork and export…');await readyImages();if(!all)download(await pngBlob(),'greenxauto-3d-'+view+'.png');else{let files=[['build.json',buildBlob()]];for(let v of V){view=v;snapZoom=1;snapPan=[0,0];render();files.push([v+'.png',await pngBlob()])}download(await zip(files),'greenxauto-3d-build.zip')}status(all?'Exported build JSON and five views.':'PNG downloaded.')}catch(e){status(e.message)}finally{view=old.view;snapZoom=old.snapZoom;snapPan=old.snapPan;buttons.forEach((b,i)=>b.disabled=disabled[i]);exporting=false;refresh(false)}}$('png3').onclick=()=>exportBuild(false);$('bundle3').onclick=()=>exportBuild(true);
function previewJPEG(quality){
  const c=document.createElement('canvas');c.width=C.width;c.height=C.height;
  const g=c.getContext('2d'),bg=g.createRadialGradient(c.width*.48,c.height*.4,0,c.width*.48,c.height*.4,c.width*.68);
  bg.addColorStop(0,'#35453e');bg.addColorStop(.52,'#17231f');bg.addColorStop(1,'#0a110e');
  g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.drawImage(C,0,0);
  return c.toDataURL('image/jpeg',quality)
}
function buildLine(a){
  const p=product(a),w=a.width,h=w/imageAspect(a);
  return {key:'3d:'+a.id,layerId:a.id,productId:p?.id||(a.kind==='text'?'custom-lettering':'custom-upload'),
    name:p?.name||(a.kind==='text'?'Lettering':a.name),category:p?.category||'Custom preview',
    text:a.text,view:a.view,tint:a.tint,widthIn:w,heightIn:h,areaSqFt:w*h/144,estimatedValue:p?.estimatedValue??null};
}
async function sendBuild(){
  if(exporting||!state.layers.length)return;
  const prior=cart.read();
  if(cart.mode(prior)==='2d'){
    if(!confirm('Replace the 2D build in your cart with this 3D build? Your Classic 2D draft and catalog selections stay saved.'))return;
    if(!cart.draft()&&!cart.saveDraft(prior.build.profile.build)){
      feedback('Save your 2D design before switching. Browser storage is full.',true);return
    }
  }
  if(state.layers.some(a=>a.kind==='text'&&!a.text.trim())){feedback('Enter some lettering or remove the empty layer.',true);return}
  if(!persist())return;
  const old={view,snapZoom,snapPan:[...snapPan]},raw=snapshot();
  exporting=true;syncBasket();
  const workspace=document.querySelector('.gx3-workspace');if(workspace)workspace.inert=true;
  try{
    feedback('Rendering all five views…');await readyImages();
    if(gl?.isContextLost()||$('gl-error').hidden===false)throw Error('The 3D view is unavailable. Reload before adding this build.');
    if(raw!==snapshot())throw Error('The build changed. Please add it again.');
    const build=validate(state);
    delete build.parked;
    if(!model.hatch)build.hatch=false;
    const lines=build.layers.map(buildLine);
    const profile={format:'gx-build-package',version:1,vehicleLabel:reference()?reference()+' · '+model.name+' reference':model.name,build,previews:{}};
    const bytes=()=>new TextEncoder().encode(JSON.stringify({profile,lines})).length;
    if(bytes()>1300000)throw Error('Artwork is too large for ordering. Save a backup and use smaller images.');
    captureSize=true;snapZoom=1;snapPan=[0,0];
    for(const angle of V){
      view=angle;render();profile.previews[angle]=previewJPEG(.84);
    }
    if(bytes()>1390000){
      captureSize='small';
      for(const angle of V){view=angle;render();profile.previews[angle]=previewJPEG(.66)}
    }
    if(bytes()>1390000)throw Error('This build exceeds the cart limit. Export a backup and reduce the uploaded art size.');
    if((prior.build||Object.keys(prior.standalone).length)&&prior.requestId!==cart.read().requestId)throw Error('Your cart changed in another tab. Review it and try again.');
    cart.setBuild(profile,lines);
    feedback('Build and five views added to your cart.');
    location.href='cart.html';
  }catch(e){feedback(e.name==='QuotaExceededError'?'Browser storage is full. Export a backup and reduce uploaded art size.':e.message,true)}
  finally{
    captureSize=false;view=old.view;snapZoom=old.snapZoom;snapPan=old.snapPan;exporting=false;
    if(workspace)workspace.inert=false;
    render();refresh(false)
  }
}
for(const id of ['send3','side-send3','mobile-send3'])$(id).onclick=sendBuild;
let resumeSource=null;
$('previous3').onclick=()=>{
  try{
    const old=localStorage.getItem('gx3d-previous-draft');
    if(!old)throw Error('No previous draft backed up.');
    restore(JSON.parse(old))
  }catch(e){feedback(e.message,true)}
};
function offerDraft(s){
  resumeSource=s;
  $('saved3').hidden=!s;
  if(s){
    $('saved-name3').textContent=vehicleTitle(s)+' · Autosaved · '+layerTitle(s);
    $('draft3').textContent='Previous draft available'
  }else $('draft3').textContent='Draft on this device';
}
function resumeSaved(){
  if(!resumeSource)return;
  const saved=resumeSource;
  if(GX3DModel.needsMesh?.(saved.model))return withMesh(saved.model,resumeSaved);
  try{
    const next=validate(saved);
    if(countAll()&&!confirm('Replace the open design with your previous draft?'))return;
    $('cart-copy3').hidden=true;offerDraft(null);state=next;history=[];future=[];selected=null;
    syncModel();dirty=true;updateVehicleUI();setView('top');persist();feedback('3D draft restored.')
  }catch(e){feedback(e.message,true)}
}
$('resume3').onclick=resumeSaved;
// Only the recovery copy belongs to the banner. Cart and named snapshots
// are separate, even when their design happens to be identical.
$('delete-draft3').onclick=()=>{
  const saved=resumeSource;
  if(!saved||!confirm('Delete the autosaved draft for '+vehicleTitle(saved)+'? Your open build, named drafts and cart will stay unchanged.'))return;
  try{
    const latest=cart.draft('3d');
    if(JSON.stringify(saved)!==JSON.stringify(latest)){
      offerDraft(latest);
      feedback('The autosave changed in another tab. Review it before deleting.',true);
      return;
    }
    cart.discardDraft('3d');
    if(cart.draft('3d'))throw Error();
    clearTimeout(saveTimer);saveTimer=null;
    offerDraft(null);
    $('draft3').textContent='Autosave deleted';
    $('my-drafts3').focus();
    feedback('Autosave deleted. Changes to your open build will autosave as usual.');
  }catch{feedback('Could not delete this autosave. Check browser storage permissions.',true)}
};
function vehicleTitle(s){
  return reference(s)||(modelById.has(s.model)&&GX3DModel.resolveSpec(modelById.get(s.model),s).name)||'3D build';
}
function layerTitle(s){
  const n=s.layers.length+(s.parked?.length||0);
  return n+' layer'+(n===1?'':'s');
}
// Keep explicit saves out of localStorage. A list reads only small summaries,
// never all of the uploaded images. Both stores commit in one transaction.
function draftAccess(mode,action){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('gx3d-saved-builds',1);
    req.onupgradeneeded=()=>{
      req.result.createObjectStore('info',{keyPath:'id'});
      req.result.createObjectStore('builds');
    };
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      try{
        const tx=db.transaction(['info','builds'],mode);
        tx.onabort=()=>reject(tx.error);
        const request=action(tx.objectStore('info'),tx.objectStore('builds'));
        tx.oncomplete=()=>resolve(request.result);
      }catch(e){reject(e)}
      finally{db.close()}
    };
  });
}
const draftDialog=$('draft-modal3'),draftForm=$('draft-form3'),draftList=$('draft-list3'),draftName=$('draft-name3');
let draftVisit=0;
function draftMessage(text='',ok=false){
  $('draft-message3').textContent=text;
  $('draft-message3').dataset.ok=ok?'1':'0';
}
function draftDot(color){
  const swatch=node('span');
  swatch.className='draft-dot3';swatch.style.backgroundColor=color;
  return swatch;
}
function showDrafts(save){
  ++draftVisit;
  $('draft-title3').textContent=save?'Save Draft':'My Drafts';
  draftForm.hidden=!save;draftList.hidden=save;draftMessage();
  if(save){
    draftName.value=vehicleTitle(state).slice(0,70);
    $('draft-details3').replaceChildren(draftDot(state.paint),node('span',vehicleTitle(state)+' · '+layerTitle(state)));
  }else listDrafts();
  if(!draftDialog.open)draftDialog.showModal();
  if(save){draftName.focus();draftName.select()}
}
function closeDrafts(){draftVisit++;draftDialog.close()}
$('save-draft3').onclick=()=>showDrafts(true);
$('my-drafts3').onclick=()=>showDrafts(false);
$('cancel-save3').onclick=$('close-drafts3').onclick=closeDrafts;
draftDialog.oncancel=()=>{draftVisit++};
draftForm.onsubmit=async event=>{
  event.preventDefault();
  const name=draftName.value.trim(),button=$('commit-draft3'),visit=draftVisit;
  if(!name){draftMessage('Give this draft a name.');draftName.focus();return}
  if(button.disabled)return;
  button.disabled=true;button.textContent='Saving…';
  try{
    const data=JSON.parse(snapshot());
    const entry={name,id:uid(),saved:Date.now(),title:vehicleTitle(data),count:layerTitle(data),color:data.paint};
    await draftAccess('readwrite',(info,builds)=>{
      builds.add(data,entry.id);
      return info.add(entry);
    });
    if(visit===draftVisit){
      closeDrafts();feedback('Saved “'+name+'” in My Drafts.');
      $('draft3').textContent='✓ Saved in My Drafts';
    }
  }catch{draftMessage('Could not save in this browser. Check available space or export Build JSON under Files.')}
  finally{button.disabled=false;button.textContent='Save Draft'}
};
async function openNamed(entry){
  const visit=draftVisit;
  let build;
  try{build=await draftAccess('readonly',(_,builds)=>builds.get(entry.id))}
  catch{draftMessage('Could not read saved drafts in this browser.');return}
  if(visit!==draftVisit)return;
  if(!build){await listDrafts();draftMessage('This draft is no longer available.');return}
  try{
    const next=validate(build);
    if((countAll()||state.paint!=='#eceef0')&&!confirm('Open “'+entry.name+'” in place of the current build? Save any changes you want to keep first.'))return;
    closeDrafts();
    const apply=()=>{
      restore(next);
      if(persist())feedback('Opened “'+entry.name+'”. Save Draft creates a new copy.');
    };
    if(GX3DModel.needsMesh?.(next.model))await withMesh(next.model,apply);
    else apply();
  }catch(e){if(draftDialog.open)draftMessage(e.message);else feedback(e.message,true)}
}
async function deleteNamed(entry){
  if(!confirm('Delete “'+entry.name+'” from My Drafts? Your open build, autosave and cart will stay unchanged.'))return;
  try{
    await draftAccess('readwrite',(info,builds)=>{builds.delete(entry.id);return info.delete(entry.id)});
    await listDrafts();
    $('close-drafts3').focus();
  }catch{draftMessage('Could not delete this saved draft.')}
}
async function listDrafts(){
  const visit=++draftVisit;
  draftMessage();draftList.textContent='Loading drafts…';
  try{
    const list=await draftAccess('readonly',info=>info.getAll());
    if(visit!==draftVisit)return;
    draftList.replaceChildren();
    if(!list.length){draftList.textContent='No named drafts yet. Choose Save Draft to keep a build here.';return}
    for(const entry of list.sort((a,b)=>b.saved-a.saved)){
      const row=node('div'),info=node('div'),actions=node('div'),remove=node('button','Delete Draft'),open=node('button','Open');
      row.className='draft-item3';actions.className='draft-buttons3';
      remove.className='remove-draft3';open.className='primary3';
      remove.setAttribute('aria-label','Delete draft '+entry.name);
      open.setAttribute('aria-label','Open draft '+entry.name);
      remove.onclick=()=>deleteNamed(entry);open.onclick=()=>openNamed(entry);
      const when=new Date(entry.saved).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
      info.append(draftDot(entry.color),node('strong',entry.name),node('small',entry.title+' · '+entry.count),node('small',when));
      actions.append(remove,open);row.append(info,actions);draftList.append(row);
    }
  }catch{
    draftList.replaceChildren();
    draftMessage('Saved drafts are unavailable. Allow browser storage or use Files to import and export builds.');
  }
}


// The print preview uses a 1000 × 600 frame per view. classicFrames stores
// [left, top, width, height, inchesPerPixel] for the visible silhouette.
// No Classic images or extra meshes are requested by the 3D cart.
function classicSpec(s){
  const template=window.GX_VEHICLE_DATA.templates.find(t=>t.id===s.vehicle);
  const nameplate=template?.modelId||s.vehicleChoice;
  const variants=versions[nameplate]||[];
  const dedicated=variants.find(x=>x.classic===s.vehicle)||variants[0];
  const body=template?.body||listed.get(nameplate)?.body||s.vehicle;
  return modelById.get(dedicated?.id)||regular.find(x=>x.body===body);
}
function fromClassic(s,lines,spec){
  if(!s?.layouts||!spec)throw Error('This saved car needs the Classic 2D editor.');
  const frames=window.GX_VEHICLE_DATA.classicFrames[s.vehicle];
  const next={format:'gx3d-build',version:1,model:spec.id,paint:s.paint,layers:[]};
  if(!spec.make&&listed.has(s.vehicleChoice))next.vehicleChoice=s.vehicleChoice;
  for(const v of V){
    for(const old of s.layouts[v]||[]){
      const pid=old.productId,item=byId.get(pid),text=Object.hasOwn(letteringPresets,pid),upload=pid==='custom-upload';
      if(!item&&!upload)throw Error('An older design needs the Classic 2D editor. Your cart is unchanged.');
      const line=lines.find(l=>l.layerId===old.id&&l.view===v&&l.productId===pid);
      const [x,y,w,h,scale]=frames?.[v]||[0,0,1000,600,.2];
      const fallback=panelCenter(v,spec);
      const px=Number(old.x),py=Number(old.y);
      const estimate=(old.size||130)*scale*(text?(pid==='racing-racing'?.45:.667):1);
      const angle=Number(old.angle)||0;
      const a={
        id:old.id||uid(),kind:upload?'upload':text?'text':'catalog',view:v,
        u:Number.isFinite(px)?clamp((px-x)/w,0,1):fallback.u,
        v:Number.isFinite(py)?clamp((py-y)/h,0,1):fallback.v,
        rotation:((angle%360+540)%360)-180,opacity:old.opacity??100,
        width:line?.widthIn||estimate,tint:old.tint||'#b9ff42',flip:!!old.flip,manual:false
      };
      if(upload){a.src=old.asset;a.name=old.name}
      else a.productId=pid;
      if(text)a.text=old.text??line?.text??letteringPresets[pid];
      if(isEngine(item)){
        if(old.engineCustom||v!=='top'){a.manual=true;a.width=item.fixedSizeIn||a.width}
        else hood(a,spec)
      }else if((px===500&&py===330)||(v==='top'&&px===225&&py===300)){
        Object.assign(a,fallback)
      }
      next.layers.push(a)
    }
  }
  if(next.layers.length>60)throw Error('This build exceeds the 60-layer 3D limit. The complete design is available in Classic 2D.');
  return validate(next)
}
function focusPlacement(params,preferred){
  const a=state.layers.find(l=>l.id===params.get('layer')&&(!params.get('angle')||l.view===params.get('angle')))||
    state.layers.find(l=>l.view===preferred)||state.layers[0];
  selected=a?.id||null;
  setView(a?.view||'top')
}
async function openCartDesign(c,params){
  const origin=params.get('from'),draftOnly=origin==='classic-draft';
  const source=draftOnly?cart.draft():c.build?.profile?.build;
  const classic=source&&!cart.is3D(source);
  const spec=classic?classicSpec(source):source?modelById.get(source.model):specs[0];
  if(!spec||draftOnly&&!source)throw Error('This design could not be opened. Your original is still in the cart.');
  if(GX3DModel.needsMesh(spec.id)){
    const loaded=await withMesh(spec.id,()=>{});
    if(!loaded)return;
  }
  const lines=cart.effective(c),extras=lines.filter(l=>l.source==='standalone');
  const extra=extras.find(l=>l.productId===params.get('place'))||(!source?extras[0]:null);
  const native=cart.draft('3d');
  const same=source&&!classic&&!cart.dirty(c);
  const opened=classic?fromClassic(source,draftOnly?[]:c.build.lines,spec):
    source?validate(same&&native?native:source):{format:'gx3d-build',version:1,model:spec.id,paint:'#eceef0',layers:[]};
  // Browsing the cart must not overwrite either draft or silently change the order.
  const savedBefore=starting;starting=true;
  try{
    if(same)offerDraft(null);
    else if(native?.layers?.length&&modelById.has(native.model))offerDraft(native);
    state=opened;selected=null;history=[];future=[];
    syncModel();dirty=true;updateVehicleUI();
    focusPlacement(params,source?.view);
    if(extra&&byId.has(extra.productId)&&countAll()<60)addProduct(byId.get(extra.productId));
    const notice=$('cart-copy3');
    notice.hidden=!classic&&!extra;
    notice.textContent=classic?
      'Previewing your '+(draftOnly?'newer 2D draft':'2D cart design')+' in 3D. Check the fit before saving. Classic 2D stays available.':
      'Previewing one copy. Your cart quantities stay the same. Select more designs under My cart.';
    feedback('Review each placement, then '+(attached==='3d'?'update your cart.':'choose Add to cart.'))
  }finally{starting=savedBefore}
}


async function begin(){
  const prior=cart.read(),source=cart.draft('3d');
  const v=q.get('vehicle'),p=byId.get(q.get('product')),alias={y:'model-y',juniper:'model-y',modely:'model-y',x:'model-x',modelx:'model-x',s:'model-s',models:'model-s',cybertruck:'tesla-cybertruck-awd-v1',original:'tesla-model3-2017-2023-v1',highland:'tesla-model3-2024-highland-v1',hatchback:'wagon',hatch:'wagon',trailer:'semi'};
  const key=alias[v]||v,spec=specs.find(s=>s.id===key||s.key&&s.key===key);
  freshOrbit();updateVehicleUI();setView('top');starting=false;
  $('stage3').dataset.ready='true';
  $('boot41').hidden=true;
  if(cartTab&&!spec&&!p&&!prior.build&&!cart.effective(prior).length&&!source?.layers?.length&&Object.values(cart.draft()?.layouts||{}).some(a=>a.length))q.set('from','classic-draft');
  if(cartTab&&!spec&&!p&&(prior.build||cart.effective(prior).length||q.get('from')==='classic-draft')){
    if(q.get('from')==='classic-draft')cartTab=false;
    renderCatalog();
    try{await openCartDesign(prior,q)}
    catch(err){feedback(err.message||'This design could not open in 3D. Your cart is unchanged.',true)}
    return
  }
  if(source&&modelById.has(source.model)&&Array.isArray(source.layers)){
    offerDraft(source);
    if(!spec&&(cartTab||q.get('resume')==='1'||p)){
      await resumeSaved();
      if(resumeSource)return;
    }
  }
  if(spec){
    // Following a vehicle link alone must not recreate a deleted autosave.
    starting=true;
    try{
      await pickBody(spec);
      if(state.model!==spec.id)return;
      if((['hatch','hatchback'].includes(v)&&!model.hatch)||(v==='trailer'&&!model.trailer))$('config3').click()
    }finally{starting=false}
  }
  const col=p?.collection||q.get('collection'),cat=p?.category||q.get('category');
  if(catalog.some(a=>a.collection===col)){$('collection3').value=col;updateCategories()}
  if(catalog.some(a=>a.category===cat&&(!col||a.collection===col)))$('category3').value=cat;
  renderCatalog();
  if(p){
    addProduct(p);persist();
    try{const next=new URL(location.href);next.searchParams.delete('product');window.history.replaceState(null,'',next.href)}catch{}
  }
}
begin().catch(err=>{console.error(err);feedback('Unable to open this saved vehicle. Please reload or choose another car.',true)});
})();

