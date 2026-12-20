// Original Super Duty pickup coachwork. All dimensions are metres.
// The cab is derived from the F-150 crew cab. Work in its local frame
// and place the body on the specified running gear after skinning it.
function superDuty(){
 const sport=key==='f250',platinum=key==='f450',work=key==='f350-drw',drw=s.dual;
 const offset=.125,nose=-offset,tail=L-offset;
 const cab=3.891,bed=s.bed-offset,cowl=1.485,start=.193,end=tail-.373;
 const fx=ax[0]-offset,rx=ax[1]-offset,gate=tail-.144;
 const opening=[sport?.51:.508,drw?.496:.512],spring=.389,topRad=drw?.542:.559;
 const deck=spline([[start,1.335],[.76,1.383],[1.18,1.384],[cowl,1.328],[1.714,1.31],[1.946,1.316],[2.13,1.364],[2.43,1.368],[cab,1.391],[bed,1.399],[end,1.417]]);
 const arch=(x,y,i)=>hypot((x-(i?rx:fx))/opening[i],max(0,y-spring)/topRad);
 const well=(x,y)=>arch(x,y,Number(x>bed));
 const bulge=(x,y)=>{
   const d=abs(x-rx);
   const hood=.735-.12*smooth((y-.87)/.34);
   const side=smooth((hood+.132-d)/.236);
   const archTop=1.145-.097*smooth((d-.302)/.41);
   return side*smooth((archTop+.041-y)/.16)*(.94+.06*smooth((y-.45)/.16));
 };
 function waist(x,y){
   const h=deck(x),q=well(x,y),inBox=x>=bed;
   const swage=.603+.027*(x-1.52),doors=smooth((x-1.435)/.19)*smooth((4.14-x)/.19);
   let z=.976-.017*((y-.939)/.487)**2-.044*smooth((.515-y)/.102)
      +.013*bell(h-y-.165,.036)+.009*smooth((y-h+.09)/.04)-.008*smooth((y-h+.046)/.04)
      +doors*(.021*smooth((swage+.029-y)/.064)-.019*smooth((swage-.011-y)/.063)-.013*bell(y-swage-.084,.099));
   if(inBox&&drw){
     z=mix(z,1.208+.008*bell(y-.88,.25),bulge(x,y));
     z-=.009*bell(q-1.17,.025);
   }else{
     z=mix(z,1.009-.015*smooth((.55-y)/.123),smooth((1.285-q)/.244))-.007*bell(q-1.159,.032);
   }
   const edge=!inBox&&platinum?1.104:inBox&&drw?hw:1.016;
   return mix(z,edge-.008*smooth((1.032-q)/.028)-.012*smooth((.50-y)/.09),smooth((1.139-q)/.083));
 }
 const S=(t,d=0)=>(x,y)=>[x,y,t*(waist(x,y)+d)];
 const bumperTone=work||key==='f350'?'chrome':'paint';
 const accent=platinum?'rim':sport?'vane':'chrome';
 const grillTone=sport?'anodized':platinum?'rim':'cut';
 function loop(pts,f,q=.23){return fillet(pts,q,3).map(([a,b])=>f(a,b))}
 function plaque(k,pts,f,guide,ink=null,rad=.004,q=.23){
   const a=loop(pts,f,q),c=times(a.reduce(plus),1/a.length);
   for(let i=0;i<a.length;i++)tri(k,c,a[i],a[(i+1)%a.length],guide);
   if(ink)tube(ink,a,rad,5,true);
 }
 function pad(k,pts,f,guide,d,edge=k,q=.2){
   const a=fillet(pts,q,3),outer=a.map(([u,y])=>f(u,y,d)),inner=a.map(([u,y])=>f(u,y,0));
   face(k,outer,guide);strip(edge,inner,outer,null,true);
 }
 function rail(k,p,f,r=.003,n=4){mappedLine(k,p,f,r,n)}
 function gasket(k,p,f,r=.003,q=.19){tube(k,loop(p,f,q),r,5,true)}
 function sections(us,profile,fn,n){
   for(let j=1;j<profile.length;j++){
     const [a,b]=profile[j-1],[c,d,k]=profile[j];
     grid(k,us,1,(u,v)=>fn(u,mix(a,c,v),mix(b,d,v)),n);
   }
 }
 // Rounded folded fender hems, recesses, liners and the separate dually
 // bedside tooling. No wheels or side details are stretched with bed length.
 for(const t of sides){
   const guide=Z(t),side=S(t);
   for(const [i,a,b,x0] of [[0,start,cab,fx],[1,bed,end,rx]]){
     const cut=opening[i],l=x0-cut,h=x0+cut;
     const base=x=>i?.444:.406+.019*smooth((.386-x)/.112);
     const bottom=x=>max(base(x),spring+topRad*sqrt(max(0,1-((x-x0)/cut)**2)));
     const stations=unique([...seq(i?27:10,a,l),...seq(52,0,PI).map(u=>x0-cut*cos(u)),...seq(i?25:65,h,b),l-.01,h+.01]);
     const heights=unique([0,.009,.017,.036,...seq(i&&drw?33:25,.046,.941),.977,.994,1]);
     grid('paint',stations,heights,(x,v)=>side(x,mix(bottom(x),deck(x),v)),guide);
     const archPath=stations.filter(x=>x>=l-.00001&&x<=h+.00001).map(x=>side(x,bottom(x)));
     const roll=archPath.map(([x,y,z])=>[x,y+.004,z-.03*t]);
     const inner=roll.map(([x,y])=>[x,y,.565*t]);
     strip('paint',archPath,roll,D);strip('liner',roll,inner,D);face('liner',inner,guide);
     for(let sign of sides){
       const row=stations.filter(x=>(x-x0)*sign>=cut-.00001).map(x=>side(x,bottom(x)));
       strip('paint',row,row.map(([x,y])=>[x,y+.014,.842*t]),D);
       const c=x0+sign*cut;
       box('liner',c,c+.026*sign,.358,.576,t*.662,t*(i&&drw?1.144:.962));
     }
     if((i&&drw)||(!i&&platinum)){
       const f=1.117,lip=seq(50,0,PI).map(u=>S(t,.001)(x0-cut*f*cos(u),spring+topRad*f*sin(u)+.054*cos(u)**12));
       tube('trim',lip,.0042,5);
     }
   }
   for(const [x,n] of [[cab,R],[bed,F]]){
      grid('paint',4,17,(u,v)=>{const y=mix(.423,deck(x),v);return [x,y,t*u*waist(x,y)]},n);
   }
   box('liner',cab-.023,bed+.03,.448,1.34,.065*t,.919*t);
   // Fold-up steps underneath the rear doors.
   box('trim',1.45,3.892,.366,.443,t*.692,t*.918);
   const step=fillet(rect(1.409,3.914,.861,1.098,.038),.38,3).map(([x,z])=>[x,.312,z*t]);
   prism('trim',step,[0,.054,0],work?'vane':'trim');
   for(let j=0;j<6;j++)box('rubber',1.457,3.865,.367,.374,(.953+.022*j)*t,(.961+.022*j)*t);
   for(const x of [1.678,2.653,3.697])box('liner',x-.046,x+.046,.31,.391,t*.648,t*.96);
   rail(platinum?'rim':sport?'anodized':'chrome',[[1.424,1.056],[1.459,1.098],[3.859,1.098],[3.897,1.062]],(x,z)=>[x,.332,t*z],.009,4);
   // Integrated box access step ahead of rear wheel. Raised pad under the fuel door.
   const v=bed+.022;
   const openingStep=[[v,.459],[v,.615],[v+.245,.616],[v+.331,.469]];
   panel('liner',openingStep,S(t,.009),guide,'trim',.009,.154,3);
   const ledge=fillet(rect(v-.002,v+.326,.929,1.043,.032),.31,3).map(([x,z])=>[x,.42,t*z]);
   prism('trim',ledge,[0,.049,0],'vane');
   for(let j=0;j<6;j++)box('anodized',v+.028+j*.046,v+.049+j*.046,.469,.476,t*.972,t*1.036);
   if(drw)for(const sign of sides){
     const x=rx+.638*sign;
     panel(sign<0?'turn':'brightRed',rect(x-.042,x+.042,.867,.906,.016),S(t,.006),guide,'seam',.004,.29,2);
   }
   if(t===1)gasket('seam',rect(bed+.112,bed+.296,1.082,1.268,.039),S(t,.003),.0036,.36);
 }
 // Twin hood shoulders, with a raised flat centre and a recessed perimeter.
 function lid(x,v){
   const h=deck(x),u=abs(v),power=smooth((cowl-x)/.498);
   const ramp=.036*smooth((.515-u)/.078)+.041*bell(u-.689,.117)-.009*bell(u-.534,.052);
   return [x,h+.046*(1-u**5)+power*(ramp-.006*u**5+.006*u**12),v*waist(x,h)];
 }
 grid('paint',seq(20,start,cowl),seq(68,-1,1),lid,Y);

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
 roofBand(wind0,wind1,23,'glass');if(platinum){
   roofBand(wind1,2.292,7);roofBand(2.292,3.561,26);roofBand(3.561,back0,5);
   const sky=(x,v)=>plus(roof(x,v),[0,.004,0]);
   for(const [a,b] of [[2.341,2.947],[2.994,3.532]]){
     grid('roof',seq(16,a,b),seq(26,-.807,.807),sky,Y);
     const edge=[...seq(16,a,b).map(x=>sky(x,-.807)),...seq(24,-.807,.807).map(v=>sky(b,v)),...seq(16,b,a).map(x=>sky(x,.807)),...seq(24,.807,-.807).map(v=>sky(a,v))];
     tube('liner',edge,.009,5,true);
   }
 }else roofBand(wind1,back0,27);
 roofBand(back0,back1,11,'glass');roofBand(back1,cab,5);
 // Header seal and two individual wiper blades.
 for(const t of sides){
   const shift=t>0?.438:-.429;
   const blade=seq(16,-1,1).map(v=>plus(roof(1.628+.015*t+.027*v+.007*v*v,shift+.37*v),[-.009,.01,0]));
   tube('trim',blade,.009);tube('liner',[roof(1.588,shift-.19),blade[7]],.013);
   tube('trim',seq(13,back0,back1).map(x=>plus(roof(x,.327*t),[.002,0,0])),.011);
   tube('seam',seq(30,2.2,3.712).map(x=>roof(x,t*.924)),.004);
 }
 // Five clearance lamps for the wide boxes, with visible housings.
 if(drw)for(const z of [-.744,-.165,0,.165,.744]){
   const y=roof(2.384,z)[1];
   const mount=fillet(rect(2.252,2.447,-.049,.049,.034),.37,3).map(([x,u])=>plus(roof(x,z+u),[0,.002,0]));
   prism('trim',mount,[0,.013,0]);
   ell('amber',[2.329,y+.018,z*.824],[.074,.019,.035],14,6);
   ell('turn',[2.283,y+.018,z*.824],[.029,.015,.031],12,4);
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
     pad(platinum?'chrome':work?'trim':'paint',pull,(x,y,h)=>S(t,h)(x,y),side,.029,'satin',.28);
     rail('seam',[[x+.064,y-.01],[x+.065,y+.022]],S(t,.03),.0025);
   }
   // Super Duty fender vent and horizontal cap, without lettering.
   const port=[[1.247,1.309],[1.536,1.308],[1.538,.878],[1.482,.879],[1.348,1.117],[1.247,1.2]];
   panel('liner',port,S(t,.009),side,accent,.009,.106,4);
   for(let j=0;j<5;j++){
     const y=.937+j*.057;
     const a=1.49-j*.031;
     rail(sport?'vane':'anodized',[[a,y+.021],[a+.014,y],[1.52,y]],S(t,.019),.0085,3);
   }
   const trim=rect(1.229,1.548,1.206,1.305,.02);
   panel(accent,trim,S(t,.018),side,'trim',.005,.19,3);
   rail(sport?'satin':'cut',[[1.249,1.234],[1.496,1.235],[1.521,1.246]],S(t,.023),.005);
   // Twin extensible arms and split-angle trailer mirrors.
   plaque('liner',[[1.691,1.324],[1.805,1.462],[1.876,1.477],[1.906,1.326]],sideGlass(t,.01),side,'trim',.009);
   for(const y of [1.367,1.454]){
     box('trim',1.786,1.872,y-.022,y+.02,.934*t,1.134*t);
     box('anodized',1.792,1.868,y-.014,y+.013,1.008*t,1.196*t);
   }
   const shell=fillet(rect(1.114,1.345,1.291,1.659,.042),.396,4);
   const housing=(x,a,b)=>shell.map(([z,y])=>[x-.33*(z-1.22),1.475+(y-1.475)*b,t*(1.2295+(z-1.2295)*a)]);
   const rings=[[1.728,.783,.85],[1.746,.952,.962],[1.801,1,1],[1.904,.996,.99],[1.921,.936,.966],[1.917,.885,.922],[1.909,.844,.878]].map(v=>housing(...v));
   for(let i=1;i<rings.length;i++)strip('trim',rings[i-1],rings[i],null,true);
   face('trim',rings[0],F);face('optic',rings.at(-1),R);
   const m=(z,y)=>[1.726-.33*(z-1.22),y,t*z],rg=(z,y)=>[1.917-.33*(z-1.22),y,t*z];
   for(const [a,b] of [[1.325,1.407],[1.42,1.627]])plaque('optic',rect(1.135,1.324,a,b,.017),rg,R,'trim',.006);
   plaque(work||sport?'vane':'rim',rect(1.138,1.318,1.466,1.62,.025),m,F);
   rail('turn',[[1.157,1.462],[1.305,1.462]],m,.009);
   rail('satin',[[1.157,1.438],[1.306,1.438]],m,.006);
   plaque('amber',rect(1.735,1.791,1.445,1.47,.007),(x,y)=>[x,y,t*1.345],side);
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
 // A taller variant of the original R16.2 swept C-clamp nose.
 const roll=.822, corner=1.162, US=unique([...seq(66,-corner,corner),-roll,0,roll]);
 function lead(u,y,d=0){
   const z=min(roll,abs(u)),t=u<0?-1:1,a=clip((abs(u)-roll)/(corner-roll))*PI/2;
   const x=-.035+.044*(z/roll)**2+.008*((y-1.053)/.338)**2;
   return [start-(start-x+d)*cos(a),y,t*(z+(waist(start,y)-roll+d)*sin(a))];
 }
 const fnorm=u=>[-1,0,Math.sign(u)*smooth((abs(u)-.807)/.285)];
 const noseTop=u=>1.331+.021*(1-min(1,(u/.856)**4))+.004*smooth((abs(u)-.852)/.26);
 const join=u=>.692+.026*smooth((.714-abs(u))/.155);
 grid('paint',US,[0,.024,.099,.237,.47,.76,.913,.976,1],(u,v)=>lead(u,mix(join(u),noseTop(u),v),-.009*smooth((v-.95)/.05)*smooth((corner-abs(u))/.21)),fnorm);
 function hoodArc(u,v){
   const p=lead(u,noseTop(u),-.009*smooth((corner-abs(u))/.21)),q=lid(start,p[2]/waist(start,deck(start)));
   return [mix(p[0],q[0],v),mix(p[1],q[1],1-(1-v)**2),mix(p[2],q[2],v)];
 }
 grid('paint',US,[0,.036,.116,.318,.578,.813,1],hoodArc,Y);
 for(const t of sides){
   const edge=seq(12).map(v=>hoodArc(t*(.819-.009*v),v))
     .concat(seq(29,start,cowl).slice(1).map(x=>lid(x,t*(.81/waist(start,deck(start))+.039*(x-start)))));
   tube('seam',edge,.0038);
 }
 tube('seam',seq(46,-.819,.819).map(u=>hoodArc(u,0)),.004);
 // Stepped radiator surround and inset channels.
 const half=spline([[.761,.531],[.777,.568],[.82,.61],[.884,.616],[1.202,.616],[1.259,.573],[1.27,.537]]);
 const GV=seq(24,.761,1.27);
 grid('liner',seq(32,-1,1),GV,(u,y)=>lead(u*half(y),y,.005),F);
 function lip(e,d){
   const edge=GV.map(y=>lead(half(y)+e,y+e*(y-1.015)*3.93,d));
   return [...seq(18,-.531-e,.531+e).slice(1,-1).map(u=>lead(u,.761-e,d)),...edge,
     ...seq(18,.537+e,-.537-e).slice(1,-1).map(u=>lead(u,1.27+e,d)),...edge.reverse().map(([x,y,z])=>[x,y,-z])];
 }
 const frame=sport?'anodized':platinum?'satin':'chrome';
 strip('trim',lip(-.001,.006),lip(.009,.041),F,true);
 strip('cut',lip(.009,.041),lip(.014,.05),F,true);
 strip(frame,lip(.014,.05),lip(.045,.048),F,true);
 strip(sport?'vane':'alloy',lip(.045,.048),lip(.051,.028),F,true);
 strip('trim',lip(.051,.028),lip(.056,.001),F,true);
 const blade=(y,h,k,w=.634,d=.045)=>{
   const ys=[-1,-.78,-.57,.42,.81,1],ds=[.009,d-.006,d,d+.002,d-.003,.012];
   grid(k,seq(32,-w,w),[0,1,2,3,4,5],(u,i)=>lead(u,y+h*ys[i],ds[i]),F);
   grid(sport?'vane':'cut',seq(32,-w,w),[.42,.61],(u,v)=>lead(u,y+h*v,d+.003),F);
 };
 if(platinum){
   // Interleaved diamond mesh recessed behind the brushed bars.
   for(let i=-16;i<=16;i++)for(const t of sides){
     const vals=seq(22,.768,1.264).filter(y=>abs(i*.061+t*(y-1.016)*1.38)<half(y));
     if(vals.length>1)grid('anodized',[-1,0,1],vals,(v,y)=>lead(i*.061+t*(y-1.016)*1.38+v*.006,y,v?.009:.021),F);
   }
   for(const y of [.897,1.134])blade(y,.049,'rim');
   blade(1.016,.016,'anodized',.614,.033);
 }else{
   for(let j=-10;j<=10;j++){
     const u=.058*j;
     const a=.763+.052*smooth((abs(u)-.508)/.09),b=1.266-.052*smooth((abs(u)-.508)/.09);
     grid('trim',[-1,0,1],seq(4,a,b),(w,y)=>lead(u+w*.006,y,w?.007:.021),F);
   }
   for(let i=0;i<12;i++){
     const y=.781+i*.042,w=min(half(y-.009),half(y+.009));
     grid('trim',seq(26,-w,w),[-1,0,1],(u,v)=>lead(u,y+.01*v,v?.008:.022),F);
   }
   if(work){
     for(const y of [.845,.931,1.016,1.101,1.187])blade(y,.018,'chrome',.619,.038);
   }else{
     for(const y of [.92,1.112]){
       blade(y,.045,grillTone);
       grid(sport?'vane':'anodized',seq(30,-.612,.612),[-.006,.006],(u,v)=>lead(u,y+v,.049),F);
     }
   }
 }
 // Stacked optical chambers, lamps, turn signals and amber side returns.
 for(const t of sides){
   const f=d=>(u,y)=>lead(t*u,y,d),n=[-1,0,t*.23];
   const light=[[.61,1.296],[.855,1.296],[.974,1.273],[1.013,1.202],[.992,.893],[.948,.78],[.856,.754],[.607,.754],[.659,.874],[.66,1.209]];
   panel(work?'optic':'matrix',light,f(.015),n,'seam',.008,.26,3);
   const cpath=[[.613,1.271],[.829,1.271],[.886,1.258],[.919,1.227],[.919,1.12],[.897,.895],[.879,.821],[.843,.789],[.606,.789]];
   rail(work?'cut':'vane',cpath,f(.023),.026,5);
   rail(work?'satin':'led',cpath,f(.035),work?.009:.014,5);
   const sideLens=[[.966,1.208],[.989,1.186],[.978,1.01],[.953,.882],[.93,.865],[.951,1.072]];
   panel('amber',sideLens,f(.024),n,'trim',.003,.29,2);
   for(const y of [.912,1.133]){
     const w=.764+(y-1)*.036;
     const socket=rect(w-.089,w+.09,y-.083,y+.083,.017);
     panel('liner',socket,f(.029),F,work?'chrome':'anodized',.007,.21,2);
     if(platinum){
       plaque('trim',rect(w-.079,w+.079,y-.06,y+.06,.016),f(.037),F,'rim',.004);
       for(const k of [-1,1]){
          ell('alloy',f(.039)(w+k*.039,y),[.014,.036,.036],12,6);
          ell('optic',f(.048)(w+k*.039,y),[.017,.029,.029],12,6);
          rail('led',[[w+k*.039-.021,y+.007],[w+k*.039+.021,y+.007]],f(.065),.003,1);
       }
     }else{
       const width=work?.075:.063;
       const p=rect(w-width,w+width,y-.056,y+.057,.012);
       plaque(work?'alloy':'optic',p,f(.038),F,'satin',.006);
       for(let i=-2;i<=2;i++){
         const z=w+i*.023;
         rail('cut',[[z-.003,y-.051],[z,y-.027],[z+.005,y+.039]],f(.043),.003,1);
       }
       ell('matrix',f(.043)(w,y),[.015,.036,.043],12,6);
       rail(work?'satin':'led',[[w-.042,y+.009],[w+.042,y+.009]],f(.059),.006,2);
     }
   }
   plaque(work?'amber':'vane',rect(.663,.864,1.001,1.042,.009),f(.04),F,'trim',.004);
   rail(work?'turn':'satin',[[.674,1.023],[.856,1.023]],f(.044),work?.01:.005,3);
 }
 // Steel bumper, return ends, upper pads and air deflector.
 const bs=unique([...seq(48,-1.25,1.25),-.84,0,.84]);
 function buffer(u,y,d=0){
   const a=clip((abs(u)-.84)/.41)*PI/2,t=u<0?-1:1;
   const x=nose+.008+.061*min(1,(u/.84)**2);
   return [start-(start-x-d)*cos(a),y,t*(min(abs(u),.84)+(waist(start,y)-.84-d*.27)*sin(a))];
 }
 function bline(u,v,d){
   const y=mix(.405+.013*smooth((abs(u)-.616)/.199),join(u),v);
   return buffer(u,y,d);
 }
 sections(bs,[[0,.06],[.06,.019,bumperTone],[.16,.004,bumperTone],[.29,0,bumperTone],[.77,0,bumperTone],[.895,.008,bumperTone],[.941,.018,bumperTone],[.949,.02,'trim'],[1,.026,'trim']],bline,fnorm);
 strip('trim',bs.map(u=>bline(u,1,.026)),bs.map(u=>lead(u*corner/1.25,join(u*corner/1.25))),Y);
 strip('trim',bs.map(u=>bline(u,0,.06)),bs.map(u=>[.233,.45,clip(abs(u)/.97)*(u<0?-.88:.88)]),D);
 grid('trim',seq(48,-1.176,1.176),[0,.15,.89,1],(u,v)=>buffer(u,.405-.124*v+.038*smooth((abs(u)-.783)/.27),.068+.012*v),fnorm);
 // Flat center bumper pad doubles as the paintable front projection.
 const bumperPad=seq(16,-.271,.271);
 grid('paint',bumperPad,[0,.07,.93,1],(u,v)=>buffer(u,.451+.178*v,-.008),F);
 for(const t of sides){
   const y=t===1?.629:.451;
   strip('paint',bumperPad.map(u=>buffer(u,y,-.008)),bumperPad.map(u=>buffer(u,y+.005*t,.003)),[0,t,0]);
   strip('paint',[.451,.629].map(b=>buffer(t*.271,b,-.008)),[.445,.635].map(b=>buffer(t*.276,b,.003)),Z(t));
 }
 for(const t of sides){
   const ff=d=>(u,y)=>buffer(t*u,y,d);
   const hole=[[.279,.62],[.571,.619],[.639,.538],[.596,.468],[.286,.466]];
   panel('liner',hole,ff(-.006),F,'trim',.009,.17,2);
   for(const y of [.488,.512,.536,.56,.584,.605])
     rail('vane',[[.302,y],[.555,y]],ff(-.009),.004,3);
   const hook=fillet(rect(.414,.54,.486,.569,.023),.32,3).map(([u,y])=>ff(-.007)(u,y));
   tube(work?'trim':'alloy',hook,.015,8,true);
   const fog=[[.634,.637],[.9,.639],[.897,.549],[.858,.503],[.71,.505]];
   panel('trim',fog,ff(-.005),F,'vane',.007,.21,2);
   plaque('optic',rect(.696,.855,.536,.602,.015),ff(-.01),F,'satin',.005);
   for(let i=0;i<4;i++)plaque('led',rect(.706+.035*i,.73+.035*i,.548,.584,.006),ff(-.015),F);
   for(const y of [.343,.375])rail('anodized',[[.035,y],[.421,y]],ff(.065),.005,5);
   box('liner',.067,.302,.391,.693,.569*t,.899*t);
 }

 // Open cargo box. Corrugated deck, inner tubs, tie downs and rail pockets.
 const floorH=.829,back=gate-.076,front=bed+.074;
 box('liner',bed+.037,gate-.03,.694,floorH,-.891,.891);
 for(let j=-10;j<=10;j++){
   const z=j*.078;
   const span=seq(6,front+.006,back-.012);
   grid('trim',span,[-.024,-.016,.016,.024],(x,d)=>[x,floorH+(abs(d)<.02?.012:0),z+d],Y);
 }
 box('trim',bed+.001,front,floorH,deck(bed)-.007,-.926,.926);
 for(let j=-9;j<=9;j++){
   const z=.087*j;
   box('vane',front,front+.011,.88,1.336,z-.023,z+.023);
 }
 for(const t of sides){
   const normal=Z(t);
   grid('trim',seq(12,front,back),[0,.3,.83,.893,1],(x,v)=>[x,mix(floorH,deck(x),v),t*(.846+.021*bell(v-.81,.205))],Z(-t));
   for(const x of [front+.124,rx-.583,rx+.57,back-.12]){
     box('liner',x-.033,x+.033,.87,1.331,t*.819,t*.852);
     const u=fillet(rect(x-.024,x+.024,.944,.984,.012),.4,2).map(([a,b])=>[a,b,t*.816]);
     tube('alloy',u,.006,5,true);
   }
   const tub=seq(26,-1,1).map(u=>[rx+.518*u,floorH+.233*sqrt(max(0,1-u*u)),t*.651]);
   const ridge=tub.map(([x,y])=>[rx+(x-rx)*1.038,y+.024,t*.687]);
   face('trim',tub,Z(-t));
   strip('vane',tub,ridge,Y);strip('trim',ridge,ridge.map(([x,y])=>[x,y,t*.894]),Y);
   grid('paint',seq(18,bed,gate-.047),[0,.27,1],(x,v)=>[x,deck(x),t*mix(.846,waist(x,deck(x)),v)],Y);
   const cap=(x,z)=>[x,deck(x)+.015,t*z];
   const railStrip=seq(21,bed+.001,gate-.039);
   grid('trim',railStrip,[0,.1,.91,1],(x,v)=>[x,deck(x)+(.1<=v&&v<=.91?.016:-.002),t*mix(.827,.966,v)],Y);
   strip('liner',railStrip.map(x=>cap(x,.83)),railStrip.map(x=>[x,deck(x)-.059,t*.836]),Z(-t));
   for(const z of [.85,.938])tube('vane',railStrip.map(x=>cap(x,z)),.003,4);
   for(const x of [bed+.131,rx-.284,gate-.167])plaque('liner',rect(x-.045,x+.045,.866,.923,.009),(a,b)=>[a,deck(a)+.017,b*t],Y,'vane',.003);
 }
 box('trim',bed,front,deck(bed)-.003,deck(bed)+.011,-.839,.839);
 // Tailgate with inset field, folded bottom edge and recessed latch.
 const gateLift=(z,y)=>{
   const w=abs(z),d=smooth((.758-w)/.105);
   return -.023*(z/.85)**4-.018*smooth((.818-y)/.065)+.009*bell(y-.88,.023)
     -.018*d*smooth((y-.884)/.058)*smooth((1.283-y)/.043)
     +.011*bell(y-1.312+.046*smooth((w-.555)/.166),.024)-.011*smooth((y-1.393)/.024);
 };
 const aft=(z,y,d=0)=>[gate+gateLift(z,y)+d,y,z];
 const edgeZ=.817;
 const tz=seq(40,-edgeZ,edgeZ),ty=unique([...seq(26,.716,1.417),.727,.762,.814,.848,.89,1.306,1.399]);
 grid('paint',tz,ty,aft,R);
 grid('trim',12,8,(v,u)=>[back,mix(floorH,1.416,u),mix(-.847,.847,v)],F);
 for(let j=-9;j<=9;j++)box('liner',back-.009,back,.879,1.312,.083*j-.022,.083*j+.022);
 strip('paint',tz.map(z=>aft(z,1.417)),tz.map(z=>[back,1.417,z]),Y);
 strip('trim',tz.map(z=>aft(z,.716)),tz.map(z=>[back,.716,z]),D);
 box('trim',back-.012,gate-.006,1.397,1.435,-.817,.817);
 tube('vane',[[gate-.039,1.435,-.808],[gate-.039,1.435,.808]],.004);
 if(platinum){
   // Wide satin garnish, no lettering or manufacturer badge.
   const band=(z,y)=>[gate+.014-.024*(z/.85)**4,y,z];
   const bz=seq(32,-.798,.798),base=z=>1.126+.03*smooth((abs(z)-.704)/.094);
   grid('satin',bz,5,(z,v)=>band(z,mix(base(z),1.372,v)),R);
   for(const t of sides){
     const e=(z)=>t===1?1.372:base(z);
     strip('alloy',bz.map(z=>band(z,e(z))),bz.map(z=>aft(z,e(z))),[0,t,0]);
     strip('alloy',[1.156,1.372].map(y=>band(t*.798,y)),[1.156,1.372].map(y=>aft(t*.798,y)),Z(t));
   }
   for(const y of [1.147,1.353])rail('chrome',[[-.731,y],[.731,y]],band,.005,26);
 }
 const latch=(z,y)=>[gate+.031,y,z];
 const shape=rect(-.217,.217,1.247,1.386,.028);
 pad('trim',shape,(z,y,d)=>[gate-.01+d,y,z],R,.041,'vane');
 plaque('liner',rect(-.159,.159,1.265,1.341,.016),latch,R,'anodized',.005);
 plaque(work?'vane':accent,rect(-.166,.166,1.323,1.359,.009),(z,y)=>[gate+.038,y,z],R);
 ell('matrix',[gate+.035,1.279,0],[.012,.018,.018],12,6);
 ell('optic',[gate+.046,1.279,0],[.006,.01,.01],10,5);
 // Box corner and wraparound stacked taillamps.
 function cornerPanel(t,u,y,d=0){
   const q=clip((u-.88)/.347)*PI/2,z=min(u,.88);
   const a=gate-.014+.005*bell(y-1.237,.142);
   return [end+(a-end+d)*cos(q),y,t*(z+(waist(end,y)-.88+d)*sin(q))];
 }
 const ru=seq(24,.816,1.227);
 for(const t of sides){
   const cg=(u,y)=>cornerPanel(t,u,y),n=u=>[1,0,t*smooth((u-.874)/.301)];
   grid('paint',ru,seq(19,.444,deck(end)),cg,n);
   strip('seam',ty.map(y=>aft(t*edgeZ,y)),ty.map(y=>cg(.82,y)),R);
   strip('paint',ru.map(u=>cg(u,1.417)),ru.map(u=>[end,1.417,t*min(.958,u)]),Y);
   strip('trim',ru.map(u=>cg(u,.444)),ru.map(u=>[end,.444,t*min(.866,u)]),D);
   tube('seam',ty.map(y=>aft(t*edgeZ,y,.003)),.006);
   tube('seam',[[gate-.015,.725,t*.817],[gate-.015,.68,t*.817]],.004);
   const c=d=>(u,y)=>cornerPanel(t,u,y,d);
   const sign=[1,0,.73*t];
   const lens=[[.822,.859],[.925,.86],[1.081,.892],[1.207,1.064],[1.21,1.284],[1.138,1.361],[.824,1.385]];
   panel('tail',lens,c(.013),sign,'seam',.006,.18,3);
   for(const y of [.98,1.268]){
     const block=[[.842,y-.07],[.956,y-.07],[1.059,y-.034],[1.096,y+.063],[.842,y+.072]];
     panel('reflector',block,c(.019),sign,null,.004,.14,2);
     for(let j=-2;j<=2;j++)rail('brightRed',[[.85,y+.019*j],[1.024,y+.019*j]],c(.022),.004,7);
   }
   const pipe=[[.848,1.352],[1.018,1.337],[1.126,1.312],[1.158,1.278],[1.157,1.098],[1.043,.937],[.949,.897],[.846,.895]];
   rail('brightRed',pipe,c(.022),work?.009:.015,6);
   if(!work)rail('lightbar',pipe,c(.034),.005,6);
   panel('matrix',rect(.842,1.081,1.066,1.175,.019),c(.021),sign,'tail',.005,.17,2);
   panel('satin',rect(.849,1.042,1.087,1.153,.012),c(.026),sign,null,.003,.2,2);
   for(let j=0;j<6;j++)rail('cut',[[.867+j*.027,1.094],[.867+j*.027,1.147]],c(.028),.003,1);
   if(drw)box('rubber',rx+.508,rx+.539,.184,.555,t*.737,t*1.181);
 }
 // Rear step bumper, plate well, hitch, recessed outer footholds.
 const rbs=unique([...seq(58,-1.244,1.244),-.448,-.324,0,.324,.448]);
 function stepEnd(u,v,d){
   const a=clip((abs(u)-.831)/.413)*PI/2,t=u<0?-1:1,mid=smooth((.426-abs(u))/.139);
   const x=tail-d-.105*mid-.022*smooth((abs(u)-.465)/.388);
   return [end+(x-end)*cos(a),.426+.265*v+.013*sin(a),t*(min(abs(u),.831)+(.156-d*.39)*sin(a))];
 }
 const en=u=>[1,0,Math.sign(u)*smooth((abs(u)-.821)/.336)];
 for(const [a,b,k] of [[-1.244,-.396,bumperTone],[-.396,.396,'trim'],[.396,1.244,bumperTone]]){
   const arr=unique([a,b,...rbs.filter(w=>w>a&&w<b)]);
   sections(arr,[[0,.045],[.072,.014,k],[.227,0,k],[.761,0,k],[.812,.006,k],[.823,.002,'trim'],[.953,.001,'trim'],[1,.021,'trim']],stepEnd,en);
   strip('trim',arr.map(u=>stepEnd(u,1,.021)),arr.map(u=>[end,.694,clip(abs(u)/1.244)*.953*Math.sign(u)]),Y);
   strip('trim',arr.map(u=>stepEnd(u,0,.045)),arr.map(u=>[end,.43,clip(abs(u)/1.244)*.928*Math.sign(u)]),D);
 }
 box('liner',end-.018,gate-.027,.461,.771,-.859,.859);
 box('trim',gate-.015,gate+.015,.687,.723,-.884,.884);
 for(const t of sides){
   for(let i=0;i<4;i++)box('vane',gate+.034+i*.023,gate+.045+i*.023,.691,.696,t*.413,t*.826);
   for(const v of [.563,.851])ell('vane',stepEnd(t*v,.611,.001),[.003,.017,.017],10,5);
   box('trim',end,tail-.157,.382,.449,t*.313,t*.425);
   tube('anodized',[[tail-.213,.37,t*.241],[tail-.113,.273,t*.131],[tail-.067,.309,t*.044]],.019);
 }
 box('trim',tail-.358,tail-.056,.303,.451,-.071,.071);
 box('vane',tail-.061,tail-.046,.309,.403,-.051,.051);
 box('liner',tail-.046,tail-.045,.323,.389,-.034,.034);
 const plate=(z,y)=>[tail-.099,y,z];
 plaque('liner',rect(-.177,.177,.456,.621,.011),plate,R,'vane',.006);
 for(const w of [-1,1])for(const p of [.474,.604])ell('alloy',plate(.137*w,p),[.004,.005,.005],8,4);
 if(drw)for(let i=-1;i<=1;i++)plaque('brightRed',rect(i*.122-.033,i*.122+.033,.688,.713,.008),(z,y)=>[gate+.022,y,z],R,'trim',.004);
 // Reinforced receiver crossmember and safety chain loops.
 box('trim',tail-.265,tail-.172,.33,.438,-.536,.536);
 // Paired rolled exhaust tips, passenger side.
 for(const i of [0,1]){
   const x=tail-.682+i*.137;
   const a=[x-.16,.346,-.54],b=[x-.028,.331,-.891],p=[x,.309,-(drw?1.116:1.006)];
   tube('anodized',[a,b],.055,12);
   tube('chrome',[b,p],.058,22);
   const ring=seq(22,0,TAU).slice(0,-1).map(q=>[p[0]+.058*cos(q),p[1]+.058*sin(q),p[2]-.002]);
   face('liner',ring,Z(-1));tube('rim',ring,.004,5,true);
 }
 // Set the shell on the chassis. Preserve all projection coordinates
 // when transferring from the cab datum to the ground/bumper datum.
 let highest=0;
 for(const part of Object.values(meshes)){
   const p=part.positions;
   for(let j=1;j<p.length;j+=3)highest=max(highest,p[j]);
 }
 const lift=H-highest;
 for(const {positions:p,uv} of Object.values(meshes)){
   for(let i=0,j=0;i<p.length;i+=9,j+=6){
     const triangle=[[p[i],p[i+1],p[i+2]],[p[i+3],p[i+4],p[i+5]],[p[i+6],p[i+7],p[i+8]]];
     const [a,b,c]=triangle,normal=cross(minus(b,a),minus(c,a)).map(abs);
     const up=normal[1]>normal[0]&&normal[1]>normal[2];
     const side=!up&&normal[2]>normal[0];
     for(let u=0;u<3;u++){
       p[i+u*3]+=offset;p[i+u*3+1]+=lift;
       if(side||up)uv[j+2*u]+=offset/L;
       if(!up)uv[j+2*u+1]-=lift/H;
     }
   }
 }
 // Axles, differential housings, suspension packs and spare.
 box('liner',.237,L-.293,.586,.813,-.794,.794);
 box('trim',1.649,4.016,.502,.694,-.881,.881);
 for(const x of ax){
   ell('trim',[x,r-.022,0],[.162,.149,.172],16,8);
   tube('trim',[[x,r,-.864],[x,r,.864]],.054,14);
 }
 tube('vane',[[1.26,r+.091,0],[ax[1]-.076,r,0]],.053,13);
 tube('rubber',[[L-.792,.457,0],[L-.792,.695,0]],.371,28);
 for(const t of sides){
   box('trim',.205,L-.249,.442,.609,t*.469,t*.56);
   for(let i=0;i<3;i++)tube('anodized',seq(8,-.739+i*.054,.739-i*.054).map(u=>[ax[1]+u,r-.019+.246*u*u+.017*i,t*.592]),.014,5);
   for(const x of ax)tube('vane',[[x+.011,r,t*.689],[x+.164,r+.299,t*.616]],.039,7);
   for(const i of [0,1]){
     const z=(i?s.rearTrack:s.frontTrack)*.5;
     if(i&&drw){
       const gap=.1355;
       roadWheel(i,t,z-gap,true);roadWheel(i,t,z+gap,false);
     }else roadWheel(i,t,z,false);
   }
 }
 function roadWheel(i,t,z,inner){
   const x=ax[i],rr=s.rim,w=s.tw*.5,steps=inner?36:56;
   const pt=(a,b,d)=>[x+b*cos(a),r+b*sin(a),t*(z+d)];
   const circle=seq(steps,0,TAU);
   function lathe(k,r0,d0,r1,d1,n=steps){
     grid(k,n===steps?circle:seq(n,0,TAU),1,(a,v)=>pt(a,mix(r0,r1,v),mix(d0,d1,v)),a=>[cos(a)*(d1-d0),sin(a)*(d1-d0),t*(r0-r1)]);
   }
   const belt=[[0,-.72],[rr/r,-.87],[.788,-.973],[.9,-1],[.982,-.827],[1,-.676],[1,.676],[.982,.827],[.924,.971],[.862,1],[.754,.986],[rr/r,.887],[rr/r,.645]];
   grid('rubber',circle,belt.map((_,j)=>j),(a,j)=>pt(a,r*belt[j][0],w*belt[j][1]),(a,j)=>[cos(a),sin(a),t*(j<5?-.74:j>6?.74:0)]);
   for(const q of [-.412,0,.412])lathe('liner',r+.00032,q*w-.004,r+.00032,q*w+.004);
   for(let j=0;j<steps;j++){
     const a=TAU*j/steps;
     for(const sign of sides)face('tread',[pt(a,r*.999,w*.66*sign),pt(a+.058,r*.999,w*.66*sign),pt(a+.093,r*.95,w*.937*sign),pt(a+.026,r*.95,w*.937*sign)],[cos(a),sin(a),t*.52*sign]);
   }
   if(inner){lathe('trim',rr,w*.69,0,w*.69);return}
   for(const u of [.826,.868,.899])lathe('tread',r*u,w*1.004,r*u+.003,w*1.004);
   lathe('anodized',rr*1.045,w*.932,rr*1.013,w*.979);
   lathe(sport?'anodized':'cut',rr*1.013,w*.979,rr*.944,w);
   lathe('vane',rr*.944,w,rr*.927,w*.692);
   const bolts=platinum?10:8,cap=drw?.094:.071;
   if(drw){
     // Reversed outer rear discs and projecting front hubs. The
     // ventilation holes follow the steel or polished conical dish.
     const d=i?-.53*w:1.332*w;
     const plane=u=>mix(d,.856*w,clip((u-.53)/.395));
     const metal=platinum?'rim':'satin';
     lathe(metal,rr*.947,w*.968,rr*.912,plane(.912));
     lathe(metal,rr*.912,plane(.912),rr*.53,d);
     lathe('alloy',rr*.53,d,.0,d);
     lathe('vane',cap*1.23,d+.005,cap,d+.028,30);
     const holes=platinum?10:8;
     for(let j=0;j<holes;j++){
       const q=(j+.5)*TAU/holes;
       const vent=(n,height)=>seq(12,0,TAU).slice(0,-1).map(a=>{
         const v=.737+.115*sin(a)*n;
         return pt(q+.129*cos(a)*n,rr*v,plane(v)+height);
       });
       const outer=vent(1,.009),innerEdge=vent(.856,.003);
       strip(platinum?'chrome':'alloy',outer,innerEdge,Z(t),true);
       face('liner',innerEdge,Z(t));
     }
     const shiny=platinum?'cut':'alloy';
     lathe(shiny,cap*.717,d+.012,cap*.654,d+(i?.154:.068),28);
     lathe(metal,cap*.654,d+(i?.154:.068),cap*.471,d+(i?.165:.077),28);
     lathe(shiny,cap*.471,d+(i?.165:.077),0,d+(i?.165:.077),28);
     lugRing(d+.03,drw?.093:.069);
   }else{
     lathe('liner',rr*.939,w*.142,0,w*.142);
     lathe('rotor',rr*.76,w*.31,rr*.344,w*.34,40);
     lathe('trim',rr*.34,w*.45,0,w*.44,26);
     const finish=sport?'anodized':'cut';
     for(let j=0;j<8;j++){
       const a=(j+.5)*TAU/8;
       for(const sign of sides){
         const rows=[[.281,.17,.199,.921],[.415,.158,.129,.901],[.601,.119,.089,.949],[.918,sport?.207:.128,sport?.095:.116,1.026],[.978,sport?.204:.129,.097,1.018]];
         const p=rows.map(([b,q,u,h])=>[-1,-.748,.548,1].map(k=>pt(a+(q+u*k)*sign,rr*b,w*(h-(abs(k)>.9?.106:0)))));
         for(let n=1;n<p.length;n++)for(let m=1;m<4;m++)face(m===2?finish:m===3?'vane':sport?'trim':'satin',[p[n-1][m-1],p[n-1][m],p[n][m],p[n][m-1]],Z(t));
         const g=p.map(v=>v[1]);
         strip(sport?'alloy':'rim',g,g.map((v,k)=>blend(v,p[k][2],.221)),Z(t));
       }
     }
     lathe(finish,.094,w*.86,.076,w*.97,32);lathe('vane',.076,w*.97,.041,w*.995,32);
     lathe(finish,.041,w*.995,.034,w*1.124,26);lathe('trim',.034,w*1.124,0,w*1.132,26);lugRing(w*.965,.06);
   }
   function lugRing(d,dist){
     for(let j=0;j<bolts;j++){
       const a=j*TAU/bolts;
       tube('liner',[pt(a,dist,d-.013),pt(a,dist,d+.001)],.015,6);
       tube(platinum?'cut':'satin',[pt(a,dist,d),pt(a,dist,d+.018)],.0105,6);
     }
   }
 }
}

