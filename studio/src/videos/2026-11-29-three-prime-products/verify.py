"""verify.py for 2026-11-29-three-prime-products (amc_practice_amc8_mixed_template:c1-387).
Every number the narration states is checked here. Run: python3 verify.py"""
from itertools import combinations

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))

P = [p for p in range(2, 200) if is_prime(p)]

def factor(n):
    f, d = [], 2
    while n > 1:
        while n % d == 0:
            f.append(d); n //= d
        d += 1
    return f

def sphenic(n):
    f = factor(n)
    return len(f) == 3 and len(set(f)) == 3

def count(lo, hi):
    return [n for n in range(lo, hi + 1) if sphenic(n)]

# --- main question --------------------------------------------------------
S = count(100, 200)
assert S == [102, 105, 110, 114, 130, 138, 154, 165, 170, 174, 182, 186, 190, 195], S
assert len(S) == 14
choices = [11, 12, 13, 14, 16]
assert choices[3] == 14  # correct_index 3 = choice D

# Solution 1: group by the two smallest primes (in range: 100 <= n <= 200)
def group(a, b, lo=100, hi=200):
    return [r for r in P if r > b and lo <= a * b * r <= hi]
assert group(2, 3) == [17, 19, 23, 29, 31]
assert 6 * 13 == 78 and 6 * 17 == 102 and 6 * 37 == 222 and 6 * 31 == 186
assert group(2, 5) == [11, 13, 17, 19]
assert 10 * 7 == 70 and 10 * 11 == 110 and 10 * 23 == 230
assert group(2, 7) == [11, 13]
assert 14 * 11 == 154 and 14 * 13 == 182 and 14 * 17 == 238
assert group(2, 11) == [] and 22 * 13 == 286
assert group(3, 5) == [7, 11, 13]
assert 15 * 7 == 105 and 15 * 11 == 165 and 15 * 13 == 195 and 15 * 17 == 255
assert group(3, 7) == [] and 21 * 11 == 231
assert 5 * 7 * 11 == 385  # smallest prime 5 is already too big
assert 5 + 4 + 2 + 3 == 14
# every pair of small primes accounted for
pairs = {(a, b): group(a, b) for a, b in combinations(P[:12], 2) if group(a, b)}
assert set(pairs) == {(2, 3), (2, 5), (2, 7), (3, 5)}, pairs

# Solution 2: group by the biggest prime
def by_big(r):
    return sorted(n for n in S if max(factor(n)) == r)
assert 2 * 3 * 7 == 42 and 2 * 5 * 7 == 70 and 3 * 5 * 7 == 105
assert by_big(7) == [105]
assert 6 * 11 == 66 and by_big(11) == [110, 154, 165] and 21 * 11 == 231
assert 6 * 13 == 78 and by_big(13) == [130, 182, 195] and 21 * 13 == 273
assert by_big(17) == [102, 170] and 14 * 17 == 238
assert by_big(19) == [114, 190] and 14 * 19 == 266
assert by_big(23) == [138] and 10 * 23 == 230
assert by_big(29) == [174] and by_big(31) == [186] and 6 * 37 == 222
assert 1 + 3 + 3 + 2 + 2 + 1 + 1 + 1 == 14
assert 1 + 3 + 3 + 2 + 2 + 3 == 14  # spoken: "one plus three plus three plus two plus two plus three"
# "From seventeen up, only six and ten are small enough": 14 x 17 > 200, and 6, 10 are the only pair products < 14
assert sorted({a * b for a, b in combinations(P[:6], 2) if a * b * 17 <= 200}) == [6, 10]
assert max(max(factor(n)) for n in S) == 31

# Asked scene: repeats and 1 don't count
assert 2 * 2 * 29 == 116 and not sphenic(116)
assert 2 * 53 == 106 and not sphenic(106) and is_prime(53)  # "one times two times fifty-three" is not 3 primes
assert not is_prime(1)

# Traps (bank choice_notes for 11, 12, 16; 13 worded "what you'd get if")
assert 14 - len(group(3, 5)) == 11          # leave out 15 x 7, 15 x 11, 15 x 13
assert 14 - len(group(2, 7)) == 12          # leave out 14 x 11, 14 x 13
assert 14 + len(group(2, 7)) == 16          # count those two twice
# 13: "what you'd get if you started the biggest-prime list at eleven and missed one hundred five"
assert len([n for n in S if max(factor(n)) >= 11]) == 13 and by_big(7) == [105]
# 1 x 2 x 53 = 106: one isn't prime (and 106 = 2 x 53 has only two prime factors)
assert 1 * 2 * 53 == 106

# --- variant: 50 to 100 ----------------------------------------------------
V = count(50, 100)
assert V == [66, 70, 78], V
assert group(2, 3, 50, 100) == [11, 13] and 6 * 11 == 66 and 6 * 13 == 78
assert 6 * 7 == 42 and 6 * 17 == 102
assert group(2, 5, 50, 100) == [7] and 10 * 7 == 70
assert group(2, 7, 50, 100) == [] and 14 * 11 == 154
assert group(3, 5, 50, 100) == [] and 15 * 7 == 105 and 14 * 11 > 100 and 15 * 7 > 100
assert 5 * 7 * 11 > 100  # smallest prime 5 impossible in the variant too
assert len(V) == 3
assert 2 * 3 * 5 == 30  # hook-card example (below range)

print("all checks pass: answer 14 (choice D), variant 3")
