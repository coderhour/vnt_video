"""Checks for 2026-12-15-cube-last-three-digits.
Question amc_practice_amc10_number_theory_template:c4-137: how many of 000..999 are the last three
digits of some perfect cube? Choices 101, 505, 625, 808, 1000; correct_index 1 (505)."""
from math import gcd

CHOICES = [101, 505, 625, 808, 1000]
CORRECT_INDEX = 1

# --- brute force --------------------------------------------------------------
# only n's last three digits matter: (1000a + r)^3 = r^3 + multiple of 1000
for a in range(1, 5):
    for r in range(1000):
        assert ((1000 * a + r) ** 3 - r ** 3) % 1000 == 0
ENDS = {n ** 3 % 1000 for n in range(1000)}
assert len(ENDS) == 505 and CHOICES[CORRECT_INDEX] == 505
# negative cubes add nothing: -(n^3) = (-n)^3 and the set is closed under negation
assert {(-e) % 1000 for e in ENDS} == ENDS
assert 8 in ENDS  # the example in the prompt: 2^3 = 008
assert 505 > 500  # hook: "more than half?" -> yes, barely

# --- Solution 1: four families by n's last digit --------------------------------
fam = {k: set() for k in "ABCD"}
for n in range(1000):
    d = n % 10
    k = "A" if d in (1, 3, 7, 9) else "B" if d == 0 else "C" if d == 5 else "D"
    fam[k].add(n ** 3 % 1000)
# A: endings 1,3,7,9 -> every one of the 400 endings coprime to 10, each exactly once
unitsE = {e for e in range(1000) if gcd(e, 10) == 1}
assert len(unitsE) == 400 and fam["A"] == unitsE
assert len({n ** 3 % 1000 for n in range(1000) if gcd(n, 10) == 1}) == 400  # one-to-one
# last-digit dial: 1->1, 3->7, 7->3, 9->9
assert {d: d ** 3 % 10 for d in (1, 3, 7, 9)} == {1: 1, 3: 7, 7: 3, 9: 9}
assert [1 ** 3, 3 ** 3, 7 ** 3, 9 ** 3] == [1, 27, 343, 729]
# tens dial: (n+10)^3 = n^3 + 30 n^2 + 300 n + 1000 ; tens digit jumps by 3 d^2 mod 10
# hundreds dial: (n+100)^3 = n^3 + 300 n^2 + 30000 n + 10^6 ; hundreds digit jumps by 3 d^2 mod 10
STEP = {d: 3 * d * d % 10 for d in (1, 3, 7, 9)}
assert STEP == {1: 3, 3: 7, 7: 7, 9: 3}
for n in range(1000):
    assert (n + 10) ** 3 - n ** 3 == 30 * n * n + 300 * n + 1000
    assert (n + 100) ** 3 - n ** 3 == 300 * n * n + 30000 * n + 10 ** 6
for d in (1, 3, 7, 9):
    for n in range(d, 1000, 10):
        c0, c1 = n ** 3 % 1000, (n + 10) ** 3 % 1000
        assert c0 % 10 == c1 % 10 and (c1 // 10 - c0 // 10) % 10 == STEP[d]
        c2 = (n + 100) ** 3 % 1000
        assert c0 % 100 == c2 % 100 and (c2 // 100 - c0 // 100) % 10 == STEP[d]
    # a step of 3 or 7 visits all ten digits before repeating
    assert len({(STEP[d] * k) % 10 for k in range(10)}) == 10
# on-screen examples (last digit 3)
TENS3 = [3, 13, 23, 33, 43, 53, 63, 73, 83, 93]
assert [n ** 3 for n in TENS3[:4]] == [27, 2197, 12167, 35937]
assert [n ** 3 // 10 % 10 for n in TENS3] == [2, 9, 6, 3, 0, 7, 4, 1, 8, 5]
HUND3 = [3, 103, 203, 303]
assert [n ** 3 % 1000 for n in HUND3] == [27, 727, 427, 127]
assert 4 * 10 * 10 == 400
# B: ending 0 -> cube ends 000
assert fam["B"] == {0}
# C: ending 5 -> odd multiple of 125
assert fam["C"] == {125, 375, 625, 875}
assert [n ** 3 for n in (5, 15, 25, 35)] == [125, 3375, 15625, 42875]
assert 45 ** 3 == 91125
# D: ending 2,4,6,8 -> multiples of 8 that are not multiples of 5: 125 - 25 = 100, all appear
mult8 = [e for e in range(1000) if e % 8 == 0]
mult40 = [e for e in range(1000) if e % 40 == 0]
assert len(mult8) == 125 and len(mult40) == 25
targetD = {e for e in range(1000) if e % 8 == 0 and e % 5 != 0}
assert len(targetD) == 100 and fam["D"] == targetD
# doubling trick: (2k)^3 = 8 k^3; T = 8u, use u or u + 125 (the odd one) as a family-A ending
for T in targetD:
    u = T // 8
    E = u if u % 2 else u + 125
    assert gcd(E, 10) == 1 and E in fam["A"] and 8 * E % 1000 == T
# on-screen example: 016 = 8 x 2 -> 2 + 125 = 127 ; 303^3 ends in 127 ; 606^3 ends in 016
assert 8 * 2 == 16 and 2 + 125 == 127 and 8 * 127 == 1016
assert 303 ** 3 % 1000 == 127 and 606 ** 3 % 1000 == 16 and 606 ** 3 == 8 * 303 ** 3
assert [k for k in range(1000) if k ** 3 % 1000 == 127] == [303]
assert 400 + 1 + 4 + 100 == 505
assert len(fam["A"] | fam["B"] | fam["C"] | fam["D"]) == 505  # the families never overlap
assert sum(len(s) for s in fam.values()) == 505

# --- Solution 2: split 1000 = 8 x 125 ------------------------------------------
assert 8 * 125 == 1000
C8 = [n ** 3 % 8 for n in range(8)]
assert C8 == [0, 1, 0, 3, 0, 5, 0, 7] and len(set(C8)) == 5
assert all(n ** 3 % 8 == n % 8 for n in range(1, 1000, 2))  # odd: cube keeps the remainder
C125 = {n ** 3 % 125 for n in range(125)}
assert len(C125) == 101
assert {n ** 3 % 125 for n in range(0, 125, 5)} == {0}  # (5k)^3 = 125 k^3
assert len({n ** 3 % 125 for n in range(125) if n % 5}) == 100  # one-to-one on the 100 others
assert 125 - 25 == 100
# every (mod 8, mod 125) pair is exactly one ending 0..999
pairs = {(e % 8, e % 125) for e in range(1000)}
assert len(pairs) == 1000
assert {(e % 8, e % 125) for e in ENDS} == {(a, b) for a in set(C8) for b in C125}
assert 5 * 101 == 505
assert (4 + 1) * (100 + 1) == 400 + 100 + 4 + 1 == 505  # matches the four families
# family <-> (mod 8 part, mod 125 part)
for e in ENDS:
    odd8, unit125 = e % 2 == 1, e % 5 != 0
    k = "A" if odd8 and unit125 else "D" if unit125 else "C" if odd8 else "B"
    assert e in fam[k]

# --- traps ---------------------------------------------------------------------
assert len(C125) == 101                    # A: mod 125 only
assert 5 * 125 == 625                      # C: every remainder mod 125 a cube
assert 8 * 101 == 808                      # D: every remainder mod 8 a cube
assert 2 not in ENDS and 4 not in ENDS     # E: 1000 fails; 002 is never a cube ending
assert 2 not in set(C8)
assert 5 not in C125 and 5 % 125 == 5      # e.g. 5 is not a cube remainder mod 125

# --- variant: last TWO digits of perfect cubes (100 = 4 x 25) -------------------
V = {n ** 3 % 100 for n in range(100)}
assert len(V) == 63
C4 = {n ** 3 % 4 for n in range(4)}
C25 = {n ** 3 % 25 for n in range(25)}
assert C4 == {0, 1, 3} and len(C25) == 21 and 3 * 21 == 63
assert {n ** 3 % 25 for n in range(0, 25, 5)} == {0} and 25 - 5 == 20
# family check for the variant: 40 + 20 + 2 + 1
VA = {n ** 3 % 100 for n in range(100) if n % 10 in (1, 3, 7, 9)}
VB = {n ** 3 % 100 for n in range(0, 100, 10)}
VC = {n ** 3 % 100 for n in range(5, 100, 10)}
VD = {n ** 3 % 100 for n in range(100) if n % 10 in (2, 4, 6, 8)}
assert (len(VA), len(VD), len(VC), len(VB)) == (40, 20, 2, 1)
assert VC == {25, 75} and VB == {0}
assert (2 + 1) * (20 + 1) == 40 + 20 + 2 + 1 == 63
# variant wrong answers worth naming
assert 3 * 25 == 75 and 4 * 21 == 84

print("all checks pass: 505 (variant 63)")

# Solution 2 pairing example: remainder 3 for 8 (3^3 = 27 -> 3) and 1 for 125 (1^3 = 1)
assert 3 ** 3 % 8 == 3 and 1 ** 3 % 125 == 1
assert [n for n in range(1000) if n % 8 == 3 and n % 125 == 1] == [251]
assert 251 ** 3 == 15813251 and 251 ** 3 % 8 == 3 and 251 ** 3 % 125 == 1
print("pairing example ok: 251")
