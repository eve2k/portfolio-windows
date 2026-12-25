"""Summarize an Ending E result directory without changing the raw evidence."""

from collections import defaultdict
from pathlib import Path
from statistics import median
import argparse
import gzip
import json


def read_json(path):
    return json.loads(path.read_text())


def passes(row):
    values = row.get("summary", {})
    return (
        not row["invalid"]
        and row["count"] == 2000
        and 15.9 <= row["nominal"] <= 17.5
        and values["fps"] is not None
        and values["fps"] >= 59
        and values["p95"] <= 17.5
        and values["p99"] <= 2 * row["nominal"]
        and values["missedPercent"] < 1
    )


def describe(rows, key):
    values = [
        row["summary"][key]
        for row in rows
        if row["summary"].get(key) is not None
    ]
    return f"{median(values):.2f}" if values else "—"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("evidence", type=Path)
    root = parser.parse_args().evidence
    rows = [json.loads(gzip.decompress(p.read_bytes())) for p in sorted((root / "runs").glob("*.json.gz"))]
    valid = [row for row in rows if not row["invalid"]]
    rejected = [row for row in rows if row["invalid"]]
    groups = defaultdict(list)
    for row in valid:
        groups[(row["mode"], row["adapter"])].append(row)
    print(f"{len(rows)} records, {len(valid)} valid and {len(rejected)} invalid.")
    print()
    print("| Viewport, DPR and load | Adapter | Runs | FPS | p50 ms | p95 ms | p99 ms | Missed % | Primary passes |")
    print("| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
    for (mode, adapter), group in sorted(groups.items()):
        summary = " | ".join(describe(group, field) for field in ("fps", "p50", "p95", "p99", "missedPercent"))
        success = f"{sum(passes(row) for row in group)}/{len(group)}" if group[0]["count"] == 2000 else "—"
        print(f"| {mode} | {adapter} | {len(group)} | {summary} | {success} |")
    print()
    print("Primary results per valid run")
    print()
    print("| Run | Idle period ms | FPS | p95 ms | p99 ms | Missed % | Result |")
    print("| --- | ---: | ---: | ---: | ---: | ---: | --- |")
    for row in valid:
        if row["count"] != 2000:
            continue
        outcome = "Pass" if passes(row) else "Miss"
        if not 15.9 <= row["nominal"] <= 17.5:
            outcome = "Cadence outside 60 Hz band"
        values = " | ".join(describe([row], field) for field in ("fps", "p95", "p99", "missedPercent"))
        print(f"| {row['id']} | {row['nominal']:.2f} | {values} | {outcome} |")
    print()
    for row in rejected:
        print(f"- Invalid {row['id']}: {', '.join(row['invalid'])}")
    captures = [read_json(path) for path in sorted((root / "captures").glob("*.json"))]
    print(f"Matching fixed-tick pairs: {sum(item['equivalent'] for item in captures)}/{len(captures)}.")
    capture_hashes = {
        path.stem: record["captures"][0].get("hash")
        for path in (root / "captures").glob("*.json")
        if (record := read_json(path))["equivalent"]
    }
    mismatches = [row["id"] for row in valid if row["referenceHash"] != capture_hashes.get(row["mode"])]
    resources = [row["id"] for row in valid if row["remainingCanvases"] != 0]
    print(f"Valid runs with a reference hash mismatch: {mismatches}.")
    print(f"Valid runs with a residual canvas: {resources}.")


if __name__ == "__main__":
    main()
