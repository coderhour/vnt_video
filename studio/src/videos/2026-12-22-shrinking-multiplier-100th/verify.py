"""Checks for 2026-12-22-shrinking-multiplier-100th
Question amc_practice_amc10_algebra_template:c2-067:
a_1 = 2, a_{n+1} = (n+2)/n * a_n + 1. Find a_100.  Choices 14751, 14852, 15048, 15050, 15352; correct_index 3.
"""
from fractions import Fraction as F
import json, subprocess

def seq(a1, N):
    a = {1: F(a1)}
    for n in range(1, N):
        a[n + 1] = F(n + 2, n) * a[n] + 1
    return a

a = seq(2, 101)
assert all(a[n].denominator == 1 for n in a)          # every term is a whole number
# first terms (intro / sol1)
assert [a[n] for n in range(1, 7)] == [2, 7, 15, 26, 40, 57]
# the shown steps
assert F(3, 1) * 2 + 1 == 7 and F(4, 2) * 7 + 1 == 15 and F(5, 3) * 15 + 1 == 26 and F(6, 4) * 26 + 1 == 40
assert F(7, 5) * 40 + 1 == 57                          # the predicted sixth term
# multipliers shrink toward 1
assert [F(n + 2, n) for n in range(1, 6)] == [3, 2, F(5, 3), F(3, 2), F(7, 5)]
assert F(101, 99) > 1
# gaps
gaps = {k: a[k + 1] - a[k] for k in range(1, 100)}
assert [gaps[k] for k in range(1, 6)] == [5, 8, 11, 14, 17]
assert all(gaps[k] == 3 * k + 2 for k in gaps)
assert gaps[99] == 299 and len(gaps) == 99
assert (5 + 299) == 304 and 304 // 2 == 152 and 99 * 152 == 15048
assert sum(gaps.values()) == 15048 and 2 + 15048 == 15050
# answer
assert a[100] == 15050
choices = [14751, 14852, 15048, 15050, 15352]
assert choices.index(a[100]) == 3
# hook: passes ten thousand
assert a[100] > 10000
first_over = min(n for n in a if a[n] > 10000)
assert first_over == 82                                # not narrated; fyi
# solution 2: double, divide by position
assert [2 * a[n] / n for n in range(1, 6)] == [4, 7, 10, 13, 16]
assert all(2 * a[n] / n == 3 * n + 1 for n in a)
assert all(a[n] == F(n * (3 * n + 1), 2) for n in a)
assert F(100 * 301, 2) == 15050
# algebra check of the rule, symbolically via polynomials over many n (and identity expansions)
for n in range(1, 2000):
    lhs = F(n + 2, n) * F(n * (3 * n + 1), 2) + 1
    assert lhs == F((n + 2) * (3 * n + 1), 2) + 1 == F(3 * n * n + 7 * n + 4, 2) == F((n + 1) * (3 * n + 4), 2)
    assert 3 * (n + 1) + 1 == 3 * n + 4
# traps
assert a[99] == 14751                                  # A: one gap too few
assert 2 + 3 * sum(range(1, 100)) == 14852             # B: only the 3k part of each gap
assert sum(range(1, 100)) == 4950 and 3 * 4950 == 14850 and 99 * 2 == 198
assert sum(gaps.values()) == 15048                     # C: forgot a_1
assert a[101] == 15352                                 # E: one gap too many
assert a[100] + 302 == 15352 and a[100] - 299 == 14751
# variant: a_1 = 3, same rule, find a_30
v = seq(3, 31)
assert [v[n] for n in range(1, 6)] == [3, 10, 21, 36, 55]
assert [v[n] / n for n in range(1, 6)] == [3, 5, 7, 9, 11]
assert all(v[n] == n * (2 * n + 1) for n in v)
for n in range(1, 2000):
    assert F(n + 2, n) * n * (2 * n + 1) + 1 == (n + 2) * (2 * n + 1) + 1 == 2 * n * n + 5 * n + 3 == (n + 1) * (2 * n + 3)
assert v[30] == 30 * 61 == 1830
vg = [v[k + 1] - v[k] for k in range(1, 30)]
assert vg[:4] == [7, 11, 15, 19] and vg[-1] == 119 and len(vg) == 29
assert 3 + 29 * (7 + 119) // 2 == 1830 and (7 + 119) // 2 == 63 and 29 * 63 == 1827
# the bank question itself
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc10_algebra_template:c2-067"], capture_output=True, text=True,
                              cwd="/home/brad/code/vnt_video").stdout)
assert q["correct_index"] == 3 and q["choices"][3] == "\\(15050\\)"
print("all checks pass: a_100 = 15050 (D); variant a_30 = 1830")
