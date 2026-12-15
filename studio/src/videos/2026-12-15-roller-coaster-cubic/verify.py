"""Checks for 2026-12-15-roller-coaster-cubic (amc_practice_amc10_algebra_template:c2-055).

f(x) = x(x-3)^2. How many real x satisfy f(f(f(f(x)))) = 4?  Answer 41 (choice D, index 3).
Variant: f(f(f(x))) = 0 -> 14.
"""
import sympy as sp
from fractions import Fraction as F

x = sp.symbols('x')
f = lambda e: e * (e - 3) ** 2


def distinct_real_roots(expr):
    p = sp.Poly(sp.expand(expr), x)
    return sp.Poly(sp.quo(p, sp.gcd(p, p.diff(x))), x).count_roots()  # square-free part


def iterate(n):
    e = x
    for _ in range(n):
        e = f(e)
    return e


# --- the graph: shape facts used on screen -----------------------------------
assert sp.expand(sp.diff(f(x), x) - 3 * (x - 1) * (x - 3)) == 0          # turns at x = 1 and x = 3
assert [f(v) for v in (0, 1, 3, 4)] == [0, 4, 0, 4]                   # peak 4 at 1, valley 0 at 3, back to 4 at 4
assert sp.expand(f(x) - 4 - (x - 4) * (x - 1) ** 2) == 0                  # f(x)=4: only x=1 (touch) and x=4
assert sp.expand(f(x) - x * (x - 3) ** 2) == 0                           # f(x)=0: only x=0 and x=3
assert distinct_real_roots(f(x) - 1) == 3                             # a middle height: 3 crossings
assert distinct_real_roots(f(x) - 2) == 3
assert distinct_real_roots(f(x) - 5) == 1 and distinct_real_roots(f(x) + 1) == 1
# the three solutions of f(x)=1 all lie strictly between 0 and 4 (and none is 1)
r1 = sorted(float(r) for r in sp.Poly(f(x) - 1, x).nroots() if abs(sp.im(r)) < 1e-12)
assert len(r1) == 3 and all(0 < r < 4 for r in r1) and all(abs(r - 1) > 0.1 for r in r1)
print("f(x)=1 roots:", [round(r, 3) for r in r1])

# --- main answer by exact algebra (square-free root count of degree-81 poly) --
counts = [distinct_real_roots(iterate(n) - 4) for n in range(1, 5)]
print("solutions of f^n(x)=4, n=1..4:", counts)
assert counts == [2, 5, 14, 41]
answer = counts[-1]
choices = [14, 27, 40, 41, 81]
assert choices.index(answer) == 3   # correct_index 3

# --- Solution 1: work backward, layer by layer (exact sets) -------------------
# (casus irreducibilis: the roots of f(u)=c are real but sympy writes them with i, so layers are tracked numerically)
# numeric continuation with high precision (np-free): roots of f(u)=c by sympy nroots
import mpmath as mp
mp.mp.dps = 60
def num_pre(c):
    rts = mp.polyroots([1, -6, 9, -c], maxsteps=200, extraprec=200)
    out = []
    for r in rts:
        if abs(mp.im(r)) < mp.mpf('1e-30'):
            out.append(mp.re(r))
    return out

lay = [mp.mpf(4)]
sz = []
for step in range(4):
    nxt = []
    for c in lay:
        if abs(c - 4) < mp.mpf('1e-40'):
            nxt += [mp.mpf(1), mp.mpf(4)]          # f(u)=4 exactly: u=1 (double) and u=4
        else:
            nxt += num_pre(c)
    # dedupe
    nxt.sort()
    ded = [nxt[0]]
    for v in nxt[1:]:
        if abs(v - ded[-1]) > mp.mpf('1e-30'):
            ded.append(v)
    lay = ded
    sz.append(len(lay))
    inner = [v for v in lay if abs(v - 4) > mp.mpf('1e-40')]
    assert all(0 < v < 4 for v in inner) and len(lay) - len(inner) == 1
print("backward layers:", sz)
assert sz == [2, 5, 14, 41]
# the rule "3 times the last, minus 1": every value has 3 pre-images, except 4 which has 2
a = 2
for _ in range(3):
    a = 3 * a - 1
assert a == 41
assert [2, 3 * 2 - 1, 3 * 5 - 1, 3 * 14 - 1] == [2, 5, 14, 41]

# --- Solution 2: first time you reach 4 ---------------------------------------
# x = 4 itself, or the ride first hits 4 at press k (k = 1..4): then press k-1 lands on 1,
# and f^(k-1)(x) = 1 has 3^(k-1) solutions (1 sits in the middle, nothing on the way is 0 or 4).
ones = [distinct_real_roots(iterate(k) - 1) for k in range(0, 4)]
print("solutions of f^k(x)=1, k=0..3:", ones)
assert ones == [1, 3, 9, 27]
assert 1 + sum(ones) == 41
assert sum(ones) == 40            # forget x = 4 itself -> trap 40

# --- traps ---------------------------------------------------------------------
assert counts[2] == 14            # A: stopped after three layers
assert 3 ** 3 == 27               # B: missed x = 4 in f(x)=4 -> 1, 3, 9, 27
lay_b = [1]
for _ in range(3):
    lay_b.append(lay_b[-1] * 3)
assert lay_b == [1, 3, 9, 27]
assert 1 + 3 + 9 + 27 == 40       # C: forgot x = 4 itself
assert 3 ** 4 == 81               # E: three solutions at every step

# --- variant: f(f(f(x))) = 0 -> 14 ----------------------------------------------
v = [distinct_real_roots(iterate(n)) for n in range(1, 4)]
print("solutions of f^n(x)=0, n=1..3:", v)
assert v == [2, 5, 14]
threes = [distinct_real_roots(iterate(k) - 3) for k in range(0, 3)]
assert threes == [1, 3, 9]        # first reach 0 from 3; 3 sits in the middle
assert 1 + sum(threes) == 14      # x = 0 itself + 1 + 3 + 9
assert [2, 3 * 2 - 1, 3 * 5 - 1] == [2, 5, 14]
print("all checks pass: answer 41, variant 14")
