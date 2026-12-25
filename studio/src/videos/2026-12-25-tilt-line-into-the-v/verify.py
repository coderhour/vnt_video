"""Checks for 2026-12-25-tilt-line-into-the-v (amc_practice_amc10_algebra_template:c1-388).
|x - 3| = ax + 1 has exactly two real solutions iff p < a < q; q - p = ? Run: python3 verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path

def hits(a, k, c, b):
    """Exact solutions of |k x - c| = a x + b (k > 0): both signs, then substitute back."""
    out = set()
    for s in (1, -1):                               # s(kx - c) = ax + b
        d = s*k - a
        if d == 0:
            assert b + s*c != 0                     # line never lies along an arm
            continue
        x = F(b + s*c) / d
        if abs(k*x - c) == a*x + b: out.add(x)
    return sorted(out)

def check(k, c, b, p, q):
    for n in range(-1200, 1201):                    # a = -10 .. 10 in steps of 1/120
        a = F(n, 120)
        assert (len(hits(a, k, c, b)) == 2) == (p < a < q), a
    e = F(1, 10**6)
    for a, n in [(p-e, 0), (p, 1), (p+e, 2), (q-e, 2), (q, 1), (q+e, 1)]:
        assert len(hits(a, k, c, b)) == n, (a, n)

h = lambda a: hits(F(a), 1, 3, 1)
p, q = F(-1, 3), F(1)
check(1, 3, 1, p, q)
choices = [F(2, 3), F(4, 3), F(5, 3), F(7, 3), F(8, 3)]
assert choices.index(q - p) == 1                    # B
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists(): assert 'c1-388' in bank.read_text()

# lines drawn on screen
assert h(0) == [2, 4]
assert h(F(-1, 6)) == [F(12, 5), F(24, 7)]
assert h(p) == [3]
assert h(F(-1, 2)) == h(F(-2, 3)) == h(-1) == []
assert h(-2) == [-2] and abs(-2 - 3) == 5           # (-2, 5), left of the pin
assert h(F(1, 3)) == [F(3, 2), 6]
assert h(F(1, 2)) == [F(4, 3), 8]
assert h(1) == [1]
assert h(2) == [F(2, 3)]                            # y = 7/3
assert h(F(7, 3)) == [F(3, 5)]                      # y = 12/5
assert all((x + 1) - (x - 3) == 4 for x in range(3, 50))

# both hits move toward the corner while tilting down; the right hit runs away while tilting up
prev = h(0)
for n in range(1, 40):
    now = h(F(-n, 120)); assert prev[0] < now[0] < 3 < now[1] < prev[1]; prev = now
assert all(h(F(n, 120))[1] < h(F(n+1, 120))[1] for n in range(0, 119))
assert abs(p) < q                                   # up wins the guess

# solution 2: case ranges
for n in range(-1200, 1201):
    a = F(n, 120); xs = h(a)
    assert any(x >= 3 for x in xs) == (F(-1, 3) <= a < 1)
    assert any(x < 3 for x in xs) == (a > F(-1, 3) or a < -1)
    if a < -1: assert len(xs) == 1 and xs[0] < 0

# traps
assert 1 - F(1, 3) == choices[0]
assert 1 - F(-2, 3) == choices[2]
assert 2 - p == choices[3]
assert F(7, 3) - p == choices[4]

# variant: |2x - 8| = ax + 2
check(2, 8, 2, F(-1, 2), F(2))
assert 2 - F(-1, 2) == F(5, 2)
assert hits(F(0), 2, 8, 2) == [3, 5] and hits(F(2), 2, 8, 2) == [F(3, 2)]

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
ls = [l for s in n['scenes'] for l in s['lines']]
assert len(ls) <= 60, len(ls)
assert all(len(l) <= 110 for l in ls), [l for l in ls if len(l) > 110]
assert set(n['captions']) <= set(ls)
print('all checks passed; answer 4/3 (B), variant 5/2,', len(ls), 'lines')
