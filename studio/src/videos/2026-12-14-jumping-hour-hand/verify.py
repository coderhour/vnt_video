"""Verify amc_practice_amc8_geometry_template:c1-167 (jumping hour hand, right angles in 12 h).

Brute force over continuous time: on each piece where both hands move linearly, solve exactly
(Fractions) for the moments the angle between the hands is the target. Also cross-checked by a
fine sampled scan. Run: python3 verify.py
"""
from fractions import Fraction as F

CHOICES = [11, 22, 23, 24, 44]
CORRECT_INDEX = 3


def hands(t, jumpy):
    """t = minutes after 12:00 (0 <= t < 720). Returns (hour deg, minute deg)."""
    m = (6 * t) % 360
    if jumpy:
        h = 30 * (int(t) // 60)          # points exactly at its number all hour
    else:
        h = F(t) / 2
    return F(h) % 360, F(m)


def gap(t, jumpy):
    h, m = hands(t, jumpy)
    d = (m - h) % 360
    return min(d, 360 - d)


def moments(target, jumpy, start=0, end=720):
    """Exact moments t in [start, end) with angle == target. Piecewise linear: per hour,
    minute minus hour = (6 - r) * s + c, s = minutes into hour, r = 0 (jumpy) or 1/2."""
    out = set()
    for H in range(12):
        r = F(0) if jumpy else F(1, 2)
        c = -30 * H if jumpy else -30 * H   # at s=0: minute 0, hour 30H
        rate = 6 - r
        for want in {target % 360, (-target) % 360}:
            for k in range(-3, 4):
                s = (want + 360 * k - c) / rate
                if 0 <= s < 60:
                    t = 60 * H + s
                    if start <= t < end:
                        assert gap(t, jumpy) == target, (t, gap(t, jumpy))
                        out.add(t)
    return sorted(out)


def scan(target, jumpy, step=F(1, 60)):
    """Independent sampled scan: exact hits on the grid + sign changes between samples
    (with no jump in between)."""
    n = 0
    t = F(0)
    prev = None
    while t < 720:
        g = gap(t, jumpy) - target
        if g == 0:
            n += 1
        elif prev is not None and prev[1] != 0 and (prev[1] > 0) != (g > 0):
            # a crossing strictly between samples; only legal if no jump in between
            same_hour = int(prev[0]) // 60 == int(t) // 60
            if same_hour or not jumpy:
                n += 1
        prev = (t, g)
        t += step
    return n


# ---- main question ----
right = moments(90, jumpy=True)
assert len(right) == 24 == scan(90, True)
assert CHOICES[CORRECT_INDEX] == 24
# two per hour, all on whole minutes
per_hour = {}
for t in right:
    per_hour.setdefault(int(t) // 60, []).append(t % 60)
assert all(len(v) == 2 for v in per_hour.values()) and len(per_hour) == 12
assert all(t.denominator == 1 for t in right)
assert 2 * 12 == 24

# hook: at 3:00 the right angle appears in a snap (just before: 60 deg; at 3:00: 90 deg)
assert gap(F(180) - F(1, 10**6), True) > 59 and gap(F(180) - F(1, 10**6), True) < 61
assert gap(F(180), True) == 90

# question: at 4:40 the hour hand points exactly at the 4
assert hands(F(280), True)[0] == 120

# sol1: three o'clock hour -> minute hand at the 12 or the 6 -> 3:00 and 3:30
assert per_hour[3] == [0, 30]
# sol2: hour hand on number H = minute mark 5H; quarter turn = 15 minutes
assert 360 / 4 / 6 == 15 and 30 / 6 == 5
assert per_hour[4] == [5, 35] and 5 * 4 == 20 and 20 + 15 == 35 and 20 - 15 == 5
assert per_hour[11] == [10, 40] and 5 * 11 == 55 and 55 + 15 == 70 and 70 - 60 == 10 and 55 - 15 == 40
for H in range(12):  # full table: 5H +- 15 (mod 60), two different times, half an hour apart
    assert sorted({(5 * H + 15) % 60, (5 * H - 15) % 60}) == per_hour[H]
    assert (per_hour[H][1] - per_hour[H][0]) == 30

# no moment double counted at the jumps: each hour piece is [H:00, H+1:00)
assert len(set(right)) == len(right)

# ---- traps ----
smooth = moments(90, jumpy=False)
assert len(smooth) == 22 == scan(90, False)           # 22: a normal (gliding) clock
laps = F(6 - F(1, 2)) * 720 / 360                      # minute hand laps the hour hand
assert laps == 11 and 11 * 2 == 22
assert 11 * 1 == 11                                    # 11: eleven laps, one per lap
assert gap(F(0), True) == 0 and 24 - 1 == 23           # 23: nothing at 12:00 to take away
assert 22 * 2 == 44                                    # 44: normal clock, a whole day
assert len(moments(90, False, 0, 720)) + len(moments(90, False, 0, 720)) == 44

# ---- variant: opposite (180 deg), same jumpy clock, same 12 hours ----
opp = moments(180, jumpy=True)
assert len(opp) == 12 == scan(180, True)
assert len(moments(180, jumpy=False)) == 11              # normal clock, for reference
assert all(len([t for t in opp if int(t) // 60 == H]) == 1 for H in range(12))

# ---- off-scale check: no lengths / areas in the figure (a clock face only) ----
print("right angles (jumpy):", [f"{int(t)//60 or 12}:{int(t)%60:02d}" for t in right])
print("answer", 24, "= choice", "ABCDE"[CORRECT_INDEX], "| variant", len(opp), "| smooth", len(smooth))
print("OK")
