/** Append the requested reviewed-by-agent drafts and source root; preserve all prior reviews. */
import { readFile, writeFile, rename } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Data, ReviewRecord, Kind } from './shared/types.ts';
import { clone, refreshRecords, titleFor } from './server/domain.ts';
const root=resolve(import.meta.dirname,'..'), input=join(root,'research/raspberry-pi-rag/2026-09-08-jtbd');
const statePath=join(root,'research/retailer-review/adafruit-pi-20260907/workspace.json');
const decode=(text:string)=>JSON.parse(text.replace(/^\uFEFF/,''));
const read=async(path:string)=>decode(await readFile(path,'utf8'));
const json=(data:unknown)=>JSON.stringify(data,null,2)+'\n';
const before=await readFile(statePath,'utf8'), state=decode(before);
const originalKeys=new Set(state.records.map((r:ReviewRecord)=>r.key));
const preserved=JSON.stringify(state.records);
const originalAccepted=state.records.filter((r:ReviewRecord)=>r.kind==='catalog'&&r.status==='accepted').length;
const [convos,corpus,sources,catalog,jobs]=await Promise.all(['conversations.json','corpus.json','sources.json','catalog-context.json','jobs-context.json'].map(p=>read(join(input,p))));
const products=new Map(catalog.products.map((p:Data)=>[p.sku_id,p]));
const groups=new Map<string,Data[]>();
for(const c of convos.conversations as Data[]){
 const list=groups.get(String(c.job_id))||[];list.push(c);groups.set(String(c.job_id),list);
 if(!jobs.jobs.some((j:Data)=>j.id===c.job_id&&j.personaId===c.persona_id))throw Error('Missing persona/job tag: '+c.id);
 for(const message of c.messages as Data[])for(const option of ((message.reference as Data)?.options||[]) as Data[]){
   const p=products.get(option.sku_id) as Data;
   if(!p||p.name!==option.product_name||(p.sale_price_usd??p.price_usd)!==option.price_usd||p.availability!==option.availability)throw Error('Catalog mismatch: '+c.id);
   if(option.availability!=='in_stock'&&option.fit_status!=='conditional')throw Error('Unavailable offer presented as a fit: '+c.id);
 }
}
if(groups.size!==9||[...groups.values()].some(g=>g.length!==2||new Set(g.map(c=>c.branch)).size!==2))throw Error('Expected nine paired jobs.');
const actor={name:'Codex buying-job research',identity:'agent' as const}, at=new Date().toISOString(), additions:ReviewRecord[]=[];
for(const [kind,items] of [['sources',sources.sources],['research',corpus.cards],['conversations',convos.conversations]] as [Kind,Data[]][]){
 for(const inputData of items){
  const data=clone(inputData),id=String(data.id),key=kind+'/'+id;
  if(originalKeys.has(key))throw Error('Already exists; no overwrite: '+key);
  if(kind==='sources'){
   const meta=await read(join(input,String(data.snapshot_metadata)));
   const text=await readFile(join(input,String(data.snapshot_text)),'utf8');
   if(!text.trim())throw Error('Empty source: '+id);
   for(const field of ['snapshot_text','snapshot_metadata','snapshot_sections'])data[field]=join(input,String(data[field])).replaceAll('\\','/');
   data.capture_id='jtbd-'+id;
   state.captures||={};
   const evidence={text,url:data.url,capturedAt:meta.captured_at,label:meta.partial?'Focused factual notes — partial coverage, not a full page capture':'Saved source text — tables retain model and column context',raw:meta};
   state.captures[String(data.capture_id)]=evidence;state.evidence[key]=evidence;
  }
  const record:ReviewRecord={key,id,kind,title:titleFor(kind,data,id),data,original:clone(data),revision:1,status:'pending',notes:[],history:[{revision:1,previousRevision:0,actor,createdAt:at,reason:'User-requested buying-job drafts and source corpus. Agent self-review complete; human acceptance pending.',changedFields:Object.keys(data),data:clone(data)}],acceptance:null,dependencies:[],issues:[],ready:false};
  additions.push(record);
 }
}
state.records=[...additions,...state.records];
state.inputs.corpus.cards.push(...corpus.cards);
state.inputs.sources.sources.push(...sources.sources);
state.inputs.conversations.conversations.push(...convos.conversations);
state.version++;
const summary=refreshRecords(state.records);
const issues=additions.flatMap(r=>r.issues.filter(x=>!x.includes('needs review (')&&!x.includes('has unresolved review issues.')).map(x=>r.key+': '+x));
if(issues.length)throw Error(issues.join('\n'));
if(JSON.stringify(state.records.filter((r:ReviewRecord)=>originalKeys.has(r.key)))!==preserved)throw Error('Existing review records changed.');
if(summary.counts.catalog.accepted!==originalAccepted||originalAccepted!==47)throw Error('Catalog acceptance changed.');
if(await readFile(statePath,'utf8')!==before)throw Error('Workspace changed during import preparation.');
const backup=statePath+'.before-jtbd-'+(state.version-1)+'.json';
await writeFile(backup,before,{encoding:'utf8',flag:'wx'});
await writeFile(statePath+'.jtbd.tmp',json(state),'utf8');
await rename(statePath+'.jtbd.tmp',statePath);
const report={imported_at:at,version:state.version,added_records:additions.length,groups:9,variants:18,original_records_preserved:originalKeys.size,catalog_acceptances_preserved:47,structural_issues:issues,counts:summary.counts,backup,training_started:false};
await writeFile(join(input,'review-import.json'),json(report));
console.log(json(report));

