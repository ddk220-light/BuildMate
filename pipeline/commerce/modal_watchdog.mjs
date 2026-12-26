// Independent local CPU-only watchdog for Modal H100 jobs.
// Runs every 60s (max 4h). Stops any `buildmate-commerce*` or ephemeral Modal app if:
//   - heartbeat.active === false
//   - no activity/progress for > 5 minutes (300,000 ms)
//   - total runtime exceeds heartbeat.max_runtime_ms (default 45 min)
// Does NOT touch the 4 pre-existing deployed apps with tasks === "0".
//
// Usage:
//   node pipeline/commerce/modal_watchdog.mjs --check-once
//   node pipeline/commerce/modal_watchdog.mjs --daemon
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MODAL_EXE = join(ROOT, "deploy", "modal", ".venv", "Scripts", "modal.exe");
const STATE_DIR = join(ROOT, "train", "commerce");
const HEARTBEAT_PATH = join(STATE_DIR, ".modal_heartbeat.json");
const PID_PATH = join(STATE_DIR, ".modal_watchdog.pid");
const LOG_PATH = join(STATE_DIR, "modal_watchdog.log");

const CHECK_INTERVAL_MS = 60_000;
const STALE_TIMEOUT_MS = 300_000; // 5 minutes without activity -> KILL
const DEFAULT_MAX_RUNTIME_MS = 2_700_000; // 45 minutes hard cap
const MAX_LIFETIME_MS = 4 * 60 * 60_000; // 4 hours max daemon life

const CHECK_ONCE = process.argv.includes("--check-once");
mkdirSync(STATE_DIR, { recursive: true });

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  try {
    appendFileSync(LOG_PATH, line, "utf-8");
  } catch {}
  console.log(line.trim());
}

function readHeartbeat() {
  if (!existsSync(HEARTBEAT_PATH)) {
    return { active: false, job: "none", last_activity_ms: 0, started_ms: 0, max_runtime_ms: DEFAULT_MAX_RUNTIME_MS };
  }
  try {
    return JSON.parse(readFileSync(HEARTBEAT_PATH, "utf-8"));
  } catch {
    return { active: false, job: "corrupt", last_activity_ms: 0, started_ms: 0, max_runtime_ms: DEFAULT_MAX_RUNTIME_MS };
  }
}

function writeHeartbeat(hb) {
  writeFileSync(HEARTBEAT_PATH, JSON.stringify(hb, null, 2), "utf-8");
}

function modalEnv() {
  return { ...process.env, PYTHONUTF8: "1", PYTHONIOENCODING: "utf-8" };
}

function listApps() {
  const out = execFileSync(MODAL_EXE, ["app", "list", "--json"], {
    encoding: "utf-8",
    env: modalEnv(),
    timeout: 30_000,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return JSON.parse(out);
}

function stopApp(appId) {
  execFileSync(MODAL_EXE, ["app", "stop", "-y", appId], {
    encoding: "utf-8",
    env: modalEnv(),
    timeout: 30_000,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function checkTick() {
  const now = Date.now();
  const hb = readHeartbeat();
  let apps = [];
  try {
    apps = listApps();
  } catch (e) {
    log(`WARN modal app list failed: ${String(e).slice(0, 180)}`);
    return;
  }

  const protectedApps = apps.filter((a) => {
    const desc = String(a.description || "");
    const state = String(a.state || "");
    if (state === "stopped") return false;
    return desc.startsWith("buildmate-commerce") || state === "ephemeral";
  });

  if (protectedApps.length === 0) {
    log(`OK no active buildmate-commerce/ephemeral apps (hb.active=${hb.active}, job=${hb.job || "none"})`);
    return;
  }

  const idleMs = hb.last_activity_ms ? now - hb.last_activity_ms : Infinity;
  const runMs = hb.started_ms ? now - hb.started_ms : Infinity;
  const maxRun = Number(hb.max_runtime_ms) || DEFAULT_MAX_RUNTIME_MS;

  let killReason = null;
  if (!hb.active) killReason = "heartbeat inactive";
  else if (idleMs > STALE_TIMEOUT_MS) killReason = `no progress for ${Math.round(idleMs / 1000)}s (>300s)`;
  else if (runMs > maxRun) killReason = `exceeded max runtime ${Math.round(runMs / 1000)}s (>${Math.round(maxRun / 1000)}s)`;

  for (const a of protectedApps) {
    const tasks = String(a.tasks ?? "0");
    if (killReason) {
      log(`[WATCHDOG KILL] Stopping stuck/idle app ${a.app_id} (${a.description}, tasks=${tasks}): ${killReason}`);
      try {
        stopApp(a.app_id);
        log(`[WATCHDOG KILLED] ${a.app_id} stopped.`);
      } catch (e) {
        log(`[WATCHDOG ERROR] Failed to stop ${a.app_id}: ${String(e).slice(0, 200)}`);
      }
      writeHeartbeat({ ...hb, active: false, killed_at: new Date().toISOString(), kill_reason: killReason });
    } else {
      log(`OK active app ${a.app_id} (${a.description}, tasks=${tasks}) | job=${hb.job} idle=${Math.round(idleMs / 1000)}s run=${Math.round(runMs / 1000)}s/${Math.round(maxRun / 1000)}s`);
    }
  }
}

if (CHECK_ONCE) {
  checkTick();
  process.exit(0);
}

writeFileSync(PID_PATH, String(process.pid), "utf-8");
log(`Watchdog daemon started (pid=${process.pid}, interval=60s, stale_kill=300s, max_life=4h)`);
const start = Date.now();
checkTick();
const timer = setInterval(() => {
  if (Date.now() - start > MAX_LIFETIME_MS) {
    log("Watchdog reached 4h max lifetime; exiting.");
    clearInterval(timer);
    process.exit(0);
  }
  checkTick();
}, CHECK_INTERVAL_MS);
