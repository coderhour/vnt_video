"""Checks for 2026-12-24-edge-versus-diagonal-park: answer, variant, traps and every spoken number (rebuilt from computed values)."""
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

CH = [30, 60, 90, 120, 150]; IDX = 1
def ends(L, S, d):
    """walk d along the edge (long side first) and d along the diagonal, from (0,0)"""
    assert L <= d <= L + S
    ava = (L, d - L)
    diag = isqrt(L * L + S * S); assert diag * diag == L * L + S * S
    ben = (F(L * d, diag), F(S * d, diag))
    return ava, ben, diag
def gap(a, b):
    q = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; r = isqrt(int(q)); assert r * r == q; return r
L, S, d = 120, 90, 150
a, b, diag = ends(L, S, d); g = gap(a, b)
assert g == CH[IDX] and a == (120, 30) and b == (L, S) and diag == d
# independent: walk in 1 m steps round the edge
x = y = 0
for _ in range(d):
    if x < L: x += 1
    else: y += 1
assert (x, y) == a
said("question", *(w(c) for c in CH), w(L) + " meters long and " + w(S))
said("sol1-ava", f"{w(d)} minus {w(L)} leaves {w(d - L)}")
said("sol1-ben", f"{w(L)} squared is {w(L * L)}", f"{w(S)} squared is {w(S * S)}", w(L * L + S * S), f"{w(diag)} times {w(diag)}")
said("sol1-gap", f"{w(S)} minus {w(a[1])}", w(g) + " meters!")
said("sol2", f"{w(L)} plus {w(S)}, {w(L + S)}", f"{w(L + S)} minus {w(d)} leaves {w(L + S - d)}")
assert L + S - d == g
# traps
assert CH[0] == a[1] and CH[2] == S == gap((L, 0), b) and CH[3] == L and CH[4] == d
# nothing before the pause says where they stop
for s in ("intro", "asked"): assert w(g) not in N[s]
# variant
L2, S2, d2 = 240, 100, 260
a2, b2, diag2 = ends(L2, S2, d2); g2 = gap(a2, b2)
assert g2 == 80 and b2 == (L2, S2) and g2 not in CH and L2 + S2 - d2 == g2
said("variant", w(L2) + " meters long and " + w(S2), w(d2))
said("variant-answer", f"{w(L2)} squared is {w(L2**2)}", f"{w(S2)} squared is {w(S2**2)}", w(L2**2 + S2**2), f"{w(L2)} plus {w(S2)}, {w(L2 + S2)}", w(g2) + " meters!")
# pre-pause figure: park drawn 800 x 480 px (true shape would be 800 x 600), stopping spots NOT drawn.
# Even a viewer who measures with a ruler lands on a wrong choice.
near = lambda v: min(CH, key=lambda c: abs(c - v))
W, H = 800, 480
for scale in (W / L, H / S):          # px per metre from either labelled side
    run = d * scale
    ax, ay = (W, run - W) if run >= W else (run, 0)
    k = min(1, run / hypot(W, H)); bx, by = W * k, H * k
    assert near(hypot(ax - bx, ay - by) / scale) != g, (scale, hypot(ax - bx, ay - by) / scale)
print("OK")
