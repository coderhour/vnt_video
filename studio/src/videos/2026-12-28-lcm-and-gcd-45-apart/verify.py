"""verify.py for 2026-12-28-lcm-and-gcd-45-apart (amc_practice_amc10_number_theory_template:c2-015).
lcm(a,b) - gcd(a,b) = 45, a < b. Answer 9 (index 2, C). Variant: difference 27 -> 6."""
import json
from math import gcd, lcm
from pathlib import Path

def pairs(d):
    # gcd | d, so b <= lcm = d + gcd <= 2d: this search is complete
    return [(a, b) for b in range(1, 2*d + 1) for a in range(1, b) if lcm(a, b) - gcd(a, b) == d]
P = pairs(45)
assert sorted(P) == [(1, 46), (2, 23), (3, 48), (5, 50), (9, 54), (10, 25), (15, 60), (18, 27), (45, 90)]
choices = [6, 8, 9, 10, 18]; assert choices[2] == len(P) == 9
# asked + sol1-split example, and the general rule
assert gcd(10, 15) == 5 and lcm(10, 15) == 30 and 30 - 5 == 25 and (10, 15) == (5*2, 5*3) and 5*2*3 == 30
for a in range(1, 60):
    for b in range(a+1, 60):
        g = gcd(a, b); x, y = a//g, b//g
        assert gcd(x, y) == 1 and lcm(a, b) == g*x*y and lcm(a, b) - g == g*(x*y - 1)
# cases
divs = [g for g in range(1, 46) if 45 % g == 0]; assert divs == [1, 3, 5, 9, 15, 45]
allsp = lambda k: [(x, k//x) for x in range(1, k) if k % x == 0 and x < k//x]
good = lambda k: [s for s in allsp(k) if gcd(*s) == 1]
K = {g: 45//g + 1 for g in divs}
assert K == {1: 46, 3: 16, 5: 10, 9: 6, 15: 4, 45: 2}
assert [good(K[g]) for g in divs] == [[(1, 46), (2, 23)], [(1, 16)], [(1, 10), (2, 5)], [(1, 6), (2, 3)], [(1, 4)], [(1, 2)]]
assert allsp(16) == [(1, 16), (2, 8)] and gcd(2, 8) == 2 and gcd(4, 4) == 4 and gcd(2, 2) == 2
said = {1: [(1, 46), (2, 23)], 3: [(3, 48)], 5: [(5, 50), (10, 25)], 9: [(9, 54), (18, 27)], 15: [(15, 60)], 45: [(45, 90)]}
assert said == {g: [(g*x, g*y) for x, y in good(K[g])] for g in divs}
assert sorted(sum(said.values(), [])) == sorted(P) and [len(v) for v in said.values()] == [2, 1, 2, 2, 1, 1]
# sol2: blocks = distinct primes; ordered placements 2^blocks, unordered half
def blocks(k): return sum(1 for p in range(2, k+1) if k % p == 0 and all(p % q for q in range(2, p)))
assert [blocks(K[g]) for g in divs] == [2, 1, 2, 2, 1, 1] and 46 == 2*23 and 16 == 2*2*2*2
for k in range(2, 200): assert len(good(k)) == 2**blocks(k)//2
assert 3*2 == 6 and 6 + 3 == 9
# traps
assert len(divs) == 6 and [k for k in K.values() if len(good(k)) == 2] == [46, 10, 6]   # A
assert 9 - 1 == 8 and (2, 23) in P                                                      # B
assert sum(len(allsp(k)) for k in K.values()) == 10                                     # D: 2 x 8 is the only extra
assert (3*2, 3*8) == (6, 24) and gcd(6, 24) == 6 and lcm(6, 24) == 24 and 24 - 6 == 18
assert sum(lcm(a, b) - gcd(a, b) == 45 for a in range(1, 91) for b in range(1, 91)) == 18  # E
# variant
V = pairs(27); d27 = [g for g in range(1, 28) if 27 % g == 0]
assert d27 == [1, 3, 9, 27] and [27//g + 1 for g in d27] == [28, 10, 4, 2] and 28 == 4*7
assert sorted(V) == sorted([(1, 28), (4, 7), (3, 30), (6, 15), (9, 36), (27, 54)]) and len(V) == 6 == 2+2+1+1
assert blocks(28) == 2 and blocks(4) == blocks(2) == 1
# script shape
n = json.loads((Path(__file__).parent / "narration.json").read_text())
L = [l for s in n["scenes"] for l in s["lines"]]
assert len(L) <= 58 and set(n["captions"]) <= set(L)
assert not any("thirty-five" in l for l in L)
print("OK: answer 9 (C)", P, "variant 6", V, "lines", len(L))
