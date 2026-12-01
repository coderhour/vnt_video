"""Verify amc_practice_amc10_algebra_template:c6-082 (answer 29, choice C) and the variant (f(n)=0 -> 49)."""
from itertools import product
from math import comb

N = 256
f = {1: 1}
for n in range(2, N):
    f[n] = f[n // 2] + (1 if n % 2 == 0 else -1)

# --- main question: brute force
ones = [n for n in range(1, N) if f[n] == 1]
assert len(ones) == 29
choices = [20, 28, 29, 36, 64]
assert choices[2] == 29  # bank correct_index 2

# --- intro examples
assert f[2] == 2 and f[3] == 0

# --- Solution 1: paths of win (x2, +1 point) / lose (x2+1, -1 point) steps from 1
def path_back(n):
    steps = []
    while n > 1:
        steps.append("W" if n % 2 == 0 else "L")
        n //= 2
    return steps[::-1]

# worked example 22: 1 -W-> 2 -L-> 5 -L-> 11 -W-> 22, score 1+1-1-1+1 = 1
assert path_back(22) == ["W", "L", "L", "W"]
seq = [1]
for s in path_back(22):
    seq.append(2 * seq[-1] + (s == "L"))
assert seq == [1, 2, 5, 11, 22] and f[22] == 1

# every path of k steps gives a distinct number in [2^k, 2^(k+1)-1]
seen = {}
for k in range(0, 9):
    for steps in product("WL", repeat=k):
        n, score = 1, 1
        for s in steps:
            n = 2 * n + (s == "L")
            score += 1 if s == "W" else -1
        assert 2 ** k <= n <= 2 ** (k + 1) - 1
        assert n not in seen
        seen[n] = steps
        if n < N:
            assert f[n] == score
# 7 all-lose steps: 1,3,7,...,255 ; 8 steps reach >= 256
x, chain = 1, [1]
for _ in range(7):
    x = 2 * x + 1
    chain.append(x)
assert chain == [1, 3, 7, 15, 31, 63, 127, 255]
assert min(n for n, s in seen.items() if len(s) == 8) == 256
# every n < 256 is reached by exactly one path of <= 7 steps
assert sorted(n for n, s in seen.items() if len(s) <= 7) == list(range(1, 256))

# counts by number of steps for score 1
by_k = {k: [n for n in ones if len(path_back(n)) == k] for k in range(8)}
assert by_k[0] == [1]
assert by_k[2] == [5, 6]
assert by_k[4] == [19, 21, 22, 25, 26, 28]
assert len(by_k[6]) == 20 and by_k[6][0] == 71 and by_k[6][-1] == 120
assert all(not by_k[k] for k in (1, 3, 5, 7))
assert [comb(2 * j, j) for j in range(4)] == [1, 2, 6, 20]
assert 6 * 5 * 4 // (3 * 2 * 1) == 20
assert 1 + 2 + 6 + 20 == 29

# --- Solution 2: binary digits after the leading 1 (0 -> +1, 1 -> -1)
for n in range(1, N):
    tail = bin(n)[3:]
    assert f[n] == 1 + tail.count("0") - tail.count("1")
assert bin(22)[2:] == "10110"
assert bin(256)[2:] == "1" + "0" * 8 and bin(255)[2:] == "1" * 8

# --- traps
assert len(by_k[6]) == 20                 # A: only six-step (7 binary digits) numbers
assert len(ones) - 1 == 28                # B: forgot n = 1
assert 36 > 29                            # D: too many
assert 2 ** 6 == 64                       # E: all six-step paths, balanced or not
assert len([n for n in range(64, 128)]) == 64

# --- variant: f(n) = 0 for n < 256  -> 49
zeros = [n for n in range(1, N) if f[n] == 0]
assert len(zeros) == 49
zk = {k: len([n for n in zeros if len(path_back(n)) == k]) for k in range(8)}
assert zk == {0: 0, 1: 1, 2: 0, 3: 3, 4: 0, 5: 10, 6: 0, 7: 35}
assert [n for n in zeros if len(path_back(n)) == 1] == [3]
assert [comb(1, 1), comb(3, 1), comb(5, 2), comb(7, 3)] == [1, 3, 10, 35]
assert 7 * 6 * 5 // 6 == 35
assert 1 + 3 + 10 + 35 == 49
print("all checks pass: answer 29 (C), variant 49")
