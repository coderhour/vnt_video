"""Verification for 2026-12-15-lonely-dots.

Question amc_practice_amc10_mock_test_template:c1-318: (x, y) random, x, y integers 1..12 (144 dots).
P(the line through (0,0) and (x,y) passes through at least one other of the 144 dots)?
Choices: 17/36, 1/2, 19/36, 7/12, 23/36; correct_index 2 (19/36).
Run: python3 verify.py  (asserts everything said or shown in the video)
"""
from fractions import Fraction as F
from math import gcd

CHOICES = [F(17, 36), F(1, 2), F(19, 36), F(7, 12), F(23, 36)]
CORRECT_INDEX = 2


def dots(n):
    return [(x, y) for x in range(1, n + 1) for y in range(1, n + 1)]


def on_line(p, q):  # q on the line through (0,0) and p
    return p[0] * q[1] == p[1] * q[0]


def good_brute(n):
    D = dots(n)
    return {p for p in D if any(q != p and on_line(p, q) for q in D)}


def rule_good(p, n):  # the video's rule: shares a factor, or doubles and still fits
    x, y = p
    return gcd(x, y) > 1 or (2 * x <= n and 2 * y <= n)


# --- main question, brute force ---
G = good_brute(12)
assert len(G) == 76
assert F(len(G), 144) == F(19, 36) == CHOICES[CORRECT_INDEX]
assert G == {p for p in dots(12) if rule_good(p, 12)}
# "both six or less" <=> doubling fits
assert all((2 * x <= 12 and 2 * y <= 12) == (x <= 6 and y <= 6) for x, y in dots(12))
# lonely <=> no shared factor and a number seven or more
L = set(dots(12)) - G
assert L == {(x, y) for x, y in dots(12) if gcd(x, y) == 1 and max(x, y) >= 7}
assert len(L) == 68

# dots on a line through (0,0) = equal steps of its smallest dot
for p in dots(12):
    g = gcd(*p)
    s = (p[0] // g, p[1] // g)
    on = sorted(q for q in dots(12) if on_line(p, q))
    assert on == [(k * s[0], k * s[1]) for k in range(1, 12 // max(s) + 1)]

# --- the "which dots line up" examples ---
assert gcd(4, 6) == 2
assert sorted(q for q in dots(12) if on_line((4, 6), q)) == [(2, 3), (4, 6), (6, 9), (8, 12)]
assert gcd(5, 8) == 1
assert [q for q in dots(12) if on_line((5, 8), q)] == [(5, 8)]   # lonely
assert (10, 16) not in set(dots(12))
assert gcd(3, 5) == 1 and [q for q in dots(12) if on_line((3, 5), q) and q[0] < 3] == []
assert (6, 10) in G and (3, 5) in G                              # trap: check past the dot

# --- Solution 1: box + rings ---
box = [p for p in dots(12) if max(p) <= 6]
assert len(box) == 36 and all(p in G for p in box)


def ring(m):
    return [p for p in dots(12) if max(p) == m]


ring_good = {7: 1, 8: 7, 9: 5, 10: 11, 11: 1, 12: 15}
arm_share = {7: [], 8: [2, 4, 6], 9: [3, 6], 10: [2, 4, 5, 6, 8], 11: [], 12: [2, 3, 4, 6, 8, 9, 10]}
for m in range(7, 13):
    R = ring(m)
    assert len(R) == 2 * m - 1                     # two arms of m-1 plus the corner
    assert [k for k in range(1, m) if gcd(k, m) > 1] == arm_share[m]
    assert 2 * len(arm_share[m]) + 1 == ring_good[m]
    assert sum(p in G for p in R) == ring_good[m]
    assert (m, m) in G                             # the corner always shares a factor
assert [k for k in range(1, 7) if gcd(k, 7) > 1] == []
assert [k for k in range(1, 12) if gcd(k, 12) == 1] == [1, 5, 7, 11]   # "every number except ..."
assert sum(ring_good.values()) == 40 == 1 + 7 + 5 + 11 + 1 + 15
assert sum(p in G for p in dots(12) if max(p) >= 7) == 40
assert 36 + 40 == 76 and F(76, 144) == F(19, 36)

# --- Solution 2: lonely dots per arm ---
arm_lonely = {7: [1, 2, 3, 4, 5, 6], 8: [1, 3, 5, 7], 9: [1, 2, 4, 5, 7, 8], 10: [1, 3, 7, 9],
              11: list(range(1, 11)), 12: [1, 5, 7, 11]}
for m in range(7, 13):
    assert [k for k in range(1, m) if gcd(k, m) == 1] == arm_lonely[m]
    assert sum(p in L for p in ring(m)) == 2 * len(arm_lonely[m])
    assert (m, m) not in L
assert [len(v) for v in arm_lonely.values()] == [6, 4, 6, 4, 10, 4]
assert 6 + 4 + 6 + 4 + 10 + 4 == 34 and 2 * 34 == 68
assert 144 - 68 == 76
assert 40 + 68 == 108 == 144 - 36

# --- traps ---
assert F(68, 144) == CHOICES[0]                                  # 17/36 = lonely chance
assert F(72, 144) == CHOICES[1]
box5 = sum(gcd(x, y) > 1 or (x <= 5 and y <= 5) for x, y in dots(12))
assert box5 == 72                                                # "only dots up to five could double"
assert 2 * 6 == 12                                               # six doubles to twelve, still on grid
missed = sorted(p for p in G if max(p) == 6 and gcd(*p) == 1)   # dots the 5-by-5 box wrongly drops
assert missed == [(1, 6), (5, 6), (6, 1), (6, 5)] and 76 - len(missed) == 72
assert all((2 * x, 2 * y) in set(dots(12)) for x, y in missed)
assert F(84, 144) == CHOICES[3]
assert 2 * len(arm_lonely[12]) == 8 and 144 - (68 - 8) == 84     # forgot ring twelve's 8 lonely dots
assert F(92, 144) == CHOICES[4] and 92 - 76 == 16
assert 144 - 53 != 76 and len([p for p in dots(12) if gcd(*p) > 1]) == 53   # "in between only" misses some

# --- variant: 1..10, 100 dots ---
GV = good_brute(10)
assert GV == {p for p in dots(10) if rule_good(p, 10)}
lon_v = {m: [k for k in range(1, m) if gcd(k, m) == 1] for m in range(6, 11)}
assert [len(lon_v[m]) for m in range(6, 11)] == [2, 6, 4, 6, 4] and sum(map(len, lon_v.values())) == 22
assert 100 - len(GV) == 44 == 2 * 22
assert len(GV) == 56 and F(56, 100) == F(14, 25)
assert F(14, 25) not in CHOICES
# box for the variant is 5 by 5: doubling 5 gives 10 (fits), 6 gives 12 (off)
assert {p for p in dots(10) if 2 * max(p) <= 10} == {p for p in dots(10) if max(p) <= 5}

# --- figure: near misses of the (5, 8) ray (0.106 grid units), so the builder must not let the eye decide ---
from math import hypot
near = sorted(q for q in dots(12) if abs(q[0] * 8 - q[1] * 5) == 1 and q[0] <= 7.75)
assert near == [(2, 3), (3, 5), (7, 11)]
assert abs(1 / hypot(5, 8) - 0.106) < 0.001

# --- thumbnail / intro ray dots ---
assert (5, 8) in L and (4, 6) in G
print("all checks pass: answer 19/36 (76 good dots of 144); variant 14/25")
