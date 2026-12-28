"""Verify 2026-12-28-lose-seventeen-digit-sum (amc_practice_amc10_mock_test_template:c1-411).

S(n) = digit sum. How many positive integers n <= 10000 satisfy S(n + 1) = S(n) - 17?
Choices: 72, 81, 89, 90, 99; correct_index = 3 (90).
"""
import json
from pathlib import Path

CHOICES = [72, 81, 89, 90, 99]
CORRECT_INDEX = 3


def S(n):
    return sum(int(d) for d in str(n))


def drop(n):
    return S(n) - S(n + 1)


def trailing_nines(n):
    k = 0
    while n % 10 == 9:
        k += 1
        n //= 10
    return k


R = range(1, 10001)

# --- brute force answer
hits = [n for n in R if drop(n) == 17]
assert len(hits) == 90 == CHOICES[CORRECT_INDEX]

# --- hook and exploration: (n, S(n), S(n+1), drop)
for n, s, t, dr in [(599, 23, 6, 17), (23, 5, 6, -1), (29, 11, 3, 8), (99, 18, 1, 17), (999, 27, 1, 26),
                    (1999, 28, 2, 26), (1099, 19, 2, 17), (10000, 1, 2, -1)]:
    assert (S(n), S(n + 1), drop(n)) == (s, t, dr), n

# --- the rule: k nines at the end -> drop of 9k - 1 (k = 0 -> up by one)
assert all(drop(n) == 9 * trailing_nines(n) - 1 for n in range(1, 100001))
assert hits == [n for n in R if n % 100 == 99 and n % 1000 != 999]

# --- Solution 1: ten blocks of a thousand, nine numbers each
blocks = [[n for n in hits if n // 1000 == b] for b in range(10)]
assert blocks[0] == [99, 199, 299, 399, 499, 599, 699, 799, 899]
assert [n // 100 % 10 for n in blocks[0]] == list(range(9))
assert blocks[1] == list(range(1099, 1900, 100))
assert all(len(b) == 9 for b in blocks) and 10 * 9 == 90
assert 999 not in hits and 10000 not in hits

# --- Solution 2: count, then remove
end99 = [n for n in R if n % 100 == 99]
end999 = [n for n in R if n % 1000 == 999]
assert end99[:2] == [99, 199] and len(end99) == 100 == 10000 // 100
assert len(end999) == 10 and end999[0] == 999 and end999[-1] == 9999
assert min(map(drop, end999)) == 26 and drop(9999) == 35
assert 100 - 10 == 90

# --- traps
assert len([n for n in end99 if n != 999]) == 99 == CHOICES[4]             # E: removed only 999
assert [n for n in hits if n < 100] == [99]                                # the only two-digit case
assert len([n for n in hits if n != 99]) == 89 == CHOICES[2]               # C: forgot 99
four = [n for n in hits if n >= 1000]
assert len(four) == 81 == 9 * 9 == CHOICES[1]                              # B: only four-digit numbers
assert [n for n in hits if n < 1000] == blocks[0]                          # ...misses these nine
assert len([n for n in four if n // 100 % 10 != 0]) == 72 == 9 * 8 == CHOICES[0]  # A: also skipped hundreds digit 0
assert 1099 in hits

# --- variant: drop of exactly 26, n from 1 to 50,000
V = range(1, 50001)
v = [n for n in V if drop(n) == 26]
v3 = [n for n in V if n % 1000 == 999]
v4 = [n for n in V if n % 10000 == 9999]
assert 9 * 3 - 1 == 26 and len(v3) == 50
assert v4 == [9999, 19999, 29999, 39999, 49999]
assert v == [n for n in v3 if n not in v4] and len(v) == 45 == 50 - 5

# --- script contract
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58
words = {'A': 'seventy-two', 'B': 'eighty-one', 'C': 'eighty-nine', 'E': 'ninety-nine'}
assert all(any(l.startswith(f'Choice {k}, {w},') for l in lines) for k, w in words.items())
assert any('ninety! Choice D.' in l for l in lines) and 'ABCDE'[CORRECT_INDEX] == 'D'

print('answer 90 (D), variant 45, all checks passed')
