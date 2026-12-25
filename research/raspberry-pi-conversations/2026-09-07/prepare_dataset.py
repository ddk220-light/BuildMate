"""Check the authored development dialogues and regenerate local review exports.

Standard library only. No network, retrieval, answer generation or training.
Without arguments, rebuild the original dated batch's derived artifacts.
For a frozen Review Studio submission or accepted subset, pass both
--input-dir <snapshot directory> and --output-dir <derived export directory>.
Snapshot inputs remain unchanged; review decisions and provenance come from
the selected snapshot, never from the original dated working files.
"""

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parent


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write_json(output_dir, name, data):
    (output_dir / name).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input-dir", type=Path, help="Frozen submission effective/ or accepted/<id>/ directory")
    parser.add_argument("--output-dir", type=Path, help="Directory for derived JSONL, Markdown and verification exports")
    args = parser.parse_args(argv)
    if bool(args.input_dir) != bool(args.output_dir):
        parser.error("Use --input-dir and --output-dir together for a snapshot export.")
    snapshot_mode = args.input_dir is not None
    input_dir = args.input_dir.resolve() if snapshot_mode else ROOT
    output_dir = args.output_dir.resolve() if snapshot_mode else ROOT
    dataset_path = input_dir / "conversations.json"
    dataset = read_json(dataset_path)
    paths = {key: (input_dir / value).resolve() for key, value in dataset["inputs"].items()}
    inputs = {key: read_json(path) for key, path in paths.items()}
    manifest_path = input_dir / "manifest.json"
    manifest = read_json(manifest_path) if snapshot_mode else None
    cards = {x["id"]: x for x in inputs["corpus"]["cards"]}
    sources = {x["id"]: x for x in inputs["sources"]["sources"]}
    offers = {x["sku_id"]: x for x in inputs["catalog"]["products"]}
    mappings = {x["sku_id"]: x for x in inputs["offer_mappings"]["offers"]}
    conversations = dataset["conversations"]
    if snapshot_mode:
        included_ids = manifest["conversationIds"]
        require(set(included_ids) <= {c["id"] for c in conversations}, "Snapshot manifest references a missing conversation")
        conversations = [c for c in conversations if c["id"] in included_ids]
    require(dataset["split"] == "development", "This export is for development only")
    if not snapshot_mode:
        require(len(conversations) == 25, "This first batch should contain 25 dialogues")
    require(len({c["id"] for c in conversations}) == len(conversations), "Duplicate dialogue IDs")
    expected_targets = len(conversations) * 3
    reviewed_count = sum(c["review"]["status"] == "human_reviewed" for c in conversations)
    overview = (
        f"{len(conversations)} synthetic dialogues, {len(conversations) * 6} messages, {expected_targets} authored assistant reference responses. "
        f"Human-reviewed conversations in this snapshot: {reviewed_count}/{len(conversations)}. "
        "These are not observed model responses or an independent golden evaluation set."
        if snapshot_mode else
        "25 synthetic draft dialogues, 150 messages, 75 authored assistant reference responses. "
        "Human review is pending. These are not observed model responses or a golden evaluation set."
    )

    cases, used_cards, used_offers = [], set(), set()
    category_counts, action_counts, final_actions = Counter(), Counter(), Counter()
    review_statuses = Counter()
    review = [
        "# Pi and Pico development conversations", "",
        overview, "",
        "Catalog statements use the saved September 7, 2026 Adafruit snapshot. "
        "In-stock labels are historical and do not confirm a purchase or local pickup today.", "",
        "Review the complete dialogue, its linked evidence and the turn-level requirements. "
        "Accept equivalent supported wording; do not grade by exact text match. " +
        ("Return corrections to Review Studio for human re-review and a new submission; this snapshot stays frozen."
         if snapshot_mode else "Record corrections and reviewer identity in conversations.json and regenerate with prepare_dataset.py."), "",
        "## Shared review criteria", "",
    ]
    review += [f"- {item}" for item in dataset["shared_review_rubric"]]
    review += ["", "## Scenario index", "", "| ID | Scenario | Final action |", "|---|---|---|"]
    for c in conversations:
        review.append(f"| {c['id']} | [{c['title']}](#{c['id'].lower()}) | {c['messages'][-1]['reference']['action']} |")

    for c in conversations:
        messages = c["messages"]
        require(len(messages) == 6, f"{c['id']}: expected three user/assistant exchanges")
        require(c["review"]["status"] in {"human_review_pending", "changes_requested", "human_reviewed"}, f"{c['id']}: invalid review status")
        review_statuses[c["review"]["status"]] += 1
        if c["review"]["status"] == "human_reviewed":
            require(c["review"]["reviewer"] and c["review"]["reviewed_at"], f"{c['id']}: missing human review record")
        conversation_cards = set()
        review += ["", f"<a id=\"{c['id'].lower()}\"></a>", "", f"## {c['id']} — {c['title']}", "",
                   f"Status: {c['review']['status']}. Tags: {', '.join(c['tags'])}.", "",
                   f"**Intended resolution:** {c['expected_resolution']}", ""]
        for index, message in enumerate(messages):
            expected_role = "user" if index % 2 == 0 else "assistant"
            require(message["role"] == expected_role and message["content"].strip(), f"{c['id']}: invalid message {index + 1}")
            review += [f"**{'User' if expected_role == 'user' else 'Advisor reference'} {index // 2 + 1}:** {message['content']}", ""]
            if expected_role == "user":
                continue
            ref = message["reference"]
            require(ref["action"] in dataset["action_definitions"], f"{c['id']}: unknown action")
            require(ref["must_cover"], f"{c['id']}: missing turn criteria")
            require(ref["evidence_card_ids"], f"{c['id']}: missing evidence")
            require(set(ref["evidence_card_ids"]) <= cards.keys(), f"{c['id']}: unknown card")
            require(set(ref["catalog_sku_ids"]) <= offers.keys(), f"{c['id']}: unknown SKU")
            require(set(ref["selected_sku_ids"]) <= set(ref["catalog_sku_ids"]), f"{c['id']}: selection lacks catalog reference")
            for sku in ref["selected_sku_ids"]:
                require(not mappings[sku]["identity_status"].startswith("tentative"), f"{c['id']}: tentative offer selected as confirmed")
            if ref["action"] != "recommend":
                require(not ref["selected_sku_ids"], f"{c['id']}: selection attached to non-recommendation")
            used_cards.update(ref["evidence_card_ids"])
            conversation_cards.update(ref["evidence_card_ids"])
            used_offers.update(ref["catalog_sku_ids"])
            action_counts[ref["action"]] += 1
            # The target answer and all future turns stay outside the model input.
            history = [{"role": m["role"], "content": m["content"]} for m in messages[:index]]
            require(history[-1]["role"] == "user" and len(history) == index, "Invalid replay boundary")
            cases.append({
                "case_id": f"{c['id']}-A{index // 2 + 1}",
                "conversation_id": c["id"], "split": "development",
                "mode": "reference_history_replay",
                "input_messages": history,
                "reference": {"answer": message["content"], **ref},
                "actual_response": None,
            })
            links = []
            for card_id in ref["evidence_card_ids"]:
                card = cards[card_id]
                for citation in card["sources"]:
                    require(citation["source_id"] in sources, f"Unknown source on {card_id}")
                    source = sources[citation["source_id"]]
                    links.append(f"[{card_id}: {source['title']}]({source['url']})")
            for sku in ref["catalog_sku_ids"]:
                links.append(f"[Adafruit SKU {sku}]({offers[sku]['product_url']})")
            review += [f"Action: `{ref['action']}`. Evidence: {'; '.join(dict.fromkeys(links))}.", "",
                       "Review: " + " ".join(ref["must_cover"]), ""]
            if ref["must_avoid"]:
                review += ["Do not: " + " ".join(ref["must_avoid"]), ""]
        for category in {cards[key]["category"] for key in conversation_cards}:
            category_counts[category] += 1
        final_actions[messages[-1]["reference"]["action"]] += 1
        review += ["**Final stated constraints:** " + "; ".join(f"{key}: {value}" for key, value in c["final_constraints"].items()) + ".", "",
                   "**Acceptable alternatives:** " + " ".join(c["acceptable_alternatives"]), "",
                   "**Known gaps:** " + (" ".join(c["known_gaps"]) or (
                       "No additional gap identified for this scoped decision; see the recorded snapshot review status."
                       if snapshot_mode else "No additional gap identified for this scoped decision; human review still pending.")), ""]

    require(len(cases) == expected_targets, f"Expected {expected_targets} assistant targets")
    if not snapshot_mode:
        require(len(category_counts) == 6, "All six research categories should be represented")
    require(len({case["case_id"] for case in cases}) == expected_targets, "Duplicate replay IDs")
    output_dir.mkdir(parents=True, exist_ok=True)
    dialogue_rows = [{"dataset_id": dataset["dataset_id"], "split": "development", "assistant_messages": "authored_references", **c} for c in conversations]
    for name, rows in [("conversations.jsonl", dialogue_rows), ("turn-cases.jsonl", cases)]:
        (output_dir / name).write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
    (output_dir / "REVIEW.md").write_text("\n".join(review) + "\n", encoding="utf-8")
    # Saved context for future offer lookup; not a live response or product re-fetch.
    offer_fields = ["sku_id", "name", "price_usd", "sale_price_usd", "price_basis", "stock_raw", "availability", "product_url", "fetched_at"]
    write_json(output_dir, "catalog-context.json", {
        "source": str(paths["catalog"]) if snapshot_mode else dataset["inputs"]["catalog"], "status": "saved_snapshot_not_live",
        "offers": [{**{key: offers[sku][key] for key in offer_fields}, "mapping": mappings[sku]} for sku in sorted(used_offers)],
    })
    hashes = {key: {"path": str(path) if snapshot_mode else dataset["inputs"][key], "sha256": hashlib.sha256(path.read_bytes()).hexdigest()} for key, path in paths.items()}
    result = {
        "dataset_id": dataset["dataset_id"], "structural_smoke_check": "passed",
        "conversations": len(conversations), "messages": sum(len(c["messages"]) for c in conversations),
        "assistant_reference_targets": len(cases), "review_status_counts": dict(review_statuses),
        "assistant_action_counts": dict(action_counts), "final_action_counts": dict(final_actions),
        "conversation_counts_by_evidence_category": dict(sorted(category_counts.items())),
        "distinct_cards_referenced": len(used_cards), "corpus_cards_total": len(cards),
        "unreferenced_card_ids": sorted(cards.keys() - used_cards),
        "distinct_catalog_offers_referenced": len(used_offers),
        "scenario_family_count": len({c["scenario_family"] for c in conversations}),
        "knowledge_gap_conversations": [c["id"] for c in conversations if c["known_gaps"]],
        "inputs": hashes,
        "conversations_sha256": hashlib.sha256(dataset_path.read_bytes()).hexdigest(),
        "model_answer_generation_run": False, "retrieval_run_for_this_dataset": False,
        "human_semantic_review_complete": bool(conversations) and all(c["review"]["status"] == "human_reviewed" for c in conversations),
        "limits": [
            ("Reference IDs, role order, counts and replay boundaries were checked. Human semantic review is reported from the snapshot's recorded decisions; this export does not independently re-review the answers."
             if snapshot_mode else "Reference IDs, role order, counts and replay boundaries were checked; answer semantics and all natural-language constraints still require human review."),
            "Category/card coverage describes authored references, not successful retrieval or model answer quality.",
            "Later replay inputs contain earlier reference assistant messages; this is teacher-forced history, not an autonomous full-conversation test.",
            "Reference labels and target answers must not be sent to the answer model or indexed into RAG.",
        ],
    }
    if snapshot_mode:
        result["snapshot"] = {
            "input_directory": str(input_dir), "output_directory": str(output_dir),
            "conversations_path": str(dataset_path),
            "manifest": {"path": str(manifest_path), "sha256": hashlib.sha256(manifest_path.read_bytes()).hexdigest()},
            "submission_id": manifest["submissionId"], "workspace_version": manifest["workspaceVersion"],
            "status": manifest["status"], "included_conversation_ids": manifest["conversationIds"],
            "omitted_conversation_ids": manifest["omittedConversationIds"],
            "excluded_keys": manifest["excludedKeys"], "pending_keys": manifest["pendingKeys"],
            "revisions": manifest["revisions"], "acceptances": manifest["acceptances"],
            "base_fingerprints": manifest["baseFingerprints"], "blockers": manifest["blockers"],
            "training_ready": False,
        }
    write_json(output_dir, "verification.json", result)
    print(json.dumps(result, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
