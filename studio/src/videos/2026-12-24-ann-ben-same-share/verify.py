"""Ann, Ben, Cy, Dee share 11 candies, Ann = Ben, none allowed: 42 (D)."""
CH = [6, 30, 36, 42, 364]; IDX = 3
S = lambda n: [(a, b, c, n - a - b - c) for a in range(n + 1) for b in range(n + 1 - a) for c in range(n + 1 - a - b)]
A = S(11); W = [t for t in A if t[0] == t[1]]
assert len(W) == CH[IDX] == 42
case = lambda W: [sum(t[0] == k for t in W) for k in range(max(t[0] for t in W) + 1)]
C = case(W); left = [11 - 2 * k for k in range(6)]
assert C == [12, 10, 8, 6, 4, 2] and left == [11, 9, 7, 5, 3, 1] and all(w == l + 1 for w, l in zip(C, left))
assert 2 * 5 == 10 <= 11 < 2 * 6 == 12
assert [t[2] for t in W if t[0] == 0] == list(range(12)) and [t[2:] for t in W if t[0] == 5] == [(0, 1), (1, 0)]
# solution 2: exactly one of Cy, Dee is odd; bundles of two
assert all((t[2] + t[3]) % 2 == 1 for t in W)
odd = [t for t in W if t[2] % 2 == 1]; bund = sorted((a, (c - 1) // 2, d // 2) for a, b, c, d in odd)
assert bund == sorted((x, y, 5 - x - y) for x in range(6) for y in range(6 - x)) and len(bund) == 21
assert [sum(b[0] == k for b in bund) for k in range(6)] == [6, 5, 4, 3, 2, 1] and 2 * 21 == 42 == 2 * sum(t[3] % 2 for t in W)
# traps
assert len(C) == CH[0] and 42 - 12 == CH[1] == 30 and sum(left) == CH[2] == 36 and len(A) == CH[4] == 364
# variant: 12 candies
V = [t for t in S(12) if t[0] == t[1]]; assert case(V) == [13, 11, 9, 7, 5, 3, 1] and len(V) == 49 == 7 * 7
assert [t for t in V if t[0] == 6] == [(6, 6, 0, 0)]
print("OK 42 (D), variant 49")
