"""Checks for amc_practice_amc10_algebra_template:c2-064 (answer 18, choice C) and the variant (13)."""
import json
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def exact(a, s, k):
    """Number of real x with sqrt(x-a) + sqrt(k-x) = s, by squaring twice (exact, no u/v picture).
    Squaring once: 2 sqrt((x-a)(k-x)) = s^2 - (k-a) =: r. Real x in [a, k] exist iff k >= a and r >= 0;
    then 4(x-a)(k-x) = r^2 (any real root has (x-a)(k-x) >= 0, so it lies in [a, k])."""
    r = s * s - (k - a)
    if k < a or r < 0:
        return 0
    disc = F(k - a) ** 2 - F(r) ** 2  # of (x-a)^2 - (k-a)(x-a) + r^2/4
    return 0 if disc < 0 else 1 if disc == 0 else 2


def numeric(a, s, k, n=4000):
    """Second, independent count: roots of a scan over x (sign changes, plus zeros at the two endpoints)."""
    if k <= a:
        return 0
    f = lambda x: sqrt(max(x - a, 0)) + sqrt(max(k - x, 0)) - s
    # x = a + (k-a) t^2(3-2t) packs points near both ends
    ys = [f(a + (k - a) * (t := i / n) * t * (3 - 2 * t)) for i in range(n + 1)]
    ys = [0 if abs(y) < 1e-9 else y for y in ys]
    return sum(y == 0 for y in ys) + sum(p * q < 0 for p, q in zip(ys, ys[1:]))


main = [k for k in range(-100, 200) if exact(1, 6, k) == 2]
assert main == list(range(20, 38)) and len(main) == 18
assert [k for k in range(-100, 200) if exact(1, 6, k) == 1] == [19]
var = [k for k in range(-100, 200) if exact(2, 5, k) == 2]
assert var == list(range(15, 28)) and len(var) == 13
assert not [k for k in range(-100, 200) if exact(2, 5, k) == 1]  # nothing to throw out
for k in range(-5, 60):
    assert numeric(1, 6, k) == exact(1, 6, k), k
    assert numeric(2, 5, k) == exact(2, 5, k), k

# bank key
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-064":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(BANK.read_text()))
    assert q["correct_index"] == 2 and "18" in q["choices"][2]

# solution 1: beds 3+d, 3-d
for i in range(0, 31):
    d = F(i, 10)
    area = (3 + d) ** 2 + (3 - d) ** 2
    assert area == 18 + 2 * d * d and (d <= 3) == (3 - d >= 0)
for k, xs in {19: [10], 21: [5, 17], 37: [1, 37]}.items():
    for x in xs:
        assert isclose(sqrt(x - 1) + sqrt(k - x), 6)
    assert exact(1, 6, k) == len(xs)
assert [19 + 2 * d * d for d in (0, 1, 3)] == [19, 21, 37]

# solution 2: circle u^2+v^2 = R2 against the segment u+v = 6
crossings = lambda R2: 0 if R2 < 18 or R2 > 36 else 1 if R2 == 18 else 2
assert all(crossings(k - 1) == exact(1, 6, k) for k in range(-50, 100))
assert len(range(19, 37)) == 18

# traps
assert len(range(19, 38)) == 19  # D: 19 counted too
assert len(range(20, 37)) == 17  # B: 37 left out
assert len(range(21, 37)) == 16  # A: 20 and 37 left out
assert len(range(2, 38)) == 36   # E: every k from 2 to 37
assert all(exact(1, 6, k) == 0 for k in range(2, 19))

# variant numbers
assert 2 * F(5, 2) ** 2 == F(25, 2) and len(range(13, 26)) == 13

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print("all checks pass;", len(lines), "lines")
