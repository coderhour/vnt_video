"""AB = AC = AD, angle BAD = 110: angle BCD."""
import json, math, re
_b, _q = "amc_practice_amc8_mixed_template:c1-621".split(":")
Q = next(q for q in json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{_b}.json"))["questions"] if q["id"] == _q)
CH = [int(re.search(r"\d+", c)[0]) for c in Q["choices"]]
ANS = CH[Q["correct_index"]]
def pt(deg, r=1.0): return (r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg)))
def ang(P, V, Q):
    a, b = (P[0]-V[0], P[1]-V[1]), (Q[0]-V[0], Q[1]-V[1])
    return math.degrees(math.acos((a[0]*b[0] + a[1]*b[1]) / math.hypot(*a) / math.hypot(*b)))
A = (0, 0)
def bcd(bad, x):  # C at angle x from AB, between AB and AD
    B, C, D = pt(0), pt(x), pt(bad)
    left, right = ang(A, C, B), ang(A, C, D)
    assert abs(left - (180 - x) / 2) < 1e-6 and abs(right - (180 - (bad - x)) / 2) < 1e-6
    assert abs(ang(A, B, C) - left) < 1e-6 and abs(ang(A, D, C) - right) < 1e-6      # base angles match
    assert abs(ang(B, C, D) - (left + right)) < 1e-6
    return ang(B, C, D)
# any position of C gives the same angle
vals = {round(bcd(110, x), 6) for x in range(1, 110)}
assert vals == {125.0} and ANS == 125 and Q["correct_index"] == 2 and CH == [55, 110, 125, 135, 145]
# spoken steps
assert 180 + 180 == 360 and 360 - 110 == 250 and 250 / 2 == ANS
# traps
assert 110 / 2 == CH[0] and CH[1] == 110
assert [(2*c, 2*c + 110) for c in CH[3:]] == [(270, 380), (290, 400)] and 2*ANS + 110 == 360
# not a parallelogram: opposite angles 110 and 125 differ
assert ANS != 110
# variant: BCD = 130 -> BAD
sol = [b for b in range(2, 180) if abs(bcd(b, b / 3) - 130) < 1e-6]
assert sol == [100] and 130 * 2 == 260 and 360 - 260 == 100
# off-scale figures before the pauses: directions from A in degrees (screen, clockwise from east): D 42, C 78, B 138
def drawn(d, c, b): return b - d, ang(pt(b), pt(c), pt(d))
bad, m = drawn(42, 78, 138)
assert bad == 96 and abs(m - 132) < 1e-6 and min(CH, key=lambda k: abs(k - m)) != ANS
bad2, m2 = drawn(48, 80, 132)
assert bad2 == 84 and abs(m2 - 138) < 1e-6
for name, dirs, r, a in (("pre-pause", (42, 78, 138), 560, (500, 200)), ("exact", (35, 78, 145), 560, (500, 200)),
                         ("variant pre", (48, 80, 132), 560, (500, 200)), ("variant exact", (40, 80, 140), 560, (500, 200))):
    print(name, {n: (round(a[0] + r*math.cos(math.radians(t))), round(a[1] + r*math.sin(math.radians(t)))) for n, t in zip("DCB", dirs)})
# solution 2: the four corners add to 360, and B + D = C, wherever C sits
for x in range(1, 110):
    b, c, d = (180 - x)/2, bcd(110, x), (180 - (110 - x))/2
    assert abs(110 + b + c + d - 360) < 1e-6 and abs(b + d - c) < 1e-6
print("OK: 125 (index 2), variant 100")
