"""Verify amc_practice_amc8_mock_test_template:c2-524: octagon triangles with no side on the octagon."""
import json, os, subprocess
from itertools import combinations
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show',
                                        'amc_practice_amc8_mock_test_template:c2-524']))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [8, 16, 24, 32, 48] and CH[q['correct_index']] == 16
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
S = {s['id']: ' '.join(s['lines']) for s in N['scenes']}
W = 'zero one two three four five six seven eight nine ten'.split()

def near(a, b, n): return (a - b) % n in (1, n - 1)
def used(t, n): return sum(near(a, b, n) for a, b in combinations(t, 2))
def tri(n): return list(combinations(range(1, n + 1), 3))
def tally(n): return [sum(used(t, n) == k for t in tri(n)) for k in range(4)]

def check(n, row, pairs, touch, good, total, two, one):
    """Both solutions as spoken for an n-corner shape."""
    T = tally(n)
    assert T == [good, one, two, 0] and sum(T) == total == n * (n - 1) * (n - 2) // 6
    left = [k for k in range(1, n + 1) if k != 1 and not near(1, k, n)]
    assert left == list(range(3, n)) and len(left) == row
    assert row * (row - 1) // 2 == pairs and row - 1 == touch
    P = [p for p in combinations(left, 2) if not near(*p, n)]
    assert len(P) == pairs - touch
    assert all(sum(k in t for t in tri(n) if used(t, n) == 0) == len(P) for k in range(1, n + 1))
    assert n * len(P) == 3 * good
    assert two == n and one == n * (n - 4) and total - two - one == good
    for a in range(1, n + 1):
        b = a % n + 1
        assert sum(used((a, b, c), n) == 1 for c in range(1, n + 1) if c not in (a, b)) == n - 4
    return P

P = check(8, 5, 10, 4, 16, 56, 8, 32)
assert len(P) == 6 and 8 * 6 == 48 and 5 * 4 == 20 and 8 * 7 * 6 == 336 and 336 // 6 == 56
for a, b in P: assert f'{W[a]} and {W[b]}' in S['sol1'].lower(), (a, b)
assert {frozenset(t) for t in tri(8) if used(t, 8) == 2} == {frozenset({(m - 2) % 8 + 1, m, m % 8 + 1}) for m in range(1, 9)}

# Traps
T = tally(8)
assert CH[0] == T[2] and CH[3] == T[1] and CH[4] == 56 - T[2] == 8 * 6 and CH[2] == 56 - T[1]

# Variant: 9 corners
P9 = check(9, 6, 15, 5, 30, 84, 9, 45)
assert len(P9) == 10 and 9 * 10 == 90 and 90 // 3 == 30 and 9 - 4 == 5 and 84 - 9 - 45 == 30
assert 'thirty' not in S['variant'].lower() and 'sixteen' not in (S['intro'] + S['asked']).lower()
print('answer 16 (B), variant 30: all checks pass')
