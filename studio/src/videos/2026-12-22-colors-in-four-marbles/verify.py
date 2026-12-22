"""Verify every number in 2026-12-22-colors-in-four-marbles (amc_practice_amc10_counting_template:c5-080).
Bag: 4 red, 4 white, 4 blue. Draw 4 without replacement. Expected number of different colors."""
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb

bag = ['R'] * 4 + ['W'] * 4 + ['B'] * 4
hands = list(combinations(range(12), 4))
assert len(hands) == comb(12, 4) == 495

def ncol(h):
    return len({bag[i] for i in h})

# --- brute force answer
E = F(sum(ncol(h) for h in hands), len(hands))
assert E == F(85, 33), E
choices = [F(65, 27), F(5, 2), F(85, 33), F(8, 3), F(11, 4)]
assert choices.index(E) == 2  # correct_index 2 = C
assert len(set(choices)) == 5

# ordered draws give the same (sanity)
tot = cnt = 0
for p in permutations(range(12), 4):
    tot += ncol(p); cnt += 1
assert F(tot, cnt) == E and cnt == 12 * 11 * 10 * 9

# --- hook: some color missing in 207 of 495 hands = 23/55, about 42% (> 40%)
missing = sum(1 for h in hands if ncol(h) < 3)
assert missing == 207 and F(207, 495) == F(23, 55)
assert 0.40 < 207 / 495 < 0.43  # "over forty percent", ~42%
# all three colors: 288 of 495 = 32/55, about 58%
assert F(288, 495) == F(32, 55)

# --- Solution 1: sort hands by number of colors
dist = {k: sum(1 for h in hands if ncol(h) == k) for k in (1, 2, 3)}
assert dist == {1: 3, 2: 204, 3: 288}, dist
assert comb(4, 4) == 1 and 3 * comb(4, 4) == 3            # one color: all 4 of one color, 3 ways
assert comb(8, 4) == 70 and 70 - 2 == 68 and 3 * 68 == 204  # two colors: pick the pair, 70 hands, minus the 2 one-color hands
assert 495 - 3 - 204 == 288
assert 3 * comb(4, 2) * 4 * 4 == 288                         # direct: doubled color 3, C(4,2)=6, 4, 4 -> 3*6*16
assert 6 * 16 == 96 and 3 * 96 == 288
num = 1 * 3 + 2 * 204 + 3 * 288
assert (3, 408, 864) == (1 * 3, 2 * 204, 3 * 288) and num == 1275
assert F(1275, 495) == F(85, 33) and 1275 == 15 * 85 and 495 == 15 * 33

# --- Solution 2: indicators. P(no red) = C(8,4)/C(12,4) = 70/495 = 14/99
p_no_red = F(sum(1 for h in hands if 'R' not in {bag[i] for i in h}), 495)
assert p_no_red == F(70, 495) == F(14, 99)
# step by step: 8/12 * 7/11 * 6/10 * 5/9
assert F(8, 12) * F(7, 11) * F(6, 10) * F(5, 9) == F(14, 99)
assert F(8 * 7 * 6 * 5, 12 * 11 * 10 * 9) == F(1680, 11880) == F(14, 99)
p_red = 1 - p_no_red
assert p_red == F(85, 99)
assert 3 * F(85, 99) == F(85, 33)
# per-color sums: each color shows in 425 hands; 3*425 = 1275 = Solution 1's total
assert 495 - 70 == 425 and 3 * 425 == 1275
for c in 'RWB':
    assert sum(1 for h in hands if c in {bag[i] for i in h}) == 425
# the three events are linked (not independent): P(no red and no white) = 1/495 != (14/99)^2
pnrw = F(sum(1 for h in hands if not ({'R', 'W'} & {bag[i] for i in h})), 495)
assert pnrw == F(1, 495) and pnrw != p_no_red ** 2

# --- traps: each choice = 3 * (1 - miss chance per color)
miss = {c: 1 - c / 3 for c in choices}
assert miss[F(65, 27)] == F(16, 81) == F(2, 3) ** 4   # A: with replacement, each draw misses red w.p. 2/3
assert F(65, 27) == 3 * (1 - F(2, 3) ** 4)
# with-replacement brute force
wr = F(sum(len(set(t)) for t in product('RWB', repeat=4)), 3 ** 4)
assert wr == F(65, 27)
assert miss[F(5, 2)] == F(1, 6)
assert F(5, 2) == F(2 + 3, 2)                        # B: halfway between 2 and 3 colors
assert miss[F(85, 33)] == F(14, 99)
assert miss[F(8, 3)] == F(1, 9)                      # D: needs a color missing 1 time in 9
assert miss[F(11, 4)] == F(1, 12)                    # E: needs a color missing 1 time in 12
assert F(1, 12) < F(1, 9) < F(14, 99) < F(1, 6) < F(16, 81)
# without replacement a missing color is LESS likely than with replacement (draws spread out)
assert F(14, 99) < F(16, 81)
# order of size: A < B < C < D < E
assert sorted(choices) == choices
# decimals for screen only
assert round(float(F(85, 33)), 2) == 2.58 and round(float(F(65, 27)), 2) == 2.41

# --- Variant: 3 red, 3 white, 3 blue, draw 3. Expected colors = 16/7
vbag = ['R'] * 3 + ['W'] * 3 + ['B'] * 3
vh = list(combinations(range(9), 3))
assert len(vh) == comb(9, 3) == 84
vE = F(sum(len({vbag[i] for i in h}) for h in vh), 84)
assert vE == F(16, 7)
assert comb(6, 3) == 20 and F(20, 84) == F(5, 21)
assert F(6, 9) * F(5, 8) * F(4, 7) == F(5, 21)
assert 1 - F(5, 21) == F(16, 21) and 3 * F(16, 21) == F(16, 7)
vdist = {k: sum(1 for h in vh if len({vbag[i] for i in h}) == k) for k in (1, 2, 3)}
assert vdist == {1: 3, 2: 54, 3: 27}
assert F(1 * 3 + 2 * 54 + 3 * 27, 84) == F(16, 7)
# "If red is missing, the others are more likely to show": P(white shows | no red) = 69/70 > 85/99
nored = [h for h in hands if 'R' not in {bag[i] for i in h}]
assert len(nored) == 70
assert F(sum(1 for h in nored if 'W' in {bag[i] for i in h}), 70) == F(69, 70) > F(85, 99)
print("all checks pass: E =", E, "variant =", vE)
