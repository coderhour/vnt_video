"""Verify c2-049: largest S in {1..N} with k in S => 2k, 2k+1 not in S. Run: python3 verify.py"""
from functools import lru_cache

def tree_max(N):
    # exact tree DP (the conflict graph is the tree k -> 2k, 2k+1)
    @lru_cache(None)
    def f(k):  # (best with k in, best with k out) for subtree of k
        kids = [c for c in (2*k, 2*k+1) if c <= N]
        tin = 1 + sum(f(c)[1] for c in kids)
        tout = sum(max(f(c)) for c in kids)
        return tin, tout
    return max(f(1))

def legal(S):
    return all((2*k not in S) and (2*k+1 not in S) for k in S)

def greedy_rounds(N):
    alive = set(range(1, N+1)); rounds = []; taken = set()
    while alive:
        leaves = sorted(k for k in alive if 2*k not in alive and 2*k+1 not in alive)
        par = sorted({k//2 for k in leaves if k//2 in alive and k//2 >= 1})
        rounds.append((leaves, par)); taken |= set(leaves)
        alive -= set(leaves) | set(par)
    return rounds, taken

# --- main question
assert tree_max(100) == 65
choices = [50, 58, 64, 65, 66]; correct_index = 3
assert choices[correct_index] == 65
# brute force small N vs DP (sanity of DP)
from itertools import combinations
for N in range(1, 16):
    best = max(len(S) for r in range(N+1) for S in map(set, combinations(range(1, N+1), r)) if legal(S)) if N <= 15 else None
    assert best == tree_max(N), N

rounds, taken = greedy_rounds(100)
(l1, p1), (l2, p2), (l3, p3) = rounds
assert l1 == list(range(51, 101)) and len(l1) == 50
assert p1 == list(range(25, 51)) and len(p1) == 26
assert l2 == list(range(13, 25)) and len(l2) == 12
assert p2 == list(range(6, 13)) and len(p2) == 7
assert l3 == [3, 4, 5] and p3 == [1, 2]
assert len(rounds) == 3 and legal(taken) and len(taken) == 50 + 12 + 3 == 65
# "left over: one to twenty-four", "left over: one to five"
assert set(range(1, 101)) - set(l1) - set(p1) == set(range(1, 25))
assert set(range(1, 25)) - set(l2) - set(p2) == set(range(1, 6))
# asked: seven -> fourteen, fifteen ; tree: 1 -> 2,3 ; 2 -> 4,5 ; 51..100 have no children <= 100
assert (2*7, 2*7+1) == (14, 15) and (2, 3) == (2*1, 2*1+1) and (4, 5) == (2*2, 2*2+1)
assert all(2*k > 100 for k in range(51, 101)) and 2*50 <= 100
# three's children six and seven crossed out in round two
assert 6 in p2 and 7 in p2

# --- solution 2: pairing bound
pairs = []
for leaves, par in rounds:
    for p in par:
        c = min(k for k in leaves if k//2 == p)  # one taken child
        pairs.append((p, c))
assert len(pairs) == 26 + 7 + 2 == 35
used = [x for pr in pairs for x in pr]
assert len(set(used)) == 70 and 100 - 70 == 30 and 35 + 30 == 65
assert (25, 51) in pairs and (50, 100) in pairs
assert all(c in (2*p, 2*p+1) for p, c in pairs)

# --- traps
assert len(range(51, 101)) == 50                                   # A
assert 65 - 50 == 15                                               # room for fifteen more
rows = [set(range(2**d, min(2**(d+1), 101))) for d in range(7)]    # tree rows
B = rows[0] | rows[2] | rows[4] | rows[6]
assert sorted(rows[2]) == list(range(4, 8)) and sorted(rows[4]) == list(range(16, 32)) and sorted(rows[6]) == list(range(64, 101))
assert (len(rows[0]), len(rows[2]), len(rows[4]), len(rows[6])) == (1, 4, 16, 37)
assert legal(B) and len(B) == 1 + 4 + 16 + 37 == 58                # B
C = set(range(51, 101)) | set(range(13, 25)) | {4, 5}
assert legal(C) and len(C) == 50 + 12 + 2 == 64 and legal(C | {3})  # C: missed that 3 is free
E = set(range(51, 101)) | set(range(13, 26)) | {3, 4, 5}
assert len(E) == 50 + 13 + 3 == 66 and not legal(E) and 2*25 + 1 == 51  # E
assert len(range(13, 26)) == 13

# --- variant: 1..60
assert tree_max(60) == 39
vr, vt = greedy_rounds(60)
assert vr[0] == (list(range(31, 61)), list(range(15, 31)))
assert vr[1] == (list(range(8, 15)), list(range(4, 8)))
assert vr[2] == ([2, 3], [1]) and len(vr) == 3
assert 30 + 7 + 2 == 39 == len(vt) and legal(vt)

# --- figures: schematic only (tree + range ladder), no lengths/areas; pre-pause shows only a plain 1..100 strip, no tree
print("all checks pass: answer 65 (D), variant 39")
