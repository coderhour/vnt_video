"""Checks for amc_practice_amc10_mock_test_template:c2-005 (answer 5/2, choice B) and the variant (1)."""
import json
import random
from fractions import Fraction as F
from math import isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")


def solve(a, b, c):
    """All real (x, y, z) with x+1/y=a, y+1/z=b, z+1/x=c, by elimination (rational roots only, asserted).

    z = (cx-1)/x, y = b - x/(cx-1) = ((bc-1)x-b)/(cx-1), then x + 1/y = a is a quadratic in x.
    """
    p = b * c - 1
    A, B, C = p, c - b - a * p, a * b - 1
    disc = B * B - 4 * A * C
    assert disc >= 0
    root = F(isqrt(disc.numerator), isqrt(disc.denominator))
    assert root * root == disc
    out = []
    for x in {(-B + root) / (2 * A), (-B - root) / (2 * A)}:
        z = c - 1 / x
        y = b - 1 / z
        assert x + 1 / y == a and y + 1 / z == b and z + 1 / x == c
        out.append((x, y, z))
    return sorted(out)


# main question
main = solve(F(2), F(3), F(3, 2))
assert main == [(1, 1, F(1, 2)), (F(10, 7), F(7, 4), F(4, 5))]
values = {prod(t) for t in main}
assert values == {F(1, 2), F(2)} and sum(values) == F(5, 2)

# independent numeric scan: walk x, follow the chain x -> z -> y, look for sign changes of x + 1/y - 2
def gap(x):
    z = 1.5 - 1 / x
    y = 3 - 1 / z
    return x + 1 / y - 2


found = []
xs = [i / 1000 + 0.00037 for i in range(-50000, 50000)]
for lo, hi in zip(xs, xs[1:]):
    if gap(lo) * gap(hi) < 0:
        for _ in range(80):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if gap(lo) * gap(mid) > 0 else (lo, mid)
        if abs(gap(lo)) < 1e-6:  # drops the poles
            found.append(lo)
assert len(found) == 2 and abs(found[0] - 1) < 1e-9 and abs(found[1] - 10 / 7) < 1e-9, found

# solution 1: the eight terms, their order on screen, and the grouping
rng = random.Random(1)
for _ in range(200):
    x, y, z = (F(rng.choice([-1, 1]) * rng.randint(1, 30), rng.randint(1, 30)) for _ in range(3))
    four = [x * y, x / z, F(1), 1 / (y * z)]
    assert sum(four) == (x + 1 / y) * (y + 1 / z)
    assert [t * z for t in four] == [x * y * z, x, z, 1 / y]
    assert [t / x for t in four] == [y, 1 / z, 1 / x, 1 / (x * y * z)]
    left = (x + 1 / y) * (y + 1 / z) * (z + 1 / x)
    t = x * y * z
    assert left == t + 1 / t + (x + 1 / y) + (y + 1 / z) + (z + 1 / x)
    # solution 2: the rational steps
    if 3 * x != 2:
        Z = F(3, 2) - 1 / x
        assert Z == (3 * x - 2) / (2 * x)
        Y = 3 - 1 / Z
        assert Y == (7 * x - 6) / (3 * x - 2)
        if 7 * x != 6:
            assert (x + 1 / Y - 2) * (7 * x - 6) == 7 * x * x - 17 * x + 10 == (x - 1) * (7 * x - 10)
    assert 2 * t * (t + 1 / t - F(5, 2)) == 2 * t * t - 5 * t + 2 == (2 * t - 1) * (t - 2)
    assert t * (t + 1 / t - 2) == (t - 1) ** 2

# numbers on screen
assert 2 * 3 * F(3, 2) == 9 and 2 + 3 + F(3, 2) == F(13, 2)
assert F(18, 2) - F(13, 2) == F(5, 2)

# bank key and wrong choices
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-005":
                return o
            o = o.values()
        elif not isinstance(o, list):
            return None
        return next((r for r in map(find, o) if r), None)

    q = find(json.loads(BANK.read_text()))
    assert "xyz" in q["prompt"] and q["correct_index"] == 1 and "5}{2" in q["choices"][1]

# variant: 1, 2, 5 -> a double root, so only one value of xyz
var = solve(F(1), F(2), F(5))
assert var == [(F(1, 3), F(3, 2), 2)] and prod(var[0]) == 1
assert 1 * 2 * 5 == 10 and 1 + 2 + 5 == 8

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [line for s in n["scenes"] for line in s["lines"]]
assert len(lines) <= 60
assert set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(line, line)) <= 100 for line in lines)
print("ok:", len(lines), "lines; answer 5/2 (B), variant 1")
