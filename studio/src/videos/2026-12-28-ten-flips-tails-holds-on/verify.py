"""verify.py for 2026-12-28-ten-flips-tails-holds-on (amc_practice_amc10_counting_template:c1-749).
A fair coin is flipped 10 times. P(after every flip, heads so far <= tails so far)?"""
import json
from fractions import Fraction as F
from itertools import product
from math import comb
from pathlib import Path

choices = [F(21, 512), F(1, 11), F(63, 256), F(1, 2), F(319, 512)]
correct_index = 2


def leads(seq):  # lead = tails minus heads
    out, s = [], 0
    for c in seq:
        s += 1 if c == 'T' else -1
        out.append(s)
    return out


def good(seq, floor=0):
    return min(leads(seq)) >= floor


ALL = [''.join(p) for p in product('HT', repeat=10)]
G = [s for s in ALL if good(s)]
assert len(ALL) == 1024 == 2 ** 10 and len(G) == 252
assert F(252, 1024) == F(63, 256) == choices[correct_index] and len(set(choices)) == 5

# intro: 6 tails, 4 heads; the shown order T T H H H T T T H T does let heads in front once
demo = 'TTHHHTTTHT'
assert demo.count('T') == 6 and demo.count('H') == 4 and min(leads(demo)) == -1 and leads(demo).index(-1) == 4

# Solution 1: the ladder (every column by brute force, then the below + above rule)
ladder = {0: {0: 1}}
for n in range(1, 11):
    ladder[n] = {}
    for p in product('HT', repeat=n):
        if good(p):
            k = leads(p)[-1]
            ladder[n][k] = ladder[n].get(k, 0) + 1
    for k, v in ladder[n].items():
        assert v == ladder[n - 1].get(k - 1, 0) + ladder[n - 1].get(k + 1, 0)
col = lambda n: [ladder[n][k] for k in sorted(ladder[n])]
assert [col(n) for n in range(1, 11)] == [
    [1], [1, 1], [2, 1], [2, 3, 1], [5, 4, 1], [5, 9, 5, 1], [14, 14, 6, 1], [14, 28, 20, 7, 1],
    [42, 48, 27, 8, 1], [42, 90, 75, 35, 9, 1]]
assert sorted(ladder[10]) == [0, 2, 4, 6, 8, 10] and sum(col(10)) == 252
assert (42 + 48, 48 + 27, 27 + 8, 8 + 1) == (90, 75, 35, 9)

# Solution 2: the two kinds of bad orders, matched by swapping every flip after the first moment heads leads
swap = str.maketrans('HT', 'TH')
def mirror(s):
    i = leads(s).index(-1) + 1
    return s[:i] + s[i:].translate(swap)
kind1 = {s for s in ALL if s.count('H') >= 6}
kind2 = {s for s in ALL if s.count('H') <= 5 and not good(s)}
assert not any(good(s) for s in kind1)
assert [comb(10, k) for k in range(6, 11)] == [210, 120, 45, 10, 1] and len(kind1) == 386
assert {mirror(s) for s in kind2} == kind1 and {mirror(s) for s in kind1} == kind2 and len(kind2) == 386
assert all(mirror(mirror(s)) == s for s in kind1 | kind2)
assert 1024 - 386 - 386 == 252 == comb(10, 5) == sum(s.count('H') == 5 for s in ALL)
# brief's swap example
assert mirror('THHTTTHTHT') == 'THHHHHTHTH'
assert leads('THHTTTHTHT')[-1] == 2 and 'THHHHHTHTH'.count('H') == 7 and leads('THHTTTHTHT').index(-1) == 2

# Traps
assert F(sum(s[0] == 'T' for s in ALL), 1024) == F(1, 2)                      # D: only flip one checked
assert sum(s.count('H') <= 5 for s in ALL) == 638 and F(638, 1024) == F(319, 512) and 638 - 386 == 252  # E: final score only
tied = [s for s in G if s.count('H') == 5]
assert len(tied) == 42 and F(42, 1024) == F(21, 512)                          # A: must finish tied
assert len({s.count('H') for s in ALL}) == 11                                 # B: 11 head counts taken as equally likely
assert sum(s.count('H') == 5 for s in ALL) == 252 and sum(s.count('H') == 0 for s in ALL) == 1

# Variant: 6 flips, heads may lead by one, never by two
V = [p for p in product('HT', repeat=6) if good(p, -1)]
assert len(V) == 35 == 14 + 14 + 6 + 1 == sum(col(7)) and 2 ** 6 == 64
assert F(35, 64) not in choices + [F(5, 32), F(5, 16)]

# script limits
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert not any(w in l for l in lines + list(n['captions'].values()) for w in ('Leah', 'Lia', 'AMC 8'))
print(f'OK: answer 63/256 (choice C); variant 35/64; {len(lines)} lines')
