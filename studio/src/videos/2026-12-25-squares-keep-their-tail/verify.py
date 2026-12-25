"""Checks for 2026-12-25-squares-keep-their-tail (bank amc_practice_amc10_mixed_template:c4-114)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def self_ending(n):
    return str(n * n).endswith(str(n))


# main: brute force
L = [n for n in range(1, 1000) if self_ending(n)]
assert L == [1, 5, 6, 25, 76, 376, 625] and sum(L) == 1114
assert 5 + 6 == 11 and 25 + 76 == 101 and 625 + 376 == 1001 and 11 + 101 + 1001 + 1 == 1114
assert 12**2 == 144 and not self_ending(12) and 76**2 == 5776 and 376**2 == 141376 and 625**2 == 390625

# solution 1: surviving endings with k digits (leading zeros allowed)
ends = lambda k: [r for r in range(10**k) if r * r % 10**k == r]
assert ends(1) == [0, 1, 5, 6]
assert ends(2) == [0, 1, 25, 76]
assert ends(3) == [0, 1, 376, 625]
assert ends(4) == [0, 1, 625, 9376]
for d in range(10):
    assert (10 * d + 5) ** 2 == 100 * d * d + 100 * d + 25
    assert (10 * d + 6) ** 2 == 100 * d * d + 120 * d + 36
    assert (10 * d + 6) ** 2 // 10 % 10 == (2 * d + 3) % 10
    assert (10 * d + 1) ** 2 == 100 * d * d + 20 * d + 1
    assert (100 * d + 25) ** 2 == 10000 * d * d + 5000 * d + 625
    assert (100 * d + 76) ** 2 == 10000 * d * d + 15200 * d + 5776
    assert (100 * d + 76) ** 2 // 100 % 10 == (2 * d + 7) % 10
    assert (100 * d + 1) ** 2 == 10000 * d * d + 200 * d + 1
    assert (1000 * d + 625) ** 2 == 1000000 * d * d + 1250000 * d + 390625
    assert (1000 * d + 625) ** 2 // 1000 % 10 == 0
    assert (1000 * d + 376) ** 2 == 1000000 * d * d + 752000 * d + 141376
    assert (1000 * d + 376) ** 2 // 1000 % 10 == (2 * d + 1) % 10
same = lambda c: [d for d in range(10) if (2 * d + c) % 10 == d]
assert [same(c) for c in (0, 3, 7, 1)] == [[0], [7], [3], [9]]

# solution 2: neighbors
for n in range(1, 1000):
    assert self_ending(n) == (n * (n - 1) % 10 ** len(str(n)) == 0)
    assert gcd(n, n + 1) == 1
assert 25 * 24 == 600 and 1000 == 8 * 125
assert [m for m in range(125, 1000, 125) if m % 2] == [125, 375, 625, 875]
assert [x for m in (125, 375, 625, 875) for x in (m - 1, m + 1) if x % 8 == 0] == [376, 624]
assert [x for m in (25, 50, 75) for x in (m - 1, m + 1) if x % 4 == 0] == [24, 76]
assert 376 == 8 * 47 and 624 == 8 * 78 and 376 * 375 == 141000 and 625 * 624 == 390000

# traps
assert 376 + 625 == 1001 and 1114 - 76 == 1038 and 1114 - 12 == 1102 and 1114 - 1 == 1113

# variant: the only four-digit one
assert [n for n in range(1000, 10000) if self_ending(n)] == [9376] and 9376**2 == 87909376

# packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) == set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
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
    assert "1114" in q["choices"][q["correct_index"]] and "self-ending" in q["prompt"]
print("ok", len(lines), "lines")
