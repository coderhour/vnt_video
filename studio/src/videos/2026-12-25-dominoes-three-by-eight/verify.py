"""Check every number in the 3x8 domino video: brute-force coverings, blocks, both solutions, traps, variant, bank answer."""
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'c2-014'


def coverings(w):
    """All coverings of a 3-row, w-column board, as frozensets of dominoes ((col,row),(col,row)), 1-based, row 1 on top."""
    cells = [(c, r) for c in range(1, w + 1) for r in (1, 2, 3)]
    out = []

    def go(free, used):
        if not free:
            out.append(frozenset(used))
            return
        a = min(free)
        for b in ((a[0] + 1, a[1]), (a[0], a[1] + 1)):
            if b in free:
                go(free - {a, b}, used + [(a, b)])
    go(frozenset(cells), [])
    assert len(set(out)) == len(out)
    return out


def cuts(t, w):
    return [x for x in range(1, w) if not any(a[0] <= x < b[0] for a, b in t)]


def widths(t, w):
    e = [0] + cuts(t, w) + [w]
    return tuple(b - a for a, b in zip(e, e[1:]))


T = {w: coverings(w) for w in range(1, 9)}
N = {0: 1, **{w: len(T[w]) for w in T}}
assert N == {0: 1, 1: 0, 2: 3, 3: 0, 4: 11, 5: 0, 6: 41, 7: 0, 8: 153}

# blocks (no clean cut inside): 3 of width 2, then 2 of each even width, exactly the ones drawn in brief.md
H, V = (lambda r, c: ((c, r), (c + 1, r))), (lambda c, r: ((c, r), (c, r + 1)))


def zig(w, flip=False):  # standing on top at both ends, flat ones between
    s = [V(1, 1), V(w, 1)] + [H(3, c) for c in range(1, w, 2)] + [H(r, c) for r in (1, 2) for c in range(2, w, 2)]
    return frozenset((((a, 4 - b), (c, 4 - d)) if b == d else ((a, 4 - d), (c, 4 - b))) for (a, b), (c, d) in s) if flip else frozenset(s)


FLAT = frozenset(H(r, 1) for r in (1, 2, 3))
blocks = {w: {t for t in T[w] if not cuts(t, w)} for w in (2, 4, 6, 8)}
assert blocks[2] == {FLAT, zig(2), zig(2, True)}
assert all(blocks[w] == {zig(w), zig(w, True)} for w in (4, 6, 8))

# solution 1: list the block widths
got = Counter(tuple(sorted(widths(t, 8), reverse=True)) for t in T[8])
assert got == {(2, 2, 2, 2): 81, (4, 2, 2): 54, (4, 4): 4, (6, 2): 12, (8,): 2}
assert 3**4 == 81 and 2 * 3 * 3 == 18 and 18 * 3 == 54 and 2 * 2 == 4 and 2 * 3 * 2 == 12
assert (81 + 54, 135 + 4, 139 + 12, 151 + 2) == (135, 139, 151, 153)

# solution 2: first block
assert 3 * 3 + 2 == 11 and 3 * 11 + 2 * 3 + 2 == 41 and 3 * 41 + 2 * 11 + 2 * 3 + 2 == 123 + 22 + 6 + 2 == 153
assert Counter(widths(t, 8)[0] for t in T[8]) == {2: 123, 4: 22, 6: 6, 8: 2}

# traps
assert 153 - 123 == 30 == 22 + 6 + 2
assert 4 * 41 == 164 and 164 - 11 == 153
shift = lambda t, k: frozenset(((a + k, b), (c + k, d)) for (a, b), (c, d) in t)
made = [b | shift(t, 2) for b in blocks[2] for t in T[6]]
stuck = 0
for t in T[6]:
    k = widths(t, 6)[0]
    first = frozenset(d for d in t if d[1][0] <= k)
    if first == FLAT:
        stuck += 1
        continue
    made.append(zig(k + 2, first == zig(k, True)) | shift(t - first, 2))
assert stuck == 11 and len(made) == 153 and set(made) == set(T[8])
assert 81 + 54 + 4 + 2 * 3 * 6 + 2 == 177  # six kinds of six-wide block instead of two

# variant: coverings with a domino crossing the middle line
cross = [t for t in T[8] if 4 not in cuts(t, 8)]
assert len(cross) == 32 == 153 - 11 * 11 and 11 * 11 == 121
assert Counter(widths(t, 8) for t in cross) == {(8,): 2, (6, 2): 6, (2, 6): 6, (2, 4, 2): 18} and 2 + 12 + 18 == 32

# script limits
n = json.loads((HERE / 'narration.json').read_text())
L = [l for s in n['scenes'] for l in s['lines']]
assert len(L) <= 60 and len(set(L)) == len(L)
assert set(n['captions']) <= set(L), set(n['captions']) - set(L)

# bank answer (skipped if the vnt repo is not on this machine)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            return x if x.get('id') == QID else next((r for v in x.values() if (r := find(v))), None)
        if isinstance(x, list):
            return next((r for v in x if (r := find(v))), None)
    q = find(json.loads(bank.read_text()))
    assert '153' in q['choices'][q['correct_index']] and q['correct_index'] == 2
print('all checks pass;', len(L), 'lines')
