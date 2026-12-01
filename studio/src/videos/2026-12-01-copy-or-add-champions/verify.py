"""Verify amc_practice_amc10_mock_test_template:c2-034 (Stern's diatomic sequence).
f(1)=1, f(2n)=f(n), f(2n+1)=f(n)+f(n+1). Largest f(n) for 1<=n<=100?  Choices 13,17,19,21,34; correct_index 3 (21).
"""
N = 1100
f = {1: 1}
for n in range(2, N):
    f[n] = f[n // 2] if n % 2 == 0 else f[n // 2] + f[n // 2 + 1]

choices = [13, 17, 19, 21, 34]
best = max(f[n] for n in range(1, 101))
assert best == 21 and choices.index(best) == 3
assert [n for n in range(1, 101) if f[n] == 21] == [85]

# table on screen (n = 1..16)
assert [f[n] for n in range(1, 17)] == [1, 1, 2, 1, 3, 2, 3, 1, 4, 3, 5, 2, 5, 3, 4, 1]
assert f[3] == 2 and f[5] == 3

# Solution 1: champions chain 2n +/- 1 alternating, values Fibonacci
chain = [1, 3, 5, 11, 21, 43, 85, 171]
assert all(chain[i + 1] == 2 * chain[i] + (1 if i % 2 == 0 else -1) for i in range(len(chain) - 1))
vals = [f[c] for c in chain]
assert vals == [1, 2, 3, 5, 8, 13, 21, 34]
fib = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
# champion of block [2^k, 2^(k+1)-1] is fib[k+2]; chain[k] lies in block k
for k in range(8):
    lo, hi = 2 ** k, 2 ** (k + 1) - 1
    assert lo <= chain[k] <= hi
    assert max(f[n] for n in range(lo, hi + 1)) == fib[k + 1] == vals[k]
# worked lines
assert f[21] == f[10] + f[11] == f[5] + f[11] == 3 + 5
assert f[43] == f[21] + f[22] == f[21] + f[11] == 8 + 5
assert f[85] == f[42] + f[43] == f[21] + f[43] == 8 + 13
assert chain[-1] == 171 > 100

# Solution 2: neighbor pairs (f(n), f(n+1)) for n in block k: bigger <= fib[k+1], smaller <= fib[k]
for n in range(1, 2 ** 9):
    k = n.bit_length() - 1
    x, y = f[n], f[n + 1]
    assert max(x, y) <= fib[k + 1] and min(x, y) <= fib[k], n
    # children pairs
    assert (f[2 * n], f[2 * n + 1]) == (x, x + y)
    assert (f[2 * n + 1], f[2 * n + 2]) == (x + y, y)
limits = [fib[k + 1] for k in range(7)]
assert limits == [1, 2, 3, 5, 8, 13, 21]
assert all(f[n] <= 21 for n in range(1, 128))

# traps
assert max(f[n] for n in range(1, 65)) == 13 and f[43] == 13   # A: stops at 64
assert f[77] == 17 and f[83] == 19                               # B, C: real values, not max
assert f[171] == 34                                              # E: next champion, past 100
assert f[100] == 7 and f[100] == f[50] == f[25]                  # f(100) is small
# all wrong choices are below 21 or out of range
assert all(f[n] != 34 for n in range(1, 101))

# Variant: n <= 200 -> 34 at n = 171
assert max(f[n] for n in range(1, 201)) == 34
assert [n for n in range(1, 201) if f[n] == 34] == [171]
assert 171 == 2 * 85 + 1 and f[171] == f[85] + f[86] and f[86] == f[43] == 13
assert all(f[n] <= 34 for n in range(1, 256))
print("all checks pass: answer 21 (D), variant 34")
