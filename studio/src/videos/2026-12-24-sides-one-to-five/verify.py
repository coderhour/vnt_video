"""amc_practice_amc8_geometry_template:c1-574: triangles with whole sides from 1 to 5. Every spoken row and trap is derived by listing."""
from itertools import combinations_with_replacement as cwr, product
def sets(m): return list(cwr(range(1, m + 1), 3))          # sorted a <= b <= c
def ok(t): return t[0] + t[1] > t[2]
S5 = sets(5); T5 = [t for t in S5 if ok(t)]
choices = [18, 22, 25, 35, 125]
assert len(T5) == 22 == choices[1]
row = lambda T, c, b=None: sorted(t[0] for t in T if t[2] == c and (b is None or t[1] == b))
assert [len(row(T5, c)) for c in range(1, 6)] == [1, 2, 4, 6, 9] and 1 + 2 + 4 + 6 + 9 == 22
# solution 1
assert not ok((1, 1, 2)) and 1 + 1 == 2
assert [t for t in T5 if t[2] == 1] == [(1, 1, 1)]
assert [t for t in T5 if t[2] == 2] == [(1, 2, 2), (2, 2, 2)]
assert row(T5, 3, 3) == [1, 2, 3] and row(T5, 3, 2) == [2] and row(T5, 3, 1) == []
assert row(T5, 4, 4) == [1, 2, 3, 4] and row(T5, 4, 3) == [2, 3] and row(T5, 4, 2) == [] and 2 + 2 == 4
assert row(T5, 5, 5) == [1, 2, 3, 4, 5] and row(T5, 5, 4) == [2, 3, 4] and row(T5, 5, 3) == [3]
assert row(T5, 5, 2) == [] and max(a + b for a, b, c in S5 if b == 2) == 4 and 5 + 3 + 1 == 9
# solution 2
kind = lambda k: [t for t in S5 if len(set(t)) == k]
assert 5 * 4 // 2 == 10
assert [len(kind(k)) for k in (1, 2, 3)] == [5, 20, 10] and 5 * 4 == 20 and len(S5) == 35 == choices[3]
assert all(map(ok, kind(1)))
bad = {}
for t in kind(2):
    p = max(t, key=t.count); q = next(x for x in t if x != p)
    assert ok(t) == (q < 2 * p)
    if not ok(t): bad.setdefault(p, []).append(q)
assert {p: sorted(q) for p, q in bad.items()} == {1: [2, 3, 4, 5], 2: [4, 5]}
assert [t for t in kind(3) if ok(t)] == [(2, 3, 4), (2, 4, 5), (3, 4, 5)]
assert sum(map(len, bad.values())) == 6 and 10 - 3 == 7 and 35 - 13 == 22
# traps
assert len(list(product(range(5), repeat=3))) == 125 == choices[4]
assert 1 + 2 + 4 + 7 + 11 == 25 == choices[2] and [2 - 1, 4 - 2, 7 - 4, 11 - 7] == [1, 2, 3, 4]
assert len([t for t in T5 if t[2] != 3]) == 18 == choices[0]
# variant 1..6
T6 = [t for t in sets(6) if ok(t)]
assert [t for t in T6 if t[2] <= 5] == T5
assert row(T6, 6, 6) == [1, 2, 3, 4, 5, 6] and row(T6, 6, 5) == [2, 3, 4, 5] and row(T6, 6, 4) == [3, 4]
assert row(T6, 6, 3) == [] and 3 + 3 == 6 and 6 + 4 + 2 == 12 and len(T6) == 34 == 22 + 12
assert 3 + 1 == 4 and [t for t in S5 if t[2] == 4 and t[1] < 4 and t[0] + t[1] == 4] == [(1, 3, 4), (2, 2, 4)]
assert len(row(T5, 4, 4)) + len(row(T5, 4, 3)) == 4 + 2 == 6
assert max(a + b for a, b, c in sets(6) if b == 3) == 6   # variant: middle side 3 ties at best
print("OK: answer 22 (B), variant 34")
