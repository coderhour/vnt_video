"""Checks every number in the video. Bank: amc_practice_amc10_number_theory_template:c3-020 -> C, 150."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
R = range(1, 61)
good = {(m, n) for m in R for n in R if (2**m + 3**n) % 35 == 0}
assert len(good) == 150 == 30 * 5
CHOICES = [75, 120, 150, 300, 450]
assert CHOICES[2] == 150

# hook, "ordered" example
assert 2**5 + 3**1 == 35 == 2**3 + 3**3 and 2**1 + 3**5 == 245 == 7 * 35

# solution 1: remainder cycles
assert [2**k % 7 for k in range(1, 7)] == [2, 4, 1] * 2
assert [3**k % 7 for k in range(1, 13)] == [3, 2, 6, 4, 5, 1] * 2
assert [2**k % 5 for k in range(1, 9)] == [2, 4, 3, 1] * 2
assert [3**k % 5 for k in range(1, 9)] == [3, 4, 2, 1] * 2
for n in R:
    ms7 = {m % 3 for m in R if (2**m + 3**n) % 7 == 0}
    assert len(ms7) == (1 if n % 2 else 0)
    ms5 = {m % 4 for m in R if (2**m + 3**n) % 5 == 0}
    assert len(ms5) == 1
    if n % 2:
        assert ms5 == {n % 4}
    assert sum((m, n) in good for m in R) == (5 if n % 2 else 0)
assert [m for m in range(1, 13) if (2**m + 3) % 7 == 0] == [2, 5, 8, 11]
assert [m for m in range(1, 13) if (2**m + 3) % 5 == 0] == [1, 5, 9]
assert [m for m in R if (m, 1) in good] == [5, 17, 29, 41, 53]
assert len({(m % 3, m % 4) for m in range(1, 13)}) == 12  # the 3 x 4 table holds 1..12 once each

# solution 2: the slide (m, n) -> (m - 2, n + 2)
assert 4 * 9 == 36 == 35 + 1
for m in range(3, 61):
    for n in range(1, 59):
        old, new = 2**m + 3**n, 2 ** (m - 2) + 3 ** (n + 2)
        assert 4 * new == old + 35 * 3**n
        assert (old % 35 == 0) == (new % 35 == 0)
REM = [2**m % 35 for m in range(1, 13)]
assert REM == [2, 4, 8, 16, 32, 29, 23, 11, 22, 9, 18, 1] and len(set(REM)) == 12
assert 2**13 % 35 == 2 and REM.index(32) + 1 == 5 and 26 not in REM
TILE = {(m, n) for m, n in good if m <= 12 and n <= 12}
assert TILE == {(5, 1), (3, 3), (1, 5), (11, 7), (9, 9), (7, 11)}

# traps
assert 60 * 5 == 300 and 30 * 15 == 450 and 30 * 4 == 120 and 15 * 5 == 75 and 60 // 15 == 4
n_odd_five_only = sum(1 for n in R if n % 2 for m in R if (2**m + 3**n) % 5 == 0)
assert n_odd_five_only == 450

# variant: same remainder when divided by 35, 1..36
V = [(m, n) for m in range(1, 37) for n in range(1, 37) if 2**m % 35 == 3**n % 35]
assert len(V) == 54 == 18 * 3 and all(n % 2 == 0 for _, n in V)
assert [m for m, n in V if n == 2] == [10, 22, 34] and 2**10 % 35 == 9
assert all(sum(b == n for _, b in V) == 3 for n in range(2, 37, 2))

# script limits
s = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in s["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(s["captions"]) <= set(lines), set(s["captions"]) - set(lines)
print("all checks pass:", len(lines), "lines")
