/* GreenXAuto original procedural visualization geometry, meters, Y up, nose -X.
   No manufacturer geometry, logo, third-party mesh or external dependency. */
(function(root){'use strict';
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const materials={paint:[.91,.94,.95],glass:[.16,.23,.27],roof:[.075,.105,.13],rubber:[.045,.05,.052],alloy:[.39,.43,.46],dark:[.08,.10,.11],chrome:[.66,.72,.75],headlamp:[.83,.93,.99],tail:[.72,.035,.045],brake:[.58,.09,.06]};
function createSedan(){const meshes={};function mesh(m){return meshes[m]||(meshes[m]={positions:[],normals:[],uv:[]})}function tri(m,a,b,c,ns){let q=mesh(m),raw=cross(sub(b,a),sub(c,a));if(Math.hypot(...raw)<1e-10)return;let n=unit(raw);[a,b,c].forEach((v,i)=>{let nn=ns?ns[i]:n;q.positions.push(...v);q.normals.push(...nn);let axis=Math.abs(nn[1])>Math.max(Math.abs(nn[0]),Math.abs(nn[2]))?1:Math.abs(nn[2])>Math.abs(nn[0])?2:0; q.uv.push(axis===0?(v[2]+.95)/1.9:(v[0]+2.35)/4.7,axis===1?(v[2]+.95)/1.9:v[1]/1.5);})}function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,a,c,d)}
// Smoothly tessellated ring loft. Orient normals outward relative to section center.
function loft(rings,mat,center,closed=true){let R=rings.length,N=rings[0].length;const normals=rings.map((r,i)=>r.map((p,j)=>{let a=rings[Math.max(i-1,0)][j],b=rings[Math.min(i+1,R-1)][j],c=r[(j+N-1)%N],d=r[(j+1)%N];let n=unit(cross(sub(b,a),sub(d,c)));let out=sub(p,center(i,j));if(dot(n,out)<0)n=n.map(v=>-v);return n}));for(let i=0;i<R-1;i++)for(let j=0;j<N;j++){let k=(j+1)%N,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][k],d=rings[i][k],na=normals[i][j],nb=normals[i+1][j],nc=normals[i+1][k],nd=normals[i][k],m=typeof mat==='function'?mat(i,j):mat;if(dot(cross(sub(b,a),sub(c,a)),na)<0){tri(m,a,c,b,[na,nc,nb]);tri(m,a,d,c,[na,nd,nc])}else{tri(m,a,b,c,[na,nb,nc]);tri(m,a,c,d,[na,nc,nd])}}
if(closed){for(let i of [0,R-1]){let c=rings[i].reduce((s,p)=>s.map((v,j)=>v+p[j]/N),[0,0,0]),m=typeof mat==='function'?mat(i,0):mat;for(let j=0;j<N;j++){let a=rings[i][j],b=rings[i][(j+1)%N];let n=i===0?[-1,0,0]:[1,0,0];if(i===0)tri(m,c,b,a,[n,n,n]);else tri(m,c,a,b,[n,n,n])}}}}
function interp(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],span=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/span));function slope(j,k){if(j===0)return (rows[1][k]-rows[0][k])/(rows[1][0]-rows[0][0]);if(j===rows.length-1)return (rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]);let dl=(rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]),dr=(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);return dl*dr<=0?0:2*dl*dr/(dl+dr)}return a.map((v,k)=>k===0?x:Math.max(Math.min(v,b[k]),Math.min(Math.max(v,b[k]),(2*t*t*t-3*t*t+1)*v+(t*t*t-2*t*t+t)*span*slope(i,k)+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*span*slope(i+1,k))))}
// x, max half-width, upper shoulder height, center height, lower sill height
const rows=[[-2.35,.61,.57,.59,.44],[-2.30,.77,.67,.71,.31],[-2.19,.855,.76,.80,.26],[-1.94,.91,.82,.87,.24],[-1.50,.94,.86,.91,.24],[-1.10,.927,.86,.93,.25],[-.65,.922,.85,.91,.25],[.25,.922,.85,.91,.25],[.95,.94,.88,.94,.25],[1.43,.95,.90,.96,.25],[1.79,.93,.89,.94,.25],[2.13,.87,.84,.88,.27],[2.29,.79,.77,.80,.35],[2.35,.68,.66,.69,.44]];
const wc=[-1.43,1.43],wy=.365,wr=.355;
let xs=[...new Set([...Array.from({length:151},(_,i)=>-2.35+i*4.7/150),...rows.map(r=>r[0]),...wc.flatMap(x=>[x-.39,x+.39])])].sort((a,b)=>a-b);
function bodyRing(x){let [,w,s,h,l]=interp(rows,x);let arch=l;for(let wx of wc){let dx=Math.abs(x-wx);if(dx<.39)arch=Math.max(arch,wy+Math.sqrt(Math.max(0,.39**2-dx**2)))}let y0=Math.min(s-.025,arch),y1=Math.max(y0+.012,s-.16);let half=[[x,h,0],[x,h-.014,w*.40],[x,s+.018,w*.77],[x,s,w*.96],[x,Math.max(y1,s-.09),w],[x,y1,w*.995],[x,y0,w*.965],[x,y0-.018,w*.84],[x,l-.025,w*.54],[x,l-.025,0]];return half.concat(half.slice(1,-1).reverse().map(p=>[p[0],p[1],-p[2]]))}
loft(xs.map(bodyRing),'paint',i=>[xs[i],.50,0]);
// Greenhouse: glass windscreen, side windows, panoramic roof and back glass.
const cabin=[[-1.28,.71,.87,.90],[-1.13,.735,.89,.99],[-.90,.715,.91,1.15],[-.62,.67,.91,1.34],[-.34,.63,.91,1.435],[.04,.645,.91,1.47],[.46,.66,.92,1.45],[.83,.675,.93,1.37],[1.14,.705,.94,1.23],[1.44,.725,.95,1.06],[1.64,.72,.95,.97]];
const cx=Array.from({length:80},(_,i)=>-1.28+i*2.92/79);
const roofRing=x=>{let [,w,b,t]=interp(cabin,x);let h=t-b;let p=[[x,t,0],[x,t-.008,w*.53],[x,t-.045*h,w*.79],[x,t-.12*h,w*.87],[x,b+h*.62,w*.95],[x,b+h*.24,w],[x,b,w*1.02],[x,b,0]];return p.concat(p.slice(1,-1).reverse().map(a=>[a[0],a[1],-a[2]]))};
loft(cx.map(roofRing),(i,j)=>{let x=(cx[i]+cx[i+1])/2;return (x>-.53&&x<.82&&(j<=1||j>=12))?'roof':'glass'},i=>[cx[i],.91,0]);
// Tube builder for panel seams, brightwork, pillars and subtle trim.
function tube(m,pts,r=.009,sides=7){for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1],d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);for(let j=0;j<sides;j++){let f=(p,k)=>p.map((x,l)=>x+r*(u[l]*Math.cos(k*2*Math.PI/sides)+v[l]*Math.sin(k*2*Math.PI/sides)));quad(m,f(a,j),f(a,j+1),f(b,j+1),f(b,j))}}}
function sideAt(x,y,s=1){let r=bodyRing(x).slice(0,10),z=0;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1])){let t=(y-a[1])/(b[1]-a[1]||1);z=Math.max(z,a[2]+t*(b[2]-a[2]))}}if(z===0)z=interp(rows,x)[1]*.96;return [x,y,s*(z+.009)]}
for(let s of [-1,1]){for(let x of [-1.03,.08,1.07]){let [,w,b,t]=interp(cabin,x);tube('dark',[[x,b+.008,s*w*1.022],[x+.02,b+(t-b)*.55,s*w*.98],[x+.035,t-.04,s*w*.82]],x===.08?.024:.012)}tube('chrome',cx.filter(x=>x>-.99&&x<1.45).map(x=>{let [,w,b]=interp(cabin,x);return [x,b+.008,s*w*1.027]}),.012);
for(let x of [-1.01,.13,1.15]){let [,w,sh]=interp(rows,x);let pts=[sideAt(x,sh-.025,s),sideAt(x-.015,.65,s),sideAt(x+.02,.43,s),sideAt(x+.07,.31,s)];if(x===1.15)pts=pts.slice(0,2);tube('dark',pts,.007)}for(let x of [-.30,.80])tube('dark',[sideAt(x-.10,.792,s),sideAt(x+.13,.792,s)],.018);tube('dark',[sideAt(-1.03,.283,s),sideAt(.98,.283,s)],.019);
// Mirror pods and stalks.
tube('dark',[[-.99,1.00,s*.73],[-.97,.98,s*.98]],.027);ellipsoid('paint',[-.97,1.01,s*1.01],[.145,.065,.09],16,10);ellipsoid('glass',[-.842,1.012,s*1.015],[.018,.049,.073],12,8);
// Front / rear lighting strips, swept into the fenders.
tube('dark',[[-2.309,.686,s*.44],[-2.24,.75,s*.66],[-2.08,.79,s*.80],[-1.92,.815,s*.895]],.044);tube('headlamp',[[-2.328,.722,s*.45],[-2.257,.781,s*.67],[-2.096,.824,s*.821],[-1.94,.845,s*.894]],.026);tube('tail',[[2.321,.736,s*.37],[2.268,.795,s*.64],[2.13,.848,s*.79],[1.98,.865,s*.886]],.032);
// Wheel arch rim line. Dark thin rim outlines instead of fake flat wheel stickers.
for(let wx of wc){let pts=[];for(let i=0;i<=28;i++){let th=Math.PI*i/28;let x=wx+.39*Math.cos(th),y=wy+.39*Math.sin(th);pts.push(sideAt(x,y,s))}tube('dark',pts,.011)} }
function ellipsoid(m,c,r,segments=24,stacks=12){let rings=[];for(let i=0;i<=stacks;i++){let t=-Math.PI/2+Math.PI*i/stacks,r1=[];for(let j=0;j<segments;j++){let a=2*Math.PI*j/segments;r1.push([c[0]+r[0]*Math.sin(t),c[1]+r[1]*Math.cos(t)*Math.cos(a),c[2]+r[2]*Math.cos(t)*Math.sin(a)])}rings.push(r1)}loft(rings,m,()=>c,false)}
// Tires use revolved profile, alloys with actual spoke geometry.
for(let wx of wc)for(let s of [-1,1]){let z=s*.865;function wheelProfile(profile,m){let rings=profile.map(([dz,r])=>Array.from({length:64},(_,j)=>{let a=j*Math.PI*2/64;return [wx+r*Math.cos(a),wy+r*Math.sin(a),z+s*dz]}));loft(rings,m,()=>[wx,wy,z],false)}wheelProfile([[-.135,.25],[-.133,.32],[-.10,.351],[.083,.355],[.126,.338],[.144,.30],[.144,.255]],'rubber');wheelProfile([[.146,.255],[.148,.258],[.163,.246],[.163,.228],[.148,.221]],'alloy');wheelProfile([[.11,.222],[.11,.001]],'dark');wheelProfile([[.13,.17],[.13,.001]],'chrome');for(let j=0;j<10;j++){let a=j*Math.PI/5;let p=(r,da,zz)=>[wx+r*Math.cos(a+da),wy+r*Math.sin(a+da),z+s*zz];quad('alloy',p(.045,-.31,.172),p(.231,-.06,.166),p(.237,.07,.166),p(.045,.31,.172));}wheelProfile([[.176,.052],[.18,.046],[.18,.001]],'alloy');}
// Bumper intake and trunk seam, flush unbranded detail.
tube('dark',[[-2.335,.39,-.58],[-2.36,.38,-.38],[-2.365,.37,.38],[-2.335,.39,.58]],.045);tube('dark',[[2.327,.37,-.56],[2.358,.35,-.34],[2.358,.35,.34],[2.327,.37,.56]],.028);tube('dark',[[-2.205,.783,-.70],[-2.13,.821,-.46],[-2.11,.83,0],[-2.13,.821,.46],[-2.205,.783,.70]],.004);tube('dark',[[2.11,.866,-.74],[2.17,.86,-.45],[2.19,.845,0],[2.17,.86,.45],[2.11,.866,.74]],.008);
return {id:'generic-sedan-v1',name:'Original sport sedan',units:'m',length:4.7,width:1.9,height:1.5,wheelbase:2.86,hood:[-1.78,.0],materials,meshes};}

// Generic v1 vehicle family. Each profile is independently shaped in canonical meters.
// Profile x is normalized to half length; height parameters are absolute meters.
const specifications=[
 {id:'generic-sedan-v1',body:'sedan',name:'Original sport sedan',length:4.7,width:1.9,height:1.5,wheelbase:2.86,hood:[-1.78,0],hoodDepth:.96},
 {id:'generic-coupe-v1',body:'sedan-two-door',name:'Original sport coupe',length:4.48,width:1.86,height:1.37,wheelbase:2.68,r:.335,ground:.19,shoulder:.79,hoodY:.82,hood:[-1.66,0],hoodDepth:.98,roof:'glass',doors:2,profile:[[-.56,.75,.79,.83],[-.39,.75,.81,1.08],[-.18,.67,.82,1.30],[.06,.64,.83,1.36],[.32,.69,.85,1.28],[.56,.75,.88,1.08],[.70,.75,.88,.92]]},
 {id:'generic-suv-v1',body:'suv',name:'Original midsize SUV',length:4.82,width:1.99,height:1.79,wheelbase:2.86,r:.39,ground:.31,shoulder:1.09,hoodY:1.14,hood:[-1.80,0],hoodDepth:.95,roof:'glass',doors:4,profile:[[-.55,.80,1.08,1.14],[-.35,.83,1.09,1.57],[-.18,.82,1.10,1.75],[.38,.84,1.10,1.77],[.69,.85,1.10,1.70],[.86,.82,1.10,1.43],[.92,.80,1.10,1.14]]},
 {id:'generic-truck-v1',body:'truck',name:'Original crew-cab pickup',length:5.55,width:2.12,height:1.94,wheelbase:3.48,r:.415,ground:.34,shoulder:1.17,hoodY:1.22,hood:[-2.08,0],hoodDepth:1.13,roof:'paint',doors:4,bed:true,profile:[[-.60,.87,1.16,1.23],[-.40,.90,1.17,1.83],[-.26,.91,1.17,1.92],[.12,.92,1.17,1.92],[.31,.91,1.17,1.84],[.36,.89,1.17,1.22]]},
 {id:'generic-minivan-v1',body:'minivan',name:'Original passenger minivan',length:5.12,width:1.98,height:1.86,wheelbase:3.08,r:.355,ground:.24,shoulder:1.03,hoodY:1.07,hood:[-2.03,0],hoodDepth:.75,roof:'paint',doors:4,sliding:true,profile:[[-.68,.79,1.03,1.09],[-.47,.86,1.04,1.48],[-.28,.89,1.05,1.81],[.22,.90,1.05,1.85],[.68,.88,1.06,1.80],[.87,.85,1.07,1.61],[.94,.82,1.07,1.10]]},
 {id:'generic-cargo-van-v1',body:'cargo-van',name:'Original high-roof cargo van',length:5.55,width:2.08,height:2.54,wheelbase:3.50,r:.37,ground:.29,shoulder:1.16,hoodY:1.23,hood:[-2.32,0],hoodDepth:.59,roof:'paint',doors:4,cargo:true,sliding:true,profile:[[-.74,.82,1.17,1.26],[-.56,.91,1.18,1.95],[-.40,.94,1.19,2.47],[.0,.96,1.19,2.52],[.70,.96,1.19,2.52],[.88,.94,1.19,2.46],[.96,.91,1.19,1.30]]},
 {id:'generic-wagon-v1',body:'wagon',name:'Original sport wagon',length:4.83,width:1.90,height:1.53,wheelbase:2.86,r:.345,ground:.21,shoulder:.88,hoodY:.93,hood:[-1.82,0],hoodDepth:.94,roof:'paint',doors:4,profile:[[-.56,.73,.88,.93],[-.37,.74,.89,1.22],[-.17,.72,.90,1.47],[.38,.77,.90,1.51],[.68,.77,.91,1.47],[.86,.76,.93,1.31],[.93,.73,.93,.98]]},
 {id:'generic-convertible-v1',body:'convertible',name:'Original open-top roadster',length:4.35,width:1.83,height:1.31,wheelbase:2.54,r:.335,ground:.18,shoulder:.78,hoodY:.85,hood:[-1.66,0],hoodDepth:1.04,roof:'open',doors:2,profile:[]}
];
const registry=new Map(specifications.map(s=>[s.id,s]));
function createVehicle(id){const s=registry.get(id);if(!s)throw Error('Unknown 3D vehicle: '+id);if(s.body==='sedan')return createSedan();return createBody(s);}
function createBody(s){const L=s.length,W=s.width,H=s.height,hw=W/2,hl=L/2;
const meshes={};function mesh(m){return meshes[m]||(meshes[m]={positions:[],normals:[],uv:[]})}function tri(m,a,b,c,ns){let q=mesh(m),raw=cross(sub(b,a),sub(c,a));if(Math.hypot(...raw)<1e-10)return;let n=unit(raw);[a,b,c].forEach((v,i)=>{let nn=ns?ns[i]:n;q.positions.push(...v);q.normals.push(...nn);let axis=Math.abs(nn[1])>Math.max(Math.abs(nn[0]),Math.abs(nn[2]))?1:Math.abs(nn[2])>Math.abs(nn[0])?2:0; q.uv.push(axis===0?(v[2]+hw)/W:(v[0]+hl)/L,axis===1?(v[2]+hw)/W:v[1]/H);})}function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,a,c,d)}
// Smoothly tessellated ring loft. Orient normals outward relative to section center.
function loft(rings,mat,center,closed=true){let R=rings.length,N=rings[0].length;const normals=rings.map((r,i)=>r.map((p,j)=>{let a=rings[Math.max(i-1,0)][j],b=rings[Math.min(i+1,R-1)][j],c=r[(j+N-1)%N],d=r[(j+1)%N];let n=unit(cross(sub(b,a),sub(d,c)));let out=sub(p,center(i,j));if(dot(n,out)<0)n=n.map(v=>-v);return n}));for(let i=0;i<R-1;i++)for(let j=0;j<N;j++){let k=(j+1)%N,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][k],d=rings[i][k],na=normals[i][j],nb=normals[i+1][j],nc=normals[i+1][k],nd=normals[i][k],m=typeof mat==='function'?mat(i,j):mat;if(dot(cross(sub(b,a),sub(c,a)),na)<0){tri(m,a,c,b,[na,nc,nb]);tri(m,a,d,c,[na,nd,nc])}else{tri(m,a,b,c,[na,nb,nc]);tri(m,a,c,d,[na,nc,nd])}}
if(closed){for(let i of [0,R-1]){let c=rings[i].reduce((s,p)=>s.map((v,j)=>v+p[j]/N),[0,0,0]),m=typeof mat==='function'?mat(i,0):mat;for(let j=0;j<N;j++){let a=rings[i][j],b=rings[i][(j+1)%N];let n=i===0?[-1,0,0]:[1,0,0];if(i===0)tri(m,c,b,a,[n,n,n]);else tri(m,c,a,b,[n,n,n])}}}}
function interp(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],span=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/span));function slope(j,k){if(j===0)return (rows[1][k]-rows[0][k])/(rows[1][0]-rows[0][0]);if(j===rows.length-1)return (rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]);let dl=(rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]),dr=(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);return dl*dr<=0?0:2*dl*dr/(dl+dr)}return a.map((v,k)=>k===0?x:Math.max(Math.min(v,b[k]),Math.min(Math.max(v,b[k]),(2*t*t*t-3*t*t+1)*v+(t*t*t-2*t*t+t)*span*slope(i,k)+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*span*slope(i+1,k))))}

const S=s.shoulder,B=s.ground,wy=s.r+.014,wr=s.r,archR=wr+.044,wc=[-s.wheelbase/2,s.wheelbase/2],isOpen=s.roof==='open';
const block=s.cargo||s.bed;const h0=s.hoodY;
const sport=s.body==='sedan-two-door'||isOpen;
const rows=[[-hl,hw*(block?.83:sport?.66:.72),S-(sport?.20:.17),h0-(sport?.24:.20),B+.16],[-hl*.975,hw*.90,S-.07,h0-.09,B+.06],[-hl*.92,hw*.955,S-.02,h0-.025,B],[-hl*.78,hw*.985,S,h0,B],[-hl*.55,hw*.995,S,h0+.015,B],[-hl*.29,hw*.985,S,S+.06,B],[0,hw*.985,S,S+.06,B],[hl*.35,hw*.995,S+.016,S+.07,B],[hl*.65,hw,S+.035,S+.075,B],[hl*.85,hw*.985,S+.025,S+.05,B],[hl*.96,hw*.94,S-.045,S-.02,B+.06],[hl,hw*(block?.90:.80),S-.13,S-.10,B+.15]];
const xs=[...new Set([...Array.from({length:121},(_,i)=>-hl+i*L/120),...rows.map(r=>r[0]),...wc.flatMap(x=>[x-archR,x+archR])])].sort((a,b)=>a-b);
function bodyRing(x){let [,w,sh,h,l]=interp(rows,x);let arch=l;for(let wx of wc){let dx=Math.abs(x-wx);if(dx<archR)arch=Math.max(arch,wy+Math.sqrt(Math.max(0,archR**2-dx**2)))}let y0=Math.min(sh-.025,arch),y1=Math.max(y0+.012,sh-.14);let basin=0;if(s.bed){basin=Math.min(1,Math.max(0,(x/hl-.37)*18),Math.max(0,(.95-x/hl)*20))*.29;}if(isOpen){basin=Math.min(1,Math.max(0,(x/hl+.46)*12),Math.max(0,(.54-x/hl)*12))*.29;}let half=[[x,h-basin,0],[x,h-.014-basin,w*.40],[x,sh+.018-basin*.90,w*.73],[x,sh,w*.96],[x,Math.max(y1,sh-.085),w],[x,y1,w*.995],[x,y0,w*.965],[x,y0-.018,w*.84],[x,l-.025,w*.54],[x,l-.025,0]];return half.concat(half.slice(1,-1).reverse().map(p=>[p[0],p[1],-p[2]]))}
loft(xs.map(bodyRing),(i,j)=>{let x=(xs[i]+xs[Math.min(i+1,xs.length-1)])/2/hl;return ((s.bed&&x>.43&&x<.90)||(isOpen&&x>-.36&&x<.45))&&(j<=1||j>=16)?'dark':'paint'},i=>[xs[i],B+.13,0]);
const cabin=s.profile.map(([x,w,b,t])=>[x*hl,w,b,t]);let cx=[];
function roofRing(x){let [,w,b,t]=interp(cabin,x),h=t-b;let upright=s.cargo||s.sliding||s.bed;let p=[[x,t,0],[x,t-.008,w*.55],[x,t-.025*h,w*(upright?.91:.80)],[x,t-.10*h,w*(upright?.99:.88)],[x,b+h*.66,w*.99],[x,b+h*.26,w*1.015],[x,b,w*1.025],[x,b,0]];return p.concat(p.slice(1,-1).reverse().map(a=>[a[0],a[1],-a[2]]))}
if(!isOpen){cx=[...new Set([...Array.from({length:83},(_,i)=>cabin[0][0]+i*(cabin.at(-1)[0]-cabin[0][0])/82),...cabin.map(r=>r[0]),...[-.47,-.29,-.05,.16,.37,.63,.77,.86].map(v=>v*hl).filter(x=>x>cabin[0][0]&&x<cabin.at(-1)[0])])].sort((a,b)=>a-b);loft(cx.map(roofRing),(i,j)=>{let x=(cx[i]+cx[Math.min(i+1,cx.length-1)])/2/hl;let side=j>=2&&j<=5||j>=8&&j<=11;let roof=j<=1||j>=12;let windshield=x<(s.cargo?-.45:s.bed?-.37:s.sliding?-.32:-.26);let back=x>(s.bed?.28:s.sliding?.81:.77);if(s.cargo&&x>-.12)return 'paint';if(windshield||back)return 'glass';if(side)return 'glass';if(roof)return s.roof==='glass'?'roof':'paint';return 'paint'},i=>[cx[i],S,0]);}
function tube(m,pts,r=.009,sides=7){for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1],d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);for(let j=0;j<sides;j++){let f=(p,k)=>p.map((x,l)=>x+r*(u[l]*Math.cos(k*2*Math.PI/sides)+v[l]*Math.sin(k*2*Math.PI/sides)));quad(m,f(a,j),f(a,j+1),f(b,j+1),f(b,j))}}}
function sideAt(x,y,s=1){let r=bodyRing(x).slice(0,10),z=0;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1])){let t=(y-a[1])/(b[1]-a[1]||1);z=Math.max(z,a[2]+t*(b[2]-a[2]))}}if(z===0)z=interp(rows,x)[1]*.96;return [x,y,s*(z+.009)]}

function cabinSide(x,y,side){if(!cabin.length||x<cabin[0][0]||x>cabin.at(-1)[0])return sideAt(x,y,side);let r=roofRing(x).slice(0,8),z=0;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1]))z=Math.max(z,a[2]+(y-a[1])/(b[1]-a[1]||1)*(b[2]-a[2]))}return z?[x,y,side*(z+.006)]:sideAt(x,y,side)}
function ellipsoid(m,c,r,segments=24,stacks=12){let rings=[];for(let i=0;i<=stacks;i++){let t=-Math.PI/2+Math.PI*i/stacks,r1=[];for(let j=0;j<segments;j++){let a=2*Math.PI*j/segments;r1.push([c[0]+r[0]*Math.sin(t),c[1]+r[1]*Math.cos(t)*Math.cos(a),c[2]+r[2]*Math.cos(t)*Math.sin(a)])}rings.push(r1)}loft(rings,m,()=>c,false)}

// Tires, rims and actual individual spokes, fitted per vehicle rather than scaled sedan wheels.
for(let wx of wc)for(let side of [-1,1]){let z=side*(hw-.09),scale=wr/.355;function wheelProfile(profile,m){let rings=profile.map(([dz,r])=>Array.from({length:48},(_,j)=>{let a=j*Math.PI*2/48;return [wx+r*scale*Math.cos(a),wy+r*scale*Math.sin(a),z+side*dz*scale]}));loft(rings,m,()=>[wx,wy,z],false)}wheelProfile([[-.15,.25],[-.14,.32],[-.10,.351],[.065,.355],[.108,.338],[.126,.30],[.126,.255]],'rubber');wheelProfile([[.128,.255],[.133,.258],[.145,.246],[.145,.228],[.13,.221]],'alloy');wheelProfile([[.095,.222],[.095,.001]],'dark');wheelProfile([[.112,.17],[.112,.001]],'chrome');let spokes=s.bed||s.cargo?6:s.body==='sedan-two-door'||isOpen?8:10;for(let j=0;j<spokes;j++){let a=j*Math.PI*2/spokes;let p=(r,da,zz)=>[wx+r*scale*Math.cos(a+da),wy+r*scale*Math.sin(a+da),z+side*zz*scale];quad('alloy',p(.045,-.31,.154),p(.231,-.075,.15),p(.237,.075,.15),p(.045,.31,.154))}wheelProfile([[.16,.052],[.165,.046],[.165,.001]],'alloy');}
for(let side of [-1,1]){
 const sx=x=>x*hl;
 // Tailored door positions and window pillars.
 let start=s.cargo?-.55:s.sliding?-.48:s.bed?-.45:-.43;let end=s.bed?.30:s.cargo?.78:s.sliding?.71:s.doors===2?.39:.61;
 let seams=s.doors===2?[start,end]:[start,(start+end)/2,end];
 for(let x0 of seams){let x=sx(x0),[,w,sh]=interp(rows,x);let ylow=Math.min(sh-.09,B+.035);let pts=[sideAt(x,sh-.015,side),sideAt(x-.012,sh*.82,side),sideAt(x+.015,Math.max(ylow,sh*.64),side),sideAt(x+.035,ylow,side)];tube('dark',pts,.0045);}
 for(let k=0;k<seams.length-1;k++){let x=sx(seams[k+1]-.10);tube('dark',[sideAt(x-.09,S-.082,side),sideAt(x+.09,S-.082,side)],.012)}
 if(!isOpen){let pillars=s.cargo?[-.40,-.10]:s.bed?[-.31,-.03,.27]:s.sliding?[-.30,.05,.40,.72]:s.doors===2?[-.24,.22]:[-.27,.06,.39,.70];for(let x0 of pillars){let x=sx(x0);if(x<=cabin[0][0]||x>=cabin.at(-1)[0])continue;let [,w,b,t]=interp(cabin,x);tube('dark',[cabinSide(x,b+.018,side),cabinSide(x,b+(t-b)*.55,side),cabinSide(x,t-.035,side)],s.cargo?.017:.014)}
 let trim=cx.filter(x=>x>cabin[0][0]+.10&&x<cabin.at(-1)[0]-.10&&(!s.cargo||x<-.10*hl));if(trim.length>1)tube('chrome',trim.map(x=>{let [,w,b]=interp(cabin,x);return [x,b+.014,side*(w*1.026)]}),.009);}
 let mx=sx(s.cargo?-.56:s.sliding?-.51:s.bed?-.43:-.38),my=S+.14;let mz=hw*1.035;tube('dark',[[mx,my-.03,side*hw*.78],[mx,my-.04,side*mz]],.025);ellipsoid('paint',[mx,my,side*mz],[.13,.055,.080],14,8);ellipsoid('glass',[mx+.118,my,side*mz],[.017,.043,.063],12,8);
 // Flush lights follow the upper corner of each body's front and rear.
 let ly=S-.08;let front=[[-hl*.994,ly-.038,side*hw*.46],[-hl*.974,ly+.015,side*hw*.70],[-hl*.932,ly+.052,side*hw*.87],[-hl*.885,ly+.076,side*hw*.94]];tube('dark',front,.031);tube('headlamp',front.map(p=>[p[0]-.008,p[1]+.009,p[2]]),.019);
 let tail=s.cargo?[[hl*.985,S+.58,side*hw*.89],[hl*.992,S+.32,side*hw*.91],[hl*.992,S-.02,side*hw*.91]]:[[hl*.995,S-.09,side*hw*.49],[hl*.978,S-.035,side*hw*.71],[hl*.945,S+.02,side*hw*.90]];tube('tail',tail,s.bed||s.cargo?.034:.026);
 for(let wx of wc){let pts=[];for(let i=0;i<=30;i++){let th=Math.PI*i/30,x=wx+archR*Math.cos(th),y=wy+archR*Math.sin(th);pts.push(sideAt(x,y,side))}tube('dark',pts,s.bed||s.body==='suv'?.018:.009)}
 if(s.sliding)tube('dark',[sideAt(sx(.02),S-.14,side),sideAt(sx(.72),S-.14,side)],.008);
 tube('dark',[sideAt(wc[0]+archR+.035,B+.03,side),sideAt(wc[1]-archR-.035,B+.03,side)],s.bed?.035:.018);
 if(s.bed)tube('dark',[[sx(.39),S+.028,side*hw*.90],[sx(.91),S+.028,side*hw*.90]],.017);
}
// Independent fascia details. Broad flat grille for utility vehicles, low intakes for sports bodies.
const grilleTall=s.bed||s.cargo||s.body==='suv';let gx=-hl-.007;
const gy0=grilleTall?B+.19:B+.13,gy1=grilleTall?S-.215:Math.min(S-.24,B+.27),gz=hw*(s.bed?.65:s.cargo?.60:s.body==='suv'?.55:.52);
if(gy1>gy0+.04){let gpts=[[gx,gy0,-gz*.86],[gx,gy0-.015,-gz*.65],[gx,gy0-.015,gz*.65],[gx,gy0,gz*.86],[gx,gy1-.025,gz],[gx,gy1,gz*.8],[gx,gy1,-gz*.8],[gx,gy1-.025,-gz]];let c=[gx,(gy0+gy1)/2,0];for(let i=0;i<gpts.length;i++)tri('dark',c,gpts[i],gpts[(i+1)%gpts.length],[[-1,0,0],[-1,0,0],[-1,0,0]]);tube(grilleTall?'chrome':'dark',[...gpts,gpts[0]],grilleTall?.011:.006);if(grilleTall)for(let i=1;i<4;i++){let y=gy0+(gy1-gy0)*i/4;tube('chrome',[[gx-.005,y,-gz*.78],[gx-.005,y,gz*.78]],.009)} }
if(s.body==='suv'||s.body==='wagon'){ // Raised roof rails on the practical body styles.
 for(let side of [-1,1]){let x0=-hl*.10,x1=hl*.63;let rail=[];for(let i=0;i<=14;i++){let x=x0+(x1-x0)*i/14,[,w,b,t]=interp(cabin,x);rail.push([x,t+.035,side*w*.64])}tube('dark',rail,.018);}
}
if(s.cargo){ // Upper sliding-door boundary, leaving the large printable cargo side panel uninterrupted.
 for(let side of [-1,1]){let x=hl*.60,[,w,b,t]=interp(cabin,x);tube('dark',[cabinSide(x,b+.015,side),cabinSide(x,b+(t-b)*.5,side),cabinSide(x,t-.055,side)],.0055);}
}
// Front fascia and rear bumper, each with its own size and position.
tube('dark',[[-hl*.994,B+.15,-hw*.63],[-hl*1.002,B+.13,-hw*.41],[-hl*1.002,B+.13,hw*.41],[-hl*.994,B+.15,hw*.63]],s.bed||s.cargo?.055:.035);
tube('dark',[[hl*.995,B+.14,-hw*.67],[hl*1.002,B+.13,-hw*.40],[hl*1.002,B+.13,hw*.40],[hl*.995,B+.14,hw*.67]],s.bed?.055:.029);
if(s.bed){ // Open cargo bed, molded dark floor between raised painted quarters.
 for(let i=0;i<10;i++){let z=-hw*.64+i*hw*1.28/9;tube('dark',[[hl*.46,S-.205,z],[hl*.88,S-.205,z]],.014)}
 tube('dark',[[hl*.96,S-.095,-hw*.72],[hl*.995,S-.12,0],[hl*.96,S-.095,hw*.72]],.012);
}
if(s.cargo){ // Tall split rear doors and large unglazed load panels.
 tube('dark',[[hl*.959,S+.10,0],[hl*.935,H-.24,0]],.007);
 for(let side of [-1,1]){tube('dark',[[hl*.98,S+.16,side*.12],[hl*.98,S+.16,side*.30]],.013);}
}
if(isOpen){ // True open cabin with separate windscreen and seats.
 const x0=-hl*.49,x1=-hl*.28,base=S+.045;
 for(let side of [-1,1])tube('dark',[[x0,base,side*hw*.77],[x1,H-.065,side*hw*.64]],.018);
 quad('glass',[x0,base,-hw*.77],[x0,base,hw*.77],[x1,H-.065,hw*.64],[x1,H-.065,-hw*.64]);tube('chrome',[[x1,H-.065,-hw*.64],[x1,H-.045,0],[x1,H-.065,hw*.64]],.017);
 for(let side of [-1,1]){ellipsoid('dark',[hl*.10,S-.05,side*hw*.34],[.30,.085,.23],16,10);ellipsoid('dark',[hl*.25,S+.13,side*hw*.34],[.10,.28,.23],16,12);ellipsoid('dark',[hl*.26,S+.40,side*hw*.34],[.085,.11,.11],14,8);}
}
return {id:s.id,name:s.name,body:s.body,units:'m',length:L,width:W,height:H,wheelbase:s.wheelbase,hood:s.hood,hoodDepth:s.hoodDepth,materials,meshes};}

const api={createSedan,createVehicle,specifications,materials};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GX3DModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
