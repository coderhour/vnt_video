"""Verify 2026-12-28-three-digit-repeat-below-200 (amc_practice_amc10_number_theory_template:c2-012).

Q: for how many positive integers n < 200 does 1/n have a (shortest) repeating block of exactly 3 digits?
Choices 3, 7, 9, 11, 13; bank correct_index 2 -> 9.  Variant: n < 1000, block of exactly 4 digits -> 8.
"""
import json
import re
from fractions import Fraction
from pathlib import Path

CHOICES, CORRECT_INDEX = [3, 7, 9, 11, 13], 2


def clock(n):
    """Long-division remainders of 1/n, up to and including the first repeat (or 0)."""
    rs = [1 % n]
    while rs[-1] and rs[-1] not in rs[:-1]:
        rs.append(rs[-1] * 10 % n)
    return rs


def period(n):
    rs = clock(n)
    return 0 if rs[-1] == 0 else len(rs) - 1 - rs.index(rs[-1])


def digits(n, count):
    return str(10 ** count // n).zfill(count)


def period_from_digits(n):
    """Independent check: smallest p for which the digits after the start-up part are p-periodic."""
    tail = digits(n, 2500)[20:]
    if set(tail) == {"0"}:
        return 0
    return next(p for p in range(1, 1200) if tail[p:] == tail[:-p])


def core(n):
    for p in (2, 5):
        while n % p == 0:
            n //= p
    return n


per = {n: period(n) for n in range(1, 1000)}
assert all(per[n] == period_from_digits(n) == per[core(n)] for n in per)      # 2s and 5s never matter
assert all(per[n] == next(k for k in range(1, 1000) if (10 ** k - 1) % n == 0)  # recap: fewest nines
           for n in per if core(n) == n and n > 1)

# ---- main question ----
hits = [n for n in range(1, 200) if per[n] == 3]
assert hits == [27, 37, 54, 74, 108, 111, 135, 148, 185]
assert len(hits) == 9 == CHOICES[CORRECT_INDEX]

# decimals said or shown
assert digits(27, 6) == "037037" and digits(37, 6) == "027027" and digits(111, 6) == "009009"
assert digits(3, 3) == "333" and per[3] == 1
assert digits(74, 7) == "0135135" and Fraction(1, 74) == Fraction(1, 37) / 2
assert 10 * Fraction(1, 74) == Fraction(5, 37) == Fraction(135, 999)
assert 1000 * Fraction(1, 37) - Fraction(1, 37) == 27                         # shift one block, subtract

# Solution 1
assert 999 == 27 * 37 and 27 == 3 * 3 * 3 and all(37 % k for k in range(2, 37)) and 3 * 37 == 111
divs = [d for d in range(1, 200) if 999 % d == 0]
assert divs == [1, 3, 9, 27, 37, 111] and [d for d in range(200, 1000) if 999 % d == 0] == [333, 999]
assert [d for d in divs if 9 % d == 0] == [1, 3, 9]
cores = [d for d in divs if 9 % d]
assert cores == [27, 37, 111] and all(per[c] == 3 for c in cores)
assert [c * int(digits(c, 3)) for c in cores] == [999] * 3
fam = {c: [n for n in range(1, 200) if core(n) == c] for c in cores}
assert fam == {27: [27, 54, 108, 135], 37: [37, 74, 148, 185], 111: [111]}
assert 8 * 27 == 216 and 2 * 111 == 222 and 4 + 4 + 1 == 9

# Solution 2
assert clock(37) == [1, 10, 26, 1] and 100 % 37 == 26 and 260 % 37 == 1
assert clock(27) == [1, 10, 19, 1] and clock(111) == [1, 10, 100, 1] and clock(9) == [1, 1]

# ---- traps ----
assert len(cores) == 3                                                       # A
assert [n for n in hits if n % 5 == 0] == [135, 185] and 9 - 2 == 7          # B
to_300 = [n for n in range(1, 301) if per[n] == 3]
assert [n for n in to_300 if n >= 200] == [216, 222, 270, 296]
assert len([n for n in to_300 if n <= 222]) == 11 and len(to_300) == 13      # D, E

# ---- variant ----
v = [n for n in range(1, 1000) if per[n] == 4]
assert v == [101, 202, 303, 404, 505, 606, 808, 909] and len(v) == 8 == 5 + 2 + 1
assert 9999 == 99 * 101 and all(101 % k for k in range(2, 101)) and digits(101, 8) == "00990099"
vd = [d for d in range(1, 1000) if 9999 % d == 0]
assert [d for d in vd if 99 % d == 0] == [1, 3, 9, 11, 33, 99]
assert [d for d in vd if 99 % d] == [101, 303, 909] and 11 * 101 == 1111
assert {c: [n for n in v if core(n) == c] for c in (101, 303, 909)} == \
    {101: [101, 202, 404, 505, 808], 303: [303, 606], 909: [909]}

# ---- script shape: limits, and no number left over from the six-digit parent ----
nar = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [t for s in nar["scenes"] for t in s["lines"]]
assert len(lines) <= 58, len(lines)
assert set(nar["captions"]) <= set(lines)
assert not re.search(r"\b(six digits|fifty,|fourteen|twenty-one|thirty-nine|one thousand one)\b", " ".join(lines))

print(f"verify: all checks pass. answer 9 (choice C), variant 8, {len(lines)} lines")
