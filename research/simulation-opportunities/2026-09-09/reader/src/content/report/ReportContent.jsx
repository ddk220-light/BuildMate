import React, { useState } from 'react';
import { Dropdown, ReportSection, RichNarrative, Tabs, TabPanel, useDataApp } from '../../data-app-public.jsx';

const tabs = [{id:'all-ideas',label:'All 180 ideas'},{id:'b2b-ideas',label:'B2B · 70 ideas'},{id:'research-report',label:'Research report'}];
const domainNames = {energy:'Power & solar',finance:'Finance',healthcare:'Healthcare',pets:'Pets',lego:'LEGO & STEM',electronics:'Electronics',home_automation:'Home automation',garden:'Gardens & irrigation',home_space:'Home & space',mobility:'Mobility & outdoors',fabrication:'Making & fabrication',business:'Business operations',erp:'ERP & business software',logistics:'Shipping & fulfillment',marketing:'Marketing',cloud_it:'Cloud & IT',manufacturing:'Manufacturing',workforce:'Workforce & services'};

function Idea({idea,business}) {
  const shown=idea.sources.slice(0,2);
  const previews=Object.fromEntries(idea.sources.map(s=>[s.url,{title:s.title,summary:s.note,source:s.publisher,approvedForReport:true}]));
  const sourceText=shown.map(s=>'['+s.title+']('+s.url+')').join('  ·  ');
  return <ReportSection id={'idea-'+idea.id} title={idea.title} queryId={'idea-'+idea.id} sourceRows={[idea]} showHeading={false} className="idea-entry">
    <div className="idea-meta" data-reviewed-rows><span>#{business ? idea.businessRank : idea.rank}</span><span>{domainNames[idea.domain]}</span>{idea.business && <span className="idea-business">B2B</span>}</div>
    <RichNarrative id={'idea-'+idea.id+':description'} value={'### '+idea.title+'\n\n'+idea.description} label="Edit idea description" />
    <div className="idea-sources" data-reviewed-rows>
      <span className="source-label">{idea.sources.length===1?'1 saved source':'Sources'}</span>
      <RichNarrative id={'idea-'+idea.id+':links'} value={sourceText} sourcePreviews={previews} label="Source links" />
      {idea.sources.length>2 && <details><summary>{idea.sources.length-2} more {idea.sources.length===3?'source':'sources'}</summary><RichNarrative id={'idea-'+idea.id+':more-links'} value={idea.sources.slice(2).map(s=>'- ['+s.title+']('+s.url+')').join('\n')} sourcePreviews={previews} /></details>}
    </div>
  </ReportSection>;
}

function ResearchReport({snapshot}) {
  return <div className="research-chapters">{snapshot.report.chapters.map(chapter=>{
    let value=chapter.body;
    const name=value.startsWith('## Ten B2B')?'b2b':value.startsWith('## Ten directions')?'overall':null;
    if(name) value+='\n\n'+snapshot.shortlists[name].map((x,i)=>(i+1)+'. **'+x.label+'** — '+x.reason).join('\n');
    if(value.includes('The alternative weighting table')) {
      const rows=snapshot.legacyDatasets.sensitivity;
      value+='\n\n| Idea | Balanced rank | Prototype rank | Business rank |\n|---|---:|---:|---:|\n'+rows.map(x=>'| '+x.title+' | '+x.balanced_rank+' | '+x.prototype_rank+' | '+x.business_rank+' |').join('\n');
    }
    return <ReportSection key={chapter.id} id={'research-'+chapter.id} title={value.split('\n')[0].replace(/^#+\s*/, '')} queryId="ideas" sourceRows={snapshot.queries.ideas.rows} showHeading={false}>
      <RichNarrative id={'research-'+chapter.id+':body'} value={value} />
    </ReportSection>;
  })}</div>;
}

export function ReportContent() {
  const {snapshot,appTitle,canEdit,mode,setAppTitle}=useDataApp();
  const [view,setView]=useState('all-ideas');
  const [searches,setSearches]=useState({});
  const [domains,setDomains]=useState({});
  const business=view==='b2b-ideas';
  const search=searches[view]||'';
  const domain=domains[view]||'all';
  const all=snapshot.queries.ideas.rows;
  const candidates=all.filter(i=>!business||i.business);
  const choices=['all',...new Set(candidates.map(i=>i.domain))];
  const needle=search.toLowerCase().trim();
  const shown=candidates.filter(i=>(domain==='all'||i.domain===domain)&&(!needle||(i.title+' '+i.description+' '+domainNames[i.domain]+' '+i.id).toLowerCase().includes(needle))).sort((a,b)=>business?a.businessRank-b.businessRank:a.rank-b.rank);
  return <article className="report-content opportunity-reader" aria-label="BuildMate opportunity research">
    <header className="report-hero">
      <h1 data-data-app-title contentEditable={canEdit&&mode==='edit'} suppressContentEditableWarning onBlur={e=>canEdit&&mode==='edit'&&setAppTitle(e.currentTarget.textContent.trim()||appTitle)}>{appTitle}</h1>
      <RichNarrative id="ideas:intro" value={view==='research-report'?'The recommendations, architecture, and reasoning behind the opportunity research.':'Browse the customer’s decision, what the simulation would show, and the original sources for each idea.'} />
    </header>
    <Tabs id="report-views" label="Report views" items={tabs} value={view} onChange={setView}/>
    <TabPanel tabsId="report-views" tabId={view} active className="idea-view">
    {view==='research-report'?<ResearchReport snapshot={snapshot}/>:<>
      <div className="idea-controls">
        <label className="idea-search"><span>Find an idea</span><input type="search" aria-label="Search ideas" placeholder="Try solar, shipping, LEGO…" value={search} onChange={e=>setSearches({...searches,[view]:e.target.value})}/></label>
        <Dropdown label="Topic" showLabel allLabel="All topics" value={domain} choices={choices} choiceLabels={domainNames} onChange={value=>setDomains({...domains,[view]:value})}/>
      </div>
      <div className="idea-list-intro">
        <p data-reviewed-rows><strong>{shown.length}</strong> of {candidates.length} ideas{business?' · business-first ranking':' · balanced ranking'}.</p>
        <RichNarrative id={'ideas:'+view+':note'} value={business?'These 70 are included in the full 180. Other topics also contain business applications.':'The 70 dedicated B2B ideas are included here. Rankings are research judgments, not measured market demand.'}/>
        <details className="reading-note"><summary>About the source links</summary><p>Two original sources are visible where available; 46 ideas had only one saved source. Additional sources are under “more sources.” Links support the underlying rules, data, or existing tools; the product ideas remain proposals.</p></details>
      </div>
      <div className="idea-list">{shown.map(idea=><Idea key={idea.id} idea={idea} business={business}/>)}</div>
      {!shown.length&&<p>No ideas match this search and topic. Clear the search or choose All topics.</p>}
    </>}
    </TabPanel>
  </article>;
}
