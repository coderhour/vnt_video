"""Verify 2026-12-24-seventh-plus-third-2026 (amc_practice_amc8_mock_test_template:c2-219): 2026th digit of 1/7 + 1/3."""
import json, os
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = (' '.join(l for s in json.load(open(HERE + '/narration.json'))['scenes'] for l in s['lines'])).lower()
W = 'zero one two three four five six seven eight nine'.split()
say = lambda s: ' '.join(W[int(c)] for c in s)


def digits(fr, n):
    out, r = '', fr.numerator % fr.denominator
    for _ in range(n):
        r *= 10
        out += str(r // fr.denominator)
        r %= fr.denominator
    return out


choices, idx = [0, 1, 4, 6, 9], 1
d = digits(F(1, 7) + F(1, 3), 3000)
assert int(d[2025]) == 1 == choices[idx]

# solution 1
assert digits(F(1, 7), 3000) == '142857' * 500 and digits(F(1, 3), 3000) == '3' * 3000
blk = str(142857 + 333333)
assert blk == '476190' and int(blk) < 10**6 and d == blk * 500
for s in ('142857', '333333', blk):
    assert say(s) in TEXT, s
assert 6 * 337 == 2022 and divmod(2026, 6) == (337, 4)
assert blk[:3] == '476' and 'four, seven, six, and then' in TEXT and blk[3] == '1'

# solution 2: long division of 10 by 21
assert F(3, 21) + F(7, 21) == F(10, 21) == F(1, 7) + F(1, 3)
assert divmod(100, 21) == (4, 16)
r, q, rems = 10, '', []
for _ in range(6):
    k, r = divmod(r * 10, 21)
    q += str(k); rems.append(r)
assert q == blk and rems[-1] == 10 and 10 not in rems[:-1]       # first return to 10 after six digits
assert 'seven, six, one, nine, zero' in TEXT and q[1:] == '76190'

# traps: the place in the block for each wrong choice
for val, place in ((4, 1), (6, 3), (9, 5), (0, 6)):
    assert val in choices and int(blk[place - 1]) == val and blk.count(str(val)) == 1
assert len(range(2023, 2027)) == 4

# variant: 365th digit of 1/7 + 2/3
v = digits(F(1, 7) + F(2, 3), 3000)
vb = str(142857 + 666666)
assert digits(F(2, 3), 3000) == '6' * 3000 and vb == '809523' and int(vb) < 10**6 and v == vb * 500
assert say('142857') + ' plus ' + say('666666') + ' is ' + say(vb) in TEXT
assert 6 * 60 == 360 and divmod(365, 6) == (60, 5) and v[364] == '2' == vb[4]
assert 'after the ten: one hundred. that\'s four twenty-ones, remainder sixteen. write four' in TEXT and 10 * 10 == 100 == 4 * 21 + 16
print('ok: 2026th digit 1 (B), variant 2')
