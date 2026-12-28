"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from itertools import permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def ordered(total, small, cap):
    """All ordered triples: the smallest number is at most `small`, the middle one at most `cap`; the last one is forced."""
    out = set()
    for a in range(1, small + 1):
        for b in range(1, cap + 1):
            r = total - F(1, a) - F(1, b)
            if r > 0 and r.numerator == 1:
                out |= set(permutations((a, b, r.denominator)))
    return out


# Smallest a <= 3/total; then the smaller of b, c is at most 2/(what is left). Leftover >= 1/42 is far inside cap 200.
sols = ordered(F(1, 2), 6, 200)
assert all(F(1, a) + F(1, b) + F(1, c) == F(1, 2) for a, b, c in sols)
want = [(3, 7, 42), (3, 8, 24), (3, 9, 18), (3, 10, 15), (3, 12, 12), (4, 5, 20), (4, 6, 12), (4, 8, 8), (5, 5, 10), (6, 6, 6)]
assert sorted({tuple(sorted(t)) for t in sols}) == want and len(want) == 10
# Independent plain search: every ordered triple with all numbers <= 60 (the largest is 42)
plain = {(a, b, c) for a in range(1, 61) for b in range(1, 61) for c in range(1, 61) if 2 * (b * c + a * c + a * b) == a * b * c}
assert plain == sols and len(sols) == 46
assert (4, 8, 8) in sols and (8, 4, 8) in sols and len(sols) > 20

# Solution 1: bounds and every leftover
assert F(3, 7) < F(1, 2) <= F(3, 6)
left = lambda a, b: F(1, 2) - F(1, a) - F(1, b)
assert [left(3, b) for b in range(7, 13)] == [F(1, 42), F(1, 24), F(1, 18), F(1, 15), F(5, 66), F(1, 12)]
assert left(3, 6) == 0 and F(2, 13) < F(1, 6)
assert [left(4, b) for b in range(5, 9)] == [F(1, 20), F(1, 12), F(3, 28), F(1, 8)]
assert left(4, 4) == 0 and F(2, 9) < F(1, 4)
assert F(1, 2) - F(1, 5) == F(3, 10) and F(2, 7) < F(3, 10)
assert left(5, 5) == F(1, 10) and left(5, 6) == F(2, 15)
assert F(1, 2) - F(1, 6) == F(1, 3) == F(2, 6)
assert [sum(t[0] == a for t in want) for a in (3, 4, 5, 6)] == [5, 3, 1, 1]

# Orders
orders = lambda t: len(set(permutations(t)))
kinds = {k: [t for t in want if orders(t) == k] for k in (6, 3, 1)}
assert kinds[6] == [(3, 7, 42), (3, 8, 24), (3, 9, 18), (3, 10, 15), (4, 5, 20), (4, 6, 12)]
assert kinds[3] == [(3, 12, 12), (4, 8, 8), (5, 5, 10)] and kinds[1] == [(6, 6, 6)]
assert 6 * 6 == 36 and 3 * 3 == 9 and 36 + 9 + 1 == 46

# Solution 2: (b - k)(c - k) = k^2
pairs = lambda m: [(d, m // d) for d in range(1, m + 1) if m % d == 0 and d * d <= m]
assert pairs(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and pairs(16) == [(1, 16), (2, 8), (4, 4)]
assert [(3, x + 6, y + 6) for x, y in pairs(36)] == want[:5]
assert [(4, x + 4, y + 4) for x, y in pairs(16)] == want[5:8]

# Choices and traps
choices = [10, 36, 45, 46, 60]
assert choices.index(len(sols)) == 3
assert len(want) == 10 and sum(len(set(t)) == 3 for t in sols) == 36 and len(sols - {(6, 6, 6)}) == 45 and 6 * len(want) == 60
bank = ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json"
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-003":
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 3 and [int(c.strip("\\()")) for c in q["choices"]] == choices

# Variant: the total is 1
var = ordered(F(1), 3, 200)
assert var == {(a, b, c) for a in range(1, 61) for b in range(1, 61) for c in range(1, 61) if b * c + a * c + a * b == a * b * c}
vs = sorted({tuple(sorted(t)) for t in var})
assert vs == [(2, 3, 6), (2, 4, 4), (3, 3, 3)] and [orders(t) for t in vs] == [6, 3, 1] and len(var) == 10
assert F(3, 4) < 1 and 1 - F(1, 2) == F(1, 2) and F(2, 5) < F(1, 2)

# Share bar of the brief: 1600 px = 1/2
px = lambda n: 3200 / n
assert all(abs(sum(map(px, t)) - 1600) < 1e-9 for t in want)
assert round(px(42)) == 76 and round(3 * px(7)) == 1371 and round(1600 - 3 * px(7)) == 229

# Script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 100
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60

print("answer 46 (D), variant 10,", len(lines), "lines: all checks pass")
