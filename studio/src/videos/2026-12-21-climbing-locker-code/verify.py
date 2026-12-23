"""Verify 2026-12-21-climbing-locker-code (amc_practice_amc8_number_theory_template:c1-790).
How many four-digit numbers have strictly increasing digits and are multiples of 3?
Choices 36, 39, 42, 45, 126; correct_index 2 -> 42. Variant: three-digit -> 30.
Every number the narration states is checked here."""
from itertools import combinations
from math import comb
import json, os

choices = [36, 39, 42, 45, 126]
correct_index = 2

# brute force over all four-digit numbers
def rising(n):
    s = str(n)
    return all(a < b for a, b in zip(s, s[1:]))

ans = sum(1 for n in range(1000, 10000) if rising(n) and n % 3 == 0)
assert ans == 42 == choices[correct_index], ans

# asked: no zero (zero would have to lead) -- every rising 4-digit number avoids 0
assert all('0' not in str(n) for n in range(1000, 10000) if rising(n))

# sol1-key: 7,2,9,4 -> only one rising order 2479; C(9,4) = 126 sets
from itertools import permutations
assert [p for p in permutations((7, 2, 9, 4)) if list(p) == sorted(p)] == [(2, 4, 7, 9)]
total = sum(1 for n in range(1000, 10000) if rising(n))
assert total == comb(9, 4) == 126

# groups by remainder
G = {r: [d for d in range(1, 10) if d % 3 == r] for r in range(3)}
assert G == {0: [3, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]}

# mixes (k0, k1, k2) = how many digits from each group; works iff k1 + 2*k2 is a multiple of 3
def count_mix(k):
    return comb(3, k[0]) * comb(3, k[1]) * comb(3, k[2])
mixes = [(a, b, 4 - a - b) for a in range(5) for b in range(5 - a)]
good = {k: count_mix(k) for k in mixes if count_mix(k) and (k[1] + 2 * k[2]) % 3 == 0}
assert good == {(2, 1, 1): 27, (1, 3, 0): 3, (1, 0, 3): 3, (0, 2, 2): 9}, good
# by-case remainder totals as spoken
assert 0 + 0 + 1 + 2 == 3                       # two from zero group + a one + a two
assert 1 + 1 == 2 and 2 + 2 == 4                # two ones / two twos fail (with two zero-group digits)
assert 1 + 1 + 1 == 3 and 2 + 2 + 2 == 6        # one zero-group digit + three ones / three twos
assert 1 + 1 + 2 == 4 and 1 + 2 + 2 == 5        # mixing fails
assert 1 + 1 + 2 + 2 == 6                       # none from zero group: two ones, two twos
assert 1 + 1 + 1 + 2 == 5 and 1 + 2 + 2 + 2 == 7  # 3+1 splits fail
# all three zero-group digits + one more: remainder 1 or 2 -> fail
assert all((3 + 6 + 9 + d) % 3 in (1, 2) for d in G[1] + G[2])
# counting as spoken
assert comb(3, 2) == 3 and 3 * 3 * 3 == 27
assert comb(3, 1) * comb(3, 3) == 3
assert comb(3, 2) * comb(3, 2) == 9
assert 27 + 3 + 3 + 9 == 42 == ans

# Solution 2: the bump d -> d+1, 9 -> 1. Every remainder goes up by one (10 leaves remainder 1).
bump = lambda d: 1 if d == 9 else d + 1
assert all(bump(d) % 3 == (d + 1) % 3 for d in range(1, 10))
sets4 = list(combinations(range(1, 10), 4))
img = {tuple(sorted(map(bump, s))) for s in sets4}
assert len(img) == 126                          # one-to-one on the 126 sets
assert all((sum(map(bump, s)) - sum(s)) % 3 == 4 % 3 == 1 for s in sets4)  # total goes up by four -> remainder up by one
by_r = [sum(1 for s in sets4 if sum(s) % 3 == r) for r in range(3)]
assert by_r == [42, 42, 42]
assert 126 // 3 == 42 and 126 % 3 == 0
# example bump spoken: 1 3 5 8 (sum 17, remainder 2) -> 2 4 6 9 (sum 21, remainder 0)
assert sum((1, 3, 5, 8)) == 17 and 17 % 3 == 2
assert tuple(sorted(map(bump, (1, 3, 5, 8)))) == (2, 4, 6, 9) and sum((2, 4, 6, 9)) == 21 and 21 % 3 == 0
# example with wrap: 2 5 7 9 -> 1 3 6 8
assert tuple(sorted(map(bump, (2, 5, 7, 9)))) == (1, 3, 6, 8)

# Traps
assert 126 == choices[4]                               # E: no test for three
assert 42 - 3 == 39 == choices[1]                      # B (bank): leave out three twos + a multiple of three
assert count_mix((1, 0, 3)) == 3
assert 42 - 3 - 3 == 36 == choices[0]                  # A: skip both one-zero-group mixes (6 sets like 1347)
assert (1, 3, 4, 7) in [tuple(sorted(s)) for s in sets4] and sum((1, 3, 4, 7)) % 3 == 0
# D: "1,4,7 adds to twelve, so any fourth digit works" -> adds {1,4,7}+{2,5,8}: 3 extra failing sets
assert 1 + 4 + 7 == 12
extra = [s for s in combinations(range(1, 10), 4) if {1, 4, 7} <= set(s) and sum(s) % 3]
assert len(extra) == 3 and all(set(s) - {1, 4, 7} <= {2, 5, 8} for s in extra)
assert 1 + 4 + 7 + 2 == 14 and 14 % 3 != 0
assert 42 + 3 == 45 == choices[3]

# Variant: three-digit rising multiples of 3
v = sum(1 for n in range(100, 1000) if rising(n) and n % 3 == 0)
assert v == 30, v
vmix = {k: comb(3, k[0]) * comb(3, k[1]) * comb(3, k[2])
        for k in [(a, b, 3 - a - b) for a in range(4) for b in range(4 - a)]
        if comb(3, k[0]) * comb(3, k[1]) * comb(3, k[2]) and (k[1] + 2 * k[2]) % 3 == 0}
assert vmix == {(3, 0, 0): 1, (0, 3, 0): 1, (0, 0, 3): 1, (1, 1, 1): 27}
assert 3 + 6 + 9 == 18 and 1 + 4 + 7 == 12 and 2 + 5 + 8 == 15
assert 0 + 1 + 2 == 3 and 3 * 3 * 3 == 27 and 27 + 3 == 30
# bump trick fails for three digits: C(9,3)=84, 84/3=28, but the bump adds three
assert comb(9, 3) == 84 and 84 // 3 == 28 and 28 != 30
assert [sum(1 for s in combinations(range(1, 10), 3) if sum(s) % 3 == r) for r in range(3)] == [30, 27, 27]

# Recap callback: the five-digit challenge in the sign-off (not spoken as a number): C(9,5)=126, bump adds 5 -> 42
assert sum(1 for s in combinations(range(1, 10), 5) if sum(s) % 3 == 0) == 42

# captions <= 95 chars
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, 'narration.json')
if os.path.exists(p):
    nj = json.load(open(p))
    lines = [l for sc in nj['scenes'] for l in sc['lines']]
    for l in lines:
        assert len(l.replace('<short pause>', '').strip()) <= 95, (len(l), l)
    print('lines:', len(lines))
print('OK: answer', ans, 'variant', v)
