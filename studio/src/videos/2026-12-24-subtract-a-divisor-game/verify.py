"""Checks every claim in narration.json by brute-force game search."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def moves(m):
    return [m - d for d in range(1, m) if m % d == 0]


N = 100
win = {1: False}
for m in range(2, N + 1):
    win[m] = any(not win[k] for k in moves(m))

# Question
CHOICES = [10, 14, 15, 16, 29]
first = [n for n in range(2, 31) if win[n]]
second = [n for n in range(2, 31) if not win[n]]
assert first == list(range(2, 31, 2)) and len(first) == 15 == CHOICES[2]
assert second == list(range(3, 30, 2)) and len(second) == 14

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    q = next(x for x in json.loads(bank.read_text())['questions'] if x['id'] == 'c1-979')
    assert q['correct_index'] == 2 and [int(c.strip('\\()')) for c in q['choices']] == CHOICES

# Table: moves named on screen
assert {m: moves(m) for m in range(1, 10)} == {
    1: [], 2: [1], 3: [2], 4: [3, 2], 5: [4], 6: [5, 4, 3], 7: [6], 8: [7, 6, 4], 9: [8, 6]}

# Parity facts
assert all(k % 2 == 0 for m in range(3, N, 2) for k in moves(m))
assert all(m - 1 in moves(m) and (m - 1) % 2 for m in range(2, N + 1, 2))

# "Subtract one every time" beats every defence from every even start
def plan_wins(m):  # planner to move on m
    return m % 2 == 0 and all(plan_wins(k) for k in moves(m - 1))
assert all(plan_wins(m) for m in range(2, 31, 2))

# Demo game from 12: planner moves first, opponent ends on 1
demo = [12, 11, 10, 9, 6, 5, 4, 3, 2, 1]
assert all(b in moves(a) for a, b in zip(demo, demo[1:]))
assert all(a - b == 1 for a, b in list(zip(demo, demo[1:]))[::2])
assert (len(demo) - 1) % 2 == 1  # odd number of moves: planner made the last one

# Traps
assert len(range(2, 31)) == 29
assert len(range(2, 29, 2)) == 14
assert len(range(0, 31, 2)) == 16
primes = [p for p in range(2, 31) if all(p % d for d in range(2, p))]
assert len(primes) == 10 and 3 in primes and not win[3]
assert 2 in moves(4) and win[2]  # careless move from 4 loses

# Variant: second player, n from 2 to 99
assert len(range(1, 101, 2)) == 50 and list(range(1, 101, 2))[-1] == 99
assert sum(not win[n] for n in range(2, 100)) == 49

# Script shape
sc = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in sc for l in s['lines']]
assert len(lines) <= 60
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
print('ok', len(lines), 'lines; answer C = 15; variant = 49')
