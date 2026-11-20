"""Verify 2026-11-19-powers-of-2-lead-1 (amc_practice_amc8_arithmetic_template:c1-644).

How many of 2^1, 2^2, ..., 2^30 have 1 as their first digit?
Brute force, plus every number the narration says (hook, solutions, traps, variant, recap rule).
"""
import json
import pathlib
from collections import Counter

BANK = pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json")
CHOICES = [7, 8, 9, 10, 11]


def bank_question():
    data = json.loads(BANK.read_text())
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    for q in qs:
        if q.get("id") == "c1-644":
            return q
    raise SystemExit("question c1-644 not found")


def first(n):
    return int(str(n)[0])


def digits(n):
    return len(str(n))


def lead1(N):
    return [k for k in range(1, N + 1) if first(2 ** k) == 1]


# --- answer ---------------------------------------------------------------
q = bank_question()
ans = len(lead1(30))
assert ans == 9
assert CHOICES[q["correct_index"]] == ans, (q["correct_index"], ans)
assert [f"\\({c}\\)" for c in CHOICES] == q["choices"]
print("answer:", ans, "choice", "ABCDE"[q["correct_index"]])

# --- hook: more of the 30 start with 1 than with any other digit -----------
cnt = Counter(first(2 ** k) for k in range(1, 31))
assert cnt[1] == 9 and cnt[2] == 6
assert all(cnt[d] <= 3 for d in range(3, 10))
assert cnt[1] > max(cnt[d] for d in range(2, 10))
print("leading digits:", dict(sorted(cnt.items())))

# --- asked: 16 = 2^4 starts with 1, 32 = 2^5 starts with 3 ----------------
assert 2 ** 4 == 16 and 2 ** 5 == 32 and first(32) == 3

# --- solution 1: rows by digit count, circles -----------------------------
rows = {}
for k in range(1, 31):
    rows.setdefault(digits(2 ** k), []).append(2 ** k)
assert rows[1] == [2, 4, 8] and rows[2] == [16, 32, 64] and rows[3] == [128, 256, 512]
assert rows[4][0] == 1024 and rows[4][-1] == 8192
assert sorted(rows) == list(range(1, 11)) and rows[10] == [1073741824]
for d, r in sorted(rows.items()):
    print(f"{d:2d} digits:", r)
assert lead1(30)[:3] == [4, 7, 10] and [2 ** k for k in lead1(30)[:3]] == [16, 128, 1024]
assert lead1(30)[3:] == [14, 17, 20, 24, 27, 30]
assert 3 + 6 == 9

# --- solution 2: exactly one circle per row (rows 2+), the row's first -----
for d, r in rows.items():
    ones = [x for x in r if first(x) == 1]
    if d == 1:
        assert ones == []
    else:
        assert ones == [r[0]], (d, r)
# the argument, for every power up to 2^300 (not just this list)
for k in range(1, 300):
    a, b = 2 ** k, 2 ** (k + 1)
    assert digits(b) - digits(a) in (0, 1)          # doubling never skips a row
    if digits(b) > digits(a):                       # b is the first of its row
        assert a < 10 ** digits(a) and b < 2 * 10 ** digits(a) and first(b) == 1
    else:
        assert first(b) != 1                        # later members start with 2+
assert 512 < 1000 and 1024 < 2000 and 2048 >= 2000
assert 8 < 10 and 16 < 20
assert 2 ** 10 == 1024 and 1024 ** 3 == 2 ** 30 == 1_073_741_824 and digits(2 ** 30) == 10
assert 10 - 2 + 1 == 9

# --- traps ------------------------------------------------------------------
# A 7: double only the first digit: 2, 4, 8, (16 ->) 1, 2, 4, 8, 1, ...
d, fake = 1, []
for k in range(1, 31):
    d = first(2 * d)
    fake.append(d)
assert fake[:8] == [2, 4, 8, 1, 2, 4, 8, 1]
fake_ones = [k for k, x in enumerate(fake, 1) if x == 1]
assert fake_ones == [4, 8, 12, 16, 20, 24, 28] and len(fake_ones) == 7 == CHOICES[0]
assert first(2 ** 5) == 3  # but 32 starts with 3, not 2
# B 8: ten digits minus two digits
assert 10 - 2 == 8 == CHOICES[1]
# D 10: a circle in every row, one-digit row too (rows 1..10)
assert len(range(1, 11)) == 10 == CHOICES[3]
# E 11: also giving 2^30 eleven digits (rows 1..11)
assert len(range(1, 12)) == 11 == CHOICES[4]
assert ans not in (7, 8, 10, 11)

# --- variant: 2^1 .. 2^35 -----------------------------------------------------
v = 2 ** 35
assert v == 2 ** 30 * 32 == 34_359_738_368 and digits(v) == 11
assert 2 ** 34 == 17_179_869_184 and first(2 ** 34) == 1 and digits(2 ** 34) == 11
assert 2 ** 33 < 10 ** 10                     # so 2^34 is the first 11-digit power
assert len(lead1(35)) == 10 == 11 - 2 + 1
print("variant (2^1..2^35):", len(lead1(35)))

# --- recap rule: from 2^1 to 2^n, count = digits of 2^n, minus one --------
for n in range(1, 400):
    assert len(lead1(n)) == digits(2 ** n) - 1, n

print("all checks pass")
