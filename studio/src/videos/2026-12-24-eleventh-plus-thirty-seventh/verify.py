"""Verify 2026-12-24-eleventh-plus-thirty-seventh (amc_practice_amc8_arithmetic_template:c1-136): 50th digit of 1/11 + 1/37."""
import json, os
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = (' '.join(l for s in json.load(open(HERE + '/narration.json'))['scenes'] for l in s['lines'])).lower()
W = 'zero one two three four five six seven eight nine'.split()
say = lambda s: ' '.join(W[int(c)] for c in s)          # digit string as spoken


def digits(fr, n):
    out, r = '', fr.numerator % fr.denominator
    for _ in range(n):
        r *= 10
        out += str(r // fr.denominator)
        r %= fr.denominator
    return out


def period(fr, N=600):
    d = digits(fr, N)
    return next(p for p in range(1, 200) if d == (d[:p] * N)[:N])


choices, idx = [1, 3, 6, 7, 9], 0
a, b = F(1, 11), F(1, 37)
d = digits(a + b, 600)
assert int(d[49]) == 1 == choices[idx]

# solution 1
assert divmod(100, 11) == (9, 1) and divmod(1000, 37) == (27, 1) and 37 * 27 == 999
assert digits(a, 600) == '09' * 300 and digits(b, 600) == '027' * 200
assert (period(a), period(b), period(a + b)) == (2, 3, 6)
A, B = digits(a, 6), digits(b, 6)
blk = str(int(A) + int(B)).zfill(6)
assert blk == '117936' and d == blk * 100
for s in (A, B, blk):
    assert say(s) in TEXT, s
assert divmod(50, 6) == (8, 2) and 6 * 8 == 48 and blk[1] == '1'

# solution 2: column 50
assert set(digits(a, 600)[1::2]) == {'9'} and 3 * 16 == 48 and 50 - 48 == 2
c50 = [int(digits(x, 60)[49]) for x in (a, b)]
c51 = [int(digits(x, 60)[50]) for x in (a, b)]
assert c50 == [9, 2] and sum(c50) == 11 and c51 == [0, 7] and sum(c51) + 1 == 8 < 10

# traps
assert int(d[47]) == 6 == choices[2] and blk[5] == '6'                 # stop at place 48
assert int(d[50]) == 7 == choices[3] and blk[2] == '7'                 # one place too far
assert int(digits(a, 50)[49]) == 9 == choices[4]                       # 1/11 alone
assert 2 + 3 == 5 and divmod(50, 5) == (10, 0) and int(blk[4]) == 3 == choices[1]   # "five-digit block"
assert min(n for n in range(1, 99) if n % 2 == 0 == n % 3) == 6

# variant: 35th digit of 1/11 + 1/27
c = F(1, 27)
v = digits(a + c, 600)
vb = str(int(A) + int(digits(c, 6))).zfill(6)
assert digits(c, 600) == '037' * 200 and vb == '127946' and v == vb * 100
assert say('037') + ' twice' in TEXT and say(vb) in TEXT   # reworded for TTS: 'zero nine three times, plus zero three seven twice'
assert divmod(35, 6) == (5, 5) and 5 * 6 == 30 and v[34] == '4' == vb[4]
p35 = [int(digits(x, 40)[34]) for x in (a, c)]; p36 = [int(digits(x, 40)[35]) for x in (a, c)]
assert p35 == [0, 3] and p36 == [9, 7] and 10 <= sum(p36) < 20 and sum(p35) + 1 == 4
assert '%s hundred divided by eleven is %s, remainder %s' % (W[1], W[100 // 11], W[100 % 11]) in TEXT
assert '%s plus %s is eleven' % tuple(W[x] for x in c50) in TEXT and 'has %s plus %s.' % tuple(W[x] for x in c51) in TEXT
print('ok: 50th digit 1 (A), variant 4')
