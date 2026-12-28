#!/usr/bin/env python3
"""Checks for 2026-12-28-cubic-with-squared-roots (amc_practice_amc10_algebra_template:c1-694).

r, s, t are the roots of x^3 - 3x^2 + 4x - 1 = 0; Q is monic with roots r^2, s^2, t^2. Q(1) = 9 (choice D, index 3).
Variant: x^3 - 2x^2 - x + 5 = 0, same Q, Q(4) = 27.
"""
import json
from pathlib import Path

import numpy as np
import sympy as sp

x, y, r, s, t = sp.symbols("x y r s t")
CHOICES = [-9, -1, 1, 9, 10]
P = x**3 - 3 * x**2 + 4 * x - 1


def q_poly(p):
    """Monic cubic whose roots are the squares, straight from Vieta (independent of both solutions)."""
    _, a, b, c = sp.Poly(p, x).all_coeffs()
    e1, e2, e3 = -a, b, -c
    return sp.expand(y**3 - (e1**2 - 2 * e2) * y**2 + (e2**2 - 2 * e1 * e3) * y - e3**2)


# --- answer: numeric roots, then exact ---
roots = np.roots([1, -3, 4, -1])
num = np.prod(1 - roots**2)
assert abs(num - 9) < 1e-9 and CHOICES.index(9) == 3
Q = q_poly(P)
assert Q == y**3 - y**2 + 10 * y - 1 and Q.subs(y, 1) == 9
# "one root is a messy decimal, and two are complex"
real = [z.real for z in roots if abs(z.imag) < 1e-9]
assert len(real) == 1 and 0.31 < real[0] < 0.32 and sp.Poly(P, x).is_irreducible
# "three different numbers" (r^2, s^2, t^2)
assert sp.discriminant(Q, y) != 0

# --- solution 1 ---
assert sp.expand((1 - r) * (1 + r) - (1 - r**2)) == 0
assert sp.expand((-1 - r) + (1 + r)) == 0 and (-1) ** 3 == -1
assert [1, -3, 4, -1] and 1 - 3 + 4 - 1 == P.subs(x, 1) == 1
assert -1 - 3 - 4 - 1 == P.subs(x, -1) == -9
assert abs(np.prod(1 - roots) - 1) < 1e-9 and abs(np.prod(1 + roots) - 9) < 1e-9
assert 1 * 9 == 9

# --- solution 2: x(x^2 + 4) = 3x^2 + 1, square, y = x^2 ---
assert sp.expand(x**3 + 4 * x - (3 * x**2 + 1) - P) == 0
assert sp.expand(x * (x**2 + 4) - (x**3 + 4 * x)) == 0
assert sp.expand(y * (y + 4) ** 2 - (3 * y + 1) ** 2 - Q) == 0 and sp.LC(Q, y) == 1
assert 1 * 5**2 == 25 and 3 + 1 == 4 and 4**2 == 16 and 25 - 16 == 9
assert Q.subs(y, 3) == 3 * 7**2 - 10**2  # "Q of three" needs no root signs this way

# --- traps ---
assert P.subs(x, 1) * P.subs(x, -1) == -9 == CHOICES[0]   # A: no sign flip
assert Q.subs(y, 0) == 0 * 4**2 - 1**2 == -1 == CHOICES[1]  # B: Q(0)
assert P.subs(x, 1) == CHOICES[2]                         # C: stops at P(1)
assert 1 + 9 == CHOICES[4]                                # E: adds

# --- variant ---
V = x**3 - 2 * x**2 - x + 5
assert V.subs(x, 2) == 8 - 8 - 2 + 5 == 3
assert V.subs(x, -2) == -8 - 8 + 2 + 5 == -9
assert sp.expand((2 - r) * (2 + r) - (4 - r**2)) == 0
assert abs(np.prod(4 - np.roots([1, -2, -1, 5]) ** 2) - 27) < 1e-9
assert q_poly(V).subs(y, 4) == 3 * 9 == 27 and sp.discriminant(q_poly(V), y) != 0

# --- script limits ---
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines)
print("OK", len(lines), "lines")
