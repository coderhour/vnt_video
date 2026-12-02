"""Verify amc_practice_amc10_counting_template:c5-116 (5 pairs of socks, draw until a pair).
Answer C = 256/63. Run: python3 verify.py"""
from fractions import Fraction as F
from itertools import permutations
from math import comb, prod
import random

CHOICES = {"A": F(193, 63), "B": F(2194, 625), "C": F(256, 63), "D": F(319, 63), "E": F(382, 63)}


def brute(pairs):
    """Exact distribution of the stopping sock, by enumerating every ordered prefix of length pairs+1
    (enough: sock pairs+1 always matches). Socks are distinct objects; colour = index // 2."""
    socks = list(range(2 * pairs))
    dist = {}
    total = 0
    for seq in permutations(socks, pairs + 1):
        seen = set()
        for i, s in enumerate(seq, 1):
            c = s // 2
            if c in seen:
                dist[i] = dist.get(i, 0) + 1
                break
            seen.add(c)
        else:
            raise AssertionError("pigeonhole broken")
        total += 1
    return {k: F(v, total) for k, v in dist.items()}


def expect(dist):
    return sum(k * p for k, p in dist.items())


# ---- main question: brute force
d5 = brute(5)
E5 = expect(d5)
assert E5 == F(256, 63), E5
assert [c for c, v in CHOICES.items() if v == E5] == ["C"]  # correct_index 2

# ---- intro fact: two socks match 1 time in 9
assert d5[2] == F(1, 9)
assert min(d5) == 2 and max(d5) == 6  # fewest 2, never more than 6

# ---- Solution 1: safe chances sock by sock, stop chances, weighted average
safe = {1: F(1), 2: F(8, 9), 3: F(6, 8), 4: F(4, 7), 5: F(2, 6), 6: F(0)}
# sock j (j>=2): 10-(j-1) socks left, j-1 partners are bad
for j in range(2, 7):
    left = 10 - (j - 1)
    bad = j - 1
    assert safe[j] == F(left - bad, left), j
# still safe after sock j (running product)
still = {j: prod((safe[i] for i in range(1, j + 1)), start=F(1)) for j in range(1, 6)}
assert still == {1: F(1), 2: F(8, 9), 3: F(2, 3), 4: F(8, 21), 5: F(8, 63)}
stop = {j: still[j - 1] * (1 - safe[j]) for j in range(2, 7)}
assert stop[2] == F(1, 9) and stop[3] == F(8, 9) * F(2, 8) == F(2, 9)
assert stop[4] == F(8, 9) * F(6, 8) * F(3, 7) == F(2, 7)
assert stop[5] == F(16, 63) and stop[6] == F(8, 63)
assert stop == d5
tops = [stop[j] * 63 for j in range(2, 7)]
assert tops == [7, 14, 18, 16, 8] and sum(tops) == 63
assert max(stop, key=stop.get) == 4  # stopping at sock 4 is the most likely ending
prods = [j * stop[j] * 63 for j in range(2, 7)]
assert prods == [14, 42, 72, 80, 48] and sum(prods) == 256
assert F(4) < E5 < F(5)  # "a bit more than four socks"

# ---- Solution 2: add the chances each sock comes out (= still safe before it)
comes_out = {1: F(1), 2: F(1), 3: still[2], 4: still[3], 5: still[4], 6: still[5]}
assert [comes_out[j] * 63 for j in range(1, 7)] == [63, 63, 56, 42, 24, 8]
assert sum(comes_out.values()) == E5
# tail-sum identity on the brute distribution
assert sum(sum(p for k, p in d5.items() if k >= j) for j in range(1, 7)) == E5
# bank's counting form: P(first k all different) = 2^k C(5,k)/C(10,k)
for k in range(0, 6):
    assert F(2**k * comb(5, k), comb(10, k)) == (still[k] if k else 1)

# ---- traps
assert CHOICES["A"] == E5 - 1  # sum started at sock 2 / left sock one out
assert CHOICES["D"] == E5 + 1  # extra +1 for the matching sock
assert CHOICES["E"] == E5 + 2 and CHOICES["E"] > 6  # impossible: never more than 6 socks
# B: colours drawn with replacement (five-sided die), birthday-style
still_rep = [prod((F(5 - i, 5) for i in range(k)), start=F(1)) for k in range(0, 6)]
assert sum(still_rep) == CHOICES["B"] == F(2194, 625)
assert F(4, 5) != F(8, 9)  # sock two safe: 4/5 with replacement vs really 8/9
# A, B, C, D lie in [2, 6]; E does not
assert [c for c, v in CHOICES.items() if not (2 <= v <= 6)] == ["E"]

# ---- variant: 4 pairs
d4 = brute(4)
E4 = expect(d4)
assert E4 == F(128, 35), E4
safe4 = [F(6, 7), F(4, 6), F(2, 5)]
still4 = [F(1), F(1), F(6, 7), F(6, 7) * F(4, 6), F(6, 7) * F(4, 6) * F(2, 5)]
assert still4[3] == F(4, 7) and still4[4] == F(8, 35)
assert sum(still4) == E4
assert F(7, 2) < E4 < F(4)  # "a little over three and a half socks"
# pattern check (not in script): 4^n / C(2n, n)
assert E5 == F(4**5, comb(10, 5)) and E4 == F(4**4, comb(8, 4))

# ---- Monte Carlo sanity
rng = random.Random(116)
N = 200000
tot = 0
for _ in range(N):
    socks = list(range(10))
    rng.shuffle(socks)
    seen = set()
    for i, s in enumerate(socks, 1):
        if s // 2 in seen:
            tot += i
            break
        seen.add(s // 2)
assert abs(tot / N - float(E5)) < 0.02, tot / N

print("answer C =", E5, "~", float(E5), "| variant", E4, "~", float(E4))
print("stop dist", {k: str(v) for k, v in sorted(d5.items())})
print("all checks passed")
