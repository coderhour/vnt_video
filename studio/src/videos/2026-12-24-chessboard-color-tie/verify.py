"""Checks every number in narration.json / brief.md. Cell (r, c) is 1-indexed from the top left; black when r + c is odd."""
import json
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def black(r, c):
    return (r + c) % 2 == 1


def cells(r0, c0, h, w):
    return [(r, c) for r in range(r0, r0 + h) for c in range(c0, c0 + w)]


def diff(r0, c0, h, w):
    """black minus white"""
    return sum(1 if black(*x) else -1 for x in cells(r0, c0, h, w))


def brute(H, W):
    total = tied = odd = 0
    for h in range(1, H + 1):
        for w in range(1, W + 1):
            for r in range(1, H - h + 2):
                for c in range(1, W - w + 2):
                    d = diff(r, c, h, w)
                    is_odd = h % 2 == 1 and w % 2 == 1
                    assert (d == 0) == (not is_odd)
                    if is_odd:  # wins by exactly one, and the corner colour wins
                        assert d == (1 if black(r, c) else -1)
                    total, tied, odd = total + 1, tied + (d == 0), odd + is_odd
    return total, tied, odd


choices = [400, 648, 784, 896, 1296]
assert brute(8, 8) == (1296, 896, 400) and choices[3] == 896

# Solution 1
assert sum(range(1, 9)) == 36 and 36 * 36 == 1296
assert 8 + 6 + 4 + 2 == 20 and 20 * 20 == 400 and 1296 - 400 == 896
# Solution 2
assert comb(5, 2) == 10 and comb(4, 2) == 6
gaps = [(a, b) for a in range(9) for b in range(a + 1, 9)]
assert sum((b - a) % 2 == 0 for a, b in gaps) == 16 and len(gaps) == 36
assert 16 * 36 == 576 and 20 * 16 == 320 and 576 + 320 == 896
# Traps
assert 1296 / 2 == 648 and comb(8, 2) == 28 and 28**2 == 784
# Variant: 6 across, 5 tall
assert brute(5, 6) == (315, 207, 108)
assert sum(range(1, 7)) == 21 and sum(range(1, 6)) == 15 and 21 * 15 == 315
assert 6 + 4 + 2 == 12 and 5 + 3 + 1 == 9 and 12 * 9 == 108 and 315 - 108 == 207

# Figures in brief.md
assert diff(2, 3, 3, 4) == 0  # frame T (rows 2-4, columns 3-6): 6 and 6
assert diff(5, 2, 3, 3) == 1  # frame N (rows 5-7, columns 2-4): 5 black, 4 white


def check_tiling(rect, dominoes, left):
    assert sorted([x for d in dominoes for x in d] + left) == sorted(cells(*rect))
    for a, b in dominoes:
        assert abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1 and black(*a) != black(*b)


check_tiling((2, 3, 3, 4), [((r, c), (r, c + 1)) for r in (2, 3, 4) for c in (3, 5)], [])
check_tiling((5, 2, 3, 5), [((r, c), (r, c + 1)) for r in (5, 6, 7) for c in (2, 4)] + [((5, 6), (6, 6))], [(7, 6)])
assert black(7, 6) and diff(5, 2, 3, 5) == 1  # 8 black, 7 white

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 104, max(lines, key=len)
assert sum("Vantee" in l for l in lines) == 1
print("all checks pass; answer D = 896, variant 207;", len(lines), "lines, longest", max(map(len, lines)))
