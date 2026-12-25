"""Assemble the authored report and its full evidence appendix from saved research."""
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parent

def main():
    ranking=json.loads((ROOT/'ranked-ideas.json').read_text(encoding='utf-8'))
    pieces=[(ROOT/name).read_text(encoding='utf-8').strip() for name in
            ('report-opening.md','report-shortlists.md','report-core.md','report-deep-dives.md','report-method.md')]
    pieces.append('## Full ranking of all 180 ideas\n\nThis is the score-based balanced ranking of the raw proposals. Gates remain visible. The recommendation priorities above separately group related variants and apply the B2B direction. Detailed inputs, engines, source references, and alternative scores are preserved in the supporting domain files and ranked-ideas.json.\n\n[[TABLE:all]]')
    pieces.append('## Full ranking of the dedicated B2B research\n\nThese 70 ideas come from the seven business specialists: business operations, ERP, logistics, marketing, cloud/IT, manufacturing, and workforce. They are sorted by the business-first score. Additional business crossovers in other domains remain in the overall inventory.\n\n[[TABLE:all-b2b]]')
    inventory=['# Research source inventory','','Primary links and access notes for the opportunity study. A listed source supports the recorded claim; it does not validate every proposed product feature.']
    appendix=['## Sources and domain research','','The report cites decisive sources beside the claims they support. This complete inventory lists the sources collected across the specialist briefs, with duplicate URLs shown once. Source access notes, claim mappings, and dates are preserved in sources.md and each domain JSON file. Domain briefs contain the ten detailed proposals per topic.']
    seen=set()
    for domain in ranking['domains']:
        name=domain['domain']
        title=name.replace('_',' ').title()
        appendix += ['',f'### {title}',f'[Read the {title.lower()} brief](/{(ROOT/(name+".md")).as_posix()})']
        inventory += ['',f'## {title}']
        for s in [s for s in ranking['sources'] if s['domain']==name]:
            inventory += ['',f'### {s["id"]}: {s["title"]}',f'[{s["publisher"]}]({s["url"]}) — published/updated: {s["published_or_updated"] or "not stated"}; accessed: {s["accessed"]}.',s['claim_supported'],s['access_notes']]
            if s['url'] not in seen:
                seen.add(s['url'])
                appendix.append(f'- [{s["title"]}]({s["url"]}) — {s["publisher"]}')
    appendix += ['', '### Architecture and wider market context']
    for s in json.loads((ROOT/'root-sources.json').read_text(encoding='utf-8')):
        inventory += ['',f'## {s["title"]}',f'[{s["publisher"]}]({s["url"]}) — {s["published_or_updated"]}; accessed: {s["accessed"]}.',s['claim_supported'],s['access_notes']]
        if s['url'] not in seen:
            seen.add(s['url'])
            appendix.append(f'- [{s["title"]}]({s["url"]}) — {s["publisher"]}')
    pieces.append('\n'.join(appendix))
    (ROOT/'sources.md').write_text('\n'.join(inventory)+'\n',encoding='utf-8')
    report='\n\n'.join(pieces)+'\n'
    (ROOT/'report.md').write_text(report,encoding='utf-8')
    print(json.dumps(dict(report_words=len(report.split()),source_urls=len(seen),domain_briefs=len(ranking['domains']))))

if __name__=='__main__':
    main()
