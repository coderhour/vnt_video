"""Verify amc_practice_amc8_counting_template:c1-693 (8 books, take >= 1, no two adjacent)
and every number the narration states. Run: python3 verify.py"""
from itertools import combinations, product
from math import comb

CHOICES = [33, 34, 54, 55, 89]
CORRECT_INDEX = 2


def ok(s):
    return all(b - a != 1 for a, b in zip(s, s[1:]))


def picks(n, k=None):
    """All allowed picks (sorted tuples of book numbers 1..n), optionally of exact size k."""
    sizes = [k] if k is not None else range(0, n + 1)
    return [c for r in sizes for c in combinations(range(1, n + 1), r) if ok(c)]


# --- main answer: brute force over all 2^8 subsets
brute = sum(1 for bits in product([0, 1], repeat=8)
            if any(bits) and all(not (bits[i] and bits[i + 1]) for i in range(7)))
assert brute == 54 == CHOICES[CORRECT_INDEX]
assert len(picks(8)) == 55  # with the empty pick

# asked: books 1&3 fine, 3&4 not
assert ok((1, 3)) and not ok((3, 4))

# --- Solution 1: by size, gaps among the books left behind
by_size = {k: len(picks(8, k)) for k in range(1, 6)}
assert by_size == {1: 8, 2: 21, 3: 20, 4: 5, 5: 0}
for k in range(1, 6):
    left = 8 - k
    gaps = left + 1                      # (left-1) between + 2 ends
    assert by_size[k] == comb(gaps, k)
assert (8 - 1, 8 - 1 + 1) == (7, 8)                  # one book: 7 stay, 8 gaps
assert (8 - 2, 8 - 2 - 1, 8 - 2 + 1) == (6, 5, 7)    # two: 6 stay, 5 between, 7 gaps
assert 7 * 6 // 2 == 21
assert (8 - 3, 8 - 3 + 1) == (5, 6) and 6 * 5 * 4 // 6 == 20
assert (8 - 4, 8 - 4 + 1) == (4, 5) and comb(5, 4) == comb(5, 1) == 5
assert (8 - 5, 8 - 5 + 1) == (3, 4)                  # five books, four gaps: none
assert 8 + 21 + 20 + 5 == 54


# bijection check: gap placement <-> allowed pick, for every k
def from_gaps(n, gapset):
    """Left-behind books L = n-k, gaps 0..L; build the shelf, return taken positions."""
    k = len(gapset)
    L = n - k
    shelf = []
    for g in range(L + 1):
        if g in gapset:
            shelf.append('T')
        if g < L:
            shelf.append('L')
    return tuple(i + 1 for i, s in enumerate(shelf) if s == 'T')


for k in range(1, 5):
    made = {from_gaps(8, set(g)) for g in combinations(range(8 - k + 1), k)}
    assert made == set(picks(8, k))

# --- Solution 2: walk along the shelf, (taken, skipped) counts incl. the empty pick
T, S = 1, 1
table = [(T, S)]
for _ in range(8):  # extend to book 9 for the 89 trap
    T, S = S, T + S
    table.append((T, S))
assert table[:8] == [(1, 1), (1, 2), (2, 3), (3, 5), (5, 8), (8, 13), (13, 21), (21, 34)]
for n in range(1, 10):  # brute-force the table
    t = sum(1 for p in picks(n) if p and p[-1] == n)
    s = sum(1 for p in picks(n) if not p or p[-1] != n)
    assert (t, s) == table[n - 1]
assert 21 + 34 == 55 and 55 - 1 == 54

# --- traps
assert 55 == len(picks(8))                                  # counts taking nothing
assert table[7][1] == 34                                    # only the Skipped count at book eight
assert table[7][0] == 21                                    # misses 21 picks taking book eight
assert [comb(8 - k, k) for k in range(1, 5)] == [7, 15, 10, 1]  # forgot one end gap
assert 7 + 15 + 10 + 1 == 33 == len(picks(7)) - 1           # = seven-book shelf
assert sum(table[8]) == 89 == len(picks(9))                 # one book too far, empty kept

# --- variant: 12 books, exactly 4, no two adjacent
var = len(picks(12, 4))
assert var == comb(9, 4) == 126
assert (12 - 4, 12 - 4 - 1) == (8, 7) and 8 + 1 == 9
assert 9 * 8 * 7 * 6 == 3024 and 4 * 3 * 2 * 1 == 24 and 3024 // 24 == 126
assert var not in CHOICES

print("all checks pass: answer 54 (choice C, index 2), variant 126")
