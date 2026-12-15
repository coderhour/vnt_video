"""verify.py for 2026-12-15-shuffle-loops-44 (amc_practice_amc10_mock_test_template:c2-141).
Brute force: build the shuffle exactly as the prompt describes, follow every spot, count loops."""
from math import gcd

def shuffle_map(n):
    """n cards (even). New order from top: old m+1, old 1, old m+2, old 2, ... ; returns dest[p] = new spot of old card p."""
    m = n // 2
    new_order = []
    for k in range(1, m + 1):
        new_order += [m + k, k]
    assert new_order[:4] == ([23, 1, 24, 2] if n == 44 else new_order[:4])
    dest = {}
    for newpos, old in enumerate(new_order, start=1):
        dest[old] = newpos
    return dest

def loops(n):
    dest = shuffle_map(n)
    seen, out = set(), []
    for s in range(1, n + 1):
        if s in seen:
            continue
        cyc, p = [], s
        while p not in seen:
            seen.add(p); cyc.append(p); p = dest[p]
        assert p == s
        out.append(cyc)
    return out

def order(n):
    dest = shuffle_map(n); k = 0; perm = list(range(1, n + 1))
    cur = perm[:]
    while True:
        cur = [dest[p] for p in cur]; k += 1
        if cur == perm:
            return k

N = 44
dest = shuffle_map(N)
# rule: p -> 2p mod 45 (top half 2p, bottom half 2p-45)
for p in range(1, 45):
    assert dest[p] == (2 * p) % 45
    assert dest[p] == (2 * p if p <= 22 else 2 * p - 45)
assert dest[1] == 2 and dest[2] == 4 and dest[23] == 1 and dest[24] == 3
assert dest[44] == 43 and dest[22] == 44  # ends with old 44, old 22

L = loops(N)
choices = [2, 6, 7, 8, 12]; correct_index = 2
assert len(L) == choices[correct_index] == 7

# Solution 1 traces, as spoken (start at the smallest unused spot each time)
assert L[0] == [1, 2, 4, 8, 16, 32, 19, 38, 31, 17, 34, 23]
assert 64 - 45 == 19 and 48 - 45 == 3
assert L[1] == [3, 6, 12, 24]
assert L[2] == [5, 10, 20, 40, 35, 25]
assert L[3][0] == 7 and len(L[3]) == 12
assert L[3] == [7, 14, 28, 11, 22, 44, 43, 41, 37, 29, 13, 26]
assert L[4] == [9, 18, 36, 27]
assert L[5] == [15, 30]
assert L[6] == [21, 42, 39, 33]
assert [len(c) for c in L] == [12, 4, 6, 12, 4, 2, 4]
assert 12 + 4 + 6 + 12 + 4 + 2 + 4 == 44

# Solution 2: groups by gcd with 45 (45 = 3*3*5); doubling keeps gcd
assert 45 == 3 * 3 * 5
for p in range(1, 45):
    assert gcd(dest[p], 45) == gcd(p, 45)
groups = {}
for p in range(1, 45):
    groups.setdefault(gcd(p, 45), []).append(p)
sizes = {g: len(v) for g, v in groups.items()}
assert sizes == {1: 24, 3: 8, 5: 6, 9: 4, 15: 2}
for g, members in groups.items():
    lens = {len(c) for c in L if gcd(c[0], 45) == g}
    assert len(lens) == 1  # every loop in a group has the same length
grp_loops = {g: sum(1 for c in L if gcd(c[0], 45) == g) for g in groups}
assert grp_loops == {1: 2, 3: 2, 5: 1, 9: 1, 15: 1}
assert 24 // 12 == 2 and 8 // 4 == 2 and 6 // 6 == 1 and 4 // 4 == 1 and 2 // 2 == 1
assert 2 + 2 + 1 + 1 + 1 == 7
# loop of seven = 7 x loop of one (mod 45)
assert L[3] == [(7 * x) % 45 for x in L[0]]

# Traps
# A (2): only spots sharing no factor with 45
assert grp_loops[1] == 2 and 44 - 24 == 20
# B (6): leave out the 15-30 loop
assert len([c for c in L if c != [15, 30]]) == 6
# D (8): add a spot 0, which doubles to 0
assert (2 * 0) % 45 == 0 and len(L) + 1 == 8
# E (12): shuffles to bring the deck back
assert order(N) == 12
assert all(12 % len(c) == 0 for c in L)

# Variant: 20 cards, top 10 / bottom 10, new order old 11, old 1, old 12, old 2, ...
V = 20
dv = shuffle_map(V)
assert [old for _, old in sorted((v, k) for k, v in dv.items())][:4] == [11, 1, 12, 2]
for p in range(1, 21):
    assert dv[p] == (2 * p) % 21
LV = loops(V)
assert len(LV) == 5
assert 21 == 3 * 7
gv = {}
for c in LV:
    gv.setdefault(gcd(c[0], 21), []).append(c)
assert sum(1 for p in range(1, 21) if gcd(p, 21) == 1) == 12
assert [len(c) for c in gv[1]] == [6, 6]
assert gv[1][0] == [1, 2, 4, 8, 16, 11]
assert sum(1 for p in range(1, 21) if gcd(p, 21) == 3) == 6
assert [len(c) for c in gv[3]] == [3, 3] and gv[3][0] == [3, 6, 12]
assert gv[7] == [[7, 14]]
assert 2 + 2 + 1 == 5

print("loops:", L)
print("variant loops:", LV)
print("OK: answer 7 (choice C), variant 5, shuffles to reset 12")
