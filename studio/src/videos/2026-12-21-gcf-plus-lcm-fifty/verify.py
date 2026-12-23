"""Verify amc_practice_amc8_number_theory_template:c1-422: pairs a<b with gcd + lcm = 50."""
import json
from math import gcd

def lcm(a, b): return a * b // gcd(a, b)

def pairs(N, strict=True):
    return [(a, b) for a in range(1, N) for b in range(a if not strict else a + 1, N)
            if gcd(a, b) + lcm(a, b) == N]

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-422')
choices = [3, 4, 5, 6, 8]
assert [c.strip('\\()') for c in q['choices']] == [str(c) for c in choices]

P = pairs(50)
assert P == [(1, 49), (2, 48), (5, 45), (6, 16), (10, 40)], P
assert choices[q['correct_index']] == len(P) == 5  # choice C

# asked: four and six -> GCF 2, LCM 12, total 14
assert (gcd(4, 6), lcm(4, 6)) == (2, 12) and 2 + 12 == 14

# Solution 1: a = g x, b = g y, x<y coprime, g(xy+1) = 50
divs50 = [d for d in range(1, 51) if 50 % d == 0]
assert divs50 == [1, 2, 5, 10, 25, 50]
per_g = {}
for g in divs50:
    xy = 50 // g - 1
    fp = [(x, xy // x) for x in range(1, xy + 1) if xy and xy % x == 0 and x <= xy // x]
    good = [(x, y) for x, y in fp if x < y and gcd(x, y) == 1]
    per_g[g] = (xy, fp, good)
assert per_g[1] == (49, [(1, 49), (7, 7)], [(1, 49)])
assert per_g[2] == (24, [(1, 24), (2, 12), (3, 8), (4, 6)], [(1, 24), (3, 8)])
assert per_g[5] == (9, [(1, 9), (3, 3)], [(1, 9)])
assert per_g[10] == (4, [(1, 4), (2, 2)], [(1, 4)])
assert per_g[25] == (0 + 1, [(1, 1)], [])  # xy = 1 -> both numbers 25
assert per_g[50][0] == 0
assert sorted((g * x, g * y) for g in divs50 for x, y in per_g[g][2]) == P
assert (gcd(6, 16), lcm(6, 16)) == (2, 48) and 2 + 48 == 50
assert [len(per_g[g][2]) for g in (1, 2, 5, 10)] == [1, 2, 1, 1] and 1 + 2 + 1 + 1 == 5

# Solution 2: GCF | LCM, so GCF | 50; LCM = 50 - GCF; prime blocks of LCM/GCF
for g, L in [(1, 49), (2, 48), (5, 45), (10, 40), (25, 25)]:
    assert L == 50 - g and L % g == 0
assert [L // g for g, L in [(1, 49), (2, 48), (5, 45), (10, 40)]] == [49, 24, 9, 4]
assert 24 == 8 * 3
def blocks(n):
    out, p = [], 2
    while n > 1:
        if n % p == 0:
            b = 1
            while n % p == 0: n //= p; b *= p
            out.append(b)
        p += 1
    return out
assert [blocks(n) for n in (49, 24, 9, 4)] == [[49], [8, 3], [9], [4]]
# two blocks 8, 3: a's cofactor = 1 or 3 -> (2,48), (6,16)
assert sorted((2 * s, 2 * (24 // s)) for s in (1, 3)) == [(2, 48), (6, 16)]
# a GCF of 25 with LCM 25 forces both = 25
assert [(a, b) for a in range(1, 26) for b in range(a, 26) if gcd(a, b) == 25 and lcm(a, b) == 25] == [(25, 25)]

# Traps (no choice_notes in bank: all worded "what you'd get if you...")
A = [(a, b) for a in range(1, 50) for b in range(a + 1, 50) if gcd(a, b) + a * b == 50]
assert A == [(1, 49), (2, 24), (6, 8)] and len(A) == 3 == choices[0]          # used a*b for LCM
B = [(a, b) for a, b in P if b % a == 0]
assert B == [(1, 49), (2, 48), (5, 45), (10, 40)] and len(B) == 4 == choices[1]  # only a | b; misses (6,16)
assert (6, 16) not in B
D = pairs(50, strict=False)
assert len(D) == 6 == choices[3] and (25, 25) in D                           # let a = b
# E: skip both checks (x<y and coprime): x<=y factor pairs for g with xy>=1, except... count
E = [(g * x, g * y) for g in divs50 for x, y in per_g[g][1] if x < y]       # skip coprime check only
assert len(E) == 7
E2 = E + [(25, 25)]                                                          # and let a = b (the 25,25 case)
assert len(E2) == 8 == choices[4]
assert (4, 24) in E and gcd(4, 24) == 4 and lcm(4, 24) == 24 and 4 + 24 == 28

# Variant: GCF + LCM = 46 -> 4
V = pairs(46)
assert V == [(1, 45), (2, 44), (4, 22), (5, 9)] and len(V) == 4
assert 46 == 2 * 23 and [d for d in range(1, 47) if 46 % d == 0] == [1, 2, 23, 46]
assert 46 - 1 == 45 and [(x, 45 // x) for x in (1, 3, 5)] == [(1, 45), (3, 15), (5, 9)] and gcd(3, 15) == 3
assert 46 // 2 - 1 == 22 and [(2 * x, 2 * y) for x, y in [(1, 22), (2, 11)]] == [(2, 44), (4, 22)]
assert 46 // 23 - 1 == 1 and 46 // 46 - 1 == 0
assert (gcd(4, 22), lcm(4, 22)) == (2, 44)
print("all checks pass: answer 5 (C), variant 4")
assert (8, 12) in E and gcd(8, 12) == 4 and lcm(8, 12) == 24 and 6 + 2 == 8  # E: (4,24) and (8,12) let in
