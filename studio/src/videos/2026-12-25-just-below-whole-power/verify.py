"""Checks every number in narration.json / brief.md for amc_practice_amc10_mock_test_template:c2-023."""
import json
from math import isqrt
from pathlib import Path


def power(a, b, r, n):
    """(a + b*sqrt r)^n = p + q*sqrt r, exactly."""
    p, q = 1, 0
    for _ in range(n):
        p, q = p * a + q * b * r, p * b + q * a
    return p, q


def floor_pow(a, r, n):
    """Exact floor of (a + sqrt r)^n: q*sqrt r = sqrt(q^2 r)."""
    p, q = power(a, 1, r, n)
    return p + isqrt(q * q * r)


# Main question
F = floor_pow(2, 3, 2024)
assert F % 10 == 3 and [1, 2, 3, 4, 5].index(F % 10) == 2  # correct_index
assert len(str(F)) == 1158  # digits, thumb strip
T = [2 * power(2, 1, 3, n)[0] for n in range(61)]
assert T[:7] == [2, 4, 14, 52, 194, 724, 2702]
for n in range(1, 60):
    assert T[n + 1] == 4 * T[n] - T[n - 1]
    assert floor_pow(2, 3, n) == T[n] - 1
assert [t % 10 for t in T[:60]] == [2, 4, 4] * 20
assert 2024 == 3 * 674 + 2 and 2022 == 3 * 674
assert 2 * power(2, 1, 3, 2024)[0] == F + 1

# Tenth power: gap to 524174 is (2 - sqrt 3)^10, about two millionths; power 1 gap about 0.268
assert T[10] == 524174
assert 1.8e-6 < (2 - 3 ** 0.5) ** 10 < 2.0e-6
assert abs((2 - 3 ** 0.5) - 0.268) < 1e-3
assert abs((7 + 4 * 3 ** 0.5) - 13.928) < 1e-3

# Solution 2
assert power(2, 1, 3, 2) == (7, 4) and power(2, 1, 3, 3) == (26, 15)
p, q = power(2, 1, 3, 2022)
assert p % 5 == 1 and q % 5 == 0  # 1 + 5 * block
p, q = power(2, 1, 3, 2024)
assert (p - 7) % 5 == 0 and (q - 4) % 5 == 0  # 7 + 4 sqrt3 + 5 * block
assert 2 * p % 10 == 14 % 10

# Traps: choice A = power 2025, choice D = the twin sum itself
assert 2 * power(2, 1, 3, 2025)[0] % 10 == 2 and floor_pow(2, 3, 2025) % 10 == 1
assert (F + 1) % 10 == 4 and (F + 2) % 10 == 5 and (F - 1) % 10 == 2

# Variant: (4 + sqrt 15)^2025
V = [2 * power(4, 1, 15, n)[0] for n in range(41)]
assert V[:5] == [2, 8, 62, 488, 3842]
assert all(V[n + 1] == 8 * V[n] - V[n - 1] for n in range(1, 40))
assert [v % 10 for v in V[:40]] == [2, 8] * 20
assert floor_pow(4, 15, 2025) % 10 == 7

# Script and package limits
here = Path(__file__).resolve().parent
scenes = json.loads((here / "narration.json").read_text())["scenes"]
n_lines = sum(len(s["lines"]) for s in scenes)
assert n_lines <= 60, n_lines
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass;", n_lines, "lines; title", len(meta["title"]), "chars")
