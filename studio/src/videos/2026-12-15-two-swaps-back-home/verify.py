"""Verify every number in 2026-12-15-two-swaps-back-home (amc_practice_amc10_counting_template:c5-118).

Numbers 1..n in a row; two independent uniformly random swaps of two different places.
Expected number of numbers that end in their starting place.
Brute force over all ordered pairs of swaps (each pair equally likely).
"""
from fractions import Fraction as F
from itertools import combinations


def swaps(n):
    return list(combinations(range(n), 2))


def apply(row, s):
    r = list(row)
    i, j = s
    r[i], r[j] = r[j], r[i]
    return r


def brute(n):
    S = swaps(n)
    total = 0
    home1 = 0          # pairs where number 1 (index 0) ends home
    moved_back = 0     # pairs where the first swap moves number 1 and it still ends home
    kinds = {"same": [0, 0], "share": [0, 0], "disjoint": [0, 0]}  # [pairs, homes per pair]
    for a in S:
        for b in S:
            row = apply(apply(list(range(n)), a), b)
            fixed = sum(row[k] == k for k in range(n))
            total += fixed
            if row[0] == 0:
                home1 += 1
                if 0 in a:
                    moved_back += 1
                    assert a == b, "number 1 can only come back if the same swap repeats"
            shared = len(set(a) & set(b))
            kind = "same" if shared == 2 else "share" if shared == 1 else "disjoint"
            kinds[kind][0] += 1
            if kinds[kind][1]:
                assert kinds[kind][1] == fixed, (kind, fixed)
            kinds[kind][1] = fixed
    return len(S), F(total, len(S) ** 2), F(home1, len(S) ** 2), moved_back, kinds, total


# ---- main question: n = 6 ----
nS, E, p1, back, kinds, total = brute(6)
assert nS == 15 == 6 * 5 // 2
touch = F(5, 15)
assert touch == F(1, 3)
never = (1 - touch) ** 2
assert never == F(4, 9)
leave_back = touch * F(1, 15)
assert leave_back == F(1, 45)
assert back == 5                       # 5 of the 225 pairs: (1,j) then (1,j)
assert never + leave_back == F(21, 45) == F(7, 15) == p1
assert F(4, 9) == F(20, 45)
assert 6 * p1 == F(42, 15) == F(14, 5) == E

# solution 2: sort the 225 pairs
assert kinds["same"] == [15, 6]
assert kinds["share"] == [120, 3] and 15 * 2 * 4 == 120
assert kinds["disjoint"] == [90, 2] and 15 * 6 == 90 and 225 - 15 - 120 == 90
assert 15 * 6 == 90 and 120 * 3 == 360 and 90 * 2 == 180
assert 90 + 360 + 180 == 630 == total
assert F(630, 225) == F(14, 5)
# swaps sharing no place with a given swap: pairs from the other 4 places
assert len(list(combinations(range(4), 2))) == 6

# choices
choices = [F(32, 15), F(8, 3), F(14, 5), F(46, 15), F(10, 3)]
correct_index = 2
assert choices[correct_index] == E
assert len(set(choices)) == 5

# traps
trapA = 6 * ((1 - touch - touch) + leave_back)       # subtract the two touch chances
assert 1 - touch - touch == F(1, 3)
assert F(1, 3) + F(1, 45) == F(16, 45)
assert trapA == F(32, 15) == choices[0]
# subtracting removes "touched by both swaps" twice: 1 - 1/3 - 1/3 = 4/9 - 1/9
assert 1 - 2 * touch == never - touch * touch
trapB = 6 * never                                     # only never-touched
assert trapB == F(8, 3) == choices[1]
trapD = 6 * (never + F(1, 15))                        # forgot the 1/3
assert never + F(1, 15) == F(23, 45)
assert trapD == F(46, 15) == choices[3]
trapE = 6 * (never + touch * F(5, 15))                # home whenever 2nd swap touches it again
assert touch * F(5, 15) == F(1, 9) and never + F(1, 9) == F(5, 9)
assert trapE == F(10, 3) == choices[4]
# sanity: answer sits between "never touched" (8/3) and trap E (10/3)
assert F(8, 3) < E < F(10, 3)

# ---- variant: n = 5 ----
nS5, E5, p5, back5, kinds5, total5 = brute(5)
assert nS5 == 10 == 5 * 4 // 2
t5 = F(4, 10)
assert (1 - t5) ** 2 == F(6, 10) ** 2 == F(9, 25)
assert t5 * F(1, 10) == F(1, 25)
assert F(9, 25) + F(1, 25) == F(10, 25) == F(2, 5) == p5
assert 5 * p5 == 2 == E5
assert kinds5 == {"same": [10, 5], "share": [60, 2], "disjoint": [30, 1]}
assert 10 * 5 + 60 * 2 + 30 * 1 == 200 == total5 and F(200, 100) == 2

print("main answer:", E, "(choice C)")
print("P(number 1 home) =", p1, "; kinds:", kinds)
print("variant (1..5):", E5)
print("all checks passed")
