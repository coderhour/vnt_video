"""Checks every number in narration.json / brief.md for c1-623 (a + b = c, numbers 1..15)."""
import json
from itertools import combinations as C
from pathlib import Path

HERE = Path(__file__).resolve().parent


def sums(s):
    t = set(s)
    return [(a, b, a + b) for a, b in C(sorted(t), 2) if a + b in t]


def longest_dodge(n):
    """Longest set in 1..n with no a + b = c (a, b, c different): grow every dodging set, one bigger number at a time."""
    best = 0

    def grow(s, blocked, start):
        nonlocal best
        best = max(best, len(s))
        for x in range(start, n + 1):
            if x not in blocked:
                grow(s + [x], blocked | {x + y for y in s}, x + 1)

    grow([], set(), 1)
    return best


# answers: brute force
assert longest_dodge(15) == 8 == max(k for k in range(1, 12) if any(not sums(s) for s in C(range(1, 16), k)))
CHOICES = [8, 9, 10, 11, 16]
assert CHOICES[1] == longest_dodge(15) + 1
assert longest_dodge(20) + 1 == 12

# dodges
assert not sums(range(8, 16)) and len(range(8, 16)) == 8 and 8 + 9 == 17
ODDS = range(1, 16, 2)
assert not sums(ODDS) and len(ODDS) == 8
assert sums((1, 2, 3)) == [(1, 2, 3)] and sums((3, 5, 8)) == [(3, 5, 8)]


# boxes: numbers below the biggest m, paired to add to m (m/2 alone)
def boxes(m):
    return sorted({tuple(sorted({x, m - x})) for x in range(1, m)})


assert boxes(15) == [(1, 14), (2, 13), (3, 12), (4, 11), (5, 10), (6, 9), (7, 8)]
assert boxes(14) == [(1, 13), (2, 12), (3, 11), (4, 10), (5, 9), (6, 8), (7,)]
assert max(len(boxes(m)) for m in range(9, 16)) == 7
# example tokens in the brief
assert (3, 12, 15) in sums([3, *range(8, 16)]) and len([3, *range(8, 16)]) == 9
assert (3, 11, 14) in sums([3, *range(7, 15)]) and len([3, *range(7, 15)]) == 9


# slide: every 9-set has a chosen number that is also a copy
def slide(s):
    lo, *rest = sorted(s)
    copies = [x - lo for x in rest]
    assert min(copies) >= 1
    hits = set(rest) & set(copies)
    return copies, hits


for s in C(range(1, 16), 9):
    _, hits = slide(s)
    assert hits and all(min(s) + h in s and h != min(s) for h in hits)
copies, hits = slide(range(7, 16))
assert copies == list(range(1, 9)) and hits == {8} and sums(range(7, 16)) == [(7, 8, 15)]
assert 8 + 8 == 16 > 15
# sol2-why picture: a real nine-number set whose 16 markers fill all 15 spots, with one double on 14
WHY = [1, 2, 4, 6, 8, 10, 12, 14, 15]
copies, hits = slide(WHY)
assert copies == [1, 3, 5, 7, 9, 11, 13, 14] and hits == {14} and (1, 14, 15) in sums(WHY)
assert set(WHY[1:]) | set(copies) == set(range(1, 16))

# traps
assert len(range(7, 16)) + 1 == 10 and len(range(6, 16)) + 1 == 11 and (6, 7, 13) in sums(range(6, 16))

# variant 1..20
assert not sums(range(11, 21)) and len(range(11, 21)) == 10
assert not sums(range(10, 21)) and len(range(10, 21)) == 11 and 10 + 11 == 21
assert (9, 10, 19) in sums(range(9, 21))
assert 11 + 11 == 22 > 20

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")
