"""Ann >= Ben >= Cy share 10 coins, none allowed: 14 (C)."""
CH = [8, 12, 14, 22, 66]; IDX = 2
S = lambda n: [(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a)]
ok = lambda n: [t for t in S(n) if t[0] >= t[1] >= t[2]]
W = ok(10); assert len(W) == CH[IDX] == 14
by = {a: {t[1:] for t in W if t[0] == a} for a in range(11)}
assert by[10] == {(0, 0)} and by[9] == {(1, 0)} and by[8] == {(2, 0), (1, 1)} and by[7] == {(3, 0), (2, 1)}
assert by[6] == {(4, 0), (3, 1), (2, 2)} and by[5] == {(5, 0), (4, 1), (3, 2)} and by[4] == {(4, 2), (3, 3)}
assert not any(by[a] for a in range(4)) and 3 * 3 == 9 < 10
assert [len(by[a]) for a in range(10, 3, -1)] == [1, 1, 2, 2, 3, 3, 2]
cy = lambda W: [sorted(t[1] for t in W if t[2] == c) for c in range(max(t[2] for t in W) + 1)]
assert cy(W) == [[0, 1, 2, 3, 4, 5], [1, 2, 3, 4], [2, 3, 4], [3]] and (4, 3, 3) in W and 3 * 4 == 12 > 11
# traps
assert sum(min(t) > 0 for t in W) == 4 + 3 + 1 == CH[0] == 8 and 8 + 6 == 14
assert sum(t[0] >= 5 for t in W) == CH[1] == 12 and {t for t in W if t[0] < 5} == {(4, 4, 2), (4, 3, 3)}
assert len(S(10)) == CH[4] == 66 and 66 // 3 == CH[3] == 22
orders = lambda t: sum(sorted(u) == sorted(t) for u in S(10))
assert (7, 2, 1) in W and orders((7, 2, 1)) == 6 and all(orders(t) == 6 for t in W if len(set(t)) == 3)
# variant: 11 coins
V = ok(11); assert cy(V) == [[0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [2, 3, 4], [3, 4]] and len(V) == 6 + 5 + 3 + 2 == 16
print("OK 14 (C), variant 16")
