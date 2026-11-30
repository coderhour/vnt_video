"""Verify 2026-11-29-two-ferries-river (amc_practice_amc8_arithmetic_template:c2-155).
Exact piecewise-linear simulation with Fractions (no unfolding trick used), then every number the narration states."""
from fractions import Fraction as F
import json, subprocess, sys

def pos(t, cross, start):          # distance from the NORTH dock, river width 1
    k, r = divmod(F(t) / cross, 1)  # k full crossings done, r = fraction of the current one
    k = int(k)
    from_start = r if k % 2 == 0 else 1 - r   # distance from own starting dock
    return from_start if start == "N" else 1 - from_start

def vel(t, cross, start):          # +1 = moving south, -1 = moving north (just after t)
    k = int(F(t) / cross)
    away = k % 2 == 0
    south = away if start == "N" else not away
    return 1 if south else -1

def meetings(ca, cb, T):
    """All t in (0, T] with pos_A == pos_B; A from north, B from south. Exact, interval by interval."""
    bps = sorted({F(0), F(T)} | {F(ca * i) for i in range(T // ca + 2) if ca * i <= T}
                 | {F(cb * i) for i in range(T // cb + 2) if cb * i <= T})
    out = set()
    for a, b in zip(bps, bps[1:]):
        fa = pos(a, ca, "N") - pos(a, cb, "S")
        fb = pos(b, ca, "N") - pos(b, cb, "S")
        if fa == 0 and a > 0: out.add(a)
        if fb == 0: out.add(b)
        if fa * fb < 0:
            out.add(a + (b - a) * fa / (fa - fb))
    res = []
    for t in sorted(out):
        p = pos(t, ca, "N")
        dock = p in (0, 1)
        eps = F(1, 10**6)
        va = (pos(t, ca, "N") - pos(t - eps, ca, "N"))
        vb = (pos(t, cb, "S") - pos(t - eps, cb, "S"))
        kind = "head-on" if va * vb < 0 else "same-dir"
        res.append((t, p, dock, kind, "A south" if va > 0 else "A north"))
    return res

# ---------- main question ----------
m = meetings(20, 30, 170)
for r in m: print("main", float(r[0]), r[1], r[2], r[3], r[4])
times = [r[0] for r in m]
assert times == [12, 36, 60, 84, 108, 132, 156], times
assert [r[0] for r in m if r[2]] == [60]                         # the one dock meeting
assert pos(60, 20, "N") == 1 and pos(60, 30, "S") == 1           # both at the SOUTH dock
water = [r for r in m if not r[2]]
ans = len(water)
assert ans == 6
assert all(r[3] == "head-on" for r in water)                     # no catch-up on the water
q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
    "amc_practice_amc8_arithmetic_template:c2-155"], capture_output=True, text=True).stdout)
vals = [int(c.strip("\\()")) for c in q["choices"]]
assert vals == [3, 4, 5, 6, 7] and vals[q["correct_index"]] == ans == 6

# question/asked: nothing at t=0 (opposite docks); t=170 not a meeting
assert pos(0, 20, "N") == 0 and pos(0, 30, "S") == 1
# sol1-graph: A docks every 20 (south at 20, north at 40); B north at 30, south at 60; B slower -> flatter
assert pos(20, 20, "N") == 1 and pos(40, 20, "N") == 0 and pos(30, 30, "S") == 0 and pos(60, 30, "S") == 1
# sol1-count: first meeting A south / B north; meeting three is at minute 60 (dock); 7 meetings - 1 = 6
assert m[0][4] == "A south" and m[0][3] == "head-on" and times[2] == 60 and len(m) - 1 == 6
# sol2: in 60 min A crosses 3, B 2 -> 5 widths; 60/5 = 12; first pass at 1 width = minute 12
assert 60 // 20 == 3 and 60 // 30 == 2 and F(60, 5) == 12 and times[0] == 12
w = lambda t, ca, cb: F(t, ca) + F(t, cb)                         # widths covered together
assert all(w(t, 20, 30) % 2 == 1 for t in times)                  # head-on passes at odd widths 1,3,5,...
assert [w(t, 20, 30) for t in times] == [1, 3, 5, 7, 9, 11, 13]
assert all(b - a == 24 for a, b in zip(times, times[1:]))         # every 2 widths = 24 minutes
assert 14 < F(170, 12) < 15                                       # "just over fourteen widths"
assert [k for k in range(1, 15) if k % 2] == [1, 3, 5, 7, 9, 11, 13]
assert w(60, 20, 30) == 5 and F(60, 20) == 3 and F(60, 30) == 2   # at 5 widths: A 3 crossings, B 2: south dock
assert all(F(t, 20).denominator != 1 for t in times if t != 60)   # every other meeting: A partway across
# catch-up from behind: A gains 3-2 = 1 width/hour, starts 1 width back -> gain odd: minute 60, then 180
cu = [t for t in range(1, 400) if F(t, 20) - F(t, 30) == 1 or F(t, 20) - F(t, 30) == 3]
assert cu == [60, 180]
assert all(r[3] == "head-on" or r[0] == 60 for r in m)
assert [r for r in meetings(20, 30, 200) if r[3] == "same-dir"][0][0] == 60
# traps
assert len(m) == 7                                               # 7 = counting the dock meeting
assert 170 // 30 == 5                                            # 5 full crossings of B
assert 170 // 40 == 4 and 170 - 4 * 40 == 10                     # 4 round trips of A, 10 left over
assert len([r for r in water if r[4] == "A south"]) == 3          # 3 = only passes while A heads south
assert [float(r[0]) for r in water if r[4] == "A south"] == [12, 84, 132]

# ---------- variant: A crosses in 6, B in 12, first 40 minutes ----------
v = meetings(6, 12, 40)
for r in v: print("variant", float(r[0]), r[1], r[2], r[3])
assert [r[0] for r in v] == [4, 12, 20, 28, 36]
assert [r[0] for r in v if r[2]] == [12, 36]
assert all(pos(t, 6, "N") == 0 and pos(t, 12, "S") == 0 for t in (12, 36))   # both at the NORTH dock
vans = len([r for r in v if not r[2]])
assert vans == 3 and all(r[3] == "head-on" for r in v if not r[2])
assert 12 // 6 == 2 and 12 // 12 == 1 and F(12, 3) == 4          # 3 widths per 12 min -> 1 width per 4 min
assert F(40, 4) == 10 and [k for k in range(1, 11) if k % 2] == [1, 3, 5, 7, 9]
assert w(12, 6, 12) == 3 and F(12, 6) == 2 and F(12, 12) == 1
assert w(36, 6, 12) == 9 and F(36, 6) == 6 and F(36, 12) == 3
assert 5 - 2 == 3

# ---------- off-scale check for the pre-pause river picture ----------
# The only pre-pause figure is the river with two docks and two ferries at their start docks; no lengths/times are
# drawn as a ruler. The bank has no SVG. Nothing to check numerically beyond: ferries drawn AT the docks (t = 0).
print("OK: answer", ans, "(choice D), variant", vans)
