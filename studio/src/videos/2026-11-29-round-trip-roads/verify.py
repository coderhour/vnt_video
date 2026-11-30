"""Verify 2026-11-29-round-trip-roads (amc_practice_amc8_counting_template:c1-474).

Map: 3 roads A-B, 2 roads B-C, 1 road A-C. Hana goes A -> C, then C -> A.
Each trip visits no town twice; no road is used twice in the whole journey.
"""
from itertools import product

CHOICES = [18, 24, 36, 42, 49]
CORRECT_INDEX = 1


def roads(nab, nbc, nac):
    r = [("AB", i) for i in range(nab)] + [("BC", i) for i in range(nbc)] + [("AC", i) for i in range(nac)]
    return r


def trips(nab, nbc, nac, start, end):
    """All simple paths start->end as tuples of roads (towns never repeat)."""
    rs = roads(nab, nbc, nac)
    out = []

    def ends(road):
        return set(road[0])

    def go(town, seen, path):
        if town == end:
            out.append(tuple(path))
            return
        for r in rs:
            if town in ends(r):
                (other,) = ends(r) - {town}
                if other not in seen:
                    go(other, seen | {other}, path + [r])

    go(start, {start}, [])
    return out


def journeys(nab, nbc, nac, no_repeat=True):
    out_trips = trips(nab, nbc, nac, "A", "C")
    back_trips = trips(nab, nbc, nac, "C", "A")
    n = 0
    for o, b in product(out_trips, back_trips):
        if no_repeat and set(o) & set(b):
            continue
        n += 1
    return n, out_trips, back_trips


# ---- main question ----
ans, outs, backs = journeys(3, 2, 1)
assert ans == 24 == CHOICES[CORRECT_INDEX]
assert len(outs) == 7 == len(backs)          # one direct + three times two through B
assert 3 * 2 == 6 and 1 + 6 == 7

# Solution 1: four cases (out, back)
direct = [t for t in outs if len(t) == 1]
viaB = [t for t in outs if len(t) == 2]
assert len(direct) == 1 and len(viaB) == 6


def count(os, bs):
    return sum(1 for o in os for b in bs if not set(o) & set(b))


direct_b = [t for t in backs if len(t) == 1]
viaB_b = [t for t in backs if len(t) == 2]
c_dd = count(direct, direct_b)
c_dB = count(direct, viaB_b)
c_Bd = count(viaB, direct_b)
c_BB = count(viaB, viaB_b)
assert c_dd == 0                 # the one direct road can't be used twice
assert c_dB == 1 * 6 == 6        # direct out, through B back
assert c_Bd == 6 * 1 == 6        # through B out, direct back
assert c_BB == 12 == 6 * (2 * 1)  # back: 2 unused A-B roads, 1 unused B-C road
assert c_dd + c_dB + c_Bd + c_BB == 24
assert 6 + 6 + 12 == 24

# Solution 2: loops. Triangle loops (use the direct road): 3 A-B x 2 B-C = 6 shapes, 2 directions each.
assert 3 * 2 == 6 and 6 * 2 == 12 and c_dB + c_Bd == 12
# There-and-back-through-B loops: A-B road out and back differ: 3 x 2 = 6; B-C: 2 x 1 = 2; 6 x 2 = 12.
assert 3 * 2 * 2 * 1 == 12 == c_BB
assert 12 + 12 == 24

# ---- traps (as spoken) ----
# 49: seven ways out times seven ways back, roads allowed to repeat.
assert journeys(3, 2, 1, no_repeat=False)[0] == 49 == 7 * 7
# 42: only rule out coming back the exact same way: seven out, six back.
same_way = sum(1 for o in outs for b in backs if set(o) == set(b))
assert same_way == 7 and 49 - 7 == 42 == 7 * 6
# 36: forget the direct road and let roads repeat: six times six.
assert len(viaB) * len(viaB_b) == 36 == 6 * 6
# 18: forget one of the mixed cases: 12 + 6.
assert c_BB + c_dB == 18 == 12 + 6
# every wrong choice accounted for
assert sorted([18, 36, 42, 49]) == sorted(c for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)

# ---- variant: 2 roads A-B, 3 roads B-C, 2 roads A-C ----
v, vo, vb = journeys(2, 3, 2)
assert v == 38
assert len([t for t in vo if len(t) == 1]) == 2 and len([t for t in vo if len(t) == 2]) == 6 == 2 * 3
vd = [t for t in vo if len(t) == 1]; vB = [t for t in vo if len(t) == 2]
vdb = [t for t in vb if len(t) == 1]; vBb = [t for t in vb if len(t) == 2]
assert count(vd, vdb) == 2 == 2 * 1      # both direct: two different direct roads
assert count(vd, vBb) == 12 == 2 * 6
assert count(vB, vdb) == 12 == 6 * 2
assert count(vB, vBb) == 12 == 6 * (1 * 2)
assert 2 + 12 + 12 + 12 == 38
assert 38 not in CHOICES

print("all checks pass: answer 24, variant 38")
