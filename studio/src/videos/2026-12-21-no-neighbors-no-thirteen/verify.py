"""Verification for amc_practice_amc10_counting_template:c2-062.
Subsets of {1..12}: no two consecutive integers, no two numbers summing to 13."""
from itertools import combinations
from math import comb


def ok(s, n, total):
    s = set(s)
    return all(not (a + 1 in s) and not (total - a in s and total - a != a) for a in s)


def brute(n, total, rule_consec=True, rule_sum=True):
    c = 0
    nums = range(1, n + 1)
    for k in range(n + 1):
        for s in combinations(nums, k):
            ss = set(s)
            if rule_consec and any(a + 1 in ss for a in ss):
                continue
            if rule_sum and any(total - a in ss and total - a != a for a in ss):
                continue
            c += 1
    return c


# --- main answer
ans = brute(12, 13)
assert ans == 239
choices = [99, 238, 239, 377, 729]
assert choices.index(ans) == 2  # correct_index = 2

# --- traps
assert brute(12, 13) - 1 == 238                    # forgot the empty set
assert brute(12, 13, rule_sum=False) == 377         # only the neighbor rule
assert brute(12, 13, rule_consec=False) == 729 == 3 ** 6  # only the sum-13 rule
assert brute(10, 11) == 99                           # one column short (5-rung ladder)
# hook: "no neighbors" alone is stricter than "no sum 13" alone
assert 377 < 729

# --- the ladder: top row 1..6, bottom row 12..7; column i = (i, 13-i)
top = list(range(1, 7))
bot = [13 - i for i in top]
assert bot == [12, 11, 10, 9, 8, 7]
assert all(t + b == 13 for t, b in zip(top, bot))
# every consecutive pair is either side-by-side in a row or the column {6,7}
pos = {}
for i, t in enumerate(top):
    pos[t] = (0, i)
for i, b in enumerate(bot):
    pos[b] = (1, i)
for a in range(1, 12):
    (r1, c1), (r2, c2) = pos[a], pos[a + 1]
    assert (r1 == r2 and abs(c1 - c2) == 1) or (c1 == c2), a
    if c1 == c2:
        assert {a, a + 1} == {6, 7}
# so a good subset = cells of a 2x6 ladder, no two touching (side or above/below)


def ladder_bruteforce(n):
    cells = [(r, c) for r in range(2) for c in range(n)]
    cnt = 0
    for mask in range(1 << len(cells)):
        ch = [cells[i] for i in range(len(cells)) if mask >> i & 1]
        st = set(ch)
        bad = any(((r, c + 1) in st) or ((1 - r, c) in st) for r, c in ch)
        cnt += not bad
    return cnt


assert ladder_bruteforce(6) == 239

# --- Solution 1: column by column, ending in Top / Bottom / Nothing
T, B, N = 1, 1, 1
table = [(T, B, N, T + B + N)]
for _ in range(5):
    T, B, N = B + N, T + N, T + B + N
    table.append((T, B, N, T + B + N))
assert table == [(1, 1, 1, 3), (2, 2, 3, 7), (5, 5, 7, 17), (12, 12, 17, 41),
                 (29, 29, 41, 99), (70, 70, 99, 239)]
assert [ladder_bruteforce(n) for n in range(1, 7)] == [3, 7, 17, 41, 99, 239]
# shortcut pattern: twice the last plus the one before
seq = [3, 7, 17, 41, 99, 239]
assert all(seq[i] == 2 * seq[i - 1] + seq[i - 2] for i in range(2, 6))
# the "Nothing" count equals the previous total
assert all(table[i][2] == table[i - 1][3] for i in range(1, 6))

# --- Solution 2: blocks of touching columns, each block zigzags 2 ways
# number of column-sets with r blocks among 6 columns = C(7, 2r) (pick 2r of the 7 gaps)
def runs(cols):
    cols = sorted(cols)
    return sum(1 for i, c in enumerate(cols) if i == 0 or cols[i - 1] != c - 1)


by_r = {}
for k in range(7):
    for s in combinations(range(6), k):
        by_r[runs(s)] = by_r.get(runs(s), 0) + 1
assert by_r == {0: 1, 1: 21, 2: 35, 3: 7}
assert [comb(7, 2 * r) for r in range(4)] == [1, 21, 35, 7]
assert 6 + 5 + 4 + 3 + 2 + 1 == 21
assert sum(2 ** r * v for r, v in by_r.items()) == 1 + 42 + 140 + 56 == 239
# each block has exactly 2 fillings (zigzag), checked by brute force on blocks of length 1..6
for L in range(1, 7):
    cnt = 0
    for rows in range(1 << L):
        rr = [(rows >> i) & 1 for i in range(L)]
        cnt += all(rr[i] != rr[i + 1] for i in range(L - 1))
    assert cnt == 2
# 3 blocks need at least 5 columns, so 3 blocks = leave out one of the 7 gaps
# also: the 2-block count 35 by brute force listing
assert sum(1 for s in combinations(range(7), 4)) == 35

# --- Variant: {1..8}, no two consecutive, no two summing to 9 -> 2x4 ladder
v = brute(8, 9)
assert v == 41 == ladder_bruteforce(4)
# blocks check for the variant: 5 gaps
assert sum(2 ** r * comb(5, 2 * r) for r in range(3)) == 1 + 20 + 20 == 41
# table check for the variant: 3, 7, 17, 41
assert seq[:4] == [3, 7, 17, 41]
print("all checks pass:", ans, "variant", v)
