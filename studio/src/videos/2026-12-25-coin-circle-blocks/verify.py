"""Expected blocks in a circle of 10 coins = 2561/512; variant: 6 kids, 3 hat colors = 973/243. Brute force plus every number in the script."""
import json
from fractions import Fraction as F
from itertools import groupby, product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def row_blocks(s):
    return sum(1 for _ in groupby(s))


def circle_blocks(s):
    """Straight from the definition: grow a block both ways from every coin, count the distinct ones."""
    n, found = len(s), set()
    for i in range(n):
        b = {i}
        for step in (1, -1):
            j = (i + step) % n
            while j not in b and s[j] == s[i]:
                b.add(j)
                j = (j + step) % n
        found.add(frozenset(b))
    return len(found)


def changes(s):
    return sum(s[i - 1] != s[i] for i in range(len(s)))


ten = list(product('HT', repeat=10))
N = len(ten)
assert N == 1024 == 2 ** 10
total = sum(map(circle_blocks, ten))
ans = F(total, N)
assert total == 5122 and ans == F(2561, 512) == 5 + F(1, 512)
# second method: exact distribution, an even number k of changes happens in 2*C(10,k) results
assert F(2 * 1 + sum(2 * comb(10, k) * k for k in range(2, 11, 2)), N) == ans

# Solution 1: changes = blocks, except the two all-same results
odd = [s for s in ten if circle_blocks(s) != changes(s)]
assert sorted(map(''.join, odd)) == ['H' * 10, 'T' * 10]
assert all(changes(s) == 0 and circle_blocks(s) == 1 for s in odd)
assert all(sum(s[i - 1] != s[i] for s in ten) == 512 for i in range(10))
assert sum(map(changes, ten)) == 10 * 512 == 5120 and 5120 + 2 == 5122

# Solution 2: cut between coins 10 and 1, then glue
assert F(sum(map(row_blocks, ten)), N) == 1 + F(9, 2) == F(11, 2)
assert sum(map(row_blocks, ten)) == F(11, 2) * 1024 == 5632
assert sum(s[0] == s[-1] for s in ten) == 512
lost = [row_blocks(s) - circle_blocks(s) for s in ten]
assert set(lost) == {0, 1} and sum(lost) == 510 == 512 - 2 and 5632 - 510 == 5122

# Traps
A, B, C, D, E = F(9, 2), F(2559, 512), F(5121, 1024), F(2561, 512), F(11, 2)
assert A == 9 * F(1, 2) and B == F(5120 - 2, 1024) and C == F(5120 + 1, 1024) and D == ans and E == 1 + F(9, 2)
assert 5 not in (A, B, C, D, E) and 10 * F(1, 2) == 5

# Circles drawn on screen (coins 1-10 clockwise from the top)
main = 'HHTTTHTTHH'
assert circle_blocks(main) == changes(main) == 4 and row_blocks(main) == 5
assert [i + 1 for i in range(10) if main[i] != main[(i + 1) % 10]] == [2, 5, 6, 8]

# Variant: 6 kids, 3 colors
six = list(product('RBG', repeat=6))
v = F(sum(map(circle_blocks, six)), len(six))
assert len(six) == 729 and v == F(973, 243) == 4 + F(1, 243) and 6 * F(2, 3) == 4 and F(3, 729) == F(1, 243)
assert sum(len(set(s)) == 1 for s in six) == 3
assert all(circle_blocks(s) == changes(s) for s in six if len(set(s)) > 1)
assert circle_blocks('RRBGGB') == changes('RRBGGB') == 4


# Bank key
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-138':
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            yield from find(x)


if BANK.exists():
    q = next(find(json.loads(BANK.read_text())))
    assert q['correct_index'] == 3
    for c, x in zip(q['choices'], (A, B, C, D, E)):
        assert c == rf'\(\frac{{{x.numerator}}}{{{x.denominator}}}\)'

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines), 'a reworded line needs its captions key updated'
print('all checks pass;', len(lines), 'lines')
