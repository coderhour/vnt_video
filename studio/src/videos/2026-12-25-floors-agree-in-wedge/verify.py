"""Checks for 2026-12-25-floors-agree-in-wedge. Run from anywhere: python3 verify.py"""
import json, random
from fractions import Fraction as F
from math import floor
from pathlib import Path

H = F(1, 2)


def clip(poly, a, b, c):
    """Part of a convex polygon where a*x + b*y <= c."""
    out = []
    for p, q in zip(poly, poly[1:] + poly[:1]):
        fp, fq = a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c
        if fp <= 0:
            out.append(p)
        if fp * fq < 0:
            t = fp / (fp - fq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def area(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def wedge(poly, k):
    """Keep x/k <= y <= kx."""
    return clip(clip(poly, -k, 1, F(0)), F(1, k), -1, F(0))


def tri(cx, cy):
    return [(cx, cy), (cx + H, cy), (cx, cy + H)]


CELLS = {"BL": (F(0), F(0)), "BR": (H, F(0)), "TL": (F(0), H), "TR": (H, H)}


def pieces(k):
    return {n: wedge(tri(*c), k) for n, c in CELLS.items()}


def rule(x, y):
    return floor(2 * x + 2 * y) == floor(2 * x) + floor(2 * y)


def grid(k, n=600):
    """Independent of the triangles: test the original rules on an n x n midpoint grid (exact integers).
    x = (2i+1)/2n, y = (2j+1)/2n; spots on a boundary line count one half."""
    twice = 0
    for i in range(n):
        for j in range(n):
            a, b = 2 * i + 1, 2 * j + 1
            if a > k * b or b > k * a or (a + b) // n != a // n + b // n:
                continue
            edge = a == k * b or b == k * a
            twice += 1 if edge else 2
    return twice / 2 / n**2


p = pieces(2)
A = {n: area(q) for n, q in p.items()}
assert A == {"BL": F(1, 24), "BR": F(1, 48), "TL": F(1, 48), "TR": F(1, 8)}
assert [A[n] / F(1, 8) for n in ("BL", "BR", "TL", "TR")] == [F(1, 3), F(1, 6), F(1, 6), 1]
assert set(p["BL"]) == {(0, 0), (F(1, 6), F(1, 3)), (F(1, 3), F(1, 6))}
assert set(p["BR"]) == {(H, F(1, 4)), (H, H), (F(2, 3), F(1, 3))}
assert set(p["TL"]) == {(F(1, 4), H), (H, H), (F(1, 3), F(2, 3))}
answer = sum(A.values())
assert answer == F(5, 24) and abs(grid(2) - answer) < 0.003, grid(2)

# the floor rule is exactly "leftovers < 1", i.e. below the long side in each small square
rng = random.Random(1)
for _ in range(20000):
    x, y = F(rng.randrange(1000), 1000), F(rng.randrange(1000), 1000)
    assert rule(x, y) == ((2 * x) % 1 + (2 * y) % 1 < 1) == (x % H + y % H < H)

# solution 2 in sixths: 4 - 1 - 1 - 1/2, 2 x 3/4, 9/2 out of 36
assert [36 * A[n] for n in ("BL", "BR", "TL", "TR")] == [4 - 1 - 1 - H, F(3, 4), F(3, 4), F(9, 2)]
assert 36 * answer == F(15, 2)

# examples ($1.30 + $1.40, $0.80 + $0.60): both sit in the wedge
for x, y, ok in ((F(65, 100), F(70, 100), True), (F(40, 100), F(30, 100), False)):
    assert rule(x, y) == ok and x / 2 <= y <= 2 * x

# traps
square = [(F(0), F(0)), (F(1), F(0)), (F(1), F(1)), (F(0), F(1))]
w = area(wedge(square, 2))
floor_only = 4 * F(1, 8)
assert w == H and floor_only == H                      # each rule alone
assert w * floor_only == F(1, 4)                       # C
assert answer / w == F(5, 12) < H                      # so not independent
assert A["TR"] == F(1, 8) and w - answer == F(7, 24)   # A, D
# The bank's note for D, (1/8)(1/3+1/3+1/3+1), is 1/4, not 7/24: not used in the script.
assert F(1, 8) * (3 * F(1, 3) + 1) == F(1, 4)

# variant: x/3 <= y <= 3x
v = pieces(3)
B = {n: area(q) for n, q in v.items()}
assert B == {"BL": F(1, 16), "BR": F(1, 24), "TL": F(1, 24), "TR": F(1, 8)}
assert set(v["BL"]) == {(0, 0), (F(1, 8), F(3, 8)), (F(3, 8), F(1, 8))}
assert set(v["BR"]) == {(H, F(1, 6)), (H, H), (F(3, 4), F(1, 4))}
assert sum(B.values()) == F(13, 48) and abs(grid(3) - F(13, 48)) < 0.003, grid(3)

# bank + script
here = Path(__file__).resolve()
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-007":
                return o
            o = list(o.values())
        return next((r for r in map(find, o) if r), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(\frac{5}{24}\)" and q["correct_index"] == 1
n = json.loads((here.parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", answer, sum(B.values()), len(lines), "lines")
