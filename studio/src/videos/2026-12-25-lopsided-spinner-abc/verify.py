"""Checks for 2026-12-25-lopsided-spinner-abc (amc_practice_amc10_mock_test_template:c2-077).
Expected spins until A (1/2), B (1/4), C (1/4) have all appeared. Answer 19/3 (choice D)."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

CHOICES = [F(11, 2), F(17, 3), F(35, 6), F(19, 3), F(13, 2)]
ANSWER = 3


def exact(p, need=None):
    """First-step equations on the set of letters still needed (no stage formula used)."""
    need = frozenset(p) if need is None else need
    if not need:
        return F(0)
    return (1 + sum(p[x] * exact(p, need - {x}) for x in need)) / sum(p[x] for x in need)


def brute(slices, n_max):
    """P(not done after n spins) by listing every string of equal slices, n = 0..n_max."""
    k, letters = len(slices), set(slices)
    return [F(sum(set(r) != letters for r in product(slices, repeat=n)), k ** n) for n in range(n_max + 1)]


def tail(p, n):
    """The same by inclusion-exclusion."""
    a, b, c = p.values()
    if n == 0:
        return F(1)
    return sum((1 - x) ** n for x in (a, b, c)) - sum(x ** n for x in (a, b, c))


def last_a(p):
    """P(A is the last letter to appear), summed over first letter, then next new letter."""
    return sum(p[x] * p[y] / (1 - p[x]) for x, y in (("B", "C"), ("C", "B")))


P = dict(A=F(1, 2), B=F(1, 4), C=F(1, 4))
V = dict(A=F(3, 5), B=F(1, 5), C=F(1, 5))
for p, slices, n_max, want in ((P, "AABC", 8, F(19, 3)), (V, "AAABC", 7, F(23, 3))):
    assert sum(p.values()) == 1 and exact(p) == want
    assert brute(slices, n_max) == [tail(p, n) for n in range(n_max + 1)]
    assert abs(sum(float(tail(p, n)) for n in range(400)) - float(want)) < 1e-9
assert CHOICES[ANSWER] == F(19, 3) and CHOICES.count(F(19, 3)) == 1

# Tool: W = 1 + miss * W, so W = 4 / (lucky quarters).
for lucky in (1, 2, 3):
    w = F(4, lucky)
    assert w == 1 + F(4 - lucky, 4) * w

# Solution 1
a_first = 1 + 2 + 4
last_wait = F(2, 3) * 4 + F(1, 3) * 2
b_first = 1 + F(4, 3) + last_wait
assert a_first == 7 == 1 + exact(P, frozenset("BC")) == F(21, 3)
assert last_wait == F(10, 3) and b_first == F(17, 3) == 1 + exact(P, frozenset("AC")) == 1 + exact(P, frozenset("AB"))
assert (F(17, 3) + F(21, 3)) / 2 == F(19, 3) == F(1, 2) * a_first + F(1, 2) * b_first

# Solution 2
assert exact(P, frozenset("BC")) == 2 + 4 == 6
assert last_a(P) == F(1, 2) * F(1, 3) == F(1, 6) and F(1, 6) * 2 == F(1, 3) and 6 + F(1, 3) == F(19, 3)

# Traps
assert [c < 6 for c in CHOICES] == [True, True, True, False, False]
assert 1 + F(3, 2) + 3 == CHOICES[0] == exact(dict.fromkeys("ABC", F(1, 3)))
assert b_first == CHOICES[1]
assert F(1, 2) * (2 + 4) + F(1, 2) * F(17, 3) == CHOICES[2]
assert F(1, 2) * 7 + F(1, 2) * (1 + 1 + 4) == CHOICES[4]

# Variant
assert exact(V, frozenset("BC")) == F(5, 2) + 5 == F(15, 2)
assert last_a(V) == F(2, 5) * F(1, 4) == F(1, 10)
assert F(1, 10) * F(5, 3) == F(1, 6) and F(15, 2) + F(1, 6) == F(46, 6) == F(23, 3)

# Script contract
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-077" and "prompt" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))["correct_index"] == ANSWER
print("all checks pass,", len(lines), "lines")
