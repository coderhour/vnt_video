"""verify.py for 2026-12-15-pay-to-redraw (amc_practice_amc10_mock_test_template:c2-113).
Cards 1..n; draw; keep (win the number) or pay `fee` and redraw (card goes back). Max expected net gain."""
from fractions import Fraction as F
from itertools import combinations

def keepset_value(cards, keep, fee=1):
    # V = P(keep)*avg(kept) + P(redraw)*(V - fee)  ->  V = (sum kept - fee*#rejected) / #kept
    k = len(keep); r = len(cards) - k
    return F(sum(keep) - fee * r, k)

def brute(n, fee=1):
    cards = list(range(1, n + 1)); best = None; arg = []
    for k in range(1, n + 1):
        for keep in combinations(cards, k):
            v = keepset_value(cards, keep, fee)
            if best is None or v > best: best, arg = v, [keep]
            elif v == best: arg.append(keep)
    return best, arg

def value_iteration(n, fee=1, iters=400):
    V = F(0)
    for _ in range(iters):
        V = sum(max(F(c), V - fee) for c in range(1, n + 1)) / n
        V = F(V).limit_denominator(10**6)
    return V

def cutoff(n, t, fee=1):
    keep = list(range(t, n + 1)); k = len(keep)
    avg = F(sum(keep), k); draws = F(n, k); paid = (draws - 1) * fee
    return avg, draws, paid, avg - paid

choices = [F(11, 2), F(20, 3), F(41, 6), F(7), F(8)]
correct_index = 3

# ---- main question ----
best, arg = brute(10)
assert best == choices[correct_index] == 7, best
assert sorted(arg) == [(6, 7, 8, 9, 10), (7, 8, 9, 10)], arg   # two best plans (tie on card 6), one answer
assert abs(float(value_iteration(10)) - 7) < 1e-6

# Solution 1: cutoff six. They add to forty; ten draws hit each card once: 5 keepers end games, 5 paid redraws -> 5 dollars / 5 games
assert 6+7+8+9+10 == 40 and F(40, 5) == 8 and F(5, 5) == 1
avg, draws, paid, net = cutoff(10, 6)
assert avg == 8 and draws == 2 and paid == 1 and net == 7
# cutoff seven: four keepers, average eight and a half, ten over four draws, one and a half paid -> 7 again
avg, draws, paid, net = cutoff(10, 7)
assert avg == F(17, 2) and draws == F(10, 4) and paid == F(3, 2) and net == 7
# spoken: ten draws: four keepers end games, six paid redraws -> six dollars over four games = one and a half
assert F(6, 4) == paid
# cutoff eight -> 20/3, cutoff five -> 41/6
assert cutoff(10, 8)[3] == F(20, 3) and cutoff(10, 8)[0] == 9 and cutoff(10, 8)[2] == F(7, 3)
assert cutoff(10, 5)[3] == F(41, 6) and cutoff(10, 5)[0] == F(15, 2) and cutoff(10, 5)[2] == F(2, 3)
# "Every other cutoff is lower still" (lower than 20/3 and 41/6)
table = {t: cutoff(10, t)[3] for t in range(1, 11)}
for t in (1, 2, 3, 4, 9, 10):
    assert table[t] < F(20, 3) and table[t] < F(41, 6), (t, table[t])
print("cutoff table:", {t: str(v) for t, v in table.items()})

# Solution 2: 10V = 6+7+8+9+10 + 5(V-1) -> 10V = 40 + 5V - 5 = 35 + 5V -> 5V = 35 -> V = 7; V-1 = 6 = cutoff
assert 6 + 7 + 8 + 9 + 10 == 40 and 40 - 5 == 35
V = F(35, 5); assert V == 7 and V - 1 == 6
# A six is worth six either way (keep = 6, redraw = V-1 = 6)

# ---- traps (bank choice_notes) ----
assert F(sum(range(1, 11)), 10) == choices[0]           # A: never redraw, plain average
assert cutoff(10, 8)[3] == choices[1]                    # B: keep 8+
assert cutoff(10, 5)[3] == choices[2]                    # C: keep 5+, a five < redraw value 6
assert F(6 + 7 + 8 + 9 + 10, 5) == choices[4]            # E: cutoff six, forgot the payments
assert choices[2] < 7

# ---- variant: six-sided die, pay one dollar to roll again ----
vbest, varg = brute(6)
assert vbest == 4, vbest
assert sorted(varg) == [(3, 4, 5, 6), (4, 5, 6)], varg   # tie on a three
# spoken: cutoff three -> 6V = 3+4+5+6 + 2(V-1) = 18 + 2V - 2 = 16 + 2V -> 4V = 16 -> V = 4; V-1 = 3 = cutoff
assert 3 + 4 + 5 + 6 == 18 and 18 - 2 == 16
Vv = F(16, 4); assert Vv == 4 and Vv - 1 == 3
assert cutoff(6, 3)[3] == 4 and cutoff(6, 4)[3] == 4
assert abs(float(value_iteration(6)) - 4) < 1e-6

# ---- no off-scale concern: no figure ----
print("OK: answer 7 (choice D), variant 4")
