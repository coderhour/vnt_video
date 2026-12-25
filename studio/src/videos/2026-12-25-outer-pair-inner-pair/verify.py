"""amc_practice_amc10_mixed_template:c4-072: a + d = b + c, 1..20 -> 525 (B). Asserts every number in the script."""
import json
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path


def sets(n):
    return [t for t in combinations(range(1, n + 1), 4) if t[0] + t[3] == t[1] + t[2]]


def pairs(n):
    return Counter(a + b for a, b in combinations(range(1, n + 1), 2))


CHOICES = [285, 525, 570, 1050, 1140]
good = sets(20)
assert len(good) == 525 == CHOICES[1]
assert (1, 4, 6, 9) in good and (1, 2, 3, 5) not in good
assert comb(20, 4) == 4845  # "thousands of sets"

# Bank record, when the vnt repo is there
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-072":
                yield o
            for v in o.values():
                yield from walk(v)
        elif isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and q["correct_index"] == 1

# Solution 1: pairs by sum
p = pairs(20)
assert [p[s] for s in range(3, 21)] == [k for k in range(1, 10) for _ in (0, 1)]
assert p[20] == 9 and p[21] == 10 and p[22] == 9 and max(p) == 39
assert all(p[s] == p[42 - s] for s in p)  # mirror n -> 21 - n
low = [comb(k, 2) for k in range(1, 10)]
assert low == [0, 1, 3, 6, 10, 15, 21, 28, 36] and sum(low) == 120
assert 240 + 240 + comb(10, 2) == 525 and comb(10, 2) == 45
for s in p:  # two pairs with one sum = one set, outer + inner
    prs = [(a, s - a) for a in range(1, 21) if a < s - a <= 20]
    made = {tuple(sorted(x + y)) for x, y in combinations(prs, 2)}
    assert len(made) == comb(p[s], 2) and made == {t for t in good if t[0] + t[3] == s}

# Solution 2: gaps, cut and put back
by_gap = Counter(b - a for a, b, c, d in good)
assert all(b - a == d - c for a, b, c, d in good)
assert [by_gap[x] for x in range(1, 10)] == [comb(20 - 2 * x, 2) for x in range(1, 10)] == [153, 120, 91, 66, 45, 28, 15, 6, 1]
assert max(by_gap) == 9 and by_gap[3] == 14 * 13 // 2
for x in range(1, 10):
    back = {(m, m + x, k + x, k + 2 * x) for m, k in combinations(range(1, 21 - 2 * x), 2)}
    assert back == {t for t in good if t[1] - t[0] == x}
# Brief's tile picture: 4, 7, 12, 15 with gap 3; removed tiles 5-7 and 13-15; kept positions 4 and 9 of 14
kept = [t for t in range(1, 21) if t not in (5, 6, 7, 13, 14, 15)]
assert (4, 7, 12, 15) in good and len(kept) == 14 and kept.index(4) + 1 == 4 and kept.index(12) + 1 == 9

# Traps
assert sum(comb(p[s], 2) for s in range(3, 22)) == 285       # A: stop at sum 21
assert 2 * 285 == 570 == 525 + 45                            # C: middle sum twice
assert sum(p[s] * (p[s] - 1) for s in p) == 1050             # D: ordered choices
assert comb(20, 3) == 1140 and 19 + 20 - 1 == 38             # E: force d = b + c - a
assert sum(b + c - a <= 20 for a, b, c in combinations(range(1, 21), 3)) == 525

# Variant: 1 to 11
v = pairs(11)
assert [v[s] for s in range(3, 11)] == [1, 1, 2, 2, 3, 3, 4, 4]
assert v[11] == v[12] == v[13] == 5 and all(v[s] == v[24 - s] for s in v)
assert 2 * (1 + 3 + 6) == 20 and 20 + 20 + 3 * 10 == 70 == len(sets(11))
assert [comb(11 - 2 * x, 2) for x in range(1, 5)] == [36, 21, 10, 3]

n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
print("ok: 525 (B), variant 70")
