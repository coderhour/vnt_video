"""verify.py: amc_practice_amc10_algebra_template:c6-089 (board 2..10, merge a,b -> (a+b)/(1+ab))."""
from fractions import Fraction as F
from itertools import combinations
import random

def merge(a, b):
    return (a + b) / (1 + a * b)

def score(x):
    return (1 - x) / (1 + x)

# --- Brute force: every merge order (all pair choices) gives the same last number ---
def all_results(board):
    seen = set()
    memo = {}
    def go(t):
        if len(t) == 1:
            seen.add(t[0]); return
        if t in memo: return
        memo[t] = True
        for i, j in combinations(range(len(t)), 2):
            rest = [t[k] for k in range(len(t)) if k not in (i, j)]
            go(tuple(sorted(rest + [merge(t[i], t[j])])))
    go(tuple(sorted(board)))
    return seen

# full brute force on smaller boards, random orders on 2..10
for n in range(3, 8):
    r = all_results([F(k) for k in range(2, n + 1)])
    assert len(r) == 1, (n, r)
random.seed(1)
res10 = set()
for _ in range(3000):
    b = [F(k) for k in range(2, 11)]
    while len(b) > 1:
        i, j = random.sample(range(len(b)), 2)
        x = merge(b[i], b[j])
        b = [b[k] for k in range(len(b)) if k not in (i, j)] + [x]
    res10.add(b[0])
assert res10 == {F(28, 27)}, res10

choices = [F(27, 28), F(54, 55), F(55, 54), F(28, 27), F(10, 9)]
correct_index = 3
assert choices[correct_index] == F(28, 27)
assert all(c != F(28, 27) for i, c in enumerate(choices) if i != correct_index)

# --- Solution 1 numbers, as spoken ---
assert score(F(2)) == F(-1, 3)
assert score(F(3)) == F(-2, 4)            # "minus two over four"
assert F(2 + 3) == 5 and 1 + 2 * 3 == 7
assert merge(F(2), F(3)) == F(5, 7)
assert (1 - F(5, 7)) == F(2, 7) and (1 + F(5, 7)) == F(12, 7)
assert score(F(5, 7)) == F(2, 12) == F(-1, 3) * F(-2, 4)
# identity checks (symbolic via many random rationals)
for _ in range(200):
    a = F(random.randint(-50, 50), random.randint(1, 30)); b = F(random.randint(-50, 50), random.randint(1, 30))
    if 1 + a * b == 0 or merge(a, b) == -1: continue
    x = merge(a, b)
    assert 1 - x == (1 + a * b - a - b) / (1 + a * b) == (1 - a) * (1 - b) / (1 + a * b)
    assert 1 + x == (1 + a) * (1 + b) / (1 + a * b)
    if a != -1 and b != -1:
        assert score(x) == score(a) * score(b)
scores = [score(F(k)) for k in range(2, 11)]
assert scores[0] == F(-1, 3) and scores[-1] == F(-9, 11)
assert [(1 - k, 1 + k) for k in range(2, 11)][1] == (-2, 4)
assert all(s < 0 for s in scores) and len(scores) == 9
P = 1
for s in scores: P *= s
assert P == F(-1 * 2, 10 * 11) == F(-1, 55)
# solve: 55 - 55x = -1 - x -> 54x = 56
x = F(28, 27)
assert 55 - 55 * x == -1 - x and 54 * x == 56 and F(56, 54) == x
assert score(x) == F(-1, 55)

# --- Solution 2: shrink the board ---
assert merge(F(5, 7), F(4)) == F(11, 9)
assert merge(F(11, 9), F(5)) == F(14, 16) == F(7, 8)
sums = [2 + 3, 2 + 3 + 4, 2 + 3 + 4 + 5]
assert sums == [5, 9, 14]
# pattern: board 2..n, S = sum; even count -> S/(S+2), odd count -> (S+2)/S
for n in range(3, 16):
    board = list(range(2, n + 1)); S = sum(board)
    r = F(2)
    for k in board[1:]:
        r = merge(r, F(k))
    exp = F(S, S + 2) if len(board) % 2 == 0 else F(S + 2, S)
    assert r == exp, (n, r, exp)
assert sum(range(2, 11)) == 54 and len(range(2, 11)) == 9
assert F(56, 54) == F(28, 27)

# --- Traps (score test) ---
assert score(F(27, 28)) == F(1, 55)                 # A: dropped minus sign (bank)
assert (1 - F(1, 55)) / (1 + F(1, 55)) == F(27, 28) # solving with +1/55
assert 1 - F(1, 55) == F(54, 55)                    # B: "one minus one over fifty-five"
assert score(F(54, 55)) == F(1, 109)
assert F(54 + 1, 54) == F(55, 54)                   # C: pattern with "sum plus one"
assert score(F(55, 54)) == F(-1, 109)
assert F(10, 9) == F(10) / F(9)                     # E: last number over the one before
assert score(F(10, 9)) == F(-1, 19)

# --- Variant: board 3..8, five moves ---
vb = [F(k) for k in range(3, 9)]
assert len(vb) - 1 == 5
vres = all_results(vb)
assert vres == {F(11, 13)}, vres
vs = [score(F(k)) for k in range(3, 9)]
assert vs[0] == F(-2, 4) and vs[-1] == F(-7, 9) and len(vs) == 6
VP = 1
for s in vs: VP *= s
assert VP == F(2 * 3, 8 * 9) == F(1, 12)
y = F(11, 13)
assert 12 - 12 * y == 1 + y and 13 * y == 11 and score(y) == F(1, 12)
print("all checks pass: answer 28/27 (choice D, index 3); variant 11/13")
