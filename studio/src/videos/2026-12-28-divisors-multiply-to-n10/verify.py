"""Verify 2026-12-28-divisors-multiply-to-n10 (amc_practice_amc10_number_theory_template:c1-127).
Smallest n > 1 whose divisors multiply to n^10. Choices 144, 180, 240, 336, 432; correct_index 2 (240)."""
import json
from math import isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def works(n, k):
    return prod(divs(n)) == n ** k


def small_partners(n):
    return [d for d in divs(n) if d * d < n]


def splits(n, top=None):
    """Ways to write n as a product of factors > 1, biggest first."""
    if n == 1:
        return [()]
    return [(f, *rest) for f in range(min(n, top or n), 1, -1) if n % f == 0 for rest in splits(n // f, f)]


def smallest(split):
    return prod(p ** (f - 1) for p, f in zip((2, 3, 5, 7), split))


CHOICES = [144, 180, 240, 336, 432]
CORRECT_INDEX = 2

# Answer by brute force, straight from the definition
ans = next(n for n in range(2, 10**4) if works(n, 10))
assert ans == 240 == CHOICES[CORRECT_INDEX]

# intro: three of the five choices pass
assert [n for n in CHOICES if works(n, 10)] == [240, 336, 432]

# asked
assert divs(10) == [1, 2, 5, 10] and prod(divs(10)) == 100 == 10 ** 2
assert divs(1) == [1] and works(1, 10)

# Solution 1: pairs
assert divs(12) == [1, 2, 3, 4, 6, 12] and [12 // d for d in small_partners(12)] == [12, 6, 4]
assert prod(divs(12)) == 12 ** 3
for n in range(2, 2000):
    d = len(divs(n))
    assert prod(divs(n)) ** 2 == n ** d
    assert works(n, 10) == (d == 20)
    assert (d % 2 == 1) == (isqrt(n) ** 2 == n)
    if d % 2:  # a square's product lies strictly between two powers of n
        assert n ** (d // 2) < prod(divs(n)) < n ** (d // 2 + 1)
assert 12 * 12 == 144
assert small_partners(144) == [1, 2, 3, 4, 6, 8, 9] and len(divs(144)) == 15
assert prod(divs(144)) == 144 ** 7 * 12
assert small_partners(180) == [1, 2, 3, 4, 5, 6, 9, 10, 12] and len(divs(180)) == 18 and works(180, 9)
assert small_partners(240) == [1, 2, 3, 4, 5, 6, 8, 10, 12, 15] and len(divs(240)) == 20

# Solution 2: the count rule and the four splits of 20
assert 240 == 2 ** 4 * 3 * 5 and 5 * 2 * 2 == 20
assert splits(20) == [(20,), (10, 2), (5, 4), (5, 2, 2)]
assert [smallest(s) for s in splits(20)] == [524288, 1536, 432, 240]
assert 2 ** 19 > 500_000 and 2 ** 9 * 3 == 1536 and 16 * 27 == 432
assert all(len(divs(smallest(s))) == 20 for s in splits(20)[1:])
assert 3 ** 4 * 2 ** 3 == 648 > 432
assert all(len(divs(n)) != 20 for n in range(1, 240))

# Traps
assert 336 == 16 * 3 * 7 and len(divs(336)) == 20 and 336 > 240       # D: 7 used instead of 5
assert 432 == 2 ** 4 * 3 ** 3 and len(divs(432)) == 20 and 432 > 336  # E: the 5 x 4 split

# Variant: n^8 -> 16 divisors -> 120
v = next(n for n in range(2, 10**4) if works(n, 8))
assert v == 120 and len(divs(v)) == 16
assert small_partners(120) == [1, 2, 3, 4, 5, 6, 8, 10]
assert splits(16) == [(16,), (8, 2), (4, 4), (4, 2, 2), (2, 2, 2, 2)]
assert [smallest(s) for s in splits(16)] == [32768, 384, 216, 120, 210]
assert 2 ** 15 > 30_000 and v not in CHOICES

# Bank entry (skipped if the vnt repo isn't here)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-127":
                return x
            x = list(x.values())
        return next((r for y in x if (r := find(y))), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == CORRECT_INDEX and [int(c.strip("\\()")) for c in q["choices"]] == CHOICES

# Script and meta limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines) and all(len(c) <= 95 for c in n["captions"].values())
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "240" not in meta["title"]

print("answer", ans, "choice", "ABCDE"[CORRECT_INDEX], "| variant", v, "| lines", len(lines), "| all checks pass")
