"""Checks for 2026-12-28-seven-kids-one-seat-over (amc_practice_amc10_counting_template:c1-539).

Seven kids in seven chairs around a round table re-sit so that each takes their own chair or one
of the two chairs next to it. Count the seatings (starting one included). Chairs are 0-based here.
"""
import json
from itertools import combinations, permutations
from pathlib import Path


def ring_seatings(n):
    """All p (p[kid] = chair) with p[i]-i in {-1,0,+1} mod n."""
    return [p for p in permutations(range(n)) if all((p[i] - i) % n in (0, 1, n - 1) for i in range(n))]


def row_seatings(n):
    return [p for p in permutations(range(n)) if all(abs(p[i] - i) <= 1 for i in range(n))]


def is_shift(p):
    n = len(p)
    return {(p[i] - i) % n for i in range(n)} in ({1}, {n - 1})


def swap_sets(n, k):
    """Sets of k neighbour pairs (e = chairs e, e+1) on a ring of n chairs, no chair in two pairs."""
    return [c for c in combinations(range(n), k) if len({x for e in c for x in (e, (e + 1) % n)}) == 2 * k]


# ---- main question ---------------------------------------------------------------------------
N = 7
seatings = ring_seatings(N)
choices, correct_index = [21, 29, 30, 31, 58], 3
assert len(seatings) == 31 == choices[correct_index]

# key fact: 2 full shifts, everything else is neighbour swaps only (p is its own inverse)
swap_only = [p for p in seatings if not is_shift(p)]
assert len(seatings) - len(swap_only) == 2
assert all(p[p[i]] == i for p in swap_only for i in range(N))
assert len(swap_only) == 29

# key-follow: child 1 takes chair 2; chair 1 goes to child 2 (a swap) or child 7 (then all shift)
moved = [p for p in seatings if p[0] == 1]
assert {p.index(0) for p in moved} == {1, 6}
assert [p for p in moved if p[6] == 0] == [tuple((i + 1) % N for i in range(N))]

# ---- Solution 1: by number of swaps ----------------------------------------------------------
assert [len(swap_sets(N, k)) for k in range(5)] == [1, 7, 14, 7, 0]  # 4 swaps need 8 kids
for first in range(N):  # the second pair: 7 - 3 = 4 choices, whichever pair came first
    assert sum(1 for c in swap_sets(N, 2) if first in c) == 7 - 3 == 4
assert 7 * 4 // 2 == 14
stay = [(set(range(N)) - {x for e in c for x in (e, (e + 1) % N)}).pop() for c in swap_sets(N, 3)]
assert sorted(stay) == list(range(N))  # each child stays put in exactly one 3-swap seating
assert 1 + 7 + 14 + 7 == 29 and 29 + 2 == 31

# ---- Solution 2: Fibonacci row, then close the ring --------------------------------------------
row = [len(row_seatings(n)) for n in range(1, 10)]
assert row[:7] == [1, 2, 3, 5, 8, 13, 21]
assert all(row[i] == row[i - 1] + row[i - 2] for i in range(2, 9))
closing = [p for p in swap_only if p[0] == N - 1 and p[N - 1] == 0]
assert len(closing) == 8 == row[4] and len(swap_only) - len(closing) == 21 == row[6]
assert 21 + 8 == 29

# ---- Traps -------------------------------------------------------------------------------------
assert choices[0] == len(row_seatings(N))        # A: straight row
assert choices[1] == len(swap_only)              # B: no shifts
assert choices[2] == len(swap_only) + 1          # C: one shift only
assert choices[4] == 2 * len(swap_only)          # E: doubled for two directions instead of + 2

# ---- Variant: nine children ----------------------------------------------------------------------
V = 9
nine = ring_seatings(V)
assert len(nine) == 78 and sum(map(is_shift, nine)) == 2
assert row[7:] == [34, 55] and 13 + 21 == 34 and 21 + 34 == 55
closing9 = [p for p in nine if p[0] == V - 1 and p[V - 1] == 0]
assert len(closing9) == 21 == row[6]
assert 55 + 21 == 76 and 76 + 2 == 78

# ---- Script limits ---------------------------------------------------------------------------------
script = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [line for scene in script["scenes"] for line in scene["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95

print(f"all checks pass: answer 31 (D), variant (9 chairs) 78, {len(lines)} lines, longest {max(map(len, lines))}")
