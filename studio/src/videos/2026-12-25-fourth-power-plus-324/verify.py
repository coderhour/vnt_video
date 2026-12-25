"""Checks every number in narration.json / brief.md for n^4 + 324 (and the n^4 + 4 variant)."""
import json, re
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def lpf(m):
    """Smallest prime factor."""
    d = 2
    while d * d <= m:
        if m % d == 0:
            return d
        d += 1
    return m


def prime(m):
    return m > 1 and lpf(m) == m


f = lambda n: n**4 + 324
small = lambda n: n * n + 18 - 6 * n
big = lambda n: n * n + 18 + 6 * n

# Brute force (independent of the factoring), then the identity.
answer = sum(prime(f(n)) for n in range(1, 301))
assert answer == 0
for n in range(1, 5000):
    assert f(n) == (n * n + 18) ** 2 - (6 * n) ** 2 == small(n) * big(n)
    assert small(n) == (n - 3) ** 2 + 9 >= 9 and big(n) == (n + 3) ** 2 + 9 > small(n)
    # a polynomial identity of degree 4 that holds at > 4 points holds for all n
assert (small(3), big(3)) == (9, 45)

# Compare with the bank, when the vnt repo is there.
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-035":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == rf"\({answer}\)"

# Last digits: evens stay even; endings 1, 3, 7, 9 give an output ending in 5; ending 5 gives 9.
for n in range(1, 2000):
    if n % 2 == 0:
        assert f(n) % 2 == 0 and f(n) > 2
    elif n % 10 != 5:
        assert n**4 % 10 == 1 and f(n) % 10 == 5 and f(n) > 5
    else:
        assert f(n) % 10 == 9
assert [k**4 for k in (1, 3, 7, 9)] == [1, 81, 2401, 6561]
assert 5**4 == 625 and f(5) == 949 == 13 * 73 and lpf(949) == 13
assert 5**2 + 18 == 43 and 6 * 5 == 30 and (small(5), big(5)) == (13, 73)
assert 18**2 == 324

# Solution 2 table.
assert [(n, f(n), small(n), big(n)) for n in range(1, 6)] == [
    (1, 325, 13, 25), (2, 340, 10, 34), (3, 405, 9, 45), (4, 580, 10, 58), (5, 949, 13, 73)]
assert [small(n) - 9 for n in range(1, 6)] == [4, 1, 0, 1, 4]
assert [big(n) - 9 for n in range(1, 6)] == [16, 25, 36, 49, 64]

# Traps: the first four outputs with no factor 2, 3 or 5 come from n = 5, 25, 35, 55.
assert [n for n in range(1, 60) if all(f(n) % p for p in (2, 3, 5))] == [5, 25, 35, 55]
assert f(25) == 390949 == 493 * 793 and (small(25), big(25)) == (493, 793)
assert f(35) == 1500949 and lpf(f(35)) == 1033 == small(35)
assert f(55) == 9150949 and lpf(f(55)) == 2713 == small(55)

# Variant n^4 + 4.
assert [n for n in range(1, 301) if prime(n**4 + 4)] == [1]
for n in range(1, 5000):
    lo, hi = n * n + 2 - 2 * n, n * n + 2 + 2 * n
    assert n**4 + 4 == (n * n + 2) ** 2 - (2 * n) ** 2 == lo * hi and lo == (n - 1) ** 2 + 1
    assert lo == 1 if n == 1 else lo >= 2
assert 1**4 + 4 == 1 * 5

# Area figure, drawn with n = 10: square 118, notch 60, rectangle 178 x 58.
a, b = 10**2 + 18, 6 * 10
assert (a, b, a - b, a + b) == (118, 60, 58, 178) and a * a - b * b == 178 * 58 == f(10)

# Script limits.
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(k in lines for k in nar.get("captions", {}))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
assert meta["question_id"] == "amc_practice_amc10_mixed_template:c1-035"
print(f"ok: answer {answer}, variant 1, {len(lines)} lines")
