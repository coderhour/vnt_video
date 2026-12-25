"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
N = 5000
sieve = [False, False] + [True] * (N * 6)
for i in range(2, int(len(sieve) ** 0.5) + 1):
    if sieve[i]:
        for j in range(i * i, len(sieve), i):
            sieve[j] = False


def pairs(c):
    """q divides cp-1 < cq, so scanning p to N and every q up to cp-1 is wide; the proof below makes it complete."""
    return [(p, q) for p in range(2, N) if sieve[p]
            for k in range(1, c) if (c * p - 1) % k == 0
            for q in [(c * p - 1) // k] if q > p and sieve[q] and (c * q - 1) % p == 0]


# Independent double loop with no use of the quotient bound.
brute = [(p, q) for p in range(2, 200) if sieve[p] for q in range(p + 1, 6 * 200)
         if sieve[q] and (6 * q - 1) % p == 0 and (6 * p - 1) % q == 0]
assert brute == pairs(6) == [(7, 41), (11, 13)]
total = sum(p + q for p, q in brute)
choices = [24, 48, 60, 72, 84]
assert total == 72 and choices[3] == total

# Solution 1: quotient k is 1 or 5, then p | k + 6
for p in range(2, 500):
    assert all((6 * p - 1) % k for k in (2, 3, 4))
    q = 6 * p - 1
    assert 6 * q - 1 == 36 * p - 7
    if (6 * p - 1) % 5 == 0:
        q = (6 * p - 1) // 5
        assert 5 * (6 * q - 1) == 36 * p - 11
assert 6 * 7 - 1 == 41 and 6 * 41 - 1 == 245 == 7 * 35
assert 6 * 11 - 1 == 65 == 5 * 13 and 6 * 13 - 1 == 77 == 7 * 11

# Solution 2: pq | 6p + 6q - 1 < 12q, so p < 12
for p, q in brute:
    assert (6 * p + 6 * q - 1) % (p * q) == 0 and p < 12
found = []
table = {2: 11, 3: 17, 5: 29, 7: 41, 11: 13}
for p, only_q in table.items():
    qs = [q for q in range(p + 1, 6 * p) if sieve[q] and (6 * p - 1) % q == 0]
    assert qs == [only_q]
    if (6 * only_q - 1) % p == 0:
        found.append((p, only_q))
assert found == brute
assert 6 * 29 - 1 == 173 and 173 % 5 == 3

# Traps
assert 11 + 13 == 24 and 7 + 41 == 48
assert 48 + 12 == 60 and 48 + 24 + 12 == 84 and 5 + 7 == 12
assert 6 * 7 - 1 == 41 and 41 % 5 != 0 and 6 * 5 - 1 == 29 and 29 % 7 != 0

# Variant: 6 -> 4
assert pairs(4) == [(5, 19)]
assert 4 * 5 - 1 == 19 and 4 * 19 - 1 == 75 == 5 * 15
assert 4 * 7 - 1 == 27 == 3 * 9 and not sieve[9]
for p in range(2, 500):
    assert (4 * p - 1) % 2 and 4 * (4 * p - 1) - 1 == 16 * p - 5
    if (4 * p - 1) % 3 == 0:
        assert 3 * (4 * ((4 * p - 1) // 3) - 1) == 16 * p - 7

# Script shape
n = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 100]
print("all checks pass:", brute, total, "| variant", pairs(4), "| lines", len(lines))
