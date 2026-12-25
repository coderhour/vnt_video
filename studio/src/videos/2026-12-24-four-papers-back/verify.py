"""4 papers back, nobody gets their own: 9 (A)."""
from itertools import permutations, combinations
CH = [9, 12, 14, 16, 18]; IDX = 0
A = list(permutations(range(4))); fix = lambda p: sum(i == x for i, x in enumerate(p))
D = [p for p in A if fix(p) == 0]; assert len(D) == CH[IDX] == 9
I, J, K, L = range(4)       # p[student] = whose paper
assert {p for p in D if p[I] == J} == {(J, I, L, K), (J, K, L, I), (J, L, I, K)}
assert [sum(p[I] == x for p in D) for x in range(4)] == [0, 3, 3, 3]
sw = {J: K, K: J, I: I, L: L}
def switch(p): return tuple(sw[p[sw[i]]] for i in range(4))
assert {switch(p) for p in D if p[I] == J} == {p for p in D if p[I] == K}
sw = {J: L, L: J, I: I, K: K}   # the same switch with Lea
assert {switch(p) for p in D if p[I] == J} == {p for p in D if p[I] == L}
# solution 2
N = {k: sum(fix(p) == k for p in A) for k in range(5)}
assert len(A) == 24 and N == {4: 1, 3: 0, 2: 6, 1: 8, 0: 9} and 24 - 1 - 6 - 8 == 9
d3 = [p for p in permutations(range(3)) if fix(p) == 0]; assert len(d3) == 2 and 4 * 2 == 8
assert len(list(combinations(range(4), 2))) == 6 == 3 + 2 + 1
# traps
assert sum(p[I] != I for p in A) == CH[4] == 18 == 3 * 3 * 2 * 1 and any(p[I] != I and p[x] == x for p in A for x in (J, K, L))
assert 24 - N[1] == CH[3] == 16 and N[1] + N[2] == CH[2] == 14
tr = [p for p in D if all(p[p[i]] == i for i in range(4))]
assert len(tr) == 3 and len(D) - 3 + 2 * 3 == CH[1] == 12
# variant: five students, exactly two get their own
V = [p for p in permutations(range(5)) if fix(p) == 2]; assert len(V) == 20 == 10 * 2 and 4 + 3 + 2 + 1 == 10
assert set(d3) == {(1, 2, 0), (2, 0, 1)}   # Ivy gets Jon's: Jon gets Kai's, Kai gets Ivy's
print("OK 9 (A), variant 20")
