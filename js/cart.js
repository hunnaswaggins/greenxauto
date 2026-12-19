/* Shared cart: standalone requested quantities + one synchronized build snapshot. */
window.GX_CART=(()=>{'use strict';
 const KEY='gx-cart-v1', DRAFT='gx-commerce-draft-v1', DRAFT3='gx-commerce-3d-v1';
 const catalog=()=>window.GX_CATALOG||[], product=id=>catalog().find(p=>p.id===id);
 const empty=()=>({version:1,standalone:{},build:null,requestId:(crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/[xy]/g,ch=>{const n=crypto.getRandomValues(new Uint8Array(1))[0]&15;return(ch==='x'?n:(n&3)|8).toString(16)}))});
 function read(){try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c?.version===1&&c.standalone&&typeof c.standalone==='object')return c}catch{}return empty()}
 function write(c){c.requestId=(crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/[xy]/g,ch=>{const n=crypto.getRandomValues(new Uint8Array(1))[0]&15;return(ch==='x'?n:(n&3)|8).toString(16)}));localStorage.setItem(KEY,JSON.stringify(c));window.dispatchEvent(new Event('gx-cart-change'));return c}
 function effective(c=read()){const lines=(c.build?.lines||[]).map(x=>({...x,source:'build',quantity:1,price:product(x.productId)?.price||0,...(product(x.productId)?.fixedSizeIn?{widthIn:product(x.productId).fixedSizeIn,heightIn:product(x.productId).fixedSizeIn,areaSqFt:product(x.productId).fixedSizeIn**2/144}: {})}));const used=new Map();for(const l of lines)used.set(l.productId,(used.get(l.productId)||0)+1);for(const [id,n] of Object.entries(c.standalone)){const p=product(id),qty=Math.max(0,Math.min(250,Number(n)||0)-(used.get(id)||0));if(p&&!p.legacy&&qty)lines.push({key:'extra:'+id,productId:id,name:p.name,category:p.category,asset:p.asset,source:'standalone',quantity:qty,price:p.price||0,...(p.fixedSizeIn?{widthIn:p.fixedSizeIn,heightIn:p.fixedSizeIn,areaSqFt:p.fixedSizeIn**2/144}:{}),estimatedValue:p.estimatedValue??null})}return lines}
 function add(id,n=1){const p=product(id);if(!p||p.legacy)throw Error('This product is no longer available.');const c=read();c.standalone[id]=Math.min(250,Math.max(c.standalone[id]||0,(c.build?.lines||[]).filter(l=>l.productId===id).length)+n);return write(c)}
 function setExtra(id,n){const c=read(),used=(c.build?.lines||[]).filter(l=>l.productId===id).length;const qty=Math.max(0,Math.min(250,Math.floor(Number(n)||0)));if(used+qty)c.standalone[id]=used+qty;else delete c.standalone[id];return write(c)}
 function setBuild(profile,lines){const c=read();c.build={profile,lines};return write(c)}
 function detach(){const c=read();c.build=null;return write(c)}
 const is3D=b=>b?.format==='gx3d-build';
 const mode=(c=read())=>!c.build?null:is3D(c.build.profile.build)?'3d':'2d';
 // A saved build's format determines its original data, never the main editor route.
 function editURL(c=read(),line=null){
   const args=new URLSearchParams({category:'my-cart',from:'cart'});
   if(line?.source==='build'&&line.layerId){args.set('layer',line.layerId);args.set('angle',line.view)}
   else if(line?.source==='standalone')args.set('place',line.productId);
   return window.GX_EDITOR.page+'?'+args
 }
 const draftKey=m=>m==='3d'?DRAFT3:DRAFT;
 function clear(){const m=mode();if(m)discardDraft(m);localStorage.removeItem(KEY);window.dispatchEvent(new Event('gx-cart-change'))}
 function saveDraft(state){try{localStorage.setItem(draftKey(is3D(state)?'3d':'2d'),JSON.stringify(state));return true}catch{return false}}
 function draft(m='2d'){try{return JSON.parse(localStorage.getItem(draftKey(m))||'null')}catch{return null}}
 function discardDraft(m=mode()){if(m)localStorage.removeItem(draftKey(m))}
 function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v}
 function comparable(d){
   if(!d)return null;
   const {view,...rest}=d;
   if(is3D(d)){delete rest.parked;rest.hatch=!!d.hatch;rest.trailer=!!d.trailer}
   return JSON.stringify(canonical(rest))
 }
 function dirty(c=read()){
   if(!c.build)return false;
   const d=draft(mode(c));
   return !!d&&comparable(d)!==comparable(c.build.profile.build)
 }
 function badge(){const count=effective().reduce((n,l)=>n+l.quantity,0);document.querySelectorAll('[data-cart-count]').forEach(x=>x.textContent=String(count))}
 window.addEventListener('gx-cart-change',badge);window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){badge();window.dispatchEvent(new Event('gx-cart-change'))}});document.addEventListener('DOMContentLoaded',badge);badge();
 return {read,write,effective,add,setExtra,setBuild,detach,clear,saveDraft,draft,dirty,discardDraft,product,badge,mode,is3D,editURL};
})();
