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
 // The only replacement in R16.3 is the forward clip. Its end station
 // uses the existing hood and fender coordinates at x = 358 mm.
 const shoulder=.816, corner=1.147,radial=(u)=>clip((abs(u)-shoulder)/(corner-shoulder))*PI/2;
 function front(u,y,d=0){
   const a=radial(u),v=min(abs(u),shoulder),t=u<0?-1:1;
   const back=.091+.035*(v/shoulder)**2+.009*((y-.996)/.32)**2;
   return [start-(start-back+d)*cos(a),y,t*(v+(waist(start,y)-shoulder+d)*sin(a))];
 }
 const outward=u=>[-cos(radial(u)),0,Math.sign(u)*sin(radial(u))];
 const lip=u=>1.307-.011*(min(1,abs(u)/shoulder))**2+.007*smooth((abs(u)-shoulder)/(corner-shoulder));
 const joint=u=>.692+.071*smooth((.661-abs(u))/.188);
 const stations=unique([...seq(44,-shoulder,shoulder),...sides.flatMap(t=>seq(22,shoulder,corner).map(v=>v*t))]);
 const browInset=u=>-.008*smooth((corner-abs(u))/.18);
 // Keep the original rail exactly. The seam tubing transports its local
 // axes along this curve all the way to the windshield.
 const edgeStart=z=>{
   const a=z/waist(start,deck(start)),y=brow(start,a)-.053-.007*a;
   const x=.082+.043*(z/.835)**2+.019*((y-1.052)/.415)**2;
   return [start-(start-x-.017),y,z];
 };
 const weight=u=>smooth(1-abs(abs(u)-.804)/.077);
 const nose=(u,v)=>{
   const point=front(u,mix(joint(u),lip(u),v),browInset(u)*smooth((v-.945)/.055));
   if(abs(u)>.725&&abs(u)<.882){
     const a=edgeStart(abs(u));
     const w=weight(u)*smooth((v-.94)/.06);
     point[0]=mix(point[0],a[0],w);
     point[1]=mix(point[1],a[1],w);
   }
   return point;
 };
 grid('paint',stations,[0,.025,.06,.103,.135,.192,.26,.45,.633,.867,.95,.986,1],nose,outward);
 // Rolled steel front edge. The diagonal crease on each side fades
 // into the existing twin stampings, leaving a straight shut line.
 function rollOver(u,v){
   const p=nose(u,1),q=lid(start,p[2]/waist(start,deck(start)));
   const s=1-(1-v)**2.5;
   const w=weight(u);
   return [mix(p[0],q[0],mix(v**1.52,v,w)),mix(p[1],q[1],mix(s,1-(1-v)**3,w)),p[2]];
 }
 grid('paint',stations,[0,.027,.071,.117,.192,.301,.436,.689,.848,1],rollOver,Y);
 tube('seam',seq(52,-.807,.807).map(u=>rollOver(u,.043*(1-weight(u)))),.0035);
 for(const t of sides){
   const edge=seq(19).map(v=>{
     const z=t*(.807-.006*v),p=edgeStart(abs(z)),q=lid(start,z/waist(start,deck(start)));
     return [mix(p[0],q[0],v),mix(p[1],q[1],1-(1-v)**3),mix(z,q[2],v)];
   }).concat(seq(24,start,cowl).slice(1).map(x=>lid(x,t*(.801/waist(start,deck(start))+.05*(x-start)))));
   tube('seam',edge,.0035);
   // Backing for the return where the lamp meets the fender.
   const seam=seq(25).map(v=>S(t)(start,mix(joint(corner),deck(start),v)));
   for(const delta of [-.022,.022])strip('paint',seam,seam.map(([x,y,z])=>[x+delta,y,z-t*.012]),Z(t));
 }
 // Model each stepped section with separate riser and face materials.
 // Sweeping across the curved plane keeps the grille and lamp depths
 // aligned all the way into the corners, including oblique views.
 const sections=(k,us,profile,fn,n=F)=>{
   for(let i=1;i<profile.length;i++){
     const [a,b]=profile[i-1],[c,d,m]=profile[i];
     grid(m||k,us,1,(u,v)=>fn(u,mix(a,c,v),mix(b,d,v)),n);
   }
 };
 function ribbon(k,map,row,offset,n=F){
   const a=row.map(([u,y,d])=>map(u,y,d));
   const b=row.map(([u,y,d])=>map(u+offset[0],y+offset[1],d+(offset[2]||0)));
   strip(k,a,b,n);
 }
 // Grille throat, with chamfered corners and a broad satin return.
 const rimCorners=[
   [0,.827],[.472,.827],[.516,.836],[.58,.897],[.591,.922],
   [.591,1.144],[.58,1.169],[.521,1.221],[.476,1.229],[0,1.229]
 ];
 const opening=rimCorners.concat(rimCorners.slice(1,-1).reverse().map(([u,y])=>[-u,y]));
 const centerY=1.028;
 function hoop(w,h,d){
   const line=fillet(opening.map(([u,y])=>[u*(1+w/.591),y+(y-centerY)*h/.201]),.338,3);
   return line.flatMap((p,i)=>{
     const q=line[(i+1)%line.length];
     const n=i%4===3?(abs(p[0]-q[0])>.18?14:4):1;
     return seq(n).slice(0,-1).map(t=>front(mix(p[0],q[0],t),mix(p[1],q[1],t),d));
   });
 }
 const widthAt=spline([[.827,.479],[.836,.516],[.897,.58],[.922,.591],[1.144,.591],[1.169,.58],[1.221,.521],[1.229,.476]]);
 grid('liner',seq(32,-1,1),seq(22,.822,1.233),(u,y)=>front(u*(widthAt(y)+.008),y,.004),F);
 let ring0=hoop(-.005,-.005,.004);
 for(const [k,w,h,d] of [
   ['vane',-.004,-.004,.028],['anodized',.004,.003,.039],['satin',.009,.008,.043],
   ['cut',.014,.012,.044],['rim',.039,.034,.042],['chrome',.047,.041,.034],
   ['anodized',.05,.044,.021],['seam',.056,.048,.003]
 ]){
   const ring1=hoop(w,h,d);strip(k,ring0,ring1,F,true);ring0=ring1;
 }
 // Deep vertical vanes in three tiers. The narrower secondary blades
 // are set behind the main uprights and the two horizontal cross members.
 for(let j=-13;j<=13;j++){
   const u=j*.043,w=abs(j)%4===2?.015:.003;
   const a=.831+.073*smooth((abs(u)-.463)/.115),b=1.225-.064*smooth((abs(u)-.458)/.119);
   const z=abs(j)%4===2?.036:.014;
   sections('trim',seq(5,a,b),[[-w,.005],[-w*.84,z,'vane'],[-w*.31,z+.002,abs(j)%4===2?'satin':'trim'],[w*.74,z],[w,.005]],(y,v,d)=>front(u+v,y,d));
 }
 for(const y of [.873,1.027,1.181]){
   const w=widthAt(y)-.016;
   sections('vane',seq(24,-w,w),[[y-.005,.009],[y-.003,.022],[y+.002,.022],[y+.005,.012]],front);
 }
 const crossMember=(u,y,d)=>front(u,y,d+.003*smooth((abs(u)-.459)/.124));
 for(const y of [.954,1.101]){
   const ends=seq(40,-.595,.595);
   sections('anodized',ends,[[y-.03,.008],[y-.026,.04,'vane'],[y-.018,.045,'chrome'],
     [y-.009,.048,'anodized'],[y+.004,.049,'satin'],[y+.008,.049,'cut'],[y+.015,.047,'rim'],
     [y+.024,.043,'chrome'],[y+.03,.021,'vane']],crossMember);
 }
 // Flat, unlettered front camera mount behind the rails.
 plaque('vane',rect(-.099,.099,.968,1.087,.027),(u,y)=>front(u,y,.039),F,'trim',.004);
 plaque('liner',rect(-.068,.068,.988,1.066,.021),(u,y)=>front(u,y,.044),F,'anodized',.003);
 tube('trim',[[.048,1.027,0],[.033,1.027,0]],.028,15);
 tube('optic',[[.034,1.027,0],[.031,1.027,0]],.017,15);
 // Square headlight buckets with a full-height return at the outer
 // edge, chrome shoulder extensions and a horizontal amber signal.
 for(const t of sides){
   const map=(u,y,d)=>front(t*u,y,d),n=[-1,0,.286*t];
   const form=(k,poly,d,q=.24,edge=null,r=.003)=>panel(k,poly,(u,y)=>map(u,y,d),n,edge,r,q,3);
   const path=(k,line,d,r)=>rail(k,line,(u,y)=>map(u,y,d),r,5);
   // The perimeter and face are drawn as constant-height strips so the
   // curved outer lens stays tight to the metal over its whole height.
   const left=spline([[.769,.545],[.813,.58],[.87,.641],[1.174,.641],[1.226,.596],[1.27,.53]]);
   const right=spline([[.769,.82],[.791,.861],[.872,.91],[1.113,.956],[1.217,.957],[1.26,.926],[1.27,.827]]);
   const Hs=unique([.769,.776,.788,.804,...seq(16,.814,1.219),1.238,1.25,1.26,1.267,1.27]);
   grid('matrix',Hs,seq(14),(y,a)=>map(mix(left(y),right(y),a),y,.013),n);
   for(const curve of [left,right])strip('trim',Hs.map(y=>map(curve(y),y,.013)),Hs.map(y=>map(curve(y),y,-.002)),n);
   for(const y of [.769,1.27])strip('trim',seq(12,left(y),right(y)).map(u=>map(u,y,.013)),seq(12,left(y),right(y)).map(u=>map(u,y,0)),n);
   const limits=[...Hs.map(y=>map(left(y),y,.014)),...seq(9,left(1.27),right(1.27)).slice(1,-1).map(u=>map(u,1.27,.014)),
      ...Hs.slice().reverse().map(y=>map(right(y),y,.014)),...seq(10,right(.769),left(.769)).slice(1,-1).map(u=>map(u,.769,.014))];
   tube('seam',limits,.005,5,true);
   // Wide brushed inner cheek. This bridges the two rails with the lamp,
   // so the lamp is a separate box and the bars terminate in the grille.
   form('vane',[[.573,1.25],[.687,1.25],[.685,.789],[.568,.789],[.638,.871],[.644,1.16]],.023,.04);
   for(const [a,b] of [[.879,1.006],[1.018,1.172]]){
     sections('rim',seq(5,.64,.695),[[a,.024],[a+.008,.035,'chrome'],[a+.027,.039,'anodized'],[a+.058,.04,'rim'],[b-.019,.038,'satin'],[b-.006,.04,'rim'],[b,.024,'anodized']],map,n);
   }
   form('rim',[[.566,1.25],[.687,1.25],[.687,1.17],[.642,1.17]],.034,.09);
   form('chrome',[[.554,.791],[.643,.887],[.687,.887],[.687,.791]],.032,.08);
   // Faceted reflector cups with corneal highlights and cutoff shields.
   function reflector(lo,hi,bottom,top){
     const mid=(lo+hi)/2,h=(bottom+top)/2,upper=h>1;
     const section=(wx,hy,d)=>fillet(rect(mid-(hi-lo)*wx,mid+(hi-lo)*wx,h-(top-bottom)*hy,h+(top-bottom)*hy,.008),.31,3)
       .map(([u,y])=>map(u+(upper?.005:.024)*((y-h)/(top-bottom))*smooth((u-lo)/.1),y,d));
     let prev=section(.504,.504,.018);
     for(const [k,x,y,d] of [['chrome',.476,.46,.037],['rim',.457,.432,.038],['satin',.37,.336,.029],['optic',.289,.273,.022]]){
       const cur=section(x,y,d);strip(k,prev,cur,n,true);prev=cur;
     }
     face('matrix',prev,n);
     // Mirror facets cut into the two reflector cups. The outer ends
     // share a common edge to keep the highlights inside the lens.
     for(const a of sides){
       const y0=h+a*.028,y1=a>0?top-.013:bottom+.013;
       const blade=(f,y,d,w)=>map(mid+w*f+(upper?0:.019)*(y-h)/(top-bottom)*smooth((f+1)*.6),y,d);
       const r=(hi-lo)*.442;
       for(let i=0;i<12;i++){
         const f=i/6-1,b=(i+1)/6-1;
         const faceRow=(x,y,d)=>[blade(f,y,d,x),blade((f+b)/2,y,d+.0027,x),blade(b,y,d,x)];
         const low=faceRow(.038,y0,.03),high=faceRow(r,y1,.039);
         strip(a>0?(i%3===0?'satin':'anodized'):(i%3===0?'optic':'satin'),low,high,n);
       }
     }
     const lens=rect(mid-.054,mid+.054,h-.032,h+.037,.022);
     form('optic',lens,.034,.33,'anodized',.003);
     path('rim',[[mid-.033,h+.015],[mid-.021,h+.026],[mid+.023,h+.023]],.037,.003);
     path('cut',[[mid-.022,h+.021],[mid-.011,h+.023]],.038,.004);
     path('anodized',[[mid-.025,h-.015],[mid+.023,h-.011]],.036,.004);
     ribbon('anodized',map,[[lo+.009,h-.027,.038],[mid,h-.021,.034],[hi-.008,h-.026,.038]],[0,.011,0],n);
     path('satin',[[lo+.009,h-.024],[hi-.009,h-.024]],.038,.0027);
   }
   reflector(.682,.871,1.049,1.235);
   reflector(.682,.848,.817,.986);
   // Prismatic outer flutes, stepped reflector and clear perimeter.
   for(let j=0;j<4;j++){
     const u=.878+j*.004;
     path(j%2?'satin':'optic',[[u,1.198],[u,1.063]],.023,.0025);
   }
   const amber=[[.68,.989],[.86,.989],[.88,1.045],[.68,1.045]];
   form('amber',amber,.036,.15,'chrome',.0036);
   for(let j=0;j<14;j++){
     const u=.688+.013*j;
     path(j%4?'turn':'amber',[[u,.998],[u+.004,1.038]],.04,.0025);
   }
   form('amber',[[.938,1.179],[.953,1.177],[.943,1.081],[.909,.914],[.894,.91],[.926,1.079]],.021,.08);
   const upper=[[.547,1.25],[.843,1.25],[.89,1.246],[.915,1.223],[.915,1.155],[.906,1.074],[.865,.873],[.839,.813],[.816,.797],[.575,.797]];
   path('satin',upper,.026,.016);
   path('led',upper,.035,.009);
   path('cut',[[.896,1.221],[.899,1.162],[.88,1.053],[.847,.877],[.82,.822]],.029,.005);
   path('trim',[[.678,.812],[.678,1.237]],.042,.004);
   path('rim',[[.648,1.004],[.675,1.004]],.042,.004);
 }

 // A continuous bumper stamping returns into the existing arch at
 // x = 461 mm. The centre opening is cut into its lower boundary.
 function bumper(u,y,d=0){
   const t=u<0?-1:1,v=abs(u),z=min(.798,v),a=clip((v-.798)/.318)*PI/2;
   const set=.008+.051*(z/.798)**2+.004*smooth((.509-y)/.105);
   return [start-(start-set+d)*cos(a)+max(0,v-1.116),y,t*(z+(.198+d-.016*smooth((.512-y)/.062))*sin(a))];
 }
 const shoulderEnd=1.219;
 const lower=spline([[0,.612],[.425,.612],[.47,.604],[.495,.583],[.585,.455],[.609,.428],[.645,.416],[.79,.416],[1.046,.442],[shoulderEnd,.455]]);
 const faceOffset=u=>.008-.011*smooth((abs(u)-.45)/.204);
 const BU=unique([...seq(16,0,.425),...seq(23,.425,.645),...seq(13,.645,.798),...seq(25,.798,1.116),...seq(4,1.116,shoulderEnd)]);
 for(const t of sides){
   const map=(u,y,d)=>bumper(u*t,y,d),n=u=>[-1,0,t*smooth((u-.803)/.223)];
   const low=u=>lower(u),high=u=>joint(u)-.014;
   const skin=(u,v,d=0)=>map(u,mix(low(u),high(u),v),faceOffset(u)+d);
   // Generous bevels on top and a near-vertical face on the painted section.
   const stamped=[[0,-.018],[.033,-.006],[.084,0],[.19,0],[.564,0],[.854,-.002],[.948,-.009],[.99,-.022],[1,-.036]];
   grid('paint',BU,stamped.map((_,i)=>i),(u,i)=>skin(u,...stamped[i]),n);
   const cap=BU.map(u=>skin(u,1,-.036));
   const ledge=BU.map(u=>map(u,joint(u)-.008,-.042));
   const line=BU.map(u=>u<=corner?front(t*u,joint(u)):[start+u-corner,joint(u),t*waist(start+u-corner,joint(u))]);
   strip('vane',cap,ledge,F);strip('liner',ledge,line,Y);
   const seam=seq(11,start,.515).map(x=>[x,joint(corner)-.006,t*max(waist(x,.687)+.001,.993)]);
   tube('seam',seam,.0047,5);
   const us=BU.filter(u=>u<=.645001);
   const endY=u=>.386+.009*smooth((u-.442)/.178);
   // The satin accent follows the actual throat and turns down toward the skid.
   const channels=[[0,-.018],[-.009,-.009,'chrome'],[-.019,-.004,'cut'],[-.034,-.004,'satin'],
     [-.045,-.011,'anodized'],[-.059,-.043,'trim']];
   const wall=(u,h,d)=>map(u,low(u)+h*min(1,(low(u)-endY(u))/.107),faceOffset(u)+d);
   sections('trim',us,channels,wall,n);
   grid('liner',us,[0,.15,.88,1],(u,v)=>blend(map(u,endY(u),-.052),wall(u,-.059,-.043),v),n);
   const skirts=BU.filter(u=>u>=.644999);
   strip('paint',skirts.map(u=>skin(u,0,-.018)),skirts.map(u=>map(u,low(u)-.019,-.054)),D);
   strip('trim',skirts.map(u=>map(u,low(u)-.019,-.054)),skirts.map(u=>[.46,.397,map(u,.48)[2]*.91]),D);
   // Lower heat exchanger opening, shallow side pockets and recessed tow loops.
   for(let i=0;i<4;i++){
     const y=.421+.035*i;
     const w=i===3?.442:.392;
     sections('vane',seq(15,0,w),[[y-.011,-.042],[y-.005,-.025,'trim'],[y+.004,-.021,'vane'],[y+.009,-.034,'anodized']],map,n);
   }
   for(const u of [.11,.271,.378])grid('trim',[u-.008,u+.008],[.398,.546],(v,y)=>map(v,y,-.034),n);
   const pocket=rect(.405,.543,.398,.478,.024);
   plaque('liner',pocket,(u,y)=>map(u,y,-.02),F,'vane',.006,.39);
   const eye=[[.425,.449],[.437,.457],[.507,.457],[.518,.443],[.507,.424],[.494,.417],[.447,.417],[.427,.43]];
   tube('anodized',loop(eye,(u,y)=>map(u,y,-.004),.43),.012,6,true);
   // Inset fog lamps are shaped by the diagonal at the bumper shoulder.
   // Taper the outer moulding into the return, with no floating painted trim.
   const profile=[[.546,.68],[.645,.656],[.951,.656],[.935,.61],[.891,.543],[.655,.543],[.618,.552],[.572,.602]];
   const lobe=fillet(profile,.312,4);
   const ring=(scale,d)=>lobe.map(([u,y])=>{
     let a=mix(.752,u,scale),b=mix(.598,y,scale);
     return map(a,b,d+faceOffset(a)-.003*smooth((b-.635)/.042));
   });
   let prev=ring(1.065,-.008);
   for(const [k,scale,d] of [['paint',1,.005],['chrome',.952,.008],['vane',.904,.01],['liner',.779,.006]]){
     let edge=ring(scale,d);strip(k,prev,edge,[-1,0,.32*t],true);prev=edge;
   }
   panel('matrix',profile,(u,y)=>map(mix(.752,u,.8),mix(.598,y,.81),.002),[-1,0,.32*t],null,0,.31,3);
   const lens=[[.632,.629],[.897,.629],[.86,.566],[.683,.566]];
   panel('optic',lens,(u,y)=>map(u,y,.006),[-1,0,.24*t],'satin',.004,.19,3);
   for(let j=0;j<3;j++){
     const a=.688+j*.056;
     plaque('optic',rect(a,a+.049,.579,.612,.008),(u,y)=>map(u,y,.013),F,'chrome',.0025);
     rail('cut',[[a+.005,.606],[a+.042,.606]],(u,y)=>map(u,y,.016),.004);
   }
   rail('led',[[.635,.634],[.672,.598],[.692,.575],[.852,.575],[.875,.605]],(u,y)=>map(u,y,.015),.0065,6);
   // Valance and tucked air dam, with the lower edge curving up to the tire.
   const dam=(u,v,d)=>map(u,mix(.246+.087*smooth((u-.555)/.58),u<.645?endY(u)+.009:low(u)-.004,v),d);
   const apron=[[0,-.116],[.045,-.099],[.117,-.096],[.68,-.078],[.785,-.065],[.815,-.033],[.93,-.026],[1,-.037]];
   grid('trim',BU,apron.map((_,i)=>i),(u,i)=>dam(u,...apron[i]),n);
   sections('vane',seq(23,0,.644),[[.361,-.054],[.37,-.028,'vane'],[.381,-.019,'anodized'],[.391,-.024,'vane'],[.397,-.059,'trim']],map,n);
   const fold=[map(1.216,.677,-.017),map(1.216,.454,-.006),map(1.21,.342,-.108),[.432,.447,t*.769],[.369,.647,t*.848]];
   face('trim',fold,R);
 }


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
