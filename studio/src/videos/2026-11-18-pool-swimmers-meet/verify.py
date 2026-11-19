"""Verify 2026-11-18-pool-swimmers-meet (amc_practice_amc8_arithmetic_template:c2-157).

Pool 75 m, Ana from the west end at 3 m/s, Ben from the east end at 5 m/s, both turn at once
at the walls. How many times are they at the same spot in the first 120 s?  Answer: 8 (choice C).
Exact brute force with Fractions: split time at every wall touch, solve each linear piece.
"""
from fractions import Fraction as F
from math import floor

CHOICES = [6, 7, 8, 9, 10]
CORRECT_INDEX = 2


def pos(start, v, L, t):
    """Pool position (0 = west wall) of a swimmer starting at `start` (0 or L), speed v."""
    u = (start + v * t) % (2 * L)
    return u if u <= L else 2 * L - u


def direction(start, v, L, t):
    u = (0 if start == 0 else L) + v * t
    return "E" if (u % (2 * L)) < L else "W"


def meetings(L, a, b, T):
    """All (time, place, kind) with Ana (west, speed a) and Ben (east, speed b) at the same spot, 0 < t <= T."""
    cuts = {F(0), F(T)}
    for v in (a, b):
        k = 1
        while F(k * L, v) <= T:
            cuts.add(F(k * L, v))
            k += 1
    cuts = sorted(cuts)
    out = set()
    for t0, t1 in zip(cuts, cuts[1:]):
        # on (t0, t1) both positions are linear; d(t) = A(t) - B(t)
        d0 = pos(0, a, L, t0) - pos(L, b, L, t0)
        d1 = pos(0, a, L, t1) - pos(L, b, L, t1)
        # recompute end values from inside the piece (positions are continuous, so fine)
        if d0 == d1:
            assert d0 != 0, "swimmers move together?"
            continue
        t = t0 + (t1 - t0) * d0 / (d0 - d1)
        if t0 <= t <= t1 and t > 0:
            p = pos(0, a, L, t)
            assert p == pos(L, b, L, t)
            mid = t - F(1, 10**6)  # direction just before the meeting
            kind = "head-on" if direction(0, a, L, mid) != direction(L, b, L, mid) else "catch-up"
            out.add((t, p, kind))
    return sorted(out)


def check(cond, msg):
    assert cond, msg
    print("ok:", msg)


# ---------- main question ----------
L, a, b, T = 75, 3, 5, 120
m = meetings(L, a, b, T)
for t, p, k in m:
    print(f"  t = {float(t):8.3f} s   place = {float(p):7.3f} m from west   {k}")
assert all(0 < p < L for _, p, _ in m), "a meeting at a wall would be ambiguous"
check(len(m) == 8 and CHOICES[CORRECT_INDEX] == 8, "brute force: 8 meetings = choice C")
heads = [x for x in m if x[2] == "head-on"]
catch = [x for x in m if x[2] == "catch-up"]
check(len(heads) == 6 and len(catch) == 2, "6 head-on + 2 catch-ups")
check([x[2] for x in m] == ["head-on"] * 2 + ["catch-up"] + ["head-on"] * 4 + ["catch-up"],
      "crossing order: H, H, catch-up (3rd), H x4 (4th-7th), catch-up (8th)")
check(m[2][0] == F(75, 2) and m[7][0] == F(225, 2), "catch-ups at 37.5 s and 112.5 s")
check(direction(0, a, L, F(37)) == "W" == direction(L, b, L, F(37)), "1st catch-up: both swimming west")
check(direction(0, a, L, F(112)) == "E" == direction(L, b, L, F(112)), "2nd catch-up: both swimming east")

# Solution 1 (graph) numbers
check(F(L, a) == 25, "Ana: 75 / 3 = 25 s per length")
ana_walls = [F(k * 25) for k in range(1, 6) if k * 25 <= T]
check(ana_walls == [25, 50, 75, 100], "Ana touches a wall at 25, 50, 75, 100 s")
check(T - 100 == 20 and 20 * a == 60 and pos(0, a, L, T) == 60, "at 120 s Ana is 20 s into a length: 20 x 3 = 60 m")
check(F(L, b) == 15 and 2 * 15 == 30 and T / 30 == 4, "Ben: 75 / 5 = 15 s per length, round trip 30 s, 120 s = 4 round trips")
check(pos(L, b, L, T) == 75, "at 120 s Ben is back at the east end (75)")
check(pos(0, a, L, 0) != pos(L, b, L, 0) and pos(0, a, L, T) != pos(L, b, L, T), "apart at start and finish")

# Solution 2 (loop) numbers
R = 2 * L
check(R == 150, "loop = 75 + 75 = 150 m")
check(b - a == 2 and F(75, 2) == F(75, b - a), "Ben gains 5 - 3 = 2 m/s; first catch-up 75 / 2 = 37.5 s")
gain = (b - a) * T
check(gain == 240, "gain in 120 s: 2 x 120 = 240 m")
cu = [75 + 150 * k for k in range(10) if 75 + 150 * k <= gain]
check(cu == [75, 225], "catch-ups at 75 and 75 + 150 = 225 m gained (both <= 240) -> 2")
check(a + b == 8 and (a + b) * T == 960, "closing speed 3 + 5 = 8 m/s; 8 x 120 = 960 m")
ho = [75 + 150 * k for k in range(20) if 75 + 150 * k <= 960]
check(ho == [75, 225, 375, 525, 675, 825], "head-on at 75, 225, 375, 525, 675, 825 m -> 6")
check(825 + 150 == 975 > 960, "next would be 975 > 960")
check([t for t, _, k in m if k == "head-on"] == [F(x, 8) for x in ho], "loop head-on times match brute force")
check([t for t, _, k in m if k == "catch-up"] == [F(x, 2) for x in cu], "loop catch-up times match brute force")

# Mirror-twin check: Ana meets Ben's mirror twin <=> head-on
for t, p, k in m:
    ua = (a * t) % R
    ub = (L + b * t) % R
    twin = (-ub) % R
    check((ua == twin) == (k == "head-on") and (ua == ub) == (k == "catch-up"),
          f"t={float(t)}: same loop point <=> catch-up, Ana = mirror twin <=> head-on")

# ---------- traps ----------
check(len(heads) == 6, "A = 6: head-on only")
check(len(heads) + floor(F(240, 150)) == 7, "B = 7: if every catch-up needed a full 150 m lap, 240 / 150 allows 1 -> 6 + 1")
check(3 * 75 == 225 <= 240 < 4 * 75 and len(heads) + 3 == 9, "D = 9: a catch-up every 75 m gained, 240 fits 3 -> 6 + 3")
nh, nc = F(975, 8), F(375, 2)
check(nh > T and round(nh) == 122, "E = 10: next head-on at 975 / 8 = 121.875 s (about 122), after 120 s")
check(225 + 150 == 375 and nc > 180, "E = 10: next catch-up needs 375 m gained = 187.5 s, over 3 minutes")
check(len(meetings(L, a, b, nh)) == 9, "first moment with a 9th meeting is after 120 s, so 9 and 10 are impossible")

# ---------- variant: 60 m pool, Ana 1 m/s, Ben 5 m/s, first minute ----------
VL, va, vb, VT = 60, 1, 5, 60
vm = meetings(VL, va, vb, VT)
for t, p, k in vm:
    print(f"  variant t = {float(t):7.2f} s  place = {float(p):6.2f} m   {k}")
assert all(0 < p < VL for _, p, _ in vm)
check(len(vm) == 5, "variant brute force: 5 meetings")
check(2 * VL == 120 and va + vb == 6 and 6 * VT == 360, "variant loop 60 + 60 = 120 m, closing 1 + 5 = 6 m/s, 6 x 60 = 360 m")
vho = [60 + 120 * k for k in range(20) if 60 + 120 * k <= 360]
check(vho == [60, 180, 300] and 300 + 120 == 420 > 360, "variant head-on: 60, 180, 300 (next 420 > 360) -> 3")
check(vb - va == 4 and 4 * VT == 240, "variant gain 5 - 1 = 4 m/s, 4 x 60 = 240 m")
vcu = [60 + 120 * k for k in range(20) if 60 + 120 * k <= 240]
check(vcu == [60, 180] and 180 + 120 == 300 > 240, "variant catch-ups: 60, 180 (next 300 > 240) -> 2")
check(sum(1 for x in vm if x[2] == "head-on") == 3 and sum(1 for x in vm if x[2] == "catch-up") == 2, "variant 3 + 2 = 5")
check(5 not in CHOICES, "variant answer 5 is not one of the original choices")
print("ALL CHECKS PASSED")
