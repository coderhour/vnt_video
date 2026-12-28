"""Verify: how many even n <= 1000 have an odd divisor sum?  Bank answer 37 (index 3, choice D).
Also checks every number in the narration, both solutions, the trap stories and the variant (even n <= 400 -> 24).
Run: python3 verify.py (any directory)
"""
import json
import math
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
QID = "amc_practice_amc10_number_theory_template:c1-134"


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def sigma(n):
    return sum(divisors(n))


def is_sq(m):
    return math.isqrt(m) ** 2 == m


def odd_part(n):
    while n % 2 == 0:
        n //= 2
    return n


# --- answer by brute force, against the bank ---
N = 1000
good = [n for n in range(2, N + 1, 2) if sigma(n) % 2]
assert len(good) == 37 and len(range(2, N + 1, 2)) == 500
q = json.loads(subprocess.run(
    ["python3", str(ROOT / ".claude/skills/math-explainer/scripts/pick_question.py"), "--show", QID],
    capture_output=True, text=True, cwd=ROOT, check=True).stdout)
assert q["choices"] == [f"\\({c}\\)" for c in (15, 22, 31, 37, 53)] and q["correct_index"] == 3
assert "even positive integers" in q["prompt"] and "1000" in q["prompt"]

# --- hook and list 1..20 ---
assert divisors(18) == [1, 2, 3, 6, 9, 18] and sigma(18) == 39
assert divisors(20) == [1, 2, 4, 5, 10, 20] and sigma(20) == 42
small = [n for n in range(1, 21) if sigma(n) % 2]
assert small == [1, 2, 4, 8, 9, 16, 18] and len(small) == 7
assert [n for n in small if is_sq(n)] == [1, 4, 9, 16] and [n for n in small if n % 2 == 0 and is_sq(n // 2)] == [2, 8, 18]
assert [n for n in small if n % 2 == 0] == [2, 4, 8, 16, 18]

# --- solution 1: the rule and its examples ---
for n in range(1, N + 1):
    odd_ds = [d for d in divisors(n) if d % 2]
    assert odd_ds == divisors(odd_part(n))
    assert sigma(n) % 2 == len(odd_ds) % 2 == is_sq(odd_part(n))
    assert is_sq(odd_part(n)) == (is_sq(n) or (n % 2 == 0 and is_sq(n // 2)))
assert 36 == 4 * 9 and divisors(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36] and odd_part(36) == 9 and divisors(9) == [1, 3, 9] and sigma(36) == 91
assert odd_part(12) == 3 and divisors(3) == [1, 3] and sigma(12) % 2 == 0
assert 16 * 9 == 12 ** 2 and 8 * 9 == 2 * 6 ** 2 and 16 == 2 ** 4 and 8 == 2 ** 3

# --- the count ---
doubles = [2 * k * k for k in range(1, 100) if 2 * k * k <= N]
even_sq = [k * k for k in range(2, 100, 2) if k * k <= N]
assert N // 2 == 500 and 22 ** 2 == 484 <= 500 < 23 ** 2 and len(doubles) == 22 and all(d % 2 == 0 for d in doubles)
assert 30 ** 2 == 900 and 32 ** 2 == 1024 > N and len(even_sq) == 15
assert not set(doubles) & set(even_sq) and sorted(doubles + even_sq) == good and 22 + 15 == 37

# --- solution 2 ---
assert 72 == 8 * 9 and 1 + 2 + 4 + 8 == 15 and 1 + 3 + 9 == 13 and sigma(72) == 15 * 13 and 1 + 3 == 4
for k in range(12):
    assert sum(2 ** i for i in range(k + 1)) % 2 == 1
    for p in (3, 5, 7, 11, 13):
        assert (sum(p ** i for i in range(k + 1)) % 2 == 1) == (k % 2 == 0)

# --- traps ---
squares = [k * k for k in range(1, 100) if k * k <= N]
assert len(even_sq) == 15 and {2, 8, 18} <= set(doubles) - set(even_sq)       # A: no doubles
assert len(doubles) == 22 and {4, 16} <= set(even_sq) - set(doubles)          # B: no even squares
assert len(squares) == 31 and 31 ** 2 == 961                                  # C: every square, no doubles
assert len(squares) + len(doubles) == 53 == sum(sigma(n) % 2 for n in range(1, N + 1))  # E: forgot "even"
assert sum(s % 2 for s in squares) == 16 and 53 - 16 == 37

# --- variant: even n <= 400 (parent's variant: all n <= 500 -> 37) ---
v = [n for n in range(2, 401, 2) if sigma(n) % 2]
vd = [2 * k * k for k in range(1, 50) if 2 * k * k <= 400]
vs = [k * k for k in range(2, 50, 2) if k * k <= 400]
assert 14 ** 2 == 196 <= 200 < 15 ** 2 == 225 and len(vd) == 14
assert 20 ** 2 == 400 in vs and len(vs) == 10
assert sorted(vd + vs) == v and len(v) == 24 == 14 + 10

# --- script: size, and nothing left over from the parent ---
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
text = " ".join(lines).lower()
assert len(lines) <= 58
for leftover in ("two thousand", "forty-four", "seventy", "sixty", "whole numbers", "nine hundred sixty-one"):
    assert leftover not in text.replace("seventy-two", ""), leftover

print("all checks pass: answer 37 (choice D); variant even n <= 400 -> 24;", len(lines), "lines")
