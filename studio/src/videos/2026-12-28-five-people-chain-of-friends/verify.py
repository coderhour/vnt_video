"""Checks for 2026-12-28-five-people-chain-of-friends (amc_practice_amc10_mock_test_template:c2-079).
Five people, each of the 10 pairs friends with prob 1/2. P(any two people are joined by a chain of friends)?"""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import combinations
from math import comb
from pathlib import Path


def pairs(n):
    return list(combinations(range(n), 2))


def groups(n, edges):
    """Friend groups; the first one is person 0's (Ava's)."""
    left, out = set(range(n)), []
    while left:
        g, stack = set(), [min(left)]
        while stack:
            v = stack.pop()
            if v not in g:
                g.add(v)
                stack += [a + b - v for a, b in edges if v in (a, b)]
        out.append(frozenset(g))
        left -= g
    return out


def patterns(ps):
    for m in range(2 ** len(ps)):
        yield [p for i, p in enumerate(ps) if m >> i & 1]


# --- brute force: patterns by the size of Ava's group ----------------------------
ava = {n: Counter(len(groups(n, e)[0]) for e in patterns(pairs(n))) for n in range(1, 6)}
linked = {n: ava[n][n] for n in ava}
assert linked == {1: 1, 2: 1, 3: 4, 4: 38, 5: 728}
assert comb(5, 2) == 10 and 2 ** 10 == 1024 == sum(ava[5].values())
assert [ava[3][k] for k in (1, 2)] == [2, 2] and 8 - 4 == 4
assert [ava[4][k] for k in (1, 2, 3)] == [8, 6, 12] == [2 ** 3, 3 * 2, 3 * 4]
assert comb(4, 2) == 6 and 2 ** 6 == 64 and 8 + 6 + 12 == 26 and 64 - 26 == 38
assert [ava[5][k] for k in (1, 2, 3, 4)] == [64, 32, 48, 152] == [2 ** 6, 4 * 2 ** 3, 6 * 4 * 2, 4 * 38]
assert [comb(4, k) for k in (1, 2, 3)] == [4, 6, 4]
assert 64 + 32 + 48 + 152 == 296 and 1024 - 296 == 728
# three people: all three green lines, or any two of them
assert sorted(len(e) for e in patterns(pairs(3)) if len(groups(3, e)) == 1) == [2, 2, 2, 3]

# --- solution 2: split patterns by group sizes -------------------------------------
shapes = Counter(tuple(sorted(map(len, groups(5, e)), reverse=True)) for e in patterns(pairs(5)))
assert shapes == {(5,): 728, (4, 1): 190, (3, 2): 40, (3, 1, 1): 40, (2, 2, 1): 15, (2, 1, 1, 1): 10, (1,) * 5: 1}
assert 5 * 38 == 190 and comb(5, 2) * 4 == 40 == comb(5, 3) * 4 and 5 * 3 == 15
assert 190 + 40 + 40 + 15 + 10 + 1 == 296

# --- answer and choices ------------------------------------------------------------
choices = [F(45, 64), F(91, 128), F(23, 32), F(3, 4), F(55, 64)]
assert choices.index(F(linked[5], 1024)) == 1        # correct_index 1 (choice B)
five = lambda c4: F(1024 - (64 + 32 + 48 + 4 * c4), 1024)
assert five(38) == choices[1]
assert five(40) == choices[0] == F(720, 1024)        # A: 40 linked patterns for four people
assert five(36) == choices[2] == F(736, 1024)        # C: 36
assert choices[3] == F(768, 1024)                    # D: round guess
assert 64 + 32 + 48 == 144 and choices[4] == F(1024 - 144, 1024) == F(880, 1024)  # E: forgot Ava plus three

# --- intro: six friendships among five people, one person left out ------------------
k4 = pairs(4)
assert len(k4) == 6 and groups(5, k4) == [frozenset(range(4)), frozenset([4])]

# --- variant: Ava (0), Ben (1), Cal (2), Dot (3); Ava-Ben never friends -------------
free = [p for p in pairs(4) if p != (0, 1)]
g = Counter(groups(4, e)[0] for e in patterns(free))
fs = lambda *v: frozenset(v)
assert len(free) == 5 and sum(g.values()) == 32
assert g[fs(0)] == 8 == 2 ** 3
assert g[fs(0, 2)] == g[fs(0, 3)] == 2 and fs(0, 1) not in g
assert g[fs(0, 1, 2)] == g[fs(0, 1, 3)] == 1
assert g[fs(0, 2, 3)] == 4
assert 8 + 4 + 2 + 4 == 18 and g[fs(0, 1, 2, 3)] == 14 == 32 - 18
assert F(14, 32) == F(7, 16) and F(7, 16) not in choices and F(7, 16) != F(3, 16)  # parent variant was 3/16

# --- figure patterns in brief.md (Ava, Ben, Cal, Dot, Eli = 0..4) -------------------
assert groups(5, [(0, 1), (1, 2), (2, 3), (3, 4)]) == [fs(0, 1, 2, 3, 4)]        # LINKED
assert groups(5, [(0, 1), (0, 4), (2, 3)]) == [fs(0, 1, 4), fs(2, 3)]            # SPLIT

# --- script limits ------------------------------------------------------------------
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert all(len(n['captions'].get(l, l)) <= 95 for l in lines)
print('all checks pass: answer 91/128 (B); variant 7/16')
