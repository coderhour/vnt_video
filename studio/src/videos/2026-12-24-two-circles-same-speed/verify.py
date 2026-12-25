"""Checks for 2026-12-24-two-circles-same-speed: answer, variant, traps and every spoken number (rebuilt from computed values)."""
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

CH = [24, 25, 26, 50, 52]; IDX = 2
def meets(r, R, upto):
    """Same distance d run by both. In units of d / (2*pi): laps are d/r and d/R; side by side when they differ by a whole number.
    The difference d(1/r - 1/R) only grows, so the k-th meeting is at difference exactly k."""
    out = []
    for k in range(1, upto + 1):
        d = k / (F(1, r) - F(1, R)); out.append((d / r, d / R))
    return out
r, R = 50, 52
m = meets(r, R, 2); ana, ben = m[0]
assert ana == CH[IDX] and ana - ben == 1 and ben == CH[1]
# independent: step in 1/100 laps of Ana, look for the first time the angles agree (mod 1 lap)
hits = [F(t, 100) for t in range(1, 5201) if (F(t, 100) - F(t, 100) * F(r, R)).denominator == 1]
assert hits == [26, 52], hits
lapA, lapB = 2 * r, 2 * R; drop = lapB - lapA          # in units of pi metres
assert lapB / drop == ana
# straight-opposite line-ups (excluded by "side by side") would come at half a lap ahead, 13 laps: not a choice, so no ambiguity
assert ana / 2 == 13 and 13 not in CH
said("question", ", ".join(w(c) for c in CH[:4]) + ", or " + w(CH[4]))
said("sol1-lap", f"Ana's lap is {w(lapA)} pi", f"Ben's lap is {w(lapB)} pi", f"{w(drop)} pi meters short")
said("sol1-grow", f"{w(2 * lapB - 2 * lapA)} pi meters short of two laps", f"another {w(drop)} pi", w(lapB) + " pi meters")
said("sol1-count", f"{w(lapB)} divided by {w(drop)}", w(ana) + " laps!", w(ana * lapA) + " pi meters", f"{w(ana * lapA)} over {w(lapB)} is {w(ben)} laps")
g = 2; assert F(R, r) == F(R // g, r // g) and R // g - r // g == 1
said("sol2", f"{w(R)} to {w(r)}", f"{w(R // g)} to {w(r // g)}")
assert F(45, 40) == F(9, 8) and 9 - 8 == 1   # "shrink to two numbers just one apart" holds for the variant radii too
# traps
back = lambda laps: laps * drop
said("traps", f"dropped back {w(back(CH[0]))} pi meters, not {w(lapB)} pi", f"dropped back {w(back(CH[3]))} pi meters", f"would be {w(2 * lapB)} pi")
assert back(24) < lapB < back(50) < 2 * lapB and (CH[3], CH[4]) == (r, R) and m[1][0] == 52
for s in ("intro", "asked", "sol1-lap", "sol1-grow"): assert w(ana) not in N[s].lower()
# variant
r2, R2 = 40, 45; a2, b2 = meets(r2, R2, 1)[0]
assert (a2, b2) == (9, 8) and a2 not in CH
said("variant", w(r2) + " meters", w(R2))
said("variant-answer", f"{w(2 * r2)} pi", f"{w(2 * R2)} pi", f"{w(2 * R2 - 2 * r2)} pi", f"{w(2 * R2)} over {w(2 * R2 - 2 * r2)}", w(a2) + " laps!", f"{w(b2)} laps")
# figure: circles drawn with radii 190 and 260 px (gap exaggerated). Reading a lap count off the drawing gives a wrong choice.
pr, pR = 190, 260; read = F(pR, pR - pr)
assert min(CH, key=lambda c: abs(c - read)) != ana
print("OK")
