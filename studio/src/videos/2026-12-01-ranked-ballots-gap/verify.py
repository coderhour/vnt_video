"""Verify 2026-12-01-ranked-ballots-gap (amc_practice_amc10_algebra_template:c7-005). Run: python3 verify.py"""
import json
from fractions import Fraction
from itertools import permutations

O = [''.join(p) for p in permutations('ABC')]  # ABC ACB BAC BCA CAB CBA


def pts(o):  # points per ballot: first 2, second 1, third 0
    return {x: 2 - o.index(x) for x in 'ABC'}


def b_over_a(o):
    return o.index('B') < o.index('A')


def comps(n, k):
    if k == 1:
        yield (n,)
        return
    for i in range(n + 1):
        for r in comps(n - i, k - 1):
            yield (i,) + r


def feasible(n, target, excl=()):
    """All ballot mixes (count per order) giving the target points -> (mix, #B above A)."""
    out = []
    for c in comps(n, 6):
        mix = dict(zip(O, c))
        if any(mix[e] for e in excl):
            continue
        tot = {x: sum(m * pts(o)[x] for o, m in mix.items()) for x in 'ABC'}
        if (tot['A'], tot['B'], tot['C']) == target:
            out.append((mix, sum(m for o, m in mix.items() if b_over_a(o))))
    return out


# ---- the bank question ----
bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c7-005')
choices = [0, 7, 8, 12, 15]
assert [c.strip('\\()') for c in q['choices']] == [str(c) for c in choices]

sols = feasible(30, (37, 30, 23))
ks = sorted({k for _, k in sols})
assert ks[0] == 8 and choices[q['correct_index']] == 8
assert ks == list(range(8, 18))
assert 37 + 30 + 23 == 90 == 3 * 30

# ---- Solution 1: the score gap B - A per ballot ----
gap = {o: pts(o)['B'] - pts(o)['A'] for o in O}
assert gap == {'ABC': -1, 'ACB': -2, 'CAB': -1, 'BAC': 1, 'BCA': 2, 'CBA': 1}
assert max(g for o, g in gap.items() if not b_over_a(o)) == -1
assert max(g for o, g in gap.items() if b_over_a(o)) == 2
assert 30 - 37 == -7
for k in range(31):  # best total gap = 2k - (30-k) = 3k - 30 must be >= -7
    assert 2 * k - (30 - k) == 3 * k - 30
    assert (3 * k - 30 >= -7) == (k >= 8)
assert Fraction(23, 3) == 7 + Fraction(2, 3)

# recipe for k = 8
recipe = {'BCA': 8, 'ABC': 14, 'CAB': 7, 'ACB': 1, 'BAC': 0, 'CBA': 0}
assert sum(recipe.values()) == 30
assert 14 * 2 + 7 * 1 + 1 * 2 == 37          # A: 28 + 7 + 2
assert 8 * 2 + 14 * 1 == 30                  # B: 16 + 14
assert 8 * 1 + 7 * 2 + 1 * 1 == 23           # C: 8 + 14 + 1
assert {x: sum(m * pts(o)[x] for o, m in recipe.items()) for x in 'ABC'} == {'A': 37, 'B': 30, 'C': 23}
assert sum(m for o, m in recipe.items() if b_over_a(o)) == 8
assert sum(m * gap[o] for o, m in recipe.items()) == -7
assert (recipe, 8) in sols

# ---- Solution 2: head-to-head counts ----
def h2h(mix, x, y):
    return sum(m for o, m in mix.items() if o.index(x) < o.index(y))

for mix, k in sols:
    assert h2h(mix, 'A', 'B') + h2h(mix, 'A', 'C') == 37  # points = rivals beaten
    assert h2h(mix, 'B', 'A') == k
    assert h2h(mix, 'A', 'C') == 7 + k
    assert h2h(mix, 'C', 'A') == 23 - k
    assert h2h(mix, 'B', 'C') == 30 - k and h2h(mix, 'C', 'B') == k
for o in O:  # C above A => B above A, or C above B
    if o.index('C') < o.index('A'):
        assert b_over_a(o) or o.index('C') < o.index('B')
for k in range(31):
    assert (23 - k <= 2 * k) == (k >= 8)

# ---- traps ----
assert 0 not in ks
no_b_over_a = [o for o in O if not b_over_a(o)]
assert max(pts(o)['B'] for o in no_b_over_a) == 1 and [o for o in no_b_over_a if pts(o)['B'] == 1] == ['ABC']
assert 7 not in ks                                   # round 7 2/3 down
assert 37 - 30 == 7                                  # A's lead in points
no_cab = sorted({k for _, k in feasible(30, (37, 30, 23), excl=('CAB',))})
assert no_cab[0] == 12                               # forgetting C,A,B gives 12
assert 12 in ks and 15 in ks                         # both possible, not least
assert h2h(recipe, 'C', 'A') == 15                   # 15 = C-above-A count in the recipe

# ---- variant: 24 students, A 33, B 22, C 17 ----
assert 33 + 22 + 17 == 72 == 3 * 24
vk = sorted({k for _, k in feasible(24, (33, 22, 17))})
assert vk[0] == 5
assert 22 - 33 == -11 and 2 * 5 - (24 - 5) == 3 * 5 - 24
assert Fraction(13, 3) == 4 + Fraction(1, 3)
assert min(k for k in range(25) if 3 * k - 24 >= -11) == 5
vr = {'BCA': 5, 'ABC': 12, 'CAB': 5, 'ACB': 2, 'BAC': 0, 'CBA': 0}
assert sum(vr.values()) == 24
assert {x: sum(m * pts(o)[x] for o, m in vr.items()) for x in 'ABC'} == {'A': 33, 'B': 22, 'C': 17}
assert sum(m for o, m in vr.items() if b_over_a(o)) == 5

print('all checks pass: answer 8 (choice C), variant 5')
