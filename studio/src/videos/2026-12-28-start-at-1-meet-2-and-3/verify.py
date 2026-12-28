"""Verify amc_practice_amc10_counting_template:c5-148 (2 and 3 both in the loop through 1, orders of 1..8)."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial
from pathlib import Path


def lst(p):
    """The list 1, f(1), f(f(1)), ... before 1 comes back; p[x - 1] = f(x)."""
    out, x = [1], p[0]
    while x != 1:
        out.append(x)
        x = p[x - 1]
    return out


def prob(n, test):
    return F(sum(test(set(lst(p))) for p in permutations(range(1, n + 1))), factorial(n))


both = lambda s: {2, 3} <= s
only2 = lambda s: 2 in s and 3 not in s

# --- Answer, all 8! orders ---
ans = prob(8, both)
choices = [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(3, 4)]
assert ans == F(1, 3) and choices.index(ans) == 1  # B

# --- Example on screen ---
ex = (4, 1, 7, 2, 6, 5, 8, 3)
assert sorted(ex) == list(range(1, 9)) and lst(ex) == [1, 4, 2]  # 3 is not in it
assert (ex[2], ex[6], ex[7]) == (7, 8, 3) and (ex[4], ex[5]) == (6, 5)

# --- Solution 1 ---
cnt = Counter(len(lst(p)) for p in permutations(range(1, 9)))
assert all(F(cnt[k], factorial(8)) == F(1, 8) for k in range(1, 9))
assert F(7, 8) * F(1, 7) == F(7, 8) * F(6, 7) * F(1, 6) == F(1, 8)
for k in range(1, 9):
    given = F(sum(len(s) == k and both(set(s)) for s in map(lst, permutations(range(1, 9)))), cnt[k])
    assert given == F(k - 1, 7) * F(k - 2, 6) == F((k - 1) * (k - 2), 42)
    assert given == (F(comb(5, k - 3), comb(7, k - 1)) if k >= 3 else 0)
tops = [(k - 1) * (k - 2) for k in range(1, 9)]
assert tops == [0, 0, 2, 6, 12, 20, 30, 42] and sum(tops) == 112
assert 8 * 42 == 336 == 3 * 112


# --- Solution 2: erasing the biggest number is n-to-1 and keeps 2, 3 membership ---
def erase(p):
    n = len(p)
    return tuple(p[n - 1] if v == n else v for v in p[:-1])


assert erase(ex) == (4, 1, 7, 2, 6, 5, 3)  # 3 -> 7 -> 8 -> 3 becomes 3 -> 7 -> 3
for n in range(4, 9):
    pre = Counter()
    for p in permutations(range(1, n + 1)):
        q = erase(p)
        pre[q] += 1
        assert {2, 3} & set(lst(p)) == {2, 3} & set(lst(q))
    assert len(pre) == factorial(n - 1) and set(pre.values()) == {n}
small = list(permutations((1, 2, 3)))
assert len(small) == 6
assert [p for p in small if both(set(lst(p)))] == [(2, 3, 1), (3, 1, 2)]  # 1->2->3->1, 1->3->2->1
for n in (8, 80):  # "eight or eighty"
    assert F(sum((k - 1) * (k - 2) for k in range(1, n + 1)), n * (n - 1) * (n - 2)) == F(1, 3)

# --- Traps ---
one = prob(8, lambda s: 2 in s)
assert one == F(1, 2) == prob(2, lambda s: 2 in s) == choices[2]  # C
assert one * one == F(1, 4) == choices[0]                         # A
assert ans / one == F(2, 3) and F(1, 2) * F(2, 3) == ans
assert prob(8, lambda s: bool(s & {2, 3})) == F(2, 3) == choices[3]  # D
assert sum(bool(set(lst(p)) & {2, 3}) for p in small) == 4
assert 1 - (1 - one) ** 2 == 1 - F(1, 4) == F(3, 4) == choices[4]  # E

# --- Variant: orders of 1..10, 2 in the list but not 3 ---
assert [p for p in small if only2(set(lst(p)))] == [(2, 1, 3)]
assert all(prob(n, only2) == F(1, 6) for n in range(3, 9))
var = F(1, 10) * sum(F(k - 1, 9) * F(10 - k, 8) for k in range(1, 11))  # exact for n = 10
assert var == F(1, 6)

# --- Script and bank ---
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [t for s in n['scenes'] for t in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('all checks pass: answer 1/3 (B); variant 1/6;', len(lines), 'lines')
