"""amc_practice_amc8_geometry_template:c1-573: triangles with perimeter 36 and all sides even. Every spoken row and trap is derived by listing."""
def T(p):
    return [(a, b, p - a - b) for a in range(1, p) for b in range(a, p) if p - a - b >= b and a + b > p - a - b]
def rows(tris):
    r = {}
    for a, b, c in tris: r.setdefault(c, []).append((a, b))
    return r
A = T(36); E = [t for t in A if all(x % 2 == 0 for x in t)]
choices = [5, 7, 10, 14, 27]
assert len(E) == 7 == choices[1]
assert rows(E) == {16: [(4, 16), (6, 14), (8, 12), (10, 10)], 14: [(8, 14), (10, 12)], 12: [(12, 12)]}
assert all(2 * c < 36 for *_, c in A) and 3 * 10 == 30 < 36 and 3 * 12 == 36
assert (10, 12, 14) in E and 20 - 2 == 18 > 16 and 11 + 11 == 22 == 36 - 14
# solution 2: halving is a one-to-one match
H = T(18)
assert sorted(tuple(x // 2 for x in t) for t in E) == sorted(H) and len(H) == 7
assert rows(H) == {8: [(2, 8), (3, 7), (4, 6), (5, 5)], 7: [(4, 7), (5, 6)], 6: [(6, 6)]}
# traps
assert len(A) == 27 == choices[4] and (11, 12, 13) in A
assert 2 * len(H) == 14 == choices[3]
r = rows(E); both = {p for a, b in r[16] for p in ((a, b), (b, a))}
assert len(both) == 7 and len(both) + len(r[14]) + len(r[12]) == 10 == choices[2]
assert len(r[16]) + len(r[12]) == 5 == choices[0]
# variant: multiples of 3, perimeter 39
V = [t for t in T(39) if all(x % 3 == 0 for x in t)]; W = T(13)
assert sorted(tuple(x // 3 for x in t) for t in V) == sorted(W) and len(V) == 5
assert rows(W) == {6: [(1, 6), (2, 5), (3, 4)], 5: [(3, 5), (4, 4)]} and 3 * 4 == 12 < 13 and 39 == 3 * 13
assert [(a, b) for a, b in r[16] if a == b] == [(10, 10)] and 2 * 4 - 1 == 7   # only one pair has no flip
print("OK: answer 7 (B), variant 5")
