import os
import time
import uuid
import modal

APP_NAME = "buildmate-model-studio-state"
DICT_NAME = "model-studio-state-v1"
SECRET_NAME = "studio-state-secret"

app = modal.App(APP_NAME)
state_dict = modal.Dict.from_name(DICT_NAME, create_if_missing=True)

image = modal.Image.debian_slim(python_version="3.11").pip_install("fastapi[standard]>=0.115.0", "pydantic>=2.0.0")

VALID_STORES = {"zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"}


def utc_now() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def default_store_state(slug: str) -> dict:
    return {
        "slug": slug,
        "product_edits": {},          # product_id -> partial enriched/title/desc edits + updated_at
        "custom_docs": [],            # [{id, topic, source, source_url?, filename?, content, created_at, author}]
        "golden_edits": {},           # golden_id -> edited fields
        "golden_added": [],           # [{id, category, query, expected_action, expected_message, notes, created_at, author}]
        "golden_session_edits": {},   # "{session_id}:{turn_index|meta}" -> patch dict
        "golden_sessions_added": [],  # duplicated/custom golden multi-turn sessions
        "dataset_edits": {},          # row_id -> edited fields
        "generation_guidance": "",    # freeform prompt guidance for future 1,000-Q runs
        "training_requests": [],      # [{id, note, guidance_snapshot, requested_by, status, created_at, triggered_at?, target_model?}]
        "promoted_model": f"{slug}-v1",
        "gift_model": "gift-skill-v1",
        "models_registry": [
            {"id": "base", "label": "Untuned Base (Qwen3-4B-Instruct-2507)", "kind": "base"},
            {"id": f"{slug}-v1", "label": f"{slug}-v1 (RTX 5090 BF16 LoRA)", "kind": "lora"},
        ],
        "activity": [],               # cap 200, newest first: [{id, ts, type, summary, actor}]
        "chat_stats": {
            "chats": 0,
            "turns": 0,
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "last_chat_at": None,
            "by_model": {},
        },
        "linked_sources": [],         # [{id, url, kind, title, status, error?, doc_ids, last_synced_at, catalog_like?}]
        "updated_at": utc_now(),
    }


def ensure_state_defaults(slug: str, data: dict) -> dict:
    data.setdefault("slug", slug)
    data.setdefault("product_edits", {})
    data.setdefault("custom_docs", [])
    data.setdefault("golden_edits", {})
    data.setdefault("golden_added", [])
    data.setdefault("golden_session_edits", {})
    data.setdefault("golden_sessions_added", [])
    data.setdefault("dataset_edits", {})
    data.setdefault("generation_guidance", "")
    data.setdefault("training_requests", [])
    data.setdefault("promoted_model", f"{slug}-v1")
    data.setdefault("gift_model", "gift-skill-v1")
    data.setdefault(
        "models_registry",
        [
            {"id": "base", "label": "Untuned Base (Qwen3-4B-Instruct-2507)", "kind": "base"},
            {"id": f"{slug}-v1", "label": f"{slug}-v1 (RTX 5090 BF16 LoRA)", "kind": "lora"},
        ],
    )
    data.setdefault("activity", [])
    cs = data.setdefault("chat_stats", {})
    if not isinstance(cs, dict):
        cs = {}
        data["chat_stats"] = cs
    cs.setdefault("chats", 0)
    cs.setdefault("turns", 0)
    cs.setdefault("prompt_tokens", 0)
    cs.setdefault("completion_tokens", 0)
    cs.setdefault("last_chat_at", None)
    cs.setdefault("by_model", {})
    data.setdefault("linked_sources", [])
    return data


def log_activity(st: dict, act_type: str, summary: str, actor: str = "community") -> dict:
    entry = {
        "id": f"act-{uuid.uuid4().hex[:8]}",
        "ts": utc_now(),
        "type": str(act_type)[:40],
        "summary": str(summary)[:220],
        "actor": str(actor or "community")[:80],
    }
    act = st.setdefault("activity", [])
    act.insert(0, entry)
    if len(act) > 200:
        del act[200:]
    return entry


def get_store_state(slug: str) -> dict:
    if slug not in VALID_STORES:
        raise ValueError(f"Unknown store: {slug}")
    data = state_dict.get(slug)
    if not data:
        data = default_store_state(slug)
        state_dict[slug] = data
    return ensure_state_defaults(slug, data)


def save_store_state(slug: str, data: dict) -> dict:
    data["updated_at"] = utc_now()
    state_dict[slug] = data
    return data


@app.function(
    image=image,
    secrets=[modal.Secret.from_name(SECRET_NAME)],
    scaledown_window=120,
)
@modal.asgi_app()
def web():
    from fastapi import FastAPI, Header, HTTPException, Request

    api = FastAPI(title="BuildMate Model Studio State API")

    def check_auth(x_state_key: str | None):
        expected = os.environ.get("STATE_API_KEY", "").strip()
        if expected and (x_state_key or "").strip() != expected:
            raise HTTPException(status_code=401, detail="Invalid state key")

    @api.get("/health")
    def health():
        return {"ok": True, "service": APP_NAME}

    @api.get("/state/{slug}")
    def read_state(slug: str, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        if slug not in VALID_STORES:
            raise HTTPException(status_code=404, detail="Store not found")
        return get_store_state(slug)

    @api.post("/state/{slug}/product-edit")
    async def edit_product(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        pid = str(body.get("product_id", "")).strip()
        if not pid:
            raise HTTPException(status_code=400, detail="product_id required")
        st = get_store_state(slug)
        actor = str(body.get("author") or "community")[:80]
        existing = st["product_edits"].get(pid) or {}
        st["product_edits"][pid] = {
            "product_id": pid,
            "title": body.get("title") if "title" in body else existing.get("title"),
            "description_text": body.get("description_text") if "description_text" in body else existing.get("description_text"),
            "custom_notes": body.get("custom_notes", existing.get("custom_notes", "")),
            "enriched_patch": {**(existing.get("enriched_patch") or {}), **(body.get("enriched_patch") or {})},
            "author": actor,
            "updated_at": utc_now(),
        }
        label = (body.get("title") or existing.get("title") or pid)
        log_activity(st, "product_edit", f"Edited product ‘{str(label)[:70]}’", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/product-edits-bulk")
    async def edit_products_bulk(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        edits = body.get("edits") or []
        if not isinstance(edits, list) or not edits:
            raise HTTPException(status_code=400, detail="edits list required")
        actor = str(body.get("author") or "community")[:80]
        st = get_store_state(slug)
        now = utc_now()
        applied = 0
        for row in edits:
            pid = str((row or {}).get("product_id", "")).strip()
            if not pid:
                continue
            existing = st["product_edits"].get(pid) or {}
            merged_patch = {**(existing.get("enriched_patch") or {})}
            if isinstance(row.get("enriched_patch"), dict):
                merged_patch.update(row["enriched_patch"])
            st["product_edits"][pid] = {
                "product_id": pid,
                "title": row["title"] if "title" in row and row["title"] is not None else existing.get("title"),
                "description_text": (
                    row["description_text"]
                    if "description_text" in row and row["description_text"] is not None
                    else existing.get("description_text")
                ),
                "custom_notes": (
                    row["custom_notes"]
                    if "custom_notes" in row and row["custom_notes"] is not None
                    else existing.get("custom_notes", "")
                ),
                "enriched_patch": merged_patch,
                "author": actor,
                "updated_at": now,
            }
            applied += 1
        if applied > 0:
            log_activity(
                st,
                "product_edit_bulk",
                f"Imported {applied} product edit{'s' if applied != 1 else ''} from CSV",
                actor,
            )
        return save_store_state(slug, st)

    @api.post("/state/{slug}/doc")
    async def add_doc(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        topic = str(body.get("topic", "")).strip()
        content = str(body.get("content", "")).strip()
        if not topic or not content:
            raise HTTPException(status_code=400, detail="topic and content required")
        actor = str(body.get("author") or "community")[:80]
        doc_id = str(body.get("id") or "").strip() or f"{slug}-custom-{uuid.uuid4().hex[:8]}"
        doc = {
            "id": doc_id,
            "topic": topic[:180],
            "source": body.get("source") or "user_upload",
            "source_url": body.get("source_url") or "",
            "filename": body.get("filename") or None,
            "content": content[:25000],
            "author": actor,
            "created_at": utc_now(),
        }
        st = get_store_state(slug)
        replaced = False
        for i, existing in enumerate(st["custom_docs"]):
            if existing.get("id") == doc_id:
                st["custom_docs"][i] = doc
                replaced = True
                break
        if not replaced:
            st["custom_docs"].insert(0, doc)
        log_activity(
            st,
            "doc_edit" if replaced else "doc_add",
            f"{'Updated' if replaced else 'Added'} doc ‘{topic[:70]}’",
            actor,
        )
        return save_store_state(slug, st)

    @api.post("/state/{slug}/docs-bulk")
    async def add_docs_bulk(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        rows = body.get("docs") or []
        if not isinstance(rows, list) or not rows:
            raise HTTPException(status_code=400, detail="docs list required")
        actor = str(body.get("author") or "community")[:80]
        summary_label = str(body.get("summary_label") or "from CSV")[:60]
        st = get_store_state(slug)
        now = utc_now()
        index_by_id = {d.get("id"): i for i, d in enumerate(st["custom_docs"]) if d.get("id")}
        applied = 0
        for row in rows:
            topic = str((row or {}).get("topic", "")).strip()
            content = str((row or {}).get("content", "")).strip()
            if not topic or not content:
                continue
            raw_id = str((row or {}).get("id") or "").strip()
            doc_id = raw_id or f"{slug}-custom-{uuid.uuid4().hex[:8]}"
            doc = {
                "id": doc_id,
                "topic": topic[:180],
                "source": (row.get("source") or "user_upload"),
                "source_url": row.get("source_url") or "",
                "filename": row.get("filename") or None,
                "content": content[:25000],
                "author": actor,
                "created_at": now,
            }
            if doc_id in index_by_id:
                st["custom_docs"][index_by_id[doc_id]] = doc
            else:
                st["custom_docs"].insert(0, doc)
                # Rebuild index after insert(0)
                index_by_id = {d.get("id"): i for i, d in enumerate(st["custom_docs"]) if d.get("id")}
            applied += 1
        if applied > 0:
            log_activity(
                st,
                "doc_bulk",
                f"Imported {applied} doc{'s' if applied != 1 else ''} {summary_label}",
                actor,
            )
        return save_store_state(slug, st)

    @api.delete("/state/{slug}/doc/{doc_id}")
    def delete_doc(slug: str, doc_id: str, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        st = get_store_state(slug)
        removed_topic = None
        kept = []
        for d in st["custom_docs"]:
            if d.get("id") == doc_id:
                removed_topic = d.get("topic") or doc_id
            else:
                kept.append(d)
        st["custom_docs"] = kept
        if removed_topic:
            log_activity(st, "doc_delete", f"Removed doc ‘{str(removed_topic)[:70]}’", "community")
        return save_store_state(slug, st)

    @api.post("/state/{slug}/golden")
    async def upsert_golden(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        st = get_store_state(slug)
        gid = str(body.get("id", "")).strip()
        is_new = bool(body.get("is_new")) or not gid
        actor = str(body.get("author") or "community")[:80]
        now = utc_now()
        if is_new:
            item = {
                "id": f"{slug}-GU-{uuid.uuid4().hex[:6]}",
                "category": body.get("category") or "recommend",
                "query": str(body.get("query", "")).strip(),
                "expected_action": body.get("expected_action") or "recommend",
                "expected_message": str(body.get("expected_message", "")).strip(),
                "expected_recommendations": body.get("expected_recommendations") or [],
                "notes": str(body.get("notes", "Added via Model Studio")).strip(),
                "author": actor,
                "updated_at": now,
            }
            if not item["query"] or not item["expected_message"]:
                raise HTTPException(status_code=400, detail="query and expected_message required")
            st["golden_added"].insert(0, item)
            log_activity(st, "golden_add", f"Added Golden Q&A ‘{item['query'][:60]}’", actor)
        else:
            updated_added = False
            for item in st["golden_added"]:
                if item.get("id") == gid:
                    item["query"] = body.get("query", item["query"])
                    item["expected_action"] = body.get("expected_action", item["expected_action"])
                    item["expected_message"] = body.get("expected_message", item["expected_message"])
                    item["notes"] = body.get("notes", item.get("notes", ""))
                    item["updated_at"] = now
                    updated_added = True
                    break
            if not updated_added:
                st["golden_edits"][gid] = {
                    "id": gid,
                    "query": body.get("query"),
                    "expected_action": body.get("expected_action"),
                    "expected_message": body.get("expected_message"),
                    "notes": body.get("notes"),
                    "author": actor,
                    "updated_at": now,
                }
            log_activity(st, "golden_edit", f"Updated Golden Q&A {gid}", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/dataset-edit")
    async def edit_dataset_row(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        rid = str(body.get("id", "")).strip()
        if not rid:
            raise HTTPException(status_code=400, detail="id required")
        actor = str(body.get("author") or "community")[:80]
        st = get_store_state(slug)
        st["dataset_edits"][rid] = {
            "id": rid,
            "query": body.get("query"),
            "expected_action": body.get("expected_action"),
            "expected_message": body.get("expected_message"),
            "author": actor,
            "updated_at": utc_now(),
        }
        log_activity(st, "dataset_edit", f"Edited dataset row {rid}", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/guidance")
    async def set_guidance(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        actor = str(body.get("author") or "community")[:80]
        st = get_store_state(slug)
        st["generation_guidance"] = str(body.get("guidance", ""))[:5000]
        log_activity(st, "guidance", "Updated dataset generation guidance", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/training-request")
    async def create_training_request(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        st = get_store_state(slug)
        actor = str(body.get("requested_by") or "community").strip()[:80]
        tr = {
            "id": f"TR-{uuid.uuid4().hex[:6].upper()}",
            "note": str(body.get("note", "Re-train with latest edits and uploaded docs")).strip()[:1000],
            "guidance_snapshot": st.get("generation_guidance", ""),
            "requested_by": actor,
            "changes_summary": {
                "product_edits": len(st["product_edits"]),
                "custom_docs": len(st["custom_docs"]),
                "golden_changes": len(st["golden_edits"]) + len(st["golden_added"]),
                "dataset_edits": len(st["dataset_edits"]),
            },
            "status": "pending_admin_trigger",
            "target_model": f"{slug}-v{len(st['models_registry'])}",
            "created_at": utc_now(),
            "triggered_at": None,
        }
        st["training_requests"].insert(0, tr)
        log_activity(st, "training_request", f"Training request queued ({tr['id']})", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/training-request/{req_id}/trigger")
    async def trigger_training_request(slug: str, req_id: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        new_status = body.get("status") or "queued_for_rtx5090"
        st = get_store_state(slug)
        found = False
        for tr in st["training_requests"]:
            if tr.get("id") == req_id:
                tr["status"] = new_status
                tr["triggered_at"] = utc_now()
                tr["admin_note"] = str(body.get("admin_note", "Manually triggered by admin"))[:400]
                found = True
                break
        if not found:
            raise HTTPException(status_code=404, detail="Training request not found")
        log_activity(st, "training_trigger", f"Training request {req_id} → {new_status}", "admin")
        return save_store_state(slug, st)

    @api.post("/state/{slug}/promote")
    async def promote_model(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        model_id = str(body.get("model_id", "")).strip()
        st = get_store_state(slug)
        valid_ids = {m["id"] for m in st["models_registry"]}
        if model_id not in valid_ids:
            raise HTTPException(status_code=400, detail=f"Model {model_id} not in registry ({sorted(valid_ids)})")
        actor = str(body.get("actor") or "community")[:80]
        st["promoted_model"] = model_id
        st["promoted_by"] = actor
        st["promoted_at"] = utc_now()
        log_activity(st, "promote", f"Promoted model {model_id}", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/chat-log")
    async def log_chat_usage(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        st = get_store_state(slug)
        model = str(body.get("model") or st.get("promoted_model") or f"{slug}-v1").strip()[:80]
        turns = max(1, int(body.get("turns") or 1))
        prompt_tokens = max(0, int(body.get("prompt_tokens") or 0))
        completion_tokens = max(0, int(body.get("completion_tokens") or 0))
        new_session = bool(body.get("new_session"))
        now = utc_now()

        cs = st["chat_stats"]
        if new_session:
            cs["chats"] = int(cs.get("chats") or 0) + 1
        cs["turns"] = int(cs.get("turns") or 0) + turns
        cs["prompt_tokens"] = int(cs.get("prompt_tokens") or 0) + prompt_tokens
        cs["completion_tokens"] = int(cs.get("completion_tokens") or 0) + completion_tokens
        cs["last_chat_at"] = now

        by_model = cs.setdefault("by_model", {})
        ms = by_model.setdefault(
            model,
            {"chats": 0, "turns": 0, "prompt_tokens": 0, "completion_tokens": 0, "last_chat_at": None},
        )
        if new_session:
            ms["chats"] = int(ms.get("chats") or 0) + 1
        ms["turns"] = int(ms.get("turns") or 0) + turns
        ms["prompt_tokens"] = int(ms.get("prompt_tokens") or 0) + prompt_tokens
        ms["completion_tokens"] = int(ms.get("completion_tokens") or 0) + completion_tokens
        ms["last_chat_at"] = now

        today_utc = now[:10]
        has_today = any(
            a.get("type") == "chat_daily" and str(a.get("ts") or "")[:10] == today_utc
            for a in st.get("activity", [])
        )
        if not has_today:
            log_activity(st, "chat_daily", f"First test chat today ({model})", "tester")
        return save_store_state(slug, st)

    @api.post("/state/{slug}/linked-source")
    async def upsert_linked_source(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        body = await req.json()
        url = str(body.get("url") or "").strip()
        if not url:
            raise HTTPException(status_code=400, detail="url required")
        st = get_store_state(slug)
        now = utc_now()
        sid = str(body.get("id") or "").strip() or f"link-{uuid.uuid4().hex[:8]}"
        kind = str(body.get("kind") or "web_link")[:40]
        title = str(body.get("title") or url)[:180]
        status = str(body.get("status") or "synced")[:40]
        item = {
            "id": sid,
            "url": url[:2000],
            "kind": kind,
            "title": title,
            "status": status,
            "error": str(body.get("error") or "")[:500] or None,
            "doc_ids": list(body.get("doc_ids") or []),
            "catalog_like": bool(body.get("catalog_like")),
            "last_synced_at": body.get("last_synced_at") or now,
        }
        updated = False
        for i, existing in enumerate(st["linked_sources"]):
            if existing.get("id") == sid:
                st["linked_sources"][i] = item
                updated = True
                break
        if not updated:
            st["linked_sources"].insert(0, item)
        actor = str(body.get("actor") or "community")[:80]
        log_activity(
            st,
            "link_sync" if updated else "link_add",
            f"{'Synced' if updated else 'Linked'} {kind.replace('_', ' ')} ‘{title[:65]}’",
            actor,
        )
        return save_store_state(slug, st)

    @api.delete("/state/{slug}/linked-source/{source_id}")
    def delete_linked_source(
        slug: str,
        source_id: str,
        remove_docs: bool = True,
        x_state_key: str | None = Header(default=None),
    ):
        check_auth(x_state_key)
        st = get_store_state(slug)
        removed = None
        kept_sources = []
        for s in st["linked_sources"]:
            if s.get("id") == source_id:
                removed = s
            else:
                kept_sources.append(s)
        st["linked_sources"] = kept_sources
        if removed:
            if remove_docs and removed.get("doc_ids"):
                drop_ids = set(removed.get("doc_ids") or [])
                st["custom_docs"] = [d for d in st["custom_docs"] if d.get("id") not in drop_ids]
            log_activity(
                st,
                "link_delete",
                f"Removed linked source ‘{str(removed.get('title') or source_id)[:65]}’",
                "community",
            )
        return save_store_state(slug, st)

    @api.post("/state/{slug}/golden-session")
    async def mutate_golden_session(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        if slug not in VALID_STORES:
            raise HTTPException(status_code=404, detail="Store not found")
        body = await req.json()
        action = str(body.get("action") or "").strip()
        session_id = str(body.get("session_id") or "").strip()[:120]
        actor = str(body.get("author") or "reviewer").strip()[:80]
        if action not in {"edit_turn", "approve", "duplicate", "delete_duplicate"}:
            raise HTTPException(status_code=400, detail="action must be edit_turn | approve | duplicate | delete_duplicate")
        if not session_id:
            raise HTTPException(status_code=400, detail="session_id required")

        st = get_store_state(slug)
        edits = st.setdefault("golden_session_edits", {})
        added = st.setdefault("golden_sessions_added", [])
        now = utc_now()

        if action == "edit_turn":
            turn_index = body.get("turn_index")
            if not isinstance(turn_index, int) or turn_index < 0 or turn_index > 20:
                raise HTTPException(status_code=400, detail="turn_index must be a valid integer")
            key = f"{session_id}:{turn_index}"
            if body.get("revert") is True:
                edits.pop(key, None)
                log_activity(st, "golden_session_revert", f"Reverted edit on {session_id} turn {turn_index + 1}", actor)
            else:
                patch = body.get("patch")
                if not isinstance(patch, dict) or not patch:
                    raise HTTPException(status_code=400, detail="patch dict required")
                existing = dict(edits.get(key) or {})
                for field in ("message", "question", "nudges"):
                    if field in patch:
                        existing[field] = patch[field]
                for map_field in ("pick_why", "lane_why", "product_swaps"):
                    if isinstance(patch.get(map_field), dict):
                        merged_map = dict(existing.get(map_field) or {})
                        for k, v in patch[map_field].items():
                            if v is None or v == "":
                                merged_map.pop(str(k), None)
                            else:
                                merged_map[str(k)] = v
                        existing[map_field] = merged_map
                existing["author"] = actor
                existing["updated_at"] = now
                edits[key] = existing
                log_activity(st, "golden_session_edit", f"Edited golden conversation {session_id} (turn {turn_index + 1})", actor)
            return save_store_state(slug, st)

        if action == "approve":
            approved = True if body.get("approved") is None else bool(body.get("approved"))
            meta_key = f"{session_id}:meta"
            existing_meta = dict(edits.get(meta_key) or {})
            existing_meta["approved"] = approved
            existing_meta["author"] = actor
            existing_meta["updated_at"] = now
            edits[meta_key] = existing_meta
            for item in added:
                if item.get("id") == session_id:
                    item["approved"] = approved
                    break
            log_activity(
                st,
                "golden_session_approve",
                f"{'Approved' if approved else 'Unapproved'} golden conversation {session_id}",
                actor,
            )
            return save_store_state(slug, st)

        if action == "duplicate":
            copy = body.get("session")
            if not isinstance(copy, dict) or not str(copy.get("id") or "").strip() or not isinstance(copy.get("turns"), list):
                raise HTTPException(status_code=400, detail="session dict with id and turns required")
            copy_id = str(copy["id"]).strip()[:120]
            if not any(item.get("id") == copy_id for item in added):
                added.insert(0, copy)
            log_activity(st, "golden_session_duplicate", f"Duplicated {session_id} → {copy_id}", actor)
            return save_store_state(slug, st)

        # delete_duplicate
        before = len(added)
        st["golden_sessions_added"] = [item for item in added if item.get("id") != session_id]
        if len(st["golden_sessions_added"]) < before:
            prefix = f"{session_id}:"
            for k in [ek for ek in edits.keys() if ek.startswith(prefix)]:
                edits.pop(k, None)
            log_activity(st, "golden_session_delete", f"Deleted duplicate golden conversation {session_id}", actor)
        return save_store_state(slug, st)

    @api.post("/state/{slug}/gift-model")
    async def set_gift_model(slug: str, req: Request, x_state_key: str | None = Header(default=None)):
        check_auth(x_state_key)
        if slug not in VALID_STORES:
            raise HTTPException(status_code=404, detail="Store not found")
        body = await req.json()
        model_id = str(body.get("model_id") or "").strip()
        if not model_id or len(model_id) > 80:
            raise HTTPException(status_code=400, detail="model_id required")
        st = get_store_state(slug)
        registry_ids = {m["id"] for m in st.get("models_registry", []) if isinstance(m, dict) and m.get("id")}
        allowed_static = {"base", "gift-skill-v1", "gift-engine-fallback"}
        if model_id not in registry_ids and model_id not in allowed_static and not model_id.startswith("gift-skill-"):
            raise HTTPException(
                status_code=400,
                detail=f"Model {model_id} not allowed for gift routing ({sorted(registry_ids | allowed_static)})",
            )
        actor = str(body.get("actor") or "reviewer").strip()[:80]
        st["gift_model"] = model_id
        st["gift_model_by"] = actor
        st["gift_model_at"] = utc_now()
        log_activity(st, "gift_model_promote", f"Promoted gift model {model_id}", actor)
        return save_store_state(slug, st)

    return api
