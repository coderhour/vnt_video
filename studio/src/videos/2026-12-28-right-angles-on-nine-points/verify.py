"""Verify 2026-12-28-right-angles-on-nine-points (amc_practice_amc10_mock_test_template:c1-578)."""
import json
from itertools import combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
choices, correct_index = [28, 32, 36, 40, 44], 4


def right(P):
    """All right triangles in P as (square corner, leg end, leg end)."""
    out = []
    for p in P:
        for a, b in combinations([q for q in P if q != p], 2):
            if (a[0]-p[0])*(b[0]-p[0]) + (a[1]-p[1])*(b[1]-p[1]) == 0:
                out.append((p, a, b))
    # nobody has two square corners, so counting by corner never repeats
    assert len({frozenset(t) for t in out}) == len(out)
    return out


def upright(t): return 0 in (t[1][0]-t[0][0], t[1][1]-t[0][1])
def at(T, p): return sum(t[0] == p for t in T)


G = list(product(range(3), repeat=2))  # y up
corners = [(0, 0), (2, 0), (0, 2), (2, 2)]
mids = [(1, 0), (0, 1), (2, 1), (1, 2)]
center = (1, 1)
T = right(G)
up = [t for t in T if upright(t)]
sl = [t for t in T if not upright(t)]
assert len(G) == 9 and len(T) == 44 == choices[correct_index]

# Solution 1
for p in G:
    assert sum(q != p and q[1] == p[1] for q in G) == sum(q != p and q[0] == p[0] for q in G) == 2
    assert at(up, p) == 2 * 2
assert len(up) == 9 * 4 == 36
assert at(sl, center) == 4 and all(at(sl, m) == 1 for m in mids) and all(at(sl, c) == 0 for c in corners)
for p, a, b in sl:
    assert all(abs(q[0]-p[0]) == abs(q[1]-p[1]) == 1 for q in (a, b))  # longer slants never get a partner
    if p == center: assert {a, b} <= set(corners) and (a[0] == b[0] or a[1] == b[1])
    else: assert {a, b} <= set(mids)
assert ((1, 0), (0, 1), (2, 1)) in sl
assert 36 + 4 + 4 == 44
# check by dot
assert [at(T, corners[0]), at(T, mids[0]), at(T, center)] == [4, 5, 8]
assert all(at(T, c) == 4 for c in corners) and all(at(T, m) == 5 for m in mids)
assert 4 * 4 == 16 and 4 * 5 == 20 and 16 + 20 + 8 == 44

# Solution 2: a right triangle + its 4th point a + b - p is a rectangle
fourth = {t: (t[1][0]+t[2][0]-t[0][0], t[1][1]+t[2][1]-t[0][1]) for t in T}
rects = {}
for t, q in fourth.items():
    if q in G: rects.setdefault(frozenset(t) | {q}, []).append(t)
assert all(len(v) == 4 for v in rects.values())  # each rectangle gives four
upr = [r for r in rects if len({p[0] for p in r}) == 2]
assert len(upr) == 3 * 3 == 9 and len(rects) == 10 and set(rects) - set(upr) == {frozenset(mids)}
off = [t for t, q in fourth.items() if q not in G]
assert sorted(off) == sorted(t for t in sl if t[0] == center) and len(off) == 4
assert fourth[(center, (0, 0), (2, 0))] == (1, -1)  # the point drawn off the grid

# Traps
assert choices[0] == sum(t[0] not in corners for t in T) == 44 - 16 == 28 and 4 * 4 == 16
assert choices[1] == sum(t[0] != center for t in up) == 8 * 4 == 32
assert choices[2] == len(up) == sum(t[0] != center for t in T) == 44 - 8 == 36
assert choices[3] == 36 + sum(t[0] in mids for t in sl) == 4 * len(rects) == 40

# Variant: x in 0..2, y in 0..1
V = [(x, y) for x in range(3) for y in range(2)]
TV = right(V)
slV = [t for t in TV if not upright(t)]
assert len(V) == 6 and all(at([t for t in TV if upright(t)], p) == 2 * 1 for p in V)
assert sorted(slV) == [((1, 0), (0, 1), (2, 1)), ((1, 1), (0, 0), (2, 0))]
assert len(TV) == 6 * 2 + 1 + 1 == 14 and 14 not in choices + [28]  # parent's variant is 28

# Script
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), [l for l in lines if len(l) > 95])
text = ' '.join(lines)
for word, k in zip('ABCDE', choices):
    say = {28: 'twenty-eight', 32: 'thirty-two', 36: 'thirty-six', 40: 'forty', 44: 'Forty-four'}[k]
    assert (f'Choice {word}, {say},' in text) if k != 44 else ('Forty-four, choice E!' in text)
for leftover in ('forty-eight', 'fifty-two', 'ring', 'Take away', 'choice C!'):
    assert f' {leftover}' not in text, leftover
print(f'OK: answer 44 (choice E), variant 14, {len(lines)} lines, longest {max(map(len, lines))}')
