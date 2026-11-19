"""Verify 2026-11-18-ants-on-stick (amc_practice_amc8_arithmetic_template:c2-156).

Exact event simulation of real (bouncing) ants with Fractions, plus the ghost (pass-through) count.
"""
import json
import random
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

L = 100


def simulate(pos, dirs, length=L):
    """Real ants: each meeting reverses both. Ants keep their order. Returns list of
    (time, place, left_ant_start, right_ant_start) in time order."""
    ants = [[F(p), d, i] for i, (p, d) in enumerate(zip(pos, dirs))]  # [x, dir, id]
    meets = []
    t = F(0)
    while True:
        ants = [a for a in ants if 0 < a[0] < length]
        ants.sort(key=lambda a: a[2])  # order on the stick never changes
        xs = [a[0] for a in ants]
        assert xs == sorted(xs), "ants passed each other"
        gaps = [(b[0] - a[0]) / 2 for a, b in zip(ants, ants[1:]) if a[1] == 1 and b[1] == -1]
        # time until next ant falls off doesn't matter: falling never creates a meeting
        if not gaps:
            return meets
        dt = min(gaps)
        for a in ants:
            a[0] += a[1] * dt
        t += dt
        for a, b in zip(ants, ants[1:]):
            if a[0] == b[0] and a[1] == 1 and b[1] == -1:
                a[1], b[1] = -1, 1
                meets.append((t, a[0], pos[a[2]], pos[b[2]]))


def ghosts(pos, dirs):
    """Pass-through count: each right-walker crosses every left-walker that starts to its right."""
    return sum(1 for (p, d), (q, e) in combinations(sorted(zip(pos, dirs)), 2) if d == 1 and e == -1)


# --- the question ---------------------------------------------------------
POS = [10, 25, 40, 60, 75, 90]
DIRS = [1, -1, 1, 1, -1, -1]
q = json.load(open(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json")))
qq = next(x for x in (q["questions"] if isinstance(q, dict) else q) if x["id"] == "c2-156")
choices = [int(c.strip("\\()")) for c in qq["choices"]]

meets = simulate(POS, DIRS)
for m in meets:
    print(f"t={float(m[0]):5.1f}s  at {float(m[1]):5.1f} cm  ants from {m[2]} and {m[3]}")
ans = len(meets)
assert ans == 7 and choices[qq["correct_index"]] == 7, (ans, choices)

# --- solution 1: the replay as narrated --------------------------------------
pairs = [(m[2], m[3]) for m in meets]
assert pairs == [(10, 25), (60, 75), (75, 90), (40, 60), (60, 75), (25, 40), (40, 60)], pairs
assert meets[0][0] == meets[1][0]                 # bumps one and two at the same moment
assert 25 - 10 == 75 - 60 == 15                   # both pairs fifteen apart
assert meets[0][1] == F(35, 2) == F(10 + 25, 2)   # halfway, at seventeen and a half
assert len(set(m[0] for m in meets)) == 6 and all(meets[i][0] < meets[i + 1][0] for i in range(1, 6))
# per-ant tallies, left to right: 1, 2, 3, 4, 3, 1  (sum 14, halve -> 7)
tally = {p: sum(p in (m[2], m[3]) for m in meets) for p in POS}
assert [tally[p] for p in POS] == [1, 2, 3, 4, 3, 1], tally
assert sum(tally.values()) == 14 and 14 // 2 == ans

def state_at(pos, dirs, T):
    """Positions/directions of real ants at time T (just after any meeting at T)."""
    ants = [[F(p), d, p] for p, d in zip(pos, dirs)]
    t = F(0)
    for (tm, x, a, b) in simulate(pos, dirs) + [(F(T), None, None, None)]:
        if tm > T:
            tm = F(T)
        for an in ants:
            an[0] += an[1] * (tm - t)
        t = tm
        if a is not None and tm <= T:
            for an in ants:
                if an[2] in (a, b):
                    an[1] = -an[1]
        if tm == T:
            break
    return {an[2]: (an[0], an[1]) for an in ants if 0 < an[0] < L}

st = state_at(POS, DIRS, 40)
assert st == {25: (35, -1), 40: (50, -1), 60: (50, 1), 75: (80, 1)}, st  # 10 and 90 have fallen off
# after bump seven: ants from 25 and 40 walk left, 60 and 75 walk right -> nobody faces anybody

# --- solution 2: ghosts ------------------------------------------------------
assert ghosts(POS, DIRS) == 7
per_right = {p: sum(1 for q2, e in zip(POS, DIRS) if e == -1 and q2 > p) for p, d in zip(POS, DIRS) if d == 1}
assert per_right == {10: 3, 40: 2, 60: 2}
per_left = {p: sum(1 for q2, e in zip(POS, DIRS) if e == 1 and q2 < p) for p, d in zip(POS, DIRS) if d == -1}
assert per_left == {25: 1, 75: 3, 90: 3}  # check from the other side, 1 + 3 + 3
# ghost trick == real bouncing on random configurations
rng = random.Random(1)
for _ in range(3000):
    n = rng.randint(1, 8)
    ps = sorted(rng.sample(range(1, L), n))
    ds = [rng.choice([1, -1]) for _ in ps]
    assert len(simulate(ps, ds)) == ghosts(ps, ds)

# --- traps -------------------------------------------------------------------
right_start = [p for p, d in zip(POS, DIRS) if d == 1]
left_start = [p for p, d in zip(POS, DIRS) if d == -1]
# A: count the two bumps at the same moment (t = 7.5 s) as one -> 6 distinct moments
assert len(set(m[0] for m in meets)) == 6 == choices[0]
# C: add the tallies of the three ants that START walking right (40-60 bumps counted twice)
assert sum(1 for m in meets if (m[2], m[3]) == (40, 60)) == 2
assert [tally[p] for p in right_start] == [1, 3, 4] and sum(tally[p] for p in right_start) == 8 == choices[2]  # C
assert 3 * 3 == 9 == choices[3]                                   # D: every right-walker with every left-walker
assert ghosts([25, 40], [-1, 1]) == ghosts([25, 60], [-1, 1]) == 0  # ghost 25 (left) starts left of 40/60 (right): walk apart
assert 5 + 4 + 3 + 2 + 1 == len(list(combinations(POS, 2))) == 15 == choices[4]  # E: every pair once

# --- variant -----------------------------------------------------------------
VD = [-1, 1, -1, 1, 1, -1]  # right: 25, 60, 75; left: 10, 40, 90
v = simulate(POS, VD)
vg = {p: sum(1 for q2, e in zip(POS, VD) if e == -1 and q2 > p) for p, d in zip(POS, VD) if d == 1}
assert vg == {25: 2, 60: 1, 75: 1}
assert len(v) == ghosts(POS, VD) == 2 + 1 + 1 == 4
assert not any(10 in (m[2], m[3]) for m in v)  # the ant from ten walks off and meets no one
print("variant meetings:", [(m[2], m[3]) for m in v])
print("OK: answer 7 (choice B); traps 6, 8, 9, 15 reproduced; variant 4")
