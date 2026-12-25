# Expanded reader verification — September 10, 2026

Published destination: https://dragonstar.tail82a190.ts.net:8445/

The shared Data app build passed its authored-content and runtime checks. The final build manifest is `reader/dist/data-app-build.json`; both the HTML and its full snapshot sidecar are served from that directory.

Checks completed:

- All 180 original idea IDs have expanded descriptions across the three description files. The source snapshot contains 180 entries, including 70 dedicated B2B entries; 46 entries have one saved source. Rankings and source associations come directly from the existing `ranked-ideas.json`.
- The live Tailnet page rendered 180 idea entries. Switching to B2B rendered 70 entries in its separate ranking order.
- Search for “solar” produced 10 entries. Within the Finance topic, “refinance” produced two entries; clearing the search with ordinary keyboard input restored all 10 Finance entries.
- The Research Report view rendered 11 narrative chapters, including the recommendations and architecture, without undefined-value placeholders.
- Source links appeared beneath individual entries, including the Amazon S3 and Cloudflare R2 links in the first entry. The page contains all 401 idea-to-source link associations, including additional links inside disclosures.
- Desktop screenshot inspected for readability and the visible view switcher. Browser error log was empty after visiting the idea and narrative views on Tailnet.
- Tailscale Serve confirmed the dedicated HTTPS port 8445, proxying only the report's loopback server on 4328.

This was a report-reading and hosting revision. The original source sites were not all re-fetched; link mappings retain their September 9 research context. Browser checks covered the changed desktop views and controls, not every source site's availability or a separate mobile-device pass. No existing app deployment, production database, or model training was changed.
