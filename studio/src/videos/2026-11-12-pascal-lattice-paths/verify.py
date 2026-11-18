"""Verify every number in the AMC 10 Core Formula video "Pascal's rule + lattice paths" and its short.
Run: python3 verify.py

Example sources:
  Example 1: bank amc_practice_amc10_counting_template:c1-294 (d1, answer 9), asked as two parts (all paths 35, then
             paths using the step (2,1)->(2,2): 9); its choices are not shown (Example 1 has none).
  Example 2: bank amc_practice_amc10_mixed_template:c1-464 (d2, answer 15). Choice 56 replaced by 360 (the "in order" trap);
             choices shown: 5, 15, 20, 126, 360.
  Example 3: own, scaled up from bank amc_practice_amc10_mock_test_template:c1-852 (3 red + 3 black, answer 1/4) to
             4 red + 4 black: answer 1/5. Own choices: 1/14, 1/5, 2/5, 1/2, 4/5.
  Pro tip: row sums of Pascal's triangle (row 7 -> 128, as in bank amc_practice_amc10_counting_template:c1-543).
"""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb, factorial


def words(a, b):
    """Every path from (0,0) to (a,b) as an R/U word (brute force: pick which steps are U)."""
    out = []
    for ups in combinations(range(a + b), b):
        out.append("".join("U" if i in ups else "R" for i in range(a + b)))
    return out


def corners(w):
    x = y = 0
    pts = [(0, 0)]
    for s in w:
        x, y = (x + 1, y) if s == "R" else (x, y + 1)
        pts.append((x, y))
    return pts


def all_walks(a, b):
    """Independent brute force: every sequence of a+b moves from {R, U}, kept if it ends at (a, b)."""
    from itertools import product
    return ["".join(p) for p in product("RU", repeat=a + b) if p.count("R") == a]


def table(a, b, allowed=lambda x, y: True):
    """Corner numbers by Pascal's rule: left + below, 0 on a forbidden corner, 1 at A."""
    T = {}
    for y in range(b + 1):
        for x in range(a + 1):
            if not allowed(x, y):
                T[x, y] = 0
            elif x == 0 and y == 0:
                T[x, y] = 1
            else:
                T[x, y] = T.get((x - 1, y), 0) + T.get((x, y - 1), 0)
    return T


# --- Recap line: 5 choose 2 = 5*4/2 = 10 (order, then divide) ---
assert 5 * 4 == 20 and F(20, 2) == 10 == comb(5, 2)

# --- Path formula: a across, b up -> C(a+b, a) = C(a+b, b) paths, brute force two ways ---
for a in range(0, 7):
    for b in range(0, 7):
        n = len(all_walks(a, b))
        assert n == len(words(a, b)) == comb(a + b, a) == comb(a + b, b)
        assert sorted(all_walks(a, b)) == sorted(words(a, b))
# says/proof grid: 3 across, 2 up, 5 steps, 10 paths; the sample path R U R R U
W = words(3, 2)
assert len(W) == 10 == comb(5, 2) and "RURRU" in W
assert all(w.count("R") == 3 and w.count("U") == 2 and len(w) == 5 for w in W)
assert corners("RURRU")[-1] == (3, 2)
TEN = ["UURRR", "URURR", "URRUR", "URRRU", "RUURR", "RURUR", "RURRU", "RRUUR", "RRURU", "RRRUU"]  # brief.md order
assert sorted(TEN) == sorted(W) and len(set(TEN)) == 10
# proof: choose the 2 up steps: 5 * 4 / 2 = 10; or the 3 right steps: 5*4*3/(3*2*1) = 10
assert F(5 * 4, 2) == 10 and F(5 * 4 * 3, 6) == 10

# --- Pascal's rule: C(n,k) = C(n-1,k-1) + C(n-1,k) for 1 <= k <= n-1; edges are 1 ---
for n in range(1, 40):
    assert comb(n, 0) == comb(n, n) == 1
    for k in range(1, n):
        assert comb(n, k) == comb(n - 1, k - 1) + comb(n - 1, k)
# check line: 5 choose 2 = 4 choose 1 + 4 choose 2 = 4 + 6 = 10
assert comb(4, 1) == 4 and comb(4, 2) == 6 and 4 + 6 == 10 == comb(5, 2)

# --- Proof of Pascal's rule on the grid: corner (3,2): from the left (2,2) 6 paths, from below (3,1) 4 paths ---
lastR = [w for w in W if w[-1] == "R"]   # came from the left, from (2,2)
lastU = [w for w in W if w[-1] == "U"]   # came from below, from (3,1)
assert len(lastR) == 6 == comb(4, 2) and len(lastU) == 4 == comb(4, 1)
assert sorted(w[:-1] for w in lastR) == sorted(words(2, 2))
assert sorted(w[:-1] for w in lastU) == sorted(words(3, 1))
assert len(lastR) + len(lastU) == 10 and not set(lastR) & set(lastU)
# corner rule in general (brute force): paths(x,y) = paths(x-1,y) + paths(x,y-1)
for a in range(1, 7):
    for b in range(1, 7):
        assert len(words(a, b)) == len(words(a - 1, b)) + len(words(a, b - 1))

# --- Hook + proof table: 5 x 5 blocks grid (6 x 6 corners), corner (x, y) holds C(x+y, x) ---
T = table(5, 5)
for (x, y), v in T.items():
    assert v == comb(x + y, x)
assert T[1, 1] == 2 and T[5, 5] == 252
# only corners with x + y <= 5 are numbered on screen: 21 of them, largest 10 at (2,3) and (3,2)
shown = {k: v for k, v in T.items() if sum(k) <= 5}
assert len(shown) == 21 and max(shown.values()) == 10 and shown[2, 3] == shown[3, 2] == 10
# tilt: corner (x, y) -> triangle row x + y, position x. Rows 0..5 are complete inside the grid.
for r in range(0, 6):
    row = [T[x, r - x] for x in range(r + 1)]
    assert row == [comb(r, i) for i in range(r + 1)]
assert [T[x, 4 - x] for x in range(5)] == [1, 4, 6, 4, 1]
assert [T[x, 5 - x] for x in range(6)] == [1, 5, 10, 10, 5, 1]
# proof narration numbers: bottom row and left column all 1; 1 + 1 = 2; next 1 + 2 = 3, 3 + 3 = 6
assert all(T[x, 0] == 1 for x in range(6)) and all(T[0, y] == 1 for y in range(6))
assert T[1, 1] == T[0, 1] + T[1, 0] == 2
assert T[2, 1] == T[1, 1] + T[2, 0] == 3 and T[2, 2] == T[1, 2] + T[2, 1] == 6
# tilted: 6 sits under 3 and 3 (row 4 = 1 4 6 4 1 under row 3 = 1 3 3 1)
assert T[2, 2] == T[1, 2] + T[2, 1] and T[1, 2] == 3 and T[2, 1] == 3

# --- Example 1 (bank c1-294): 4 across, 3 up; all paths 35; paths using the up step (2,1)->(2,2): 9 ---
E1 = words(4, 3)
assert len(E1) == 35 == comb(7, 3) and 7 * 6 * 5 == 210 and F(210, 6) == 35 and 3 * 2 * 1 == 6
def uses_step(w, p, q):
    c = corners(w)
    return any(c[i] == p and c[i + 1] == q for i in range(len(c) - 1))
use = [w for w in E1 if uses_step(w, (2, 1), (2, 2))]
assert len(use) == 9
assert len(words(2, 1)) == 3 == comb(3, 1)          # A -> (2,1): two rights, one up
assert len(words(4 - 2, 3 - 2)) == 3 == comb(3, 1)  # (2,2) -> B: two rights, one up
assert 3 * 3 == 9
# bank answer agrees (correct_index 2 -> "9")
assert [3, 6, 9, 18, 35][2] == 9

# --- Example 2 (bank c1-464): (0,0) -> (5,4), the 4 up steps all at different x-values -> 15 ---
def up_xs(w):
    x, out = 0, []
    for s in w:
        if s == "R":
            x += 1
        else:
            out.append(x)
    return out
E2 = words(5, 4)
good2 = [w for w in E2 if len(set(up_xs(w))) == 4]
assert len(good2) == 15 == comb(6, 4) == comb(6, 2)
assert 6 * 5 == 30 and F(30, 2) == 15
# the streets: x = 0..5, six of them; picking the streets fixes the path (one path per set)
assert sorted({tuple(up_xs(w)) for w in good2}) == sorted(combinations(range(6), 4))
# same thing as "no two up steps in a row"
assert sorted(good2) == sorted(w for w in E2 if "UU" not in w)
choices2 = [5, 15, 20, 126, 360]
assert choices2[1] == 15
assert 6 * 5 * 4 * 3 == 360 and F(360, factorial(4)) == 15   # 360: streets picked in order
assert comb(5, 4) == 5                                    # 5: forget the street x = 0 (only 5 streets)
assert comb(6, 3) == 20                                   # 20: choose three streets
assert len(E2) == 126 == comb(9, 4)                       # 126: every path, no rule
assert comb(9, 4) == comb(9, 5)

# --- Example 3 (own, from c1-852): 4 red + 4 black, red never behind black -> 14/70 = 1/5 ---
# Brute force over the 8! orders of 8 distinct cards (each color order equally likely)
cards = ["R1", "R2", "R3", "R4", "B1", "B2", "B3", "B4"]
good = total = 0
for p in permutations(cards):
    total += 1
    r = b = 0
    ok = True
    for c in p:
        if c[0] == "R":
            r += 1
        else:
            b += 1
        if r < b:
            ok = False
            break
    good += ok
assert total == factorial(8) and F(good, total) == F(1, 5)
# as paths: red = right, black = up; good = never above the diagonal (y <= x)
E3 = words(4, 4)
assert len(E3) == 70 == comb(8, 4)
good3 = [w for w in E3 if all(y <= x for x, y in corners(w))]
assert len(good3) == 14 and F(14, 70) == F(1, 5)
# Pascal's rule with a wall: forbidden corners (y > x) get 0
T3 = table(4, 4, lambda x, y: y <= x)
assert [T3[x, 0] for x in range(5)] == [1, 1, 1, 1, 1]
assert [T3[x, 1] for x in range(1, 5)] == [1, 2, 3, 4]
assert [T3[x, 2] for x in range(2, 5)] == [2, 5, 9]
assert [T3[x, 3] for x in range(3, 5)] == [5, 14]
assert T3[4, 4] == 14 == 0 + 14
# narrated sums: on the diagonal the left corner is 0: (1,1) = 0 + 1; (2,2) = 0 + 2; (3,3) = 0 + 5; (4,4) = 0 + 14
assert T3[1, 1] == 0 + T3[1, 0] and T3[2, 2] == 0 + T3[2, 1] and T3[3, 3] == 0 + T3[3, 2] and T3[4, 4] == 0 + T3[4, 3]
# row y = 2: 2, then 2 + 3 = 5, then 5 + 4 = 9; row y = 3: 5, then 5 + 9 = 14
assert T3[3, 2] == T3[2, 2] + T3[3, 1] == 2 + 3 and T3[4, 2] == T3[3, 2] + T3[4, 1] == 5 + 4
assert T3[4, 3] == T3[3, 3] + T3[4, 2] == 5 + 9
# the closed formula fails here: 8 choose 4 = 70 counts the forbidden paths too
assert comb(8, 4) != 14
choices3 = [F(1, 14), F(1, 5), F(2, 5), F(1, 2), F(4, 5)]
assert choices3[1] == F(1, 5)
# wrong-choice stories
assert F(1, 2) == F(4, 8)                    # 1/2: only check the first card (4 of 8 cards are red)
assert F(1, 1) - F(1, 5) == F(4, 5)          # 4/5: count the bad orders instead (56 of 70)
assert 70 - 14 == 56 and F(56, 70) == F(4, 5)
# 2/5: after a red first card, 3 red + 4 black are left, 7 choose 3 = 35 orders, 14 good -> 14/35, forgetting the 1/2
after = words(3, 4)   # remaining cards as a path from (1,0) to (4,4)
assert len(after) == 35 == comb(7, 3)
good_after = [w for w in after if all(y <= x + 1 for x, y in corners(w))]   # shifted: start at (1, 0)
assert len(good_after) == 14 and F(14, 35) == F(2, 5) and F(1, 2) * F(14, 35) == F(1, 5)
# 1/14: if red had to be strictly ahead after every card but the last -> 5 orders
strict = [w for w in E3 if all(y < x for x, y in corners(w)[1:-1])]
assert len(strict) == 5 and F(5, 70) == F(1, 14)
# bank original (3 + 3) for the record: 5 / 20 = 1/4
assert len([w for w in words(3, 3) if all(y <= x for x, y in corners(w))]) == 5 and F(5, comb(6, 3)) == F(1, 4)

# --- Traps ---
# Trap 1: corners vs blocks: 4 x 3 blocks grid has 5 x 4 corners; using 5 and 4 gives 9 choose 4 = 126, not 35
assert comb(5 + 4, 4) == 126 and comb(4 + 3, 3) == 35
# Trap 2: add vs multiply (Example 1): 3 + 3 = 6, not 9
assert 3 + 3 == 6 and 3 * 3 == 9
# Trap 3: wrong neighbours: 6 choose 2 = 15 = 5 choose 1 + 5 choose 2 = 5 + 10; not 5C2 + 5C3 = 10 + 10 = 20
assert comb(6, 2) == 15 == comb(5, 1) + comb(5, 2) and comb(5, 1) == 5 and comb(5, 2) == 10
assert comb(5, 2) + comb(5, 3) == 20 != 15
# Trap 4: blocked grid: formula 70 vs table 14 (Example 3)
assert comb(8, 4) == 70 and T3[4, 4] == 14

# --- Pro tip: row r of Pascal's triangle adds to 2^r (each number feeds two numbers below) ---
for r in range(0, 30):
    assert sum(comb(r, i) for i in range(r + 1)) == 2 ** r
    nxt = sum(comb(r + 1, i) for i in range(r + 2))
    assert nxt == 2 * sum(comb(r, i) for i in range(r + 1))
assert sum([1, 4, 6, 4, 1]) == 16 == 2 ** 4 and sum([1, 5, 10, 10, 5, 1]) == 32 == 2 ** 5
assert sum(comb(7, i) for i in range(8)) == 128 == 2 ** 7
# row sum on the grid: row r = every path of r steps, so 2^r = all R/U words of length r
for r in range(0, 10):
    assert sum(len(words(x, r - x)) for x in range(r + 1)) == 2 ** r

# --- Short: only long-video numbers ---
assert comb(5, 2) == 10 and comb(4, 2) + comb(4, 1) == 10 and comb(7, 3) == 35 and 3 * 3 == 9

print("all checks pass")
