"""Verify amc_practice_amc10_counting_template:c2-021 (5 couples into 5 pairs, no married pair) + both
solutions, the trap totals, the hook fact, the variant (6 couples) and every spoken number."""
from math import comb
from fractions import Fraction as F


def pairings(people):
    """All ways to split a list of people into unordered pairs (brute force)."""
    if not people:
        yield []
        return
    first, rest = people[0], people[1:]
    for i, partner in enumerate(rest):
        for p in pairings(rest[:i] + rest[i + 1:]):
            yield [(first, partner)] + p


def brute(n):
    """Couples are (2k, 2k+1). Count pairings of 2n people with no couple paired."""
    people = list(range(2 * n))
    tot = good = 0
    for p in pairings(people):
        tot += 1
        good += all(a // 2 != b // 2 for a, b in p)
    return tot, good


def dfact(m):  # pairings of m people = (m-1)(m-3)...1
    r = 1
    for k in range(m - 1, 0, -2):
        r *= k
    return r


# --- main question ---
choices = [420, 540, 544, 545, 570]
correct_index = 2
tot, ans = brute(5)
assert tot == 945 and ans == 544 == choices[correct_index]

# Solution 1: total pairings, first unpaired person picks a partner
assert 9 * 7 * 5 * 3 * 1 == 945 == dfact(10)
assert [brute(k)[0] for k in (4, 3, 2, 1)] == [105, 15, 3, 1]        # 8, 6, 4, 2 people
assert 7 * 5 * 3 * 1 == 105 and 5 * 3 * 1 == 15 and 3 * 1 == 3
assert [comb(5, k) for k in range(6)] == [1, 5, 10, 10, 5, 1]
assert 5 * 4 // 2 == 10                                              # choose 2 of 5 couples
terms = [comb(5, k) * dfact(10 - 2 * k) for k in range(6)]
assert terms == [945, 525, 150, 30, 5, 1]
running = []
s = 0
for k, t in enumerate(terms):
    s += t if k % 2 == 0 else -t
    running.append(s)
assert running == [945, 420, 570, 540, 545, 544]
# every wrong choice is a stop on the running total
assert sorted(running[1:5]) == sorted([420, 570, 540, 545])
# why add back / take away: a pairing with exactly j couples together is counted
# sum_k (-1)^k C(j,k) times; after the k=1 step it is counted 1-j, after k=2 1-j+C(j,2)...
assert 1 - 2 == -1 and 1 - 2 + 1 == 0          # 2 couples: taken away twice, add back once -> 0
assert 1 - 3 + 3 == 1                           # 3 couples: taken away 3x, added back 3x -> still counted
assert comb(3, 2) == 3


# Solution 2: fake-couple recursion a(n) = 2(n-1)(a(n-1)+a(n-2))
a = {1: 0, 2: 2}
for n in range(3, 7):
    a[n] = 2 * (n - 1) * (a[n - 1] + a[n - 2])
for n in range(1, 6):
    assert a[n] == brute(n)[1], n
assert a == {1: 0, 2: 2, 3: 8, 4: 60, 5: 544, 6: 6040}
assert 4 * (2 + 0) == 8 and 6 * (8 + 2) == 60 and 8 * (60 + 8) == 544
# case split check for n = 5 directly: Mia (0) with Ken (2); Max (1), Kim (3) left
case1 = case2 = 0
for p in pairings(list(range(10))):
    if (0, 2) not in p or not all(x // 2 != y // 2 for x, y in p):
        continue
    if (1, 3) in p:
        case1 += 1
    else:
        case2 += 1
assert case1 == a[3] == 8 and case2 == a[4] == 60
assert 8 * (case1 + case2) == 544    # Mia's 8 choices, all symmetric

# hook: more often than not, every couple is split
assert F(544, 945) > F(1, 2)

# --- variant: six couples ---
tot6, ans6 = brute(6)
assert tot6 == 10395 == 11 * 9 * 7 * 5 * 3 * 1 and ans6 == 6040
assert 10 * (544 + 60) == 6040
t6 = [comb(6, k) * dfact(12 - 2 * k) for k in range(7)]
assert t6 == [10395, 6 * 945, 15 * 105, 20 * 15, 15 * 3, 6 * 1, 1]
assert 10395 - 5670 + 1575 - 300 + 45 - 6 + 1 == 6040
assert [comb(6, k) for k in range(7)] == [1, 6, 15, 20, 15, 6, 1]

print("all checks pass: answer 544 (choice C), variant 6040")
