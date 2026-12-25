"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x, y, p, q = sp.symbols("x y p q")
F, G = x**3 - 3*x*y**2, 3*x**2*y - y**3


def real_spots(A, B):
    """All real solutions, from the exact resultant's real roots and back-substitution."""
    ys = sp.Poly(sp.resultant(F - A, G - B, x), y).nroots(n=30, maxsteps=500)
    out = []
    for yy in ys:
        if abs(sp.im(yy)) > 1e-12:
            continue
        for xx in sp.Poly((F - A).subs(y, sp.re(yy)), x).nroots(n=30, maxsteps=500):
            if abs(sp.im(xx)) < 1e-9 and abs(G.subs({x: sp.re(xx), y: sp.re(yy)}) - B) < 1e-9:
                pt = (float(sp.re(xx)), float(sp.re(yy)))
                if all(math.dist(pt, o) > 1e-6 for o in out):
                    out.append(pt)
    return out


# question
choices = [2, 5, 13, 25, 125]
spots = real_spots(2, 11)
assert len(spots) == 3
assert all(abs(a*a + b*b - 5) < 1e-9 for a, b in spots)
assert choices[1] == 5
r3 = math.sqrt(3)
for want in [(2, 1), (-1 - r3/2, r3 - .5), (r3/2 - 1, -r3 - .5)]:
    assert min(math.dist(want, s) for s in spots) < 1e-6

# solution 1: the only whole-number pair; y = 1 gives x = 2 or -2, the first clue keeps 2
R = range(-60, 61)
assert [(a, b) for a in R for b in R if a**3 - 3*a*b*b == 2 and 3*a*a*b - b**3 == 11] == [(2, 1)]
assert sp.expand(y*(3*x**2 - y**2) - G) == 0
assert [a for a in R if 3*a*a - 1 == 11] == [-2, 2]
assert F.subs({x: 2, y: 1}) == 8 - 6 == 2 and F.subs({x: -2, y: 1}) == -8 + 6 == -2

# solution 2
sub = {p: x**2, q: y**2}
row1, row2 = p**3 - 6*p**2*q + 9*p*q**2, 9*p**2*q - 6*p*q**2 + q**3
assert sp.expand(p*(p - 3*q)**2 - row1) == 0 and sp.expand(q*(3*p - q)**2 - row2) == 0
assert sp.expand((x*(p - 3*q)).subs(sub) - F) == 0 and sp.expand((y*(3*p - q)).subs(sub) - G) == 0
assert sp.expand(F**2 - row1.subs(sub)) == 0 and sp.expand(G**2 - row2.subs(sub)) == 0
assert sp.expand(row1 + row2 - (p + q)**3) == 0
assert 2**2 + 11**2 == 4 + 121 == 125 == 5**3

# traps
assert 2 + 11 == 13 and 5**2 == 25
assert (F + G).subs({x: 2, y: 1}) == 13

# variant
v = real_spots(18, 26)
assert len(v) == 3 and all(abs(a*a + b*b - 10) < 1e-9 for a, b in v)
assert 18**2 == 324 and 26**2 == 676 and 324 + 676 == 1000 == 10**3
assert F.subs({x: 3, y: 1}) == 27 - 9 == 18 and G.subs({x: 3, y: 1}) == 27 - 1 == 26

# map pixels in brief.md: centre (520, 440), 125 px per step
px = sorted((round(520 + 125*a), round(440 - 125*b)) for a, b in spots)
assert px == [(287, 286), (503, 719), (770, 315)], px

# files
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60
print("all checks pass", len(lines), "lines")
