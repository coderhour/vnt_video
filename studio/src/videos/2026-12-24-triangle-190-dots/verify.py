"""Triangle (0,0),(n,1),(1,n) with 190 interior lattice points. Bank answer B = 20."""
import json
from fractions import Fraction as F
from pathlib import Path


def count(n):
    """(inside, edge, inside dots) by brute force with exact cross products."""
    v = [(0, 0), (n, 1), (1, n)]
    inside, edge = [], 0
    for x in range(-1, n + 2):
        for y in range(-1, n + 2):
            c = [(b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) for a, b in zip(v, v[1:] + v[:1])]
            if min(c) > 0:
                inside.append((x, y))
            elif min(c) == 0:
                edge += 1
    return len(inside), edge, inside


R = {n: count(n) for n in range(2, 61)}
choices = [19, 20, 21, 28, 38]
assert [n for n in R if R[n][0] == 190] == [20] and choices.index(20) == 1

for n, (i, b, dots) in R.items():
    # solution 1: slanted rows of 1, 2, ..., n-1 dots
    assert set(dots) == {(x, y) for x in range(1, n) for y in range(1, n) if x + y <= n}
    assert [sum(x + y == s for x, y in dots) for s in range(2, n + 1)] == list(range(1, n))
    assert i == n * (n - 1) // 2
    # solution 2: box minus three triangles, edge dots, Pick
    area = F(n * n - 1, 2)
    assert area == n * n - 2 * F(n, 2) - F((n - 1) ** 2, 2)
    assert b == n + 1 and area == i + F(b, 2) - 1

# figure used on screen (n = 6)
assert R[6][:2] == (15, 7) and F(35, 2) == 15 + F(7, 2) - 1
# traps
assert R[19][0] == 171 and sum(range(1, 20)) == 190 and R[20][1] == 21
assert R[28][0] == 378 and R[38][0] == 703 and 38 * 10 == 380 == 20 * 19
# variant: inside + edge = 67
assert [n for n in R if R[n][0] + R[n][1] == 67] == [11] and sum(range(1, 12)) == 66 and 11 * 12 == 132

here = Path(__file__).resolve().parent
nar = json.loads((here / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
print("ok: n = 20 (B), variant n = 11,", len(lines), "lines; longest", max(map(len, lines)))
