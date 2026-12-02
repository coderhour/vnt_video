"""verify.py for 2026-12-01-rest-stop-catch-up (amc_practice_amc8_arithmetic_template:c1-447).

Bea starts 90 m ahead, walks 2 m/s. Ali runs 6 m/s, rests 10 s after every 60 m.
Exact simulation with Fractions (event-driven), plus a fine brute-force time scan.
"""
from fractions import Fraction as F

CHOICES = [180, 210, 225, 240, 270]
CORRECT_INDEX = 2


def ali_pos(t, v, seg, rest):
    """Ali's position at time t: runs `seg` m at v m/s, then rests `rest` s, repeat."""
    t = F(t)
    run_t = F(seg, v)
    cycle = run_t + rest
    k = t // cycle            # full cycles done
    r = t - k * cycle
    return k * seg + min(r, run_t) * v


def bea_pos(t, lead, w):
    return lead + w * F(t)


def catch(lead, w, v, seg, rest):
    """Exact first time Ali's position == Bea's (t > 0). Returns (t, position)."""
    run_t = F(seg, v)
    cycle = run_t + rest
    k = 0
    while k < 10_000:
        t0 = k * cycle
        gap = bea_pos(t0, lead, w) - ali_pos(t0, v, seg, rest)
        assert gap > 0
        # during run: gap shrinks at (v - w)
        tc = F(gap, v - w)
        if tc <= run_t:
            t = t0 + tc
            return t, ali_pos(t, v, seg, rest)
        # during rest Ali is still, Bea moves away: no catch possible
        k += 1
    raise RuntimeError


def brute_first_catch(lead, w, v, seg, rest, step=F(1, 100)):
    t = F(0)
    while True:
        t += step
        if ali_pos(t, v, seg, rest) >= bea_pos(t, lead, w):
            return t


# ---- main question ----
t, pos = catch(90, 2, 6, 60, 10)
assert t == F(135, 2) and pos == 225, (t, pos)
assert bea_pos(t, 90, 2) == 225
assert CHOICES[CORRECT_INDEX] == pos
assert brute_first_catch(90, 2, 6, 60, 10) == F(135, 2)   # 67.5 s, step 0.01 hits it exactly
# Ali never level with Bea before (strictly behind for all sampled t < 67.5)
for i in range(1, 6750):
    tt = F(i, 100)
    assert ali_pos(tt, 6, 60, 10) < bea_pos(tt, 90, 2)

# ---- narration numbers: Solution 1 ----
assert 6 * 3 == 18 and 6 == 3 * 2                       # intro: three times Bea's speed
assert F(60, 6) == 10                                      # each run 10 s
table = {0: (0, 90), 10: (60, 110), 20: (60, 130), 30: (120, 150),
         40: (120, 170), 50: (180, 190), 60: (180, 210)}
for s, (a, b) in table.items():
    assert ali_pos(s, 6, 60, 10) == a, s
    assert bea_pos(s, 90, 2) == b, s
assert 2 * 10 == 20                                        # she walks 20 m every 10 s
assert 210 - 180 == 30                                     # 30 m back at second 60
assert 6 - 2 == 4 and F(30, 4) == F(15, 2)                 # 7.5 s
assert F(15, 2) < 10                                       # inside the 10-s run
assert 6 * F(15, 2) == 45 and 180 + 45 == 225
assert 60 + F(15, 2) == F(135, 2)                          # Bea walked 67.5 s
assert 2 * F(135, 2) == 135 and 90 + 135 == 225

# ---- Solution 2: lead at each run start ----
assert 4 * 10 == 40 and 2 * 10 == 20 and 40 - 20 == 20
leads = [bea_pos(20 * k, 90, 2) - ali_pos(20 * k, 6, 60, 10) for k in range(4)]
assert leads == [90, 70, 50, 30], leads
first_fit = next(k for k, g in enumerate(leads) if g <= 40)
assert first_fit == 3 and leads[first_fit] == 30          # run number four
assert 3 * 60 == 180

# ---- traps ----
# A 180: Ali's position at 60 s (bank note); Bea still 30 ahead
assert ali_pos(60, 6, 60, 10) == 180 and bea_pos(60, 90, 2) - 180 == 30
# B 210: "added that 30 m gap to 180"
assert 180 + 30 == 210
# D 240: checking only at Ali's 60-m stops: first stop where he's not behind
stops = []
for k in range(1, 10):
    tk = k * 10 + (k - 1) * 10     # time he reaches k*60 m
    assert ali_pos(tk, 6, 60, 10) == 60 * k
    stops.append((60 * k, bea_pos(tk, 90, 2)))
first_ahead = next(a for a, b in stops if a >= b)
assert first_ahead == 240
assert dict(stops)[240] == 230                             # at 240, he's ahead of her (Bea at 230)
assert 225 < 240                                            # he passed her before
# E 270: average speed 60 m per 20 s = 3 m/s, gains 1 m/s, 90 s, 3*90
avg = F(60, 20)
assert avg == 3 and avg - 2 == 1 and F(90, avg - 2) == 90 and 90 * 3 == 270
# each wrong choice distinct from the answer
assert sorted({180, 210, 240, 270, 225}) == sorted(CHOICES)

# ---- variant: Bea 80 m ahead, 1 m/s; Ali 5 m/s, rests 10 s after every 50 m ----
vt, vpos = catch(80, 1, 5, 50, 10)
assert vt == 45 and vpos == 125 and bea_pos(vt, 80, 1) == 125, (vt, vpos)
assert brute_first_catch(80, 1, 5, 50, 10) == 45
assert F(50, 5) == 10 and 5 - 1 == 4 and 4 * 10 == 40 and 1 * 10 == 10
vleads = [bea_pos(20 * k, 80, 1) - ali_pos(20 * k, 5, 50, 10) for k in range(3)]
assert vleads == [80, 50, 20], vleads
assert vleads[0] > 40 and vleads[1] > 40 and vleads[2] <= 40
assert F(20, 4) == 5 and 5 * 5 == 25 and 2 * 50 == 100 and 100 + 25 == 125
assert 125 not in CHOICES

# ---- pre-pause figure is off-scale (brief: Ali x=260, flag "60 m" x=420, Bea x=620, path end x=1660) ----
ALI_X, FLAG_X, BEA_X, END_X = 260, 420, 620, 1660
px_per_m = F(BEA_X - ALI_X, 90)                 # the "90 m" label used as a ruler
flag_m = F(FLAG_X - ALI_X) / px_per_m           # where the flag would be at that scale
assert abs(flag_m - 60) >= 15, flag_m           # flag drawn off-scale (40 m), not a ruler
end_m = F(END_X - ALI_X) / px_per_m             # 350 m
for ruler in (px_per_m, F(FLAG_X - ALI_X, 60)):
    reading = F(END_X - ALI_X) / ruler
    nearest = min(CHOICES, key=lambda c: abs(c - reading))
    assert nearest != 225 and abs(reading - 225) > 60, (reading, nearest)

print("OK: answer 225 (choice C, index 2) at t = 67.5 s; variant 125 m at t = 45 s; all narration numbers check.")
