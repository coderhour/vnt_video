"""Verify amc_practice_amc10_counting_template:c1-846 (three coins, reflip the tails until all show heads; E[rounds])."""
import json
import random
import re
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
H = F(1, 2)
choices = [F(8, 7), F(5, 2), F(22, 7), F(7, 2), F(11, 3)]
correct_index = 2


def wait(tails, need):
    """Exact E[rounds] with `tails` coins still tails and `need` more heads wanted, by listing every flip result."""
    if need <= 0:
        return F(0)
    stay, rest = F(0), F(1)
    for flips in product([0, 1], repeat=tails):  # 1 = head
        h = sum(flips)
        if h == 0:
            stay += H ** tails
        else:
            rest += H ** tails * wait(tails - h, need - h)
    return rest / (1 - stay)


# --- Answer
E1, E2, E3 = (wait(n, n) for n in (1, 2, 3))
assert (E1, E2, E3) == (2, F(8, 3), F(22, 7))
assert choices[correct_index] == E3 and len(set(choices)) == 5

# --- Solution 1 as spoken
heads = [sum(f) for f in product([0, 1], repeat=2)]
assert len(heads) == 4 and [heads.count(h) for h in range(3)] == [1, 2, 1]
heads = [sum(f) for f in product([0, 1], repeat=3)]
assert len(heads) == 8 and [heads.count(h) for h in range(4)] == [1, 3, 3, 1]
assert E1 == 1 + H * E1
assert E2 == 1 + F(1, 4) * E2 + H * 2 and F(3, 4) * E2 == 2
assert E3 == 1 + F(1, 8) * E3 + F(3, 8) * F(8, 3) + F(3, 8) * 2
assert F(7, 8) * E3 == F(11, 4) and F(11, 4) * F(8, 7) == E3


# --- Solution 2 as spoken: E = sum over k >= 0 of 1 - (1 - x)^3, x = (1/2)^k
def geo(r):  # 1 + r + r^2 + ...
    return 1 / (1 - r)


assert (geo(H), geo(H**2), geo(H**3)) == (2, F(4, 3), F(8, 7))
for x in (F(1, k) for k in range(1, 20)):
    assert 1 - (1 - x) ** 3 == 3 * x - 3 * x**2 + x**3
assert 3 * 2 - 3 * F(4, 3) + F(8, 7) == E3
assert abs(sum(1 - (1 - H**k) ** 3 for k in range(200)) - E3) < F(1, 10**40)
# bar heights in the brief: chance that round m is needed (k = m - 1)
assert [1 - (1 - H**k) ** 3 for k in range(4)] == [1, F(7, 8), F(37, 64), F(169, 512)]

# --- Every wrong choice's story
assert choices[0] == wait(3, 1) == 1 / (1 - F(1, 8))  # A: until at least one head
no_loop2 = 1 + H * 2  # B: start-over cases left out for two and for three coins
assert no_loop2 == 2 and F(3, 8) * no_loop2 == F(3, 8) * E1 == F(3, 4)
assert choices[1] == 1 + F(3, 4) + F(3, 4) and choices[1] < E3
assert choices[3] == 2 + 1 + H  # D: each extra coin adds half as much
assert E2 - E1 == F(2, 3) and E2 < 3
assert choices[4] == E2 + 1  # E: the third coin adds a whole round
assert E3 - E2 == F(10, 21) < 1

# --- Variant: stop once at least two coins show heads. Answer 12/7
V = wait(3, 2)
assert wait(2, 1) == F(4, 3) == 1 + F(1, 4) * F(4, 3)
assert V == F(12, 7) == 1 + F(1, 8) * V + F(3, 8) * F(4, 3)
assert F(7, 8) * V == F(3, 2) and V < E3 and V not in choices
assert V != F(368, 105)  # the parent's variant answer

# --- Simulation of the literal rules
random.seed(1)
N = 200000
for need, exact in ((3, E3), (2, V)):
    tot = 0
    for _ in range(N):
        tails, rounds = 3, 0
        while 3 - tails < need:
            rounds += 1
            tails = sum(random.random() < 0.5 for _ in range(tails))
        tot += rounds
    assert abs(tot / N - float(exact)) < 0.02, (need, tot / N)

# --- Script: format limits and no leftovers from the parent
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58
for l in lines:
    assert len(l) <= 105, (len(l), l)  # words; the caption (digits) is shorter
    assert not re.search(r"\b(friends?|minutes?|Pascal|fourteen|ninety)\b", l), l
print(f"OK: answer 22/7 (C), variant 12/7, {len(lines)} lines")
