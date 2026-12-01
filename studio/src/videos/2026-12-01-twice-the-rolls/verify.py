"""Checks for amc_practice_amc10_mock_test_template:c4-087 (Ana and Bea roll until a 6).
Answer: P(Ana's count >= 2 * Bea's count) = 30/91 (choice B, index 1). Variant (coins, until heads): 2/7."""
from fractions import Fraction as F
import itertools, random

p = F(1, 6); q = 1 - p
N = 400  # truncation; tail is < (5/6)^400

def series(cond, p):
    q = 1 - p
    s = F(0)
    for b in range(1, 120):
        for a in range(1, 240):
            if cond(a, b):
                s += q**(b-1)*p * q**(a-1)*p
    return s

# 1. Brute-force double sum (truncated) vs exact 30/91
approx = series(lambda a, b: a >= 2*b, p)
assert abs(float(approx) - 30/91) < 1e-12, float(approx)

# 2. Solution 1: condition on Bea: P(B=b) = q^(b-1) p, P(A >= 2b) = q^(2b-1)
first = p * q          # b = 1: 1/6 * 5/6
assert first == F(5, 36)
r = q**3
assert r == F(125, 216)
for b in range(1, 10):
    assert q**(b-1)*p * q**(2*b-1) == first * r**(b-1)
# P(A >= 2b) = first 2b-1 rolls not 6, check by enumeration for b = 1, 2
for b in (1, 2):
    n = 2*b - 1
    good = sum(1 for t in itertools.product(range(1, 7), repeat=n) if 6 not in t)
    assert F(good, 6**n) == q**n
S = first / (1 - r)
assert 1 - r == F(91, 216)
assert S == F(30, 91)
# S = a + r S  ->  S (1 - r) = a
assert S == first + r*S

# 3. Solution 2: interleaved stream A, B, A per round; success = first 6 lands on the B slot
w = [F(1), q, q*q]                 # relative weights of slot 1, 2, 3
w36 = [x*36 for x in w]
assert w36 == [36, 30, 25] and sum(w36) == 91
assert w[1]/sum(w) == F(30, 91)
# check the stream claim exactly: event equivalence on all short sequences
def event_direct(ana, bea):
    return len(ana) >= 2*len(bea)
def event_stream(ana_rolls, bea_rolls):
    # ana_rolls / bea_rolls: infinite-ish lists; stream A1 B A2 per round
    k = 0
    while True:
        a1, bb, a2 = ana_rolls[2*k], bea_rolls[k], ana_rolls[2*k+1]
        for slot, v in ((0, a1), (1, bb), (2, a2)):
            if v == 6:
                return slot == 1
        k += 1
def count(rolls):
    return rolls.index(6) + 1
rng = random.Random(87)
for _ in range(20000):
    ana = [rng.randint(1, 6) for _ in range(200)] + [6]*300
    bea = [rng.randint(1, 6) for _ in range(100)] + [6]*150
    assert (count(ana) >= 2*count(bea)) == event_stream(ana, bea)

# Monte Carlo sanity (seeded)
rng = random.Random(1)
def roll_count():
    c = 1
    while rng.randint(1, 6) != 6:
        c += 1
    return c
T = 400000
hits = sum(1 for _ in range(T) if roll_count() >= 2*roll_count())
assert abs(hits/T - 30/91) < 0.004, hits/T

# 4. Wrong choices
A = series(lambda a, b: a > 2*b, p)             # more than twice -> 25/91
assert abs(float(A) - 25/91) < 1e-12
assert w36[2]/sum(w36) == F(25, 91)              # = first 6 on the 3rd slot (stream A1 A2 B)
D = sum(q**(b-1)*p*q**(2*b-2) for b in range(1, N))  # off-by-one: (5/6)^(2b-2)
assert abs(float(D) - 36/91) < 1e-12
assert F(1)*36/91 == w36[0]/sum(w36)
E = series(lambda a, b: a > b, p)               # Ana needs more rolls than Bea -> 5/11
assert abs(float(E) - 5/11) < 1e-12
assert F(5, 36)/(1 - F(25, 36)) == F(5, 11)
C = F(1, 3)                                       # three slots treated as equally likely
assert C != F(30, 91) and abs(float(F(30, 91)) - 0.3297) < 1e-4

choices = [F(25, 91), F(30, 91), F(1, 3), F(36, 91), F(5, 11)]
assert choices.index(S) == 1

# 5. Variant: fair coins, flip until heads; P(Ana's count >= 2 * Bea's) = 2/7
h = F(1, 2)
Vs = h*h / (1 - h**3)
assert Vs == F(2, 7)
assert abs(float(series(lambda a, b: a >= 2*b, h)) - 2/7) < 1e-12
wv = [F(1), h, h*h]
assert [x*4 for x in wv] == [4, 2, 1] and wv[1]/sum(wv) == F(2, 7)
print("all checks pass: 30/91, variant 2/7")
