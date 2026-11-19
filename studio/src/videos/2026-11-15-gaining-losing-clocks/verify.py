"""Verify c1-584: two 12-hour clocks, one gains 2 min/day, one loses 3 min/day.
When do they next show the same time?  Bank: correct_index 0 -> 144."""
from fractions import Fraction as F

CYCLE = 12 * 60  # a 12-hour face repeats every 720 minutes
CHOICES = [144, 240, 288, 360, 720]
CORRECT_INDEX = 0


def face(minutes):
    """Reading on a 12-hour face, as (h, m) with h in 1..12."""
    m = minutes % CYCLE
    h, mm = divmod(m, 60)
    return (12 if h == 0 else h, mm)


def first_match(gain, lose, step=F(1, 1000), limit=2000):
    """Brute force in small time steps (days): first t > 0 where both faces agree.
    gain/lose are signed drift rates in min/day (+ = fast)."""
    t = step
    while t <= limit:
        a = (gain * t) % CYCLE
        b = (lose * t) % CYCLE
        if a == b:
            return t
        t += step
    return None


# 1. Brute force over whole days, and over fine fractions of a day (drift is steady).
whole = next(d for d in range(1, 10000) if (2 * d - (-3 * d)) % CYCLE == 0)
assert whole == 144, whole
fine = first_match(2, -3, step=F(1, 100))
assert fine == 144, fine
assert CHOICES[CORRECT_INDEX] == 144
print("answer: 144 days (choice A) - brute force agrees with correct_index")

# 2. Solution 1: the error table and the gap.
for d, (fast, slow, gap) in {1: (2, 3, 5), 2: (4, 6, 10), 10: (20, 30, 50), 100: (200, 300, 500)}.items():
    assert (2 * d, 3 * d, 5 * d) == (fast, slow, gap)
assert 12 * 60 == 720 and 720 // 5 == 144 and 720 % 5 == 0
# a gap of 0 < g < 720 minutes always shows two different times
assert all(face(5 * d) != face(0) for d in range(1, 144))
print("sol1: gap grows 2+3=5 min/day; 720/5 = 144; days 1..143 never match")

# 3. Solution 2: the dial picture + the day-144 check.
fast, slow = 2 * 144, 3 * 144
assert (fast, slow) == (288, 432) and fast + slow == 720
assert divmod(fast, 60) == (4, 48) and divmod(slow, 60) == (7, 12)
noon = 12 * 60
assert face(noon + fast) == (4, 48), face(noon + fast)
assert face(noon - slow) == (4, 48), face(noon - slow)
print("sol2: day 144: fast +288 min = +4h48, slow -432 min = -7h12; at true noon both read 4:48")

# 4. Traps.
traps = {
    240: CYCLE // 3,        # only the losing clock (when IT is right again)
    288: 2 * CYCLE // 5,    # waits for a 24-hour gap
    360: CYCLE // 2,        # only the gaining clock
    720: CYCLE // (3 - 2),  # subtracts the rates: 1 min/day
}
for v, calc in traps.items():
    assert v == calc, (v, calc)
assert set(traps) | {144} == set(CHOICES)
# 288 days: they DID already match at day 144 (gap 1440 = two cycles at 288)
assert 5 * 288 == 1440
# 240: losing clock is right again, fast clock is 480 min = 8 h fast -> clocks differ
assert face(-3 * 240) == face(0) and face(2 * 240) != face(0)
# 360: gaining clock right again, slow one is 1080 min behind = 6 h on the face -> differ
assert face(2 * 360) == face(0) and face(-3 * 360) != face(0)
assert (3 * 360) % CYCLE == 360
print("traps: 240 = 720/3, 288 = 1440/5, 360 = 720/2, 720 = 720/1 (rates subtracted)")

# 5. Variant: both clocks GAIN, 7 and 3 min/day -> gap grows 7-3 = 4 min/day.
v = first_match(7, 3, step=F(1, 100))
assert v == 180, v
assert 720 // (7 - 3) == 180
assert (7 * 180, 3 * 180) == (1260, 540) and 1260 - 540 == 720
assert face(1260) == face(540) == (9, 0)
print("variant: gains 7 and gains 3 -> 720/4 = 180 days; at true 12:00 both read 9:00")
print("all checks pass")
