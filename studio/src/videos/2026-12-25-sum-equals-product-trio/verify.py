"""Checks for amc_practice_amc10_algebra_template:c6-135 (answer 9, choice C) and the variant (18)."""
import json
import random
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")

# main question: x + y + z = xyz forces z = (x + y)/(xy - 1) with xy > 1; dense grid search
best = (1e9,)
for i in range(1, 1200):
    for j in range(i, 1200):
        x, y = i / 200, j / 200
        if x * y > 1:
            z = (x + y) / (x * y - 1)
            best = min(best, (x * y + z * (x + y), x, y, z))
assert 9 <= best[0] < 9.001 and all(abs(v - sqrt(3)) < 0.02 for v in best[1:]), best
r = sqrt(3)
assert isclose(3 * r, r**3) and isclose(3 * r * r, 9)

# variant: 2(xy + yz + zx) = xyz forces z = 2xy/(xy - 2x - 2y); 6, 6, 6 lies on the grid
vbest = (1e9,)
for i in range(1, 1000):
    for j in range(i, 1000):
        x, y = i / 20, j / 20
        d = x * y - 2 * x - 2 * y
        if d > 1e-9:
            z = 2 * x * y / d
            vbest = min(vbest, (x + y + z, x, y, z))
assert isclose(vbest[0], 18) and all(isclose(v, 6) for v in vbest[1:]), vbest
assert 2 * 3 * 36 == 2 * 108 == 216 == 6**3 and F(3, 6) == F(1, 2)

# exact identities behind every step
rng = random.Random(1)
for _ in range(500):
    x, y = (F(rng.randint(1, 60), rng.randint(1, 20)) for _ in range(2))
    p, q, s = (F(rng.randint(-60, 60), rng.randint(1, 20)) for _ in range(3))
    squares, pairs = p * p + q * q + s * s, p * q + q * s + s * p
    assert ((p - q) ** 2 + (q - s) ** 2 + (s - p) ** 2) / 2 == squares - pairs >= 0
    assert squares + 2 * pairs == (p + q + s) ** 2 >= 3 * pairs
    if x * y <= 1:
        continue
    z = (x + y) / (x * y - 1)
    T, P = x + y + z, x * y + y * z + z * x
    assert T == x * y * z
    a, b, c = y * z, z * x, x * y
    assert 1 / a + 1 / b + 1 / c == 1
    tiles = [[m / n for n in (a, b, c)] for m in (a, b, c)]
    assert sum(map(sum, tiles)) == a + b + c == P >= 9
    assert all(tiles[i][i] == 1 for i in range(3))
    assert all(tiles[i][j] + tiles[j][i] >= 2 for i in range(3) for j in range(i))
    assert (x * y) * (y * z) == y * T and (y * z) * (z * x) == z * T and (z * x) * (x * y) == x * T
    assert T * T >= 3 * P and P * P >= 3 * T * T

# numbers on screen: hook trio, brief's trap cards
assert 1 + 2 + 3 == 1 * 2 * 3 == 6 and 1 * 2 + 2 * 3 + 3 * 1 == 11
assert 1 + 1 + 1 != 1 and 2 + 2 + 2 != 2 * 2 * 2 and 3 * (2 * 2) == 12
assert isclose((3 * r) ** 2, 27)

# bank key
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-135":
                return o
            o = o.values()
        elif not isinstance(o, list):
            return None
        return next((f for f in map(find, o) if f), None)

    q = find(json.loads(BANK.read_text()))
    assert "x+y+z=xyz" in q["prompt"] and q["correct_index"] == 2 and "9" in q["choices"][2]

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [line for s in n["scenes"] for line in s["lines"]]
assert len(lines) <= 60
assert set(n["captions"]) <= set(lines)
long = [n["captions"].get(line, line) for line in lines if len(n["captions"].get(line, line)) > 100]
assert not long, long
print("ok:", len(lines), "lines; answer 9 (C), variant 18")
