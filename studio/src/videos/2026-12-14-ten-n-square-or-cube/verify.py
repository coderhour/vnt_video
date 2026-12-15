"""Verify c1-271: for how many positive integers n <= 1000 is 10n a perfect square or a perfect cube?"""
from math import isqrt


def is_sq(x):
    return isqrt(x) ** 2 == x


def is_cube(x):
    r = round(x ** (1 / 3))
    return any((r + d) ** 3 == x for d in (-1, 0, 1))


def sixth(x):
    return is_sq(x) and is_cube(x)


# --- main question, brute force ---
sq = [n for n in range(1, 1001) if is_sq(10 * n)]
cu = [n for n in range(1, 1001) if is_cube(10 * n)]
both = [n for n in sq if n in cu]
ans = len(set(sq) | set(cu))
choices = [10, 11, 12, 13, 20]
correct_index = 2
assert ans == 12 == choices[correct_index], ans
assert len(sq) == 10 and both == [] and cu == [100, 800]
assert sq == [10, 40, 90, 160, 250, 360, 490, 640, 810, 1000]  # "ten, forty, ninety, ... up to one thousand"
assert 1000 in sq  # n can be one thousand itself
# asked L2: 10n runs 10, 20, 30 ... 10000
assert 10 * 1 == 10 and 10 * 1000 == 10000

# sol1-squares: squares that are multiples of 10, up to 10000 -> roots 10, 20, ..., 100
sq_targets = [x for x in range(10, 10001, 10) if is_sq(x)]
assert [isqrt(x) for x in sq_targets] == list(range(10, 101, 10))
assert 10 ** 2 == 100 and 20 ** 2 == 400 and 100 ** 2 == 10000
assert [x // 10 for x in sq_targets] == sq
# root of a square divisible by 10 is divisible by 10 (2, 5 prime)
assert all(isqrt(x) % 10 == 0 for x in sq_targets)

# sol1-cubes: cubes that are multiples of 10 up to 10000 -> 1000, 8000; 30^3 = 27000 too big
cu_targets = [x for x in range(10, 10001, 10) if is_cube(x)]
assert cu_targets == [1000, 8000]
assert 10 ** 3 == 1000 and 20 ** 3 == 8000 and 30 ** 3 == 27000 > 10000
assert [x // 10 for x in cu_targets] == [100, 800]
# sol1-overlap: 1000 and 8000 are not squares
assert not is_sq(1000) and not is_sq(8000)
assert 10 + 2 == 12

# sol2: n = 10 k^2 (k <= 10) and n = 100 m^3 (m in 1,2)
assert sq == [10 * k * k for k in range(1, 11)] and 10 * 11 ** 2 > 1000
assert cu == [100 * m ** 3 for m in (1, 2)] and 100 * 3 ** 3 > 1000
# x twos: square needs x odd; cube needs x+1 multiple of 3 -> x in 2,5,8,...
odd_and_cube = [x for x in range(0, 30) if x % 2 == 1 and (x + 1) % 3 == 0]
assert odd_and_cube[0] == 5 and [x for x in range(0, 10) if (x + 1) % 3 == 0][:3] == [2, 5, 8]
assert 2 ** 5 * 5 ** 5 == 100000 > 1000
# check via brute force on a bigger range: smallest n with 10n a sixth power is 100000
assert min(n for n in range(1, 200001) if sixth(10 * n)) == 100000

# traps
assert len(sq) == 10                      # A: squares only
assert len(sq) + 1 == 11                  # B: one of the two cubes
assert len(sq) + 3 == 13                  # D: as if thirty cubed counted
assert 30 ** 3 // 10 == 2700 > 1000       # "then n is two thousand seven hundred"
assert 2 * len(sq) == 20                  # E: squares counted twice

# --- variant: n <= 300, 2n a perfect square or a perfect cube ---
vsq = [n for n in range(1, 301) if is_sq(2 * n)]
vcu = [n for n in range(1, 301) if is_cube(2 * n)]
vans = len(set(vsq) | set(vcu))
assert vans == 15, vans
assert vsq == [2 * k * k for k in range(1, 13)] and len(vsq) == 12
assert vsq[:2] == [2, 8] and vsq[-1] == 288
assert vcu == [4, 32, 108, 256] == [4 * m ** 3 for m in range(1, 5)]
assert sorted(set(vsq) & set(vcu)) == [32]
assert 2 * 32 == 64 == 8 ** 2 == 4 ** 3
assert 12 + 4 - 1 == 15
assert vans != ans

print("all checks pass: answer", ans, "(choice C), variant", vans)
