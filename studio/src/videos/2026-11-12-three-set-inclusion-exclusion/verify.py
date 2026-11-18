"""Verify every number in the 3-set inclusion-exclusion formula video and its short (run: python3 verify.py)."""
from itertools import combinations, product
from math import comb, hypot
import random


def pie3(A, B, C):
    return (len(A) + len(B) + len(C)
            - len(A & B) - len(A & C) - len(B & C)
            + len(A & B & C))


# --- Formula: |A u B u C| = singles - pairs + triple, on random subsets ---
random.seed(3)
for _ in range(5000):
    U = range(12)
    A, B, C = ({x for x in U if random.random() < p} for p in (0.3, 0.5, 0.7))
    assert len(A | B | C) == pie3(A, B, C)
    # two-set recap line
    assert len(A | B) == len(A) + len(B) - len(A & B)

# --- Proof: stickers per kid, by how many clubs k the kid is in ---
# + singles gives k stickers, - pairs peels C(k,2), + triple adds C(k,3)
table = {k: (k, k - comb(k, 2), k - comb(k, 2) + comb(k, 3)) for k in (1, 2, 3)}
assert table == {1: (1, 1, 1), 2: (2, 1, 1), 3: (3, 0, 1)}
assert comb(3, 2) == 3   # the middle kid sits in 3 pairs: AB, AC, BC

# --- Figure V: Art / Band / Chess, region counts (own) ---
reg = {"A": 4, "B": 3, "C": 3, "AB": 2, "AC": 2, "BC": 2, "ABC": 1}
size = {s: sum(v for k, v in reg.items() if s in k) for s in "ABC"}
assert size == {"A": 9, "B": 8, "C": 8}
pair = {p: sum(v for k, v in reg.items() if set(p) <= set(k)) for p in ("AB", "AC", "BC")}
assert pair == {"AB": 3, "AC": 3, "BC": 3}
total = sum(reg.values())
assert total == 17
assert 9 + 8 + 8 == 25 and 3 + 3 + 3 == 9 and 25 - 9 == 16 and 16 + 1 == 17
# hook: after "add, then take away the overlaps" the middle kid is counted 0 times
assert 3 - 3 == 0
# Trap 1: the Art-and-Band region (outside Chess) is 3 - 1 = 2, not 3
assert pair["AB"] - reg["ABC"] == reg["AB"] == 2

# Figure V coordinates (units, y up). Circles r = 3; each dot (with its 0.37 u outer ring) sits in its region
# with >= 0.45 u margin from every circle edge; dots >= 0.8 u apart.
R = 3.0
CEN = {"A": (-1.5, 0.9), "B": (1.5, 0.9), "C": (0.0, -1.7)}
DOTS = {
    "A": [(-3.6, 1.2), (-2.6, 1.2), (-3.2, 2.2), (-2.2, 2.4)],
    "B": [(3.6, 1.2), (2.6, 1.2), (3.2, 2.2)],
    "C": [(-0.6, -3.4), (0.6, -3.4), (0.0, -4.2)],
    "AB": [(0.0, 1.78), (0.0, 2.78)],
    "AC": [(-1.52, -0.84), (-2.38, -1.34)],
    "BC": [(1.52, -0.84), (2.38, -1.34)],
    "ABC": [(0.0, 0.03)],
}
MARGIN = 0.45
alld = []
for k, pts in DOTS.items():
    assert len(pts) == reg[k], k
    for p in pts:
        for s, c in CEN.items():
            d = hypot(p[0] - c[0], p[1] - c[1])
            if s in k:
                assert d <= R - MARGIN, (k, p, s, d)
            else:
                assert d >= R + MARGIN, (k, p, s, d)
        alld.append(p)
for p, q in combinations(alld, 2):
    assert hypot(p[0] - q[0], p[1] - q[1]) >= 0.8, (p, q)
assert len(alld) == 17

# --- Example 1 (bank amc_practice_amc10_counting_template:c1-372, d1, answer 66; choices hidden) ---
N = range(1, 91)
m = lambda k: {n for n in N if n % k == 0}
A2, A3, A5 = m(2), m(3), m(5)
assert (len(A2), len(A3), len(A5)) == (45, 30, 18)
assert A2 & A3 == m(6) and len(m(6)) == 15
assert A2 & A5 == m(10) and len(m(10)) == 9
assert A3 & A5 == m(15) and len(m(15)) == 6
assert A2 & A3 & A5 == m(30) == {30, 60, 90}
assert 45 + 30 + 18 == 93 and 15 + 9 + 6 == 30 and 93 - 30 == 63 and 63 + 3 == 66
assert len(A2 | A3 | A5) == 66 == pie3(A2, A3, A5)
# region numbers for the (silent) filled Venn in the short / brief
assert len(m(6) - m(30)) == 12 and len(m(10) - m(30)) == 6 and len(m(15) - m(30)) == 3
assert len(A2 - A3 - A5) == 24 and len(A3 - A2 - A5) == 12 and len(A5 - A2 - A3) == 6
assert 24 + 12 + 6 + 12 + 6 + 3 + 3 == 66

# --- Example 2 (bank amc_practice_amc10_number_theory_template:c4-043, d3, answer 233) ---
N = range(1, 1001)
m = lambda k: {n for n in N if n % k == 0}
S6, S10, S15 = m(6), m(10), m(15)
assert (len(S6), len(S10), len(S15)) == (166, 100, 66)
assert 1000 // 6 == 166 and 1000 // 10 == 100 and 1000 // 15 == 66 and 1000 % 15 == 10
assert 30 // 6 == 5 and 30 // 10 == 3 and 30 // 15 == 2
mid = S6 & S10 & S15
assert mid == m(30) and len(mid) == 33 and 1000 // 30 == 33 and 1000 % 30 == 10
# every pair is ALSO the multiples of 30 -> the pair-only regions are empty
assert S6 & S10 == S6 & S15 == S10 & S15 == m(30)
assert min(n for n in range(1, 100) if n % 6 == 0 and n % 10 == 0) == 30
exactly_one = {n for n in N if (n in S6) + (n in S10) + (n in S15) == 1}
assert len(S6 - S10 - S15) == 166 - 33 == 133
assert len(S10 - S6 - S15) == 100 - 33 == 67
assert len(S15 - S6 - S10) == 66 - 33 == 33
assert 133 + 67 + 33 == 233 == len(exactly_one)
choices2 = [200, 233, 266, 299, 332]
assert choices2[1] == 233
# wrong-choice stories
assert 166 + 100 + 66 == 332                        # 332: just the singles
assert 33 * 3 == 99
assert len(S6 | S10 | S15) == 332 - 99 + 33 == 266  # 266: at least one (middle included)
assert 266 - 33 == 233
assert 332 - 33 == 299                              # 299: take the middle away once
assert 332 - 99 - 33 == 200                         # 200: subtract the middle instead of adding it back
# Trap 2: multiples of 6 AND 10 are the multiples of 30, not 60
assert 1000 // 60 == 16 and len(S6 & S10) == 33 and 30 % 6 == 0 and 30 % 10 == 0

# --- Example 3 (own): 50 students, each plays >= 1 of soccer 30 / basketball 25 / tennis 20; exactly two: 11 ---
assert 30 + 25 + 20 == 75 and 75 - 50 == 25 and 25 - 11 == 14 and 14 // 2 == 7
sols = set()
for t in range(0, 21):
    for a, b in product(range(12), repeat=2):    # a = S&B only, b = S&T only, c = B&T only
        c = 11 - a - b
        if c < 0:
            continue
        s, bb, tt = 30 - t - a - b, 25 - t - a - c, 20 - t - b - c
        if min(s, bb, tt) < 0:
            continue
        if s + bb + tt + a + b + c + t == 50:
            sols.add(t)
assert sols == {7}
# one concrete roster exists (used for nothing on screen; region numbers are never shown)
t, a, b, c = 7, 5, 3, 3
assert (30 - t - a - b, 25 - t - a - c, 20 - t - b - c) == (15, 10, 7)
# check line: 50 - 7 - 11 = 32 play one sport; stickers 32*1 + 11*2 + 7*3 = 75
assert 7 + 11 == 18 and 50 - 18 == 32 and 32 + 22 + 21 == 75 and 11 * 2 == 22 and 7 * 3 == 21
choices3 = [3, 7, 11, 14, 25]
assert choices3[1] == 7
assert 25 - 11 == 14        # 14: one extra per all-three student
assert 75 - 50 == 25        # 25: the extra stickers, not students
assert 25 - 2 * 11 == 3     # 3: two extras for each exactly-two student (they have one)
assert 11 == 11             # 11: the exactly-two group itself
# formula cross-check: pairs total = exactly-two + 3 * all-three
assert 50 == 75 - (11 + 3 * 7) + 7

# --- Pro tip: four sets, + - + - (random check) ---
for _ in range(2000):
    U = range(10)
    sets = [{x for x in U if random.random() < p} for p in (0.3, 0.4, 0.5, 0.6)]
    tot = 0
    for r in range(1, 5):
        for grp in combinations(sets, r):
            inter = set(U)
            for s in grp:
                inter &= s
            tot += (-1) ** (r + 1) * len(inter)
    assert tot == len(set().union(*sets))

# --- Short: only long-video numbers (hook/proof: 1, 2, 3 stickers; use = Example 1) ---
assert (45 + 30 + 18, 15 + 9 + 6, 93 - 30 + 3) == (93, 30, 66)

print("all checks pass")
