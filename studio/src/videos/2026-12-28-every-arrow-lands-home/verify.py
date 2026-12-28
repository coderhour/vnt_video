"""Checks for amc_practice_amc10_mock_test_template:c1-021 (f(f(x)) = f(x) on {1..4})."""
import json
from collections import Counter
from itertools import product
from math import comb
from pathlib import Path

N = range(1, 5)
every = [dict(zip(N, t)) for t in product(N, repeat=4)]
ok = lambda f: all(f[f[x]] == f[x] for x in N)
homes = lambda f: {x for x in N if f[x] == x}
fs = [f for f in every if ok(f)]
choices = [9, 15, 40, 41, 256]
assert len(every) == 4 ** 4 == 256
assert len(fs) == 41 == choices[3]  # D

# Key step, both directions: the rule holds exactly when every output is a home
for f in every:
    assert ok(f) == (set(f.values()) <= homes(f))

# Solution 1: by number of homes
by_homes = Counter(len(homes(f)) for f in fs)
assert by_homes == {1: 4, 2: 24, 3: 12, 4: 1}
assert [comb(4, k) for k in N] == [4, 6, 4, 1]
assert 6 * (2 * 2) == 24 and 4 * 3 == 12 and 4 + 24 + 12 + 1 == 41

# Solution 2: teams (who shares a captain), then captains
splits = {}
for f in fs:
    teams = frozenset(frozenset(x for x in N if f[x] == h) for h in homes(f))
    splits.setdefault(tuple(sorted(map(len, teams), reverse=True)), Counter())[teams] += 1
got = {s: (len(c), set(c.values())) for s, c in splits.items()}  # shape: (splits, captain choices)
assert got == {(4,): (1, {4}), (3, 1): (4, {3}), (2, 2): (3, {4}), (2, 1, 1): (6, {2}), (1, 1, 1, 1): (1, {1})}
assert 4 + 12 + 12 + 12 + 1 == 41

# Traps
identity = {x: x for x in N}
assert identity in fs and [f for f in fs if len(homes(f)) == 4] == [identity] and 41 - 1 == choices[2]  # C
assert 4 + 6 + 4 + 1 == choices[1] == len({frozenset(homes(f)) for f in fs})  # B: only picks the homes
assert 4 + 4 + 1 == choices[0]  # A: one home 4, three homes 4 (last number's 3 choices forgotten), four homes 1
assert len(every) == choices[4]  # E
bad = {1: 2, 2: 3, 3: 3, 4: 4}  # drawn on card E
assert not ok(bad) and bad[1] == 2 and bad[bad[1]] == 3

# Diagram examples in brief.md: number of homes -> function
EX = {1: {1: 1, 2: 1, 3: 1, 4: 1}, 2: {1: 1, 2: 1, 3: 3, 4: 3}, 3: {1: 1, 2: 2, 3: 3, 4: 3}, 4: identity}
assert all(f in fs and len(homes(f)) == k for k, f in EX.items())
assert EX[2] != identity  # the hook: it still moves numbers

# Variant: also f(1) = 1
v = [f for f in fs if f[1] == 1]
assert Counter(len(homes(f)) for f in v) == {1: 1, 2: 12, 3: 9, 4: 1}
assert [comb(3, k - 1) for k in N] == [1, 3, 3, 1] and 3 * 2 * 2 == 12 and 3 * 3 == 9
assert len(v) == 1 + 12 + 9 + 1 == 23

# Script limits
lines = [l for s in json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), max(lines, key=len))
print(f'all checks passed: 41 = D (variant 23), {len(lines)} lines, longest {max(map(len, lines))}')
