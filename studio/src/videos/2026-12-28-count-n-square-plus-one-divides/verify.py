"""Checks for amc_practice_amc10_mock_test_template:c4-115 (how many n > 0 with n^2+1 | n^3+2025)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
C = 2025
CHOICES = [0, 1, 2, 3, 4]

def works(n, c=C):
    return (n**3 + c) % (n * n + 1) == 0

# Brute force; for n > 2025 the leftover size n-2025 is between 0 and n^2+1, so nothing more works.
sols = [n for n in range(1, 20000) if works(n)]
assert sols == [1, 20, 2025]
assert all(0 < n - C < n * n + 1 for n in range(C + 1, 20000))
assert CHOICES.index(len(sols)) == 3  # D

# Solution 1
assert 23 - 4 * 5 == 3 and 23 % 5 == 3
assert all(n**3 + C - n * (n * n + 1) == C - n for n in range(1, 3000))
assert 2025**3 + 2025 == 2025 * (2025**2 + 1)
assert 45**2 == 2025 and (45**2 + 1, C - 45) == (2026, 1980)
assert 44**2 + 1 == 1937 and C - 44 == 1981
assert max(n for n in range(1, C) if n * n + 1 <= C - n) == 44
for n in range(1, 45):
    assert (n % 10 in (2, 3, 7, 8)) == ((n * n + 1) % 5 == 0)
    if n % 10 in (2, 3, 7, 8):
        assert (n * n + 1) % 10 in (0, 5) and (C - n) % 5 != 0
left = [n for n in range(1, 45) if n % 10 not in (2, 3, 7, 8)]
assert len(left) == 26
assert [n for n in left if (C - n) % (n * n + 1) == 0] == [1, 20]
assert (C - 1, 1 + 1, 2024 / 2) == (2024, 2, 1012)
assert (C - 20, 20**2 + 1, 2005 / 401) == (2005, 401, 5)

# Solution 2: n^2 = -1, so n^3 = -n (mod n^2+1)
for n in range(1, 500):
    m = n * n + 1
    assert (n * n + 1) % m == 0 and (n * n) % m == -1 % m
    assert n**3 % m == -n % m and (n**3 + C) % m == (C - n) % m

# Traps: A = nothing works, B = only the zero case, C = without the zero case, E = n = 0 counted too
assert all(C - n != 0 for n in sols if n != 2025)      # a nonzero leftover can still work
assert len([n for n in sols if C - n == 0]) == 1       # B
assert len([n for n in sols if C - n != 0]) == 2       # C
assert 0**2 + 1 == 1 and works(0)
assert len([n for n in range(0, 20000) if works(n)]) == 4  # E

# Variant: n^3 + 38 -> n = 4, 38: two values
V = 38
vs = [n for n in range(1, 5000) if works(n, V)]
assert vs == [4, 38] and len(vs) == 2
assert max(n for n in range(1, V) if n * n + 1 <= V - n) == 5
assert (6 * 6 + 1, V - 6) == (37, 32)
assert [(n * n + 1, V - n, (V - n) % (n * n + 1) == 0) for n in range(1, 6)] == \
    [(2, 37, False), (5, 36, False), (10, 35, False), (17, 34, True), (26, 33, False)]

# Script: size, and no leftovers from the parent (sum question, variant 21, choice E as the answer)
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58
text = " ".join(lines).lower()
for bad in ("add up", "sum", "forty-six", "forty-five.", "twenty-one", "choice e!"):
    assert bad not in text, bad
assert "three values of n. choice d!" in text

print(f"all checks pass: answer 3 (choice D), variant 2, {len(lines)} lines")
