"""Verify c1-105 (pool, second pass) by exact event simulation, plus every number the narration states."""
from fractions import Fraction as F
import json, os

def pos(start, speed, L, t):
    """Position (0 = Ann's end) of a swimmer starting at `start` (0 or L) moving inward, bouncing."""
    d = speed * t
    period = 2 * L
    r = d % period
    p = r if r <= L else 2 * L - r
    return p if start == 0 else L - p

def passes(L, va, vb, n=2, steps=200000, horizon=None):
    """Find the first n times both swimmers are at the same spot (exact, via piecewise-linear segments)."""
    # breakpoints: every time either swimmer touches a wall
    T = horizon or F(10 * L, min(va, vb))
    bps = set([F(0), T])
    for v in (va, vb):
        k = 1
        while F(k * L, v) < T:
            bps.add(F(k * L, v)); k += 1
    bps = sorted(bps)
    out = []
    for a, b in zip(bps, bps[1:]):
        pa0, pb0 = pos(0, va, L, a), pos(L, vb, L, a)
        pa1, pb1 = pos(0, va, L, b), pos(L, vb, L, b)
        g0, g1 = pa0 - pb0, pa1 - pb1
        if g0 == 0:
            t = a
        elif g0 * g1 < 0 or g1 == 0:
            t = a + (b - a) * g0 / (g0 - g1)
        else:
            continue
        if t == 0 or (out and out[-1][0] == t):
            continue
        out.append((t, pos(0, va, L, t)))
        if len(out) == n:
            return out
    return out

# Main question: 100 m, first pass 40 m from Ann's end -> speeds 40:60 = 2:3
L = 100
first, second = passes(L, F(2), F(3))
assert first[1] == 40, first
assert second[1] == 80, second
choices = [20, 40, 60, 80, 90]
correct_index = 3
assert choices[correct_index] == second[1] == 80
# also a brute-force over many speed pairs with the same ratio
for k in range(1, 6):
    assert [p for _, p in passes(L, F(2 * k), F(3 * k))] == [40, 80]

# Solution 1 numbers
assert L - 40 == 60
assert F(40, 60) == F(2, 3)
assert 3 * L == 300 and 300 // 5 == 60
ann, bob = 2 * 60, 3 * 60
assert (ann, bob) == (120, 180)
assert ann - L == 20 and L - 20 == 80
assert bob - L == 80  # Bob: one full length, then 80 out from Ann's end

# Solution 1 (tick by tick, wall events)
tk = first[0]
assert 100 / F(40) == F(5, 2)                      # Ann: two and a half ticks to the far wall
assert F(5, 2) * 60 == 150 and 150 - 100 == 50      # Bob: 150 m, 50 out from Ann's end
assert 100 / F(60) < F(5, 2)                        # Bob touches Ann's wall first
assert pos(L, F(3), L, F(5, 2) * tk) == 50 and pos(0, F(2), L, F(5, 2) * tk) == 100
assert 40 + 60 == 100 and F(50, 100) == F(1, 2)     # close 100 per tick, half a tick
assert F(1, 2) * 40 == 20 and 100 - 20 == 80
assert first[0] < F(5, 2) * tk < second[0] and second[0] == 3 * tk
# Variant answer: three lengths 180
assert 3 * 60 == 180 and F(25, 60) * 180 == 75

# Old Solution 2: ticks (1 tick = time to first pass); Ann 40/tick, Bob 60/tick
tick = second[0] / 3
assert first[0] == tick
assert 2 * 40 == 80 and pos(0, F(2), L, 2 * tick) == 80
assert 2 * 60 == 120 and pos(L, F(3), L, 2 * tick) == 20
assert 3 * 40 == 120 and 3 * 60 == 180
assert pos(0, F(2), L, 3 * tick) == 80 == pos(L, F(3), L, 3 * tick)
# between tick 1 and tick 3 no other meeting (Bob never catches Ann)
for i in range(1, 2001):
    t = tick + 2 * tick * F(i, 2001)
    assert pos(0, F(2), L, t) != pos(L, F(3), L, t)

# Traps
assert 100 - 80 == 20          # A: same spot from the far end
assert first[1] == 40          # B: first pass
assert L - 40 == 60            # C: first pass measured from Bob's end
# E: test ninety (both have turned): Ann 100+10, Bob 100+90
assert 100 + (100 - 90) == 110 and 100 + 90 == 190
assert F(110, 190) != F(2, 3)
# every wrong choice fails the ratio test as a post-turn meeting
for c in (20, 40, 60, 90):
    assert F(100 + (100 - c), 100 + c) != F(2, 3), c
assert F(100 + 20, 100 + 80) == F(2, 3)

# Variant: 60 m pool, first pass 25 m from Ann's end -> 45 m
V = 60
vf, vs = passes(V, F(25), F(35))
assert vf[1] == 25 and vs[1] == 45, (vf, vs)
assert 3 * 25 == 75 and 75 - 60 == 15 and 60 - 15 == 45

# Off-scale pre-pause figure: first-pass mark at 32% of the drawn pool (true: 40%).
# Using the 40 label as a ruler gives a pool of 40/0.35 ~ 114 (not 100); no answer mark is drawn before the pause.
drawn = 0.32
near = lambda x: min(choices, key=lambda c: abs(c - x))
for reading in (drawn * 100, 2 * drawn * 100, (1 - drawn) * 100, 40 / drawn):
    assert near(reading) != 80, reading

# Captions <= 95 chars (the burned-in caption, i.e. the digit form from timeline.json)
here = os.path.dirname(os.path.abspath(__file__))
tl = os.path.join(here, "..", "..", "..", "public", "2026-12-14-pool-second-pass", "timeline.json")
if os.path.exists(tl):
    n = 0
    for sc in json.load(open(tl))["scenes"]:
        for line in sc["lines"]:
            n += 1
            assert len(line["caption"]) <= 95, (len(line["caption"]), line["caption"])
    print("lines:", n)
print("OK: answer 80 (D), variant 45")
