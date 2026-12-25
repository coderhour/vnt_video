"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [11122, 11127, 11128, 11129, 11133]
KS = range(1, 2024)
fl = lambda k: 12 * k // 2024

# answer
total = sum(fl(k) for k in KS)
assert total == 11128 == CHOICES[2]

# solution 1: pairs k, 2024 - k
assert all(F(12 * k, 2024) + F(12 * (2024 - k), 2024) == 12 for k in KS)
pairs = {k: fl(k) + fl(2024 - k) for k in range(1, 1012)}
assert len(pairs) == 1011 == 2022 // 2
assert [k for k, s in pairs.items() if s == 12] == [506] and set(pairs.values()) == {11, 12}
assert [k for k in KS if 12 * k % 2024 == 0] == [506, 1012, 1518]
assert (fl(506), fl(1012), fl(1518)) == (3, 6, 9)
assert F(12, 2024) == F(3, 506) and 506 == 2 * 11 * 23
assert 1010 * 11 == 11110 and 11110 + 12 + 6 == total
# the example pair 200, 1824
assert (round(12 * 200 / 2024, 2), round(12 * 1824 / 2024, 2)) == (1.19, 10.81)
assert (fl(200), fl(1824)) == (1, 10)
# the guess: what rounding down costs
exact = sum(F(12 * k, 2024) for k in KS)
assert exact == 1011 * 12 + 6 == 12138 and exact - total == 1010 > 1000

# solution 2: layers of the staircase
starts = [next(k for k in KS if fl(k) >= v) for v in range(1, 12)]
assert starts == [169, 338, 506, 675, 844, 1012, 1181, 1350, 1518, 1687, 1856]
assert max(map(fl, KS)) == 11 and starts[-1] + 506 > 2024
assert F(2024, 12) == 168 + F(2, 3) and F(2 * 2024, 12) == 337 + F(1, 3) and F(3 * 2024, 12) == 506
assert all(starts[i + 3] == starts[i] + 506 for i in range(8))
assert all(sum(fl(k) >= v for k in KS) == 2024 - s for v, s in enumerate(starts, 1))
assert sum(starts) == 11136 and 11 * 2024 == 22264 and 22264 - 11136 == total

# traps
assert total - 6 == CHOICES[0]
assert 1011 * 11 == 11121 and 11121 + 6 == CHOICES[1]
assert 11121 + 2 + 6 == CHOICES[3]
assert 11121 + 12 == CHOICES[4]

# variant: sum of floor(15k/20), k = 1..19
g = lambda k: 15 * k // 20
assert sum(map(g, range(1, 20))) == 135 == 7 * 14 + 2 * 15 + 7
assert [k for k in range(1, 20) if 15 * k % 20 == 0] == [4, 8, 12, 16]
assert [g(k) + g(20 - k) for k in range(1, 10)] == [14, 14, 14, 15, 14, 14, 14, 15, 14]
assert F(150, 20) == F(15, 2) and g(10) == 7
assert [g(k) for k in (4, 16, 8, 12)] == [3, 12, 6, 9]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", total, "variant 135,", len(lines), "lines")
