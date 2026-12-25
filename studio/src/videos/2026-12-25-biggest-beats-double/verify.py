"""Checks every number used in narration.json / brief.md. Run from anywhere."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from pathlib import Path

rolls = list(product(range(1, 7), repeat=4))
lose = [r for r in rolls if max(r) <= 2 * min(r)]
CHOICES = [F(7, 27), F(7, 12), F(20, 27), F(5, 6), F(25, 27)]
assert len(rolls) == 1296 and len(lose) == 336
assert F(len(rolls) - len(lose), len(rolls)) == CHOICES[2] == F(960, 1296)
assert (960 // 48, 1296 // 48) == (20, 27) and 960 % 48 == 1296 % 48 == 0

# examples
assert max(2, 2, 4, 5) > 2 * 2 and (3, 3, 4, 6) in lose

# solution 1: by smallest number
by_min = Counter(min(r) for r in lose)
assert [by_min[m] for m in range(1, 7)] == [15, 65, 175, 65, 15, 1]
assert (2**4 - 1, 3**4 - 2**4, 4**4 - 3**4) == (15, 65, 175)

# solution 2: windows
W = [{1, 2}, {2, 3, 4}, {3, 4, 5, 6}]
inside = [{r for r in rolls if set(r) <= w} for w in W]
assert set.union(*inside) == set(lose)
assert [len(s) for s in inside] == [16, 81, 256] and 16 + 81 + 256 == 353
assert inside[0] & inside[1] == {(2, 2, 2, 2)} and len(inside[1] & inside[2]) == 16
assert not inside[0] & inside[2] and 353 - 1 - 16 == 336


# traps
def chance(dice, k):
    a = list(product(range(1, 7), repeat=dice))
    return F(sum(max(r) > k * min(r) for r in a), len(a))


assert 1 - chance(4, 2) == CHOICES[0] and chance(3, 2) == CHOICES[1] == F(126, 216)
assert (1 - CHOICES[3]) * 1296 == 216 < 256
assert 15 + 65 + 15 + 1 == 96 and 1 - F(96, 1296) == CHOICES[4]

# variant
assert chance(3, 3) == F(72, 216) == F(1, 3) and 27 + 125 - 8 == 144 == 216 - 72
v = {r for r in product(range(1, 7), repeat=3) if max(r) <= 3 * min(r)}
assert v == {r for r in product(range(1, 7), repeat=3) if set(r) <= {1, 2, 3} or set(r) <= {2, 3, 4, 5, 6}}

# script limits
here = Path(__file__).resolve().parent
n = json.loads((here / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 110
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "20/27" not in meta["title"] + meta["description"]
print("ok, lines:", len(lines), "title:", len(meta["title"]))
