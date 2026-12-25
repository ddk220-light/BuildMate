// Reproduce authored references from the reviewed design; no answer API.
import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('./', import.meta.url);
const read = async name => JSON.parse(await readFile(new URL(name, root), 'utf8'));
const write = async (name, data) => writeFile(new URL(name, root), typeof data === 'string' ? data : JSON.stringify(data, null, 2)+'\n');
const [questionPlan, design, catalog, jobs, corpus] = await Promise.all(['question-plan.json','dialogue-design.json','catalog-context.json','jobs-context.json','corpus.json'].map(read));
const plan = questionPlan.questions;
const products = new Map(catalog.products.map(p => [p.sku_id,p]));
const names = { hobbyist:'Robin — Project maker', student:'Alex — Hands-on learner', 'experienced-builder':'Morgan — Returning technical builder' };
const focus = {JT01:['J-K01'],JT02:['J-K03','J-K05'],JT03:['J-K06'],JT04:['J-K07'],JT05:['J-K04'],JT06:['J-K05'],JT07:['J-K08'],JT08:['J-K09'],JT09:['J-K10','J-K11']};
const picks = [0,1,0,2,1,0,0,2,0,1,0,0,2,1,0,2,1,1];
const union = (...lists) => [...new Set(lists.flat())];
const ref = (action,cards,skus=[],options=[],selected=[]) => ({
  action, options, evidence_card_ids:cards, catalog_sku_ids:skus, selected_sku_ids:selected,
  must_cover:action==='clarify'?['Ask only this one optional question; permit skipping.']:action==='offer_options'?['Exactly three distinct choices with reasons and tradeoffs.','Preserve user constraints and explicitly label any conditional fit.','Use dated catalog prices and availability; user chooses or adds context.']:['Confirm only the user-selected SKU.','Hand off to the retailer; no accessories basket or purchase claim.'],
  must_avoid:['Do not invent stock, tested performance or course approval.','Do not describe Pico as a Linux computer.','Do not ask a second clarifying question.']
});
const conversations = design.variants.map((v,i) => {
  const q=plan.find(p=>p.id===v.group), job=jobs.jobs.find(j=>j.id===q.job_id);
  const options=v.options.map((d,n)=>{
    const p=products.get(d.sku), [key_spec,cards,growth_examples]=design.hardware[d.sku];
    return { id:'ABC'[n], sku_id:d.sku, product_name:p.name, product_url:p.product_url, best_for:d.best, key_spec, why_it_fits:d.why, tradeoff:d.tradeoff,
      growth_examples, price_usd:p.sale_price_usd??p.price_usd, price_checked_on:catalog.snapshot_date, availability:p.availability,
      fit_status:d.condition?'conditional':'fit',condition:d.condition||null,evidence_card_ids:union(cards,focus[v.group])
    };
  });
  const chosen=options[picks[i]], optionCards=union(...options.map(o=>o.evidence_card_ids));
  const purchaseCaveat=chosen.condition?' Check this before buying: '+chosen.condition:'';
  return {
    id:v.group+(v.branch==='answered'?'-A':'-S'), conversation_group_id:v.group,
    persona_id:q.persona_id,persona_name:names[q.persona_id],job_id:q.job_id,job_title:job.data.title,branch:v.branch,
    title:names[q.persona_id].split(' — ')[0]+' · '+job.data.title+' · '+(v.branch==='answered'?'Answered':'Skipped'),
    tags:[q.persona_id,q.job_id,v.branch,'jtbd-purchase-spike'],
    interaction_contract:'three_options_v1',
    clarification:{needed:q.clarification.needed,reason:q.clarification.reason},
    review:{status:'human_review_pending',human_reviewed:false,authorship:'agent_authored_reference',self_reviewed:design.status==='self_reviewed_reference_draft'},
    messages:[
      {role:'user',content:q.opener},
      {role:'assistant',content:q.clarification.question,reference:ref('clarify',focus[v.group])},
      {role:'user',content:q.clarification[v.branch]},
      {role:'assistant',content:v.intro+'\n\nPrices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.',reference:ref('offer_options',optionCards,options.map(o=>o.sku_id),options)},
      {role:'user',content:'I choose '+chosen.id+' — '+chosen.product_name+'.'+(chosen.condition?' I will check the stated condition before buying.':''),selection:{option_id:chosen.id,sku_id:chosen.sku_id}},
      {role:'assistant',content:'Your pick is '+chosen.product_name+' (Adafruit SKU '+chosen.sku_id+').'+purchaseCaveat+' Open the Adafruit listing to verify the current offer and buy when ready: '+chosen.product_url+'. This conversation ends with your selected board; no order has been placed.',reference:ref('confirm_selection',chosen.evidence_card_ids,[chosen.sku_id],[],[chosen.sku_id])}
    ]
  };
});
const groups=plan.map(q=>({...q,persona_name:names[q.persona_id],variants:conversations.filter(c=>c.conversation_group_id===q.id).map(c=>c.id)}));
await write('conversations.json',{schema_version:'jtbd-three-options-1',status:'human_review_pending',created_on:'2026-09-09',catalog_snapshot_date:catalog.snapshot_date,scope:'9 synthetic openers, 18 reference variants; no observed model outputs or human acceptance.',groups,conversations});
const evidence=groups.map(g=>{
  const variants=conversations.filter(c=>c.conversation_group_id===g.id), cards=union(...variants.flatMap(c=>c.messages.filter(m=>m.reference).map(m=>m.reference.evidence_card_ids)));
  return {group_id:g.id,persona_id:g.persona_id,job_id:g.job_id,question:g.opener,research_question:g.research,clarification:g.clarification,
    evidence_card_ids:cards,source_ids:union(...corpus.cards.filter(c=>cards.includes(c.id)).map(c=>c.sources.map(s=>s.source_id))),
    catalog_sku_ids:union(...variants.flatMap(c=>c.messages.filter(m=>m.reference).map(m=>m.reference.catalog_sku_ids))),
    distinction:'Technical claims link to source cards. Offer facts come from catalog. User constraints are synthetic context; option judgments are authored inference.'};
});
await write('question-evidence.json',{questions:evidence});
let md='# Buying-job conversations\n\nAgent-authored references; human review pending. Prices and stock are a September 7 snapshot. Each pair is one opener with answered/skipped variations.\n\n';
for(const c of conversations){
 md+='## '+c.id+' · '+c.title+'\n\nPersona: '+c.persona_id+' · Job: '+c.job_id+'\n\n';
 for(const m of c.messages){
  md+='**'+(m.role==='user'?'User':'Reference assistant')+':** '+m.content+'\n\n';
  for(const o of m.reference?.options||[]) md+='- **'+o.id+' · ['+o.product_name+']('+o.product_url+') · $'+o.price_usd.toFixed(2)+'** — '+o.best_for+'. '+o.key_spec+'. '+o.why_it_fits+' Tradeoff: '+o.tradeoff+(o.condition?' Condition: '+o.condition:'')+' Snapshot: '+o.availability+'. Evidence: '+o.evidence_card_ids.join(', ')+'.\n\n';
 }
}
await write('CONVERSATIONS.md',md);
console.log(JSON.stringify({groups:groups.length,variants:conversations.length,options:conversations.flatMap(c=>c.messages.flatMap(m=>m.reference?.options||[])).length}));
