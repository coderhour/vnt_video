"""Checks for amc_practice_amc10_mixed_template:c2-048:
how many n, 1 <= n <= 2024, have S(n) + S(2025 - n) divisible by 27?  Answer 984 (choice C, index 2)."""
import json
from collections import Counter
from math import prod
from pathlib import Path


def S(m):
    return sum(map(int, str(m)))


def carry_cols(a, b):
    """Columns (0 = ones) that carry out when adding a + b."""
    cols, c, k = [], 0, 0
    while a or b or c:
        c = 1 if a % 10 + b % 10 + c >= 10 else 0
        if c:
            cols.append(k)
        a //= 10; b //= 10; k += 1
    return tuple(cols)


def ways(s):
    """Digits 0-9 whose partner digit s - d is also a digit."""
    return [d for d in range(10) if 0 <= s - d <= 9]


def pairs(n, N, width):
    """Digit-pair totals of n and N - n, from the ones up."""
    a, b = str(n).zfill(width)[::-1], str(N - n).zfill(width)[::-1]
    return tuple(int(x) + int(y) for x, y in zip(a, b))


N = 2025
choices = [694, 840, 984, 1104, 1624]
good = [n for n in range(1, N) if (S(n) + S(N - n)) % 27 == 0]
assert len(good) == 984 == choices[2]

# hook, example
assert 1000 + 1025 == 999 + 1026 == 30 + 1995 == N
assert S(1000) + S(1025) == 9 and carry_cols(1000, 1025) == ()
assert S(999) + S(1026) == 36 and carry_cols(999, 1026) == (0, 1, 2) and 9 + 3 * 9 == 36
assert (S(30), S(1995)) == (3, 24) and 30 in good

# carry rule for all 2026 splits, n = 0..2025
for n in range(N + 1):
    cc = carry_cols(n, N - n)
    assert S(n) + S(N - n) == 9 + 9 * len(cc) and 3 not in cc
assert [9 + 9 * c for c in range(4)] == [9, 18, 27, 36]
assert [c for c in range(4) if (9 + 9 * c) % 27 == 0] == [2]

# every carry pattern: pair totals from the ones up, ways per column, product
cases = {
    (): ((5, 2, 0, 2), (6, 3, 1, 3), 54),
    (0,): ((15, 1, 0, 2), (4, 2, 1, 3), 24),
    (2,): ((5, 2, 10, 1), (6, 3, 9, 2), 324),
    (1, 2): ((5, 12, 9, 1), (6, 7, 10, 2), 840),
    (0, 2): ((15, 1, 10, 1), (4, 2, 9, 2), 144),
    (0, 1, 2): ((15, 11, 9, 1), (4, 8, 10, 2), 640),
}
count = Counter(carry_cols(n, N - n) for n in range(N + 1))
assert set(count) == set(cases)  # so ones+tens alone and tens alone never happen
for pat, (sums, w, total) in cases.items():
    assert tuple(len(ways(s)) for s in sums) == w and prod(w) == total == count[pat]
    assert all(pairs(n, N, 4) == sums for n in range(N + 1) if carry_cols(n, N - n) == pat)
assert ways(5) == list(range(0, 6)) and ways(12) == list(range(3, 10)) and ways(9) == list(range(10))
assert ways(1) == [0, 1] and ways(15) == [6, 7, 8, 9] and ways(10) == list(range(1, 10))
assert 840 + 144 == 984

# solution 2: take away
assert len(range(N + 1)) == 2026
assert carry_cols(0, N) == carry_cols(N, 0) == ()  # the two extra splits are no-carry splits
assert 2026 - 54 - 24 - 324 - 640 == 984

# traps
assert sum(1 for n in range(N + 1) if 9 * len(carry_cols(n, N - n)) % 27 == 0) == 54 + 640 == 694  # A: first 9 forgotten
assert 984 - 144 == 840  # B: case three missed
assert carry_cols(106, 1919) == (0, 2) and S(106) + S(1919) == 27  # a pair choice B misses
assert sum(1 for n in range(1, 2205) if (S(n) + S(2205 - n)) % 27 == 0) == 1104  # D: 2205 for 2025
assert sum(1 for n in range(1, N) if S(n) + S(N - n) >= 27) == 984 + 640 == 1624  # E
assert 36 % 27 != 0

# variant: 324, 1 <= n <= 323 -> 120
V = 324
vt = [n for n in range(1, V) if (S(n) + S(V - n)) % 27 == 0]
assert S(V) == 9 and len(vt) == 120 == 5 * 8 * 3
assert all(S(n) + S(V - n) == 9 + 9 * len(carry_cols(n, V - n)) and 2 not in carry_cols(n, V - n) for n in range(V + 1))
assert all(carry_cols(n, V - n) == (0, 1) and pairs(n, V, 3) == (14, 11, 2) for n in vt)
assert (ways(14), ways(11), ways(2)) == ([5, 6, 7, 8, 9], list(range(2, 10)), [0, 1, 2])

# script limits
scenes = json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58
print("all checks pass: answer 984 (C); variant 120")
