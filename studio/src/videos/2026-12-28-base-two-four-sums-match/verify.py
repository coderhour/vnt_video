"""Checks for 2026-12-28-base-two-four-sums-match
(amc_practice_amc10_number_theory_template:c1-842). Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def digits(n, b):
    out = []
    while n:
        out.append(n % b)
        n //= b
    return out[::-1] or [0]


def ones(n):
    return sum(digits(n, 2))


def match(n):
    return ones(n) == sum(digits(n, 4))


# --- main question: brute force ---
hits = [n for n in range(1, 1025) if match(n)]
choices = [16, 31, 32, 33, 64]
assert len(hits) == 32 and choices.index(len(hits)) == 2  # C

# asked: 932 is a non-example
assert digits(932, 4) == [3, 2, 2, 1, 0] and sum(digits(932, 4)) == 8
assert bin(932)[2:] == "1110100100" and ones(932) == 5 and not match(932)
assert [bin(932)[2:][i:i + 2] for i in range(0, 10, 2)] == ["11", "10", "10", "01", "00"]

# gap per digit 0, 0, 1, 1: never negative; match <=> all base-4 digits are 0 or 1
assert [d - ones(d) for d in range(4)] == [0, 0, 1, 1]
for n in range(1025):
    assert match(n) == (max(digits(n, 4)) <= 1)
    # solution 2: match <=> every odd spot is off (spot 10 included)
    assert match(n) == all(not (n >> k) & 1 for k in (1, 3, 5, 7, 9))

# solution 1 count
assert len(digits(1023, 2)) == 10 and len(digits(1023, 4)) == 5
assert 2 ** 5 == 32 == sum(match(n) for n in range(1024))      # patterns, zero included
assert sum(match(n) for n in range(1, 1024)) == 31
assert [4 ** k for k in range(6)] == [1, 4, 16, 64, 256, 1024]
assert digits(1024, 4) == [1, 0, 0, 0, 0, 0] and digits(1024, 2) == [1] + [0] * 10 and match(1024)

# traps
assert sum(match(n) for n in range(1, 1024)) == 31             # B: 1024 left out
assert sum(match(n) for n in range(0, 1025)) == 33             # D: zero kept
assert 2 ** 4 == 16 == sum(match(n) for n in range(4 ** 4))    # A: four base-4 digits only
assert digits(256, 4) == [1, 0, 0, 0, 0] and match(256)
assert 2 ** 6 == 64 == sum(match(n) for n in range(4 ** 6))    # E: free sixth digit, no limit
assert [n for n in hits if len(digits(n, 4)) == 6] == [1024]

# --- variant: 1 <= n <= 300 ---
v = [n for n in range(1, 301) if match(n)]
assert sum(len(digits(n, 4)) <= 4 for n in v) == 15 == 2 ** 4 - 1
five = [n for n in v if len(digits(n, 4)) == 5]
assert 300 - 256 == 44 < 64 and all(digits(n, 4)[:2] == [1, 0] for n in five)
assert len(five) == 8 == 2 ** 3 and max(five) == 277 and digits(277, 4) == [1, 0, 1, 1, 1]
assert len(v) == 23

# thumb figure: 27 = 123 in base 4 = 011011 in binary (sums 6 and 4, a non-example)
assert digits(27, 4) == [1, 2, 3] and bin(27)[2:].zfill(6) == "011011" and ones(27) == 4

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58
print(f"all checks pass: answer 32 (C), variant 23, {len(lines)} lines")
