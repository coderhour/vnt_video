"""Verify 2026-11-17-run-rest-race (amc_practice_amc8_arithmetic_template:c2-160).

Ann runs 300 m/min for 3 min, rests 2 min, repeats. Ben jogs 200 m/min. Same start,
same direction. Passes in the first 15 minutes (start not counted)? Bank: choice D = 5.
"""
from fractions import Fraction as F

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 3


def ann_pos(t, speed, run, rest):
    cyc = run + rest
    k, r = divmod(t, cyc)
    return speed * (k * run + min(r, run))


def passes(a_speed, run, rest, b_speed, T, steps_per_min=1200):
    """Brute force on a fine grid (exact Fractions): count sign changes of the gap."""
    n = T * steps_per_min
    sign_prev, count, times = 0, 0, []
    for i in range(1, n + 1):
        t = F(i, steps_per_min)
        g = ann_pos(t, a_speed, run, rest) - b_speed * t
        s = (g > 0) - (g < 0)
        if s == 0:  # a passing moment lands on the grid; the sign change is counted next step
            continue
        if sign_prev != 0 and s != sign_prev:
            count += 1
            times.append(t)
        sign_prev = s
    return count, times


# ---- main question
cnt, times = passes(300, 3, 2, 200, 15)
assert cnt == 5 and CHOICES[CORRECT_INDEX] == 5, cnt
print("answer:", cnt, "passes at (approx, grid) minutes", [float(t) for t in times])

# exact pass times by the gap: 4.5, 6, 9, 12, 13.5
exact = []
for t2 in range(1, 15 * 2):  # check half-minute marks
    t = F(t2, 2)
    if ann_pos(t, 300, 3, 2) == 200 * t:
        exact.append(t)
assert exact == [F(9, 2), 6, 9, 12, F(27, 2)], exact
print("exact pass times:", [float(t) for t in exact])

# Solution 1: checkpoint table
table = [(m, ann_pos(F(m), 300, 3, 2), 200 * m) for m in (0, 3, 5, 8, 10, 13, 15)]
assert table == [(0, 0, 0), (3, 900, 600), (5, 900, 1000), (8, 1800, 1600),
                 (10, 1800, 2000), (13, 2700, 2600), (15, 2700, 3000)], table
leaders = ["Ann" if a > b else "Ben" for m, a, b in table[1:]]
assert leaders == ["Ann", "Ben", "Ann", "Ben", "Ann", "Ben"]
changes = sum(leaders[i] != leaders[i + 1] for i in range(5))
assert changes == 5
# within each stretch the gap is monotone (relative speed never 0): +100 running, -200 resting
assert 300 - 200 == 100 and 0 - 200 == -200
print("table:", table, "leaders:", leaders)

# Solution 2: gap chain
run_gain, rest_loss = (300 - 200) * 3, 200 * 2
assert (run_gain, rest_loss) == (300, 400)
gap, chain = 0, [0]
for step in ["run", "rest"] * 3:
    gap += run_gain if step == "run" else -rest_loss
    chain.append(gap)
assert chain == [0, 300, -100, 200, -200, 100, -300], chain
flips = sum((chain[i] > 0) != (chain[i + 1] > 0) for i in range(1, 6))
assert flips == 5 == cnt
print("gap chain:", chain, "flips:", flips)

# ---- traps (what you'd get if ...)
ann_passes = [t for t in exact if ann_pos(t, 300, 3, 2) and (t % 5) < 3]   # Ann running -> she passes Ben
ben_passes = [t for t in exact if (t % 5) >= 3]                             # Ann resting -> Ben passes her
assert len(ann_passes) == 2 and len(ben_passes) == 3          # choice A = 2, choice B = 3
assert [t for t in ann_passes] == [6, 12]                     # in her 2nd and 3rd runs (runs 5-8, 10-13)
assert all(5 <= t < 8 or 10 <= t < 13 for t in ann_passes)
assert all(3 <= t % 5 < 5 for t in ben_passes) and len({t // 5 for t in ben_passes}) == 3  # once per rest
assert len([t for t in exact if t <= 13]) == 4                # choice C = 4: stop at minute 13
assert 2 * 3 == 6 and cnt + 1 == 6                            # choice E = 6: two per 5 min x 3, or count the start
assert len([t for t in exact if t < 5]) == 1                  # first 5 minutes: only one pass
print("traps: A", len(ann_passes), "B", len(ben_passes), "C 4 (stop at 13)", "E 6")

# ---- variant: Ann 400 m/min for 2 min, rests 2 min; Ben 250 m/min; first 12 minutes
vcnt, vtimes = passes(400, 2, 2, 250, 12)
assert vcnt == 3, vcnt
vrun, vrest = (400 - 250) * 2, 250 * 2
assert (vrun, vrest) == (300, 500)
g, vchain = 0, []
for step in ["run", "rest"] * 3:
    g += vrun if step == "run" else -vrest
    vchain.append(g)
assert vchain == [300, -200, 100, -400, -100, -600], vchain
assert sum((vchain[i] > 0) != (vchain[i + 1] > 0) for i in range(5)) == 3
vtable = [(m, ann_pos(F(m), 400, 2, 2), 250 * m) for m in (2, 4, 6, 8, 10, 12)]
assert vtable == [(2, 800, 500), (4, 800, 1000), (6, 1600, 1500), (8, 1600, 2000),
                  (10, 2400, 2500), (12, 2400, 3000)], vtable
print("variant:", vcnt, "passes, gap chain", vchain, "times", [float(t) for t in vtimes])
print("ALL OK")
