"""Verify amc_practice_amc8_counting_template:c1-222 (round table, Ann/Ben and Cal/Dee apart) + variant + every spoken number."""
from fractions import Fraction as F
from itertools import permutations, combinations

def touch(i, j, n):
    return (i - j) % n in (1, n - 1)

def prob(n):
    """n friends A B C D (+ others) in n labelled seats, all n! seatings equally likely."""
    people = "ABCD" + "EFGH"[: n - 4]
    good = tot = 0
    for p in permutations(range(n)):
        s = dict(zip(people, p))
        tot += 1
        good += (not touch(s["A"], s["B"], n)) and (not touch(s["C"], s["D"], n))
    return F(good, tot)

# --- main question ---
choices = [F(1, 6), F(1, 5), F(1, 4), F(1, 3), F(1, 2)]
correct_index = 3
ans = prob(5)
assert ans == F(1, 3) == choices[correct_index], ans
assert choices.index(ans) == 3  # choice D

# Solution 1: Ann fixed at seat 0 (spinning the table changes nothing)
n = 5
empty = [1, 2, 3, 4]
assert len(empty) == 4
touching_ann = [s for s in empty if touch(s, 0, n)]
assert touching_ann == [1, 4] and len(touching_ann) == 2           # one on each side
far = [s for s in empty if not touch(s, 0, n)]
assert far == [2, 3]                                               # the two across the table
p_ben = F(len(far), len(empty)); assert p_ben == F(2, 4) == F(1, 2)
for ben in far:  # either far seat (mirror images)
    left = [s for s in empty if s != ben]
    assert len(left) == 3
    pairs = list(combinations(left, 2)); assert len(pairs) == 3
    t = [pr for pr in pairs if touch(*pr, n)]
    assert len(t) == 1                                             # only one pair side by side
    p_cd = F(len(pairs) - len(t), len(pairs)); assert p_cd == F(2, 3)
assert p_ben * F(2, 3) == F(1, 3)

# Solution 2: Eve at the top (seat 0); seats 1..4 form a row (1 and 4 touch Eve, not each other)
assert touch(1, 0, 5) and touch(4, 0, 5) and not touch(1, 4, 5)
rows = list(permutations("ABCD")); assert len(rows) == 24 == 4 * 3 * 2 * 1
def row_touch(i, j): return abs(i - j) == 1
apart_seats = [pr for pr in combinations([1, 2, 3, 4], 2) if not row_touch(*pr)]
assert apart_seats == [(1, 3), (1, 4), (2, 4)]
# ends (1,4) -> Cal & Dee get 2,3 which touch
assert row_touch(2, 3)
good_rows = [r for r in rows if not row_touch(r.index("A"), r.index("B")) and not row_touch(r.index("C"), r.index("D"))]
assert len(good_rows) == 8 == 2 * 2 * 2
# all good rows alternate pairs: X Y X Y
pair = {"A": 0, "B": 0, "C": 1, "D": 1}
assert all(pair[r[0]] == pair[r[2]] != pair[r[1]] == pair[r[3]] for r in good_rows)
patterns = {tuple(pair[c] for c in r) for r in good_rows}
assert len(patterns) == 2
assert F(8, 24) == F(1, 3)
# and the full brute force agrees with seating Eve first
assert F(len(good_rows), len(rows)) == ans

# --- traps (as spoken) ---
assert F(1, 2) == choices[4] and p_ben == F(1, 2)                 # E: Ben rule only
assert F(1, 2) * F(1, 2) == F(1, 4) == choices[2]                  # C: 1/2 for Cal & Dee too
assert 3 == 3 and F(2, 3) == F(2, 3)                               # "only three seats left, two of three pairs work"
p_cd_touch = F(1, 3); assert 1 - F(2, 3) == p_cd_touch
assert F(1, 2) * p_cd_touch == F(1, 6) == choices[0]               # A: multiplied by the chance they DO touch
# B 1/5: Ben picks from 4 seats, not 5; the steps divide by 4 and by 3 only
assert len(empty) == 4 and (12 % F(1, 3).denominator == 0) and 12 % 5 != 0
assert choices[1] == F(1, 5) and ans != F(1, 5)

# --- variant: six friends, six chairs ---
v = prob(6)
assert v == F(2, 5), v
n = 6
empty6 = [1, 2, 3, 4, 5]
far6 = [s for s in empty6 if not touch(s, 0, n)]
assert far6 == [2, 3, 4] and F(3, 5) == F(len(far6), len(empty6))   # three of five don't touch
for ben in far6:   # 2/4 = next-but-one (mirror), 3 = straight across
    left = [s for s in empty6 if s != ben]
    assert len(left) == 4
    pairs = list(combinations(left, 2)); assert len(pairs) == 6
    assert sum(touch(*pr, n) for pr in pairs) == 2                  # exactly two touching pairs in every case
assert F(4, 6) == F(2, 3)
assert F(3, 5) * F(2, 3) == F(2, 5)
assert v not in (F(1, 3),)

# --- figure: no lengths/areas in this problem, nothing to scale. Pentagon seats at -90 + 72k degrees ---
print("answer", ans, "(choice D)  variant", v)
print("all checks passed")
