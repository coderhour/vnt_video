"""Verify c1-781: three-digit numbers whose digits strictly increase or strictly decrease."""
from itertools import combinations
from math import comb

choices = [84, 120, 168, 204, 240]
correct_index = 3

def digits(n): return [int(c) for c in str(n)]
def up(n): d = digits(n); return all(a < b for a, b in zip(d, d[1:]))
def down(n): d = digits(n); return all(a > b for a, b in zip(d, d[1:]))

U = [n for n in range(100, 1000) if up(n)]
D = [n for n in range(100, 1000) if down(n)]
assert not set(U) & set(D)                         # nothing climbs and falls at once
assert len(U) == 84 and len(D) == 120
ans = len(U) + len(D)
assert ans == 204 == choices[correct_index]

# hook: 123 and 987 in, 999 out
assert up(123) and down(987) and not up(999) and not down(999)
assert not up(152) and not down(152)               # asked: mixed example
assert down(960) and down(910)                    # examples spoken in sol1-down

# Solution 1: squeeze the middle digit
up_by_mid = {m: (m - 1) * (9 - m) for m in range(2, 9)}   # first 1..m-1, last m+1..9
assert up_by_mid[4] == 3 * 5 == 15
assert list(up_by_mid.values()) == [7, 12, 15, 16, 15, 12, 7]
assert sum(up_by_mid.values()) == 84
for m in range(0, 10):                              # matches brute force per middle digit
    assert sum(1 for n in U if digits(n)[1] == m) == up_by_mid.get(m, 0)
dn_by_mid = {m: (9 - m) * m for m in range(1, 9)}   # first m+1..9, last 0..m-1
assert dn_by_mid[4] == 5 * 4 == 20
assert list(dn_by_mid.values()) == [8, 14, 18, 20, 20, 18, 14, 8]
assert sum(dn_by_mid.values()) == 120
for m in range(0, 10):
    assert sum(1 for n in D if digits(n)[1] == m) == dn_by_mid.get(m, 0)
assert 84 + 120 == 204

# Solution 2: pick three digits
assert sorted([2, 5, 8]) == [2, 5, 8] and up(258) and down(852)
assert 10 * 9 * 8 == 720 and 720 // 6 == 120 == comb(10, 3) and 3 * 2 * 1 == 6
sets = list(combinations(range(10), 3))
assert len(sets) == 120
assert sorted(int(''.join(map(str, sorted(s, reverse=True)))) for s in sets) == sorted(D)
with0 = [s for s in sets if 0 in s]
assert len(with0) == 36 == 9 * 8 // 2 and 9 * 8 == 72
assert sorted(int(''.join(map(str, s))) for s in sets if 0 not in s) == sorted(U)
assert 120 - 36 == 84 and 84 + 120 == 204
assert len(str(int('047'))) == 2                    # "047" is really 47, two digits

# Traps (bank choice_notes)
assert len(U) == 84                                  # A: climbing only
assert len(D) == 120                                 # B: falling only
assert len([n for n in D if '0' not in str(n)]) == 84 and 84 * 2 == 168  # C: falling numbers without 0, as spoken
assert comb(10, 3) == 120 and 120 * 2 == 240         # E: zero allowed to lead climbing
assert sum(1 for n in range(1000) if all(a < b for a, b in zip(str(n).zfill(3), str(n).zfill(3)[1:]))) == 120  # E story: 047 counted

# Variant: four-digit numbers
U4 = [n for n in range(1000, 10000) if up(n)]
D4 = [n for n in range(1000, 10000) if down(n)]
assert len(D4) == 210 == 10 * 9 * 8 * 7 // 24 and 10 * 9 * 8 * 7 == 5040 and 4 * 3 * 2 * 1 == 24
assert len(U4) == 126 == 9 * 8 * 7 * 6 // 24 and 9 * 8 * 7 * 6 == 3024
assert 210 + 126 == 336
assert 336 not in choices
print("all checks pass: answer", ans, "(choice D); variant 336")
