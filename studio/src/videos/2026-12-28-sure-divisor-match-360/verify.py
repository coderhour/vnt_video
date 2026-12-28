"""Verification for 2026-12-28-sure-divisor-match-360 (runs from any directory).

Question (amc_practice_amc10_counting_template:c1-630): fewest positive divisors of 360 you must choose to be
sure that one chosen divisor divides another. Choices 5, 6, 7, 12, 13; correct_index 2 -> 7.
Variant: the same question for 60 -> 5.
"""
import json
from itertools import combinations
from pathlib import Path


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def omega(n):  # prime factors counted with repeats
    k, p = 0, 2
    while n > 1:
        while n % p == 0:
            n //= p
            k += 1
        p += 1
    return k


def twos(n):
    return 0 if n % 2 else 1 + twos(n // 2)


def dodges(s):  # no number divides another
    return all(b % a and a % b for a, b in combinations(s, 2))


def fewest_sure(n):
    """Smallest k such that EVERY k-subset of the divisors holds a match (brute force)."""
    ds = divisors(n)
    return next(k for k in range(2, len(ds) + 1) if not any(dodges(c) for c in combinations(ds, k)))


def layers(n):
    return [[d for d in divisors(n) if omega(d) == k] for k in range(omega(n) + 1)]


# ---- answer ----
ds = divisors(360)
choices = [5, 6, 7, 12, 13]
assert fewest_sure(360) == 7 == choices[2]
assert 360 % 8 == 360 % 45 == 0 and 12 % 4 == 0      # asked: 8, 45; 4 and 12 match in two picks

# ---- solution 1: the doubling grid ----
assert 360 == 8 * 45 and 8 == 2 * 2 * 2
odd = divisors(45)
assert odd == [1, 3, 5, 9, 15, 45]
cols = {m: [m * k for k in (1, 2, 4, 8)] for m in odd}
assert cols[3] == [3, 6, 12, 24]
assert sorted(x for c in cols.values() for x in c) == ds and len(ds) == 24 == 6 * 4
for c in cols.values():
    assert all(b % a == 0 for a, b in combinations(c, 2))
team = [8, 12, 20, 18, 30, 45]
assert [twos(x) for x in team] == [3, 2, 2, 1, 1, 0]
assert [x // 2 ** twos(x) for x in team] == odd and dodges(team)
assert twos(12) > twos(30)
assert all(twos(b) >= twos(a) for a in ds for b in ds if b % a == 0)

# ---- solution 2: layers ----
L = layers(360)
assert omega(360) == 6 and 360 == 2 * 2 * 2 * 3 * 3 * 5
assert L[0] == [1] and L[1] == [2, 3, 5] and L[2] == [4, 6, 9, 10, 15]
assert L[3] == [8, 12, 18, 20, 30, 45] == sorted(team)
assert [len(x) for x in L] == [1, 3, 5, 6, 5, 3, 1]
assert L[4:] == [[24, 36, 40, 60, 90], [72, 120, 180], [360]]
assert all(dodges(x) for x in L)
assert 36 % 12 == 0 and omega(36) > omega(12) == omega(18) == 3

# ---- traps ----
stuck = [8, 9, 5, 12]                                  # A 5: stuck at four, plus one
assert dodges(stuck) and not any(dodges(stuck + [d]) for d in ds if d not in stuck)
assert len(stuck) + 1 == 5 == choices[0] and dodges(L[2])   # five picks can still dodge
assert len(team) == 6 == choices[1]                    # B 6: forgets the +1
pairs = [p for c in cols.values() for p in (c[:2], c[2:])]  # D 12: two matching pairs per column
assert sorted(x for p in pairs for x in p) == ds and all(b % a == 0 for a, b in pairs)
assert len(pairs) == 12 == choices[3] and len(pairs) + 1 == 13 == choices[4]  # E 13: sure, not the fewest

# ---- variant: 60 ----
assert fewest_sure(60) == 5
assert 60 == 4 * 15 and divisors(15) == [1, 3, 5, 15]
assert sorted(m * k for m in divisors(15) for k in (1, 2, 4)) == divisors(60)
assert omega(60) == 4 and 60 == 2 * 2 * 3 * 5
assert [len(x) for x in layers(60)] == [1, 3, 4, 3, 1]
assert layers(60)[2] == [4, 6, 10, 15] and dodges([4, 6, 10, 15])

# ---- script shape ----
lines = [t for s in json.loads(Path(__file__).with_name("narration.json").read_text())["scenes"] for t in s["lines"]]
assert len(lines) <= 58
print(f"all checks pass: 360 -> 7, variant 60 -> 5, {len(lines)} lines")
