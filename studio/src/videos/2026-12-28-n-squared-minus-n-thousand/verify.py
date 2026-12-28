"""Checks for 2026-12-28-n-squared-minus-n-thousand (bank amc_practice_amc10_mixed_template:c1-043)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

# main: brute force
W = [n for n in range(2, 1000) if (n * n - n) % 1000 == 0]
assert W == [376, 625] and sum(W) == 1001 and len(range(2, 1000)) == 998
assert 25**2 - 25 == 600 == 25 * 24 and 10**2 - 10 == 90

# solution 1: neighbors
for n in range(2, 1000):
    assert n * n - n == n * (n - 1) and gcd(n, n - 1) == 1
    assert n % 1000 and (n - 1) % 1000
assert 1000 == 8 * 125 and 8 == 2**3 and 125 == 5**3
mults = list(range(125, 1000, 125))
odd = [m for m in mults if m % 2]
assert mults == [125, 250, 375, 500, 625, 750, 875] and odd == [125, 375, 625, 875]
assert [x for m in odd for x in (m - 1, m + 1) if x % 8 == 0] == [376, 624]
assert 376 == 8 * 47 and 624 == 8 * 78
assert 376 * 375 == 141000 and 625 * 624 == 390000

# solution 2: digit by digit (endings keep their leading zeros)
ends = lambda k: [r for r in range(10**k) if r * r % 10**k == r]
assert ends(1) == [0, 1, 5, 6] and ends(2) == [0, 1, 25, 76] and ends(3) == [0, 1, 376, 625]
for d in range(10):
    assert (10 * d + 5) ** 2 == 100 * d * d + 100 * d + 25
    assert (10 * d + 6) ** 2 == 100 * d * d + 120 * d + 36
    assert (10 * d + 6) ** 2 // 10 % 10 == (2 * d + 3) % 10
    assert (10 * d + 1) ** 2 == 100 * d * d + 20 * d + 1
    assert (100 * d + 25) ** 2 == 10000 * d * d + 5000 * d + 625
    assert (100 * d + 76) ** 2 == 10000 * d * d + 15200 * d + 5776
    assert (100 * d + 76) ** 2 // 100 % 10 == (2 * d + 7) % 10
    assert (100 * d + 1) ** 2 == 10000 * d * d + 200 * d + 1
same = lambda c: [d for d in range(10) if (2 * d + c) % 10 == d]
assert [same(c) for c in (0, 3, 7)] == [[0], [7], [3]]
assert 76**2 == 5776 and 376**2 == 141376 and 625**2 == 390625

# traps
choices = [625, 1000, 1001, 1376, 2001]
assert W[1] == 625                              # A: one number only
assert 375 + 625 == 1000                        # B: 375 instead of 376
assert 376 + 1000 == 1376                       # D: 1000 counted, 625 missed
assert 376 + 625 + 1000 == 2001                 # E: 1000 counted too
assert (1000**2 - 1000) % 1000 == 0             # 1000 divides, but is out of range

# variant: n^2 + n divisible by 200, 1 <= n <= 198
V = [n for n in range(1, 199) if (n * n + n) % 200 == 0]
assert V == [24, 175] and sum(V) == 199 and 200 == 8 * 25
assert all(n % 200 and (n + 1) % 200 for n in range(1, 199))
assert [m for m in range(25, 200, 25) if m % 2] == [25, 75, 125, 175]
assert [x for m in (25, 75, 125, 175) for x in (m - 1, m + 1) if x % 8 == 0] == [24, 176]
assert 24 * 25 == 600 and 175 * 176 == 30800 and 24 == 8 * 3 and 176 == 8 * 22

# packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) == set(lines)
assert max(map(len, n["captions"].values())) <= 95
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"]
assert "\nCHAPTERS\n" in meta["description"] or "0:00 The question" in meta["description"]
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
    assert [int(c.strip("\\()")) for c in q["choices"]] == choices
    assert choices[q["correct_index"]] == sum(W)
print("ok", len(lines), "lines")
