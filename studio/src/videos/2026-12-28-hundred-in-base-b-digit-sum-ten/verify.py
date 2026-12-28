"""Checks for 2026-12-28-hundred-in-base-b-digit-sum-ten (amc_practice_amc10_number_theory_template:c4-085).

Q: For how many integers b with 2 <= b <= 100 do the digits of 100, written in base b, add up to 10?
Choices 6, 7, 8, 10, 12; correct_index 1 -> 7.
"""
import json
from pathlib import Path

N, S = 100, 10


def digits(n, b):
    d = []
    while n:
        d.append(n % b)
        n //= b
    return d[::-1]


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


# --- brute force ---
good = [b for b in range(2, 101) if sum(digits(N, b)) == S]
assert good == [6, 11, 16, 19, 31, 46, 91], good
choices = [6, 7, 8, 10, 12]
assert choices.index(len(good)) == 1  # bank correct_index

# --- hook: base 16; asked: 15 is one digit in base 20 ---
assert digits(100, 16) == [6, 4] and 6 * 16 + 4 == 100
assert digits(15, 20) == [15]

# --- Solution 1, two digits exactly for 11 <= b <= 100: a(b-1) = 90 ---
assert 10 ** 2 == 100
assert all(len(digits(N, b)) == 2 for b in range(11, 101))
assert all(len(digits(N, b)) >= 3 for b in range(2, 11))
assert N - S == 90 == 2 * 3 * 3 * 5
D = divisors(90)
assert D == [1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90]
two = []
for m in [d for d in D if d >= 10]:
    a, b = 90 // m, m + 1
    c = 10 - a
    assert a * b + c == N and 1 <= a < b and 0 <= c < b and digits(N, b) == [a, c]
    two.append((m, b, a, c))
assert two == [(10, 11, 9, 1), (15, 16, 6, 4), (18, 19, 5, 5), (30, 31, 3, 7), (45, 46, 2, 8), (90, 91, 1, 9)]

# --- the rule: every place value is a multiple of b-1, plus 1 ---
for b in range(2, 101):
    assert b ** 2 - 1 == (b - 1) * (b + 1)
    for k in range(8):
        assert (b ** k - 1) % (b - 1) == 0
    assert (N - sum(digits(N, b))) % (b - 1) == 0

# --- small bases ---
assert [d for d in D if d <= 9] == [1, 2, 3, 5, 6, 9]
small = {2: ([1, 1, 0, 0, 1, 0, 0], 3), 3: ([1, 0, 2, 0, 1], 4), 4: ([1, 2, 1, 0], 4),
         6: ([2, 4, 4], 10), 7: ([2, 0, 2], 4), 10: ([1, 0, 0], 1)}
assert list(small) == [d + 1 for d in D if d <= 9]
for b, (ds, s) in small.items():
    assert digits(N, b) == ds and sum(ds) == s
assert len(two) == 6 and [b for b in good if b <= 10] == [6]

# --- Solution 2 ---
assert 2 + 4 + 8 == 14 and 248 % 9 == 14 % 9 == 5 and 248 == 27 * 9 + 5 and 14 == 9 + 5
assert all((p - 1) % 9 == 0 for p in (10, 100, 1000))
cands = [d + 1 for d in D]
assert cands == [2, 3, 4, 6, 7, 10, 11, 16, 19, 31, 46, 91] and len(cands) == 12
assert set(good) <= set(cands)
fails = [b for b in cands if b not in good]
assert fails == [2, 3, 4, 7, 10] and [sum(digits(N, b)) for b in fails] == [3, 4, 4, 4, 1]

# --- traps ---
assert len([b for b in good if b >= 11]) == 6             # A: two-digit bases only, base 6 missed
fake = [90 // a + 1 for a in D if a <= 10]                # a(b-1) = 90, a <= 10, digits never checked
assert set(fake) - set(good) == {10} and 10 * 10 + 0 == 100 and 10 + 0 == 10
assert len(good) + 1 == 8                                 # C: base ten counted as "digits" 10 and 0
assert choices[3] == S                                    # D: the digit sum itself
assert len(cands) == choices[4]                           # E: no digit-sum check

# --- variant: 2 <= b <= 50, digit sum of 50 equal to 6 ---
assert 50 - 6 == 44 == 4 * 11
assert divisors(44) == [1, 2, 4, 11, 22, 44]
v = {2: [1, 1, 0, 0, 1, 0], 3: [1, 2, 1, 2], 5: [2, 0, 0], 12: [4, 2], 23: [2, 4], 45: [1, 5]}
assert list(v) == [d + 1 for d in divisors(44)]
assert all(digits(50, b) == ds for b, ds in v.items())
assert [sum(ds) for ds in v.values()] == [3, 6, 2, 6, 6, 6]
vg = [b for b in range(2, 51) if sum(digits(50, b)) == 6]
assert vg == [3, 12, 23, 45], vg

# --- script format ---
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58, len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
assert not any(w in " ".join(lines) for w in ("thousand twenty", "thirteen", "ninety-one has"))

print("all checks pass: answer", len(good), good, "| variant", len(vg), vg, "| lines", len(lines))
