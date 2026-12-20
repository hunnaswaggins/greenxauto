// 2023 short box, four full doors. Metres from the leading bumper.
// The forward fascia, corner returns and headlight lenses all share the
// same developed surface. u is distance along that surface, not world Z.
function supercrew(){
 const cab=3.891, bed=s.bed, start=.358, end=5.56, cowl=1.485;
 const deck=spline([[start,1.303],[1.14,1.328],[cowl,1.328],[1.714,1.31],[1.946,1.316],[2.13,1.364],[2.43,1.368],[3.89,1.391],[5.56,1.411]]);
 const floor=x=>x<.48?.455:x>5.13?.513:x>bed?.455:.419;
 const gate=5.76;
 const cut=.491, hz=.438, tall=.554;
 const archD=(x,y)=>hypot(min(abs(x-ax[0]),abs(x-ax[1]))/cut,max(0,y-hz)/tall);
 const waist=(x,y)=>{
   const h=deck(x),dd=archD(x,y);
   const arch=smooth((1.194-dd)/.131), fold=bell(dd-1.133,.025);
   const t=smooth((x-1.43)/.24)*smooth((4.2-x)/.19),k=.605+(x-1.5)*.022;
   let z=.979-.021*((y-.918)/.56)**2-.032*smooth((.516-y)/.109)
     +.010*smooth((y-h+.17)/.124)-.012*smooth((y-h+.07)/.07)
     +t*(.024*smooth((k+.035-y)/.076)-.022*smooth((k-.008-y)/.058)-.019*bell(y-k-.069,.105))
     +.006*bell(h-y-.166,.033);
   const peak=hw-.007*min(1,(dd-1.05)**2/.005)-.009*smooth((.561-y)/.112);
   z=mix(z,peak,arch)-.009*fold-.006*smooth((1.012-dd)/.012);
   if(x<.476)z+=.015*smooth((.504-x)/.119);
   if(x>5.31)z-=.011*smooth((x-5.31)/.257);
   return z;
 };
 const S=(t,d=0)=>(x,y)=>[x,y,t*(waist(x,y)+d)];
 // Small rounded rectangles with explicitly modelled bevels. All offsets
 // are absolute, to support the same tooling on opposite sides.
 function loop(pts,f,q=.23){return fillet(pts,q,4).map(([a,b])=>f(a,b))}
 function plaque(k,pts,f,guide,ink=null,rad=.004,q=.23){
   const a=loop(pts,f,q),c=times(a.reduce(plus),1/a.length);
   for(let i=0;i<a.length;i++)tri(k,c,a[i],a[(i+1)%a.length],guide);
   if(ink)tube(ink,a,rad,5,true);
 }
 function pad(k,pts,f,guide,d,edge=k,q=.2){
   const a=fillet(pts,q,4),outer=a.map(([u,y])=>f(u,y,d)),inner=a.map(([u,y])=>f(u,y,0));
   face(k,outer,guide);strip(edge,inner,outer,null,true);
 }

 function rail(k,p,f,r=.003,n=4){mappedLine(k,p,f,r,n)}
 function gasket(k,p,f,r=.003,q=.19){tube(k,loop(p,f,q),r,5,true)}
 // Outer side stampings stop at the two real wheel openings.
 for(const t of sides){
   const side=S(t), guide=Z(t);
   const levels=unique([0,.008,.019,.042,...seq(24,.063,.918),.951,.974,.991,1]);
   for(const [a,b,i] of [[start,cab,0],[bed,end,1]]){
     const w=ax[i],l=w-cut,h=w+cut;
     const lower=x=>x<l||x>h?floor(x):hz+tall*sqrt(max(0,1-((x-w)/cut)**2));
     const xs=unique([...seq(11,a,l),...seq(48,0,PI).map(u=>w-cut*cos(u)),...seq(i?19:68,h,b),l-.006,h+.006,l-.047,h+.047]);
     const bottom=x=>max(lower(x),floor(x));
     grid('paint',xs,levels,(x,u)=>side(x,mix(bottom(x),deck(x),u)),guide);
     // Rolled lip, depth of wheelhouse and rear lining.
     const row=xs.filter(x=>x>=l-.00001&&x<=h+.00001).map(x=>side(x,bottom(x)));
     const lip=row.map(([x,y,z])=>[x,y,z-t*.025]);
     strip('paint',row,lip,D);
     const well=lip.map(([x,y,z])=>[x,y,t*.609]);
     strip('liner',lip,well,D);face('liner',well,guide);
     for(const q of [-1,1]){
       const x=w+q*cut;
       const flat=xs.filter(v=>q*(v-x)>-.00001).map(v=>side(v,bottom(v)));
       strip('paint',flat,flat.map(([x,y])=>[x,y+.012,t*.826]),D);
       box('liner',x+(q<0?-.039:0),x+(q>0?.039:0),.379,.558,.63*t,.94*t);
     }
     wheel(w,t,r,i?.8675:.8625,s.tw);
   }
   // Inner door seals, cab/box gap and recess under the rocker.
   const ends=[[cab,R],[bed,F]];
   for(const [x,n] of ends){
     grid('paint',7,19,(u,v)=>{
       const y=mix(floor(x),deck(x),v);
       return [x,y,t*waist(x,y)*u];
     },n);
   }
   box('liner',cab-.022,bed+.022,.469,1.34,.058*t,.923*t);
   box('trim',1.451,3.896,.382,.442,.67*t,.928*t);
   const board=fillet(rect(1.468,3.903,.873,1.079,.042),.32).map(([x,z])=>[x,.341,z*t]);
   prism('trim',board,[0,.057,0],'vane');
   for(let i=0;i<5;i++){
     const z=.964+.021*i;
     box('rubber',1.517,3.865,.398,.404,t*z,t*(z+.009));
   }
   tube('alloy',[[1.473,.363,.996*t],[1.49,.363,t*1.055],[1.536,.363,t*1.078],[3.847,.363,t*1.078],[3.89,.363,t*1.046],[3.902,.363,t*.979]],.009);
   for(const x of [1.804,2.752,3.582])box('liner',x-.038,x+.038,.342,.401,t*.646,t*.994);
   // Full-length ladder rails, spring packs, axle shafts and step brackets.
   box('liner',.187,5.655,.353,.49,t*.45,t*.537);
   for(const x of ax){
     tube('trim',[[x,r,0],[x,r,t*.79]],.057,14);
     tube('anodized',[[x-.173,.361,t*.572],[x+.064,.646,t*.648]],.027);
   }
   for(let i=0;i<3;i++){
     tube('vane',seq(8,-.67+i*.072,.67-i*.072).map(u=>[ax[1]+u,.339+u*u*.29+.015*i,t*.564]),.017);
   }
 }
 box('liner',.329,5.642,.456,.731,-.791,.791);
 box('trim',1.479,3.915,.396,.796,-.88,.88);
 for(const x of ax)ell('trim',[x,.381,0],[.164,.138,.168]);
 tube('vane',[[1.13,.409,0],[4.627,.389,0]],.05,14);
 tube('anodized',[[2.32,.356,-.341],[4.09,.361,-.46],[4.612,.58,-.51],[5.211,.37,-.557],[5.535,.34,-.86]],.045);
 tube('rubber',[[5.283,.39,0],[5.283,.606,0]],.361,31);
 tube('vane',[[5.283,.368,0],[5.283,.404,0]],.233,19);
 const pipe=[[5.522,.34,-.85],[5.639,.334,-1.001]];
 tube('satin',pipe,.056,18);tube('liner',[pipe[0],[5.643,.334,-1.006]],.046,18);

 // Hood skin and fender tops share a perimeter with the nose. The raised
 // shoulders flatten out as they reach the wiper cowl.
 const brow=(x,u)=>{
   const v=abs(u), h=deck(x),a=smooth((cowl-x)/.58);
   return h+(.046+.021*a)*(1-v**5)+.023*bell(v-.665,.149)*(.27+.73*a)
     -.009*bell(v-.473,.08)*a-.012*smooth((v-.908)/.092)+.012*v**8;
 };
 function lid(x,u){
   return [x,brow(x,u),u*waist(x,deck(x))];
 }
 grid('paint',seq(26,start,cowl),seq(66,-1,1),lid,Y);
 const roll=.835, corner=1.133;
 function lead(u,y,d=0){
   const z=min(roll,abs(u)),t=u<0?-1:1,theta=clip((abs(u)-roll)/(corner-roll))*PI/2;
   const a=.082+.043*(z/roll)**2+.019*((y-1.052)/.415)**2;
   return [start-(start-a+d)*cos(theta),y,t*(z+(waist(start,y)-roll+d)*sin(theta))];
 }
 function noseTop(u){
   const v=min(1,(min(roll,abs(u))+.139*sin(clip((abs(u)-roll)/(corner-roll))*PI/2))/waist(start,deck(start)));
   return mix(brow(start,v)-.053-.007*v,deck(start),smooth((abs(u)-.841)/.292));
 }
 const step=u=>smooth((.658-abs(u))/.194),join=u=>.682+.077*step(u);
 const us=unique([...seq(64,-corner,corner),-roll,0,roll]);
 grid('paint',us,[0,.024,.079,.17,.35,.55,.78,.88,.951,.989,1],(u,v)=>{
   const y=mix(join(u),noseTop(u),v);
   return lead(u,y,-.017*smooth((v-.938)/.062)*smooth((corner-abs(u))/.16));
 },u=>[-1,0,Math.sign(u)*smooth((abs(u)-.81)/.175)]);
 function hoodArc(u,v){
   const p=lead(u,noseTop(u),-.017*smooth((corner-abs(u))/.16)),q=lid(start,p[2]/waist(start,deck(start)));
   return [mix(p[0],q[0],v),mix(p[1],q[1],1-(1-v)**3),mix(p[2],q[2],v)];
 }
 grid('paint',us,[0,.037,.105,.213,.38,.575,.804,1],hoodArc,Y);
 // Cowl and hood cut-lines, extending around the nose and over each fender.
 for(const t of sides){
   const edge=seq(19).map(v=>hoodArc(t*(.807-.006*v),v))
     .concat(seq(24,start,cowl).slice(1).map(x=>lid(x,t*(.801/waist(start,deck(start))+.05*(x-start)))));
   tube('seam',edge,.0035);
 }
 tube('seam',seq(43,-.807,.807).map(u=>hoodArc(u,0)),.004);
 // Inset black grille. Folded side bands run directly into the optical stacks.
 const half=spline([[.793,.472],[.807,.529],[.853,.607],[.887,.636],[1.175,.636],[1.228,.56],[1.238,.512]]);
 const GU=seq(36,-1,1),GV=seq(21,.793,1.238);
 grid('liner',GU,GV,(u,y)=>lead(u*half(y),y,.006),F);
 const rimPts=(extra,h)=>{
   const side=GV.map(y=>lead(half(y)+extra,y,h));
   return [...seq(16,-half(.793)-extra,half(.793)+extra).map(z=>lead(z,.793-extra,h)),
      ...side,...seq(16,half(1.238)+extra,-half(1.238)-extra).map(z=>lead(z,1.238+extra,h)),...side.reverse().map(([x,y,z])=>[x,y,-z])];
 };
 strip('trim',rimPts(0,.007),rimPts(.012,.034),F,true);
 strip('anodized',rimPts(.012,.034),rimPts(.024,.031),F,true);
 strip('paint',rimPts(.024,.031),rimPts(.035,.0),F,true);
 for(let j=-9;j<=9;j++){
   const u=.061*j;
   const a=.795+.055*smooth((abs(u)-.439)/.112),b=1.231-.049*smooth((abs(u)-.43)/.121);
   grid('trim',[u-.004,u,u+.004],seq(5,a,b),(w,y)=>lead(w,y,w===u?.02:.008),F);
 }
 for(const y of [.814,.852,.893,.957,.998,1.044,1.127,1.169,1.215]){
   const w=min(half(y-.016),half(y+.016))-.006;
   grid('trim',seq(27,-w,w),[0,.5,1],(u,v)=>lead(u,y+.013*v,.011+.01*sin(v*PI)),F);
 }
 for(const y of [.921,1.082]){
   const depths=[-.036,-.029,-.023,.021,.031,.037],ds=[.014,.038,.046,.046,.035,.012];
   grid('anodized',seq(34,-.66,.66),[0,1,2,3,4,5],(u,j)=>lead(u,y+depths[j],ds[j]),F);
   grid('alloy',seq(32,-.656,.656),[.017,.021],(u,v)=>lead(u,y+v,.047),F);
 }
 // Projector sockets and C-shaped light guides. The outside return
 // follows the leading corner of the fender, including the amber marker.
 for(const t of sides){
   const n=[-1,0,.26*t],f=d=>(u,y)=>lead(t*u,y,d);
   const lamp=[[.53,1.229],[.577,1.253],[.862,1.251],[.939,1.21],[.947,1.068],[.903,.857],[.854,.786],[.594,.784],[.56,.819],[.634,.91],[.634,1.139]];
   panel('matrix',lamp,f(.018),n,'seam',.008,.23);
   const bezel=[[.526,1.231],[.843,1.231],[.883,1.21],[.9,1.174],[.899,1.084],[.866,.898],[.833,.836],[.807,.816],[.605,.816]];
   rail('satin',bezel,f(.022),.02,5);
   rail('led',bezel,f(.036),.009,6);
   panel('amber',[[.911,1.168],[.94,1.151],[.933,1.04],[.896,.904],[.879,.923],[.907,1.081]],f(.028),n,null,0,.13);
   for(const [y,lo,hi] of [[.924,.66,.807],[1.093,.66,.834]]){
     const socket=rect(lo-.012,hi+.009,y-.068,y+.069,.012);
     plaque('liner',socket,f(.031),n,'vane',.004,.31);
     const lens=rect(lo+.009,hi-.01,y-.042,y+.048,.014);
     plaque('optic',lens,f(.039),n,'vane',.007);
     const lens2=rect(lo+.018,hi-.019,y-.032,y+.038,.012);
     plaque('matrix',lens2,f(.042),n);
     rail('alloy',[[lo+.005,y+.012],[lo+.02,y+.033],[hi-.021,y+.033],[hi-.007,y+.019]],f(.046),.004);
     rail('alloy',[[lo+.026,y-.039],[hi-.027,y-.039]],f(.045),.004);
     for(const w of [lo+.049,hi-.042]){
       plaque('optic',rect(w-.022,w+.022,y-.027,y+.026,.011),f(.044),n);
       rail('satin',[[w-.015,y-.022],[w+.003,y-.018],[w+.016,y-.01]],f(.045),.003);
     }
   }
   plaque('anodized',[[.641,1.011],[.834,1.009],[.827,.991],[.641,.986]],f(.036),n);
   rail('cut',[[.682,1.176],[.832,1.176],[.85,1.15]],f(.039),.007);
 }
 // Deep wraparound bumper. The black joint sweeps upward over the
 // middle section. Each end returns to the wheelhouse below the lamp.
 function bumper(u,y,d=0){
   const t=Math.sign(u)||1,w=abs(u),a=min(1,max(0,(w-.804)/.312))*PI/2;
   const x=.033+.037*(min(w,.804)/.804)**2+.027*smooth((.523-y)/.097);
   return [.358-(.358-x+d)*cos(a)+max(0,w-1.116),y,t*(min(w,.804)+(.194+d)*sin(a)-.012*smooth((.507-y)/.087))];
 }
 const BU=unique([...seq(76,-1.219,1.219),0,-1.116,1.116]);
 const bottom=u=>.392+.063*smooth((abs(u)-.697)/.515);
 const rel=[-.035,-.016,-.002,0,-.004,-.009,-.016,-.043];
 grid('paint',BU,[0,1,2,3,4,5,6,7],(u,j)=>bumper(u,mix(bottom(u),join(u)-.022,[0,.045,.132,.32,.72,.87,.962,1][j]),rel[j]),u=>[-1,0,Math.sign(u)*smooth((abs(u)-.751)/.267)]);
 const cap=u=>bumper(u,join(u)-.022,-.043);
 strip('liner',BU.map(cap),BU.map(u=>bumper(u,join(u)-.011,-.038)),F);
 strip('seam',BU.map(u=>bumper(u,join(u)-.011,-.038)),BU.map(u=>abs(u)<=corner?lead(u,join(u)):[start+abs(u)-corner,join(u),Math.sign(u)*waist(start,join(u))]),Y);
 strip('trim',BU.map(u=>bumper(u,bottom(u),-.035)),BU.map(u=>[.47,.387,bumper(u,bottom(u))[2]*.962]),D);
 for(const t of sides){
   const seam=seq(23).map(v=>S(t)(start,mix(join(corner),deck(start),v)));
   strip('paint',seam,seam.map(([x,y,z])=>[x-.023,y,z-t*.012]),Z(t));
   strip('paint',seam,seam.map(([x,y,z])=>[x+.025,y,z-t*.015]),Z(t));
   const path=seq(11,start,.515).map(x=>[x,.678,t*max(waist(x,.678)+.001,.994)]);
   tube('seam',path,.005,5);
   const f=d=>(u,y)=>bumper(u*t,y,d),n=[-1,0,.26*t];
   const housing=[[.503,.689],[.614,.643],[.939,.642],[.928,.571],[.875,.534],[.622,.534],[.553,.588]];
   panel('trim',housing,f(.008),n,'paint',.013,.202);
   panel('matrix',[[.599,.622],[.904,.622],[.851,.557],[.659,.561]],f(.016),n,'anodized',.007,.24);
   for(let i=0;i<5;i++){
     let x=.656+i*.039;
     plaque('cut',[[x,.603],[x+.033,.603],[x+.026,.573],[x+.008,.571]],f(.021),n);
   }
   rail('led',[[.66,.568],[.848,.568],[.869,.591]],f(.023),.006);
   face('paint',[[.461,.679,.978*t],[.465,.455,t*.971],[.42,.423,.804*t],[.327,.653,.891*t]],R);
 }
 // Pressed centre valance with black lower intake and two tow eyes.
 const air=y=>.408+.196*smooth((.599-y)/.161);
 grid('liner',seq(24,-1,1),seq(12,.409,.595),(u,y)=>bumper(u*air(y),y,.006),F);
 const frame=[[0,.61],[.415,.61],[.456,.596],[.556,.476],[.601,.433],[.646,.428]];
 for(const t of sides){
   const f=(u,y)=>bumper(u*t,y,.017);
   rail('paint',frame,f,.016,5);
   for(let j=0;j<4;j++){
     let y=.467+.033*j;
     rail('vane',[[0,y],[min(.38,air(y)-.042),y]],f,.008,10);
   }
   gasket('anodized',rect(.397,.521,.418,.461,.017),f,.009,.36);
   const z=.452*t;
   tube('trim',[[.124,.424,z],[.083,.405,z],[.055,.419,z],[.046,.441,z],[.102,.463,z]],.017,8);
 }
 grid('trim',seq(54,-1.206,1.206),[0,.067,.193,.61,.94,1],(u,v)=>{
   const y=.274+.074*smooth((abs(u)-.701)/.452);
   return bumper(u,mix(y,bottom(u)+.01,v),-.092+.043*v-.026*(1-v)**5);
 },u=>[-1,0,Math.sign(u)]);
 grid('vane',seq(28,-.522,.522),[.387,.397,.405,.418],(u,y)=>bumper(u,y,-.005),F);
 grid('anodized',seq(24,-.36,.36),[.395,.402],(u,y)=>bumper(u,y,.006),F);

 // Crew cab. A single set of perimeter stations defines the roof rails,
 // windshield edge, shoulder below the side glass and cab back.
 const crown=spline([[cowl,deck(cowl)],[1.515,1.344],[1.637,1.383],[1.765,1.504],[2.071,1.808],[2.162,1.885],[2.248,1.922],[2.347,1.93],[2.949,1.94],[3.607,1.935],[3.705,1.923],[3.755,1.887],[3.806,1.653],[3.866,1.433],[cab,deck(cab)]]);
 const paneZ=(x,y)=>{
   const d=y-deck(x);
   return waist(x,deck(x))-.15*d-.143*d*d-.012*smooth(d/.038)-.014*smooth((y-1.897)/.039);
 };
 const sideGlass=(t,d=0)=>(x,y)=>[x,y,t*(paneZ(x,y)+d)];
 function roof(x,v){
   const y=crown(x),u=abs(v),h=y+.021*(1-u**4);
   const a=smooth((x-cowl)/.244),b=smooth((2.32-x)/.28),c=smooth((x-3.719)/.15);
   const delta=.042*(1-u**3)*b+.036*(1-u**3)*c;
   const z=paneZ(x,y);
   const ribs=[.203,.42,.628].reduce((acc,w)=>acc+bell(u*z-w,.026),0);
   return [x,mix(lid(cowl,v)[1],h+delta-.007*ribs*smooth((x-2.383)/.154)*smooth((3.657-x)/.17),a),v*z];
 }
 const wind0=1.567, wind1=2.17, back0=3.762, back1=3.868;
 const capRatio=x=>x<=wind1?.918-.043*smooth((x-2.085)/.085)-.029*smooth((1.62-x)/.053):.924-.04*smooth((x-back1+.024)/.024)-.029*smooth((back0+.023-x)/.023);
 function roofBand(a,b,n,k='paint'){
   const steps=seq(n,a,b);
   if(k==='paint')grid(k,steps,seq(66,-1,1),roof,Y);
   else{
     const dir=a<2?[-.8,.6,0]:[1,.28,0];
     grid('glass',steps,seq(26,-1,1),(x,u)=>roof(x,u*capRatio(x)),dir);
     const outline=[];
     for(let t of sides){
       grid('paint',steps,4,(x,v)=>roof(x,t*mix(capRatio(x),1,v)),dir);
       outline.push(...steps.map(x=>roof(x,t*capRatio(x))).sort((p,q)=>t*(p[0]-q[0])));
       let x=t>0?b:a;
       outline.push(...seq(27,-1,1).slice(1,-1).map(u=>roof(x,-t*u*capRatio(x))));
     }
     tube('liner',outline,.013,6,true);
   }
 }
 roofBand(cowl,wind0,8);
 roofBand(wind0,wind1,23,'glass');roofBand(wind1,back0,31);roofBand(back0,back1,11,'glass');roofBand(back1,cab,5);
 // Header seal and two individual wiper blades.
 for(const t of sides){
   const shift=t>0?.438:-.429;
   const blade=seq(16,-1,1).map(v=>plus(roof(1.628+.015*t+.027*v+.007*v*v,shift+.37*v),[-.009,.01,0]));
   tube('trim',blade,.009);tube('liner',[roof(1.588,shift-.19),blade[7]],.013);
   tube('trim',seq(13,back0,back1).map(x=>plus(roof(x,.327*t),[.002,0,0])),.011);
   tube('seam',seq(30,2.2,3.712).map(x=>roof(x,t*.924)),.004);
 }
 const rearBase=seq(34,-1,1).map(v=>roof(cab,v));
 strip('paint',rearBase,rearBase.map(([x,y,z])=>[x,deck(cab),z]),R);
 const lampBack=(u,y)=>[3.774+.17*(1.925-y),y,u];
 plaque('liner',rect(-.238,.238,1.875,1.936,.022),lampBack,R,'trim',.006);
 plaque('brightRed',rect(-.151,.151,1.887,1.926,.013),(u,y)=>plus(lampBack(u,y),[.009,0,0]),R);
 for(const t of sides)plaque('cut',rect(.16,.219,1.887,1.924,.007),(u,y)=>plus(lampBack(u*t,y),[.009,0,0]),R);
 // The side apertures use their own sill and top splines. Separate the
 // painted pillars and rubber channels from the transmissive panes.
 const A=1.701,B=2.66,C=3.671;
 const sill=spline([[A,1.354],[1.731,1.332],[1.969,1.331],[2.02,1.363],[2.061,1.405],[2.105,1.414],[B,1.417],[3.576,1.429],[3.643,1.434],[C,1.461]]);
 const top=spline([[A,1.357],[1.722,1.384],[1.95,1.61],[2.146,1.794],[2.248,1.846],[2.381,1.863],[B,1.866],[3.516,1.86],[3.593,1.845],[3.64,1.8],[3.667,1.546],[C,1.462]]);
 const winx=unique([A,1.71,1.731,...seq(29,1.746,2.383),1.97,2.018,2.055,2.106,2.498,2.598,B,2.716,2.916,3.186,3.401,3.53,3.593,3.626,3.64,3.652,3.661,3.668,C]);
 for(const t of sides){
   const p=sideGlass(t),d=S(t,.0029),side=Z(t);
   for(const [a,b] of [[cowl,A],[C,cab]])grid('paint',seq(16,a,b),9,(x,u)=>p(x,mix(deck(x),crown(x),u)),side);
   grid('paint',winx,[0,.16,.45,.83,1],(x,u)=>p(x,mix(deck(x),sill(x),u)),side);
   grid('paint',winx,[0,.28,.57,.84,1],(x,u)=>p(x,mix(top(x),crown(x),u)),side);
   grid('glass',winx,9,(x,u)=>p(x,mix(sill(x),top(x),u)),side);
   const frame=[...winx.map(x=>p(x,top(x))),...winx.slice().reverse().map(x=>p(x,sill(x)))];
   tube('liner',frame,.015,6,true);
   const pillar=[[2.59,1.418],[2.607,1.869],[2.706,1.869],[2.713,1.418]];
   panel('trim',pillar,sideGlass(t,.008),side,'liner',.006,.016);
   rail('liner',[[B,1.418],[B,1.868]],sideGlass(t,.014),.005);
   tube('seam',seq(7,1.869,crown(B)).map(y=>p(B,y)),.0036);
   tube('vane',winx.map(x=>sideGlass(t,.008)(x,sill(x)-.013)),.006);
   tube('seam',seq(34,1.617,2.24).map(x=>p(x,crown(x)-.026)).concat(seq(16,2.24,3.636).map(x=>p(x,crown(x)-.031))),.0031);
   const skin=(x,y)=>y>deck(x)?sideGlass(t,.002)(x,y):d(x,y);
   const shut=p=>rail('seam',p,skin,.0034,16);
   shut([[1.62,crown(1.62)-.025],[1.577,1.28],[1.571,1.141],[1.594,.68],[1.618,.522],[1.65,.478],[1.701,.466],[3.678,.466],[3.729,.475],[3.758,.502],[3.787,.58],[3.788,1.314],[3.778,1.404],[3.74,1.646],[3.711,1.81],[3.681,1.872],[3.636,crown(3.636)-.031]]);
   shut([[B,1.417],[2.666,1.25],[2.676,.666],[2.675,.466]]);
   for(const x of [2.442,3.548]){
     const y=1.266+(x-2.442)*.013;
     const rim=rect(x-.102,x+.105,y-.031,y+.028,.024);
     plaque('anodized',rim,S(t,.004),side,'seam',.003,.43);
     const pull=rect(x-.092,x+.103,y-.013,y+.023,.012);
     pad('paint',pull,(x,y,h)=>S(t,h)(x,y),side,.029,'satin',.28);
     rail('seam',[[x+.064,y-.01],[x+.065,y+.022]],S(t,.03),.0025);
   }
   // Vertical extractor inset behind the front wheel.
   const port=[[1.333,1.272],[1.51,1.272],[1.512,1.231],[1.438,1.207],[1.503,1.027],[1.457,1.041],[1.366,1.192]];
   gasket('satin',port,S(t,.009),.009,.18);
   plaque('trim',rect(1.336,1.515,1.213,1.274,.014),S(t,.012),side,'anodized',.003);
   plaque('liner',[[1.364,1.219],[1.43,1.208],[1.495,1.029],[1.45,1.051]],S(t,.013),side,'anodized',.006);
   rail('anodized',[[1.363,1.255],[1.476,1.255]],S(t,.016),.006);
   // Sail panel and articulated mirrors. The glass faces the cab,
   // with a painted cap covering only the upper front of the housing.
   plaque('liner',[[1.692,1.329],[1.811,1.466],[1.849,1.483],[1.849,1.327]],sideGlass(t,.009),side,'trim',.01);
   tube('trim',[[1.804,1.367,t*.932],[1.849,1.358,t*1.022],[1.868,1.392,t*1.102]],.036,8);
   const shell=fillet(rect(.981,1.215,1.344,1.552,.04),.46,4);
   const ring=(x,a,b)=>shell.map(([z,y])=>[x-.46*(z-1.115),1.445+(y-1.445)*b,t*(1.098+(z-1.098)*a)]);
   const rings=[[1.772,.8,.77],[1.788,.93,.96],[1.845,.99,1],[1.903,1,.992],[1.922,.974,.959],[1.919,.895,.853],[1.909,.87,.834]].map(row=>ring(...row));
   for(let j=1;j<rings.length;j++){
     const a=rings[j-1],b=rings[j];
     for(let i=0;i<a.length;i++){
       const h=(i+1)%a.length,m=blend(a[i],a[h],.5);
       face(j<3&&m[1]>1.408?'paint':'trim',[a[i],a[h],b[h],b[i]],[j<3?-1:1,m[1]-1.445,m[2]-1.098*t]);
     }
   }
   face('paint',rings[0],F);face('optic',rings.at(-1),R);
   plaque('trim',rect(.994,1.178,1.383,1.455,.014),(u,y)=>[1.766-.46*(u-1.115),y,t*u],F);
   rail('satin',[[1.005,1.451],[1.156,1.451]],(u,y)=>[1.761-.46*(u-1.115),y,t*u],.005);
   // Single filler flap on the driver's bedside.
   if(t>0)gasket('seam',rect(4.054,4.207,1.134,1.294,.04),d,.0036,.41);
 }
 // Interior, including bench, front seat shoulder bolsters, wheel and dash.
 box('interior',1.573,3.846,.741,1.294,-.927,.927);
 box('trim',1.56,2.033,1.25,1.354,-.89,.89);
 cabinSeats(2.436,.931,.431,1.018);cabinSeats(3.452,.946,.47,.957);
 box('seat',3.449,3.645,.932,1.501,-.29,.29);
 tube('liner',seq(26,0,TAU).map(a=>[2.118+.063*sin(a),1.316+.167*sin(a),.453+.175*cos(a)]),.016,7);
 tube('trim',[[1.978,1.287,.447],[2.142,1.308,.447]],.047);
 box('liner',2.098,2.147,1.687,1.749,-.123,.123);
 box('trim',2.092,2.113,1.719,1.842,-.012,.012);
 // Box. Inner liner, independent raised ribs, rounded wheel tubs and
 // tie-downs leave the short bed genuinely open behind the rear glass.
 const loadY=.866,frontWall=bed+.045,tailWall=5.647;
 box('liner',bed,tailWall,.727,loadY,-.837,.837);
 box('trim',bed,frontWall,loadY,deck(bed),-.913,.913);
 for(let i=-9;i<=9;i++){
   const z=i*.081;
   const path=fillet(rect(frontWall+.023,tailWall-.033,z-.023,z+.023,.014),.3,2).map(([x,u])=>[x,loadY,u]);
   prism('trim',path,[0,.016,0]);
   if(i%2===0)box('vane',frontWall-.005,frontWall+.015,loadY+.023,1.336,z-.031,z+.031);
 }
 for(const t of sides){
   const z=t*.828;
   box('trim',bed,tailWall,.785,1.39,z,t*.924);
   const tub=fillet([[4.109,.868],[4.206,1.029],[4.312,1.086],[4.979,1.086],[5.104,1.024],[5.201,.868]],.412,4);
   prism('vane',tub.map(([x,y])=>[x,y,.644*t]),[0,0,.222*t],'trim');
   for(let i=0;i<4;i++)box('trim',4.342+i*.16,4.397+i*.16,1.082,1.096,.664*t,.83*t);
   for(const x of [4.104,5.493]){
     box('liner',x-.067,x+.065,.906,1.355,t*.787,t*.846);
     gasket('anodized',rect(x-.03,x+.03,.974,1.05,.018),(a,b)=>[a,b,.781*t],.007);
     box('satin',x-.019,x+.019,1.24,1.29,t*.78,t*.797);
   }
   // Side caps and stake pockets.
   const railH=x=>deck(x)+.014;
   grid('paint',seq(33,bed,end),[0,.31,.727,1],(x,u)=>[x,deck(x),t*mix(.809,waist(x,deck(x)),u)],Y);
   grid('trim',seq(26,bed,tailWall),[0,.03,.19,.36,.94,1],(x,u)=>[x,railH(x)-.012*(2*u-1)**8,t*mix(.796,.956,u)],Y);
   for(const x of [4.104,5.431])plaque('liner',rect(x-.044,x+.044,.846,.909,.015),(x,z)=>[x,railH(x)+.002,z*t],Y,'anodized',.003);
 }
 // A shallow two-step pressing on the top and bottom edge of the gate.
 // The centre remains smooth and decal friendly.
 function tail(z,y,d=0){
   const v=abs(z), bevel=smooth((v-.508)/.206);
   const lower=.863+.061*(1-bevel),upper=1.336-.055*bevel;
   const dx=.01-.021*smooth((.816-y)/.032)+.014*smooth((y-lower+.05)/.048)
      -.008*smooth((y-lower)/.02)+.021*smooth((y-upper+.05)/.041)
      -.014*smooth((y-upper-.02)/.043)-.01*(v/.83)**4;
   return [gate+dx+d,y,z];
 }
 const gateW=.824;
 const gy=unique([.785,.803,.811,...seq(18,.821,.975),1.085,1.174,...seq(16,1.226,1.396)]);
 grid('paint',seq(62,-gateW,gateW),gy,(u,y)=>{
   const shift=.06*(.5-smooth((abs(u)-.508)/.206));
   return tail(u,y+shift*bell(y-.886,.082)-shift*bell(y-1.302,.069));
 },R);
 box('liner',tailWall,gate-.023,loadY,1.405,-.838,.838);
 box('trim',tailWall-.012,gate+.023,1.396,1.425,-.826,.826);
 grid('trim',seq(26,-.822,.822),[1.383,1.398,1.415],(z,y)=>tail(z,y,.006),R);
 const handle=rect(-.231,.231,1.293,1.399,.032);
 panel('vane',handle,(z,y)=>tail(z,y,.012),R,'seam',.007,.31);
 plaque('liner',rect(-.134,.134,1.311,1.361,.013),(z,y)=>[5.821,y,z],R,'trim',.006);
 plaque('anodized',rect(-.129,.129,1.351,1.375,.008),(z,y)=>[5.824,y,z],R);
 tube('matrix',[[5.813,1.34,.181],[5.831,1.34,.181]],.018,10);
 tube('optic',[[5.83,1.34,.181],[5.834,1.34,.181]],.009,10);
 // Tail light surface bends continuously into the rear quarter. The red
 // perimeter narrows at the bottom on the side, retaining two clear lenses.
 const rearU=1.183;
 function turn(u,y,d=0){
   const t=Math.sign(u)||1,v=abs(u),theta=clip((v-.913)/.127)*PI/2;
   const x=gate-.019-(gate-.019-end-.061)*clip((v-1.04)/(rearU-1.04));
   return [x-(.061+d)*(1-cos(theta))+d,y,t*(min(.913,v)+(waist(end,y)-.913+d)*sin(theta))];
 }
 for(const t of sides){
   const arc=seq(28,.829,rearU),f=d=>(u,y)=>turn(t*u,y,d);
   grid('paint',arc,seq(16,.784,deck(end)),f(0),u=>[1-smooth((u-.9)/.15),0,t*smooth((u-.9)/.15)]);
   grid('paint',arc,5,(u,v)=>blend(f(0)(u,deck(end)),[end,deck(end),.829*t],v),Y);
   // Side wrap from the tail lamps down to the top of the bumper.
   strip('paint',arc.map(u=>f(0)(u,.784)),arc.map(u=>f(-.008)(u,.752)),[1,0,t]);
   box('trim',5.19,5.52,.478,.57,.703*t,.89*t);
   box('liner',5.515,5.721,.69,.85,.78*t,.896*t);
   // Closed return at the back of the cab and the bed rail cap.
   strip('trim',arc.map(u=>f(-.009)(u,deck(end))),arc.map(u=>f(-.009)(u,deck(end)+.012)),[1,.21,t]);
   strip('trim',arc.map(u=>f(-.009)(u,deck(end)+.012)),arc.map(u=>[end,deck(end)+.012,.827*t]),Y);
   const upper=seq(20,.791,1.406);
   strip('seam',upper.map(y=>tail(.824*t,y)),upper.map(y=>f(0)(.829,y)),R);
   tube('seam',upper.map(y=>tail(.824*t,y)),.0048,5);
   const lamp=[[.843,1.277],[1.139,1.277],[1.166,1.224],[1.162,1.129],[1.065,.878],[1.015,.838],[.846,.833]];
   const trim=[[.853,1.257],[1.126,1.256],[1.148,1.223],[1.141,1.145],[1.046,.89],[1.012,.86],[.854,.855]];
   const pairs=seq(22,0,1);
   const optics=(v,y,d)=>f(d)(mix(.844,1.031+.129*smooth((y-.83)/.309),v),y);
   const normal=(v,y,[x,h,z])=>[1-smooth((5.74-x)/.075),0,t*smooth((abs(z)-.914)/.055)];
   grid('tail',pairs,seq(17,.839,1.27),(v,y)=>optics(v,y,.009),normal);
   grid('reflector',pairs,seq(12,.864,1.246),(v,y)=>optics(.047+.865*v,y,.012),normal);
   rail('seam',[...lamp,lamp[0]],f(.008),.006,8);
   rail('brightRed',[...trim,trim[0]],f(.017),.014,9);
   rail('tail',[[.871,1.198],[.973,1.198],[1.091,1.193],[1.079,1.115],[1.047,1.027],[1.003,.941],[.888,.938]],f(.023),.023,8);
   for(const y of [.917,1.176]){
     const high=y>1;
     const w=high?1.081:.999;
     const lens=(u,v,d=.028)=>f(d)(mix(.856,w,u),y+(v-.5)*(high?.101:.073));
     grid('satin',seq(18),4,lens,normal);
     grid('rim',seq(18,.103,.922),[.203,.691],(u,v)=>lens(u,v,.031),normal);
     for(let j=1;j<=7;j++)tube('cut',[lens(j/8,.19,.032),lens(j/8,.726,.032)],.002,4);
   }
   grid('tail',seq(15,.856,.996),[.974,1.136],(u,y)=>f(.033)(u,y),normal);
   grid('reflector',seq(12,.865,.977),[.997,1.118],(u,y)=>f(.035)(u,y),normal);
   for(let i=0;i<3;i++){
     const y=1.012+.039*i;
     rail('brightRed',[[.871,y],[.934,y],[.966,y+.008]],f(.037),.004,6);
   }
 }
 // Rear step bumper, upper tread, trailer socket and square receiver.
 const bumperWidth=1.245;
 function stern(u,y,d=0){
   const t=Math.sign(u)||1,v=abs(u),a=clip((v-.842)/.158)*PI/2;
   return [L-.102+(.102+d)*cos(a)-max(0,v-1.0),y,t*(min(.842,v)+(.157+d)*sin(a)-.012*smooth((.588-y)/.078))];
 }
 const BR=unique([...seq(68,-bumperWidth,bumperWidth),-.375,.375,-.285,.285]);
 const wing=u=>smooth((abs(u)-.279)/.114);
 grid('liner',BR,6,(u,v)=>stern(u,mix(.497,.763,v),-.031-.043*(1-wing(u))),u=>[1,0,Math.sign(u)]);
 grid('trim',BR,4,(u,v)=>stern(u,mix(.715,.774,v),-.011-.068*(1-wing(u))),u=>[1,0,Math.sign(u)]);
 strip('trim',BR.map(u=>stern(u,.774,-.011-.068*(1-wing(u)))),BR.map(u=>[min(5.678,stern(u,.774)[0]),.774,stern(u,.774)[2]*.925]),Y);
 strip('liner',BR.map(u=>stern(u,.495,-.03)),BR.map(u=>[min(5.618,stern(u,.495)[0]),.511,stern(u,.495)[2]*.886]),D);
 for(const t of sides){
   const rows=[.501,.516,.539,.589,.677,.693,.705],ds=[-.037,-.008,0,0,0,-.004,-.021];
   grid('paint',seq(28),[0,1,2,3,4,5,6],(v,i)=>stern(t*mix(.294+.472*(rows[i]-.501),bumperWidth-.027*(1-i/6),v),rows[i],ds[i]),v=>[1-smooth((v-.51)/.231),0,t*smooth((v-.51)/.231)]);

   for(let i=0;i<14;i++){
     const z=.427+.032*i;
     box('vane',5.773,5.847,.774,.778,t*z,t*(z+.019));
   }
   box('trim',5.785,5.829,.569,.676,.195*t,.254*t);
   plaque('liner',rect(.202,.24,.596,.659,.009),(u,y)=>[5.832,y,t*u],R);
   for(const z of [.481,.846])tube('anodized',[[5.872,.607,t*z],[5.884,.607,t*z]],.015,10);
 }
 plaque('trim',rect(-.167,.167,.532,.701,.01),(u,y)=>[5.82,y,u],R,'vane',.006);
 for(const t of sides)for(const y of [.548,.685])tube('satin',[[5.819,y,t*.123],[5.828,y,t*.123]],.005,6);
 box('trim',5.521,5.706,.383,.497,-.482,.482);
 box('vane',5.574,5.859,.36,.45,-.047,.047);
 box('trim',5.841,5.873,.354,.456,-.052,.052);
 box('liner',5.87,5.875,.369,.441,-.036,.036);
 for(const t of sides)tube('trim',[[5.72,.409,.04*t],[5.791,.363,.108*t],[5.812,.406,.134*t],[5.694,.445,.121*t]],.016);
}
