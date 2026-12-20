// Inside wheel(). All radial coordinates are relative to the bead seat.
// Fork angles, rear offset and milled faces are separate from tire size.
if(s.batch16){
 const jeep=key==='wrangler',dodge=key==='challenger',ford=key==='f150',civic=key==='civic';
 const count=s.wheels,bolts=pickup?6:5;
 const cap=jeep?.334:pickup?.296:.251;
 const finish=ford?'vane':exotic?'satin':dodge?'alloy':'anodized';
 const faceColor=ford?'anodized':jeep||key==='camry'||key==='silverado'?'cut':civic?'vane':finish;
 const ring=(k,a,h,b,j,steps=48)=>lathe(k,rr*a,f*h,rr*b,f*j,steps);
 const p=(a,b,c)=>pt(a,rr*b,f*c);
 ring('vane',1.027,.958,1.01,1.003);
 ring(finish,1.01,1.003,.954,1.009);
 ring('anodized',.954,1.009,.905,.856);
 ring('vane',.905,.856,.884,.62);
 for(let i=0;i<count;i++){
  const a=(i+.25)*TAU/count;
  for(const t of sides){
   const ridge=jeep?.325:ford?.158:dodge?.136:exotic?.197:key==='camry'?.235:.183;
   const w=jeep?.177:pickup?.117:dodge?.108:exotic?.067:.071;
   const v=key==='camry'?.071:exotic?.05:0;
   const blade=[[cap*.857,.25,.265,.935],[.402,.174,.18,.926],[.535,.123,.129,.947],[.787,ridge*.9,w*.944,.995],[.977,ridge,w,1.004]];
   let sections=blade.map(([b,q,d,h])=>[-1,-.72,.67,1].map(u=>p(a+t*(q+d*u)+v*(b-.27),b,h-(abs(u)>.9?.063:0))));
   for(let k=1;k<sections.length;k++){
    for(let j=1;j<4;j++)face(j===2?faceColor:j===1?'vane':finish,[sections[k-1][j-1],sections[k][j-1],sections[k][j],sections[k-1][j]],Z(sign));
   }
   if(ford){
     // Raised cut edges on the satin graphite spokes.
     const edge=sections.map(v=>plus(v[1],[0,0,sign*.001]));
     const inner=sections.map(v=>plus(blend(v[1],v[2],.26),[0,0,sign*.001]));
     strip('satin',edge,inner,Z(sign));
   }
   for(let j of [0,3]){
    const edge=sections.map(v=>v[j]);strip('vane',edge,edge.map(v=>plus(v,[0,0,-sign*.028])),null)
   }
  }
 }
 ring('anodized',cap,.939,cap*.919,.995,30);ring(finish,cap*.919,.995,0,1.013,30);
 for(let i=0;i<bolts;i++){
  const a=i*TAU/bolts;
  tube('liner',[p(a,cap*.7,1.001),p(a,cap*.7,1.019)],.013,8);
  tube('satin',[p(a,cap*.7,1.019),p(a,cap*.7,1.065)],.0085,6)
 }
 if(ford)ring('satin',.164,1.037,.124,1.06,28);
 ring('vane',.126,1.01,.115,1.052,22);ring('trim',.115,1.052,0,1.06,22);
 if(jeep){
  for(let i=0;i<48;i++){
   const a=i*TAU/48;
   for(let t of sides){
    const row=(b,c)=>[pt(b,rad*1.001,f*c*t),pt(b+.071,rad*1.001,f*c*t),pt(b+.079,rad*.974,f*(c+.235)*t),pt(b+.005,rad*.974,f*(c+.235)*t)];
    prism('tread',row(a,.65),[.009*cos(a),.009*sin(a)+.002,sign*t*.006]);
   }
  }
 }
 return
}
