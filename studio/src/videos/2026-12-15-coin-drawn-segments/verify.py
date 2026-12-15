"""Verify amc_practice_amc10_counting_template:c5-111 (4 points, each of 6 segments drawn w.p. 1/2; P(connected))."""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb
from collections import Counter

P = range(4)  # 0=A 1=B 2=C 3=D
E = list(combinations(P, 2))
choices = [F(1, 4), F(3, 8), F(1, 2), F(19, 32), F(5, 8)]
correct_index = 3


def piece(g, s, verts=P):
    seen, st = {s}, [s]
    while st:
        u = st.pop()
        for a, b in g:
            for x, y in ((a, b), (b, a)):
                if x == u and y not in seen:
                    seen.add(y); st.append(y)
    return seen


drawings = [[E[i] for i in range(6) if m >> i & 1] for m in range(64)]
assert len(drawings) == 2 ** 6 == 64
conn = [g for g in drawings if len(piece(g, 0)) == 4]
ans = F(len(conn), 64)
assert len(conn) == 38 and ans == F(19, 32) == choices[correct_index]

# Solution 1: by number of segments
by = Counter((len(g), len(piece(g, 0)) == 4) for g in drawings)
assert all(by[(k, True)] == 0 for k in (0, 1, 2))           # <=2 segments never connect
assert comb(6, 3) == 20 and by[(3, True)] == 16 and by[(3, False)] == 4
tri = [g for g in drawings if len(g) == 3 and len(piece(g, 0)) < 4]
assert all(any(all(tuple(sorted(e)) in g for e in combinations(t, 2)) for t in combinations(P, 3)) for g in tri)  # the 4 failures are triangles
assert by[(4, True)] == comb(6, 4) == 15 and by[(5, True)] == comb(6, 5) == 6 and by[(6, True)] == 1
assert by[(4, False)] == by[(5, False)] == by[(6, False)] == 0
assert 16 + 15 + 6 + 1 == 38
# a split cuts >=3 segments: 1+3 split cuts 3, 2+2 split cuts 4
assert 1 * 3 == 3 and 2 * 2 == 4
# twelve chains + four stars among the 16 (sanity check)
chains = {frozenset(tuple(sorted(p[i:i + 2])) for i in range(3)) for p in permutations(P)}
stars = {frozenset(tuple(sorted((c, o))) for o in P if o != c) for c in P}
assert len(chains) == 12 == 24 // 2 and len(stars) == 4
assert {frozenset(g) for g in conn if len(g) == 3} == chains | stars

# Solution 2: A's piece in drawings that fall apart
size = Counter(len(piece(g, 0)) for g in drawings if len(piece(g, 0)) < 4)
assert size[1] == 2 ** 3 == 8
assert size[2] == 3 * 2 == 6
tri_conn = sum(1 for m in range(8) if len(piece([((0, 1), (0, 2), (1, 2))[i] for i in range(3) if m >> i & 1], 0)) == 3)
assert tri_conn == 4 and size[3] == 3 * 4 == 12
assert 8 + 6 + 12 == 26 and 64 - 26 == 38

# Traps
assert F(16, 64) == F(1, 4) == choices[0]                       # only 3-segment drawings
lonely = 4 * 8
assert lonely == 32 and F(64 - 32, 64) == F(1, 2) == choices[2]  # threw out 4 x 8 lonely-dot drawings
twopair = [g for g in drawings if len(g) == 2 and all(any(v in e for e in g) for v in P)]
assert len(twopair) == 3 and all(len(piece(g, 0)) < 4 for g in twopair)  # two-pair splits have no lonely dot
two_lonely = [g for g in drawings if sum(1 for v in P if not any(v in e for e in g)) >= 2]
assert len(two_lonely) > 0  # drawings thrown out more than once
assert F(1, 2) ** 3 == F(1, 8) and 1 - 3 * F(1, 8) == F(5, 8) == choices[4]  # only B, C, D lonely chance
assert F(3, 8) * 64 == 24 == choices[1] * 64 and 16 + 15 == 31 > 24          # 3/8 too few

# Variant: P(A can reach B)
reachAB = sum(1 for g in drawings if 1 in piece(g, 0))
assert reachAB == 48 and F(48, 64) == F(3, 4)
fail = Counter(frozenset(piece(g, 0)) for g in drawings if 1 not in piece(g, 0))
assert fail[frozenset({0})] == 8
assert fail[frozenset({0, 2})] == 2 and fail[frozenset({0, 3})] == 2 and 2 * 2 == 4
assert fail[frozenset({0, 2, 3})] == 4
assert 8 + 4 + 4 == 16 and 64 - 16 == 48
assert F(3, 4) not in choices
print("all checks pass: answer", ans, "choice index", correct_index, "| variant", F(48, 64))
