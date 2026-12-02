"""Verify c1-304 (amc_practice_amc8_counting_template): 10 seats round a table, committee of 4, no two neighbours."""
from itertools import combinations
from math import comb


def circle(n, k):
    return [c for c in combinations(range(1, n + 1), k)
            if all((b - a) % n not in (1, n - 1) for a, b in combinations(c, 2))]


def row(seats, k):
    seats = list(seats)
    return [c for c in combinations(seats, k) if all(b - a != 1 for a, b in zip(c, c[1:]))]


choices = [15, 25, 35, 50, 210]
good = circle(10, 4)
assert len(good) == 25 and choices[1] == 25  # correct_index 1

# Solution 1: cases on seat 1
with1 = [c for c in good if 1 in c]
without1 = [c for c in good if 1 not in c]
assert len(with1) == 10 and len(without1) == 15
assert all(2 not in c and 10 not in c for c in with1)           # seats 2 and 10 are out
assert len(row(range(3, 10), 3)) == 10 and len(range(3, 10)) == 7  # row of 7, pick 3
assert len(row(range(2, 11), 4)) == 15 and len(range(2, 11)) == 9  # row of 9, pick 4 (2 and 10 not adjacent in a row)
# gap trick: row of 7, 3 members -> 4 empty -> 5 gaps; choose 3 of 5 = leave 2 out = 5*4/2
assert 7 - 3 == 4 and 4 + 1 == 5 and comb(5, 3) == 10 == 5 * 4 // 2
# row of 9, 4 members -> 5 empty -> 6 gaps; choose 4 of 6 = leave 2 out = 6*5/2
assert 9 - 4 == 5 and 5 + 1 == 6 and comb(6, 4) == 15 == 6 * 5 // 2
assert 10 + 15 == 25

# Solution 2: leader. 6 empty seats in 4 gaps, each >= 1; 2 extras: same gap 4 ways, different gaps 6 ways
assert 10 - 4 == 6 and 6 - 4 == 2
comps = [g for g in __import__('itertools').product(range(1, 7), repeat=4) if sum(g) == 6]
assert len(comps) == 10
assert sum(1 for g in comps if max(g) == 3) == 4 and sum(1 for g in comps if max(g) == 2) == 6
led = {(seat, g) for seat in range(10) for g in comps}
assert len(led) == 10 * 10 == 100
# map (leader seat, gaps) -> committee; each committee hit exactly 4 times
from collections import Counter
cnt = Counter()
for seat, g in led:
    pos, mem = seat, [seat]
    for x in g[:3]:
        pos = (pos + x + 1) % 10
        mem.append(pos)
    cnt[tuple(sorted(m + 1 for m in mem))] += 1
assert set(cnt) == set(good) and set(cnt.values()) == {4}
assert 100 // 4 == 25

# Traps
assert len(without1) == 15                       # drop the seat-1 case
assert 10 + 10 + 15 == 35                        # seat-1 case counted twice (bank)
assert len(row(range(1, 11), 4)) == 35 == comb(7, 4)  # straight row of 10, ends not touching
assert 100 // 2 == 50                            # leader count divided by 2, not 4
assert comb(10, 4) == 210 == len(list(combinations(range(10), 4)))  # ignore rule

# Variant: 9 seats, committee of 3 -> 30
v = circle(9, 3)
assert len(v) == 30
vin = [c for c in v if 1 in c]; vout = [c for c in v if 1 not in c]
assert len(vin) == 10 and len(vout) == 20
assert len(row(range(3, 9), 2)) == 10 and len(range(3, 9)) == 6     # row of 6, pick 2
assert 6 - 2 == 4 and comb(5, 2) == 10 == 5 * 4 // 2
assert len(row(range(2, 10), 3)) == 20 and len(range(2, 10)) == 8   # row of 8, pick 3
assert 8 - 3 == 5 and comb(6, 3) == 20 == 6 * 5 * 4 // 6
assert 10 + 20 == 30
assert 30 not in choices[:1] and 30 != 25

print("all checks pass: answer 25 (B), variant 30")
