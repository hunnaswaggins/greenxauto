/* Zero-dependency static build + bulk decal discovery. Run: node tools/build.cjs */
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const source=fs.readFileSync(path.join(root,'js/catalog.js'),'utf8');const base=JSON.parse(source.slice(source.indexOf('window.GX_CATALOG = ')+20).trim().replace(/;$/,''));
const products=[];const ids=new Set();const supported=/\.(svg|png|webp|jpe?g)$/i;
function add(p){if(ids.has(p.id))throw Error('Duplicate product ID: '+p.id);ids.add(p.id);products.push(p)}
for(const example of base){add(example);if(example.legacy||example.category==='Combos')continue;const dir=path.dirname(example.asset),abs=path.join(root,dir);for(const entry of fs.readdirSync(abs,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){if(!entry.isFile()||!supported.test(entry.name)||entry.name==='example.svg')continue;const stem=entry.name.replace(supported,'');const name=stem.replace(/[-_]+/g,' ').trim();const slug=stem.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!slug)throw Error('Name the design with letters or digits: '+entry.name);const metaPath=path.join(abs,stem+'.json');const meta=fs.existsSync(metaPath)?JSON.parse(fs.readFileSync(metaPath,'utf8')):{};const physical=meta.physicalProduct===true;const price=physical?meta.price:0;const fixedSizeIn=physical?meta.fixedSizeIn:null;if(physical&&(!Number.isFinite(price)||price<=0||!Number.isInteger(price*100)||!Number.isFinite(fixedSizeIn)||fixedSizeIn<=0||fixedSizeIn>120))throw Error('Invalid physical product metadata for '+entry.name);const estimatedValue=physical?price:(meta.estimatedValue??meta.price??null);if(estimatedValue!==null&&(typeof estimatedValue!=='number'||!Number.isFinite(estimatedValue)||estimatedValue<0))throw Error('Invalid estimated value for '+entry.name);add({...example,id:example.id+'-'+slug,name:typeof meta.name==='string'?meta.name:name,price,physicalProduct:physical,fixedSizeIn,placeholder:false,description:typeof meta.description==='string'?meta.description:'Explore this design in Simulated Build. Physical product specifications and ordering are not available yet.',estimatedValue,asset:dir+'/'+entry.name,tintable:meta.tintable===true,demo:!physical,preferredView:['left','right','front','rear','top'].includes(meta.preferredView)?meta.preferredView:example.preferredView})}}
for(const p of products)if(p.placeholder&&products.some(x=>x.collection===p.collection&&x.category===p.category&&x.physicalProduct))p.legacy=true;
fs.rmSync(dist,{recursive:true,force:true});function copy(rel){const target=path.join(dist,rel);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,rel),target)}
for(const f of ['favicon.ico','order-success.html','js/order-success.js','css/receipt.css','css/nav-polish.css','cart.html','orders-admin.html','css/cart.css','js/cart.js','js/cart-page.js','js/orders-admin.js','index.html','gallery.html','about.html','brand/home.css','brand/muscify-hero.webp','brand/decals.webp','brand/builder.webp','brand/studio3d.png','brand/tint.webp','brand/performance.webp','brand/sound.webp','garage.html','garage2d.html','category.html','product.html','css/garage.css','css/store.css','js/store.js','js/vehicles.js','js/vehicle-picker.js','js/garage.js'])copy(f);for(const f of ['garage3d.html','css/garage3d.css','js/garage3d.js','js/gx3d-model.js','js/gx3d-software.js'])copy(f);for(const p of products){
  copy(p.asset);
  const thumb='brand/designs/'+p.id+'.webp';
  if(fs.existsSync(path.join(root,thumb))){copy(thumb);p.thumb=thumb}
}for(const v of ['sedan','sedan-two-door','suv','truck','minivan','cargo-van','wagon','convertible'])for(const angle of ['left','right','front','rear','top']){copy('vehicles/'+v+'/'+angle+'.png');copy('vehicles/'+v+'/'+angle+'-mask.png');}// Discover dedicated vehicle generations from nested folders, and publish one shared lookup.
const genericIds=['sedan','sedan-two-door','suv','truck','minivan','cargo-van','wagon','convertible'];
const angles=['left','right','front','rear','top'];
const models=JSON.parse(fs.readFileSync(path.join(root,'data/vehicle-library.json'),'utf8'));
const modelIds=new Set();const templates=[];const templateIds=new Set();
for(const m of models){if(!m.id||!m.make||!m.model||!genericIds.includes(m.body)||modelIds.has(m.id))throw Error('Invalid or duplicate vehicle nameplate: '+m.id);modelIds.add(m.id);}
function discoverVehicles(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){if(!entry.isDirectory())continue;const folder=path.join(dir,entry.name),metadata=path.join(folder,'vehicle.json');if(fs.existsSync(metadata)){const m=JSON.parse(fs.readFileSync(metadata,'utf8'));const rel=path.relative(root,folder).split(path.sep).join('/');if(m.id!==rel.slice('vehicles/'.length)||templateIds.has(m.id)||!genericIds.includes(m.body)||!m.make||!m.model||!m.generation||!Number.isFinite(m.lengthIn)||m.lengthIn<=0||!Number.isFinite(m.widthIn)||m.widthIn<=0||!angles.every(a=>Number.isFinite(m.spanPx?.[a])&&m.spanPx[a]>0))throw Error('Invalid vehicle metadata: '+rel);const modelId=m.id.split('/').slice(0,2).join('/');if(!modelIds.has(modelId)){models.push({id:modelId,make:m.make,model:m.model,body:m.body});modelIds.add(modelId);}else {const existing=models.find(x=>x.id===modelId);if(existing.make!==m.make||existing.model!==m.model)throw Error('Model metadata mismatch: '+rel);}
for(const a of angles){copy(rel+'/'+a+'.png');copy(rel+'/'+a+'-mask.png');}templates.push({...m,modelId,path:rel});templateIds.add(m.id);}else discoverVehicles(folder);}}
discoverVehicles(path.join(root,'vehicles'));
models.sort((a,b)=>a.make.localeCompare(b.make)||a.model.localeCompare(b.model));templates.sort((a,b)=>a.id.localeCompare(b.id));
fs.writeFileSync(path.join(dist,'js/vehicle-library.js'),'window.GX_VEHICLE_DATA = '+JSON.stringify({models,templates})+';\n');
console.log(models.length+' named vehicles, '+templates.length+' Classic 2D generations.');
fs.writeFileSync(path.join(dist,'js/catalog.js'),'window.GX_CATALOG = '+JSON.stringify(products,null,2)+';\n');console.log('GreenXAuto static site built: '+products.filter(p=>!p.legacy).length+' browsable designs, '+products.filter(p=>p.legacy).length+' legacy assets for saved builds; public assets only.');

// Apply one mobile policy to every storefront entry point. Inline the decision
// before the page loads its editor so direct links work without a second fetch.
const editorMode=fs.readFileSync(path.join(root,'js/builder-mode.js'),'utf8');
const modeTag='<script>'+editorMode+'</script><style>html.gx-mobile [data-desktop-only],#edit-attached[hidden]{display:none!important}</style>';
// Shared site icon. Modify only the published HTML, leaving source pages intact.
for(const file of ['index.html','gallery.html','about.html','garage.html','garage3d.html','garage2d.html','category.html','product.html','cart.html','orders-admin.html','order-success.html']) {
  const target=path.join(dist,file);
  let html=fs.readFileSync(target,'utf8');
  if(file!=='orders-admin.html'){
    if(!html.includes('</title>'))throw Error('Missing title in '+file);
    html=html.replace('</title>',()=>'</title>'+modeTag);
    html=html.replace(/(src="js\/(?:cart|cart-page|store|garage|vehicle-library)\.js)(?:\?v=[^"]*)?"/g,'$1?v=r161"');
  }
  html=html.replaceAll('vehicle-library.js?v=r161','vehicle-library.js?v=r1921');
  html=html.replace(/<link\b[^>]*\brel\s*=\s*["'](?:shortcut icon|icon)["'][^>]*>/gi,'');
  if(!/<\/head>/i.test(html))throw Error('Missing head in '+file);
  html=html.replace(/<\/head>/i,'<link rel="icon" type="image/x-icon" href="/favicon.ico?v=2"><link rel="stylesheet" href="css/nav-polish.css?v=1"></head>');
  // Enhance only header links; keep all original destinations and cart-count hooks.
  const spark='<svg class="gx-spark" aria-hidden="true" viewBox="0 0 12 12"><path fill="currentColor" d="M6 0 7.5 4.5 12 6 7.5 7.5 6 12 4.5 7.5 0 6 4.5 4.5Z"/></svg>';
  const car='<svg class="gx-nav-icon" aria-hidden="true" viewBox="0 0 40 24"><path d="M3 16v-4l4-2 5-5h15l6 5 4 2v5h-5m-18 0h12M7 17H3m9-7 3-3h10l4 3H12Z"/><circle cx="10" cy="17" r="3.5"/><circle cx="29" cy="17" r="3.5"/><path d="M2 20h36" opacity=".35"/></svg>';
  const basket='<svg class="gx-nav-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m2 3 3 1 3 12h11l3-9H6m3 4h10m-6-4v8m4-8-1 8"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>';
  function navClass(attrs,cls){return /\bclass="[^"]*"/.test(attrs)?attrs.replace(/\bclass="([^"]*)"/,'class="$1 '+cls+'"'):attrs+' class="'+cls+'"';}
  html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi,head=>head.replace(/<a\b([^>]*?)>([\s\S]*?)<\/a>/gi,(whole,attrs,body)=>{
    if(/\bhref="index\.html#catalog"/.test(attrs))return '<a'+navClass(attrs,'gx-nav-catalog')+'>'+spark+'<span>Catalog</span>'+spark+'</a>';
    if(/\bhref="garage\.html(?:\?[^"]*)?"/.test(attrs))return '<a'+navClass(attrs,'gx-nav-build')+'><span>Simulated Build</span>'+car+'</a>';
    if(/\bhref="cart\.html"/.test(attrs))return '<a'+navClass(attrs,'gx-nav-cart')+'>'+basket+'<span class="gx-cart-text" style="display:inline;background:none;color:inherit;min-width:0;height:auto;padding:0;font-size:inherit">Cart</span>'+(body.match(/<span\b[^>]*data-cart-count[^>]*>[\s\S]*?<\/span>/i)?.[0]||'<span data-cart-count>0</span>')+'</a>';
    return whole;
  }));
  fs.writeFileSync(target,html);
}

// Private canonical catalog for server validation; not in public dist.
fs.mkdirSync(path.join(root,"server"),{recursive:true});fs.writeFileSync(path.join(root,"server/catalog.generated.mjs"),"export default "+JSON.stringify(products)+";\n");
// The Worker only needs the public model identifiers and the names of valid configurations.
const road=require('./road-cars.cjs');
const gx3=road.sourceModels();
const offered={};
for(const spec of gx3.specifications){
  for(const variant of ['',...(spec.body==='wagon'?['hatch']:spec.body==='semi'?['trailer']:spec.wideKit?['widebody']:[])]){
    const cfg=gx3.resolveSpec(spec,variant?{[variant]:true}:{});
    offered[spec.id+':'+variant]={name:cfg.name,body:spec.body,key:spec.key,make:spec.make,hood:[cfg.hood[0]/cfg.length+.5,cfg.hood[1]/cfg.width+.5]};
  }
}
fs.writeFileSync(path.join(root,'server/models.generated.mjs'),'export default '+JSON.stringify({offered,models:Object.fromEntries(models.map(m=>[m.id,[m.make+' '+m.model,m.body]]))})+';\n');

// Split the precomputed meshes at build time. The standalone source retains all data.
const modelFile=path.join(dist,'js/gx3d-model.js');
let runtime=fs.readFileSync(modelFile,'utf8');
const fetchers=[];
for(const [variable,ref] of [['bakedModel3','model3-original'],['highlandPayload','model3-highland'],['truckPayload','cybertruck']]){
  const spec=gx3.specifications.find(s=>s.oemReference===ref);
  const start=runtime.indexOf('const '+variable+'='),end=runtime.indexOf('\n',start);
  if(!spec||start<0||end<0)throw Error('Missing 3D payload '+ref);
  const json=runtime.slice(start+('const '+variable+'=').length,end).trim().replace(/;$/,'');
  JSON.parse(json);
  const file='js/'+ref+'.r13.json';
  fs.writeFileSync(path.join(dist,file),json);
  runtime=runtime.slice(0,start)+'let '+variable+';'+runtime.slice(end);
  fetchers.push(JSON.stringify(spec.id)+':{url:'+JSON.stringify(file)+',ready:()=>!!'+variable+',save:x=>{'+variable+'=x}}');
}

// Preserve the inexpensive shared geometry routines. Ship just the initial
// sedan's shape. The other procedural cars receive their profile on demand.
const profiles=gx3.specifications.filter(s=>!s.batch16&&!['model3-original','model3-highland','cybertruck'].includes(s.oemReference));
const lite=s=>{
  if(s.batch16){const {id,key,make,body,name,generation,branding,length,width,height,wheelbase,hood,hoodDepth,studio,batch16,edit,wideKit}=s;
    return {id,key,make,body,name,generation,branding,length,width,height,wheelbase,hood,hoodDepth,studio,batch16,edit,wideKit}}
  if(s.key==='sedan')return s;
  const {id,key,name,body,make,branding,length,width,height,wheelbase,hood,hoodDepth,semi,generation,signature,studio}=s;
  return {id,key,name,body,make,branding,length,width,height,wheelbase,hood,hoodDepth,semi,generation,signature,studio};
};
runtime=road.extend(runtime,lite);
for(const s of [...profiles,...road.definitions]){
  if(s.key==='sedan')continue;
  const file='js/profile-'+s.key+(s.key==='civic'?'.r193.json':s.key==='camry'?'.r1921.json':s.wideKit?'.r18.json':s.s650?'.r171.json':s.superDuty?'.r17.json':s.key==='f150'?'.r162.json':s.batch16?'.r16.json':'.r13.json'),id=JSON.stringify(s.id);
  const record={spec:s};
  if(s.body==='wagon')record.hatch=gx3.resolveSpec(s,{hatch:true});
  fs.writeFileSync(path.join(dist,file),JSON.stringify(record));
  fetchers.push(id+':{url:'+JSON.stringify(file)+',ready:()=>loaded.has('+id+'),save:x=>{if(x?.spec?.id!=='+id+')throw Error("Wrong vehicle");Object.assign(registry.get('+id+'),x.spec);if(x.hatch)Object.assign(fleet.variant(registry.get('+id+'),{hatch:true}),x.hatch);loaded.add('+id+')}}');
}
const a=runtime.indexOf('const signature=['),b=runtime.indexOf('function variant(spec,opt');
if(a<0||b<a)throw Error('Missing body generator');
const hatch=gx3.resolveSpec(profiles.find(s=>s.body==='wagon'),{hatch:true});
runtime=runtime.slice(0,a)+'const signature='+JSON.stringify(profiles.filter(s=>s.signature).map(lite))+
  ',specs='+JSON.stringify(profiles.filter(s=>!s.signature).map(lite))+
  ',hatch='+JSON.stringify({...lite(hatch),hatch:true})+';\n'+runtime.slice(b);
const loader='const loaded=new Set(),pending=new Map(),chunks={'+fetchers.join(',')+'};\n'+
String.raw`function needsMesh(id){return Object.hasOwn(chunks,id)&&!chunks[id].ready()}
async function loadMesh(id){
  if(!needsMesh(id))return;
  if(pending.has(id))return pending.get(id);
  const c=chunks[id],controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
  const request=(async()=>{
    const packed=document.getElementById('data-'+c.url);
    let data;
    if(packed)data=JSON.parse(packed.textContent);
    else{
      const r=await fetch(c.url,{signal:controller.signal});
      if(!r.ok)throw Error('Model unavailable');
      data=await r.json();
    }
    if(!data?.spec&&!(data?.mesh||data)?.paint?.v)throw Error('Invalid geometry');
    c.save(data)
  })();
  pending.set(id,request);
  try{await request}finally{clearTimeout(timer);pending.delete(id)}
}
`;
runtime=runtime.replace('const api={createSedan,',loader+'const api={needsMesh,loadMesh,createSedan,');
fs.writeFileSync(modelFile,runtime);
const variants=JSON.parse(fs.readFileSync(path.join(root,'data/vehicle-variants.json'),'utf8'));
for(const [key,versions] of Object.entries(variants)){
  if(!models.some(m=>m.id===key)||!versions.length||versions.some(v=>!gx3.specifications.some(s=>s.id===v.id&&s.make)))throw Error('Missing vehicle mapping '+key)
}
// Resolve shared vehicle links with just the Classic directory, no 3D runtime.
const classicLinks={};
for(const spec of gx3.specifications){
  const parent=Object.keys(variants).find(k=>variants[k].some(v=>v.id===spec.id));
  const classic=parent&&(variants[parent].find(v=>v.id===spec.id).classic||templates.find(t=>t.modelId===parent)?.id);
  const choice=classic||parent||(genericIds.includes(spec.body)?'generic/'+spec.body:null);
  if(!choice)continue;
  for(const key of [spec.key,spec.id,parent])if(key&&!classicLinks[key])classicLinks[key]=choice;
}
Object.assign(classicLinks,{original:classicLinks['tesla-model3-2017-2023-v1'],highland:classicLinks['tesla-model3-2024-highland-v1'],cybertruck:classicLinks['tesla/cybertruck']});
for(const key of ['x','y','s'])classicLinks[key]=classicLinks['model'+key]=classicLinks['model-'+key];
fs.writeFileSync(path.join(dist,'js/vehicle-library.js'),'window.GX_VEHICLE_DATA = '+JSON.stringify({models,templates,variants,classicLinks,classicFrames:JSON.parse(fs.readFileSync(path.join(root,'data/classic-frames.json'),'utf8'))})+';\n');
console.log(gx3.specifications.filter(x=>x.make).length+' dedicated 3D versions.');
console.log('Initial model script '+Math.round(runtime.length/1024)+' KiB. Sedan only. '+fetchers.length+' vehicle files available on demand.');

