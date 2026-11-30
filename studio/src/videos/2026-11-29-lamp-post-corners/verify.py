"""Verify c1-774 (lamp post in rectangular park ABCD: PA=2, PB=6, PC=9 -> PD=7), the variant, every spoken number,
and that the pre-pause figure is drawn off-scale. Run: python3 verify.py"""
import itertools, math, random

choices = [5, 7, 11, 13, 17]
correct_index = 1
PA, PB, PC = 2, 6, 9

# --- brute force over real parks: A=(0,0) B=(w,0) C=(w,h) D=(0,h), P=(x,y) inside, matching PA, PB, PC ---
# Pick the free parameter (P's angle from A) and solve; every valid park gives the same PD.
pds = []
for k in range(1, 2000):
    th = k / 2000 * math.pi / 2               # P = (2cos th, 2sin th)
    x, y = PA * math.cos(th), PA * math.sin(th)
    bx2 = PB**2 - y**2                        # (w-x)^2
    if bx2 <= 0: continue
    w = x + math.sqrt(bx2)
    dy2 = PC**2 - (w - x) ** 2                # (h-y)^2
    if dy2 <= 0: continue
    h = y + math.sqrt(dy2)
    assert abs(math.dist((x, y), (w, 0)) - PB) < 1e-9 and abs(math.dist((x, y), (w, h)) - PC) < 1e-9
    pds.append(math.dist((x, y), (0, h)))
assert len(pds) > 1000 and max(pds) - min(pds) < 1e-9, "PD must not depend on the park"
PD = pds[0]
assert abs(PD - 7) < 1e-9 and choices[correct_index] == 7
# random parks/points: British-flag identity always holds
for _ in range(10000):
    w, h = random.uniform(1, 50), random.uniform(1, 50)
    x, y = random.uniform(0, w), random.uniform(0, h)
    d = lambda X, Y: (x - X) ** 2 + (y - Y) ** 2
    assert abs(d(0, 0) + d(w, h) - d(w, 0) - d(0, h)) < 1e-6

# --- spoken numbers, solution 1 ---
assert PA**2 == 4 and PB**2 == 36 and PC**2 == 81
assert 4 + 81 == 85 and 85 - 36 == 49 and 7 * 7 == 49
# solution 2: gap between neighbours
assert 36 - 4 == 32 and 81 - 32 == 49
# --- traps (as spoken) ---
assert 4 + 81 + 36 == 121 and 11**2 == 121                       # 11: add B's 36 instead of subtracting (bank note)
assert 2 + 9 - 6 == 5 and 5**2 + 36 == 61 and 61 != 85            # 5: balance plain lengths
assert 6 + 9 - 2 == 13                                            # 13: lengths, wrong pair
assert 2 + 6 + 9 == 17                                            # 17: add all three
assert 13**2 == 169 and 169 > 85 and 17**2 > 85                   # both too big: one square alone passes 85
assert 49 + 36 == 85                                              # 7 passes the balance
for c in choices:
    assert (c * c + 36 == 85) == (c == 7)

# --- variant: PA=1, PB=7, PD=4, find PC ---
vA, vB, vD = 1, 7, 4
assert 7**2 + 4**2 == 49 + 16 == 65 and 65 - 1 == 64 and 8 * 8 == 64
vC = math.sqrt(vB**2 + vD**2 - vA**2)
assert vC == 8
# a real park exists for the variant: P=(0.6,0.8)
x, y = 0.6, 0.8
w = x + math.sqrt(vB**2 - y**2); h = y + math.sqrt(vD**2 - x**2)
assert abs(math.dist((x, y), (0, 0)) - 1) < 1e-12 and abs(math.dist((x, y), (w, h)) - 8) < 1e-9
# a real park exists for the main question too (used as a sanity check, NOT for drawing): P=(1.2,1.6)
x, y = 1.2, 1.6
w = x + math.sqrt(36 - y * y); h = y + math.sqrt(49 - x * x)
print(f"real main park ~ {w:.2f} x {h:.2f}, P=({x},{y}) (P hugs corner A: so the figure is drawn off-scale)")

# --- figure (screen px, y down): off-scale check ---
A, B, C, D = (300, 820), (1200, 820), (1200, 260), (300, 260)
P = (540, 750)
L = {k: math.dist(P, v) for k, v in dict(A=A, B=B, C=C, D=D).items()}
labels = {"A": 2, "B": 6, "C": 9}
nearest = lambda v: min(choices, key=lambda c: abs(c - v))
rulers = {k: L["D"] / L[k] * n for k, n in labels.items()}
rulers["sum"] = L["D"] * sum(labels.values()) / sum(L[k] for k in labels)
for k1, k2 in itertools.combinations(labels, 2):
    rulers[k1 + k2] = L["D"] * (labels[k1] + labels[k2]) / (L[k1] + L[k2])
for k, v in rulers.items():
    print(f"ruler {k}: drawn PD reads {v:.2f} -> nearest choice {nearest(v)}")
    assert nearest(v) != 7, k
# drawn order of the labelled lengths matches the real order (2 < 6 < 9), no accidental right angles at P
assert L["A"] < L["B"] < L["C"]
def ang(u, v):
    a = (u[0] - P[0], u[1] - P[1]); b = (v[0] - P[0], v[1] - P[1])
    return math.degrees(math.acos((a[0]*b[0] + a[1]*b[1]) / math.hypot(*a) / math.hypot(*b)))
for p, q in [(A, B), (B, C), (C, D), (D, A)]:
    assert abs(ang(p, q) - 90) > 8, (p, q, ang(p, q))
assert abs(P[0] - 750) > 60 and abs(P[1] - 540) > 60   # not on a midline
# variant figure: same rect, P=(600,760); no choices, so only check no ruler reads within 1 of 8
Pv = (600, 760)
Lv = {k: math.dist(Pv, v) for k, v in dict(A=A, B=B, C=C, D=D).items()}
vr = {k: Lv["C"] / Lv[k] * n for k, n in dict(A=1, B=7, D=4).items()}
print("variant rulers", {k: round(v, 2) for k, v in vr.items()})
vr["sum"] = Lv["C"] * 12 / (Lv["A"] + Lv["B"] + Lv["D"])
assert all(abs(v - 8) > 1.0 for v in vr.values())
assert Lv["A"] < Lv["D"] < Lv["B"]
for p, q in [(A, B), (B, C), (C, D), (D, A)]:
    a = (p[0]-Pv[0], p[1]-Pv[1]); b = (q[0]-Pv[0], q[1]-Pv[1])
    assert abs(math.degrees(math.acos((a[0]*b[0]+a[1]*b[1]) / math.hypot(*a) / math.hypot(*b))) - 90) > 8
print("all checks pass: PD = 7 (choice index 1), variant PC = 8")
