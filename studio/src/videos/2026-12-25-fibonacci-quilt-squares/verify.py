"""Checks for 2026-12-25-fibonacci-quilt-squares (amc_practice_amc10_mock_test_template:c2-037).
Units digit of F1^2 + ... + F100^2 = units digit of F100 * F101 = 5 (choice C)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
F = [0, 1, 1]
while len(F) < 200:
    F.append(F[-1] + F[-2])
choices = [1, 3, 5, 6, 9]


def total(n):
    return sum(F[i] ** 2 for i in range(1, n + 1))


assert total(100) % 10 == 5 and choices.index(5) == 2
assert all(total(n) == F[n] * F[n + 1] for n in range(1, 190))
assert len(str(F[100])) == 21
assert F[100] / 100 / 9.4607e15 > 300  # cm -> m -> light years

# quilt coordinates of brief.md (x, y, side), y up: exact tiling, each patch on the current long side
quilt = [(0, 0, 1), (1, 0, 1), (0, 1, 2), (-3, 0, 3), (-3, -5, 5), (2, -5, 8), (-3, 3, 13)]
assert [s for *_, s in quilt] == F[1:8]
for n in range(1, 8):
    cells = [(i, j) for x, y, s in quilt[:n] for i in range(x, x + s) for j in range(y, y + s)]
    w = max(i for i, _ in cells) - min(i for i, _ in cells) + 1
    h = max(j for _, j in cells) - min(j for _, j in cells) + 1
    assert len(cells) == len(set(cells)) == w * h and sorted((w, h)) == [F[n], F[n + 1]]
    if n == 6:
        assert (w, h) == (13, 8)
assert [F[i] ** 2 for i in range(1, 7)] == [1, 1, 4, 9, 25, 64] and total(6) == 104 == 8 * 13

# Solution 1: every fifth place is a multiple of 5, every third is even
assert (F[5], F[10], F[15]) == (5, 55, 610)
assert all((F[n] % 5 == 0) == (n % 5 == 0) and (F[n] % 2 == 0) == (n % 3 == 0) for n in range(1, 199))
for n in range(5, 180, 5):  # after a multiple of 5: x, x, 2x, 3x, 5x
    x = F[n + 1]
    assert [(F[n + k] - c * x) % 5 for k, c in enumerate((1, 1, 2, 3, 5), 1)] == [0] * 5
assert F[100] % 2 == F[101] % 2 == 1

# Solution 2: the loop, 4 rows of 15
rows = ["112358314594370", "774156178538190", "998752796516730", "336954932572910"]
assert "".join(rows) == "".join(str(F[n] % 10) for n in range(1, 61))
assert all(F[n] % 10 == F[n + 60] % 10 for n in range(1, 130))
assert all(any(F[n] % 10 != F[n + p] % 10 for n in range(1, 61)) for p in range(1, 60))
assert (rows[2][9], rows[2][10]) == ("5", "1") and (F[100] % 10, F[101] % 10) == (5, 1)

# traps: A = one side only, D = 5 + 1; B and E are not multiples of 5
assert F[101] % 10 == 1 and F[100] % 10 + F[101] % 10 == 6
assert [c for c in choices if c % 5 == 0] == [5]

# variant
assert F[50] % 5 == 0 and F[51] % 2 == 0 and total(50) % 10 == 0

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 116 for l in lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("all checks pass;", len(lines), "lines; title", len(meta["title"]))
