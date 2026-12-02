"""Verify c2-277 (amc_practice_amc8_mock_test_template): three-digit numbers with one digit = mean of the other two."""
from itertools import combinations, permutations
from math import comb


def ok(n):
    a, b, c = map(int, str(n))
    return 2 * a == b + c or 2 * b == a + c or 2 * c == a + b


def count(digits):
    return [n for n in range(100, 1000) if set(map(int, str(n))) <= set(digits) and ok(n)]


good = count(range(10))
ANS = len(good)
choices = [105, 112, 120, 121, 129]
assert ANS == 121 and choices[3] == ANS, ANS
assert ok(432) and ok(555)

# Solution 1: sorted digits equally spaced, list by gap
repeats = [n for n in good if len(set(str(n))) == 1]
assert len(repeats) == 9
sets = {g: [(m - g, m, m + g) for m in range(g, 10 - g)] for g in range(1, 6)}
assert [len(sets[g]) for g in (1, 2, 3, 4, 5)] == [8, 6, 4, 2, 0]
assert sets[1][0] == (0, 1, 2) and sets[1][-1] == (7, 8, 9)
assert sets[2][0] == (0, 2, 4) and sets[2][-1] == (5, 7, 9)
assert sets[3][0] == (0, 3, 6) and sets[3][-1] == (3, 6, 9)
assert sets[4] == [(0, 4, 8), (1, 5, 9)]
allsets = [s for g in sets for s in sets[g]]
assert 8 + 6 + 4 + 2 == len(allsets) == 20
# every 3-distinct-digit good number has an equally spaced digit set (and repeat-digit pairs like 112 never work)
assert all(len(set(str(n))) in (1, 3) for n in good)
assert {tuple(sorted(map(int, str(n)))) for n in good if len(set(str(n))) == 3} == set(allsets)
zero = [s for s in allsets if 0 in s]
assert len(zero) == 4 and all(sum(1 for s in sets[g] if 0 in s) == 1 for g in (1, 2, 3, 4))
nozero = [s for s in allsets if 0 not in s]
assert len(nozero) == 16 and 3 * 2 * 1 == 6 and 16 * 6 == 96
z024 = sorted(int("".join(map(str, p))) for p in permutations((0, 2, 4)) if p[0] != 0)
assert z024 == [204, 240, 402, 420] and 2 * 2 == 4
assert 4 * 4 == 16 and 9 + 96 + 16 == ANS

# Solution 2: smallest and biggest digits must be same parity
evens, odds = [0, 2, 4, 6, 8], [1, 3, 5, 7, 9]
assert 5 * 4 // 2 == comb(5, 2) == 10
pairs = list(combinations(evens, 2)) + list(combinations(odds, 2))
assert len(pairs) == 20 and {(a, (a + b) // 2, b) for a, b in pairs} == set(allsets)
assert 20 * 6 == 120
zero_first = sum(1 for s in zero for p in permutations(s) if p[0] == 0)
assert [b for a, b in pairs if a == 0] == [2, 4, 6, 8] and zero_first == 8 == 4 * 2
assert 120 - 8 == 112 and 112 + 9 == ANS

# Traps, as spoken
assert 9 + 96 == 105 == len([n for n in good if "0" not in str(n)])      # skip every number with a 0
assert ok(204)                                                           # 2 is the mean of 0 and 4
assert 96 + 16 == 112 == ANS - 9                                         # leave out the 9 repeats
assert 9 + 96 + 4 * 6 == 129 and 129 - ANS == 8                          # all 6 orders for zero sets
assert 20 * 6 == 120 and 120 == ANS - 9 + 8                              # 8 zero-first orders in, 9 repeats out

# Variant: digits 0 through 6 only
v = count(range(7))
VAR = len(v)
assert VAR == 54
assert len([n for n in v if len(set(str(n))) == 1]) == 6                 # 111..666
ve, vo = [0, 2, 4, 6], [1, 3, 5]
assert comb(4, 2) == 6 and comb(3, 2) == 3 and 6 + 3 == 9
vsets = [(a, (a + b) // 2, b) for a, b in list(combinations(ve, 2)) + list(combinations(vo, 2))]
assert len([s for s in vsets if 0 in s]) == 3 and len([s for s in vsets if 0 not in s]) == 6
assert 6 * 6 == 36 and 3 * 4 == 12 and 6 + 36 + 12 == VAR

# Off-scale / leak check: no figure (digit tiles only), nothing to scale.
print("answer", ANS, "variant", VAR, "OK")
