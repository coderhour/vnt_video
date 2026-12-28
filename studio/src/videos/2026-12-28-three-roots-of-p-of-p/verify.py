"""Checks for 2026-12-28-three-roots-of-p-of-p (amc_practice_amc10_mock_test_template:c2-003).

P(x) = x^2 + 4x + c. For how many real c does P(P(x)) = 0 have exactly three
different real solutions? Bank: index 1 = 1 (only c = 0).
"""
import json
from fractions import Fraction as F
from pathlib import Path

import sympy as sp

x, c, t, m = sp.symbols('x c t m', real=True)


def count(cv, b=4):
    """Exact number of distinct real roots of P(P(x)) for P = x^2 + b x + cv, by brute force."""
    P = lambda z: z**2 + b * z + sp.nsimplify(cv)
    return len(set(sp.real_roots(sp.Poly(sp.expand(P(P(x))), x))))


def solutions(cv, b=4):
    P = lambda z: z**2 + b * z + cv
    return {r for r in sp.solve(sp.expand(P(P(x))), x) if r.is_real}


# --- answer. The count can only change where the number of distinct real roots changes, i.e. at real
# zeros of the discriminant of P(P(x)) in c; so test every zero and one point in every gap.
def cs_with_three(b):
    pp = sp.expand((x**2 + b * x + c) ** 2 + b * (x**2 + b * x + c) + c)
    zeros = sorted(set(sp.real_roots(sp.Poly(sp.discriminant(pp, x), c))))
    gaps = [zeros[0] - 1] + [(p + q) / 2 for p, q in zip(zeros, zeros[1:])] + [zeros[-1] + 1]
    assert all(count(g, b) != 3 for g in gaps)
    return zeros, [z for z in zeros if count(z, b) == 3]


zeros, good = cs_with_three(4)
assert zeros == [0, 3, 4] and good == [0]
for k in range(-48, 48):  # sweep as a second check
    v = F(k, 8)
    assert count(v) == (4 if v < 0 else 3 if v == 0 else 2 if v < 3 else 1 if v == 3 else 0), v
choices = [0, 1, 2, 3, 4]
assert choices[1] == len(good) == 1

# --- solution 1
assert sp.expand((x + 2) ** 2 + c - 4 - (x**2 + 4 * x + c)) == 0
bottom = sp.expand((c - 4) ** 2 + 4 * (c - 4) + c)
assert sp.expand((c - 4) ** 2) == c**2 - 8 * c + 16
assert bottom == c**2 - 3 * c and sp.factor(bottom) == c * (c - 3)
assert set(sp.solve(x**2 + 4 * x, x)) == {0, -4} and 0 - 4 == -4
assert solutions(0) == {0, -4, -2}
assert sp.solve(x**2 + 4 * x + 4, x) == [-2]                    # P(x) = -4 touches at x = -2
assert set(sp.solve(x**2 + 4 * x + 3, x)) == {-1, -3} and 3 - 4 == -1
assert solutions(3) == {-2}
# one root only (c = 4): root -2 is below the lowest value 0, no solutions; c > 4: no roots
assert count(4) == 0 and count(5) == 0

# --- solution 2: t = sqrt(4 - c) > 0
for r in (-2 + t, -2 - t):
    assert sp.expand(r**2 + 4 * r + 4 - t**2) == 0
assert sp.expand((t - 2) * (t + 1)) == t**2 - t - 2 == sp.expand((-2 - t) + t**2)
assert [r for r in sp.solve(t**2 - t - 2, t) if r > 0] == [2] and 4 - 2**2 == 0

# --- wrong choices
assert count(-1) == 4 and count(1) == 2      # A = 0: the pairs 4 and 2 exist, but so does 3
assert len(sp.solve(bottom, c)) == 2         # C = 2: kept both c = 0 and c = 3
assert count(3) == 1
assert sp.Poly(x**2 + 4 * x + c, x).coeff_monomial(x) == 4   # E = 4: coefficient of x (D = 3: solutions asked for)

# --- variant: P = x^2 + 12x + c, exactly three solutions -> c = 27
vz, vg = cs_with_three(12)
assert vz == [27, 32, 36] and vg == [27]
assert sp.expand((x + 6) ** 2 + c - 36 - (x**2 + 12 * x + c)) == 0
assert sp.expand(m**2 + 12 * m + (m + 36)) == sp.expand((m + 4) * (m + 9)) == m**2 + 13 * m + 36
assert set(sp.solve(x**2 + 12 * x + 32, x)) == {-4, -8} and 32 - 36 == -4 and count(32, 12) == 1
assert set(sp.solve(x**2 + 12 * x + 27, x)) == {-3, -9} and 27 - 36 == -9 and -9 + 36 == 27

# --- script format
d = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
tl = json.loads((Path(__file__).resolve().parents[3] / 'public' / Path(__file__).resolve().parent.name / 'timeline.json').read_text())
caps = [l['caption'] for s in tl['scenes'] for l in s['lines']]  # the 2-line limit is about the caption, not the spoken words
assert len(lines) <= 58 and max(map(len, caps)) <= 100, (len(lines), max(caps, key=len))

print(f'all checks pass: {len(good)} value of c (choice B); variant c = {vg[0]}; {len(lines)} lines')
