"""Checks for amc_practice_amc10_algebra_template:c1-655 (57 pairs, choice B) and the variant (40)."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
XS = range(-50, 61)  # outside 0..a the product x(a - x) is negative, so this range is more than enough


def rows(A, B, ok):
    return [sum(ok(a, b) for b in range(1, B + 1)) for a in range(1, A + 1)]


def strict(a, b):
    return any(x * x - a * x + b < 0 for x in XS)


def tie(a, b):
    return any(x * x - a * x + b <= 0 for x in XS)


def real(a, b):  # some real x works
    return a * a > 4 * b


main = rows(10, 10, strict)
assert main == [0, 0, 1, 3, 5, 8, 10, 10, 10, 10] and sum(main) == 57
assert sum(main[2:6]) == 17 and sum(main[6:]) == 40
if BANK.exists():
    q = next(q for q in json.loads(BANK.read_text())["questions"] if q["id"] == "c1-655")
    assert q["choices"] == [f"\\({n}\\)" for n in (50, 57, 59, 62, 64)] and q["correct_index"] == 1

# Solution 1: best split
best = [max(x * (a - x) for x in XS) for a in range(1, 11)]
assert best == [(a // 2) * (a - a // 2) for a in range(1, 11)] == [0, 1, 2, 4, 6, 9, 12, 16, 20, 25]
assert [min(10, max(0, m - 1)) for m in best] == main
assert [x * (7 - x) for x in range(8)] == [0, 6, 10, 12, 12, 10, 6, 0]
assert all(x * (a - x) < 0 for a in range(1, 11) for x in XS if x < 0 or x > a)

# Solution 2: completed square, and the lowest integer point is 0 (even a) or 1/4 (odd a) above the bottom
for a in range(1, 11):
    for b in range(1, 11):
        bottom = b - F(a * a, 4)
        assert all(x * x - a * x + b == (x - F(a, 2)) ** 2 + bottom for x in XS)
        assert min(x * x - a * x + b for x in XS) - bottom == (F(1, 4) if a % 2 else 0)

# traps
assert sum(rows(10, 10, real)) == 59 and sum(rows(10, 10, tie)) == 62
grid = [(a, b) for a in range(1, 11) for b in range(1, 11)]
assert [p for p in grid if real(*p) and not strict(*p)] == [(3, 2), (5, 6)]
assert [p for p in grid if tie(*p) and not strict(*p)] == [(2, 1), (3, 2), (4, 4), (5, 6), (6, 9)]
# x^2-3x+2 = (x-1)(x-2), x^2-5x+6 = (x-2)(x-3)
assert all(x * x - 3 * x + 2 == (x - 1) * (x - 2) and x * x - 5 * x + 6 == (x - 2) * (x - 3) for x in XS)

# variant: a 1..8, b 1..12 (real-x trap 43, tie trap 46)
var = rows(8, 12, strict)
assert var == [0, 0, 1, 3, 5, 8, 11, 12] and sum(var) == 40
assert sum(rows(8, 12, real)) == 43 and sum(rows(8, 12, tie)) == 46

# figure points used in brief.md
f = lambda a, b, x: x * x - a * x + b
assert [f(4, 3, x) for x in range(5)] == [3, 0, -1, 0, 3]
assert [f(5, 5, x) for x in range(6)] == [5, 1, -1, -1, 1, 5] and f(5, 5, F(5, 2)) == F(-5, 4)
assert [f(3, 2, x) for x in range(4)] == [2, 0, 0, 2] and f(3, 2, F(3, 2)) == F(-1, 4)
assert [f(5, 6, x) for x in range(1, 5)] == [2, 0, 0, 2] and f(5, 6, F(5, 2)) == F(-1, 4)

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", sum(main), sum(var), len(lines), "lines")
