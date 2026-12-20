// 2023 Challenger. Stations in metres from the lip of the front spoiler.
// The stock shell and wide arches share the same wheelbase and shut lines.
function challengerRT(){
 const wide=!!s.widebody,offset=wide?.01:0;
 const a=.381-offset,b=L-.336,c=1.761-offset,e=L-.758;
 const line=(k,path,fn,r=.003,N=6)=>mappedLine(k,path,fn,r,N);
 const lower=x=>.184+.028*smooth((.53-x)/.182)+.115*smooth((x-(b-.495))/.581);
 const crown=spline([[a,.9],[.682,.928],[.972,.944],[1.342,.949],[c,.958],[2.165,.967],[2.801,.979],[3.022,.984],[3.166,.997],[3.354,1.039],[3.661,1.064],[3.983,1.067],[e,1.056],[b,1.031]]);
 const waist=spline([[a,.893],[.565,.91],[.965,.929],[1.361,.927],[1.689,.942],[2.112,.9615],[2.691,.96],[3.172,.951],[3.498,.943],[3.928,.94],[4.228,.935],[4.54,.919],[b,.896]]);
 const edge=spline([[a,.802],[.81,.828],[1.38,.827],[c,.818],[2.03,.813],[2.693,.811],[3.123,.813],[3.41,.82],[3.724,.832],[4.159,.832],[b,.801]]);
 const shoulder=x=>crown(x)-.067-.028*smooth((x-3.13)/.305);
 const rad=i=>r+(wide?.029:.032)+(i?.004:0);
 const dist=(x,y,i)=>hypot(x-ax[i],max(0,y-r))-rad(i);
 function skin(x,y){
   const i=x>2.4?1:0,z=waist(x),h=shoulder(x),u=smooth((y-h)/(crown(x)-h));
   const dx=dist(x,y,i),door=smooth((x-1.308)/.468)*smooth((3.656-x)/.586);
   const fold=.89+.024*(x-2.4)+.066*smooth((x-3.028)/.377);
   const curve=.022*bell(y-fold+.084,.105)+.035*bell(y-.479,.225)+.013*bell(y-.325,.056)-.006*bell(y-.275,.022);
   const relief=.008*bell(y-fold+.019,.031)-.007*bell(y-fold-.006,.013);
   const side=z-.019*((h-y)/.73)**2-.061*smooth((.356-y)/.184)-door*curve-relief*smooth((x-a)/.385)*smooth((b-x)/.335)-.009*smooth((1.376-x)/.49)*bell(y-.613,.17);
   const rolled=mix(side,z-.003+.005*bell(dx-.012,.021),smooth((.084-dx)/.073))-.004*bell(dx-.045,.013);
   return mix(min(rolled,z),edge(x),.25*u+.75*clip((y-h)/(crown(x)-h))**2.85);
 }
 const side=(t,d=0)=>(x,y)=>[x,y,t*(skin(x,y)+d)];
 const arcX=i=>seq(58,-PI*.5,PI*.5).map(q=>ax[i]+rad(i)*sin(q));
 const archY=(x,i)=>r+sqrt(max(0,rad(i)**2-(x-ax[i])**2));
 const sections=[[a,ax[0]-rad(0),14],[ax[0]-rad(0),ax[0]+rad(0),0],[ax[0]+rad(0),ax[1]-rad(1),83],[ax[1]-rad(1),ax[1]+rad(1),0],[ax[1]+rad(1),b,19]];
 const levels=unique([0,.009,.02,.039,.062,...seq(26,.084,.815),.842,.87,.88,.89,.901,.912,.926,.94,.95,.963,.974,.984,.992,1]);
 for(const t of sides){
   const f=side(t),n=Z(t);
   for(const [start,end,N] of sections){
     const i=+(start>2.4),path=N?seq(N,start,end):arcX(i);
     grid('paint',path,levels,(x,v)=>f(x,mix(N?lower(x):archY(x,i),crown(x),v)),n);
     if(N)strip('paint',path.map(x=>f(x,lower(x))),path.map(x=>[x,lower(x),t*.655]),D);
   }
   for(let i=0;i<2;i++){
     const xl=ax[i]-rad(i),xr=ax[i]+rad(i);
     const points=[[xl,lower(xl)],...arcX(i).map(x=>[x,archY(x,i)]),[xr,lower(xr)]];
     const rim=points.map(p=>f(...p)),inner=rim.map(([x,y,z])=>[x,y,z-.016*t]);
     const wall=inner.map(([x,y])=>[x,y,t*.583]);
     strip('paint',rim,inner,D);strip('liner',inner,wall,D);face('liner',wall,n);
     for(const x of [xl,xr])box('liner',x,x+(x===xl?-.016:.016),lower(x),r+.021,t*.549,t*(skin(x,lower(x))-.014));
     if(wide){
       // A rounded return over the tread, a flat band and the outer blend
       // into the fender. Vertical legs run all the way down to the rocker.
       const arc=seq(58,-PI/2,PI/2).map(q=>[sin(q),cos(q),0]);
       const limb=d=>seq(6,1/7,1).map(u=>[d,0,u]);
       const walk=[...limb(-1).reverse(),...arc,...limb(1)];
       function flare(j,k){
         const [dx,dy,v]=walk[j],width=(i?.108:.103)+.013*dy+.017*v;
         const dr=[-.003,-.003,.004,.012,.023,.037,.054,.074,.088,.096,.102,.108][k]*width/.108;
         const x=ax[i]+dx*(rad(i)+dr+.006*v),y=mix(r+dy*(rad(i)+dr),lower(x),v);
         const peak=(i?.993:.995)-.012*abs(dx)**4-.008*v;
         const z=skin(x,y);
         const outer=mix(peak,z,[1,.27,.05,0,0,.012,.056,.216,.507,.818,.99,1][k]);
         return [x,y,t*(outer+[0,0,0,0,0,0,0,0,0,.001,.0025,-.003][k])];
       }
       const path=walk.map((_,j)=>j);
       grid('paint',path,seq(11,0,11),flare,n);
       tube('seam',path.map(j=>flare(j,10)),.00185,5);
       for(const j of [0,path.length-1])face('trim',seq(11,0,11).map(k=>flare(j,k)),D);
     }
   }
   const x0=ax[0]+rad(0),x1=ax[1]-rad(1);
   const rocker=seq(41,x0,x1);
   const sill=(x,j)=>{
     const out=wide?.018+.041*(bell(x-x0,.157)+bell(x-x1,.172)):0;
     return [x,[.187,.191,.169,.151,.145,.16][j],t*([.828,.913,.944,.946,.927,.75][j]+out*.65)];
   };
   grid('trim',rocker,[0,1,2,3,4,5],sill,n,true);
   tube('vane',rocker.map(x=>sill(x,2)),.004,5);
   for(const x of [x0,x1])face('trim',[0,1,2,3,4,5].map(j=>sill(x,j)),x===x0?F:R);
   for(const [x,y,len,mat] of [[.401-offset,.481,wide?.119:.171,'amber'],[L-.451,.48,wide?.147:.191,'reflector']]){
     const p=rect(x-len*.5,x+len*.5,y-.014,y+.014,.008);
     panel(mat,p,side(t,.005),n,'seam',.0022,.305,3);
     line(mat==='amber'?'turn':'tail',[[x-len*.42,y],[x+len*.42,y]],side(t,.009),.004,3);
   }
 }
 box('liner',a,b,.188,.253,-.676,.676);
 box('interior',1.611,3.319,.238,.845,-.738,.738);
 for(let i of [0,1])tube('trim',[[ax[i],r,-.71],[ax[i],r,.71]],.052,10);
 // A power bulge, a pair of creases and outer hood gaps.
 const bow=(x,v)=>x-.149*(1-v*v)*smooth((x-1.218)/(c-1.218));
 function hood(x,v){
   const u=abs(v),q=(x-a)/(c-a);
   const height=mix(.012,.026,smooth(q))*(1-u**3);
   const band=.346+.167*q,crease=.015*bell(u-band-.052,.046)-.009*bell(u-band+.017,.063);
   const hump=.029*smooth((band-u+.022)/.112)+.013*bell(u-.873,.1);
   return [bow(x,v),crown(x)+height+(hump+crease)*smooth((c-x)/.341)*smooth((1-u)/.12),edge(x)*v];
 }
 const bonnet=(x,z,h=0)=>plus(hood(x,z/edge(x)),[0,h,0]);
 const hx=seq(47,a,c);
 grid('paint',hx,seq(80,-1,1),hood,Y);
 const gap=x=>.684+.056*smooth((x-a)/(c-a));
 for(const t of sides)tube('seam',hx.map(x=>bonnet(x,t*gap(x),.0017)),.0029,6);

 // The short quarter windows sit ahead of a broad, raked C pillar.
 const railTop=spline([[c,crown(c)],[1.9,1.04],[2.171,1.265],[2.343,1.373],[2.473,1.412],[2.721,1.429],[2.963,1.432],[3.188,1.423],[3.382,1.4],[3.528,1.353],[3.751,1.255],[4.004,1.141],[e,crown(e)]]);
 const railZ=(x,y)=>{
   const h=max(0,y-crown(x));
   return edge(x)-.195*h-.231*h*h-.005*smooth(h/.046)-.031*smooth((x-3.27)/.59)*smooth(h/.18);
 };
 const pane=(t,d=0)=>(x,y)=>[x,y,t*(railZ(x,y)+d)];
 const deck=(x,v)=>[x+.097*(1-v*v)*smooth((b-x)/(b-e)),crown(x)+(.024+.004*smooth((x-e)/(b-e)))*(1-abs(v)**3),v*edge(x)];
 function roof(x,v){
   const y=railTop(x),z=v*railZ(x,y),d=smooth((x-c)/.729),rear=smooth((x-3.394)/(e-3.394));
   return [x+(-.149*(1-d)+.097*rear)*(1-v*v),y+mix(mix(.026,.033,d),.024,rear)*(1-abs(v)**3),z];
 }
 const w0=c+.035,w1=2.396,r0=3.395,r1=e-.059;
 function sweep(x0,x1,N,glass=false){
   const paths=unique([...seq(N,x0,x1),...(x0===w1?[2.963]:[])]);
   if(!glass){grid('paint',paths,seq(44,-1,1),roof,Y);return}
   const front=x0<2,n=front?[-.62,.8,0]:[.42,.92,0];
   const lim=x=>(front?.929:.802)-.043*(1-smooth((x-x0)/.104))-.054*smooth((x-x1+.101)/.101);
   grid('glass',paths,seq(38,-1,1),(x,v)=>roof(x,v*lim(x)),n);
   for(const t of sides){
     grid('paint',paths,6,(x,u)=>roof(x,t*mix(lim(x),1,u)),n);
     tube('liner',paths.map(x=>roof(x,lim(x)*t)),.01,6);
     tube('vane',paths.map(x=>plus(roof(x,lim(x)*t*.97),[0,.002,0])),.0034,5);
   }
   for(const x of [x0,x1])tube('liner',seq(36,-lim(x),lim(x)).map(v=>roof(x,v)),.011,6);
   if(!front)for(const x of seq(12,r0+.084,r1-.089))tube('vane',seq(20,-.773,.773).map(v=>plus(roof(x,v),[.0005,.00075,0])),.00068,4);
 }
 sweep(c,w0,4);sweep(w0,w1,28,true);sweep(w1,r0,30);sweep(r0,r1,31,true);sweep(r1,e,5);
 grid('paint',seq(16,e,b),seq(47,-1,1),deck,Y);
 for(const t of sides){
   tube('seam',seq(38,w1-.025,r0+.083).map(x=>roof(x,t*.947)),.0031,6);
   tube('trim',seq(16,-1,1).map(u=>plus(roof(w0+.041+.014*t+.033*u,.399*t+u*.382),[-.009,.006,0])),.007,6);
   tube('seam',seq(15,e,b).map(x=>deck(x,.801*t)),.0033,6);
 }
 tube('reflector',seq(23,-.293,.293).map(v=>plus(roof(r1-.027,v),[.003,.004,0])),.008,7);
 const ga=1.91-offset,gb=3.734-offset;
 const sillY=spline([[ga,.981],[2.18,.985],[2.91,1.003],[3.12,1.019],[3.343,1.074],[3.583,1.104],[gb,1.129]]);
 const glassY=spline([[ga,.981],[1.959,1.012],[2.294,1.281],[2.42,1.337],[2.59,1.366],[2.943,1.373],[3.163,1.363],[3.341,1.344],[3.424,1.321],[3.661,1.186],[gb,1.129]]);
 const glx=unique([...seq(30,ga,2.606),...seq(42,2.606,gb),3.048,3.114]);
 for(const t of sides){
   const f=pane(t),n=Z(t);
   for(const [start,end] of [[c,ga],[gb,e]])grid('paint',seq(22,start,end),13,(x,v)=>f(x,mix(crown(x),railTop(x),v)),n);
   grid('paint',glx,5,(x,v)=>f(x,mix(crown(x),sillY(x),v)),n);
   grid('paint',glx,6,(x,v)=>f(x,mix(glassY(x),railTop(x),v)),n);
   grid('glass',glx,12,(x,v)=>f(x,mix(sillY(x),glassY(x),v)),n);
   tube('liner',[...glx.map(x=>f(x,glassY(x))),...glx.slice().reverse().map(x=>f(x,sillY(x)))],.012,6,true);
   tube('vane',glx.map(x=>pane(t,.006)(x,sillY(x)-.005)),.0056,5);
   const split=[[3.08,sillY(3.08)],[3.024,glassY(3.024)],[3.097,glassY(3.097)],[3.146,sillY(3.146)]];
   panel('trim',split,pane(t,.005),n,'liner',.004,.034,2);
   line('seam',[[3.111,sillY(3.111)],[3.058,glassY(3.058)]],pane(t,.01),.003);
   tube('seam',seq(20,c+.085,2.454).map(x=>f(x,railTop(x)-.022)),.0034,6);
   const steel=(x,y)=>y>crown(x)?pane(t,.002)(x,y):side(t,.0024)(x,y);
   const shut=[[c+.062,railTop(c+.062)-.022],[1.728,.929],[1.655,.832],[1.612,.652],[1.609,.387],[1.629,.272],[1.663,.234],[1.728,.225],[2.896,.217],[2.989,.232],[3.03,.28],[3.041,.406],[3.042,.601],[3.092,.838],[3.111,sillY(3.111)]];
   line('seam',shut,steel,.0033,14);
   panel('trim',rect(2.823,3.006,.862,.913,.023),side(t,.005),n,null,.003,.347,3);
   const grab=fillet(rect(2.809,3.022,.879,.91,.015),.26,3);
   const handle=(x,y)=>side(t,.012+.013*bell(x-2.917,.076))(x,y);
   strip('trim',grab.map(v=>side(t,.003)(...v)),grab.map(v=>handle(...v)),null,true);
   panel('paint',grab,handle,n,null,.003,.15,2);
   line('seam',[[2.987,.88],[2.987,.91]],handle,.0022,3);
   if(t===1){
     // Black ring, recessed filler cap and hinge on the left quarter.
     const ring=(r,d)=>seq(36,0,TAU).slice(0,-1).map(u=>side(t,d)(4.197+r*cos(u),.917+r*sin(u)));
     const colors=wide?['trim','vane','anodized']:['chrome','satin','alloy'];
     const rings=[[.084,0],[.081,.008],[.074,.014],[.066,.014],[.061,.008],[.053,.008],[.05,.016]];
     for(let j=1;j<rings.length;j++)strip(['seam',...colors,'trim',colors[0]][j-1],ring(...rings[j-1]),ring(...rings[j]),n,true);
     face(colors[1],ring(.05,.016),n);
     panel('vane',rect(4.134,4.164,.896,.938,.005),side(t,.018),n);
   }
   panel('trim',[[ga,.981],[2.049,1.086],[2.12,.985]],pane(t,.007),n,'liner',.006,.09,2);
   tube('trim',[f(2.012,.998),[2.009,.981,t*.904],[2.022,1.017,t*.963]],.028,9);
   const rim=fillet([[.857,1.012],[.881,1.093],[.952,1.127],[1.054,1.113],[1.087,1.08],[1.076,1.023],[1.035,.997],[.894,.99]],.37,3);
   const shell=(x,q)=>rim.map(([z,y])=>[x+.143*(z-.965),1.055+(y-1.055)*q,t*(.967+(z-.967)*q)]);
   const rings=[[1.933,.081],[1.95,.578],[1.996,.945],[2.059,1],[2.085,.979],[2.089,.892],[2.08,.811]].map(u=>shell(...u));
   for(let j=1;j<rings.length;j++)for(let k=0;k<rim.length;k++){
     const h=(k+1)%rim.length,nb=rim[k][1];
     face(j>=5||nb<1.018?'trim':'paint',[rings[j-1][k],rings[j-1][h],rings[j][h],rings[j][k]],[j<=3?-1:1,Math.sign(nb-1.048),t*Math.sign(rim[k][0]-.958)]);
   }
   face('paint',rings[0],F);face('optic',rings.at(-1),R);
 }
 cabinSeats(2.662,.477,.407,.968);cabinSeats(3.51,.522,.397,.79);
 box('interior',1.701,2.039,.771,.955,-.771,.771);
 box('liner',3.389,4.221,.667,1.006,-.695,.695);
 for(const t of sides)box('interior',1.94,3.547,.684,.919,t*.748,t*.774);
 box('trim',1.965,2.083,.913,1.002,-.212,.623);
 tube('trim',seq(34,0,TAU).map(u=>[2.227+.052*sin(u),.943+.159*sin(u),.418+.159*cos(u)]),.016,7);
 tube('vane',[[2.032,.854,.414],[2.226,.943,.416]],.041,8);
 box('trim',2.15,2.186,1.165,1.215,-.107,.107);
 tube('trim',[[2.137,1.249,0],[2.16,1.19,0]],.01);

 // Interior roof liner and parcel shelf behind the glass returns.
 grid('interior',seq(17,w1+.009,r0-.008),seq(16,-.961,.961),(x,v)=>plus(roof(x,v),[0,-.023,0]),D);
 box('interior',1.676,1.953,.868,.958,-.67,.67);
 box('liner',3.939,4.297,.825,1.02,-.623,.623);
 for(const t of sides)tube('interior',seq(18,w0,w1).map(x=>plus(roof(x,t*.892),[.019,-.022,0])),.019,6);
 // Cowl gasket and rear glass gasket tucked under the two curved edges.
 for (const [lo,hi] of [[c+.014,w0+.175],[r1-.145,e-.009]]){
   grid('liner',seq(10,lo,hi),seq(21,-.86,.86),(x,u)=>plus(roof(x,u),[0,-.006,0]),Y);
 }
 // Low center hood inlet with a curved leading lip and a fading power dome.
 // The dark mouth and side heat extractors receive top-view artwork.
 const scoopU=unique([0,.008,.02,.034,.05,.074,.105,.14,...seq(23,.18,1)]);
 const scoopV=unique([...seq(38,-1,1),...sides.flatMap(t=>[.681,.732,.769,.791,.832,.87,.914,.964].map(v=>v*t))]);
 function scoop(u,v){
   const w=abs(v),x=.623-offset+u*.796+.074*w**4;
   const y=(wide?.066:.055)*(.81+.19*smooth(u/.104))*(1-smooth((u-.121)/.879))*(1-smooth((w-.626)/.374));
   return bonnet(x,v*(.294+.028*u),y-.001);
 }
 grid('paint',scoopU,scoopV,scoop,Y);
 const mouth=(v,u)=>{
   const base=scoop(0,v),foot=bonnet(base[0],base[2]);
   return [base[0]+.011*sin(PI*u),mix(foot[1]-.002,base[1],u),base[2]];
 };
 grid('tonneau',scoopV,[0,.05,.15,.448,.74,.88,1],mouth,F);
 for(const t of sides)grid('paint',seq(9,.665,1),4,(v,u)=>mouth(t*v,u),F);
 grid('paint',scoopV,[.846,.9,.958,1],(v,u)=>plus(mouth(v,u),[-.003,0,0]),F);
 tube('tonneau',seq(21,-.681,.681).map(v=>plus(mouth(v,.748),[-.004,0,0])),.0025,5);
 if(wide)for(const t of sides){
   const rows=[[0,.003],[.028,.011],[.071,.012],[.11,.004]];
   for(let j=0;j<5;j++){let u=.114+.166*j;rows.push([u,.003],[u+.105,.014],[u+.129,.014],[u+.154,.003])}
   rows.push([.953,.005],[.978,.01],[1,.002]);
   grid('tonneau',seq(22,-1,1),rows.map((_,i)=>i),(v,j)=>{
     const [u,h]=rows[j],w=abs(v);
     return bonnet(.903+u*.391+.016*w**6*(1-2*u),t*(.445+.05*u+v*(.083+.01*u)),mix(h,.008,smooth((w-.73)/.142))*(1-.8*smooth((w-.93)/.07)));
   },Y,true);
 }

 // A continuous recessed headlamp bay with a rolled, body-colored lip.
 // The front sections close on the fender stations, including the lower return.
 const uf=1.207,mouthEdge=.929;
 const plan=spline([[0,0],[.34,.009],[.591,.019],[.752,.033],[.849,.052],[.92,.084],[.986,.128],[1.058,.184],[1.123,.246],[uf,a-.065]]);
 const crossZ=spline([[0,0],[.52,.52],[.689,.688],[.759,.754],[.84,.817],[.914,.855],[1.031,.88],[uf,.893]]);
 const profile=spline([[.168,.054],[.198,.049],[.234,.064],[.302,.072],[.375,.059],[.424,.04],[.491,.034],[.545,.039],[.582,.052],[.629,.068],[.797,.071],[.856,.055],[.887,.063]]);
 const fn=u=>[-1,0,Math.sign(u)*smooth((abs(u)-.676)/.398)];
 function front(u,y,d=0){
   const v=abs(u),q=smooth((v-.711)/.496),angle=q*PI/2;
   const drift=.009*bell(y-.575,.12)-.004*bell(y-.407,.116);
   const z=crossZ(v)+smooth((v-.791)/.416)*(skin(a,y)-.893);
   return [plan(v)+mix(profile(y),.065,q)+drift*4*q*(1-q)-d*cos(angle),y,Math.sign(u)*(z+d*sin(angle))];
 }
 const topF=u=>.874+.009*bell(u,.463)+.026*smooth((abs(u)-.739)/(uf-.739));
 const bottomF=u=>.181+(lower(a)-.181)*smooth((abs(u)-.742)/(uf-.742));
 const fU=unique([...seq(66,-mouthEdge,mouthEdge),...sides.flatMap(t=>[.797,.812,.838,.852,.869,.883,.898,.913,.92,.925,.927,.928].map(v=>t*v))]);
 const outerF=seq(17,mouthEdge,uf),allF=unique([...fU,...outerF,...outerF.map(q=>-q)]);
 const opening=(u,upper)=>{
   const v=abs(u),t=clip((v-.816)/.113);
   const fil=1-sqrt(max(0,1-t*t));
   return upper?.851-.009*smooth(v/.721)-.073*fil:.603+.008*smooth(v/.751)+.094*fil;
 };
 grid('paint',allF,unique([...seq(24),.022,.373,.957,.987]),(u,v)=>front(u,mix(bottomF(u),opening(u,0),v)),fn);
 grid('paint',allF,[0,.112,.317,.527,.738,.881,1],(u,v)=>front(u,mix(opening(u,1),topF(u),v),.004*sin(PI*v)),fn);
 for(const t of sides)grid('paint',outerF,9,(u,v)=>front(t*u,mix(opening(u,0),opening(u,1),v)),fn(t*1.063));
 const ray=(u,v,d=0)=>front(u,mix(opening(u,0),opening(u,1),v),d);
 const outline=[...fU.map(u=>[u,0]),...seq(8).slice(1,-1).map(v=>[mouthEdge,v]),...fU.slice().reverse().map(u=>[u,1]),...seq(8,1,0).slice(1,-1).map(v=>[-mouthEdge,v])];
 let last=outline.map(([u,v])=>ray(u,v));
 for(const [scale,tall,d,k] of [[.996,.979,-.005,'paint'],[.99,.942,-.013,'paint'],[.978,.913,-.022,'trim'],[.974,.884,-.046,'liner'],[.953,.853,-.059,'vane']]){
   const ring=outline.map(([u,v])=>ray(u*scale,.5+(v-.5)*tall,d));
   strip(k,last,ring,F,true);last=ring;
 }
 grid('liner',fU,9,(u,v)=>ray(u*.953,.5+(v-.5)*.853,-.059),F);
 function hoodEnd(u,v){
   const p=front(u,topF(u)),q=bonnet(a,p[2]),x=mix(p[0],q[0],.69*v+.31*v*v);
   const h=q[1]-p[1],dy=(bonnet(a+.006,p[2])[1]-q[1])/.006;
   return [x,mix(p[1],q[1],v)+v*(1-v)*((h*.84+.007)*(1-v)+(h-1.31*(q[0]-p[0])*dy)*v),p[2]];
 }
 grid('paint',allF,[0,.016,.036,.068,.103,.16,.232,.32,.44,.56,.68,.79,.87,.95,.98,1],hoodEnd,Y);
 tube('seam',seq(44,-.637,.637).map(u=>plus(hoodEnd(u,.099-.054*u*u),[0,.002,0])),.0027,6);
 for(const t of sides)tube('seam',seq(15).map(v=>plus(hoodEnd(t*(.637+.044*v**.48+.003*v),.077+.923*v),[0,.0013,0])),.003,6);
 // Projectors are recessed conical reflectors inside black scalloped bezels.
 function loop(k,z,y,draw,rows,n=40){
   const ring=(r,d)=>seq(n,0,TAU).slice(0,-1).map(q=>draw(z+r*cos(q),y+r*sin(q),d));
   let prior=ring(...rows[0]);
   for(const row of rows.slice(1)){
     const shape=ring(...row);strip(row[2],prior,shape,F,true);prior=shape;
   }
   face(k,prior,F);
 }
 function grilleMesh(y0,y1,zMax,cell,depth){
   const dy=.866*cell;
   for(let row=0;y0+dy*row<=y1;row++){
     const y=y0+dy*row;
     for(let j=-(Math.floor(zMax/(1.5*cell)));j<=zMax/(1.5*cell);j++){
       const z=(j+(row%2)*.5)*1.5*cell;
       if(abs(z)>zMax)continue;
       const hex=r=>seq(6,0,TAU).map(q=>front(z+cell*r*cos(q),y+cell*r*sin(q),depth));
       strip('vane',hex(.499),hex(.386),F);
     }
   }
 }
 for(const t of sides){
   for(const j of [0,1]){
     const z=(j?.716:.511)*t,cy=.7265;
     const socket=(u,y,d)=>[.116+.049*(abs(u)-.51)-d,y,u];
     const light=j?'led':wide?'cut':'led';
     loop('liner',z,cy,socket,[[.106,-.067],[.106,-.014,'trim'],[.103,.003,'liner'],[.094,.009,'vane'],[.091,.01,'vane'],[.086,.011,'trim'],[.083,.011,light],[.077,.01,light],[.074,.007,'anodized'],[.069,-.001,'trim'],[.061,-.015,'anodized'],[.052,-.023,'vane']]);
     if(j||!wide){
       loop('matrix',z,cy,socket,[[.062,-.016],[.051,-.004,'trim'],[.045,.001,'satin'],[.041,.003,'matrix'],[.033,.01,'optic'],[.022,.013,'matrix'],[.009,.014,'matrix']],28);
       tube('satin',seq(13,.24,2.364).map(u=>socket(z+.033*cos(u),cy+.032*sin(u),.012)),.0023,5);
       ell('cut',socket(z-.014,cy+.022,.015),[.0017,.0029,.0059],9,4);
     }else loop('liner',z,cy,socket,[[.054,-.02],[.047,-.014,'trim'],[.038,-.038,'matrix'],[.032,-.04,'liner']],32);
   }
 }
 const grille=fillet(rect(-.409,.409,.624,.827,.032),.285,4);
 const border=(p,draw,n,rings,at)=>{
   const points=p.flatMap(([x,y],i)=>{
     const [u,v]=p[(i+1)%p.length];
     return seq(max(1,Math.ceil(hypot(x-u,y-v)/.036))).slice(0,-1).map(t=>[mix(x,u,t),mix(y,v,t)]);
   });
   let prev;
   for(const [sx,sy,d,k] of rings){
     const next=points.map(([u,v])=>draw(mix(at[0],u,sx),mix(at[1],v,sy),d));
     if(prev)strip(k,prev,next,n,true);prev=next;
   }
 };
 border(grille,front,F,[[1,1,-.059],[1.009,1,-.022,'trim'],[.995,.931,-.019,'vane'],[.971,.86,-.023,wide?'trim':'anodized'],[.95,.799,-.042,'liner']],[0,.725]);
 grilleMesh(.659,.793,.365,.028,-.039);
 if(!wide){
   for(const y of [.675,.72,.765])tube('trim',seq(30,-.383,.383).map(u=>front(u,y,-.029)),.005,6);
   box('trim',.094,.131,.634,.82,-.01,.01);
   tube('anodized',[[.094,.639,0],[.094,.817,0]],.0027,5);
 }
 // Brake ducts, deep lower intake and the full-width black front spoiler.
 const openingL=fillet([[-.643,.386],[0,.392],[.643,.386],[.596,.219],[0,.21],[-.596,.219]],.201,4);
 panel('liner',openingL,(u,y)=>front(u,y,.008),F,null,.002,.08,2);
 border(openingL,front,F,[[1.077,1.284,-.006],[1.026,1.121,.011,'paint'],[1.002,1,.016,'paint'],[.976,.922,.017,'trim'],[.945,.843,.011,'vane']],[0,.307]);
 grilleMesh(.244,.363,.548,.028,.016);
 for(const t of sides){
   const f=(u,y,d)=>front(t*u,y,d),n=[-1,0,.42*t];
   const port=fillet([[.66,.383],[.795,.385],[.845,.351],[.854,.252],[.806,.22],[.64,.22]],.289,4);
   panel('liner',port,(u,y)=>f(u,y,.009),n,null,.003,.1,2);
   border(port,f,n,[[1.28,1.25,-.002],[1.075,1.12,.014,'paint'],[1,1,.022,'paint'],[.942,.947,.021,'trim'],[.762,.814,.009,'vane']],[.751,.304]);
   if(!wide){
     loop('optic',.746,.302,f,[[.063,.01],[.057,.016,'trim'],[.049,.018,'vane'],[.045,.016,'trim'],[.036,.022,'matrix'],[.03,.026,'satin'],[.019,.029,'optic']],24);
   }else for(const y of [.254,.286,.318,.35])line('trim',[[.68,y],[.811,y]],(u,y)=>f(u,y,.014),.0047,4);
 }
 const blade=(u,j)=>{
   const h=abs(u),theta=smooth((h-.67)/.537)*PI*.5;
   const [y,d]=[[.198,.118],[.184,.043],[.172,.017],[.169,0],[.145,.001],[.135,.017],[.139,.117]][j];
   const z=crossZ(h)+(wide?.051:.022)*smooth((h-.684)/.52);
   return [plan(h)+.065*smooth((h-.82)/.387)+d*cos(theta),y+.016*smooth((h-.72)/.473),Math.sign(u)*(z-.53*d*sin(theta))];
 };
 grid('trim',allF,[0,1,2,3,4,5,6],blade,fn,true);
 strip('vane',allF.map(u=>blade(u,3)),allF.map(u=>blade(u,4)),F);
 strip('liner',allF.map(u=>blade(u,6)),allF.map(u=>[.589,.18,.809*u/uf]),D);
 strip('paint',allF.map(u=>blade(u,1)),allF.map(u=>front(u,bottomF(u))),Y);
 for(const t of sides){
   const start=seq(11,a,ax[0]-rad(0));
   const corner=allF.filter(u=>t*u>.767);
   strip('trim',corner.map(u=>blade(u,1)),corner.map(u=>front(u,bottomF(u))),Z(t));
   strip('trim',start.map(x=>side(t)(x,lower(x))),start.map(x=>[x,.176,t*mix(wide?.932:.905,wide?.988:.929,(x-a)/(ax[0]-rad(0)-a))]),Z(t));
   grid('trim',start,[0,1,2,3,4],(x,j)=>[x,[.156,.153,.174,.201,lower(x)][j],t*mix([.762,wide?.944:.915,wide?.932:.905,.856,skin(x,lower(x))][j],[.784,wide?.987:.933,wide?.988:.929,wide?.964:.903,skin(x,lower(x))][j],(x-a)/(ax[0]-rad(0)-a))],Z(t),true);
 }

 // The radiator support sits behind the open mouth and cooling ducts.
 box('liner',.196,a+.028,.207,.787,-.768,.768);
 grid('liner',seq(19,-.73,.73),seq(6,.207,.397),(z,y)=>front(z,y,-.006),F);
 // The deck pinches beneath the satin-black lip, then folds forward
 // into the inset lamp panel. Only the bumper reaches the rear datum.
 const ur=1.24;
 const returnX=spline([[0,0],[.324,.007],[.61,.021],[.795,.045],[.898,.072],[1.002,.12],[1.089,.174],[1.16,.234],[ur,.281]]);
 const returnZ=spline([[0,0],[.591,.591],[.767,.764],[.837,.821],[.89,.851],[.986,.878],[1.095,.89],[ur,.896]]);
 const sectionR=spline([[.26,.089],[.347,.04],[.389,.022],[.487,.008],[.601,0],[.644,.001],[.708,.016],[.735,.029],[.768,.039],[.915,.058],[.977,.06],[1.022,.048],[1.063,.06]]);
 const rearTop=u=>1.031+.039*(1-smooth((abs(u)-.601)/.639));
 const rearFoot=u=>.388-.013*smooth((abs(u)-.588)/.22)-.099*smooth((abs(u)-.87)/.37);
 const recessWidth=y=>.278-.068*smooth((y-.392)/.166);
 const rn=u=>[1,0,Math.sign(u)*smooth((abs(u)-.75)/.435)];
 const returnQ=v=>smooth((v-.822)/.418);
 const socketR=(u,y)=>.059*smooth((recessWidth(y)+.016-abs(u))/.039)*smooth((.573-y)/.039);
 const rear=(u,y,d=0)=>{
   const v=abs(u),q=returnQ(v),z=returnZ(v)+(skin(b,y)-.896)*q;
   const x=L-returnX(v)-mix(sectionR(y),.055,q)-socketR(u,y);
   return [x+d*cos(q*PI*.5),y,Math.sign(u)*(z+d*sin(q*PI*.5))];
 };
 const lampEnd=.936;
 const rs=unique([...seq(72,-ur,ur),...sides.flatMap(t=>[.164,.212,.225,.246,.252,.26,.27,.277,.286,.298,.314,.333,.385,.726,.807,.85,.867,.888,.911,.923,.93,.934,.936].map(u=>t*u))]);
 const innerR=rs.filter(u=>abs(u)<=lampEnd);
 const surround=(u,k)=>{
   const z=abs(u),arc=1-sqrt(max(0,1-clip((z-.803)/.133)**2));
   return k?.997-.004*smooth(z/.769)-.129*arc:.735+.004*smooth(z/.686)+.059*arc;
 };
 // Track the outward slope of the plate recess with the profile vertices.
 const bumperRows=unique([.388,.39,.395,.402,...seq(21,.41,.585),.594,.601,.619,.644,.67,.69,.704,.72,.729,.735]);
 const bumper=bumperRows.map(row=>rs.map(v=>{
   const y=mix(rearFoot(v),surround(v,0),(row-.388)/.347);
   const follow=smooth((.642-y)/.069)*smooth((.427-abs(v))/.129)*smooth((abs(v)-.067)/.178);
   const u=v+Math.sign(v)*(recessWidth(y)-.278)*follow;
   const h=.0006;
   return [rear(u,y),unit(cross(minus(rear(u,y+h),rear(u,y-h)),minus(rear(u+h,y),rear(u-h,y))))];
 }));
 for(let j=1;j<bumper.length;j++)for(let i=1;i<rs.length;i++){
   const p=bumper[j-1],q=bumper[j],a=p[i-1],c=q[i],b=p[i],d=q[i-1],n=rn(rs[i]);
   tri('paint',a[0],b[0],c[0],n,a[1],b[1],c[1]);tri('paint',a[0],c[0],d[0],n,a[1],c[1],d[1]);
 }
 grid('paint',rs,8,(u,v)=>rear(u,mix(surround(u,1),rearTop(u),v)),rn);
 for(const t of sides)grid('paint',rs.filter(u=>t*u>=lampEnd),7,(u,v)=>rear(u,mix(surround(u,0),surround(u,1),v)),[1,0,t*.725]);
 function trunk(u,v){
   const q=rear(u,rearTop(u)),p=deck(b,q[2]/edge(b));
   return [mix(p[0],q[0],v),mix(p[1],q[1],v)+.008*sin(v*PI),p[2]];
 }
 grid('paint',rs,14,trunk,Y);
 for(const t of sides){
   tube('seam',seq(14).map(v=>trunk(t*mix(.801*edge(b),.63,v),v)),.003,5);
   line('seam',[[.63,rearTop(.63)],[.594,.994]],(u,y)=>rear(t*u,y,.002),.0026,5);
   line('seam',[[.597,.735],[.868,.742],[.971,.756],[1.071,.75],[ur,.686]],(u,y)=>rear(t*u,y,.002),.00245,8);
   line('seam',[[b,.686],[b-.112,.651],[b-.211,.658],[ax[1]+rad(1)*.86,.678]],side(t,.0023),.0025,6);
 }
 const openingR=(u,v,d)=>rear(u,mix(surround(u,0),surround(u,1),v),d);
 const windowR=[...innerR.map(u=>[u,0]),...seq(7).slice(1,-1).map(v=>[lampEnd,v]),...innerR.slice().reverse().map(u=>[u,1]),...seq(7,1,0).slice(1,-1).map(v=>[-lampEnd,v])];
 let prev=windowR.map(([u,v])=>openingR(u,v,0));
 for(const [w,h,d,k] of [[.998,.967,-.006,'paint'],[.994,.936,-.011,'seam'],[.978,.899,-.018,'vane'],[.972,.858,-.022,'trim'],[.967,.828,-.026,'liner']]){
   const nx=windowR.map(([u,v])=>openingR(u*w,.5+(v-.5)*h,d));
   strip(k,prev,nx,R,true);prev=nx;
 }
 grid('liner',innerR,14,(u,v)=>openingR(u*.967,.5+(v-.5)*.828,-.026),R);
 // Each red light guide wraps a dark lens and an interrupted clear strip.
 for(const t of sides){
   const light=(u,y,d)=>rear(t*u,y,d);
   const n=[1,0,.274*t];
   const path=fillet([[.202,.805],[.177,.823],[.18,.891],[.205,.925],[.753,.926],[.813,.912],[.856,.866],[.858,.828],[.825,.804]],.416,5);
   panel('matrix',path,(u,y)=>light(u,y,-.012),n,null,.002,.08,2);
   border(path,light,n,[[1.043,1.213,-.028],[1.021,1.108,-.004,'trim'],[1.009,1.029,.004,'tail'],[1,1,.006,'reflector'],[.994,.937,.007,'brightRed'],[.981,.82,.007,'lightbar'],[.963,.718,.004,'brightRed'],[.953,.64,-.004,'tail'],[.912,.529,-.01,'trim']],[.519,.865]);
   for(const [a,b] of [[.216,.479],[.495,.807]]){
     panel('tail',rect(a,b,.844,.881,.012),(u,y)=>light(u,y,-.007),n,'tail',.0026,.301,3);
     line('anodized',[[a+.008,.859],[b-.008,.859]],(u,y)=>light(u,y,-.004),.0046,6);
   }
   // Follow the two raised sections of the light guide across the lid cut.
   const join=[[.741,-.006],[.759,-.024],[.784,-.024],[.793,-.011],[.802,.005],[.816,.009],[.829,-.006],[.853,-.007],[.887,-.007],[.901,-.004],[.91,.008],[.926,.007],[.934,-.005],[.945,-.023],[.972,-.023],[.993,-.004]];
   tube('seam',join.map(([y,d])=>light(.491-.004*smooth((y-.803)/.12),y,d)),.0034,6);
   panel('reflector',rect(.476,.704,.404,.435,.013),(u,y)=>light(u,y,.004),n,'trim',.003,.231,3);
   line('brightRed',[[.498,.419],[.683,.42]],(u,y)=>light(u,y,.006),.0037,7);
 }
 // Low, upswept deck spoiler with a radiused top edge and tapered ends.
 const span=wide?.799:.773;
 const lipPath=unique([...seq(56,-span,span),...sides.flatMap(t=>[span-.004,span-.017,span-.03,span-.076].map(u=>u*t))]);
 const foil=(u,j)=>{
   const f=abs(u)/span,h=smooth((f-.874)/.126);
   const section=[[-.202,-.009],[-.19,.012],[-.151,.023],[-.066,.053],[.009,.076],[.024,.076],[.016,.048],[-.004,.009],[-.068,-.012]];
   const [x,y]=section[j];
   return [L-.059-.052*f**2+x*(1-h*.52),1.068-.017*f*f-.018*h+y*(1-.44*h)*(wide?1.085:.837),u];
 };
 grid('vane',lipPath,[0,1,2,3,4,5,6,7,8,0],foil,Y,true);
 strip('trim',lipPath.map(x=>foil(x,5)),lipPath.map(x=>foil(x,6)),R);
 for(const t of sides)face('trim',seq(8,0,8).map(i=>foil(t*span,i)),Z(t));
 ell('trim',rear(0,.762,-.022),[.011,.013,.016],10,6);
 ell('optic',rear(0,.762,-.013),[.004,.007,.007],10,6);
 // Rear plate and two small screw heads.
 const plate=(u,y,d=0)=>[L-.053+.089*(y-.473)+d,y,u];
 const rectangle=fillet(rect(-.16,.16,.382,.54,.008),.31,4);
 strip('trim',rectangle.map(v=>plate(...v,-.018)),rectangle.map(v=>plate(...v)),null,true);
 face('trim',rectangle.map(v=>plate(...v)),R);
 panel('liner',rect(-.15,.15,.39,.534,.007),(u,y)=>plate(u,y,.003),R,'vane',.003,.238,2);
 for(const t of sides)ell('satin',plate(.121*t,.519,.006),[.003,.004,.004],9,5);
 // Deep valance sweeping up into the rear wheel wells. Rolled rectangular
 // stainless outlets are fitted in individual pockets at both corners.
 const bottomR=u=>.183+.014*smooth((abs(u)-.32)/.21)+.078*smooth((abs(u)-.737)/.463);
 function apron(u,y,d=0){
   const v=abs(u),q=returnQ(v),h=rearFoot(u),k=clip((h-y)/(h-bottomR(u)));
   const inset=.077*bell(v-.608,.164)*smooth((.352-y)/.056);
   const x=L-returnX(v)-mix(.032+.038*smooth(k/.493)+.115*k*k+inset+.037*bell(v,.255)*smooth((y-.31)/.063),.055,q);
   const zz=mix(returnZ(v),skin(b,y)-.013,q)-.009*k*q;
   return [x+(1-q)*d,y,Math.sign(u)*(zz+d*q)];
 }
 grid('vane',rs,[0,.04,.114,.206,.264,.324,.415,.526,.635,.714,.779,.835,.911,.977,1],(u,k)=>apron(u,mix(bottomR(u),rearFoot(u),k)),rn);
 strip('trim',rs.map(u=>apron(u,rearFoot(u))),rs.map(u=>rear(u,rearFoot(u))),rn);
 strip('liner',rs.map(u=>apron(u,bottomR(u))),rs.map(u=>[b,.201,u*.701/ur]),D);
 for(const t of sides){
   const outlet=fillet(rect(.491,.723,.219,.308,.021),.325,4);
   const exhaust=(u,y,d)=>[L-.122-.117*(u-.48)+d+.141*(y-.25),y,u*t];
   const n=[1,0,t*.16];
   border(outlet,exhaust,n,[[1.174,1.287,-.089],[1.156,1.194,-.026,'trim'],[1.057,1.093,-.019,'liner'],[1.018,1.031,.001,'anodized'],[1,1,.005,'chrome'],[.958,.902,.003,'alloy'],[.921,.84,-.006,'satin'],[.893,.805,-.052,'trim']],[.607,.263]);
   face('liner',outlet.map(([u,y])=>exhaust(u,y,-.049)),R);
   line('anodized',[[.605,.224],[.605,.302]],(u,y)=>exhaust(u,y,-.004),.0045,3);
   const run=seq(17,ax[1]+rad(1),b);
   strip('liner',run.map(x=>[x,lower(x),t*.649]),run.map(x=>[x,.188,t*.649]),Z(t));
   strip('liner',run.map(x=>[x,lower(x)-.02,t*(skin(x,lower(x))-.018)]),run.map(x=>[x,.19,t*.635]),D);
   grid('trim',run,[0,1,2],(x,k)=>[x,lower(x)-[.021,.022,.001][k],t*(skin(x,lower(x))-[.151,.017,.009][k])],Z(t),true);
 }
 for(const yy of [.222,.239])tube('trim',seq(20,-.382,.382).map(u=>apron(u,yy,.003)),.0034,5);

 // Twenty-inch wheels. The Scat Pack uses a deeper, branching spoke.
 for(const t of sides)for(let i=0;i<2;i++){
   const x=ax[i],z=.5*s.track[i],f=s.tw*.5,rad=r,rr=s.rim;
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
   spin(wide?'vane':'alloy',1.015,.981,.978,.985);spin('vane',.978,.985,.944,.927);
   spin('anodized',.944,.927,.924,.564);spin('liner',.924,.564,0,.499);
   spin('rotor',.811,.568,.349,.578);spin('anodized',.349,.578,0,.579,28);
   for(const h of [.788,.735,.48])spin('alloy',h,.58,h-.008,.58,44);
   const brake=fillet([[.52,.351],[.701,.323],[.815,.063],[.783,-.162],[.647,-.32],[.529,-.284],[.565,-.01]],.25,3);
   prism(wide?'brake':'anodized',brake.map(([u,v])=>[x+u*rr,rad+v*rr,t*(z+.591*f)]),[0,0,t*f*.135]);
   for(let j=0;j<5;j++){
     const a=TAU*(j+.25)/5;
     const blade=wide?[[.228,.133,.19,.76],[.382,.112,.118,.798],[.548,.16,.087,.842],[.745,.224,.065,.921],[.946,.295,.072,.976]]:
       [[.221,.205,.203,.84],[.395,.152,.146,.888],[.586,.127,.109,.929],[.747,.139,.083,.965],[.951,.151,.076,.979]];
     for(let sign of sides){
       const rows=blade.map(([r,d,w,h])=>[-1,-.736,.62,1].map(v=>rim(a+sign*(d+v*w),r,h-(abs(v)>.85?.048:0))));
       for(let row=1;row<rows.length;row++){
         for(let k=0;k<3;k++)face((wide?['trim','vane','satin']:['vane','anodized','alloy'])[k],[rows[row-1][k],rows[row-1][k+1],rows[row][k+1],rows[row][k]],Z(t));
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
