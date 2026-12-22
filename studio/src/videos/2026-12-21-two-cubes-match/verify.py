"""Checks for 2026-12-21-two-cubes-match (amc_practice_amc10_counting_template:c1-664)."""
from fractions import Fraction as F
from itertools import product
from collections import Counter

# Faces: 0=U 1=D 2=F 3=B 4=L 5=R ; opposite pairs (0,1),(2,3),(4,5)
OPP = [(0, 1), (2, 3), (4, 5)]
# generators as face permutations: new[i] = old[p[i]]
RX = [2, 3, 1, 0, 4, 5]   # turn about L-R axis
RY = [0, 1, 4, 5, 3, 2]   # turn about U-D axis
def compose(p, q):  # apply p then q
    return [p[q[i]] for i in range(6)]
rots = {tuple(range(6))}
frontier = [tuple(range(6))]
while frontier:
    nxt = []
    for r in frontier:
        for g in (RX, RY):
            c = tuple(compose(list(r), g))
            if c not in rots:
                rots.add(c); nxt.append(c)
    frontier = nxt
assert len(rots) == 24
# sanity: rotations keep opposite pairs opposite
for r in rots:
    for a, b in OPP:
        assert tuple(sorted((r[a], r[b]))) in OPP

paints = list(product('RB', repeat=6))
assert len(paints) == 64
def canon(p):
    return min(''.join(p[r[i]] for i in range(6)) for r in rots)

# brute force over all 64 x 64 equally likely pairs
match = sum(1 for a in paints for b in paints if canon(a) == canon(b))
P = F(match, 64 * 64)
assert match == 588 and P == F(147, 1024), (match, P)

# kinds and their sizes
kinds = Counter(canon(p) for p in paints)
assert len(kinds) == 10
sizes_by_red = sorted((k.count('R'), n) for k, n in kinds.items())
assert sizes_by_red == [(0, 1), (1, 6), (2, 3), (2, 12), (3, 8), (3, 12), (4, 3), (4, 12), (5, 6), (6, 1)], sizes_by_red
assert sum(n * n for n in kinds.values()) == 588
assert 1+36+144+9+64+144+144+9+36+1 == 588
assert F(588, 4096) == F(147, 1024)

# shape claims used in the narration
def touching(i, j): return (min(i, j), max(i, j)) not in OPP and i != j
for p in paints:
    reds = [i for i in range(6) if p[i] == 'R']
    n = kinds[canon(p)]
    if len(reds) == 2:
        assert n == (12 if touching(*reds) else 3)
    if len(reds) == 3:
        corner = all(touching(a, b) for a in reds for b in reds if a < b)
        assert n == (8 if corner else 12)
# 12 touching pairs = 12 edges, 8 corner triples = 8 vertices, arch = 3 * 4
assert sum(1 for i in range(6) for j in range(i+1, 6) if touching(i, j)) == 12
assert 3 * 4 == 12

# Solution 2: a kind is exactly its multiset of opposite-pair types
def pairmix(p):
    return tuple(sorted(('RR' if p[a] == p[b] == 'R' else 'BB' if p[a] == p[b] == 'B' else 'mix') for a, b in OPP))
mix_of_kind = {}
for p in paints:
    mix_of_kind.setdefault(canon(p), set()).add(pairmix(p))
assert all(len(s) == 1 for s in mix_of_kind.values())
assert len({next(iter(s)) for s in mix_of_kind.values()}) == 10   # ten kinds <-> ten mixes
pr = {'RR': F(1, 4), 'BB': F(1, 4), 'mix': F(1, 2)}
mixprob = Counter()
for t in product(pr, repeat=3):
    mixprob[tuple(sorted(t))] += pr[t[0]] * pr[t[1]] * pr[t[2]]
assert sum(v * v for v in mixprob.values()) == F(147, 1024)
assert mixprob[('mix', 'mix', 'mix')] == F(1, 8) == F(8, 64)
assert mixprob[('RR', 'mix', 'mix')] == 3 * F(1, 4) * F(1, 2) * F(1, 2) == F(3, 16) == F(12, 64)
# RR + two mixed = four red faces with the two blues touching
for p in paints:
    if pairmix(p) == ('RR', 'mix', 'mix'):
        blues = [i for i in range(6) if p[i] == 'B']
        assert len(blues) == 2 and touching(*blues)

# wrong choices
same_face_for_face = sum(1 for a in paints for b in paints if a == b)
assert F(same_face_for_face, 4096) == F(1, 64)          # A
assert F(1, 10) != P                                     # B: ten kinds as if equally likely
assert F(10, 64) == F(5, 32)                             # D: ten kinds over 64 paintings
assert F(12, 64) == F(3, 16)                             # E: chance A lands in one 12-painting kind
choices = [F(1, 64), F(1, 10), F(147, 1024), F(5, 32), F(3, 16)]
assert choices.index(P) == 2                             # correct_index 2 = C

# Variant: square card, a dot at each corner red/blue, turn on the table (4 rotations)
cards = list(product('RB', repeat=4))
def ccanon(c): return min(''.join(c[(i + k) % 4] for i in range(4)) for k in range(4))
vmatch = sum(1 for a in cards for b in cards if ccanon(a) == ccanon(b))
assert vmatch == 54 and F(vmatch, 256) == F(27, 128)
vk = Counter(ccanon(c) for c in cards)
assert len(vk) == 6 and sorted(vk.values()) == [1, 1, 2, 4, 4, 4]
assert 1 + 16 + 16 + 4 + 16 + 1 == 54
# flipping the card too would not change it (same kinds)
def dcanon(c):
    vs = []
    for k in range(4):
        r = [c[(i + k) % 4] for i in range(4)]
        vs += [''.join(r), ''.join(r[::-1])]
    return min(vs)
assert sum(1 for a in cards for b in cards if dcanon(a) == dcanon(b)) == 54
print("all checks passed: 147/1024; variant 27/128")
