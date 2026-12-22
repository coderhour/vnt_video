"""Verify amc_practice_amc10_mock_test_template:c2-132 and the variant (run: python3 verify.py)."""
from itertools import product

ds = lambda n: sum(map(int, str(n)))

# ---- Brute force: the question ----
sols = [n for n in range(1, 10**6) if ds(n) == 9 and n % 37 == 6]
assert len(sols) == 62
choices = [30, 32, 60, 62, 350]
assert choices.index(len(sols)) == 3  # correct_index 3 -> D

# ---- The fold fact ----
assert 27 * 37 == 999 and 1000 % 37 == 1
fold = lambda n: n // 1000 + n % 1000
for n in range(1, 10**6, 7):
    assert n % 37 == fold(n) % 37 and n % 9 == fold(n) % 9

# Example on screen: 201204 = 201*999 + (201+204); fold 405, remainder 35 (not 6)
assert 201204 == 201 * 999 + 201 + 204 and ds(201204) == 9
assert fold(201204) == 405 and 405 % 37 == 35 and 201204 % 37 == 35
assert 201204 not in sols

# No carries: digit sum 9 -> each column (top digit + bottom digit) <= 9, fold digits = column sums, digit sum 9
for n in range(1, 10**6):
    if ds(n) == 9:
        s = f"{n:06d}"
        cols = [int(s[i]) + int(s[i + 3]) for i in range(3)]
        assert all(c <= 9 for c in cols)
        assert fold(n) == cols[0] * 100 + cols[1] * 10 + cols[2] and ds(fold(n)) == 9

# ---- Solution 1: the 37-ladder up to 999 (27 numbers) ----
ladder = [37 * k + 6 for k in range(27)]
assert ladder[-1] == 968 and 37 * 27 + 6 > 999
assert [x for x in ladder if ds(x) == 9] == [117, 450]
assert ds(783) == 18

# Unfolding: a column with sum d splits d+1 ways
ways = lambda m: __import__('math').prod(int(c) + 1 for c in f"{m:03d}")
assert ways(117) == 2 * 2 * 8 == 32
assert ways(450) == 5 * 6 * 1 == 30
from collections import Counter
cnt = Counter(fold(n) for n in sols)
assert cnt == {117: 32, 450: 30}
assert 32 + 30 == 62

# ---- Solution 2: the nine shortcut ----
for k in range(30):
    assert (37 * k + 6) % 9 == (k + 6) % 9
assert [37 * k + 6 for k in range(27) if (37 * k + 6) % 9 == 0] == [117, 450, 783]
assert 6 + 3 * 37 == 117 and 9 * 37 == 333 and 117 + 333 == 450 and 450 + 333 == 783 and 783 + 333 > 999
assert 117 % 37 == 6 and 117 % 9 == 0

# ---- Traps ----
assert ways(450) == 30  # A: only 450
assert ways(117) == 32  # B: only 117
assert len([n for n in sols if n >= 1000]) == 60 and [n for n in sols if n < 1000] == [117, 450]  # C: top half never 000
assert ways(783) == 8 * 9 * 4 == 288 and 62 + 288 == 350  # E: counting 783 too

# ---- Variant: digits add to 9 and divisible by 37 ----
var = [n for n in range(1, 10**6) if ds(n) == 9 and n % 37 == 0]
assert len(var) == 64
assert [m for m in (333, 666, 999) if ds(m) == 9] == [333]
assert ways(333) == 4 * 4 * 4 == 64
assert Counter(fold(n) for n in var) == {333: 64}

# Examples used in "what are we asked"
assert ds(126) == 9 and 126 % 37 == 15
print("all checks pass: answer 62 (D); variant 64")
