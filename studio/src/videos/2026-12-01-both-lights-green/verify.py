"""verify.py for 2026-12-01-both-lights-green (amc_practice_amc8_number_theory_template:c1-384).
Brute force in 0.1 s steps (all boundaries are multiples of 5 s, so this is exact up to the endpoints)."""
from fractions import Fraction
from math import lcm

STEP = 10  # ticks per second

def colour(t, g, y, r):
    m = t % (g + y + r)
    return "G" if m < g else ("Y" if m < g + y else "R")

def both_green(T, A, B):
    n = sum(1 for i in range(T * STEP) if colour(Fraction(i, STEP), *A) == "G" and colour(Fraction(i, STEP), *B) == "G")
    return Fraction(n, STEP)

def windows(T, g, p):
    return [(s, s + g) for s in range(0, T, p)]

def inter(a, b):
    return max(0, min(a[1], b[1]) - max(a[0], b[0]))

L1, L2 = (25, 5, 30), (20, 5, 25)
choices = [50, 80, 100, 120, 200]
correct_index = 2

# --- main answer
ans = both_green(600, L1, L2)
assert ans == 100 and choices[correct_index] == ans

# asked: loops 60 and 50, ten minutes = 600 s
assert sum(L1) == 60 and sum(L2) == 50 and 10 * 60 == 600

# sol1-repeat: multiples of 60 listed; 300 is the first one 50 divides; = lcm; 5 minutes
mult = [60 * k for k in range(1, 6)]
assert mult == [60, 120, 180, 240, 300]
assert [m for m in mult if m % 50 == 0][0] == 300 == lcm(60, 50) and 300 == 5 * 60

# sol1-windows: green windows in the first 300 s
w1, w2 = windows(300, 25, 60), windows(300, 20, 50)
assert w1[:2] == [(0, 25), (60, 85)]
assert w2[:3] == [(0, 20), (50, 70), (100, 120)]
pieces = [(a, b, inter(a, b)) for a in w1 for b in w2 if inter(a, b) > 0]
# spoken: 0-20 -> 20, 60-70 -> 10, at 120 touch -> 0, 200-205 -> 5, 250-265 -> 15
overlaps = {(max(a[0], b[0]), min(a[1], b[1])): v for a, b, v in pieces}
assert overlaps == {(0, 20): 20, (60, 70): 10, (200, 205): 5, (250, 265): 15}
assert (100, 120) in w2 and (120, 145) in w1  # touch at 120: zero overlap
assert 20 + 10 + 0 + 5 + 15 == 50 == both_green(300, L1, L2)
assert 600 // 300 == 2 and 50 * 2 == 100

# sol2: light 2 starts at 0,50,...,250; position in light 1's loop
starts = [s % 60 for s in range(0, 300, 50)]
assert starts == [0, 50, 40, 30, 20, 10]
assert all((starts[i] - starts[i + 1]) % 60 == 10 for i in range(5))  # 10 s earlier each time
def slide_overlap(s, g2=20, g1=25, p1=60):
    return sum(inter((s, s + g2), (k * p1, k * p1 + g1)) for k in range(0, 3))
ov = [slide_overlap(s) for s in [0, 10, 20, 30, 40, 50]]
assert ov == [20, 15, 5, 0, 0, 10] and sum(ov) == 50
assert inter((50, 70), (60, 85)) == 10  # the wraparound one

# traps (as spoken)
assert both_green(300, L1, L2) == 50                    # 50: only one five-minute repeat
assert 20 * 10 == 200                                   # 200: "restart every minute: twenty seconds, ten times"
assert 60 % 50 == 10 and colour(60, *L2) == "G"         # at 60 s light 2 is 10 s into its green
assert 20 * 6 == 120 and 600 // 100 == 6                # 120: "restart together every hundred seconds"
assert 100 % 60 == 40 and colour(100, *L1) == "R"       # at 100 s light 1 is 40 s in: red
assert (50 - 10) * 2 == 80 and 50 - 10 == 40            # 80: missed 60 to 70
for c in choices:
    assert (c == ans) == (c == 100)

# --- variant: 20/5/15 (40 s) and 15/5/10 (30 s), first six minutes
V1, V2 = (20, 5, 15), (15, 5, 10)
assert sum(V1) == 40 and sum(V2) == 30 and lcm(40, 30) == 120
assert list(range(0, 120, 30)) == [0, 30, 60, 90]
vst = [s % 40 for s in range(0, 120, 30)]
assert vst == [0, 30, 20, 10]
vov = [sum(inter((s, s + 15), (k * 40, k * 40 + 20)) for k in range(3)) for s in vst]
assert vov == [15, 5, 0, 10] and sum(vov) == 30 == both_green(120, V1, V2)
assert 360 // 120 == 3
vans = both_green(360, V1, V2)
assert vans == 90 == 30 * 3

# --- off-scale check for the pre-pause figure: two separate cycle bars, each 900 px wide (NOT one shared time scale)
W = 900
g1px, g2px = 25 / 60 * W, 20 / 50 * W
# if a kid stacked the two bars and read the green overlap, he'd get a fraction of "a bar", not seconds; no length maps to 100 or 50
assert abs(g1px - g2px) > 10  # visibly different green widths
print("all checks pass: answer", ans, "variant", vans)
