"""Verify amc_practice_amc10_counting_template:c2-035 (expected number of looping numbers of a random f on {1..4})."""
from fractions import Fraction as F
from itertools import product, permutations
from math import comb, factorial

def loopers(f, n):
    out = []
    for x in range(n):
        y = f[x]
        for _ in range(n):
            if y == x:
                out.append(x); break
            y = f[y]
    return out

def cycles(f, n):
    return len({frozenset(_cyc(f, x)) for x in loopers(f, n)})

def _cyc(f, x):
    c, y = [x], f[x]
    while y != x:
        c.append(y); y = f[y]
    return c

def brute(n):
    fs = list(product(range(n), repeat=n))
    tot = sum(len(loopers(f, n)) for f in fs)
    cyc = sum(cycles(f, n) for f in fs)
    one = sum(1 for f in fs if 0 in loopers(f, n))
    return len(fs), F(tot, len(fs)), F(cyc, len(fs)), F(one, len(fs))

choices = [F(195, 128), F(17, 8), F(71, 32), F(9, 4), F(5, 2)]
correct_index = 2

N, E, C, P1 = brute(4)
assert N == 4**4 == 256                      # "two hundred fifty-six pictures"
assert E == choices[correct_index] == F(71, 32)
assert [i for i, c in enumerate(choices) if c == E] == [2]

# Solution 1: follow number one
t = [F(1, 4), F(3, 4) * F(1, 4), F(3, 4) * F(2, 4) * F(1, 4), F(3, 4) * F(2, 4) * F(1, 4) * F(1, 4)]
assert t[1] == F(3, 16) and t[2] == F(6, 64) and t[3] == F(6, 256)
assert [x * 256 for x in t] == [64, 48, 24, 6] and 64 + 48 + 24 + 6 == 142
assert sum(t) == P1 == F(142, 256)
assert 4 * F(142, 256) == F(142, 64) == F(71, 32)
# the second number's arrow: home 1/4, itself 1/4 (stuck), new 2/4
assert F(1, 4) + F(1, 4) + F(2, 4) == 1

# Solution 2: count loops
counts = [comb(4, k) * factorial(k - 1) for k in range(1, 5)]
assert counts == [4, 6, 8, 6]
assert [comb(4, 2), comb(4, 3), factorial(2), factorial(3)] == [6, 4, 2, 6]
terms = [counts[k - 1] * F(1, 4**k) * k for k in range(1, 5)]
assert terms == [1, F(3, 4), F(3, 8), F(3, 32)]
assert [x * 32 for x in terms] == [32, 24, 12, 3] and sum(terms) == E
# brute check of number of k-loops
for k in range(1, 5):
    loops = {frozenset(zip(c, c[1:] + c[:1])) for s in permutations(range(4), k) for c in [list(s)]}
    assert len(loops) == counts[k - 1]

# Trap A: expected number of loops (bank note)
cyc_terms = [counts[k - 1] * F(1, 4**k) for k in range(1, 5)]
assert cyc_terms == [1, F(3, 8), F(1, 8), F(3, 128)]
assert sum(cyc_terms) == C == choices[0] == F(195, 128)
# Trap B: leave out the four-number loops (bank note)
assert sum(terms[:3]) == choices[1] == F(17, 8)
assert terms[3] == F(3, 32)
# Trap E (our story, "what you'd get if the last arrow HAD to go home"):
tE = t[:3] + [F(3, 4) * F(2, 4) * F(1, 4) * 1]
assert 4 * sum(tE) == choices[4] == F(5, 2)
# Choice D: 72/32, one thirty-second too many
assert choices[3] == F(72, 32) and choices[3] - E == F(1, 32)
assert E < choices[3] < choices[4] and choices[0] < choices[1] < E

# Sample figure: 1->2, 2->1, 3->3, 4->1 (0-based) : loopers 1,2,3 ; 4 never back
sample = (1, 0, 2, 0)
assert sorted(x + 1 for x in loopers(sample, 4)) == [1, 2, 3]
assert len(loopers(sample, 4)) == 3 and F(3) not in choices

# "a little more than two"
assert 2 < E < F(5, 2)

# Variant: three numbers
Nv, Ev, Cv, P1v = brute(3)
assert Nv == 27 and Ev == F(17, 9)
vt = [comb(3, k) * factorial(k - 1) * F(1, 3**k) * k for k in range(1, 4)]
assert vt == [1, F(2, 3), F(2, 9)] and [x * 9 for x in vt] == [9, 6, 2] and sum(vt) == Ev
assert Ev not in choices

print("expected loopers n=4:", E, "loops:", C, "P(one loops):", P1)
print("variant n=3:", Ev)
print("ALL CHECKS PASS")

# --- spoken numbers, as narrated ---
assert 4 * 4 * 4 * 4 == 256
assert 4 * 142 == 568 and F(568, 256) == E          # "four times 142 loopers", shared over 256 pictures
assert comb(4, 2) == 6 and comb(4, 3) == 4 and factorial(2) == 2 and comb(4, 3) * 2 == 8 and factorial(3) == 6
assert [4 * F(1, 4) * 1, 6 * F(1, 16) * 2, 8 * F(1, 64) * 3, 6 * F(1, 256) * 4] == [1, F(3, 4), F(3, 8), F(3, 32)]
assert [4 * F(1, 4), 6 * F(1, 16), 8 * F(1, 64), 6 * F(1, 256)] == [1, F(3, 8), F(1, 8), F(3, 128)]
assert 32 + 24 + 12 + 3 == 71
# trap E as spoken: last arrow "always went home" (chance 1 instead of 1/4)
assert 4 * (F(1, 4) + F(3, 16) + F(6, 64) + F(3, 4) * F(2, 4) * F(1, 4)) == F(5, 2)
# variant as spoken
assert 3 * F(1, 3) * 1 == 1 and 3 * F(1, 9) * 2 == F(2, 3) and 2 * F(1, 27) * 3 == F(2, 9)
assert comb(3, 2) == 3 and factorial(2) == 2
assert F(9 + 6 + 2, 9) == F(17, 9) == Ev
print("SPOKEN NUMBERS OK")
# --- new spoken numbers (fixer): over-256 conversions, stuck/new chances, trap D story ---
assert [F(1, 4) * 256, F(3, 16) * 256, F(6, 64) * 256, F(6, 256) * 256] == [64, 48, 24, 6]
assert 64 + 48 + 24 + 6 == 142
# second number's arrow: 1/4 home, 1/4 stuck, 2/4 new; third: 1/4 home, 2/4 stuck, 1/4 last unseen
assert F(1, 4) + F(1, 4) + F(2, 4) == 1 and F(1, 4) + F(2, 4) + F(1, 4) == 1
assert F(3, 4) * F(2, 4) * F(1, 4) * F(1, 4) == F(6, 256)
# trap D: counting 8 (not 6) four-number loops gives 9/4
assert 1 + F(3, 4) + F(3, 8) + 8 * F(1, 256) * 4 == choices[3] == F(9, 4)
assert 6 * F(1, 256) * 4 == F(3, 32) and 8 * F(1, 256) * 4 == F(1, 8)
print("FIXER NUMBERS OK")
