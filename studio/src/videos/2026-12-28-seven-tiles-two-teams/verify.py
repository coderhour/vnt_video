"""verify.py for 2026-12-28-seven-tiles-two-teams (amc_practice_amc10_mock_test_template:c1-620).
Seven-digit numbers using each digit 1..7 once, divisible by 11. Answer 576 (choice C, index 2)."""
from itertools import permutations, combinations
from math import factorial
import json
from pathlib import Path

CHOICES = [144, 288, 576, 720, 1152]
CORRECT_INDEX = 2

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
assert 1 * 144 == 144 == CHOICES[0] and (3, 4, 7) in T and tuple(sorted(even)) == (3, 4, 7)  # A: Zeke's team only
assert 2 * 144 == 288 == CHOICES[1]                       # B: only two teams found
assert 4 + 5 + 5 == 14 and D.count(5) == 1                # D: {4, 5, 5} let in as a fifth team
assert (len(T) + 1) * 144 == 720 == CHOICES[3]
assert 2 * 576 == 1152 == CHOICES[4]                      # E: every split counted twice
# teams can't trade places: no 3-tile team ever fills the four odd places, each split is counted once
splits = {(frozenset(p[1::2]), frozenset(p[0::2])) for p in permutations(D) if int(''.join(map(str, p))) % 11 == 0}
assert len(splits) == 4 and all((b, a) not in splits for a, b in splits)

# --- variant: tiles 0..6, no leading zero, answer 288
V = list(range(7))
good = [p for p in permutations(V) if p[0] != 0 and int(''.join(map(str, p))) % 11 == 0]
assert len(good) == 288 and 288 not in (ans, 432)         # 432 = parent's variant
assert count(V) == 288                                    # dropping the leading-zero rule changes nothing
assert all(p.index(0) in (1, 3, 5) for p in good)         # zero in 2nd, 4th or 6th place
assert sum(V) == 21 and 0 + 1 + 2 == 3 and 21 - 3 == 18 and 4 + 5 + 6 == 15 and 21 - 15 == 6
assert 18 - 3 == 15 and 15 - 6 == 9
vg = [21 - 2 * sum(c) for c in combinations(V, 3)]
assert max(vg) == 15 and min(vg) == -9 and all(g % 2 == 1 for g in vg)
assert {g for g in vg if g % 11 == 0} == {11}
assert 16 - 5 == 11 and 16 + 5 == 21 and 1 + 2 + 3 == 6 > 5
VT = teams(V)
assert VT == [(0, 1, 4), (0, 2, 3)] and all(sum(t) == 5 for t in VT)
assert 2 * 144 == 288

# --- question matches the bank (when the vnt repo is here)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-620': return o
            o = list(o.values())
        for x in o if isinstance(o, list) else []:
            if (r := find(x)): return r
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip('\\()')) for c in q['choices']] == CHOICES and q['correct_index'] == CORRECT_INDEX

# --- narration: caption and line limits
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
caps = n['captions']
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(caps) <= set(lines)
for l in lines:
    c = caps.get(l, l).replace('<short pause>', '').strip()
    assert len(c) <= 95, (len(c), c)
print('all checks pass: answer 576 (C), variant 288, teams', T, 'lines', len(lines))
