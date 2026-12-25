"""Checks for 2026-12-25-sixes-while-you-wait (amc_practice_amc10_counting_template:c5-084).
Expected number of 6s rolled until both a 1 and a 2 have appeared. Answer 3/2 (choice C)."""
import json
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

CHOICES = [F(1, 2), F(1), F(3, 2), F(2), F(3)]


def exact(sides, need, count):
    """First-step equations on the full die: expected (rolls, hits of `count`) until all of `need` seen."""
    R, H = {frozenset(): F(0)}, {frozenset(): F(0)}
    for size in range(1, len(need) + 1):
        for left in map(frozenset, combinations(need, size)):
            p = F(1, sides)
            stay = 1 - size * p
            R[left] = (1 + p * sum(R[left - {f}] for f in left)) / (1 - stay)
            H[left] = (p + p * sum(H[left - {f}] for f in left)) / (1 - stay)  # p: this roll hits `count`
    return R[frozenset(need)], H[frozenset(need)]


# Direct distribution push, no expectation algebra: track P(state) roll by roll and tally every face.
def push(sides, need, rolls=3000):
    state, tally, total = {frozenset(): 1.0}, [0.0] * (sides + 1), 0.0
    for _ in range(rolls):
        new = {}
        for seen, p in state.items():
            total += p
            for f in range(1, sides + 1):
                tally[f] += p / sides
                s = seen | ({f} & set(need))
                if len(s) < len(need):
                    new[s] = new.get(s, 0) + p / sides
        state = new
    return total, tally


rolls, sixes = exact(6, (1, 2), 6)
assert rolls == 9 and sixes == F(3, 2) == CHOICES[2]
total, tally = push(6, (1, 2))
assert abs(total - 9) < 1e-9
# Hook: on average there are as many 6s as 1s (every face ties).
assert all(abs(t - 1.5) < 1e-9 for t in tally[1:])

# Solution 1: stage equations over the rolls that matter.
x, y = F(1, 2), F(1)
assert 3 * x == 1 + x and 2 * y == 1 + y and x + y == F(3, 2)
# Stage 1 alone on the full die: a 6 (1/6) or a dud (3/6) keeps us waiting.
assert x == F(1, 6) * (1 + x) + F(3, 6) * x
assert y == F(1, 6) * (1 + y) + F(4, 6) * y

# Solution 2: waits 3 and 6, nine rolls, 1/6 each.
assert 3 == 1 + F(2, 3) * 3 and 6 == 1 + F(5, 6) * 6 and 9 * F(1, 6) == F(3, 2)

# Sample games on the "asked" scene.
for g, n6 in (([5, 2, 3, 1], 0), ([6, 4, 1, 6, 6, 3, 6, 1, 6, 2], 5)):
    assert g.count(6) == n6 and {1, 2} <= set(g) and not {1, 2} <= set(g[:-1])

# Traps: A = stage 1 only, B = stage 2 only, D = one 6 per stage, E = rolls in stage 1.
assert CHOICES[0] == x and CHOICES[1] == y and CHOICES[3] == 1 + 1 and CHOICES[4] == 1 / F(2, 6)

# Variant: ten slices, spin until 1, 2, 3 seen, count the 10s.
vr, v = exact(10, (1, 2, 3), 10)
assert v == F(11, 6) == F(1, 3) + F(1, 2) + 1 == vr / 10
assert 4 * F(1, 3) == 1 + F(1, 3)
assert abs(push(10, (1, 2, 3))[1][10] - 11 / 6) < 1e-9

# Script contract: at most 60 lines, every caption key is a real line.
nar = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines)

# Bank answer (skipped when the vnt repo is not on this machine).
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-084' and 'prompt' in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))['correct_index'] == 2
print('all checks pass; answer 3/2 (C), variant 11/6,', len(lines), 'lines')
