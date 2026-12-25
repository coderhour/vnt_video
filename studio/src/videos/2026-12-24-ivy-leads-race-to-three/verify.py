"""amc_practice_amc8_counting_template:c1-913: race to 3, Ivy leads 1-0, fair coin. P(Ivy wins)?"""
from fractions import Fraction as F
from itertools import product, combinations
CHOICES = [F(1, 2), F(5, 8), F(2, 3), F(11, 16), F(3, 4)]

def p(i, j, n):                       # exact chance Ivy reaches n first from i-j
    return F(1) if i == n else F(0) if j == n else (p(i + 1, j, n) + p(i, j + 1, n)) / 2
def endings(i, j, n, s=""):           # every real game, stopped at the win
    if n in (i, j): return [(s, i == n)]
    return endings(i + 1, j, n, s + "H") + endings(i, j + 1, n, s + "T")
def lists(k): return ["".join(x) for x in product("HT", repeat=k)]
def winner(s, i, j, n):               # play a list from i-j, ignoring flips after the win
    for c in s:
        i, j = i + (c == "H"), j + (c == "T")
        if n in (i, j): return i == n

ans = p(1, 0, 3); assert CHOICES.index(ans) == 3 and ans == F(11, 16)
E = endings(1, 0, 3)
# Solution 1: no winner yet = at most 1 new head and 2 tails, so at most 3 flips; flip 4 settles it
open_ = [s for k in range(6) for s in lists(k) if winner(s, 1, 0, 3) is None]
assert max(s.count("H") for s in open_) == 1 and max(s.count("T") for s in open_) == 2 and max(map(len, open_)) == 3
assert max(len(s) for s, _ in E) == 4
L = lists(4); assert len(L) == 2 * 2 * 2 * 2 == 16
W = [s for s in L if winner(s, 1, 0, 3)]
assert all(winner(s, 1, 0, 3) is not None for s in L)
assert W == [s for s in L if s.count("H") >= 2] and all(s.count("T") <= 2 for s in W) and all(s.count("T") >= 3 for s in L if s not in W)
by = {h: sum(s.count("H") == h for s in W) for h in (2, 3, 4)}
assert by == {2: 6, 3: 4, 4: 1} and len(W) == 11 == 6 + 4 + 1
spoken = [(1, 2), (1, 3), (1, 4), (2, 3), (2, 4), (3, 4)]
assert spoken == list(combinations(range(1, 5), 2)) == sorted(tuple(i + 1 for i in range(4) if s[i] == "H") for s in W if s.count("H") == 2)
# Solution 2: real endings
wins = {k: [s for s, w in E if w and len(s) == k] for k in range(1, 5)}
assert wins[1] == [] and wins[2] == ["HH"] and len(wins[3]) == 2 and len(wins[4]) == 3
assert all(s[-1] == "H" and s[:-1].count("H") == 1 for k in (3, 4) for s in wins[k])
six = [len(wins[k]) * F(1, 2 ** k) * 16 for k in (2, 3, 4)]
assert six == [4, 4, 3] and sum(six) / 16 == ans
# Traps
assert p(0, 0, 3) == CHOICES[0] and p(1, 0, 3) > p(0, 0, 3)
assert F(len([s for s in W if s != "HHHH"]), 16) == F(10, 16) == CHOICES[1]
assert 16 % 3 != 0 and all(F(k, 16) != CHOICES[2] for k in range(17))
assert p(2, 1, 3) == CHOICES[4] and [s for s, w in endings(2, 1, 3) if not w] == ["TT"]
# Variant: first to 4, Ivy leads 2-0
v = p(2, 0, 4); assert v == F(13, 16) == F(26, 32)
o = [s for k in range(7) for s in lists(k) if winner(s, 2, 0, 4) is None]
assert max(s.count("H") for s in o) == 1 and max(s.count("T") for s in o) == 3 and max(map(len, o)) + 1 == 5
lose = [s for s in lists(5) if not winner(s, 2, 0, 4)]
assert len(lists(5)) == 2 ** 5 == 32 and sorted(s.count("H") for s in lose) == [0, 1, 1, 1, 1, 1] and 32 - len(lose) == 26
assert v not in CHOICES
assert lose == [s for s in lists(5) if s.count('H') < 2]          # losses = fewer than two heads
print("answer", ans, "D | variant", v)
