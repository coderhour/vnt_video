"""Verify 2026-12-28-two-digit-loops-under-100 (amc_practice_amc10_number_theory_template:c1-872).

Q: for how many positive integers n < 100 does 1/n have a shortest repeating block of exactly 2 digits?
Choices 3, 5, 6, 8, 9; bank correct_index 3 -> 8.  Variant: exactly 3 digits, n < 100 -> 4.
"""
import json
from fractions import Fraction
from pathlib import Path

CHOICES, CORRECT_INDEX = [3, 5, 6, 8, 9], 3


def digits(n, count, top=1):
    """First `count` decimal digits of top/n (top < n)."""
    out, r = "", top
    for _ in range(count):
        out += str(r * 10 // n)
        r = r * 10 % n
    return out


def period(n):
    """Long division: gap between equal remainders (0 if the decimal stops)."""
    seen, r, step = {}, 1 % n, 0
    while r and r not in seen:
        seen[r] = step
        r, step = r * 10 % n, step + 1
    return step - seen[r] if r else 0


def period_from_string(n):
    """Independent: smallest shift that maps the digit tail onto itself."""
    tail = digits(n, 400)[100:] if n > 1 else "0"
    if set(tail) == {"0"}:
        return 0
    return next(p for p in range(1, 150) if tail[p:] == tail[:-p])


def core(n):
    for p in (2, 5):
        while n % p == 0:
            n //= p
    return n


N = range(1, 100)
per = {n: period(n) for n in N}
assert all(per[n] == period_from_string(n) == per[core(n)] for n in N)   # 2s and 5s never change the length

# ---- answer
hits = [n for n in N if per[n] == 2]
assert hits == [11, 22, 33, 44, 55, 66, 88, 99]
assert len(hits) == 8 == CHOICES[CORRECT_INDEX]

# ---- decimals on screen
assert digits(88, 9) == "011363636"                       # 0.011(36)
assert digits(22, 7) == "0454545" and digits(11, 6) == "090909"
assert Fraction(1, 22) == Fraction(5, 110) == Fraction(5, 11) / 10 and digits(11, 6, 5) == "454545"
assert digits(3, 4) == "3333" and per[3] == 1 and per[9] == 1
assert Fraction(1, 33) == Fraction(3, 99) and digits(33, 6) == "030303"
assert digits(77, 12) == "012987" * 2 and per[77] == 6

# ---- solution 1
assert all(Fraction(1, m) == Fraction(int(digits(m, 2)), 99) for m in (11, 33, 99))   # block / 99
divs = [d for d in range(1, 100) if 99 % d == 0]
assert 99 == 9 * 11 and divs == [1, 3, 9, 11, 33, 99]
assert [d for d in divs if 9 % d == 0] == [1, 3, 9]
assert all(per[n] == 0 for n in N if core(n) == 1) and core(2) == core(10) == 1        # 1/2, 1/10 stop
cores = [d for d in divs if 9 % d]
assert cores == [11, 33, 99]
fam = {m: [n for n in N if core(n) == m] for m in cores}
assert fam == {11: [11, 22, 44, 55, 88], 33: [33, 66], 99: [99]} and 5 + 2 + 1 == 8
assert min(n for n in range(100, 1000) if core(n) == 11) == 110
assert min(n for n in range(100, 1000) if core(n) == 33) == 132 and 99 * 2 == 198

# ---- solution 2
mult = [n for n in N if n % 11 == 0]
assert mult == [11 * k for k in range(1, 10)] and set(hits) <= set(mult)
assert {k: core(k) for k in range(1, 10)} == {1: 1, 2: 1, 3: 3, 4: 1, 5: 1, 6: 3, 7: 7, 8: 1, 9: 9}
assert [11 * k for k in range(1, 10) if 9 % core(k) == 0] == hits and 9 - 1 == 8

# ---- wrong choices
assert len(mult) == 9 == CHOICES[4]        # E: every multiple of 11
assert len(cores) == 3 == CHOICES[0]       # A: cores only
assert len(fam[11]) == 5 == CHOICES[1]     # B: stops after the core 11
assert len(divs) == 6 == CHOICES[2]        # C: all divisors of 99

# ---- variant: exactly 3 digits
v = [n for n in N if per[n] == 3]
assert v == [27, 37, 54, 74] and len(v) == 4 == 2 + 2
assert 999 == 27 * 37 and [d for d in N if 999 % d == 0] == [1, 3, 9, 27, 37]
assert all(9 % m and 99 % m for m in (27, 37))
assert [n for n in N if core(n) == 27] == [27, 54] and [n for n in N if core(n) == 37] == [37, 74]
assert digits(27, 6) == "037037" and digits(37, 6) == "027027"

# ---- recap rule: block length = fewest nines the core divides (core > 1)
for m in range(3, 1000):
    if m % 2 and m % 5:
        assert (10 ** period(m) - 1) % m == 0 and all((10 ** k - 1) % m for k in range(1, period(m)))

# ---- script shape
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in nar["scenes"]) <= 58
assert len(json.loads((Path(__file__).resolve().parents[4] / "videos" / Path(__file__).resolve().parent.name / "meta.json").read_text())["title"]) <= 60

print("verify: all checks pass. answer 8 (choice D), variant 4")
