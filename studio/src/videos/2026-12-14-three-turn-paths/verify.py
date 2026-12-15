"""Verify amc_practice_amc8_mixed_template:c1-581 (paths (0,0)->(4,4), exactly 3 direction changes).
Brute force over every R/U word; every number the narration states is checked here."""
from itertools import combinations
from math import comb
import json, os, re

CHOICES = [6, 9, 12, 18, 36]
CORRECT_INDEX = 3


def paths(w, h):
    n = w + h
    for ups in combinations(range(n), h):
        s = ['R'] * n
        for i in ups:
            s[i] = 'U'
        yield ''.join(s)


def turns(p):
    return sum(1 for a, b in zip(p, p[1:]) if a != b)


def count(w, h, t, start=None):
    return sum(1 for p in paths(w, h) if turns(p) == t and (start is None or p[0] == start))


def runs(p):
    return [len(m.group()) for m in re.finditer(r'R+|U+', p)]


# --- main question
ans = count(4, 4, 3)
assert ans == 18 == CHOICES[CORRECT_INDEX], ans
assert count(4, 4, 3, 'R') == 9 and count(4, 4, 3, 'U') == 9
assert len(list(paths(4, 4))) == comb(8, 4) == 70  # every path has 8 steps: 4 R, 4 U

# Gemma's example path (asked scene): right 1, up 3, right 3, up 1 -> three turns
gemma = 'R' + 'UUU' + 'RRR' + 'U'
assert turns(gemma) == 3 and gemma.count('R') == 4 and gemma.count('U') == 4

# --- Solution 1: four runs alternate; 4 rights in 2 runs = one cut in 3 gaps = 3 ways
for p in paths(4, 4):
    if turns(p) == 3:
        assert len(runs(p)) == 4
splits2 = [(a, 4 - a) for a in range(1, 4)]
assert splits2 == [(1, 3), (2, 2), (3, 1)] and comb(3, 1) == 3
assert 3 * 3 == 9 == count(4, 4, 3, 'R')
# flip across the diagonal (swap R<->U) maps start-R paths onto start-U paths
sw = lambda p: p.translate(str.maketrans('RU', 'UR'))
startR = {p for p in paths(4, 4) if turns(p) == 3 and p[0] == 'R'}
startU = {p for p in paths(4, 4) if turns(p) == 3 and p[0] == 'U'}
assert {sw(p) for p in startR} == startU
assert 9 + 9 == 18

# --- Solution 2: middle turn (2nd of 3) lands on an inside dot; each inside dot -> 1 path per start
def corners(p):
    x = y = 0
    out = []
    for i, c in enumerate(p):
        if i > 0 and c != p[i - 1]:
            out.append((x, y))
        x, y = (x + 1, y) if c == 'R' else (x, y + 1)
    return out

inside = {(a, b) for a in range(1, 4) for b in range(1, 4)}
assert len(inside) == 9
for S in (startR, startU):
    mids = [corners(p)[1] for p in S]
    assert sorted(mids) == sorted(inside)  # bijection: each inside dot exactly once
# start right: middle turn is up->right; path = right a, up b (to the dot), right, up
for (a, b) in inside:
    assert 'R' * a + 'U' * b + 'R' * (4 - a) + 'U' * (4 - b) in startR
assert 2 * 9 == 18

# --- Hook payoff: four turns -> five runs; rights in 3 runs: 2 cuts in 3 gaps = 3, ups in 2 runs = 3
assert comb(3, 2) == 3
assert count(4, 4, 4, 'R') == 9 and count(4, 4, 4, 'U') == 9
assert count(4, 4, 4) == 18 == count(4, 4, 3)  # a tie

# --- Traps (as spoken)
assert count(4, 4, 3, 'R') == 9 == CHOICES[1]                        # B: only start-right paths
assert count(4, 4, 2) == 6 == CHOICES[0]                             # A: three runs = two turns
assert 2 * (3 + 3) == 12 == CHOICES[2]                               # C: added 3+3, then doubled
assert 2 * 2 * 9 == 36 == CHOICES[4]                                 # E: doubled for first AND last step
for p in startR:
    assert p[-1] == 'U'                                              # start right -> ends going up
for p in startU:
    assert p[-1] == 'R'

# --- Variant: (0,0)->(6,3), exactly three turns
v = count(6, 3, 3)
assert comb(5, 1) == 5 and comb(2, 1) == 2 and 5 * 2 == 10
assert count(6, 3, 3, 'R') == 10 and count(6, 3, 3, 'U') == 10
assert v == 20, v

# --- Narration checks: captions <= 95 chars, 46-50 lines, "Vantee" only in the name line
here = os.path.dirname(os.path.abspath(__file__))
nar = os.path.join(here, 'narration.json')
if os.path.exists(nar):
    d = json.load(open(nar))
    lines = [l for s in d['scenes'] for l in s['lines']]
    assert 46 <= len(lines) <= 50, len(lines)
    for l in lines:
        cap = re.sub(r'<[^>]+>', '', l).strip()
        assert len(cap) <= 95, (len(cap), cap)
        if 'Vantee' in l:
            assert l == "Hi, I'm Vantee.", l
    assert len(d['scenes'][0]['lines'][0].split()) <= 14
    print('lines:', len(lines))

print('answer', ans, '(choice D), variant', v, '- all checks pass')
