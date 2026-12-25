"""Checks every number in the script of 2026-12-25-odd-factors-gap-of-four. Run: python3 verify.py"""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]


def solutions(n):
    # Complete: 4y is a gap between two factors of n, so |4y| < 2n; x solves (x+3y)^2 = 4y^2 + n.
    out = set()
    for y in range(-n, n + 1):
        d = 4 * y * y + n
        k = isqrt(d)
        if k * k == d:
            out |= {(k - 3 * y, y), (-k - 3 * y, y)}
    assert all(x * x + 6 * x * y + 5 * y * y == n for x, y in out)
    return out


def by_factors(n):
    out = set()
    for u in [d for d in range(-n, n + 1) if d and n % d == 0]:
        v = n // u
        if (v - u) % 4 == 0:
            y = (v - u) // 4
            out.add((u - y, y))
    return out


def by_box(n, r):  # plain search, no algebra
    return {(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x * x + 6 * x * y + 5 * y * y == n}


# main question
S = solutions(2025)
assert S == by_factors(2025) and len(S) == 30
assert by_box(2025, 700) == {p for p in S if max(map(abs, p)) <= 700}
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text())
qs = bank if isinstance(bank, list) else bank["questions"]
q = next(q for q in qs if q["id"] == "c4-091")
assert "x^2+6xy+5y^2=2025" in q["prompt"] and q["choices"][q["correct_index"]] == r"\(30\)"

# identities: factoring and completing the square
for x in range(-9, 10):
    for y in range(-9, 10):
        e = x * x + 6 * x * y + 5 * y * y
        assert e == (x + y) * (x + 5 * y) == (x + 3 * y) ** 2 - (2 * y) ** 2

# solution 1
assert 2025 == 3**4 * 5**2 == 45**2 == 2024 + 1 and 2024 % 4 == 0
pos = [d for d in range(1, 2026) if 2025 % d == 0]
assert len(pos) == 15 == 5 * 3
assert all((2025 // d - d) % 4 == 0 and d % 4 == (2025 // d) % 4 for d in pos)  # the hook
assert 675 - 3 == 672 == 4 * 168 and 3 - 168 == -165 and (-165, 168) in S

# solution 2
small = [d for d in pos if d < 45]
legs = [(2025 // d - d) // 2 for d in small]
hyps = [(2025 // d + d) // 2 for d in small]
assert small == [1, 3, 5, 9, 15, 25, 27]
assert legs == [1012, 336, 200, 108, 60, 28, 24]
assert hyps == [1013, 339, 205, 117, 75, 53, 51]
assert all(45**2 + a * a == h * h and a % 2 == 0 for a, h in zip(legs, hyps))
assert len([p for p in S if p[1] != 0]) == 28 and {p for p in S if p[1] == 0} == {(45, 0), (-45, 0)}
assert {(s * h - 3 * t * a // 2, t * a // 2) for a, h in zip(legs, hyps) for s in (1, -1) for t in (1, -1)} == {p for p in S if p[1]}
assert {(11, 14), (-95, 14), (95, -14), (-11, -14)} <= S  # sign example, triangle 28-45-53

# traps: B = 5*2*2, E = 30*2
assert len([p for p in S if p[0] + p[1] > 0]) == 15 and 5 * 2 * 2 == 20 and 30 * 2 == 60

# variant
V = solutions(96)
assert V == by_factors(96) == by_box(96, 200) and len(V) == 8
pairs = [(d, 96 // d) for d in range(1, 10) if 96 % d == 0]
assert pairs == [(1, 96), (2, 48), (3, 32), (4, 24), (6, 16), (8, 12)]
assert [b - a for a, b in pairs] == [95, 46, 29, 20, 10, 4]
assert V == {(-1, 5), (29, -5), (1, -5), (-29, 5), (7, 1), (13, -1), (-7, -1), (-13, 1)}

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
m = json.loads((REPO / "videos" / HERE.name / "meta.json").read_text())
assert m["title"] == n["title"] and len(m["title"]) <= 60 and "\n0:00 The question" in m["description"]
print("all checks pass: 30 (choice D), variant 8,", len(lines), "lines")
