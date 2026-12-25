"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import heapq, json, random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')


def find(o, qid):
    kids = o.values() if isinstance(o, dict) else o if isinstance(o, list) else []
    if isinstance(o, dict) and o.get('id') == qid and 'prompt' in o:
        return o
    return next((r for k in kids if (r := find(k, qid))), None)


def score(v, w):
    return sum(k * n * n for k, n in zip(w, v))


def grid_min(total, w, den, lo, hi):
    """Exact minimum over all (x, y, z) on the 1/den grid, negatives included."""
    r = range(lo * den, hi * den + 1)
    m, x, y = min((score((x, y, total * den - x - y), w), x, y) for x in r for y in r)
    return F(m, den * den), (F(x, den), F(y, den), total - F(x + y, den))


# the question
assert grid_min(11, (1, 2, 3), 4, -12, 15) == (66, (6, 3, 2))
q = find(json.loads(BANK.read_text()), 'c1-564')
assert q['choices'][q['correct_index']] == r'\(66\)' and q['correct_index'] == 3

# solution 1: price stacks, eleven cheapest kilos
stacks = [[w * (2 * n - 1) for n in range(1, 12)] for w in (1, 2, 3)]
for w, st in zip((1, 2, 3), stacks):
    assert all(sum(st[:n]) == w * n * n for n in range(12)) and st == sorted(st)
assert stacks[0][:7] == [1, 3, 5, 7, 9, 11, 13] and stacks[1][:4] == [2, 6, 10, 14] and stacks[2][:3] == [3, 9, 15]
cheapest = heapq.nsmallest(12, sum(stacks, []))
assert cheapest == [1, 2, 3, 3, 5, 6, 7, 9, 9, 10, 11, 13]
assert sum(cheapest[:11]) == 66 and sum(cheapest[:10]) == 55
assert [sum(p <= 11 for p in st) for st in stacks] == [6, 3, 2]
# nudge identity, and the general cuts of solution 2 (u, v, w)
rnd = random.Random(1)
for _ in range(2000):
    p, r = F(rnd.randint(-99, 99), 7), F(rnd.randint(-99, 99), 5)
    t = -p - r
    assert score((6 + p, 3 + r, 2 + t), (1, 2, 3)) == 66 + p * p + 2 * r * r + 3 * t * t
    x, y = p, r
    z = 11 - x - y
    parts = [x / 6] * 6 + [y / 3] * 3 + [z / 2] * 2
    assert len(parts) == 11 and sum(parts) == 11
    assert score((x, y, z), (1, 2, 3)) == 6 * sum(a * a for a in parts) >= 66
    # variant, nudged from (8, 4, 2)
    assert score((8 + p, 4 + r, 2 + t), (1, 2, 4)) == 112 + p * p + 2 * r * r + 4 * t * t

# traps
assert score((11, 0, 0), (1, 2, 3)) == 11 ** 2 == 121
third = F(11, 3)
assert score((third,) * 3, (1, 1, 1)) == F(121, 3) == 40 + F(1, 3)
assert score((third,) * 3, (1, 2, 3)) == 80 + F(2, 3)
assert 11 * 3 == 33

# variant
assert grid_min(14, (1, 2, 4), 4, -12, 18) == (112, (8, 4, 2))

# script shape
n = json.loads((HERE / 'narration.json').read_text())
assert sum(len(sc['lines']) for sc in n['scenes']) <= 60
print('all checks pass')
