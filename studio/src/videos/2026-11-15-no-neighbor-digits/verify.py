"""Verify 2026-11-15-no-neighbor-digits (amc_practice_amc8_mock_test_template:c2-271).

Digits 1-5 each once, no two digits that differ by 1 side by side. How many? Choices 8,10,12,14,16; correct_index 3 (= 14).
"""
from itertools import permutations

CHOICES = [8, 10, 12, 14, 16]
CORRECT_INDEX = 3


def ok(p):
    return all(abs(a - b) != 1 for a, b in zip(p, p[1:]))


def good(digits):
    return [''.join(map(str, p)) for p in permutations(digits) if ok(p)]


G = good((1, 2, 3, 4, 5))
assert len(G) == 14 and CHOICES[CORRECT_INDEX] == 14, len(G)
print("answer:", len(G), G)

# --- asked: the example 1 3 5 2 4 works
assert '13524' in G

# --- Solution 1: possible neighbours per digit
nb = {d: sorted(e for e in range(1, 6) if e != d and abs(e - d) != 1) for d in range(1, 6)}
assert nb == {1: [3, 4, 5], 2: [4, 5], 3: [1, 5], 4: [1, 2], 5: [1, 2, 3]}, nb
print("possible neighbours:", nb)

pos3 = {k: [g for g in G if g[k] == '3'] for k in range(5)}
# three first: 31 -> 314 -> 31425, 315 -> 31524 ; 35 -> 351 -> 35142, 352 -> 35241
assert pos3[0] == ['31425', '31524', '35142', '35241']
assert [g for g in pos3[0] if g.startswith('31')] == ['31425', '31524']
assert [g for g in pos3[0] if g.startswith('35')] == ['35142', '35241']
# three last = flips of three first
assert sorted(g[::-1] for g in pos3[0]) == sorted(pos3[4])
ends = len(pos3[0]) + len(pos3[4])
assert ends == 8
# middle: 3 between 1 and 5, block 135 / 531
for k in (1, 2, 3):
    for g in pos3[k]:
        assert {g[k - 1], g[k + 1]} == {'1', '5'}
assert sorted(pos3[1]) == ['13524', '53142']          # block at the front
assert sorted(pos3[2]) == ['25314', '41352']          # block in the center
assert sorted(pos3[3]) == ['24135', '42531']          # block at the back
assert sorted(g[::-1] for g in pos3[1]) == sorted(pos3[3])  # back = flip of front
middle = sum(len(pos3[k]) for k in (1, 2, 3))
assert middle == 6 and ends + middle == 14
print("sol1: ends", ends, "middle", middle)

# --- Solution 2: friendship map = pentagon 1,3,5,2,4 + diagonal 1-5
edges = {frozenset((a, b)) for a in range(1, 6) for b in range(a + 1, 6) if b - a != 1}
ring = [1, 3, 5, 2, 4]
sides = {frozenset((ring[i], ring[(i + 1) % 5])) for i in range(5)}
assert sides <= edges and edges - sides == {frozenset((1, 5))} and len(edges) == 6
ring_trips = set()
for s in range(5):
    for d in (1, -1):
        ring_trips.add(''.join(str(ring[(s + d * i) % 5]) for i in range(5)))
assert len(ring_trips) == 10 and ring_trips <= set(G)
shortcut = [g for g in G if g not in ring_trips]
assert len(shortcut) == 4
for g in shortcut:  # all use 1-5 adjacent, and 3 sits at an end
    assert '15' in g or '51' in g
    assert g[0] == '3' or g[-1] == '3'
assert sorted(shortcut) == sorted(['31524', '42513', '35142', '24153'])
print("sol2: ring", len(ring_trips), "shortcut", len(shortcut))

# --- Traps
assert ends == 8                                     # 8: three only at the ends
assert len(ring_trips) == 10                         # 10: missed the 1-5 shortcut
assert ends + len(pos3[1]) + len(pos3[3]) == 12      # 12: forgot the block in the center
assert ends + ends == 16                             # 16: assumed middle = ends
assert len(pos3[1]) == len(pos3[2]) == len(pos3[3]) == 2
print("traps: 8, 10, 12, 16 stories check out")

# --- Variant: digits 1,2,3,4,6
V = good((1, 2, 3, 4, 6))
assert len(V) == 20
nbv = {d: sorted(e for e in (1, 2, 3, 4, 6) if e != d and abs(e - d) != 1) for d in (1, 2, 3, 4, 6)}
assert nbv[3] == [1, 6]
vf = [g for g in V if g[0] == '3']
v31 = [g for g in vf if g.startswith('31')]
v36 = [g for g in vf if g.startswith('36')]
from math import factorial
assert len(v31) == 4 == factorial(3) - 2          # six orders of 2,4,6 minus the two starting with 2
assert sorted(v36) == ['36142', '36241']          # 4 between 1 and 2
vl = [g for g in V if g[-1] == '3']
assert sorted(g[::-1] for g in vf) == sorted(vl) and len(vf) + len(vl) == 12
vm = {k: [g for g in V if g[k] == '3'] for k in (1, 2, 3)}
assert [len(vm[k]) for k in (1, 2, 3)] == [3, 2, 3], vm
assert sorted(vm[1]) == ['13624', '13642', '63142']
assert sorted(vm[2]) == ['26314', '41362']
assert 12 + 8 == 20
print("variant:", len(V), "front", len(vf), "back", len(vl), "middle", [len(vm[k]) for k in (1, 2, 3)])
print("all checks passed")
