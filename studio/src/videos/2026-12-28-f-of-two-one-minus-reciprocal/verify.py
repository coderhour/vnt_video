"""Checks for 2026-12-28-f-of-two-one-minus-reciprocal (amc_practice_amc10_mixed_template:c4-017).
f(x) + f(1 - 1/x) = 1 + x for every real x except 0 and 1. f(2) = 3/4 (choice B, correct_index 1)."""
import json
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent
step = lambda x: 1 - 1 / Fr(x)


def solve(rhs, start):
    """Values of f on the 3-loop through start, by Gauss elimination (independent of the script's shortcut)."""
    loop = [Fr(start), step(start), step(step(start))]
    assert step(loop[2]) == loop[0] and len(set(loop)) == 3 and not {0, 1} & set(loop)
    m = [[Fr(int(j in (i, (i + 1) % 3))) for j in range(3)] + [Fr(rhs(loop[i]))] for i in range(3)]
    for c in range(3):
        p = next(r for r in range(c, 3) if m[r][c])      # exists: the system has exactly one solution
        m[c], m[p] = m[p], m[c]
        m[c] = [v / m[c][c] for v in m[c]]
        for r in range(3):
            if r != c:
                m[r] = [a - m[r][c] * b for a, b in zip(m[r], m[c])]
    return loop, [r[3] for r in m]


# the question
rule = lambda x: 1 + x
loop, (f2, fh, fm1) = solve(rule, 2)
assert loop == [2, Fr(1, 2), -1]
assert (f2, fh, fm1) == (Fr(3, 4), Fr(9, 4), Fr(-3, 4))
choices = [Fr(0), Fr(3, 4), Fr(3, 2), Fr(9, 4), Fr(3)]
assert choices.index(f2) == 1
# such an f exists on the whole domain: f(x) = (1 + x - B + C) / 2 obeys the rule
f = lambda x: (rule(x) - rule(step(x)) + rule(step(step(x)))) / 2
for p in range(-30, 31):
    for q in range(1, 12):
        x = Fr(p, q)
        if x not in (0, 1):
            assert step(x) not in (0, 1) and f(x) + f(step(x)) == 1 + x
assert f(Fr(2)) == Fr(3, 4)
assert step(1) == 0                                      # asked: 1 leads straight to 0

# solution 1
r = [rule(x) for x in loop]
assert r == [3, Fr(3, 2), 0]
assert sum(r) == Fr(9, 2) and sum(r) / 2 == Fr(9, 4) == f2 + fh + fm1
assert Fr(9, 4) - Fr(3, 2) == Fr(3, 4)
# check scene
assert 3 - Fr(3, 4) == fh and 0 - Fr(3, 4) == fm1 and fh + fm1 == Fr(6, 4) == Fr(3, 2)
# solution 2: f(1/2) = 3 - t, f(-1) = t - 3/2, 2t - 3/2 = 0
for t in (Fr(0), Fr(5), Fr(-7, 3)):
    assert Fr(3, 2) - (3 - t) == t - Fr(3, 2)
assert Fr(3, 2) / 2 == f2
# solution 3: plus, minus, plus
assert r[0] - r[1] + r[2] == Fr(3, 2) == 2 * f2

# traps: A third right side, C the other two, D all three, E first right side
assert (fm1 + f2, fh + fm1, f2 + fh + fm1, f2 + fh) == (choices[0], choices[2], choices[3], choices[4])

# variant: right side 12x, f(3) = 11
vloop, v = solve(lambda x: 12 * x, 3)
assert vloop == [3, Fr(2, 3), Fr(-1, 2)] and v == [11, 25, -17]
assert [12 * x for x in vloop] == [36, 8, -6] and 36 + 8 - 6 == 38 and 38 // 2 == 19 and 19 - 8 == 11

# script format
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert all(len(n['captions'].get(l, l)) <= 95 for l in lines)
print('all checks passed:', len(lines), 'lines; f(2) =', f2, '; variant f(3) =', v[0])
