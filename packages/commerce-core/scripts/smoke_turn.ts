// Quick one-turn smoke test: node packages/commerce-core/scripts/smoke_turn.ts <store> "<message>" [imagePath]
import { readFileSync } from "node:fs";
import { openAiCompatClient } from "../src/llm.ts";
import { runTurn } from "../src/orchestrator.ts";
import { loadSkill } from "../src/registry.ts";
import { createSession } from "../src/session.ts";
import { loadLocale, loadStore } from "../src/store.ts";

const [slug, text, img] = process.argv.slice(2);
const store = loadStore(slug);
const skills = await Promise.all(store.manifest.skills.map((s) => loadSkill(s)));
const locale = loadLocale(store.manifest.locale);
const llm = openAiCompatClient(process.env.LLM_URL || "http://127.0.0.1:8766", process.env.LLM_LABEL || "raw-e4b");
const imageDataUrl = img ? `data:image/jpeg;base64,${readFileSync(img).toString("base64")}` : null;
const out = await runTurn({ llm, store, skills, locale, session: createSession(store.manifest.locale), userText: text, imageDataUrl });
console.log("TRACE:", JSON.stringify({ ...out.trace, raw_final: out.trace.raw_final.slice(0, 1500) }, null, 2));
console.log("RESPONSE:", JSON.stringify(out.response, null, 2));
console.log("SESSION:", JSON.stringify({ slots: out.session.slots, constraints: out.session.constraints, owned: out.session.owned }, null, 2));
