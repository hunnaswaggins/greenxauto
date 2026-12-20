// XV80 Camry SE. All stations measured back from the bumper in metres.
// Side, roof and end panels share continuous sections through the corners.
function camrySE(){
 const a=.562,b=L-.527,c=1.576,e=4.102;
 const lower=x=>.185+.011*smooth((.726-x)/.22)+.094*smooth((x-4.064)/.36);
 const waist=spline([[a,.875],[.783,.909],[.996,hw],[1.247,.912],[1.58,.894],[2.14,.89],[2.664,.893],[3.039,.898],[3.569,.913],[3.831,hw],[4.135,.912],[b,.895]]);
 const crown=spline([[a,.833],[.736,.863],[1.075,.902],[1.356,.916],[c,.92],[1.941,.923],[2.411,.94],[2.842,.953],[3.357,.981],[3.76,1.018],[4.03,1.036],[e,1.04],[b,1.034]]);
 const edge=spline([[a,.782],[.963,.804],[1.42,.796],[c,.785],[2.257,.789],[2.72,.783],[3.131,.78],[3.557,.779],[3.955,.759],[e,.751],[b,.76]]);
 const shoulder=x=>crown(x)-.068-.047*smooth((x-3.179)/.695);
 const rad=i=>r+(i?.047:.045);
 const well=(x,y,i=+(x>2.45))=>hypot(x-ax[i],max(0,y-r))-rad(i);
 // Two long press lines run in opposite directions. The lower one curls
 // around the leading edge of the rear wheel and dies into the quarter.
 const depthLine=spline([[1.185,.248],[1.63,.261],[2.32,.281],[2.701,.297],[2.966,.333],[3.164,.425],[3.339,.573],[3.53,.689],[3.751,.751]]);
 const handleY=x=>.793+.059*(x-1.542);
 function skin(x,y){
   const z=waist(x),h=shoulder(x),high=clip((y-h)/(crown(x)-h));
   const dx=well(x,y),door=smooth((x-1.265)/.336)*smooth((3.693-x)/.346);
   const rise=depthLine(x),crest=handleY(x);
   const inset=.016*bell(y-.532,.184)+.021*bell(y-rise-.122,.147)-.004*bell(y-rise,.044);
   const flank=.008*bell(y-crest,.032)-.012*bell(y-crest+.047,.057);
   const arc=.007*bell(y-.561-.464*(x-4.081),.068)*smooth((x-3.95)/.29);
   const accent=.012*bell(y-.718-.37*(x-4.338),.084)*smooth((x-3.9)/.379);
   const contour=z-.022*((h-y)/.633)**2-.036*smooth((.258-y)/.116)-door*inset+flank+arc-accent;
   const flare=mix(contour,z-.002,smooth((.091-dx)/.052))-.0035*bell(dx-.039,.012);
   const belt=.006*bell(y-h+.02,.044)*smooth((x-3.198)/.459);
   return mix(min(flare+belt,z),edge(x),.15*smooth(high)+.85*high**1.98);
 }
 const side=(t,d=0)=>(x,y)=>[x,y,t*(skin(x,y)+d)];
 const line=(k,p,fn,r=.003,n=6)=>mappedLine(k,p,fn,r,n);
 const archXs=i=>seq(54,-PI/2,PI/2).map(u=>ax[i]+rad(i)*sin(u));
 const xs=unique([...seq(4,a,ax[0]-rad(0)),...archXs(0),...seq(78,ax[0]+rad(0),ax[1]-rad(1)),...archXs(1),...seq(11,ax[1]+rad(1),b),c,e]);
 const ys=unique([0,.012,.028,.047,...seq(39,.065,.865),.883,.898,.915,.929,.946,.968,.985,1]);
 const low=x=>{
   const i=+(x>2.45),q=rad(i)**2-(x-ax[i])**2;
   return r+sqrt(max(0,q))
 };
 for(const t of sides){
   const n=Z(t),f=side(t);
   for(const [x0,x1] of [[a,ax[0]-rad(0)],[ax[0]-rad(0),ax[0]+rad(0)],[ax[0]+rad(0),ax[1]-rad(1)],[ax[1]-rad(1),ax[1]+rad(1)],[ax[1]+rad(1),b]]){
     const path=xs.filter(x=>x>=x0-.000001&&x<=x1+.000001);
     const arch=ax.some(mid=>abs((x1+x0)*.5-mid)<.0001);
     grid('paint',path,ys,(x,u)=>f(x,mix(arch?low(x):lower(x),crown(x),u)),n);
     if(!arch){
       const q=path.map(x=>f(x,lower(x)));
       strip('paint',q,q.map(([x,y])=>[x,y+.003,t*.668]),D);
     }
   }
   for(let i of [0,1]){
     const left=ax[i]-rad(i),right=ax[i]+rad(i);
     const lip=[f(left,lower(left)),...archXs(i).map(x=>f(x,low(x))),f(right,lower(right))];
     const rim=lip.map(([x,y,z])=>[x,y,t*(abs(z)-.017)]);
     const inner=rim.map(([x,y])=>[x,y,t*.61]);
     strip('paint',lip,rim,D);strip('liner',rim,inner,D);face('liner',inner,n);
     for(const d of sides){
       const x=ax[i]+rad(i)*d;
       box('liner',x,x+.016*d,lower(x),r+.009,t*.589,t*(skin(x,lower(x))-.014));
     }
   }
   // The sill has a body-colour blade above the satin lower edge.
   const sill=seq(42,ax[0]+rad(0),ax[1]-rad(1));
   const rocker=(x,j)=>{
     const end=smooth((x-2.846)/.565),z=waist(x)-.02;
     const [h,d]=[[.184,-.135],[.13716,-.091],[.139,.002],[.15,.009],[.165,.015],[.183,.014],[.229,-.006],[.233,-.068]][j];
     return [x,h+end*(j===6?.032:.003),t*(z+d+.007*end)];
   };
   grid('trim',sill,[0,1,2,3],rocker,n,true);
   grid('paint',sill,[3,4,5,6,7],rocker,n,true);
   for(const x of [sill[0],sill.at(-1)])face('trim',seq(7,0,7).map(j=>rocker(x,j)),x<2?F:R);
 }
 box('liner',a,b,.173,.221,-.653,.653);
 box('interior',1.54,3.427,.224,.815,-.744,.744);
 for(let i of [0,1])tube('trim',[[ax[i],r,-.693],[ax[i],r,.693]],.047,12);
 // A shallow centre channel between two ridges running out of the headlamps.
 function hood(x,v){
   const q=abs(v),z=v*edge(x),h=.011+.029*smooth((x-a)/(c-a));
   const loc=.442+.18*(x-a),fade=smooth((c-x)/.19)*smooth((1-q)/.184);
   const ridge=.013*bell(abs(z)-loc-.044,.067)-.004*bell(abs(z)-loc+.028,.044)+.007*bell(q-.938,.088);
   return [x-.145*(1-v*v)*smooth((x-1.195)/(c-1.195)),crown(x)+(1-q**3)*h+ridge*fade,z];
 }
 grid('paint',seq(41,a,c),seq(76,-1,1),hood,Y);
 const seamZ=x=>.74+.004*(x-a)/(c-a);
 for(const t of sides)tube('seam',seq(43,a,c).map(x=>plus(hood(x,t*seamZ(x)/edge(x)),[0,.001,0])),.0027,6);


 // The windshield wraps around the cowl. Rear glass follows the broad C-pillars.
 const railTop=spline([[c,crown(c)],[1.756,1.032],[1.965,1.188],[2.143,1.291],[2.304,1.352],[2.499,1.388],[2.743,H-.049],[2.971,1.387],[3.217,1.355],[3.417,1.301],[3.643,1.213],[3.896,1.112],[e,crown(e)]]);
 function railZ(x,y){
   const h=max(0,y-crown(x));
   return edge(x)-.255*h-.235*h*h-.005*smooth(h/.043)-.014*smooth((x-3.28)/.468)*smooth(h/.259)
     -.016*smooth(1-(railTop(x)-y)/.054)*smooth(h/.225);
 }
 const pane=(t,d=0)=>(x,y)=>[x,y,t*(railZ(x,y)+d)];
 const deck=(x,v)=>[x+.096*(1-v*v)*smooth((b-x)/(b-e)),crown(x)+(.023+.008*smooth((x-e)/(b-e)))*(1-abs(v)**3),v*edge(x)];
 function roof(x,v){
   const y=railTop(x),z=v*railZ(x,y),d=smooth((x-c)/.697),rear=smooth((x-3.29)/(e-3.29));
   return [x+(-.145*(1-d)+.096*rear)*(1-v*v),y+mix(mix(.04,.049,d),.023,rear)*(1-abs(v)**3)
     +.014*(abs(v)**3-abs(v)**13)*smooth((x-c)/.257)*smooth((e-x)/.29),z];
 }
 const w0=c+.045,w1=2.298,r0=3.217,r1=e-.044;
 function sweep(x0,x1,N,glass=false){
   const paths=unique([...seq(N,x0,x1),...(x0===w1?[2.743]:[])]);
   if(!glass){grid('paint',paths,seq(44,-1,1),roof,Y);return}
   const front=x0<2,n=front?[-.62,.8,0]:[.42,.92,0];
   const lim=x=>(front?.945:.849)-.048*(1-smooth((x-x0)/.132))-.052*smooth((x-x1+.146)/.146);
   grid('glass',paths,seq(38,-1,1),(x,v)=>roof(x,v*lim(x)),n);
   for(const t of sides){
     grid('paint',paths,6,(x,u)=>roof(x,t*mix(lim(x),1,u)),n);
     tube('liner',paths.map(x=>roof(x,lim(x)*t)),.01,6);
     tube('vane',paths.map(x=>plus(roof(x,lim(x)*t*.97),[0,.002,0])),.0034,5);
   }
   for(const x of [x0,x1])tube('liner',seq(36,-lim(x),lim(x)).map(v=>roof(x,v)),.011,6);
   if(!front)for(const x of seq(9,r0+.084,r1-.089))tube('matrix',seq(24,-.767,.767).map(v=>plus(roof(x,v),[.00042,.00085,0])),.00053,4);
 }
 sweep(c,w0,4);sweep(w0,w1,28,true);sweep(w1,r0,30);sweep(r0,r1,31,true);sweep(r1,e,5);
 grid('paint',seq(16,e,b),seq(47,-1,1),deck,Y);
 for(const t of sides){
   tube('seam',seq(38,w1-.025,r0+.083).map(x=>roof(x,t*.947)),.0031,6);
   tube('trim',seq(16,-1,1).map(u=>plus(roof(w0+.041+.014*t+.033*u,.399*t+u*.382),[-.009,.006,0])),.007,6);
   tube('seam',seq(15,e,b).map(x=>deck(x,.801*t)),.0033,6);
 }
 tube('reflector',seq(23,-.293,.293).map(v=>plus(roof(r1-.027,v),[.003,.004,0])),.008,7);
 const ga=1.65,gb=3.852;
 const sillY=spline([[ga,.938],[1.864,.931],[2.307,.945],[2.692,.966],[3.132,.999],[3.424,1.024],[3.635,1.053],[3.806,1.097],[gb,1.123]]);
 const glassY=spline([[ga,.938],[1.806,1.018],[2.086,1.208],[2.286,1.296],[2.463,1.331],[2.712,1.349],[2.947,1.341],[3.197,1.308],[3.424,1.253],[3.664,1.189],[3.822,1.143],[gb,1.123]]);
 const glx=unique([...seq(31,ga,2.584),...seq(41,2.584,gb),2.57,2.683,3.437,3.531]);
 for(const t of sides){
   const f=pane(t),n=Z(t);
   for(const [start,end] of [[c,ga],[gb,e]])grid('paint',seq(25,start,end),14,(x,v)=>f(x,mix(crown(x),railTop(x),v)),n);
   grid('paint',glx,6,(x,v)=>f(x,mix(crown(x),sillY(x),v)),n);
   grid('paint',glx,6,(x,v)=>f(x,mix(glassY(x),railTop(x),v)),n);
   grid('glass',glx,13,(x,v)=>f(x,mix(sillY(x),glassY(x),v)),n);
   tube('liner',[...glx.map(x=>f(x,glassY(x))),...glx.slice().reverse().map(x=>f(x,sillY(x)))],.012,7,true);
   tube('vane',glx.map(x=>pane(t,.006)(x,sillY(x)-.005)),.0056,5);
   const upright=(x0,x1,w)=>grid('seam',5,13,(u,v)=>{
     const x=mix(x0,x1,v)+u*w;
     return pane(t,.007)(x,mix(sillY(x),glassY(x),v));
   },n);
   upright(2.53,2.665,.124);upright(3.495,3.381,.029);
   const steel=(x,y)=>y>crown(x)?pane(t,.002)(x,y):side(t,.0025)(x,y);
   tube('seam',seq(51,c+.068,3.399).map(x=>f(x,railTop(x)-.019)),.00265,6);
   line('seam',[[c+.068,railTop(c+.068)-.019],[1.537,.883],[1.49,.797],[1.477,.619],[1.493,.327],[1.515,.274],[1.557,.251],[1.615,.25],[2.591,.249],[3.106,.254],[3.204,.267],[3.247,.301],[3.272,.367],[3.294,.483],[3.337,.601],[3.414,.719],[3.556,.886],[3.667,sillY(3.667)]],steel,.0027,9);
   line('seam',[[3.667,sillY(3.667)],[3.664,1.125],[3.604,1.209],[3.506,1.253],[3.399,railTop(3.399)-.019]],steel,.0025,9);
   line('seam',[[2.591,.249],[2.561,.451],[2.586,.652],[2.597,.801],[2.59,sillY(2.59)],[2.725,glassY(2.725)],[2.74,railTop(2.74)-.019]],(x,y)=>y>sillY(x)?pane(t,.012)(x,y):steel(x,y),.00265,12);
   for(const x0 of [2.365,3.327]){
     const h=handleY(x0)+.005;
     const base=(x,y,d)=>side(t,d)(x+x0,h+y+.055*x);
     const recess=seq(24,0,TAU).slice(0,-1).map(a=>[.072*cos(a),.03*sin(a)-.004]);
     grid('paint',seq(24,0,TAU),5,(a,v)=>base(.073*cos(a)*v,.031*sin(a)*v-.004,.002+.005*v*v),n);
     tube('trim',recess.slice(12).map(([x,y])=>base(x,y,.006)),.00185,5);
     const shape=fillet([[-.104,-.001],[-.081,-.015],[.074,-.017],[.104,-.008],[.103,.013],[.063,.02],[-.081,.017]],.41,3);
     const cover=(x,y)=>base(x,y,.009+.027*bell(x,.079)+.003*bell(y,.011));
     strip('trim',shape.map(u=>base(...u,.003)),shape.map(u=>cover(...u)),null,true);
     panel('paint',shape,cover,n);
     line('seam',[[.067,-.015],[.067,.019]],cover,.00125,3);
     line('trim',[[-.081,-.014],[.052,-.016]],cover,.0018,5);
   }
   if(t===1)mappedLine('seam',fillet(rect(4.018,4.184,.787,.933,.034),.408,4),side(t,.0025),.0025,3,true);
   // Body-colour mirror cap, piano-black foot, turn repeater and rear glass.
   panel('trim',[[ga,.935],[1.791,1.003],[1.87,.939]],pane(t,.006),n,'liner',.004,.14,3);
   const boot=fillet([[1.728,.879],[1.811,.86],[1.868,.899],[1.827,.941],[1.756,.931]],.36,4);
   panel('trim',boot,steel,n,'liner',.006,.14,2);
   const stalk=(a,v)=>[1.796-.018*v+.043*cos(a),.888+.116*v-.023*sin(a),t*(.786+.125*v+.024*sin(a))];
   grid('trim',seq(21,0,TAU),5,stalk,(a)=>[cos(a),sin(a),-t*sin(a)]);
   const rim=fillet([[.817,.997],[.826,1.052],[.846,1.083],[.962,1.08],[1.012,1.045],[1.026,1.007],[1.012,.979],[.967,.963],[.862,.964],[.822,.977]],.425,4);
   const ring=(x,q,i)=>{
     const [z,y]=rim[i];
     return [x+.245*(z-.921),1.012+(y-1.012)*q,t*(.921+(z-.921)*q)];
   };
   const loops=[[1.68,.093],[1.686,.437],[1.716,.79],[1.761,.959],[1.81,1],[1.841,.968],[1.844,.906],[1.836,.836]];
   const l=loops.map(u=>rim.map((_,i)=>ring(...u,i)));
   for(let j=1;j<l.length;j++)for(let k=0;k<rim.length;k++){
     const h=(k+1)%rim.length,nb=(rim[k][1]+rim[h][1])/2;
     face(j>=6||nb<.99?'trim':'paint',[l[j-1][k],l[j-1][h],l[j][h],l[j][k]],[j<=4?-1:1,Math.sign(nb-1.02),t*Math.sign(rim[k][0]-.921)]);
   }
   face('paint',l[0],F);face('optic',l.at(-1),R);
   tube('satin',[[1.718,.996,t*.984],[1.755,.995,t*1.014],[1.8,.995,t*1.025],[1.842,.997,t*1.021]],.0042,6);
 }
 cabinSeats(2.408,.471,.394,.967);cabinSeats(3.41,.515,.394,.854);
 box('interior',1.544,1.867,.773,.932,-.732,.732);
 box('liner',3.479,4.263,.681,1.022,-.67,.67);
 for(const t of sides)box('interior',1.796,3.511,.704,.914,t*.736,t*.758);
 box('trim',1.75,1.887,.902,.996,-.188,.622);
 tube('trim',seq(36,0,TAU).map(u=>[2.019+.048*sin(u),.927+.157*sin(u),.411+.157*cos(u)]),.016,7);
 tube('vane',[[1.845,.854,.414],[2.023,.94,.416]],.041,8);
 box('trim',1.978,2.006,1.166,1.225,-.111,.111);
 tube('trim',[[1.987,1.261,0],[1.996,1.206,0]],.012);
 grid('interior',seq(15,w1+.009,r0-.008),seq(16,-.958,.958),(x,v)=>plus(roof(x,v),[0,-.021,0]),D);
 for(const t of sides)tube('interior',seq(18,w0,w1).map(x=>plus(roof(x,t*.893),[.019,-.022,0])),.019,6);
 // Paint-matched antenna at the rear of the roof.
 const fin=fillet([[3.088,1.38],[3.161,1.407],[3.244,1.444],[3.27,1.441],[3.281,1.367]],.23,4);
 for(const t of sides){
   const sideskin=fin.map(([x,y])=>[x,y,t*(.01+.021*smooth((1.44-y)/.055))]);
   face('paint',sideskin,Z(t));
   strip('paint',sideskin,fin.map(([x,y])=>[x,y,0]),Y,true);
 }
 // The three planes of the hammerhead nose run out to a common fender station.
 // u follows the curve of the fascia. The hood and splitter share both end points.
 const uf=1.274;
 const sweepF=spline([[0,0],[.185,.005],[.333,.018],[.487,.043],[.601,.075],[.71,.121],[.819,.185],[.892,.241],[.962,.295],[1.061,.379],[1.169,.464],[uf,a-.019]]);
 const crossF=spline([[0,0],[.325,.324],[.514,.508],[.65,.633],[.759,.724],[.85,.792],[.933,.839],[1.005,.859],[1.09,.87],[uf,.875]]);
 const rollF=spline([[.141,.047],[.176,.022],[.207,.016],[.252,.028],[.325,.025],[.431,.014],[.508,.004],[.536,0],[.551,.001],[.592,.012],[.626,.026],[.658,.029],[.676,.018],[.689,.01],[.733,.018],[.804,.043],[.857,.069]]);
 const topF=u=>.741+.092*(abs(u)/uf)**1.94;
 const bottomF=u=>.204+.027*smooth((abs(u)-.495)/.212)-.01*smooth((abs(u)-.79)/.12)+(lower(a)-.221)*smooth((abs(u)-.911)/.363);
 const fn=u=>[-1,0,Math.sign(u)*smooth((abs(u)-.53)/.596)];
 function front(u,y,d=0){
   const v=abs(u),q=smooth((v-.954)/(uf-.954)),theta=PI*.5*smooth((v-.423)/.701);
   const recess=.027*bell(v-.816+.055*(y-.19),.074)*smooth((.584-y)/.153)*smooth((y-.207)/.035);
   const cheek=.025*bell(y-.562+.109*(v-.633),.038)*bell(v-.723,.187);
   const draw=.01*bell(v-.934,.119)*bell(y-.486,.218);
   const z=crossF(v)+(q?q*(skin(a,y)-.875):0)-.014*(1-q)*smooth((v-.684)/.31)*smooth((y-.673)/.127);
   return [sweepF(v)+mix(rollF(y),.019,q)+(recess-cheek-draw)*(1-q)-d*cos(theta),y,Math.sign(u)*(z+d*sin(theta))];
 }
 // Roll the corners of the opening back into the side planes. The bottom
 // returns rise neatly at the sides and meet the thin, upturned splitter.
 const mouth=spline([[.235,.514],[.237,.57],[.245,.657],[.26,.732],[.266,.744],[.274,.745],[.337,.731],[.408,.704],[.453,.673],[.487,.63],[.511,.578],[.517,.553],[.523,.481],[.524,.414]]);
 const outlineY=unique([.235,.236,.237,.24,.245,.25,.26,.266,.274,.282,...seq(17,.291,.495),.502,.508,.511,.515,.517,.52,.522,.523,.524]);
 const fu=unique([...seq(100,-uf,uf),0,...sides.flatMap(t=>[.27,.379,.455,.521,.546,.593,.674,.734,.797,.846,.919,1.02,1.123,1.211].map(u=>u*t))]);
 const startY=u=>.235+.011*smooth((abs(u)-.615)/.149);
 grid('paint',fu,5,(u,v)=>front(u,mix(bottomF(u),startY(u),v)),fn);
 for(const t of sides){
   const cheek=(q,y)=>{
     const z=mix(mouth(y),uf,q),h=y+(startY(z)-.235)*smooth(q/.2)*(.524-y)/.289;
     return front(t*z,h);
   };
   grid('paint',seq(42),outlineY,cheek,q=>fn(t*(.52+.754*q)));
 }
 grid('paint',fu,unique([...seq(22),.013,.032,.971,.992]),(u,v)=>front(u,mix(.524,topF(u),v)),fn);
 const net=(u,y,d=0)=>front(u,y,d-.032);
 const U=seq(50,-1,1);
 grid('liner',U,outlineY,(u,y)=>net(u*mouth(y),y),F);
 const perimeter=[...U.map(u=>[u*mouth(.235),.235]),...outlineY.slice(1,-1).map(y=>[mouth(y),y]),...U.slice().reverse().map(u=>[u*mouth(.524),.524]),...outlineY.slice(1,-1).reverse().map(y=>[-mouth(y),y])];
 let ring=perimeter.map(([u,y])=>front(u,y));
 for(const [sw,sh,d,k] of [[.996,.981,-.003,'paint'],[.99,.963,-.007,'trim'],[.978,.932,-.034,'vane']]){
   const next=perimeter.map(([u,y])=>front(u*sw,mix(.382,y,sh),d));
   strip(k,ring,next,F,true);ring=next;
 }
 // Interlocking louvers, with progressively closed facets near the bumper.
 // Cell pitch stays continuous across the middle and both solid returns.
 for(let row=0;row<17;row++){
   const y=.246+row*.0168;
   for(let j=-7;j<=7;j++){
     const z=(j+.5*(row%2))*.1613;
     if(abs(z)>mouth(y)+.046)continue;
     const shut=smooth((abs(z)-.425)/.227);
     const cell=(r,d)=>[[1,0],[.58,1],[-.58,1],[-1,0],[-.58,-1],[.58,-1]].map(([x,h])=>{
       const v=clip(y+h*.0168*r,.241,.518),lim=mouth(v)-.009;
       return net(clip(z+x*.051*r,-lim,lim),v,d-.0012*h);
     });
     const outer=cell(1,.018),lip=cell(.871-.54*shut,.022),wall=cell(.764-.651*shut,.001);
     for(let n=0;n<6;n++){
       const k=(n+1)%6;
       face(n===4||shut>.7?'anodized':'vane',[outer[n],outer[k],lip[k],lip[n]],F);
       face(n===1?'liner':shut>.37?'vane':'trim',[lip[n],lip[k],wall[k],wall[n]],F);
     }
   }
 }
 // Hood ridges start at the inboard tips of the two upper brows.
 const hoodStation=spline([[0,0],[.399,.377],[.621,.523],[.748,.591],[.913,.651],[1.048,.705],[1.166,.748],[uf,.782]]);
 function hoodEnd(u,v){
   const p=front(u,topF(u)),k=Math.sign(u)*hoodStation(abs(u))/edge(a),q=hood(a,k),d=q[0]-p[0];
   const x=mix(p[0],q[0],v),dy=(hood(a+.004,k)[1]-q[1])/.004,z=mix(p[2],q[2],v);
   const loc=.378+.114*x;
   const bead=.013*bell(abs(z)-loc-.044,.058)-.004*bell(abs(z)-loc+.028,.044);
   const h=mix(p[1],q[1],v)+v*(1-v)*(.044*(1-v)*(1-abs(u)/uf)+(q[1]-p[1]-d*dy)*v);
   return [x,h+bead*smooth(v/.17)*smooth((1-v)/.495),z];
 }
 grid('paint',fu,seq(24),hoodEnd,Y);
 tube('seam',seq(48,-.504,.504).map(u=>plus(hoodEnd(u,.084+.025*bell(u,.304)),[0,.00125,0])),.0021,6);
 // Follow a single line in plan view from each lens to the cowl. The
 // section changes width with v, so solve for the lateral station first.
 for(const t of sides)tube('seam',seq(27).map(v=>{
   const width=mix(.808,seamZ(a),1-(1-v)**2);
   let lo=.69,hi=uf;
   for(let i=0;i<14;i++){
     const m=(lo+hi)*.5;
     if(hoodEnd(m,v)[2]<width)lo=m;else hi=m;
   }
   return plus(hoodEnd(t*(lo+hi)*.5,v),[0,.00135,0]);
 }),.00265,6);
 // Draw curved ribbons from measured upper/lower contours. Subdivide each
 // along the bend to keep the outer lens attached even in a side view.
 function ribbon(k,f,stations,d,guide,N=4){
   const low=spline(stations.map(([x,y])=>[x,y])),high=spline(stations.map(([x,_,y])=>[x,y]));
   const path=unique([...stations.map(v=>v[0]),...seq(max(7,Math.ceil((stations.at(-1)[0]-stations[0][0])/.016)),stations[0][0],stations.at(-1)[0])]);
   grid(k,path,N,(x,q)=>f(x,mix(low(x),high(x),q),d),guide);
 }
 // Upper lamp brows are separate from the lower amber and projector pockets.
 ribbon('liner',front,[[-.629,.646,.689],[-.441,.626,.677],[-.282,.616,.668],[0,.615,.666],[.282,.616,.668],[.441,.626,.677],[.629,.646,.689]],.0037,F);
 tube('vane',seq(41,-.467,.467).map(u=>front(u,.619+.043*u*u,.0055)),.0028,6);
 for(const t of sides){
   const f=(u,y,d=0)=>front(t*u,y,d),n=u=>fn(t*u);
   ribbon('seam',f,[[.334,.619,.67],[.457,.626,.676],[.565,.637,.688],[.646,.651,.699],[.702,.659,.71],[.753,.668,.742],[.77,.67,.777],[.872,.691,.785],[.919,.704,.788],[.969,.736,.788],[1.02,.775,.789],[1.036,.788,.789]],.0053,n,9);
   ribbon('liner',f,[[.484,.752,.754],[.502,.747,.761],[.614,.752,.765],[.746,.76,.777],[.914,.774,.787],[1.033,.788,.789]],.006,n,3);
   ribbon('optic',f,[[.505,.754,.758],[.681,.759,.767],[.792,.771,.778],[.93,.783,.784]],.008,n,2);
   ribbon('matrix',f,[[.361,.625,.668],[.599,.65,.683],[.691,.665,.701],[.763,.676,.742],[.78,.679,.77],[.866,.694,.776],[.906,.71,.777],[.991,.764,.781]],.008,n,5);
   ribbon('optic',f,[[.433,.657,.672],[.617,.663,.674],[.714,.681,.703],[.776,.699,.757],[.908,.729,.774],[.981,.757,.777]],.010,n);
   ribbon('satin',f,[[.4,.66,.668],[.541,.659,.677],[.645,.667,.686],[.711,.689,.699]],.011,n,3);
   ribbon('satin',f,[[.543,.662,.674],[.653,.676,.69],[.721,.693,.702],[.76,.728,.748]],.0125,n,2);
   for(let j=0;j<14;j++){
     const u=.571+.009*j,v=.663+.138*(u-.571);
     line(j%4?'amber':'satin',[[u,v],[u+.003,v+.013]],(u,y)=>f(u,y,.0147),.0044,2);
   }
   const eye=(r,d)=>seq(28,0,TAU).slice(0,-1).map(a=>f(.831+.054*r*cos(a),.734+r*(.034*sin(a)+.006*cos(a)),d));
   const bands=[['trim',1.12,.012],['anodized',.943,.014],['matrix',.812,.013],['optic',.659,.015],['satin',.421,.017],['cut',.308,.019]];
   let last=eye(1.22,.009);
   for(const [k,r,d] of bands){const path=eye(r,d);strip(k,last,path,F,true);last=path}
   face('led',last,F);
   ribbon('satin',f,[[.78,.711,.714],[.8,.7,.708],[.855,.709,.719],[.905,.727,.729]],.018,n,2);
   line('cut',[[.799,.752],[.812,.757],[.842,.762]],(u,y)=>f(u,y,.016),.0023,3);
   ribbon('optic',f,[[.889,.704,.763],[.915,.717,.776],[.959,.75,.777],[.989,.774,.782]],.013,n,3);
   ribbon('amber',f,[[.948,.744,.753],[.962,.755,.774],[.998,.775,.781],[1.017,.784,.786]],.015,n,2);
   tube('vane',seq(21,.548,.846).map(x=>f(x,.639+.156*(x-.521),.009)),.0023,5);
   // Raised painted cheek above the hooked side intake and stepped vanes.
   const guide=[-1,0,t*.63];
   const out=spline([[.232,.925],[.317,.923],[.408,.912],[.492,.887],[.525,.862],[.54,.836],[.547,.806],[.55,.702]]);
   const inn=spline([[.232,.825],[.305,.818],[.403,.803],[.458,.784],[.5,.744],[.532,.69],[.544,.67],[.55,.702]]);
   const path=unique([...seq(32,.232,.55),.536,.544,.547,.549]);
   grid('trim',path,8,(y,q)=>f(mix(inn(y),out(y),q),y,.005),guide);
   grid('liner',path,6,(y,q)=>f(mix(inn(y),out(y),.08+q*.823),y,.008),guide);
   for(let i=0;i<9;i++){
     const y=.245+i*.03;
     grid('trim',4,[0,1,2],(q,j)=>f(mix(inn(y)+.009,out(y)-.009,q),y+[0,.009,.016][j]-.005*q,[.009,.015,.009][j]),guide,true);
   }
   tube('vane',path.map(y=>f(out(y),y,.007)),.0038,6);
   tube('trim',path.map(y=>f(inn(y),y,.006)),.0036,5);
   line('seam',[[.956,.726],[1.078,.697],[uf,.626]],(u,v)=>f(u,v,.0023),.002,8);
   line('seam',[[a,.626],[.676,.532]],side(t,.0024),.002,8);
 }
 const blade=(u,j)=>{
   const v=abs(u),wing=smooth((v-.608)/.286),tip=smooth((v-.918)/.304),h=bottomF(u);
   const [y,d]=[[h+.002,-.058],[h+.001,-.003],[h+.003+.001*wing+.06*tip,.005],[h-.012+.002*wing+.047*tip,.016],[.163+.013*wing+.008*tip,.012],[.147+.012*wing,-.02],[.148+.014*wing,-.105]][j];
   return front(u,y,d);
 };
 grid('vane',fu,[0,1,2,3,4,5,6],blade,fn,true);
 strip('liner',fu.map(u=>blade(u,6)),fu.map(u=>[a+.125,.172,u*.719/uf]),D);
 for(const t of sides){
   const run=seq(6,a,ax[0]-rad(0));
   grid('trim',run,[0,1,2,3,4,5,6],(x,j)=>{
     const p=blade(t*uf,j);
     return [x,mix(p[1],[.195,.195,.201,.19,.17,.156,.159][j],(x-a)/(run.at(-1)-a)),p[2]+t*(skin(x,p[1])-skin(a,p[1]))];
   },Z(t),true);
 }

 // The lid, quarter panels and bumper use a single section at each station.
 const ur=1.267;
 const sweepR=spline([[0,0],[.361,.008],[.578,.022],[.701,.038],[.788,.063],[.858,.104],[.946,.181],[1.049,.273],[ur,.482]]);
 const crossR=spline([[0,0],[.573,.571],[.719,.714],[.799,.78],[.879,.833],[.967,.865],[1.069,.887],[ur,.895]]);
 const rollR=spline([[.232,.096],[.331,.061],[.392,.041],[.438,.016],[.504,.004],[.563,0],[.601,.003],[.627,.012],[.639,.016],[.646,.018],[.66,.024],[.684,.031],[.757,.039],[.833,.05],[.861,.048],[.878,.041],[.889,.025],[.9,.023],[.933,.028],[.951,.03],[.959,.035],[.988,.054],[1.033,.079],[1.066,.094]]);
 const rearTop=u=>1.057-.023*(abs(u)/ur)**2;
 const rearLow=u=>.433+.017*smooth((abs(u)-.595)/.049)-.012*smooth((abs(u)-.755)/.132)-(.438-lower(b))*smooth((abs(u)-1.005)/.246);
 const pocket=y=>.379+.081*clip((y-.65)/.211);
 const rn=u=>[1,0,Math.sign(u)*smooth((abs(u)-.632)/.435)];
 const rq=u=>smooth((abs(u)-.947)/(ur-.947));
 function rear(u,y,d=0){
   const v=abs(u),q=rq(u),theta=PI*.5*smooth((v-.595)/.458);
   const socket=.052*smooth((pocket(y)-v)/.138)*smooth((y-.638)/.049)*smooth((.895-y)/.04);
   const bevel=.005*bell(y-.64,.018)*smooth((v-.419)/.093);
   const flank=.007*bell(y-.605+.281*(v-.855),.049)*bell(v-.935,.157);
   const crease=.008*bell(y-.839+.334*(v-.841),.029)*bell(v-1.042,.207);
   const hip=.085*smooth((y-.891)/.161)+.019*smooth((.545-y)/.169);
   const z=crossR(v)+(q?(skin(b,y)-.895)*q:0)-hip*(1-q)*smooth((v-.637)/.315);
   return [L-sweepR(v)-mix(rollR(y),.045,q)-socket+(flank+crease-bevel)*(1-q)+d*cos(theta),y,Math.sign(u)*(z+d*sin(theta))];
 }
 const ru=unique([...seq(100,-ur,ur),...sides.flatMap(t=>[.18,.204,.224,.235,.254,.27,.282,.293,.305,.316,.33,.35,.365,.377,.39,.4,.421,.472,.514,.58,.596,.614,.64,.795,.838,.907,.958,1.045,1.164].map(v=>v*t))]);
 const yr=unique([.422,.427,.441,...seq(11,.449,.61),.618,.626,.635,.64,.646,.65,.655,.663,.678,.684,.697,...seq(10,.711,.829),.839,.853,.865,.873,.883,.889,.895,.907,.934,.945,.952,.96,.968,.981,.997,1.013,1.026,1.038,1.05,1.057]);
 grid('paint',ru,yr,(u,h)=>rear(u,h+(rearLow(u)-.422)*(1-smooth((h-.422)/.191))+(rearTop(u)-1.057)*smooth((h-.96)/.097)),rn);
 const deckZ=spline([[0,0],[.35,.332],[.583,.521],[.731,.61],[.901,.672],[1.082,.717],[ur,.76]]);
 function trunk(u,v){
   const q=rear(u,rearTop(u)),p=deck(b,Math.sign(u)*deckZ(abs(u))/edge(b));
   return [mix(p[0],q[0],v),mix(p[1],q[1],v)+.011*sin(v*PI)*(1-(u/ur)**4),mix(p[2],q[2],v)];
 }
 grid('paint',ru,16,trunk,Y);
 for(const t of sides){
   const f=(u,y,d=0)=>rear(t*u,y,d),n=u=>rn(t*u);
   tube('seam',seq(23).map(v=>plus(trunk(t*mix(.731,.701,v),v),[0,.001,0])),.00255,6);
   line('seam',[[.701,rearTop(.701)],[.701,1.023],[.691,.995],[.665,.958],[.584,.83],[.519,.725],[.49,.686],[.461,.662],[.42,.65],[.391,.648],[.274,.647],[0,.647]],(u,y)=>f(u,y,.0021),.003,7);
   line('seam',[[.485,.682],[.604,.672],[.72,.67],[.819,.663],[.93,.621],[1.082,.573],[ur,.542]],(u,y)=>f(u,y,.0021),.0022,7);
   line('seam',[[b,.542],[4.287,.528],[4.135,.513]],side(t,.0021),.0022,7);
   // A very shallow return under the boot meets the two clear light blades.
   ribbon('trim',f,[[0,.874,.892],[.167,.874,.892],[.275,.871,.892],[.335,.88,.892]],.003,n,3);
   const lens=[[.274,.89,.893],[.303,.866,.895],[.343,.839,.895],[.387,.835,.896],[.562,.833,.897],[.616,.834,.899],[.651,.835,.92],[.674,.835,.949],[.73,.837,.955],[.824,.846,.951],[.894,.853,.947],[.969,.874,.94],[1.02,.897,.931],[1.068,.917,.918]];
   ribbon('seam',f,lens,.006,n,7);
   ribbon('tail',f,[[.293,.882,.887],[.352,.843,.892],[.582,.838,.892],[.642,.839,.906],[.684,.84,.943],[.764,.842,.948],[.862,.853,.945],[.959,.878,.936],[1.048,.916,.919]],.009,n,7);
   // Top outer strip returns around the rear shoulder above the red hook.
   ribbon('tail',f,[[.451,.941,.944],[.478,.938,.957],[.644,.938,.957],[.752,.939,.955],[.852,.938,.949],[.955,.929,.939],[1.061,.917,.918]],.007,n,2);
   ribbon('reflector',f,[[.463,.945,.947],[.503,.946,.954],[.759,.947,.952],[.914,.938,.941]],.009,n,2);
   ribbon('matrix',f,[[.29,.883,.89],[.335,.856,.892],[.53,.855,.893],[.608,.853,.895],[.658,.856,.925],[.673,.864,.935],[.759,.929,.936]],.012,n);
   ribbon('satin',f,[[.299,.887,.889],[.339,.865,.89],[.507,.862,.89],[.62,.863,.89],[.663,.874,.913],[.679,.892,.928],[.744,.924,.931]],.014,n);
   ribbon('cut',f,[[.305,.887,.889],[.333,.869,.89],[.397,.869,.89],[.418,.881,.889],[.606,.879,.882],[.661,.887,.898],[.696,.921,.925]],.015,n,2);
   ribbon('anodized',f,[[.411,.872,.875],[.447,.866,.883],[.607,.868,.886],[.662,.893,.903]],.016,n,2);
   for(let j=0;j<10;j++){
     const z=.433+j*.017;
     line(j%3?'satin':'optic',[[z,.865],[z+.004,.886]],(u,y)=>f(u,y,.017),.0019,2);
   }
   ribbon('lightbar',f,[[.349,.848,.85],[.364,.843,.854],[.487,.842,.854],[.591,.84,.854],[.648,.843,.86],[.682,.848,.875],[.716,.864,.911],[.736,.892,.933],[.765,.931,.934]],.018,n,3);
   ribbon('reflector',f,[[.65,.842,.846],[.718,.85,.886],[.766,.862,.929],[.823,.876,.929],[.94,.894,.928],[1.037,.914,.918]],.014,n,4);
   ribbon('brightRed',f,[[.664,.846,.85],[.713,.862,.888],[.756,.918,.933],[.798,.921,.927],[.857,.922,.924]],.017,n,2);
   for(let j=0;j<6;j++){
     const v=.754+j*.024;
     line('tail',[[v,.879+.004*j],[v+.025,.915]],(u,y)=>f(u,y,.016),.0027,2);
   }
   line('seam',[[.665,.958],[.636,.909],[.606,.869],[.584,.83]],(u,y)=>f(u,y,.021),.0032,5);
 }
 // License bracket with a rolled rim and two recessed fasteners.
 const plate=(u,y,d=0)=>[L-.071-.128*(y-.696)+d,y,u];
 const frame=fillet(rect(-.16,.16,.691,.85,.009),.35,3);
 strip('trim',frame.map(v=>plate(...v,-.043)),frame.map(v=>plate(...v)),null,true);
 face('vane',frame.map(v=>plate(...v)),R);
 panel('seam',rect(-.153,.153,.697,.843,.006),(u,y)=>plate(u,y,.003),R,'trim',.0027,.221,2);
 for(const t of sides)ell('satin',plate(.103*t,.827,.006),[.003,.004,.004],9,5);
 ell('trim',rear(0,.878,.003),[.009,.01,.018],10,6);
 ell('optic',rear(0,.877,.01),[.004,.006,.006],10,6);
 // Low paint-matched lip tapers into the deck instead of standing above it.
 const foil=(u,j)=>{
   const h=smooth((abs(u)-.438)/.206);
   const [x,y]=[[-.173,-.012],[-.13,.013],[-.069,.025],[-.01,.041],[.024,.043],[.029,.036],[.024,.021],[-.012,.013],[-.016,-.008]][j];
   return plus(rear(u,rearTop(u)),[x*(1-.61*h),y*(1-.81*h)-h*.005,0]);
 };
 const foilU=seq(58,-.641,.641);
 grid('paint',foilU,[0,1,2,3,4,5,6],foil,Y);
 grid('trim',foilU,[6,7,8,0],foil,D,true);
 for(const t of sides)face('paint',seq(8,0,8).map(i=>foil(t*.641,i)),Z(t));
 // The SE valance wraps under the rear quarters. Its upper rails turn
 // down into the two reflector pods and the passenger side clears both tips.
 const apron=(u,v,d=0)=>{
   const w=abs(u),q=rq(u),well=u<0?.055*bell(w-.646,.14):.012*bell(w-.66,.151);
   const point=rear(u,rearLow(u));
   const y=mix(.271+well-.036*smooth((w-.713)/.217)+.009*q,rearLow(u),v);
   const step=.003+.012*smooth((1-v)/.171)+.047*(1-v)**2+.047*bell(w-.646,.142)*smooth((.81-v)/.433)-.013*bell(v-.658,.07);
   return [point[0]+(d-step)*(1-q),y,point[2]+Math.sign(u)*(d-.009*(1-v))*q];
 };
 grid('vane',ru,21,(u,v)=>apron(u,v),rn);
 tube('anodized',ru.map(u=>apron(u,.971,.002)),.0028,5);
 strip('trim',ru.map(u=>apron(u,1)),ru.map(u=>rear(u,rearLow(u))),D);
 strip('liner',ru.map(u=>apron(u,0)),ru.map(u=>[b,.198,u*.704/ur]),D);
 for(const t of sides){
   const val=(u,y,d=0)=>{
     const x=apron(t*u,0),v=(y-x[1])/(rearLow(u)-x[1]);
     return apron(t*u,v,d);
   };
   const n=u=>rn(t*u);
   for(const y of [.365,.38,.394,.407]){
     tube('trim',seq(28,0,.615).map(u=>val(u,y,.004)),.005,6);
     tube('anodized',seq(28,0,.6).map(u=>val(u,y+.003,.008)),.0018,4);
   }
   ribbon('trim',val,[[.553,.374,.386],[.607,.349,.417],[.787,.344,.422],[.859,.323,.399],[.892,.32,.33]],.008,n,5);
   ribbon('liner',val,[[.588,.382,.389],[.635,.359,.413],[.784,.355,.413],[.822,.36,.39],[.835,.367,.37]],.014,n,4);
   ribbon('reflector',val,[[.625,.394,.397],[.663,.369,.403],[.775,.367,.402],[.801,.369,.388],[.816,.371,.373]],.017,n,3);
   line('brightRed',[[.654,.388],[.771,.388],[.79,.383]],(u,y)=>val(u,y,.02),.0032);
   const run=seq(13,ax[1]+rad(1),b);
   grid('trim',run,[0,1,2],(x,j)=>side(t,[-.002,-.009,-.127][j])(x,lower(x)-[0,.035,.04][j]),Z(t),true);
 }
 for(const u of [-.456,0,.456]){
   const rib=[apron(u,.566,.006),plus(apron(u,0,.032),[0,-.014,0]),[L-.269,.247,u],[L-.254,.323,u]];
   prism('trim',rib,[0,0,.011]);
 }
 for(const z of [-.696,-.604]){
   const lip=(rad,d)=>seq(32,0,TAU).slice(0,-1).map(v=>[L-.113+d+.16*rad*sin(v),.267+rad*sin(v),z+rad*cos(v)]);
   let prev=lip(.035,-.199);
   for(const [k,r,d] of [['anodized',.04,-.053],['satin',.041,-.009],['chrome',.041,0],['cut',.036,.001],['anodized',.035,-.014],['trim',.034,-.039]]){
     const next=lip(r,d);strip(k,prev,next,R,true);prev=next;
   }
   face('liner',prev,R);
 }


 // 18-inch SE wheels with dark multi-spoke faces and turned rim edges.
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
   spin('anodized',1.015,.981,.988,.985);spin('vane',.988,.985,.978,.985);spin('vane',.978,.985,.944,.927);
   spin('anodized',.944,.927,.924,.564);spin('liner',.924,.564,0,.499);
   spin('anodized',.811,.568,.349,.578);spin('anodized',.349,.578,0,.579,28);
   for(const h of [.788,.735,.48])spin('vane',h,.58,h-.008,.58,44);
   const brake=fillet([[.52,.351],[.701,.323],[.815,.063],[.783,-.162],[.647,-.32],[.529,-.284],[.565,-.01]],.25,3);
   prism('anodized',brake.map(([u,v])=>[x+u*rr,rad+v*rr,t*(z+.591*f)]),[0,0,t*f*.135]);
   for(let j=0;j<5;j++){
     const a=TAU*(j+.31)/5;
     // Five clusters. Each outer pair separates toward a stepped
     // barrel, with a thin rib halfway between neighbouring clusters.
     function spoke(base,k,blade){
       const rows=blade.map(([r,d,w,h])=>[-1,-.66,.48,1].map(v=>rim(base+k*(d+v*w),r,h-(abs(v)>.85?.051:0))));
       for(let row=1;row<rows.length;row++){
         for(let p=0;p<3;p++)face(['trim','vane','anodized'][p],[rows[row-1][p],rows[row-1][p+1],rows[row][p+1],rows[row][p]],Z(t));
       }
       for(let p of [0,3]){
         const pts=rows.map(c=>c[p]);
         strip('trim',pts,pts.map(c=>plus(c,[0,0,-t*.021])),null);
       }
     }
     for(const k of sides)spoke(a,k,[[.198,.153,.166,.815],[.302,.171,.128,.852],[.421,.213,.103,.91],[.599,.263,.086,.956],[.836,.3,.065,.998],[.978,.308,.065,.981]]);
     spoke(a+PI/5,1,[[.219,0,.154,.807],[.357,0,.101,.846],[.669,0,.059,.931],[.968,0,.054,.979]]);
   }
   spin('anodized',.285,.754,.236,.869,30);spin('anodized',.236,.869,0,.893,30);
   for(let j=0;j<5;j++){
     const a=TAU*(j+.75)/5;
     tube('liner',[rim(a,.184,.873),rim(a,.184,.898)],.012,7);
     tube('satin',[rim(a,.184,.894),rim(a,.184,.974)],.0079,6);
   }
   spin('anodized',.121,.876,.113,.942,22);spin('vane',.113,.942,0,.946,22);
 }
}
