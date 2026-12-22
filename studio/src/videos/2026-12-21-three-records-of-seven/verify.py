"""Checks for 2026-12-21-three-records-of-seven (amc_practice_amc10_counting_template:c2-030)."""
from fractions import Fraction as F
from itertools import permutations, combinations, product
from math import factorial, prod


def records(order):
    best, n = 0, 0
    for h in order:
        if h > best:
            best, n = h, n + 1
    return n


def brute(n):
    cnt = [0] * (n + 1)
    for p in permutations(range(1, n + 1)):
        cnt[records(p)] += 1
    return cnt


# --- main question: brute force over all 5040 orders
c7 = brute(7)
assert sum(c7) == 5040
assert c7[3] == 1624
ans = F(c7[3], 5040)
assert ans == F(29, 90)
assert 1624 // 56 == 29 and 5040 // 56 == 90 and 1624 % 56 == 0 and 5040 % 56 == 0
choices = [F(7, 48), F(5, 16), F(29, 90), F(7, 20), F(3, 7)]
assert choices.index(ans) == 2  # correct_index = 2 (choice C)

# --- Solution 1: rank on arrival.  Person at spot m ranks among the m people in the room:
# m options, each list of ranks <-> exactly one order (bijection), 1*2*...*7 = 5040.
def ranks(order):
    return tuple(sorted(order[:m + 1]).index(order[m]) for m in range(len(order)))

all7 = list(permutations(range(1, 8)))
rank_lists = {ranks(p) for p in all7}
assert len(rank_lists) == 5040 == prod(range(1, 8))  # one-to-one
assert rank_lists == set(product(*[range(m) for m in range(1, 8)]))  # onto every rank list
# record  <=>  ranks tallest so far
for p in all7[:500]:
    r = ranks(p)
    assert all((r[m] == m) == (p[m] == max(p[:m + 1])) for m in range(7))

# miss counts for spots 2..7 are 1..6; stars on spots 1, i, j -> cross out i-1, j-1, multiply the rest
miss = [1, 2, 3, 4, 5, 6]
prods = {}
for a, b in combinations(miss, 2):
    prods[(a, b)] = prod(x for x in miss if x not in (a, b))
    assert prods[(a, b)] == 720 // (a * b)
# brute-check one cell: stars exactly on spots 1,2,3
assert sum(1 for p in all7 if [m for m in range(7) if p[m] == max(p[:m + 1])] == [0, 1, 2]) == 360 == prods[(1, 2)]
# every cell against brute force
for (a, b), v in prods.items():
    star = [0, a, b]  # 0-based spots: spot a+1 has miss count a
    assert sum(1 for p in all7 if [m for m in range(7) if p[m] == max(p[:m + 1])] == star) == v
rows = {a: [prods[(a, b)] for b in miss if b > a] for a in miss[:-1]}
assert rows[1] == [360, 240, 180, 144, 120] and sum(rows[1]) == 1044
assert rows[2] == [120, 90, 72, 60] and sum(rows[2]) == 342
assert rows[3] == [60, 48, 40] and sum(rows[3]) == 148
assert rows[4] == [36, 30] and sum(rows[4]) == 66
assert rows[5] == [24] and sum(rows[5]) == 24
assert len(prods) == 15 and 1044 + 342 + 148 + 66 + 24 == 1624
assert 3 * 4 * 5 * 6 == 360

# --- Solution 2: remove the shortest person.  c(n,k) = c(n-1,k-1) + (n-1) c(n-1,k)
c = {(1, 1): 1}
def C(n, k):
    return c.get((n, k), 0)
for n in range(2, 8):
    for k in range(1, n + 1):
        c[(n, k)] = C(n - 1, k - 1) + (n - 1) * C(n - 1, k)
for n in range(1, 8):
    assert [C(n, k) for k in range(1, n + 1)] == brute(n)[1:], n
table = {n: [C(n, k) for k in (1, 2, 3)] for n in range(1, 8)}
assert table == {1: [1, 0, 0], 2: [1, 1, 0], 3: [2, 3, 1], 4: [6, 11, 6], 5: [24, 50, 35],
                 6: [120, 274, 225], 7: [720, 1764, 1624]}
assert 274 + 6 * 225 == 274 + 1350 == 1624
assert 120 + 6 * 274 == 1764
# the shortest-person split, by brute force
first = sum(1 for p in all7 if p[0] == 1 and records(p) == 3)
later = sum(1 for p in all7 if p[0] != 1 and records(p) == 3)
assert first == 274 and later == 1350 == 6 * 225
assert all(records(p) == 1 + records(p[1:]) for p in all7 if p[0] == 1)
assert all(records(p) == records([h for h in p if h != 1]) for p in all7 if p[0] != 1)

# --- hook: two records more likely than three
assert c7[2] == 1764 > c7[3] == 1624

# --- traps
assert F(225, 720) == F(5, 16) == F(brute(6)[3], 720)            # B: six people
assert F(c7[2], 5040) == F(7, 20)                                 # D: exactly two records
assert c7[4] == 735 == 225 + 6 * 85 and brute(6)[4] == 85         # A: exactly four records
assert [brute(n)[4] for n in (4, 5, 6)] == [1, 10, 85]            # the 4-star column shown on the card
assert F(735, 5040) == F(7, 48)
assert F(3, 7) != ans

# --- variant: six people, exactly two records
c6 = brute(6)
assert c6[2] == 274
v = [prod(x for x in [1, 2, 3, 4, 5] if x != a) for a in [1, 2, 3, 4, 5]]
assert v == [120, 60, 40, 30, 24] and sum(v) == 274
assert F(274, 720) == F(137, 360)
assert table[6][1] == 274

# --- figure orders used on screen
assert records([3, 1, 5, 2, 4, 7, 6]) == 3       # question card example (stars on 3, 5, 7)
assert records([4, 2, 1, 7, 3, 6, 5]) == 2       # hook: two-star row
assert [m for m in range(7) if [2, 5, 7, 1, 6, 3, 4][m] == max([2, 5, 7, 1, 6, 3, 4][:m + 1])] == [0, 1, 2]
assert ranks((2, 3, 1)) == (0, 1, 0)
print("all checks pass: answer 29/90 (choice C); variant 137/360")

# sol2-shortest example orders
assert records([1, 4, 2, 7, 3, 6, 5]) == 3 and records([4, 2, 7, 3, 6, 5]) == 2
assert records([3, 2, 5, 1, 4, 7, 6]) == 3 and records([3, 2, 5, 4, 7, 6]) == 3
assert records([4, 2, 1, 7, 3, 6, 5]) == 2   # thumb order
print("example orders ok")
