"""Verify 2026-11-19-trail-walkers-pass (amc_practice_amc8_mock_test_template:c2-082).

Kim and Leo start together from opposite ends of a trail, steady speeds, pass after 20 min.
Kim reaches Leo's end 16 min after they pass. Leo reaches Kim's end how many min after?
Choices 12, 16, 20, 24, 25; correct_index 4 (25).
"""
from fractions import Fraction as F

CHOICES = [12, 16, 20, 24, 25]
CORRECT_INDEX = 4
T_MEET, KIM_AFTER = 20, 16


def leo_after(t_meet, kim_after, trail=F(3600), leo_speed=None):
    """Simulate with a chosen trail: find speeds consistent with the data, return Leo's after-time."""
    # Kim's after-time = Leo's part / k = (l*t)/k  ->  k/l = t/kim_after
    ratio = F(t_meet, kim_after)  # k / l
    l = trail / (t_meet * (1 + ratio))
    k = ratio * l
    kim_part, leo_part = k * t_meet, l * t_meet
    assert kim_part + leo_part == trail
    assert leo_part / k == kim_after
    return kim_part / l


# 1. Brute force over many trail lengths: always 25, and it is the correct choice.
answers = {leo_after(T_MEET, KIM_AFTER, F(L)) for L in range(100, 20001, 137)}
assert answers == {25}, answers
ANSWER = 25
assert CHOICES[CORRECT_INDEX] == ANSWER
# Also a direct time-step simulation (minute grid) with Kim 100 m/min, Leo 80 m/min.
pos_k, pos_l, trail = 0, 3600, 3600
t = 0
while pos_k < pos_l:
    t += 1; pos_k += 100; pos_l -= 80
assert t == 20 and pos_k == pos_l == 2000
assert (trail - 2000) / 100 == 16 and 2000 / 80 == 25

# Solution 1: swap parts, groups of four / five.
assert F(16, 20) == F(4, 5)            # "sixteen to twenty is four to five"
assert 20 // 4 == 5 and 20 % 4 == 0    # Kim's part 20 min = five groups of four
assert 5 * 5 == 25                     # Leo: five groups of five
# sanity: Kim faster -> Kim's part longer -> Leo needs > 20
assert 25 > 20

# Solution 2: pick Leo's part = 1600 m.
assert 1600 / 20 == 80                 # Leo's speed
assert 1600 / 16 == 100                # Kim's speed
assert 100 * 20 == 2000                # Kim's part
assert 2000 / 80 == 25
for leo_part in (400, 800, 1234, 1600, 5000):   # any length gives 25
    l, k = F(leo_part, 20), F(leo_part, 16)
    assert (k * 20) / l == 25

# Solution 3: square shortcut 16/20 = 20/x -> 16x = 400.
assert 20 * 20 == 400 and F(400, 16) == 25
assert F(16, 20) == F(20, 25)
assert T_MEET ** 2 == KIM_AFTER * ANSWER

# Traps, as spoken.
assert 16 - 4 == 12          # A: counting down by four: 20, 16, 12
assert 20 - 16 == 4
assert KIM_AFTER == 16       # B: Kim's time, not Leo's
assert T_MEET == 20          # C: same speed -> Leo 20 (but then Kim would also need 20, not 16)
assert leo_after(20, 20) == 20
assert 20 + (20 - 16) == 24  # D: Kim saves 4 min, Leo adds 4
assert {12, 16, 20, 24} == set(CHOICES) - {ANSWER}

# Variant: Kim 9 min after, Leo 16 min after. When did they pass? t*t = 9*16 = 144 -> 12.
VK, VL = 9, 16
assert VK * VL == 144
sols = [t for t in range(1, 200) if t * t == 144]
assert sols == [12]
# brute force via speeds: k/l = t/VK and Leo after = k*t/l
for t in range(1, 100):
    if leo_after(t, VK) == VL:
        assert t == 12
# check stated as spoken: 12 * 12 = 144
assert 12 * 12 == 144

# Off-scale figure before the pause: meeting point at 52% from Kim's end.
P = F(52, 100)
measured = 20 * P / (1 - P)        # Leo's time if you read lengths off the picture
nearest = min(CHOICES, key=lambda c: abs(c - measured))
assert nearest != ANSWER, (measured, nearest)
# total ruler: trail drawn 1400 px, no lengths labelled before the pause -> nothing else to measure.
# true-scale figure from Solution 1 on: Kim's part : Leo's part = 2000 : 1600 = 5 : 4
assert F(2000, 3600) == F(5, 9)

# Variant figure drawn with P at the midpoint: parts 1:1 -> k/l = t/VK = 1 -> t = 9, nearest-to-12 is not implied.
vm = VK * F(1, 1)
assert vm != 12 and abs(vm - 12) > 2

print("OK: answer", ANSWER, "| off-scale measured", float(measured), "-> nearest", nearest,
      "| variant", sols[0])
