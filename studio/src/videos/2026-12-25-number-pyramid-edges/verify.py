"""Checks for 2026-12-25-number-pyramid-edges (bank amc_practice_amc10_mock_test_template:c2-015)."""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
hits = lambda n: [k for k in range(1, n + 1) if k % isqrt(k) == 0]

# main: brute force
assert len(hits(2000)) == 131
assert isqrt(10) == isqrt(12) == 3 and 10 % 3 and 12 % 3 == 0

# solution 1: rows
for m in range(1, 60):
    row = [k for k in range(1, 4000) if isqrt(k) == m]
    assert row == list(range(m * m, m * m + 2 * m + 1)) and (m + 1) ** 2 == m * m + m + m + 1
    h = [k for k in row if k % m == 0]
    assert h == [m * m, m * (m + 1), m * (m + 2)] == [row[0], row[m], row[-1]] and len(row) == 2 * m + 1
assert (44**2, 45**2, 43 * 3, 129 + 2) == (1936, 2025, 129, 131)
assert [k for k in hits(2000) if k >= 1936] == [1936, 1980] and 1980 + 44 == 2024

# solution 2: edges
edges = lambda n: [sum(m * (m + d) <= n for m in range(1, n + 1)) for d in (0, 1, 2)]
assert edges(2000) == [44, 44, 43]
assert (44 * 45, 45 * 46, 43 * 45, 44 * 46) == (1980, 2070, 1935, 2024)

# traps
assert 44 * 3 == 132 and 43 * 3 == 129 and 129 + 1 == 130 and len(hits(2025)) == 133

# variant
assert len(hits(500)) == 64 == 21 * 3 + 1 and edges(500) == [22, 21, 21]
assert (22**2, 23**2, 484 + 22) == (484, 529, 506)

# packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) == set(lines) and max(map(len, n["captions"].values())) <= 100
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
bank, qid = meta["question_id"].split(":")
f = Path("/home/brad/code/vnt/priv/quiz_banks") / f"{bank}.json"
if f.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "choices" in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(f.read_text())))
    assert "131" in q["choices"][q["correct_index"]] and "2000" in q["prompt"]
print("ok", len(lines), "lines")
