"""Checks every number used in narration.json / brief.md. Run from anywhere."""
import json
from itertools import product
from math import comb, factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent


def good(s):
    return 'ABA' not in s and 'BAB' not in s


def strings(n):
    return [''.join(p) for p in product('AB', repeat=n) if good(''.join(p))]


def flip(c):
    return 'B' if c == 'A' else 'A'


# The answer and the Solution 1 table
G = {n: strings(n) for n in range(1, 14)}
T = {n: len(g) for n, g in G.items()}
assert [T[n] for n in range(1, 13)] == [2, 4, 6, 10, 16, 26, 42, 68, 110, 178, 288, 466]
choices = [233, 288, 466, 754, 932]
assert choices[2] == T[12]

# Copy, or copy then switch: each good string is made exactly once
for n in range(3, 14):
    match = [s + s[-1] for s in G[n - 1]]
    switch = [s + s[-1] + flip(s[-1]) for s in G[n - 2]]
    assert sorted(match + switch) == G[n]
    assert all(s[-1] == s[-2] for s in match) and all(s[-1] != s[-2] for s in switch)

# "Every inside letter matches a neighbor" is the same rule
for p in product('AB', repeat=9):
    s = ''.join(p)
    assert good(s) == all(s[i] in (s[i - 1], s[i + 1]) for i in range(1, 8))

# Solution 2: stars (switches) in the 11 gaps
stars = [sum(a != b for a, b in zip(s, s[1:])) for s in G[12] if s[0] == 'A']
rows = [stars.count(k) for k in range(12)]
assert rows == [1, 11, 45, 84, 70, 21, 1, 0, 0, 0, 0, 0]
for k in range(7):
    dots, seats = 11 - k, 12 - k
    top = 1
    for i in range(k):
        top *= seats - i
    assert rows[k] == comb(seats, k) == top // factorial(k) and seats == dots + 1
assert 10 * 9 == 90 and 90 // 2 == 45 and 9 * 8 * 7 // 6 == 84 and 8 * 7 * 6 * 5 // 24 == 70
assert sum(rows) == 233 and 2 * 233 == 466

# Traps: A = starts with A, B = 11 letters, D = 13 letters, E = doubled twice
assert [len(stars), T[11], T[12], T[13], 2 * T[12]] == choices

# Variant: ten letters beginning AB
V = [sum(s.startswith('AB') for s in G[n]) for n in range(2, 11)]
assert V == [1, 1, 2, 3, 5, 8, 13, 21, 34]

# Example strings drawn on screen
assert good('ABBAAABBBBBA') and len('ABBAAABBBBBA') == 12
thumb = 'AABBBABBAAAA'
assert len(thumb) == 12 and [i for i in range(10) if not good(thumb[i:i + 3])] == [4]
sol2 = 'AAAABBBBAAAA'
assert good(sol2) and [i + 1 for i in range(11) if sol2[i] != sol2[i + 1]] == [4, 8]
# Same example as 9 dots with stars in seats 4 and 7 of 10
dots_before = [sum(sol2[j] == sol2[j + 1] for j in range(i)) for i in (3, 7)]
assert [d + 1 for d in dots_before] == [4, 7]
assert good('ABBBAABBBB') and good('ABBA')

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('all checks pass:', T[12], 'variant', V[-1], 'lines', len(lines))
