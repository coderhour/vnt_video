"""Checks for 2026-12-22-spread-out-even-count (amc_practice_amc10_mock_test_template:c2-116)."""
from itertools import combinations
from math import comb


def spread(n):
    """All spread-out subsets of {1..n} (no two consecutive), brute force over bitmasks."""
    out = []
    for m in range(1 << n):
        if m & (m >> 1):
            continue
        out.append(frozenset(i + 1 for i in range(n) if m >> i & 1))
    return out


def even_odd(n):
    s = spread(n)
    e = sum(1 for x in s if len(x) % 2 == 0)
    return e, len(s) - e


# --- main question: n = 18
S18 = spread(18)
E, O = even_odd(18)
assert len(S18) == 6765
assert (E, O) == (3383, 3382)
choices = [2091, 3382, 3383, 3384, 5473]
assert choices.index(E) == 2  # correct_index 2

# --- Solution 1: count by size, squeeze the gaps: k picks from 1..n with no neighbours = C(n+1-k, k)
for n in range(1, 19):
    for k in range(0, n + 2):
        assert sum(1 for x in spread(n) if len(x) == k) == comb(n + 1 - k, k)
sizes18 = {k: comb(19 - k, k) for k in range(0, 11)}
assert sizes18 == {0: 1, 1: 18, 2: 136, 3: 560, 4: 1365, 5: 2002, 6: 1716, 7: 792, 8: 165, 9: 10, 10: 0}
assert 1 + 136 + 1365 + 1716 + 165 == 3383
assert 18 + 560 + 2002 + 792 + 10 == 3382
# squeeze picture: k = 4 example {3, 7, 9, 15} -> subtract 0,1,2,3 -> {3, 6, 7, 12} inside 1..15
ex = [3, 7, 9, 15]
sq = [a - i for i, a in enumerate(ex)]
assert sq == [3, 6, 7, 12] and max(sq) <= 15 and len(set(sq)) == 4
# and back: any 4 numbers from 1..15, add 0,1,2,3 -> spread out inside 1..18
for c in combinations(range(1, 16), 4):
    b = [a + i for i, a in enumerate(c)]
    assert all(b[i + 1] - b[i] >= 2 for i in range(3)) and b[-1] <= 18

# --- Solution 2: Fibonacci totals, then the pairing (toggle) argument
tot = {n: len(spread(n)) for n in range(1, 19)}
fib = [2, 3]
while len(fib) < 18:
    fib.append(fib[-1] + fib[-2])
assert [tot[n] for n in range(1, 19)] == fib
assert fib == [2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765]


def partner(s, n):
    """Toggle rule: first j in 1, 4, 7, ... with j+1 not in s -> toggle j. None = unpaired."""
    for j in range(1, n + 1, 3):
        if j + 1 not in s:
            return s ^ {j}
    return None


def check_pairing(n):
    sets = set(spread(n))
    unpaired = []
    for s in sets:
        p = partner(s, n)
        if p is None:
            unpaired.append(s)
            continue
        p = frozenset(p)
        assert p in sets, (s, p)           # partner is still spread out
        assert partner(p, n) == s          # pairing is an involution
        assert abs(len(p) - len(s)) == 1   # sizes differ by one -> even with odd
    return unpaired


u18 = check_pairing(18)
assert u18 == [frozenset({2, 5, 8, 11, 14, 17})]
assert (6765 + 1) // 2 == 3383

# --- traps
assert even_odd(17) == (2091, 2090) and (4181 + 1) // 2 == 2091   # A: one number short (1..17)
assert O == 3382                                                  # B: the odd count (sign backwards)
assert E + 1 == 3384                                              # D: empty set counted a second time
assert len(spread(19)) == 10946 and even_odd(19) == (5473, 5473)  # E: one number too many (1..19)
assert 6765 % 2 == 1  # 6765 / 2 is not a whole number: halving alone can't work

# --- variant: 1..15, leftover set {2,5,8,11,14} has 5 elements (odd) -> odd wins by one
E15, O15 = even_odd(15)
assert len(spread(15)) == 1597
assert (E15, O15) == (798, 799)
assert check_pairing(15) == [frozenset({2, 5, 8, 11, 14})]
assert (1597 - 1) // 2 == 798
assert sum(comb(16 - k, k) for k in range(0, 16, 2)) == 798
assert [comb(16 - k, k) for k in (0, 2, 4, 6, 8)] == [1, 91, 495, 210, 1]

# --- period-6 pattern of even minus odd (for the brief only)
diffs = [(lambda e_o: e_o[0] - e_o[1])(even_odd(n)) for n in range(1, 19)]
assert diffs == [0, -1, -1, 0, 1, 1] * 3
print("all checks pass: even =", E, "odd =", O, "variant even =", E15)
