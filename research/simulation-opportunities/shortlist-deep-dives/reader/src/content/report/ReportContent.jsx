import React, {useState} from 'react';
import {DataTable, Dropdown, ReportSection, RichNarrative, Tabs, TabPanel, useDataApp} from '../../data-app-public.jsx';

function previews(sources) {
  return Object.fromEntries(sources.filter(s=>['read','read and probed','opened','opened_outline','public_primary_source_opened','opened_public','opened_public_pdf','opened_public_partial'].includes(s.status)&&!String(s.access_notes).match(/confidential|login.only/i)).map(s=>[s.url,{title:s.title,summary:s.claim_supported,source:s.publisher,date:s.accessed,approvedForReport:true}]));
}

function InlineEvidence({value}) {
  const parts=String(value).split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g);
  return <span>{parts.map((text,i)=>{
    const link=text.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if(link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    if(text.startsWith('**')) return <strong key={i}>{text.slice(2,-2)}</strong>;
    if(text.startsWith('`')) return <code key={i}>{text.slice(1,-1)}</code>;
    return text;
  })}</span>;
}

function Chapter({chapter,queryId,rows,sourcePreviews}) {
  const tableBlocks=(chapter.blocks||[]).filter(b=>b.kind==='table');
  const queryIds=[queryId,...tableBlocks.map(b=>b.queryId)];
  const sourceRowsByQuery=Object.fromEntries([[queryId,rows],...tableBlocks.map(b=>[b.queryId,b.rows])]);
  return <ReportSection id={chapter.id} title={chapter.title} queryId={queryId} queryIds={queryIds} sourceRowsByQuery={sourceRowsByQuery} showHeading={false} className="deep-dive-chapter">
    {(chapter.blocks||[{kind:'prose',body:chapter.body}]).map((block,i)=>block.kind==='prose'?<RichNarrative key={i} id={chapter.id+':prose-'+i} value={block.body} sourcePreviews={sourcePreviews}/>:<div key={block.queryId} data-reviewed-rows className="research-comparison"><DataTable label={chapter.title} rows={block.rows} searchable={false} columns={block.columns.map(c=>({...c,renderCell:value=><InlineEvidence value={value}/>}))}/></div>)}
  </ReportSection>;
}

export function ReportContent() {
  const {snapshot,appTitle,canEdit,mode,setAppTitle}=useDataApp();
  const [view,setView]=useState('overview');
  const [areaId,setAreaId]=useState('ai-inference');
  const [part,setPart]=useState('study');
  const area=snapshot.areas.find(a=>a.id===areaId);
  const sources=area?.study?.sources||[];
  const sourcePreviews=previews(sources);
  const overviewSources=snapshot.areas.flatMap(a=>a.study?.sources||[]);
  const sourceBody=sources.map(s=>'### '+s.id+' · '+s.title+'\n\n['+s.url+']('+s.url+')\n\n'+s.claim_supported+'\n\n**Access:** '+s.status.replace(/_/g,' ')+'. '+s.access_notes).join('\n\n');
  return <article className="report-content six-area-report" aria-label="BuildMate shortlist research">
    <header className="report-hero">
      <h1 data-data-app-title contentEditable={canEdit&&mode==='edit'} suppressContentEditableWarning onBlur={e=>canEdit&&mode==='edit'&&setAppTitle(e.currentTarget.textContent.trim()||appTitle)}>{appTitle}</h1>
      <RichNarrative id="shortlist:intro" value="A closer look at accessible catalogs, useful simulations, and evidence for the six areas you selected."/>
    </header>
    <Tabs id="shortlist-views" label="Report views" items={[{id:'overview',label:'Overview'},{id:'deep-dives',label:'Six deep dives'}]} value={view} onChange={setView}/>
    <TabPanel tabsId="shortlist-views" tabId={view} active>
      {view==='overview' ? <>
        {snapshot.overview.map(chapter=><Chapter key={chapter.id} chapter={chapter} queryId="comparison" rows={snapshot.queries.comparison.rows} sourcePreviews={previews(overviewSources)}/>)}
      </> : <>
        <div className="shortlist-controls"><Dropdown label="Research area" showLabel value={areaId} choices={snapshot.areas.map(a=>a.id)} choiceLabels={Object.fromEntries(snapshot.areas.map(a=>[a.id,a.title]))} onChange={value=>{setAreaId(value);setPart('study');}}/></div>
        {area.pending ? <RichNarrative id={area.id+':pending'} value="This research area is still being completed."/> : <>
          <Tabs id="study-parts" label="Area content" items={[{id:'study',label:'Read the study'},{id:'sources',label:'Sources & access'}]} value={part} onChange={setPart}/>
          <TabPanel tabsId="study-parts" tabId={part} active>
            {part==='study' ? area.sections.map(chapter=><Chapter key={chapter.id} chapter={chapter} queryId={area.id} rows={sources} sourcePreviews={sourcePreviews}/>) : <ReportSection id={area.id+'-source-register'} queryId={area.id} sourceRows={sources} title={area.title+' — sources'} showHeading={false} className="source-register"><RichNarrative id={area.id+':source-register'} value={sourceBody} sourcePreviews={sourcePreviews}/></ReportSection>}
          </TabPanel>
        </>}
      </>}
    </TabPanel>
  </article>;
}
