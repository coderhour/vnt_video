"""Checks every number, figure coordinate and packaging rule for one-to-eight-ring. `-v` prints the captions."""
import json, math, re, sys
from itertools import combinations_with_replacement, permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name

pairs = lambda r: list(zip(r, r[1:] + r[:1]))
total = lambda r: sum(a * b for a, b in pairs(r))
gaps = lambda r: [abs(a - b) for a, b in pairs(r)]


def best(n):
    """Brute force over every ring of 1..n (n fixed in place)."""
    return max(total([n, *p]) for p in permutations(range(1, n)))


def grow(n):
    """Grow the ring from the top three; each newcomer tries every spot. Returns [(ring, total)]."""
    ring, steps = [n, n - 1, n - 2], []
    steps.append((ring, total(ring)))
    for k in range(n - 3, 0, -1):
        tries = {}
        for i, (x, y) in enumerate(pairs(ring)):
            new = ring[:i + 1] + [k] + ring[i + 1:]
            change = total(new) - total(ring)
            assert change == k * k - (x - k) * (y - k)          # the rectangle picture
            tries[change] = (new, {x, y})
        assert max(tries) == k * k - 2 and tries[max(tries)][1] == {k + 1, k + 2}
        ring = tries[max(tries)][0]
        steps.append((ring, total(ring)))
    return steps


CHOICES = [176, 189, 190, 191, 192]
ans = best(8)
assert ans == CHOICES[3]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        for v in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()):
            if isinstance(v, dict) and v.get('id') == 'c2-061':
                return v
            if (hit := find(v)):
                return hit
    b = find(json.loads(bank.read_text()))
    assert [int(re.search(r'\d+', c).group()) for c in b['choices']] == CHOICES and b['correct_index'] == 3

# solution 1
s = grow(8)
assert [t for _, t in s] == [146, 169, 183, 190, 192, 191]
assert [r for r, _ in s] == [[8, 7, 6], [8, 7, 5, 6], [8, 7, 5, 4, 6], [8, 7, 5, 3, 4, 6],
                             [8, 7, 5, 3, 2, 4, 6], [8, 7, 5, 3, 1, 2, 4, 6]]
assert 56 + 42 + 48 == 146 and 35 + 30 - 42 == 23 == 25 - 2
assert (40 + 30 - 48, 40 + 35 - 56) == (22, 19)
R = s[-1][0]
assert [a * b for a, b in pairs(R)] == [56, 35, 15, 3, 2, 8, 24, 48]
# rectangle 7 x 6: cells covered by the bottom strip (7 x 5) and the left strip (5 x 6)
cover = [[(y < 5) + (x < 5) for x in range(7)] for y in range(6)]
flat = sum(cover, [])
assert flat.count(2) == 25 and [(x, y) for y in range(6) for x in range(7) if not cover[y][x]] == [(5, 5), (6, 5)]

# solution 2
assert (64 + 36) / 2 == 50 and 50 - 2 ** 2 / 2 == 48
assert sum(k * k for k in range(1, 9)) == 204
for p in permutations(range(1, 8)):
    r = [8, *p]
    g = gaps(r)
    assert sum(g) >= 14 and 2 * (204 - total(r)) == sum(x * x for x in g) >= 26
splits = [g for g in combinations_with_replacement(range(1, 8), 8) if sum(g) >= 14]
low = min(sum(x * x for x in g) for g in splits)
assert low == 26 and [g for g in splits if sum(x * x for x in g) == 26] == [(1, 1, 2, 2, 2, 2, 2, 2)]
assert gaps(R) == [1, 2, 2, 2, 1, 2, 2, 2] and 204 - 13 == ans

# traps
assert total(list(range(1, 9))) == 176 and ans - 1 * 2 == 189
assert total([8, 7, 5, 3, 2, 1, 4, 6]) == 190 and total([8, 7, 5, 3, 2, 4, 6]) == 192

# variant
v = grow(7)
assert [t for _, t in v] == [107, 121, 128, 130, 129] and best(7) == 129
assert v[-1][0] == [7, 6, 4, 2, 1, 3, 5] and 42 + 30 + 35 == 107

# ring figure: circles (r 46) and product labels (72 x 52 box) never touch, for every ring size used
for n in range(3, 9):
    at = lambda i, rad: (470 + rad * math.sin(2 * math.pi * i / n), 440 - rad * math.cos(2 * math.pi * i / n))
    lab = 250 * math.cos(math.pi / n) + 62
    C = [at(i, 250) for i in range(n)]
    L_ = [at(i + .5, lab) for i in range(n)]
    for x, y in L_:
        assert 80 < y - 26 and y + 26 < 860 and 60 < x - 36 and x + 36 < 900
        for cx, cy in C:
            assert math.hypot(max(abs(x - cx) - 36, 0), max(abs(y - cy) - 26, 0)) > 46

# narration + packaging
nar = json.loads((HERE / 'narration.json').read_text())
L = [l for sc in nar['scenes'] for l in sc['lines']]
assert len(L) <= 60 and set(nar['captions']) <= set(L)
assert [l for l in L if 'Vantee' in l] == ["Hi, I'm Vantee."]
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and re.search('CHAPTERS|0:00', meta['description'])
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
import tts
for l in L:
    c = nar['captions'].get(l) or tts.caption(l, True)
    if '-v' in sys.argv:
        print(len(c), c)
    assert len(c) <= 105, (len(c), c)
print('all checks pass:', ans, 'variant', v[-1][1], f'{len(L)} lines')
