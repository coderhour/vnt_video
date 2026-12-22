"""Checks for 2026-12-22-rooks-dodge-the-x (amc_practice_amc10_mock_test_template:c2-082)."""
from itertools import permutations, product
from math import factorial

def brute(n):
    return sum(all(p[i] != i and p[i] != n - 1 - i for i in range(n)) for p in permutations(range(n)))

def polymul(a, b):
    out = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            out[i + j] += x * y
    return out

# --- main question: brute force
ANS = brute(8)
assert ANS == 4752
choices = [4032, 4736, 4752, 4864, 5040]
assert choices.index(ANS) == 2  # correct_index 2 -> C

# --- the X splits into 4 blocks: rows {i, 9-i} x cols {i, 9-i} (1-indexed)
banned = {(r, c) for r in range(1, 9) for c in range(1, 9) if c == r or c == 9 - r}
assert len(banned) == 16
blocks = [{(r, c) for r in (i, 9 - i) for c in (i, 9 - i)} for i in range(1, 5)]
assert set().union(*blocks) == banned and all(len(b) == 4 for b in blocks)
# reorder rows/cols 1,8,2,7,3,6,4,5 -> blocks lie on the diagonal
order = [1, 8, 2, 7, 3, 6, 4, 5]
pos = {v: k for k, v in enumerate(order)}
for k, b in enumerate(blocks):
    assert {(pos[r] // 2, pos[c] // 2) for r, c in b} == {(k, k)}

# --- one block: 0,1,2 rooks -> 1,4,2
def rook_counts(squares, n):
    sq = list(squares)
    r = [0] * (n + 1)
    for mask in range(1 << len(sq)):
        chosen = [sq[i] for i in range(len(sq)) if mask >> i & 1]
        if len({a for a, _ in chosen}) == len(chosen) == len({b for _, b in chosen}):
            r[len(chosen)] += 1
    return r
assert rook_counts(blocks[0], 2) == [1, 4, 2]
B = [1, 4, 2]
two = polymul(B, B)
assert two == [1, 8, 20, 16, 4]
assert two[2] == 4 * 4 + 2 + 2  # one per block, or both in one block
R = polymul(two, two)
assert R == [1, 16, 104, 352, 664, 704, 416, 128, 16]
assert R == rook_counts(banned, 8)  # direct check of r_k

terms = [(-1) ** k * R[k] * factorial(8 - k) for k in range(9)]
assert terms == [40320, -80640, 74880, -42240, 15936, -4224, 832, -128, 16]
assert sum(terms) == ANS

# --- traps
assert sum(terms[:6]) == 4032          # A: stop after k = 5
assert sum(terms[:8]) == 4736          # B: drop +16
assert sum(terms[:7]) == 4864          # D: drop -128 and +16
assert factorial(7) == 5040            # E: 7!
assert factorial(8) == 40320

# --- solution 2: colors. pair of row r = min(r, 9-r) - 1 in 0..3; same for columns.
color = lambda x: min(x, 9 - x) - 1
plans = []
for cols in product(range(4), repeat=8):     # color assigned to row r+1
    if any(cols[r] == color(r + 1) for r in range(8)):
        continue
    if all(cols.count(c) == 2 for c in range(4)):
        plans.append(cols)
assert len(plans) == 297 and 297 * 16 == ANS
def together(p):  # number of row pairs whose two rows got the same color
    return sum(p[i - 1] == p[9 - i - 1] for i in range(1, 5))
by = {}
for p in plans:
    by[together(p)] = by.get(together(p), 0) + 1
assert by == {4: 9, 2: 48, 1: 96, 0: 144}, by
assert 9 + 48 + 96 + 144 == 297
assert 6 * 2 * 4 == 48 and 4 * 3 * 8 == 96 and 9 * 16 == 144
# derangements of 4 = 9 = 3 * 3
der4 = [p for p in permutations(range(4)) if all(p[i] != i for i in range(4))]
assert len(der4) == 9
assert sum(p[0] == 1 for p in der4) == 3  # red -> blue: 3 ways to finish
# exactly-one-together: red (pair 0) stays on blue (1): the rest is forced up to swaps
one = [p for p in plans if together(p) == 1 and p[0] == p[7] == 1]
assert len(one) == 8   # only the 2^3 order choices inside the split pairs
for p in one:
    assert {p[2], p[5]} == {0, 3} and {p[3], p[4]} == {0, 2} and {p[1], p[6]} == {2, 3}
# exactly-two-together with red & blue together: they take green & orange
two_t = [p for p in plans if together(p) == 2 and p[0] == p[7] and p[1] == p[6]]
assert {(p[0], p[1]) for p in two_t} == {(2, 3), (3, 2)} and len(two_t) == 8
# none together: each pair skips exactly one other color; skip map is a derangement
for p in plans:
    if together(p) == 0:
        skips = []
        for i in range(4):
            used = {p[i], p[7 - i]}
            s = set(range(4)) - used - {i}
            assert len(s) == 1
            skips.append(s.pop())
        assert sorted(skips) == [0, 1, 2, 3]

# --- variant: 6x6, both long diagonals -> 3 blocks
V = brute(6)
three = polymul(polymul(B, B), B)
assert three == [1, 12, 54, 112, 108, 48, 8]
vterms = [(-1) ** k * three[k] * factorial(6 - k) for k in range(7)]
assert vterms == [720, -1440, 1296, -672, 216, -48, 8]
assert sum(vterms) == V == 80
# 4x4 (used as a sanity check only)
assert brute(4) == 4 == sum((-1) ** k * two[k] * factorial(4 - k) for k in range(5))
print("all checks pass: answer", ANS, "variant", V)

# --- figure examples used in the brief
EX = {1: 3, 2: 5, 3: 1, 4: 7, 5: 2, 6: 8, 7: 4, 8: 6}  # row -> column, a valid placement (not the answer)
assert sorted(EX.values()) == list(range(1, 9)) and all(c not in (r, 9 - r) for r, c in EX.items())
assert all(color(EX[r]) == color(EX[9 - r]) for r in range(1, 5))  # all four pairs together
def plan(d):  # row -> color (0 red, 1 blue, 2 green, 3 orange)
    p = tuple(d[r] for r in range(1, 9)); assert p in plans; return together(p)
R_, B_, G_, O_ = 0, 1, 2, 3
assert plan({1: G_, 8: G_, 2: O_, 7: O_, 3: R_, 6: B_, 4: B_, 5: R_}) == 2
assert plan({1: B_, 8: B_, 3: R_, 6: O_, 4: G_, 5: R_, 2: G_, 7: O_}) == 1
assert plan({1: G_, 8: O_, 2: O_, 7: G_, 3: R_, 6: B_, 4: B_, 5: R_}) == 0
print("figure examples ok")
