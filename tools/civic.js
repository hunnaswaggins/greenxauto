// 2023 FE Civic Sport sedan. Original badge-free geometry; metres from nose.
function civicSport(){
 const a=.51,b=L-.48,c=1.54,e=3.99;
 const S=spline([[a,.866],[.93,hw],[1.36,.879],[1.8,.869],[2.6,.871],[3.19,.884],[3.665,hw],[b,.868]]);
 const C=spline([[a,.82],[.94,.87],[c,.907],[2.3,.915],[3.05,.93],[3.665,.977],[e,.987],[b,.99]]);
 const E=spline([[a,.765],[.94,.797],[c,.79],[2.5,.788],[3.2,.79],[3.665,.79],[b,.766]]);
 const bottom=x=>.16+.045*smooth((a+.14-x)/.14)+.07*smooth((x-b+.23)/.23);
 const ar=r+.037,nearest=x=>abs(x-ax[0])<abs(x-ax[1])?ax[0]:ax[1];
 const arch=x=>r+sqrt(max(0,ar*ar-(x-nearest(x))**2));
 const side=(x,y,t,d=0)=>{const u=clip((y-bottom(x))/(C(x)-bottom(x))),dr=hypot(x-nearest(x),max(0,y-r))-ar;
  const crease=.27+.11*smooth((x-1.5)/1.9),z=S(x)-.055*(1-u)**3-.017*bell(y-.47,.15)+.009*bell(y-crease,.035)+.006*bell(y-C(x)+.10,.024)+.007*bell(dr,.045);
  return [x,y,t*(mix(min(z,hw),E(x),smooth((u-.81)/.19))+d)]};
 const arc=i=>seq(48,-PI/2,PI/2).map(v=>ax[i]+ar*sin(v));
 for(const t of sides){
  const n=Z(t),f=(x,y,d=0)=>side(x,y,t,d);
  const cuts=[a,ax[0]-ar,ax[0]+ar,ax[1]-ar,ax[1]+ar,b];
  for(let j=0;j<5;j++){const xs=j===1?arc(0):j===3?arc(1):seq(j===2?80:15,cuts[j],cuts[j+1]);
   grid('paint',xs,seq(34),(x,v)=>f(x,mix(j%2?arch(x):bottom(x),C(x),v)),n);
   if(!(j%2)){const p=xs.map(x=>f(x,bottom(x)));strip('paint',p,p.map(([x,y])=>[x,y,t*.65]),D)}
  }
  for(let i=0;i<2;i++){const p=[f(ax[i]-ar,bottom(ax[i]-ar)),...arc(i).map(x=>f(x,arch(x))),f(ax[i]+ar,bottom(ax[i]+ar))];const q=p.map(([x,y,z])=>[x,y,z-t*.018]);strip('paint',p,q,n);strip('liner',q,q.map(([x,y])=>[x,y,t*.60]),D);wheel(ax[i],t,r,s.track[i]/2,s.tw)}
  const sill=seq(42,ax[0]+ar,ax[1]-ar);grid('paint',sill,5,(x,v)=>f(x,.165+.064*v,.009+.013*sin(PI*v)),n);
  for(const pts of [[[1.52,.906],[1.40,.74],[1.37,.32],[1.46,.23],[2.54,.23]],[[2.54,.92],[2.54,.23],[3.21,.23],[3.37,.37],[3.47,.69],[3.56,.96]]])mappedLine('seam',pts,(x,y)=>f(x,min(y,C(x)-.003),.006),.0025,25);
  for(const x of [2.30,3.15]){const y=C(x)-.115;panel('seam',[[x-.07,y-.016],[x+.075,y-.016],[x+.08,y+.015],[x-.07,y+.015]],(x,y)=>f(x,y,.003),n,null,.002,.3);tube('paint',[f(x-.064,y,.012),f(x+.067,y,.012)],.012,8)}
  if(t<0) mappedLine('seam',[[3.99,.88],[4.12,.88],[4.13,.75],[3.99,.75]],(x,y)=>f(x,y,.004),.0025,9,true);
 }
 box('liner',a,b,.16,.22,-.64,.64);box('interior',1.55,3.8,.25,.82,-.69,.69);
 const hood=(x,v)=>[x-.07*(1-v*v)*smooth((x-1.2)/.34),C(x)+(.026+.011*bell(abs(v)-.66,.11))*(1-abs(v)**3),v*E(x)];
 grid('paint',seq(52,a,c),seq(44,-1,1),hood,Y);
 const deck=(x,v)=>[x+.06*(1-v*v)*smooth((b-x)/(b-e)),C(x)+.024*(1-abs(v)**3),v*E(x)];
 grid('paint',seq(30,e,b),seq(44,-1,1),deck,Y);
 const Rf=spline([[c,C(c)],[1.78,1.10],[2.02,1.265],[2.23,1.343],[2.51,1.378],[2.78,1.38],[3.02,1.355],[3.27,1.30],[3.52,1.20],[3.76,1.075],[e,C(e)]]);
 const rail=(x,y)=>E(x)-.31*(y-C(x))-.13*(y-C(x))**2;
 const roof=(x,v)=>[x+(-.07*(1-smooth((x-c)/.7))+.06*smooth((x-3.25)/(e-3.25)))*(1-v*v),Rf(x)+.035*(1-abs(v)**3),v*rail(x,Rf(x))];
 for(const [l,h,k] of [[c,2.23,'glass'],[2.23,3.23,'paint'],[3.23,e,'glass']]){grid(k,seq(40,l,h),seq(36,k==='glass'?-.9:-1,k==='glass'?.9:1),roof,Y);if(k==='glass')for(const t of sides)grid('paint',seq(32,l,h),seq(5,t*.9,t),roof,Y)}
 for(const t of sides){const n=Z(t),pane=(x,y,d=0)=>[x,y,t*(rail(x,y)+d)];
  const stations=[c,1.78,2.53,3.33,3.74,e];
  for(let j=0;j<stations.length-1;j++){const l=stations[j],h=stations[j+1],map=(x,v)=>pane(x,mix(C(x),Rf(x),v));grid(j>0&&j<4?'trim':'paint',seq(28,l,h),seq(14),map,n);if(j>0&&j<4){const x0=l+.025,x1=h-.028;grid('trim',seq(25,x0,x1),seq(12,.055,.93),(x,v)=>pane(x,mix(C(x),Rf(x),v),.002),n);grid('glass',seq(25,x0+.018,x1-.018),seq(12,.11,.865),(x,v)=>pane(x,mix(C(x),Rf(x),v),.004),n)}}
  tube('trim',seq(50,1.75,3.75).map(x=>pane(x,C(x)+.017,.007)),.006,6);
  tube('trim',[[1.82,.925,t*.77],[1.83,.965,t*.92]],.027,8);ell('trim',[1.84,.985,t*.958],[.117,.056,.105],20,10);ell('optic',[1.936,.987,t*.96],[.012,.043,.079],16,8);
  tube('seam',seq(36,a,c).map(x=>plus(hood(x,t*.87),[0,.002,0])),.0024,6);tube('seam',seq(26,e,b).map(x=>plus(deck(x,t*.88),[0,.002,0])),.0024,6);
 }
 cabinSeats(2.35,.46,.39,.92);cabinSeats(3.25,.48,.39,.84);box('interior',1.58,1.9,.77,.92,-.69,.69);tube('trim',seq(30,0,TAU).map(u=>[1.99+.04*sin(u),.93+.15*sin(u),.4+.15*cos(u)]),.016,8);
 // Fascia maps follow the bumper curvature, rather than flat decals.
 for(const front of [true,false]){const x=front?a:b,d=front?-1:1,n=[d,0,0];
  const cap=(u,v,o=0)=>{const q=abs(u),y=mix(bottom(x),C(x),v),p=side(x,y,u<0?-1:1);const z=p[2]*q;const sweep=(front?a:L-b)*q**3,roll=(1-q**4)*(front?.04*bell(v-.05,.17)+.023*bell(v-.98,.13):.03*bell(v-.04,.18));return [front?sweep+roll-o:L-sweep-roll+o,y,z]};
  grid('paint',seq(64,-1,1),seq(38),(u,v)=>cap(u,v),n);
  const rim=seq(64,-1,1);strip('paint',rim.map(u=>cap(u,1)),rim.map(u=>front?hood(a,u):deck(b,u)),Y);
  for(const t of sides){const f=(u,v,o=.006)=>cap(t*u,v,o),P=(k,pts,o=.006)=>panel(k,pts,(u,v)=>f(u,v,o),n,null,.002,.09,4),T=(k,pts,r=.003,o=.011)=>mappedLine(k,pts,(u,v)=>f(u,v,o),r,10);
   if(front){P('liner',[[0,.80],[.49,.80],[.52,.96],[0,.95]]);P('matrix',[[.46,.80],[.61,.78],[1,.86],[1,.96],[.57,.94],[.46,.91]],.01);T('led',[[.49,.91],[.65,.91],[.94,.94]],.005);for(let j=0;j<3;j++){const u=.61+j*.095;P('optic',[[u-.035,.83],[u+.035,.83],[u+.035,.90],[u-.035,.90]],.013)}T('amber',[[.94,.86],[.97,.92]],.006);
    P('liner',[[0,.14],[.69,.14],[.62,.48],[.50,.56],[0,.56]]);for(let j=0;j<8;j++){const v=.17+j*.049;T('trim',[[0,v],[.64-.12*j/7,v]],.004,.009)}
    P('trim',[[.73,.22],[.93,.24],[.92,.53],[.76,.47],[.68,.33]]);T('vane',[[.75,.29],[.89,.29],[.88,.44]],.007);
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){const u=.045+j*.088,v=.825+k*.039;T('trim',[[u-.035,v],[u,v+.018],[u+.035,v]],.003,.009)}
   }else{P('tail',[[.30,.83],[.63,.91],[.98,.94],[.98,.77],[.82,.72],[.66,.77],[.32,.77]],.009);P('matrix',[[.36,.79],[.67,.83],[.94,.87],[.94,.80],[.81,.77],[.65,.80]],.012);T('brightRed',[[.32,.83],[.67,.89],[.95,.92],[.95,.79],[.83,.75],[.70,.78]],.006,.016);T('cut',[[.44,.80],[.69,.84],[.86,.85]],.004,.016);T('seam',[[.70,.97],[.69,.68],[.57,.58],[0,.58]],.0028,.006);P('trim',[[0,.02],[.96,.02],[.84,.16],[0,.19]]);T('reflector',[[.70,.27],[.89,.27]],.008);}
  }
  if(!front){panel('trim',[[-.19,.59],[.19,.59],[.19,.74],[-.19,.74]],(u,v)=>cap(u,v,.008),n,null,.003,.12);tube('chrome',[[L-.23,.23,-.66],[L-.065,.23,-.66]],.039,24);tube('liner',[[L-.065,.23,-.66],[L-.061,.23,-.66]],.032,24)}
 }
 // Small wraparound lamp extensions along the fender and rear quarter.
 for(const t of sides){const f=(x,y)=>side(x,y,t,.008);panel('matrix',[[a,.74],[a+.12,.775],[a+.17,.795],[a,.80]],f,Z(t),null,.002,.12);panel('tail',[[b-.27,.92],[b,.95],[b,.80],[b-.16,.84]],f,Z(t),null,.002,.12);mappedLine('brightRed',[[b-.24,.92],[b,.94]],(x,y)=>side(x,y,t,.009),.005,12)}
 // Normalize only the bumper extremities and roof crown to nominal dimensions.
 let lo=0,hi=0,top=0;for(const m of Object.values(meshes))for(let i=0;i<m.positions.length;i+=3){lo=min(lo,m.positions[i]);hi=max(hi,m.positions[i]);top=max(top,m.positions[i+1])}
 const left=ax[0]-L/2-ar,right=ax[1]-L/2+ar;
 for(const m of Object.values(meshes))for(let i=0,j=0;i<m.positions.length;i+=3,j+=2){const x=m.positions[i],y=m.positions[i+1],dx=x<left?(left+L/2)/(left-lo):x>right?(L/2-right)/(hi-right):1,dy=y>H-.15?.15/(top-H+.15):1;
 if(x<left)m.positions[i]=left+(x-left)*dx;if(x>right)m.positions[i]=right+(x-right)*dx;if(y>H-.15)m.positions[i+1]=H+(y-top)*dy;
 if(dx!==1||dy!==1){const n=unit([m.normals[i]/dx,m.normals[i+1]/dy,m.normals[i+2]]);m.normals.splice(i,3,...n);if(abs(m.uv[j]-(.5+x/L))<1e-6)m.uv[j]=.5+m.positions[i]/L;if(abs(m.uv[j+1]-(1-y/H))<1e-6)m.uv[j+1]=1-m.positions[i+1]/H}
 }
}
