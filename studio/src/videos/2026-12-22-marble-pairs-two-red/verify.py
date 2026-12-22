"""Checks for 2026-12-22-marble-pairs-two-red (amc_practice_amc10_mixed_template:c2-057).

6 red + 4 blue marbles, drawn two at a time into 5 pairs. P(exactly two red-red pairs) = 4/7 (choice E).
Variant: 5 red + 3 blue, 4 pairs, P(exactly one blue-blue pair) = 3/7.
"""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb, factorial
from collections import Counter


def pairings(items):
    """All ways to split a list into unordered pairs."""
    if not items:
        yield []
        return
    a, rest = items[0], items[1:]
    for i, b in enumerate(rest):
        for p in pairings(rest[:i] + rest[i + 1:]):
            yield [(a, b)] + p


def kinds(pairs, colour):
    r = sum(colour[a] == colour[b] == 'R' for a, b in pairs)
    b = sum(colour[a] == colour[b] == 'B' for a, b in pairs)
    return r, b, len(pairs) - r - b


def solve(nr, nb, want):
    """want(r, b, m) -> bool. Returns (prob by drawing orders, prob by pairings, prob by colour strings, details)."""
    n = nr + nb
    colour = ['R'] * nr + ['B'] * nb
    # 1) brute force over every drawing order of labelled marbles (n! orders)
    good = tot = 0
    for order in permutations(range(n)):
        pairs = [(order[2 * i], order[2 * i + 1]) for i in range(n // 2)]
        tot += 1
        good += want(*kinds(pairs, colour))
    p_orders = F(good, tot)
    # 2) all splits into unordered pairs
    allp = list(pairings(list(range(n))))
    split_counts = Counter(kinds(p, colour) for p in allp)
    p_pairs = F(sum(c for k, c in split_counts.items() if want(*k)), len(allp))
    # 3) colour strings (choose the blue spots)
    str_counts = Counter()
    for blues in combinations(range(n), nb):
        s = ['B' if i in blues else 'R' for i in range(n)]
        pr = [(s[2 * i], s[2 * i + 1]) for i in range(n // 2)]
        r = sum(p == ('R', 'R') for p in pr)
        b = sum(p == ('B', 'B') for p in pr)
        str_counts[(r, b, n // 2 - r - b)] += 1
    p_str = F(sum(c for k, c in str_counts.items() if want(*k)), comb(n, nb))
    return p_orders, p_pairs, p_str, split_counts, str_counts, len(allp)


# ---------- main question ----------
po, pp, ps, splits, strs, total_splits = solve(6, 4, lambda r, b, m: r == 2)
assert po == pp == ps == F(4, 7), (po, pp, ps)
choices = [F(1, 21), F(2, 7), F(8, 21), F(3, 7), F(4, 7)]
assert choices.index(F(4, 7)) == 4  # correct_index 4 = choice E

# the gap: red pairs = blue pairs + 1 in EVERY split; only three mixes exist
assert all(r == b + 1 for (r, b, m) in splits)
assert set(splits) == {(3, 2, 0), (2, 1, 2), (1, 0, 4)}
assert all(2 * r + m == 6 and 2 * b + m == 4 for (r, b, m) in splits)

# Solution 1: colour patterns
assert 10 * 9 * 8 * 7 // 24 == 210 == comb(10, 4)
assert 5 * 6 == 30 and 30 * 2 * 2 == 120
assert strs == {(3, 2, 0): 10, (2, 1, 2): 120, (1, 0, 4): 80}
assert comb(5, 2) == 10                      # three red pairs: choose the 2 blue pairs
assert 5 * 2 ** 4 == 80 and 5 * 16 == 80     # one red pair: 5 spots, 4 mixed pairs flip
assert 10 + 120 + 80 == 210
assert F(120, 210) == F(4, 7)
# every colour pattern hides the same number of marble orders: 6! * 4!
assert factorial(10) == 210 * factorial(6) * factorial(4)

# Solution 2: pair up numbered marbles
assert 9 * 7 * 5 * 3 * 1 == 945 == total_splits
assert 6 * 5 // 2 == 15 and 4 * 3 // 2 == 6
assert 15 * 6 * 2 * 3 * 1 == 540 == splits[(2, 1, 2)]
assert splits[(3, 2, 0)] == 45 and splits[(1, 0, 4)] == 360
assert 540 // 135 == 4 and 945 // 135 == 7 and 540 % 135 == 0 == 945 % 135
assert F(540, 945) == F(4, 7)
# every split shows up in the same number of drawing orders: 5! * 2^5
assert factorial(10) == 945 * factorial(5) * 2 ** 5

# ---------- traps ----------
assert F(strs[(3, 2, 0)], 210) == F(1, 21) == choices[0]   # A: three red pairs
assert F(15 * 6 * 3, 945) == F(270, 945) == F(2, 7) == choices[1]  # B: forgot the 2 matchings
assert F(strs[(1, 0, 4)], 210) == F(8, 21) == choices[2]   # C: one red pair
assert 1 - F(4, 7) == F(3, 7) == choices[3]                # D: complement
assert F(10 + 80, 210) == F(3, 7)

# ---------- variant: 5 red, 3 blue, 4 pairs, exactly one blue-blue pair ----------
vo, vp, vs, vsplits, vstrs, vtot = solve(5, 3, lambda r, b, m: b == 1)
assert vo == vp == vs == F(3, 7), (vo, vp, vs)
assert all(r == b + 1 for (r, b, m) in vsplits)
assert set(vstrs) == {(2, 1, 1), (1, 0, 3)}
assert 8 * 7 * 6 // 6 == 56 == comb(8, 3)
assert 4 * 3 * 2 == 24 == vstrs[(2, 1, 1)]
assert vstrs[(1, 0, 3)] == 32 and 24 + 32 == 56
assert F(24, 56) == F(3, 7)
assert vtot == 105 and vsplits[(2, 1, 1)] == 45

print("all checks pass: answer 4/7 (E), variant 3/7")
