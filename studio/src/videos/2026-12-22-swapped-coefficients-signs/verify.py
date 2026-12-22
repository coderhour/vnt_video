"""Verify amc_practice_amc10_algebra_template:c6-105 and its variant.

ax + by = 1, bx + ay = 2, 1 <= a, b <= 20. Count (a, b) with a solution x >= 0, y >= 0.
Answer 200 (choice B, correct_index 1).
"""
from fractions import Fraction as F


def solutions(a, b, r1, r2):
    """Solutions of ax + by = r1, bx + ay = r2: None if none, 'many' if infinite, else (x, y)."""
    det = a * a - b * b
    if det == 0:
        # a == b (both positive): a(x + y) = r1 and a(x + y) = r2
        return 'many' if r1 == r2 else None
    x = F(r1 * a - b * r2, det)
    y = F(a * r2 - b * r1, det)
    assert a * x + b * y == r1 and b * x + a * y == r2
    return (x, y)


def count(r1, r2, n=20, strict=False, signs=True):
    c = 0
    for a in range(1, n + 1):
        for b in range(1, n + 1):
            s = solutions(a, b, r1, r2)
            if s is None:
                continue
            if s == 'many':
                c += 1
                continue
            x, y = s
            if not signs:
                c += 1
            elif strict and x > 0 and y > 0:
                c += 1
            elif not strict and x >= 0 and y >= 0:
                c += 1
    return c


# --- main question -----------------------------------------------------------
choices = [180, 200, 220, 380, 400]
correct_index = 1
ans = count(1, 2)
assert ans == 200 == choices[correct_index], ans

# a = b: no solution (a(x+y) = 1 and = 2)
assert all(solutions(a, a, 1, 2) is None for a in range(1, 21))

# Solution 1 (elimination): x = (a - 2b)/(a^2 - b^2), y = (2a - b)/(a^2 - b^2)
for a in range(1, 21):
    for b in range(1, 21):
        if a != b:
            x, y = solutions(a, b, 1, 2)
            assert x == F(a - 2 * b, a * a - b * b)
            assert y == F(2 * a - b, a * a - b * b)
            # Solution 2 (add / subtract): x + y = 3/(a+b), x - y = -1/(a-b) = 1/(b-a)
            assert x + y == F(3, a + b)
            assert x - y == F(1, b - a)
            ok = x >= 0 and y >= 0
            # both >= 0  <=>  |x - y| <= x + y  <=>  a + b <= 3|a - b|  <=>  a >= 2b or b >= 2a
            assert ok == (abs(x - y) <= x + y) == (a + b <= 3 * abs(a - b)) == (a >= 2 * b or b >= 2 * a)

# count a >= 2b by columns: b = 1..10 gives 19, 17, ..., 1
cols = [sum(1 for a in range(1, 21) if a >= 2 * b) for b in range(1, 21)]
assert cols[:10] == [19, 17, 15, 13, 11, 9, 7, 5, 3, 1] and sum(cols[10:]) == 0
assert sum(cols) == 100 == 10 ** 2
half = sum(1 for a in range(1, 21) for b in range(1, 21) if a >= 2 * b)
other = sum(1 for a in range(1, 21) for b in range(1, 21) if b >= 2 * a)
assert half == other == 100
assert sum(1 for a in range(1, 21) for b in range(1, 21) if a >= 2 * b and b >= 2 * a) == 0

# sample pairs used on screen
assert solutions(5, 2, 1, 2) == (F(1, 21), F(8, 21))   # 5 >= 4: works
assert solutions(3, 2, 1, 2) == (F(-1, 5), F(4, 5))    # 3 < 4: x negative
assert solutions(2, 1, 1, 2) == (F(0), F(1))           # a = 2b: x = 0 exactly
assert solutions(1, 3, 1, 2) == (F(5, 8), F(1, 8))     # b >= 2a: works too

# --- traps ---------------------------------------------------------------------
assert count(1, 2, strict=True) == 180            # A: strict > 0 drops a = 2b and b = 2a (20 pairs)
assert sum(1 for a in range(1, 21) for b in range(1, 21) if a == 2 * b or b == 2 * a) == 20
assert 200 + 20 == 220                            # C: adding the 20 pairs a = b (no solution)
assert count(1, 2, signs=False) == 380            # D: every a != b, no sign check
assert 20 * 20 == 400                             # E: every pair

# --- variant: ax + by = 1, bx + ay = 3, 1..20 -> 126 -------------------------
v = count(1, 3)
assert v == 126, v
for a in range(1, 21):
    for b in range(1, 21):
        if a != b:
            x, y = solutions(a, b, 1, 3)
            assert x + y == F(4, a + b) and x - y == F(2, b - a)
            assert (x >= 0 and y >= 0) == (a >= 3 * b or b >= 3 * a)
vcols = [sum(1 for a in range(1, 21) if a >= 3 * b) for b in range(1, 21)]
assert vcols[:6] == [18, 15, 12, 9, 6, 3] and sum(vcols) == 63
assert 2 * 63 == 126
print("all checks pass: answer 200, variant 126")
