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
   const noseDrop=.034*(1-smooth((x-a)/.582))*(1-q**3);
   return [bow(x,v),crown(x)+(1-q**3)*center+ridge-noseDrop,z];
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

 // Section lines on the center bumper, flowing continuously around the
 // swept lamps to the leading fender. The center seam forms a shallow V.
 const UF=1.19;
 const plan=spline([[0,0],[.057,.002],[.249,.021],[.438,.057],[.547,.089],[.68,.142],[.815,.206],[.947,.26],[1.079,.307],[UF,a-.071]]);
 const rollZ=spline([[0,0],[.371,.371],[.54,.539],[.648,.641],[.712,.696],[.828,.782],[.958,.838],[1.086,.868],[UF,.88]]);
 const centerF=spline([[.134,.046],[.18,.044],[.212,.052],[.277,.075],[.34,.059],[.376,.038],[.407,.028],[.451,.05],[.534,.074],[.672,.077],[.739,.067],[.782,.056],[.808,.068],[.876,.082]]);
 function front(u,y,d=0){
   const h=abs(u),q=smooth((h-.332)/.707),end=smooth((h-.883)/.307);
   const phi=smooth((h-.521)/.665)*PI*.5;
   const z=rollZ(h)+(skin(a,y)-.88)*smooth((h-.674)/.516)
      -.008*smooth((.599-y)/.289)*bell(h-.924,.2)*(1-end);
   const sweep=.003*bell(y-.659,.133)-.018*bell(y-.553,.121)+.008*bell(y-.296,.123);
   const x=plan(h)+mix(mix(centerF(y),.061,.75*q)+q*sweep,.071,end);
   return [x-d*cos(phi),y,Math.sign(u)*(z+d*sin(phi))];
 }
 const fn=u=>[-1,0,Math.sign(u)*smooth((abs(u)-.527)/.512)];
 const source=unique([...seq(90,-UF,UF),-.514,0,.514]);
 const noseTop=u=>.809+.008*smooth(abs(u)/.52)+.039*smooth((abs(u)-.51)/.68);
 const bumperFloor=u=>.176+.009*smooth((abs(u)-.555)/.531);
 const sculpt=(u,v)=>{
   const y=mix(bumperFloor(u),noseTop(u),v);
   const cheek=.007*bell(y-(.493+.228*(abs(u)-.489)),.048)*smooth((abs(u)-.544)/.211)*(1-smooth((abs(u)-.908)/.282));
   return front(u,y,cheek-.006*smooth((v-.976)/.024)*smooth((UF-abs(u))/.204));
 };
 grid('paint',source,unique([...seq(37),.008,.019,.32,.366,.371,.38,.416,.45,.973,.987,.995]),sculpt,fn);
 function noseHood(u,v){
   const p=sculpt(u,1),q=hood(a,p[2]/lip(a)),h=q[1]-p[1];
   // Carry the crown tangent into the leading edge of the hood.
   const dy=(bonnet(a+.006,p[2])[1]-q[1])/.006;
   const slope=clip(1.31*(q[0]-p[0])*dy,-.012,2*h+.002);
   const y=mix(p[1],q[1],v)+v*(1-v)*((.41*h+.003)*(1-v)+(h-slope)*v)-.002*bell(v-.09,.042)*(1-v)*v*8;
   return [mix(p[0],q[0],v*v*.31+.69*v),y,p[2]];
 }
 grid('paint',source,[0,.021,.053,.11,.18,.27,.39,.51,.63,.78,.896,.94,.976,1],noseHood,Y);
 tube('seam',seq(56,-.51,.51).map(u=>plus(noseHood(u,.122-.055*abs(u)),[0,.001,0])),.003,5);
 for(const t of sides)tube('seam',seq(18).map(v=>plus(noseHood(t*(.51+.061*v),.094+.906*v),[0,.001,0])),.003,6);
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
       strip(k,line(cell*.495,depth),line(cell*.382,depth+.001),null);
     }
   }
 }
 // Tapered GT grille. Mesh, leading lip and intake partitions follow
 // the same three-dimensional face at separate depths.
 const grille=[[-.442,.78],[-.316,.788],[0,.791],[.316,.788],[.442,.78],[.568,.536],[.48,.46],[.275,.45],[0,.446],[-.275,.45],[-.48,.46],[-.568,.536]];
 const at=[0,.62],gr=(u,y,d)=>front(u,y,d);
 panel('liner',grille,(u,y)=>front(u,y,.005),F,null,.004,.163,3);
 recess(grille,gr,F,[[1.067,1.149,-.006],[1.034,1.076,.017,'paint'],[1.01,1.03,.021,'paint'],[1,1,.026,'vane'],[.967,.925,.025,'trim'],[.935,.868,.011,'anodized'],[.927,.842,.006,'trim']],at,.154);
 meshHex(gr,.489,.758,y=>{const h=.491-.097*smooth((y-.506)/.244);return [-h,h]},.032,.012,'anodized');
 for(const t of sides){
   const f=(u,y,d)=>front(t*u,y,d),rf=d=>(u,y)=>f(u,y,d);
   const partition=[[.304,.763],[.341,.763],[.442,.486],[.403,.48]];
   panel('trim',partition,rf(.023),F,null,.002,.1,2);
   line('anodized',[[.31,.76],[.406,.49]],rf(.031),.0054,9);
   line('vane',[[.34,.76],[.439,.492]],rf(.026),.0047,7);
   // Slim black eyebrow and three short LED light guides sweep out and upward.
   const lamp=[[.475,.783],[.657,.795],[.824,.801],[1.06,.819],[1.126,.823],[1.012,.787],[.897,.751],[.799,.714],[.681,.695],[.535,.688]];
   const n=[-1,0,.6*t];
   panel('matrix',lamp,rf(.011),n,null,.003,.127,3);
   recess(lamp,f,n,[[1.044,1.179,-.002],[1.017,1.081,.009,'paint'],[1,1,.013,'seam'],[.954,.86,.016,'trim'],[.947,.807,.012,'optic']],[.725,.746],.116);
   line('liner',[[.492,.777],[.691,.788],[.865,.794],[1.069,.814]],rf(.016),.006,8);
   for(let i=0;i<3;i++){
     const u=.551+i*.101,y=.736+.008*i;
     const at=(z,v)=>[u+z,y+v];
     const lens=[at(-.043,.029),at(.05,.033),at(.023,-.023),at(.014,-.029),at(-.015,-.03)];
     cap('optic',lens,rf(.019),n,'vane',.002,.128);
     cap('liner',[at(-.021,.02),at(.034,.021),at(.021,-.014),at(-.006,-.017)],rf(.022),n);
     cap('alloy',[at(-.01,.01),at(.02,.01),at(.014,-.01),at(-.009,-.012)],rf(.024),n);
     const drl=[at(-.026,.027),at(.044,.03),at(.026,-.015),at(.016,-.023),at(-.008,-.024)];
     line('cut',drl,rf(.025),.0044,3);
     line('led',drl,rf(.028),.003,3);
   }
   line('optic',[[.837,.758],[.91,.771],[1.058,.807]],rf(.017),.005,6);
   line('trim',[[.542,.69],[.695,.694],[.812,.715],[.938,.759]],rf(.004),.0024,6);
   // Hooded outboard air intakes, with a descending crease into the splitter.
   const scoop=[[.511,.382],[.644,.501],[.701,.537],[.824,.546],[.87,.506],[.909,.305],[.839,.239],[.599,.242]];
   panel('liner',scoop,rf(.009),n,null,.004,.231,3);
   recess(scoop,f,n,[[1.235,1.233,-.005],[1.11,1.086,.012,'paint'],[1.022,1.023,.018,'paint'],[1,1,.017,'trim'],[.905,.875,.016,'vane'],[.82,.778,.012,'trim']],[.732,.39],.197);
   meshHex(f,.288,.412,y=>[.628-.035*smooth((y-.3)/.101)+.14*smooth((y-.365)/.052),.832-.009*smooth((y-.33)/.14)],.026,.017,'vane');
   panel('trim',[[.55,.388],[.705,.519],[.823,.529],[.845,.46],[.754,.445],[.642,.384]],rf(.028),n,null,.003,.165,2);
   line('vane',[[.56,.387],[.636,.38],[.751,.443],[.845,.46]],rf(.03),.005,6);
   line('seam',[[1.09,.813],[1.146,.762],[1.19,.73]],rf(.002),.0025,5);
 }
 // Low center opening following the plan curve of the bumper.
 const lowerMouth=[[-.398,.341],[0,.352],[.398,.341],[.489,.216],[0,.207],[-.489,.216]];
 panel('liner',lowerMouth,(u,y)=>front(u,y,.008),F,null,.004,.122,3);
 recess(lowerMouth,gr,F,[[1.106,1.37,-.004],[1.036,1.146,.013,'paint'],[1,1,.017,'paint'],[.961,.88,.014,'trim'],[.947,.817,.011,'vane']],[0,.281],.132);
 meshHex(gr,.24,.317,y=>[-.418+.574*(y-.235),.418-.574*(y-.235)],.027,.015);
 for(const u of [-.119,.119])panel('trim',rect(u-.013,u+.013,.221,.335,.004),(v,y)=>front(v,y,.019),F);
 function blade(u,y,m){
   const h=abs(u),z=rollZ(h)+.014*smooth((h-.645)/.507),phi=smooth((h-.537)/.653)*PI*.5;
   const x=plan(h)+.071*smooth((h-.808)/.382)-.006*bell(h-.72,.111)*smooth(h/.34);
   return [x+m*cos(phi),y+.004*smooth(h/.99),Math.sign(u)*(z-.405*m*sin(phi))];
 }
 const lipSect=[[.19,.091],[.181,.042],[.171,.014],[.164,0],[.145,.002],[.138,.017],[.145,.13]];
 grid('trim',source,[0,1,2,3,4,5,6],(u,i)=>blade(u,...lipSect[i]),fn,true);
 strip('vane',source.map(u=>blade(u,.164,0)),source.map(u=>blade(u,.157,0)),F);
 strip('liner',source.map(u=>blade(u,.145,.13)),source.map(u=>[.522,.169,.77*u/UF]),D);
 strip('paint',source.map(u=>blade(u,.181,.042)),source.map(u=>sculpt(u,0)),Y);
 for(const t of sides){
    const xs=seq(10,a,ax[0]-rad(0));
    grid('trim',xs,[0,1,2,3],(x,j)=>[x,[.154,.147,.187,lower(x)][j],t*mix([.76,.894,.887,skin(a,lower(a))][j],[.751,.926,.911,skin(ax[0]-rad(0),lower(ax[0]-rad(0)))][j],(x-a)/.182)],Z(t),true);
 }

 // The fastback tail folds into the center of the lamp line. Its corners
 // return to the quarter panels, and the underside steps up over the wheels.
 const UR=1.188,zR=.675;
 const outerStations=unique([...seq(80,-UR,UR),...sides.flatMap(t=>[.475,.676,.743,.785,.806,.84,.888,.931,1.002,1.067].map(u=>t*u))]);
 const rtop=u=>1.038+.025*(1-smooth((abs(u)-.614)/.574))-.006*bell(abs(u)-.88,.108);
 const foot=spline([[0,.385],[.301,.385],[.345,.394],[.437,.451],[.475,.461],[.813,.461],[.902,.446],[.971,.397],[1.087,.276],[UR,lower(b)]]);
 const peak=spline([[.352,.048],[.41,.034],[.472,.012],[.526,.002],[.594,.006],[.644,.018],[.673,.029],[.695,.052],[.737,.067],[.86,.113],[.91,.097],[.986,.052],[1.021,.036],[1.046,.025],[1.07,.022]]);
 // Raised shoulders meet around the angled sides of the number plate recess.
 const aperture=spline([[.379,.297],[.411,.357],[.449,.413],[.47,.414],[.505,.379],[.55,.32],[.578,.269],[.603,.233]]);
 function recessDepth(u,y){
   const h=aperture(y)-abs(u);
   return .065*smooth((h+.027)/.061)*smooth((y-.373)/.048)*smooth((.608-y)/.038);
 }
 const rn=u=>[1,0,Math.sign(u)*smooth((abs(u)-.64)/.404)];
 function rear(u,y,d=0){
   const v=abs(u),q=min(v,zR),p=q/zR;
   const f=peak(y)+.051*p**3+.007*p*p+recessDepth(u,y)
      -.005588+.046*p**2*smooth((y-.677)/.205)+.015*smooth((v-.48)/.22)*bell(y-.67,.044);
   const phi=clip((v-zR)/(UR-zR)),t=phi*PI*.5;
   const dx=(L-b-f)*cos(t)-.103*phi*(1-phi)**2;
   const x=b+dx+d*cos(t);
   const z=q+(skin(b,y)-q+d)*sin(t)-.048*bell(y-.892,.201)*sin(PI*phi);
   return [x,y,Math.sign(u)*z];
 }
 // At the number plate, a row follows each angled edge of the pressing.
 // Use surface derivatives for consistent shading around the return.
 const pocketRows=[.463,.47,.478,.486,.496,.505,.515,.524,.533,.542,.55,.557,.564,.569,.574,.579,.585,.59,.595,.601,.606,.611,.622];
 function tailStation(u,v){
   const h=foot(abs(u)),top=rtop(u);
   if(v<.463)return mix(h,.463,(v-.385)/.078);
   if(v>.622)return mix(.622,top,(v-.622)/.441);
   return v;
 }
 function pocketOffset(u,y){
   const h=aperture(y),side=abs(u);
   const z=side<=.268?side*(h-.032)/.268:side<.332?h+(side-.3):side<.475?mix(h+.032,.475,(side-.332)/.143):side;
   return Math.sign(u)*z;
 }
 const cut=[0,.061,.112,.167,.207,.235,.252,.268,.275,.283,.291,.3,.308,.317,.324,.332,.345,.367,.396,.432,.475];
 const rows=unique([.385,.388,.393,.401,.411,.419,.425,.431,.44,.447,.454,...pocketRows,.637,.653,.667,.679,.689,.696,.71,.72,.739,.752,.779,.8,.823,.841,.855,.86,.868,.88,.892,.909,.932,.949,.97,.986,1.002,1.023,1.039,1.051,1.06,1.063]);
 const rs=unique([...outerStations.filter(u=>abs(u)>=.475),...cut,...cut.map(x=>-x)]);
 const surfaceRows=rows.map(v=>rs.map(u=>{
   const y=tailStation(u,v),h=clip((v-.385)/.078),k=smooth((v-.622)/.115);
   const p=pocketOffset(u,clip(v,.463,.622));
   const q=mix(u,p,h*(1-k));
   const pt=rear(q,y);
   const normal=unit(cross(minus(rear(q,y+.0005),rear(q,y-.0005)),minus(rear(q+.0005,y),rear(q-.0005,y))));
   return [pt,normal];
 }));
 for(let j=1;j<rows.length;j++)for(let i=1;i<rs.length;i++){
   const p=surfaceRows[j-1],q=surfaceRows[j],a=p[i-1],c=q[i],b=p[i],d=q[i-1],n=rn(rs[i]);
   tri('paint',a[0],b[0],c[0],n,a[1],b[1],c[1]);tri('paint',a[0],c[0],d[0],n,a[1],c[1],d[1]);
 }
 const topDeck=(u,v)=>{
   const p=rear(u,rtop(u)),q=tailH(b,p[2]/lip(b));
   return [mix(q[0],p[0],v),mix(q[1],p[1],v)-.011*sin(PI*v),mix(q[2],p[2],v)];
 };
 grid('paint',rs,seq(15),topDeck,Y);
 for(const t of sides){
   const surface=(u,y)=>rear(u*t,y,.0028);
   tube('seam',seq(16).map(v=>topDeck(t*mix(.808*lip(b),.578,v),v)),.0031,6);
   line('seam',[[.578,rtop(.578)],[.535,.989],[.494,.942]],surface,.0027,5);
   line('seam',[[.532,.764],[.456,.756],[.397,.731],[.324,.697],[.276,.694],[0,.694]],surface,.0033,7);
   line('seam',[[.445,.744],[.725,.74],[.917,.743],[.99,.73],[1.114,.637],[UR,.598]],surface,.0028,9);
   line('seam',[[b,.598],[4.294,.563],[4.166,.562],[4.061,.598]],mapSide(t,.002),.0028,7);
 }
 // Raised performance blade. Two outer pedestals and two slim inner stays.
 const sx=unique([...seq(60,-.79,.79),-.789,.789,-.783,.783]);
 function wing(u,k){
   const v=abs(u)/.79,edge=smooth((v-.865)/.135);
   const section=[[-.152,-.006],[-.145,.003],[-.109,.013],[-.031,.022],[.004,.023],[.005,.01],[-.019,.005],[-.115,-.014],[-.15,-.012]];
   const [x,y]=section[k];
   return [L-.043-.092*v*v+x*(1-.193*edge),1.139-.018*v*v-.013*edge+y*(1-.45*edge),u];
 }
 grid('vane',sx,[0,1,2,3,4,5,6,7,8,0],wing,Y,true);
 strip('trim',sx.map(u=>wing(u,4)),sx.map(u=>wing(u,5)),R);
 for(const t of sides){
   face('trim',seq(8,0,8).map(k=>wing(.79*t,k)),Z(t));
   for(const j of [0,1]){
     const z=t*(j?.682:.218),p=wing(z,6),q=topDeck(z,.737);
     const d=j?.034:.014;
     const base=[[q[0]-.089,q[1]-.018,z-d],[q[0]+.063,q[1]-.018,z-d],[p[0]-.026,p[1]-.007,z-d],[p[0]-.011,p[1]+.003,z-d],[p[0]-.103,p[1]-.016,z-d]];
     prism('trim',base,[0,0,d*2],'vane');
   }
 }
 tube('tail',seq(27,-.315,.315).map(v=>plus(roof(r1-.02,v),[.002,.007,0])),.007,6);
 // Six red optics carried by the concave rear panel. The direction of
 // each bar changes in depth at the crease, with a shallow outward kink.
 for(const t of sides){
   const frame=(u,y,h)=>rear(u*t,y,h),ff=h=>(u,y)=>frame(u,y,h),n=[1,0,t*.34];
   const hood=[[.46,.751],[.494,.938],[.681,.945],[.873,.941],[.985,.903],[1.024,.86],[.952,.801],[.839,.753],[.63,.747]];
   panel('liner',hood,ff(.009),n,null,.002,.139,3);
   recess(hood,frame,n,[[1.064,1.126,-.003],[1.019,1.049,.009,'paint'],[1,1,.016,'seam'],[.965,.918,.017,'trim'],[.956,.897,.01,'matrix']],[.691,.849],.139);
   for(let j=0;j<3;j++){
     const z=[.484,.594,.713][j],dy=[.153,.154,.146][j];
     function optic(u,v,d){
       const span=[.084,.088,.119][j];
       const kink=(1-abs(2*v-1))**.94;
       const q=z+u*span+.023*v+(.018+.006*j)*kink;
       return frame(q,.769+.002*j+dy*v,d);
     }
     const rows=[0,.022,.056,.161,.32,.397,.455,.498,.526,.562,.657,.828,.946,.976,1];
     const ys=[0,.055,.118,.175,.407,.63,.837,.909,.965,1];
     const depth=(u,v)=>.014+.018*smooth(min(u,1-u,v,1-v)/.119)+.003*sin(v*PI);
     grid('reflector',ys,rows,(u,v)=>optic(u,v,depth(u,v)),n);
     grid('brightRed',ys,rows,(u,v)=>optic(.124+.752*u,.068+.864*v,.035+.0035*sin(v*PI)+.00085*sin(u*PI)),n);
     for(const h of [.111,.897])tube('tail',rows.map(v=>optic(h,v,.032+.003*sin(v*PI))),.0029,5);
     const lower=seq(8,.174,.826).map(u=>optic(u,.089,.036));
     tube('lightbar',lower,.0027,6);
   }
 }
 // Plate sits inside a six-sided pressed recess with an overhead camera.
 const plate=(u,y,d=0)=>[L-.061+d+(y-.495)*.05,y,u];
 shell('trim',rect(-.163,.163,.411,.574,.01),plate,R,.009,'liner');
 cap('vane',rect(-.155,.155,.416,.567,.009),(u,y)=>plate(u,y,.01),R,'seam',.0029);
 for(const t of sides)for(const y of [.429,.557])ell('satin',plate(.125*t,y,.013),[.0025,.004,.004],8,4);
 box('trim',L-.072,L-.031,.575,.59,-.156,.156);
 ell('matrix',rear(0,.646,.004),[.009,.011,.011],12,6);
 // Continuous charcoal rear valance, stepped outboard reflectors, two
 // pairs of recessed polished exhausts and a low center reversing light.
 const floorRear=u=>.136+.024*smooth((abs(u)-.386)/.183)+.074*smooth((abs(u)-.789)/.364);
 function valance(u,y,d=0){
   const v=abs(u),phi=backA(u),h=foot(v),t=clip((h-y)/max(.002,h-floorRear(u)));
   const pt=rear(u,h),sweep=smooth((v-.35)/.151),rim=.022*smooth((h-y)/.014);
   const inset=sweep*(.034*bell(y-.36,.034)+.061*bell(y-.222,.07))+.027*bell(y-.258,.049)*(1-sweep);
   const setback=.004+rim+.106*t**2.6+inset-d;
   return [pt[0]-cos(phi)*setback,y,pt[2]-Math.sign(u)*sin(phi)*(.037*t+.67*setback)*smooth((UR-v)/.229)];
 }
 function backA(u){return clip((abs(u)-zR)/(UR-zR))*PI*.5}
 grid('vane',rs,[0,.038,.083,.134,.199,.248,.332,.412,.514,.59,.632,.686,.742,.781,.823,.874,.92,.948,.997,1],(u,v)=>valance(u,mix(floorRear(u),foot(abs(u)),v)),rn);
 strip('seam',rs.map(u=>valance(u,foot(abs(u)))),rs.map(u=>rear(u,foot(abs(u)))),rn);
 strip('liner',rs.map(u=>valance(u,floorRear(u))),rs.map(u=>[b,.193,.793*u/UR]),D);
 for(const t of sides){
   const n=[1,0,t*.31];
   const v=(u,y,d=0)=>valance(u*t,y,d);
   // Horizontal dark recess under the upper bumper shelf.
   const guide=[[.435,.355],[.506,.399],[.802,.4],[.863,.381],[.89,.342],[.519,.333]];
   const panelV=(d)=>(u,y)=>v(u,y,d);
   panel('liner',guide,panelV(.012),n,null,.003,.168,3);
   recess(guide,v,n,[[1.081,1.29,-.01],[1,1,.019,'trim'],[.958,.74,.019,'anodized'],[.932,.601,.014,'trim']],[.674,.365],.158);
   panel('reflector',[[.499,.364],[.535,.38],[.803,.383],[.833,.363],[.819,.353],[.537,.35]],panelV(.023),n,'seam',.002,.19,2);
   line('brightRed',[[.532,.365],[.804,.37]],panelV(.025),.0056,6);
   // Swept surround with a rolled upper lip for the exhaust cut-out.
   const opening=[[.446,.171],[.471,.265],[.514,.303],[.735,.304],[.784,.272],[.795,.194],[.764,.169],[.637,.164]];
   const hole=(u,y,d)=>[L-.152-.071*smooth((u-.611)/.209)+d,y,t*u];
   panel('liner',opening,(u,y)=>hole(u,y,.006),n,null,.002,.27,3);
   recess(opening,hole,n,[[1.041,1.105,.001],[1,1,.026,'trim'],[.953,.947,.029,'anodized'],[.911,.868,.003,'liner']],[.619,.234],.26);
   for(const j of [0,1]){
     const z=t*(.549+.125*j),x=L-.101-.022*j,y=.231;
     const loop=(r,d)=>seq(28,0,TAU).slice(0,-1).map(u=>[x+d+.007*sin(u),y+sin(u)*r,z+cos(u)*r]);
     const outer=loop(.052,0),inner=loop(.045,-.006);
     strip('trim',loop(.053,-.315),loop(.053,-.021),null,true);
     strip('alloy',loop(.053,-.021),outer,null,true);
     strip('chrome',outer,inner,R,true);strip('trim',inner,loop(.044,-.023),null,true);
     face('liner',loop(.044,-.023),R);
   }
   const extra=seq(18,ax[1]+rad(1),b);
   grid('vane',extra,[0,1,2],(x,j)=>[x,lower(x)-[.027,.026,.001][j],t*(skin(x,lower(x))-[.124,.014,.006][j])],Z(t),true);
 }
 const ramp=[[.456,.186],[.332,.306],[-.332,.306],[-.456,.186],[-.349,.153],[.349,.153]];
 const center=(u,y,d=0)=>[L-.094+.469*(y-.279)-.006*abs(u)+d,y,u];
 panel('trim',ramp,(u,y)=>center(u,y,.006),R,null,.004,.174,3);
 recess(ramp,center,R,[[1.04,1.07,-.004],[1,1,.019,'vane'],[.961,.9,.018,'anodized'],[.933,.847,.006,'trim']],[0,.236]);
 cap('liner',rect(-.184,.184,.226,.276,.017),(u,y)=>center(u,y,.015),R,'vane',.004);
 cap('optic',rect(-.159,.159,.236,.269,.011),(u,y)=>center(u,y,.018),R);
 for(let i=-7;i<=7;i++)line('satin',[[i*.02,.24],[i*.02,.264]],(u,y)=>center(u,y,.019),.0034,1);
 box('liner',b-.108,L-.178,.146,.244,-.469,.469);
 for(const u of [-.398,-.278,-.132,.132,.278,.398]){
    const p=valance(u,.174),q=valance(u,.225);
    prism('vane',[[p[0]-.124,.171,u],[p[0]-.139,.14,u],[p[0]-.03,.136,u],[p[0]+.019,.141,u],q],[0,0,.012]);
 }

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
