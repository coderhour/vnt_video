"""Checks for 2026-12-24-ann-turns-at-cone: answer, variant, traps and every spoken number (rebuilt from computed values)."""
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

CH = [48, 72, 80, 96, 120]; IDX = 3
def sim(D, a, b, step=F(1, 10)):
    """Out-and-back positions second by second (steps of 1/10 s): first moment after Ann's turn when she is level with Ben."""
    pos = lambda v, t: v * t if v * t <= D else 2 * D - v * t
    t = F(D, a)
    while pos(a, t) > pos(b, t): t += step
    assert pos(a, t) == pos(b, t); return t, pos(b, t)
D, a, b = 120, 6, 4
t, x = sim(D, a, b)
assert x == CH[IDX] and t == 24 and b * t < D            # Ben is still on his way out
turn = F(D, a); ben = b * turn; gap = D - ben; more = gap / (a + b)
assert ben + b * more == x and turn + more == t
said("question", w(D) + " meters away", w(a) + " meters per second, and Ben runs " + w(b), ", ".join(w(c) for c in CH[:4]) + ", or " + w(CH[4]))
said("sol1-turn", f"{w(D)} over {w(a)} is {w(turn)} seconds", f"puts him {w(ben)} meters", f"{w(D)} minus {w(ben)}, {w(gap)} meters")
said("sol1-close", f"that's {w(a + b)}", f"{w(gap)} meters, closing {w(a + b)} every second, takes {w(more)} more", f"{w(b)} times {w(more)}, {w(b * more)} more", f"{w(ben)} plus {w(b * more)}", w(x) + " meters!")
assert a * t + b * t == 2 * D and (a * t - D) + b * t == D
said("sol2", f"{w(D)}, {w(2 * D)} meters", f"{w(2 * D)} over {w(a + b)} is {w(t)} seconds", f"{w(b)} times {w(t)}, {w(x)} meters")
# traps
half = F(D, a + b)
assert CH[2] == ben and CH[4] == D and CH[0] == b * half and CH[1] == a * half and half < turn
said("traps", f"{w(half)} seconds, and {w(b)} times {w(half)} is {w(CH[0])}", f"{w(a)} times {w(half)}")
for s in ("intro", "asked", "sol1-turn"): assert w(x) not in N[s].lower()
# variant
D2, a2, b2 = 100, 5, 3
t2, x2 = sim(D2, a2, b2)
assert (t2, x2) == (25, 75) and x2 not in CH and b2 * t2 < D2
said("variant", w(D2) + " meters away", w(a2) + " meters per second, and Ben runs " + w(b2))
said("variant-answer", w(2 * D2) + " meters together", f"{w(a2)} plus {w(b2)} is {w(a2 + b2)}", f"{w(2 * D2)} over {w(a2 + b2)} is {w(t2)} seconds", w(x2) + " meters!")
# road scale used after the pause: 12 px per metre, line at x = 240 -> cone at 1680, Ben's passing spot at 1392
assert 240 + 12 * D == 1680 and 240 + 12 * x == 1392 and 240 + 12 * ben == 1200
print("OK")
