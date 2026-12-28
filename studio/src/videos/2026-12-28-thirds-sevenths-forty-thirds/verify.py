"""Verification for amc_practice_amc10_mock_test_template:c2-002.
a1 = 3, a_{n+1} = a_n^2 - a_n + 1.  Sum of 1/a_n = ?  Bank answer: index 2 = 1/2."""
import json
from fractions import Fraction as F
from pathlib import Path

def terms(a1, k):
    a = [a1]
    for _ in range(k - 1):
        a.append(a[-1] ** 2 - a[-1] + 1)
    return a

# --- the question -------------------------------------------------------
a = terms(3, 8)
assert a[:4] == [3, 7, 43, 1807]
assert 43**2 == 1849 and 1849 - 43 + 1 == 1807

# Solution 1: totals and the gap to one half
partial = [sum(F(1, t) for t in a[:k]) for k in range(1, 9)]
assert partial[:3] == [F(1, 3), F(10, 21), F(451, 903)]
assert [F(1, 2) - p for p in partial[:3]] == [F(1, 6), F(1, 42), F(1, 1806)]
for n in range(len(a) - 1):
    assert F(1, 2) - partial[n] == F(1, a[n + 1] - 1) > 0   # every total stays below 1/2
assert 0 < F(1, 2) - partial[-1] < F(1, 10**100)            # the gap goes to zero

# Solution 2: 1/n = 1/(n+1) + 1/(n(n+1)); kept bottom t, leftover bottom (t-1)t, next kept t^2-t+1
for n in range(1, 500):
    assert F(1, n) - F(1, n + 1) == F(1, n * (n + 1))
    t = n + 1
    assert (t - 1) * t == t * t - t and (t - 1) * t + 1 == t * t - t + 1
assert F(1, 2) == F(1, 3) + F(1, 6)
assert F(1, 6) == F(1, 7) + F(1, 42)
assert F(1, 42) == F(1, 43) + F(1, 1806)
# recap: each pour = leftover before - leftover after
for n in range(len(a) - 1):
    assert F(1, a[n]) == F(1, a[n] - 1) - F(1, a[n + 1] - 1)

# before the pause the pours are drawn 1.2x too tall (OFF in Composition.tsx): the level must not sit nearest the answer
level = F(12, 10) * partial[2]
assert min([F(1, 3), F(10, 21), F(1, 2), F(2, 3), F(1)], key=lambda c: abs(c - level)) != F(1, 2)

# --- the bank -----------------------------------------------------------
choices = [F(1, 3), F(10, 21), F(1, 2), F(2, 3), F(1)]
assert choices[2] == F(1, a[0] - 1) == F(1, 2)

# --- trap stories -------------------------------------------------------
assert choices[0] == partial[0]                             # A: only the first pour
assert choices[1] == partial[1]                             # B: only the first two pours
assert F(1, 2) - choices[1] == F(1, 42)                     # B: the gap still left
assert choices[3] == F(1, 3) / (1 - F(1, 2))                # D: each pour half the one before
assert F(1, 7) < F(1, 2) * F(1, 3)
assert all(F(1, y) < F(1, 2) * F(1, x) for x, y in zip(a, a[1:]))  # so the real total is smaller
assert choices[4] == 1                                      # E: a full glass
assert min(choices[3:]) > F(1, 2)                           # D and E are above every total

# --- variant: a1 = 5, same rule -> 1/4 (the parent's variant was a1 = 4) --
v = terms(5, 8)
assert v[:3] == [5, 21, 421]
assert F(1, 4) == F(1, 5) + F(1, 20) and 20 == 21 - 1
assert F(1, 20) == F(1, 21) + F(1, 420) and 420 == 421 - 1
assert 0 < F(1, 4) - sum(F(1, t) for t in v) < F(1, 10**100)
# recap rule: sum = 1/(a1 - 1)
for a1 in range(2, 12):
    assert 0 < F(1, a1 - 1) - sum(F(1, x) for x in terms(a1, 9)) < F(1, 10**30)

# --- script shape and no parent leftovers -------------------------------
d = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in d["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
text = " ".join(lines).lower()
for bad in ("thirteen", "fifty-seven", "three over four", "one over twelve", "happy solving", "first term is four"):
    assert bad not in text, bad

print(f"all checks passed: answer 1/2 (index 2, choice C); variant 1/4; {len(lines)} lines")
