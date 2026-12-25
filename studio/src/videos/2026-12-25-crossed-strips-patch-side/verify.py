"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from math import sqrt, radians, sin, cos, tan, isclose, hypot, pi
from pathlib import Path

HERE = Path(__file__).resolve().parent
close = lambda a, b, t=1e-9: isclose(a, b, abs_tol=t)


def outline(w, l, deg, n=60000):
    """Union perimeter by brute force: sample every edge, drop samples inside the other rectangle.
    Also returns the hidden length on each long and short side."""
    a = radians(deg)
    turn = lambda x, y, t: (x * cos(t) - y * sin(t), x * sin(t) + y * cos(t))
    base = [(-l / 2, -w / 2), (l / 2, -w / 2), (l / 2, w / 2), (-l / 2, w / 2)]
    kept, hidden = 0, {"long": [], "short": []}
    for own, other in ((0, a), (a, 0)):
        for i in range(4):
            (x0, y0), (x1, y1) = base[i], base[(i + 1) % 4]
            size = hypot(x1 - x0, y1 - y0)
            inside = 0
            for k in range(n):
                t = (k + .5) / n
                p = turn(*turn(x0 + t * (x1 - x0), y0 + t * (y1 - y0), own), -other)
                inside += abs(p[0]) < l / 2 and abs(p[1]) < w / 2
            hidden["long" if size == l else "short"].append(size * inside / n)
            kept += size * (1 - inside / n)
    return kept, hidden


r3, r2 = sqrt(3), sqrt(2)
x = 4 / r3
ans = 56 - 16 * r3 / 3

# main question
kept, hid = outline(2, 12, 60)
assert close(kept, ans, 2e-3) and all(close(h, x, 1e-3) for h in hid["long"]) and hid["short"] == [0] * 4
assert close(x, 4 * r3 / 3) and close(x * x, 16 / 3) and close(x * x, 4 + x * x / 4) and x > 2
assert close(r3 / 2 * x, 2)                       # equilateral triangle, height 2
assert close(4 * 2 + 4 * (12 - x), ans)           # walk the outline
# choices A-E as told on the trap cards; C is the only match
choices = [56 - 32 * r3 / 3, 56 - 8 * r3, 56 - 16 * r3 / 3, 56 - 4 * r3, 56 - 8 * r3 / 3]
assert [i for i, c in enumerate(choices) if close(c, ans)] == [2]
assert close(choices[0], 56 - 8 * x) and close(choices[1], 56 - 4 * 2 * r3)
assert close(choices[3], 56 - 4 * r3) and close(choices[4], 56 - 4 * x / 2)
assert close(2 * tan(pi / 3), 2 * r3)             # B: 2 as the short leg -> long leg 2 root 3
assert close(2 * sin(pi / 3), r3)                 # D: 2 as the hypotenuse -> long leg root 3
assert x / 2 < 2 < x                              # 2 is really the middle side
assert 56 - 4 * 2 == 48 and not any(close(c, 48) for c in choices)

# figure coordinates of the brief (maths plane, y up)
A, B, C, D = (-r3 / 3, 1), (r3, 1), (r3 / 3, -1), (-r3, -1)
F, G = (r3 / 3, 1), (2 * r3 / 3, 0)
d = lambda p, q: hypot(p[0] - q[0], p[1] - q[1])
assert all(close(d(p, q), x) for p, q in ((A, B), (B, C), (C, D), (D, A), (A, C)))
assert close(d(C, F), 2) and close(d(F, B), x / 2)
assert close(d(A, G), 2) and close(d(G, B), x / 2) and close(d(G, C), x / 2)
for p, sgn in ((A, 1), (D, 1), (B, -1), (C, -1)):  # on the tilted long edges
    assert close(-r3 / 2 * p[0] + p[1] / 2, sgn)

# variant: 3 by 14 at 45 degrees
v, vh = outline(3, 14, 45)
assert close(v, 68 - 12 * r2, 2e-3) and all(close(h, 3 * r2, 1e-3) for h in vh["long"]) and vh["short"] == [0] * 4
e = 1.5 * r2                                      # tilted long edges are x - y = +-e
VA, VB, VC, VD = (1.5 - e, 1.5), (1.5 + e, 1.5), (e - 1.5, -1.5), (-e - 1.5, -1.5)
assert all(close(d(p, s), 3 * r2) for p, s in ((VA, VB), (VB, VC), (VC, VD), (VD, VA)))
assert close(d(VC, (VC[0], 1.5)), 3) and close(VB[0] - VC[0], 3)

n = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
assert all(len(l) <= 100 for s in n["scenes"] for l in s["lines"]), [l for s in n["scenes"] for l in s["lines"] if len(l) > 100]
print("ok", round(ans, 3), round(68 - 12 * r2, 3), [tuple(round(c, 3) for c in p) for p in (VA, VB, VC, VD)])
