"""verify.py for 2026-12-14-tails-never-lead (amc_practice_amc8_counting_template:c1-920).
Lia flips a fair coin 6 times. P(at no moment more tails than heads so far)?"""
from fractions import Fraction as F
from itertools import product
from math import comb

choices = [F(1, 4), F(5, 16), F(11, 32), F(3, 8), F(1, 2)]
correct_index = 1

def leads(seq):
    out, s = [], 0
    for c in seq:
        s += 1 if c == 'H' else -1
        out.append(s)
    return out

def good(seq, floor=0):
    return all(x >= floor for x in leads(seq))

allseq = [''.join(p) for p in product('HT', repeat=6)]
assert len(allseq) == 64 == 2 ** 6
G = [s for s in allseq if good(s)]
assert len(G) == 20 == comb(6, 3)
ans = F(len(G), 64)
assert ans == F(5, 16) == choices[correct_index]
assert [c for c in choices if c == ans] == [F(5, 16)]

# intro hook: HHHTTT has three tails in a row, tails never ahead
assert good('HHHTTT') and 'TTT' in 'HHHTTT'
# asked: heads first then later tails can pull ahead (HTT...) -> trap 1/2 example
assert not good('HTTHHH')

# Solution 1: lead ladder, counts per flip per lead (lead>=0)
ladder = {}
for n in range(1, 7):
    cnt = {}
    for p in product('HT', repeat=n):
        if good(p):
            L = leads(p)[-1]
            cnt[L] = cnt.get(L, 0) + 1
    ladder[n] = cnt
assert ladder[1] == {1: 1}
assert ladder[2] == {0: 1, 2: 1}
assert ladder[3] == {1: 1 + 1, 3: 1}
assert ladder[4] == {0: 2, 2: 2 + 1, 4: 1}
assert ladder[5] == {1: 2 + 3, 3: 3 + 1, 5: 1}
assert ladder[6] == {0: 5, 2: 5 + 4, 4: 4 + 1, 6: 1}
assert 5 + 9 + 5 + 1 == 20 and F(20, 64) == F(5, 16)
# rule: each spot = below + above (from previous column)
for n in range(2, 7):
    for L, v in ladder[n].items():
        assert v == ladder[n - 1].get(L - 1, 0) + ladder[n - 1].get(L + 1, 0), (n, L)

# Solution 2: bad orders by first moment tails pulls ahead
def first_bad(seq):
    for i, x in enumerate(leads(seq)):
        if x < 0:
            return i + 1
    return None
fb = {}
for s in allseq:
    k = first_bad(s)
    if k:
        fb[k] = fb.get(k, 0) + 1
assert set(fb) == {1, 3, 5}
assert fb[1] == 32 == 2 ** 5
assert fb[3] == 8 == 2 * 2 * 2
safe_ties_4 = [''.join(p) for p in product('HT', repeat=4) if good(p) and leads(p)[-1] == 0]
assert sorted(safe_ties_4) == ['HHTT', 'HTHT']
safe_ties_2 = [''.join(p) for p in product('HT', repeat=2) if good(p) and leads(p)[-1] == 0]
assert safe_ties_2 == ['HT']
assert fb[5] == 4 == 2 * 2
assert 32 + 8 + 4 == 44 and 64 - 44 == 20

# Traps (stories as spoken)
# 1/2: only checked flip one
assert F(sum(1 for s in allseq if s[0] == 'H'), 64) == F(1, 2)
# 3/8: missed flip-five bad orders -> bad 40, 24/64
assert 32 + 8 == 40 and 64 - 40 == 24 and F(24, 64) == F(3, 8)
# 11/32: forgot sixth flip free -> flip five gives 2 bad, bad 42, good 22
assert 2 * 1 == 2 and 32 + 8 + 2 == 42 and 64 - 42 == 22 and F(22, 64) == F(11, 32)
# 1/4: only tied endings: 20 tied orders, 5 safe
tied = [s for s in allseq if s.count('H') == 3]
assert len(tied) == 20 and sum(good(s) for s in tied) == 5 and F(5, 20) == F(1, 4)

# Variant: heads strictly ahead after every flip (6 flips)
V = [s for s in allseq if all(x >= 1 for x in leads(s))]
assert len(V) == 10 == 5 + 4 + 1 == sum(ladder[5].values())
assert all(s[0] == 'H' for s in V)
# rest 5 flips never below lead one == 5-flip good orders
assert len(V) == sum(1 for p in product('HT', repeat=5) if good(p))
assert F(10, 64) == F(5, 32)
assert F(5, 32) not in choices

print("OK: answer 5/16 (choice B, index 1); variant 5/32")
assert comb(6, 3) == 20 and ladder[6][0] == 5
