"""Checks for 2026-12-25-spin-to-at-least-five (amc_practice_amc10_counting_template:c5-068).
Spinner 1-4, expected spins until the total is at least 5. Answer 625/256 (choice C)."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

CHOICES = [F(125, 64), F(2), F(625, 256), F(5, 2), F(3125, 1024)]


def play(spins, goal):
    """Number of spins one game uses."""
    total = 0
    for n, s in enumerate(spins, 1):
        total += s
        if total >= goal:
            return n
    raise AssertionError('list too short')


def brute(k, goal):
    """Average over every list of `goal` spins (always long enough, each spin adds at least 1)."""
    games = list(product(range(1, k + 1), repeat=goal))
    return F(sum(play(g, goal) for g in games), len(games))


def wait(k, away):
    return 0 if away <= 0 else 1 + sum(wait(k, away - s) for s in range(1, k + 1)) / F(k)


assert brute(4, 5) == wait(4, 5) == F(625, 256) == CHOICES[2]

# Solution 1: every wait on the board, the x 5/4 step, and where it stops.
E = [wait(4, n) for n in range(7)]
assert E[1:6] == [1, F(5, 4), F(25, 16), F(125, 64), F(625, 256)]
assert E[3] == 1 + F(1, 4) * (F(5, 4) + 1) and F(5, 4) + 1 == F(9, 4) and F(9, 4) / 4 == F(9, 16)
assert all(E[n + 1] == E[n] + E[n] / 4 for n in range(1, 5))
assert E[6] != E[5] * F(5, 4)

# Solution 2: 256 lists of four spins; how many games make spin 1, 2, 3, 4, 5.
lists = list(product(range(1, 5), repeat=4))
made = [sum(sum(g[:n]) <= 4 for g in lists) for n in range(5)]
assert len(lists) == 256 and made == [256, 256, 96, 16, 1] and sum(made) == 625
pairs = [p for p in product(range(1, 5), repeat=2) if sum(p) <= 4]
triples = [t for t in product(range(1, 5), repeat=3) if sum(t) <= 4]
assert pairs == [(1, 1), (1, 2), (1, 3), (2, 1), (2, 2), (3, 1)]
assert triples == [(1, 1, 1), (1, 1, 2), (1, 2, 1), (2, 1, 1)]
assert F(6, 16) * 256 == 96 and F(4, 64) * 256 == 16

# Sample game; the biggest total ever reached is 8 (last square of the track).
assert play((3, 4), 5) == 2 and max(a + b for a in range(1, 5) for b in range(1, 5)) == 8

# Traps.
avg = F(1 + 2 + 3 + 4, 4)
assert avg == CHOICES[3] and 5 / avg == CHOICES[1] == 2
assert min(play(g + (4,), 5) for g in lists) == 2 and CHOICES[0] == E[4] < 2
assert CHOICES[4] == F(5, 4) ** 5 and CHOICES[2] == F(5, 4) ** 4

# Variant: spinner 1-3, total at least 4.
assert brute(3, 4) == wait(3, 4) == F(64, 27)
assert [wait(3, n) for n in range(1, 4)] == [1, F(4, 3), F(16, 9)]

# Script contract.
nar = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines)

# Bank answer (skipped when the vnt repo is not on this machine).
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-068' and 'prompt' in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))['correct_index'] == 2
print('all checks pass; answer 625/256 (C), variant 64/27,', len(lines), 'lines')
