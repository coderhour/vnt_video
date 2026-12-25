"""Checks for 2026-12-25-roll-matches-last-roll (amc_practice_amc10_counting_template:c5-077).
Expected sum of all rolls until a roll repeats the roll just before it. Answer 49/2 (choice C)."""
import json
from fractions import Fraction as F
from pathlib import Path

CHOICES = [F(7), F(21), F(49, 2), F(28), F(42)]


def push(faces, steps=1500):
    """Direct distribution push, no expectation algebra: P(still rolling, last face) step by step."""
    n = len(faces)
    alive = {f: 1 / n for f in faces}
    rolls, total = 1.0, sum(faces) / n
    for _ in range(steps):
        p = sum(alive.values())
        rolls += p
        total += p * sum(faces) / n  # the next roll is fair whatever the last face was
        alive = {f: (p - alive[f]) / n for f in faces}
    return rolls, total


def paths(faces, depth):
    """Brute force with no use of fairness: sum P(game) x (sum of game) over every game of <= depth rolls."""
    n, out = len(faces), 0.0
    layer = {(f, f): 1 / n for f in faces}  # (last, sum) -> P
    for _ in range(depth - 1):
        new = {}
        for (last, s), p in layer.items():
            for f in faces:
                if f == last:
                    out += p / n * (s + f)
                else:
                    new[f, s + f] = new.get((f, s + f), 0) + p / n
        layer = new
    return out


def to_come(faces):
    """Exact average still to come after EACH face, allowing them to differ: (n+1) t_k = sum(faces) + sum(t)."""
    n, s = len(faces), sum(faces)
    # Subtracting two of these equations gives t_j = t_k, so t = s for all k; check in the raw equations.
    t = {k: F(s) for k in faces}
    for k in faces:
        assert n * t[k] == s + sum(t[j] for j in faces if j != k)
        assert (n + 1) * t[k] == s + sum(t.values())
    return t[faces[0]]


for faces, ans, rolls in ((list(range(1, 7)), F(49, 2), 7), ([2, 5, 8, 9], F(30), 5)):
    r, tot = push(faces)
    assert abs(r - rolls) < 1e-9 and abs(tot - ans) < 1e-9
    assert abs(paths(faces, 150) - ans) < 1e-6
    T, first = to_come(faces), F(sum(faces), len(faces))
    assert T == sum(faces) and T + first == ans == rolls * first
assert CHOICES[2] == F(49, 2)

# Solution 1 and 2 numbers.
T, W = F(21), F(6)
assert 1 + 2 + 3 + 4 + 5 + 6 == 21 and 6 * T == 21 + 5 * T and F(21, 6) == F(7, 2) and T + F(7, 2) == F(49, 2)
assert W == 1 + F(5, 6) * W and F(1, 6) * W == 1 and 1 + W == 7 and 7 * F(7, 2) == F(49, 2)

# Traps: A rolls, B no first roll, D eight rolls, E seven rolls of six.
assert CHOICES[0] == 1 + W and CHOICES[1] == T and CHOICES[3] == 8 * F(7, 2) and CHOICES[4] == 7 * 6

# Variant numbers.
assert 2 + 5 + 8 + 9 == 24 and 4 * 24 == 24 + 3 * 24 and F(24, 4) == 6 and 24 + 6 == 30

# Sample games (asked scene, thumb): stop at the last roll and not before.
for g, total in (([3, 3], 6), ([5, 1, 5, 2, 2], 15), ([4, 6, 1, 1], 12)):
    assert sum(g) == total and [a == b for a, b in zip(g, g[1:])] == [False] * (len(g) - 2) + [True]

# Script contract: at most 60 lines, every caption key is a real line.
nar = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines)

# Bank answer (skipped when the vnt repo is not on this machine).
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-077' and 'prompt' in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))['correct_index'] == 2
print('all checks pass; answer 49/2 (C), variant 30,', len(lines), 'lines')
