"""verify.py for 2026-12-28-fifteen-dot-triangles (amc_practice_amc10_mixed_template:c1-939): brute force."""
import json
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path

def count(cols, rows=3):
    """-> (all groups, flat rows, flat columns, {step across: number of slanted flat lines}, triangles by row pattern)"""
    pts = [(x, y) for y in range(rows) for x in range(cols)]
    total = row = col = 0
    slant, right, tri = Counter(), Counter(), Counter()
    for t in combinations(pts, 3):  # points come sorted by row, then column
        a, b, c = t
        total += 1
        if (b[0]-a[0])*(c[1]-a[1]) != (b[1]-a[1])*(c[0]-a[0]):
            tri[tuple(sorted(Counter(p[1] for p in t).values()))] += 1
        elif a[1] == c[1]: row += 1
        elif a[0] == c[0]: col += 1
        else:
            assert [p[1] for p in t] == [0, 1, 2]              # one dot per row
            assert b[0]-a[0] == c[0]-b[0]                      # middle dot halfway
            slant[abs(b[0]-a[0])] += 1
            right[abs(b[0]-a[0])] += b[0] > a[0]
    return total, row, col, dict(slant), dict(right), dict(tri)

# main: 3 rows of 5
total, row, col, slant, right, tri = count(5)
assert total == 455 == comb(15, 3) == 15*14*13 // 6 and 3*2*1 == 6
assert 5*4 // 2 == 10 == comb(5, 3) and row == 3*10 == 30 and col == 5
assert slant == {1: 6, 2: 2} and right == {1: 3, 2: 1}         # 3 + 3 narrow, 1 + 1 wide
assert 2*2 + 1 == 5 and 2*3 + 1 == 7                           # columns needed by steps of 2 and 3
assert 30 + 5 + 6 + 2 == 43
ans = sum(tri.values())
choices = [410, 412, 414, 420, 425]
assert ans == 455 - 43 == 412 == choices[1]                    # Choice B
assert ans > 400                                               # intro
# solution 2
assert tri == {(1, 2): 300, (1, 1, 1): 112}                    # no triangle inside one row
assert 3 * comb(5, 2) * (15 - 5) == 3*10*10 == 300             # so 2 + 1 is never flat
assert 5*5*5 == 125 and 6 + 2 == 8 and 125 - 5 - 8 == 112 and 112 + 300 == 412
# traps
assert 455 - 30 == choices[4]                                  # E: rows only
assert 455 - 30 - 5 == choices[3]                              # D: slants forgotten
assert 455 - 30 - 5 - 6 == choices[2]                          # C: the two wide slants missed
assert 455 - 30 - 5 - 6 - 4 == choices[0] == ans - 2           # A: one wide slant per corner dot (4, not 2)

# variant: 3 rows of 6
total, row, col, slant, right, tri = count(6)
assert total == 816 == comb(18, 3) == 18*17*16 // 6
assert 6*5*4 // 6 == 20 == comb(6, 3) and row == 3*20 == 60 and col == 6
assert slant == {1: 8, 2: 4} and right == {1: 4, 2: 2}
assert 60 + 6 + 8 + 4 == 78 and sum(tri.values()) == 816 - 78 == 738

# script limits
n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('main 412 (B), variant 738,', len(lines), 'lines OK')
