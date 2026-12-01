"""Verify amc_practice_amc10_algebra_template:c6-056 (answer C = 1/2) and the variant (a1 = 3 -> 1)."""
from fractions import Fraction as F

def terms(a1, n):
    a = [a1]
    for _ in range(n - 1):
        a.append(a[-1] ** 2 - 2 * a[-1] + 2)
    return a

choices = [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(1)]
correct_index = 2

# --- terms via the "minus one squares" shortcut
a = terms(4, 8)
assert a[:4] == [4, 10, 82, 6562]
b = [x - 1 for x in a]
assert b[:4] == [3, 9, 81, 6561]
assert all(b[i + 1] == b[i] ** 2 for i in range(len(b) - 1))

# --- partial sums, exact
S = [F(0)]
for n, x in enumerate(a, start=1):
    S.append(S[-1] + F(2 ** (n - 1), x))
assert S[2] == F(9, 20)
assert S[3] == F(409, 820) and F(1, 2) == F(410, 820)
# Solution 1: squeeze. Each later share < 1/1000 of the one before (from term 4 on)
share = [F(2 ** (n - 1), x) for n, x in enumerate(a, start=1)]
assert share[3] == F(8, 6562)
for i in range(4, len(share)):
    assert share[i] < share[i - 1] / 1000
# tail from term 4 on < share4 * 1/(1 - 1/1000)
upper = S[3] + share[3] * F(1000, 999)
assert F(409, 820) > F(4987, 10000) and upper < F(5001, 10000)
inside = [c for c in choices if F(409, 820) < c < upper]
assert inside == [F(1, 2)]
print("partial sums:", [float(s) for s in S[1:6]])

# --- Solution 2: leftover = 1/2 - S_n = 2^n / (a_{n+1} - 2)
assert F(1, 2) == F(1, a[0] - 2)
for n in range(1, len(a)):
    assert F(1, 2) - S[n] == F(2 ** n, a[n] - 2), n
lefts = [F(1, 2) - S[n] for n in range(1, 4)]
assert lefts == [F(1, 4), F(1, 20), F(1, 820)]
assert F(2, 8) - F(2, 10) == F(4, 80) and F(4, 80) - F(4, 82) == F(8, 6560)
# identity: 1/(a-2) - 1/a = 2/(a(a-2)) and a(a-2) = next - 2
for x in range(3, 200):
    assert F(1, x - 2) - F(1, x) == F(2, x * (x - 2))
    assert x * (x - 2) == (x * x - 2 * x + 2) - 2
assert all(l > 0 for l in lefts)  # every partial sum below 1/2 -> 2/3 and 1 too big
assert choices[correct_index] == F(1, 2)

# bank's b-form identity
for x in range(2, 100):
    assert F(1, x + 1) == F(1, x - 1) - F(2, x * x - 1)

# --- traps
assert share[0] == choices[0]                 # A: first share only
assert F(1, a[0] - 1) == choices[1]           # B: 1/(a1 - 1) instead of 1/(a1 - 2)
assert all(s < F(1, 2) for s in S)            # D, E too big

# --- variant: a1 = 3 -> 3, 5, 17, 257 ; sum = 1/(3-2) = 1
v = terms(3, 8)
assert v[:4] == [3, 5, 17, 257]
assert [x - 1 for x in v[:4]] == [2, 4, 16, 256]
VS = [F(0)]
for n, x in enumerate(v, start=1):
    VS.append(VS[-1] + F(2 ** (n - 1), x))
assert VS[2] == F(11, 15) and 1 - VS[2] == F(4, 15) == F(4, 17 - 2)
for n in range(1, len(v)):
    assert 1 - VS[n] == F(2 ** n, v[n] - 2)
assert 1 - VS[-1] < F(1, 10 ** 30)
print("variant partial sums:", [float(s) for s in VS[1:6]])
print("all checks passed: answer C = 1/2, variant = 1")
