"""Verify c1-870: list starts at 12, equal whole-number jumps up, average 30. How many lists?"""
from fractions import Fraction as F

def lists(start, avg, limit=2000):
    out = []
    for d in range(1, limit):            # "goes up": jump >= 1
        for n in range(1, limit):
            xs = [start + d * k for k in range(n)]
            if xs[-1] > 4 * avg: break
            if F(sum(xs), n) == avg:
                out.append((d, xs))
    return out

L = lists(12, 30)
jumps = [d for d, _ in L]
assert jumps == [1, 2, 3, 4, 6, 9, 12, 18, 36], jumps
assert all(xs[-1] == 48 for _, xs in L)          # last number is always 48
choices = [6, 8, 9, 18, 36]; correct_index = 2
assert len(L) == choices[correct_index] == 9
assert [xs for d, xs in L if d == 36][0] == [12, 48]   # two-number list
assert (12 + 48) / 2 == 30 and 48 - 12 == 36 and 30 - 12 == 18 and 48 - 30 == 18

# sol1-try narration: jump 6
avg = lambda xs: F(sum(xs), len(xs))
assert avg([12, 18, 24, 30]) == 21
assert avg([12, 18, 24, 30, 36, 42]) == 27
assert avg([12, 18, 24, 30, 36, 42, 48]) == 30
assert 12 + 48 == 18 + 42 == 24 + 36 == 60
# jump 5 skips 48: ... 42, 47, 52
seq5 = [12 + 5 * k for k in range(10)]
assert 17 in seq5 and 42 in seq5 and 47 in seq5 and 52 in seq5 and 48 not in seq5 and 36 % 5 != 0
# divisor pairs of 36
assert [(a, 36 // a) for a in range(1, 7) if 36 % a == 0] == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
# sol2 grid: 36 = 2*2*3*3, 3 x 3 grid
assert 2 * 2 * 3 * 3 == 36
grid = [[2**i * 3**j for i in range(3)] for j in range(3)]
assert grid == [[1, 2, 4], [3, 6, 12], [9, 18, 36]]
assert sorted(v for r in grid for v in r) == jumps and 3 * 3 == 9

# traps (as spoken)
div = lambda m: [d for d in range(1, m + 1) if m % d == 0]
assert len(div(30 - 12)) == 6          # 6: treat 30 as the last number, climb 18
assert 48 - 12 == 36                   # 36: the climb itself
assert len([d for d in div(36) if d != 36]) == 8   # 8: drop the jump of 36
assert 30 - 12 == 18                   # 18: the gap from 12 to 30

# variant: starts at 3, average 27 -> last 51, climb 48 = 2^4 * 3 -> 5 * 2 = 10
V = lists(3, 27)
assert all(xs[-1] == 51 for _, xs in V)
assert 27 - 3 == 24 and 51 - 3 == 48 and 2 * 2 * 2 * 2 * 3 == 48 and 5 * 2 == 10
assert len(V) == len(div(48)) == 10
print("jumps:", jumps, "-> 9 lists; variant:", [d for d, _ in V], "-> 10 lists. OK")
