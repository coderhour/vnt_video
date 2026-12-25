"""Verify amc_practice_amc8_arithmetic_template:c1-876 (consecutive integers adding to 1000). Run: python3 verify.py"""
import json, os, sys
from itertools import product, combinations_with_replacement as cwr
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, "../../../../.claude/skills/math-explainer/scripts"))
import tts
N = json.load(open(H + "/narration.json"))
CAPS = {s["id"]: [N["captions"].get(t) or tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}


def said(scene, *parts):
    """Every computed part must be in the captions of that scene."""
    text = " ".join(CAPS[scene])
    for p in parts:
        assert str(p) in text, (scene, p, text)


CHOICES = [25, 1000, 1001, 1999, 2000]
CORRECT_INDEX = 4

def runs(total):
    """All lists of consecutive integers with that total, as (first, last), lengths up to 6 times the total."""
    lim, out = 3 * abs(total), []
    # k numbers from a add to k*(2a + k - 1) / 2, so test every k exactly
    for k in range(1, 2 * lim + 2):
        if (2 * total) % k == 0 and (2 * total // k - k + 1) % 2 == 0:
            a = (2 * total // k - k + 1) // 2
            assert sum(range(a, a + k)) == total
            out.append((a, a + k - 1))
    return out


size = lambda r: r[1] - r[0] + 1
# the formula search against plain brute force on small totals
for t in list(range(-15, 0)) + list(range(1, 25)):
    b = [(a, e) for a in range(-60, 61) for e in range(a, 61) if sum(range(a, e + 1)) == t]
    assert sorted(b) == sorted(runs(t)) and max(map(size, b)) == 2 * abs(t)

L = runs(1000)
best = max(L, key=size)
assert best == (-999, 1000) and size(best) == CHOICES[CORRECT_INDEX] == 2000
assert all(-999 <= a and e <= 1000 for a, e in L)  # every list stays in that range
neg, zero, pos = sum(x < 0 for x in range(-999, 1001)), 1, sum(x > 0 for x in range(-999, 1001))
said("sol1-big", f"{neg} negatives, {zero} zero, and {pos} positives", "2000. Choice E!", "−999")
assert "2000" not in " ".join(sum((CAPS[k] for k in ("intro", "asked", "try1", "sol1-small")), []))
# tiny version
small = max(runs(4), key=size)
assert small == (-3, 4) and size(small) == 8
said("sol1-small", ", ".join(str(x).replace("-", "−") for x in range(3, -4, -1)), "8 numbers")
# Solution 2: columns
for a, e in L:
    cols = {x + y for x, y in zip(range(a, e + 1), range(e, a - 1, -1))}
    assert cols == {a + e} and size((a, e)) * (a + e) == 2000 and a + e >= 1
said("sol2", "add to 2000", "at most 2000 columns", "−999 + 1000 = 1")
# Traps
assert neg + pos == CHOICES[3]
assert len(range(1, 1001)) == CHOICES[1] and len(range(0, 1001)) == CHOICES[2]
assert sum(range(0, 1001)) == 500500 > 100 * 1000
posl = max((r for r in L if r[0] > 0), key=size)
assert posl == (28, 52) and size(posl) == CHOICES[0]
said("traps", f"{posl[0]} up to {posl[1]}")
assert not {1000, 1001, 1999} & set(map(size, L))
# Variant
v = max(runs(300), key=size)
assert v == (-299, 300) and size(v) == 600
said("variant-answer", "299 negatives, 1 zero, and 300 positives", "600.")
print("OK", size(best), "sizes", sorted(map(size, L)), "variant", size(v))
