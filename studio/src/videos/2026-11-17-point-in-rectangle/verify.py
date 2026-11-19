"""Verify 2026-11-17-point-in-rectangle (amc_practice_amc8_geometry_template:c1-480).

Point P inside rectangle ABCD, PA = 5, PB = 9, PC = 15. Find PD.  Answer 13 (choice B, index 1).
Gaps (from P): x = to the left side, y = to the right side, h = above the bottom, k = below the top.
"""
import json, math, random, re, sys
from pathlib import Path

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")
CHOICES = [11, 13, 15, 16, 19]
PA, PB, PC = 5, 9, 15
EPS = 1e-6


def load_q():
    data = json.loads(BANK.read_text())
    qs = data if isinstance(data, list) else data.get("questions", data)
    for q in qs:
        if isinstance(q, dict) and q.get("id") == "c1-480":
            return q
    sys.exit("question c1-480 not found")


q = load_q()
bank_choices = [int(re.sub(r"[^0-9]", "", c)) for c in q["choices"]]
assert bank_choices == CHOICES, bank_choices
correct = CHOICES[q["correct_index"]]

# 1. Balance rule: PA^2 + PC^2 = PB^2 + PD^2
pd2 = PA**2 + PC**2 - PB**2
pd = math.isqrt(pd2)
assert pd * pd == pd2 == 169
assert pd == correct == 13, (pd, correct)
print(f"PA²+PC² = {PA**2}+{PC**2} = {PA**2+PC**2}; minus PB² {PB**2} -> PD² = {pd2}, PD = {pd}  (bank correct_index -> {correct})")

# 2. The bank figure is a real configuration (SVG y is negated -> maths y up)
A, B, C, D = (0, 0), (211.5, 0), (211.5, 230.4), (0, 230.4)
P = (71.8, 35.2)
dist = lambda u, v: math.hypot(u[0] - v[0], u[1] - v[1])
scale = dist(P, A) / PA
print(f"figure scale: {scale:.3f} px per unit")
for name, corner, want in [("PB", B, 9), ("PC", C, 15), ("PD", D, 13)]:
    got = dist(P, corner) / scale
    assert abs(got - want) < 0.05, (name, got)
    print(f"  figure {name} = {got:.3f} (want {want})")
W, H = 211.5 / scale, 230.4 / scale
x, h = P[0] / scale, P[1] / scale
print(f"  maths coords: A(0,0) B({W:.3f},0) C({W:.3f},{H:.3f}) D(0,{H:.3f}) P({x:.3f},{h:.3f})")
print(f"  gaps: x={x:.3f} y={W-x:.3f} h={h:.3f} k={H-h:.3f}  (rectangle {W:.2f} x {H:.2f}, not a square)")
assert abs(W - H) > 0.5  # not a square

# 3. "The rectangle's size never matters": any valid rectangle gives PD = 13
random.seed(1)
for _ in range(10000):
    hh = random.uniform(0.01, 4.99)          # bottom gap; needs h < 5 so x > 0
    xx = math.sqrt(PA**2 - hh**2)
    yy = math.sqrt(PB**2 - hh**2)
    kk = math.sqrt(PC**2 - yy**2)             # yy < 9 < 15, so kk > 0
    assert xx > 0 and yy > 0 and kk > 0
    # four squared distances from the four gaps
    assert abs(xx**2 + hh**2 - 25) < EPS and abs(yy**2 + hh**2 - 81) < EPS and abs(yy**2 + kk**2 - 225) < EPS
    assert abs(math.hypot(xx, kk) - 13) < 1e-9
print("10000 random rectangles: PD = 13 every time")

# 4. Solution 2: the difference trick
assert PB**2 - PA**2 == 56 == PC**2 - pd**2 and 225 - 56 == 169
print("difference trick: 81-25 = 56 = 225-PD² -> PD² = 169")

# 5. Traps
assert PA + PC - PB == 11                     # A: balance lengths, not squares
assert PC == 15                               # C: PC reported instead of PD
# if PD = PC then P is on the upright middle line, so PA = PB; but 5 != 9
assert PA != PB
assert PB + PC - PA == 19                     # E: balance neighbors (PA+PD = PB+PC) with lengths
assert PB**2 + 16**2 == 337 != 250 and 16**2 == 256   # D: fails the balance check
for c in CHOICES:
    ok = PB**2 + c**2 == PA**2 + PC**2
    assert ok == (c == 13)
print("traps: 11 = 5+15-9, 15 = PC, 19 = 9+15-5, 16 -> 81+256 = 337 != 250; only 13 balances")

# 6. Variant: PA = 2, PB = 6, PD = 7, find PC
vA, vB, vD = 2, 6, 7
pc2 = vB**2 + vD**2 - vA**2
assert vB**2 == 36 and vD**2 == 49 and vB**2 + vD**2 == 85 and pc2 == 81
vpc = math.isqrt(pc2)
assert vpc * vpc == pc2 and vpc == 9
# explicit interior point
vx, vh = 1.6, 1.2
vy = math.sqrt(vB**2 - vh**2)
vk = math.sqrt(vD**2 - vx**2)
assert abs(math.hypot(vx, vh) - 2) < EPS and abs(math.hypot(vy, vh) - 6) < EPS and abs(math.hypot(vx, vk) - 7) < EPS
assert abs(math.hypot(vy, vk) - 9) < EPS
print(f"variant: PC² = 36+49-4 = 81, PC = 9; rectangle {vx+vy:.3f} x {vh+vk:.3f}, P({vx},{vh})")
# variant traps (not spoken; just sanity): lengths 6+7-2 = 11
print("all checks pass")
