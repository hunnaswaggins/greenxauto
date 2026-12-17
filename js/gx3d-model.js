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
function createVehicle(id){const s=registry.get(id);if(!s)throw Error('Unknown 3D vehicle: '+id);if(s.id==='generic-sedan-v1')return createSedan();if(s.oemReference==='model3-original'&&bakedModel3)return importedModel3(s);if(s.oemReference==='model3-original')return createBlueprintModel3(s);return createBody(s);}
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

// Reference-driven Model 3: coordinates are independently interpreted landmarks from
// the supplied orthographic sheet, not embedded source pixels or OEM mesh data.
function createBlueprintModel3(s){
 const L=s.length,W=s.width,H=s.height,hl=L/2,hw=W/2;
 const X=p=>(p-184.5)*L/319, Y=p=>(155-p)*H/98, Z=p=>p*W/130;
 const meshes={};function mesh(m){return meshes[m]||(meshes[m]={positions:[],normals:[],uv:[]})}
 function tri(m,a,b,c,ns){let raw=cross(sub(b,a),sub(c,a));if(Math.hypot(...raw)<1e-10)return;let n=unit(raw),q=mesh(m);[a,b,c].forEach((v,i)=>{let nn=ns?ns[i]:n;if(Math.hypot(...nn)<.9)nn=n;q.positions.push(...v);q.normals.push(...nn);let axis=Math.abs(nn[1])>Math.max(Math.abs(nn[0]),Math.abs(nn[2]))?1:Math.abs(nn[2])>Math.abs(nn[0])?2:0;q.uv.push(axis===0?(v[2]+hw)/W:(v[0]+hl)/L,axis===1?(v[2]+hw)/W:v[1]/H)})}
 function quad(m,a,b,c,d,ns){tri(m,a,b,c,ns&&[ns[0],ns[1],ns[2]]);tri(m,a,c,d,ns&&[ns[0],ns[2],ns[3]])}
 // Monotone cubic interpolation of traced stations; no overshoot beyond landmarks.
 function sample(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],d=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/d));function slope(j,k){let p=rows[Math.max(0,j-1)],q=rows[j],r=rows[Math.min(rows.length-1,j+1)],l=(q[k]-p[k])/(q[0]-p[0]||1),n=(r[k]-q[k])/(r[0]-q[0]||1);if(j===0)return n;if(j===rows.length-1)return l;return l*n>0?2*l*n/(l+n):0}return a.map((v,k)=>k===0?x:(2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*d*slope(i,k)+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*d*slope(i+1,k))}
 // Sheet stations [side x, plan half-width px, center hood/deck y, side shoulder y, rocker y].
 // Plan-view width is sampled independently of side-view elevation.
 const body=[ [36,53,107,110,141],[39,56,105,108,142],[42,58,102,105,143],[50,62,98,102,143],[62,64,94,97,143],[76,64.5,92,95,143],[92,63,91,94,143],[106,62,90,93,143],[121,62,89,92,143],[150,62,89,91,143],[180,62.5,88,91,143],[210,63,88,90,143],[242,64,87,90,143],[265,65,86,89,143],[285,65,85,88,142],[305,64,85,88,142],[320,60,86,90,140],[329,53,89,93,138] ];
 const roof=[[103,39,92,90],[109,44,87,90],[118,49,80,90],[131,51,73,90],[145,51,67,90],[160,51,62,89],[174,51,59,89],[190,51,57.2,88],[207,51.5,57.8,88],[225,52,60,88],[242,52,64,88],[259,52,69,88],[278,51,75,88],[294,48,81,88],[310,39,86,89],[322,26,92,89]];
 const wc=[-s.wheelbase/2+(s.axleOffset||0),s.wheelbase/2+(s.axleOffset||0)],wr=.351,wy=.351,ar=.375;
 const xs=Array.from({length:221},(_,i)=>36+293*i/220).concat(body.map(r=>r[0]),wc.flatMap(v=>[v-ar,v+ar].map(x=>184.5+x*319/L))).sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>.0001);
 // Cross-section with crowned hood, sculpted fenders, convex door skin, inset rocker and real wheel openings.
 function halfBody(p){let [,w,top,shoulder,base]=sample(body,p),x=X(p),z=Z(w),t=Y(top),sh=Y(shoulder),b=Y(base),arch=b;
  for(let c of wc){let dx=Math.abs(x-c);if(dx<ar)arch=Math.max(arch,wy+Math.sqrt(ar*ar-dx*dx))}
  // Outer arch lip rises over wheel; inboard underbody remains clear of the tyre.
  let a=Math.min(sh-.025,arch),full=Math.max(0,Math.min(1,(p-27)/24,(344-p)/22)),mid=(sh+a)*.5;
  const cabinInset=Math.max(0,Math.min(1,(p-103)/9,(322-p)/9))*.035;t-=cabinInset;const edge=t-sh;let half=[[x,t,0],[x,t-.006,z*.28],[x,t-.018,z*.51],[x,t-edge*.51-.015,z*.73],[x,sh-.008,z*.87],[x,sh-.052,z*.955],[x,sh-.115,z],[x,mid,z*(.985-.042*full)],[x,a+.018,z*.935],[x,a,z*.89],[x,a-.008,z*.79],[x,b-.014,z*.56],[x,b-.016,0]];
  return half;
 }
 function halfRoof(p){let [,w,top,base]=sample(roof,p),x=X(p),z=Z(w),t=Y(top),b=Y(base)-.033,h=Math.max(.001,t-b);return [[x,t,0],[x,t-.005,z*.32],[x,t-.012,z*.58],[x,t-.034*h-.010,z*.76],[x,t-.12*h,z*.87],[x,b+.70*h,z*.96],[x,b+.35*h,z*1.03],[x,b+.065*h,z*1.08],[x,b-.008,z*1.10],[x,b-.01,0]]}
 function smoothRing(r,subdiv){let n=r.length;return Array.from({length:(n-1)*subdiv+1},(_,i)=>{let j=Math.min(n-2,Math.floor(i/subdiv)),t=i/subdiv-j,a=r[j],b=r[j+1],p=r[Math.max(0,j-1)],q=r[Math.min(n-1,j+2)];return a.map((v,k)=>{let d=b[k]-v,dl=v-p[k],dr=q[k]-b[k],m0=dl*d>0?2*dl*d/(dl+d):0,m1=dr*d>0?2*dr*d/(dr+d):0;return (2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*m1})})}
 function ring(half){return half.concat(half.slice(1,-1).reverse().map(p=>[p[0],p[1],-p[2]]))}
 function loft(rings,material,center,close=true,skin=false,normalAdjust=null){const n=rings[0].length,ct=rings.length;let normals=rings.map((r,i)=>r.map((p,j)=>{let dx=sub(rings[Math.min(ct-1,i+1)][j],rings[Math.max(0,i-1)][j]),dv=sub(r[(j+1)%n],r[(j+n-1)%n]),nn=unit(cross(dx,dv));if(skin){nn=nn.map(v=>-v);if(Math.hypot(...nn)<.5)nn=i===0?[-1,0,0]:[1,0,0]}else if(dot(nn,sub(p,center(i)))<0)nn=nn.map(v=>-v);return normalAdjust?normalAdjust(i,j,nn):nn}));for(let i=0;i<ct-1;i++)for(let j=0;j<n;j++){let k=(j+1)%n,A=rings[i][j],B=rings[i+1][j],C=rings[i+1][k],D=rings[i][k],a=normals[i][j],b=normals[i+1][j],c=normals[i+1][k],d=normals[i][k],m=typeof material==='function'?material(i,j,n):material;if(dot(cross(sub(B,A),sub(C,A)),a)<0)quad(m,A,D,C,B,[a,d,c,b]);else quad(m,A,B,C,D,[a,b,c,d])}if(close)for(let i of [0,ct-1]){let r=rings[i],c=r.reduce((a,b)=>a.map((v,k)=>v+b[k]/n),[0,0,0]),nn=i===0?[-1,0,0]:[1,0,0],m=typeof material==='function'?'dark':material;for(let j=0;j<n;j++){let a=r[j],b=r[(j+1)%n];tri(m,c,i===0?b:a,i===0?a:b,[nn,nn,nn])}}}
 // Face shape is a smooth analytic surface x=f(y,z); no collapsed radial end normals.
 const middle=xs.map(p=>ring(smoothRing(halfBody(p),4)));
 function closeFace(r,sign,tip){let x0=r[0][0],tipX=X(tip),depth=Math.abs(x0-tipX),lo=Math.min(...r.map(p=>p[1])),hi=Math.max(...r.map(p=>p[1])),mid=(hi+lo)/2,half=(hi-lo)/2,w=Math.max(...r.map(p=>Math.abs(p[2])));const inward=-sign;
  const xx=(y,z)=>{let u=z/w,v=(y-mid)/half,base=depth*(.94*u*u+.21*v*v);let taper=Math.max(0,1-u*u)*Math.max(0,1-v*v);let sculpt=sign<0?.027*Math.exp(-(((v+.48)/.30)**2))*Math.exp(-((u/.78)**4))+.008*Math.exp(-(((v-.25)/.21)**2))*Math.exp(-((u/.74)**4)):.023*Math.exp(-(((v-.05)/.46)**4))*Math.exp(-((u/.43)**4));let chin=(sign<0?.105:.075)*Math.max(0,-v-.52)**1.4+ .018*u**4;return tipX+inward*(base+sculpt*taper+chin)};
  const shape=(p,rad)=>{let y=mid+(p[1]-mid)*rad,z=p[2]*rad;return [xx(y,z),y,z]};
  const nn=p=>{let e=.0001,y=p[1],z=p[2],dy=(xx(y+e,z)-xx(y-e,z))/(2*e),dz=(xx(y,z+e)-xx(y,z-e))/(2*e);return unit([sign,-sign*dy,-sign*dz])};
  let sections=Array.from({length:28},(_,i)=>r.map(p=>shape(p,1-i/28)));
  const orient=(A,B,C,D)=>{let n=[nn(A),nn(B),nn(C),nn(D)];if(dot(cross(sub(B,A),sub(C,A)),n[0])<0)quad('paint',A,D,C,B,[n[0],n[3],n[2],n[1]]);else quad('paint',A,B,C,D,n)};
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<r.length;j++){let k=(j+1)%r.length;orient(sections[i][j],sections[i+1][j],sections[i+1][k],sections[i][k]);}
  let c=[xx(mid,0),mid,0],inner=sections.at(-1);for(let j=0;j<r.length;j++){let A=inner[j],B=inner[(j+1)%r.length];if(dot(cross(sub(A,c),sub(B,c)),nn(c))<0)[A,B]=[B,A];tri('paint',c,A,B,[nn(c),nn(A),nn(B)])}return {ring:sections[0],normal:nn,edge:x0};
 }
 const frontR=closeFace(middle[0],-1,25),rearR=closeFace(middle.at(-1),1,344);
 for(let i=0;i<middle.length;i++){let x=xs[i];for(let face of [frontR,rearR]){let edge=face.edge,r=face.ring,weight=Math.max(0,1-Math.abs(X(x)-edge)/.32);if(weight>0)middle[i]=middle[i].map((p,j)=>[p[0]+(r[j][0]-edge)*weight**2,p[1],p[2]])}}
 loft(middle,'paint',i=>[middle[i][0][0],.5,0],false,true,(i,j,n)=>{let p=middle[i][j],d0=X(xs[i])-frontR.edge,d1=rearR.edge-X(xs[i]),face=d0<d1?frontR:rearR,d=Math.min(d0,d1),w=Math.max(0,1-d/.22)**2;if(w===0)return n;let nn=face.normal(p);return unit(n.map((v,k)=>v*(1-w)+nn[k]*w));});
 const bodyPaintLength=meshes.paint.positions.length;
 const cx=[...new Set([...Array.from({length:161},(_,i)=>103+219*i/160),...roof.map(r=>r[0]),106,108,110,118,126,134,142,146,153,156,198,199,202,203,207,208,214,265,270,274,276,279,288,293,305,313,315,316])].sort((a,b)=>a-b);
 const cabR=cx.map(p=>ring(smoothRing(halfRoof(p),4)));
 // Glass regions bounded by traced windscreen, roof, side-window and rear-window landmarks.
 function cabinMaterial(i,j,n){let x=(cx[i]+cx[i+1])/2,k=(Math.min(j+.5,n-j-.5))/4;
  if(k<4.0){if(x<114||x>313)return 'paint';if(x<156||x>276)return 'glass';if(x>203&&x<207)return 'dark';return 'roof'}
  if(k<4.45)return 'paint';
  if(k<7.55){let start=115+(7.55-k)*5.7,end=310-(7.55-k)*5.0;if(x<start||x>end)return 'paint';let bp=199+(7.55-k)*2.7;if(Math.abs(x-bp)<2.6)return 'dark';let cp=279-(7.55-k)*2.2;if(Math.abs(x-cp)<1.25)return 'dark';return 'glass'}return 'paint';
 }
 loft(cabR,cabinMaterial,i=>[X(cx[i]),Y(sample(roof,cx[i])[3]),0],true,true);
 // Ray-cast decals/trim onto the actual surface from the reference plane. Binned triangles
 // make projected seams and lens patches follow the shell instead of hovering above it.
 const shell=meshes.paint.positions.slice(0,bodyPaintLength);
 function projector(a,b,d,sign,rangeA,rangeB,shellData=shell){let n=48,bins=Array.from({length:n*n},()=>[]);let bin=(v,r)=>Math.max(0,Math.min(n-1,Math.floor((v-r[0])/(r[1]-r[0])*n)));for(let k=0;k<shellData.length;k+=9){let A=[shellData[k+a],shellData[k+3+a],shellData[k+6+a]],B=[shellData[k+b],shellData[k+3+b],shellData[k+6+b]];let lo=bin(Math.min(...A),rangeA),hi=bin(Math.max(...A),rangeA),l=bin(Math.min(...B),rangeB),h=bin(Math.max(...B),rangeB);for(let i=lo;i<=hi;i++)for(let j=l;j<=h;j++)bins[i*n+j].push(k)}return (u,v,offset=.002)=>{let best=-Infinity;for(let k of bins[bin(u,rangeA)*n+bin(v,rangeB)]){let A=shellData[k+a],B=shellData[k+b],a1=shellData[k+3+a]-A,b1=shellData[k+3+b]-B,a2=shellData[k+6+a]-A,b2=shellData[k+6+b]-B,det=a1*b2-b1*a2;if(Math.abs(det)<1e-12)continue;let f=((u-A)*b2-(v-B)*a2)/det,g=(a1*(v-B)-b1*(u-A))/det;if(f<-.0001||g<-.0001||f+g>1.0001)continue;let q=shellData[k+d]+f*(shellData[k+3+d]-shellData[k+d])+g*(shellData[k+6+d]-shellData[k+d]);best=Math.max(best,q*sign)}if(!Number.isFinite(best))return null;let out=[];out[a]=u;out[b]=v;out[d]=sign*(best+offset);return out}}
 const topP=projector(0,2,1,1,[-hl,hl],[-hw,hw]);const sideP=[projector(0,1,2,-1,[-hl,hl],[0,H]),projector(0,1,2,1,[-hl,hl],[0,H])];const endP=[projector(2,1,0,-1,[-hw,hw],[0,H]),projector(2,1,0,1,[-hw,hw],[0,H])];
 const q=Math.SQRT1_2,diagonal=[];for(let i=0;i<shell.length;i+=3){let x=shell[i],y=shell[i+1],z=shell[i+2];diagonal.push((x+y)*q,z,(-x+y)*q)}
 const diag=projector(0,1,2,1,[-2,2],[-hw,hw],diagonal),diagP=(u,v,o)=>{let p=diag(u,v,o);return p?[(p[0]-p[2])*q,(p[0]+p[2])*q,p[1]]:null};
 const D=(points,side)=>points.map(([x,y,z])=>[(X(x)+Y(y))*q,side*Z(z)]);
 function tube(m,pts,r=.002,sides=6){for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1];if(!a||!b||Math.hypot(...sub(a,b))>.22)continue;let d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);for(let j=0;j<sides;j++){let f=(p,k)=>p.map((x,l)=>x+r*(u[l]*Math.cos(k*2*Math.PI/sides)+v[l]*Math.sin(k*2*Math.PI/sides)));quad(m,f(a,j),f(a,j+1),f(b,j+1),f(b,j))}}}
 function path(m,poly,proj,r=.002,offset=.004){let pts=[];for(let i=0;i<poly.length-1;i++){let a=poly[i],b=poly[i+1],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.012));for(let j=0;j<n;j++){let t=j/n;pts.push(proj(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,offset))}}pts.push(proj(...poly.at(-1),offset));tube(m,pts,r)}
 // Polygon is decomposed by scanlines to make small surface-following triangles.
 function patch(m,poly,proj,offset=.006){let ys=poly.map(p=>p[1]),min=Math.min(...ys),max=Math.max(...ys),n=Math.max(3,Math.ceil((max-min)/.006));function spans(y){let hits=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}hits.sort((a,b)=>a-b);return hits}for(let i=0;i<n;i++){let y=min+(max-min)*(i+.00001)/n,y1=min+(max-min)*(i+.99999)/n,a=spans(y),b=spans(y1);if(a.length!==b.length)continue;for(let k=0;k<a.length;k+=2){let steps=Math.max(2,Math.ceil(Math.max(a[k+1]-a[k],b[k+1]-b[k])/.006));for(let j=0;j<steps;j++){let f=j/steps,g=(j+1)/steps,A=proj(a[k]+(a[k+1]-a[k])*f,y,offset),B=proj(a[k]+(a[k+1]-a[k])*g,y,offset),C=proj(b[k]+(b[k+1]-b[k])*g,y1,offset),D=proj(b[k]+(b[k+1]-b[k])*f,y1,offset);if(A&&B&&C&&D&&Math.max(Math.hypot(...sub(A,B)),Math.hypot(...sub(B,C)),Math.hypot(...sub(C,D)),Math.hypot(...sub(D,A)))<.14){let normal=unit(cross(sub(B,A),sub(C,A)));let dir=proj((a[k]+a[k+1])/2,y,offset+.01),base=proj((a[k]+a[k+1])/2,y,offset);if(dir&&base&&dot(normal,sub(dir,base))<0)quad(m,A,D,C,B);else quad(m,A,B,C,D)}}}}}
 const P=(points,side)=>points.map(([x,z])=>[X(x),side*Z(z)]), S=(points)=>points.map(([x,y])=>[X(x),Y(y)]), F=(points,side=1)=>points.map(([z,y])=>[side*Z(z),Y(y)]);
 for(let side of [-1,1]){let pr=sideP[side>0?1:0];
  // Side-view door boundaries and rocker/handle landmarks.
  for(let line of [[[117,93],[117,112],[117,135],[120,138]],[[199,90],[198,109],[198,137]],[[275,89],[271,101],[257,115],[248,130],[239,137]],[[120,138],[198,138],[232,138],[239,137]]])path('dark',S(line),pr,.0025,.014);
  for(let p of [[[180,96],[193,95],[193,97],[180,98]],[[250,94],[263,92.5],[263,95],[250,96]]])patch('dark',S(p),pr,.004);
  path('dark',S([[109,103],[114,102],[113,105],[106,105],[105,103],[109,103]]),pr,.0017,.004);
  // Hood seam traced from plan, front swept headlights, lens insert and LED outline.
  path('dark',P([[30,26],[41,34],[64,42],[94,46],[104,44]],side),topP,.0017,.007);
  // A single swept headlamp surface: matched landmarks from top + front + side,
  // projected along a front/up diagonal, not two intersecting planar stickers.
  // Single front lens projected onto the continuous fascia, with smooth contour.
  function round3(poly){return poly.flatMap((p,i)=>{let a=poly[(i+poly.length-1)%poly.length],z=poly[(i+1)%poly.length];return [p.map((v,k)=>v*.8+a[k]*.2),p,p.map((v,k)=>v*.8+z[k]*.2)]})}
  function roundPoly(poly){return poly.flatMap((p,i)=>{let a=poly[(i+poly.length-1)%poly.length],b=poly[(i+1)%poly.length];return [[p[0]*.8+a[0]*.2,p[1]*.8+a[1]*.2],p,[p[0]*.8+b[0]*.2,p[1]*.8+b[1]*.2]]})}
  let lamp=[[34,108,34],[40,106,42],[52,100,50],[69,94.5,57],[81,92,59],[76,99,61],[64,104,60],[48,111,52],[38,113,40]];
  patch('dark',D(round3(lamp),side),diagP,.006);
  let lens=[[38,108,38],[44,105.8,44],[55,100,51],[70,95,57.5],[77,94,59],[73,99,59.5],[62,103,58],[48,109,50],[41,111,42]];
  patch('headlamp',D(round3(lens),side),diagP,.009);
  patch('dark',D(round3([[46,106,45],[58,100,52],[70,96,57],[65,100,57],[53,105,51]]),side),diagP,.012);
  path('chrome',D([[40,109,40],[48,108,49],[60,103,57],[72,98,60],[77,95,59]],side),diagP,.0017,.014);
  patch('dark',F([[40,123],[60,123],[58,128],[43,127]],side),endP[0],.008);
  // Rear lens from rear and overhead landmarks.
  patch('dark',F(roundPoly([[26,103],[30,100],[37,97.5],[51,97.5],[57,99],[59,101.5],[59,106],[28,106.5]]),side),endP[1],.008);
  patch('tail',F(roundPoly([[28.5,103.5],[32,100.8],[38,99],[51,99],[56,100.5],[57.5,102.4],[57,104.6],[30,105]]),side),endP[1],.011);
  patch('dark',F(roundPoly([[33,103.5],[38,101.4],[50,101.4],[54,102.8],[54,103.8],[34,103.9]]),side),endP[1],.014);path('tail',F([[29,103.6],[34,100.6],[39,99.9],[51,99.9],[56,101.3],[57,103.8]],side),endP[1],.0025,.017);
  
  patch('tail',F([[38,129.5],[50,128.5],[55,129.4],[51,131],[39,131.5]],side),endP[1],.008);
  // Side mirrors: stalk attaches near the traced A-pillar and mirror shell follows top view.
  let mx=X(132),my=Y(86.5),mz=Z(69);tube('dark',[[mx+.065,my-.073,side*Z(48)],[mx+.045,my-.026,side*mz]],.023,10);ellipsoid('dark',[mx+.03,my-.006,side*mz],[.121,.043,.088]);ellipsoid('paint',[mx+.005,my+.018,side*mz],[.126,.048,.086]);ellipsoid('glass',[mx+.118,my+.004,side*mz],[.018,.034,.067]);
 }
 // Nose opening and lower bumper creases matched to front view proportions.
 patch('dark',F([[-39,131],[-34,134.5],[-27,135.3],[27,135.3],[34,134.5],[39,131],[35,129.8],[25,128.9],[-25,128.9],[-35,129.8]]),endP[0],.009);path('dark',F([[-35,109.5],[-27,111.5],[0,112.5],[27,111.5],[35,109.5]]),endP[0],.0016,.007);
 for(let y of [131,133,134.5])path('alloy',F([[-32,y],[32,y]]),endP[0],.0012,.007);
 // Body-coloured upper bumper; no artificial grille outline across the nose.
 
 path('dark',F([[-40,106],[-40,114],[-37,118],[-32,119],[32,119],[37,118],[40,114],[40,106]]),endP[1],.0018,.008);path('dark',F([[-12,108],[-12,118],[12,118],[12,108],[-12,108]]),endP[1],.0014,.008);
 patch('dark',F([[-48,138],[-40,135.5],[-28,134.5],[28,134.5],[40,135.5],[48,138],[41,140],[-41,140]]),endP[1],.008);
 function ellipsoid(m,c,r){let rings=[];for(let i=0;i<=12;i++){let t=-Math.PI/2+Math.PI*i/12; rings.push(Array.from({length:28},(_,j)=>{let a=j*2*Math.PI/28;return [c[0]+r[0]*Math.sin(t),c[1]+r[1]*Math.cos(t)*Math.cos(a),c[2]+r[2]*Math.cos(t)*Math.sin(a)]}))}loft(rings,m,()=>c,false)}
 // Correct nominal wheelbase and 18-inch rim/tyre proportions, with neutral center caps.
 for(let x of wc)for(let side of [-1,1]){let z=side*s.track/2;function rev(m,profile){let rings=profile.map(([d,r])=>Array.from({length:64},(_,i)=>{let a=i*2*Math.PI/64;return [x+r*Math.cos(a),wy+r*Math.sin(a),z+side*d]}));loft(rings,m,()=>[x,wy,z],false)}rev('rubber',[[-.122,.236],[-.12,.308],[-.095,.344],[-.055,wr],[.065,wr],[.108,.340],[.121,.30],[.124,.231]]);rev('alloy',[[.125,.233],[.135,.232],[.137,.219],[.126,.211]]);rev('dark',[[.09,.211],[.09,.002]]);rev('chrome',[[.101,.165],[.101,.003]]);for(let j=0;j<10;j++){let a=j*Math.PI/5,p=(r,da,d)=>[x+r*Math.cos(a+da),wy+r*Math.sin(a+da),z+side*d];quad('alloy',p(.043,-.26,.146),p(.216,-.065,.132),p(.218,.08,.132),p(.043,.26,.146));quad('chrome',p(.06,-.20,.148),p(.211,-.057,.134),p(.213,-.015,.135),p(.06,-.05,.148))}rev('alloy',[[.148,.055],[.151,.049],[.151,.001]])}
 return {id:s.id,name:s.name,body:s.body,make:s.make,generation:s.generation,branding:s.branding,units:'m',length:L,width:W,height:H,wheelbase:s.wheelbase,hood:s.hood,hoodDepth:s.hoodDepth,materials:{...materials,glass:[.085,.13,.16],roof:[.045,.065,.085],headlamp:[.52,.60,.66],alloy:[.32,.35,.39],chrome:[.66,.72,.76]},meshes};
}

const api={createSedan,createVehicle,specifications,materials};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GX3DModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
