"""Verify: fewest numbers from 1..10 so two different groups surely have equal sums. Answer 5 (choice C)."""
import json
from itertools import combinations as C

def groups(s):
    return [g for k in range(1, len(s) + 1) for g in C(s, k)]

def tie_free(s):
    sums = [sum(g) for g in groups(s)]
    return len(set(sums)) == len(sums)

def fewest(n):
    k = 1
    while any(tie_free(s) for s in C(range(1, n + 1), k)):
        k += 1
    return k

# --- bank answer ---
bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-632')
assert fewest(10) == 5
assert q['choices'][q['correct_index']] == '\\(5\\)'

# --- Part 1: 1, 2, 4, 8 has 15 groups and 15 different sums (1..15) ---
assert tie_free((1, 2, 4, 8))
assert sorted(sum(g) for g in groups((1, 2, 4, 8))) == list(range(1, 16))
assert tie_free((3, 5, 6, 7))          # another tie-free four (not needed on screen)
assert not tie_free((1, 2, 3))          # 1 + 2 = 3
assert tie_free((1, 2, 4))              # three numbers can dodge too -> choice A fails

# --- Part 2: every 5 numbers tie; the number-line jumps argument ---
def stretch_rule_tie(s):
    """Points 0 < a < ... ; two equal-length stretches with 4 different endpoints -> tie."""
    pts = (0,) + tuple(sorted(s))
    st = [(p, q) for p, q in C(pts, 2)]
    for (p, q), (r, t) in C(st, 2):
        if q - p == t - r and len({p, q, r, t}) == 4:
            left = {p, t} - {0}
            right = {q, r} - {0}
            assert left and right and sum(left) == sum(right) and left != right
            return True
    return False

for s in C(range(1, 11), 5):
    assert not tie_free(s)
    assert stretch_rule_tie(s)          # the rule alone always finds a tie

# example stretches on screen: 3->5 and 7->9 ; 0->4 and 6->10
assert 3 + 9 == 5 + 7 and 4 + 6 == 10

# jump-length bookkeeping: five jumps, total = largest number <= 10
assert 1 + 2 + 3 + 4 + 5 == 15
# multisets of five jump lengths, each length at most twice, total <= 10
from itertools import combinations_with_replacement as CR
pats = [m for m in CR(range(1, 11), 5) if sum(m) <= 10 and all(m.count(v) <= 2 for v in m)]
assert pats == [(1, 1, 2, 2, 3), (1, 1, 2, 2, 4), (1, 1, 2, 3, 3)], pats

# claim: any jump order where equal lengths sit side by side still has a tie via the rule
from itertools import permutations
def order_ties(order):
    pts = [0]
    for g in order: pts.append(pts[-1] + g)
    return stretch_rule_tie(tuple(pts[1:]))
for m in pats:
    for o in set(permutations(m)):
        assert order_ties(o)

# --- traps ---
n5 = 31; max5 = 10 + 9 + 8 + 7 + 6      # 31 groups, sums up to 40: pigeonhole says nothing
assert 2**5 - 1 == n5 and max5 == 40 and n5 <= max5
n6 = 63; max6 = 10 + 9 + 8 + 7 + 6 + 5  # 63 groups, sums 1..45: pigeonhole forces a tie
assert 2**6 - 1 == n6 and max6 == 45 and n6 > max6

# --- variant: numbers 1..6 -> answer 4 ---
assert fewest(6) == 4
assert tie_free((1, 2, 4))
assert 1 + 2 + 3 + 4 == 10 > 6 and 1 + 1 + 2 + 2 == 6
pv = [m for m in CR(range(1, 7), 4) if sum(m) <= 6 and all(m.count(v) <= 2 for v in m)]
assert pv == [(1, 1, 2, 2)], pv
for o in set(permutations((1, 1, 2, 2))):
    assert order_ties(o)
for s in C(range(1, 7), 4):
    assert stretch_rule_tie(s)
# the one tight case: jumps 1,1,2,2 end at 6, e.g. 1,2,4,6 : 2 + 4 = 6
assert not tie_free((1, 2, 4, 6))
print("all checks pass: answer 5, variant 4")
