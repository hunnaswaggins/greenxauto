/* CPU fallback: depth-buffered real 3D triangle rasterizer. Same mesh and planar decal maps. */
(function(root){'use strict';function createSoftware(canvas,model){let ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('2D canvas unavailable');let buf=document.createElement('canvas'),out=buf.getContext('2d'),L=model.length,W=model.width,H=model.height;const max=(a,b)=>a>b?a:b,min=(a,b)=>a<b?a:b,clamp=(x,a,b)=>max(a,min(b,x)),ss=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};let textures={};function sync(maps){for(let [v,a] of Object.entries(maps))textures[v]={width:a.c.width,height:a.c.height,data:a.ctx.getImageData(0,0,a.c.width,a.c.height).data}}
function render(cam,paint,view){let scale=Math.min(1,800/canvas.width,600/canvas.height),width=Math.max(1,Math.round(canvas.width*scale)),height=Math.max(1,Math.round(canvas.height*scale));if(buf.width!==width||buf.height!==height){buf.width=width;buf.height=height}let im=out.createImageData(width,height),pix=im.data,depth=new Float32Array(width*height);depth.fill(Infinity);let m=cam.vp,eye=cam.eye;
function project(x,y,z){let w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.05)return null;let iw=1/w;return [(m[0]*x+m[4]*y+m[8]*z+m[12])*iw*width*.5+width*.5,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])*iw*.5)*height,(m[2]*x+m[6]*y+m[10]*z+m[14])*iw,iw]}
function sample(v,u,t,weight,c){let tex=textures[v];if(!tex||weight<=0||u<0||t<0||u>1||t>1)return;let i=(Math.min(tex.height-1,Math.floor(t*tex.height))*tex.width+Math.min(tex.width-1,Math.floor(u*tex.width)))*4,a=tex.data[i+3]/255*weight;if(a===0)return;let b=1-a;c[0]=c[0]*b+tex.data[i]/255*a;c[1]=c[1]*b+tex.data[i+1]/255*a;c[2]=c[2]*b+tex.data[i+2]/255*a}
const axleOffset=model.id==='tesla-model3-2024-highland-v1'?.0545:.0685;
const band=(x,w)=>Math.exp(-(x/w)*(x/w));
const light=[-.419,.761,.495],base=[0,0,0];for(let [mat,mesh] of Object.entries(model.meshes)){let p=mesh.positions,n=mesh.normals,mc=mat==='paint'?paint:model.materials[mat],isPaint=mat==='paint';for(let i=0;i<p.length;i+=9){let A=project(p[i],p[i+1],p[i+2]),B=project(p[i+3],p[i+4],p[i+5]),C=project(p[i+6],p[i+7],p[i+8]);if(!A||!B||!C)continue;let ax=A[0],ay=A[1],bx=B[0],by=B[1],cx=C[0],cy=C[1],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<.00001)continue;let x0=max(0,Math.floor(min(ax,min(bx,cx)))),x1=min(width-1,Math.ceil(max(ax,max(bx,cx)))),y0=max(0,Math.floor(min(ay,min(by,cy)))),y1=min(height-1,Math.ceil(max(ay,max(by,cy))));let inv=1/den,du=(by-cy)*inv,dv=(cy-ay)*inv;
for(let y=y0;y<=y1;y++){let a=((by-cy)*(x0+.5-cx)+(cx-bx)*(y+.5-cy))*inv,b=((cy-ay)*(x0+.5-cx)+(ax-cx)*(y+.5-cy))*inv;for(let x=x0;x<=x1;x++,a+=du,b+=dv){let c=1-a-b;if(a<-.00001||b<-.00001||c<-.00001)continue;let index=y*width+x,z=a*A[2]+b*B[2]+c*C[2];if(z>=depth[index])continue;depth[index]=z;let f=a*A[3],g=b*B[3],h=c*C[3],sum=1/(f+g+h);f*=sum;g*=sum;h*=sum;let px=p[i]*f+p[i+3]*g+p[i+6]*h,py=p[i+1]*f+p[i+4]*g+p[i+7]*h,pz=p[i+2]*f+p[i+5]*g+p[i+8]*h,nx=n[i]*f+n[i+3]*g+n[i+6]*h,ny=n[i+1]*f+n[i+4]*g+n[i+7]*h,nz=n[i+2]*f+n[i+5]*g+n[i+8]*h,nn=1/(Math.hypot(nx,ny,nz)||1);nx*=nn;ny*=nn;nz*=nn;base[0]=mc[0];base[1]=mc[1];base[2]=mc[2];if(mat==='tonneau')sample('top',px/L+.5,pz/W+.5,1,base);if(isPaint||mat==='boxPanel'){let u=px/L+.5,t=1-py/H,s=pz/W+.5;sample('left',u,t,ss(.22,.66,nz),base);sample('right',1-u,t,ss(.22,.66,-nz),base);if(mat!=='boxPanel')sample('front',s,t,ss(.30,.72,-nx),base);if(!model.trailer||mat==='boxPanel')sample('rear',1-s,t,ss(.30,.72,nx),base);sample('top',u,s,ss(.24,.70,ny),base)}let nd=nx*light[0]+ny*light[1]+nz*light[2],ex=eye[0]-px,ey=eye[1]-py,ez=eye[2]-pz,ee=1/(Math.hypot(ex,ey,ez)||1);ex*=ee;ey*=ee;ez*=ee;let spec=Math.pow(max(0,(2*nd*nx-light[0])*ex+(2*nd*ny-light[1])*ey+(2*nd*nz-light[2])*ez),isPaint?35:19)*.17,rim=Math.pow(1-max(0,nx*ex+ny*ey+nz*ez),3)*.10,shade=.48+.25*max(ny,0)+.10*max(-nz,0)+max(nd,0)*.27;let glow=spec+rim,er=0,eg=0,eb=0;if(model.make||model.studio){
 const ne=nx*ex+ny*ey+nz*ez,rx=2*ne*nx-ex,ry=2*ne*ny-ey,rz=2*ne*nz-ez,
  sky=ss(-.12,.40,ry),diff=max(nd,0),fres=(1-clamp(ne,0,1))**4,
  strip=band(ry-.48-.07*rx,.19),softbox=band(ry-.77,.16)*band(rx+.40,.38),
  bounce=band(ry+.43,.22),high=band(ry-.19-.04*rz,.068);
 if(mat==='tonneau'){
  shade=.78+.12*sky+.13*diff;glow=.028*strip+.018*fres;
 }else if(isPaint&&model.id==='tesla-cybertruck-awd-v1'){
  const side=Math.abs(nz),Z=Math.abs(pz),win=band(ry+.037*px-.07*rx+.022*pz-.235,.31),
  arch=Math.abs(Math.abs(px+.14565)-1.8175),archTop=min(1.055,1.568-1.645*arch);
  let factor=(.74+.26*ss(.29,.73,py))*(1-.25*band(max(arch-.58,py-archTop),.057)*ss(.87,.97,Z));
  factor*=1-.19*band(px+1.36,.139)*band(py-1.10,.125)*side;
  if(ne<-.01)factor*=.24;
  shade=(.483+.115*diff+.06*ny+.206*sky+.11*win+.083*bounce+.045*band(px+1.7,.83)*side+.075*band(px-2.12,.90)*side)*factor;
  const silver=1-ss(.08,.45,max(base[0],max(base[1],base[2]))-min(base[0],min(base[1],base[2])));
  glow=(.044*sky+.072*strip+.076*high+.105*fres+.09*softbox+.052*band(rx-.19*rz+.15,.37)+.032*win+.055*band(ry+.17-.06*rx,.105))*factor*(.67+.33*silver);
  const broad=band(py-.75-.05*px-.24*ey+.076*rx,.275),roofLight=band(pz-.7*ez-.13*px,.95)*ss(.2,.83,ny),cap=band(pz+.21*rz+.35,.73)*(1-side);
  const metal=.467+.064*diff+.154*sky+.084*win+.037*bounce+.083*band(rx-.19*rz+.15,.37)+.188*broad-.065*roofLight+.085*cap+.04*rx+.04*side*band(px+1.69,.64)-.033*band(px+1.,.55)+.03*band(px-.89,.82);
  shade=shade*(1-silver)+factor*metal*silver;
  glow*=1-.48*silver;
  const frontPanel=ss(.80,.94,-nx)*(1-ss(.18,.29,Math.abs(ny))),wing=ss(.12,.37,side)*frontPanel;
  const reflectance=1-wing*(.088+.035*band(rz,.52)),shine=frontPanel*band(rz-.4*rx,.37);
  shade*=reflectance;glow*=reflectance;
  er=-.062*glow+.028*shine;eg=-.024*glow-.01*base[1]*shade+.030*shine;eb=-.028*base[2]*shade+.032*shine;
 }else if(model.signature&&isPaint){
  const side=ss(.69,.908,Math.abs(pz)*2/W),lift=ss(.086,.481,py),coat=max(0,rx*light[0]+ry*light[1]+rz*light[2])**88;
  const reflection=band(ry-.347-.097*rx,.079),fade=band(py/H-.396-.02*px+.057*ry,.112)*side,lamp=band(py/H-.574-.029*px+.05*ry,.021)*side*band(px,.995);
  const sat=max(base[0],max(base[1],base[2]))-min(base[0],min(base[1],base[2])),pearl=(1-ss(.12,.61,sat))*ss(.43,.94,base[1]);
  shade=(.476+.153*diff+.077*max(ny,0)+.235*sky+.079*bounce+.062*strip+.055*(1-nx))*(.716+.284*lift)*(1-.147*fade)*(1-.047*pearl);
  glow=(.036*sky+.065*strip+.049*high+.033*bounce+.16*softbox+.21*coat+.086*fres+.058*reflection+.068*lamp)*(.60+.40*lift)*(1-.29*pearl);
  if(ne<-.08){shade*=.29;glow*=.29}
  er=-.09*glow;eg=-.049*glow;
 }else if(model.studio&&(isPaint||mat==='boxPanel')){
  const sill=ss(.055,.362,py),coat=max(0,rx*light[0]+ry*light[1]+rz*light[2])**78;
  shade=(.518+.146*diff+.087*max(ny,0)+.205*sky+.076*bounce+.058*strip+.046*(1-nx))*(.72+.28*sill);
  glow=(.026*sky+.058*strip+.042*high+.023*bounce+.131*softbox+.19*coat+.078*fres+.046*band(ry-.292-.08*rz,.052))*(.59+.41*sill);
  if(model.rim){
   const side=ss(.725,.955,Math.abs(pz)*2/W),wheel=min(Math.abs(px-model.ax[0]+L*.5),Math.abs(px-model.ax[1]+L*.5)),arch=Math.hypot(wheel,max(0,py-model.r));
   shade*=1-side*(.161*band(py/H-.387-.015*px+.034*ry,.128)+.117*band(arch-model.r-.056,.037));
   glow+=.045*side*band(py/H-.533-.012*px+.014*ry,.024)+.048*band(ry-.341-.075*rx,.148);
  }
  if(mat==='boxPanel'){shade=.753+.105*diff+.102*sky+.052*py/H;glow*=.23}
  if(ne<-.08){shade*=.29;glow*=.29}
  er=-.06*glow;eg=-.039*glow;
 }else if(isPaint){
  const coat=max(0,rx*light[0]+ry*light[1]+rz*light[2])**76,sill=ss(.09,.45,py);
  shade=(.43+.125*diff+.085*max(ny,0)+.267*sky+.079*bounce+.067*strip+.06*(1-nx))*(.68+.32*sill);
  const bright=max(base[0],max(base[1],base[2])),neutral=1-ss(.12,.55,bright-min(base[0],min(base[1],base[2]))),top=.97-.25*neutral;
  shade=min(shade,top)+max(0,shade-top)*(.45+.21*neutral);
  glow=(.025*sky+.062*strip+.063*high+.029*bounce+.14*softbox+.17*coat+.089*fres)*(.52+.48*sill)*(1-.38*neutral*bright);
  const side=Math.abs(pz),shadow=band(px+.731+.12*(py-.84),.081)*band(py-.858,.15)*ss(.84,.91,side),
   arch=Math.hypot(Math.abs(px+axleOffset)-1.4375,min(0,.3353-py)),
   panel=ss(.855,.906,side)*ss(-1.14,-.79,px)*(1-ss(.71,1.11,px)),
   curve=.52+.041*px-.108*px*px+.072*ry;
  let ao=(1-.14*shadow-.13*band(arch-.375,.032)*ss(.85,.898,side))*(1-panel*(.184-.06*neutral)*band(py-curve,.189));
  const bay=ss(2.10,2.22,px)*(1-ss(.24,.652,side));
  ao*=1-bay*(.33*band(py-.795,.098)+.16*band(py-.864,.027));
  if(py>.925&&px<1.32&&ne<-.24)ao*=.22;
  shade*=ao;glow*=ao;
  let glint=panel*band(py-.813-.068*px+.046*px*px,.036)*(.64+.36*sky);
  er=.074*glint-.06*glow;eg=.069*glint-.03*glow;eb=.068*glint;
 }else if(mat==='glass'||mat==='roof'){
  shade=.23+.44*sky;
  glow=.082*strip+.055*band(rx+.42,.26)*sky+.19*fres+.16*softbox+.035*high;
  er=.016*sky-.17*glow;eg=.036*sky-.09*glow;eb=.065*sky;
  if(model.rim)glow+=.081*(.52+.48*sky);
  if(mat==='glass'){
   const a=.49+.15*fres,t=ss(1.08,1.425,py);
   if(ne<0){shade=glow=0;er=.025;eg=.036;eb=.06}
   else{shade*=a;glow*=a;er=er*a+.014*t;eg=eg*a+.046*t;eb=eb*a+.085*t}
   er+=pix[index*4]*.4/255;eg+=pix[index*4+1]*.4/255;eb+=pix[index*4+2]*.4/255;
  }else{
   const t=ss(1.27,1.46,py);er+=.012*t;eg+=.058*t;eb+=.099*t;
  }
 }else if(mat==='led'||mat==='lightbar'||mat==='turn'){
  shade=.926+.055*sky;glow=.056*strip+.044*fres;
 }else if(mat==='anodized'){
  shade=.46+.55*sky+.10*diff;glow=.023*strip+.034*high+.033*fres+.127*softbox;
 }else if(mat==='tail'||mat==='garnet'||mat==='brightRed'||mat==='reflector'){
  shade=.55+.26*sky+.12*diff+.07*bounce;glow=.07*strip+.06*high+.11*softbox+.052*fres;
 }else if(mat==='rubber'||mat==='tread'){
  shade=.59+.68*sky+.37*diff;glow=.045*strip+.026*bounce+.052*fres;
 }else if(mat==='interior'||mat==='seat'){
  shade=.42+.33*max(ny,0)+.35*diff;glow=.024*fres;
 }else if(mat==='optic'||mat==='matrix'){
  shade=.29+.71*sky+.21*bounce;glow=.1*high+.17*strip+.22*softbox+.13*fres;
 }else if(mat==='cut'||mat==='rim'||mat==='chrome'||mat==='alloy'||mat==='headlamp'||mat==='satin'||mat==='vane'){
  const rimPart=mat==='cut'||mat==='rim',power=rimPart||mat==='satin'||mat==='vane'?1:.83;
  shade=power*((rimPart ? .32:.42)+.58*sky+.21*diff+.24*bounce+(mat==='cut' ? .04:0));
  glow=power*(.17*strip+.18*high+.2*softbox+.08*fres+.13*spec/.17);
 }
}
let j=index*4;pix[j]=clamp((base[0]*shade+glow+er)*255,0,255);pix[j+1]=clamp((base[1]*shade+glow+eg)*255,0,255);pix[j+2]=clamp((base[2]*shade+glow+eb)*255,0,255);pix[j+3]=255}}}}
// Ground grid and soft shadow painted behind the depth-buffered model.
ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.scale(canvas.width/width,canvas.height/height);if(view!=='top'&&view==='orbit'){ctx.strokeStyle='#6d8d751e';ctx.lineWidth=.8;for(let i=-6;i<=6;i++){for(let seg of [[i,0,-6,i,0,6],[-6,0,i,6,0,i]]){let a=project(...seg.slice(0,3)),b=project(...seg.slice(3));if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}}for(let k=0;k<7;k++){let s=1-k*.07;ctx.beginPath();let started=false;for(let j=0;j<=60;j++){let a=j*Math.PI*2/60,p=project(Math.cos(a)*L*.53*s,0,Math.sin(a)*W*.57*s);if(!p)continue;if(!started){ctx.moveTo(p[0],p[1]);started=true}else ctx.lineTo(p[0],p[1])}ctx.closePath();ctx.fillStyle='#00000018';ctx.fill()}}out.putImageData(im,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(buf,0,0);ctx.restore()}
return {sync,render};}root.GX3DSoftware={createSoftware};})(globalThis);
