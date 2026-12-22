"""Checks for 2026-12-22-squares-over-threes: sum of n^2 / 3^n = 3/2 (bank answer C)."""
from fractions import Fraction as F

N = 200  # partial sums out to n = 200: the tail after that is far below 1e-80

def partial(f, r, n=N):
    return sum(F(f(k), r ** k) for k in range(1, n + 1))

def close(x, target, tol=F(1, 10**60)):
    return abs(x - target) < tol

# --- the question: closed forms, then brute-force partial sums ---
G, T, S = F(1, 2), F(3, 4), F(3, 2)
assert close(partial(lambda k: 1, 3), G)
assert close(partial(lambda k: k, 3), T)
assert close(partial(lambda k: k * k, 3), S)
choices = [F(3, 4), F(1), F(3, 2), F(2), F(3)]
assert choices.index(S) == 2  # bank correct_index = 2 (C)

# --- solution 1: shift and subtract (exact identities, term by term) ---
# G - G/3 leaves only 1/3
assert G - G / 3 == F(1, 3)
# S - S/3: tops n^2 - (n-1)^2 = 2n - 1 (3, 5, 7 for n = 2, 3, 4)
assert [k * k - (k - 1) ** 2 for k in range(1, 5)] == [1, 3, 5, 7]
odd = partial(lambda k: 2 * k - 1, 3)
assert close(S - S / 3, odd) and close(odd, 2 * T - G)
# T - T/3: tops k - (k-1) = 1, so (2/3) T = G
assert T - T / 3 == G
assert 2 * T - G == 1 and F(2, 3) * S == 1
# the coincidence 2T = S holds for ratio 1/3 only; the video never uses it
assert 2 * T == S

# quick check after solution 1: first three terms = 10/9 > 1, running total rises toward 3/2
first3 = F(1, 3) + F(4, 9) + F(9, 27)
assert first3 == F(10, 9) and first3 > 1
runs = [partial(lambda k: k * k, 3, n) for n in range(1, 11)]
assert all(a < b < S for a, b in zip(runs, runs[1:]))
print("running totals:", [round(float(x), 3) for x in runs])

# --- solution 2: staircase (columns) ---
# a tail 1/3^k + 1/3^(k+1) + ... = (3/2) * 1/3^k  (e.g. from 1/9: 1/6)
for k in range(1, 8):
    assert close(sum(F(1, 3 ** j) for j in range(k, k + N)), F(3, 2) / 3 ** k)
assert close(sum(F(1, 3 ** j) for j in range(2, 2 + N)), F(1, 6)) and F(1, 6) == F(3, 2) * F(1, 9)
# T: row n = n copies of 1/3^n ; column k = 1/3^n for n >= k
cols_T = sum(sum(F(1, 3 ** n) for n in range(k, N)) for k in range(1, N))
assert close(cols_T, T) and close(F(3, 2) * G, T)
# S: row n = 1, 3, ..., 2n-1 over 3^n ; column k = (2k-1)/3^n for n >= k
for n in range(1, 30):
    assert sum(range(1, 2 * n, 2)) == n * n
cols_S = sum(sum(F(2 * k - 1, 3 ** n) for n in range(k, N)) for k in range(1, 120))
assert close(cols_S, S, F(1, 10**40))
top_edge = partial(lambda k: 2 * k - 1, 3)  # 1/3 + 3/9 + 5/27 + ...
assert close(top_edge, 1) and close(F(3, 2) * top_edge, S)

# --- traps ---
assert F(3, 4) == T                        # A: sum of n/3^n
assert F(1) == F(2, 3) * S                 # B: two-thirds of S, last step skipped
assert 2 * T + G == 2                      # D: add G instead of subtracting
assert F(3, 2) * (2 * T + G) == 3          # E: same slip, then finish
assert first3 > F(3, 4) and first3 > 1     # A, B too small
assert all(x < 2 for x in runs)            # D, E too big (total never passes 3/2)

# --- variant: sum of n^2 / 2^n = 6 ---
G2, T2, S2 = F(1), F(2), F(6)
assert close(partial(lambda k: 1, 2), G2, F(1, 10**40))
assert close(partial(lambda k: k, 2), T2, F(1, 10**40))
assert close(partial(lambda k: k * k, 2), S2, F(1, 10**40))
assert T2 - T2 / 2 == G2               # half of T is G
assert S2 - S2 / 2 == 2 * T2 - G2 == 3  # half of S is 2T - G = 3
assert 2 * T2 != S2                     # no 2T = S coincidence here
print("all checks passed: S = 3/2, variant = 6")
