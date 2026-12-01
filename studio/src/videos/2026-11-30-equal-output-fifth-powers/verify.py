"""Verify amc_practice_amc10_algebra_template:c2-061 and its variant.

a^3-3a = b^3-3b = c^3-3c = k, a,b,c distinct nonzero reals. Find (a^5+b^5+c^5)/(abc).
Answer 15 (choice E, correct_index 4).
"""
import json
from fractions import Fraction
import numpy as np
import sympy as sp

bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json"))
qs = bank["questions"] if isinstance(bank, dict) else bank
q = next(x for x in qs if x["id"] == "c2-061")
assert q["correct_index"] == 4 and q["choices"][4] == "\\(15\\)"

# 1) Numeric brute force over many k: real distinct nonzero roots of t^3-3t-k.
rng = np.random.default_rng(1)
valid = 0
for k in np.concatenate([rng.uniform(-3, 3, 4000), [1.0, -1.0, 0.5]]):
    r = np.roots([1, 0, -3, -k])
    if np.max(np.abs(r.imag)) > 1e-9:
        assert abs(k) > 2 - 1e-6          # three real roots only when |k| <= 2
        continue
    r = np.sort(r.real)
    if np.min(np.diff(r)) < 1e-6 or np.min(np.abs(r)) < 1e-9:
        continue
    valid += 1
    a, b, c = r
    for x in r:
        assert abs(x**3 - 3*x - k) < 1e-9
    assert abs((a**5 + b**5 + c**5) / (a*b*c) - 15) < 1e-6
    # every intermediate fact used in the video
    assert abs(a*a + a*b + b*b - 3) < 1e-9 and abs(b*b + b*c + c*c - 3) < 1e-9
    assert abs(a + b + c) < 1e-9
    assert abs(a*b + b*c + c*a + 3) < 1e-9
    assert abs(a*a + b*b + c*c - 6) < 1e-9
    assert abs(a**3 + b**3 + c**3 - 3*k) < 1e-9
    assert abs(a*b*c - k) < 1e-9
    assert abs(a**4 + b**4 + c**4 - 18) < 1e-8
    assert abs(a**5 + b**5 + c**5 - 15*k) < 1e-8
assert valid > 1000
# k = 0 gives roots 0, +-sqrt3: excluded by "none of them 0"
assert sorted(np.round(np.roots([1, 0, -3, 0]).real, 9)) == sorted([-round(3**.5, 9), 0.0, round(3**.5, 9)])

# Concrete example (k = 1): roots 2cos20, 2cos100, 2cos140
ex = [2*np.cos(np.radians(d)) for d in (20, 100, 140)]
assert all(abs(x**3 - 3*x - 1) < 1e-12 for x in ex)
assert abs(sum(x**5 for x in ex) / np.prod(ex) - 15) < 1e-9

# 2) Symbolic checks of each algebra step (Solution 1)
a, b, c, k, t = sp.symbols("a b c k t")
assert sp.expand((a - b)*(a**2 + a*b + b**2) - (a**3 - b**3)) == 0
assert sp.expand((a**2 + a*b + b**2) - (b**2 + b*c + c**2) - (a - c)*(a + b + c)) == 0
cc = -a - b
assert sp.expand(a*b + b*cc + cc*a + (a**2 + a*b + b**2)) == 0        # = -(a^2+ab+b^2)
assert sp.expand(a**3 + b**3 + cc**3 - 3*a*b*cc) == 0                 # sum of cubes = 3abc when sum 0
assert sp.expand(a**3 + b**3 - (a + b)**3 + 3*a*b*(a + b)) == 0
# a^5 = a^2 * a^3 = a^2(3a+k) = 3a^3 + k a^2 ; sum = 3*3k + 6k = 15k
assert sp.expand(a**2*(3*a + k) - (3*a**3 + k*a**2)) == 0

# 3) Solution 2: Vieta + power-sum ladder S_n = 3 S_{n-2} + k S_{n-3}
poly = sp.expand((t - a)*(t - b)*(t - c))
assert sp.expand(poly - (t**3 - (a+b+c)*t**2 + (a*b+b*c+c*a)*t - a*b*c)) == 0
S = {0: 3, 1: 0, 2: 6}
for n in (3, 4, 5):
    S[n] = sp.expand(3*S[n-2] + k*S[n-3])
assert S[3] == 3*k and S[4] == 18 and S[5] == 15*k
assert sp.simplify(S[5] / k) == 15

# 4) Trap choices ("what you'd get if ...")
def ladder(e2, n=5):
    # roots of t^3 + e2 t - k  (e1 = 0, e3 = k): S_n = -e2 S_{n-2} + k S_{n-3}
    T = {0: 3, 1: 0, 2: -2*e2}
    for m in range(3, n + 1):
        T[m] = sp.expand(-e2*T[m-2] + k*T[m-3])
    return T
assert sp.simplify(ladder(-3)[5] / k) == 15
assert sp.simplify(ladder(3)[5] / k) == -15          # sign slip: machine a^3 + 3a (so ab+bc+ca = +3, squares -6) -> A
assert sp.simplify((3*(3*k)) / k) == 9                # dropped the k a^2 piece -> D (9k)
assert sp.simplify(15*k / (3*k)) == 5                 # abc taken as 3k (sum of cubes) -> C
assert sp.simplify(ladder(3)[5] / (3*k)) == -5        # both slips -> B
traps = {"-15": -15, "-5": -5, "5": 5, "9": 9}
assert sorted(traps.values()) == [-15, -5, 5, 9]

# 5) Variant: a^3-6a = b^3-6b = c^3-6c, distinct reals. a^4+b^4+c^4 = 72.
for kk in np.concatenate([rng.uniform(-8, 8, 4000), [1.0]]):
    r = np.roots([1, 0, -6, -kk])
    if np.max(np.abs(r.imag)) > 1e-9:
        assert abs(kk) > 4*2**.5 - 1e-6
        continue
    r = np.sort(r.real)
    if np.min(np.diff(r)) < 1e-6:
        continue
    x, y, z = r
    assert abs(x + y + z) < 1e-9 and abs(x*y + y*z + z*x + 6) < 1e-9
    assert abs(x*x + y*y + z*z - 12) < 1e-9
    assert abs(x**4 + y**4 + z**4 - 72) < 1e-7
assert sp.expand(a*(6*a + k) - (6*a**2 + k*a)) == 0   # a^4 = 6a^2 + k a ; sum = 6*12 + k*0

print("all checks pass: answer 15 (E); variant 72")
