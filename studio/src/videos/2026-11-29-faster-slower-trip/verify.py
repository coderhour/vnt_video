"""Verify c1-446 (faster/slower trip) and every number the narration states. Exact arithmetic with Fractions."""
from fractions import Fraction as F
import json, pathlib

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-446')
choices = [150, 200, 240, 250, 300]
assert [int(c.strip('\\()')) for c in q['choices']] == choices

def fits(d, v, up=10, sooner=F(1), down=10, later=F(3, 2)):
    T = F(d) / v
    return F(d) / (v + up) == T - sooner and v > down and F(d) / (v - down) == T + later

# 1. Brute force over rational speeds (step 1/10 km/h up to 500): which (d, v) satisfy both clues?
# Search: for every speed v (tenths), clue 1 forces d = v(v+10)/10; then test clue 2.
sols = []
for v10 in range(101, 5001):
    v = F(v10, 10)
    d = v * (v + 10) / 10          # from d/v - d/(v+10) = 1
    if F(d) / (v - 10) - d / v == F(3, 2):
        sols.append((v, d))
assert sols == [(50, 300)], sols
v, d = 50, 300
T = F(d, v)
assert T == 6
assert choices[q['correct_index']] == 300
# Uniqueness in general: clue1 -> 10d = v(v+10), clue2 -> 10d = 1.5 v(v-10) -> v+10 = 1.5(v-10) -> v = 50.
assert F(3, 2) * (v - 10) == v + 10

# 2. Solution 1 (rectangle strips), as spoken
hours = T
# fast trip: loses strip 1 x speed, gains strip 10 x (hours-1); they match
assert 1 * v == 10 * (hours - 1) == 10 * hours - 10
# slow trip: loses strip 10 x hours, gains strip 1.5 x (speed-10) = 1.5 speed - 15
assert 10 * hours == F(3, 2) * (v - 10) == F(3, 2) * v - 15
# "ten times the hours is the speed plus ten"
assert 10 * hours == v + 10
# "1.5 speed - 15 = speed + 10" -> "half the speed - 15 = 10" -> "half the speed is 25"
assert F(1, 2) * v - 15 == 10 and F(1, 2) * v == 25
assert v == 50 and 10 * hours == 60 and hours == 6
assert v * hours == 300
# three rectangles have the same area
assert 60 * 5 == 50 * 6 == 40 * F(15, 2) == 300

# 3. Solution 2: test the choices
# 200: forty takes five hours, fifty takes four (clue one passes)
assert F(200, 40) == 5 and F(200, 50) == 4
# thirty takes six and two thirds hours: one and two thirds longer, not one and a half
assert F(200, 30) == 6 + F(2, 3) and F(200, 30) - 5 == 1 + F(2, 3) != F(3, 2)
assert not fits(200, 40)
# 300: fifty takes six, sixty takes five; forty takes seven and a half, one and a half longer
assert F(300, 50) == 6 and F(300, 60) == 5 and F(300, 40) == F(15, 2) and F(15, 2) - 6 == F(3, 2)
assert fits(300, 50)
# 200 is the only other choice whose clue-one speed is a whole number (v(v+10) = 10d)
whole_clue1 = [c for c in choices if any(w * (w + 10) == 10 * c for w in range(1, 200))]
assert whole_clue1 == [200, 300], whole_clue1

# 4. Traps, as spoken ("That's what you'd get if you ...")
assert 50 * 5 == 250        # speed fifty x the fast trip's five hours
assert 40 * 6 == 240        # slow speed forty x the usual six hours
assert 25 * 6 == 150        # stopped at half the speed, twenty-five, x six
# and none of the wrong choices fits both clues for any speed (sols above is unique)
for c in (150, 200, 240, 250):
    assert all(dd != c for _, dd in sols)

# 5. Variant: 10 km/h faster -> 1 hour sooner; 10 km/h slower -> 2 hours later.
vs = []
for v10 in range(101, 5001):
    vv = F(v10, 10)
    dd = vv * (vv + 10) / 10
    if dd / (vv - 10) - dd / vv == 2:
        vs.append((vv, dd))
assert vs == [(30, 120)], vs
vv, hh = 30, 4
assert vv == 10 * hh - 10                    # fast: speed = ten times the hours, minus ten
assert 2 * (vv - 10) == 2 * vv - 20 == 10 * hh   # slow: strip two hours wide, ten less than speed tall
assert 2 * vv - 20 == vv + 10                # two speeds minus twenty = one speed plus ten
assert 10 * hh == 40 and vv * hh == 120
assert F(120, 40) == 3 and F(120, 20) == 6   # check: 40 km/h 3 h (1 sooner), 20 km/h 6 h (2 later)
assert 120 not in choices

# 6. Off-scale: no figure before the pause carries a length, area or ruler (road drawn without scale);
# nothing to check numerically. The intro/question road shows only the clue labels.
print("all checks pass: answer 300 (choice E, index 4), variant 120")
