"""Verify 2026-12-24-ava-writes-no-spaces (amc_practice_amc8_arithmetic_template:c1-922): the 2026th digit of 123456789101112..."""
s, owner = '', []                                      # owner[i] = (number, which digit of it) at spot i + 1
for n in range(1, 1500):
    for j, c in enumerate(str(n)):
        s += c
        owner.append((n, j + 1))
D = lambda k: int(s[k - 1])
choices, idx = [1, 2, 6, 7, 8], 3
assert D(2026) == 7 == choices[idx] and owner[2025] == (712, 1)
assert (D(10), D(11)) == (1, 0) and owner[9] == (10, 1) and owner[10] == (10, 2)

# solution 1
two = len(range(10, 100))
assert two == 90 == 99 - 10 + 1 and two * 2 == 180 and 9 + 180 == 189 and owner[188] == (99, 2)
assert len(range(100, 1000)) == 900 and 900 * 3 == 2700 > 1837
assert 2026 - 189 == 1837 and divmod(1837, 3) == (612, 1)
three = list(range(100, 1000))
assert all(three[k - 1] == k + 99 for k in range(1, 901)) and 612 + 99 == 711 == three[611] and three[612] == 712
assert owner[2024] == (711, 3)                         # spot 2025 closes 711

# solution 2
assert 100 * 3 == 300 and 189 + 6 * 300 == 1989 and owner[1988] == (699, 3) and 1989 < 2026 < 1989 + 300
assert owner[2288] == (799, 3) and 2026 - 1989 == 37 and divmod(37, 3) == (12, 1) and len(range(700, 712)) == 12

# traps
assert str(712)[1] == '1' and choices[0] == 1 and str(712)[2] == '2' and choices[1] == 2
assert str(613)[0] == '6' and choices[2] == 6 and three[612] == 712
w = 9 + 80 * 2                                          # only eighty two-digit numbers
assert 189 - w == 20 and divmod(2026 - w, 3) == (619, 0) and three[618] == 718 and 718 % 10 == 8 == choices[4]

# variant: spot 800
assert 800 - 189 == 611 and divmod(611, 3) == (203, 2) and 203 + 99 == 302
assert owner[799] == (303, 2) and D(800) == 0
# the spoken numbers, derived and matched against the narration
import json, os
_L = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes'] for l in s['lines']]
_T = ' '.join(_L).lower()
_1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_10 = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ('-' + _1[n % 10] if n % 10 else '')
    k, w = (1000, ' thousand') if n >= 1000 else (100, ' hundred')
    return say(n // k) + w + (' ' + say(n % k) if n % k else '')
def heard(*ps):
    for p in ps: assert p.lower() in _T.replace('thousand, ', 'thousand '), p
n3, r3 = divmod(2026 - 189, 3)
heard(f'{say(2026)} minus {say(189)} is {say(2026 - 189)}', f'is {say(n3)} threes, remainder {say(r3)}', f'{say(n3)} plus ninety-nine is {say(three[n3 - 1])}',
      f'next number, {say(three[n3])}', f'finished {say(699)}, and used {say(1989)} digits', f"{say(37)} digits to go. that's {say(12)} full numbers, {say(700)} through {say(711)}")
heard(f'{say(189 - w)} digits too few', f'last digit of {say(three[(2026 - w) // 3 - 1])}')
heard(f'{say(800)} minus {say(189)} is {say(611)}', f'by three is {say(203)}, remainder {say(2)}', f'is {say(302)}. that', f'next number, {say(303)}')
heard('Is it ' + ', '.join(map(say, choices[:4])) + ', or ' + say(choices[4]))
print('ok: 2026th digit 7 (D), variant 0')
