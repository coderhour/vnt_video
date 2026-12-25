from fractions import Fraction as F
from itertools import permutations
from pathlib import Path
import json

def rep(n, k): return F(n, 10**k - 1)
def ok(n): return len(set(str(n))) == len(str(n)) and '0' not in str(n)
def spin(n): s = str(n); return int(s[1:] + s[0])

win = [n for n in range(100, 1000) if ok(n) and (27 * rep(n, 3)).denominator == 1]
CHOICES = [8, 12, 16, 24, 27]
assert CHOICES.index(len(win)) == 1

# the decimal really is n/999 (compare against 60 digits)
assert abs(F(int('148' * 20), 10**60) - rep(148, 3)) < F(1, 10**59)
assert 27 * rep(148, 3) == 4 and 999 * rep(148, 3) == 148 and 27 * 37 == 999

# solution 1: grid of multiples
mult = [n for n in range(100, 1000) if n % 37 == 0]
assert mult == [111 * r + 37 * c for r in range(1, 10) for c in range(3)][:25] and len(mult) == 25
assert mult[::3] == [111 * d for d in range(1, 10)]
zeros = [n for n in mult if '0' in str(n)]
assert zeros == [370, 407, 703, 740]
assert [n for n in mult if n not in mult[::3] + zeros] == win and 25 - 9 - 4 == 12

# solution 2: spins
assert spin(148) == 481 and spin(481) == 814 and spin(814) == 148
assert 27 * rep(481, 3) == 10 * 4 - 27 * 1 == 13
assert 27 * rep(814, 3) == 10 * 13 - 27 * 4 == 22 and 10 * 22 - 27 * 8 == 4
assert all(spin(n) in win for n in win)
lead = [n for n in win if str(n)[0] == min(str(n))]
assert lead == [148, 185, 259, 296] and 3 * len(lead) == 12
assert {m for n in lead for m in (n, spin(n), spin(spin(n)))} == set(win)
for n in mult:
    if n >= 300:
        assert not ok(n) or min(str(n)) < str(n)[0]

# traps
assert len([n for n in win if n < 800]) == 8 and not [n for n in win if 700 <= n < 800]
assert [n for n in win if n >= 800] == [814, 851, 925, 962]
assert len([n for n in mult if len(set(str(n))) == 3]) == 16
assert len({p for n in lead for p in permutations(str(n))}) == 24
assert 184 % 37 and 5 * 37 == 185
assert 999 // 37 == 27

# variant
m9 = [n for n in range(10, 100) if (11 * rep(n, 2)).denominator == 1]
assert m9 == list(range(18, 100, 9)) and len(m9) == 10
assert [n for n in m9 if not ok(n)] == [90, 99]
assert len([n for n in m9 if ok(n)]) == 8 and 11 * rep(18, 2) == 2

# script limits
d = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
print('ok', len(win), 'lines', len(lines))
