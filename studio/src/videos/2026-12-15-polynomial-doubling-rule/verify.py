"""verify.py for 2026-12-15-polynomial-doubling-rule (amc_practice_amc10_mock_test_template:c3-007)."""
import json, pathlib, sympy as sp
x = sp.symbols('x')
choices = [96, 192, 240, 288, 480]; correct_index = 3

# --- brute force: general polynomial of degree <= 6 with unknown coefficients, solve the identity
def solve_family(k, m, deg=6):
    """(x - k) f(2x) = m (x - 1) f(x) for all x; return the solution space."""
    cs = sp.symbols(f'a0:{deg+1}')
    f = sum(c*x**i for i, c in enumerate(cs))
    eqs = sp.Poly(sp.expand((x-k)*f.subs(x, 2*x) - m*(x-1)*f), x).all_coeffs()
    sol = sp.solve(eqs, cs, dict=True)[0]
    return sp.factor(f.subs(sol)), cs

fam, _ = solve_family(8, 8)
free = sorted(fam.free_symbols - {x}, key=str)
assert len(free) == 1, fam               # one-parameter family c*(x-2)(x-4)(x-8)
c = sp.symbols('c')
fam = fam.subs(free[0], c)  # rename
assert sp.simplify(fam / ((x-2)*(x-4)*(x-8))).free_symbols <= {c}, fam   # family = (const) * (x-2)(x-4)(x-8)
f_gen = c*(x-2)*(x-4)*(x-8)
assert sp.expand((x-8)*f_gen.subs(x, 2*x) - 8*(x-1)*f_gen) == 0
cval = sp.solve(sp.Eq(f_gen.subs(x, 3), 15), c)[0]
assert cval == 3
f = f_gen.subs(c, cval)
ans = f.subs(x, 10)
assert ans == 288 and choices[correct_index] == 288
print("f(x) =", sp.factor(f), " f(10) =", ans)

# --- solution 1 narration numbers
F = sp.Function('F')
# x = 1: left (1-8) f(2) = -7 f(2); right 8*0*f(1) = 0
assert 1 - 8 == -7 and 8*(1-1) == 0
# x = 2: (2-8) f(4) = -6 f(4); right 8*(2-1) f(2) = 8 f(2)
assert 2 - 8 == -6 and 8*(2-1) == 8
# x = 4: (4-8) f(8) = -4 f(8); right 8*(4-1) f(4) = 24 f(4)
assert 4 - 8 == -4 and 8*(4-1) == 24
assert f.subs(x, 2) == f.subs(x, 4) == f.subs(x, 8) == 0
# degree: leading a x^d -> left x * a (2x)^d = 2^d a x^(d+1), right 8 a x^(d+1): 2^d = 8 -> d = 3
assert [d for d in range(10) if 2**d == 8] == [3]
# f(3): (3-2)(3-4)(3-8) = 1 * -1 * -5 = 5
assert (3-2, 3-4, 3-8) == (1, -1, -5) and (3-2)*(3-4)*(3-8) == 5
assert 15 / 5 == 3
# f(10) = 3 * 8 * 6 * 2
assert (10-2, 10-4, 10-8) == (8, 6, 2) and 3*8*6*2 == 288 and 8*6*2 == 96

# --- solution 2: f = (x-2)(x-4)(x-8) g(x) -> g(2x) = g(x)
g = sp.Function('g')
P = (x-2)*(x-4)*(x-8)
lhs = (x-8)*P.subs(x, 2*x)          # times g(2x)
rhs = 8*(x-1)*P                       # times g(x)
assert sp.expand(lhs - 8*(x-1)*(x-2)*(x-4)*(x-8)) == 0
assert sp.expand(lhs - rhs) == 0      # same factors on both sides -> g(2x) = g(x)
# 2x-2 = 2(x-1), 2x-4 = 2(x-2), 2x-8 = 2(x-4): 2*2*2 = 8
assert 2*2*2 == 8
# g(2x) = g(x) for polynomial g -> b_k (2^k - 1) = 0 -> only constant
for k in range(1, 10):
    assert 2**k - 1 != 0
# ratio f(10)/f(3) = 96/5; 15 * 96/5 = 288
assert sp.Rational(96, 5) == P.subs(x, 10) / P.subs(x, 3)
assert 15 * sp.Rational(96, 5) == 288

# --- traps (every choice = 96 c)
assert [ch / 96 for ch in choices] == [1, 2, 2.5, 3, 5]
assert 96 * 1 == 96                     # A: assume c = 1 (bank note)
assert 15 / 3 == 5 and 5 * 96 == 480    # E: divide 15 by 3 instead of 5 (bank note)
assert 2 * 5 == 10 and sp.Rational(5, 2) * 5 == sp.Rational(25, 2)  # B -> f(3)=10, C -> f(3)=12.5
assert 2*96 == 192 and sp.Rational(5, 2)*96 == 240

# --- variant: (x - 4) f(2x) = 4 (x - 1) f(x), f(3) = -5, find f(7)
vfam, _ = solve_family(4, 4)
vfree = sorted(vfam.free_symbols - {x}, key=str)
assert len(vfree) == 1
vg = c*(x-2)*(x-4)
assert sp.expand((x-4)*vg.subs(x, 2*x) - 4*(x-1)*vg) == 0
assert sp.expand(vfam.subs(vfree[0], 1) / vg.subs(c, 1)).is_constant()
assert [d for d in range(10) if 2**d == 4] == [2]
# x=1: (1-4) f(2) = -3 f(2) = 0 ; x=2: (2-4) f(4) = -2 f(4) = 4*1*f(2) = 0
assert 1-4 == -3 and 2-4 == -2 and 4*(2-1) == 4
assert (3-2)*(3-4) == -1
vc = sp.solve(sp.Eq(vg.subs(x, 3), -5), c)[0]
assert vc == 5
vans = vg.subs(c, vc).subs(x, 7)
assert (7-2, 7-4) == (5, 3) and 5*5*3 == 75 and vans == 75
print("variant f(7) =", vans)

# --- off-scale / leak: no figure before the pause (algebra only), nothing to check numerically
nj = pathlib.Path(__file__).with_name('narration.json')
if nj.exists():
    n = json.loads(nj.read_text())
    lines = [l for s in n['scenes'] for l in s['lines']]
    print("lines:", len(lines), "max caption chars:", max(len(l) for l in lines))
    # answer word must not appear before its reveal line
    idx = next(i for i, l in enumerate(lines) if l.startswith('Two hundred eighty-eight'))
    assert not any('two hundred eighty-eight' in l.lower() and 'choice' not in l.lower() for l in lines[:idx]), "leak"
    vidx = next(i for i, l in enumerate(lines) if l.startswith('Seventy-five'))
    assert not any('seventy-five' in l.lower() for l in lines[:vidx])
print("ALL OK")
