"""Verify 2026-12-28-five-rising-digits-by-nine (amc_practice_amc10_number_theory_template:c4-080).
How many five-digit positive integers have digits in strictly increasing order and are divisible by 9?
Choices: 3, 11, 14, 22, 28; correct_index 2 -> 14."""
import json
from itertools import combinations as C
from pathlib import Path

CHOICES = [3, 11, 14, 22, 28]
D = range(1, 10)

def rising(n):
    s = str(n)
    return all(a < b for a, b in zip(s, s[1:]))

def num(t):
    return int(''.join(map(str, t)))

def rest(t):
    return tuple(d for d in D if d not in t)

# Brute force over all five-digit numbers
ans = [n for n in range(10000, 100000) if n % 9 == 0 and rising(n)]
assert len(ans) == 14 == CHOICES[2]
assert 12348 in ans and 13689 in ans
assert all('0' not in str(n) for n in ans)

# Solution 1: left-out sets
assert sorted([6, 3, 9, 1, 8]) == [1, 3, 6, 8, 9] and rest((1, 3, 6, 8, 9)) == (2, 4, 5, 7)
assert sum(D) == 45 and 45 % 9 == 0
assert 1 + 2 + 3 + 4 == 10 and 6 + 7 + 8 + 9 == 30
assert [m for m in range(10, 31) if m % 9 == 0] == [18, 27]
s18 = [c for c in C(D, 4) if sum(c) == 18]
s27 = [c for c in C(D, 4) if sum(c) == 27]
by_max = {m: [c[:3] for c in s18 if c[3] == m] for m in range(4, 10)}
assert by_max == {9: [(1, 2, 6), (1, 3, 5), (2, 3, 4)], 8: [(1, 2, 7), (1, 3, 6), (1, 4, 5), (2, 3, 5)],
                  7: [(1, 4, 6), (2, 3, 6), (2, 4, 5)], 6: [(3, 4, 5)], 5: [], 4: []}
assert (9 + 9, 10 + 8, 11 + 7, 12 + 6) == (18,) * 4 and 5 + 4 + 3 + 2 == 14
assert 3 + 4 + 3 + 1 == 11 == len(s18)
assert 8 + 7 + 6 + 5 == 26
assert s27 == [(3, 7, 8, 9), (4, 6, 8, 9), (5, 6, 7, 9)] and 27 - 9 == 18
assert sorted(num(rest(c)) for c in s18 + s27) == ans
assert num(rest((5, 6, 7, 9))) == 12348

# Solution 2: staircase
def parts(total, most, cap):
    """partitions of total into at most `most` parts, each at most `cap`, biggest first"""
    if total == 0:
        return [()]
    if most == 0:
        return []
    return [(v,) + r for v in range(min(total, cap), 0, -1) for r in parts(total - v, most - 1, v)]

def up(p):    # biggest part on the right
    e = (tuple(p) + (0,) * 5)[:5][::-1]
    return num(i + 1 + x for i, x in enumerate(e))

def down(p):  # biggest part on the left
    e = (tuple(p) + (0,) * 5)[:5]
    return num(i + 5 - x for i, x in enumerate(e))

assert sum(range(1, 6)) == 15 and sum(range(5, 10)) == 35
assert [m for m in range(15, 36) if m % 9 == 0] == [18, 27]
assert 18 - 15 == 3 and 35 - 27 == 8 and 5 - 4 == 1
n18 = [n for n in ans if sum(map(int, str(n))) == 18]
n27 = [n for n in ans if sum(map(int, str(n))) == 27]
assert [up(p) for p in [(3,), (2, 1), (1, 1, 1)]] == n18 == [12348, 12357, 12456]
assert parts(3, 5, 4) == [(3,), (2, 1), (1, 1, 1)]
assert down((4, 2, 2)) == 14589
spoken = [[(4, 4), (4, 3, 1), (4, 2, 2), (3, 3, 2)],
          [(4, 2, 1, 1), (3, 3, 1, 1), (3, 2, 2, 1), (2, 2, 2, 2)],
          [(4, 1, 1, 1, 1), (3, 2, 1, 1, 1), (2, 2, 2, 1, 1)]]
assert [len(g) for g in spoken] == [4, 4, 3]
flat = sum(spoken, [])
assert sorted(flat) == sorted(parts(8, 5, 4))
assert sorted(map(down, flat)) == n27 and len(n27) == 11
assert 4 + 4 + 3 + 3 == 14

# Traps
assert len(s27) == 3 == CHOICES[0]
assert len(s18) == 11 == CHOICES[1]
assert 11 + 11 == 22 == CHOICES[3]
zero_front = [c for c in C(range(10), 5) if c[0] == 0 and sum(c) % 9 == 0]
assert (0, 1, 2, 6, 9) in zero_front and len(zero_front) == 14
assert 14 + len(zero_front) == 28 == CHOICES[4]

# Variant: six digits
var = [n for n in range(100000, 1000000) if n % 9 == 0 and rising(n)]
assert len(var) == 10 and rising(123489)
assert 1 + 2 + 3 == 6 and 7 + 8 + 9 == 24 and [m for m in range(6, 25) if m % 9 == 0] == [9, 18]
assert [c for c in C(D, 3) if sum(c) == 9] == [(1, 2, 6), (1, 3, 5), (2, 3, 4)]
t18 = [c for c in C(D, 3) if sum(c) == 18]
assert [c for c in t18 if 9 in c] == [(1, 8, 9), (2, 7, 9), (3, 6, 9), (4, 5, 9)]
assert [c for c in t18 if 9 not in c] == [(3, 7, 8), (4, 6, 8), (5, 6, 7)]
assert len(t18) == 7 and t18[0] == (1, 8, 9) and t18[-1] == (5, 6, 7) and 3 + 7 == 10

# Script: size, and every caption override belongs to a line
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(nar['captions']) <= set(lines)
assert all(len(nar['captions'].get(l, l).replace('<short pause> ', '')) <= 105 for l in lines)

print('answer', len(ans), '| variant', len(var), '| lines', len(lines), '| all checks passed')
