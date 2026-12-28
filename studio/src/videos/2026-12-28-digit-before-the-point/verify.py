"""Checks every number in narration.json / brief.md for amc_practice_amc10_algebra_template:c6-108."""
import json
from math import isqrt
from pathlib import Path


def power(a, r, n):
    """(a + sqrt r)^n = p + q*sqrt r, exactly."""
    p, q = 1, 0
    for _ in range(n):
        p, q = p * a + q * r, p + q * a
    return p, q


def floor_pow(a, r, n):
    """Exact floor of (a + sqrt r)^n: q*sqrt r = sqrt(q^2 r)."""
    p, q = power(a, r, n)
    return p + isqrt(q * q * r)


# Main question
CHOICES = [1, 2, 3, 4, 9]
F = floor_pow(2, 3, 2026)
assert F % 10 == 3 and CHOICES.index(F % 10) == 2  # correct_index, choice C
assert len(str(F)) == 1159  # digits, description
assert floor_pow(2, 3, 1) == 3 and 3.7 < 2 + 3 ** 0.5 < 3.74

# Solution 1: twin sums
T = [2 * power(2, 3, n)[0] for n in range(61)]
assert T[:6] == [2, 4, 14, 52, 194, 724]
for n in range(1, 60):
    assert T[n + 1] == 4 * T[n] - T[n - 1]
    assert floor_pow(2, 3, n) == T[n] - 1
assert [t % 10 for t in T[:60]] == [2, 4, 4] * 20
assert 2026 == 3 * 675 + 1 and 3 * 675 == 2025
assert 2 * power(2, 3, 2026)[0] == F + 1
little = 2 - 3 ** 0.5
assert [round(little ** k, 3) for k in (1, 2, 3)] == [0.268, 0.072, 0.019]
assert abs((7 + 4 * 3 ** 0.5) - 13.928) < 1e-3 and floor_pow(2, 3, 2) == 13

# Solution 2
assert power(2, 3, 2) == (7, 4) and power(2, 3, 3) == (26, 15)
p, q = power(2, 3, 2025)
assert p % 5 == 1 and q % 5 == 0  # 1 + 5 * block
p, q = power(2, 3, 2026)
assert (p - 2) % 5 == 0 and (q - 1) % 5 == 0  # 2 + sqrt3 + 5 * block
assert 2 * p % 10 == 4

# Traps: D = the twin sum itself, E = chop first, A = power 2025, B = step down twice
assert (F + 1) % 10 == 4
assert [3 ** k % 10 for k in range(1, 9)] == [3, 9, 7, 1] * 2
assert 2026 == 4 * 506 + 2 and pow(3, 2026, 10) == 9 and 3 ** 2 == 9
assert 2 * power(2, 3, 2025)[0] % 10 == 2 and floor_pow(2, 3, 2025) % 10 == 1
assert (F - 1) % 10 == 2

# Variant: (5 + sqrt 24)^2027
V = [2 * power(5, 24, n)[0] for n in range(41)]
assert V[:6] == [2, 10, 98, 970, 9602, 95050]
assert all(V[n + 1] == 10 * V[n] - V[n - 1] for n in range(1, 40))
assert [v % 10 for v in V[:40]] == [2, 0, 8, 0] * 10
assert all(floor_pow(5, 24, n) == V[n] - 1 for n in range(1, 40))
assert floor_pow(5, 24, 3) == 969 and floor_pow(5, 24, 2027) % 10 == 9

# Script and package limits
here = Path(__file__).resolve().parent
data = json.loads((here / "narration.json").read_text())
lines = [l for s in data["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert set(data["captions"]) <= set(lines)
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass;", len(lines), "lines; title", len(meta["title"]), "chars")
