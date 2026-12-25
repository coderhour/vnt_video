"""Verify 2026-12-24-tens-digit-seven-2026 (amc_practice_amc8_mock_test_template:c2-222): tens digit of 7^2026."""
choices, idx = [0, 3, 4, 6, 9], 2
N = 7 ** 2026
assert N // 10 % 10 == 4 == choices[idx] and N % 100 == 49
assert 365 // 10 % 10 == 6

# solution 1
assert (7 * 7, 49 * 7, 43 * 7, 1 * 7) == (49, 343, 301, 7)
assert all(100 * h * 7 % 100 == 0 for h in range(1000))
L = [7 ** k % 100 for k in range(1, 5)]
assert L == [7, 49, 43, 1] and all(7 ** k % 100 == L[(k - 1) % 4] for k in range(1, 2027))
assert 4 * 506 == 2024 and 2026 - 2024 == 2 and L[1] == 49

# solution 2
assert 2026 // 2 == 1013 and 2026 % 2 == 0 and 1013 % 2 == 1 and 49 ** 1013 == N
assert 50 * 49 == 2450 and 2450 - 49 == 2401 == 49 * 49 and 2401 % 100 == 1
assert all((100 * i + 1) * (100 * j + 1) % 100 == 1 for i in range(60) for j in range(60))
assert 49 ** 1012 % 100 == 1 and (1 * 49) % 100 == 49

# traps
assert 49 % 10 == 9 == choices[4]                                # ones digit
assert L[0] // 10 == 0 == choices[0]                             # first spot, 07
assert 7 ** 2024 % 100 == 1 and 1 // 10 == 0                     # full rounds only, 01
assert [x // 10 for x in L] == [0, 4, 4, 0]                      # 3 and 6 never are a tens digit
assert not {3, 6} & {7 ** k // 10 % 10 for k in range(1, 2027)} and [choices[1], choices[3]] == [3, 6]

# variant: tens digit of 24^75
assert 24 * 24 == 576 and 76 * 24 == 1824
assert all(24 ** k % 100 == (24 if k % 2 else 76) for k in range(1, 300))
assert 75 % 2 == 1 and 24 ** 75 // 10 % 10 == 2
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
two = lambda x: ('zero ' if x < 10 else '') + say(x)               # an ending as spoken
heard('the list: ' + ', '.join(map(two, L)), 'tens digits are ' + ', '.join(say(x // 10) for x in L))
heard(f'{say(49)} times seven is {say(343)}', f'{say(43)} times seven is {say(301)}', f'four times {say(2026 // 4)} is {say(2024)}', f'half of {say(2026)} is {say(1013)}',
      f'make {say(2450)}', f'you get {say(2401)}')
heard(f'{say(24)} times {say(24)} is {say(576)}. keep {two(576 % 100)}', f'{say(76)} times {say(24)} is {say(1824)}. keep {two(1824 % 100)}')
heard('Is it ' + ', '.join(map(say, choices[:4])) + ', or ' + say(choices[4]))
print('ok: tens digit 4 (C), variant 2')
