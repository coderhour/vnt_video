"""Checks for 2026-12-28-fours-sevens-two-ways (amc_practice_amc10_number_theory_template:c4-101).
Positive n <= 100 written as 4a + 7b (a, b >= 0) in exactly two ways: how many? Answer 28 (B)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def ways(n, p=4, q=7):
    return [(a, b) for b in range(n // q + 1) for a in range(n // p + 1) if p * a + q * b == n]


W = {n: ways(n) for n in range(1, 101)}
exactly = lambda k: [n for n in W if len(W[n]) == k]

# answer vs bank
choices = [27, 28, 55, 64, 73]
two = exactly(2)
assert len(two) == 28 and choices.index(len(two)) == 1

# worked example and trade
assert W[50] == [(9, 2), (2, 6)]
assert 7 * 4 == 4 * 7 == 28

# solution 1: unique bottom (b <= 3), chain of trades
assert [7 * b for b in range(4)] == [0, 7, 14, 21]
assert [7 * b % 4 for b in range(4)] == [0, 3, 2, 1]
for n, w in W.items():
    if w:
        [(a0, b0)] = [p for p in w if p[1] < 4]
        assert w == [(a0 - 7 * k, b0 + 4 * k) for k in range(a0 // 7 + 1)]
        assert (len(w) == 2) == (7 <= a0 <= 13)
grid = [[4 * a + 7 * b for a in range(7, 14)] for b in range(4)]
flat = sorted(sum(grid, []))
assert grid == [[28, 32, 36, 40, 44, 48, 52], [35, 39, 43, 47, 51, 55, 59],
                [42, 46, 50, 54, 58, 62, 66], [49, 53, 57, 61, 65, 69, 73]]
assert flat == two and flat[0] == 28 and flat[-1] == 73 == 13 * 4 + 3 * 7

# solution 2: sevens start at r; r+4 sevens fit, r+8 do not
windows = [(7 * (r + 4), 7 * (r + 8) - 1) for r in range(4)]
assert windows == [(28, 55), (35, 62), (42, 69), (49, 76)]
for r, (lo, hi) in enumerate(windows):
    assert hi - lo + 1 == 28 and hi <= 100
    nums = [n for n in range(lo, hi + 1) if n % 4 == 7 * r % 4]
    assert nums == grid[r] and len(nums) == 7
    assert nums == [n for n in two if n % 4 == 7 * r % 4]
assert 8 * 7 == 56

# traps
one = exactly(1)
assert len(one) == 27                                                   # A
assert sorted(4 * a + 7 * b for a in range(7) for b in range(4)) == [0] + one
assert len(one) + len(two) == 55                                        # C
more = [n for n in W if len(W[n]) >= 3]
assert len(more) == 36 and {len(W[n]) for n in more} == {3, 4}
assert len(two) + len(more) == 64                                       # D
assert max(two) == 73                                                   # E

# variant: 3a + 5b, 1 <= n <= 30, exactly two ways -> 11
assert 5 * 3 == 3 * 5 == 15
v = [n for n in range(1, 31) if len(ways(n, 3, 5)) == 2]
vg = [[3 * a + 5 * b for a in range(5, 10)] for b in range(3)]
assert vg == [[15, 18, 21, 24, 27], [20, 23, 26, 29, 32], [25, 28, 31, 34, 37]]
assert [sum(n <= 30 for n in row) for row in vg] == [5, 4, 2]
assert sorted(n for row in vg for n in row if n <= 30) == v and len(v) == 11

# script shape
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 98  # captions show digits, so they are shorter
print(f'all checks pass: answer 28 (B), variant 11, {len(lines)} lines')
