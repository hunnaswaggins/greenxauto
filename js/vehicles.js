/* Supplied GreenX vehicle templates. All use a shared 1600px reference frame. */
window.GX_VEHICLES=(()=>{
 const labels={"sedan": "Sedan (4-door)", "sedan-two-door": "Sedan (2-door)", "suv": "SUV", "truck": "Pickup truck", "minivan": "Minivan", "cargo-van": "Cargo van", "wagon": "Wagon", "convertible": "Convertible"};
 const sources=Object.fromEntries(Object.keys(labels).map(type=>[type,Object.fromEntries(['left','right','front','rear','top'].map(v=>[v,`vehicles/${type}/${v}.png`]))]));
 const images=new Map(),painted=new Map();
 const maskSource=(type,view)=>sources[type]?.[view]?.replace(/\.png$/,'-mask.png');
 function getImage(src,onload,onerror){let im=images.get(src);if(!im){im=new Image();images.set(src,im);if(onload)im.addEventListener('load',onload,{once:true});if(onerror)im.addEventListener('error',onerror,{once:true});im.src=src;}return im;}
 function transform(ctx,view,image){ctx.save();ctx.translate(500,300);if(view==='top')ctx.rotate(-Math.PI/2);ctx.drawImage(image,-450,-450,900,900);ctx.restore();}
 function clip(ctx,type,view,onload,onerror){const src=maskSource(type,view);if(!src)return false;const im=getImage(src,onload,onerror);if(!im.complete||!im.naturalWidth)return false;ctx.save();ctx.globalCompositeOperation='destination-in';transform(ctx,view,im);ctx.restore();return true;}
 async function ready(type,view){const src=sources[type]?.[view],mask=maskSource(type,view);if(!src||!mask)throw Error('Invalid vehicle view');await Promise.all([getImage(src).decode(),getImage(mask).decode()]);}

 function draw(ctx,type,view,paint,onload,onerror){
  const src=sources[type]?.[view];if(!src)return false;
  const im=getImage(src,onload,onerror);
  if(!im.complete||!im.naturalWidth)return false;
  const key=src+'|'+paint;let c=painted.get(key);
  if(!c){c=document.createElement('canvas');c.width=900;c.height=900;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,900,900);
   const rgb=paint.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16));const p=g.getImageData(0,0,900,900),d=p.data;
   for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],gg=d[i+1],b=d[i+2],lo=Math.min(r,gg,b),hi=Math.max(r,gg,b);const w=Math.max(0,Math.min(1,(lo-235)/14))*Math.max(0,Math.min(1,(9-(hi-lo))/5));if(!w)continue;const shade=(r+gg+b)/3/251;for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*(1-w)+Math.min(255,rgb[k]*shade)*w);}
   g.putImageData(p,0,0);if(painted.size>=12)painted.delete(painted.keys().next().value);painted.set(key,c);
  }
  transform(ctx,view,c);return true;
 }
 return {draw,clip,ready,labels,sources};
})();
