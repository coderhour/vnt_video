"""verify.py for 2026-12-14-two-seat-rules (amc_practice_amc8_counting_template:c1-199).

Six friends in a row: Ann and Bo must be next to each other, Cal and Dee must NOT be.
The other two friends are called Dagny and Hollis in the video. Variant: Pim joins (seven friends).
"""
from itertools import permutations
from math import factorial as f

CHOICES = [96, 120, 144, 192, 240]
CORRECT_INDEX = 2


def adj(p, x, y):
    return abs(p.index(x) - p.index(y)) == 1


def count(people, both_glued=False, ab_only=False):
    n = 0
    for p in permutations(people):
        ab = adj(p, "A", "B")
        cd = adj(p, "C", "D")
        if both_glued:
            n += ab and cd
        elif ab_only:
            n += ab
        else:
            n += ab and not cd
    return n


SIX = ["A", "B", "C", "D", "Dagny", "Hollis"]
SEVEN = SIX + ["Pim"]

ans = count(SIX)
assert ans == 144 == CHOICES[CORRECT_INDEX], ans

# --- Solution 1: slide the Ann-Bo pair through its 5 spots (chairs 1..6) ---
spots = [(i, i + 1) for i in range(1, 6)]
assert len(spots) == 5
good_by_spot = []
for s in spots:
    free = [c for c in range(1, 7) if c not in s]
    ordered = len(free) * (len(free) - 1)          # Cal then Dee: 4 * 3 = 12
    assert ordered == 4 * 3 == 12
    touching = sum(1 for a in free for b in free if b == a + 1)
    bad = touching * 2
    good_by_spot.append(ordered - bad)
    if s in [(1, 2), (5, 6)]:
        assert touching == 3 and bad == 6 and ordered - bad == 6
    else:
        assert touching == 2 and bad == 4 and ordered - bad == 8
assert good_by_spot == [6, 8, 8, 8, 6]
assert sum(good_by_spot) == 6 + 6 + 8 + 8 + 8 == 36
assert 36 * 2 * 2 == 36 * 4 == 144
# brute force the per-spot claims: Ann-Bo in chairs (s) in either order, Dagny/Hollis anywhere
for s, g in zip(spots, good_by_spot):
    n = 0
    for p in permutations(SIX):
        seat = {name: i + 1 for i, name in enumerate(p)}
        if {seat["A"], seat["B"]} == set(s) and not adj(p, "C", "D"):
            n += 1
    assert n == g * 2 * 2, (s, n, g)

# --- Solution 2: glue, then subtract ---
assert f(5) == 5 * 4 * 3 * 2 * 1 == 120
assert 120 * 2 == 240 == count(SIX, ab_only=True)
assert f(4) == 4 * 3 * 2 * 1 == 24
assert 24 * 2 * 2 == 24 * 4 == 96 == count(SIX, both_glued=True)
assert 240 - 96 == 144

# --- Traps (as spoken) ---
assert CHOICES[4] == 240           # E: ignores the Cal-Dee rule
assert CHOICES[0] == 96            # A: the both-together case (the part thrown away)
# D (what you'd get if): forgetting Cal and Dee can swap -> remove only 24*2 = 48
assert 24 * 2 == 48 and 240 - 48 == 192 == CHOICES[3]
# B (what you'd get if): forget the Ann-Bo flip AND the Cal-Dee rule -> 5! = 120
assert f(5) == 120 == CHOICES[1]
# hook: Bo counts 240 seatings (true count with Ann-Bo together, ignoring rule 2)
assert count(SIX, ab_only=True) == 240

# --- Variant: seven friends, same rules ---
v = count(SEVEN)
assert f(6) == 720 and 720 * 2 == 1440 == count(SEVEN, ab_only=True)
assert f(5) == 120 and 120 * 4 == 480 == count(SEVEN, both_glued=True)
assert 1440 - 480 == 960 == v
assert v not in CHOICES

# off-scale check: no lengths in this figure (a row of six equal chairs), nothing to measure.
print("all checks pass: answer", ans, "variant", v)
