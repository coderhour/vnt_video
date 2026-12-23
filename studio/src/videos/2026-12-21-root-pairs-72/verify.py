"""Verify amc_practice_amc8_arithmetic_template:c1-684 and every number the narration states.

How many ordered pairs of positive whole numbers (a, b) satisfy sqrt(a) + sqrt(b) = sqrt(72)?
Choices: 2, 3, 5, 6, 7; correct_index 2 -> 5.
"""
from fractions import Fraction
from math import isqrt, sqrt

CHOICES = [2, 3, 5, 6, 7]
CORRECT_INDEX = 2


def is_sq(n):
    return n >= 0 and isqrt(n) ** 2 == n


def pairs(n, allow_zero=False):
    """Exact brute force: sqrt(a) + sqrt(b) = sqrt(n) for whole a, b.
    Exactness: sqrt(a) = sqrt(n) - sqrt(b)  =>  a = n + b - 2 sqrt(n b), so n*b must be a perfect square
    and then a = n + b - 2*isqrt(n*b) with sqrt(b) <= sqrt(n). We check the float equation too."""
    lo = 0 if allow_zero else 1
    out = []
    for b in range(lo, n + 1):
        for a in range(lo, n + 1):
            if abs(sqrt(a) + sqrt(b) - sqrt(n)) < 1e-9:
                # exact confirmation: squaring twice, (n - a - b)^2 = 4ab and n >= a + b
                assert n - a - b >= 0 and (n - a - b) ** 2 == 4 * a * b
                out.append((a, b))
    # cross-check: exact algebraic test over all whole a, b
    exact = [(a, b) for a in range(lo, n + 1) for b in range(lo, n + 1)
             if n - a - b >= 0 and (n - a - b) ** 2 == 4 * a * b]
    assert sorted(out) == sorted(exact), (out, exact)
    return sorted(out)


# ---- main question ----
P = pairs(72)
print("pairs:", P)
assert P == [(2, 50), (8, 32), (18, 18), (32, 8), (50, 2)]
ANSWER = len(P)
assert ANSWER == 5 == CHOICES[CORRECT_INDEX]

# sol1-simplify: 72 = 36 * 2, root 36 = 6, root 72 = 6 root 2
assert 36 * 2 == 72 and isqrt(36) == 6
assert abs(sqrt(72) - 6 * sqrt(2)) < 1e-12
# sol1-blocks: k root 2 = root(2 k^2): 2->8, 3->18, 4->32, 5->50 ; "root four times root two" = root 8
for k, v in [(1, 2), (2, 8), (3, 18), (4, 32), (5, 50)]:
    assert k * k * 2 == v
assert 4 * 2 == 8
# splits of 6 blocks into two parts, each at least one block, give exactly the pairs
splits = [(x, 6 - x) for x in range(1, 6)]
assert [(2 * x * x, 2 * y * y) for x, y in splits] == P
# the five split lines as spoken: 1+5, 2+4, 3+3, then 4+2, 5+1 (swaps)
assert splits == [(1, 5), (2, 4), (3, 3), (4, 2), (5, 1)]

# sol2: a = 72 + b - 2 root72 root b ; 2 root 72 = 2 * 6 root 2 = 12 root 2 -> a = 72 + b - 12 root(2b)
for a, b in P:
    assert a == 72 + b - 12 * isqrt(2 * b) and is_sq(2 * b)
assert 2 * 6 == 12
# root(2b) whole <=> 2b a perfect square (root of a whole number is whole or irrational)
# b < 72 (root a > 0), so 2b < 144; even squares below 144
even_sq = [s for s in range(1, 144) if is_sq(s) and s % 2 == 0]
assert even_sq == [4, 16, 36, 64, 100]
assert [s // 2 for s in even_sq] == [2, 8, 18, 32, 50]
# no b in 1..71 outside that list gives a whole a
for b in range(1, 72):
    a = Fraction(72 + b) - 12 * Fraction(isqrt(2 * b)) if is_sq(2 * b) else None
    if b in (2, 8, 18, 32, 50):
        assert a is not None and a == (72 + b - 12 * isqrt(2 * b)) and a > 0
    else:
        assert a is None
# b = 72 would make a = 0 (not positive); 2b = 144
assert 72 + 72 - 12 * isqrt(144) == 0

# ---- traps ----
# 7: let zero in -> adds (0, 72) and (72, 0)
Pz = pairs(72, allow_zero=True)
assert len(Pz) == 7 and set(Pz) - set(P) == {(0, 72), (72, 0)}
# 3: each pair once, without order: {2,50}, {8,32}, {18,18}
unordered = {tuple(sorted(p)) for p in P}
assert unordered == {(2, 50), (8, 32), (18, 18)} and len(unordered) == 3
# 6: first part runs from one to six blocks -> six splits; six blocks leaves zero for b
six = [(x, 6 - x) for x in range(1, 7)]
assert len(six) == 6 and six[-1] == (6, 0) and 2 * 6 * 6 == 72
# 2: only pairs of different numbers, without order
assert len({p for p in unordered if p[0] != p[1]}) == 2
# perfect-squares-only hunt finds none (root 72 isn't whole)
assert not is_sq(72)
assert [(a, b) for a, b in P if is_sq(a) and is_sq(b)] == []
assert [(a, b) for a in range(1, 73) for b in range(1, 73)
        if is_sq(a) and is_sq(b) and isqrt(a) + isqrt(b) == sqrt(72)] == []
# every wrong choice is covered
assert sorted([7, 3, 6, 2]) == sorted(c for c in CHOICES if c != ANSWER)

# ---- variant: root a + root b = root 75 ----
V = pairs(75)
print("variant pairs:", V)
assert V == [(3, 48), (12, 27), (27, 12), (48, 3)]
VARIANT_ANSWER = len(V)
assert VARIANT_ANSWER == 4
assert 25 * 3 == 75 and isqrt(25) == 5
for k, v in [(1, 3), (2, 12), (3, 27), (4, 48)]:
    assert k * k * 3 == v
assert [(x, 5 - x) for x in range(1, 5)] == [(1, 4), (2, 3), (3, 2), (4, 1)]

print("ANSWER", ANSWER, "VARIANT", VARIANT_ANSWER, "all checks pass")
