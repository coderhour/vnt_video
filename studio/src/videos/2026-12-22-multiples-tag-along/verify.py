"""Checks for 2026-12-22-multiples-tag-along (amc_practice_amc10_counting_template:c5-121).
Sets S of numbers from 1..N: if n in S, every multiple of n up to N is in S. Count them (empty set included)."""
from itertools import product


def ok(S, N):
    return all(k in S for n in S for k in range(n, N + 1, n))


def brute(N):
    sets = []
    for bits in product([0, 1], repeat=N):
        S = frozenset(i + 1 for i in range(N) if bits[i])
        if ok(S, N):
            sets.append(S)
    return sets


ALL = brute(10)
assert len(ALL) == 103
CHOICES = [90, 96, 102, 103, 128]
assert CHOICES.index(len(ALL)) == 3  # correct_index 3 -> D

# --- Solution 1: the list (bosses 2,3,4,5 first; followers 6..10 free unless dragged in) ---
assert any(1 in S for S in ALL) and [S for S in ALL if 1 in S] == [frozenset(range(1, 11))]  # one in -> full set only
for n in range(6, 11):
    assert 2 * n > 10  # followers have no other multiples up to 10
drags = {2: {4, 6, 8, 10}, 3: {6, 9}, 4: {8}, 5: {10}}
for b, d in drags.items():
    assert d == set(range(2 * b, 11, b))
rows = []
for bits in product([0, 1], repeat=4):
    T = {b for b, x in zip([2, 3, 4, 5], bits) if x}
    if 2 in T and 4 not in T:
        continue
    forced = set().union(*[drags[b] for b in T]) if T else set()
    free = [f for f in range(6, 11) if f not in forced]
    rows.append((tuple(sorted(T)), free, 2 ** len(free)))
assert len(rows) == 12 == 16 - 4
table = {r[0]: r[2] for r in rows}
assert table == {(): 32, (3,): 8, (4,): 16, (5,): 16, (3, 4): 4, (3, 5): 4, (4, 5): 8, (3, 4, 5): 2,
                 (2, 4): 4, (2, 3, 4): 2, (2, 4, 5): 4, (2, 3, 4, 5): 2}
without2 = sum(v for k, v in table.items() if 2 not in k)
with2 = sum(v for k, v in table.items() if 2 in k)
assert (without2, with2) == (90, 12)
assert without2 + with2 + 1 == 103
# each table row matches brute force
for T, free, v in rows:
    assert v == sum(1 for S in ALL if 1 not in S and S & {2, 3, 4, 5} == set(T))
for k in [(2, 4), (2, 3, 4), (2, 4, 5), (2, 3, 4, 5)]:
    print(k, table[k])

# --- Solution 2: split on 2, teams multiply ---
in2 = [S for S in ALL if 2 in S and 1 not in S]
assert all({4, 6, 8, 10} <= S for S in in2)
assert len(in2) == 3 * 2 * 2 == 12  # {3,9}: 3 ways; 5, 7 free
assert len({S & {3, 9} for S in in2}) == 3
out2 = [S for S in ALL if 2 not in S and 1 not in S]
assert len({S & {4, 8} for S in out2}) == 3
assert len({S & {5, 10} for S in out2}) == 3
assert len({S & {3, 6, 9} for S in out2}) == 5 == 1 + 4
assert len(out2) == 3 * 3 * 5 * 2 == 90
assert 12 + 90 + 1 == 103

# --- Parity check: toggling 7 pairs up every set except the full one ---
full = frozenset(range(1, 11))
for S in ALL:
    if S != full:
        assert (S ^ {7}) in ALL
assert len(ALL) % 2 == 1
assert [c for c in CHOICES if c % 2 == 1] == [103]
assert 128 == 2 ** 7

# --- Traps ---
assert len(ALL) - with2 == 91  # without sets containing 2 (incl. full set): 90 + 1
assert sum(1 for S in ALL if 2 in S) == 13 and 103 - 13 == 90
assert without2 == 90  # choice A: forget every set with 2 (the full set has 2 as well)
assert 103 - 1 == 102  # choice C: drop the full set (or the empty set)
assert frozenset() in ALL

# --- Variant: numbers 1 to 8 -> 45 ---
V = brute(8)
assert len(V) == 45
vin2 = [S for S in V if 2 in S and 1 not in S]
assert all({4, 6, 8} <= S for S in vin2) and len(vin2) == 8 == 2 * 2 * 2
vout2 = [S for S in V if 2 not in S and 1 not in S]
assert len(vout2) == 36 == 3 * 3 * 2 * 2
assert 8 + 36 + 1 == 45 and 45 % 2 == 1
print("all checks pass: 103 (D); variant 1..8 -> 45")
