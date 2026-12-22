"""Checks for 2026-12-21-red-cards-stop-rule (amc_practice_amc10_mock_test_template:c2-144).
3 red + 3 black cards turned one at a time; stop any time (must stop after the 6th);
score = fraction of turned cards that are red. Best expected score?"""
from fractions import Fraction as F
from functools import lru_cache
from itertools import permutations, product


def solve(R, B):
    """Exact optimal value by backward induction over (reds turned, blacks turned)."""
    @lru_cache(None)
    def V(r, b):
        n = r + b
        if n == R + B:
            return F(r, n)
        cont = go_on(r, b)
        return cont if n == 0 else max(F(r, n), cont)

    def go_on(r, b):
        rr, bb = R - r, B - b
        m = rr + bb
        return (F(rr, m) * V(r + 1, b) if rr else 0) + (F(bb, m) * V(r, b + 1) if bb else 0)

    return V, go_on


def play(rule, R=3, B=3):
    """Average score of a stopping rule over all equally likely colour orders."""
    seqs = sorted(set(permutations('R' * R + 'B' * B)))
    tot = 0
    for s in seqs:
        r = b = 0
        for i, c in enumerate(s):
            r += c == 'R'
            b += c == 'B'
            if i == len(s) - 1 or rule(r, b):
                break
        tot += F(r, r + b)
    return tot / len(seqs), len(seqs)


def best_by_brute_force(R, B):
    """Max over EVERY deterministic strategy (stop/go decision for each (r,b) state)."""
    states = [(r, b) for r in range(R + 1) for b in range(B + 1) if 0 < r + b < R + B]
    best = 0
    for choice in product([False, True], repeat=len(states)):
        stop = dict(zip(states, choice))
        val, _ = play(lambda r, b: stop.get((r, b), False), R, B)
        best = max(best, val)
    return best


V, go_on = solve(3, 3)
ANS = F(157, 200)
choices = [F(57, 100), F(3, 4), F(311, 400), F(157, 200), F(4, 5)]
assert V(0, 0) == ANS == choices[3]            # correct_index 3 = D
assert best_by_brute_force(3, 3) == ANS          # all 2^14 strategies

# --- Find the rule ---------------------------------------------------------
# Whole deck always scores 3/6 = 1/2.
assert F(3, 6) == F(1, 2)
# Not ahead (r <= b): score <= 1/2 and going on is never worse.
for r in range(4):
    for b in range(4):
        if 0 < r + b < 6 and r <= b:
            assert F(r, r + b) <= F(1, 2) <= go_on(r, b), (r, b)
# Ahead states: (1,0),(2,0) score 1; (3,b) no reds left -> stop; only (2,1) is real.
assert V(1, 0) == 1 and V(2, 0) == 1
for b in range(3):
    assert V(3, b) == F(3, 3 + b) > go_on(3, b)
# The one real check: 2 red, 1 black.
tie_branch = F(1, 2) * F(3, 5) + F(1, 2) * F(1, 2)            # from (2,2)
assert tie_branch == F(11, 20) == V(2, 2)
cont21 = F(1, 3) * F(3, 4) + F(2, 3) * F(11, 20)
assert cont21 == F(15, 60) + F(22, 60) == F(37, 60) == go_on(2, 1)
assert F(2, 3) == F(40, 60) > cont21
# Rule = stop the first moment red leads, and it is optimal.
assert play(lambda r, b: r > b)[0] == ANS

# --- Solution 1: count the 20 orders ---------------------------------------
from math import comb
assert comb(6, 3) == 20
seqs = sorted(set(permutations('RRRBBB')))
assert len(seqs) == 20
def score(s):
    r = b = 0
    for i, c in enumerate(s):
        r += c == 'R'; b += c == 'B'
        if r > b or i == 5:
            return F(r, r + b), ''.join(s[:i + 1])
red_first = [s for s in seqs if s[0] == 'R']
black_first = [s for s in seqs if s[0] == 'B']
assert len(red_first) == 10 and all(score(s)[0] == 1 for s in red_first)
groups = {}
for s in black_first:
    groups.setdefault(score(s)[0], []).append(''.join(s))
assert groups == {
    F(2, 3): ['BRRBBR', 'BRRBRB', 'BRRRBB'],
    F(3, 5): ['BBRRRB', 'BRBRRB'],
    F(1, 2): ['BBBRRR', 'BBRBRR', 'BBRRBR', 'BRBBRR', 'BRBRBR'],
}, groups
blk_sum = 3 * F(2, 3) + 2 * F(3, 5) + 5 * F(1, 2)
assert 3 * F(2, 3) == 2 and 2 * F(3, 5) == F(6, 5) and 5 * F(1, 2) == F(5, 2)
assert blk_sum == F(57, 10) == F(20, 10) + F(12, 10) + F(25, 10)
assert blk_sum / 10 == F(57, 100) == V(0, 1)
assert (1 + F(57, 100)) / 2 == F(100, 200) + F(57, 200) == ANS

# --- Solution 2: probability tree after a black start ----------------------
p_brr = F(3, 5) * F(2, 4)
p_brbrr = F(3, 5) * F(2, 4) * F(2, 3) * F(1, 2)
p_bbrrr = F(2, 5) * F(3, 4) * F(2, 3) * F(1, 2)
assert p_brr == F(3, 10) and p_brbrr == F(1, 10) and p_bbrrr == F(1, 10)
p_rest = 1 - p_brr - p_brbrr - p_bbrrr
assert p_rest == F(5, 10)
tree = p_brr * F(2, 3) + (p_brbrr + p_bbrrr) * F(3, 5) + p_rest * F(1, 2)
assert p_brr * F(2, 3) == F(20, 100) and F(2, 10) * F(3, 5) == F(12, 100) and p_rest * F(1, 2) == F(25, 100)
assert tree == F(57, 100)

# --- Traps -----------------------------------------------------------------
assert V(0, 1) == choices[0]                                         # A: black-start half only
assert play(lambda r, b: r >= b)[0] == choices[1]                    # B: stop on a tie too
assert (1 + F(1, 2)) / 2 == F(3, 4)
c_val = play(lambda r, b: r > b and (r, b) != (2, 1))[0]             # C: turn on at 2R 1B
assert c_val == choices[2]
assert (3 * F(37, 60) + F(6, 5) + F(5, 2)) / 10 == F(111, 200)
assert (1 + F(3, 5)) / 2 == choices[4] > ANS                         # E: needs black start = 3/5
assert F(3, 5) > F(57, 100)
assert play(lambda r, b: False)[0] == F(1, 2)

# --- Variant: 2 red + 2 black ----------------------------------------------
V2, go2 = solve(2, 2)
VAR = F(7, 9)
assert V2(0, 0) == VAR == best_by_brute_force(2, 2) == play(lambda r, b: r > b, 2, 2)[0]
for r in range(3):
    for b in range(3):
        if 0 < r + b < 4 and r <= b:
            assert F(r, r + b) <= F(1, 2) <= go2(r, b)
assert V2(2, 1) == F(2, 3) > go2(2, 1) == F(1, 2)
assert F(2, 3) + F(1, 2) + F(1, 2) == F(5, 3) and F(5, 3) / 3 == F(5, 9) == V2(0, 1)
assert (1 + F(5, 9)) / 2 == VAR
assert play(lambda r, b: r > b, 2, 2)[1] == 6

print("all checks pass: answer", ANS, "variant", VAR)
