// Exercise the built entry points in isolation. Run after node tools/build.cjs.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=file=>fs.readFileSync(path.join(__dirname,'../dist',file),'utf8');
function test(file,{ua='',touch=0,coarse=false,width=1366,clientMobile=false,mobile=true}){
 const html=source(file),scripts=[],redirects=[],domReady=[];
 const location={search:'?vehicle=f150&category=my-cart&place=example',hash:'#studio',replace:url=>redirects.push(url)};
 const document={
  addEventListener:(event,f)=>{if(event==='DOMContentLoaded')domReady.push(f)},
  documentElement:{classList:{add(){}}},
  createElement:tag=>({tag}),body:{appendChild(el){assert.equal(el.async,false);scripts.push(el.src)}},
  querySelectorAll:()=>[],getElementById:()=>({})
 };
 const context=vm.createContext({document,location,addEventListener(){},navigator:{userAgent:ua,maxTouchPoints:touch,userAgentData:{mobile:clientMobile}},
  matchMedia:media=>({matches:media.includes('pointer')?coarse:width<=767})});
 context.window=context;
 for(const m of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
   if(m[1])scripts.push(m[1]);else vm.runInContext(m[2],context)
 }
 assert.equal(context.GX_EDITOR.mobile,mobile,file+' '+ua);
 assert.equal(context.GX_EDITOR.page,mobile?'garage2d.html':'garage.html');
 const redirect=file==='garage3d.html'||(mobile&&file==='garage.html');
 assert.deepEqual(redirects,redirect?[context.GX_EDITOR.page+location.search+location.hash]:[]);
 if(redirect)assert.equal(scripts.length,0,'Redirect must not bootstrap any editor scripts');
 const three=scripts.filter(src=>/garage3d|gx3d/.test(src));
 if(!mobile&&file==='garage.html')assert.deepEqual(three.map(src=>src.split('?')[0]),['js/gx3d-model.js','js/gx3d-software.js','js/garage3d.js']);
 else assert.equal(three.length,0);
 for(const js of scripts)assert(source(js.split('?')[0]).length>0);
 return {document,domReady}
}
for(const device of [
 {ua:'iPhone Mobile Safari',width:932},{ua:'Android',width:1280},{ua:'iPad'},
 {ua:'Macintosh',touch:5,width:1366},{coarse:true},{clientMobile:true},{width:390},
 {ua:'Windows NT',mobile:false,touch:10},{ua:'Macintosh',mobile:false}
]){
 for(const file of ['garage.html','garage3d.html','garage2d.html'])test(file,device)
}
for(const file of ['index.html','category.html','product.html','about.html','gallery.html','cart.html','order-success.html','garage2d.html']){
 const {document,domReady}=test(file,{ua:'Android'});
 const html=source(file);
 const links=[...html.matchAll(/<a\b[^>]*href="(garage(?:3d)?\.html[^"]*)"/g)].map(m=>({
  href:m[1],getAttribute(){return this.href},setAttribute(_,v){this.href=v}
 }));
 document.querySelectorAll=selector=>selector.startsWith('a[')?links:[];
 for(const fn of domReady)fn();
 assert(links.length>0&&links.every(a=>a.href.startsWith('garage2d.html')),file);
}
console.log('PASS · Phone, tablet and desktop routing, direct URLs, query strings, static links and 3D script gating.');
