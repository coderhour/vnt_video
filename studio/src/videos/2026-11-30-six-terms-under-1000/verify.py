"""Checks for 2026-11-30-six-terms-under-1000 (amc_practice_amc10_mixed_template:c1-297).
How many increasing geometric sequences of six positive integers have every term <= 1000?  Answer 39 (choice C)."""
from fractions import Fraction
from math import gcd

CHOICES = [31, 35, 39, 40, 43]
CORRECT_INDEX = 2


def brute(n_terms, limit):
    """Every sequence is fixed by its first two terms a < b; keep those whose terms are all whole and <= limit."""
    out = []
    for a in range(1, limit + 1):
        for b in range(a + 1, limit + 1):
            r = Fraction(b, a)
            t, seq, ok = Fraction(a), [], True
            for _ in range(n_terms):
                if t.denominator != 1 or t > limit:
                    ok = False
                    break
                seq.append(int(t))
                t *= r
            if ok:
                out.append((tuple(seq), r))
    return out


def by_formula(n_terms, limit):
    """Ratio p/q in lowest terms, first term k*q^(n-1), last term k*p^(n-1) <= limit."""
    e = n_terms - 1
    fam = {}
    p = 2
    while p ** e <= limit:
        for q in range(1, p):
            if gcd(p, q) == 1:
                fam[Fraction(p, q)] = limit // p ** e
        p += 1
    return fam


# --- main question -------------------------------------------------------
seqs = brute(6, 1000)
assert len(seqs) == 39
assert CHOICES[CORRECT_INDEX] == 39
fam = by_formula(6, 1000)
assert fam == {Fraction(2): 31, Fraction(3): 4, Fraction(3, 2): 4}, fam
assert sum(fam.values()) == 39
from collections import Counter
assert Counter(r for _, r in seqs) == Counter(fam)  # same families, same counts
assert dict(Counter(r for _, r in seqs)) == fam

# solution 1 numbers
assert 1000 / 32 == 31.25 and 32 * 31 == 992 and 32 * 32 > 1000
assert 3 ** 5 == 243 and 1000 // 243 == 4 and [243 * k for k in range(1, 5)] == [243, 486, 729, 972]
assert 4 ** 5 == 1024 > 1000
assert ((32, 48, 72, 108, 162, 243), Fraction(3, 2)) in seqs
assert 31 + 4 == 35 and 31 + 4 + 4 == 39
# ratio 3/2: first terms 32k, k = 1..4
assert sorted(s[0] for s, r in seqs if r == Fraction(3, 2)) == [32, 64, 96, 128]
# lowest-terms argument: q^5 divides the first term for every sequence
for s, r in seqs:
    assert s[0] % r.denominator ** 5 == 0 and s[-1] % r.numerator ** 5 == 0
    assert s[-1] == (s[0] // r.denominator ** 5) * r.numerator ** 5

# solution 2: tops. Fifth powers 2..: 32, 243 only (<= 1000)
assert [p ** 5 for p in range(2, 5) if p ** 5 <= 1000] == [32, 243]
tops = Counter(s[-1] for s, _ in seqs)
assert all(t % 32 == 0 or t % 243 == 0 for t in tops)
assert sum(1 for t in tops if t % 32 == 0) == 31 and all(tops[t] == 1 for t in tops if t % 32 == 0)
assert sorted(t for t in tops if t % 243 == 0) == [243, 486, 729, 972]
assert all(tops[t] == 2 for t in tops if t % 243 == 0)
assert 32 * 243 > 1000  # no top is a multiple of both
assert 31 + 8 == 39

# traps
assert 31 == fam[Fraction(2)]                                    # A: ratio 2 only
assert 35 == fam[Fraction(2)] + fam[Fraction(3)]                 # B: misses 3/2
assert 40 == 39 + 1 and [4 ** i for i in range(6)] == [1, 4, 16, 64, 256, 1024]  # D: ratio 4 sneaking in (1024 > 1000)
assert 43 == 39 + 4 and Fraction(6, 2) == 3                      # E: 6/2 counted as a new ratio (it is 3)
assert len({s for s, _ in seqs}) == 39                            # no sequence counted twice

# --- variant: five terms, each <= 500 -> 45 ---------------------------------
v = brute(5, 500)
assert len(v) == 45
vf = by_formula(5, 500)
assert vf == {Fraction(2): 31, Fraction(3): 6, Fraction(3, 2): 6, Fraction(4): 1, Fraction(4, 3): 1}, vf
assert dict(Counter(r for _, r in v)) == vf
assert [p ** 4 for p in range(2, 6) if p ** 4 <= 500] == [16, 81, 256] and 5 ** 4 == 625
assert 500 // 16 == 31 and 500 // 81 == 6 and 500 // 256 == 1
assert ((81, 108, 144, 192, 256), Fraction(4, 3)) in v
assert ((1, 4, 16, 64, 256), Fraction(4)) in v
assert 31 + 6 + 6 + 1 + 1 == 45

print("all checks pass: 39 (C); variant 45")
