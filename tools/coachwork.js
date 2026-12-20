// R16 body generator. Runs inside the fleet kernel on selection only.
// Stations are in the vehicle frame, x from the front, y from the road,
// positive z to the driver's side. Only painted panels receive projections.
function coachwork(){
 const ford=key==='f150',chevy=key==='silverado',gt=key==='mustang',rt=key==='challenger',
  civic=key==='civic',se=key==='camry',c8=key==='corvette';
 const span=(a,b,n)=>seq(n,a,b);
 const patch=(k,pts,map,n,edge=null,r=.005,round=.14)=>panel(k,pts,map,n,edge,r,round,3);
 function trace(k,pts,map,r=.004,closed=false,segments=6){mappedLine(k,pts,map,r,segments,closed)}
 const circle=(u,v,w,h,n=32)=>seq(n,0,TAU).slice(0,-1).map(a=>[u+w*cos(a),v+h*sin(a)]);
 function roundedBox(k,x0,x1,y0,y1,z0,z1,c=.02,edge=k){
  if(z0>z1)[z0,z1]=[z1,z0];
  prism(k,fillet(rect(z0,z1,y0,y1,c),.41,3).map(([z,y])=>[x0,y,z]),[x1-x0,0,0],edge)
 }
 if(key==='wrangler'){rubicon();calibrate();return}
 const {rise,slope,seat,aperture:[a,b],door,breaks,bed}=s;
 const deckCurve=spline(s.deck),deck=x=>deckCurve(x)-(c8?.004:pickup?.019:rt?.013:.032)*bell(x,.106)-.016*bell(x-L,.074),roofline=spline(s.roofline),A=s.roofline[0][0],B=s.roofline.at(-1)[0];
 const nearest=x=>abs(x-ax[0])<abs(x-ax[1])?0:1;
 const tire=i=>c8&&!i?.327:r;
 const radius=i=>tire(i)+s.arch;
 const arc=(x,i=nearest(x))=>bell(x-ax[i],pickup?.542:c8?.495:.612);
 const endFlare=(x)=>1-(1-arc(x))*(gt?.046:c8?.081:rt?.021:pickup?.026:.022)/hw;
 const width=x=>hw*endFlare(x)-(pickup?.044:rt?.061:c8?.084:.073)*(bell(x,.345)+.72*bell(L-x,.324))
   -(pickup?.042:rt?.045:.066)*(Math.exp(-x/.068)+Math.exp((x-L)/.074));
 const crown=x=>deck(x)-(pickup?.031:rt?.023:.036)+(c8?.045:gt?.051:pickup?.027:rt?.037:.042)*arc(x)
  +(chevy?.029:0)*bell(x-.52,.412)-(ford?.078:0)*(1-smooth((x-1.947)/.157))*smooth((x-1.427)/.238);
 const archPower=chevy?2.53:ford?2.22:2;
 const curve=(v,rr)=>pow(max(0,rr**archPower-abs(v)**archPower),1/archPower);
 const base=x=>{let i=nearest(x),dx=abs(x-ax[i]);return dx<radius(i)-1e-6?tire(i)+curve(dx,radius(i)):g};
 function shift(x,z,y){
  const u=abs(z)/hw,b=s.bend*pow(u,3.95)+.034*u*u;
  const fore=b+(pickup?.061:c8?.024:.084)*bell(y-g,.111)+(pickup?.096:rt?.04:c8?.008:.058)*smooth((y-deck(0)+.246)/.19);
  const aft=b*(pickup?.684:rt?.75:c8?.611:.866)+(pickup?.094:.179)*bell(y-g,.157)+(pickup?.08:gt?.01:.038)*bell(y-deck(L),.14);
  return x+fore*(1-smooth(x/(pickup?.63:.814)))-aft*(1-smooth((L-x)/.798))
 }
 function wall(x,y){
  const c=crown(x),u=clip((c-y)/(c-g)),j=nearest(x),dy=max(0,y-tire(j));
  const dr=pow(abs(x-ax[j])**archPower+dy**archPower,1/archPower)-radius(j);
  const arch=(pickup?.035:c8?.022:.017)*bell(dr,pickup?.102:.086)*(1-smooth((y-c+.087)/.075));
  const shoulder=s.roll*(1-sqrt(max(0,1-clip(1-(c-y)/(pickup?.135:rt?.081:.118))**2)));
  const crease=pickup?.19:gt?.127:se?.175+.048*bell(x-2.335,1):civic?.111:rt?.099:.132;
  const fold=(c8?.041:gt?.026:rt?.012:pickup?.009:se?.029:.016)*bell(u-.63,.216)
    -(chevy?.017:ford?.009:.013)*bell(u-crease,chevy?.045:.065)
    -(rt?.003:se?.015:.011)*bell(u-(c8?.94-.19*clip((x-1.4)/1.7):.849),.074);
  return min(hw,width(x)-.007+arch-shoulder-fold-(pickup?.051:.065)*pow(u,3.8))
 }
 function lift(x,y){
  return y+((pickup?.082:c8?.012:.039)*(1-smooth(x/.55))+(pickup?.133:c8?.083:.124)*(1-smooth((L-x)/.754)))*bell(y-g,.129)
 }
 const side=(x,y,t,o=0)=>[shift(x,wall(x,y),y),lift(x,y),t*(wall(x,y)+o)];
 const bow=(x,u)=>(1-clip(abs(u)/.924)**2)*((pickup?0:.102)*bell(x-B,.38)-(pickup?.075:c8?.154:.113)*bell(x-A,.456));
 function top(x,u,o=0){
  const q=abs(u),p=wall(x,crown(x))*u;
  let h=deck(x)+(crown(x)-deck(x))*q*q;
  const i=clip(x/A),j=smooth(x/.203)*(1-smooth((x-A+.169)/.173));
  const flange=(c8?.049:gt?.031:se?.017:pickup?.035:.015)*arc(x)*bell(q-.813,.153);
  const ridge=(pickup?.034:rt?.047:gt?.029:c8?.019:.011)*(1-smooth((q-.246-.21*i)/.073));
  const trough=(pickup?.021:gt?.016:.008)*bell(q-.397-.234*i,.06);
  h+=(flange+j*(ridge-trough))*smooth((1-q)/.189);
  return [shift(x,p,h)+bow(x,u),h+o,p]
 }
 const wheelXs=ax.flatMap((c,i)=>{
  const rr=radius(i);return [...seq(48,-PI/2,PI/2).map(p=>c+rr*sin(p)),c-rr+.0001,c+rr-.0001]
 });
 const xs=unique([...span(0,L,114),...wheelXs,A,B,.006,.015,.027,.064,L-.064,L-.027,L-.015,L-.006,...(pickup?[bed,L-.106]:[])]);
 const levels=unique([0,.011,.028,.043,.065,.094,.132,.158,.189,.211,.242,.331,.41,.506,.587,.668,.719,.75,.786,.828,.849,.873,.905,.933,.953,.971,.983,.993,.998,1]);
 const first=ax[0]+radius(0),last=ax[1]-radius(1);
 const uf=pickup?.944:.928;
 for(let t of sides){
  grid('paint',xs,levels,(x,q)=>side(x,mix(base(x),crown(x),q),t),(_,q)=>[0,q>.97?.5:0,t]);
  for(const [i,x] of ax.entries()){
   let rr=radius(i),tr=tire(i);
   const ring=(w,o)=>[[x-rr-w,g],...span(-PI/2,PI/2,56).map(z=>[x+(rr+w)*sin(z),tr+(rr+w)*pow(max(0,1-abs(sin(z))**archPower),1/archPower)]),[x+rr+w,g]].map(([x,y])=>side(x,y,t,o));
   let lip=ring(0,0),back=lip.map(([x,y])=>[x,y,t*(hw-.392)]);
   strip('liner',lip,back,null);face('liner',back,Z(t));tube('trim',lip,.0048,5);
   let edge=ring(pickup?.023:.012,.004);
   strip('paint',lip,edge,Z(t));strip('paint',edge,ring(pickup?.035:.019,.0001),Z(t));
   let tw=c8&&!i?.245:s.tw;
   wheel(x,t,tr,hw-tw/2-(c8?.012:gt&&!i?.028:.022),tw);
  }
  for(let [x0,x1] of [[0,ax[0]-radius(0)],[first,last],[ax[1]+radius(1),L]]){
   grid('liner',span(x0,x1,28),5,(x,u)=>{let p=side(x,g,t);return [shift(x,p[2]*u,g),p[1]+.025*(1-u),p[2]*u]},D)
  }
  box('liner',ax[0]-.16,ax[1]+.157,g+.019,g+.143,0,t*(hw-.359));
  const sill=span(first,last,41);
  grid(pickup||c8||gt||rt?'trim':'paint',sill,[0,.083,.19,.69,.799,.88,1],(x,v)=>side(x,g+.07*v,t,.006+.031*(1-v)+.011*bell(v-.76,.073)),Z(t));
  tube('trim',sill.map(x=>side(x,g+.008,t,.043)),.008,5);
  if(pickup){
   box('trim',first+.041,bed-.05,g-.051,g-.009,t*(hw-.179),t*(hw+.051));
   tube(ford?'satin':'vane',[[first+.04,g-.031,t*(hw+.05)],[bed-.05,g-.031,t*(hw+.05)]],.019);
   for(let x of [first+.21,bed-.3])box('liner',x,x+.098,g-.037,g+.058,t*(hw-.204),t*(hw-.125))
  }
 }
 function skin(from,to){
  grid('paint',unique([from,to,...xs.filter(x=>x>from&&x<to)]),unique([...seq(42,-1,1),-uf,uf]),top,Y)
 }
 skin(0,A);skin(B,pickup?bed:L);
 for(let t of sides)grid('paint',unique([A,B,...xs.filter(x=>x>A&&x<B)]),seq(5,uf,1),(x,u)=>top(x,t*u),Y);
 // Passenger compartment. The engine sits behind the cabin in the C8.
 const chair=pickup?.827:c8?.329:rt?.495:gt?.434:.481,dy=deck(A);
 box('interior',A+.024,c8?2.755:B-.089,g+.083,dy-.113,-hw*.794,hw*.794);
 cabinSeats(seat,chair,hw*.456,c8?.85:pickup?1.053:.946);
 if(!c8)cabinSeats(seat+(pickup?.884:gt||rt?.758:.866),chair+.009,hw*.431,pickup?.972:gt||rt?.746:.849);
 box('interior',A+.035,A+.465,dy-.205,dy-.038,-hw*.777,hw*.777);
 box('anodized',A+.457,A+.478,dy-.108,dy-.089,-hw*.768,hw*.768);
 box('matrix',A+.45,A+.49,dy-.145,dy+.04,-.126,.126);
 box('interior',A+.446,seat+.08,chair-.051,dy-.19,-.101,.101);
 tube('trim',seq(28,0,TAU).map(u=>[seat-.465+.042*sin(u),dy-.04+.157*sin(u),hw*.45+.157*cos(u)]),.019);
 box('vane',seat-.508,seat-.444,dy-.117,dy+.012,hw*.45-.087,hw*.45+.087);
 // Windshield bow, taper, sail panels and frameless side openings.
 function roof(x,u,o=0){
  let p=top(x,uf*u),h=roofline(x),q=clip((h-deck(x))/(H-deck(A))),a=smooth(q/.172);
  const z=p[2]*(1-s.tuck*q),y=mix(p[1],h-(pickup?.018:.035)*u*u-.013*u**8,smooth(q/.101));
  return [mix(p[0],x+bow(x,u*uf)+(.044*bell(x-slope,.206)-.065*bell(x-rise,.309))*(1-u*u),a),y+o,z]
 }
 const roofX=unique([...span(A,B,104),...s.roofline.map(v=>v[0]),rise,slope,...span(slope,B,24)]);
 function canopy(k,l,h,u,v){
  grid(k,unique([l,h,...roofX.filter(x=>x>l&&x<h)]),span(u,v,max(2,Math.ceil(15*abs(u-v)))),roof,x=>x>slope+.031?[1,.7,0]:Y)
 }
 const wind=pickup?.89:.888,rear=c8?.631:pickup?.899:gt?.782:.836;
 canopy('glass',A,rise,-wind,wind);canopy('paint',rise,slope,-1,1);canopy('glass',slope,B,-rear,rear);
 for(let t of sides){
  canopy('seam',A,rise,t*wind,t*(wind+.026));canopy('paint',A,rise,t*(wind+.026),t);
  canopy('seam',slope,B,t*rear,t*(rear+.027));canopy('paint',slope,B,t*(rear+.027),t);
  const window=(x,v,o=0)=>{
   let lower=top(x,t*uf),upper=roof(x,t),p=blend(lower,upper,v);
   p[2]+=t*(o+.026*sin(PI*v)*smooth((upper[1]-lower[1])/.252));return p
  };
  const stations=[A,a,...breaks,b,B],lastI=stations.length-1;
  const rake=stations.map((x,j)=>j===0||j===lastI?0:j===1?(pickup?.048:.061):j===lastI-1?(pickup?-.048:rt?-.186:c8?-.198:-.118):j===2?(pickup?.012:gt||rt?-.038:.051):-.093);
  const section=(j,v)=>stations[j]+rake[j]*v;
  for(let j=0;j<lastI;j++){
   let w=stations[j+1]-stations[j],n=max(8,Math.ceil(w/.029));
   const point=(u,v,o=0)=>window(mix(section(j,v),section(j+1,v),u),v,o);
   if(!j||j===lastI-1){grid('paint',n,14,point,Z(t));continue}
   const near=(j===1?.013:j===3?.016:.049)/w,far=1-(j===lastI-2?.014:j===2?.016:.041)/w;
   let lo=.037,hi=pickup?.907:.877,edge=hi+.038;
   const samples=unique([...seq(n),near,far,...span(near,near+.06,6),...span(far-.06,far,6)]).filter(q=>q>=near&&q<=far);
   const radius=(u)=>1-sqrt(max(0,1-clip(1-min(u-near,far-u)/.06)**2));
   const pane=(k,y,Y,m)=>grid(k,samples,m,(u,v)=>point(u,mix(y(u),Y(u),v)),Z(t));
   for(let [m,l] of [[0,near],[far,1]])grid('trim',span(m,l,3),span(0,edge,12),point,Z(t));
   pane('trim',()=>0,u=>lo+.078*radius(u),2);
   pane('glass',u=>lo+.078*radius(u),u=>hi-.115*radius(u),11);
   pane('trim',u=>hi-.115*radius(u),()=>edge,2);
   grid('paint',n,span(edge,1,3),point,Z(t));
   tube(se||ford?'alloy':'trim',samples.map(u=>point(u,hi-.115*radius(u),.004)),.0058,5);
   if(j<lastI-2)tube('seam',seq(14,0,edge).map(p=>window(section(j+1,p),p,.004)),.0045,5)
  }
  tube(ford||se?'satin':'trim',span(a,b,64).map(x=>window(x,0,.005)),.007,6);
  if(pickup)tube('seam',span(0,1,21).map(q=>window(door+(slope-door)*q,q,.004)),.0055,5);
  // Shut lines, operating handles, recess and mirror glass.
  const front=max(first+.046,A+.067),cuts=[front,...(s.doors===4?[breaks[0]]:[]),door];
  const bottom=g+(pickup?.104:.089);
  const ends=cuts.map((v,j)=>j===0?v+.015:j===cuts.length-1?min(last-.046,v-(c8?.324:gt?.087:.119)):v-.027);
  for(let [j,v] of cuts.entries()){
   let end=ends[j],y=crown(v),dir=!j?1:j===cuts.length-1?-1:0;
   let path=seq(33).map(q=>{
    let h=mix(y,bottom+.05*abs(dir),q),x=mix(v,end,smooth((q-.047)/.91));
    if(j===cuts.length-1&&h<tire(1)+radius(1)+.035)x=min(x,ax[1]-curve(max(0,h-tire(1)),radius(1)+.027));
    return side(x,h,t,.003)
   });
   path.unshift(top(v,uf*t,.002));
   if(dir)for(let p of span(0,PI/2,8))path.push(side(end+.05*dir*(1-cos(p)),bottom+.05*(1-sin(p)),t,.004));
   tube('seam',path,.0038,5);
   if(j&&!c8){
    let x=v-(pickup?.187:.163),y=crown(x)-(pickup?.151:rt?.167:.111);
    ell('seam',side(x,y,t,.003),[.095,.025,.011],16,6);
    tube(ford?'chrome':rt?'trim':'paint',span(-1,1,12).map(u=>side(x+u*.078,y+.005+.003*u,t,.014+.013*(1-u*u))),pickup?.017:.013,7);
   }
  }
  tube('seam',span(ends[0]+.05,ends.at(-1)-.05,47).map(x=>side(x,bottom,t,.004)),.0038,5);
  const mx=a+(pickup?.185:c8?.243:.154),mz=hw+(pickup?.103:.054),my=top(mx,t*uf)[1]+(pickup?.088:.067);
  tube('trim',[top(mx-.057,t*.942),[mx-.039,my-.036,t*(mz-.037)]],pickup?.036:.025);
  if(pickup){
   roundedBox('trim',mx-.072,mx+.061,my-.087,my+.133,t*(mz-.107),t*(mz+.112),.048);
   roundedBox('optic',mx+.061,mx+.067,my-.072,my+.118,t*(mz-.094),t*(mz+.1),.039);
   roundedBox(ford?'chrome':'paint',mx-.079,mx-.02,my+.006,my+.134,t*(mz-.103),t*(mz+.108),.039);
   tube('amber',[[mx-.078,my-.008,t*mz],[mx-.078,my-.008,t*(mz+.086)]],.007)
  }else{
   ell('trim',[mx,my-.015,t*mz],[.111,.052,.117]);
   ell(civic||gt?'trim':'paint',[mx-.007,my+.007,t*mz],[.108,.058,.12]);
   ell('optic',[mx+.081,my+.004,t*mz],[.025,.045,.096]);
   tube('led',[[mx-.117,my-.009,t*mz],[mx-.094,my-.009,t*(mz+.071)]],.0043,5)
  }
  const hx=pickup?.764:c8?.492:gt?.608:.638;
  tube('seam',span(0,A,44).map(x=>top(x,t*mix(hx,.928,x/A),.003)),.0036,5);
  if(t===(se||gt?-1:1)){
   let x=pickup?bed+.249:ax[1]+.263,y=crown(x)-(pickup?.202:.133);
   const outline=gt||rt||c8?circle(x,y,.076,.076):fillet(rect(x-.085,x+.085,y-.073,y+.073,.028),.4,4);
   if(rt)patch('vane',outline,(x,y)=>side(x,y,t,.006),Z(t),'chrome',.008);
   else trace('seam',outline,(x,y)=>side(x,y,t,.003),.0027,true,2);
  }
  details(t);
 }
 for(let [x,w] of [[A+.011,wind],[rise,wind],[slope,rear],[B-.009,rear]])tube('seam',span(-w,w,36).map(u=>roof(x,u,.004)),.007,5);
 for(let t of sides){
  const blade=seq(17).map(q=>roof(A+.038+.019*q,mix(t>0?.815:-.047,t>0?.055:-.8,q),.009));
  tube('trim',blade,.0056,5);tube('trim',[roof(A+.024,t>0?.278:-.628,.01),blade[8]],.008)
 }
 ell('trim',[rise+.022,roofline(rise)-.083,0],[.027,.038,.123]);
 if(pickup)cargoBox();
 endCap(true);endCap(false);calibrate();
 // Retain the wheelbase exactly. Set overhangs by bumper and trim extents,
 // keeping all wheel, door and axle positions unchanged.
 function calibrate(){
  const parts=Object.values(meshes),half=L/2;
  let lo=0,hi=0,highest=0;
  for(const {positions:p} of parts)for(let i=0;i<p.length;i+=3){
   lo=min(lo,p[i]);hi=max(hi,p[i]);highest=max(highest,p[i+1])
  }
  const left=ax[0]-half-r-.045,right=ax[1]-half+r+.044;
  for(const {positions:p,normals:n,uv} of parts)for(let i=0,j=0;i<p.length;i+=3,j+=2){
   const x=p[i],y=p[i+1],dx=x<left?(left+half)/(left-lo):x>right?(half-right)/(hi-right):1;
   if(x<left)p[i]=left+(x-left)*dx;
   if(x>right)p[i]=right+(x-right)*dx;
   if(y<0)p[i+1]=0;
   const dy=y>H-.18?.18/(highest-H+.18):1;
   if(y>H-.18)p[i+1]=H+(y-highest)*dy;
   if(dx!==1||dy!==1){
    const m=unit([n[i]/dx,n[i+1]/dy,n[i+2]]);
    n[i]=m[0];n[i+1]=m[1];n[i+2]=m[2];
    if(abs(uv[j]-(.5+x/L))<1e-6)uv[j]=.5+p[i]/L;
    if(abs(uv[j+1]-(1-y/H))<1e-6)uv[j+1]=1-p[i+1]/H
   }
  }
 }

 function details(t){
  const hood=(o=0)=>(x,u)=>top(x,t*u,o);
  const wing=(o=0)=>(x,y)=>side(x,y,t,o);
  if(ford||chevy){
   // Return each lamp and the bumper around the corner of the fender.
   const edge=ford?.906:.875;
   const outer=(u,v,o=.009)=>{
    const x=u*(ford?.131:.196);
    const topY=mix(g,crown(x),edge);
    const bottom=mix(g,crown(x),ford?.369:.69);
    return side(x,mix(mix(bottom,topY-.052,u),topY,v),t,o)
   };
   grid('matrix',15,8,outer,Z(t));
   tube('amber',span(.024,.862,12).map(p=>outer(p,.829,.014)),.009);
   tube('seam',seq(14).map(p=>outer(p,0,.011)),.005);
   const cut=span(g,crown(bed),38).map(y=>side(bed,y,t,.006));
   tube('liner',cut,.012,6);tube('paint',cut.map(p=>plus(p,[.022,0,0])),.008,5);
   grid(ford?'chrome':'paint',18,9,(u,v)=>side(.287*u,.427+v*(.231-.048*u),t,.01),Z(t));
   tube('trim',seq(18).map(u=>side(.287*u,.658-.048*u,t,.014)),.006);
   tube('trim',seq(19).map(u=>side(.287*u,.428,t,.014)),.014);
   grid(ford?'chrome':'vane',16,8,(u,v)=>side(L-.209*u,.416+.232*v,t,.012),Z(t));
   tube('trim',seq(18).map(u=>side(L-.209*u,.649,t,.014)),.009);
   if(chevy)patch('liner',[[L,.509],[L-.158,.524],[L-.156,.599],[L,.629]],wing(.023),Z(t),'vane',.005);
   tube('trim',span(bed+.015,L-.111,40).map(x=>top(x,t*.975,.008)),.016);
   // Ribbed stampings on cab roof and rear slider.
   for(let u of [.273,.493,.711])tube('paint',span(rise+.231,slope-.127,29).map(x=>roof(x,u*t,.002)),.009);
   tube('trim',span(slope,B,24).map(x=>plus(roof(x,.249*t,.003),[.006,0,0])),.012,6);
   const j=ford?1.329:1.261;
   if(ford){
    patch('anodized',[[j-.145,1.271],[j+.107,1.271],[j+.107,1.205],[j+.039,1.159],[j-.111,1.184]],wing(.005),Z(t),'alloy',.004);
    for(let y of [1.216,1.237,1.255])trace('liner',[[j-.117,y],[j+.091,y]],wing(.013),.006);
   }else{
    tube('paint',span(.254,1.402,26).map(x=>top(x,t*(.524+.141*x),.006)),.006,5)
   }
   const y=ford?.709:.729;
   patch('tail',[[L-.059,y],[L-.196,y+.022],[L-.223,1.305],[L-.216,1.347],[L,1.351],[L,y]],wing(.009),Z(t),'seam',.004);
   trace('brightRed',[[L-.083,y+.051],[L-.175,y+.062],[L-.198,1.316],[L-.021,1.319]],wing(.021),.013);
   patch('cut',rect(L-.182,L-.05,.955,1.013,.013),wing(.023),Z(t));
   return
  }
  if(c8){
   const scoop=[[2.398,.283],[2.603,.604],[2.749,.779],[3.151,.847],[3.03,.693],[2.951,.427],[2.754,.341]];
   patch('liner',scoop,wing(.015),Z(t),'vane',.011,.072);
   for(let i=0;i<6;i++){
    let v=i/6;trace('trim',[[2.553+.278*v,.395+.364*v],[2.911+.172*v,.476+.297*v]],wing(.023),.007)
   }
   const blade=[[2.322,.25],[2.683,.363],[2.861,.658],[2.984,.817],[3.206,.869],[3.037,.701],[2.93,.393],[2.771,.318]];
   patch('vane',blade,wing(.04),Z(t),'trim',.006,.09);
   trace('anodized',[[2.322,.25],[2.765,.337],[2.961,.738],[3.187,.855]],wing(.054),.011);
   patch('trim',[[2.539,.806],[2.755,.812],[2.734,.775],[2.549,.772]],wing(.013),Z(t));
   tube('seam',span(slope,B,33).map(x=>roof(x,t*.863,.004)),.0048,5);
   for(let i=0;i<9;i++){
    const x=2.916+.096*i;
    patch('trim',[[x,.677],[x+.066,.677],[x+.105,.811],[x+.037,.811]],(x,u)=>roof(x,t*u,.009),Y,'seam',.004);
   }
   // Mid-engine under the rear glazing. Banks, intake runners and bulkhead.
   box('interior',2.736,3.948,.701,.876,0,t*.648);
   box('trim',2.721,2.82,.739,1.113,0,t*.514);
   box('vane',2.91,3.734,.82,.963,0,t*.282);
   box('brake',2.984,3.637,.952,.989,t*.147,t*.263);
   for(let i=0;i<4;i++)tube('anodized',[[3.048+i*.139,.988,t*.168],[3.048+i*.139,1.031,0]],.036,8);
   // Swept, inset lamps on the two raised front wings.
   const lamp=[[.038,.483],[.121,.794],[.45,.967],[.708,.997],[.527,.795],[.271,.626]];
   patch('matrix',lamp,hood(.012),Y,'liner',.009,.103);
   trace('led',[[.079,.563],[.159,.787],[.468,.934],[.643,.956]],hood(.024),.011);
   trace('cut',[[.156,.644],[.432,.774],[.589,.843]],hood(.023),.005);
   for(let i=0;i<3;i++){
    let x=.317+.082*i,u=.785+.041*i;
    patch('optic',circle(x,u,.048,.036,10),hood(.025),Y,'alloy',.004)
   }
   trace('amber',[[.557,.965],[.679,.975]],hood(.022),.007);
   tube('seam',span(.098,1.187,28).map(x=>top(x,t*(.402+.186*x),.004)),.003,5);
  }
  if(gt||rt){
   if(rt){
    const scoop=(u,v)=>top(.678+v*.436+.036*u,t*u*.297,.047*(1-v)**2+.006);
    grid('paint',12,17,scoop,Y);
    strip('liner',seq(20).map(u=>scoop(u,0)),seq(20).map(u=>top(.679+.036*u,t*u*.297,.005)),F);
    tube('paint',seq(19).map(u=>scoop(u,0)),.008);
    strip('paint',seq(17).map(v=>scoop(1,v)),seq(17).map(v=>top(.714+.436*v,t*.297)),Z(t))
   }
   const x=rt?.692:.486,w=rt?.251:.357;
   const hoodCut=rt?[[x,0],[x,.234],[x+.072,.303],[x+.369,.256],[x+.446,0]]:
    [[x,0],[x+.034,w],[x+.317,w+.034],[x+.288,0]];
   patch(rt?'paint':'trim',hoodCut,hood(.012),Y,rt?'paint':'vane',.006,.12);
   for(let i=0;i<(rt?0:5);i++){
    const d=x+i*.053,h=rt?.233:.315+i*.008;
    grid('liner',9,3,(u,v)=>top(d+u*.027+v*.034,h*u*t,.022+.01*v),Y);
    tube('anodized',span(0,h,11).map(u=>top(d+.027*u/h,t*u,.024)),.005)
   }
  }
  // Trunk shoulders, boot lip, rear lenses and side repeaters.
  if(!c8){
   if(se||civic){
    if(se){
     tube('trim',span(3.474,3.796,17).map(x=>roof(x,.954*t,.002)),.005,5);
    }
   }
   tube('seam',span(B,L,29).map(x=>top(x,mix(rear,.671,(x-B)/(L-B))*t,.003)),.0039);
   const y=crown(.202)-.099;
   if(!rt){
    const lampLength=gt?.143:se?.36:.207;
    const lens=(u,v,o=0)=>{
     const x=u*lampLength;
     const q=mix(gt?.773:se?.82:.792,.962,v);
     const h=crown(x)-mix((1-q)*(crown(0)-g),.015,u);
     return side(x,h,t,o+.006)
    };
    grid('matrix',19,6,lens,Z(t));
    tube('trim',seq(14).map(u=>lens(u,0,.003)),.005);
    tube('cut',seq(14).map(u=>lens(u,.91,.004)),.004);
    tube('amber',span(.576,.947,8).map(u=>lens(u,.39,.006)),.008,5)
   }
   if(gt||rt)trace('amber',[[.064,.492],[.234,.492]],wing(.009),.011);
   if(civic||se){
    patch('tail',se?[[L-.476,.976],[L-.176,.963],[L,.91],[L,.723],[L-.165,.78]]:[[L-.359,.938],[L-.146,.935],[L,.912],[L,.706],[L-.19,.799]],wing(.008),Z(t),'seam',.005);
    trace('brightRed',se?[[L-.405,.942],[L-.155,.927],[L,.887]]:[[L-.318,.911],[L-.155,.897],[L,.881]],wing(.016),.012);
   }
  }
  if(gt||rt||se||c8){
   let u=rt?.982:gt?.949:c8?.952:.847;
   let tip=span(0,u,38).map(p=>top(L-.037,p*t,.02+(rt?.028:c8?.033:gt?.019:.009)*p));
   const k=rt||gt?'trim':'paint';
   strip(k,tip,tip.map(p=>plus(p,[-.079,-.024,0])),Y);strip(k,tip,tip.map(p=>plus(p,[.009,-.042,0])),R);
   tube(k,tip,.011)
  }
  if(!c8&&t===1){
   let base=roof(slope-.147,0,-.009);
   prism('paint',[base,plus(base,[.12,0,0]),plus(base,[.108,.046,0])].map(p=>plus(p,[0,0,-.017])),[0,0,.034])
  }
 }
 function cargoBox(){
  const stop=L-.117;
  for(let t of sides){
   let edge=span(bed,stop,52).map(x=>top(x,t*.887)),floor=edge.map(([x,y,z])=>[x,.814,z]);
   strip('liner',edge,floor,Z(-t));strip('trim',edge,span(bed,stop,52).map(x=>top(x,t)),Y);
   for(let i=0;i<10;i++)box('trim',bed+.035,stop-.038,.813,.832,t*(.014+i*.078),t*(.052+i*.078));
   for(let i=0;i<5;i++)tube('trim',[[bed+.042,.909+i*.086,t*.812],[stop-.062,.909+i*.086,t*.812]],.012);
   box('trim',ax[1]-.437,ax[1]+.437,.812,1.014,t*.618,t*.85);
   for(let i of [bed+.147,L-.238])box('liner',i-.041,i+.041,1.38,1.413,t*.858,t*.905)
  }
  box('liner',bed,stop,.776,.814,-.83,.83);
  for(let c of [bed,stop]){
   let lip=span(-.887,.887,34).map(u=>top(c,u));
   strip('liner',lip,lip.map(([x,y,z])=>[x,.802,z]),c===bed?R:F);
   tube('trim',lip,.014)
  }
  skin(stop,L);
  tube('trim',span(-.981,.981,40).map(u=>top(L-.018,u,.008)),.012);
  roundedBox('tail',slope-.06,slope+.033,H-.066,H-.028,-.162,.162,.016);
  for(let t of sides)roundedBox('led',slope+.033,slope+.035,H-.054,H-.027,t*.095,t*.149,.009)
 }

 // Panel coordinates are half-width and sill-to-deck fractions. Features
 // follow the bumper skin, including its return into the front fender.
 function endCap(fore){
  const x=fore?0:L,d=fore?-1:1,n=[d,0,0];
  function cap(u,v,o=0){
   const P=top(x,u),height=mix(g,crown(x),v),z=wall(x,height)*u;
   const y=height+(P[1]-crown(x))*v**7;
   const step=(fore?.014:.02)*bell(v-.369,.121)-(fore?.012:.026)*bell(v-.592,.148)
     -(!fore&&!pickup?.042*bell(u,.408)*bell(v-.529,.163):0);
   return [shift(x,z,y)+d*(o+step*(1-u**8))+bow(x,u)*v**7,lift(x,y),z]
  }
  const map=(o,t=1)=>(u,v)=>cap(u*t,v,o);
  grid('paint',seq(60,-1,1),unique([...seq(33),...levels]),map(0),n);
  function polygon(k,outline,o=.01,edge=null,r=.006,round=.12,t=1){
   patch(k,outline,map(o,t),n,edge,r,round)
  }
  function line(k,pts,o=.022,w=.005,t=1,closed=false){trace(k,pts,map(o,t),w,closed,9)}
  function frame(k,p,y,h,o=.01,edge='trim',r=.007,f=.024){polygon(k,rect(-p,p,y,h,f),o,edge,r)}
  function band(k,y,h,w1,w2=w1,o=.015){
   grid(k,46,3,(u,v)=>cap((u*2-1)*mix(w1,w2,v),mix(y,h,v),o+.004*sin(v*PI)),n)
  }
  function slats(lo,hi,w0,w1,rows,tone='vane',o=.022){
   for(let v of span(0,1,rows+1).slice(1,-1)){
    const w=mix(w0,w1,v),y=mix(lo,hi,v);
    line(tone,[[-w,y],[0,y],[w,y]],o,.0055)
   }
  }
  function mesh(lo,hi,w0,w1,rows,step=.061){
   const h=(hi-lo)/rows;
   for(let j=0;j<rows;j++){
    let y=lo+h*j,limit=mix(w0,w1,(j+.5)/rows)-step*.37;
    for(let u=-Math.floor(limit/step)*step+step*.5*(j%2);u<limit;u+=step){
     const p=[[u-step*.5,y+h*.24],[u,y+h*.51],[u+step*.5,y+h*.24],[u+step*.5,y+h*.73]];
     strip('anodized',p.map(a=>cap(...a,.019)),p.map(([x,y])=>cap(x+.0026,y+.005,.019)),n)
    }
   }
  }
  const plate=(y,o=.018)=>{
   const w=.164/hw,h=.079/(deck(x)-g);
   frame('trim',w,y-h,y+h,o,'anodized',.005,.014);
   frame('liner',w-.01,y-h+.014,y+h-.014,o+.006,null,.003,.008);
   for(let t of sides)polygon('satin',circle(t*w*.72,y+h*.765,.006,.007,8),o+.012)
  };
  function optic(u,v,w,t,ring=false){
   const h=w*hw/(crown(x)-g),q=ring?28:13;
   const path=(a,o)=>circle(u,v,w*a,h*a,q).map(p=>cap(p[0]*t,p[1],o));
   const draw=(k,a,b,o,p)=>strip(k,path(a,o),path(b,p),n,true);
   draw('liner',1.09,.945,.017,.032);
   draw(ring?'led':'satin',.944,.842,.032,.034);
   draw('vane',.844,.667,.034,.029);
   draw('optic',.669,.463,.029,.031);
   draw('matrix',.465,.22,.031,.035);face('optic',path(.224,.035),n);
   tube('cut',path(.574,.033).slice(2,Math.floor(q*.43)),.0033,4);
  }
  function tips(t,u,v,count,width){
   for(let j=0;j<count;j++){
    const p=cap((u+j*width*2.37)*t,v,.039);
    const rim=(w,h)=>circle(0,0,w,w,22).map(([z,y])=>plus(p,[h,y,z]));
    strip('chrome',rim(width,-.057),rim(width,.018),null,true);
    strip('rim',rim(width,.018),rim(width*.811,.018),R,true);
    strip('vane',rim(width*.811,.018),rim(width*.811,-.018),null,true);face('liner',rim(width*.812,-.018),R)
   }
  }
  // Short beds have separate tailgates, bumper steps and tow receivers.
  if(pickup&&!fore){
   line('seam',[[-.801,.97],[-.798,.328],[-.743,.31],[.743,.31],[.798,.328],[.801,.97]],.007,.005);
   frame('trim',.151,.808,.918,.014,'seam',.006,.026);
   frame(ford?'satin':'vane',.118,.863,.89,.022,null,.003,.012);
   frame('liner',.042,.787,.817,.018,null,.004,.011);
   band(ford?'chrome':'paint',.039,.279,.928,.995,.021);
   band('trim',.251,.301,.988,.991,.032);
   frame('trim',.283,.067,.297,.043,'vane',.011);
   line('paint',[[-.716,.425],[-.642,.373],[.642,.373],[.716,.425]],.006,.006);
   plate(.193,.058);
   roundedBox('liner',L-.427,L-.036,.321,.514,-.154,.154,.029);
   roundedBox('vane',L-.186,L+.008,.304,.4,-.069,.069,.013);
   roundedBox('liner',L+.008,L+.011,.315,.39,-.053,.053,.009);
   for(let t of sides){
    const P=(k,p,o,edge,w)=>polygon(k,p,o,edge,w,.132,t),T=(k,p,o,w)=>line(k,p,o,w,t);
    if(chevy){
     P('tail',[[.773,.947],[.996,.945],[.997,.347],[.811,.358],[.774,.483],[.833,.634],[.803,.784]],.015,'seam',.008);
     P('trim',[[.833,.851],[.964,.857],[.964,.44],[.853,.447],[.893,.631]],.022,'reflector',.006);
     for(let v of [.434,.739]){
      T('brightRed',[[.967,v],[.854,v],[.812,v+.13],[.963,v+.151]],.014,.038)
     }
     T('cut',[[.872,.638],[.963,.638]],.016,.041);
     P('liner',[[.694,.097],[.956,.111],[.993,.289],[.748,.277]],.056,'trim',.007);
     T('anodized',[[.723,.138],[.95,.138]],.07,.008);
     continue
    }
    P('tail',rect(.793,1,.345,.954,.038),.014,'seam',.008);
    T('brightRed',[[.955,.373],[.855,.373],[.834,.416],[.834,.902],[.966,.92]],.027,.017);
    T('reflector',[[.963,.415],[.963,.873]],.027,.013);
    P('cut',rect(.85,.962,.578,.646,.01),.031,'vane',.003);
    for(let h of [.444,.482,.522,.735,.776,.817])T('lightbar',[[.865,h],[.946,h]],.027,.004);
    T('reflector',[[.706,.168],[.866,.168]],.048,.009)
   }
   return
  }
  if(fore){
   const lower=pickup?.068:c8?.019:.029;
   band('trim',0,lower,.938,.988,.014);
   if(ford){
    frame('liner',.667,.339,.916,.011,'chrome',.027,.108);
    slats(.35,.91,.599,.598,12,'anodized');
    for(let y of [.512,.718]){band('chrome',y,y+.049,.699,.714,.032);band('alloy',y-.013,y,.689,.697,.031)}
    band('chrome',.084,.327,.959,.991,.021);
    frame('liner',.494,.074,.266,.038,'vane',.009,.06);
    slats(.09,.252,.436,.401,3,'trim',.046);
    band('liner',.292,.334,.987,.993,.036)
   }
   if(chevy){
    polygon('liner',[[-.799,.374],[-.723,.766],[-.64,.873],[.64,.873],[.723,.766],[.799,.374],[.672,.278],[-.672,.278]],.013,'trim',.014);
    slats(.308,.892,.642,.574,13,'vane');
    for(let y of [.383,.544,.694,.803])band('trim',y,y+.027,.702,.681,.028);
    band('vane',.57,.619,.722,.727,.035);
    band('paint',.122,.279,.908,.99,.017);
    frame('liner',.572,.079,.213,.026,'trim',.014,.049);
    slats(.092,.209,.492,.532,3,'vane',.037)
   }
   if(gt){
    polygon('liner',[[-.591,.804],[-.449,.911],[.449,.911],[.591,.804],[.487,.481],[.418,.449],[-.418,.449],[-.487,.481]],.012,'trim',.017,.12);
    mesh(.486,.863,.421,.505,8,.054);
    polygon('liner',[[-.611,.099],[-.457,.332],[.457,.332],[.611,.099]],.014,'vane',.012);
    slats(.119,.312,.545,.439,4);
    line('trim',[[-.943,.061],[-.483,.067],[0,.069],[.483,.067],[.943,.061]],.028,.012)
   }
   if(rt){
    frame('liner',.917,.564,.938,.015,'seam',.016,.085);
    frame('liner',.528,.593,.905,.024,'vane',.009,.028);
    slats(.611,.895,.506,.497,6,'trim',.033);
    line('anodized',[[0,.602],[0,.902]],.042,.011);
    frame('liner',.647,.115,.341,.013,'trim',.011,.071);
    mesh(.132,.328,.554,.6,4,.068);
    band('trim',.035,.071,.937,.97,.034);
    line('seam',[[-.99,.956],[-.484,.953],[0,.943],[.484,.953],[.99,.956]],.005,.004)
   }
   if(civic){
    polygon('liner',[[-.448,.937],[.448,.937],[.328,.72],[-.328,.72]],.011,'trim',.008);
    mesh(.736,.92,.309,.401,3);
    band('trim',.914,.967,.767,.805,.026);
    polygon('liner',[[-.692,.141],[-.521,.521],[.521,.521],[.692,.141]],.011,'vane',.012);
    slats(.147,.526,.622,.478,7)
   }
   if(se){
    polygon('liner',[[-.80,.12],[-.74,.46],[-.56,.67],[-.38,.69],[.38,.69],[.56,.67],[.74,.46],[.80,.12],[.66,.085],[-.66,.085]],.009,'trim',.008,.06);
    mesh(.14,.63,.70,.48,12,.047);
    band('paint',.69,.79,.79,.68,.009);
    band('vane',.045,.088,.84,.88,.017);
    line('seam',[[-.65,.85],[-.34,.79],[0,.775],[.34,.79],[.65,.85]],.009,.003);
   }
   if(c8){
    polygon('liner',[[-.624,.117],[-.43,.364],[0,.43],[.43,.364],[.624,.117],[.568,.077],[-.568,.077]],.015,'vane',.009);
    slats(.101,.36,.51,.359,3);
    line('trim',[[-.954,.056],[-.469,.023],[0,.04],[.469,.023],[.954,.056]],.024,.011)
   }
   for(let t of sides){
    const P=(k,p,o=.017,e='trim',r=.006,f=.12)=>polygon(k,p,o,e,r,f,t),T=(k,p,w=.006,o=.026)=>line(k,p,o,w,t);
    if(ford){
     P('matrix',rect(.66,.989,.353,.911,.049),.019,'trim',.012);
     for(let y of [.468,.748]){
      P('optic',rect(.708,.926,y-.079,y+.078,.025),.027,'anodized',.009);
      optic(.811,y,.062,t)
     }
     T('led',[[.685,.89],[.929,.89],[.962,.85],[.962,.438],[.92,.385],[.684,.385]],.014,.041);
     T('amber',[[.971,.79],[.971,.501]],.009,.048);
     T('chrome',[[.652,.616],[.874,.616]],.023,.047);
     P('trim',rect(.696,.924,.117,.256,.035),.04,'liner',.008);
     T('led',[[.736,.189],[.867,.189]],.014,.053)
    }
    if(chevy){
     P('liner',[[.578,.889],[.995,.889],[.972,.593],[.811,.557],[.65,.667]],.023,'vane',.007);
     P('optic',rect(.67,.95,.734,.832,.025),.03);
     for(let u of [.714,.789,.862])optic(u,.78,.03,t);
     T('led',[[.605,.873],[.933,.87],[.966,.834],[.966,.692],[.939,.643],[.834,.632]],.013,.042);
     T('amber',[[.978,.813],[.978,.717]],.008,.052);
     P('liner',[[.837,.266],[.886,.595],[.986,.631],[.962,.333]],.014,'trim',.011);
     P('trim',rect(.732,.898,.129,.237,.024),.036,'vane');
     T('led',[[.759,.187],[.862,.187]],.01,.049)
    }
    if(gt||civic||se){
     const q=gt?[[.556,.849],[.723,.91],[.995,.971],[.973,.779],[.69,.692],[.606,.708]]:
      se?[[.31,.84],[.56,.875],[.83,.969],[.995,.975],[.976,.82],[.83,.77],[.65,.79],[.46,.79]]:
      [[.35,.913],[.983,.967],[.998,.814],[.737,.71],[.465,.757]];
     P('matrix',q,.017,'seam',.009,.099);
     const start=gt?.664:se?.65:.475,increment=gt?.099:se?.15:.111;
     for(let j=0;j<(gt?3:se?2:4);j++){
      let u=start+j*increment,v=(se?.813:gt?.797:.82)+.013*j;
      if(gt)P('optic',[[u-.048,v+.034],[u+.027,v+.042],[u+.053,v-.047],[u-.024,v-.04]],.026,'alloy',.003);
      else optic(u,v,j===1?.044:.031,t);
      if(gt)T('led',[[u-.03,v+.025],[u+.022,v+.036],[u+.036,v-.029]],.006,.036)
     }
     if(!gt)T('led',se?[[.36,.84],[.63,.87],[.91,.945],[.965,.93],[.94,.83],[.83,.80]]:[[.424,.834],[.478,.782],[.756,.746],[.97,.838]],.009,.038);
     T('amber',[[.932,.839],[.985,.883]],.006,.041);
     if(gt){
      P('liner',[[.528,.398],[.627,.478],[.903,.432],[.942,.169],[.689,.113],[.628,.151]],.015,'trim',.013);
      T('anodized',[[.595,.36],[.757,.33],[.887,.376]],.009);
      T('vane',[[.632,.267],[.793,.219],[.901,.279]],.008);
      T('paint',[[.638,.497],[.681,.231],[.739,.13]],.017,.031)
     }else{
      P('liner',se?[[.79,.68],[.967,.72],[.95,.34],[.84,.24],[.80,.36]]:[[.626,.469],[.927,.512],[.934,.244],[.819,.206],[.733,.243]],.013,'trim',.011);
      for(let i=0;i<3;i++)T('anodized',se?[[.84,.56-.075*i],[.938,.60-.075*i]]:[[.726+.048*i,.447-.085*i],[.924,.482-.084*i]],.006);
      if(civic)T('vane',[[.663,.419],[.801,.344],[.919,.344]],.016)
     }
    }
    if(rt){
     for(let u of [.626,.816])optic(u,.742,.087,t,true);
     P('liner',rect(.742,.949,.111,.343,.056),.015,'vane',.009);optic(.838,.224,.053,t)
    }
    if(c8){
     P('liner',[[.372,.638],[.622,.766],[.984,.81],[.969,.142],[.767,.076],[.534,.138]],.017,'seam',.014,.061);
     for(let i=0;i<4;i++)T('trim',[[.571+.025*i,.528-.092*i],[.925,.553-.096*i]],.006);
     P('vane',[[.378,.619],[.914,.395],[.959,.177],[.874,.211]],.034,'anodized',.006,.06);
     T('paint',[[.406,.48],[.554,.094],[.751,.063]],.017,.046);
     T('vane',[[.448,.652],[.756,.547],[.926,.449]],.019,.049);
     T('trim',[[.951,.71],[.968,.21],[.914,.098]],.014,.042)
    }
   }
   return
  }

  // Rear deck, stampings, lighting, exhaust and diffuser.
  if(rt){
   frame('liner',.939,.655,.935,.014,'trim',.009,.083);
   band('trim',.027,.23,.91,.97,.014);
   plate(.407,.017)
  }else{
   const p=gt?.558:c8?.562:.552;
   line('seam',[[-.688,.995],[-.719,.783],[-.663,p+.042],[-.571,p],[-.213,p-.017],[.213,p-.017],[.571,p],[.663,p+.042],[.719,.783],[.688,.995]],.007,.0041);
   polygon('trim',[[-.964,.028],[-.865,.166],[-.651,c8?.363:gt?.263:.214],[.651,c8?.363:gt?.263:.214],[.865,.166],[.964,.028]],.014,'liner',.009);
   band('vane',.017,.075,.814,.836,.023);
   if(gt){
    line('seam',[[-.986,.656],[-.391,.688],[0,.748],[.391,.688],[.986,.656]],.005,.004);
    plate(.411,.018)
   }else if(c8){
    frame('trim',.261,.304,.565,.015,'liner',.011);
    plate(.438,.034);
    for(let u of [-.409,-.222,0,.222,.409])line('vane',[[u,.077],[u,.287]],.029,.009)
   }else{
    if(!se)line('trim',[[-.484,.813],[0,.794],[.484,.813]],.021,.009);
    plate(.658,.014)
   }
  }
  for(let t of sides){
   const P=(k,p,o=.016,e='seam',r=.006,f=.088)=>polygon(k,p,o,e,r,f,t),T=(k,p,w=.006,o=.026)=>line(k,p,o,w,t);
   if(rt){
    let p=rect(.054,.88,.689,.898,.081);
    P('tail',p,.024,'tail',.014,.314);
    P('matrix',rect(.079,.849,.732,.851,.048),.037,'liner',.006,.35);
    tube('brightRed',fillet(rect(.059,.873,.701,.888,.069),.408,5).flatMap((v,i,q)=>seq(3).slice(0,-1).map(a=>cap(t*mix(v[0],q[(i+1)%q.length][0],a),mix(v[1],q[(i+1)%q.length][1],a),.045))),.009,6,true);
    T('cut',[[.119,.792],[.311,.792]],.008,.048);
    P('liner',rect(.6,.836,.068,.207,.032),.038,'satin',.01)
   }
   if(gt){
    P('liner',[[.363,.887],[.848,.938],[.994,.897],[.962,.715],[.396,.683]],.014,'seam',.008);
    for(let i=0;i<3;i++){
     let u=.438+.163*i,v=.71+.008*i;
     P('tail',[[u,v+.157],[u+.12,v+.176],[u+.153,v+.091],[u+.101,v],[u-.006,v-.007],[u+.032,v+.087]],.027,'reflector',.007);
     for(let offset of [.006,.078])T('brightRed',[[u+offset,v+.151],[u+offset+.047,v+.09],[u+offset-.002,v+.009]],.01,.043)
    }
    P('trim',[[.728,.348],[.926,.394],[.907,.285],[.782,.242]],.014);
    tips(t,.643,.154,2,.043)
   }
   if(civic||se){
    P('tail',se?[[.30,.86],[.72,.93],[.995,.94],[.982,.72],[.82,.70],[.69,.79],[.42,.80]]:
     [[.349,.844],[.779,.912],[.999,.901],[.996,.712],[.794,.652],[.697,.678],[.702,.758],[.458,.763]],.014,'seam',.008);
    P('vane',[[.486,.805],[.896,.865],[.929,.768],[.726,.727],[.677,.781]],.023);
    T('cut',[[.531,.802],[.711,.817],[.875,.821]],.009,.036);
    T('brightRed',se?[[.34,.85],[.73,.90],[.96,.91],[.95,.75],[.83,.74],[.72,.81]]:
      [[.383,.833],[.798,.886],[.96,.874],[.957,.744],[.796,.688],[.731,.691]],.013,.036);
    if(se){
     P('trim',[[.796,.641],[.965,.679],[.908,.286]],.012,'trim',.009);
     for(let j=0;j<4;j++)T('anodized',[[.856+.014*j,.571-.054*j],[.927,.599-.054*j]],.004);
    }
    if(t<0)tips(t,.664,.148,se?2:1,se?.038:.048)
   }
   if(c8){
    P('liner',[[.326,.864],[.923,.901],[.992,.829],[.927,.624],[.768,.617],[.654,.683],[.471,.661]],.018,'trim',.007);
    for(let i=0;i<2;i++){
     let u=.396+.281*i,v=.688-.019*i;
     P('tail',[[u-.038,v+.144],[u+.225,v+.156],[u+.253,v+.065],[u+.199,v],[u+.067,v+.007]],.026,'reflector',.007);
     P('vane',[[u+.009,v+.117],[u+.196,v+.123],[u+.188,v+.048],[u+.078,v+.044]],.034);
     T('lightbar',[[u-.015,v+.129],[u+.213,v+.14],[u+.232,v+.087],[u+.181,v+.021],[u+.077,v+.026],[u-.015,v+.129]],.009,.041)
    }
    P('liner',[[.596,.571],[.962,.608],[.958,.28],[.752,.326]],.018,'trim',.008);
    for(let i=0;i<4;i++)T('vane',[[.681+.034*i,.525-.045*i],[.933,.543-.051*i]],.004);
    tips(t,.695,.17,2,.049)
   }
   T('reflector',[[.747,gt?.321:c8?.383:.287],[.891,gt?.349:c8?.394:.306]],.011,.031)
  }
 }

 // Two-door JL. The lower tub is narrower than the fender extensions.
 function rubicon(){
  const p=1.382,q=3.832;
  const profile=(k,points,from,to,c=.22,edge=k)=>prism(k,fillet(points,c,4).map(([x,y])=>[x,y,from]),[0,0,to-from],edge);
  const chassis=(k,x0,x1,y0,y1,w,c=.017)=>roundedBox(k,x0,x1,y0,y1,-w,w,c);
  chassis('liner',.197,3.921,.321,.519,.514);
  chassis('paint',1.287,2.677,.391,1.232,.768,.039);
  chassis('paint',.198,1.411,.54,1.226,.566,.067);
  chassis('paint',2.516,q,.467,1.23,.612,.044);
  chassis('paint',p,q,1.005,1.23,.764,.018);
  chassis('interior',1.434,3.633,.897,1.201,.718);
  cabinSeats(2.26,.761,.379,1.02);cabinSeats(3.07,.783,.38,.95);
  chassis('interior',1.419,1.815,1.029,1.219,.651);
  tube('trim',seq(30,0,TAU).map(u=>[1.86+.022*sin(u),1.19+.159*sin(u),.38+.159*cos(u)]),.018);
  // Rounded hood shoulders and latches.
  const bonnet=(u,v,o=0)=>{
   let h=mix(.217,1.44,u);
   return [h,1.318+.032*u-.053*v**6+.034*bell(v,.394)*smooth(u/.34)+o,v*mix(.62,.719,u)]
  };
  grid('paint',35,38,(u,v)=>bonnet(u,v*2-1),Y);
  for(let u of [0,1]){
   let pts=span(-1,1,41).map(v=>bonnet(u,v));
   strip('paint',pts,pts.map(([x,y,z])=>[x,1.186,z]),u?R:F)
  }
  const screen=(u,v)=>[1.392+.359*v,1.255+.569*v,u*(.712-.049*v)];
  grid('glass',26,13,(u,v)=>screen(2*u-1,v),F);
  for(let v of [0,1])tube('paint',span(-1.04,1.04,28).map(u=>screen(u,v)),.034);
  for(let v of [.065,.945])tube('seam',span(-1,1,22).map(u=>plus(screen(u,v),[-.005,0,0])),.016);
  chassis('trim',1.703,3.791,1.793,1.87,.718,.037);
  chassis('vane',1.749,3.754,1.852,1.869,.654,.009);
  for(let t of sides){
   const edge=seq(31).map(u=>bonnet(u,t));
   strip('paint',edge,edge.map(([x,y,z])=>[x,1.146,z]),Z(t));
   tube('seam',edge.map(([x,y,z])=>[x,1.183,z+t*.003]),.006);
   tube('paint',[screen(t,0),screen(t,1)],.046,9);
   tube('seam',[[1.372,1.297,.679*t],[1.711,1.791,.63*t]],.009);
   const wiper=[screen(.925*t,.074),screen(.061*t,.085)];
   tube('trim',wiper.map(x=>plus(x,[-.013,0,0])),.011,6);
   const surface=(x,y,o=.003)=>[x,y,t*(.767+o-.093*clip((y-1.226)/.575))];
   const map=o=>(x,y)=>surface(x,y,o);
   const window=[[1.521,1.232],[1.814,1.748],[2.484,1.748],[2.493,1.232]];
   const hardtop=[[2.518,1.214],[2.529,1.819],[3.761,1.819],[3.835,1.214]];
   patch('trim',hardtop,map(.006),Z(t),'trim',.019,.038);
   patch('glass',rect(2.696,3.654,1.303,1.725,.063),map(.013),Z(t),'liner',.018,.22);
   patch('glass',window,map(.006),Z(t),'trim',.025,.164);
   trace('paint',[[1.448,1.219],[1.795,1.78],[2.516,1.78],[2.516,1.212]],map(.009),.023);
   const door=[[1.476,1.213],[1.483,.616],[1.534,.538],[1.625,.483],[2.438,.483],[2.514,.539],[2.514,1.217]];
   trace('seam',fillet(door,.194,4),map(.003),.0054,false,2);
   for(let y of [.638,1.026]){
    roundedBox('paint',1.431,1.554,y-.029,y+.029,t*.769,t*.791,.006);
    tube('paint',[[1.478,y-.048,t*.797],[1.478,y+.048,t*.797]],.014,8);
    for(let x of [1.446,1.519])ell('anodized',[x,y,t*.792],[.007,.007,.006],6,4)
   }
   tube('trim',[[2.273,1.094,t*.771],[2.284,1.094,t*.816],[2.425,1.094,t*.816],[2.44,1.094,t*.771]],.019);
   tube('trim',[[1.531,1.258,t*.747],[1.511,1.304,t*.897]],.036);
   roundedBox('trim',1.48,1.596,1.273,1.485,t*.79,t*.997,.037);
   roundedBox('optic',1.596,1.6,1.29,1.472,t*.807,t*.977,.037);
   box('vane',1.3,2.592,.355,.403,t*.68,t*.82);
   tube('trim',[[1.297,.38,t*.847],[2.596,.38,t*.847]],.029);
   // Hood vents, recessed mesh and exposed catches.
   patch('liner',[[.379,.493],[.416,.716],[.657,.717],[.688,.462]],(u,v)=>bonnet(u,t*v,.009),Y,'trim',.011);
   for(let i=0;i<5;i++)trace('anodized',[[.426+i*.05,.523],[.446+i*.05,.691]],(u,v)=>bonnet(u,t*v,.02),.004);
   tube('trim',[[.349,1.125,t*.639],[.374,1.259,t*.642]],.023);
   for(let y of [1.127,1.244])box('vane',.328,.405,y-.019,y+.019,t*.6,t*.652);
   // Wheel flares wrap open arches. The outer flange and deep inner liners
   // are separate so the chassis remains visible at full steering height.
   for(let [i,c] of ax.entries()){
    let arch=[[c-.583,i?.419:.73],[c-.512,.852],[c-.35,.977],[c+.334,.977],[c+.498,.812],[c+.57,.419]];
    if(!i)arch[0]=[.227,.811];
    const f=fillet(arch,.23,4);
    const lip=f.map(([x,y])=>[x,y,t*.936]),inside=f.map(([x,y])=>[x,y,t*.562]);
    strip('trim',lip,inside,Y);
    const lo=lip.map(([x,y])=>[x+.027*Math.sign(c-x),y-.062,t*.933]);
    strip('vane',lip,lo,Z(t));
    strip('liner',lo,lo.map(([x,y])=>[x,y,t*.551]),D);
    const inner=lo.map(([x,y])=>[x,y,t*.624]);
    for(let j=1;j<inner.length;j++){
     const a=inner[j-1],b=inner[j];
     face('liner', [a,b,[b[0],.47,t*.624],[a[0],.47,t*.624]],Z(t))
    }
    tube('trim',lip,.008);
    if(i){
     let shape=[[2.578,.426],...arch,[q,.443],[q,1.192],[2.579,1.192]];
     for(let j=1;j<shape.length-2;j++){
      const [x,y]=shape[j-1],[X,Y]=shape[j];
      if(X<=x)continue;
      prism('paint',[[x,y,t*.572],[X,Y,t*.572],[X,1.202,t*.572],[x,1.202,t*.572]],[0,0,t*.19])
     }
    }else{
     profile('paint',[[.224,.819],[.385,.934],[.56,.964],[1.086,.964],[1.247,.832],[1.366,.477],[1.446,.477],[1.448,1.181],[.216,1.181]],t*.556,t*.623,.07);
     profile('paint',[[1.055,1.153],[1.118,.967],[1.232,.839],[1.332,.428],[1.432,.428],[1.432,1.184]],t*.571,t*.761,.2);
     patch('trim',[[1.169,1.127],[1.362,1.127],[1.347,.962],[1.28,.962]],map(.005),Z(t),'vane',.005);
     for(let j=0;j<4;j++)trace('anodized',[[1.226+.021*j,1.029],[1.33,1.029+.023*j]],map(.013),.004);
     roundedBox('trim',.202,.351,.772,.867,t*.617,t*.929,.017);
     roundedBox('led',.193,.199,.8,.834,t*.652,t*.866,.008);
     roundedBox('amber',.189,.202,.798,.837,t*.876,t*.923,.009)
    }
    wheel(c,t,r,.789,.285);
   }
   tube('trim',[[ax[0],r,0],[ax[0],r,t*.682]],.065,12);
   tube('trim',[[ax[1],r,0],[ax[1],r,t*.682]],.065,12);
  }
  // Face with seven recessed vertical slats and paired halo projectors.
  chassis('paint',.161,.263,.678,1.267,.629,.074);
  chassis('vane',.034,.259,.424,.696,.846,.072);
  chassis('trim',0,.189,.443,.695,.473,.031);
  chassis('anodized',-.002,.031,.456,.468,.413,.004);
  chassis('trim',.011,.181,.411,.714,.503,.03);
  chassis('vane',.017,.197,.354,.428,.462);
  chassis('liner',-.007,.012,.478,.621,.179);
  chassis('vane',-.009,-.006,.51,.592,.132);
  const flat=o=>(z,y)=>[.161-o,y,z];
  for(let j=-3;j<=3;j++){
   let z=j*.1;
   patch('liner',rect(z-.036,z+.036,.734,1.162,.034),flat(.006),F,'vane',.006,.42);
   for(let v of span(.783,1.115,12))trace('anodized',[[z-.032,v],[z+.032,v]],flat(.009),.003,false,1)
  }
  for(let t of sides){
   const halo=(rad,k,start,length,y=1.065,z=.488)=>tube(k,[[start,y,t*z],[start-length,y,t*z]],rad,36);
   halo(.147,'trim',.169,.019);halo(.129,'liner',.15,.009);
   halo(.112,'optic',.141,.01);halo(.087,'matrix',.131,.011);halo(.052,'optic',.119,.007);
   tube('led',circle(.488*t,1.065,.11,.11,40).map(v=>flat(.035)(...v)),.008,6,true);
   trace('cut',[[t*.399,1.063],[t*.571,1.063]],flat(.052),.008);
   halo(.085,'liner',.046,.027,.569,.678);halo(.054,'optic',.024,.011,.569,.678);
   tube('satin',circle(.678*t,.569,.049,.049,22).map(([z,y])=>[.012,y,z]),.005,5,true);
   tube('brake',[[.144,.682,.412*t],[.144,.767,.412*t],[.057,.757,.412*t]],.022);
   roundedBox('tail',q-.013,q+.08,.727,.98,t*.589,t*.769,.038,'trim');
   const lp=(z,y)=>[q+.084,y,z*t];
   trace('brightRed',fillet(rect(.607,.75,.761,.959,.026),.352,4),lp,.009,true,2);
   trace('cut',[[.625,.816],[.739,.816]],lp,.014);
   for(let y of [.626,1.089])box('vane',q,q+.034,y-.029,y+.029,t*.423,t*.622)
  }
  chassis('paint',q-.055,q,.469,1.223,.76,.033);
  chassis('trim',q-.021,q+.159,.39,.607,.839,.043);
  chassis('trim',q-.032,q+.007,1.22,1.795,.715,.039);
  chassis('glass',q+.007,q+.013,1.284,1.738,.657,.043);
  chassis('trim',q,q+.064,1.071,1.481,.032);
  chassis('brightRed',q+.058,q+.092,1.426,1.467,.122);
  // Re-use the road wheel profile in a local quarter-turn frame.
  const before=Object.fromEntries(Object.entries(meshes).map(([k,m])=>[k,m.positions.length]));
  wheel(0,1,r,0,.285);
  for(const [k,m] of Object.entries(meshes)){
   for(let i=before[k]||0;i<m.positions.length;i+=3){
    const z=m.positions[i]+L/2,x=L/2-.151+m.positions[i+2];
    m.positions[i]=x;m.positions[i+1]+=.982-r;m.positions[i+2]=-z;
    const nx=m.normals[i];m.normals[i]=m.normals[i+2];m.normals[i+2]=-nx;
    m.uv[i/3*2]=.5+z/W;m.uv[i/3*2+1]=1-m.positions[i+1]/H
   }
  }
  chassis('liner',q,q+.166,.894,1.09,.107)
 }
}
