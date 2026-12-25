"""BuildMate Model Studio — widget analytics service (pilot scale).

Modal app `buildmate-model-studio-analytics`, backed by modal.Dict `model-studio-analytics-v1`.
All endpoints (except /health) require the `x-state-key` header to match STATE_API_KEY
(secret `studio-state-secret`). Only the Vercel API talks to this service; browsers never do.

Key layout
  cfg:{slug}                      site config {site_key, allowed_domains[], daily_llm_turn_cap, ...}
  ev:{slug}:{day}:{shard}         capped raw event lists (8 shards by sid hash, ~4000 each)
  roll:{slug}:{day}               daily counters for real traffic
  rolltest:{slug}:{day}           daily counters for test traffic (sid starts with "test-")
  sess:{slug}:{sid}               session summary + transcript + journey
  sessidx:{slug}:{day}            {sid: lite summary} for sessions that started that day
  vidx:{slug}:{vid}               [[sid, last_ts], ...] recent sessions of a visitor (attribution)
  ord:{slug}:{order_id}           purchase de-dup marker (pixel + thank-you page may both fire)
  seen:{slug}                     {host: {last_ts, events}} install health
  ops:{slug}:{day}                {llm_turns, consent_denied_turns, blocked_turns}
  rl:{slug}:{sid}:{hour}          per-session hourly LLM turn counter

Retention: a daily cron deletes ev:/sess:/sessidx:/vidx:/ord: data older than 90 days
(roll:/rolltest:/ops: daily counters are kept).
"""

import hashlib
import os
import re
import secrets
import threading
import time
from datetime import datetime, timedelta, timezone

import modal

APP_NAME = "buildmate-model-studio-analytics"
DICT_NAME = "model-studio-analytics-v1"
SECRET_NAME = "studio-state-secret"

app = modal.App(APP_NAME)
adict = modal.Dict.from_name(DICT_NAME, create_if_missing=True)
image = modal.Image.debian_slim(python_version="3.11").pip_install("fastapi[standard]>=0.115.0")

STORE_DOMAINS = {
    "zocivoci": "zocivoci.com",
    "lemonade": "lemonadeindia.com",
    "confetti": "confettigifts.in",
    "robocraze": "robocraze.com",
    "pimoroni": "shop.pimoroni.com",
}
DEMO_HOST = "buildmate-model-studio.vercel.app"

RETENTION_DAYS = 90
SHARDS = 8
SHARD_CAP = 4000
TRANSCRIPT_CAP = 60
JOURNEY_CAP = 120
ATTRIBUTION_WINDOW_S = 7 * 86400
DEFAULT_DAILY_CAP = 2000
DEFAULT_SESSION_HOURLY_CAP = 40

STAGES = ["visited", "opened", "engaged", "clicked", "carted", "checkout", "purchased"]
ENGAGE_TYPES = {"gift_intake", "gift_react", "gift_choose", "gift_message"}
JOURNEY_TYPES = {
    "page_view", "product_view", "collection_viewed", "search_submitted", "widget_open", "widget_close",
    "product_click", "add_to_cart", "checkout_click", "checkout_started", "purchase", "bundle_shown",
    "gift_choose",
}

_lock = threading.RLock()


# ---------------------------------------------------------------- helpers
def utc_iso(ts: float | None = None) -> str:
    dt = datetime.fromtimestamp(ts if ts is not None else time.time(), timezone.utc)
    return dt.strftime("%Y-%m-%dT%H:%M:%S.") + f"{dt.microsecond // 1000:03d}Z"


def day_of(ts: float) -> str:
    return datetime.fromtimestamp(ts, timezone.utc).strftime("%Y-%m-%d")


def parse_ts(val, now: float) -> float:
    try:
        ts = datetime.fromisoformat(str(val).replace("Z", "+00:00")).timestamp()
        if now - 86400 <= ts <= now + 300:
            return ts
    except Exception:
        pass
    return now


def host_of(url: str) -> str:
    m = re.match(r"^[a-z][a-z0-9+.-]*://([^/?#:]+)", str(url or "").strip(), re.I)
    return m.group(1).lower() if m else ""


def path_of(url: str) -> str:
    m = re.match(r"^[a-z][a-z0-9+.-]*://[^/?#]+([^?#]*)", str(url or "").strip(), re.I)
    p = (m.group(1) if m else "") or "/"
    return p[:120]


def s_str(v, n: int = 300) -> str:
    return str(v if v is not None else "")[:n]


def as_ids(v) -> list[str]:
    if v is None:
        return []
    if not isinstance(v, (list, tuple)):
        v = [v]
    out = []
    for x in v:
        sx = str(x).strip()
        if sx.startswith("gid://"):
            sx = sx.rsplit("/", 1)[-1]
        if sx and sx not in out:
            out.append(sx[:40])
    return out[:30]


def as_num(v) -> float:
    try:
        return float(v)
    except Exception:
        return 0.0


def bump(d: dict, key: str, n: float = 1, cap: int = 400) -> None:
    if not key:
        return
    if key not in d and len(d) >= cap:
        return
    d[key] = d.get(key, 0) + n


def shard_of(sid: str) -> int:
    return int(hashlib.sha1(sid.encode()).hexdigest()[:6], 16) % SHARDS


def is_test(sid: str) -> bool:
    return str(sid or "").startswith("test-")


def norm_question(t: str) -> str:
    t = re.sub(r"\s+", " ", str(t or "").strip().lower())
    t = re.sub(r"[?!.\s]+$", "", t)
    return t[:90]


def norm_host(h: str) -> str:
    h = str(h or "").strip().lower()
    h = re.sub(r"^[a-z]+://", "", h)
    h = h.split("/")[0].split("?")[0].split(":")[0] if not h.startswith("*.") else h.split("/")[0]
    return h[:120]


# ---------------------------------------------------------------- config
def default_cfg(slug: str) -> dict:
    dom = STORE_DOMAINS.get(slug, "")
    domains = [d for d in [dom, f"www.{dom}" if dom else "", DEMO_HOST, "localhost"] if d]
    return {
        "slug": slug,
        "site_key": f"pk_{slug}_{secrets.token_hex(6)}",
        "allowed_domains": domains,
        "daily_llm_turn_cap": DEFAULT_DAILY_CAP,
        "session_hourly_turn_cap": DEFAULT_SESSION_HOURLY_CAP,
        "enabled": True,
        "rollout_pct": 100,
        "created_at": utc_iso(),
    }


def get_cfg(slug: str) -> dict:
    key = f"cfg:{slug}"
    cfg = adict.get(key)
    if not cfg:
        with _lock:
            cfg = adict.get(key)
            if not cfg:
                cfg = default_cfg(slug)
                adict[key] = cfg
    cfg.setdefault("session_hourly_turn_cap", DEFAULT_SESSION_HOURLY_CAP)
    cfg.setdefault("daily_llm_turn_cap", DEFAULT_DAILY_CAP)
    cfg.setdefault("enabled", True)
    cfg.setdefault("rollout_pct", 100)
    return cfg


# ---------------------------------------------------------------- rollups
def empty_roll(day: str) -> dict:
    return {
        "day": day,
        "events": {},
        "sessions": 0,
        "visitors": 0,
        "widget_sessions": 0,
        "engaged_sessions": 0,
        "click_sessions": 0,
        "cart_sessions": 0,
        "checkout_sessions": 0,
        "purchase_sessions": 0,
        "purchases": 0,
        "revenue": 0.0,
        "purchases_engaged": 0,
        "purchases_not_engaged": 0,
        "attributed_direct": 0,
        "attributed_direct_revenue": 0.0,
        "attributed_assisted": 0,
        "attributed_assisted_revenue": 0.0,
        "chat_turns": 0,
        "tokens": 0,
        "referrers": {},
        "utm_sources": {},
        "devices": {},
        "pages": {},
        "questions": {},
        "recommended": {},
        "chosen": {},
        "clicked": {},
        "carted": {},
        "purchased_products": {},
        "currency": None,
        "variants": {},
        "_vids": {},
    }


def roll_key(slug: str, day: str, test: bool) -> str:
    return f"{'rolltest' if test else 'roll'}:{slug}:{day}"


# ---------------------------------------------------------------- sessions
def new_session(sid: str, ctx: dict, ts: float) -> dict:
    utm = ctx.get("utm") if isinstance(ctx.get("utm"), dict) else {}
    return {
        "sid": sid,
        "vid": s_str(ctx.get("bm_vid"), 64),
        "test": is_test(sid),
        "first_ts": utc_iso(ts),
        "last_ts": utc_iso(ts),
        "landing_url": s_str(ctx.get("page_url"), 500),
        "referrer": s_str(ctx.get("referrer"), 500),
        "utm": {k: s_str(v, 80) for k, v in list(utm.items())[:6]},
        "device": s_str(ctx.get("device") or "unknown", 20),
        "source": s_str(ctx.get("source") or "", 20),
        "variant": norm_variant(ctx.get("variant")),
        "consent": True,
        "page_views": 0,
        "product_views": [],
        "widget_opened": False,
        "engaged": False,
        "stage_reached": "visited",
        "recommended_ids": [],
        "chosen_ids": [],
        "clicked_ids": [],
        "cart_adds": [],
        "checkout_started": False,
        "purchase": None,
        "later_purchase": None,
        "attribution": "none",
        "transcript": [],
        "journey": [],
        "tokens": 0,
        "first_question": "",
    }


def norm_variant(v) -> str:
    v = str(v or "").strip().lower()
    return v if v in ("widget", "holdout") else ""


def bump_variant(roll: dict, variant: str, field: str, n: float = 1) -> None:
    if not variant:
        return
    vs = roll.setdefault("variants", {})
    row = vs.setdefault(variant, {"sessions": 0, "cart_sessions": 0, "checkout_sessions": 0, "purchase_sessions": 0, "revenue": 0.0})
    row[field] = round(row.get(field, 0) + n, 2)


def bump_stage(s: dict, stage: str) -> bool:
    cur = s.get("stage_reached") or "visited"
    if STAGES.index(stage) > STAGES.index(cur):
        s["stage_reached"] = stage
        return True
    return False


def outcome_of(s: dict) -> str:
    p = s.get("purchase") or s.get("later_purchase")
    if p:
        att = p.get("attribution") or s.get("attribution") or "none"
        return f"purchased-{att}" if att in ("direct", "assisted") else "purchased"
    if s.get("cart_adds"):
        return "added_to_cart"
    if s.get("engaged"):
        return "engaged"
    if s.get("widget_opened"):
        return "opened"
    if int(s.get("page_views") or 0) <= 1:
        return "bounced"
    return "browsed"


def lite_of(s: dict) -> dict:
    p = s.get("purchase") or s.get("later_purchase") or {}
    return {
        "sid": s["sid"],
        "vid": s.get("vid", ""),
        "test": bool(s.get("test")),
        "first_ts": s.get("first_ts"),
        "last_ts": s.get("last_ts"),
        "landing_path": path_of(s.get("landing_url", "")),
        "referrer_host": host_of(s.get("referrer", "")) or "(direct)",
        "utm_source": (s.get("utm") or {}).get("utm_source", ""),
        "device": s.get("device", ""),
        "page_views": s.get("page_views", 0),
        "turns": len(s.get("transcript") or []),
        "widget_opened": bool(s.get("widget_opened")),
        "engaged": bool(s.get("engaged")),
        "stage_reached": s.get("stage_reached"),
        "outcome": outcome_of(s),
        "value": p.get("value", 0) if p else 0,
        "currency": p.get("currency") if p else None,
        "attribution": s.get("attribution", "none"),
        "variant": s.get("variant", ""),
        "first_question": s.get("first_question", ""),
    }


def add_journey(s: dict, ts: float, etype: str, label: str) -> None:
    j = s.setdefault("journey", [])
    j.append({"ts": utc_iso(ts), "type": etype, "label": label[:160]})
    if len(j) > JOURNEY_CAP:
        del j[: len(j) - JOURNEY_CAP]


def add_transcript(s: dict, ts: float, role: str, text: str, stage: str | None = None, product_ids=None) -> bool:
    """Append a transcript turn; returns False when it's a duplicate (client + server both log user text)."""
    text = str(text or "").strip()[:2000]
    if not text and not product_ids:
        return False
    tr = s.setdefault("transcript", [])
    for prev in tr[-6:]:
        if prev.get("role") == role and prev.get("text") == text:
            try:
                prev_ts = datetime.fromisoformat(prev["ts"].replace("Z", "+00:00")).timestamp()
            except Exception:
                prev_ts = 0
            if abs(ts - prev_ts) < 600:
                if product_ids and not prev.get("product_ids"):
                    prev["product_ids"] = product_ids
                return False
    turn = {"ts": utc_iso(ts), "role": role, "text": text}
    if stage:
        turn["stage"] = stage
    if product_ids:
        turn["product_ids"] = product_ids
    tr.append(turn)
    if len(tr) > TRANSCRIPT_CAP:
        del tr[: len(tr) - TRANSCRIPT_CAP]
    return True


def load_vid_sessions(slug: str, vid: str, now: float, exclude_sid: str) -> list[dict]:
    if not vid:
        return []
    out = []
    for row in adict.get(f"vidx:{slug}:{vid}") or []:
        try:
            sid, last = row[0], float(row[1])
        except Exception:
            continue
        if sid == exclude_sid or now - last > ATTRIBUTION_WINDOW_S:
            continue
        s = adict.get(f"sess:{slug}:{sid}")
        if s:
            out.append(s)
    return out


def save_session(slug: str, s: dict) -> None:
    adict[f"sess:{slug}:{s['sid']}"] = s
    try:
        first = datetime.fromisoformat(s["first_ts"].replace("Z", "+00:00")).timestamp()
    except Exception:
        first = time.time()
    ik = f"sessidx:{slug}:{day_of(first)}"
    idx = adict.get(ik) or {}
    idx[s["sid"]] = lite_of(s)
    adict[ik] = idx


# ---------------------------------------------------------------- ingest
def ingest_batch(slug: str, body: dict) -> dict:
    ctx = body.get("ctx") if isinstance(body.get("ctx"), dict) else {}
    events = body.get("events") if isinstance(body.get("events"), list) else []
    meta = body.get("meta") if isinstance(body.get("meta"), dict) else {}
    sid = s_str(ctx.get("bm_sid"), 64).strip()
    if not sid or not events:
        return {"ok": True, "accepted": 0}
    if ctx.get("consent") is False:
        return {"ok": True, "accepted": 0, "skipped": "consent_denied"}
    now = time.time()
    test = is_test(sid)

    with _lock:
        skey = f"sess:{slug}:{sid}"
        s = adict.get(skey)
        created = s is None
        if created:
            s = new_session(sid, ctx, now)
        if not s.get("vid") and ctx.get("bm_vid"):
            s["vid"] = s_str(ctx.get("bm_vid"), 64)
        if not s.get("device") or s.get("device") == "unknown":
            if ctx.get("device"):
                s["device"] = s_str(ctx.get("device"), 20)
        if not s.get("landing_url") and ctx.get("page_url"):
            s["landing_url"] = s_str(ctx.get("page_url"), 500)
        late_variant = False
        if not s.get("variant") and norm_variant(ctx.get("variant")):
            s["variant"] = norm_variant(ctx.get("variant"))
            late_variant = not created

        day = day_of(now)
        rk = roll_key(slug, day, test)
        roll = adict.get(rk) or empty_roll(day)
        page_host = host_of(ctx.get("page_url", "")) or host_of(s.get("landing_url", ""))

        if created:
            roll["sessions"] += 1
            bump_variant(roll, s.get("variant", ""), "sessions")
            ref_host = host_of(s.get("referrer", ""))
            if not ref_host:
                ref_label = "(direct)"
            elif page_host and (ref_host == page_host or ref_host.endswith("." + page_host) or page_host.endswith("." + ref_host)):
                ref_label = "(internal)"
            else:
                ref_label = ref_host
            bump(roll["referrers"], ref_label)
            bump(roll["utm_sources"], (s.get("utm") or {}).get("utm_source") or "(none)")
            bump(roll["devices"], s.get("device") or "unknown", cap=20)
            vid = s.get("vid") or ""
            if vid and vid not in roll["_vids"] and len(roll["_vids"]) < 50000:
                roll["_vids"][vid] = 1
                roll["visitors"] += 1

        raw_rows = []
        purchase_result = None
        if late_variant:
            bump_variant(roll, s.get("variant", ""), "sessions")
        for ev in events[:50]:
            if not isinstance(ev, dict):
                continue
            etype = s_str(ev.get("type"), 40).strip()
            if not etype:
                continue
            props = ev.get("props") if isinstance(ev.get("props"), dict) else {}
            ts = parse_ts(ev.get("ts"), now)
            if etype in ("page_view", "product_view", "add_to_cart"):
                # The widget loader and the Shopify custom pixel can both report the same storefront action.
                if etype == "page_view":
                    dkey = path_of(props.get("url") or ctx.get("page_url") or "")
                else:
                    dkey = ",".join(as_ids(props.get("product_id") or props.get("product_ids")))
                dk = f"{etype}|{dkey}"
                src = s_str(props.get("source") or ctx.get("source") or "", 20)
                recent = s.setdefault("_recent", {})
                prev = recent.get(dk)
                if prev and prev[1] != src and abs(ts - float(prev[0])) < 30:
                    continue
                recent[dk] = [ts, src]
                if len(recent) > 60:
                    for old in sorted(recent, key=lambda kk: recent[kk][0])[:20]:
                        recent.pop(old, None)
            bump(roll["events"], etype, cap=80)
            raw_rows.append({"ts": utc_iso(ts), "sid": sid, "type": etype, "props": props})

            if etype == "page_view":
                s["page_views"] = int(s.get("page_views") or 0) + 1
                url = props.get("url") or ctx.get("page_url") or ""
                p = path_of(url)
                bump(roll["pages"], p, cap=300)
                add_journey(s, ts, etype, s_str(props.get("title") or p, 160))
            elif etype in ("product_view",):
                pids = as_ids(props.get("product_id") or props.get("product_ids"))
                for pid in pids:
                    if pid not in s["product_views"]:
                        s["product_views"].append(pid)
                s["product_views"] = s["product_views"][-50:]
                add_journey(s, ts, etype, s_str(props.get("title") or ",".join(pids), 160))
            elif etype == "widget_open":
                if not s.get("widget_opened"):
                    s["widget_opened"] = True
                    roll["widget_sessions"] += 1
                bump_stage(s, "opened")
                add_journey(s, ts, etype, s_str(props.get("mode") or "widget opened"))
            elif etype in JOURNEY_TYPES and etype not in (
                "product_click", "add_to_cart", "checkout_click", "checkout_started", "purchase", "gift_choose", "bundle_shown"
            ):
                add_journey(s, ts, etype, s_str(props.get("title") or props.get("query") or props.get("url") or etype, 160))

            # Conversation turns (classic chat + gift builder)
            role = s_str(props.get("role"), 20)
            text = props.get("text")
            if etype == "chat_message" or (etype in ENGAGE_TYPES) or (role and text):
                pids = as_ids(props.get("product_ids"))
                if etype == "gift_intake" and not text:
                    text = ", ".join(f"{k}: {v}" for k, v in props.items() if isinstance(v, (str, int, float)) and k not in ("role",))[:400]
                    role = role or "user"
                if etype == "gift_react" and not text:
                    text = f"{s_str(props.get('reaction') or props.get('verdict') or 'reacted')} · {','.join(pids)}"
                    role = role or "user"
                if etype == "gift_choose" and not text:
                    text = f"Chose {','.join(pids)}"
                    role = role or "user"
                role = role or "user"
                stage = s_str(props.get("stage"), 30) or (etype.replace("gift_", "") if etype.startswith("gift_") else None)
                added = add_transcript(s, ts, role, s_str(text, 2000), stage, pids or None)
                if role == "user":
                    if not s.get("engaged"):
                        s["engaged"] = True
                        roll["engaged_sessions"] += 1
                        if not s.get("widget_opened"):
                            s["widget_opened"] = True
                            roll["widget_sessions"] += 1
                    bump_stage(s, "engaged")
                    if added and text and etype in ("chat_message", "gift_intake", "gift_message"):
                        q = norm_question(text)
                        bump(roll["questions"], q, cap=300)
                        if not s.get("first_question"):
                            s["first_question"] = s_str(text, 140)
                if role == "assistant":
                    if props.get("source") == "server" or props.get("server"):
                        roll["chat_turns"] += 1
                    toks = int(as_num(props.get("tokens")))
                    if toks:
                        roll["tokens"] += toks
                        s["tokens"] = int(s.get("tokens") or 0) + toks
                    for pid in pids:
                        if pid not in s["recommended_ids"]:
                            s["recommended_ids"].append(pid)
                            bump(roll["recommended"], pid)
            if etype == "bundle_shown":
                for pid in as_ids(props.get("product_ids")):
                    if pid not in s["recommended_ids"]:
                        s["recommended_ids"].append(pid)
                        bump(roll["recommended"], pid)
                add_journey(s, ts, etype, f"bundle {','.join(as_ids(props.get('product_ids')))}")
            if etype == "gift_choose":
                for pid in as_ids(props.get("product_id") or props.get("product_ids")):
                    if pid not in s["chosen_ids"]:
                        s["chosen_ids"].append(pid)
                        bump(roll["chosen"], pid)
                add_journey(s, ts, etype, f"chose {','.join(as_ids(props.get('product_id') or props.get('product_ids')))}")

            if etype == "product_click":
                pids = as_ids(props.get("product_id"))
                first = not s["clicked_ids"]
                for pid in pids:
                    if pid not in s["clicked_ids"]:
                        s["clicked_ids"].append(pid)
                        bump(roll["clicked"], pid)
                if first and pids:
                    roll["click_sessions"] += 1
                bump_stage(s, "clicked")
                add_journey(s, ts, etype, s_str(props.get("title") or ",".join(pids), 160))
            elif etype == "add_to_cart":
                pids = as_ids(props.get("product_id") or props.get("product_ids"))
                first = not s["cart_adds"]
                for pid in pids:
                    s["cart_adds"].append({"product_id": pid, "ts": utc_iso(ts), "source": s_str(props.get("source"), 20)})
                    bump(roll["carted"], pid)
                s["cart_adds"] = s["cart_adds"][-30:]
                if first and pids:
                    roll["cart_sessions"] += 1
                    bump_variant(roll, s.get("variant", ""), "cart_sessions")
                bump_stage(s, "carted")
                add_journey(s, ts, etype, s_str(props.get("title") or ",".join(pids), 160))
            elif etype in ("checkout_click", "checkout_started"):
                if not s.get("checkout_started"):
                    s["checkout_started"] = True
                    roll["checkout_sessions"] += 1
                    bump_variant(roll, s.get("variant", ""), "checkout_sessions")
                bump_stage(s, "checkout")
                add_journey(s, ts, etype, s_str(props.get("value") or etype, 60))
            elif etype == "purchase":
                order_id = s_str(props.get("order_id"), 80) or f"anon-{sid}-{int(ts)}"
                okey = f"ord:{slug}:{order_id}"
                if adict.get(okey):
                    continue
                pids = as_ids(props.get("product_ids"))
                value = round(as_num(props.get("value")), 2)
                currency = s_str(props.get("currency"), 8) or None
                candidates = [s] + load_vid_sessions(slug, s.get("vid", ""), now, sid)
                rec_union: set[str] = set()
                engaged_any = False
                best = None
                first_engaged = None
                for cs in candidates:
                    if cs.get("widget_opened") or cs.get("engaged"):
                        recs = set(cs.get("recommended_ids") or []) | set(cs.get("chosen_ids") or [])
                        rec_union |= recs
                        if best is None and recs & set(pids):
                            best = cs
                    if cs.get("engaged"):
                        engaged_any = True
                        if first_engaged is None:
                            first_engaged = cs
                if rec_union & set(pids):
                    attribution = "direct"
                elif engaged_any:
                    attribution = "assisted"
                    best = first_engaged
                else:
                    attribution = "none"
                purchase = {
                    "order_id": order_id,
                    "value": value,
                    "currency": currency,
                    "product_ids": pids,
                    "ts": utc_iso(ts),
                    "attribution": attribution,
                    "attributed_sid": best["sid"] if best else None,
                    "source": s_str(props.get("source"), 20),
                    "matched_ids": sorted(rec_union & set(pids)),
                }
                s["purchase"] = purchase
                s["attribution"] = attribution
                bump_stage(s, "purchased")
                add_journey(s, ts, etype, f"order {order_id} · {value} {currency or ''}".strip())
                adict[okey] = {"sid": sid, "ts": utc_iso(ts)}
                roll["purchases"] += 1
                roll["purchase_sessions"] += 1
                bump_variant(roll, s.get("variant", ""), "purchase_sessions")
                bump_variant(roll, s.get("variant", ""), "revenue", value)
                roll["revenue"] = round(roll["revenue"] + value, 2)
                if currency:
                    roll["currency"] = currency
                if s.get("engaged") or engaged_any:
                    roll["purchases_engaged"] += 1
                else:
                    roll["purchases_not_engaged"] += 1
                if attribution == "direct":
                    roll["attributed_direct"] += 1
                    roll["attributed_direct_revenue"] = round(roll["attributed_direct_revenue"] + value, 2)
                elif attribution == "assisted":
                    roll["attributed_assisted"] += 1
                    roll["attributed_assisted_revenue"] = round(roll["attributed_assisted_revenue"] + value, 2)
                for pid in pids:
                    bump(roll["purchased_products"], pid)
                if best is not None and best is not s:
                    best["later_purchase"] = {**purchase, "in_sid": sid}
                    best["attribution"] = attribution
                    bump_stage(best, "purchased")
                    save_session(slug, best)
                purchase_result = purchase

        s["last_ts"] = utc_iso(now)
        save_session(slug, s)
        adict[rk] = roll

        vid = s.get("vid") or ""
        if vid:
            vk = f"vidx:{slug}:{vid}"
            rows = [r for r in (adict.get(vk) or []) if r and r[0] != sid]
            rows.append([sid, now])
            adict[vk] = rows[-30:]

        if raw_rows:
            ek = f"ev:{slug}:{day}:{shard_of(sid)}"
            lst = adict.get(ek) or []
            lst.extend(raw_rows)
            if len(lst) > SHARD_CAP:
                lst = lst[-SHARD_CAP:]
            adict[ek] = lst

        host = norm_host(meta.get("origin_host") or page_host)
        if host:
            seen = adict.get(f"seen:{slug}") or {}
            row = seen.get(host) or {"events": 0, "first_ts": utc_iso(now)}
            row["last_ts"] = utc_iso(now)
            row["events"] = int(row.get("events") or 0) + len(raw_rows)
            row["last_day"] = day
            row["today"] = (int(row.get("today") or 0) if row.get("today_day") == day else 0) + len(raw_rows)
            row["today_day"] = day
            seen[host] = row
            if len(seen) <= 50:
                adict[f"seen:{slug}"] = seen

    return {"ok": True, "accepted": len(raw_rows), "session_created": created, "purchase": purchase_result}


# ---------------------------------------------------------------- read models
NUMERIC_ROLL = [
    "sessions", "visitors", "widget_sessions", "engaged_sessions", "click_sessions", "cart_sessions",
    "checkout_sessions", "purchase_sessions", "purchases", "revenue", "purchases_engaged", "purchases_not_engaged",
    "attributed_direct", "attributed_direct_revenue", "attributed_assisted", "attributed_assisted_revenue",
    "chat_turns", "tokens",
]
MAP_ROLL = ["events", "referrers", "utm_sources", "devices", "pages", "questions", "recommended", "chosen", "clicked", "carted", "purchased_products"]


def last_days(days: int) -> list[str]:
    today = datetime.now(timezone.utc).date()
    return [(today - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(days)][::-1]


def top(d: dict, n: int = 15) -> list[dict]:
    return [{"key": k, "count": v} for k, v in sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))[:n]]


def summarize(slug: str, days: int, include_test: bool) -> dict:
    totals = {k: 0 for k in NUMERIC_ROLL}
    maps: dict[str, dict] = {k: {} for k in MAP_ROLL}
    series = []
    currency = None
    ops = {"llm_turns": 0, "consent_denied_turns": 0, "blocked_turns": 0}
    variants: dict[str, dict] = {}
    for day in last_days(days):
        rolls = [adict.get(roll_key(slug, day, False))]
        if include_test:
            rolls.append(adict.get(roll_key(slug, day, True)))
        day_row = {"day": day, "sessions": 0, "widget_sessions": 0, "engaged_sessions": 0, "purchases": 0, "revenue": 0.0}
        for r in rolls:
            if not r:
                continue
            for k in NUMERIC_ROLL:
                totals[k] += r.get(k) or 0
            for k in MAP_ROLL:
                for mk, mv in (r.get(k) or {}).items():
                    maps[k][mk] = maps[k].get(mk, 0) + mv
            for k in ("sessions", "widget_sessions", "engaged_sessions", "purchases", "revenue"):
                day_row[k] += r.get(k) or 0
            for vname, vrow in (r.get("variants") or {}).items():
                acc = variants.setdefault(vname, {})
                for fk, fv in vrow.items():
                    acc[fk] = round(acc.get(fk, 0) + (fv or 0), 2)
            currency = r.get("currency") or currency
        series.append(day_row)
        o = adict.get(f"ops:{slug}:{day}") or {}
        for k in ops:
            ops[k] += int(o.get(k) or 0)
    t = totals

    def rate(a, b):
        return round(100.0 * a / b, 1) if b else 0.0

    not_engaged_sessions = max(0, t["sessions"] - t["engaged_sessions"])
    derived = {
        "widget_open_rate": rate(t["widget_sessions"], t["sessions"]),
        "engaged_rate": rate(t["engaged_sessions"], t["sessions"]),
        "conversion_rate": rate(t["purchase_sessions"], t["sessions"]),
        "conversion_engaged": rate(t["purchases_engaged"], t["engaged_sessions"]),
        "conversion_not_engaged": rate(t["purchases_not_engaged"], not_engaged_sessions),
        "aov": round(t["revenue"] / t["purchases"], 2) if t["purchases"] else 0,
        "attributed_revenue": round(t["attributed_direct_revenue"] + t["attributed_assisted_revenue"], 2),
        "consent_denied_share": rate(ops["consent_denied_turns"], ops["llm_turns"]),
    }
    ev = maps["events"]
    for vrow in variants.values():
        vrow["conversion_rate"] = rate(vrow.get("purchase_sessions", 0), vrow.get("sessions", 0))
        vrow["cart_rate"] = rate(vrow.get("cart_sessions", 0), vrow.get("sessions", 0))
        vrow["revenue_per_session"] = round(vrow.get("revenue", 0) / vrow["sessions"], 2) if vrow.get("sessions") else 0
    w_cr = variants.get("widget", {}).get("conversion_rate", 0)
    h_cr = variants.get("holdout", {}).get("conversion_rate", 0)
    lift = {
        "widget": variants.get("widget", {}),
        "holdout": variants.get("holdout", {}),
        "conversion_lift_pct": round(100.0 * (w_cr - h_cr) / h_cr, 1) if h_cr else None,
        "conversion_diff_pts": round(w_cr - h_cr, 2),
        "enough_data": variants.get("holdout", {}).get("sessions", 0) >= 100 and variants.get("widget", {}).get("sessions", 0) >= 100,
    }
    funnel = [
        {"stage": "Sessions", "count": t["sessions"]},
        {"stage": "Widget opened", "count": t["widget_sessions"]},
        {"stage": "Engaged", "count": t["engaged_sessions"]},
        {"stage": "Product click", "count": t["click_sessions"]},
        {"stage": "Add to cart", "count": t["cart_sessions"]},
        {"stage": "Checkout", "count": t["checkout_sessions"]},
        {"stage": "Purchase", "count": t["purchase_sessions"]},
    ]
    return {
        "slug": slug,
        "days": days,
        "include_test": include_test,
        "currency": currency,
        "totals": {**t, "product_clicks": ev.get("product_click", 0), "add_to_carts": ev.get("add_to_cart", 0),
                   "checkouts": ev.get("checkout_started", 0) + ev.get("checkout_click", 0), "events": sum(ev.values())},
        "derived": derived,
        "funnel": funnel,
        "series": series,
        "ops": ops,
        "lift": lift,
        "events_by_type": top(ev, 40),
        "referrers": top(maps["referrers"]),
        "utm_sources": top(maps["utm_sources"]),
        "devices": top(maps["devices"], 6),
        "pages": top(maps["pages"]),
        "questions": top(maps["questions"], 20),
        "recommended": top(maps["recommended"], 15),
        "chosen": top(maps["chosen"], 15),
        "clicked": top(maps["clicked"], 15),
        "carted": top(maps["carted"], 15),
        "purchased_products": top(maps["purchased_products"], 15),
    }


def list_sessions(slug: str, days: int, flt: str, include_test: bool, page: int, page_size: int) -> dict:
    rows = []
    for day in last_days(days):
        idx = adict.get(f"sessidx:{slug}:{day}") or {}
        rows.extend(idx.values())
    if not include_test:
        rows = [r for r in rows if not r.get("test")]
    if flt == "purchased":
        rows = [r for r in rows if str(r.get("outcome", "")).startswith("purchased")]
    elif flt == "engaged":
        rows = [r for r in rows if r.get("engaged")]
    elif flt == "carted":
        rows = [r for r in rows if r.get("outcome") == "added_to_cart" or str(r.get("outcome", "")).startswith("purchased")]
    elif flt == "widget":
        rows = [r for r in rows if r.get("widget_opened")]
    elif flt == "bounced":
        rows = [r for r in rows if r.get("outcome") == "bounced"]
    rows.sort(key=lambda r: r.get("last_ts") or "", reverse=True)
    total = len(rows)
    start = (page - 1) * page_size
    return {"total": total, "page": page, "page_size": page_size, "items": rows[start:start + page_size]}


# ---------------------------------------------------------------- guard (cost / abuse)
def guard_turn(slug: str, body: dict) -> dict:
    cfg = get_cfg(slug)
    sid = s_str(body.get("sid"), 64) or "anon"
    consent = body.get("consent") is not False
    now = time.time()
    hour = int(now // 3600)
    day = day_of(now)
    with _lock:
        ok = f"ops:{slug}:{day}"
        ops = adict.get(ok) or {"llm_turns": 0, "consent_denied_turns": 0, "blocked_turns": 0}
        rk = f"rl:{slug}:{sid}:{hour}"
        n = int(adict.get(rk) or 0)
        cap_s = int(cfg.get("session_hourly_turn_cap") or DEFAULT_SESSION_HOURLY_CAP)
        cap_d = int(cfg.get("daily_llm_turn_cap") or DEFAULT_DAILY_CAP)
        if n >= cap_s:
            ops["blocked_turns"] = int(ops.get("blocked_turns") or 0) + 1
            adict[ok] = ops
            return {"allowed": False, "reason": "session_hourly", "limit": cap_s}
        if int(ops.get("llm_turns") or 0) >= cap_d:
            ops["blocked_turns"] = int(ops.get("blocked_turns") or 0) + 1
            adict[ok] = ops
            return {"allowed": False, "reason": "store_daily", "limit": cap_d}
        adict[rk] = n + 1
        ops["llm_turns"] = int(ops.get("llm_turns") or 0) + 1
        if not consent:
            ops["consent_denied_turns"] = int(ops.get("consent_denied_turns") or 0) + 1
        adict[ok] = ops
    return {"allowed": True, "session_turns_this_hour": n + 1, "limit": cap_s}


# ---------------------------------------------------------------- retention
def run_cleanup(now: float | None = None) -> dict:
    now = now or time.time()
    cutoff_day = day_of(now - RETENTION_DAYS * 86400)
    cutoff_iso = utc_iso(now - RETENTION_DAYS * 86400)
    current_hour = int(now // 3600)
    deleted = {"ev": 0, "sess": 0, "sessidx": 0, "vidx": 0, "ord": 0, "rl": 0}
    keys = list(adict.keys())
    for k in keys:
        try:
            parts = k.split(":")
            kind = parts[0]
            if kind in ("ev", "sessidx") and len(parts) >= 3 and parts[2] < cutoff_day:
                adict.pop(k)
                deleted[kind] += 1
            elif kind == "sess":
                s = adict.get(k) or {}
                if str(s.get("last_ts") or "") < cutoff_iso:
                    adict.pop(k)
                    deleted["sess"] += 1
            elif kind == "ord":
                o = adict.get(k) or {}
                if str(o.get("ts") or "") < cutoff_iso:
                    adict.pop(k)
                    deleted["ord"] += 1
            elif kind == "vidx":
                rows = [r for r in (adict.get(k) or []) if now - float(r[1]) < RETENTION_DAYS * 86400]
                if rows:
                    adict[k] = rows
                else:
                    adict.pop(k)
                    deleted["vidx"] += 1
            elif kind == "rl" and len(parts) >= 4 and int(parts[-1]) < current_hour - 2:
                adict.pop(k)
                deleted["rl"] += 1
            elif kind in ("roll", "rolltest") and len(parts) >= 3:
                r = adict.get(k) or {}
                if r.get("_vids") and parts[2] < day_of(now - 2 * 86400):
                    # visitor-id sets are only needed for same-day uniques; drop them after 2 days
                    r["_vids"] = {}
                    adict[k] = r
        except Exception:
            continue
    return {"ok": True, "cutoff_day": cutoff_day, "deleted": deleted, "scanned": len(keys)}


@app.function(image=image, schedule=modal.Cron("17 3 * * *"), timeout=900)
def retention_cleanup():
    result = run_cleanup()
    print(result)
    return result


def delete_test_data(slug: str) -> dict:
    removed = {"sessions": 0, "rolls": 0}
    with _lock:
        for day in last_days(RETENTION_DAYS):
            ik = f"sessidx:{slug}:{day}"
            idx = adict.get(ik)
            if idx:
                kept = {sid: v for sid, v in idx.items() if not is_test(sid)}
                for sid in idx:
                    if is_test(sid):
                        adict.pop(f"sess:{slug}:{sid}", None)
                        removed["sessions"] += 1
                if len(kept) != len(idx):
                    adict[ik] = kept
            rk = roll_key(slug, day, True)
            if adict.get(rk):
                adict.pop(rk)
                removed["rolls"] += 1
    return {"ok": True, "removed": removed}


# ---------------------------------------------------------------- web
@app.function(
    image=image,
    secrets=[modal.Secret.from_name(SECRET_NAME)],
    scaledown_window=120,
    max_containers=1,  # single writer: the in-process lock serialises read-modify-write on the Dict
    timeout=120,
)
@modal.concurrent(max_inputs=32)
@modal.asgi_app()
def web():
    from fastapi import FastAPI, Header, HTTPException, Request

    api = FastAPI(title="BuildMate Model Studio Analytics API")

    def check_auth(x_state_key: str | None):
        expected = os.environ.get("STATE_API_KEY", "").strip()
        if not expected or (x_state_key or "").strip() != expected:
            raise HTTPException(status_code=401, detail="Invalid state key")

    def check_slug(slug: str):
        if slug not in STORE_DOMAINS:
            raise HTTPException(status_code=404, detail="Store not found")

    @api.get("/health")
    def health():
        return {"ok": True, "service": APP_NAME, "dict": DICT_NAME, "retention_days": RETENTION_DAYS}

    @api.post("/ingest/{slug}")
    async def ingest(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        body = await req.json()
        return ingest_batch(slug, body if isinstance(body, dict) else {})

    @api.get("/config/{slug}")
    def read_config(slug: str, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        cfg = get_cfg(slug)
        return {**cfg, "seen": adict.get(f"seen:{slug}") or {}}

    @api.post("/config/{slug}")
    async def write_config(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        body = await req.json()
        with _lock:
            cfg = get_cfg(slug)
            if isinstance(body.get("allowed_domains"), list):
                doms = []
                for d in body["allowed_domains"][:30]:
                    h = norm_host(d)
                    if h and re.match(r"^(\*\.)?[a-z0-9.-]+$", h) and h not in doms:
                        doms.append(h)
                cfg["allowed_domains"] = doms
            if body.get("daily_llm_turn_cap") is not None:
                cfg["daily_llm_turn_cap"] = max(0, min(1_000_000, int(body["daily_llm_turn_cap"])))
            if body.get("session_hourly_turn_cap") is not None:
                cfg["session_hourly_turn_cap"] = max(1, min(1000, int(body["session_hourly_turn_cap"])))
            if body.get("rotate_key"):
                cfg["site_key"] = f"pk_{slug}_{secrets.token_hex(6)}"
            if body.get("enabled") is not None:
                cfg["enabled"] = bool(body["enabled"])
            if body.get("rollout_pct") is not None:
                cfg["rollout_pct"] = max(0, min(100, int(body["rollout_pct"])))
            cfg["updated_at"] = utc_iso()
            adict[f"cfg:{slug}"] = cfg
        return {**cfg, "seen": adict.get(f"seen:{slug}") or {}}

    @api.post("/guard/{slug}")
    async def guard(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        body = await req.json()
        return guard_turn(slug, body if isinstance(body, dict) else {})

    @api.get("/summary/{slug}")
    def summary(slug: str, days: int = 7, include_test: bool = False, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        days = max(1, min(90, int(days)))
        return summarize(slug, days, include_test)

    @api.get("/sessions/{slug}")
    def sessions(
        slug: str,
        days: int = 7,
        filter: str = "all",
        include_test: bool = False,
        page: int = 1,
        page_size: int = 25,
        x_state_key: str | None = Header(default=None),
    ):
        check_auth(x_state_key)
        check_slug(slug)
        return list_sessions(slug, max(1, min(90, days)), filter, include_test, max(1, page), max(5, min(100, page_size)))

    @api.get("/session/{slug}/{sid}")
    def session(slug: str, sid: str, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        s = adict.get(f"sess:{slug}:{sid}")
        if not s:
            raise HTTPException(status_code=404, detail="Session not found")
        return {**{k: v for k, v in s.items() if not str(k).startswith("_")}, "outcome": outcome_of(s)}

    @api.get("/events/{slug}")
    def raw_events(slug: str, day: str = "", limit: int = 200, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        day = day or day_of(time.time())
        out = []
        for i in range(SHARDS):
            out.extend(adict.get(f"ev:{slug}:{day}:{i}") or [])
        out.sort(key=lambda r: r.get("ts") or "", reverse=True)
        return {"day": day, "count": len(out), "items": out[: max(1, min(1000, limit))]}

    @api.delete("/test-data/{slug}")
    def wipe_test(slug: str, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        check_slug(slug)
        return delete_test_data(slug)

    return api
