"""Verification for amc_practice_amc10_algebra_template:c4-090.
a1 = 4/3, a_{n+1} = a_n^2 - a_n + 1.  Sum of 1/a_n = ?  Bank answer: index 2 = 3."""
import json
from fractions import Fraction as F
from pathlib import Path

def terms(a1, k):
    a = [F(a1)]
    for _ in range(k - 1):
        a.append(a[-1] ** 2 - a[-1] + 1)
    return a

def sums(a):
    out, s = [], F(0)
    for t in a:
        s += 1 / t
        out.append(s)
    return out

# --- the question: list the terms ---------------------------------------
a = terms(F(4, 3), 12)
assert F(4, 3) ** 2 == F(16, 9)
assert F(16, 9) - F(12, 9) + F(9, 9) == F(13, 9) == a[1]
assert F(169, 81) - F(117, 81) + F(81, 81) == F(133, 81) == a[2]
assert [1 / t for t in a[:3]] == [F(3, 4), F(9, 13), F(81, 133)]

# --- Solution 1: pour and watch -----------------------------------------
S = sums(a)
assert S[0] < 1 < S[1] == F(75, 52) < 2
assert 2 < S[2] < F(21, 10)                                   # just past two
assert [round(float(t), 2) for t in a[3:7]] == [2.05, 3.17, 7.85, 54.82]
assert [round(float(t)) for t in a[3:7]] == [2, 3, 8, 55]
assert [round(float(x), 2) for x in S[:7]] == [0.75, 1.44, 2.05, 2.54, 2.85, 2.98, 3.00]
assert F(297, 100) < S[5] < 3                                  # after six pours: a little under
assert round(float(a[7])) == 2952                              # almost three thousand
# past three the next term more than doubles: t^2 - 3t + 1 > 0 for t >= 3 (root (3+sqrt5)/2 < 3)
assert 3 * 3 - 3 * 3 + 1 > 0 and a[4] > 3
assert all(a[i + 1] > 2 * a[i] for i in range(4, 11))
# so all pours after the 7th add less than twice the 8th: the total can't reach 4 (or even 3.01)
assert S[6] + 2 / a[7] < F(301, 100)

# --- Solution 2: peel off the one ---------------------------------------
extra = [t - 1 for t in a]
flip = [1 / e for e in extra]
assert extra[:3] == [F(1, 3), F(4, 9), F(52, 81)]
assert flip[:3] == [3, F(9, 4), F(81, 52)]
assert flip[0] - flip[1] == F(3, 4) and F(117, 52) - F(81, 52) == F(36, 52) == F(9, 13)
for i in range(11):
    assert extra[i + 1] == a[i] * extra[i]                     # next extra = term x old extra
    assert flip[i] - flip[i + 1] == 1 / a[i]                   # drop = pour
    assert a[i + 1] > a[i] >= F(4, 3) and extra[i + 1] >= F(4, 3) * extra[i]
    assert 3 - S[i] == flip[i + 1] > 0
for p in range(2, 40):                                         # the identities for any term a > 1
    for q in range(1, p):
        t = F(p, q)
        assert (t * t - t + 1) - 1 == t * t - t == t * (t - 1)
        assert (t * t - t + 1) - t == (t - 1) ** 2             # terms only go up
        assert 1 / (t - 1) - 1 / (t * (t - 1)) == (t - 1) / (t * (t - 1)) == 1 / t
assert flip[-1] < F(1, 10 ** 50)

choices = [1, 2, 3, 4, 6]
assert choices[2] == 1 / (a[0] - 1) == 3
assert [c for c in choices if S[2] < c < 4] == [3]             # solution 1's elimination

# --- wrong choices ("what you'd get if ...") ----------------------------
assert choices[0] == 1 / (F(2) - 1) and 1 - sums(terms(2, 9))[-1] < F(1, 10 ** 50) and a[0] < 2   # A
assert choices[1] == round(S[2])                               # B: three pours, rounded
assert choices[3] == 3 + 1                                     # D: added the one back
assert choices[4] == 8 * F(3, 4)                               # E: eight pours of 3/4
assert all(1 / a[i + 1] < 1 / a[i] for i in range(11))         # pours keep shrinking

# --- variant: a1 = 7/5 -> 5/2 -------------------------------------------
v = terms(F(7, 5), 12)
assert v[0] - 1 == F(2, 5) and v[1] == F(39, 25)
assert v[1] - 1 == F(7, 5) * F(2, 5) == F(14, 25)
assert F(5, 2) - F(25, 14) == F(35, 14) - F(25, 14) == F(10, 14) == F(5, 7) == 1 / v[0]
assert 0 < F(5, 2) - sums(v)[-1] == 1 / (v[-1] ** 2 - v[-1]) < F(1, 10 ** 50)
assert F(5, 2) not in choices

# --- brief.md figure numbers (300 px a glass; juice bar 400 px a glass) --
assert [round(float(300 * s), 1) for s in S[:6]] == [225.0, 432.7, 615.4, 761.4, 856.2, 894.4]
assert [round(360 + float(400 * f)) for f in flip[:4]] == [1560, 1260, 983, 739]

# --- script limits ------------------------------------------------------
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), max(map(len, lines)))

print(f"all checks passed: answer 3 (index 2); variant 5/2; {len(lines)} lines")
