"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def step(x, k): return abs(abs(x) - k)


def run(x, k, n):
    path = [x]
    for _ in range(n): path.append(step(path[-1], k))
    return path


def back(targets, k):
    """Exact preimage: ||x|-k| = t  <=>  t >= 0 and |x| = k+t or k-t (when >= 0)."""
    return {s * a for t in targets if t >= 0 for a in (k + t, k - t) if a >= 0 for s in (1, -1)}


def starts(k, n):
    s = {0}
    for _ in range(n): s = back(s, k)
    return s


# Main question, two ways: exact preimages, and a forward search on a fine grid (sixtieths, past the farthest start)
assert starts(1, 1) == {-1, 1}
assert starts(1, 2) == {-2, 0, 2}
assert starts(1, 3) == {-3, -1, 1, 3}
for n in range(1, 13):
    assert starts(1, n) == set(range(-n, n + 1, 2)) and len(starts(1, n)) == n + 1
S = starts(1, 10)
assert S == {F(i, 60) for i in range(-900, 901) if run(F(i, 60), 1, 10)[-1] == 0}
assert sorted(S) == list(range(-10, 11, 2)) and len(S) == 11

# StepArrows / variant-sol arrows a -> b: b really lands at distance |a| after one move, and together they give the whole next set
def arrows(k, n): return [(a, b) for a in starts(k, n) for b in {a - k, a + k} if step(b, k) == abs(a)]
for k, last in ((1, 9), (2, 5)):
    for n in range(1, last):
        assert all(step(b, k) == abs(a) and b in starts(k, n + 1) for a, b in arrows(k, n))
        assert {b for _, b in arrows(k, n)} == starts(k, n + 1)
        # sol1-rule: outward from every start, plus zero from distance one only
        assert all(abs(b) == abs(a) + k or (b == 0 and abs(a) == k) for a, b in arrows(k, n))

# Forward facts
assert run(10, 1, 10) == list(range(10, -1, -1))
assert run(8, 1, 10)[-3:] == [0, 1, 0]
assert run(9, 1, 10)[-2:] == [0, 1]
assert all(run(d, 1, 10)[-1] == 1 for d in range(1, 10, 2))
assert run(11, 1, 10)[-1] == 1  # farther than ten: not home yet
assert run(F(5, 2), 1, 5) == [F(5, 2), F(3, 2), F(1, 2), F(1, 2), F(1, 2), F(1, 2)]
# The dog: signed walk of one block toward home gives the same distances
for i in range(-300, 301):
    p = F(i, 20)
    assert abs(p - 1 if p > 0 else p + 1) == step(p, 1)

# Traps
assert len(S - {0}) == 10                                     # A
assert 2 * len({abs(x) for x in S}) == 12                     # C
assert len([x for x in range(-10, 11) if x]) == 20            # D
assert 2 ** 10 == 1024 and len(starts(1, 2)) == 3 != 2 ** 2   # E

# Variant: two blocks, five walks
assert [sorted({abs(x) for x in starts(2, n)}) for n in range(1, 6)] == [[2], [0, 4], [2, 6], [0, 4, 8], [2, 6, 10]]
V = starts(2, 5)
assert V == {F(i, 60) for i in range(-900, 901) if run(F(i, 60), 2, 5)[-1] == 0} and len(V) == 6

# Bank answer (skipped where the vnt repo is absent) and the script's limits
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-895': return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q['choices'][q['correct_index']] == r'\(11\)'
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 60
assert len(json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())['title']) <= 60
print('all checks pass;', len(lines), 'lines')
