"""Verify amc_practice_amc8_counting_template:c1-402: octagon triangles sharing at least one side with the octagon."""
import json, os, subprocess
from itertools import combinations
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show',
                                        'amc_practice_amc8_counting_template:c1-402']))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [16, 32, 40, 48, 56] and CH[q['correct_index']] == 40
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
S = {s['id']: ' '.join(s['lines']) for s in N['scenes']}
W = 'zero one two three four five six seven eight nine ten'.split()

def near(a, b, n): return (a - b) % n in (1, n - 1)
def used(t, n): return sum(near(a, b, n) for a, b in combinations(t, 2))
def tri(n): return list(combinations(range(1, n + 1), 3))
def tally(n): return [sum(used(t, n) == k for t in tri(n)) for k in range(4)]
def row_pairs(n):  # partners of kid 1 when no two are neighbors
    return [t[1:] for t in tri(n) if t[0] == 1 and used(t, n) == 0]

T = tally(8)
assert T == [16, 32, 8, 0] and sum(T) == 56 and T[1] + T[2] == 40 == CH[q['correct_index']]

# Solution 1: middle kid <-> two-side triangle; per side, 4 corners ruled out, 4 left; no one-side triangle repeats
assert {frozenset(t) for t in tri(8) if used(t, 8) == 2} == {frozenset({(m - 2) % 8 + 1, m, m % 8 + 1}) for m in range(1, 9)}
seen = []
for a in range(1, 9):
    b = a % 8 + 1
    outer = {(a - 2) % 8 + 1, b % 8 + 1}
    left = [c for c in range(1, 9) if c not in {a, b} | outer]
    assert len(left) == 8 - 4 == 4
    assert all(used((a, b, c), 8) == 2 for c in outer) and all(used((a, b, c), 8) == 1 for c in left)
    seen += [frozenset((a, b, c)) for c in left]
assert len(seen) == len(set(seen)) == 8 * 4 == 32 and 8 + 32 == 40

# Solution 2
assert 8 * 7 * 6 == 336 and 3 * 2 * 1 == 6 and 336 // 6 == 56
P = row_pairs(8)
assert len(P) == 6 and {x for p in P for x in p} == {3, 4, 5, 6, 7}
for a, b in P: assert f'{W[a]} and {W[b]}' in S['sol2'].lower(), (a, b)
assert all(sum(k in t for t in tri(8) if used(t, 8) == 0) == 6 for k in range(1, 9))
assert 8 * 6 == 48 and 48 // 3 == 16 == T[0] and 56 - 16 == 40

# Traps: A none, B exactly one, D side x other corner (two-side ones twice), E all
assert CH[0] == T[0] and CH[1] == T[1] and CH[4] == sum(T)
pairs = [frozenset((a, a % 8 + 1, c)) for a in range(1, 9) for c in range(1, 9) if c not in (a, a % 8 + 1)]
assert len(pairs) == 8 * 6 == 48 == CH[3]
twice = {t for t in pairs if pairs.count(t) == 2}
assert len(twice) == 8 and all(used(t, 8) == 2 for t in twice) and max(pairs.count(t) for t in pairs) == 2 and 48 - 8 == 40
assert used((1, 4, 6), 8) == 0

# Variant: 7 corners, at least one side
V = tally(7)
assert V == [7, 21, 7, 0] and V[1] + V[2] == 28 and 7 - 4 == 3 and 7 * 3 == 21
assert 7 * 6 * 5 // 6 == 35 == sum(V)
P7 = row_pairs(7)
assert P7 == [(3, 5), (3, 6), (4, 6)] and [k for k in range(2, 8) if near(1, k, 7)] == [2, 7]
for a, b in P7: assert f'{W[a]} and {W[b]}' in S['variant-answer'].lower()
assert 7 * 3 // 3 == 7 and 35 - 7 == 28
assert 'forty' not in (S['intro'] + S['asked']).lower() and 'twenty-eight' not in S['variant'].lower()
print('answer 40 (C), variant 28: all checks pass')
