"""verify.py — amc_practice_amc8_arithmetic_template:c2-146 (two ferries pass twice; river width).
Exact simulation with Fractions: north dock at 0, south dock at W. Every pass (head-on OR catch-up, dock or water) is found."""
from fractions import Fraction as F

CHOICES = [600, 700, 900, 1200, 1500]
CORRECT_INDEX = 2


def segments(start, speed, W, T):
    """piecewise-linear legs (t0, t1, x0, v) of a ferry bouncing between 0 and W."""
    t, x, v, out = F(0), F(start), (speed if start == 0 else -speed), []
    while t < T:
        dur = (W - x) / v if v > 0 else x / -v
        out.append((t, t + dur, x, v))
        t, x, v = t + dur, (W if v > 0 else F(0)), -v
    return out


def passes(W, vn, vs, T):
    """all distinct (time, position from north) where the ferries are at the same spot, t > 0."""
    A, B, hits = segments(0, F(vn), F(W), T), segments(W, F(vs), F(W), T), set()
    for (a0, a1, ax, av) in A:
        for (b0, b1, bx, bv) in B:
            lo, hi = max(a0, b0), min(a1, b1)
            if lo > hi:
                continue
            pa, pb = ax + av * (lo - a0), bx + bv * (lo - b0)
            if av == bv:
                continue
            t = lo + (pb - pa) / (av - bv)
            if lo <= t <= hi and 0 < t <= T:
                hits.add((t, ax + av * (t - a0)))
    return sorted(hits)


def second_pass_from_south(W):
    """speeds fixed by the first pass 400 m from north: vN : vS = 400 : (W - 400)."""
    p = passes(W, 400, W - 400, T=F(10))
    assert p[0][1] == 400, (W, p[0])
    return W - p[1][1], p


# --- the question: unique width among all integers ---
sols = [W for W in range(401, 5001) if second_pass_from_south(W)[0] == 300]
assert sols == [900], sols
assert CHOICES[CORRECT_INDEX] == 900
_, p900 = second_pass_from_south(900)
# second pass at 600 from north = 300 from south, head-on, both ferries out on the water
assert p900[1][1] == 600 and 0 < p900[1][1] < 900

# --- solution 1: river widths ---
W = 900
assert W - 400 == 500                       # south ferry's share at pass 1
# by pass 2: north ferry W + 300, south ferry W + (W - 300); together three widths
assert (W + 300) + (W + (W - 300)) == 3 * W
assert 3 * 400 == 1200                       # north ferry's distance by pass 2
assert 1200 - 300 == 900                     # width + 300 = 1200
# simulation agrees: north ferry speed 400/unit time, pass 2 at t=3
assert p900[0][0] == 1 and p900[1][0] == 3
# south-ferry check (said in sol1 last line): 3 x 500 = 1500 = 900 + 600
assert 3 * 500 == 1500 and 900 + 600 == 1500 and 900 - 300 == 600

# --- solution 2: test the choice, speed ratio ---
# W = 900: first pass shares 400 and 500; by pass 2 north 1200, south 1500; same ratio 4:5
assert F(400, 500) == F(1200, 1500) == F(4, 5)
# W = 1200: shares 400 and 800 (half); north 1200 + 300 = 1500, south 1200 + 900 = 2100; not half
assert 1200 - 400 == 800 and 1200 + 300 == 1500 and 1200 - 300 == 900 and 1200 + 900 == 2100
assert F(400, 800) == F(1, 2) and F(1500, 2100) != F(1, 2)

# --- traps (as spoken) ---
assert 400 + 300 == 700                      # bank note: added the two distances
# 700 check: north ferry 3 x 400 = 1200 = 700 + 500 -> pass 2 is 500 from the south dock
assert 1200 - 700 == 500
d, _ = second_pass_from_south(700); assert d == 500, d
# 1200 (bank note: north ferry's distance). With W = 1200, 1200 is exactly one width -> pass 2 AT the south dock
d, _ = second_pass_from_south(1200); assert d == 0, d
# 600 "what you'd get if you doubled 300" ; check: 1200 = two widths -> pass 2 at the north dock
assert 2 * 300 == 600 and 1200 == 2 * 600
d, _ = second_pass_from_south(600); assert d == 600, d   # 600 from south = the north dock
# 1500 "what you'd get if you added 300 instead of taking it away"
assert 1200 + 300 == 1500
d, _ = second_pass_from_south(1500); assert d != 300

# --- variant: kayaks, first pass 500 m from the east shore, second 200 m from the west shore (unique; 600/400 had two widths, 800 and 1400) ---
def variant_second(W):
    p = passes(W, 500, W - 500, T=F(10))
    assert p[0][1] == 500
    return W - p[1][1]
vs = [W for W in range(501, 6001) if variant_second(W) == 200]
assert vs == [1300], vs
assert 3 * 500 == 1500 and 1500 - 200 == 1300

# --- off-scale figure check (pre-pause): river drawn top (north) to bottom (south) ---
a, b = 0.35, 0.25        # 400 segment = 35% of the drawn width, 300 segment = 25%
nearest = lambda x: min(CHOICES, key=lambda c: abs(c - x))
for ruler in (400 / a, 300 / b, 700 / (a + b)):
    assert nearest(ruler) != 900, ruler
for r in (500/0.25, 200/0.12, 700/0.37): assert abs(r - 1300) / 1300 > 0.2, r  # lake figure (variant) off-scale
print("rulers ->", [round(r) for r in (400 / a, 300 / b, 700 / (a + b))])
print("all checks pass: width 900 (choice C), variant 1300")
