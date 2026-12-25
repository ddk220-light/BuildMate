/** Local user-requested revision: stop each current example at the option list. */
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import type { Data, ReviewRecord } from './shared/types.ts';
import { clone, changedFields, objects, object, refreshRecords } from './server/domain.ts';
const root=resolve(import.meta.dirname,'..');
const dataPath=join(root,'research/retailer-review/adafruit-pi-20260907/workspace.json');
const output=join(root,'research/raspberry-pi-rag/2026-09-09-simple-review');
const before=await readFile(dataPath,'utf8'), state=JSON.parse(before.replace(/^\uFEFF/,''));
const json=(data:unknown)=>JSON.stringify(data,null,2)+'\n';
const targets=state.records.filter((r:ReviewRecord)=>r.kind==='conversations'&&r.data.conversation_set==='customer_jobs_v2') as ReviewRecord[];
if(targets.length!==14)throw Error('Expected the 14 current examples.');
if(targets.every(r=>r.data.interaction_contract==='three_options_v2'))throw Error('Already simplified.');
const preserved=state.records.filter((r:ReviewRecord)=>!targets.includes(r));
const preservedText=json(preserved), at=new Date().toISOString();
const actor={name:'Codex conversation simplification',identity:'agent' as const};
const intros:Record<string,string>={
 'JT01-A':'For a standalone watering controller, these Picos differ in wiring convenience and wireless capability. The pump or valve still needs a suitable driver and power supply.',
 'JT01-S':'These cover two roles: a small watering controller or a Home Assistant host. A host also needs a compatible interface to operate the watering hardware; neither should power a pump directly from GPIO.',
 'JT02-D':'A wireless Pico can send your sensor readings to Adafruit IO using WipperSnapper. Use an external temperature/humidity sensor; chip temperature is not greenhouse temperature.',
 'JT03-A':'These Linux boards include Ethernet. Use Pi-hole’s current installation instructions: Adafruit’s older guide warns that its steps do not work with Pi-hole 6 or later.',
 'JT03-S':'Here is a Wi-Fi-only option and two wired-capable hosts. Use Pi-hole’s current instructions; Adafruit’s older guide warns that its steps do not work with Pi-hole 6 or later.',
 'JT04-A':'With a laptop available, a Pico is a practical start for code that controls electronics. Compare wiring convenience and room for wireless experiments.',
 'JT04-S':'A is an embedded learning board that needs a separate programming computer. B and C are Linux computers; their listings do not include a complete desktop setup.',
 'JT05-D':'Choose fitted headers for the button-and-LED lesson. Install CircuitPython for the exact board and check its pin labels. Only the first option is in stock in this snapshot.',
 'JT06-A':'These wireless Picos fit your $15 board budget and support a documented Adafruit IO dashboard route. An external temperature sensor and any connection parts are additional.',
 'JT06-S':'A works for local logging; B and C leave a Wi-Fi dashboard path open. All fit the board budget. Ambient temperature still needs an external sensor.',
 'JT07-A':'These Linux computers can preserve your software environment. Check your packages and connected hardware on the chosen board; the Pico does not run Linux.',
 'JT07-S':'A suits an embedded controller, including a small web interface. B and C support full Linux applications. A web interface alone does not require Linux.',
 'JT08-D':'All three have Ethernet and two USB 3 ports. Your measured RAM use fits comfortably in 4 GB; check the devices’ drivers, shared I/O demand and power needs.',
 'JT09-D':'At your measured 3 GB peak, compare memory margin and migration effort. More RAM adds capacity; it does not automatically make the service faster.',
};
for(const record of targets){
 const previous=clone(record.data), messages=objects(record.data.messages);
 const end=messages.findIndex(m=>object(m.reference).action==='offer_options');
 if(end<0)throw Error('Missing options: '+record.id);
 record.data.messages=messages.slice(0,end+1);
 record.data.interaction_contract='three_options_v2';
 record.data.known_gaps ||= [];
 const answer=objects(record.data.messages).at(-1)!;
 answer.content=intros[record.id];
 const ref=object(answer.reference);
 ref.must_cover=['Exactly three options with fit reasoning and tradeoffs.','Keep stated constraints and clearly mark conditional or unavailable offers.','End the conversation at the options.'];
 ref.must_avoid=[...new Set([...(ref.must_avoid as string[]),'Do not append a user selection or confirmation.'])];
 record.revision++;
 record.status=record.acceptance?'needs_rereview':'pending';
 record.acceptance=null;
 record.history.push({revision:record.revision,previousRevision:record.revision-1,actor,createdAt:at,reason:'User requested a bare-bones review and conversations that end at three options.',changedFields:changedFields(previous,record.data),data:clone(record.data)});
}
state.inputs.conversations.conversations=state.inputs.conversations.conversations.map((c:Data)=>targets.find(r=>r.id===c.id)?.data||c);
state.version++;
const summary=refreshRecords(state.records);
const issues=targets.flatMap(r=>r.issues.filter(i=>!i.includes('needs review (')&&!i.includes('has unresolved review issues.')));
if(issues.length)throw Error(issues.join('\n'));
if(json(preserved)!==preservedText)throw Error('Unrelated review data changed.');
if(summary.counts.catalog.accepted!==47)throw Error('Catalog approvals changed.');
if(await readFile(dataPath,'utf8')!==before)throw Error('Workspace changed while preparing.');
await mkdir(output,{recursive:true});
await writeFile(dataPath+'.before-simple-review-'+(state.version-1)+'.json',before,{flag:'wx',encoding:'utf8'});
await writeFile(dataPath+'.simple.tmp',json(state));
await rename(dataPath+'.simple.tmp',dataPath);
await writeFile(join(output,'conversations.json'),json({interaction_contract:'three_options_v2',status:'human_review_pending',conversations:targets.map(r=>r.data)}));
const report={changed_at:at,workspace_version:state.version,conversations:targets.length,direct:targets.filter(r=>objects(r.data.messages).length===2).length,clarified:targets.filter(r=>objects(r.data.messages).length===4).length,all_end_at_options:true,unrelated_records_preserved:preserved.length,catalog_approvals_preserved:47,structural_issues:issues,training_started:false};
await writeFile(join(output,'migration.json'),json(report));
console.log(json(report));
