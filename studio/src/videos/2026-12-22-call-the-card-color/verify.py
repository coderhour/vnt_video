"""Verification for 2026-12-22-call-the-card-color (amc_practice_amc10_counting_template:c5-135).

Six cards, 3 red + 3 black, turned one at a time. Ann guesses the colour with more cards
left; on a tie she guesses at random (right with chance 1/2). Expected correct guesses?
"""
from fractions import Fraction as F
from itertools import permutations

def orders(r, b):
    return sorted(set(permutations('R' * r + 'B' * b)))

def game(order, r, b):
    """Return (expected correct for this order, untied right count, tie count, per-card chance list, gaps)."""
    exp = F(0); untied_right = 0; ties = 0; per = []; gaps = [abs(r - b)]
    for c in order:
        if r == b:
            ties += 1; p = F(1, 2)
        else:
            guess = 'R' if r > b else 'B'
            p = F(1) if c == guess else F(0)
            if c == guess: untied_right += 1
        per.append(p); exp += p
        if c == 'R': r -= 1
        else: b -= 1
        gaps.append(abs(r - b))
    return exp, untied_right, ties, per, gaps

def solve(r, b):
    os_ = orders(r, b); n = len(os_)
    E = sum(game(o, r, b)[0] for o in os_) / n
    return os_, n, E

# ---- main question ----
os_, n, E = solve(3, 3)
assert n == 20
assert E == F(41, 10), E
choices = [F(7, 2), F(19, 5), F(41, 10), F(9, 2), F(26, 5)]
assert choices.index(E) == 2  # correct_index 2 = C

# Solution 1: card by card (linearity)
per_card = [sum(game(o, 3, 3)[3][k] for o in os_) / n for k in range(6)]
assert per_card == [F(1, 2), F(3, 5), F(3, 5), F(7, 10), F(7, 10), F(1)], per_card
assert sum(per_card) == F(41, 10)
assert [x * 10 for x in per_card] == [5, 6, 6, 7, 7, 10]
# card 2: after one card, the other colour has 3 of 5 left
assert F(3, 5) == F(3, 5)
# card 3: second card differs from first 3/5; then tie 1/2; same 2/5 -> 3/4
p_diff = F(sum(1 for o in os_ if o[0] != o[1]), n); assert p_diff == F(3, 5)
assert p_diff * F(1, 2) + (1 - p_diff) * F(3, 4) == F(3, 5)
assert p_diff * F(1, 2) == F(3, 10) and (1 - p_diff) * F(3, 4) == F(3, 10)
# card 4: first three all match = 2/5 * 1/4 = 1/10
p3 = F(sum(1 for o in os_ if o[0] == o[1] == o[2]), n); assert p3 == F(1, 10) == F(2, 5) * F(1, 4)
assert p3 * 1 + (1 - p3) * F(2, 3) == F(7, 10)
# card 5: last two one of each 3/5 (same as first two)
p_last = F(sum(1 for o in os_ if o[4] != o[5]), n); assert p_last == F(3, 5)
assert p_last * F(1, 2) + (1 - p_last) * 1 == F(7, 10) == F(3, 10) + F(4, 10)

# Solution 2: the gap. Every move is +-1, starts and ends at 0, exactly 3 untied right in EVERY order
for o in os_:
    _, ur, t, _, g = game(o, 3, 3)
    assert g[0] == 0 and g[-1] == 0
    assert all(abs(g[i + 1] - g[i]) == 1 for i in range(6))
    assert ur == 3, o
    assert sum(1 for i in range(6) if g[i + 1] < g[i]) == 3
# ties only before cards 1, 3, 5, with chances 1, 3/5, 3/5
tie_at = [F(sum(1 for o in os_ if o[:k].count('R') * 2 == k), n) for k in range(6)]
assert tie_at == [F(1), 0, F(3, 5), 0, F(3, 5), 0], tie_at
ET = sum(tie_at); assert ET == F(11, 5)
assert 3 + ET / 2 == F(41, 10) and ET / 2 == F(11, 10)

# Traps (as "what you'd get if")
assert 3 + F(1, 2) == F(7, 2)                       # A: only the first tie
assert 3 + F(1, 2) * (1 + F(3, 5)) == F(19, 5)      # B: missed one later tie
assert 3 + F(1, 2) * (1 + F(3, 5)) == 3 + F(4, 5)
assert 3 + F(3, 2) == F(9, 2)                       # D: ties before 1, 3, 5 every time
assert 3 + F(11, 5) == F(26, 5)                     # E: every tie counted right

# ---- variant: 2 red + 4 black ----
vs, vn, VE = solve(2, 4)
assert vn == 15
assert VE == F(67, 15), VE
for o in vs:
    _, ur, t, _, g = game(o, 2, 4)
    assert g[0] == 2 and g[-1] == 0
    assert ur == 4, o
    ups = sum(1 for i in range(6) if g[i + 1] > g[i]); downs = 6 - ups
    assert (ups, downs) == (2, 4)
vtie = [F(sum(1 for o in vs if (2 - o[:k].count('R')) == (4 - o[:k].count('B'))), vn) for k in range(6)]
assert vtie == [0, 0, F(2, 5), 0, F(8, 15), 0], vtie
assert F(4, 6) * F(3, 5) == F(2, 5)
assert sum(1 for o in vs if o[4] != o[5]) == 8           # 8 of 15 red placements put one red in the last two
assert F(2, 5) + F(8, 15) == F(14, 15)
assert 4 + F(7, 15) == F(67, 15)
print("main:", E, "per card:", [str(x) for x in per_card], "ties:", ET)
print("variant (2R 4B):", VE)
print("all checks pass")
