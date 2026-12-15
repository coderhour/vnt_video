"""Checks for 2026-12-15-eight-chairs-one-step (amc_practice_amc10_mock_test_template:c4-135).

Eight children in eight chairs around a round table re-sit so that each child takes their own
chair or one of the two neighbouring chairs. Count the seatings (identity included).
"""
from itertools import permutations, combinations


def ring_seatings(n):
    """All permutations p of 0..n-1 (p[child] = chair) with p[i]-i in {-1,0,+1} mod n."""
    return [p for p in permutations(range(n))
            if all((p[i] - i) % n in (0, 1, n - 1) for i in range(n))]


def row_seatings(n):
    return [p for p in permutations(range(n)) if all(abs(p[i] - i) <= 1 for i in range(n))]


def is_shift(p, n):
    d = {(p[i] - i) % n for i in range(n)}
    return d == {1} or d == {n - 1}


def swaps_of(p, n):
    """Neighbour pairs (as edge index i = chairs i, i+1) that are swapped; None if p is not swaps-only."""
    edges = set()
    for i in range(n):
        j = p[i]
        if j == i:
            continue
        if p[j] != i:
            return None
        a, b = min(i, j), max(i, j)
        edges.add(n - 1 if (a, b) == (0, n - 1) else a)
    return edges


def nontouching_edge_sets(n, k):
    """Sets of k neighbour pairs on a ring of n chairs with no chair in two pairs."""
    out = []
    for c in combinations(range(n), k):
        chairs = [x for e in c for x in (e, (e + 1) % n)]
        if len(set(chairs)) == len(chairs):
            out.append(c)
    return out


# ---- main question --------------------------------------------------------------------------
N = 8
all8 = ring_seatings(N)
assert len(all8) == 49
choices = [4, 34, 47, 48, 49]
correct_index = 4
assert choices[correct_index] == len(all8)

# Key fact: every valid seating is a full shift (2 of them) or a set of non-touching neighbour swaps.
shifts = [p for p in all8 if is_shift(p, N)]
assert len(shifts) == 2
swap_only = [p for p in all8 if not is_shift(p, N)]
assert all(swaps_of(p, N) is not None for p in swap_only)
assert len(swap_only) == 47

# Forcing argument: if child 0 moves clockwise (to chair 1) and it's not a swap with child 1,
# then every child moves clockwise.
for p in all8:
    if p[0] == 1 and p[1] != 0:
        assert all(p[i] == (i + 1) % N for i in range(N))

# ---- Solution 1: count by number of swaps -----------------------------------------------------
by_k = [len(nontouching_edge_sets(N, k)) for k in range(5)]
assert by_k == [1, 8, 20, 16, 2], by_k
assert sum(by_k) == 47
# k=2: 8 first pairs, 8-3 = 5 pairs that don't touch it, each set counted twice
assert 8 * 5 // 2 == 20
# k=3: the two children who stay put are neighbours (8 ways) or 3 chairs apart (8 ways)
stay3 = []
for c in nontouching_edge_sets(N, 3):
    used = {x for e in c for x in (e, (e + 1) % N)}
    a, b = sorted(set(range(N)) - used)
    d = min(b - a, N - (b - a))
    stay3.append(d)
assert sorted(stay3) == [1] * 8 + [3] * 8
# every set of 3 swaps is pinned down by the two stay-put chairs (one-to-one)
pairs = set()
for c in nontouching_edge_sets(N, 3):
    used = {x for e in c for x in (e, (e + 1) % N)}
    pairs.add(tuple(sorted(set(range(N)) - used)))
assert len(pairs) == 16
# k=4: everyone swaps: pairs (1,2)(3,4)(5,6)(7,8) or (2,3)(4,5)(6,7)(8,1)
assert by_k[4] == 2
assert 1 + 8 + 20 + 16 + 2 + 2 == 49

# ---- Solution 2: a row of chairs (Fibonacci), then close the ring ----------------------------
row = [len(row_seatings(n)) for n in range(1, 9)]
assert row == [1, 2, 3, 5, 8, 13, 21, 34], row
for n in range(3, 9):
    assert row[n - 1] == row[n - 2] + row[n - 3]  # last kid stays, or swaps with the one beside them
# ring swaps: pair (8,1) not swapped -> row of 8 = 34; swapped -> chairs 2..7 = row of 6 = 13
not_used = [p for p in swap_only if not (p[0] == N - 1 and p[N - 1] == 0)]
used = [p for p in swap_only if p[0] == N - 1 and p[N - 1] == 0]
assert len(not_used) == 34 and len(used) == 13
assert 34 + 13 + 2 == 49

# ---- Traps -------------------------------------------------------------------------------------
# 4: nobody keeps their own chair (derangements inside the rule) = 2 shifts + 2 all-swap seatings
assert sum(1 for p in all8 if all(p[i] != i for i in range(N))) == 4
# 34: chairs in a row (chair 8 and chair 1 not neighbours)
assert len(row_seatings(N)) == 34
# 47: forget the two shifts; 48: count only one shift
assert len(swap_only) == 47 and len(swap_only) + 1 == 48

# ---- Variant: seven children, round table ------------------------------------------------------
V = 7
all7 = ring_seatings(V)
assert len(all7) == 31
assert sum(1 for p in all7 if is_shift(p, V)) == 2
assert row[6] == 21 and row[4] == 8 and 21 + 8 + 2 == 31
by_k7 = [len(nontouching_edge_sets(V, k)) for k in range(4)]
assert by_k7 == [1, 7, 14, 7] and sum(by_k7) == 29
assert 7 * 4 // 2 == 14

print("all checks pass: answer 49, variant (7 chairs) 31")
