"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as Q
from pathlib import Path

HERE = Path(__file__).resolve().parent


def seq(a, b, n):
    s = [a, b]
    while len(s) < n:
        s.append(s[-1] + s[-2])
    return s


F = seq(1, 1, 200)  # F[0] = F_1
terms = [Q(F[i], F[i - 1] * F[i + 1]) for i in range(2, 199)]  # n = 3, 4, ...
assert terms[:5] == [Q(2, 3), Q(3, 10), Q(5, 24), Q(8, 65), Q(13, 168)]
# exact partial sums: 3/2 minus two leftovers, for every cut-off
total = Q(0)
for i, t in zip(range(2, 199), terms):
    assert t == Q(1, F[i - 1]) - Q(1, F[i + 1])
    total += t
    assert total == Q(3, 2) - Q(1, F[i]) - Q(1, F[i + 1])
assert 0 < Q(3, 2) - total < Q(1, 10**30)
choices = [Q(1, 2), Q(5, 4), Q(3, 2), Q(5, 3), Q(5, 2)]
assert choices[2] == Q(3, 2)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    qs = json.loads(bank.read_text())
    stack, found = [qs], None
    while stack:
        o = stack.pop()
        if isinstance(o, dict):
            if o.get('id') == 'c6-086':
                found = o
            stack += o.values()
        elif isinstance(o, list):
            stack += o
    assert found['correct_index'] == 2

# Solution 1 in cents
cents = [round(float(t) * 100) for t in terms[:5]]
assert cents == [67, 30, 21, 12, 8] and sum(cents[:4]) == 130 and sum(cents) == 138
p4, p5 = sum(terms[:4]), sum(terms[:5])
assert sum(terms[:3]) < Q(5, 4) < p4                       # 5/4 is passed by the 4th fraction
assert min(choices, key=lambda c: abs(c - p4)) == Q(5, 4)  # hook: closest choice after four
assert Q(137, 100) < p5 < Q(138, 100)
for i in range(2, 197):                                    # jump two places, from 2 onward
    assert F[i + 2] == 2 * F[i] + F[i - 1]
    assert Q(1, 2) <= Q(F[i - 1], F[i]) < 1
    assert Q(5, 2) <= Q(F[i + 2], F[i]) < 3
assert Q(5, 2) ** 2 > 6 and 3 / Q(5, 2) ** 2 < Q(1, 2)
for a, b in zip(terms[1:], terms[3:]):
    assert b < a / 2
last_two = terms[3] + terms[4]
assert abs(float(last_two) - .20) < .001
assert total < p5 + last_two < Q(158, 100) < Q(5, 3)
assert [c for c in choices if p5 < c < p5 + last_two] == [Q(3, 2)]

# traps
assert 1 + 1 + Q(1, 2) == Q(5, 2) and round(float(Q(5, 3)), 2) == 1.67

# variant: list starts 1, 3
L = seq(1, 3, 200)
assert L[:7] == [1, 3, 4, 7, 11, 18, 29]
v = [Q(L[i], L[i - 1] * L[i + 1]) for i in range(1, 199)]
assert v[:4] == [1 - Q(1, 4), Q(1, 3) - Q(1, 7), Q(1, 4) - Q(1, 11), Q(1, 7) - Q(1, 18)]
assert 0 < Q(4, 3) - sum(v) < Q(1, 10**30)

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60
print('ok', len(lines), 'lines; longest', max(map(len, lines)))
