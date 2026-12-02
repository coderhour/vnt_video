"""Verify c1-100: smallest positive multiple of 792 using only digits 0 and 1 -> 21 digits (choice D, index 3).
Variant: same for 264 -> 9 digits. Every number the narration states is checked here."""
from collections import deque
from itertools import product
import json

def smallest01(m):
    # BFS over remainders: shortest (then smallest) 0/1 number divisible by m
    start = 1 % m
    prev = {start: None}; digit = {start: '1'}
    q = deque([start])
    while q:
        r = q.popleft()
        if r == 0:
            s = []
            while r is not None:
                s.append(digit[r]); r = prev[r]
            return int(''.join(reversed(s)))
        for d in '01':
            nr = (r * 10 + int(d)) % m
            if nr not in prev:
                prev[nr] = r; digit[nr] = d; q.append(nr)

def brute(m, maxlen):
    for L in range(1, maxlen + 1):
        for tail in product('01', repeat=L - 1):
            n = int('1' + ''.join(tail))
            if n % m == 0:
                return n
    return None

q = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
qs = q['questions'] if isinstance(q, dict) else q
Q = next(x for x in qs if x['id'] == 'c1-100')
choices = [int(c.strip('\\()')) for c in Q['choices']]
assert choices == [12, 18, 20, 21, 27]

N = smallest01(792)
assert N == int('1' * 18 + '000'), N
assert len(str(N)) == 21 == choices[Q['correct_index']]
# independent brute force for lengths up to 21 is 2^20 per length max: do it
assert brute(792, 21) == N
assert brute(792, 20) is None  # nothing shorter

# split
assert 792 == 8 * 99 == 8 * 9 * 11
from math import gcd
assert gcd(8, 9) == gcd(8, 11) == gcd(9, 11) == 1
# rule for 8: endings of 0/1 digits
endings = [int(''.join(t)) for t in product('01', repeat=3)]
assert len(endings) == 8
assert sorted(e for e in endings if e % 8) == [1, 10, 11, 100, 101, 110, 111]
assert [e for e in endings if e % 8 == 0] == [0]
# rule for 9: digit sum = count of ones, multiples 9, 18, 27
# rule for 11 with nine ones: plus/minus piles a+b=9 -> a-b odd, |a-b|<=9 -> never a multiple of 11
for a in range(10):
    b = 9 - a
    assert (a - b) % 11 != 0
assert 5 - 4 == 1 and 1 % 11 != 0
# brute: no 0/1 number with exactly nine ones (up to 20 digits) is a multiple of 11
for L in range(9, 21):
    for tail in product('01', repeat=L - 1):
        s = '1' + ''.join(tail)
        if s.count('1') == 9:
            assert int(s) % 11 != 0
# eighteen ones in a row (followed by 000) split 9 plus / 9 minus
s = str(N)
plus = sum(1 for i, ch in enumerate(reversed(s)) if ch == '1' and i % 2 == 0)
minus = sum(1 for i, ch in enumerate(reversed(s)) if ch == '1' and i % 2 == 1)
assert plus == minus == 9
assert 18 + 3 == 21

# solution 2: blocks
assert int('1' * 18) == 111111111 * 1000000001
assert N == 111111111 * 1000000001 * 1000
assert sum(map(int, '111111111')) == 9 and 111111111 % 9 == 0
assert 1000000001 % 11 == 0 and 1 - 1 == 0
assert 1000 == 8 * 125
assert N % 792 == 0

# traps (bank choice_notes, as spoken)
twelve = int('1' * 9 + '000')
assert len(str(twelve)) == 12 and twelve % 8 == 0 and twelve % 9 == 0 and twelve % 11 != 0
assert 18 == 21 - 3                    # only the ones
twenty = int('1' * 18 + '00')
assert len(str(twenty)) == 20 and 100 % 8 != 0 and twenty % 8 != 0
assert 27 > 21                          # too many

# variant: 264 = 8 x 3 x 11 (also 8 x 33)
assert 264 == 8 * 3 * 11 == 8 * 33
V = smallest01(264)
assert V == 111111000 and len(str(V)) == 9 and brute(264, 9) == V and brute(264, 8) is None
for a in range(4):
    assert (a - (3 - a)) % 11 != 0       # three ones fail eleven
assert 6 + 3 == 9
print('all checks pass: answer 21 (D), variant 9')
