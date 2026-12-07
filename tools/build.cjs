/* Zero-dependency static build + bulk decal discovery. Run: node tools/build.cjs */
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const source=fs.readFileSync(path.join(root,'js/catalog.js'),'utf8');const base=JSON.parse(source.slice(source.indexOf('window.GX_CATALOG = ')+20).trim().replace(/;$/,''));
const products=[];const ids=new Set();const supported=/\.(svg|png|webp|jpe?g)$/i;
function add(p){if(ids.has(p.id))throw Error('Duplicate product ID: '+p.id);ids.add(p.id);products.push(p)}
for(const example of base){add(example);if(example.legacy||example.category==='Combos')continue;const dir=path.dirname(example.asset),abs=path.join(root,dir);for(const entry of fs.readdirSync(abs,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){if(!entry.isFile()||!supported.test(entry.name)||entry.name==='example.svg')continue;const stem=entry.name.replace(supported,'');const name=stem.replace(/[-_]+/g,' ').trim();const slug=stem.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!slug)throw Error('Name the design with letters or digits: '+entry.name);const metaPath=path.join(abs,stem+'.json');const meta=fs.existsSync(metaPath)?JSON.parse(fs.readFileSync(metaPath,'utf8')):{};const estimatedValue=meta.estimatedValue??meta.price??null;if(estimatedValue!==null&&(typeof estimatedValue!=='number'||!Number.isFinite(estimatedValue)||estimatedValue<0))throw Error('Invalid estimated value for '+entry.name);add({...example,id:example.id+'-'+slug,name:typeof meta.name==='string'?meta.name:name,price:0,placeholder:false,description:typeof meta.description==='string'?meta.description:'Explore this design in Simulated Build. Physical product specifications and ordering are not available yet.',estimatedValue,asset:dir+'/'+entry.name,tintable:meta.tintable===true,demo:true,preferredView:['left','right','front','rear','top'].includes(meta.preferredView)?meta.preferredView:example.preferredView})}}
fs.rmSync(dist,{recursive:true,force:true});function copy(rel){const target=path.join(dist,rel);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,rel),target)}
for(const f of ['favicon.ico','cart.html','orders-admin.html','css/cart.css','js/cart.js','js/cart-page.js','js/orders-admin.js','index.html','gallery.html','about.html','brand/home.css','brand/muscify-hero.webp','brand/decals.webp','brand/builder.webp','brand/tint.webp','brand/performance.webp','brand/sound.webp','garage.html','category.html','product.html','css/garage.css','css/store.css','js/store.js','js/vehicles.js','js/vehicle-picker.js','js/garage.js'])copy(f);for(const p of products)copy(p.asset);for(const v of ['sedan','sedan-two-door','suv','truck','minivan','cargo-van','wagon','convertible'])for(const angle of ['left','right','front','rear','top']){copy('vehicles/'+v+'/'+angle+'.png');copy('vehicles/'+v+'/'+angle+'-mask.png');}// Discover dedicated vehicle generations from nested folders, and publish one shared lookup.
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
console.log(models.length+' named vehicles, '+templates.length+' dedicated generations.');
fs.writeFileSync(path.join(dist,'js/catalog.js'),'window.GX_CATALOG = '+JSON.stringify(products,null,2)+';\n');console.log('GreenXAuto static site built: '+products.filter(p=>!p.legacy).length+' browsable designs, '+products.filter(p=>p.legacy).length+' legacy assets for saved builds; public assets only.');

// Shared site icon. Modify only the published HTML, leaving source pages intact.
for(const file of ['index.html','gallery.html','about.html','garage.html','category.html','product.html','cart.html','orders-admin.html']) {
  const target=path.join(dist,file);
  let html=fs.readFileSync(target,'utf8');
  html=html.replace(/<link\b[^>]*\brel\s*=\s*["'](?:shortcut icon|icon)["'][^>]*>/gi,'');
  if(!/<\/head>/i.test(html))throw Error('Missing head in '+file);
  html=html.replace(/<\/head>/i,'<link rel="icon" type="image/x-icon" href="/favicon.ico?v=2"></head>');
  fs.writeFileSync(target,html);
}

// Private canonical catalog for server validation; not in public dist.
fs.mkdirSync(path.join(root,"server"),{recursive:true});fs.writeFileSync(path.join(root,"server/catalog.generated.mjs"),"export default "+JSON.stringify(products)+";\n");
