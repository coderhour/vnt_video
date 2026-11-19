"""Verify c1-946: two fair dice; P(sum divides product). Run: python3 verify.py"""
import json, subprocess
from fractions import Fraction as F
from itertools import product

ROOT = "/home/brad/code/vnt_video"
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_counting_template:c1-946"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
CHOICES = [F(1, 12), F(1, 9), F(5, 36), F(1, 6), F(7, 36)]

def works(a, b):
    return (a * b) % (a + b) == 0

D = range(1, 7)
rolls = list(product(D, D))
assert len(rolls) == 6 * 6 == 36
win = [r for r in rolls if works(*r)]
print("winning rolls:", win)
assert sorted(win) == [(2, 2), (3, 6), (4, 4), (6, 3), (6, 6)]
ans = F(len(win), 36)
assert ans == F(5, 36) and CHOICES.index(ans) == q["correct_index"] == 2
print("answer 5/36 = choice C, matches correct_index")

# Solution 1: list by sum (unordered pairs a <= b), sum and product of each
by_sum = {}
for a in D:
    for b in D:
        if a <= b:
            by_sum.setdefault(a + b, []).append((a, b, a * b, works(a, b)))
for s in sorted(by_sum):
    print(f"sum {s:2}:", [(f"{a},{b}", p, "YES" if ok else "no") for a, b, p, ok in by_sum[s]])
assert [p for *_, p, _ in [(a, b, p, ok) for a, b, p, ok in by_sum[5]]] == [4, 6]
assert [p for a, b, p, ok in by_sum[6]] == [5, 8, 9]
assert [p for a, b, p, ok in by_sum[7]] == [6, 10, 12]
assert [p for a, b, p, ok in by_sum[8]] == [12, 15, 16]
assert [p for a, b, p, ok in by_sum[9]] == [18, 20]
assert [p for a, b, p, ok in by_sum[10]] == [24, 25]
assert [p for a, b, p, ok in by_sum[11]] == [30]
assert [p for a, b, p, ok in by_sum[12]] == [36]
assert by_sum[2] == [(1, 1, 1, False)] and by_sum[3] == [(1, 2, 2, False)]
assert by_sum[4] == [(1, 3, 3, False), (2, 2, 4, True)]
unordered_win = [(a, b) for s in by_sum for a, b, p, ok in by_sum[s] if ok]
assert sorted(unordered_win) == [(2, 2), (3, 6), (4, 4), (6, 6)]  # 4 pairs, (3,6) counts twice -> 5 rolls
assert 18 // 9 == 2 and 36 // 12 == 3 and 16 // 8 == 2 and 4 // 4 == 1

# Solution 2: prime sums knocked out; doubles batch; then few unequal pairs
primes = [s for s in range(2, 13) if all(s % d for d in range(2, s))]
assert primes == [2, 3, 5, 7, 11]
for a, b in rolls:
    if a + b in primes:
        assert not works(a, b) and a < a + b and b < a + b  # each die smaller than the sum
left = [s for s in range(2, 13) if s not in primes]
assert left == [4, 6, 8, 9, 10, 12]
# doubles: sum 2a, product a*a, product / sum = a/2 -> whole iff a even
for a in D:
    assert works(a, a) == (a % 2 == 0)
    assert F(a * a, 2 * a) == F(a, 2)
dbl_ok = [a for a in D if works(a, a)]
assert dbl_ok == [2, 4, 6]
unequal = [(a, b) for a in D for b in D if a < b and a + b in left]
print("unequal pairs with non-prime sum:", unequal)
assert unequal == [(1, 3), (1, 5), (2, 4), (2, 6), (3, 5), (3, 6), (4, 5), (4, 6)]
assert len(unequal) == 8
assert [(a, b) for a, b in unequal if works(a, b)] == [(3, 6)]
assert 3 + 6 == 9 and 3 * 6 == 18
# count: 3 doubles + (3,6) two ways = 5
assert len(dbl_ok) + 2 == 5

# Hook: doubles vs sum-divides-product
doubles = [r for r in rolls if r[0] == r[1]]
assert len(doubles) == 6 and len(win) == 5 and len(win) < len(doubles)
print("hook: doubles 6/36 beat sum-divides-product 5/36, by one roll")

# Traps (each story -> its choice)
# A 1/12: only the equal pairs that work: (2,2),(4,4),(6,6)
tA = [r for r in win if r[0] == r[1]]
assert F(len(tA), 36) == F(3, 36) == F(1, 12) == CHOICES[0]
# B 1/9: count (3,6) only once (second die at least the first): 4 rolls
tB = [r for r in win if r[0] <= r[1]]
assert len(tB) == 4 and F(4, 36) == F(1, 9) == CHOICES[1]
# D 1/6: what you'd get if you thought every double works and missed (3,6) -> 6 doubles
assert F(len(doubles), 36) == F(1, 6) == CHOICES[3]
# E 7/36: what you'd get if every double worked AND (3,6),(6,3) counted... = 8 -> not 7. Story used:
#   every double "works" (6) plus (3,6) counted once (forgot (6,3)) = 7
tE = doubles + [(3, 6)]
assert len(tE) == 7 and F(7, 36) == CHOICES[4]
# checks named in the trap lines: (3,3): 6 into 9 no; (1,1): 2 into 1 no; (5,5): 10 into 25 no
assert not works(3, 3) and not works(1, 1) and not works(5, 5)

# Variant: two fair eight-sided dice numbered 1..8
D8 = range(1, 9)
r8 = list(product(D8, D8))
assert len(r8) == 64
w8 = [r for r in r8 if works(*r)]
print("variant winners:", w8)
assert sorted(w8) == [(2, 2), (3, 6), (4, 4), (6, 3), (6, 6), (8, 8)]
assert F(len(w8), 64) == F(6, 64) == F(3, 32)
primes8 = [s for s in range(2, 17) if all(s % d for d in range(2, s))]
assert primes8 == [2, 3, 5, 7, 11, 13]
assert [a for a in D8 if works(a, a)] == [2, 4, 6, 8]
assert [(a, b) for a in D8 for b in D8 if a < b and works(a, b)] == [(3, 6)]
print("variant: 6/64 = 3/32")
print("ALL CHECKS PASS")

# Extra numbers said in the script
assert works(2, 2) and (2 + 2, 2 * 2) == (4, 4)            # asked L1
assert not works(2, 3) and (2 + 3, 2 * 3) == (5, 6)        # asked L2
assert F(25, 10) == F(5, 2) and F(25, 10).denominator != 1  # sol2: five-five
assert all(a * b < a + b for a, b in [(1, 1), (1, 2)])     # sums 2, 3: product too small
assert len(w8) == 4 + 2 == 6                               # variant: 4 doubles + 3-6 two ways
print("extra checks pass")
u8 = [(a, b) for a in D8 for b in D8 if a < b and a + b not in primes8]
assert len(u8) == 17 and sorted({a + b for a, b in u8}) == [4, 6, 8, 9, 10, 12, 14, 15]
print("variant brief grid: 17 unequal pairs")
