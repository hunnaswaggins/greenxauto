// Node 22.13+ local integration tests. No network, email or payment account.
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from '../server/worker.mjs';
import fleet from '../server/models.generated.mjs';
import catalog from '../server/catalog.generated.mjs';
const db=new DatabaseSync(':memory:');
for(const f of ['schema','stripe-migration','receipt-migration'])db.exec(readFileSync(new URL('../server/'+f+'.sql',import.meta.url),'utf8'));
const sql={
  prepare(s){const st=db.prepare(s);let args=[];return {
    bind(...v){args=v;return this},async first(){return st.get(...args)||null},
    async run(){return {meta:st.run(...args)}},async all(){return {results:st.all(...args)}}}},
  batch(stmts){return Promise.all(stmts.map(s=>s.run()))}
};
const env={ORDERS:sql,ADMIN_TOKEN:'local-test-only-'.repeat(3),STRIPE_SECRET_KEY:'sk_test_mock',STRIPE_WEBHOOK_SECRET:'whsec_mock'};
const origin='https://preview.invalid',sent=[],tasks=[],sessions=new Map();
globalThis.fetch=async(url,opts)=>{
  assert(url.startsWith('https://api.stripe.com/v1/checkout/sessions'));
  if(opts.method==='GET')return Response.json(sessions.get(url.split('/').at(-1)));
  const data=new URLSearchParams(opts.body),id='cs_test_local'+sent.length;
  sent.push(data);
  const ref=data.get('client_reference_id');
  const mock={id,metadata:{gx_order_id:ref},client_reference_id:ref,livemode:false,mode:'payment',status:'open',currency:'usd',
    url:'https://checkout.stripe.com/testing/'+id,amount_total:Number(data.get('line_items[0][quantity]'))*Number(data.get('line_items[0][price_data][unit_amount]'))};
  sessions.set(id,mock);
  return Response.json(mock)
};
async function api(route,body,code=200){
  const resp=await worker.fetch(new Request(origin+'/api/'+route,{method:body?'POST':'GET',headers:{origin,'content-type':'application/json'},body:body?JSON.stringify(body):undefined}),env,{waitUntil(p){tasks.push(p)}});
  const j=await resp.json();await Promise.all(tasks.splice(0));
  assert.equal(resp.status,code,route+' · '+(j.error||JSON.stringify(j).slice(0,140)));
  return j
}
const customer={name:'Preview QA',email:'preview@example.invalid',consent:true};
const product=catalog.find(p=>p.id===(process.env.GX_CHECK_HOOD||'advanced-fake-engines-v12')),stripe=catalog.find(p=>p.id==='advanced-stripes-apex-side-sweep');
const id=product.id,views=['top','front','rear','left','right'];
const layer={id:'design1',kind:'catalog',productId:id,view:'top',u:fleet.offered['generic-sedan-v1:'].hood[0],v:.5,width:30,rotation:90,tint:'#34ae29',manual:false,flip:false,opacity:100};
const base={format:'gx3d-build',version:1,model:'generic-sedan-v1',paint:'#eeeeee',layers:[layer,{...layer,id:'stripe',view:'left',productId:stripe.id}]};
const previews=Object.fromEntries(views.map(v=>[v,'data:image/jpeg;base64,/9j/2Q==']));
const cart=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):{standalone:{[id]:1},build:{profile:{format:'gx-build-package',version:1,build:base,previews},lines:[]}};
const order=()=>({...structuredClone(cart),requestId:crypto.randomUUID(),customer});
const status=await api('orders/status');
assert(status.ready&&status.receiptReady&&status.stripeReady&&status.build3d);
const paid=order();paid.build.lines=[{productId:id,price:0,quantity:199,layerId:'design1',widthIn:1}];
await api('orders',paid,400);
const result=await api('stripe/checkout',paid);
assert.equal(sent[0].get('line_items[0][quantity]'),'1');
assert.equal(sent[0].get('line_items[0][price_data][unit_amount]'),String(product.price*100));
assert.equal(sent[0].get('line_items[1][quantity]'),null);
assert.equal((await api('stripe/checkout',paid)).url,result.url);
assert.equal(sent.length,1);
const session=sessions.get('cs_test_local0');
session.status='complete';session.payment_status='paid';
const receipt=data=>api('orders/receipt',Object.fromEntries(new URLSearchParams(new URL(data).hash.slice(1))));
const success=await receipt(sent[0].get('success_url'));
assert.equal(success.paid,true);assert.equal(success.totalCents,product.price*100);
assert.equal(success.profile.build.model,paid.build.profile.build.model);
assert.deepEqual(success.profile.previews,paid.build.profile.previews);
assert.equal(success.lines.find(x=>x.productId===id).widthIn,30);
assert.equal((await receipt(sent[0].get('success_url'))).id,paid.requestId);
const extra=order();extra.standalone[id]=3;await api('stripe/checkout',extra);assert.equal(sent[1].get('line_items[0][quantity]'),'3');
const doubled=order(),both=doubled.build.profile.build.layers;both.push({...both[0],id:'second'});await api('stripe/checkout',doubled);
assert.equal(sent[2].get('line_items[0][quantity]'),'2');
for(const action of [
  (b,a)=>a.width=31,(b,a)=>a.u=-1,(b,a)=>Object.assign(a,{view:'left',manual:false}),(b,a)=>Object.assign(a,{u:.8,manual:false}),(b,a)=>a.productId='nonexistent',
  b=>b.model='unknown',b=>b.layers.push(b.layers[0]),b=>b.parked=[b.layers[0]],(b,a,p)=>delete p.previews.rear,
  (b,a)=>a.opacity=101,(b,a)=>a.kind='text',(b,a)=>a.rotation=361,(b,a)=>a.manual='yes'
]){
  const invalid=order(),p=invalid.build.profile,b=p.build;
  action(b,b.layers[0],p);await api('stripe/checkout',invalid,400);
}
const free=order();free.standalone={};const art=free.build.profile.build;
art.layers=art.layers.filter(a=>a.productId!==id);
const {productId,...shape}=layer;
art.layers.push({...shape,id:'upload',kind:'upload',name:'Logo',src:'data:image/png;base64,iVBORw0KGgo='},
 {...shape,id:'text',kind:'text',text:'PREVIEW'});
const placed=await api('orders',free,201);assert((await api('orders',free)).duplicate);
const saved=await receipt(placed.receiptUrl);assert.equal(saved.totalCents,0);assert.equal(saved.profile.build.layers.at(-1).text,'PREVIEW');
assert.equal(saved.profile.build.layers.at(-2).src,art.layers.at(-2).src);
const legacy=order();legacy.standalone={};legacy.build.profile.build={version:2,paint:'#111111',vehicle:'sedan',vehicleChoice:'generic/sedan',view:'left',layouts:Object.fromEntries(views.map(v=>[v,[]]))};
legacy.build.profile.build.layouts.left.push({id:'legacy',productId:stripe.id,x:450,y:275,size:130,angle:0,opacity:100,tint:'#ff0044',flip:false});
const old=await api('orders',legacy,201);assert.equal((await receipt(old.receiptUrl)).profile.build.version,2);
assert.equal((await api('orders',{...order(),build:null,standalone:{[stripe.id]:2}},201)).totalCents,0);
// Require the dedicated truck variants and previous nameplates to round-trip through the Worker.
const roadModels=Object.entries(fleet.offered).filter(([key])=>/^(ford|chevrolet|dodge|honda|toyota|jeep)-.*-202[34]-v1:$/.test(key));
assert.equal(roadModels.length,12);
for(const key of ['250','350','350-drw','450'])assert(roadModels.some(([id])=>id==='ford-f-'+key+'-2024-v1:'));
for(const [key,meta] of roadModels){
  db.exec('SAVEPOINT road_vehicle');
  const trial=order();
  const design=trial.build.profile.build;
  design.model=key.slice(0,-1);
  delete design.vehicleChoice;
  Object.assign(design.layers[0],{view:'top',u:meta.hood[0],v:meta.hood[1],manual:false});
  await api('stripe/checkout',trial);
  assert.equal(sent.at(-1).get('line_items[0][price_data][unit_amount]'),String(product.price*100));
  db.exec('ROLLBACK TO road_vehicle; RELEASE road_vehicle');
}
const wide=order(),kit=wide.build.profile.build;
kit.model='dodge-challenger-2023-v1';
kit.widebody=true;delete kit.vehicleChoice;
const pkg=fleet.offered[kit.model+':widebody'];
Object.assign(kit.layers[0],{view:'top',u:pkg.hood[0],v:pkg.hood[1],manual:false});
await api('stripe/checkout',wide);
sessions.get('cs_test_local'+(sent.length-1)).status='complete';
sessions.get('cs_test_local'+(sent.length-1)).payment_status='paid';
const wideReceipt=await receipt(sent.at(-1).get('success_url'));
assert.equal(wideReceipt.profile.build.widebody,true);
assert.equal(wideReceipt.profile.vehicleLabel,pkg.name);
for(const invalid of [{model:'ford-mustang-2024-v1'},{widebody:'true'},{trailer:true},{hatch:true}]){
  const bad=structuredClone(wide);bad.requestId=crypto.randomUUID();
  Object.assign(bad.build.profile.build,invalid);
  await api('stripe/checkout',bad,400);
}
console.log('PASS · R18 nameplates, Widebody and hood anchors in simulated checkout.');
// Custom engine placements retain catalog price and dimensions on every panel.
for(const view of views){
  db.exec('SAVEPOINT angle_case');
  const manual=order();
  Object.assign(manual.build.profile.build.layers[0],{manual:true,u:.47,v:.59,rotation:-28,view});
  await api('stripe/checkout',manual);
  assert.equal(sent.at(-1).get('line_items[0][price_data][unit_amount]'),String(product.price*100));
  const classic=structuredClone(legacy);classic.requestId=crypto.randomUUID();
  classic.build.profile.build.layouts.left=[];
  classic.build.profile.build.layouts[view].push({...legacy.build.profile.build.layouts.left[0],productId:id,engineCustom:true});
  await api('stripe/checkout',classic);
  assert.equal(sent.at(-1).get('line_items[0][price_data][unit_amount]'),String(product.price*100))
  db.exec('ROLLBACK TO angle_case; RELEASE angle_case');
}
console.log('PASS · Custom engine placements in five views, both editors.');
console.log('PASS · 3D and 2D orders, five previews, editable art, catalog-only, deduplication, server prices, quantities, invalid submissions, simulated Stripe and receipts.');
db.close();
