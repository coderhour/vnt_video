"""Checks for 2026-12-24-ava-bo-cy-races: answer, variant, traps and every spoken number (rebuilt from computed values)."""
import json, os
from fractions import Fraction as F
from math import isqrt, hypot, pi
D = os.path.dirname(os.path.abspath(__file__))
N = {s["id"]: " ".join(s["lines"]) for s in json.load(open(D + "/narration.json"))["scenes"]}
_o = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_t = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    n = int(n) if n == int(n) else 1 / 0
    if n < 20: return _o[n]
    if n < 100: return _t[n // 10] + ("-" + _o[n % 10] if n % 10 else "")
    if n < 1000: return _o[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def said(scene, *phrases):
    for p in phrases: assert p.lower() in N[scene].lower(), (scene, p)

CH = [50, 55, 60, 65, 140]; IDX = 2
def chain(D, g1, g2):
    """Give the first runner speed 1 m/s; everything else follows from the two races."""
    v1 = F(1); v2 = v1 * F(D - g1, D); v3 = v2 * F(D - g2, D)
    # re-run both given races from the speeds, then the third one
    assert D - v2 * (D / v1) == g1 and D - v3 * (D / v2) == g2
    t = D / v1; return v2 * t, v3 * t, D - v3 * t
D, g1, g2 = 200, 40, 25
bo, cy, ans = chain(D, g1, g2)
assert ans == CH[IDX] and (bo, cy) == (160, 140)
said("question", w(D) + " meter race, Bo is " + w(g1), "Cy is " + w(g2), ", ".join(w(c) for c in CH[:4]) + ", or " + w(CH[4]))
said("sol1-freeze", w(g1) + " behind her, at " + w(bo))
b8, c7 = D // g2, (D - g2) // g2; lose = b8 - c7; groups = bo / b8
assert F(D - g2, D) == F(c7, b8) and lose == 1
said("sol1-cy", f"{w(D)} minus {w(g2)}, {w(D - g2)}", f"every {w(b8)} meters Bo runs, Cy runs {w(c7)}", f"{w(groups)} groups of {w(b8)}", f"{w(bo)} minus {w(groups * lose)} is {w(cy)}", w(ans) + " meters!")
f1, f2 = F(D - g1, D), F(D - g2, D); f = f1 * f2
over = lambda q: f"{w(q.numerator)} over {w(q.denominator)}"
said("sol2", over(f1) + " of Ava's", over(f2) + " of Bo's", f"{w(f2.numerator)} times {w(f1.numerator)} is {w(f2.numerator * f1.numerator)}, {w(f2.denominator)} times {w(f1.denominator)} is {w(f2.denominator * f1.denominator)}", "is " + over(f), f"{over(f)} of {w(D)} is {w(cy)}")
# traps
assert CH[3] == g1 + g2 and CH[4] == cy and bo - cy == groups * lose == 20
said("traps", f"{w(CH[3])} is {w(g1)} plus {w(g2)}", f"{w(CH[0])} would put Cy just {w(CH[0] - g1)}", f"{w(CH[1])} would put Cy {w(CH[1] - g1)}", f"makes {w(bo - cy)} by")
for s in ("intro", "asked", "sol1-freeze"): assert "sixty meters!" not in N[s].lower() and w(cy) not in N[s].lower()
# variant
dee, eli, a2 = chain(100, 10, 20)
assert (dee, eli, a2) == (90, 72, 28) and a2 not in CH
said("variant", "Dee is ten meters", "Eli is twenty meters")
said("variant-answer", w(dee) + " meters", "Eli runs " + w(100 - 20), f"eight over ten of {w(dee)} is {w(eli)}", f"minus {w(eli)}", w(a2) + " meters!")
# pre-pause tracks (1200 px long) are off-scale: gaps drawn 300 px and 240 px. Chaining the drawn gaps gives a wrong choice.
P, p1, p2 = 1200, 300, 240
read = D * (1 - F(P - p1, P) * F(P - p2, P))
near = lambda v: min(CH, key=lambda c: abs(c - v))
assert near(read) != ans and near(D * F(p1 + p2, P)) != ans
print("OK")
