"""Verify 2026-11-29-clock-right-angles (amc_practice_amc8_geometry_template:c1-164).

Clock hands form a right angle at 3:00. After 3:00, up to and including 9:00, how many more right angles?
Choices 10, 11, 12, 22, 24; correct_index 1 (11).
Everything is exact (Fraction minutes since 12:00); a fine brute-force scan cross-checks.
"""
from fractions import Fraction as F
import json, math, subprocess

H = 60  # minutes per hour

def hour_deg(t):   # t = minutes after 12:00
    return F(t) / 2 % 360          # 0.5 deg / min
def min_deg(t):
    return F(t) * 6 % 360          # 6 deg / min
def rel(t):        # how far the minute hand is AHEAD of the hour hand, in [0, 360)
    return (min_deg(t) - hour_deg(t)) % 360
def sep(t):        # angle between the hands, 0..180
    r = rel(t)
    return min(r, 360 - r)

# exact event times: minute hand gains 11/2 deg per minute; rel(t) = (11/2 t) mod 360
def times_where(rel_target, lo, hi):
    """all t in (lo, hi] with rel(t) == rel_target (mod 360)"""
    out, k = [], 0
    while True:
        t = (F(rel_target) + 360 * k) * F(2, 11)
        if t > hi: return out
        if t > lo: out.append(t)
        k += 1

def right_angles(lo, hi):
    return sorted(times_where(90, lo, hi) + times_where(270, lo, hi))

T3, T9, T12 = 3 * H, 9 * H, 12 * H
assert sep(T3) == 90 and sep(T9) == 90
ra = right_angles(T3, T9)
assert len(ra) == 11 and ra[-1] == T9 and T3 not in ra

# brute force: scan every 1/1000 minute for crossings of 90 deg (sep - 90 changes sign or hits 0)
def brute(lo, hi, targets, step=F(1, 100)):
    """scan the minute-hand lead rel(t); count times it crosses or hits a target (wrap at 360 ignored)"""
    count, t, prev = 0, F(lo) + step, rel(lo)
    while t <= hi:
        r = rel(t)
        for g in targets:
            if r == g or (abs(r - prev) < 90 and min(prev, r) < g < max(prev, r)):
                count += 1
        prev, t = r, t + step
    return count
assert brute(T3, T9, [90, 270]) == 11

choices = [10, 11, 12, 22, 24]
assert choices[1] == len(ra)

def clock(t):  # "h:mm.mm"
    h = int(t // 60) % 12 or 12
    return f"{h}:{float(t % 60):05.2f}"
print("right angles after 3:00 up to 9:00:", [clock(t) for t in ra])

# ---- Solution 1: catch-ups, a right angle a quarter turn either side ----
catch = times_where(0, T3, T9)          # minute hand on top of hour hand
assert len(catch) == 6
assert [int(c // 60) for c in catch] == [3, 4, 5, 6, 7, 8]   # one in each hour 3..8
assert round(float(catch[0] % 60)) == 16                     # "about sixteen past three"
assert int(catch[-1] // 60) == 8 and round(float(catch[-1] % 60)) == 44  # "about eight forty-four"
assert times_where(0, T9, T9 + 60) and times_where(0, T9, T9 + 60)[0] > T9   # 9 o'clock catch-up is after nine
off = F(90) * F(2, 11)                  # time for a quarter turn of gain
pairs = []
for c in catch:
    pairs += [c - off, c + off]
assert sorted(pairs) == [T3] + ra        # 12 corners = 3:00 .. 9:00, each catch-up gives exactly its two
assert catch[0] - off == T3 and catch[-1] + off == T9   # "exactly three o'clock", "exactly nine o'clock"
assert round(float((catch[0] + off) % 60)) == 33        # "about three thirty-three"
assert len(set(pairs)) == 12 and 6 * 2 == 12 and 12 - 1 == 11

# ---- Solution 2: degrees gained ----
assert 360 - 30 == 330
assert rel(T3) == 270                    # minute hand 90 behind at 3:00
gain = 6 * 330
assert gain == 1980 and gain % 180 == 0 and gain // 180 == 11
# right angle <=> gain since 3:00 is a multiple of 180
for t in ra:
    g = (t - T3) * F(11, 2)
    assert g % 180 == 0
assert (T9 - T3) * F(11, 2) == 1980

# ---- Traps ----
assert len([T3] + ra) == 12              # choice C: count 3:00 too (bank)
assert 2 * 6 == 12                       # "two every hour, six hours times two"
per_hour = {h: [t for t in [T3] + ra if t // 60 == h and t > T3] for h in range(3, 10)}
assert len(per_hour[3]) == 1             # 3 o'clock hour: only ~3:33 after three
assert len(per_hour[8]) == 1             # 8 o'clock hour: only ~8:27
assert [len(per_hour[h]) for h in (4, 5, 6, 7)] == [2, 2, 2, 2] and 2 * 4 == 8
assert per_hour[9] == [T9]
assert 1 + 8 + 1 + 1 == 11
assert len(ra) - 1 == 10                 # choice A: leave out 9:00 (bank)
ra12 = right_angles(0, T12)
assert len(ra12) == 22                   # choice D: whole 12 hours (bank)
assert 2 * 12 == 24                      # choice E: "two every hour for all twelve hours"
assert len(times_where(0, 0, T12)) == 11 and 11 * 2 == 22   # 11 catch-ups in 12 hours

# ---- Variant: opposite at 6:00; after 6:00 up to and including midnight ----
T6 = 6 * H
assert sep(T6) == 180
opp = times_where(180, T6, T12)
assert len(opp) == 5 and T12 not in opp
assert sep(T12) == 0                      # midnight: hands together, NOT opposite
assert brute(T6, T12, [180], F(1, 20)) == 5
assert F(1980, 360) == F(11, 2)           # "five and a half", only five full turns
print("variant opposite times:", [clock(t) for t in opp])

# ---- Figure: no lengths/areas drawn, so no off-scale ruler issue. Clock faces at real times only. ----

# ---- Narration numbers ----
n = json.load(open(__file__.replace("verify.py", "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
print("lines:", len(lines))
assert 46 <= len(lines) <= 50
assert sum("Vantee" in l for l in lines) == 1
print("ALL CHECKS PASS: answer 11 (choice B), variant 5")
