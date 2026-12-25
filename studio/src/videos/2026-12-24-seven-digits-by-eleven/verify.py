"""verify.py for 2026-12-24-seven-digits-by-eleven (amc_practice_amc8_mock_test_template:c2-133).
Seven-digit numbers using each digit 1..7 once, divisible by 11. Answer 576 (choice D, index 3)."""
from itertools import permutations, combinations
from math import factorial
import json

CHOICES = [144, 288, 432, 576, 720]
CORRECT_INDEX = 3

def count(digits):
    return sum(1 for p in permutations(digits) if int(''.join(map(str, p))) % 11 == 0)

def teams(digits, k=3):
    """3-tile teams (even places: 2nd,4th,6th) of permutations divisible by 11."""
    tot = sum(digits)
    return sorted(c for c in combinations(digits, k) if (tot - 2 * sum(c)) % 11 == 0)

# --- main answer, brute force over all 5040 orders
D = list(range(1, 8))
ans = count(D)
assert ans == 576 == CHOICES[CORRECT_INDEX], ans
assert factorial(7) == 7 * 6 * 5 * 4 * 3 * 2 * 1 == 5040

# hook: Zeke's number 5,713,642 uses 1..7 once and 11 divides it
z = 5713642
assert sorted(str(z)) == list("1234567") and z % 11 == 0 and z // 11 == 519422
zd = [int(c) for c in str(z)]
odd, even = zd[0::2], zd[1::2]
assert odd == [5, 1, 6, 2] and sum(odd) == 14 and even == [7, 3, 4] and sum(even) == 14

# sol1: total 28; 3-tile team between 6 and 18; gap = 28 - 2E at most 16
assert sum(D) == 28 and 1 + 2 + 3 == 6 and 5 + 6 + 7 == 18
gaps = [abs(28 - 2 * sum(c)) for c in combinations(D, 3)]
assert max(gaps) == 16 and 22 > 16
assert 28 - 2 * 6 == 16 and abs(28 - 2 * 18) == 8
# gap 11 impossible: x + (x+11) = 28 -> x = 8.5
assert (28 - 11) / 2 == 8.5
assert all(g % 2 == 0 for g in gaps)  # gap always even, so never 11
assert 28 // 2 == 14
# 11-test is exact for every permutation: 11 | n  <=>  11 | (odd sum - even sum)
for p in permutations(D):
    n = int(''.join(map(str, p)))
    assert (n % 11 == 0) == ((sum(p[0::2]) - sum(p[1::2])) % 11 == 0)
T = teams(D)
assert T == [(1, 6, 7), (2, 5, 7), (3, 4, 7), (3, 5, 6)], T
assert all(sum(t) == 14 for t in T)
# list by smallest tile, as spoken
assert [t for t in T if t[0] == 1] == [(1, 6, 7)] and 13 == 6 + 7
assert [t for t in T if t[0] == 2] == [(2, 5, 7)] and 12 == 5 + 7
assert [t for t in T if t[0] == 3] == [(3, 4, 7), (3, 5, 6)] and 11 == 4 + 7 == 5 + 6
assert [t for t in T if t[0] >= 4] == [] and 14 - 4 == 10 == 5 + 5
# orders per team
assert 3 * 2 * 1 == 6 and 4 * 3 * 2 * 1 == 24 and 6 * 24 == 144
for t in T:
    rest = [d for d in D if d not in t]
    assert len(rest) == 4 and sum(rest) == 14
    c = sum(1 for p in permutations(D) if tuple(sorted(p[1::2])) == t)
    assert c == 144 and all(int(''.join(map(str, p))) % 11 == 0 for p in permutations(D) if tuple(sorted(p[1::2])) == t)
assert 4 * 144 == 576

# sol2: follow the seven
with7 = [t for t in T if 7 in t]
assert with7 == [(1, 6, 7), (2, 5, 7), (3, 4, 7)] and 1 + 6 == 2 + 5 == 3 + 4 == 7
# seven in the 4-tile team: other three add to 7 -> only {1,2,4}; 3-tile team = {3,5,6}
three_to_7 = [c for c in combinations([1, 2, 3, 4, 5, 6], 3) if sum(c) == 7]
assert three_to_7 == [(1, 2, 4)]
assert sorted(set(range(1, 7)) - {1, 2, 4}) == [3, 5, 6] and 3 + 1 == 4

# traps
assert 1 * 144 == 144 == CHOICES[0]           # A: one team only
assert 2 * 144 == 288 == CHOICES[1]           # B: two teams only
assert 3 * 144 == 432 == CHOICES[2] == len(with7) * 144  # C: only teams with the seven
assert round(5040 / 11) == 458 and abs(5040 / 11 - 432) < abs(5040 / 11 - 576)  # C: "one in eleven" estimate, nearest choice
assert min(CHOICES, key=lambda c: abs(c - 5040 / 11)) == 432
assert 720 == 5 * 144 == CHOICES[4] and len(T) == 4  # E: would need five teams

# --- variant: tiles 2..8, answer 432
V = list(range(2, 9))
vans = count(V)
assert vans == 432 != ans, vans
assert sum(V) == 35 and 2 + 3 + 4 == 9 and 6 + 7 + 8 == 21
vg = [35 - 2 * sum(c) for c in combinations(V, 3)]
assert 35 - 9 == 26 and 26 - 9 == 17 and 35 - 21 == 14 and 21 - 14 == 7
assert max(vg) == 17 and min(vg) == -7  # gap (4-team minus 3-team) from -7 to 17; odd total -> gap odd, never 0
assert all(g % 2 == 1 for g in vg)
assert 23 - 12 == 11 and 23 + 12 == 35
VT = teams(V)
assert VT == [(2, 3, 7), (2, 4, 6), (3, 4, 5)] and all(sum(t) == 12 for t in VT)
assert 3 * 144 == 432

# --- narration: no caption over 95 chars
n = json.load(open(__file__.replace('verify.py', 'narration.json')))
caps = n.get('captions', {})
for s in n['scenes']:
    for l in s['lines']:
        c = caps.get(l, l).replace('<short pause>', '').strip()
        assert len(c) <= 95, (len(c), c)
print('all checks pass: answer 576 (D), variant 432, teams', T)
