"""Verify c2-757 (mock): convex polygon, inside angles arithmetic with step 5, largest 160. Answer 9 (index 1)."""
import cmath, math
from fractions import Fraction as F

choices = [8, 9, 10, 12, 16]
correct_index = 1

def inside(n, top=160, d=5):
    return [top - d * k for k in range(n)]

# Brute force: every n with a convex arithmetic list (all angles in (0,180)) whose sum is 180(n-2)
sols = [n for n in range(3, 200) if all(0 < a < 180 for a in inside(n)) and sum(inside(n)) == 180 * (n - 2)]
assert sols == [9], sols
assert choices[correct_index] == 9
# no other choice works
for n in choices:
    assert (sum(inside(n)) == 180 * (n - 2)) == (n == 9)

# Solution 1: outside angles from the top: 180-160 = 20, rising by 5; running totals
out = [180 - a for a in inside(9)]
assert out == [20, 25, 30, 35, 40, 45, 50, 55, 60]
run, t = [], 0
for o in out:
    t += o; run.append(t)
assert run == [20, 45, 75, 110, 150, 195, 245, 300, 360]
assert 180 - 60 == 120 and min(inside(9)) == 120 and max(inside(9)) == 160 < 180  # convex check

# Inside-angle check (spoken in sol1 wrap-up): average (160+120)/2 = 140, 9*140 = 1260 = 7*180
assert (160 + 120) // 2 == 140 and 9 * 140 == 1260 == 7 * 180 == sum(inside(9))

# Solution 2: stack the list forward and backward; each column = 20 + last
for n in range(3, 40):
    o = [20 + 5 * k for k in range(n)]
    last = o[-1]
    assert last == 5 * n + 15
    assert 2 * sum(o) == n * (20 + last) == n * (5 * n + 35)
    assert (sum(o) == 360) == (n * (n + 7) == 144)
assert 2 * 360 == 720 and 720 // 5 == 144 and 9 * 16 == 144 and 16 - 9 == 7
assert 20 + 60 == 80 and 9 * 80 == 720
# factor pairs of 144 differing by 7: only 9 x 16
assert [(a, 144 // a) for a in range(1, 13) if 144 % a == 0 and 144 // a - a == 7] == [(9, 16)]

# Traps
# 8: counting the steps 160 -> 120: 40 degrees, 8 steps of 5; 8 steps join 9 angles
assert (160 - 120) == 40 and 40 // 5 == 8 and len(inside(9)) == 8 + 1
assert sum(180 - a for a in inside(8)) == 300  # eight outside angles fall short
# 16: that's n+7 in 9 x 16 = 144; 16 outside angles 20..95 total 920
assert 9 + 7 == 16
o16 = [180 - a for a in inside(16)]
assert o16[0] == 20 and o16[-1] == 95 and sum(o16) == 920
# 10 and 12 overshoot 360
assert sum(180 - a for a in inside(10)) == 425 and inside(10)[-1] == 115
assert sum(180 - a for a in inside(12)) == 570
assert 10 * 17 == 170 and 12 * 19 == 228 and 8 * 15 == 120

# Variant: largest 170, step 20 -> outside 10,30,...,110 -> 6 sides (6 is not a main-problem choice)
def vin(n): return inside(n, 170, 20)
vs = [n for n in range(3, 100) if all(0 < a < 180 for a in vin(n)) and sum(vin(n)) == 180 * (n - 2)]
assert vs == [6], vs
assert 6 not in choices
vo = [180 - a for a in vin(6)]
assert vo == [10, 30, 50, 70, 90, 110]
vr, t = [], 0
for o in vo:
    t += o; vr.append(t)
assert vr == [10, 40, 90, 160, 250, 360]
assert min(vin(6)) == 70 and 180 - 110 == 70 and 180 - 170 == 10
assert 10 + 110 == 120 and 6 * 120 == 720  # stacking check for the variant

# Figure coordinates for the revealed 9-gon (after the answer only): turn by outside angles 20..60,
# sides chosen so it closes. Free lengths for the first 7 sides, solve the last two.
turns = out
L = [90, 100, 100, 90, 90, 120, 160]
dirs, h = [], 0.0
for tt in turns:
    dirs.append(h); h += math.radians(tt)
assert abs(h - 2 * math.pi) < 1e-9
z = sum(l * cmath.exp(1j * d) for l, d in zip(L, dirs[:7]))
e7, e8 = cmath.exp(1j * dirs[7]), cmath.exp(1j * dirs[8])
# solve a*e7 + b*e8 = -z
det = e7.real * e8.imag - e7.imag * e8.real
a = (-z.real * e8.imag + z.imag * e8.real) / det
b = (e7.real * -z.imag - e7.imag * -z.real) / det
assert a > 60 and b > 60, (a, b)
pts, p = [], 0j
for l, d in zip(L + [a, b], dirs):
    pts.append(p); p += l * cmath.exp(1j * d)
assert abs(p) < 1e-6
# angle at vertex k (k>=1) is 180 - turn[k-1]; vertex 0 gets 180 - turn[8] = 120
print("9-gon side lengths:", [round(x) for x in L + [a, b]])
print("vertices (screen px, y down; v0 = 120°, v1 = 160°, v2 = 155° … v8 = 125°):", [(round(q.real), round(-q.imag)) for q in pts])
print("all checks pass: answer 9, variant 6")
