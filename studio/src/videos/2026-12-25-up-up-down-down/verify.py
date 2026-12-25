"""Brute-force checks for every number in narration.json / brief.md. Run: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
D = lambda n: [int(x) for x in str(n)]
def ok(t): a, b, c, d, e = t; return a < b < c > d > e

# main count, straight from the statement
good = [n for n in range(10000, 100000) if ok(D(n))]
assert len(good) == 2142
CHOICES = [1596, 1890, 2142, 2520, 2891]
assert CHOICES[2] == len(good)

# solution 1: by middle digit
mid = Counter(D(n)[2] for n in good)
rows = {3: (1, 3, 3), 4: (3, 6, 18), 5: (6, 10, 60), 6: (10, 15, 150), 7: (15, 21, 315), 8: (21, 28, 588), 9: (28, 36, 1008)}
assert set(mid) == set(rows)
for c, (l, r, p) in rows.items():
    assert l == len(list(combinations(range(1, c), 2))) and r == len(list(combinations(range(c), 2)))
    assert l * r == p == mid[c]
assert [n for n in good if D(n)[2] == 3] == [12310, 12320, 12321]
run = [sum(rows[c][2] for c in range(3, k + 1)) for k in range(3, 10)]
assert run == [3, 21, 81, 231, 546, 1134, 2142]
assert 10 + 5 == 15 and 15 + 6 == 21 and 21 + 7 == 28 and 28 + 8 == 36

# solution 2: by number of different digits, with / without zero
g = Counter((len(set(D(n))), 0 in D(n)) for n in good)
assert g == {(5, False): 756, (5, True): 378, (4, False): 756, (4, True): 168, (3, False): 84}
assert 9 * 8 * 7 * 6 // 24 == comb(9, 5) == comb(9, 4) == 126 and comb(9, 3) == 84
assert 126 * 6 == 756 and 126 * 3 == 378 and 84 * 2 == 168
assert set(Counter(frozenset(D(n)) for n in good if len(set(D(n))) == 5 and 0 not in D(n)).values()) == {6}
assert set(Counter(frozenset(D(n)) for n in good if len(set(D(n))) == 4 and 0 not in D(n)).values()) == {6}
assert sum(g.values()) == 2142

# wrong choices
assert sum(1 for n in good if 0 not in D(n)) == 1596 == sum(comb(c - 1, 2) ** 2 for c in rows)
pad = [t for t in ([int(x) for x in f"{n:05d}"] for n in range(100000)) if ok(t)]
assert sum(1 for t in pad if t[2] >= 3) == 2891      # zero allowed in front, middles 3..9
assert 2142 - 168 - 84 == 1890
assert 2142 - 378 + 126 * 6 == 2520 and 756 - 378 == 378

# examples
assert ok(D(37972)) and ok(D(13420)) and ok(D(12321)) and not ok(D(37721)) and ok([0, 1, 4, 2, 1]) and ok(D(14940))

# variant: 4 digits, a < b > c > d
var = [D(n) for n in range(1000, 10000) if (lambda t: t[0] < t[1] > t[2] > t[3])(D(n))]
vb = Counter(t[1] for t in var)
assert [vb[k] for k in range(2, 10)] == [1, 6, 18, 40, 75, 126, 196, 288]
assert all(vb[k] == (k - 1) * comb(k, 2) for k in vb) and set(vb) == set(range(2, 10))
assert [t for t in var if t[1] == 2] == [[1, 2, 1, 0]]
assert 1 + 6 + 18 + 40 == 65 and 75 + 126 == 201 and 196 + 288 == 484 and 65 + 201 + 484 == 750 == len(var)

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(n["captions"]) <= set(lines)
print("all checks pass;", len(lines), "lines")
# brief.md examples
for x in (14962, 27973, 27970, 27920): assert ok(D(x))
