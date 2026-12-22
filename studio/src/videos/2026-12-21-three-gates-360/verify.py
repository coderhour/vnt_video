"""Verification for amc_practice_amc10_number_theory_template:c3-004.
For how many n, 1 <= n <= 360, is n^3 + n^2 - n - 1 divisible by 360?  Choices 8, 12, 16, 24, 32 (correct E = 32).
Variant: n^3 - n^2 - n + 1 divisible by 180, 1 <= n <= 180 -> 16.
Run: python3 verify.py (asserts everything spoken or shown)."""

def f(n):
    return n ** 3 + n ** 2 - n - 1

good = [n for n in range(1, 361) if f(n) % 360 == 0]
assert len(good) == 32
choices = [8, 12, 16, 24, 32]
assert choices.index(len(good)) == 4  # bank correct_index

# --- factoring (sol1-factor) ---
for n in range(-50, 400):
    assert n ** 3 + n ** 2 == n ** 2 * (n + 1)
    assert -n - 1 == -1 * (n + 1)
    assert f(n) == (n + 1) * (n ** 2 - 1) == (n - 1) * (n + 1) ** 2
assert 8 + 4 - 2 - 1 == 9 == f(2) and 1 * 3 ** 2 == 9
assert f(1) == 0  # n = 1 gives zero, a multiple of 360

# --- 360 = 8 * 9 * 5 and "multiple of 360 <=> multiple of 8, 9 and 5" ---
assert 8 * 9 * 5 == 360
for m in range(0, 100000):
    assert (m % 360 == 0) == (m % 8 == 0 and m % 9 == 0 and m % 5 == 0)

# --- gates (remainders that pass) ---
def passing(mod, g=f):
    return [r for r in range(mod) if g(r) % mod == 0]
assert passing(8) == [1, 3, 5, 7]            # eight gate: n odd
assert f(5) == 4 * 6 ** 2 == 144 == 18 * 8  # brief example (gate 8)
assert passing(9) == [1, 2, 5, 8]            # nine gate
assert passing(5) == [1, 4]                  # five gate
for n in range(1, 361):                      # gates depend only on the remainder
    assert (f(n) % 8 == 0) == (n % 2 == 1)
    assert (f(n) % 5 == 0) == (n % 10 in (1, 4, 6, 9))
    assert (f(n) % 8 == 0 and f(n) % 5 == 0) == (n % 10 in (1, 9))
    assert (f(n) % 9 == 0) == (n % 9 in (1, 2, 5, 8))
# eight-gate reasoning: odd n -> (n+1)^2 has 4, (n-1) has 2
for n in range(1, 361, 2):
    assert (n + 1) ** 2 % 4 == 0 and (n - 1) % 2 == 0
# exactly one of n-1, n, n+1 is a multiple of 3
for n in range(1, 361):
    assert sum((n + d) % 3 == 0 for d in (-1, 0, 1)) == 1
assert [r for r in range(9) if (r + 1) % 3 == 0] == [2, 5, 8]

# --- Solution 1: last digits 1 or 9, blocks of 90 ---
ends1 = list(range(1, 91, 10)); ends9 = list(range(9, 91, 10))
assert ends1 == [1, 11, 21, 31, 41, 51, 61, 71, 81]
assert [x % 9 for x in ends1] == [1, 2, 3, 4, 5, 6, 7, 8, 0]
assert [x % 9 for x in ends9] == [0, 1, 2, 3, 4, 5, 6, 7, 8]
assert sum(x % 9 in (1, 2, 5, 8) for x in ends1) == 4
assert sum(x % 9 in (1, 2, 5, 8) for x in ends9) == 4
block = [n for n in range(1, 91) if f(n) % 360 == 0]
assert len(block) == 8
for k in range(4):
    assert [n + 90 * k for n in block] == [n for n in good if 90 * k < n <= 90 * (k + 1)]
assert 360 // 90 == 4 and 4 * 8 == 32
assert len([n for n in range(1, 361) if n % 10 in (1, 9)]) == 72

# --- Solution 2: fingerprints ---
prints = {(n % 8, n % 9, n % 5) for n in range(1, 361)}
assert len(prints) == 360
assert 4 * 4 * 2 == 32
# each pick of one passing remainder per gate is exactly one passing n
picks = {(a, b, c) for a in passing(8) for b in passing(9) for c in passing(5)}
assert len(picks) == 32 == len({(n % 8, n % 9, n % 5) for n in good}) and picks == {(n % 8, n % 9, n % 5) for n in good}

# --- traps ---
assert 2 * 2 * 2 == 8          # only remainders +-1 at every gate
# NOT 'n^2 - 1 thinking': n^2 - 1 really passes 16 n (gate 8 lets every odd n through), so never say 8 comes from it
assert len([n for n in range(1, 361) if (n * n - 1) % 360 == 0]) == 16
assert passing(8, lambda n: n * n - 1) == [1, 3, 5, 7]
assert 4 * 3 * 1 == 12         # miss remainder 1 at nine and 4 at five
assert 2 * 4 * 2 == 16         # only 1 and 7 at the eight gate
assert 4 * 3 * 2 == 24         # miss remainder 1 at the nine gate
assert 19 in good and 19 % 9 == 1 and 19 % 5 == 4
assert f(19) == 18 * 20 ** 2 == 7200 == 20 * 360
assert 11 in good and 11 % 8 == 3 and f(11) == 10 * 12 ** 2 == 1440 == 4 * 360
# 8: n = 11 has remainder 3 by eight (not +-1), and 2 by nine (not +-1)
assert 11 % 9 == 2
# each trap count is really wrong
for wrong in (8, 12, 16, 24):
    assert wrong != len(good)

# --- Variant ---
def g(n):
    return n ** 3 - n ** 2 - n + 1
for n in range(-50, 400):
    assert g(n) == (n - 1) * (n ** 2 - 1) == (n - 1) ** 2 * (n + 1)
assert 4 * 9 * 5 == 180
vgood = [n for n in range(1, 181) if g(n) % 180 == 0]
assert len(vgood) == 16
assert passing(4, g) == [1, 3]
assert passing(9, g) == [1, 4, 7, 8]
assert passing(5, g) == [1, 4]
assert 2 * 4 * 2 == 16
print("all checks pass:", len(good), good[:8], "variant", len(vgood))
