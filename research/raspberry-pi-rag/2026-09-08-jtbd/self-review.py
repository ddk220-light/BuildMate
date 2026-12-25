"""Apply the recorded editorial review, retaining the actual initial drafts."""
import json, shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parent
read=lambda p:json.loads((ROOT/p).read_text(encoding='utf-8'))
def write(p,x): (ROOT/p).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
draft=ROOT/'drafts'; draft.mkdir(exist_ok=True)
for name in ['conversations.json','question-plan.json','dialogue-design.json','corpus.json','source-plan.json']:
    if not (draft/name).exists(): shutil.copyfile(ROOT/name,draft/name)
plan,design,corpus,sources=[read(p) for p in ['question-plan.json','dialogue-design.json','corpus.json','source-plan.json']]
reasons=['Linux versus embedded control changes the entire shortlist.','Fitted headers versus soldering changes setup effort; laptop ownership is known.','The pasted requirements name a firmware and network path; preserving it determines compatibility.','The learning environment determines whether embedded control or a Linux computer is useful.','Course-specific hardware and software requirements cannot be inferred.','Total starting budget depends on equipment already owned.','Ethernet is a hard interface constraint.','A replacement depends on the old board and firmware identity.','Memory capacity should follow requirements or measurements.']
for q,reason in zip(plan['questions'],reasons):
    q['clarification']['reason']=reason
    q['status']='self_reviewed_reference_draft'
q=plan['questions'][2]
q['opener']="I found a Pico W tutorial. Can you help me buy the right board for it?\n\nPasted requirements (paraphrased for this example): use a Raspberry Pi Pico W or Pico 2 W, install WipperSnapper for that board, and connect it to Adafruit IO over Wi-Fi."
q['tutorial_context']={'kind':'synthetic_paraphrase_of_publisher_requirements','source_id':'J-S08','not_verbatim':True}
corpus['cards']=[c for c in corpus['cards'] if c['id']!='J-K12']
design['status']='self_reviewed_reference_draft'
for v in design['variants']:
    if v['group']=='JT04' and v['branch']=='skipped':
        v['options'][0]['condition']='Choose if you have access to a programming computer and compatible USB data cable.'
    if v['group']=='JT09' and v['branch']=='answered':
        text=' Keep measuring growth; 8 GB is capacity, not a guarantee that every future workload fits.'
        if text not in v['options'][1]['tradeoff']:v['options'][1]['tradeoff']+=text
s=sources['sources'][3]
assert s['id']=='J-S04'
for m in (ROOT/'capture-cache').glob('*/metadata.json'):
    if json.loads(m.read_text(encoding='utf-8')).get('fetch_error') and json.loads(m.read_text(encoding='utf-8')).get('source_url')==s['url']:
        shutil.copyfile(m,ROOT/'J-S04-full-capture-attempt.json')
s['capture_mode']='notes'
s['factual_notes']='Raspberry Pi provides separate MicroPython firmware links for Pico, Pico W, Pico 2 and Pico 2 W. Setup uses the USB BOOTSEL mechanism to load firmware appropriate to the board. A USB data cable and a host computer are part of this programming route. Wireless variants need the matching firmware target. A firmware download does not establish that a course, binary extension or library works unchanged.'
s['notes']='Full-page collection returned HTTP 403 on September 9. Only focused factual paraphrases from the accessed web source are saved. The full RP2 quick reference is available separately as J-S05.'
for name,data in [('question-plan.json',plan),('dialogue-design.json',design),('corpus.json',corpus),('source-plan.json',sources)]:write(name,data)
findings=[
('JT03-A / JT03-S','The initial question assumed WipperSnapper although the opener only mentioned Pico W.','Added labeled pasted, paraphrased requirements grounded in J-S08.'),
('All nine groups','The clarification rationale was generic.','Recorded the specific uncertainty and why it changes the shortlist.'),
('JT04-S','The embedded option assumed access to programming equipment.','Made it conditional on a computer and suitable data cable.'),
('JT09-A','The 8 GB suggestion could imply unlimited future growth.','Added continued measurement and separated capacity from future workload fit.'),
('Research provenance','J-K12 cited technical documentation for our catalog date and choice policy.','Removed that card; provenance and policy stay outside the technical index.'),
('J-S04','Planned full capture returned 403 and no text.','Preserved the failed request; changed coverage to focused notes, not a full capture.')]
checks=[
('JT01','Both branches distinguish Linux and embedded applications; Pico can run embedded applications.'),
('JT02','No-solder branch uses fitted headers; bare-board alternatives flag assembly.'),
('JT03','Only W-family options preserve the tutorial; cloud and restock conditions are visible.'),
('JT04','Learning routes include setup and library differences, with no learner-outcome claims.'),
('JT05','Course approval comes only from fictional user context; skipped branch invents no approval.'),
('JT06','Board price excludes equipment and checkout charges; fitted headers honor no-solder constraints.'),
('JT07','Linux and mandatory Ethernet filter the answered choices; no throughput guarantee.'),
('JT08','Exact model matching differs from migration; no unconditional drop-in compatibility.'),
('JT09','3 GB is a user-supplied measurement, not a benchmark; extra RAM is not automatic speed.')]
report={'reviewer':'Codex, same author; not independent or human review','reviewed_on':'2026-09-09','scope':'18 variants / 54 choice presentations','findings':[dict(scope=a,issue=b,change=c) for a,b,c in findings],'group_checks':[dict(group_id=g,result=r) for g,r in checks],'status':'improved_reference_drafts_human_review_pending','limits':['No answer model, board or workload tested.','No live retailer availability or checkout total verified.','Development pairs are not a held-out evaluation.','All nine openers merit clarification; direct-answer and rejected-shortlist coverage is future work.']}
write('self-review.json',report)
lines=['# Self-review','','Same-agent editorial review on September 9. Human acceptance remains pending.','','## Improvements','']+['- **'+a+':** '+b+' '+c for a,b,c in findings]+['','## Per-job checks','']+['- **'+g+':** '+r for g,r in checks]+['','Initial drafts are retained in drafts/. No training or model inference has started.']
(ROOT/'SELF-REVIEW.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'reviewed_variants':18,'improvements':len(findings),'cards':len(corpus['cards'])}))

