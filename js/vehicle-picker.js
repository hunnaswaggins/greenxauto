/* One searchable vehicle directory; saved builds keep both the choice and actual render template. */
window.GX_VEHICLE_PICKER=(()=>{
 const $=id=>document.getElementById(id),data=window.GX_VEHICLE_DATA,vehicles=window.GX_VEHICLES;
 const genericIds=Object.keys(vehicles.labels).filter(id=>!id.includes('/'));
 const generic=genericIds.map(id=>({id:'generic/'+id,make:'Generic shapes',model:vehicles.labels[id],body:id}));
 const models=[...generic,...data.models],byId=new Map(models.map(m=>[m.id,m])),variants=new Map(data.templates.map(t=>[t.id,t]));
 const grouped=new Map();for(const t of data.templates){if(!grouped.has(t.modelId))grouped.set(t.modelId,[]);grouped.get(t.modelId).push(t);}
 for(const list of grouped.values())list.sort((a,b)=>(a.yearStart||0)-(b.yearStart||0)||a.generation.localeCompare(b.generation));
 const makes=['Generic shapes',...new Set(data.models.map(m=>m.make))];let onChange,activeChoice,activeTemplate;
 function opt(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o}
 function baseOf(choice){return variants.get(choice)?.modelId||choice}
 function normalizeChoice(choice,template){const v=variants.get(choice),m=byId.get(choice);if(v&&v.id===template)return choice;if(m&&m.body===template)return choice;if(variants.has(template))return template;return 'generic/'+template;}
 function templateFor(choice){return variants.has(choice)?choice:byId.get(choice)?.body;}
 function choose(choice){if(!byId.has(choice)&&!variants.has(choice))return;const list=grouped.get(choice);if(list?.length)choice=list[0].id;const template=templateFor(choice);if(!template)return;onChange(choice,template);}
 function listModels(make){const sel=$('vehicle-model');sel.replaceChildren(...models.filter(m=>m.make===make).map(m=>opt(m.id,m.model)));}
 function sync(choice,template){choice=normalizeChoice(choice,template);if(activeChoice===choice&&activeTemplate===template)return;activeChoice=choice;activeTemplate=template;const base=byId.get(baseOf(choice));if(!base)return;const make=$('vehicle-make'),model=$('vehicle-model'),gen=$('vehicle-generation'),wrap=$('vehicle-generation-wrap');make.value=base.make;listModels(base.make);model.value=base.id;const list=grouped.get(base.id)||[];wrap.hidden=!list.length;gen.replaceChildren(...list.map(t=>opt(t.id,t.generation)));if(list.length){if(!variants.has(choice))gen.prepend(opt(base.id,'Generic approximation (saved)'));gen.value=choice;}const note=$('vehicle-fitment-note'),dedicated=variants.has(template),c=vehicles.calibration[template];note.dataset.dedicated=String(dedicated);note.textContent=dedicated?`Model-specific illustration · ${c.lengthIn} in length / ${c.widthIn} in width. Approximate artwork, not exact fitment.`:base.make==='Generic shapes'?`Generic ${base.model.toLowerCase()} · representative dimensions. Not exact fitment.`:`${base.make} ${base.model} · using generic ${vehicles.labels[template].toLowerCase()} artwork and dimensions. Not a model-specific fitment.`;}
 function normalized(s){return String(s).toLowerCase().replace(/[^a-z0-9]/g,'');}
 // One result per model, regardless of the number of available generations.
 function results(query){
  const q=query.trim(),year=q.match(/\b(19\d{2}|20\d{2})\b/)?.[0],words=normalized(year?q.replace(year,''):q),out=[];
  if(!words&&!year)return out;
  for(const m of models){
   const label=m.make+' '+m.model,list=grouped.get(m.id)||[];
   const matchesModel=!words||normalized(label).includes(words)||normalized(m.model).includes(words);
   if(!list.length){if(matchesModel&&words)out.push({id:m.id,label,detail:m.make==='Generic shapes'?'Generic shape':'Generic '+vehicles.labels[m.body]});continue;}
   let matches=matchesModel?list.filter(t=>!year||(Number(year)>=t.yearStart&&(t.yearEnd==null||Number(year)<=t.yearEnd))):[];
   // Preserve searches that explicitly include a generation name or range.
   if(!matches.length)matches=list.filter(t=>{const full=normalized(label+' '+t.generation),withoutYears=normalized(label+' '+t.generation.replace(/\b(?:19|20)\d{2}\b/g,''));const yearFits=!year||(Number(year)>=t.yearStart&&(t.yearEnd==null||Number(year)<=t.yearEnd));return full.includes(normalized(q))||(yearFits&&!!words&&withoutYears.includes(words));});
   if(!matches.length)continue;
   const specific=!!year||!matchesModel;
   const selected=matches.find(t=>t.id===activeChoice)||matches[0];
   out.push({id:selected.id,label,detail:specific&&matches.length===1?'Model-specific · '+selected.generation:'Model-specific · '+list.length+' generation'+(list.length===1?'':'s')});
  }
  return out;
 }
 function showResults(){const field=$('vehicle-search'),box=$('vehicle-results'),query=field.value.trim();box.replaceChildren();box.hidden=!query;if(!query)return;const found=results(query);if(!found.length){const p=document.createElement('p');p.textContent='No match. Try a make/model or choose a generic shape.';box.append(p);return;}for(const r of found.slice(0,12)){const b=document.createElement('button');b.type='button';const name=document.createElement('span'),detail=document.createElement('small');name.textContent=r.label;detail.textContent=r.detail;b.append(name,detail);b.addEventListener('click',()=>{choose(r.id);field.value='';box.hidden=true;});box.append(b);}if(found.length>12){const p=document.createElement('p');p.textContent=`${found.length} matches. Keep typing to narrow results.`;box.append(p);}}
 function init(cb){onChange=cb;const make=$('vehicle-make');make.replaceChildren(...makes.map(m=>opt(m,m)));$('vehicle-library-count').textContent=`${data.models.length} named models · ${data.templates.length} dedicated generations`;make.addEventListener('change',()=>{listModels(make.value);choose($('vehicle-model').value)});$('vehicle-model').addEventListener('change',e=>choose(e.target.value));$('vehicle-generation').addEventListener('change',e=>choose(e.target.value));$('vehicle-search').addEventListener('input',showResults);$('vehicle-search').addEventListener('keydown',e=>{if(e.key==='Escape'){$('vehicle-results').hidden=true;return;}if(e.key==='Enter'){const found=results(e.target.value);if(found.length===1){e.preventDefault();choose(found[0].id);e.target.value='';$('vehicle-results').hidden=true;}}});}
 return {init,sync,normalizeChoice};
})();
