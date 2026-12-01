"""Verify c1-526: three arrivals uniform in a 1-hour window, each stays 15 min.
All three together  <=>  (last arrival) - (first arrival) <= 15 min.  Answer 5/32 (choice C)."""
from fractions import Fraction as F
import itertools, random

# --- key fact: common moment exists iff max - min <= d (1-D intervals of equal length d)
def together(ts, d):
    # brute: is there a time t in all [x, x+d]?  intersection = [max x, min x + d]
    return max(ts) <= min(ts) + d

# --- 1. exact grid count (hour = N ticks, stay = N/4 ticks), converging to 5/32
def grid(N, k):  # discrete uniform on N points, window k ticks; midpoint-style continuous limit
    cnt = 0
    for a, b, c in itertools.product(range(N), repeat=3):
        if max(a, b, c) - min(a, b, c) <= k:
            cnt += 1
    return cnt / N**3
g = grid(240, 60)
assert abs(g - 5/32) < 0.005, g

# --- 2. Monte Carlo with the brute "is there a common moment" test (scan times)
rng = random.Random(1)
hit = 0; T = 200000
for _ in range(T):
    ts = [rng.random() for _ in range(3)]
    if together(ts, 0.25): hit += 1
assert abs(hit / T - 5/32) < 0.004, hit / T

# --- 3. Solution 1: box of side 4 (quarter-hour units), volume 64
stick = F(3) * 1 * 1             # Ana first before unit 3: 1x1 square, length 3
tip = F(1, 3) * 1 * 1             # pyramid, base 1x1, height 1
ana_first = stick + tip
assert ana_first == F(10, 3)
good = 3 * ana_first
assert good == 10
p = good / 64
assert p == F(5, 32)

# exact integral check: 3 * int_0^1 min(d, 1-t)^2 dt
def exact(d):
    d = F(d)
    return 3 * ((1 - d) * d**2 + d**3 / 3)
assert exact(F(1, 4)) == F(5, 32)

# --- 4. Solution 2: rough 3/16 minus edge fix 1/32 ; formula 3d^2 - 2d^3
rough = 3 * F(1, 4)**2
assert rough == F(3, 16)
over_per_person = F(1, 4) * (F(1, 16) - F(1, 16) / 3)
assert over_per_person == F(1, 96)
assert 3 * over_per_person == F(1, 32)
assert rough - 3 * over_per_person == F(5, 32)
f = lambda d: 3 * d**2 - 2 * d**3
assert f(F(1, 4)) == F(5, 32)

# --- 5. choices: correct_index 2
choices = [F(1, 64), F(1, 8), F(5, 32), F(3, 16), F(7, 16)]
assert choices.index(F(5, 32)) == 2
# trap A: all three in one particular quarter hour
assert F(1, 4)**3 == F(1, 64)
# trap B: 1/8 = 8/64 (< 10/64)
assert F(1, 8) == F(8, 64) < p
# trap D: rough answer without the edge fix
assert choices[3] == rough
# trap E: just two people meet: 1 - (3/4)^2
two = 1 - F(3, 4)**2
assert two == F(7, 16)
hit2 = sum(1 for _ in range(100000) if abs(rng.random() - rng.random()) <= 0.25)
assert abs(hit2 / 100000 - 7/16) < 0.005

# --- 6. variant: 20-minute stays -> units of 20 min, box 27
v_ana = F(2) + F(1, 3)
assert v_ana == F(7, 3)
v = 3 * v_ana / 27
assert v == F(7, 27) == f(F(1, 3)) == exact(F(1, 3))
assert F(3, 9) - F(2, 27) == F(7, 27)
gv = grid(240, 80)
assert abs(gv - 7/27) < 0.006, gv
hit = sum(1 for _ in range(200000) if together([rng.random() for _ in range(3)], 1/3))
assert abs(hit / 200000 - 7/27) < 0.004

# --- 7. the Ana-first region in the 4x4x4 box (slanted stick x in [0,3] + leaning pyramid x in [3,4], apex (4,4,4))
N = 2000000; vol = stick_v = 0
for _ in range(N):
    a, b, c = (4 * rng.random() for _ in range(3))
    if a <= b <= a + 1 and a <= c <= a + 1:
        vol += 1
        if a < 3: stick_v += 1
vol *= 64 / N; stick_v *= 64 / N
assert abs(vol - 10/3) < 0.05 and abs(stick_v - 3) < 0.05, (vol, stick_v)

print("all checks pass: answer 5/32 (C); variant 7/27")
