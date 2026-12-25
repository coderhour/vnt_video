"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def solve(n, s):
    """Nonzero integer pairs with 1/x + 1/y + s/(xy) = 1/n, found without the factoring trick.

    1/x + 1/y + s/(xy) = 1/n means y(x - n) = n(x + s). Unless that is 0 = 0 it gives one y per x,
    and y - n = n(n + s)/(x - n), so |x| <= n + n(n + s) covers every solution."""
    r = n + n * (n + s)
    out = set()
    for x in range(-r, r + 1):
        if x == 0:
            continue
        if x == n:
            assert n * (x + s) != 0
            continue
        y = F(n * (x + s), x - n)
        if y.denominator == 1 and y != 0:
            y = int(y)
            assert F(1, x) + F(1, y) + F(s, x * y) == F(1, n)
            out.add((x, y))
    return out


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


main = solve(12, 1)
assert len(main) == 22
# plain double loop on the original equation (integers only): 12(x + y + 1) = xy
assert main == {(x, y) for x in range(-200, 201) for y in range(-200, 201)
                if x and y and 12 * (x + y + 1) == x * y}

# Solution 1: y = 12 + 156/(x - 12); x = 12 would need 0 = 156
assert 12 * 12 + 12 == 156
for x in range(-300, 300):
    assert 12 * x + 12 == 12 * (x - 12) + 156
D = divisors(156)
assert 2 * 2 * 3 * 13 == 156 and D == [1, 2, 3, 4, 6, 12, 13, 26, 39, 52, 78, 156]
assert [(d, 156 // d) for d in D[:6]] == [(1, 156), (2, 78), (3, 52), (4, 39), (6, 26), (12, 13)]
signed = [e * d for d in D for e in (1, -1)]
pairs = {(12 + d, 12 + 156 // d) for d in signed}
assert len(pairs) == 24
assert pairs - main == {(0, -1), (-1, 0)} and main < pairs

# Solution 2: the rectangle identity and the sign split
for x in range(-50, 50):
    for y in range(-50, 50):
        assert (x - 12) * (y - 12) == x * y - 12 * x - 12 * y + 144
pos = sorted(p for p in main if p[0] > 0 and p[1] > 0)
neg = main - set(pos)
assert len(pos) == 12 and all(min(p) > 12 for p in pos)
half = {(11, -144), (10, -66), (9, -40), (8, -27), (6, -14)}
assert neg == half | {(b, a) for a, b in half} and len(neg) == 10
assert pos[:6] == [(13, 168), (14, 90), (15, 64), (16, 51), (18, 38), (24, 25)]
assert F(1, 11) - F(1, 144) - F(1, 11 * 144) == F(1, 12)

# Traps: A 11, B 12, C 20, E 24
assert len({frozenset(p) for p in main}) == 11 and all(a != b for a, b in main)
assert len(pos) == 12
assert len(pairs - {(12 + a, 12 + b) for a, b in [(12, 13), (13, 12), (-12, -13), (-13, -12)]}) == 20
assert F(1, 24) + F(1, 25) + F(1, 600) == F(1, 12)
assert len(pairs) == 24

# Variant: 1/x + 1/y - 1/(xy) = 1/6
var = solve(6, -1)
assert len(var) == 14 and 36 - 6 == 30
V = divisors(30)
assert V == [1, 2, 3, 5, 6, 10, 15, 30]
vp = {(6 + e * d, 6 + e * (30 // d)) for d in V for e in (1, -1)}
assert len(vp) == 16 and vp - var == {(0, 1), (1, 0)} and var < vp
assert sum(min(p) > 0 for p in var) == 8

# Bank key and script size
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-089":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert "22" in q["choices"][q["correct_index"]] and q["correct_index"] == 3
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("all checks pass:", len(main), "variant", len(var), "| lines", len(lines), "| longest", max(map(len, lines)))
