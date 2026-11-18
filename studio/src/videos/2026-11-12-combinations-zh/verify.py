"""Verify every number in the Combinations (n choose k) video and its short (run: python3 verify.py).

Sources: hook + handshakes (7 people), "says" pairs of A-D, proof (teams of 3 from A-E), traps, tips = own.
Example 1 = own (3 of 8 books, answer 56; no choices shown).
Example 2 = bank amc_practice_amc8_counting_template:c1-294 (d3, answer 115, bank choices kept).
Example 3 = bank amc_practice_amc8_counting_template:c1-565 (d5, answer 200, bank choices kept).
"""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb, factorial, prod
import re


def countdown(n, k):
    """n x (n-1) x ... : k numbers counting down from n (the ordered lists)."""
    return prod(range(n - k + 1, n + 1))


def choose(n, k):
    """The video's formula: k numbers counting down from n, over k numbers counting down to 1."""
    return F(countdown(n, k), factorial(k))


# --- The formula, both forms, against brute force ---
for n in range(0, 13):
    for k in range(0, n + 1):
        c = len(list(combinations(range(n), k)))
        assert choose(n, k) == c == comb(n, k)
        assert F(factorial(n), factorial(k) * factorial(n - k)) == c
        if countdown(n, k) < 200000:                                        # brute force where it's quick
            assert countdown(n, k) == len(list(permutations(range(n), k)))  # ordered lists
        assert countdown(n, k) == c * factorial(k)                          # each group shows up k! times
        assert c == comb(n, n - k)                                          # tip: n choose k = n choose n-k
        if k == 2:
            assert c == F(n * (n - 1), 2)                                   # handshake form

# --- Hook + handshakes: 7 people, everyone shakes once with everyone else -> 21, not 42 ---
people = range(7)
shakes = list(combinations(people, 2))
assert len(shakes) == 21 and 7 * 6 == 42 and 42 // 2 == 21
# each person shakes 6 hands; summing over people counts every handshake twice
assert all(sum(1 for s in shakes if p in s) == 6 for p in people)
assert sum(sum(1 for s in shakes if p in s) for p in people) == 42 == 2 * 21

# --- What it says: pairs from A, B, C, D ---
pairs = ["".join(p) for p in combinations("ABCD", 2)]
assert pairs == ["AB", "AC", "AD", "BC", "BD", "CD"] and len(pairs) == 6
assert "BA" not in pairs and frozenset("BA") == frozenset("AB")
assert 4 * 3 == 12 and F(12, 2 * 1) == 6 == choose(4, 2)
# factorial: 5! = 5 x 4 x 3 x 2 x 1 = 120 (shown when the word is first said)
assert factorial(5) == 5 * 4 * 3 * 2 * 1 == 120

# --- Proof: teams of 3 from A..E ---
kids = "ABCDE"
lists = ["".join(p) for p in permutations(kids, 3)]
assert len(lists) == 60 == 5 * 4 * 3
assert 5 * 4 == 20 and 20 * 3 == 60
# ABC and BAC are the same team
assert set("ABC") == set("BAC") and "ABC" != "BAC"
# three kids line up 3 x 2 x 1 = 6 ways; the six orders of A, B, C, in the order the brief draws them
abc_orders = ["".join(p) for p in permutations("ABC")]
assert abc_orders == ["ABC", "ACB", "BAC", "BCA", "CAB", "CBA"] and 3 * 2 * 1 == 6
# the grid: 10 rows (teams, in this order) x 6 columns (orders); every list appears in exactly one cell
teams = ["".join(t) for t in combinations(kids, 3)]
assert teams == ["ABC", "ABD", "ABE", "ACD", "ACE", "ADE", "BCD", "BCE", "BDE", "CDE"]
grid = [["".join(p) for p in permutations(t)] for t in teams]
cells = [c for row in grid for c in row]
assert len(cells) == 60 and sorted(cells) == sorted(lists)                  # each list once
assert all(len(row) == 6 and len({frozenset(c) for c in row}) == 1 for row in grid)
assert F(60, 6) == 10 == choose(5, 3) == len(teams)
# factorial form: 5!/2! = 5 x 4 x 3 (the 2 x 1 cancels); 5!/(3! 2!) = 120 / 12 = 10
assert F(factorial(5), factorial(2)) == 5 * 4 * 3 == 60
assert factorial(3) * factorial(2) == 12 and F(120, 12) == 10

# --- Example 1 (own): 3 of 8 books, order doesn't matter -> 56 ---
assert 8 * 7 * 6 == 336 and 3 * 2 * 1 == 6 and F(336, 6) == 56 == comb(8, 3)
assert len(list(combinations(range(8), 3))) == 56
assert len(list(permutations(range(8), 3))) == 336            # forget to divide -> 336

# --- Example 2 (bank c1-294): committee of 4 from 6 boys + 4 girls, at least 2 girls -> 115 ---
boys = [f"b{i}" for i in range(6)]
girls = [f"g{i}" for i in range(4)]
everyone = boys + girls
committees = list(combinations(everyone, 4))
ng = lambda c: sum(1 for x in c if x in girls)
good = [c for c in committees if ng(c) >= 2]
assert len(good) == 115
by = {g: sum(1 for c in committees if ng(c) == g) for g in range(5)}
assert by == {0: 15, 1: 80, 2: 90, 3: 24, 4: 1}
# case by case, as narrated
assert comb(4, 2) == 6 and F(4 * 3, 2 * 1) == 6
assert comb(6, 2) == 15 and F(6 * 5, 2 * 1) == 15
assert 6 * 15 == 90
assert comb(4, 3) == 4 and comb(6, 1) == 6 and 4 * 6 == 24
assert comb(4, 4) == 1
assert 90 + 24 + 1 == 115
# complement, as narrated
assert comb(10, 4) == 210 and 10 * 9 * 8 * 7 == 5040 and 4 * 3 * 2 * 1 == 24 and F(5040, 24) == 210
assert comb(6, 4) == 15 and 6 * 5 * 4 * 3 == 360 and F(360, 24) == 15      # no girls: 4 of the 6 boys
assert comb(6, 3) == 20 and 4 * 20 == 80                                    # one girl: 4 x (3 of the 6 boys)
assert 210 - 15 - 80 == 115
choices2 = [90, 114, 115, 130, 195]
assert choices2[2] == 115                      # bank correct_index 2
# wrong-choice stories ("if you ..., you'd get ...")
assert by[2] == 90                             # stop at exactly two girls
assert 90 + 24 == 114                          # forget the all-girl committee
assert 210 - 80 == 130                         # take away only the one-girl committees
assert 210 - 15 == 195                         # take away only the no-girl committees

# --- Example 3 (bank c1-565): 12 dots, 3 rows of 4, 1 unit apart -> 200 triangles ---
svg = ('<circle cx="30" cy="30"/><circle cx="85" cy="30"/><circle cx="140" cy="30"/><circle cx="195" cy="30"/>'
       '<circle cx="30" cy="85"/><circle cx="85" cy="85"/><circle cx="140" cy="85"/><circle cx="195" cy="85"/>'
       '<circle cx="30" cy="140"/><circle cx="85" cy="140"/><circle cx="140" cy="140"/><circle cx="195" cy="140"/>')
pts_svg = [(int(a), int(b)) for a, b in re.findall(r'cx="(\d+)" cy="(\d+)"', svg)]
pts = sorted(((x - 30) // 55, (140 - y) // 55) for x, y in pts_svg)    # maths coords, y up
assert pts == [(x, y) for x in range(4) for y in range(3)] and len(pts) == 12


def collinear(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) == 0


triples = list(combinations(pts, 3))
assert len(triples) == 220 == comb(12, 3)
assert 12 * 11 * 10 == 1320 and F(1320, 6) == 220
flat = [t for t in triples if collinear(*t)]
assert len(flat) == 20
rows = [t for t in flat if len({p[1] for p in t}) == 1]
cols = [t for t in flat if len({p[0] for p in t}) == 1]
slants = [t for t in flat if t not in rows and t not in cols]
assert len(rows) == 12 == 3 * comb(4, 3) and comb(4, 3) == 4
assert len(cols) == 4 == 4 * comb(3, 3)
assert sorted(slants) == sorted([((0, 0), (1, 1), (2, 2)), ((1, 0), (2, 1), (3, 2)),      # up to the right
                                 ((0, 2), (1, 1), (2, 0)), ((1, 2), (2, 1), (3, 0))])     # down to the right
assert len(slants) == 4
# "any other slant would need five columns or five rows": three grid points on a line with primitive step (a, b)
# span at least 2a columns and 2b rows, so |a| <= 1 (4 columns) and |b| <= 1 (3 rows)
for t in slants:
    (x0, y0), (x1, y1), (x2, y2) = sorted(t)
    assert abs(x1 - x0) == 1 and abs(y1 - y0) == 1
for a in range(-3, 4):
    for b in range(-3, 4):
        if (a, b) == (0, 0):
            continue
        fits = any((x + 2 * a, y + 2 * b) in set(pts) for x, y in pts)
        if abs(a) >= 2:
            assert not fits                     # would need 2*2 + 1 = 5 columns
        if abs(b) >= 2:
            assert not fits                     # would need 5 rows
assert 12 + 4 + 4 == 20 and 220 - 20 == 200
assert len(triples) - len(flat) == 200
choices3 = [196, 200, 204, 208, 220]
assert choices3[1] == 200                      # bank correct_index 1
assert 220 - 12 - 4 == 204                     # forget the slanted lines
assert 220 - 12 == 208                         # rows only
assert 220 - 12 - 4 - 4 - 4 == 196             # take the slanted ones away twice
assert 220 == len(triples)                     # forget the straight lines

# --- Traps ---
# T1: president + vice president from 5 kids: order matters -> 20; 5 choose 2 = 10 pairs
assert len(list(permutations(range(5), 2))) == 20 == 5 * 4 and comb(5, 2) == 10
# T2: divide by k! not k: 60 / 3 = 20 (too many), 60 / 6 = 10
assert F(60, 3) == 20 != comb(5, 3) and F(60, 6) == 10
# T3: "must-haves first" overcounts: 2 girls (6) x any 2 of the other 8 (28) = 168 != 115
assert comb(4, 2) == 6 and comb(8, 2) == 28 and 6 * 28 == 168 != 115
# a 3-girl committee is counted 3 times (once per pair of its girls), a 4-girl one 6 times
assert by[2] * 1 + by[3] * comb(3, 2) + by[4] * comb(4, 2) == 168
picks = [(gp, rest) for gp in combinations(girls, 2)
         for rest in combinations([x for x in everyone if x not in gp], 2)]
assert len(picks) == 168
c3 = ("g0", "g1", "g2", "b0")
assert sum(1 for gp, rest in picks if set(gp) | set(rest) == set(c3)) == 3

# --- Short: only long-video numbers: 5 x 4 x 3 = 60, 3 x 2 x 1 = 6, 60/6 = 10; books 8 x 7 x 6 = 336, /6 = 56 ---
assert 5 * 4 * 3 == 60 and 3 * 2 * 1 == 6 and 60 // 6 == 10 and 336 // 6 == 56

from math import factorial as fa
assert fa(5) // fa(2) == 60 and fa(5) // (fa(3) * fa(2)) == 10 and 5 - 3 == 2  # proof: factorial form

print("all checks pass")
