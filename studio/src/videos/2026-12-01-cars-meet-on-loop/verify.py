"""Verify amc_practice_amc8_arithmetic_template:c1-448 (cars meeting on a loop) and every spoken number."""
from fractions import Fraction as F
from math import gcd

CHOICES = [2, 3, 5, 8, 12]
CORRECT_INDEX = 3


def spots(L, v1, v2, opposite=True, n=10000):
    """Brute force: list meeting positions (slow car's distance along its own direction, mod L)."""
    rel = v1 + v2 if opposite else abs(v1 - v2)
    dt = F(L, rel)  # time between meetings
    out = []
    for k in range(1, n):
        p = (v1 * k * dt) % L
        out.append(p)
    return out, dt


def distinct(L, v1, v2, opposite=True):
    return len(set(spots(L, v1, v2, opposite)[0]))


# independent brute force over a fine time grid: exact meeting check by time steps of 1/1200 h
def grid_count(L, v1, v2, opposite=True, T=10, steps_per_h=1200):
    found = set()
    for i in range(1, T * steps_per_h + 1):
        t = F(i, steps_per_h)
        a = (v1 * t) % L
        b = (-v2 * t) % L if opposite else (v2 * t) % L
        if a == b:
            found.add(a)
    return len(found)


# main problem
ans = distinct(12, 45, 75)
assert ans == 8 == CHOICES[CORRECT_INDEX], ans
assert grid_count(12, 45, 75) == 8

# sol1 numbers
assert 45 + 75 == 120
dt = F(12, 120)
assert dt == F(1, 10) and dt * 60 == 6  # one tenth of an hour = 6 minutes
step = 45 * dt
assert step == F(9, 2)  # 4.5 km
seq, _ = spots(12, 45, 75)
first9 = seq[:9]
assert first9 == [F(9, 2), 9, F(3, 2), 6, F(21, 2), 3, F(15, 2), 0, F(9, 2)], first9
assert F(27, 2) - 12 == F(3, 2)  # thirteen and a half minus twelve
assert F(21, 2) + F(9, 2) == 15 and 15 - 12 == 3
assert F(15, 2) + F(9, 2) == 12
# the fast car's position agrees at each meeting (sanity: they really meet)
for k in range(1, 9):
    t = k * dt
    assert (45 * t) % 12 == (-75 * t) % 12

# sol2 numbers
assert 45 == 3 * 15 and 75 == 5 * 15 and gcd(45, 75) == 15
assert 3 + 5 == 8 and F(12, 8) == F(3, 2)
marks = [(3 * k) % 8 for k in range(1, 9)]
assert marks == [3, 6, 1, 4, 7, 2, 5, 0], marks
assert 9 - 8 == 1 and gcd(3, 8) == 1
# meeting spot k sits at mark 3k mod 8 of size 1.5 km
for k in range(1, 9):
    assert seq[k - 1] == F(3, 2) * ((3 * k) % 8)
# unreduced 45+75 = 120 pieces, but only 8 ever get a meeting
assert 45 + 75 == 120 and len({(45 * k) % 120 for k in range(1, 500)}) == 8

# rule check: opposite ways from one spot -> a+b spots for reduced ratio a:b (any loop length)
for L in [5, 10, 12, 17]:
    for v1 in range(1, 25):
        for v2 in range(1, 25):
            g = gcd(v1, v2)
            assert distinct(L, v1, v2) == v1 // g + v2 // g
            if v1 != v2:
                assert distinct(L, v1, v2, opposite=False) == abs(v1 - v2) // g

# traps
assert 5 - 3 == 2 and distinct(12, 45, 75, opposite=False) == 2  # same-direction count is 2
assert grid_count(12, 45, 75, opposite=False) == 2
assert CHOICES[1] == 3 and CHOICES[2] == 5  # each car's part alone
assert 12 // 1 == 12  # one spot per kilometre of a 12 km loop
assert F(3, 2) != 1  # spots are 1.5 km apart, not 1
# in 48 min the slow car does 3 laps, the fast 5 (first time both at start)
assert 45 * F(4, 5) / 12 == 3 and 75 * F(4, 5) / 12 == 5

# variant: 10 km loop, 40 and 100 km/h, opposite
v = distinct(10, 40, 100)
assert v == 7 and grid_count(10, 40, 100, T=5, steps_per_h=1400) == 7
assert 40 == 2 * 20 and 100 == 5 * 20 and gcd(40, 100) == 20 and 2 + 5 == 7 and gcd(2, 5) == 1

# pre-pause figure: only label is "12 km"; no tick marks, so nothing can act as a ruler.
print("all checks pass: answer 8 (index 3), variant 7")
