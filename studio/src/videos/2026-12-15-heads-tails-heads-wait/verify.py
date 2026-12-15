"""Verify c5-043: flip a fair coin until the last three flips are HTH or HHH. Expected flips = 34/5.
Variant: until HHT or HTT -> 16/3. Every number in narration.json is checked here."""
from fractions import Fraction as Fr
from itertools import product
import random

half = Fr(1, 2)

def stops(seq, pats):
    return len(seq) >= 3 and seq[-3:] in pats

def exact_dp(pats, N=400):
    """Exact distribution by DP over all sequences (state = last two flips), truncated at N flips."""
    dist = {'': Fr(1)}          # prob mass of live sequences keyed by last two flips
    E = Fr(0); alive = Fr(1); P_alive = [Fr(1)]
    for n in range(1, N + 1):
        nd = {}
        for k, p in dist.items():
            for c in 'HT':
                s = k + c
                if len(s) >= 3 and s[-3:] in pats:
                    E += n * p * half
                else:
                    nd[s[-2:]] = nd.get(s[-2:], 0) + p * half
        dist = nd
        P_alive.append(sum(dist.values()))
    return E, P_alive

def brute_alive(pats, n):
    """P(game still going after n flips), by listing all 2^n sequences."""
    good = 0
    for seq in product('HT', repeat=n):
        s = ''.join(seq)
        if not any(s[i:i+3] in pats for i in range(n - 2)):
            good += 1
    return Fr(good, 2 ** n)

PATS = {'HTH', 'HHH'}
# 1) key idea: both patterns = heads, anything, heads
assert PATS == {'H' + m + 'H' for m in 'HT'}

# 2) Solution 1: states F=TT(=start), x=TH, y=HT, z=HH
F = Fr(34, 5)
y = 1 + half * F
z = 1 + half * y
x = 1 + half * z + half * y
assert F == 1 + half * F + half * x
assert y == 1 + F / 2 and z == Fr(3, 2) + F / 4 and x == Fr(9, 4) + Fr(3, 8) * F
assert F == Fr(17, 8) + Fr(11, 16) * F          # "seventeen eighths plus eleven sixteenths of F"
assert Fr(5, 16) * F == Fr(17, 8)               # "five sixteenths of F is seventeen eighths"
assert Fr(17, 8) * Fr(16, 5) == Fr(34, 5)       # "seventeen eighths times sixteen fifths"
# uniqueness: solve the 4x4 system by elimination (already linear in F with nonzero coeff 5/16) -> unique

# 3) exact DP / brute force agree
E, P_alive = exact_dp(PATS)
assert abs(float(E) - 6.8) < 1e-12, float(E)
for n in range(0, 12):
    assert P_alive[n] == brute_alive(PATS, n), n
assert P_alive[5] == Fr(15, 32)                 # trap 5: still going 15 of 32 times after five flips

# choices
choices = [Fr(5), Fr(6), Fr(34, 5), Fr(7), Fr(8)]
correct_index = 2
assert choices[correct_index] == F
assert sum(1 for c in choices if c == F) == 1

# 4) Solution 2: one fresh start
wait_first_heads = sum(Fr(k, 2 ** k) for k in range(1, 200))
assert abs(float(wait_first_heads) - 2) < 1e-12   # "two flips on average"
# branches after the first heads: (flips, prob, outcome)
branches = {'HH': (2, Fr(1, 4), 'stop'), 'HTH': (3, Fr(1, 8), 'stop'), 'HTT': (3, Fr(1, 8), 'fresh'),
            'TH': (2, Fr(1, 4), 'stop'), 'TT': (2, Fr(1, 4), 'fresh')}
# check each branch against the real rule (first heads + branch flips)
for b, (L, p, out) in branches.items():
    s = 'H' + b
    assert len(b) == L and p == half ** L
    ends = [i for i in range(3, len(s) + 1) if s[i-3:i] in PATS]
    if out == 'stop':
        assert ends == [len(s)], b
    else:
        assert ends == [] and s[-2:] == 'TT', b
assert sum(p for _, p, _ in branches.values()) == 1
p_fresh = sum(p for L, p, o in branches.values() if o == 'fresh')
assert p_fresh == Fr(3, 8)                        # "three eighths in total"
assert Fr(1, 8) + Fr(1, 4) == Fr(3, 8)
round_len = sum(L * p for L, p, _ in branches.values())
assert round_len == Fr(9, 4) == 2 + Fr(1, 4)      # "two flips, plus a third after heads, tails (one in four)"
assert 2 + Fr(9, 4) + Fr(3, 8) * F == F           # "F equals two, plus nine fourths, plus three eighths of F"
assert Fr(5, 8) * F == Fr(17, 4)                  # "five eighths of F is seventeen fourths"

# 5) Traps (as spoken)
# B 6: "each flip from the third on had a fresh one in four chance: two flips, then four more"
assert 2 + 1 / Fr(1, 4) == 6
# E 8: "after each first heads, checked just the flip two later, threw everything away on a miss"
#      E = 2 (wait for heads) + 2 (two more flips) + 1/2 E
Et = Fr(8); assert Et == 2 + 2 + half * Et
# D 7: 34/5 rounded up
assert F == 6 + Fr(4, 5) and round(float(F)) == 7 and F < 7
# A 5: too few; P(still going after 5 flips) = 15/32
assert P_alive[5] == Fr(15, 32)

# 6) Variant: until HHT or HTT -> heads, anything, tails
VP = {'HHT', 'HTT'}
assert VP == {'H' + m + 'T' for m in 'HT'}
EV, PV = exact_dp(VP)
assert abs(float(EV) - 16 / 3) < 1e-12, float(EV)
for n in range(0, 12):
    assert PV[n] == brute_alive(VP, n)
# variant solution as spoken: wait for HH->tails: 2; x (TH) = 1 + 1/2*2 + 1/2*y; y (HT) = 1 + 1/2*x
zv = Fr(2)
xv = Fr(10, 3); yv = 1 + half * xv
assert xv == 1 + half * zv + half * yv
assert 2 + xv == Fr(16, 3)
# "the game never goes back to a fresh start" once a heads has appeared: from any state with an H in
# the last two, no path reaches TT without stopping first
from collections import deque
seen = set(); q = deque(['TH'])
while q:
    s = q.popleft()
    if s in seen: continue
    seen.add(s)
    for c in 'HT':
        t = s + c
        if t[-3:] in VP: continue
        q.append(t[-2:])
assert 'TT' not in seen, seen
assert Fr(16, 3) not in choices

# 7) Monte Carlo sanity
random.seed(1)
def sim(pats, n=200000):
    tot = 0
    for _ in range(n):
        s = ''
        while not (len(s) >= 3 and s[-3:] in pats):
            s += random.choice('HT')
        tot += len(s)
    return tot / n
print('sim main', sim(PATS), 'sim variant', sim(VP))
print('OK: answer 34/5 (choice C, index 2); variant 16/3')
