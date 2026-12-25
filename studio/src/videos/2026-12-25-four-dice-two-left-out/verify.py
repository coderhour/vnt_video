"""Checks every number in narration.json / brief.md for amc_practice_amc10_counting_template:c2-043."""
import json
from fractions import Fraction as F
from itertools import combinations, product
from pathlib import Path

BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
rolls = list(product(range(1, 7), repeat=4))
assert len(rolls) == 1296
diff = [r for r in rolls if len(set(r)) == 4]


def good(m):
    return [r for r in diff if sum(r) % m == 0]


# main answer
ans = F(len(good(4)), 1296)
assert len(good(4)) == 96 and ans == F(2, 27)
choices = [F(1, 324), F(1, 27), F(5, 72), F(2, 27), F(4, 15)]
assert choices.index(ans) == 3
if BANK.exists():
    d = json.loads(BANK.read_text())
    q = next(x for x in (d if isinstance(d, list) else d['questions']) if x['id'] == 'c2-043')
    assert q['correct_index'] == 3

# examples in "asked"
assert sum((6, 3, 1, 2)) == 12 and (6, 3, 1, 2) in good(4)
assert sum((3, 5, 3, 1)) == 12 and (3, 5, 3, 1) not in diff
assert sum((2, 4, 5, 6)) == 17

# solution 1: the sets, listed directly
sets = list(combinations(range(1, 7), 4))
sums = [sum(s) for s in sets]
assert len(sets) == 15 and min(sums) == 10 and max(sums) == 18
assert [t for t in range(10, 19) if t % 4 == 0] == [12, 16]
assert [s for s in sets if sum(s) == 12] == [(1, 2, 3, 6), (1, 2, 4, 5)]
assert [s for s in sets if sum(s) == 16] == [(1, 4, 5, 6), (2, 3, 5, 6)]
assert min(sum(s) for s in sets if 1 not in s) == 14            # 12 needs the 1
assert min(sum(s) for s in sets if 1 in s and 2 not in s) == 13  # ... and the 2
assert max(sum(s) for s in sets if 6 not in s) == 14            # 16 needs the 6
assert max(sum(s) for s in sets if 6 in s and 5 not in s) == 15  # ... and the 5
assert 4 * 3 * 2 * 1 == 24 and 4 * 24 == 96 and (96 // 48, 1296 // 48) == (2, 27)

# solution 2: the left-out pair
pairs = list(combinations(range(1, 7), 2))
assert len(pairs) == 15 and sum(range(1, 7)) == 21 and 21 - 20 == 1
ok = [p for p in pairs if (21 - sum(p)) % 4 == 0]
assert ok == [(1, 4), (2, 3), (3, 6), (4, 5)] and {sum(p) for p in ok} == {5, 9}
assert min(map(sum, pairs)) == 3 and max(map(sum, pairs)) == 11
for p in pairs:  # each left-out pair is equally likely
    assert sum(1 for r in diff if not set(r) & set(p)) == 24
p_diff = F(5, 6) * F(4, 6) * F(3, 6)
assert p_diff == F(5, 18) == F(len(diff), 1296) and p_diff < F(1, 3)  # hook: a match is usual
assert p_diff * F(4, 15) == F(20, 270) == F(2, 27)

# traps
assert F(4, 1296) == choices[0]
assert F(2 * 24, 1296) == choices[1]
assert p_diff / 4 == choices[2] and F(4, 15) > F(1, 4)
assert F(4, 15) == choices[4]

# variant: multiple of 5
v = [p for p in pairs if (21 - sum(p)) % 5 == 0]
assert [t for t in range(10, 19) if t % 5 == 0] == [10, 15]
assert v == [(1, 5), (2, 4), (5, 6)] and {sum(p) for p in v} == {6, 11}
assert len(good(5)) == 72 == 3 * 24 and F(72, 1296) == F(1, 18)

# script format
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 105, max(lines, key=len)
assert not any(c.isdigit() for l in lines for c in l)
print('all checks pass;', len(lines), 'lines')
