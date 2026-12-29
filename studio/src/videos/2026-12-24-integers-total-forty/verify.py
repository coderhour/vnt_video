"""Verify amc_practice_amc8_number_theory_template:c1-920 (consecutive integers adding to 40). Run: python3 verify.py"""
import json, os, sys
from itertools import product, combinations_with_replacement as cwr
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, "../../../../.claude/skills/math-explainer/scripts"))
import tts
N = json.load(open(H + "/narration.json"))
CAPS = {s["id"]: [N["captions"].get(t) or tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}


def said(scene, *parts):
    """Every computed part must be in the captions of that scene."""
    text = " ".join(CAPS[scene]).replace("\u00a0", " ")
    for p in parts:
        assert str(p) in text, (scene, p, text)


CHOICES = [5, 16, 40, 79, 80]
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

L = runs(40)
best = max(L, key=size)
assert best == (-39, 40) and size(best) == CHOICES[CORRECT_INDEX] == 80
assert all(-39 <= a and e <= 40 for a, e in L)  # every list stays in that range
neg, pos = sum(x < 0 for x in range(-39, 41)), sum(x > 0 for x in range(-39, 41))
said("sol1-big", f"{neg} negatives, 1 zero, and {pos} positives", "80. Choice E!", "−39")
assert "80" not in " ".join(sum((CAPS[k] for k in ("intro", "asked", "try1", "sol1-small")), []))
# short list, then stretched
assert (6, 10) in L and (-5, 10) in L and size((-5, 10)) == CHOICES[1] and sum(range(-5, 6)) == 0
said("sol1-small", ", ".join(map(str, range(6, 11))), ", ".join(map(str, range(5, -1, -1))), "16 numbers")
# Solution 2: columns
for a, e in L:
    cols = {x + y for x, y in zip(range(a, e + 1), range(e, a - 1, -1))}
    assert cols == {a + e} and size((a, e)) * (a + e) == 80 and a + e >= 1
said("sol2", "add to 80", "at most 80 columns", "−39 + 40 = 1")
# Traps
assert neg + pos == CHOICES[3]
posl = max((r for r in L if r[0] > 0), key=size)
assert posl == (6, 10) and size(posl) == CHOICES[0]
assert not {40, 79} & set(map(size, L))
said("traps", "D, 79", "C, 40", "B, 16", "A, 5", "−5 up to 10", "6 to 10")
# Variant: total -30, and it mirrors total 30
v = max(runs(-30), key=size)
assert v == (-30, 29) and size(v) == 60
assert sorted((-e, -a) for a, e in runs(-30)) == sorted(runs(30))
said("variant-answer", "Flip every sign and the total is 30")
assert all(-30 <= a and e <= 29 for a, e in runs(-30))
said("variant-answer", "30 negatives, 1 zero, and 29 positives", "60.")
print("OK", size(best), L, "variant", size(v))
