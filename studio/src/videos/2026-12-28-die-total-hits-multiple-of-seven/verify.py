"""Checks for 2026-12-28-die-total-hits-multiple-of-seven (amc_practice_amc10_mock_test_template:c4-063).
Roll a fair die, keep a running total, stop when it is a multiple of 7. Expected rolls = 7 (choice B)."""
import json, random
from fractions import Fraction as F
from pathlib import Path

def exact(sides, n):
    """Check w (rolls left away from home) solves every spot's equation; return (expected rolls, w).
    The linear system has a unique solution (home is reachable from every spot), so checking is enough."""
    wins = {r: [f for f in range(1, sides + 1) if (r + f) % n == 0] for r in range(n)}
    counts = {len(wins[r]) for r in range(1, n)}
    assert len(counts) == 1
    w = F(sides, counts.pop())
    for r in range(1, n):
        assert w == 1 + sum(w for f in range(1, sides + 1) if (r + f) % n) / sides
    return 1 + sum(w for f in range(1, sides + 1) if f % n) / sides, w, wins

def dp(sides, n):
    """Brute force on the real total's distribution, no use of the equal-chance argument."""
    dist, mean, t = {0: 1.0}, 0.0, 0
    while sum(dist.values()) > 1e-13:
        t += 1
        new = {}
        for s, p in dist.items():
            for f in range(1, sides + 1):
                if (s + f) % n == 0: mean += t * p / sides
                else: new[s + f] = new.get(s + f, 0) + p / sides
        dist = new
    return mean

def sim(sides, n, seed, games=200000):
    rng, rolls = random.Random(seed), 0
    for _ in range(games):
        s = 0
        while True:
            s += rng.randint(1, sides); rolls += 1
            if s % n == 0: break
    return rolls / games

# --- main question
ans, x, wins = exact(6, 7)
assert ans == 7 and x == 6
assert abs(dp(6, 7) - 7) < 1e-8 and abs(sim(6, 7, 63) - 7) < 0.06

# --- bank
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-063': return o
            o = list(o.values())
        if isinstance(o, list):
            return next((q for q in map(find, o) if q), None)
    q = find(json.loads(bank.read_text()))
    assert [c.strip('\\()') for c in q['choices']] == ['6', '7', '8', '12', '21'] and q['correct_index'] == 1
choices = dict(zip('ABCDE', [6, 7, 8, 12, 21]))
assert choices['B'] == ans

# --- asked: 3, 4 stops after 2; 6, 5, 3 stops after 3 (totals 6, 11, 14)
def stops(rolls, n=7):
    s = 0
    for i, r in enumerate(rolls, 1):
        s += r
        if s % n == 0: return i, s
assert stops([3, 4]) == (2, 7) and stops([6, 5, 3]) == (3, 14)

# --- solution 1
assert 16 % 7 == 2 and 16 == 14 + 2
assert (5 + 4) % 7 == 2 and (2 + 5) % 7 == 0           # brief: token demo 5 -> 2 -> home
assert wins[0] == [] and sorted(f % 7 for f in range(1, 7)) == [1, 2, 3, 4, 5, 6]
assert wins[3] == [4] and wins[5] == [2] and wins[1] == [6]
assert all(wins[r] == [7 - r] for r in range(1, 7))
assert x == 1 + 5 * x / 6 and 6 * x == 6 + 5 * x and ans == 1 + x

# --- solution 2: 42 arrows, 6 into each spot
into = [0] * 7
for r in range(7):
    for f in range(1, 7): into[(r + f) % 7] += 1
assert sum(into) == 42 and into == [6] * 7

# --- traps
assert choices['A'] == x                               # every roll, the first included, at 1/6
assert choices['C'] == 1 + 1 + x                       # extra roll added twice
assert choices['D'] == 2 * x                           # two wins, six rolls each
assert choices['E'] == sum(range(1, 7))                # dots on the die

# --- variant: ten-sided die, multiple of 5 -> 5
v, vx, vw = exact(10, 5)
assert v == 5 and vx == 5
assert abs(dp(10, 5) - 5) < 1e-8 and abs(sim(10, 5, 5) - 5) < 0.05
assert vw[0] == [5, 10] and vw[2] == [3, 8] and all(len(vw[r]) == 2 for r in range(5))
assert F(2, 10) == F(1, 5) and vx == 1 + 4 * vx / 5 and 5 * vx == 5 + 4 * vx
vinto = [0] * 5
for r in range(5):
    for f in range(1, 11): vinto[(r + f) % 5] += 1
assert vinto == [10] * 5

# --- recap: chance 1/n on every roll -> average wait n (w = n solves w = 1 + (n-1)w/n)
assert all(F(n) == 1 + F(n - 1, n) * n for n in range(1, 50))

# --- script limits
d = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
assert all(len(l.replace('<short pause> ', '')) <= 95 for l in lines), [l for l in lines if len(l) > 95]
print('all checks pass: answer', ans, 'variant', v, 'lines', len(lines))
