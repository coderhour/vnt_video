"""Checks for 2026-12-21-flip-and-add-1111 (amc_practice_amc10_number_theory_template:c2-059).
Run: python3 studio/src/videos/2026-12-21-flip-and-add-1111/verify.py"""
import json

rev = lambda n: int(str(n)[::-1])

# --- brute force the question -------------------------------------------------
good = [n for n in range(1000, 10000) if n % 10 and (n + rev(n)) % 1111 == 0]
assert len(good) == 561
choices = [489, 525, 561, 615, 670]
assert choices.index(len(good)) == 2  # correct_index 2 (C)
try:
    bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json'))
    qs = bank['questions'] if isinstance(bank, dict) else bank
    q = next(q for q in qs if q['id'] == 'c2-059')
    assert q['correct_index'] == 2 and q['choices'][2] == '\\(561\\)'
except FileNotFoundError:
    pass

# --- hook and examples ---------------------------------------------------------
assert 2817 + rev(2817) == 9999 == 9 * 1111 and rev(2817) == 7182
assert 4736 + rev(4736) == 11110 == 10 * 1111 and rev(4736) == 6374
assert 1302 + rev(1302) == 3333 and rev(1302) == 2031  # middle zero is fine
assert 1001 * 9 + 110 * 9 == 9999 and 9009 + 990 == 9999

# --- key rule ------------------------------------------------------------------
for n in range(1000, 10000):
    a, b, c, d = map(int, str(n))
    if d == 0:
        continue
    p, q = a + d, b + c
    s = n + rev(n)
    assert s == 1001 * p + 110 * q == 1111 * p + 110 * (q - p)
    assert -1980 <= 110 * (q - p) <= 1980
    assert ((s % 1111 == 0) == (p == q))
    if p == q:
        assert s == 1111 * p
assert [m for m in range(-1980, 1981) if m % 1111 == 0] == [-1111, 0, 1111]
assert all((110 * k) % 10 == 0 for k in range(-18, 19)) and 1111 % 10 == 1
assert 1111 - 110 == 1001

# --- solution 1: table by common sum --------------------------------------------
P, D = range(1, 10), range(10)
outer = lambda k: sum(1 for a in P for d in P if a + d == k)
inner = lambda k: sum(1 for b in D for c in D if b + c == k)
assert (outer(5), inner(5)) == (4, 6)
for k in range(2, 10):
    assert outer(k) == k - 1 and inner(k) == k + 1
for k in range(10, 19):
    assert outer(k) == inner(k) == 19 - k
low = [outer(k) * inner(k) for k in range(2, 10)]
assert low == [3, 8, 15, 24, 35, 48, 63, 80] and sum(low) == 276
high = [outer(k) * inner(k) for k in range(10, 19)]
assert high == [81, 64, 49, 36, 25, 16, 9, 4, 1] and sum(high) == 285
assert 276 + 285 == 561

# --- solution 2: all digits 0-9, then remove end zeros ---------------------------
all4 = sum(inner(k) ** 2 for k in range(19))
assert sum(i * i for i in range(1, 11)) == 385 and sum(i * i for i in range(1, 10)) == 285
assert all4 == 670 == 385 + 285
first0 = sum(1 for b in D for c in D for d in D if d == b + c)
assert first0 == 55 == sum(range(1, 11))
last0 = sum(1 for a in D for b in D for c in D if a == b + c)
assert last0 == 55
both0 = sum(1 for b in D for c in D if b + c == 0)
assert both0 == 1
assert 670 - 55 - 55 + 1 == 561

# --- traps ---------------------------------------------------------------------
cnt = lambda A, B, C, Dd: sum(1 for a in A for b in B for c in C for d in Dd if a + d == b + c)
assert cnt(D, D, D, D) == 670                    # E: ends may be 0
assert cnt(P, D, D, D) == 615 == 670 - 55        # D: units digit may be 0
assert cnt(P, P, P, P) == 489                    # A: middle digits >= 1 too
assert cnt(P, P, D, P) == 525 == cnt(P, D, P, P) # B: zero banned in one middle spot
assert sum(low) == 276 and 276 not in choices    # only sums up to 9

# --- variant: every digit odd ------------------------------------------------------
odd = [n for n in range(1000, 10000) if all(int(ch) % 2 for ch in str(n)) and (n + rev(n)) % 1111 == 0]
assert len(odd) == 85
O = range(1, 10, 2)
oc = [sum(1 for x in O for y in O if x + y == k) for k in range(2, 19, 2)]
assert oc == [1, 2, 3, 4, 5, 4, 3, 2, 1] and sum(c * c for c in oc) == 85
print('all checks pass: answer 561 (C), variant 85')
