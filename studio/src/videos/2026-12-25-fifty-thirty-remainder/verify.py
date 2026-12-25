"""Checks every number in 2026-12-25-fifty-thirty-remainder (amc_practice_amc10_algebra_template:c2-045)."""
import json
from math import comb
from pathlib import Path

SQ = [1, -2, 1]  # (x - 1)^2, coefficients constant first


def rem(p, d=SQ):
    """Plain long division by a monic d; returns the remainder's coefficients."""
    p = p[:]
    while len(p) >= len(d):
        c = p.pop()
        for i in range(len(d) - 1):
            p[len(p) - len(d) + 1 + i] -= c * d[i]
    return p + [0] * (len(d) - 1 - len(p))


def power(*terms):  # (coefficient, exponent) pairs
    p = [0] * (max(e for _, e in terms) + 1)
    for c, e in terms:
        p[e] += c
    return p


# Question
assert rem(power((1, 50), (1, 30))) == [-78, 80]
assert [-80, -79, -78, 2, 78].index(-78) == 2
assert 17 == 3 * 5 + 2

# Solution 1: x^n leaves nx - (n-1); climb = times x, then swap x^2 for 2x - 1
assert rem(power((1, 2))) == [-1, 2]
b, a = -1, 2
for n in range(2, 60):
    assert (b, a) == (-(n - 1), n) and rem(power((1, n))) == [b, a]
    b, a = -a, b + 2 * a  # a x^2 + b x -> a(2x - 1) + b x
assert rem([0, -1, 2]) == [-2, 3]  # 2x^2 - x -> 3x - 2
assert rem([0, -2, 3]) == [-3, 4]  # 3x^2 - 2x -> 4x - 3
assert rem([0, -9, 10]) == [-10, 11]  # 10x^2 - 9x -> 20x - 10 - 9x
assert rem(power((1, 50))) == [-49, 50] and rem(power((1, 30))) == [-29, 30]
assert 50 + 30 == 80 and -49 - 29 == -78

# Solution 2: x = 1 + t, divisor t^2
for n in (50, 30):
    e = [comb(n, k) for k in range(n + 1)]
    assert e[:2] == [1, n] and rem(e, [0, 0, 1]) == [1, n]
assert 2 - 80 == -78  # 2 + 80(x - 1)

# Traps: x = 1 forces a + b = 2; only -78 passes with a = 80
assert [c for c in (-80, -79, -78, 2, 78) if 80 + c == 1 + 1] == [-78]
assert 0 - 80 == -80 and 1 - 80 == -79 and 80 - 2 == 78

# Variant: x^40 - x^10
assert rem(power((1, 40), (-1, 10))) == [-30, 30]
assert rem(power((1, 40))) == [-39, 40] and rem(power((1, 10))) == [-9, 10]
assert -39 + 9 == -30 and 30 - 30 == 0 == 1 - 1

# Script and meta contract
here = Path(__file__).resolve()
slug = here.parent.name
n = json.loads((here.parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
m = json.loads((here.parents[4] / "videos" / slug / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"].endswith(":c2-045") and "\n0:00 The question" in m["description"]
print("all checks pass:", len(lines), "lines")
