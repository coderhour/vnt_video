"""Checks for 2026-12-24-equal-steps-or-ratios: 3-element subsets of 1..25 that are arithmetic or geometric = 160 (C)."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb, gcd
from pathlib import Path


def is_arith(p):
    return p[1] - p[0] == p[2] - p[1]


def is_geo(p):
    return p[1] * p[1] == p[0] * p[2]


def kinds(n):
    """Brute force over every subset and every order (no assumption that sorted order is the right one)."""
    A, G = set(), set()
    for s in combinations(range(1, n + 1), 3):
        ps = list(permutations(s))
        if any(map(is_arith, ps)):
            A.add(s)
        if any(map(is_geo, ps)):
            G.add(s)
    return A, G


A, G = kinds(25)
choices = [144, 154, 160, 166, 288]
assert (len(A), len(G), len(A & G)) == (144, 16, 0)
assert choices.index(len(A | G)) == 2  # bank correct_index = 2 (C)

# --- solution 1: ends of the same parity ---
assert (3 + 11) / 2 == 7 and (3 + 8) / 2 == 5.5
assert len(range(1, 26, 2)) == 13 and len(range(2, 26, 2)) == 12
assert (13 * 12 // 2, 12 * 11 // 2) == (comb(13, 2), comb(12, 2)) == (78, 66) and 78 + 66 == 144


# --- solution 1: biggest number c, shrink by p/q (lowest terms) twice; q squared divides c ---
def by_bottom(n):
    out = {}
    for q in range(2, n + 1):
        for c in range(q * q, n + 1, q * q):
            for p in range(1, q):
                if gcd(p, q) == 1:
                    out.setdefault(q, []).append((c * p * p // q**2, c * p // q, c))
    return out


B = by_bottom(25)
assert {q: len(v) for q, v in B.items()} == {2: 6, 3: 4, 4: 2, 5: 4}
assert {s for v in B.values() for s in v} == G and sum(map(len, B.values())) == 16
for q, v in B.items():
    print(f"bottom {q}:", v)
for a, b, c in G:  # the rule itself: lowest-terms bottom squared divides the biggest number
    assert c % F(b, c).denominator ** 2 == 0
assert B[4] == [(1, 4, 16), (9, 12, 16)] and (4, 8, 16) in B[2]  # 2/4 is 1/2, already counted

# --- no overlap: (x - d)(x + d) = x^2 - d^2 < x^2 ---
assert all((x - d) * (x + d) == x * x - d * d < x * x for x in range(2, 25) for d in range(1, x))

# --- solution 2: by the middle number ---
mid_a = {m: sum(s[1] == m for s in A) for m in range(1, 26)}
assert mid_a == {m: min(m - 1, 25 - m) for m in range(1, 26)}
assert (mid_a[2], mid_a[3], mid_a[13], mid_a[24]) == (1, 2, 12, 1) and sum(range(1, 12)) == 66 and 66 + 12 + 66 == 144
mid_g = {}
for a, b, c in sorted(G, key=lambda s: s[1]):
    mid_g.setdefault(b, []).append((a, c))
print("geometric by middle:", mid_g)
assert mid_g[6] == [(4, 9), (3, 12), (2, 18)] or sorted(mid_g[6]) == [(2, 18), (3, 12), (4, 9)]
assert sorted(mid_g[12]) == [(6, 24), (8, 18), (9, 16)] and 7 not in mid_g
assert {m: len(v) for m, v in mid_g.items()} == {2: 1, 3: 1, 4: 2, 5: 1, 6: 3, 8: 1, 10: 2, 12: 3, 15: 1, 20: 1}
assert len(mid_g) == 10

# --- traps ---
whole = {s for s in G if s[1] % s[0] == 0}
frac = G - whole
print("whole-number ratio:", sorted(whole), "\nfraction ratio:", sorted(frac))
assert len(whole) == 10 and 144 + 10 == 154
assert len(frac) == 6 and frac == {(4, 6, 9), (8, 12, 18), (9, 12, 16), (4, 10, 25), (9, 15, 25), (16, 20, 25)}
assert 144 + 10 + 2 * 6 == 166 and 2 * 144 == 288
assert 144 == 9 * 16

# --- variant: 1..16 -> 64 ---
A2, G2 = kinds(16)
B2 = by_bottom(16)
assert len(A2) == 2 * (8 * 7 // 2) == 56 and {q: len(v) for q, v in B2.items()} == {2: 4, 3: 2, 4: 2}
assert {s for v in B2.values() for s in v} == G2 and len(G2) == 8 and len(A2 | G2) == 64
print("variant geometric:", sorted(G2))

# --- narration limits ---
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
print("lines:", len(lines), "- all checks pass")
