"""amc_practice_amc8_mock_test_template:c2-393: triangles with whole sides and perimeter 17. Every spoken row and trap is derived by listing."""
def sets(p): return [(a, b, p - a - b) for a in range(1, p) for b in range(a, p) if p - a - b >= b]
def T(p): return [t for t in sets(p) if t[0] + t[1] > t[2]]
def rows(tris, k):
    r = {}
    for t in tris: r.setdefault(t[k], []).append(tuple(x for i, x in enumerate(t) if i != k))
    return r
A = T(17); choices = [5, 7, 8, 10, 12]
assert len(A) == 8 == choices[2]
assert (2, 2, 13) in sets(17) and (2, 2, 13) not in A and (4, 6, 7) in A
# rule: longest <= 8 is the only test; 9 is out
assert all((t in A) == (t[2] <= 8) for t in sets(17)) and 2 * 9 == 18 > 17 and 17 - 8 == 9
assert 5 * 3 == 15 < 17 and min(t[2] for t in sets(17)) == 6
R = rows(A, 2)
assert R == {8: [(1, 8), (2, 7), (3, 6), (4, 5)], 7: [(3, 7), (4, 6), (5, 5)], 6: [(5, 6)]}
assert all(sum(p) == 17 - c for c, ps in R.items() for p in ps) and [17 - c for c in (8, 7, 6)] == [9, 10, 11]
# solution 2: by shortest side; difference rule
S = rows(A, 0)
assert S == {1: [(8, 8)], 2: [(7, 8)], 3: [(6, 8), (7, 7)], 4: [(5, 8), (6, 7)], 5: [(5, 7), (6, 6)]}
assert all((t in A) == (t[2] - t[1] < t[0]) for t in sets(17))
assert [len(S[k]) for k in sorted(S)] == [1, 1, 2, 2, 2] and 6 * 3 == 18 > 17
# traps
assert len(R[8]) + len(R[7]) == 7 == choices[1] and (5, 6, 6) in A
nine = [t for t in sets(17) if t[2] == 9]
assert len(nine) == 4 and (1, 7, 9) in nine and 8 + 4 == 12 == choices[4] and all(a + b == 8 for a, b, _ in nine)
both = {q for a, b in R[7] for q in ((a, b), (b, a))}
assert len(both) == 5 and len(R[8]) + len(both) + len(R[6]) == 10 == choices[3]
assert len(R[8]) + len(R[6]) == 5 == choices[0]
# variant 19
W = T(19)
assert rows(W, 2) == {9: [(1, 9), (2, 8), (3, 7), (4, 6), (5, 5)], 8: [(3, 8), (4, 7), (5, 6)], 7: [(5, 7), (6, 6)]}
assert len(W) == 10 and 6 * 3 == 18 < 19 and 2 * 9 < 19 < 2 * 10
assert all(sum(p) == 17 - k for k, ps in S.items() for p in ps) and [17 - k for k in range(1, 6)] == [16, 15, 14, 13, 12]
print("OK: answer 8 (C), variant 10")
