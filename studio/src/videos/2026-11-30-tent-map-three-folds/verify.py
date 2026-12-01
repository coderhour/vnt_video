"""Verify amc_practice_amc10_mock_test_template:c1-664 and its variant (exact arithmetic)."""
from fractions import Fraction as F

def f(x):
    return 1 - abs(2 * x - 1)

def it(x, n):
    for _ in range(n):
        x = f(x)
    return x

def solve_exact(n, line):
    """All x in [0,1] with f^n(x) = line(x), line linear. f^n is linear on [k/2^n, (k+1)/2^n]."""
    N = 2 ** n
    sols = set()
    for k in range(N):
        a, b = F(k, N), F(k + 1, N)
        ga, gb = it(a, n) - line(a), it(b, n) - line(b)  # g = f^n - line is linear on the piece
        if ga == gb:
            assert ga != 0
            continue
        t = ga / (ga - gb)  # zero of linear g at a + t(b-a)
        if 0 <= t <= 1:
            sols.add(a + t * (b - a))
    return sorted(sols)

# --- pieces of f(f(f(x))): 8 pieces of width 1/8, each sweeping fully between 0 and 1
for k in range(9):
    assert it(F(k, 8), 3) == (0 if k % 2 == 0 else 1)
# linear between breakpoints (check midpoints)
for k in range(8):
    m = F(2 * k + 1, 16)
    assert it(m, 3) == (it(F(k, 8), 3) + it(F(k + 1, 8), 3)) / 2
# piece formulas: up pieces (k even) 8x - k, down pieces (k odd) k + 1 - 8x
for k in range(8):
    for x in (F(k, 8), F(2 * k + 1, 16), F(k + 1, 8)):
        assert it(x, 3) == (8 * x - k if k % 2 == 0 else k + 1 - 8 * x)
# also: f(x) has 2 pieces, f(f(x)) has 4
for k in range(5):
    assert it(F(k, 4), 2) == (0 if k % 2 == 0 else 1)

# --- main question
sols = solve_exact(3, lambda x: x / 2)
print("solutions:", [str(s) for s in sols])
assert sols == [F(0), F(4, 17), F(4, 15), F(8, 17), F(8, 15), F(12, 17), F(4, 5), F(16, 17)]
assert len(sols) == 8
# piece-by-piece closed forms: up piece k -> x = 2k/15, down piece k -> x = 2(k+1)/17
closed = sorted({F(2 * k, 15) if k % 2 == 0 else F(2 * (k + 1), 17) for k in range(8)})
assert closed == sols
# each closed form lies in its own piece
for k in range(8):
    x = F(2 * k, 15) if k % 2 == 0 else F(2 * (k + 1), 17)
    assert F(k, 8) <= x <= F(k + 1, 8), k
    assert it(x, 3) == x / 2
# the end check: line y=x/2 is between 0 and 1/2, never reaches 1, touches 0 only at x=0
for k in range(9):
    x = F(k, 8)
    assert (it(x, 3) == x / 2) == (k == 0)
# piece 1 [0,1/8]: only x=0 (line ends at 1/16, zigzag at 1)
assert [s for s in sols if s <= F(1, 8)] == [0]

# brute force cross-check: dense sign-change scan (floats) + count root at 0
M = 800000
cnt = 0
prev = it(0.0, 3) - 0.0
for i in range(1, M + 1):
    x = i / M
    cur = it(x, 3) - x / 2
    if prev == 0 or prev * cur < 0:
        cnt += 1
    prev = cur
assert cnt == 8, cnt

# answer vs bank
choices = [4, 6, 7, 8, 9]
correct_index = 3
assert choices[correct_index] == len(sols)

# trap values
assert len(solve_exact(2, lambda x: x / 2)) == 4      # 4: f(f(x)) instead of three f's
assert 2 * 3 == 6                                     # 6: 2 pieces times 3 applications (adding, not doubling)
assert len([s for s in sols if s != 0]) == 7          # 7: dropping the endpoint root x = 0
assert len(sols) + 1 == 9                             # 9: counting x = 0 twice

# --- variant: f(f(x)) = 1 - x
vs = solve_exact(2, lambda x: 1 - x)
print("variant:", [str(s) for s in vs])
assert vs == [F(1, 5), F(1, 3), F(3, 5), F(1)]
# piece formulas of f(f(x)): 4x, 2-4x, 4x-2, 4-4x
for k, g in enumerate([lambda x: 4 * x, lambda x: 2 - 4 * x, lambda x: 4 * x - 2, lambda x: 4 - 4 * x]):
    for x in (F(k, 4), F(2 * k + 1, 8), F(k + 1, 4)):
        assert it(x, 2) == g(x)
# endpoint values used on screen: at x = 1 both are 0; at x = 3/4 zigzag 1 vs line 1/4
assert it(F(1), 2) == 0 and 1 - F(1) == 0
assert it(F(3, 4), 2) == 1
print("all checks pass: answer 8 (choice D); variant answer 4")
