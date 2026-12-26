// Populate voice_profile and unmet_request_policy on all Commerce v2 store manifests.
// Run: node pipeline/commerce/update_store_profiles.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const STORES_DIR = join(ROOT, "research", "commerce-data", "stores");

const PROFILES = {
  zocivoci: {
    voice_profile: { persona: "warm_consultant", warmth: "high", conciseness: "balanced", upsell_posture: "proactive" },
    unmet_request_policy: { mode: "direct_contact_exception", contact: { channel: "email/WhatsApp", address: "qc.zvlamps@gmail.com", note: "for custom, rush, or international quote requests" } },
  },
  lemonade: {
    voice_profile: { persona: "quiet_luxury", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "capture_followup_log", contact: { channel: "concierge", note: "bespoke team checks studio availability and follows up" } },
  },
  confetti: {
    voice_profile: { persona: "playful_witty", warmth: "high", conciseness: "balanced", upsell_posture: "proactive" },
    unmet_request_policy: { mode: "polite_online_only", contact: null },
  },
  robocraze: {
    voice_profile: { persona: "crisp_technical", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "capture_followup_log", contact: { channel: "sales_log", note: "for out-of-stock parts or college lab bulk quotes" } },
  },
  pimoroni: {
    voice_profile: { persona: "playful_witty", warmth: "balanced", conciseness: "balanced", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "polite_online_only", contact: null },
  },
  ourplace: {
    voice_profile: { persona: "warm_consultant", warmth: "balanced", conciseness: "balanced", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "escalate_human", contact: { channel: "CX chat", note: "connect with a live Our Place specialist" } },
  },
  soundcraft_eu: {
    voice_profile: { persona: "crisp_technical", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "escalate_human", contact: { channel: "audio specialist chat", note: "EU studio team can assist live" } },
  },
  trailform_us: {
    voice_profile: { persona: "warm_consultant", warmth: "balanced", conciseness: "balanced", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "capture_followup_log", contact: { channel: "gear_log", note: "team checks warehouse restocks and sizing exceptions" } },
  },
  atelier_nomad: {
    voice_profile: { persona: "quiet_luxury", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "direct_contact_exception", contact: { channel: "email", address: "studio@ateliernomad.example", note: "for bespoke engraving or bulk orders" } },
  },
  chai_and_craft: {
    voice_profile: { persona: "warm_consultant", warmth: "high", conciseness: "balanced", upsell_posture: "proactive" },
    unmet_request_policy: { mode: "capture_followup_log", contact: { channel: "festive_desk", note: "team checks custom hamper availability" } },
  },
  mitti_and_bloom: {
    voice_profile: { persona: "quiet_luxury", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
    unmet_request_policy: { mode: "direct_contact_exception", contact: { channel: "email", address: "hello@mittiandbloom.example", note: "for custom studio ceramic runs" } },
  },
  rigforge_us: {
    voice_profile: { persona: "crisp_technical", warmth: "minimal", conciseness: "brief", upsell_posture: "none" },
    unmet_request_policy: { mode: "polite_online_only", contact: null },
  },
};

for (const [slug, patch] of Object.entries(PROFILES)) {
  const p = join(STORES_DIR, slug, "manifest.json");
  if (!existsSync(p)) continue;
  const m = JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""));
  m.voice_profile = patch.voice_profile;
  m.unmet_request_policy = patch.unmet_request_policy;
  writeFileSync(p, JSON.stringify(m, null, 2));
  console.log(`Updated ${slug}: voice=${patch.voice_profile.persona} unmet=${patch.unmet_request_policy.mode}`);
}
