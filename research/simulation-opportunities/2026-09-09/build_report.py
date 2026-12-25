"""Package the authored research manuscript and reviewed ranking for the report reader."""
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GATE_SQL = """SELECT CASE gate WHEN 'pass' THEN 'Pass' WHEN 'conditional' THEN 'Conditional' ELSE 'Defer' END AS gate, COUNT(*) AS count
FROM research_ideas
GROUP BY gate
ORDER BY CASE research_ideas.gate WHEN 'pass' THEN 1 WHEN 'conditional' THEN 2 ELSE 3 END"""

def table(table_id, dataset, title, columns, sort_field='rank'):
    return dict(id=table_id, title=title, dataset=dataset, sourceId=f'ranking-{dataset}',
                defaultSort=dict(field=sort_field, direction='asc'),
                columns=[dict(field=key, label=label, type='text' if key not in ('rank','score','balanced_rank','business_rank','prototype_rank') else 'number') for key,label in columns])

def main():
    ranking = json.loads((ROOT/'ranked-ideas.json').read_text(encoding='utf-8'))
    selection = json.loads((ROOT/'shortlists.json').read_text(encoding='utf-8'))
    ideas = {i['id']: i for i in ranking['ideas']}
    datasets = {}
    for name in ('overall','b2b'):
        assert len(selection[name]) == 10
        assert len({item['id'] for item in selection[name]}) == 10
        assert {item['id'] for item in selection[name]} <= set(ideas)
        datasets[name] = []
        for n, item in enumerate(selection[name],1):
            idea = ideas[item['id']]
            datasets[name].append(dict(rank=n, title=item['label'], score=idea['business_score' if name=='b2b' else 'balanced_score'],
                                      domain=idea['domain'], goal=idea['goal'], visual_description=idea['visual'], reason=item['reason'], gate=idea['gate'],
                                      id=idea['id'], balanced_rank=idea['balanced_rank'], business_rank=idea['business_rank'], prototype_rank=idea['prototype_rank'],
                                      **idea['scores']))
    datasets['all_ideas'] = [dict(rank=i['balanced_rank'], title=i['title'], id=i['id'], domain=i['domain'], score=i['balanced_score'], gate=i['gate'], goal=i['goal'],
                                balanced_rank=i['balanced_rank'], business_rank=i['business_rank'], prototype_rank=i['prototype_rank'], **i['scores']) for i in ranking['ideas']]
    datasets['all_b2b'] = sorted([dict(rank=i['dedicated_b2b_rank'], title=i['title'], domain=i['domain'], score=i['business_score'], gate=i['gate']) for i in ranking['ideas'] if 'dedicated_b2b_rank' in i], key=lambda row: row['rank'])
    datasets['sensitivity'] = [dict(rank=n, title=ideas[item['id']]['title'], balanced_rank=ideas[item['id']]['balanced_rank'], prototype_rank=ideas[item['id']]['prototype_rank'], business_rank=ideas[item['id']]['business_rank']) for n,item in enumerate(selection['b2b'],1)]
    connection=sqlite3.connect(':memory:')
    connection.row_factory=sqlite3.Row
    score_keys=list(ranking['weights']['balanced'])
    columns=['id','title','domain','goal','visual_description','gate','dedicated_b2b']+score_keys
    connection.execute('CREATE TABLE research_ideas ('+', '.join(columns)+')')
    connection.executemany('INSERT INTO research_ideas VALUES ('+', '.join('?' for _ in columns)+')',
                          [(i['id'],i['title'],i['domain'],i['goal'],i['visual'],i['gate'],int('dedicated_b2b_rank' in i),*[i['scores'][k] for k in score_keys]) for i in ideas.values()])
    connection.execute('CREATE TABLE research_shortlists (list_name, rank, id, title, reason)')
    connection.executemany('INSERT INTO research_shortlists VALUES (?, ?, ?, ?, ?)',
                          [(name,n,item['id'],item['label'],item['reason']) for name,items in selection.items() for n,item in enumerate(items,1)])
    score_sql=',\n'.join('('+ ' + '.join(f'{key} * {weight}' for key,weight in weights.items())+f') / 5.0 AS {profile}_score' for profile,weights in ranking['weights'].items())
    cte='WITH scored AS (SELECT research_ideas.*,\n'+score_sql+'\nFROM research_ideas),\nranked AS (SELECT scored.*,\n'+',\n'.join(f'ROW_NUMBER() OVER (ORDER BY {profile}_score DESC, id) AS {profile}_rank' for profile in ranking['weights'])+'\nFROM scored)\n'
    rating_fields=', '.join('r.'+key for key in score_keys)
    query_by_dataset={}
    for name in ('overall','b2b'):
        profile='business' if name=='b2b' else 'balanced'
        query_by_dataset[name]=cte+f"SELECT s.rank, s.title, r.{profile}_score AS score, r.domain, r.goal, r.visual_description, s.reason, r.gate, r.id, r.balanced_rank, r.business_rank, r.prototype_rank, {rating_fields}\nFROM ranked r JOIN research_shortlists s ON r.id=s.id\nWHERE s.list_name='{name}' ORDER BY s.rank"
    query_by_dataset['all_ideas']=cte+f'SELECT r.balanced_rank AS rank, r.title, r.id, r.domain, r.balanced_score AS score, r.gate, r.goal, r.balanced_rank, r.business_rank, r.prototype_rank, {rating_fields}\nFROM ranked r ORDER BY r.balanced_rank'
    query_by_dataset['all_b2b']=cte+'SELECT ROW_NUMBER() OVER (ORDER BY business_score DESC, id) AS rank, title, domain, business_score AS score, gate\nFROM ranked WHERE dedicated_b2b=1 ORDER BY rank'
    query_by_dataset['sensitivity']=cte+"SELECT s.rank, r.title, r.balanced_rank, r.prototype_rank, r.business_rank\nFROM ranked r JOIN research_shortlists s ON r.id=s.id\nWHERE s.list_name='b2b' ORDER BY s.rank"
    for name,query in query_by_dataset.items():
        rows=[dict(row) for row in connection.execute(query).fetchall()]
        assert rows==datasets[name], f'SQL and saved research ranking disagree: {name}'
        datasets[name]=rows
    datasets['gate_counts'] = [dict(row) for row in connection.execute(GATE_SQL).fetchall()]
    assert datasets['gate_counts']==[dict(gate=g.title(),count=sum(i['gate']==g for i in ideas.values())) for g in ('pass','conditional','defer')]
    connection.close()
    source_records = ranking['sources'] + json.loads((ROOT/'root-sources.json').read_text(encoding='utf-8'))
    sources = [dict(id=f'ranking-{name}', label=f'Opportunity ratings: {name}', path='ranked-ideas.json', query=dict(description='build_report.py loads raw ratings and descriptions from ranked-ideas.json into the in-memory research_ideas table and curated selections from shortlists.json into research_shortlists. This query calculates the displayed weighted scores and ordinal positions; results are checked against rank.py. Analyst judgments, not measured demand.',sql=query,language='sql',engine='SQLite',tables_used=['research_ideas','research_shortlists'] if 'research_shortlists' in query else ['research_ideas'],metric_definitions='Weighted score = sum(rating * criterion weight) / 5. Equal scores are ties; ID ordering gives reproducible row positions. Curated shortlist priorities are supplied judgments, distinct from score-based ranks.')) for name,query in query_by_dataset.items()]
    sources.append(dict(id='gate-counts',label='Count of proposals by reviewed scope gate',path='ranked-ideas.json',query=dict(description='build_report.py loads the 180 idea IDs and gate labels from ranked-ideas.json into an in-memory research_ideas table and executes this aggregation. Each proposal contributes once.',sql=GATE_SQL,language='sql',engine='SQLite',tables_used=['research_ideas'],metric_definitions='Count of proposals classified pass, conditional, or defer by the specialist scope assessment; no measured market demand or implemented-product status.')))
    for source in source_records:
        sources.append(dict(id=source.get('key',source['id']), label=source['title'], url=source['url'], path=source['url'],
                            query=dict(description=f"{source['publisher']}. Published/updated: {source['published_or_updated'] or 'not stated'}. Accessed {source['accessed']}. {source['claim_supported']} {source['access_notes']}")))
    common=[('rank','Priority'),('title','Opportunity'),('score','Score / 100'),('reason','Why consider it')]
    tables=[table('overall','overall','Overall shortlist',common), table('b2b','b2b','B2B shortlist',common),
            table('sensitivity','sensitivity','Alternative priorities',[('rank','B2B shortlist position'),('title','Opportunity'),('balanced_rank','Balanced rank'),('prototype_rank','Prototype rank'),('business_rank','Business rank')]),
            table('all','all_ideas','All 180 researched ideas',[('rank','Rank'),('title','Idea'),('domain','Domain'),('score','Score / 100'),('gate','Scope gate')]),
            table('all-b2b','all_b2b','All 70 dedicated B2B ideas',[('rank','Rank'),('title','Idea'),('domain','Domain'),('score','Business score / 100'),('gate','Scope gate')])]
    charts=[dict(id='gates',title='Proposals by scope gate',subtitle='Most ideas still need a material requirement resolved before a first prototype.',type='bar',dataset='gate_counts',sourceId='gate-counts',encodings=dict(x=dict(field='gate',type='nominal',label='Scope gate'),y=dict(field='count',type='quantitative',label='Number of ideas',aggregate='none',format='number')),valueFormat='number',layout='full',labels=dict(values='all'),settings=dict(sort='none',showValues=True),intent='distribution')]
    text=(ROOT/'report.md').read_text(encoding='utf-8')
    sections=[]
    for line in text.splitlines():
        if line.startswith('## ') or not sections:
            sections.append([])
        sections[-1].append(line)
    blocks=[]
    for section in sections:
        body='\n'.join(section).strip()
        # Native figure markers split prose while preserving report reading order.
        while '[[' in body:
            before,rest=body.split('[[',1)
            marker,body=rest.split(']]',1)
            kind,name=marker.split(':',1)
            if before.strip(): blocks.append(dict(id=f'section-{len(blocks)}',type='markdown',body=before.strip()))
            if kind=='TABLE': blocks.append(dict(id=f'table-{name}',type='table',tableId=name))
            elif kind=='CHART': blocks.append(dict(id=f'chart-{name}',type='chart',chartId=name))
            else: raise ValueError(marker)
        if body.strip(): blocks.append(dict(id=f'section-{len(blocks)}',type='markdown',body=body.strip()))
    title=text.splitlines()[0].removeprefix('# ').strip()
    generated_at=datetime.now(timezone.utc).isoformat(timespec='seconds')
    artifact=dict(surface='report', manifest=dict(version=1,surface='report',title=title,description='A researched market and architecture assessment for interactive simulation-led decisions.',generatedAt=generated_at,blocks=blocks,tables=tables,cards=[],charts=charts,filters=[],sources=sources),snapshot=dict(version=1,generatedAt=generated_at,status='ready',datasets=datasets,accessIssues=[]),sources=sources)
    (ROOT/'artifact.json').write_text(json.dumps(artifact,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(dict(blocks=len(blocks),tables=len(tables),ideas=len(ideas),source_records=len(source_records))))

if __name__ == '__main__':
    main()
