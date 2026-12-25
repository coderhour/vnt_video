"""Checks for amc_practice_amc10_mock_test_template:c1-945 (answer 72, choice D) and the variant (64)."""
import json
import random
import re
import sys
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
CHOICES = [54, 60, 66, 72, 78]


def surface(a, b, c):
    return 2 * (a * b + b * c + c * a)


# main: volume 216 forces c = 216/(ab). Grid over real a, b (6, 6 is on the grid): surface >= 216, tie only at 6, 6, 6
hits = []
for i in range(1, 1500):
    for j in range(i, 1500):
        a, b = i / 20, j / 20
        s = surface(a, b, 216 / (a * b))
        assert s >= 216 - 1e-9
        if s < 216 + 1e-9:
            hits.append((a, b))
assert hits == [(6, 6)]
assert surface(6, 6, 6) == 6**3 == 216 and 4 * (6 + 6 + 6) == 72 == CHOICES[3]

# second, exact route: with c fixed, a and b are roots of t^2 - ut + v; real only if u^2 >= 4v.
# v = 216/c, u = (108 - v)/c, and c^4 (u^2 - 4v) = -864 (c - 6)^2 (c - 3/2); below c = 2, u is not positive. So c = 6.
for k in range(1, 40000):
    c = F(k, 200)
    v = 216 / c
    u = (108 - v) / c
    assert c**4 * (u * u - 4 * v) == -864 * (c - 6) ** 2 * (c - F(3, 2)) and (u > 0) == (c > 2)
    if u > 0 and u * u >= 4 * v:
        assert c == 6

# sol 1: test box, face product, closer-is-bigger, slides
assert 4 * 6 * 9 == 216 and surface(4, 6, 9) == 228 and 4 * (4 + 6 + 9) == 76
assert 108 // 3 == 36 and 216 * 216 == 36**3 == 46656
assert 40 + 32 == 72 and 40 * 32 == 1280 and 36 * 36 == 1296
rng = random.Random(1)
for _ in range(5000):
    p = F(rng.randint(1, 1070), 10)
    q = F(rng.randint(1, 1079 - int(p * 10)), 10)
    f = sorted([p, q, 108 - p - q])
    if f == [36] * 3:
        continue
    product, slides = f[0] * f[1] * f[2], 0
    while f != [36] * 3:
        assert f[0] < 36 < f[2]
        d = min(36 - f[0], f[2] - 36)
        f = sorted([f[0] + d, f[1], f[2] - d])
        assert sum(f) == 108 and f[0] * f[1] * f[2] > product
        product, slides = f[0] * f[1] * f[2], slides + 1
    assert slides <= 2 and product == 36**3
# the demo slide on screen
assert 60 + 28 + 20 == 108 and 60 * 28 * 20 == 33600
assert 44 + 28 + 36 == 108 and 44 * 28 * 36 == 44352 and 44 + 28 == 72
assert 33600 < 44352 < 46656

# sol 2: the rule and both uses
for _ in range(3000):
    p, q, r = (F(rng.randint(-60, 60), rng.randint(1, 9)) for _ in range(3))
    squares, pairs = p * p + q * q + r * r, p * q + q * r + r * p
    assert (p - q) ** 2 + (q - r) ** 2 + (r - p) ** 2 == 2 * squares - 2 * pairs >= 0
    assert squares + 2 * pairs == (p + q + r) ** 2 >= 3 * pairs
    assert ((p + q + r) ** 2 == 3 * pairs) == (p == q == r)
    assert (p * q) * (q * r) + (q * r) * (r * p) + (r * p) * (p * q) == p * q * r * (p + q + r)
assert 3 * 108 == 324 == 18**2
assert F(3 * 216, 108) == 6 and F(108, 6) == 18

# traps
assert 3 * 18 == 54 and 12 * 5 == 60 and 5**3 == 125
assert F(66, 4) == F(33, 2) < 18 < F(39, 2) == F(78, 4)

# variant: edges total 48, surface 96 -> sum 12, pair total 48; only 4, 4, 4
assert 48 // 4 == 12 and 96 // 2 == 48 and 12**2 == 144 == 3 * 48
vhits = [(i, j) for i in range(1, 240) for j in range(1, 240 - i)
         if i * j + (i + j) * (240 - i - j) == 48 * 400]  # twentieths
assert vhits == [(80, 80)] and 4**3 == 64

# bank key
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-945":
            return o
        o = o.values()
    elif not isinstance(o, list):
        return None
    return next((f for f in map(find, o) if f), None)


if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert "surface area" in q["prompt"] and q["correct_index"] == 3
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == CHOICES

# script limits, with the captions as tts.py will write them
n = json.loads((HERE / "narration.json").read_text())
lines = [line for s in n["scenes"] for line in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
long = [c for c in (n["captions"].get(line, line) for line in lines) if len(c) > 105]
assert not long, long
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["question_id"].endswith(":c1-945")
print("ok:", len(lines), "lines; answer 72 (D), variant 64")
