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
const cx=[...new Set([...Array.from({length:100},(_,i)=>-1.28+i*2.92/99),-.98,-.84,-.62,-.54,.03,.14,.91,1.10,1.24,1.40])].sort((a,b)=>a-b);
const roofRing=x=>{let [,w,b,t]=interp(cabin,x);let h=t-b;let p=[[x,t,0],[x,t-.008,w*.53],[x,t-.045*h,w*.79],[x,t-.12*h,w*.87],[x,b+h*.62,w*.95],[x,b+h*.24,w],[x,b,w*1.02],[x,b,0]];return p.concat(p.slice(1,-1).reverse().map(a=>[a[0],a[1],-a[2]]))};
loft(cx.map(roofRing),(i,j)=>{let x=(cx[i]+cx[i+1])/2;let side=j>=3&&j<=4||j>=9&&j<=10;let top=j<=1||j>=12;if(side){if(x<-.84||x>1.10)return 'paint';if(x>.03&&x<.14)return 'dark';return 'glass'}if(top&&(x<-.62||x>1.24))return 'glass';return 'paint'},i=>[cx[i],.91,0]);
// Tube builder for panel seams, brightwork, pillars and subtle trim.
function tube(m,pts,r=.009,sides=7){for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1],d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);for(let j=0;j<sides;j++){let f=(p,k)=>p.map((x,l)=>x+r*(u[l]*Math.cos(k*2*Math.PI/sides)+v[l]*Math.sin(k*2*Math.PI/sides)));quad(m,f(a,j),f(a,j+1),f(b,j+1),f(b,j))}}}
function sideAt(x,y,s=1){let r=bodyRing(x).slice(0,10),z=0;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1])){let t=(y-a[1])/(b[1]-a[1]||1);z=Math.max(z,a[2]+t*(b[2]-a[2]))}}if(z===0)z=interp(rows,x)[1]*.96;return [x,y,s*(z+.009)]}
for(let s of [-1,1]){tube('chrome',cx.filter(x=>x>-.99&&x<1.45).map(x=>{let [,w,b]=interp(cabin,x);return [x,b+.008,s*w*1.027]}),.012);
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
 {id:'generic-coupe-v1',body:'sedan-two-door',name:'Original sport coupe',length:4.48,width:1.86,height:1.37,wheelbase:2.68,r:.335,ground:.19,shoulder:.79,hoodY:.82,hood:[-1.66,0],hoodDepth:.98,roof:'paint',doors:2,profile:[[-.56,.75,.79,.83],[-.39,.75,.81,1.08],[-.18,.67,.82,1.30],[.06,.64,.83,1.36],[.32,.69,.85,1.28],[.56,.75,.88,1.08],[.70,.75,.88,.92]]},
 {id:'generic-suv-v1',body:'suv',name:'Original midsize SUV',length:4.82,width:1.99,height:1.79,wheelbase:2.86,r:.39,ground:.31,shoulder:1.09,hoodY:1.14,hood:[-1.80,0],hoodDepth:.95,roof:'paint',doors:4,profile:[[-.55,.80,1.08,1.14],[-.35,.83,1.09,1.57],[-.18,.82,1.10,1.75],[.38,.84,1.10,1.77],[.69,.85,1.10,1.70],[.86,.82,1.10,1.43],[.92,.80,1.10,1.14]]},
 {id:'generic-truck-v1',body:'truck',name:'Original crew-cab pickup',length:5.55,width:2.12,height:1.94,wheelbase:3.48,r:.415,ground:.34,shoulder:1.17,hoodY:1.22,hood:[-2.08,0],hoodDepth:1.13,roof:'paint',doors:4,bed:true,profile:[[-.60,.87,1.16,1.23],[-.40,.90,1.17,1.83],[-.26,.91,1.17,1.92],[.12,.92,1.17,1.92],[.31,.91,1.17,1.84],[.36,.89,1.17,1.22]]},
 {id:'generic-truck-regular-v1',body:'truck-two-door',name:'Original regular-cab pickup',length:5.38,width:2.10,height:1.92,wheelbase:3.36,r:.415,ground:.34,shoulder:1.17,hoodY:1.22,hood:[-2.02,0],hoodDepth:1.10,roof:'paint',doors:2,bed:true,bedStart:.01,profile:[[-.60,.87,1.16,1.23],[-.40,.90,1.17,1.81],[-.26,.91,1.17,1.90],[-.04,.91,1.17,1.89],[.015,.89,1.17,1.83],[.045,.87,1.17,1.23]]},
 {id:'generic-minivan-v1',body:'minivan',name:'Original passenger minivan',length:5.12,width:1.98,height:1.86,wheelbase:3.08,r:.355,ground:.24,shoulder:1.03,hoodY:1.07,hood:[-2.03,0],hoodDepth:.75,roof:'paint',doors:4,sliding:true,profile:[[-.68,.83,1.01,1.10],[-.47,.91,1.02,1.48],[-.28,.94,1.03,1.80],[.22,.95,1.03,1.85],[.68,.94,1.04,1.82],[.88,.91,1.03,1.72],[.96,.87,1.00,1.59],[.985,.82,.98,1.59]]},
 {id:'generic-cargo-van-v1',body:'cargo-van',name:'Original high-roof cargo van',length:5.55,width:2.08,height:2.54,wheelbase:3.50,r:.37,ground:.29,shoulder:1.16,hoodY:1.23,hood:[-2.32,0],hoodDepth:.59,roof:'paint',doors:4,cargo:true,sliding:true,profile:[[-.74,.89,1.14,1.28],[-.56,.97,1.14,1.93],[-.40,.99,1.14,2.43],[.0,1.005,1.14,2.51],[.70,1.005,1.15,2.51],[.88,.99,1.14,2.47],[.96,.95,1.12,2.39],[.99,.90,1.08,2.29]]},
 {id:'generic-wagon-v1',body:'wagon',name:'Original sport wagon',length:4.83,width:1.90,height:1.53,wheelbase:2.86,r:.345,ground:.21,shoulder:.88,hoodY:.93,hood:[-1.82,0],hoodDepth:.94,roof:'paint',doors:4,profile:[[-.56,.73,.88,.93],[-.37,.74,.89,1.22],[-.17,.72,.90,1.47],[.38,.77,.90,1.51],[.68,.77,.91,1.47],[.86,.76,.93,1.31],[.93,.73,.93,.98]]},
 {id:'generic-convertible-v1',body:'convertible',name:'Original open-top roadster',length:4.35,width:1.83,height:1.31,wheelbase:2.54,r:.335,ground:.18,shoulder:.78,hoodY:.85,hood:[-1.66,0],hoodDepth:1.04,roof:'open',doors:2,profile:[]},
 // Original independently constructed, badge-free visual reference. Nominal dimensions from public specifications.
 {id:'tesla-model3-2017-2023-v1',body:'sedan',make:'Tesla',generation:'2017–2023',branding:'badge-free',name:'Tesla Model 3 · 2017–2023',oemReference:'model3-original',length:4.695,width:1.85,height:1.445,wheelbase:2.875,axleOffset:-.0685,track:1.58,r:.338,ground:.14,shoulder:.84,hoodY:.82,hood:[-1.76,0],hoodDepth:.91,roof:'panoramic',doors:4,profile:[[-.54,.707,.859,.862],[-.48,.73,.864,.936],[-.40,.72,.870,1.090],[-.30,.687,.88,1.263],[-.19,.656,.89,1.385],[-.045,.648,.90,1.439],[.075,.651,.906,1.445],[.18,.663,.913,1.427],[.33,.690,.923,1.364],[.46,.716,.934,1.275],[.58,.733,.94,1.157],[.70,.723,.943,1.023],[.77,.685,.943,.945]]}
];
for(const s of specifications)if(s.make&&s.branding!=='badge-free')throw Error('Model-specific assets require explicit badge-free metadata: '+s.id);
const registry=new Map(specifications.map(s=>[s.id,s]));
/* GX3D_BAKED_MODEL3_START */
const bakedModel3=null;
/* GX3D_BAKED_MODEL3_END */
// Offline material-separated mesh import: retain canonical IDs and world-space decal mapping.
function decodeFloat32(text){let bytes;if(typeof Buffer!=='undefined')bytes=Uint8Array.from(Buffer.from(text,'base64'));else bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));if(bytes.length%4)throw Error('Invalid baked mesh buffer');return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);}
function importedModel3(s){const meshes={};for(const [role,packed] of Object.entries(bakedModel3)){if(!Object.hasOwn(materials,role))throw Error('Unsupported material role: '+role);meshes[role]={positions:decodeFloat32(packed.positions),normals:decodeFloat32(packed.normals),uv:decodeFloat32(packed.uv)};let m=meshes[role];if(m.positions.length%9||m.positions.length!==m.normals.length||m.uv.length!==m.positions.length/3*2)throw Error('Invalid baked mesh');}return {id:s.id,name:s.name,body:s.body,make:s.make,generation:s.generation,branding:s.branding,units:'m',length:s.length,width:s.width,height:s.height,wheelbase:s.wheelbase,hood:s.hood,hoodDepth:s.hoodDepth,materials:{...materials,glass:[.105,.15,.185],roof:[.060,.083,.105],headlamp:[.40,.44,.48],alloy:[.38,.40,.42]},meshes};}
function createVehicle(id){const s=registry.get(id);if(!s)throw Error('Unknown 3D vehicle: '+id);if(s.id==='generic-sedan-v1')return createSedan();if(s.oemReference==='model3-original'&&bakedModel3)return importedModel3(s);if(s.oemReference==='model3-original')return createSurfaceModel3(s);return createBody(s);}
function createBody(s){const L=s.length,W=s.width,H=s.height,hw=W/2,hl=L/2;
const meshes={};function mesh(m){return meshes[m]||(meshes[m]={positions:[],normals:[],uv:[]})}function tri(m,a,b,c,ns){let q=mesh(m),raw=cross(sub(b,a),sub(c,a));if(Math.hypot(...raw)<1e-10)return;let n=unit(raw);[a,b,c].forEach((v,i)=>{let nn=ns?ns[i]:n;if(s.oemReference==='model3-original'&&Math.hypot(...nn)<.9)nn=n;q.positions.push(...v);q.normals.push(...nn);let axis=Math.abs(nn[1])>Math.max(Math.abs(nn[0]),Math.abs(nn[2]))?1:Math.abs(nn[2])>Math.abs(nn[0])?2:0; q.uv.push(axis===0?(v[2]+hw)/W:(v[0]+hl)/L,axis===1?(v[2]+hw)/W:v[1]/H);})}function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,a,c,d)}
// Smoothly tessellated ring loft. Orient normals outward relative to section center.
function loft(rings,mat,center,closed=true){let R=rings.length,N=rings[0].length;const normals=rings.map((r,i)=>r.map((p,j)=>{let a=rings[Math.max(i-1,0)][j],b=rings[Math.min(i+1,R-1)][j],c=r[(j+N-1)%N],d=r[(j+1)%N];let n=unit(cross(sub(b,a),sub(d,c)));let out=sub(p,center(i,j));if(dot(n,out)<0)n=n.map(v=>-v);return n}));for(let i=0;i<R-1;i++)for(let j=0;j<N;j++){let k=(j+1)%N,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][k],d=rings[i][k],na=normals[i][j],nb=normals[i+1][j],nc=normals[i+1][k],nd=normals[i][k],m=typeof mat==='function'?mat(i,j):mat;if(dot(cross(sub(b,a),sub(c,a)),na)<0){tri(m,a,c,b,[na,nc,nb]);tri(m,a,d,c,[na,nd,nc])}else{tri(m,a,b,c,[na,nb,nc]);tri(m,a,c,d,[na,nc,nd])}}
if(closed){for(let i of [0,R-1]){let c=rings[i].reduce((s,p)=>s.map((v,j)=>v+p[j]/N),[0,0,0]),m=typeof mat==='function'?mat(i,0):mat;for(let j=0;j<N;j++){let a=rings[i][j],b=rings[i][(j+1)%N];let n=i===0?[-1,0,0]:[1,0,0];if(i===0)tri(m,c,b,a,[n,n,n]);else tri(m,c,a,b,[n,n,n])}}}}
function interp(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],span=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/span));function slope(j,k){if(j===0)return (rows[1][k]-rows[0][k])/(rows[1][0]-rows[0][0]);if(j===rows.length-1)return (rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]);let dl=(rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]),dr=(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);return dl*dr<=0?0:2*dl*dr/(dl+dr)}return a.map((v,k)=>k===0?x:Math.max(Math.min(v,b[k]),Math.min(Math.max(v,b[k]),(2*t*t*t-3*t*t+1)*v+(t*t*t-2*t*t+t)*span*slope(i,k)+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*span*slope(i+1,k))))}

const S=s.shoulder,B=s.ground,wy=s.r+.014,wr=s.r,archR=wr+.044,wc=[-s.wheelbase/2+(s.axleOffset||0),s.wheelbase/2+(s.axleOffset||0)],isOpen=s.roof==='open';
const block=s.cargo||s.bed;const h0=s.hoodY,bedStart=s.bedStart??.37;
const sport=s.body==='sedan-two-door'||isOpen;
const tesla=s.oemReference==='model3-original';
const rows=tesla?[[-hl,.014,.474,.477,.473],[-2.346,.18,.535,.555,.365],[-2.335,.35,.590,.619,.265],[-2.31,.52,.622,.655,.207],[-2.265,.685,.663,.695,.176],[-2.19,.79,.706,.733,.163],[-2.06,.861,.754,.774,.148],[-1.88,.901,.793,.803,.143],[-1.62,.923,.825,.833,.143],[-1.43,.925,.842,.851,.143],[-1.18,.914,.844,.864,.148],[-.78,.902,.849,.872,.161],[-.15,.887,.853,.890,.161],[.47,.902,.866,.907,.159],[.97,.922,.885,.925,.149],[1.37,.925,.899,.939,.145],[1.74,.919,.910,.946,.147],[1.99,.887,.897,.935,.161],[2.14,.835,.865,.908,.180],[2.24,.751,.835,.876,.208],[2.30,.60,.804,.848,.247],[2.33,.42,.765,.815,.317],[2.343,.20,.716,.77,.401],[hl,.014,.59,.59,.588]]:[[-hl,hw*(block?.83:sport?.66:.72),S-(sport?.20:.17),h0-(sport?.24:.20),B+.16],[-hl*.975,hw*.90,S-.07,h0-.09,B+.06],[-hl*.92,hw*.955,S-.02,h0-.025,B],[-hl*.78,hw*.985,S,h0,B],[-hl*.55,hw*.995,S,h0+.015,B],[-hl*.29,hw*.985,S,S+.06,B],[0,hw*.985,S,S+.06,B],[hl*.35,hw*.995,S+.016,S+.07,B],[hl*.65,hw,S+.035,S+.075,B],[hl*.85,hw*.985,S+.025,S+.05,B],[hl*.96,hw*.94,S-.045,S-.02,B+.06],[hl,hw*(block?.90:.80),S-.13,S-.10,B+.15]];
const xs=[...new Set([...Array.from({length:tesla?201:121},(_,i)=>-hl+i*L/(tesla?200:120)),...rows.map(r=>r[0]),...wc.flatMap(x=>[x-archR,x+archR])])].sort((a,b)=>a-b);
function bodyRing(x){let [,w,sh,h,l]=interp(rows,x);let arch=l;for(let wx of wc){let dx=Math.abs(x-wx);if(dx<archR)arch=Math.max(arch,wy+Math.sqrt(Math.max(0,archR**2-dx**2)))}let y0=Math.min(sh-.025,arch),y1=Math.max(y0+.012,sh-.14);let basin=0;if(s.bed){basin=Math.min(1,Math.max(0,(x/hl-bedStart)*18),Math.max(0,(.95-x/hl)*20))*.29;}if(isOpen){basin=Math.min(1,Math.max(0,(x/hl+.46)*12),Math.max(0,(.54-x/hl)*12))*.29;}if(s.cargo&&x/hl>-.58){h=sh+.025;}if(tesla){let gap=Math.max(0,arch-l),wheel=Math.min(1,gap/.18);let outer=w;let y0=Math.min(sh-.040,arch);let sideY=y0+(sh-y0)*.48;let rocker=outer*(.875+.09*wheel);let half=[[x,h,0],[x,h-.004,outer*.40],[x,h-.018,outer*.72],[x,sh,outer*.91],[x,sh-.057,outer],[x,sideY,outer*(.965+.025*wheel)],[x,y0,rocker],[x,y0-.018,outer*(.84+.065*wheel)],[x,l-.008,outer*.55],[x,l-.008,0]];let t=Math.max(0,Math.min(1,(Math.abs(x)-1.91)/.30));t=t*t*(3-2*t);if(t>0){let mid=(h+l-.008)/2,ry=(h-l+.008)/2;half=half.map((p,j)=>{let a=Math.PI*j/9,c=Math.cos(a),si=Math.sin(a),yy=mid+ry*Math.sign(c)*Math.pow(Math.abs(c),.76),zz=outer*Math.pow(Math.max(0,si),.64);return [x,p[1]*(1-t)+yy*t,p[2]*(1-t)+zz*t]})}return half.concat(half.slice(1,-1).reverse().map(p=>[p[0],p[1],-p[2]]))}let half=[[x,h-basin,0],[x,h-.014-basin,w*.40],[x,sh+.018-basin*.90,w*.73],[x,sh,w*.96],[x,Math.max(y1,sh-.085),w],[x,y1,w*.995],[x,y0,w*.965],[x,y0-.018,w*.84],[x,l-.025,w*.54],[x,l-.025,0]];return half.concat(half.slice(1,-1).reverse().map(p=>[p[0],p[1],-p[2]]))}
// Shape-preserving cross-section interpolation. Unlike interpolated normals alone, this adds real curvature.
const refine=4;
function ringPoint(r,j){let i=Math.floor(j),f=j-i,N=r.length;let a=r[(i+N)%N],b=r[(i+1+N)%N],prev=r[(i-1+N)%N],next=r[(i+2+N)%N];return a.map((v,k)=>{let d=b[k]-v,dl=v-prev[k],dr=next[k]-b[k],m0=dl*d>0?2*dl*d/(dl+d):0,m1=dr*d>0?2*dr*d/(dr+d):0;return (2*f*f*f-3*f*f+1)*v+(f*f*f-2*f*f+f)*m0+(-2*f*f*f+3*f*f)*b[k]+(f*f*f-f*f)*m1})}
function refined(r){return Array.from({length:r.length*refine},(_,i)=>ringPoint(r,i/refine))}
loft(xs.map(x=>tesla?refined(bodyRing(x)):bodyRing(x)),(i,j)=>{let x=(xs[i]+xs[Math.min(i+1,xs.length-1)])/2/hl;return ((s.bed&&x>bedStart+.06&&x<.90)||(isOpen&&x>-.36&&x<.45))&&(j<=1||j>=16)?'dark':'paint'},i=>{if(tesla){let r=bodyRing(xs[i]);return [xs[i],(Math.max(...r.map(p=>p[1]))+Math.min(...r.map(p=>p[1])))/2,0]}return [xs[i],B+.13,0]});
const cabin=s.profile.map(([x,w,b,t])=>[x*hl,w,b,t]);let cx=[];
function roofRing(x){let [,w,b,t]=interp(cabin,x),h=t-b;let upright=s.cargo||s.sliding||s.bed;if(tesla){let p=[[x,t,0],[x,t-.022*h,w*.49],[x,t-.075*h,w*.73],[x,t-.19*h,w*.87],[x,b+h*.56,w*.96],[x,b+h*.12,w],[x,b,w*1.012],[x,b,0]];return p.concat(p.slice(1,-1).reverse().map(a=>[a[0],a[1],-a[2]]))}let p=[[x,t,0],[x,t-.008,w*.55],[x,t-.025*h,w*(upright?.91:.80)],[x,t-.10*h,w*(upright?.99:.88)],[x,b+h*.66,w*.99],[x,b+h*.26,w*1.015],[x,b,w*1.025],[x,b,0]];return p.concat(p.slice(1,-1).reverse().map(a=>[a[0],a[1],-a[2]]))}
// Structural window regions built into the cabin mesh, not floating black tubes.
const windowLayout=tesla?{a:-.438,b:.075,c:.66,back:.38,d:[.54]}:s.cargo?{a:-.53,b:-.19,c:-.12,back:2}:s.sliding?{a:-.43,b:-.13,c:.84,back:2,d:[.28,.57]}:s.bed?{a:-.37,b:s.doors===2?-.005:-.055,c:s.doors===2?.015:.28,back:s.doors===2?.014:.28}:s.body==='sedan-two-door'?{a:-.38,b:.15,c:.52,back:.43}:s.body==='wagon'||s.body==='suv'?{a:-.36,b:.04,c:.77,back:.77,d:[.43]}:{a:-.36,b:.04,c:.59,back:.60};
if(!isOpen){let q=windowLayout;let cuts=[q.a,q.b-.025,q.b+.025,q.c-.055,q.c,q.back,...(q.d||[]).flatMap(v=>[v-.025,v+.025]),q.a+.045,...(tesla?[-.22,-.18,.17,.20,.45,.48]:[])];cx=[...new Set([...Array.from({length:105},(_,i)=>cabin[0][0]+i*(cabin.at(-1)[0]-cabin[0][0])/104),...cabin.map(r=>r[0]),...cuts.map(v=>v*hl).filter(x=>x>cabin[0][0]&&x<cabin.at(-1)[0])])].sort((a,b)=>a-b);loft(cx.map(x=>tesla?refined(roofRing(x)):roofRing(x)),(i,j)=>{if(tesla)j=(j+.5)/refine;let x=(cx[i]+cx[Math.min(i+1,cx.length-1)])/2/hl;let side=tesla?(j>=3&&j<5||j>=9&&j<11):j===3||j===4||j===9||j===10;let top=tesla?(j<2.65||j>=11.35):j<=1||j>=12;let windshield=x<q.a+.045;let back=x>q.back;if(tesla){if(side){if(x<q.a||x>q.c)return 'paint';if(Math.abs(x-q.b)<.020||(q.d||[]).some(v=>Math.abs(x-v)<.016))return 'dark';return 'glass'}if(top){if(x<-.22||x>.48)return 'glass';if(x>-.18&&x<.17||x>.20&&x<.45)return 'roof';return 'dark'}return 'paint'}if(s.cargo&&x>q.c)return 'paint';if(side){if(x<q.a||x>q.c)return 'paint';if(Math.abs(x-q.b)<.025||(q.d||[]).some(v=>Math.abs(x-v)<.025))return 'dark';return 'glass'}if(top&&(windshield||back)&&!s.cargo&&!s.sliding)return 'glass';if(top&&windshield)return 'glass';return 'paint'},i=>[cx[i],S,0]);}

function tube(m,pts,r=.009,sides=7){for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1],d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);for(let j=0;j<sides;j++){let f=(p,k)=>p.map((x,l)=>x+r*(u[l]*Math.cos(k*2*Math.PI/sides)+v[l]*Math.sin(k*2*Math.PI/sides)));quad(m,f(a,j),f(a,j+1),f(b,j+1),f(b,j))}}}
function sideAt(x,y,s=1){let r=bodyRing(x).slice(0,10),z=0;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1])){let t=(y-a[1])/(b[1]-a[1]||1);z=Math.max(z,a[2]+t*(b[2]-a[2]))}}if(z===0)z=interp(rows,x)[1]*.96;return [x,y,s*(z+.009)]}

function cabinSide(x,y,side){if(!cabin.length||x<cabin[0][0]||x>cabin.at(-1)[0])return sideAt(x,y,side);let r=roofRing(x).slice(0,8),z=0;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1]))z=Math.max(z,a[2]+(y-a[1])/(b[1]-a[1]||1)*(b[2]-a[2]))}return z?[x,y,side*(z+.006)]:sideAt(x,y,side)}
function ellipsoid(m,c,r,segments=24,stacks=12){let rings=[];for(let i=0;i<=stacks;i++){let t=-Math.PI/2+Math.PI*i/stacks,r1=[];for(let j=0;j<segments;j++){let a=2*Math.PI*j/segments;r1.push([c[0]+r[0]*Math.sin(t),c[1]+r[1]*Math.cos(t)*Math.cos(a),c[2]+r[2]*Math.cos(t)*Math.sin(a)])}rings.push(r1)}loft(rings,m,()=>c,false)}

// Tires, rims and actual individual spokes, fitted per vehicle rather than scaled sedan wheels.
for(let wx of wc)for(let side of [-1,1]){let z=side*(s.track?s.track/2:hw-.09),scale=wr/.355;function wheelProfile(profile,m){let rings=profile.map(([dz,r])=>Array.from({length:tesla?80:48},(_,j)=>{let a=j*Math.PI*2/(tesla?80:48);return [wx+r*scale*Math.cos(a),wy+r*scale*Math.sin(a),z+side*dz*scale]}));loft(rings,m,()=>[wx,wy,z],false)}wheelProfile([[-.15,.25],[-.14,.32],[-.10,.351],[.065,.355],[.108,.338],[.126,.30],[.126,.255]],'rubber');wheelProfile([[.128,.255],[.133,.258],[.145,.246],[.145,.228],[.13,.221]],'alloy');wheelProfile([[.095,.222],[.095,.001]],'dark');wheelProfile([[.112,.17],[.112,.001]],tesla?'alloy':'chrome');if(tesla){wheelProfile([[.130,.248],[.143,.246],[.145,.237]],'chrome');wheelProfile([[.159,.071],[.164,.066],[.165,.001]],'dark');}let spokes=tesla?10:s.bed||s.cargo?6:s.body==='sedan-two-door'||isOpen?8:10;for(let j=0;j<spokes;j++){let a=j*Math.PI*2/spokes;let p=(r,da,zz)=>[wx+r*scale*Math.cos(a+da),wy+r*scale*Math.sin(a+da),z+side*zz*scale];if(tesla){let pts=[p(.055,-.23,.158),p(.14,-.12,.163),p(.231,-.16,.148),p(.238,-.075,.149),p(.15,.055,.163),p(.055,.23,.158)];for(let k=1;k<pts.length-1;k++)tri('alloy',pts[0],pts[k],pts[k+1]);quad('chrome',p(.067,-.18,.160),p(.14,-.085,.165),p(.231,-.145,.150),p(.227,-.105,.151));}else quad('alloy',p(.045,-.31,.154),p(.231,-.075,.15),p(.237,.075,.15),p(.045,.31,.154))}wheelProfile([[.16,.052],[.165,.046],[.165,.001]],'alloy');}
for(let side of [-1,1]){
 const sx=x=>x*hl;
 // Tailored door positions and window pillars.
 let start=tesla?-.43:s.cargo?-.55:s.sliding?-.48:s.bed?-.45:-.43;let end=tesla?.56:s.bed?(s.doors===2?.025:.30):s.cargo?.78:s.sliding?.71:s.doors===2?.39:.61;
 let seams=tesla?[start,-.015,end]:s.doors===2?[start,end]:[start,(start+end)/2,end];
 for(let x0 of seams){if(tesla)continue;let x=sx(x0),[,w,sh]=interp(rows,x);let ylow=Math.min(sh-.09,B+.035);let pts=[sideAt(x,sh-.015,side),sideAt(x-.012,sh*.82,side),sideAt(x+.015,Math.max(ylow,sh*.64),side),sideAt(x+.035,ylow,side)];tube('dark',pts,.0045);}
 for(let k=0;k<seams.length-1;k++){if(tesla)continue;let x=sx(seams[k+1]-.10);tube('dark',[sideAt(x-.09,S-.082,side),sideAt(x+.09,S-.082,side)],.012)}
 if(!isOpen){let trim=cx.filter(x=>x>windowLayout.a*hl&&x<windowLayout.c*hl);if(trim.length>1)tube('dark',trim.map(x=>{let [,w,b,t]=interp(cabin,x);return cabinSide(x,b+(t-b)*(tesla?.13:.26),side)}),tesla?.005:.009);
 // Paint-side window borders are integral, with dark seals along glass beltline.
 if(s.cargo||s.sliding){let doorX=s.cargo?-.13:-.12;let rearX=s.cargo?.78:.74;for(let v of [doorX,rearX]){let x=sx(v),[,w,b,t]=interp(cabin,x);let points=[];for(let k=0;k<=12;k++)points.push(cabinSide(x,b+.03+(t-b-.13)*k/12,side));tube('dark',points,.0055)}let x0=sx(doorX+.03),x1=sx(rearX-.03);let pts=[];for(let k=0;k<=24;k++){let x=x0+(x1-x0)*k/24,[,w,b,t]=interp(cabin,x);pts.push(cabinSide(x,s.cargo?t-.15:b+(t-b)*.20,side))}tube('dark',pts,.006);}}

 let mx=sx(tesla?-.39:s.cargo?-.56:s.sliding?-.51:s.bed?-.43:-.38),my=tesla?.99:S+.14;let mz=hw*(tesla?1.02:1.035);tube('dark',[[mx,my-.03,side*hw*.78],[mx,my-.04,side*mz]],tesla?.016:.025);ellipsoid('paint',[mx,my,side*mz],tesla?[.123,.044,.091]:[.13,.055,.080],tesla?24:14,tesla?12:8);ellipsoid('glass',[mx+.118,my,side*mz],[.017,.043,.063],12,8);
 // Flush lights follow the upper corner of each body's front and rear.
 if(!tesla){let ly=S-.08;let front=[[-hl*.994,ly-.038,side*hw*.46],[-hl*.974,ly+.015,side*hw*.70],[-hl*.932,ly+.052,side*hw*.87],[-hl*.885,ly+.076,side*hw*.94]];tube('dark',front,.031);tube('headlamp',front.map(p=>[p[0]-.008,p[1]+.009,p[2]]),.019);
 if(s.cargo||s.sliding){let x=hl*(s.cargo?.972:.955),[,w,b,t]=interp(cabin,x),pts=[];let bottom=b+.09,top=Math.min(t-.11,b+(s.cargo?.83:.52));for(let k=0;k<=14;k++){let y=bottom+(top-bottom)*k/14;pts.push(cabinSide(x,y,side))}tube('dark',pts,.038);tube('tail',pts.map(p=>[p[0]+.003,p[1],p[2]+side*.013]),.027);

 }else{let tail=[[hl*.995,S-.09,side*hw*.49],[hl*.978,S-.035,side*hw*.71],[hl*.945,S+.02,side*hw*.90]];tube('tail',tail,s.bed?.034:.026);}}

 for(let wx of wc){if(tesla)continue;let pts=[];for(let i=0;i<=30;i++){let th=Math.PI*i/30,x=wx+archR*Math.cos(th),y=wy+archR*Math.sin(th);pts.push(sideAt(x,y,side))}tube('dark',pts,s.bed||s.body==='suv'?.018:.009)}
 if(s.sliding)tube('dark',[sideAt(sx(.02),S-.14,side),sideAt(sx(.72),S-.14,side)],.008);
 if(!tesla)tube('dark',[sideAt(wc[0]+archR+.035,B+.03,side),sideAt(wc[1]-archR-.035,B+.03,side)],s.bed?.035:.018);
 if(s.bed)tube('dark',[[sx(bedStart+.02),S+.028,side*hw*.90],[sx(.91),S+.028,side*hw*.90]],.017);
}
// Independent fascia details. Broad flat grille for utility vehicles, low intakes for sports bodies.
const grilleTall=s.bed||s.cargo||s.body==='suv';let gx=-hl-.007;
const gy0=grilleTall?B+.19:B+.13,gy1=grilleTall?S-.215:Math.min(S-.24,B+.27),gz=hw*(s.bed?.65:s.cargo?.60:s.body==='suv'?.55:.52);
if(!tesla&&gy1>gy0+.04){let gpts=[[gx,gy0,-gz*.86],[gx,gy0-.015,-gz*.65],[gx,gy0-.015,gz*.65],[gx,gy0,gz*.86],[gx,gy1-.025,gz],[gx,gy1,gz*.8],[gx,gy1,-gz*.8],[gx,gy1-.025,-gz]];let c=[gx,(gy0+gy1)/2,0];for(let i=0;i<gpts.length;i++)tri('dark',c,gpts[i],gpts[(i+1)%gpts.length],[[-1,0,0],[-1,0,0],[-1,0,0]]);tube(grilleTall?'chrome':'dark',[...gpts,gpts[0]],grilleTall?.011:.006);if(grilleTall)for(let i=1;i<4;i++){let y=gy0+(gy1-gy0)*i/4;tube('chrome',[[gx-.005,y,-gz*.78],[gx-.005,y,gz*.78]],.009)} }
if(s.body==='suv'||s.body==='wagon'){ // Raised roof rails on the practical body styles.
 for(let side of [-1,1]){let x0=-hl*.10,x1=hl*.63;let rail=[];for(let i=0;i<=14;i++){let x=x0+(x1-x0)*i/14,[,w,b,t]=interp(cabin,x);rail.push([x,t+.035,side*w*.64])}tube('dark',rail,.018);}
}
// Front fascia and rear bumper, each with its own size and position.
if(!tesla)tube('dark',[[-hl*.994,B+.15,-hw*.63],[-hl*1.002,B+.13,-hw*.41],[-hl*1.002,B+.13,hw*.41],[-hl*.994,B+.15,hw*.63]],s.bed||s.cargo?.055:.035);
if(!tesla)tube('dark',[[hl*.995,B+.14,-hw*.67],[hl*1.002,B+.13,-hw*.40],[hl*1.002,B+.13,hw*.40],[hl*.995,B+.14,hw*.67]],s.bed?.055:.029);
if(s.bed){ // Open cargo bed, molded dark floor between raised painted quarters.
 for(let i=0;i<10;i++){let z=-hw*.64+i*hw*1.28/9;tube('dark',[[hl*(bedStart+.09),S-.205,z],[hl*.88,S-.205,z]],.014)}
 tube('dark',[[hl*.96,S-.095,-hw*.72],[hl*.995,S-.12,0],[hl*.96,S-.095,hw*.72]],.012);
}
if(s.cargo||s.sliding){ // Flush rear door or hatch details on the loft's actual end cap.
 let [x,w,b,t]=cabin.at(-1);x+=.007;
 if(s.cargo){tube('dark',[[x,b+.055,0],[x,t-.055,0]],.0055);tube('dark',[[hl+.004,B+.20,0],[hl+.004,S-.16,0]],.005); for(let side of [-1,1]){tube('dark',[[x,b+.24,side*.08],[x,b+.24,side*.25]],.012);tube('dark',[[x,b+.15,side*w*.79],[x,t-.15,side*w*.79]],.004);}}
 else {let z=w*.79,bot=b+.105,top=t-.065;quad('glass',[x,bot,-z],[x,bot,z],[x,top,z*.86],[x,top,-z*.86]);tube('dark',[[x+.002,bot-.045,-z],[x+.002,bot-.045,z]],.009);tube('dark',[[x+.002,b+.055,-.13],[x+.002,b+.055,.13]],.012);}
}
if(tesla){
 // Surface-conforming features use the same smooth loft as the body. No floating end-cap rectangles.
 const evalS=(x,j)=>ringPoint(bodyRing(Math.max(-hl,Math.min(hl,x))),Math.max(0,Math.min(8.999,j)));
 const surface=(x,j,side=1,off=.002)=>{let p=evalS(x,j),dx=sub(evalS(x+.001,j),evalS(x-.001,j)),dj=sub(evalS(x,j+.006),evalS(x,j-.006)),n=unit(cross(dx,dj));if(dot(n,[0,p[1]-(interp(rows,Math.max(-hl,Math.min(hl,x)))[3]+interp(rows,Math.max(-hl,Math.min(hl,x)))[4])/2,p[2]])<0)n=n.map(v=>-v);return [p[0]+n[0]*off,p[1]+n[1]*off,side*(p[2]+n[2]*off)]};
 function band(mat,stations,side,off=.003){for(let k=0;k<stations.length-1;k++){let a=stations[k],b=stations[k+1],steps=Math.max(2,Math.ceil(Math.abs(b[0]-a[0])/.012));for(let i=0;i<steps;i++){let u=i/steps,v=(i+1)/steps,at=f=>a.map((x,j)=>x+(b[j]-x)*f),p=at(u),q=at(v);for(let j=0;j<10;j++){let t=j/10,t1=(j+1)/10,P=(r,f)=>surface(r[0],r[1]+(r[2]-r[1])*f,side,off);let A=P(p,t),B=P(q,t),C=P(q,t1),D=P(p,t1);let n=unit(cross(sub(B,A),sub(C,A)));if(n[1]+n[2]*side<0)quad(mat,A,D,C,B);else quad(mat,A,B,C,D)}}}}
 function curve(mat,stations,side,r=.0018,off=.009){let points=[];for(let k=0;k<stations.length-1;k++){let a=stations[k],b=stations[k+1],steps=Math.max(5,Math.ceil(Math.hypot(b[0]-a[0],(b[1]-a[1])*.15)/.015));for(let j=0;j<steps;j++){let f=j/steps;points.push(surface(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,side,off))}}points.push(surface(...stations.at(-1),side,off));tube(mat,points,r,6)}
 // Build the fascia on the actual curved nose and tail by intersecting the painted shell in YZ.
 const faces=meshes.paint.positions,binN=36,ends=[Array.from({length:binN*binN},()=>[]),Array.from({length:binN*binN},()=>[])],binY=y=>Math.max(0,Math.min(binN-1,Math.floor(y/1.2*binN))),binZ=z=>Math.max(0,Math.min(binN-1,Math.floor((z+1.05)/2.1*binN)));for(let i=0;i<faces.length;i+=9){let a=faces[i],b=faces[i+3],c=faces[i+6];for(let k=0;k<2;k++){if(k===0?Math.min(a,b,c)>=-1.85:Math.max(a,b,c)<=1.85)continue;let y0=binY(Math.min(faces[i+1],faces[i+4],faces[i+7])),y1=binY(Math.max(faces[i+1],faces[i+4],faces[i+7])),z0=binZ(Math.min(faces[i+2],faces[i+5],faces[i+8])),z1=binZ(Math.max(faces[i+2],faces[i+5],faces[i+8]));for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)ends[k][y*binN+z].push(i)}}
 function endPoint(y,z,front,off=.003){let best=front?Infinity:-Infinity;for(let i of ends[front?0:1][binY(y)*binN+binZ(z)]){let x0=faces[i],x1=faces[i+3],x2=faces[i+6];let y0=faces[i+1],z0=faces[i+2],y1=faces[i+4],z1=faces[i+5],y2=faces[i+7],z2=faces[i+8];if(y<Math.min(y0,y1,y2)-1e-7||y>Math.max(y0,y1,y2)+1e-7||z<Math.min(z0,z1,z2)-1e-7||z>Math.max(z0,z1,z2)+1e-7)continue;let d=(y1-y0)*(z2-z0)-(y2-y0)*(z1-z0);if(Math.abs(d)<1e-10)continue;let u=((y-y0)*(z2-z0)-(z-z0)*(y2-y0))/d,v=((y1-y0)*(z-z0)-(z1-z0)*(y-y0))/d;if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001){let x=x0+u*(x1-x0)+v*(x2-x0);best=front?Math.min(best,x):Math.max(best,x)}}return Number.isFinite(best)?[best+(front?-off:off),y,z]:null}
 function fascia(mat,rows,front,off=.004){for(let i=0;i<rows.length-1;i++){let a=rows[i],b=rows[i+1],steps=Math.max(2,Math.ceil(Math.abs(a[0]-b[0])/.012));for(let k=0;k<steps;k++){let r=t=>a.map((v,j)=>v+(b[j]-v)*t),p=r(k/steps),q=r((k+1)/steps);for(let j=0;j<32;j++){let P=(a,t)=>endPoint(a[0],a[1]+(a[2]-a[1])*t,front,off),A=P(p,j/32),B=P(p,(j+1)/32),C=P(q,(j+1)/32),D=P(q,j/32);if(A&&B&&C&&D){if(front)quad(mat,A,B,C,D);else quad(mat,A,D,C,B)}}}}}
 function endLine(mat,pts,front,r=.0018,off=.006){let p=[];for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1],n=Math.max(2,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.016));for(let j=0;j<n;j++){let t=j/n,q=endPoint(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,front,off);if(q)p.push(q)}}let e=endPoint(...pts.at(-1),front,off);if(e)p.push(e);if(p.length>1)tube(mat,p,r,6)}
 for(let side of [-1,1]){
  // Tapered lens follows the shoulder, a narrow inset optical module and LED strip.
  band('dark',[[-2.255,2.36,2.52],[-2.21,2.13,3.17],[-2.12,2.05,3.41],[-2.00,2.17,3.42],[-1.85,2.46,3.26],[-1.69,2.97,3.00]],side,.0035);
  band('headlamp',[[-2.245,2.38,2.52],[-2.20,2.24,3.12],[-2.11,2.18,3.32],[-2.00,2.27,3.32],[-1.86,2.56,3.18],[-1.72,2.97,3.00]],side,.006);
  band('dark',[[-2.195,2.38,2.58],[-2.13,2.35,2.84],[-2.03,2.48,2.93],[-1.93,2.70,2.86]],side,.008);
  band('chrome',[[-2.17,2.44,2.54],[-2.12,2.44,2.70],[-2.07,2.54,2.76],[-2.04,2.65,2.69]],side,.010);
  curve('chrome',[[-2.235,2.70],[-2.15,3.15],[-2.02,3.27],[-1.88,3.13],[-1.73,2.99]],side,.0025,.009);
  // Sculpted side repeater and flush door handles, fine panel gaps.
  for(let x of [-.40,.69])band('dark',[[x-.09,3.58,3.63],[x-.075,3.51,3.73],[x+.10,3.54,3.72],[x+.13,3.60,3.63]],side,.005);
  for(let line of [[[-1.02,3.15],[-.98,4.2],[-.93,5.2],[-.85,6.0]],[[-.03,3.13],[-.018,4.1],[.007,5.2],[.04,6.0]],[[1.19,3.12],[1.14,3.9],[.98,4.7],[.79,5.45],[.71,6.0]]])curve('dark',line,side,.0021,.010);
  curve('dark',[[-.85,6.0],[.04,6.0],[.71,6.0]],side,.0018,.010);
  curve('dark',[[-2.18,1.79],[-2.05,1.64],[-1.75,1.60],[-1.44,1.72],[-1.27,1.92]],side,.0017,.010);
  curve('dark',[[1.70,.0],[1.83,1.0],[2.02,1.67],[2.20,2.27]],side,.0028,.010);
  band('dark',[[-1.00,3.99,4.02],[-.94,3.88,4.14],[-.79,3.97,4.01]],side,.005);
  const vZ=(a,b)=>side>0?[a,b]:[-b,-a];fascia('dark',[[.352,...vZ(.64,.77)],[.372,...vZ(.61,.79)],[.395,...vZ(.65,.78)]],true,.007);
  // Tail light taper on quarter panel, joined to a rear-facing lens below.
  band('dark',[[1.92,3.1,3.18],[2.03,2.75,3.92],[2.15,2.6,4.10],[2.23,2.55,4.05],[2.28,2.65,3.75]],side,.006);
  band('tail',[[1.96,3.13,3.18],[2.04,2.95,3.75],[2.15,2.80,3.91],[2.23,2.76,3.85],[2.27,2.86,3.65]],side,.010);
  curve('chrome',[[2.02,3.48],[2.12,3.55],[2.23,3.54]],side,.003,.013);
  const Z=(a,b)=>side>0?[a,b]:[-b,-a];
  fascia('dark',[[.775,...Z(.31,.60)],[.793,...Z(.28,.65)],[.835,...Z(.30,.67)],[.850,...Z(.39,.60)]],false,.006);
  fascia('tail',[[.788,...Z(.33,.58)],[.807,...Z(.31,.64)],[.830,...Z(.35,.64)],[.840,...Z(.42,.59)]],false,.010);
 }
 // Curved low front intake with grille vanes; preserve the completely smooth badge-free nose above.
 fascia('dark',[[.219,-.43,.43],[.231,-.54,.54],[.249,-.62,.62],[.280,-.65,.65],[.302,-.59,.59],[.312,-.47,.47]],true,.006);
 for(let y of [.243,.264,.288])endLine('alloy',[[y,-.49],[y,.49]],true,.0014,.009);
 endLine('dark',[[.195,-.61],[.183,-.42],[.18,0],[.183,.42],[.195,.61]],true,.004,.006);
 endLine('dark',[[.58,-.73],[.59,-.60],[.60,-.50]],true,.0013,.004);
 endLine('dark',[[.58,.73],[.59,.60],[.60,.50]],true,.0013,.004);
 fascia('dark',[[.225,-.42,.42],[.242,-.58,.58],[.300,-.66,.66],[.328,-.57,.57],[.335,-.44,.44]],false,.006);
 endLine('dark',[[.77,-.285],[.72,-.31],[.64,-.26],[.62,0],[.64,.26],[.72,.31],[.77,.285]],false,.0017,.005);
}

if(isOpen){ // Sculpted 2+2 cabin, dash, wheel, console, door cards and framed windshield.
 // Soft-edged box using superelliptic cross-sections rather than spherical seats.
 function padded(m,c,r,tilt=0){let rings=[];for(let i=0;i<=12;i++){let t=-Math.PI/2+Math.PI*i/12,rr=[];let pow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);for(let j=0;j<24;j++){let a=j*Math.PI*2/24;let X=r[0]*pow(Math.sin(t),.45),Y=r[1]*pow(Math.cos(t),.45)*pow(Math.cos(a),.45),Z=r[2]*pow(Math.cos(t),.45)*pow(Math.sin(a),.45);rr.push([c[0]+X*Math.cos(tilt)-Y*Math.sin(tilt),c[1]+X*Math.sin(tilt)+Y*Math.cos(tilt),c[2]+Z])}rings.push(rr)}loft(rings,m,()=>c,false)}
 const x0=-hl*.49,x1=-hl*.28,base=S+.065;
 for(let side of [-1,1])tube('paint',[[x0,base,side*hw*.77],[x1,H-.065,side*hw*.64]],.026);
 quad('glass',[x0,base,-hw*.77],[x0,base,hw*.77],[x1,H-.065,hw*.64],[x1,H-.065,-hw*.64]);tube('paint',[[x1,H-.065,-hw*.64],[x1,H-.045,0],[x1,H-.065,hw*.64]],.024);tube('dark',[[x0,base,-hw*.77],[x0,base,hw*.77]],.022);
 padded('dark',[-hl*.38,S-.035,0],[.20,.10,hw*.70]);padded('alloy',[-hl*.35,S+.035,0],[.13,.018,.23]);
 padded('dark',[.01,S-.15,0],[.57,.095,.105]);padded('alloy',[-.17,S-.055,0],[.16,.018,.077]);padded('dark',[.22,S-.035,0],[.19,.06,.10]);
 for(let side of [-1,1]){let z=side*hw*.34; // front buckets plus compact rear bench and backrests
 padded('dark',[-.10,S-.13,z],[.27,.085,.235]);padded('roof',[-.09,S-.055,z],[.20,.025,.155]);padded('dark',[.12,S+.065,z],[.085,.255,.224],-.22);padded('roof',[.065,S+.065,z],[.025,.19,.15],-.22);padded('dark',[.17,S+.345,z],[.075,.095,.105]);
 padded('dark',[.65,S-.13,z],[.18,.075,.218]);padded('dark',[.84,S+.01,z],[.07,.155,.218],-.22);padded('roof',[.80,S+.02,z],[.024,.11,.15],-.22);padded('dark',[.88,S+.19,z],[.055,.075,.10]);
 padded('dark',[.03,S-.025,side*hw*.745],[.55,.08,.043]);tube('alloy',[[.0,S+.02,side*hw*.704],[.20,S+.02,side*hw*.704]],.013);
 }
 let wheelC=[-hl*.275,S+.15,hw*.34],ring=[];for(let k=0;k<=40;k++){let a=k*Math.PI*2/40;ring.push([wheelC[0]-.085*Math.cos(a),wheelC[1]+.143*Math.cos(a),wheelC[2]+.155*Math.sin(a)])}tube('dark',ring,.020,9);tube('dark',[[wheelC[0]-.18,wheelC[1]-.10,wheelC[2]],wheelC],.025);for(let a of [Math.PI/2,-Math.PI/2,Math.PI])tube('alloy',[wheelC,[wheelC[0]-.075*Math.cos(a),wheelC[1]+.13*Math.cos(a),wheelC[2]+.14*Math.sin(a)]],.012);ellipsoid('dark',wheelC,[.055,.06,.065],12,8);
}

return {id:s.id,name:s.name,body:s.body,...(s.make?{make:s.make,generation:s.generation,branding:s.branding}:{}),units:'m',length:L,width:W,height:H,wheelbase:s.wheelbase,hood:s.hood,hoodDepth:s.hoodDepth,materials:tesla?{...materials,glass:[.105,.15,.185],roof:[.060,.083,.105],headlamp:[.40,.44,.48],alloy:[.38,.40,.42],chrome:[.70,.75,.78]}:materials,meshes};}

// V11: original multi-patch surface construction. V11 surface and detail refinement. Nose is -X; Y is up.
function createSurfaceModel3(s){
const L=s.length,W=s.width,H=s.height,hw=W/2,hl=L/2,meshes={};
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,t)=>a.map(x=>x*t),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
function interp(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],h=b[0]-a[0],t=cl((x-a[0])/h);function d(j,k){if(j===0)return (rows[1][k]-rows[0][k])/(rows[1][0]-rows[0][0]);if(j===rows.length-1)return (rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]);let l=(rows[j][k]-rows[j-1][k])/(rows[j][0]-rows[j-1][0]),r=(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);return l*r<=0?0:2*l*r/(l+r)}return a.map((v,k)=>k===0?x:(2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*h*d(i,k)+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*h*d(i+1,k))}
function tri(m,a,b,c,ns){let raw=cross(sub(b,a),sub(c,a));if(Math.hypot(...raw)<1e-11)return;let n=unit(raw);if(ns&&dot(n,add(add(ns[0],ns[1]),ns[2]))<0){[b,c]=[c,b];ns=[ns[0],ns[2],ns[1]];n=mul(n,-1)}let q=meshes[m]||(meshes[m]={positions:[],normals:[],uv:[]});[a,b,c].forEach((v,i)=>{let nn=ns?ns[i]:n;q.positions.push(...v);q.normals.push(...nn);let axis=Math.abs(nn[1])>Math.max(Math.abs(nn[0]),Math.abs(nn[2]))?1:Math.abs(nn[2])>Math.abs(nn[0])?2:0;q.uv.push(axis===0?(v[2]+hw)/W:(v[0]+hl)/L,axis===1?(v[2]+hw)/W:v[1]/H)})}
function quad(m,a,b,c,d,ns){tri(m,a,b,c,ns&&[ns[0],ns[1],ns[2]]);tri(m,a,c,d,ns&&[ns[0],ns[2],ns[3]])}
function nrm(f,u,v,out){let e=.00015,a=f(u-e,v),b=f(u+e,v),c=f(u,v-e),d=f(u,v+e),n=unit(cross(sub(b,a),sub(d,c))),o=typeof out==='function'?out(u,v):out;if(dot(n,o)<0)n=mul(n,-1);return Math.hypot(...n)<.5?unit(o):n}
function grid(f,us,vs,role,out){let p=us.map(u=>vs.map(v=>f(u,v))),n=us.map(u=>vs.map(v=>nrm(f,u,v,out)));for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){let m=typeof role==='function'?role((us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2):role;quad(m,p[i][j],p[i+1][j],p[i+1][j+1],p[i][j+1],[n[i][j],n[i+1][j],n[i+1][j+1],n[i][j+1]])}}
const range=(a,b,n,extras=[])=>[...new Set([...Array.from({length:n+1},(_,i)=>mix(a,b,i/n)),...extras])].sort((a,b)=>a-b);
// Each station: longitudinal location, shoulder half-width, center hood/deck height, shoulder height.
// Derived from the side silhouette, top plan and front/rear stance, rather than a generic vehicle.
const body=[[-2.285,.745,.615,.676],[-2.18,.820,.669,.728],[-2.02,.875,.744,.783],[-1.80,.911,.805,.832],[-1.53,.925,.851,.868],[-1.25,.916,.893,.894],[-.95,.900,.917,.907],[-.55,.889,.925,.915],[0,.889,.933,.925],[.60,.900,.945,.937],[1.05,.920,.965,.955],[1.42,.925,.979,.978],[1.77,.918,.990,.984],[2.02,.891,.995,.974],[2.18,.842,.985,.949],[2.285,.759,.973,.914]];
const xc=u=>mix(-2.285,2.285,u),U=x=>(x+2.285)/4.57;
function deck(u,v){u=cl(u);v=cl(v,-1,1);let x=xc(u),a=Math.abs(v),[,w,h,sh]=interp(body,x);let front=Math.exp(-(((x+2.285)/.42)**2)),rear=Math.exp(-(((x-2.285)/.38)**2));let xx=x+(.285*front-.230*rear)*a**3.4;return [xx,mix(h,sh,a**2.15)+.017*Math.sin(Math.PI*a)-.018*Math.exp(-((a-.72)**2)/.017)*Math.exp(-((x+1.58)**2)/.54),w*v]}
const ax=[-1.506,1.369],wr=.338,arch=.365,ground=.156;
function archY(x){let y=ground;for(let a of ax){let d=x-a;if(Math.abs(d)<arch)y=Math.max(y,wr+Math.sqrt(Math.max(0,arch*arch-d*d)));else if(Math.abs(d)<arch+.043){let t=(Math.abs(d)-arch)/.043;y=Math.max(y,mix(wr,ground,t*t*(3-2*t)))}}return y}
// One shared boundary function joins the deck, two sides and both bumpers without end caps.
function wall(u,v,t){u=cl(u);v=cl(v,-1,1);t=cl(t);let [x,y,z]=deck(u,v),a=Math.abs(v),f=Math.exp(-(((xc(u)+2.285)/.39)**2)),r=Math.exp(-(((xc(u)-2.285)/.37)**2)),side=a**10;
let low=mix(.145,archY(x),side),swell=.026*Math.sin(Math.PI*t**.72)-.105*t**3; let door=Math.exp(-((xc(u)-.03)**6)/1.85); swell+=door*(-.033*Math.exp(-((t-.47)**2)/.062)+.016*Math.exp(-((t-.17)**2)/.015)+.025*Math.exp(-((t-.84)**2)/.025));
// wheel arches sit at maximum fender width; sill narrows beneath the door.
let well=cl((archY(x)-ground)/.22)*side;let zz=z+v*(swell+.016*well*Math.sin(Math.PI*t/2))*(1-.3*(f+r))+v*.065*(f+r)*Math.sin(Math.PI*t/2)*a**3;let xx=x+(-f*.064+r*.061)*Math.sin(Math.PI*t*.92)*(1-.34*a*a)+(.082*f-.095*r)*t**4+f*(.058*Math.exp(-((t-.62)**2)/.022)-.020*Math.exp(-((t-.90)**2)/.010))*(1-.50*a*a)-r*.027*Math.exp(-((t-.78)**2)/.028)*(1-.3*a*a);
let noseRecess=f*(.023*Math.exp(-((t-.79)**2)/.011)*Math.exp(-((a/.66)**8))+.012*Math.exp(-((t-.54)**2)/.012)*Math.exp(-((a-.89)**2)/.018));xx+=noseRecess+f*(.026*Math.exp(-((t-.68)**2)/.024)*Math.exp(-((a-.86)**2)/.014)+.007*Math.exp(-((t-.22)**2)/.030)*(1-a*a))-r*(.012*Math.exp(-((t-.38)**2)/.024)*Math.exp(-((a/.34)**6))+.018*Math.exp(-((t-.87)**2)/.012)*(1-a*a));let ty=t<.16?t*t/.32:t-.08;ty=cl(ty/.92);return [xx,mix(y,low,ty),zz]}
let us=range(0,1,144,[...body.map(r=>U(r[0])),...ax.flatMap(x=>[-1,1].flatMap(d=>[U(x+d*arch-.00015),U(x+d*arch+.00015),U(x+d*(arch+.043))]))].filter(x=>x>0&&x<1));let vs=range(-1,1,72);let ts=range(0,1,34);
// continuous upper panel; body wall surface tangents are welded across shared boundaries below.
grid(deck,us,vs,'paint',[0,1,0]);for(let sign of [-1,1]){let f=(u,t)=>wall(u,sign,t);grid(f,us,ts,'paint',[0,0,sign]);let inner=(u,t)=>{let p=f(u,1);return [p[0],p[1]-.012*Math.sin(Math.PI*t),mix(p[2],sign*.59,t)]};grid(inner,us,range(0,1,4),'dark',[0,-1,0])}
for(let end of [0,1])grid((v,t)=>wall(end,v,t),vs,ts,'paint',[end===0?-1:1,0,0]);
// Smooth the joined paint normals by averaging at shared vertices, not across distinct panels.
function weldNormals(m){let q=meshes[m],map=new Map();for(let i=0;i<q.positions.length;i+=3){let key=q.positions.slice(i,i+3).map(x=>Math.round(x*1e5)).join(','),n=q.normals.slice(i,i+3);let old=map.get(key);if(old)old.n=add(old.n,n);else map.set(key,{n});}for(let i=0;i<q.positions.length;i+=3){let key=q.positions.slice(i,i+3).map(x=>Math.round(x*1e5)).join(','),n=unit(map.get(key).n);if(Math.hypot(...n)>.9)q.normals.splice(i,3,...n)}}
weldNormals('paint');
// Exact surface-following detail patches in UV parameter space. No ray intersections, no clipped triangles.
function off(f,u,v,out,d=.0018){let p=f(u,v);return add(p,mul(nrm(f,u,v,out),d))}
function ribbon(m,f,poly,out,width=.0035,offset=.0035){for(let i=0;i<poly.length-1;i++){let [u,v]=poly[i], [b,c]=poly[i+1],N=Math.max(2,Math.ceil(Math.hypot((b-u)*4,c-v)*65));for(let k=0;k<N;k++){let t=k/N,t2=(k+1)/N,uv=[mix(u,b,t),mix(v,c,t)],uv2=[mix(u,b,t2),mix(v,c,t2)];let n1=nrm(f,...uv,out),n2=nrm(f,...uv2,out),p=add(f(...uv),mul(n1,offset)),q=add(f(...uv2),mul(n2,offset)),d=unit(sub(q,p)),w1=mul(unit(cross(d,n1)),width/2),w2=mul(unit(cross(d,n2)),width/2);quad(m,add(p,w1),sub(p,w1),sub(q,w2),add(q,w2),[n1,n1,n2,n2])}}}
// Curved closed patch with rings from a polygon centroid, smoothly sampled along the actual surface.
function decal(m,f,poly,out,offset=.003){let center=poly.reduce((a,p)=>add(a,mul(p,1/poly.length)),[0,0]),rim=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],n=Math.max(1,Math.ceil(Math.hypot((a[0]-b[0])*3,a[1]-b[1])*23));for(let j=0;j<n;j++)rim.push(a.map((x,k)=>mix(x,b[k],j/n)))}let radii=range(0,1,5),pts=radii.map(r=>rim.map(p=>center.map((x,k)=>mix(x,p[k],r))));for(let i=0;i<pts.length-1;i++)for(let j=0;j<rim.length;j++){let k=(j+1)%rim.length,uv=[pts[i][j],pts[i+1][j],pts[i+1][k],pts[i][k]],p=uv.map(x=>off(f,...x,out,offset)),n=uv.map(x=>nrm(f,...x,out));quad(m,...p,n)}}
function rounded(poly,fraction=.20){return poly.flatMap((p,i)=>{let a=poly[(i+poly.length-1)%poly.length],b=poly[(i+1)%poly.length],q=p.map((x,k)=>mix(x,a[k],fraction)),r=p.map((x,k)=>mix(x,b[k],fraction));return Array.from({length:6},(_,j)=>{let t=j/5;return q.map((x,k)=>(1-t)**2*x+2*(1-t)*t*p[k]+t*t*r[k])})})}

// Landmark projection from the supplied five-view sheet. Project onto actual triangles, never
// onto a planar billboard. The reference artwork itself is not embedded or distributed.
const shell=meshes.paint.positions.slice(), sn=meshes.paint.normals.slice();
function projector(axis,sign){const ix=axis===0?2:0,iy=1,depth=axis,cell=.065,bins=new Map();
 for(let k=0;k<shell.length;k+=9){let a=[shell[k+ix],shell[k+iy]],b=[shell[k+3+ix],shell[k+3+iy]],c=[shell[k+6+ix],shell[k+6+iy]];let den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-10)continue;let q=[k,a,b,c,den];for(let x=Math.floor(Math.min(a[0],b[0],c[0])/cell);x<=Math.floor(Math.max(a[0],b[0],c[0])/cell);x++)for(let y=Math.floor(Math.min(a[1],b[1],c[1])/cell);y<=Math.floor(Math.max(a[1],b[1],c[1])/cell);y++){let key=x+','+y;let ar=bins.get(key);if(!ar)bins.set(key,ar=[]);ar.push(q)}}
 return (u,v,offset=.004)=>{let ar=bins.get(Math.floor(u/cell)+','+Math.floor(v/cell))||[],best=-Infinity,hit=null;for(let [k,a,b,c,den] of ar){let w=((b[1]-c[1])*(u-c[0])+(c[0]-b[0])*(v-c[1]))/den,z=((c[1]-a[1])*(u-c[0])+(a[0]-c[0])*(v-c[1]))/den,t=1-w-z;if(Math.min(w,z,t)<-1e-6)continue;let d=(shell[k+depth]*w+shell[k+3+depth]*z+shell[k+6+depth]*t)*sign;if(d>best){best=d;let p=[0,0,0];p[ix]=u;p[iy]=v;p[depth]=sign*(d+offset);let n=unit([0,1,2].map(j=>sn[k+j]*w+sn[k+3+j]*z+sn[k+6+j]*t));hit={p,n}}}return hit}}
const frontProject=projector(0,-1),rearProject=projector(0,1),leftProject=projector(2,1),rightProject=projector(2,-1);
const F=([x,y])=>[(x-1160)*.925/172,(316-y)*H/266],R=([x,y])=>[(x-1159)*.925/174,(704-y)*H/271],S=([x,y])=>[(x-520.5)*L/801,(1031-y)*H/271];
function patch(role,project,points,offset=.006){let mid=points.reduce((a,p)=>add(a,mul(p,1/points.length)),[0,0]),rim=[];for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],n=Math.max(1,Math.ceil(Math.hypot(...sub(a,b))/.016));for(let j=0;j<n;j++)rim.push(a.map((x,k)=>mix(x,b[k],j/n)))}let layers=range(0,1,Math.max(5,Math.ceil(Math.max(...rim.map(p=>Math.hypot(...sub(p,mid))))/.023))).map(t=>rim.map(p=>project(...mid.map((x,k)=>mix(x,p[k],t)),offset)));for(let i=0;i<layers.length-1;i++)for(let j=0;j<rim.length;j++){let k=(j+1)%rim.length,a=[layers[i][j],layers[i+1][j],layers[i+1][k],layers[i][k]];if(a.every(Boolean))quad(role,...a.map(x=>x.p),a.map(x=>x.n))}}
function line(role,project,points,width=.004,offset=.006){for(let i=0;i<points.length-1;i++){let a=points[i],b=points[i+1],d=sub(b,a),l=Math.hypot(...d),n=Math.max(1,Math.ceil(l/.008));if(l<1e-6)continue;let w=[-d[1]/l*width/2,d[0]/l*width/2];for(let j=0;j<n;j++){let p=a.map((x,k)=>mix(x,b[k],j/n)),q=a.map((x,k)=>mix(x,b[k],(j+1)/n)),a4=[add(p,w),sub(p,w),sub(q,w),add(q,w)].map(x=>project(...x,offset));if(a4.every(Boolean))quad(role,...a4.map(x=>x.p),a4.map(x=>x.n))}}}
function shape(role,project,pts,transform,offset=.006,smooth=.19){patch(role,project,rounded(pts,smooth).map(transform),offset)}
function trace(role,project,pts,transform,width=.004,offset=.008){line(role,project,pts.map(transform),width,offset)}
for(let sign of [-1,1]){
 const f=([x,y])=>F([1160+sign*(x-1160),y]),r=([x,y])=>R([1159+sign*(x-1159),y]);
 // Reference-matched swept lamp housing, three nested optical regions and a continuous DRL.
 shape('dark',frontProject,[[1305,156],[1312,161],[1315,174],[1312,187],[1303,193],[1284,198],[1266,199],[1243,195],[1255,187],[1271,178],[1290,168]],f,.005,.13);
 shape('headlamp',frontProject,[[1305,161],[1309,165],[1311,175],[1308,184],[1299,190],[1282,194],[1252,194],[1272,183],[1291,172]],f,.007,.13);
 shape('dark',frontProject,[[1305,169],[1306,180],[1299,186],[1280,191],[1262,191],[1277,183],[1293,175]],f,.009,.16);
 trace('chrome',frontProject,[[1306,166],[1307,176],[1303,184],[1293,188],[1276,192],[1257,193]],f,.006,.011);
 shape('alloy',frontProject,[[1290,176],[1298,174],[1300,181],[1293,185],[1286,184]],f,.010,.20);
 // Fog/turn-light pockets at the outside of the bumper, not a generic full-width grille.
 shape('dark',frontProject,[[1268,233],[1316,229],[1314,239],[1299,243],[1280,242]],f,.006,.18);
 trace('chrome',frontProject,[[1278,237],[1292,238],[1309,235]],f,.005,.009);
 trace('dark',frontProject,[[1315,242],[1310,255],[1303,266],[1292,273]],f,.003,.006);
 // Trunk lamp, clear optical insert and wrap onto the quarter panel.
 shape('dark',rearProject,[[1300,528],[1310,531],[1316,544],[1314,557],[1295,560],[1284,552],[1233,551],[1240,538],[1255,532]],r,.007,.18);
 shape('tail',rearProject,[[1298,532],[1307,534],[1312,545],[1310,554],[1296,555],[1283,549],[1241,548],[1247,540],[1258,536]],r,.009,.18);
 shape('dark',rearProject,[[1304,538],[1307,546],[1296,549],[1283,544],[1250,545],[1257,540],[1284,537]],r,.011,.18);
 trace('chrome',rearProject,[[1251,541],[1275,539],[1299,538],[1304,542],[1304,546],[1293,547],[1281,544]],r,.007,.014);
 shape('tail',rearProject,[[1242,638],[1261,636],[1291,636],[1300,641],[1296,644],[1252,644]],r,.007,.22);
 let sp=sign>0?leftProject:rightProject;
 // Left/right silhouettes are symmetric. Side reference controls door and quarter outlines.
 const side=(pts)=>pts.map(S);
 trace('dark',sp,[[349,857],[346,875],[347,916],[351,961],[358,976],[375,980],[540,980],[647,980],[663,975],[679,962],[697,937],[713,905],[733,866],[734,849]],S,.005,.016);
 trace('dark',sp,[[554,852],[551,873],[548,904],[547,943],[547,979]],S,.0055,.017);
 for(let h of [[[496,869],[531,866],[533,872],[523,875],[496,875]],[[667,864],[702,860],[704,866],[696,870],[667,870]]]){shape('dark',sp,h,S,.006,.20);trace('chrome',sp,[h[0],h[1]],S,.003,.009)}
 shape('dark',sp,[[309,887],[336,884],[324,897]],S,.006,.18);trace('chrome',sp,[[314,889],[330,887]],S,.005,.009);
 shape('dark',sp,[[833,851],[858,853],[878,857],[889,862],[886,875],[873,876],[855,868]],S,.009,.23);shape('tail',sp,[[838,854],[857,856],[876,860],[884,863],[882,872],[874,873],[857,865]],S,.012,.24);trace('chrome',sp,[[856,860],[873,863],[880,865]],S,.004,.015);
 trace('dark',sp,[[859,880],[861,898],[851,908],[825,914]],S,.004,.012);
 trace('dark',sp,[[356,990],[542,990],[650,990]],S,.004,.012);
}
shape('dark',frontProject,[[1063,269],[1069,261],[1090,257],[1230,257],[1252,261],[1259,269],[1254,274],[1068,274]],F,.008,.25);
shape('alloy',frontProject,[[1077,267],[1090,262],[1231,262],[1245,267],[1241,270],[1080,270]],F,.010,.18);
for(let y of [264,267,270])trace('dark',frontProject,[[1080,y],[1240,y]],F,.003,.013);
trace('dark',frontProject,[[1019,147],[1044,166],[1075,189],[1091,193],[1229,193],[1245,189],[1276,166],[1301,147]],F,.004,.010);
// Hood seam follows the actual deck, preserving wrap placement on a continuous paint surface.
for(let sign of [-1,1]){let f=(u,v)=>deck(u,sign*v);ribbon('dark',f,[[.042,.64],[.075,.72],[.12,.76],[.17,.79],[.225,.79]], [0,1,0],.004,.009)}

trace('dark',rearProject,[[1008,551],[1042,553],[1049,570],[1057,585],[1074,591],[1244,591],[1262,585],[1270,570],[1277,553],[1310,551]],R,.004,.008);
trace('dark',rearProject,[[991,606],[1061,606],[1258,606],[1325,606]],R,.003,.008);
shape('dark',rearProject,[[1021,669],[1040,660],[1277,660],[1297,669],[1291,676],[1028,676]],R,.007,.20);
shape('dark',rearProject,[[1124,560],[1194,560],[1194,581],[1124,581]],R,.005,.16);
ribbon('dark',deck,[[.979,-.62],[.975,0],[.979,.62]],[0,1,0],.0038,.009);
// Cabin: continuous dome with independently interpreted centre roofline and side glass boundary.
// Explicit parameter breaks put glass, painted rails, pillars and panoramic roof on the actual topology.
const roof=[[-1.27,.923,.760],[-1.13,1.013,.754],[-.92,1.150,.741],[-.66,1.278,.730],[-.37,1.376,.724],[-.07,1.429,.719],[.20,1.445,.717],[.46,1.431,.714],[.74,1.383,.701],[1.02,1.301,.681],[1.27,1.210,.653],[1.47,1.139,.622],[1.68,1.060,.586],[1.86,1.007,.548],[1.92,.990,.525]];
const cX=t=>mix(-1.27,1.92,t);const ct=x=>(x+1.27)/3.19;
const cabinShape=[[0,0,1],[.25,.31,.998],[.48,.59,.988],[.64,.75,.955],[.70,.80,.91],[.75,.835,.78],[.85,.899,.48],[.94,.962,.19],[1,1,0]];
function cabin(t,v){t=cl(t);v=cl(v,-1,1);let a=Math.abs(v),x=cX(t);let edge=Math.max(0,(a-.70)/.30);x+=edge*(.085*Math.sin(Math.PI*t)-.12*Math.exp(-((t-.90)**2)/.025)*Math.sin(Math.PI*t));x+=.18*a**3*Math.sin(Math.PI*t)*Math.exp(-((t-.10)**2)/.015)-.22*a**3*Math.sin(Math.PI*t)*Math.exp(-((t-.90)**2)/.015);let [,top,bw]=interp(roof,x),[,zfrac,hfrac]=interp(cabinShape,a);let front=Math.exp(-(((x+1.27)/.31)**2)),back=Math.exp(-(((x-1.92)/.40)**2));let xx=x+(.17*front-.24*back)*a*a;let z=bw*zfrac*v/(a||1);let [,,h,sh]=interp(body,cl(xx,-2.285,2.285));let w=interp(body,cl(xx,-2.285,2.285))[1],base=mix(h,sh,(Math.abs(z)/w)**2.15)+.013*Math.sin(Math.PI*Math.abs(z)/w)+.006;return [xx,mix(base,Math.max(base+.002,top),hfrac),z]}
// Separate roof rail and side glazing. Parameter-space boundaries are continuous and sampled
// finely to avoid the previous all-black bubble appearance. Slanted B/C pillars follow glass.
let cuts=[.014,.035,.065,.09,.115,ct(-.62),ct(-.59),ct(.005),ct(.075),ct(.66),ct(.69),ct(1.14),ct(1.19),ct(1.26),.88,.91,.94,.965,.987];let vc=[-.99,-.978,-.965,-.77,-.75,-.735,-.705,-.69,.69,.705,.735,.75,.77,.965,.978,.99];let cs=range(0,1,180,[...cuts,...roof.map(p=>ct(p[0]))]),cvs=range(-1,1,112,vc);
function cabMat(t,v){let a=Math.abs(v),x=cX(t);if(t<.028||t>.974)return 'paint';if(a<.69){if(x<-.62||x>.69)return 'glass';if(x<-.59||x>.66||Math.abs(x-.01)<.018)return 'dark';return 'roof'}if(a<.705)return 'dark';if(a<.735)return 'paint';if(a<.75)return 'chrome';if(a>.978)return 'paint';if(a>.965)return 'chrome';if(t<.105||t>.90)return 'paint';if(t<.126||t>.882)return 'dark';if(x>.005&&x<.075)return 'dark';if(x>1.14&&x<1.19)return 'dark';return 'glass'}
grid(cabin,cs,cvs,cabMat,(t,v)=>[0,1-Math.abs(v)*.72,v]);
for(let sign of [-1,1]){ribbon('dark',cabin,[[.035,sign*.986],[.35,sign*.986],[.72,sign*.986],[.965,sign*.986]],(t,v)=>[0,.3,sign],.005,.0015);}
// Closed ellipsoid with smooth normals for mirror housings and mounts.
function ellipsoid(m,c,r,rot=0){let f=(u,v)=>{let a=u*Math.PI*2,b=v*Math.PI/2,xx=r[0]*Math.cos(b)*Math.cos(a),zz=r[2]*Math.cos(b)*Math.sin(a);return [c[0]+xx*Math.cos(rot)-zz*Math.sin(rot),c[1]+r[1]*Math.sin(b),c[2]+xx*Math.sin(rot)+zz*Math.cos(rot)]};grid(f,range(0,1,24),range(-1,1,14),m,(u,v)=>sub(f(u,v),c))}
for(let sign of [-1,1]){
// Tapered, asymmetric mirror housing. Rear-facing glass is a real surface, not a second egg.
let center=[-.88,1.005,sign*.952];
let mirror=(u,v)=>{let ang=u*Math.PI*2,t=cl(v),rx=.105*(1-.18*Math.sin(Math.PI*t)),z=.100*(.68+.32*Math.sin(Math.PI*t/2)),y=.054*(.70+.30*Math.sin(Math.PI*t/2));return [center[0]-.118+rx*2*t+.021*Math.sin(ang),center[1]+y*Math.cos(ang),center[2]+sign*(z*Math.sin(ang)+.025*(1-t))]};
let noseMirror=(u,v)=>{let a=u*Math.PI*2,r=cl(v);let p=mirror(u,0);return [mix(center[0]-.124,p[0],r),mix(center[1],p[1],r),mix(center[2]+sign*.025,p[2],r)]};
grid(noseMirror,range(0,1,40),range(0,1,8),'paint',[-1,0,0]);grid(mirror,range(0,1,40),range(0,1,24),(u,v)=>v>.86?'dark':'paint',(u,v)=>[0,Math.cos(u*Math.PI*2),sign*Math.sin(u*Math.PI*2)]);
let mirrorFace=(u,v)=>{let p=mirror(u,1),r=cl(v);return [p[0]+.003,mix(center[1],p[1],r),mix(center[2],p[2],r)]};grid(mirrorFace,range(0,1,40),range(0,1,14,[.90]),(u,v)=>v>.90?'dark':'glass',[1,0,0]);
ellipsoid('dark',[-.91,.971,sign*.777],[.105,.032,.043],sign*-.20);ellipsoid('dark',[-.888,.984,sign*.855],[.063,.023,.095],sign*-.14);
}
// Separate tire and rim profiles; black wheel wells and flush outer tire stance.
for(let x of ax)for(let sign of [-1,1]){let z=sign*.797;function rev(m,profile){let f=(a,p)=>{let i=Math.min(profile.length-2,Math.floor(cl(p)* (profile.length-1))),t=cl(p)*(profile.length-1)-i,d=mix(profile[i][0],profile[i+1][0],t),r=mix(profile[i][1],profile[i+1][1],t);return [x+r*Math.cos(a*2*Math.PI),wr+r*Math.sin(a*2*Math.PI),z+sign*d]};grid(f,range(0,1,72),range(0,1,(profile.length-1)*3),m,(a,p)=>[Math.cos(a*2*Math.PI)*.6,Math.sin(a*2*Math.PI)*.6,sign*(p-.5)*2])}
rev('rubber',[[-.126,.226],[-.126,.289],[-.106,.324],[-.07,.338],[.07,.338],[.106,.324],[.126,.289],[.126,.226]]);rev('alloy',[[.126,.229],[.137,.229],[.137,.215],[.12,.208]]);rev('dark',[[.095,.209],[.095,.001]]);rev('alloy',[[.100,.176],[.100,.001]]);ellipsoid('brake',[x+.125,wr+.031,z+sign*.113],[.041,.081,.018]);for(let j=0;j<5;j++){let a=j*2*Math.PI/5,p=(r,da,d)=>[x+r*Math.cos(a+da),wr+r*Math.sin(a+da),z+sign*d],n=[0,0,sign];for(let split of [-1,1]){let b=split*.13;quad('alloy',p(.049,b-.19,.137),p(.220,b-.10,.138),p(.220,b+.095,.138),p(.075,b+.14,.134),[n,n,n,n]);quad('chrome',p(.081,b-.125,.139),p(.216,b-.075,.140),p(.216,b-.03,.140),p(.081,b-.065,.139),[n,n,n,n])}}rev('alloy',[[.133,.058],[.146,.049],[.146,.001]]);rev('dark',[[.147,.022],[.147,.001]]);for(let j=0;j<5;j++){let a=j*2*Math.PI/5;ellipsoid('chrome',[x+.039*Math.cos(a),wr+.039*Math.sin(a),z+sign*.148],[.006,.006,.004]);}}
return {id:s.id,name:s.name,body:s.body,make:s.make,generation:s.generation,branding:s.branding,units:'m',length:L,width:W,height:H,wheelbase:s.wheelbase,hood:s.hood,hoodDepth:s.hoodDepth,materials:{...materials,glass:[.100,.145,.180],roof:[.040,.057,.075],headlamp:[.47,.54,.59],alloy:[.31,.34,.37],chrome:[.68,.71,.74],tail:[.55,.025,.035],brake:[.35,.08,.055]},meshes};
}

const api={createSedan,createVehicle,specifications,materials};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GX3DModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
