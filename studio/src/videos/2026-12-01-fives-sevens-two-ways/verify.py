"""Checks for 2026-12-01-fives-sevens-two-ways (amc_practice_amc10_number_theory_template:c1-509).
5x + 7y = n, 1 <= n <= 100: how many n have exactly 2 solutions in nonnegative integers? Answer 35 (E)."""

def sols(n, a=5, b=7, lo=0):
    return [(x, y) for y in range(lo, n // b + 1) for x in [(n - b * y) // a]
            if x >= lo and a * x + b * y == n]

def count(k, N, a=5, b=7, lo=0):
    return sum(len(sols(n, a, b, lo)) == k for n in range(1, N + 1))

# --- brute force answer vs bank
choices = [25, 28, 30, 34, 35]
ans = count(2, 100)
assert ans == 35 and choices.index(ans) == 4
two = [n for n in range(1, 101) if len(sols(n)) == 2]

# --- intro hook: more than thirty
assert ans > 30

# --- worked example 72: (13,1) and (6,6), nothing else
assert sols(72) == [(13, 1), (6, 6)]
assert 13 * 5 + 7 == 72 and 6 * 5 + 6 * 7 == 72
# trade: 7 fives = 5 sevens
assert 7 * 5 == 5 * 7 == 35

# --- solution 1: bottom solution (y0 in 0..4) unique; remainders of 0..4 sevens
assert [7 * y for y in range(5)] == [0, 7, 14, 21, 28]
assert [7 * y % 5 for y in range(5)] == [0, 2, 4, 1, 3]
for n in range(1, 101):
    s = sols(n)
    bottoms = [p for p in s if p[1] <= 4]
    assert len(bottoms) <= 1
    if s:
        x0, y0 = bottoms[0]
        # chain: bottom, then x0//7 trades
        assert len(s) == x0 // 7 + 1
        assert sorted(s) == sorted((x0 - 7 * k, y0 + 5 * k) for k in range(x0 // 7 + 1))
grid = {(x0, y0): 5 * x0 + 7 * y0 for x0 in range(7, 14) for y0 in range(5)}
assert len(grid) == 35 and len(set(grid.values())) == 35
assert min(grid.values()) == 35 and max(grid.values()) == 93 == 13 * 5 + 4 * 7
assert sorted(grid.values()) == two
assert grid[(13, 1)] == 72

# --- solution 2: windows by remainder; y starts at r, window 7(r+5) .. 7(r+10)-1
total = 0
windows = {}
for r in range(5):
    lo, hi = 7 * (r + 5), 7 * (r + 10) - 1
    nums = [n for n in range(lo, hi + 1) if n % 5 == 7 * r % 5]
    assert hi - lo + 1 == 35 and len(nums) == 7
    assert all(len(sols(n)) == 2 for n in nums)
    windows[r] = (lo, hi, nums)
    total += len(nums)
assert windows[0][:2] == (35, 69) and windows[0][2] == [35, 40, 45, 50, 55, 60, 65]
assert windows[1][:2] == (42, 76) and windows[1][2][0] == 42 and windows[1][2][-1] == 72
assert windows[4][:2] == (63, 97) and windows[4][2][-1] == 93
assert total == 35 and sorted(sum((w[2] for w in windows.values()), [])) == two

# --- traps (what you'd get if ...)
assert count(2, 100, lo=1) == 34                       # D: x, y >= 1
assert sum(1 for x0 in range(7, 13) for y0 in range(5)) == 30   # C: grid stops at 12 fives
assert 7 * 4 == 28                                      # B: drop the zero-sevens row
assert sum(1 for x0 in range(7, 14) for y0 in range(1, 5)) == 28
assert (35 // 7) * 5 == 25                               # A: every seventh number per window

# --- variant: 3x + 4y = n, 1 <= n <= 25, exactly 2 -> 10
assert 4 * 3 == 3 * 4 == 12
v = [n for n in range(1, 26) if len(sols(n, 3, 4)) == 2]
assert len(v) == 10, v
vg = {y0: [3 * x0 + 4 * y0 for x0 in range(4, 8)] for y0 in range(3)}
assert vg == {0: [12, 15, 18, 21], 1: [16, 19, 22, 25], 2: [20, 23, 26, 29]}
assert sorted(n for row in vg.values() for n in row if n <= 25) == v
print("all checks pass: answer 35 (E), variant 10")
