"""Verify 2026-11-29-two-lifts-pass (amc_practice_amc8_arithmetic_template:c2-153).

Two lifts between floor 0 and 60, A 4 floors/s, B 5 floors/s, both start at floor 0 going up.
Count moments in (0, 100] at the same floor while moving in opposite directions. Answer 7 (index 2).
Variant: floors 0..50, speeds 2 and 3, first 90 s -> 4.
"""
from fractions import Fraction as F

CHOICES = [5, 6, 7, 8, 9]
CORRECT_INDEX = 2


def pos(v, H, t):
    """floor and direction (+1 up, -1 down, 0 at a turn) of a lift with speed v at time t."""
    d = (v * t) % (2 * H)
    if d == 0 or d == H:
        return (d if d == H else 0), 0
    return (d, 1) if d < H else (2 * H - d, -1)


def brute(H, va, vb, T, steps_per_s=600):
    """Simulate on a fine exact grid; find sign changes of A-B and classify each meeting exactly."""
    meets = []  # (t, floor, dirA, dirB)
    n = T * steps_per_s
    prev = None
    for i in range(n + 1):
        t = F(i, steps_per_s)
        fa, _ = pos(va, H, t)
        fb, _ = pos(vb, H, t)
        diff = fa - fb
        if prev is not None:
            p_t, p_diff = prev
            if diff == 0 or (p_diff != 0 and (p_diff > 0) != (diff > 0)):
                # locate the exact meeting in [p_t, t]: both linear there unless a turn inside;
                # use bisection on exact fractions then snap to the formula grid
                lo, hi = p_t, t
                for _ in range(60):
                    mid = (lo + hi) / 2
                    dm = pos(va, H, mid)[0] - pos(vb, H, mid)[0]
                    if dm == 0:
                        lo = hi = mid
                        break
                    if (dm > 0) == (p_diff > 0):
                        lo = mid
                    else:
                        hi = mid
                meets.append(lo)
        prev = (t, diff)
    # snap to exact rationals with small denominator
    exact = []
    for m in meets:
        e = F(m).limit_denominator(1000)
        if e not in exact:
            exact.append(e)
    out = []
    for t in exact:
        fa, da = pos(va, H, t)
        fb, db = pos(vb, H, t)
        assert fa == fb, (t, fa, fb)
        out.append((t, fa, da, db))
    return out


def formula(H, va, vb, T):
    L = 2 * H
    k, ts = 1, []
    while F(L * k, va + vb) <= T:
        ts.append(F(L * k, va + vb))
        k += 1
    return ts


# ---------- main question ----------
H, VA, VB, T = 60, 4, 5, 100
m = brute(H, VA, VB, T)
# time 0 is a touch with both going up (excluded: same direction); brute starts its scan at t=0 and
# only records crossings after, so check t=0 separately
assert pos(VA, H, 0)[0] == pos(VB, H, 0)[0] == 0
opp = [x for x in m if x[2] * x[3] == -1]
same = [x for x in m if x[2] * x[3] == 1 and x[0] > 0]
turn = [x for x in m if x[2] == 0 or x[3] == 0]
assert not same and not turn, (same, turn)
assert len(opp) == len(m) == 7
assert [x[0] for x in opp] == formula(H, VA, VB, T)
assert CHOICES[CORRECT_INDEX] == len(opp) == 7
print("meetings (t, floor, dirA, dirB):")
for x in opp:
    print("  ", x[0], float(x[0]), x[1], x[2], x[3])

# narration numbers
assert F(60, 4) == 15 and F(60, 5) == 12                      # sol1-graph L2, L3
assert pos(VA, H, 15) == (60, 0) and pos(VA, H, 30) == (0, 0)  # A top at 15, bottom at 30
assert pos(VB, H, 12) == (60, 0)                               # B turns at top at 12
t1 = opp[0]
assert 12 < t1[0] < 15 and t1[2] == 1 and t1[3] == -1          # first crossing: B down, A still climbing
assert all(x[2] * x[3] == -1 for x in opp)                     # every crossing: one up, one down
nxt = F(120 * 8, 9)
assert nxt > 100 and opp[-1][0] == F(280, 3)                   # next crossing after 100 (106 2/3)
assert 60 + 60 == 120                                          # loop length
# floor 40 up = loop 40, floor 40 down = loop 80
assert 120 - 40 == 80
for lp, fl, dr in [(40, 40, 1), (80, 40, -1)]:
    d = F(lp) % 120
    assert ((d, 1) if d < 60 else (120 - d, -1)) == (fl, dr)
# mirror twin: A meets twin (position -5t mod 120) <=> same floor opposite directions
for x in opp:
    t = x[0]
    assert (VA * t) % 120 == (-VB * t) % 120
assert 4 + 5 == 9 and 9 * 100 == 900 and F(900, 120) == F(15, 2)   # sol2: 9, 900, 7 1/2
assert int(F(900, 120)) == 7

# traps
assert len(opp) + 1 == 8                    # D: count the start
assert -(-F(900, 120) // 1) == 8            # D: rounding 7 1/2 up
assert 4 + 5 == 9                           # E: combined speed
assert 9 * 120 == 1080 and 1080 > 900       # E: nine laps need 1080 floors
assert len(opp) - 1 == 6                    # B: gaps between 7 crossings
assert 5 * 120 == 600 and 600 < 900         # A: five laps = 600 of 900
# 5 is too few, 9 too many: brute already shows exactly 7
for c in CHOICES:
    assert (c == 7) == (c == len(opp))

# ---------- variant ----------
H2, VA2, VB2, T2 = 50, 2, 3, 90
mv = brute(H2, VA2, VB2, T2)
oppv = [x for x in mv if x[2] * x[3] == -1]
assert len(oppv) == len(mv) == 4, mv
assert [x[0] for x in oppv] == formula(H2, VA2, VB2, T2) == [20, 40, 60, 80]
assert 50 + 50 == 100 and 2 + 3 == 5 and 5 * 90 == 450 and F(450, 100) == F(9, 2)
print("variant meetings:", [(x[0], x[1]) for x in oppv])

# ---------- figure / packaging checks ----------
# Pre-pause figure: a shaft labelled 0 and 60, speed tags 4 and 5, clock 100. No figure length is a
# ruler. Numbers on screen before the pause and their simple sums/ratios must not single out 7:
pre = {0, 60, 4, 5, 100}
derived = {a + b for a in pre for b in pre} | {a - b for a in pre for b in pre}
assert 7 not in pre | derived, "a pre-pause label hints at 7"
print("all checks passed: answer", CHOICES[CORRECT_INDEX], "variant 4")
