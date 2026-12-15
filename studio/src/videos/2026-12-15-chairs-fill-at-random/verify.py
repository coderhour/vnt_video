"""verify.py for amc_practice_amc10_counting_template:c5-127 (six chairs, random non-adjacent seating, expected kids).
Exact brute force over every random choice sequence (Fractions), plus the recursion, traps and variant."""
from fractions import Fraction as F
from functools import lru_cache

def free(n, taken, circle=False):
    out = []
    for c in range(n):
        if c in taken: continue
        nb = [(c - 1) % n, (c + 1) % n] if circle else [c - 1, c + 1]
        if any(x in taken for x in nb): continue
        out.append(c)
    return out

def dist(n, circle=False):
    """distribution of final number of kids: {k: prob}"""
    @lru_cache(None)
    def go(taken):
        fr = free(n, set(taken), circle)
        if not fr: return {len(taken): F(1)}
        res = {}
        for c in fr:
            for k, p in go(tuple(sorted(taken + (c,)))).items():
                res[k] = res.get(k, 0) + p / len(fr)
        return res
    return go(())

def E(n, circle=False):
    return sum(k * p for k, p in dist(n, circle).items())

# --- recursion E_n = 1 + (1/n) sum_i (E_{i-2} + E_{n-i-1}), E_{-1} = E_0 = 0
R = {-1: F(0), 0: F(0)}
for n in range(1, 9):
    R[n] = 1 + sum(R[i - 2] + R[n - i - 1] for i in range(1, n + 1)) / n
for n in range(1, 9):
    assert R[n] == E(n), n
assert [R[n] for n in range(1, 7)] == [1, 1, F(5, 3), 2, F(37, 15), F(26, 9)]

choices = [F(37, 15), F(5, 2), F(8, 3), F(26, 9), F(349, 105)]
correct_index = 3
ans = E(6)
assert ans == choices[correct_index] == F(26, 9)
d6 = dist(6)
assert d6 == {2: F(1, 9), 3: F(8, 9)}, d6          # only two kids: 1/9, three kids: 8/9
assert 2 * F(1, 9) + 3 * F(8, 9) == F(26, 9)

# Solution 1 story, AS SPOKEN
# endings: max 3 (chairs 1,3,5), only-two ending = chairs 2 and 5, never one kid
assert set(free(6, {0, 2, 4})) == set() and set(free(6, {1, 4})) == set()
assert all(free(6, {i}) for i in range(6))           # one kid never ends it
assert max(d6) == 3 and min(d6) == 2
# first kid at an end chair -> row of four, always exactly one more after the next kid -> 3
assert dist(4) == {2: F(1)}
# chair 3 (index 2): left chair 1 alone, right chairs 5,6 -> one kid each -> 3
def after_first(n, c):
    @lru_cache(None)
    def go(taken):
        fr = free(n, set(taken))
        if not fr: return {len(taken): F(1)}
        res = {}
        for x in fr:
            for k, p in go(tuple(sorted(taken + (x,)))).items():
                res[k] = res.get(k, 0) + p / len(fr)
        return res
    return go((c,))
assert after_first(6, 0) == {3: 1} and after_first(6, 5) == {3: 1}
assert after_first(6, 2) == {3: 1} and after_first(6, 3) == {3: 1}
assert free(6, {1}) == [3, 4, 5]                      # chair 2 leaves chairs 4,5,6
assert free(6, {1, 4}) == []                          # middle chair 5 blocks both ends
assert after_first(6, 1) == {2: F(1, 3), 3: F(2, 3)}  # only two with chance 1/3
assert after_first(6, 4) == {2: F(1, 3), 3: F(2, 3)}  # chair 5 mirror
assert F(2, 6) * F(1, 3) == F(1, 9) and 1 - F(1, 9) == F(8, 9)

# Solution 2 numbers as spoken
assert R[1] == R[2] == 1 and R[0] == 0 and R[4] == 2
assert R[3] == (1 + 2 + 2) / F(3) == F(5, 3)          # middle 1, end 2
five_cases = [R[i - 2] + R[5 - i - 1] for i in range(1, 6)]
assert five_cases == [F(5, 3), 1, 2, 1, F(5, 3)] and sum(five_cases) == F(22, 3)
assert 1 + sum(five_cases) / 5 == F(37, 15)
six_cases = [R[i - 2] + R[6 - i - 1] for i in range(1, 7)]
assert six_cases == [2, F(5, 3), 2, 2, F(5, 3), 2]
assert 1 + sum(six_cases) / 6 == F(26, 9)

# Traps
assert E(5) == F(37, 15)                               # A: five chairs
assert (2 + 3) / F(2) == F(5, 2)                       # B: average of fewest and most
assert d6[3] / d6[2] == 8                              # "three kids is eight times as likely as two"
# C: what you'd get if a row of three always held just one kid
R3_fake = dict(R); R3_fake[3] = F(1)
assert 1 + sum(R3_fake[i - 2] + R3_fake[6 - i - 1] for i in range(1, 7)) / 6 == F(8, 3)
assert dist(3) == {1: F(1, 3), 2: F(2, 3)}             # an end of a row of three lets a second kid fit
# E: seven chairs, bigger than three, six chairs never hold four
assert E(7) == F(349, 105) and F(349, 105) > 3 and max(d6) == 3

# Variant: eight chairs around a round table -> 1 + E_5 = 52/15
var = E(8, circle=True)
assert var == 1 + F(37, 15) == F(52, 15), var
assert var not in choices

# Brute-check by simulation-free full enumeration of orders too (n=6): every order of picks equally weighted per step - done above.
print("E_n:", {n: str(R[n]) for n in range(1, 9)})
print("answer", ans, "= choice D; dist", {k: str(v) for k, v in d6.items()}, "; variant", var)
print("all checks pass")

# Trap C story as spoken: "gave only two kids a one over three chance" (forgetting the 2/6 first-kid factor)
assert 2 * F(1, 3) + 3 * F(2, 3) == F(8, 3)
print("trap C story checks")
assert sum(five_cases) / 5 == F(22, 15) and sum(six_cases) / 6 == F(17, 9)   # in-between rows
# "each neighbor pair of chairs holds at most one kid, so at most three fit"
assert all(not ({a, a + 1} <= set(s)) for s in [(0, 2, 4)] for a in (0, 2, 4))
print("in-between rows check")
