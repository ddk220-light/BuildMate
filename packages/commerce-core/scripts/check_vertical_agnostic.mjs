// Exit-criteria check: the core (contracts, orchestrator, protocol, prompt, universal tools/verifiers)
// must contain ZERO vertical-specific vocabulary. Fails (exit 1) if any banned term appears.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "src");
const CORE_FILES = [
  "contracts.ts", "orchestrator.ts", "protocol.ts", "prompt.ts", "session.ts", "registry.ts", "llm.ts", "store.ts", "text.ts",
  "tools/universal.ts", "verifiers/universal.ts",
];
const BANNED = [
  "gift", "recipient", "occasion", "vibe", "anniversary", "birthday", "rakhi", "photo lamp", "engrav", "caricature",
  "led", "resistor", "breadboard", "arduino", "pico", "voltage", "solder", "jumper", "ohm",
  "cookware", "induction", "skillet", "pan ", "nonstick", "oven",
  "zocivoci", "zoci", "lemonade", "confetti", "robocraze", "pimoroni", "ourplace", "our place",
  "pincode", "hinglish",
];

let failures = 0;
for (const f of CORE_FILES) {
  const lines = readFileSync(join(SRC, f), "utf-8").split(/\r?\n/);
  lines.forEach((line, i) => {
    const l = line.toLowerCase();
    for (const term of BANNED) {
      const re = term === "led" ? /\bleds?\b/ : term === "ohm" ? /\bohms?\b/ : null;
      const hit = re ? re.test(l) : l.includes(term);
      if (hit) {
        failures++;
        console.log(`  ${f}:${i + 1}  "${term}"  →  ${line.trim().slice(0, 120)}`);
      }
    }
  });
}
console.log(failures === 0 ? `PASS: ${CORE_FILES.length} core files contain zero vertical-specific terms.` : `FAIL: ${failures} vertical-specific references in core files.`);
process.exit(failures === 0 ? 0 : 1);
