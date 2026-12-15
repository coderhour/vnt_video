"""Verify c1-572: whole-number triangles, longest side 11, even perimeter (others may be 11)."""
L = 11
choices = [12, 15, 18, 21, 36]
correct_index = 1

def tris(L, keep):  # (short, middle) with short <= middle <= L, real triangle
    return [(a, b) for b in range(1, L + 1) for a in range(1, b + 1) if a + b > L and keep(L + a + b)]

ok = tris(L, lambda p: p % 2 == 0)
assert len(ok) == choices[correct_index] == 15
# brute force over unordered triples, independent of the (a,b) setup
triples = {tuple(sorted(t)) for t in __import__('itertools').product(range(1, 12), repeat=3)
           if max(t) == 11 and sum(t) - 11 > 11 and sum(t) % 2 == 0}
assert len(triples) == 15

# Solution 1 rows by middle side (short side list, as spoken)
rows = {b: [a for (a, bb) in ok if bb == b] for b in range(6, 12)}
assert rows[11] == [2, 4, 6, 8, 10]
assert rows[10] == [3, 5, 7, 9]
assert rows[9] == [4, 6, 8]
assert rows[8] == [5, 7]
assert rows[7] == [6]
assert rows[6] == []          # needs short side 7 > 6
assert 6 + 7 == 13 and all(a + b >= 13 and (a + b) % 2 == 1 for a, b in ok)
assert 5 + 4 + 3 + 2 + 1 == 15

# Solution 2: all triangles, then by sum of the two shorter sides
allt = tris(L, lambda p: True)
assert len(allt) == 36
byb = [len([1 for a, b in allt if b == m]) for m in (11, 10, 9, 8, 7, 6)]
assert byb == [11, 9, 7, 5, 3, 1]
bysum = {s: len([1 for a, b in allt if a + b == s]) for s in range(12, 23)}
assert bysum == {12: 6, 13: 5, 14: 5, 15: 4, 16: 4, 17: 3, 18: 3, 19: 2, 20: 2, 21: 1, 22: 1}
assert sum(bysum[s] for s in (13, 15, 17, 19, 21)) == 15
even_sums = sum(bysum[s] for s in range(12, 23, 2))
assert even_sums == 21 == 6 + 5 + 4 + 3 + 2 + 1

# Traps as spoken
assert len(allt) == 36                        # E: even rule dropped (bank note)
assert len(tris(L, lambda p: p % 2 == 1)) == 21   # D: kept the even sums -> odd perimeter
assert 36 // 2 == 18                          # C: split 36 in half
assert 21 + 15 == 36
assert 5 + 4 + 3 == 12                        # A: stopped the list at middle side 9

# Variant: longest 13, odd perimeter
v = tris(13, lambda p: p % 2 == 1)
assert len(v) == 28
vrows = {b: [a for (a, bb) in v if bb == b] for b in range(7, 14)}
assert vrows[13] == [1, 3, 5, 7, 9, 11, 13]
assert [len(vrows[b]) for b in range(13, 6, -1)] == [7, 6, 5, 4, 3, 2, 1]
assert vrows[12] == [2, 4, 6, 8, 10, 12] and vrows[11] == [3, 5, 7, 9, 11]
assert min(a + b for a, b in v) == 14
assert 28 not in choices
print("all checks pass: answer 15 (B), variant 28")

# Hero figure is off-scale: base (520,700)-(1400,700), apex (760,360); base = 11 units
import math
u = 880 / 11
s1, s2 = math.hypot(240, 340) / u, math.hypot(640, 340) / u
assert abs(s1 - round(s1)) > 0.15 and abs(s2 - round(s2)) > 0.05   # not a whole-number pair
assert (-240) * 640 + 340 * 340 != 0                               # apex not a right angle
print("figure off-scale:", round(s1, 2), round(s2, 2))
