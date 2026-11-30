"""Verify 2026-11-29-mirror-domino-board (amc_practice_amc8_counting_template:c1-820).

2 x 8 board covered by 1 x 2 dominoes; count coverings unchanged by the flip over the vertical
middle line (between columns 4 and 5). Brute force: enumerate every tiling as a set of dominoes.
"""
import json, subprocess

def tilings(n, rows=2):
    """All domino tilings of a rows x n board. Cells (r, c); domino = frozenset of 2 cells."""
    cells = [(r, c) for c in range(n) for r in range(rows)]
    out = []
    def rec(filled, doms):
        free = next((x for x in cells if x not in filled), None)
        if free is None:
            out.append(frozenset(doms)); return
        r, c = free
        for nb in [(r + 1, c), (r, c + 1)]:
            if nb[0] < rows and nb[1] < n and nb not in filled:
                d = frozenset([free, nb])
                rec(filled | d, doms + [d])
    rec(frozenset(), [])
    return out

def mirror(t, n):
    return frozenset(frozenset((r, n - 1 - c) for r, c in d) for d in t)

def crosses(d, n):
    cs = sorted(c for _, c in d)
    return cs == [n // 2 - 1, n // 2]

def analyse(n):
    ts = tilings(n)
    sym = [t for t in ts if mirror(t, n) == t]
    nocross = [t for t in sym if not any(crosses(d, n) for d in t)]
    cross = [t for t in sym if any(crosses(d, n) for d in t)]
    # every crossing symmetric tiling has exactly two crossing dominoes (top and bottom row)
    for t in cross:
        assert sum(crosses(d, n) for d in t) == 2
    # no tiling at all (symmetric or not) has exactly one crossing domino
    assert all(sum(crosses(d, n) for d in t) != 1 for t in ts)
    return len(ts), len(sym), len(nocross), len(cross)

# staircase 2 x k counts: 1, 2, 3, 5, 8, 13
stair = [len(tilings(k)) for k in range(1, 7)]
assert stair == [1, 2, 3, 5, 8, 13], stair
for k in range(3, 13):
    assert len(tilings(k)) == len(tilings(k - 1)) + len(tilings(k - 2))

total, sym, nocross, cross = analyse(8)
print("2x8:", total, "tilings,", sym, "mirror,", nocross, "no-cross,", cross, "cross")
assert total == 34 and sym == 8 and nocross == 5 and cross == 3
assert nocross == len(tilings(4)) == 5 and cross == len(tilings(3)) == 3

# the 2x4 list as spoken: 4 standing (1), one lying pair at left/middle/right (3), two lying pairs (1)
t4 = tilings(4)
def lying_pairs(t):
    return sum(1 for d in t if len({r for r, _ in d}) == 1) // 2
assert sorted(lying_pairs(t) for t in t4) == [0, 1, 1, 1, 2]
# the 2x3 list: three standing, lying pair then standing, standing then lying pair
assert sorted(lying_pairs(t) for t in tilings(3)) == [0, 1, 1]
# odd argument: one crossing domino in a row leaves 8 - 1 = 7 cells in the left half
assert 2 * 4 - 1 == 7 and 7 % 2 == 1

# answer vs bank
q = json.loads(subprocess.check_output(["python3", ".claude/skills/math-explainer/scripts/pick_question.py",
    "--show", "amc_practice_amc8_counting_template:c1-820"]))
vals = [int(c.strip("\\()")) for c in q["choices"]]
assert vals == [5, 8, 10, 13, 34]
assert vals[q["correct_index"]] == sym == 8

# traps as spoken
assert nocross == 5                  # forget case two
assert total == 34                   # ignore the mirror rule
assert 5 + 5 == 10                   # count left five and right five again
assert len(tilings(5)) == 8 and 5 + 8 == 13   # left side taken as five columns in case two

# variant: 2 x 12 board
vt, vs, vn, vc = analyse(12)
print("2x12:", vt, "tilings,", vs, "mirror,", vn, "no-cross,", vc, "cross")
assert vn == len(tilings(6)) == 13 and vc == len(tilings(5)) == 8 and vs == 21
assert 13 + 8 == 21
# bonus line: only 8 of 34 are mirrors
print("all checks passed")
