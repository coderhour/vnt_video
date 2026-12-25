"""Ann, Ben, Cy share 8 identical candies (none allowed), Ann > Ben: 20 ways (B)."""
CH = [10, 20, 25, 40, 45]; IDX = 1
def S(n): return [(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a)]
A = S(8); win = [t for t in A if t[0] > t[1]]
assert len(win) == 20 == CH[IDX]
# solution 1: cases on Cy
case = lambda n: [[(a, b) for a, b, c in S(n) if c == k and a > b] for k in range(n + 1)]
C = case(8)
assert set(C[0]) == {(8, 0), (7, 1), (6, 2), (5, 3)}
assert set(C[1]) == {(7, 0), (6, 1), (5, 2), (4, 3)}
assert set(C[2]) == {(6, 0), (5, 1), (4, 2)} and set(C[3]) == {(5, 0), (4, 1), (3, 2)}
assert set(C[4]) == {(4, 0), (3, 1)} and set(C[5]) == {(3, 0), (2, 1)}
assert C[6] == [(2, 0)] and C[7] == [(1, 0)] and C[8] == []
assert [len(x) for x in C] == [4, 4, 3, 3, 2, 2, 1, 1, 0] and sum(map(len, C)) == 20
assert any(c > a > b for a, b, c in A)                    # Cy may have more than Ann
# solution 2: all, ties, swap
assert [sum(c == k for *_, c in A) for k in range(9)] == [9, 8, 7, 6, 5, 4, 3, 2, 1] and len(A) == 45
ties = [t for t in A if t[0] == t[1]]
assert sorted(t[0] for t in ties) == [0, 1, 2, 3, 4] and 45 - 5 == 40
assert {(b, a, c) for a, b, c in win} == {t for t in A if t[1] > t[0]} and 40 // 2 == 20
# traps
assert len(A) == CH[4] == 45 and len(A) - len(ties) == CH[3] == 40
assert sum(a >= b for a, b, c in A) == 20 + 5 == CH[2] == 25
assert len({tuple(sorted(t)) for t in A}) == CH[0] == 10  # lists with no names
assert (5, 2, 1) in win and (5, 1, 2) in win
# variant: 7 candies
B = S(7); assert len(B) == sum(range(1, 9)) == 36
assert sorted(t[0] for t in B if t[0] == t[1]) == [0, 1, 2, 3] and 36 - 4 == 32
assert sum(a > b for a, b, c in B) == 16 == 32 // 2
assert [len(x) for x in case(7)] == [4, 3, 3, 2, 2, 1, 1, 0]
print("OK 20 (B), variant 16")
