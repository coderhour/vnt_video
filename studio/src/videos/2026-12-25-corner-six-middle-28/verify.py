"""Checks for 2026-12-25-corner-six-middle-28 (amc_practice_amc10_mock_test_template:c1-365).
Expected number of grid squares containing a random cell of a 6x6 grid. Answer 140/9 (choice C)."""
import json
from fractions import Fraction as F
from pathlib import Path

CHOICES = [F(91, 9), F(91, 6), F(140, 9), F(35, 2), F(91, 4)]


def squares(n):
    return [(r, c, k) for k in range(1, n + 1) for r in range(1, n - k + 2) for c in range(1, n - k + 2)]


def table(n):
    """Brute force: for each cell, list the squares and test containment."""
    return {(r, c): sum(a <= r < a + k and b <= c < b + k for a, b, k in squares(n))
            for r in range(1, n + 1) for c in range(1, n + 1)}


def spots(n, c):
    """Sideways spots for widths 1..n around column c."""
    return [sum(s <= c < s + k for s in range(1, n - k + 2)) for k in range(1, n + 1)]


T = table(6)
assert F(sum(T.values()), 36) == F(140, 9) == CHOICES[2] and CHOICES.count(F(140, 9)) == 1

# Solution 1: spots, products, quarter
assert spots(6, 1) == [1] * 6 and spots(6, 2) == [1, 2, 2, 2, 2, 1] and spots(6, 3) == [1, 2, 3, 3, 2, 1]
assert all([s for s in range(1, 8 - k) if s <= 2 < s + k] == [1, 2] for k in (2, 3, 4, 5))
prod = lambda r, c: [a * b for a, b in zip(spots(6, r), spots(6, c))]
assert prod(3, 3) == [1, 4, 9, 9, 4, 1] and prod(2, 2) == [1, 4, 4, 4, 4, 1] and prod(2, 3) == [1, 4, 6, 6, 4, 1]
assert all(sum(prod(r, c)) == v for (r, c), v in T.items())
Q = [[T[r, c] for c in (1, 2, 3)] for r in (1, 2, 3)]
assert Q == [[6, 10, 12], [10, 18, 22], [12, 22, 28]]
assert [sum(r) for r in Q] == [28, 50, 62] and sum(map(sum, Q)) == 140
assert all(T[r, c] == T[7 - r, c] == T[r, 7 - c] for r, c in T)


# Solution 2: chips by size
def chips(n):
    return [(sum(q[2] == k for q in squares(n)), k * k, sum(k * k for q in squares(n) if q[2] == k)) for k in range(1, n + 1)]


assert chips(6) == [(36, 1, 36), (25, 4, 100), (16, 9, 144), (9, 16, 144), (4, 25, 100), (1, 36, 36)]
assert sum(t for *_, t in chips(6)) == 560 and F(560, 36) == F(140, 9)

# Traps
assert len(squares(6)) == 91 and F(140, 8) == CHOICES[3]
assert [F(91, 9), F(91, 6), F(91, 4)] == [CHOICES[i] for i in (0, 1, 4)]

# Variant: 4x4
assert chips(4) == [(16, 1, 16), (9, 4, 36), (4, 9, 36), (1, 16, 16)]
assert F(sum(table(4).values()), 16) == F(104, 16) == F(13, 2)
# Recap homework: 5x5
assert F(sum(table(5).values()), 25) == F(259, 25)

# Bank + script
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-365" and "prompt" in o:
                return o
            o = list(o.values())
        return next((x for x in map(find, o) if x), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))["correct_index"] == 2
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
print("all checks pass;", len(lines), "lines; longest", max(map(len, lines)), [l for l in lines if len(l) > 100])
