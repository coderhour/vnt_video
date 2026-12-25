"""Star tips: measured on random stars and on the bank figure. Every number the narration states is derived here."""

import json, re
BANKS = "/home/brad/code/vnt/priv/quiz_banks/"
def bank(name, qid):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "prompt" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    return next(walk(json.load(open(BANKS + name + ".json"))))
strip = lambda c: re.sub(r"\\[()]|\^\\circ", "", c)

import random
from math import acos, cos, degrees, hypot, pi, sin
q = bank("amc_practice_amc8_mixed_template", "c1-662")
ch = [int(strip(c)) for c in q["choices"]]
def ang(p, a, b):
    u, v = (a[0]-p[0], a[1]-p[1]), (b[0]-p[0], b[1]-p[1])
    return degrees(acos(max(-1, min(1, (u[0]*v[0]+u[1]*v[1])/hypot(*u)/hypot(*v)))))
def meet(a, b, c, d):
    r, s = (b[0]-a[0], b[1]-a[1]), (d[0]-c[0], d[1]-c[1]); k = r[0]*s[1]-r[1]*s[0]
    t = ((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k; w = ((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k
    assert 0 < t < 1 and 0 < w < 1                              # the segments really cross
    return (a[0]+t*r[0], a[1]+t*r[1])
def check(T, BL, R, L, BR):
    """path T-BL-R-L-BR-T. Returns the tips after testing both solutions' claims."""
    t, bl, r, l, br = ang(T, BL, BR), ang(BL, T, R), ang(R, BL, L), ang(L, R, BR), ang(BR, L, T)
    assert abs(t + bl + r + l + br - 180) < 1e-6
    U, V = meet(L, R, T, BR), meet(BL, R, T, BR)                # corners of the small triangle at x
    assert abs(ang(U, R, V) - (l + br)) < 1e-6 and abs(ang(V, R, U) - (t + bl)) < 1e-6
    assert U[1] < V[1]                                          # U is the upper crossing (y down)
    X = meet(BL, R, L, BR)                                      # knot of the bow tie
    assert abs(ang(BL, R, BR) + ang(BR, L, BL) - (l + r)) < 1e-6
    assert X[1] < min(BL[1], BR[1]) and X[1] > max(L[1], R[1])  # one triangle below, one above
    return t, bl, r, l, br
def star(t, bl, r, l, br):
    """inscribed star with these exact tips: the arc facing a tip is twice the tip. Circle order T,R,BR,BL,L."""
    a = -pi/2; P = {}
    for name, arc in (("T", bl), ("R", l), ("BR", t), ("BL", r), ("L", br)):   # arc after each point
        P[name] = (cos(a), sin(a)); a += 2*arc*pi/180
    return [P[k] for k in ("T", "BL", "R", "L", "BR")]
base = [(131.1, 34.0), (50.3, 223.4), (223.0, 109.3), (34.0, 107.4), (200.9, 226.0)]
fig = [tuple(map(float, p.split(","))) for p in re.search(r'points="([^"]+)"', q["figure"])[1].split()]
assert fig == base
drawn = check(*fig)
# each label sits at the tip the brief gives it: T 30, BL 40, R x, L 35, BR 35
texts = [(float(a), float(b), t) for a, b, t in re.findall(r'<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<', q["figure"])]
labels = [min(texts, key=lambda t: hypot(t[0]-p[0], t[1]-p[1]))[2].rstrip("°") for p in fig]
assert labels == ["30", "40", "x", "35", "35"]
random.seed(1)
for _ in range(500): check(*[(x + random.uniform(-14, 14), y + random.uniform(-14, 14)) for x, y in base])
x = 180 - (30 + 40 + 35 + 35)
assert x == 40 == ch[q["correct_index"]] and q["correct_index"] == 1 and ch == [36, 40, 50, 220, 400]
m = [ang(p, a, b) for p, a, b in (lambda T, BL, R, L, BR: [(T, BL, BR), (BL, T, R), (R, BL, L), (L, R, BR), (BR, L, T)])(*star(30, 40, x, 35, 35))]
assert all(abs(a - b) < 1e-6 for a, b in zip(m, (30, 40, 40, 35, 35)))   # such a star exists
assert 35 + 35 == 30 + 40 == 70 and 70 + 70 == 140 and 180 - 140 == 40
# traps
known = 30 + 35 + 40 + 35
assert known == 140 and 180/5 == ch[0] and 180 - 130 == ch[2] and 360 - known == ch[3] and (5 - 2)*180 == 540 and 540 - known == ch[4]
assert min(ch[3], ch[4]) > 180
# variant
assert 20 + 50 + 60 == 130 and (180 - 130)/2 == 25
# the drawn (bank) figure must not read as the answer
assert min(ch, key=lambda c: abs(c - drawn[2])) != 40
print("OK x = 40; drawn tips T,BL,R,L,BR:", [round(d, 1) for d in drawn])
