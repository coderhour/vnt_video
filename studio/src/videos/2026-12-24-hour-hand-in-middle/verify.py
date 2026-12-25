"""amc_practice_amc8_geometry_template:c1-163: hour hand bisects the clockwise angle 12 -> minute hand, between 2:00 and 3:00."""
import json, os
from fractions import Fraction as F

hour = lambda h, m: 30 * h + F(m) / 2      # degrees clockwise from the 12
minute = lambda m: 6 * F(m)

def solve(h, k=2, step=F(1, 100)):
    """exact root of minute = k*hour inside the hour, plus a scan showing it is the only one"""
    t = F(30 * h * k) / (6 - F(k, 2))
    f = lambda m: minute(m) - k * hour(h, m)
    assert f(t) == 0
    signs = [f(i * step) for i in range(6001)]
    assert sum(1 for a, b in zip(signs, signs[1:]) if a < 0 <= b or a > 0 >= b) == 1
    return t

choices = [20, 22, 24, 30, 40]              # minutes after 2:00
t = solve(2)
assert t == 24 == choices[2]
assert [m for m in range(60) if minute(m) == 2 * hour(2, m)] == [24]

# solution 1
assert F(360, 60) == 6 and F(30, 60) == F(1, 2) and hour(2, 0) == 60
assert 2 * hour(2, 7) == 120 + 7                         # double = 120 + t
assert F(120, 5) == 24 and hour(2, 24) == 72 == 60 + 12 and minute(24) == 144 and 144 / 2 == 72
# solution 2: the ghost hand
assert 2 * hour(2, 0) == 120 == 4 * 30                   # on the four
assert 2 * (hour(2, 1) - hour(2, 0)) == 1 and 6 - 1 == 5
# traps
assert minute(20) == 2 * 60 and hour(2, 20) == 70 and 2 * hour(2, 20) == 140      # A: frozen hour hand
b = F(120) / F(11, 2)                                    # B: minute hand 60 past the hour hand
assert minute(b) - hour(2, b) == 60 and round(b) == 22 == choices[1]
assert hour(2, 22) > 60 and minute(22) - hour(2, 22) != hour(2, 22)
assert minute(30) / 2 == 90 and hour(2, 30) == 75        # D
assert solve(2, 3) == 40 == choices[4]                   # E: second part double the first
assert minute(40) - hour(2, 40) == 2 * hour(2, 40) and hour(2, 40) / minute(40) == F(1, 3)
# variant: 1:00 to 2:00
v = solve(1)
assert v == 12 and hour(1, 12) == 36 and minute(12) == 72 and 2 * hour(1, 0) == 60
# pre-pause sketch on a blank dial (two equal parts of 45 degrees): read as a clock it is nearest 2:20, not 2:24
assert min(choices, key=lambda m: abs(minute(m) - 90)) == 20

n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
for s in n['scenes']:                                    # no early answer except the read-out choices
    if s['id'] == 'sol1-double': break
    for l in s['lines']: assert 'twenty-four' not in l or l.startswith('Is it')
print('OK: 2:24 (index 2); variant 1:12')
