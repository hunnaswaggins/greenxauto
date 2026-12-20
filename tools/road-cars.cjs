'use strict';
// R17. Distances in metres measured from the front bumper. Axles, tires,
// roof stations, belt line and side openings are specified for each body.
// edit = door centre x/y, front height, rear height, front/rear offsets.
const fs=require('node:fs'), path=require('node:path');
const definitions=[];
function car(key,parent,year,version,L,W,H,wb,front,rad,tire,rim,hood,edit,style) {
 const vehicle=require('../data/vehicle-library.json').find(m=>m.id===parent);
 const {make,model,body}=vehicle;
 const id=style.modelId||parent.replace('/','-')+'-'+year+'-v1';
 definitions.push({id,parent,key,make,name:make+' '+model+' · '+version+' · '+year,generation:String(year),version,
  body,studio:true,branding:'badge-free',batch16:true,length:L,width:W,height:H,wheelbase:wb,ax:[front,front+wb],
  r:rad,tw:tire,rim,hood:[+(hood-L/2).toFixed(6),0],hoodDepth:hood*1.35,edit,...style});
}
car('f150','ford/f-150',2023,'Lariat SuperCrew 4×4',5.885,2.029,1.961,3.693,.956,.409,.275,.254,.841,[2.121,.928,.671,1.082],{
 pickup:true,bed:3.945,doors:4,wheels:6
});
// Super Duty pickup dimensions, Crew Cab 4x4. The DRW rear track runs
// between the centres of the pairs, not the outer wheels.
function duty(key,parent,version,height,radius,tire,rim,dual,frontTrack){
 const short=key==='f250',modelId='ford-f-'+key.slice(1)+'-2024-v1';
 car(key,'ford/'+parent,2024,version,short?6.350:6.76148,dual?2.4384:2.032,height,
    short?4.05892:4.4704,.97028,radius,tire,rim,.894,[2.247,1.006,.647,1.096],{
   modelId,pickup:true,superDuty:true,dual,doors:4,bed:4.067,frontTrack,rearTrack:dual?1.89738:1.70688
 });
}
duty('f250','f-250','Lariat Sport · Crew Cab 4×4 · 6¾ ft',2.0701,.43275,.275,.254,false,1.73482);
duty('f350','f-350','Lariat · Crew Cab 4×4 · 8 ft · SRW',2.05994,.4211,.275,.2286,false,1.73482);
duty('f350-drw','f-350','XLT · Crew Cab 4×4 · 8 ft · DRW',2.0701,.39965,.245,.2159,true,1.75514);
duty('f450','f-450','Platinum · Crew Cab 4×4 · 8 ft · DRW',2.08534,.40515,.225,.24765,true,1.89992);
car('silverado','chevrolet/silverado-1500',2023,'RST Crew Cab 4×4',5.890,2.062,1.918,3.744,.946,.411,.275,.254,.815,[2.07,.83,1.25,.935],{
 pickup:true,bed:3.895,doors:4,wheels:6,g:.342,arch:.098,bend:.17,roll:.077,tuck:.1,
 deck:[[0,1.301],[.324,1.368],[1.175,1.399],[1.612,1.369],[2.074,1.348],[3.56,1.391],[4.485,1.426],[5.89,1.411]],
 roofline:[[1.542,1.373],[1.871,1.696],[2.056,1.866],[2.164,1.9],[2.73,1.918],[3.41,1.914],[3.61,1.896],[3.686,1.853],[3.823,1.391]],
 rise:2.082,slope:3.676,seat:2.336,aperture:[1.683,3.597],breaks:[2.597],door:3.772
});
// S650. Keep R16 saved builds and automatic hood coordinates valid.
// Front and rear tire widths, track and ride radii are independent.
car('mustang','ford/mustang',2024,'GT Fastback',4.811,1.915,1.397,2.718,.961,.3433,.255,.2413,.836,[2.276,.552,.415,.745],{
 s650:true,sport:true,doors:2,wheels:5,g:.138,track:[1.5748,1.64338],tire:[.255,.275],rearRadius:.3513
});
// 2023 R/T. The Scat Pack Widebody shares the nameplate and saved artwork.
car('challenger','dodge/challenger',2023,'R/T',5.027,1.923,1.465,2.946,.969,.36425,.245,.254,.85,[2.324,.556,.475,.655],{
 sport:true,doors:2,wheels:5,g:.156,track:[1.61,1.62],
 wideKit:{widebody:true,name:'Dodge Challenger · R/T Scat Pack Widebody · 2023',version:'R/T Scat Pack Widebody',
  length:5.017,width:1.990,ax:[.959,3.905],track:[1.667,1.669],tw:.305,r:.36075,hood:[-1.6685,0],hoodDepth:1.134,edit:[2.314,.556,.475,.655]}
});
car('wrangler','jeep/wrangler',2023,'Rubicon 2-door',4.232,1.875,1.87,2.459,.754,.416,.285,.216,.84,[1.98,.814,1.194,.94,0,.514],{
 clad:true,doors:2,wheels:5,g:.359
});
car('civic','honda/civic',2023,'Sport Sedan',4.674,1.801,1.415,2.736,.929,.323,.235,.229,.72,[1.961,.524,.492,.42],{
 doors:4,wheels:5,g:.142,arch:.043,bend:.261,roll:.062,tuck:.137,
 deck:[[0,.777],[.284,.821],[.961,.884],[1.461,.92],[2.318,.927],[3.431,.975],[3.995,1.02],[4.534,1.021],[4.674,.995]],
 roofline:[[1.408,.917],[1.784,1.174],[2.049,1.335],[2.256,1.392],[2.611,1.415],[2.89,1.408],[3.187,1.366],[3.587,1.216],[4.013,1.02]],
 rise:2.143,slope:3.241,seat:2.127,aperture:[1.574,3.644],breaks:[2.539,3.357],door:3.423
});
car('camry','toyota/camry',2025,'SE',4.9149,1.83896,1.44526,2.82448,.985,.33435,.235,.2286,.735,[2.026,.519,.712,.423],{
 modelId:'toyota-camry-2023-v1',doors:4,wheels:5,g:.13716,arch:.035,bend:.225,roll:.059,tuck:.155,
 deck:[[0,.765],[.12,.797],[.42,.856],[.985,.925],[1.46,.954],[1.87,.963],[2.50,.981],[3.39,1.014],[4.06,1.063],[4.65,1.061],[4.9149,1.035]],
 roofline:[[1.46,.954],[1.88,1.237],[2.16,1.377],[2.39,1.431],[2.70,1.44526],[2.99,1.437],[3.29,1.387],[3.73,1.224],[4.12,1.064]],
 rise:2.25,slope:3.36,seat:2.246,aperture:[1.65,3.87],breaks:[2.60,3.49],door:3.60
});
car('corvette','chevrolet/corvette',2023,'Stingray Coupe',4.630,1.933,1.234,2.722,1.037,.346,.305,.254,.644,[1.992,.477,.431,.625],{
 exotic:true,sport:true,doors:2,wheels:5,g:.114,arch:.028,bend:.383,roll:.081,tuck:.207,
 deck:[[0,.553],[.316,.611],[.919,.733],[1.233,.809],[1.652,.808],[2.471,.852],[2.936,.922],[3.29,.992],[3.93,1.001],[4.429,.97],[4.63,.964]],
 roofline:[[1.208,.805],[1.648,1.037],[1.94,1.181],[2.092,1.22],[2.32,1.234],[2.616,1.217],[2.791,1.189],[3.379,1.06],[3.939,1.001]],
 rise:1.971,slope:2.739,seat:2.233,aperture:[1.504,2.987],breaks:[],door:2.762
});
// The build composes local sources only. The browser runs plain external JS,
// with no eval, templates or remote model dependencies.
function replaceOne(src,marker,next){
 const i=src.indexOf(marker);
 if(i<0||i!==src.lastIndexOf(marker))throw Error('R17 geometry kernel mismatch at '+marker);
 return src.slice(0,i)+next+src.slice(i+marker.length);
}
function extend(src,format=s=>s){
 const reg='const specifications=[...fleet.specs,...fleet.signature,';
 const variant='function variant(spec,opt={}){';
 src=replaceOne(src,variant,variant+'\n if(spec.wideKit && opt.widebody===true)return {...spec,...spec.wideKit};');
 const draw='if(s.signature)sculpt();else if(semi)tractor();else road();';
 src=replaceOne(src,reg,reg+'...'+JSON.stringify(definitions.map(format))+',');
 // Use the existing top-only decal projection for the slats of the hood vent.
 src=replaceOne(src,'const ordered={};','const ordered={},palette=s.s650||s.wideKit?{...colors,tonneau:[.12,.133,.15]}:colors;');
 src=replaceOne(src,'Object.keys(colors))if(meshes[k])','Object.keys(palette))if(meshes[k])');
 src=replaceOne(src,'materials:colors,meshes:ordered','materials:palette,meshes:ordered');
 src=replaceOne(src,draw,fs.readFileSync(path.join(__dirname,'challenger.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'mustang.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'super-duty.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'f150.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'coachwork.js'),'utf8')+'\nif(s.wideKit)challengerRT();else if(s.s650)fastbackGT();else if(s.superDuty)superDuty();else if(s.key==="f150")supercrew();else if(s.batch16)coachwork();else '+draw);
 const rim='if(s.rim){\n  // Stock wheels.';
 return replaceOne(src,rim,fs.readFileSync(path.join(__dirname,'forged.js'),'utf8')+'\n'+rim);
}
function sourceModels(){
 const source=extend(fs.readFileSync(path.join(__dirname,'../js/gx3d-model.js'),'utf8'));
 return require('node:vm').runInThisContext('(function(module){'+source+'\nreturn module.exports})',{filename:'R17-geometry.js'})({exports:{}});
}
module.exports={definitions,extend,sourceModels};

