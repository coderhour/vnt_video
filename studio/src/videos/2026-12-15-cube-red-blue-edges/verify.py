"""verify.py: amc_practice_amc10_mock_test_template:c2-106 (cube corners red/blue, more red edges than blue)."""
from fractions import Fraction as F
from itertools import product
from math import comb

# cube: vertices = 3-bit tuples, edges join tuples differing in one coordinate
V = list(product((0, 1), repeat=3))
E = [(a, b) for i, a in enumerate(V) for b in V[i + 1:] if sum(x != y for x, y in zip(a, b)) == 1]
assert len(V) == 8 and len(E) == 12
assert all(sum(v in e for e in E) == 3 for v in V)  # every corner on 3 edges

def edge_counts(red, verts, edges):
    R = sum(a in red and b in red for a, b in edges)
    B = sum(a not in red and b not in red for a, b in edges)
    return R, B, len(edges) - R - B

win = tie = lose = 0
win_by_k = {}
for bits in product((0, 1), repeat=8):
    red = {v for v, c in zip(V, bits) if c}
    k = len(red)
    R, B, M = edge_counts(red, V, E)
    assert 2 * R + M == 3 * k and 2 * B + M == 3 * (8 - k)
    assert 2 * (R - B) == 6 * k - 24 and R - B == 3 * (k - 4)
    if R > B:
        win += 1; win_by_k[k] = win_by_k.get(k, 0) + 1
    elif R == B:
        tie += 1; assert k == 4
    else:
        lose += 1
assert (win, tie, lose) == (93, 70, 93)
assert win_by_k == {5: 56, 6: 28, 7: 8, 8: 1}
assert [comb(8, j) for j in (5, 6, 7, 8)] == [56, 28, 8, 1] and 56 + 28 + 8 + 1 == 93
assert 2 ** 8 == 256

choices = [F(35, 128), F(23, 64), F(93, 256), F(1, 2), F(163, 256)]
correct_index = 2
ans = F(win, 256)
assert ans == F(93, 256) and choices.index(ans) == correct_index

# worked example: top four corners red (z=1) plus one bottom corner (0,0,0)
red = {v for v in V if v[2] == 1} | {(0, 0, 0)}
R, B, M = edge_counts(red, V, E)
assert (len(red), R, B, M) == (5, 5, 2, 5)
assert 5 * 3 == 15 and 2 * R == 10 and 2 * R + M == 15
assert R - B == 3 == 3 * (5 - 4)

# solution 2: swap symmetry
assert comb(8, 4) == 70 and 256 - 70 == 186 and 186 // 2 == 93

# traps
assert choices[3] == F(1, 2)                                  # D: symmetry, ties forgotten
assert choices[0] == F(70, 256) == F(tie, 256)                # A: tie probability
assert choices[4] == F(93 + 70, 256) and 93 + 70 == 163       # E: k >= 4 (ties included)
assert choices[1] == F(92, 256) and 93 - 1 == 92              # B: all-red left out
allred = edge_counts(set(V), V, E)
assert allred[:2] == (12, 0)                                   # all red: 12 red edges, 0 blue

# variant: triangular prism, 6 corners, each on 3 edges, 9 edges
PV = [(t, s) for s in (0, 1) for t in range(3)]
PE = [((t, s), ((t + 1) % 3, s)) for s in (0, 1) for t in range(3)] + [((t, 0), (t, 1)) for t in range(3)]
assert len(PE) == 9 and all(sum(v in e for e in PE) == 3 for v in PV)
pw = 0
for bits in product((0, 1), repeat=6):
    red = {v for v, c in zip(PV, bits) if c}
    k = len(red)
    R, B, M = edge_counts(red, PV, PE)
    assert R - B == 3 * (k - 3)
    pw += R > B
assert pw == 22 == comb(6, 4) + comb(6, 5) + comb(6, 6) and (15, 6, 1) == (comb(6, 4), comb(6, 5), comb(6, 6))
assert 2 ** 6 == 64 and F(pw, 64) == F(11, 32)
print("OK: answer 93/256 (C), variant 11/32")

# pre-pause pictures carry no colouring tallies; variant sum spoken
assert 15 + 6 + 1 == 22 and F(22, 64) == F(11, 32)
