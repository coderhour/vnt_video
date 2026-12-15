"""Verify c4-128: x^2+ax+b and x^2+bx+a share a real root; a, b integers in [-10, 10]. Answer 38 (D)."""
from sympy import symbols, gcd, Poly, real_roots

x = symbols('x')


def shares_real_root(p, q):
    """Brute force: the common roots are the roots of gcd(p, q); need a real one."""
    g = Poly(gcd(p, q), x)
    return g.degree() >= 1 and len(real_roots(g)) > 0


def count(f, g, lo, hi):
    pairs = [(a, b) for a in range(lo, hi + 1) for b in range(lo, hi + 1)
             if shares_real_root(f(a, b), g(a, b))]
    return pairs


# ---- main question ----
f = lambda a, b: x**2 + a*x + b
g = lambda a, b: x**2 + b*x + a
pairs = count(f, g, -10, 10)
assert len(pairs) == 38, len(pairs)
choices = [18, 20, 21, 38, 41]
assert choices.index(len(pairs)) == 3  # correct_index 3 = D

# Solution 1 case split: (a-b)(r-1) = 0
case1 = [a for a in range(-10, 11) if a*a - 4*a >= 0]
assert len(case1) == 18
assert [a for a in range(-10, 11) if a not in case1] == [1, 2, 3]
assert len([a for a in range(-10, 11) if a <= 0]) == 11
assert len([a for a in range(4, 11)]) == 7
case2 = [(a, -1 - a) for a in range(-10, 11) if -10 <= -1 - a <= 10]
assert len(case2) == 20 and case2[0] == (-10, 9) and case2[-1] == (9, -10)
assert not any(a == b for a, b in case2)          # a + a = -1 has no integer solution
assert set(pairs) == {(a, a) for a in case1} | set(case2)
# every case-2 pair really has root 1 in both
assert all(1 + a + b == 0 and 1 + b + a == 0 for a, b in case2)
# a != b pairs: the only common root is 1
for a, b in pairs:
    if a != b:
        G = Poly(gcd(f(a, b), g(a, b)), x)
        assert G.degree() == 1 and G.eval(1) == 0

# difference of the two quadratics = (a-b)(x-1)
from sympy import symbols as S, expand
A, B = S('A B')
assert expand((x**2 + A*x + B) - (x**2 + B*x + A) - (A - B)*(x - 1)) == 0

# trap sums
assert 21 + 20 == 41 and 18 + 20 == 38
# a = 1: x^2 + x + 1 has discriminant -3 (no real root)
assert 1 - 4 < 0

# figures used on screen
# a=2, b=-3: (x+3)(x-1) and (x-1)(x-2) meet at (1, 0)
assert expand((x + 3)*(x - 1) - f(2, -3)) == 0 and expand((x - 1)*(x - 2) - g(2, -3)) == 0
# a=3, b=1: meet above x=1 at height 1+3+1 = 5, no shared root
assert f(3, 1).subs(x, 1) == 5 == g(3, 1).subs(x, 1) and not shares_real_root(f(3, 1), g(3, 1))
# x^2+ax+a for a = 2 (no root), 4 (touches at -2), -2 (crosses)
assert not real_roots(Poly(f(2, 2), x)) and real_roots(Poly(f(4, 4), x)) == [-2, -2]
assert len(real_roots(Poly(f(-2, -2), x))) == 2
# grid lines a=b and a+b=-1 meet at (-1/2, -1/2), between dots

# ---- variant: x^2+ax+2b and x^2+bx+2a, a, b in [-5, 5]. Answer 14 ----
fv = lambda a, b: x**2 + a*x + 2*b
gv = lambda a, b: x**2 + b*x + 2*a
vp = count(fv, gv, -5, 5)
assert len(vp) == 14, len(vp)
assert expand(fv(A, B) - gv(A, B) - (A - B)*(x - 2)) == 0
v1 = [a for a in range(-5, 6) if a*a - 8*a >= 0]
assert v1 == [-5, -4, -3, -2, -1, 0]
v2 = [(a, -2 - a) for a in range(-5, 6) if -5 <= -2 - a <= 5]
assert len(v2) == 9 and v2[0] == (-5, 3) and v2[-1] == (3, -5)
assert (-1, -1) in v2  # the overlap
assert set(vp) == {(a, a) for a in v1} | set(v2)
assert 6 + 9 - 1 == 14
# x^2 - x - 2 = (x-2)(x+1): the shared pair (-1,-1) has root 2
assert expand(fv(-1, -1) - (x - 2)*(x + 1)) == 0
print("all checks pass: answer 38 (D); variant 14")
