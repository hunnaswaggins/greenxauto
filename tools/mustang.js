// 2024 GT fastback, S650. Coordinates in metres from the front splitter.
// Original body and trim surfaces. +Y is up, +Z is the driver's side.
// The aperture curves share their borders with the adjoining panels.
function fastbackGT(){
 const a=.399,b=L-.414,c=1.753,e=4.191;
 const lower=x=>.165+.019*smooth((.606-x)/.262)+.071*smooth((x-4.018)/.443);
 const w=spline([[a,.88],[.636,.928],[.938,.942],[1.177,.936],[1.596,.902],[2.09,.89],[2.476,.887],[2.768,.891],[3.229,.93],[3.635,hw],[3.952,.949],[4.174,.934],[b,.909]]);
 const crown=spline([[a,.856],[.545,.883],[.912,.917],[1.34,.931],[c,.942],[1.964,.928],[2.46,.946],[2.892,.974],[3.119,1.002],[3.46,1.068],[3.75,1.085],[4.027,1.052],[e,1.037],[b,1.038]]);
 const reach=spline([[a,.046],[.85,.069],[1.415,.096],[c,.114],[2.48,.108],[2.945,.109],[3.418,.145],[3.783,.182],[e,.138],[b,.104]]);
 const shoulder=spline([[a,.802],[.875,.844],[1.56,.862],[2.24,.873],[2.79,.898],[3.294,.98],[3.627,1.014],[3.879,1.009],[4.198,.987],[b,.978]]);
 const tire=i=>i?s.rearRadius:r;
 const rad=i=>tire(i)+(i?.034:.036);
 const well=(x,y,i=+(x>2.312))=>hypot(x-ax[i],max(0,y-tire(i)))-rad(i);
 // The two creases fade into the door skin instead of crossing the full side.
 function skin(x,y){
   const dx=well(x,y),h=shoulder(x),high=smooth((y-h)/(crown(x)-h));
   const depth=smooth((x-1.119)/.395)*smooth((3.517-x)/.526),rise=.299+.048*(x-1.475);
   const scoop=depth*(.041*bell(y-rise-.172,.183)+.019*bell(y-rise-.053,.064)-.016*bell(y-rise+.006,.02));
   const line=.785+.036*(x-.52);
   const fold=(.014*bell(y-line,.015)-.018*bell(y-line+.043,.043))*smooth((2.68-x)/.834)*smooth((x-.36)/.136);
   const quarter=.014*bell(y-h+.017,.02)*smooth((x-2.691)/.544);
   const side=w(x)-.02*((h-y)/.594)**2-.049*smooth((.296-y)/.153)-scoop+fold+quarter;
   const arch=mix(side,w(x)-.006+.004*bell(dx-.019,.009),smooth((.092-dx)/.08))-.006*bell(dx-.041,.012);
   return mix(min(arch,w(x)),w(x)-reach(x),.21*high+.79*clip((y-h)/(crown(x)-h))**2.45);
 }
 const sh=(x,y,t,d=0)=>[x,y,t*(skin(x,y)+d)];
 const lip=(x)=>w(x)-reach(x);
 const mapSide=(t,d=0)=>(x,y)=>sh(x,y,t,d);
 function line(k,p,fn,r=.003,n=5){mappedLine(k,p,fn,r,n)}
 function cap(k,p,f,normal,edge=null,r=.003,q=.22){
   const pts=fillet(p,q,3).map(([x,y])=>f(x,y)),center=times(pts.reduce(plus),1/pts.length);
   for(let j=0;j<pts.length;j++)tri(k,center,pts[j],pts[(j+1)%pts.length],normal);
   if(edge)tube(edge,pts,r,5,true);
 }
 function shell(k,p,fn,n,amount,edge=k,q=.22){
   const rim=fillet(p,q,3),a=rim.map(([x,y])=>fn(x,y,amount)),b=rim.map(([x,y])=>fn(x,y,0));
   face(k,a,n);strip(edge,b,a,null,true);
 }
 const archXs=i=>seq(54,-PI/2,PI/2).map(u=>ax[i]+rad(i)*sin(u));
 const xs=unique([...seq(9,a,ax[0]-rad(0)),...archXs(0),...seq(69,ax[0]+rad(0),ax[1]-rad(1)),...archXs(1),...seq(17,ax[1]+rad(1),b),c,e]);
 const ys=unique([0,.007,.014,.023,.043,...seq(30,.068,.892),.906,.92,.934,.951,.966,.983,.993,1]);
 const low=x=>{
   const i=+(x>2.312),q=rad(i)**2-(x-ax[i])**2;
   return q>=-1e-7?tire(i)+sqrt(max(0,q)):lower(x);
 };
 for(const t of sides){
   const n=Z(t),f=mapSide(t);
   for(const [x0,x1] of [[a,ax[0]-rad(0)],[ax[0]-rad(0),ax[0]+rad(0)],[ax[0]+rad(0),ax[1]-rad(1)],[ax[1]-rad(1),ax[1]+rad(1)],[ax[1]+rad(1),b]]){
     const path=xs.filter(x=>x>=x0-.000001&&x<=x1+.000001);
     const arch=ax.some(mid=>Math.abs((x1+x0)*.5-mid)<.0001);
     grid('paint',path,ys,(x,u)=>f(x,mix(arch?low(x):lower(x),crown(x),u)),n);
     if(!arch){
       const q=path.map(x=>f(x,lower(x)));
       strip('paint',q,q.map(([x,y])=>[x,y+.003,t*.704]),D);
     }
   }
   for(let i of [0,1]){
     const left=ax[i]-rad(i),right=ax[i]+rad(i);
     const lipEdge=[f(left,lower(left)),...archXs(i).map(x=>f(x,low(x))),f(right,lower(right))];
     const rim=lipEdge.map(([x,y,z])=>[x,y,t*(abs(z)-.019)]);
     const inner=rim.map(([x,y])=>[x,y,t*.598]);
     strip('paint',lipEdge,rim,D);strip('liner',rim,inner,D);face('liner',inner,n);
     for(const d of [-1,1]){
       const x=ax[i]+rad(i)*d;
       box('liner',x,x+.019*d,lower(x),tire(i)+.012,t*.551,t*(skin(x,lower(x))-.016));
     }
   }
   // Sill runs from wheel opening to wheel opening with a raised rear end.
   const sill=seq(38,ax[0]+rad(0)+.001,ax[1]-rad(1)-.002);
   const sillPt=(x,y,z)=>[x,y,t*(z+.021*bell(x-1.32,.225)+.043*smooth((x-2.897)/.397))];
   const profile=[[.162,.757],[.14,.822],[.139,.88],[.157,.88],[.175,.853],[.19,.845],[.193,.764]];
   grid('trim',sill,[0,1,2,3,4,5,6],(x,j)=>sillPt(x,profile[j][0]+.018*smooth((x-3.105)/.189),profile[j][1]),n,true);
   tube('vane',sill.map(x=>sillPt(x,.148+.018*smooth((x-3.105)/.189),.881)),.0044,5);
   for(const x of [sill[0],sill.at(-1)])face('trim',profile.map(([y,z])=>sillPt(x,y+.018*smooth((x-3.105)/.189),z)),x<2?F:R);
   // Angled nose marker and rear quarter reflector.
   const marker=[[.455,.582],[.48,.589],[.532,.418],[.507,.414]];
   panel('amber',marker,mapSide(t,.0043),n,'vane',.0022,.18,2);
   line('turn',[[.466,.567],[.517,.432]],mapSide(t,.006),.0037,5);
   panel('reflector',[[4.144,.458],[4.366,.426],[4.367,.452],[4.157,.478]],mapSide(t,.004),n,'seam',.002,.23,2);
 }
 box('liner',a,b,.171,.254,-.665,.665);
 box('interior',1.57,3.26,.244,.863,-.776,.776);
 for(let i of [0,1])tube('trim',[[ax[i],tire(i),-.709],[ax[i],tire(i),.709]],.053,12);
 // Broad, softly domed hood. Long folded lines vanish at the windshield.
 const bow=(x,v)=>x-.169*(1-v*v)*smooth((x-1.232)/.521);
 function hood(x,v){
   const q=abs(v),z=v*lip(x);
   const center=.049*bell(x-.994,1.102)+.016*smooth((x-.517)/.842);
   const band=.373+.204*(x-a);
   const crease=.016*bell(q-band-.068,.05)-.009*bell(q-band+.013,.052);
   const bump=.021*bell(q-.864,.102)+.018*smooth((band+.022-q)/.085);
   const ridge=(crease+bump)*smooth((c-x)/.29)*smooth((1-q)/.11);
   return [bow(x,v),crown(x)+(1-q**3)*center+ridge,z];
 }
 const hoodXs=seq(45,a,c);
 grid('paint',hoodXs,seq(74,-1,1),hood,Y);
 function bonnet(x,z,h=0){return plus(hood(x,z/lip(x)),[0,h,0])}
 for(const t of sides){
   tube('seam',hoodXs.map(x=>bonnet(x,t*(.571+.112*smooth((x-a)/1.385)),.001)),.0032,6);
 }
 // A low heat extractor formed in a single decal-receiving top surface.
 // All ribs share the builder's top-only projection even over steep folds.
 const ventZ=seq(38,-1,1),ridgeV=[[0,.002],[.027,.009],[.076,.014],[.126,.015],[.15,.004]];
 for(let i=0;i<4;i++){
   const x=.155+i*.182;
   ridgeV.push([x,.004],[x+.039,.005],[x+.117,.018],[x+.144,.018],[x+.163,.004]);
 }
 ridgeV.push([.892,.005],[.918,.014],[.963,.013],[1,.002]);
 grid('tonneau',ventZ,ridgeV.map((p,i)=>i),(v,i)=>{
   const [u,h]=ridgeV[i],z=v*(.277+.043*u-.019*abs(2*u-1)**8);
   const x=.892+.237*u+.017*v*v;
   return bonnet(x,z,mix(h,.011,smooth((abs(v)-.828)/.078))*(1-.935*smooth((abs(v)-.962)/.038))+.0013);
 },Y,true);
 // Fastback greenhouse. Side pillars and glazing follow one rising belt.
 const railTop=spline([[c,crown(c)],[1.893,1.011],[2.111,1.155],[2.346,1.291],[2.465,1.334],[2.59,1.355],[2.797,1.366],[2.98,1.36],[3.181,1.338],[3.386,1.292],[3.699,1.191],[3.952,1.106],[e,crown(e)]]);
 const railZ=(x,y)=>{
   const h=max(0,y-crown(x)),d=.224+.127*smooth((x-3.091)/.642);
   return lip(x)-d*h-.324*h*h-.009*smooth(h/.029);
 };
 const pane=(t,d=0)=>(x,y)=>[x,y,t*(railZ(x,y)+d)];
 const tailH=(x,v)=>[x+.099*(1-v*v)*smooth((b-x)/(b-e)),crown(x)+(.033-.01*smooth((x-e)/(b-e)))*(1-abs(v)**3),v*lip(x)];
 function roof(x,v){
   const y=railTop(x),z=v*railZ(x,y),d=smooth((x-c)/.717),rear=smooth((x-3.171)/1.02);
   const rake=-.169*(1-d)+.099*rear;
   const height=mix(mix(hood(c,0)[1]-crown(c),.031,d),.033,rear);
   return [x+rake*(1-v*v),y+height*(1-abs(v)**3),z];
 }
 const w0=1.79,w1=2.407,r0=3.207,r1=4.141;
 function sweep(x0,x1,N,glass=false){
   const paths=seq(N,x0,x1);
   if(!glass){grid('paint',paths,seq(44,-1,1),roof,Y);return}
   const front=x0<2,n=front?[-.62,.8,0]:[.42,.92,0];
   const lim=x=>(front?.929:.823)-.061*(1-smooth((x-x0)/.119))-.047*smooth((x-x1+.105)/.105);
   grid('glass',paths,seq(32,-1,1),(x,v)=>roof(x,v*lim(x)),n);
   for(const t of sides){
     grid('paint',paths,5,(x,u)=>roof(x,t*mix(lim(x),1,u)),n);
     tube('liner',paths.map(x=>roof(x,lim(x)*t)),.011,6);
     tube('trim',paths.map(x=>plus(roof(x,lim(x)*t*.964),[0,.002,0])),.004,5);
   }
   for(const x of [x0,x1])tube('liner',seq(36,-lim(x),lim(x)).map(v=>roof(x,v)),.012,6);
   if(!front)for(const x of seq(12,r0+.114,r1-.131))tube('vane',seq(22,-.79,.79).map(v=>plus(roof(x,v),[.0005,.0008,0])),.00076,4);
 }
 sweep(c,w0,5);sweep(w0,w1,27,true);sweep(w1,r0,22);sweep(r0,r1,34,true);sweep(r1,e,6);
 grid('paint',seq(11,e,b),seq(50,-1,1),tailH,Y);
 for(const t of sides){
   tube('seam',seq(45,2.349,3.516).map(x=>roof(x,t*.956)),.0032,6);
   tube('trim',seq(14,-1,1).map(u=>plus(roof(w0+.067+.014*t+.037*u,.4*t+u*.37),[-.007,.008,0])),.007,6);
   tube('seam',seq(11,e,b).map(x=>tailH(x,.808*t)),.0034,5);
 }
 const ga=1.904,gb=3.676;
 const sillY=spline([[ga,.966],[2.05,.952],[2.72,.983],[2.972,1.004],[3.31,1.075],[3.567,1.116],[gb,1.133]]);
 const glassY=spline([[ga,.973],[2.012,1.054],[2.256,1.196],[2.45,1.292],[2.597,1.314],[2.825,1.319],[3.023,1.307],[3.21,1.274],[3.43,1.203],[gb,1.136]]);
 const glx=unique([...seq(27,ga,2.605),...seq(38,2.605,gb),2.969,3.001]);
 for(const t of sides){
   const f=pane(t),n=Z(t);
   for(const [start,end] of [[c,ga],[gb,e]])grid('paint',seq(21,start,end),14,(x,v)=>f(x,mix(crown(x),railTop(x),v)),n);
   grid('paint',glx,6,(x,v)=>f(x,mix(crown(x),sillY(x),v)),n);
   grid('paint',glx,6,(x,v)=>f(x,mix(glassY(x),railTop(x),v)),n);
   grid('glass',glx,10,(x,v)=>f(x,mix(sillY(x),glassY(x),v)),n);
   const edge=[...glx.map(x=>f(x,glassY(x))),...glx.slice().reverse().map(x=>f(x,sillY(x)))];
   tube('liner',edge,.0124,7,true);
   tube('vane',glx.map(x=>pane(t,.006)(x,sillY(x)-.006)),.0065,5);
   const split=[[2.945,sillY(2.945)],[2.908,glassY(2.908)],[2.997,glassY(2.997)],[3.021,sillY(3.021)]];
   panel('trim',split,pane(t,.005),n,'liner',.004,.03,2);
   line('seam',[[2.978,1.009],[2.952,1.313]],pane(t,.011),.0036);
   tube('seam',seq(18,1.827,2.445).map(x=>f(x,railTop(x)-.019)),.0035,6);
   const steel=(x,y)=>y>crown(x)?pane(t,.0024)(x,y):sh(x,y,t,.0029);
   const shut=[[1.789,railTop(1.789)-.011],[1.624,.89],[1.571,.822],[1.549,.686],[1.551,.424],[1.566,.269],[1.589,.233],[1.648,.217],[2.884,.213],[2.983,.23],[3.016,.267],[3.025,.391],[3.023,.663],[2.99,.878],[2.976,1.002]];
   line('seam',shut,steel,.0032,15);
   const pull=rect(2.698,2.899,.858,.903,.018);
   panel('vane',pull,mapSide(t,.004),n,null,.002,.23,2);
   shell('paint',rect(2.702,2.897,.871,.901,.012),(x,y,o)=>sh(x,y,t,o),n,.019,'trim');
   line('seam',[[2.866,.872],[2.866,.898]],mapSide(t,.02),.0023,2);
   if(t===1)tube('seam',seq(40,0,TAU).slice(0,-1).map(v=>sh(4.133+.078*cos(v),.84+.078*sin(v),t,.002)),.0028,6,true);
   // Mirror sail, stalk, lower cover, body-coloured cap and inset glass.
   panel('trim',[[ga,.965],[2.054,1.068],[2.124,.956]],pane(t,.009),n,'liner',.006,.09,2);
   tube('trim',[f(2.028,.987),[2.021,.97,t*.875],[2.052,1.007,t*.925]],.028,9);
   const case2=fillet([[.842,.984],[.876,1.048],[.941,1.078],[1.02,1.067],[1.042,1.04],[1.03,.988],[.965,.971],[.884,.972]],.39,3);
   const m=(x,q)=>case2.map(([z,y])=>[x+.132*(z-.939),1.018+(y-1.018)*q,t*(.94+(z-.94)*q)]);
   const rings=[[1.961,.139],[1.975,.603],[2.014,.953],[2.066,1],[2.106,.953],[2.113,.878],[2.109,.772]].map(u=>m(...u));
   for(let j=1;j<rings.length;j++)for(let k=0;k<case2.length;k++){
     const h=(k+1)%case2.length,nb=case2[k][1];
     const norm=[j<=3?-1:1,Math.sign(nb-1.019),t*Math.sign(case2[k][0]-.94)];
     face(j>=5||nb<1.006?'trim':'paint',[rings[j-1][k],rings[j-1][h],rings[j][h],rings[j][k]],norm);
   }
   face('paint',rings[0],F);face('optic',rings.at(-1),R);
   tube('satin',[[2.012,1.011,t*1.033],[2.064,1.012,t*1.04],[2.09,1.014,t*1.034]],.003,5);
 }
 // Dark cabin tub, two bolstered front seats, rear jump seats, dash and wheel.
 cabinSeats(2.642,.476,.389,.92);cabinSeats(3.373,.54,.38,.685);
 box('interior',1.72,2.062,.768,.912,-.752,.752);
 box('liner',3.29,4.247,.665,.999,-.669,.669);
 box('interior',1.95,3.347,.688,.883,-.769,-.722);
 box('interior',1.95,3.347,.688,.883,.722,.769);
 box('trim',1.967,2.074,.876,.986,-.226,.663);
 tube('trim',seq(35,0,TAU).map(u=>[2.21+.055*sin(u),.898+.155*sin(u),.398+.157*cos(u)]),.015,7);
 tube('vane',[[2.018,.821,.391],[2.198,.889,.396]],.041,8);
 cap('trim',rect(-.112,.112,1.124,1.178,.018),(z,y)=>[2.214,y,z],F,'vane',.003);
 tube('trim',[[2.18,1.205,0],[2.208,1.161,0]],.012);

 // Developed bumper surface. The lamp and brake inlet follow the swept corners.
 const zF=.74,UF=1.19;
 function front(u,y,d=0){
   const q=min(zF,abs(u)),ang=clip((abs(u)-zF)/(UF-zF))*PI*.5;
   const k=.072+.114*(q/zF)**2.37+.021*bell(y-.866,.1)-.018*bell(y-.433,.129)
     -.027*bell(y-.19,.042)+.004*bell(y-.63,.129)*smooth((q-.427)/.225);
   return [a-(a-k+d)*cos(ang),y,Math.sign(u)*(q+(skin(a,y)-q+d)*sin(ang))];
 }
 const fn=u=>[-1,0,Math.sign(u)*smooth((abs(u)-.741)/.375)];
 const source=unique([...seq(80,-UF,UF),-zF,0,zF]);
 const noseTop=u=>.856+.016*(1-min(1,(u/.759)**2))+.012*bell(abs(u)-.629,.117);
 const bumperFloor=u=>.181+.004*smooth((abs(u)-.447)/.23);
 const sculpt=(u,v)=>{
   const y=mix(bumperFloor(u),noseTop(u),v);
   const rib=.032*bell(y-.418,.032)*smooth((.494-abs(u))/.117);
   return front(u,y,rib-.009*smooth((v-.958)/.042)*smooth((UF-abs(u))/.216));
 };
 grid('paint',source,unique([...seq(30),.009,.014,.309,.322,.346,.356,.362,.381,.962,.985,.997]),sculpt,fn);
 const noseHood=(u,v)=>{
   const p=sculpt(u,1),q=hood(a,p[2]/lip(a));
   return [mix(p[0],q[0],v),mix(p[1],q[1],1-(1-v)**1.83),mix(p[2],q[2],v)];
 };
 grid('paint',source,[0,.021,.053,.11,.23,.398,.576,.77,.918,1],noseHood,Y);
 tube('seam',seq(54,-.562,.562).map(u=>plus(noseHood(u,.04),[0,.001,0])),.0033,5);
 for(const t of sides)tube('seam',seq(16,.04,1).map(v=>plus(noseHood(t*(.562+ .009*v),v),[0,.001,0])),.0032,6);
 // Recesses have a section through the lip, return, cavity and grille core.
 function contour(p,q=.234,h=.051){
   const out=fillet(p,q,3);
   return out.flatMap(([x,y],j)=>{
     const [u,v]=out[(j+1)%out.length];
     return seq(max(1,Math.ceil(hypot(x-u,y-v)/h))).slice(0,-1).map(t=>[mix(x,u,t),mix(y,v,t)]);
   });
 }
 function recess(p,frame,n,rows,at,q=.22){
   const path=contour(p,q),pt=([u,y],[w,h,d])=>frame(mix(at[0],u,w),mix(at[1],y,h),d);
   let ring=path.map(v=>pt(v,rows[0]));
   for(const row of rows.slice(1)){
     const next=path.map(v=>pt(v,row));
     strip(row[3],ring,next,n,true);ring=next;
   }
   return ring;
 }
 function meshHex(frame,lo,hi,span,cell,depth,k='vane'){
   const height=cell*.866;
   for(let row=0;lo+height*row<hi;row++){
     const y=lo+height*row,[a,b]=span(y);
     for(let z=cell*((row%2)*.75+1.5*Math.ceil((a/cell+.39-(row%2)*.75)/1.5));z<b-cell*.42;z+=cell*1.5){
       const ring=seq(6,0,TAU).map(u=>[cos(u),sin(u)]);
       const line=(q,d)=>ring.map(([x,v])=>frame(z+q*x,y+q*v,d));
       strip(k,line(cell*.495,depth),line(cell*.393,depth+.001),null);

     }
   }
 }
 // GT grille with the upturned lower corners and two inset induction channels.
 const grille=[[-.445,.814],[.445,.814],[.574,.564],[.481,.475],[-.481,.475],[-.574,.564]];
 const at=[0,.639],gr=(u,y,d)=>front(u,y,d);
 panel('liner',grille,(u,y)=>front(u,y,.006),F,null,.004,.125,3);
 recess(grille,gr,F,[[1.078,1.161,-.003],[1.045,1.085,.03,'paint'],[1.026,1.051,.038,'paint'],[1,1,.043,'vane'],[.974,.928,.047,'trim'],[.932,.83,.018,'anodized'],[.924,.808,.009,'trim']],at,.125);
 meshHex(gr,.516,.768,y=>{const h=.465-.083*smooth((y-.578)/.194);return [-h,h]},.032,.014,'anodized');
 for(const t of sides){
   const f=(u,y,d)=>front(t*u,y,d),rf=d=>(u,y)=>f(u,y,d);
   // Upright partitions taper toward the upper edge.
   const partition=[[.299,.79],[.344,.79],[.427,.505],[.384,.499]];
   panel('trim',partition,rf(.032),F,null,.002,.12,2);
   line('anodized',[[.304,.784],[.391,.503]],rf(.041),.0067,7);
   line('vane',[[.341,.785],[.421,.507]],rf(.032),.005,7);
   // Three optical pockets with a slender diagonal tri-bar signature.
   const lamp=[[.481,.817],[.749,.827],[.964,.835],[1.119,.842],[1.014,.804],[.881,.757],[.793,.724],[.567,.703]];
   const n=[-1,0,.52*t];
   panel('matrix',lamp,rf(.011),n,null,.003,.109,3);
   recess(lamp,f,n,[[1.024,1.141,-.002],[1.009,1.073,.012,'paint'],[1,1,.018,'seam'],[.954,.833,.023,'trim'],[.951,.816,.013,'optic']],[.719,.777],.109);
   line('vane',[[.508,.809],[.759,.818],[.935,.826],[1.06,.833]],rf(.021),.005,6);
   for(let i=0;i<3;i++){
     const u=.556+i*.094,y=.757+.006*i;
     const at=(z,v)=>[u+z,y+v];
     const lens=[at(-.038,.037),at(.047,.038),at(.031,-.031),at(-.007,-.033)];
     cap('optic',lens,rf(.019),n,'vane',.003,.095);
     cap('liner',[at(-.023,.021),at(.035,.022),at(.023,-.019),at(-.003,-.021)],rf(.022),n);
     cap('satin',[at(-.012,.011),at(.018,.011),at(.024,-.012),at(-.006,-.016)],rf(.025),n);
     const drl=[at(-.028,.031),at(.046,.034),at(.033,-.019),at(.025,-.03),at(.004,-.031)];
     line('cut',drl,rf(.026),.0055,2);
     line('led',drl,rf(.03),.0035,2);
   }
   line('optic',[[.829,.78],[.886,.793],[1.043,.824]],rf(.019),.0067,6);
   line('trim',[[.561,.699],[.796,.719],[.893,.749]],rf(.002),.002,8);
   // Deep, five-sided corner brake ducts.
   const scoop=[[.49,.408],[.659,.55],[.849,.556],[.889,.352],[.823,.248],[.59,.248]];
   panel('liner',scoop,rf(.004),n,null,.004,.148,3);
   recess(scoop,f,n,[[1.243,1.189,-.006],[1.095,1.077,.016,'paint'],[1.018,1.024,.019,'paint'],[1,1,.017,'vane'],[.88,.848,.015,'trim'],[.757,.706,.005,'anodized']],[.71,.393],.148);
   meshHex(f,.293,.451,y=>[.641-.061*smooth((y-.289)/.115),.793],.031,.009,'vane');
   panel('trim',[[.548,.41],[.657,.533],[.818,.537],[.804,.454],[.611,.43]],rf(.014),n,null,.003,.1,2);
   line('vane',[[.587,.422],[.78,.443],[.817,.494]],rf(.017),.005,4);
   line('seam',[[1.081,.831],[1.14,.769],[1.187,.73]],rf(.002),.0028,5);
 }
 // Lower inlet and continuous black splitter. The narrow painted bridge
 // separating the two intakes is the default front editing position.
 const lowerMouth=[[-.382,.367],[.382,.367],[.503,.224],[-.503,.224]];
 panel('liner',lowerMouth,(u,y)=>front(u,y,.008),F,null,.004,.108,3);
 recess(lowerMouth,gr,F,[[1.095,1.35,-.002],[1.046,1.18,.028,'paint'],[1,1,.032,'paint'],[.941,.881,.022,'trim'],[.925,.82,.011,'vane']],[0,.289],.108);
 meshHex(gr,.244,.333,y=>[-.445+.67*(y-.24),.445-.67*(y-.24)],.029,.014);
 for(const u of [-.122,.122])panel('trim',rect(u-.013,u+.013,.237,.353,.004),(v,y)=>front(v,y,.025),F);
 function blade(u,y,m){
   const z=min(.741,abs(u)),a1=clip((abs(u)-.741)/.449)*PI*.5;
   const x=.134*(z/.741)**2.4+.005*smooth((z-.438)/.142);
   return [a-(a-x-m)*cos(a1),y+.004*a1,Math.sign(u)*(z+(.153-m*.405)*sin(a1))];
 }
 const lipSect=[[.202,.072],[.187,.026],[.177,.005],[.167,0],[.144,.001],[.138,.021],[.145,.13]];
 grid('trim',source,[0,1,2,3,4,5,6],(u,i)=>blade(u,...lipSect[i]),fn,true);
 strip('vane',source.map(u=>blade(u,.164,0)),source.map(u=>blade(u,.157,0)),F);
 strip('liner',source.map(u=>blade(u,.145,.13)),source.map(u=>[.522,.169,.77*u/UF]),D);
 strip('paint',source.map(u=>blade(u,.187,.026)),source.map(u=>sculpt(u,0)),Y);
 for(const t of sides){
    const xs=seq(10,a,ax[0]-rad(0));
    grid('trim',xs,[0,1,2,3],(x,j)=>[x,[.154,.147,.187,lower(x)][j],t*mix([.76,.894,.887,skin(a,lower(a))][j],[.751,.926,.911,skin(ax[0]-rad(0),lower(ax[0]-rad(0)))][j],(x-a)/.182)],Z(t),true);
 }

 // Short rear deck, peaked trunk lid and deeply folded lamp panel.
 const UR=1.248,zR=.704,rs=unique([...seq(66,-UR,UR),-zR,0,zR,-.447,.447,-.237,.237]);
 const backA=y=>clip((abs(y)-zR)/(UR-zR))*PI/2;
 const rtop=u=>1.038+(.037-.009*min(1,(u/.721)**2))*(1-smooth((abs(u)-.69)/.543));
 const rbase=u=>.386-.065*smooth((abs(u)-.24)/.216)+.113*bell(abs(u)-.686,.237)-.086*smooth((abs(u)-.923)/.294);
 const peak=spline([[.215,.099],[.29,.065],[.366,.037],[.461,.008],[.517,0],[.547,.005],[.572,.012],[.611,.022],[.645,.034],[.694,.044],[.731,.073],[.81,.099],[.839,.108],[.879,.096],[.988,.049],[1.04,.033],[1.087,.035]]);
 function rear(u,y,d=0){
   const q=min(zR,abs(u)),a1=backA(u);
   const inlay=.048*smooth((.291-q)/.083)*smooth((.615-y)/.052)*smooth((y-.302)/.088);
   const fold=peak(y)+.069*(q/zR)**2.714-.00711+.031*smooth((y-.648)/.071)*(q/zR)**1.32+inlay;
   return [b+(L-b-fold+d)*cos(a1),y,Math.sign(u)*(q+(skin(b,y)-q+d)*sin(a1))];
 }
 const rn=u=>[1,0,Math.sign(u)*smooth((abs(u)-zR)/.4)];

 function rearSlice(u,v){
   const y=mix(rbase(u),rtop(u),v);
   return rear(u,y);
 }
 grid('paint',rs,unique([...seq(66),.008,.994]),rearSlice,rn);
 // Pull the upper bumper forward beneath the rear lamp ridge.
 const topDeck=(u,v)=>{
   const q=rear(u,rtop(u)),p=tailH(b,q[2]/lip(b));
   return [mix(p[0],q[0],v),mix(p[1],q[1],smooth(v))-.012*sin(v*PI),mix(p[2],q[2],v)];
 };
 grid('paint',rs,seq(12),topDeck,Y);
 for(const t of sides){
   tube('seam',seq(15).map(v=>topDeck(t*(.808*lip(b)-.086*v),v)),.0032,6);
   line('seam',[[.559,1.075],[.486,.998],[.439,.878],[.402,.723],[.363,.659],[.332,.643],[.313,.641],[0,.641]],(u,y)=>rear(u*t,y,.0028),.0034,9);
   line('seam',[[.395,.708],[.697,.718],[.887,.721],[1.009,.687],[1.15,.608],[1.24,.577]],(u,y)=>rear(u*t,y,.002),.0029,7);
   line('seam',[[b,.577],[4.311,.554],[4.223,.556],[4.061,.598]],mapSide(t,.002),.0028,6);
 }
 // Low profile blade, integrated to the trunk rather than floating on posts.
 const sx=seq(42,-.816,.816);
 const wing=(u,k)=>{
   const cut=smooth((abs(u)-.665)/.159);
   const [x,y,z]=topDeck(u,.888-.206*cut);
   const lip=[[-.082,-.012],[-.071,.006],[.002,.045],[.026,.043],[.023,.031],[.002,-.009]];
   return [x+lip[k][0]*(1-.53*cut),y+lip[k][1]*(1-.895*cut),z];
 };
 grid('trim',sx,[0,1,2,3,4,5],wing,Y,true);
 tube('vane',sx.map(u=>wing(u,3)),.0036,6);
 for(const t of sides)face('trim',[0,1,2,3,4,5].map(i=>wing(t*.816,i)),Z(t));
 // High-mounted stop light set into the base of the backlight.
 tube('tail',seq(27,-.315,.315).map(v=>plus(roof(r1-.02,v),[.002,.007,0])),.007,6);
 // Three folded lenses per quarter, with sculpted gunmetal bezels and red light guides.
 for(const t of sides){
   const f=(u,y,h)=>rear(u*t,y,h),ff=h=>(u,y)=>f(u,y,h),n=[1,0,t*.392];
   const lens=[[.384,.727],[.465,.946],[.639,.969],[.956,.981],[1.007,.96],[.948,.87],[.895,.787],[.819,.738],[.751,.726]];
   panel('liner',lens,ff(.011),n,null,.002,.172,3);
   recess(lens,f,n,[[1.073,1.138,-.003],[1.028,1.062,.012,'paint'],[1,1,.025,'seam'],[.948,.881,.025,'trim'],[.924,.873,.016,'matrix']],[.709,.846],.174);
   for(let j=0;j<3;j++){
     const x=.437+j*.13+.005*j*j;
     const lensP=(q,v,d)=>{
       const spread=.084+.007*j;
       const center=x+v*.058+.041*(1-abs(2*v-1));
       return f(center+spread*q,.75+v*(.17+.008*j)+.002*j,d);
     };
     const lvs=[0,.067,.185,.424,.48,.514,.565,.78,.936,1];
     grid('tail',[0,.09,.26,.712,.904,1],lvs,(u,v)=>lensP(u,v,.019+.014*sin(PI*u)),n);
     for(const u of [.114,.836]){
       const path=lvs.map(v=>lensP(u,v,.031));
       tube('reflector',path,.0089,6);tube('brightRed',path.map(([x,y,z])=>[x+.004,y,z+.002*t ]),.006,7);
     }
     for(const v of [.041,.957]){
       const path=seq(6,.12,.836).map(u=>lensP(u,v,.034));
       tube('brightRed',path,.0059,6);
     }
     grid('reflector',[.34,.64],lvs.slice(1,-1),(u,v)=>lensP(u,v,.0335),n);
   }
   line('reflector',[[.901,.948],[.946,.95],[.98,.947]],ff(.014),.004,4);
 }
 // Pressed licence pocket and backup camera.
 const plate=(u,y,d=0)=>[L-.044+d,y,u];
 shell('vane',rect(-.172,.172,.37,.542,.014),plate,R,.011,'trim');
 cap('liner',rect(-.154,.154,.379,.531,.008),(u,y)=>plate(u,y,.014),R,'anodized',.0025);
 for(const t of sides)for(const y of [.394,.517])ell('satin',plate(.129*t,y,.015),[.002,.004,.004],8,4);
 box('trim',L-.115,L-.039,.567,.586,-.183,.183);
 ell('matrix',[L-.027,.624,0],[.012,.012,.015],12,5);
 // Lower valance sweeps back at the wheels, with a chamfer at the plate.
 function dam(u,v,d=0){
   const low=.162+.074*smooth((abs(u)-.671)/.46);
   const pt=rear(u,rbase(u));
   const q=backA(u),tailY=mix(low,rbase(u),v);
   return [pt[0]+cos(q)*(d-.118*(1-v)**2.07),tailY,pt[2]+Math.sign(u)*sin(q)*(d-.067*(1-v))];
 }
 grid('trim',rs,[0,.04,.18,.32,.52,.726,.828,.982,1],dam,rn);
 strip('liner',rs.map(u=>dam(u,0)),rs.map(u=>[b,.18,.756*u/UR]),D);
 strip('vane',rs.map(u=>dam(u,.965,.002)),rs.map(u=>dam(u,.902,.008)),rn);
 for(const t of sides){
   const d=h=>(u,y)=>rear(t*u,y,h);
   const vent=[[.423,.389],[.526,.458],[.799,.455],[.915,.424],[.911,.318],[.793,.298],[.502,.291]];
   panel('trim',vent,d(.008),[1,0,t*.36],null,.003,.19,3);
   recess(vent,(u,y,h)=>rear(u*t,y,h),[1,0,t*.4],[[1.12,1.15,-.002],[1,1,.022,'trim'],[.91,.8,.018,'anodized'],[.88,.742,.011,'liner']],[.678,.355],.16);
   panel('reflector',[[.518,.392],[.804,.408],[.834,.383],[.815,.365],[.556,.365]],d(.026),R,'liner',.006,.218,2);
   line('brightRed',[[.548,.377],[.812,.39]],d(.034),.0049,6);
   for(const i of [0,1]){
     const z=t*(.537+.122*i),x=L-.053-.029*i,y=.231;
     function loop(r,d){return seq(22,0,TAU).slice(0,-1).map(u=>[x+d+.008*sin(u),y+sin(u)*r,z+cos(u)*r])}
     const rim=loop(.052,0),inner=loop(.043,-.007);
     strip('anodized',loop(.054,-.28),loop(.054,-.071),null,true);
     strip('chrome',loop(.054,-.071),rim,null,true);
     strip('cut',rim,inner,R,true);strip('trim',inner,loop(.04,-.038),null,true);
     face('liner',loop(.04,-.038),R);
   }
   const extra=seq(18,ax[1]+rad(1),b);
   grid('vane',extra,[0,1,2],(x,j)=>[x,lower(x)-[.027,.026,.001][j],t*(skin(x,lower(x))-[.124,.014,.006][j])],Z(t),true);
 }
 for(const u of [-.425,-.326,-.167,.167,.326,.425]){
   const p=dam(u,.01),q=dam(u,.614);
   prism('vane',[[p[0]-.16,.197,p[2]],[p[0]-.172,.146,p[2]],[p[0]-.073,.139,p[2]],[p[0]+.019,.145,p[2]],q],[0,0,.011]);
 }
 box('liner',b-.165,L-.165,.156,.244,-.469,.469);
 const center=(u,y)=>[L-.074,y,u];
 cap('liner',rect(-.123,.123,.214,.271,.012),center,R,'trim',.005);
 cap('optic',rect(-.102,.102,.224,.262,.006),(u,y)=>[L-.071,y,u],R);
 for(let i=-4;i<=4;i++)line('satin',[[i*.021,.229],[i*.021,.254]],(u,y)=>[L-.069,y,u],.0034,1);

 // Graphite 19-inch split rims, stepped barrels and staggered 255/275 tires.
 for(const t of sides)for(let i=0;i<2;i++){
   const x=ax[i],z=.5*s.track[i],f=s.tire[i]*.5,rad=tire(i),rr=s.rim;
   const pt=(a,r,h)=>[x+cos(a)*r,rad+sin(a)*r,t*(z+h)];
   const rim=(a,r,h)=>pt(a,rr*r,f*h);
   function turn(k,r0,h0,r1,h1,steps=52){
     grid(k,seq(steps,0,TAU),1,(u,v)=>pt(u,mix(r0,r1,v),mix(h0,h1,v)),u=>[cos(u)*(h1-h0),sin(u)*(h1-h0),t*(r0-r1)]);
   }
   const sections=[[0,-.64],[rr/rad,-.848],[.801,-.982],[.874,-1],[.946,-.957],[.991,-.808],[1,-.7],[1,.7],[.991,.814],[.958,.927],[.91,.974],[.855,.994],[.78,.989],[rr/rad,.901]];
   grid('rubber',seq(64,0,TAU),sections.map((_,j)=>j),(u,j)=>pt(u,rad*sections[j][0],f*sections[j][1]),(u,j)=>[cos(u),sin(u),t*(j<5?-1:j>8?1:0)]);
   for(const h of [-.428,-.128,.145,.454])turn('liner',rad+.0002,f*h-.003,rad+.0002,f*h+.003,64);
   for(const h of [.815,.848,.917])turn('tread',rad*h,f*.994,rad*h+.003,f*.997,64);
   const spin=(k,u,v,w,h,steps)=>turn(k,rr*u,f*v,rr*w,f*h,steps);
   spin('trim',1.045,.928,1.015,.981);
   spin('anodized',1.015,.981,.978,.985);spin('vane',.978,.985,.944,.927);
   spin('anodized',.944,.927,.924,.564);spin('liner',.924,.564,0,.499);
   spin('rotor',.811,.568,.349,.578);spin('anodized',.349,.578,0,.579,28);
   for(const h of [.788,.735,.48])spin('alloy',h,.58,h-.008,.58,44);
   const brake=fillet([[.52,.351],[.701,.323],[.815,.063],[.783,-.162],[.647,-.32],[.529,-.284],[.565,-.01]],.25,3);
   prism('brake',brake.map(([u,v])=>[x+u*rr,rad+v*rr,t*(z+.591*f)]),[0,0,t*f*.135]);
   for(let j=0;j<5;j++){
     const a=TAU*(j+.25)/5;
     const blade=[[.225,.166,.219,.816],[.394,.168,.124,.866],[.576,.148,.096,.93],[.777,.231,.07,.992],[.975,.303,.077,.953]];
     for(let sign of sides){
       const rows=blade.map(([r,d,w,h])=>[-1,-.736,.62,1].map(v=>rim(a+sign*(d+v*w),r,h-(abs(v)>.85?.048:0))));
       for(let row=1;row<rows.length;row++){
         for(let k=0;k<3;k++)face(['vane','anodized','alloy'][k],[rows[row-1][k],rows[row-1][k+1],rows[row][k+1],rows[row][k]],Z(t));
       }
       for(let p of [0,3]){
         const pts=rows.map(c=>c[p]);
         strip('vane',pts,pts.map(c=>plus(c,[0,0,-t*.021])),null);
       }
     }
   }
   spin('anodized',.285,.754,.236,.869,30);spin('anodized',.236,.869,0,.893,30);
   for(let j=0;j<5;j++){
     const a=TAU*(j+.75)/5;
     tube('liner',[rim(a,.184,.873),rim(a,.184,.898)],.012,7);
     tube('satin',[rim(a,.184,.894),rim(a,.184,.974)],.0079,6);
   }
   spin('alloy',.121,.876,.113,.942,22);spin('vane',.113,.942,0,.946,22);
 }
}
