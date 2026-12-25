"""Checks for 2026-12-24-curved-path-two-arcs: answer, variant, traps and every spoken number (rebuilt from computed values)."""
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

CH = [45, 60, 90, 120, 180]; IDX = 2
def solve(inner, outer, width):
    """arcs in units of pi metres: arc = 2*r*deg/360. Search every whole degree up to 360 for radii that differ by the width."""
    hits = []
    for deg in range(1, 361):
        r, R = F(inner * 180, deg), F(outer * 180, deg)
        if R - r == width: hits.append((deg, r, R))
    assert len(hits) == 1; return hits[0]
i, o, wd = 6, 10, 8
deg, r, R = solve(i, o, wd)
assert deg == CH[IDX] and (r, R) == (12, 20)
over = lambda q: f"{w(q.numerator)} over {w(q.denominator)}"
said("question", w(i) + " pi meters long", w(o) + " pi meters long", w(wd) + " meters wide", ", ".join(w(c) for c in CH[:4]) + ", or " + w(CH[4]))
q = F(i, o); part = F(wd, q.denominator - q.numerator)
said("sol1-radii", f"{w(q.numerator)} to {w(q.denominator)}", f"{w(q.denominator - q.numerator)} parts make {w(wd)} meters, so each part is {w(part)}",
     f"{w(q.numerator)} times {w(part)}, {w(r)}", f"{w(q.denominator)} times {w(part)}, {w(R)}")
said("sol1-angle", f"{w(r)}, {w(2 * r)} pi meters around", f"{w(i)} over {w(2 * r)} is {over(F(i, int(2 * r)))}", w(deg) + " degrees!", f"{w(2 * R)} pi meters, and a quarter of that is {w(o)} pi")
assert F(i, int(2 * r)) == F(o, int(2 * R)) == F(deg, 360) == F(1, 4)
said("sol2", f"{w(wd)}, {w(2 * wd)} pi meters longer", f"{w(o)} pi minus {w(i)} pi, only {w(o - i)} pi", f"{w(o - i)} over {w(2 * wd)} is {over(F(o - i, 2 * wd))}")
# traps: extra length (in pi) each choice would give
extra = {c: F(c, 360) * 2 * wd for c in CH}
assert extra[deg] == o - i == 4 and extra[45] == 2 and F(5, 2) < extra[60] < 3 and 5 < extra[120] < 6
assert F(o - i, wd) * 360 == 180                       # width used as a diameter: circle 8 pi
said("traps", *(f"{w(c)} degrees is {over(F(c, 360))}" for c in (45, 60, 120)), "two pi, too short", "less than three pi", "more than five pi", w(wd) + " pi around")
for s in ("intro", "asked", "sol1-radii"): assert "ninety" not in N[s].lower() and "quarter" not in N[s].lower()
# variant
i2, o2, w2 = 5, 7, 6
d2, r2, R2 = solve(i2, o2, w2)
assert (d2, r2, R2) == (60, 15, 21)
said("variant", w(i2) + " pi", w(o2) + " pi", w(w2) + " meters wide")
said("variant-answer", f"{w(o2)} pi minus {w(i2)} pi, {w(o2 - i2)} pi", f"{w(w2)}, {w(2 * w2)} pi", f"{w(o2 - i2)} over {w(2 * w2)} is {over(F(o2 - i2, 2 * w2))}", w(d2) + " degrees!", f"{w(r2)} and {w(R2)}")
# pre-pause figure is off-scale: drawn angle 140 deg, radii 460 / 660 px. By eye or by ruler (width 200 px = 8 m) a wrong choice is nearest.
near = lambda v: min(CH, key=lambda c: abs(c - v))
A, p, P = 140, 460, 660; m = (P - p) / wd
for v in (A, i * 180 / (p / m), o * 180 / (P / m)): assert near(v) != deg, v
# variant figure: drawn angle 100 deg, not 60
assert abs(100 - d2) >= 40
print("OK")
