"""mn = 2m + 2n -> 3 (C). Variant mn = 4m + 4n -> 5."""
def pos(k): 
    # smaller one is at most 2k, larger = k*s/(s-k); a box of 5k*k covers every solution
    N = k * k + k + 5
    return [(m, n) for m in range(1, N) for n in range(1, N) if m * n == k * m + k * n]
choices = [1, 2, 3, 4, 6]
S = pos(2)
assert S == [(3, 6), (4, 4), (6, 3)] and len(S) == choices[2]
# bound: (m-k)(n-k) = k^2, so every factor is at most k^2 in size
for k in (2, 4):
    for m in range(-20, 21):
        for n in range(-20, 21): assert (m - k) * (n - k) == m * n - k * m - k * n + k * k
fac = [(a, 4 // a) for a in range(1, 5) if 4 % a == 0]
assert fac == [(1, 4), (2, 2), (4, 1)] and [(a + 2, b + 2) for a, b in fac] == S
assert max((m - 2) * (n - 2) for m in range(1, 50) for n in range(1, 50) if m < 2 and n < 2) == 1 < 4
assert 3 * 6 == 18 == 2 * 3 + 2 * 6 and (2 * 3, 2 * 6) == (6, 12)
# solution 2: smaller side m <= n means mn <= 4n, m <= 4
def test(m): return [n for n in range(-100, 1000) if m * n == 2 * m + 2 * n]
assert test(2) == [] and test(1) == [-2] and test(3) == [6] and test(4) == [4]
low = [(m, n) for m in range(1, 5) for n in test(m) if n >= m]
assert low == [(3, 6), (4, 4)] and {p for a, b in low for p in ((a, b), (b, a))} == set(S)
# traps
assert len([p for p in S if p[0] == p[1]]) == choices[0]
assert len(low) == choices[1] and 2 * len(low) == choices[3]
allf = [(a, 4 // a) for a in range(-4, 5) if a and 4 % a == 0]
assert len(allf) == choices[4] and (-1, -4) in allf and (-1 + 2, -4 + 2) == (1, -2)
assert all(min(a + 2, b + 2) <= 0 for a, b in allf if a < 0)
# variant
T = pos(4); d = [a for a in range(1, 17) if 16 % a == 0]
assert d == [1, 2, 4, 8, 16] and T == [(a + 4, 16 // a + 4) for a in d] == [(5, 20), (6, 12), (8, 8), (12, 6), (20, 5)]
assert len(T) == 5 and (1 - 4) ** 2 == 9 < 16
print("OK 3, variant 5")
