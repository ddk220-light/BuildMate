"""Apply this bounded revision to the existing Studio UI; no runtime dependencies."""
from pathlib import Path
root = Path(__file__).resolve().parent

def replace(path, pairs):
    text = path.read_text(encoding='utf-8')
    for before, after in pairs:
        assert before in text, (path, before[:90])
        text = text.replace(before, after)
    path.write_text(text, encoding='utf-8')

replace(root/'client/Jobs.tsx', [
    ('Opening the buying jobs', 'Opening the customer jobs'),
    ("'s buying jobs", "'s customer jobs"),
    ('Each job describes a buying situation and desired progress. Specific projects and conversations come afterward.', 'Each job describes desired progress in a situation. Conversations are concrete examples of pursuing it.'),
    ('Refine the buying job.', 'Refine the customer job.'),
])
replace(root/'client/App.tsx', [
    ("const [workspace, setWorkspace]", "const [conversationSet, setConversationSet] = useState('current');\n  const [workspace, setWorkspace]"),
    ("setBranchFilter('all'); };", "setBranchFilter('all'); setConversationSet('current'); };"),
    ("resetFilters(); selectRecord(item);", "resetFilters(); if (item.kind === 'conversations' && item.data.conversation_set !== 'customer_jobs_v2') setConversationSet('historical'); selectRecord(item);"),
    ("const kindRecords = workspace?.records.filter(item => item.kind === currentKind) || [];", "const kindRecords = workspace?.records.filter(item => item.kind === currentKind && (currentKind !== 'conversations' || conversationSet === 'all' || (conversationSet === 'current' ? item.data.conversation_set === 'customer_jobs_v2' : item.data.conversation_set !== 'customer_jobs_v2'))) || [];"),
    ('BuildMate buying jobs', 'BuildMate customer jobs'),
    ('<><select aria-label="Persona filter"', '<><select aria-label="Conversation set" value={conversationSet} onChange={event => { if (!canLeave()) return; const value = event.target.value; setConversationSet(value); setPersonaFilter(\'all\'); setJobFilter(\'all\'); setBranchFilter(\'all\'); selectRecord(workspace.records.find(item => item.kind === \'conversations\' && (value === \'all\' || (value === \'current\' ? item.data.conversation_set === \'customer_jobs_v2\' : item.data.conversation_set !== \'customer_jobs_v2\'))) || null); }}><option value="current">Current customer-job examples</option><option value="historical">Earlier development drafts</option><option value="all">All saved conversations</option></select><select aria-label="Persona filter"'),
    ('All personas · includes older drafts', 'All personas'),
    ('Buying job filter', 'Customer job filter'),
    ('All buying jobs', 'All customer jobs'),
    ('Both clarification branches', 'All conversation paths'),
    ('<option value="answered">Question answered</option>', '<option value="direct">Direct choices · no question</option><option value="answered">Question answered</option>'),
])
replace(root/'client/Editors.tsx', [
    ('<Section title="Buying job"', '<Section title="Customer job"'),
    ('{str(data.conversation_group_id)} · Question {str(data.branch)}', "{str(data.conversation_group_id)} · {data.branch === 'direct' ? 'Direct choices · no clarification needed' : 'Question ' + str(data.branch)}"),
    ('This pair shares one opener. Each version offers three choices after the optional question is answered or skipped.', "{data.branch === 'direct' ? 'The opening request already supplies enough context to offer three choices.' : 'One opener, one relevant optional question. Compare the choices when it is answered or skipped.'}"),
])
folder = root.parent/'research/raspberry-pi-rag/2026-09-09-customer-jobs'
replace(folder/'jobs.seed.json', [('Find a achievable', 'Find an achievable')])
replace(folder/'author-conversations.mjs', [
    ('these choices do not require a Pico comparison.', 'the board must support a maintained Linux installation.'),
    (' There is no need to ask about Linux or Wi-Fi to answer your stated task.', ''),
    ('manufacturer-supported computer route', 'documented Home Assistant installation route'),
])
print('Updated existing jobs and conversation screens.')
