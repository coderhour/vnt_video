"""Verify 2026-12-24-seven-to-seven-to-seven (amc_practice_amc8_number_theory_template:c1-500): units digit of 7^(7^7)."""
import math

choices, idx = [1, 3, 5, 7, 9], 1
E = 7 ** 7
assert pow(7, E, 10) == 3 == choices[idx]
u = 1                                              # honest brute force: multiply E sevens, keep the last digit
for _ in range(E):
    u = u * 7 % 10
assert u == 3
assert math.floor(E * math.log10(7)) + 1 > 600_000      # "more than six hundred thousand digits"

# solution 1
assert [7 * 7, 9 * 7, 3 * 7, 1 * 7] == [49, 63, 21, 7]
lap = [7 ** k % 10 for k in range(1, 5)]
assert lap == [7, 9, 3, 1] and all(7 ** k % 10 == lap[(k - 1) % 4] for k in range(1, 400))
assert divmod(7, 4) == (1, 3) and 3 * 7 == 21 and divmod(21, 4) == (5, 1) and divmod(1 * 7, 4) == (1, 3)
assert [7 ** k % 4 for k in range(1, 5)] == [3, 1, 3, 1]
assert all(7 ** k % 4 == (3 if k % 2 else 1) for k in range(1, 200))
assert E % 4 == 3 and lap[E % 4 - 1] == 3

# solution 2
assert 7 ** 3 == 343 and 343 * 343 == 117_649 and 117_649 * 7 == 823_543 == E
assert 100 % 4 == 0 and E % 100 == 43 == 40 + 3 and 40 % 4 == 0

# traps
assert lap[0] == 7 == choices[3] and pow(E, 7) == 7 ** 49 and 49 % 4 == 1 and 7 ** 49 % 10 == 7
assert lap[1] == 9 == choices[4] and E % 2 == 1
assert lap[3] == 1 == choices[0] and E % 4 != 0
assert choices[2] == 5 and 5 not in lap

# variant: units digit of 8^(3^3)
assert [8 * 8, 4 * 8, 2 * 8, 6 * 8] == [64, 32, 16, 48]
lap8 = [8 ** k % 10 for k in range(1, 5)]
assert lap8 == [8, 4, 2, 6] and all(8 ** k % 10 == lap8[(k - 1) % 4] for k in range(1, 200))
assert 3 ** 3 == 27 and divmod(27, 4) == (6, 3) and 8 ** 27 % 10 == 2 == lap8[2]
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
assert math.floor(E * math.log10(7)) + 1 == 695_975                  # exact count in brief.md
heard(', '.join(map(say, lap[:3])) + ', ' + say(lap[3]) + ', again', 'the lap is ' + ', '.join(map(say, lap8)))
heard('leftovers go ' + ', '.join(say(7 ** k % 4) for k in range(1, 5)))
heard(f'cubed is {say(7**3)}', f"that's {say(343**2)}", f'makes {say(E)}', f'only in {say(lap[0])}, {say(lap[1])}, {say(lap[2])} or {say(lap[3])}')
heard(f'to the {say(49)[:-4]}ninth, and {say(49)} leaves {say(49 % 4)}', f'cubed is {say(27)}', f'{say(27 // 4)} groups of four, with {say(27 % 4)} left')
heard('The choices are ' + ', '.join(map(say, choices[:4])) + ', and ' + say(choices[4]))
print('ok: answer 3 (B), variant 2')
