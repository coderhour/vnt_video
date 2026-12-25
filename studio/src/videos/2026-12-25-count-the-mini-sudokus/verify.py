"""Checks every number in narration.json / brief.md for the mini sudoku count (answer 288, choice C)."""
import json
from collections import Counter
from itertools import permutations, product
from pathlib import Path

ALL = {1, 2, 3, 4}
P = list(permutations((1, 2, 3, 4)))
BLOCKS = [[(r + i, c + j) for i in (0, 1) for j in (0, 1)] for r in (0, 2) for c in (0, 2)]
block_ok = lambda g: all({g[r][c] for r, c in b} == ALL for b in BLOCKS)

latin = [g for g in product(P, repeat=4) if all(len(set(c)) == 4 for c in zip(*g))]
sud = [g for g in latin if block_ok(g)]
assert len(latin) == 576          # rows and columns only: choice D
assert len(sud) == 288            # the answer

# every top-left block has the same number of finishes
tl = Counter((g[0][:2], g[1][:2]) for g in sud)
assert len(tl) == 24 and set(tl.values()) == {12}

# Solution 1: top-left 1 2 / 3 4, bottoms per top
fixed = [g for g in sud if g[0][:2] == (1, 2) and g[1][:2] == (3, 4)]
tops = Counter((g[0][2:], g[1][2:]) for g in fixed)
assert tops == {((3, 4), (1, 2)): 4, ((4, 3), (2, 1)): 4, ((3, 4), (2, 1)): 2, ((4, 3), (1, 2)): 2}
need = lambda top, c: ALL - {top[0][c], top[1][c]}
A = ((1, 2, 3, 4), (3, 4, 1, 2))
B = ((1, 2, 3, 4), (3, 4, 2, 1))
assert [need(A, c) for c in range(4)] == [{2, 4}, {1, 3}, {2, 4}, {1, 3}]
assert [need(B, c) for c in range(4)] == [{2, 4}, {1, 3}, {1, 4}, {2, 3}]
assert {g[2:] for g in fixed if g[:2] == A} == {
    ((2, 1, 4, 3), (4, 3, 2, 1)), ((2, 3, 4, 1), (4, 1, 2, 3)),
    ((4, 1, 2, 3), (2, 3, 4, 1)), ((4, 3, 2, 1), (2, 1, 4, 3))}
assert {g[2:] for g in fixed if g[:2] == B} == {((2, 1, 4, 3), (4, 3, 1, 2)), ((4, 3, 1, 2), (2, 1, 4, 3))}
assert 4 + 4 + 2 + 2 == 12 and 24 * 12 == 288

# Solution 2: 4 top-rights x 4 bottom-lefts; stuck iff both have the split 23 | 14
split = lambda p, q: frozenset((frozenset(p), frozenset(q)))
S23 = split({2, 3}, {1, 4})
stuck = 0
for (a, b), (c, d), (e, g), (f, h) in product(permutations((3, 4)), permutations((1, 2)),
                                              permutations((2, 4)), permutations((1, 3))):
    cols, rows = [{a, c}, {b, d}], [{e, f}, {g, h}]
    seen = [len(r | k) for r in rows for k in cols]
    n = sum(x[0][2:] == (a, b) and x[1][2:] == (c, d) and x[2][:2] == (e, f) and x[3][:2] == (g, h) for x in fixed)
    if split(*cols) == S23 == split(*rows):
        stuck += 1
        assert 4 in seen and n == 0
    else:
        assert seen == [3] * 4 and n == 1    # one number fits each corner square
assert stuck == 2 * 2 and 16 - stuck == 12 and 24 * 16 == 384

# stuck picture (brief: sol2 L4), the grid of trap D
assert {3, 2} | {4, 1} == ALL
cyc = ((1, 2, 3, 4), (2, 3, 4, 1), (3, 4, 1, 2), (4, 1, 2, 3))
assert cyc in latin and not block_ok(cyc)
assert sorted((cyc[0][0], cyc[0][1], cyc[1][0], cyc[1][1])) == [1, 2, 2, 3]

# traps
assert 24 * (4 + 2) == 144 and 24 * 4 * 2 == 192 and 24 * 48 == 1152

# Variant: both long diagonals also hold 1, 2, 3, 4
diag = [g for g in sud if {g[i][i] for i in range(4)} == ALL == {g[i][3 - i] for i in range(4)}]
assert len(diag) == 48 == 24 * 2
V1 = ((1, 2, 4, 3), (3, 4, 2, 1), (2, 1, 3, 4), (4, 3, 1, 2))
V2 = ((1, 2, 3, 4), (3, 4, 1, 2), (4, 3, 2, 1), (2, 1, 4, 3))
assert {g for g in diag if g in fixed} == {V1, V2}

# intro grid
assert ((3, 1, 4, 2), (4, 2, 1, 3), (1, 3, 2, 4), (2, 4, 3, 1)) in sud

# bank answer
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-034":
            yield o
        for v in o.values():
            yield from find(v)
    elif isinstance(o, list):
        for v in o:
            yield from find(v)
if bank.exists():
    q = next(find(json.loads(bank.read_text())))
    assert "288" in q["choices"][q["correct_index"]]

nar = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(nar["captions"].get(l, l)) > 105]
print("all checks pass:", len(lines), "lines")
