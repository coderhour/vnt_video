"""amc8_number_theory c1-553: June 1 on a weekend, 2027-2040. Answer 3 (index 1). Variant (July 4, 2027-2036) 2."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(D + '/narration.json'))['scenes'] for l in s['lines']]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')


def ws(ns, end=' and '):
    ns = [w(n) for n in ns]
    return ', '.join(ns[:-1]) + end + ns[-1]


def said(text):
    """The narration really speaks this (derived) text."""
    assert any(text.lower() in l.lower() for l in LINES), text


import datetime as dt
CHOICES = [2, 3, 4, 5, 6]; CORRECT = 1
DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()
leap = lambda y: y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)
yr = lambda y: 'two thousand ' + w(y % 100)
YS = list(range(2027, 2041)); assert len(YS) == 14


def walk(first, years):
    """Weekday by the narrated rule: +1 a year, +2 in a leap year."""
    d, out = first, {}
    for y in years:
        if y != years[0]: d = (d + (2 if leap(y) else 1)) % 7
        out[y] = d
    return out


day = walk(1, YS)
assert all(day[y] == dt.date(y, 6, 1).weekday() for y in YS)      # the rule agrees with the real calendar
N = {y: DAYS[d] for y, d in day.items()}
wk = [y for y in YS if day[y] >= 5]
assert wk == [2030, 2031, 2036] and len(wk) == CHOICES[CORRECT] == 3
assert 365 == 52 * 7 + 1
L = [y for y in YS if leap(y)]
said('Our leap years are ' + ', '.join(yr(y) for y in L[:-1]) + ' and ' + yr(L[-1]))
said(f'Start with {N[2027]} in {yr(2027)}. The next year is a leap year, so move two: {N[2028]}')
said(f'Then {N[2029]}, then {N[2030]} in {yr(2030)}, and {N[2031]} in {yr(2031)}')
said(f'{yr(2032)} is a leap year. We move two, right over {DAYS[(day[2031] + 1) % 7]}, to {N[2032]}')
said(f'The next three years give {N[2033]}, {N[2034]} and {N[2035]}')
said(f'{yr(2036)} is a leap year. We move two, right over {DAYS[(day[2035] + 1) % 7]}, to {N[2036]}')
said(f'Then {N[2037]}, {N[2038]}, {N[2039]}, and a double move to {N[2040]} in {yr(2040)}')
said('on a weekend in ' + ', '.join(map(yr, wk[:-1])) + ' and ' + yr(wk[-1]))
# solution 2: moves from Tuesday
m, tot = 0, []
for y in YS:
    if y != 2027: m += 2 if leap(y) else 1
    tot.append(m)
said(', '.join(map(w, tot[:9])) + '.'); said('jump over eleven: ' + ', '.join(map(w, tot[9:])))
want = [k for k in range(20) if (1 + k) % 7 >= 5]
assert want == [4, 5, 11, 12, 18, 19] and leap(YS[9]) and tot[-1] == 17 < 18
assert [k for k in tot if k in want] == [4, 5, 12]
# traps
naive = [y for i, y in enumerate(YS) if (1 + i) % 7 >= 5]
assert naive == [2031, 2032, 2038, 2039] and len(naive) == CHOICES[2]
said('in ' + yr(naive[0]) + ', ' + ', '.join(w(y % 100) for y in naive[1:-1]) + ' and ' + w(naive[-1] % 100))
assert len([y for y in wk if y <= 2031]) == CHOICES[0]
fri = [y for y in YS if day[y] == 4]
assert fri == [2029, 2035, 2040] and len(wk) + len(fri) == CHOICES[4]
said('Fridays too: ' + yr(fri[0]) + ', ' + w(fri[1] % 100) + ' and ' + w(fri[2] % 100))
assert CHOICES[3] - len(wk) == 2
# variant: July 4, 2027-2036
V = list(range(2027, 2037)); vd = walk(6, V)
assert all(vd[y] == dt.date(y, 7, 4).weekday() for y in V)
vw = [y for y in V if vd[y] >= 5]
assert vw == [2027, 2032] and vd[2028] == 1 and [vd[y] for y in (2029, 2030, 2031)] == [2, 3, 4]
assert vd[2032] == 6 and [vd[y] for y in range(2033, 2037)] == [0, 1, 2, 4]
VN = {y: DAYS[d] for y, d in vd.items()}
said(f'{yr(2027)} is a {VN[2027]}, so it counts. The next year is a leap year: move two, to {VN[2028]}')
said(f'Then {VN[2029]}, {VN[2030]}, {VN[2031]}. {yr(2032)} is a leap year: right over {DAYS[(vd[2031] + 1) % 7]}, to {VN[2032]}')
said(f'Then {VN[2033]}, {VN[2034]}, {VN[2035]}, and a double move to {VN[2036]} in {yr(2036)}')
said(w(len(vw)) + ' years!')
print('ok', wk, vw)
