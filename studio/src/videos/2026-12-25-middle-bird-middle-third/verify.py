"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, random
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-848":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)):
                return r


# exact: the middle of 3 uniforms has P(middle <= x) = 3x^2(1-x) + x^3
cdf = lambda x: 3 * x**2 * (1 - x) + x**3
exact = cdf(F(2, 3)) - cdf(F(1, 3))
assert exact == F(13, 27)
q = find(json.loads(BANK.read_text()))
assert q["correct_index"] == 2 and q["choices"][2] == r"\(\frac{13}{27}\)"

# 27 equally likely cases (0 = left, 1 = middle, 2 = right), birds = (pink, blue, gold)
cases = list(product(range(3), repeat=3))
mid = lambda c: sorted(c)[1]
good = [c for c in cases if mid(c) == 1]
assert len(cases) == 27 and len(good) == 13
assert [sum(c.count(1) == k for c in good) for k in range(4)] == [0, 6, 6, 1]  # solution 1
assert sum(c.count(1) == 0 for c in cases) == 8 and sum(c.count(1) == 1 for c in cases) == 12
left = [c for c in cases if mid(c) == 0]
assert left == [c for c in cases if c.count(0) >= 2] and len(left) == 7  # solution 2
assert sum(c.count(0) == 2 for c in left) == 6
assert sum(mid(c) == 2 for c in cases) == 7
# good tiles per pink block, as drawn on the board
assert [sum(c[0] == r for c in good) for r in range(3)] == [3, 7, 3]
# traps
assert F(len(left), 27) == F(7, 27) and cdf(F(1, 2)) == F(1, 2) and 1 - F(7, 27) == F(20, 27)
assert F(sum(c[0] == 1 for c in cases), 27) == F(1, 3)

# variant: 4 equal parts, middle bird in one of the 2 inner parts
v = list(product(range(4), repeat=3))
assert len(v) == 64 and sum(c.count(0) == 2 for c in v) == 9
assert sum(mid(c) == 0 for c in v) == sum(mid(c) == 3 for c in v) == 10
assert F(sum(mid(c) in (1, 2) for c in v), 64) == F(44, 64) == F(11, 16) == cdf(F(3, 4)) - cdf(F(1, 4))

# Monte Carlo on the real (continuous) problem
rng = random.Random(1)
n = 200_000
hits = [sorted(rng.random() for _ in range(3))[1] for _ in range(n)]
assert abs(sum(1 / 3 < h < 2 / 3 for h in hits) / n - 13 / 27) < 0.005
assert abs(sum(1 / 4 < h < 3 / 4 for h in hits) / n - 11 / 16) < 0.005

# figure positions used in brief.md: (x's, wanted parts sorted)
for xs, parts in {(0.12, 0.42, 0.80): (0, 1, 2), (0.38, 0.50, 0.62): (1, 1, 1), (0.15, 0.42, 0.58): (0, 1, 1),
                  (0.42, 0.58, 0.85): (1, 1, 2), (0.10, 0.24, 0.50): (0, 0, 1), (0.50, 0.76, 0.90): (1, 2, 2),
                  (0.08, 0.24, 0.80): (0, 0, 2), (0.06, 0.17, 0.28): (0, 0, 0), (0.20, 0.76, 0.92): (0, 2, 2),
                  (0.08, 0.22, 0.60): (0, 0, 1)}.items():
    assert tuple(int(x * 3) for x in xs) == parts, xs

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 112 for l in lines)
print("ok", exact, "lines:", len(lines))
