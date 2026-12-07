/* Shared cart: standalone requested quantities + one synchronized build snapshot. */
window.GX_CART=(()=>{'use strict';
 const KEY='gx-cart-v1', DRAFT='gx-commerce-draft-v1';
 const catalog=()=>window.GX_CATALOG||[], product=id=>catalog().find(p=>p.id===id);
 const empty=()=>({version:1,standalone:{},build:null,requestId:crypto.randomUUID()});
 function read(){try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c?.version===1&&c.standalone&&typeof c.standalone==='object')return c}catch{}return empty()}
 function write(c){c.requestId=crypto.randomUUID();localStorage.setItem(KEY,JSON.stringify(c));window.dispatchEvent(new Event('gx-cart-change'));return c}
 function effective(c=read()){const lines=(c.build?.lines||[]).map(x=>({...x,source:'build',quantity:1,price:product(x.productId)?.price||0,...(product(x.productId)?.fixedSizeIn?{widthIn:product(x.productId).fixedSizeIn,heightIn:product(x.productId).fixedSizeIn,areaSqFt:product(x.productId).fixedSizeIn**2/144}: {})}));const used=new Map();for(const l of lines)used.set(l.productId,(used.get(l.productId)||0)+1);for(const [id,n] of Object.entries(c.standalone)){const p=product(id),qty=Math.max(0,Math.min(250,Number(n)||0)-(used.get(id)||0));if(p&&!p.legacy&&qty)lines.push({key:'extra:'+id,productId:id,name:p.name,category:p.category,asset:p.asset,source:'standalone',quantity:qty,price:p.price||0,...(p.fixedSizeIn?{widthIn:p.fixedSizeIn,heightIn:p.fixedSizeIn,areaSqFt:p.fixedSizeIn**2/144}:{}),estimatedValue:p.estimatedValue??null})}return lines}
 function add(id,n=1){const p=product(id);if(!p||p.legacy)throw Error('This product is no longer available.');const c=read();c.standalone[id]=Math.min(250,Math.max(c.standalone[id]||0,(c.build?.lines||[]).filter(l=>l.productId===id).length)+n);return write(c)}
 function setExtra(id,n){const c=read(),used=(c.build?.lines||[]).filter(l=>l.productId===id).length;const qty=Math.max(0,Math.min(250,Math.floor(Number(n)||0)));if(used+qty)c.standalone[id]=used+qty;else delete c.standalone[id];return write(c)}
 function setBuild(profile,lines){const c=read();c.build={profile,lines};return write(c)}
 function detach(){const c=read();c.build=null;return write(c)}
 function clear(){localStorage.removeItem(KEY);localStorage.removeItem(DRAFT);window.dispatchEvent(new Event('gx-cart-change'))}
 function saveDraft(state){try{localStorage.setItem(DRAFT,JSON.stringify(state))}catch{} }
 function draft(){try{return JSON.parse(localStorage.getItem(DRAFT)||'null')}catch{return null}}
 function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v}function comparable(d){if(!d)return null;const {view,...rest}=d;return JSON.stringify(canonical(rest))}function dirty(c=read()){const d=draft();return !!d&&(Object.values(d.layouts||{}).some(a=>a.length)||!!c.build)&&comparable(d)!==comparable(c.build?.profile?.build||null)}
 function discardDraft(){localStorage.removeItem(DRAFT)}
 function badge(){const count=effective().reduce((n,l)=>n+l.quantity,0);document.querySelectorAll('[data-cart-count]').forEach(x=>x.textContent=String(count))}
 window.addEventListener('gx-cart-change',badge);window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){badge();window.dispatchEvent(new Event('gx-cart-change'))}});document.addEventListener('DOMContentLoaded',badge);badge();
 return {read,write,effective,add,setExtra,setBuild,detach,clear,saveDraft,draft,dirty,discardDraft,product,badge};
})();
