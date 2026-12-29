"""Verify amc_practice_amc8_arithmetic_template:c1-400: greatest batch of 25% syrup, plus every spoken number."""
from fractions import Fraction as F
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    n = int(n)
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    if n < 1000: return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return _U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


CHOICES, CORRECT = [5, 8, 10, 15, 20], 2


def biggest(have, strong, weak, goal, step=4):
    """Search strong s <= have and water x on a grid of 1/step liter; the weak amount y is then forced (exact):
    strong*s + weak*y = goal*(s + x + y). The total is linear in s and x, so its maximum is at a corner of the grid."""
    best = (F(-1), ())
    for i in range(have * step + 1):
        for j in range(have * step * 8 + 1):
            s, x = F(i, step), F(j, step)
            y = ((strong - goal) * s - goal * x) / (goal - weak)
            if y >= 0: best = max(best, (s + x + y, (s, x, y)))
    return best


assert biggest(5, 40, 10, 25) == (10, (5, 0, 5)) and CHOICES[CORRECT] == 10
assert biggest(6, 50, 20, 30) == (18, (6, 0, 12))
# solution 1
pts = 5 * (40 - 25)
assert pts == 75 and pts // (25 - 10) == 5 and 5 + 5 == 10 and F(5 * 40 + 5 * 10, 10) == 25
said("sol1-score", w(pts)); said("sol1-spend", f"{w(pts)} divided by {w(25 - 10)} is {w(pts // 15)}")
# solution 2: sugar <= 10% of T + 30% of the strong liters, and it must be 25% of T
extra = F(30, 100) * 5
assert 40 - 10 == 30 and 25 - 10 == 15 and extra == F(3, 2) == F(15, 100) * 10
# traps
assert pts // 25 == 3 and 5 + 3 == 8 and F(5 * 40, 8) == 25          # B: water only
assert F(5) / F(25, 100) == 20 and F(40, 100) * 5 == 2                # E: 5 liters taken as pure sugar
assert (15 - 5) * 15 == 150 > pts and F(5 * 40 + 10 * 10, 15) == 20   # D: 5 strong + 10 light is only 20%
# variant
vp = 6 * (50 - 30)
assert vp == 120 and vp // (30 - 20) == 12 and 6 + 12 == 18 and F(6 * 50 + 12 * 20, 18) == 30
said("variant-answer", f"{w(vp)} divided by ten is {w(12)}"); said("variant-answer", w(18) + " liters")
# the pre-pause barrel: the 5-liter syrup fills this share of its height; no choice may be readable from it
share = F(18, 100)
assert min(abs(5 / share - c) for c in CHOICES) > 5
assert abs(6 / share - 18) > 5  # same share for Omar's 6 liters
assert 'const SHARE = 0.18' in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
print("answer", biggest(5, 40, 10, 25), "variant", biggest(6, 50, 20, 30))
