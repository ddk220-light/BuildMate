"""Fixed-scope Pi/Pico evidence retrieval. Run check, build, demo, or query."""
import argparse
import hashlib
import json
import time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
OLLAMA = "http://127.0.0.1:11434"
MODEL = "nomic-embed-text:latest"
COLLECTION = "pi_pico_evidence_20260907"


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8-sig"))


def write(name, value):
    (ROOT / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def fingerprint(name):
    return hashlib.sha256((ROOT / name).read_bytes()).hexdigest()


def api(path, payload=None):
    req = Request(OLLAMA + path, data=json.dumps(payload).encode() if payload is not None else None,
                  headers={"Content-Type": "application/json"})
    with urlopen(req, timeout=120) as response:
        return json.load(response)


def embed(texts, kind):
    return api("/api/embed", {"model": MODEL, "input": [f"search_{kind}: {t}" for t in texts],
                               "truncate": False, "keep_alive": "5m"})["embeddings"]


def document(card):
    parts = [card["title"], "Families: " + ", ".join(card["families"]), "Facts: " + card["facts"],
             "Derived guidance: " + card["guidance"]]
    if card["clarifying_question"]:
        parts.append("Useful clarification: " + card["clarifying_question"])
    if card["limitations"]:
        parts.append("Limit: " + card["limitations"])
    return "\n".join(parts)


def check():
    corpus, registry, mapping = read("corpus.json"), read("sources.json"), read("offer-mappings.json")
    sources = {s["id"]: s for s in registry["sources"]}
    cards = {c["id"]: c for c in corpus["cards"]}
    assert len(sources) == len(registry["sources"]), "duplicate sources"
    assert len(cards) == len(corpus["cards"]), "duplicate cards"
    counts = Counter(c["category"] for c in cards.values())
    assert set(counts) == {c["id"] for c in corpus["categories"]} and len(counts) == 6
    for c in cards.values():
        assert c["facts"] and c["guidance"] and c["sources"], c["id"]
        assert all(s["source_id"] in sources for s in c["sources"]), c["id"]
    evidence = []
    for sid, s in sources.items():
        text_path = ROOT / s["snapshot_text"]
        web_path = ROOT / "web-evidence" / f"{sid}.txt"
        selected = text_path if text_path.exists() else web_path
        assert selected.exists() and selected.stat().st_size > 500, sid
        meta = read(s["snapshot_metadata"])
        if text_path.exists():
            assert meta["http_status"] == 200, sid
            assert hashlib.sha256(text_path.read_text(encoding="utf-8").encode()).hexdigest() == meta["text_sha256"], sid
        evidence.append({"source_id": sid, "local_evidence": selected.relative_to(ROOT).as_posix(),
                         "capture": "direct_page_text" if text_path.exists() else "partial_web_research",
                         "direct_http_status": meta["http_status"]})
    catalog = read("../../raspberry-pi-spike/2026-09-07/catalog-normalized.json")["products"]
    ids = [o["sku_id"] for o in mapping["offers"]]
    assert len(ids) == len(set(ids)) == len(catalog) == 47
    assert set(ids) == {o["sku_id"] for o in catalog}
    for o in mapping["offers"]:
        assert all(s in sources for s in o["manufacturer_source_ids"])
    demo = read("demo-questions.json")
    assert len({q["id"] for q in demo["questions"]}) == len(demo["questions"])
    for q in demo["questions"]:
        assert all(group and all(i in cards for i in group) for group in q["required_evidence_groups"])
    result = {"checked_at": datetime.now(timezone.utc).isoformat(), "cards": len(cards), "categories": dict(counts),
              "sources": len(sources), "captures": dict(Counter(e["capture"] for e in evidence)),
              "offer_mappings": len(ids), "families": len({o["family"] for o in mapping["offers"]}),
              "tentative_offer_mappings": [o["sku_id"] for o in mapping["offers"] if o["identity_status"].startswith("tentative")],
              "demo_questions": len(demo["questions"]), "source_evidence": evidence,
              "scope": "Structural/provenance smoke checks; not independent factual review or model answer evaluation."}
    write("verification.json", result)
    return result


def render_knowledge():
    corpus = read("corpus.json")
    sources = {s["id"]: s for s in read("sources.json")["sources"]}
    (ROOT / "knowledge").mkdir(exist_ok=True)
    for cat in corpus["categories"]:
        lines = [f"# {cat['title']}", "", "Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.", ""]
        for c in corpus["cards"]:
            if c["category"] != cat["id"]:
                continue
            lines += [f"## {c['id']} — {c['title']}", "", "Families: " + ", ".join(c["families"]), "",
                      "**Source facts:** " + c["facts"], "", "**Derived guidance:** " + c["guidance"], ""]
            if c["clarifying_question"]:
                lines += ["**Useful question:** " + c["clarifying_question"], ""]
            if c["limitations"]:
                lines += ["**Limit:** " + c["limitations"], ""]
            for ref in c["sources"]:
                s = sources[ref["source_id"]]
                lines += [f"- [{s['title']}]({s['url']}) — {ref['section']}"]
            lines += [""]
        (ROOT / "knowledge" / f"{cat['id']}.md").write_text("\n".join(lines), encoding="utf-8")


def client():
    import chromadb
    from chromadb.config import Settings
    return chromadb.PersistentClient(path=str(ROOT / "chroma"), settings=Settings(anonymized_telemetry=False))


def build():
    verified = check()
    render_knowledge()
    cards = read("corpus.json")["cards"]
    model = next(m for m in api("/api/tags")["models"] if m["name"] == MODEL)
    texts = [document(c) for c in cards]
    vectors = []
    started = time.perf_counter()
    for start in range(0, len(texts), 8):
        vectors.extend(embed(texts[start:start + 8], "document"))
        print(f"Embedded {len(vectors)}/{len(cards)}", flush=True)
    assert len(vectors) == len(cards)
    dimensions = len(vectors[0])
    assert all(len(v) == dimensions for v in vectors)
    # This collection belongs only to this spike; replace its records when rebuilding.
    db = client()
    if COLLECTION in [c.name for c in db.list_collections()]:
        db.delete_collection(COLLECTION)
    collection = db.create_collection(COLLECTION, embedding_function=None,
        configuration={"hnsw": {"space": "cosine"}},
        metadata={"model": MODEL, "model_digest": model["digest"], "corpus_sha256": fingerprint("corpus.json")})
    collection.add(ids=[c["id"] for c in cards], embeddings=vectors, documents=texts,
                   metadatas=[{"category": c["category"], "title": c["title"],
                               "source_ids": ",".join(s["source_id"] for s in c["sources"])} for c in cards])
    assert collection.count() == len(cards)
    manifest = {"built_at": datetime.now(timezone.utc).isoformat(), "collection": COLLECTION, "model": MODEL,
                "model_digest": model["digest"], "dimensions": dimensions, "distance": "cosine", "cards": len(cards),
                "corpus_sha256": fingerprint("corpus.json"), "sources_sha256": fingerprint("sources.json"),
                "demo_sha256_before_retrieval": fingerprint("demo-questions.json"),
                "build_seconds": round(time.perf_counter() - started, 3), "chroma_version": __import__("chromadb").__version__,
                "included": "Evidence card text only; no demo questions, expected answers, prices or stock.",
                "document_prefix": "search_document: ", "query_prefix": "search_query: "}
    write("embeddings.json", {"manifest": manifest, "ids": [c["id"] for c in cards], "vectors": vectors})
    write("index-manifest.json", manifest)
    print(json.dumps(manifest, indent=2))


def query(question, top_k=5):
    cards = {c["id"]: c for c in read("corpus.json")["cards"]}
    sources = {s["id"]: s for s in read("sources.json")["sources"]}
    collection = client().get_collection(COLLECTION, embedding_function=None)
    assert collection.metadata["corpus_sha256"] == fingerprint("corpus.json"), "Rebuild after editing corpus."
    actual = next(m for m in api("/api/tags")["models"] if m["name"] == MODEL)
    assert actual["digest"] == collection.metadata["model_digest"], "Embedding model changed; rebuild."
    started = time.perf_counter()
    vector = embed([question], "query")[0]
    results = collection.query(query_embeddings=[vector], n_results=top_k,
                               include=["documents", "distances", "metadatas"])
    hits = []
    for rank, (sid, distance, text) in enumerate(zip(results["ids"][0], results["distances"][0], results["documents"][0]), 1):
        card = cards[sid]
        hits.append({"rank": rank, "card_id": sid, "title": card["title"], "category": card["category"],
                     "cosine_distance": round(distance, 6), "text": text,
                     "sources": [{"id": r["source_id"], "url": sources[r["source_id"]]["url"],
                                  "section": r["section"]} for r in card["sources"]]})
    return {"question": question, "retrieval_seconds": round(time.perf_counter() - started, 3), "hits": hits}


def demo():
    spec = read("demo-questions.json")
    rows = []
    for case in spec["questions"]:
        result = query(case["question"], spec["top_k"])
        retrieved = {h["card_id"] for h in result["hits"]}
        missing = [g for g in case["required_evidence_groups"] if not retrieved.intersection(g)]
        groups = len(case["required_evidence_groups"])
        result.update({"id": case["id"], "expected_action": case["expected_action"], "required_groups": groups,
                       "covered_groups": groups - len(missing), "missing_groups": missing,
                       "known_gap": case.get("known_gap"),
                       "status": "known_corpus_or_live_data_gap" if case.get("known_gap") else "full_evidence" if not missing else "partial_evidence"})
        rows.append(result)
        print(case["id"], result["status"], f"{groups - len(missing)}/{groups}", flush=True)
    supported = [r for r in rows if not r["known_gap"]]
    total_groups = sum(r["required_groups"] for r in supported)
    summary = {"top_k": spec["top_k"], "supported_questions": len(supported),
               "full_evidence_questions": sum(r["status"] == "full_evidence" for r in supported),
               "covered_groups": sum(r["covered_groups"] for r in supported), "required_groups": total_groups,
               "known_gap_questions": len(rows) - len(supported),
               "mean_retrieval_seconds": round(sum(r["retrieval_seconds"] for r in rows) / len(rows), 3),
               "limitations": "Development probe labels know the corpus. Evidence-group hit rate is not semantic correctness, answer quality, abstention behavior or held-out generalization."}
    report = {"run_at": datetime.now(timezone.utc).isoformat(), "index": read("index-manifest.json"), "summary": summary, "results": rows}
    write("retrieval-demo.json", report)
    lines = ["# Pi/Pico retrieval demonstration", "", "Real local vector retrieval; no answer-generation model was run. Expected actions below are authored review targets.", "",
             f"Top-{summary['top_k']}: {summary['full_evidence_questions']}/{len(supported)} supported questions retrieved all labeled evidence groups; "
             f"{summary['covered_groups']}/{total_groups} groups found. {summary['known_gap_questions']} additional questions have known evidence gaps.", "",
             summary["limitations"], "", "| Question | Evidence | Status |", "|---|---|---|"]
    for r in rows:
        lines.append(f"| {r['id']} | {r['covered_groups']}/{r['required_groups']} | {r['status']} |")
    for r in rows:
        lines += ["", f"## {r['id']} — {r['question']}", "", "Expected advisor action: " + r["expected_action"], "",
                  f"Retrieval time: {r['retrieval_seconds']} seconds. Status: {r['status']}.", ""]
        if r["missing_groups"]:
            lines += ["Missing evidence groups: " + json.dumps(r["missing_groups"]), ""]
        if r["known_gap"]:
            lines += ["Known gap: " + r["known_gap"], "", "Nearest-neighbor results still appear below; retrieving something does not establish answerability or automatic abstention.", ""]
        for hit in r["hits"]:
            lines += [f"### {hit['rank']}. {hit['card_id']} — {hit['title']}", "", hit["text"], ""]
            for s in hit["sources"]:
                lines.append(f"- [{s['id']}]({s['url']}) — {s['section']}")
    (ROOT / "RETRIEVAL-DEMO.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["check", "build", "demo", "query"])
    parser.add_argument("question", nargs="?")
    args = parser.parse_args()
    if args.command == "check":
        print(json.dumps(check(), indent=2))
    elif args.command == "build":
        build()
    elif args.command == "demo":
        demo()
    else:
        if not args.question:
            parser.error("query requires a question")
        print(json.dumps(query(args.question), indent=2, ensure_ascii=False))
