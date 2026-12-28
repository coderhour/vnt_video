"""Verify 2026-12-28-loops-of-three-count (amc_practice_amc10_number_theory_template:c1-881).

Q: for how many positive n with no factor 2 or 5 does 1/n have a shortest repeating block of exactly 3 digits?
Choices 2, 4, 5, 6, 8; correct_index 2 -> 5. Variant: exactly 2 digits -> 3.
"""
import json
from math import gcd
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
SLUG = Path(__file__).resolve().parent.name
CHOICES, CORRECT_INDEX = [2, 4, 5, 6, 8], 2


def expansion(n):
    """Long division of 1/n: (digits before the block, block length); block 0 if the decimal ends."""
    seen, r, step = {}, 1 % n, 0
    while r and r not in seen:
        seen[r] = step
        r, step = r * 10 % n, step + 1
    return (seen[r], step - seen[r]) if r else (step, 0)


def digits(n, count):
    return str(10 ** count // n).zfill(count)


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


# ---- main: brute force by long division; beyond 999 nothing can divide 999 ----
hits = [n for n in range(1, 5001) if n % 2 and n % 5 and expansion(n) == (0, 3)]
assert hits == [27, 37, 111, 333, 999] and len(hits) == 5 == CHOICES[CORRECT_INDEX]

# intro, asked
assert expansion(7) == (0, 6) and digits(7, 12) == "142857" * 2
assert digits(6, 5) == "16666" and expansion(6) == (1, 1)
assert all((expansion(n)[0] == 0) for n in range(1, 2000) if n % 2 and n % 5)   # block starts right after the point

# Solution 1
D = divisors(999)
assert 999 == 27 * 37 and D == [1, 3, 9, 27, 37, 111, 333, 999] and len(D) == 8
for d in D[1:]:
    assert digits(d, 9) == str(999 // d).zfill(3) * 3        # 1/n repeats K
assert expansion(9) == (0, 1) and digits(9, 6) == "111111"
assert [n for n in range(1, 2000) if n % 2 and n % 5 and expansion(n)[1] == 1] == [3, 9] and divisors(9) == [1, 3, 9]
assert expansion(1) == (0, 0)
assert {expansion(d)[1] for d in D} == {0, 1, 3} and gcd(99, 999) == 9          # no two-digit blocks here
assert [digits(d, 3) for d in hits] == ["037", "027", "009", "003", "001"]

# Solution 2
assert all(1000 % d == 1 for d in D[1:]) and all(10 % d == 1 for d in (3, 9))
assert all(10 % d != 1 and 100 % d != 1 for d in hits)
assert 27 == 3 * 3 * 3 and divisors(37) == [1, 37]
out, inn = [3 ** a for a in range(4)], [37 * 3 ** a for a in range(4)]
assert out == [1, 3, 9, 27] and inn == [37, 111, 333, 999] and sorted(out + inn) == D and 4 * 2 == 8
assert all(9 % d for d in inn) and [d for d in out if 9 % d] == [27] and 4 + 1 == 5

# ---- traps ----
assert len(D) == 8                                            # E: every divisor
assert len([d for d in D if d not in (1, 9)]) == 6 and digits(3, 3) == "333"    # D: 3 kept
assert len([d for d in hits if d != 999]) == 4 and digits(999, 3) == "001"      # B: 999 forgotten
assert len([d for d in hits if d <= 37]) == 2                 # A: only 27 and 37

# ---- variant: exactly 2 digits ----
v = [n for n in range(1, 5001) if n % 2 and n % 5 and expansion(n) == (0, 2)]
assert v == [11, 33, 99] and len(v) == 3
assert divisors(99) == [1, 3, 9, 11, 33, 99] and [d for d in divisors(99) if 9 % d] == v
assert [digits(d, 2) for d in v] == ["09", "03", "01"]

# recap rule, for any n: strip 2s and 5s, the core divides 999 but not 9
for n in range(1, 5001):
    core = n
    for p in (2, 5):
        while core % p == 0:
            core //= p
    assert (expansion(n)[1] == 3) == (999 % core == 0 and 9 % core != 0)

# script and meta shape
lines = [l for s in json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58
assert len(json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())["title"]) <= 60

print(f"verify: all checks pass. answer 5 (choice C), variant 3, {len(lines)} lines")
