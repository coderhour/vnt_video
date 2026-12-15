"""verify.py for amc_practice_amc10_algebra_template:c2-062 (answer 25, choice C, index 2).
Five reals, sum 0, sum of squares 30, D = max - min. Smallest D^2? Variant: seven reals, sum 0, squares 12 -> 7."""
import itertools, random, math
from fractions import Fraction as F

CHOICES = [20, 24, 25, 30, 36]
CORRECT_INDEX = 2

def ratio(xs):
    """sum of squared deviations from the mean / D^2 (scale and shift invariant).
    For a sum-0 line-up this is (sum of squares)/D^2, so min D^2 = S / max ratio."""
    n = len(xs); mu = sum(xs) / n
    return sum((x - mu) ** 2 for x in xs) / (max(xs) - min(xs)) ** 2

def best_ratio(n, trials=200000, seed=1):
    rnd = random.Random(seed); best = 0
    for _ in range(trials):  # random shapes in [0,1] with both ends present
        xs = [0.0, 1.0] + [rnd.random() if rnd.random() < .5 else rnd.choice([0.0, 1.0]) for _ in range(n - 2)]
        best = max(best, ratio(xs))
    # exhaustive fine grid for n=5 (3 free numbers)
    if n == 5:
        g = [i / 60 for i in range(61)]
        for a, b, c in itertools.product(g, repeat=3):
            best = max(best, ratio([0, 1, a, b, c]))
    return best

# ---- main question
r5 = best_ratio(5)
assert abs(r5 - 6 / 5) < 1e-9, r5            # best shape = 2 and 3 at the ends
minD2 = 30 / r5
assert abs(minD2 - 25) < 1e-9
assert CHOICES[CORRECT_INDEX] == 25

# end splits k low, 5-k high: ratio k(5-k)/5
for k in range(1, 5):
    xs = [0] * k + [1] * (5 - k)
    assert abs(ratio(xs) - F(k * (5 - k), 5)) < 1e-12

# Cedric's line-up (hook / asked): -4,-1,0,2,3
ced = [-4, -1, 0, 2, 3]
assert sum(ced) == 0 and sum(x * x for x in ced) == 30 and max(ced) - min(ced) == 7
assert (7 ** 2) == 49  # off-choice, nearest choice 36: no ruler near 25

# integer line-ups with sum 0, squares 30 (only D^2 49 or 25)
ints = [c for c in itertools.combinations_with_replacement(range(-6, 7), 5) if sum(c) == 0 and sum(x * x for x in c) == 30]
assert sorted({(max(c) - min(c)) ** 2 for c in ints}) == [25, 49]

# sol1: pair push example 1,2 -> 0,3 : squares 5 -> 9
assert 1 + 4 == 5 and 0 + 9 == 9
# pair push always grows squares: (x-e)^2+(y+e)^2 - x^2 - y^2 = 2e(y-x)+2e^2 > 0 for y>=x, e>0
rnd = random.Random(3)
for _ in range(10000):
    x, y = sorted([rnd.uniform(-5, 5), rnd.uniform(-5, 5)]); e = rnd.uniform(1e-3, 3)
    assert (x - e) ** 2 + (y + e) ** 2 > x * x + y * y
# lone middle number: sliding it to the better end, then shifting all five back to sum 0, never lowers the squares (fixed D)
for _ in range(20000):
    k = rnd.choice([1, 2, 3]); p = rnd.random()
    xs = [0.0] * k + [1.0] * (4 - k) + [p]   # ends 0 and 1 both present (k in 1..3)
    s_orig = ratio(xs)
    s_best = max(ratio([0.0] * k + [1.0] * (4 - k) + [e]) for e in (0.0, 1.0))
    assert s_best >= s_orig - 1e-12

# sol1 split check: 2 low 3 high: -3,-3,2,2,2
a = [-3, -3, 2, 2, 2]
assert sum(a) == 0 and 9 + 9 + 4 + 4 + 4 == 30 == sum(x * x for x in a) and max(a) - min(a) == 5
# 1 low 4 high: -4,1,1,1,1: squares 16+4=20, D=5
b = [-4, 1, 1, 1, 1]
assert sum(b) == 0 and sum(x * x for x in b) == 16 + 4 == 20 and max(b) - min(b) == 5
# zoom: doubling -> sum 0, D x2, squares x4
z = [2 * x for x in ced]
assert sum(z) == 0 and sum(x * x for x in z) == 4 * 30 and max(z) - min(z) == 14
# zoomed one-four line-up reaching 30: D^2 = 25*30/20 = 75/2 > 25
assert F(25) * F(30, 20) == F(75, 2)
assert 5 ** 2 == 25

# sol2: sandwich bound
for _ in range(20000):
    xs = [rnd.uniform(-5, 5) for _ in range(5)]; L, H = min(xs), max(xs)
    for x in xs:
        assert (x - L) * (H - x) >= -1e-12
        assert x * x <= (L + H) * x - L * H + 1e-9
    m = sum(xs) / 5; xs = [x - m for x in xs]; L, H = min(xs), max(xs)
    assert sum(x * x for x in xs) <= -5 * L * H + 1e-9
    assert abs((H - L) ** 2 - ((H + L) ** 2 - 4 * L * H)) < 1e-9
# 30 <= -5LH -> -LH >= 6 -> D^2 >= 24
assert 30 / 5 == 6 and 4 * 6 == 24
# min over choices > 24 and <= 25 -> only 25
assert [c for c in CHOICES if 24 < c <= 25] == [25]

# traps
# B 24: even split at +-sqrt6 (2.5 each end): squares 5*6 = 30, D = 2 sqrt6
assert abs(5 * 6 - 30) == 0 and abs((2 * math.sqrt(6)) ** 2 - 24) < 1e-9
# D 30: -a,-a,0,a,a: 4a^2 = 30, D^2 = 4a^2 = 30
a2 = 30 / 4; assert abs(4 * a2 - 30) < 1e-12 and abs((2 * math.sqrt(a2)) ** 2 - 30) < 1e-9
# A 20 < 24 floor
assert 20 < 24
# E 36 is reachable: continuous family from 2-3 split (25) to 1-4 split (37.5); find one with D^2 = 36
def scaled_D2(xs):  # rescale a shape to sum 0, squares 30, return D^2
    mu = sum(xs) / len(xs); ys = [x - mu for x in xs]; s = sum(y * y for y in ys)
    return (max(ys) - min(ys)) ** 2 * 30 / s
lo, hi = 0.0, 1.0   # shape 0, p, 1,1,1 : p=0 -> 2-3 split (25), p=1 -> 1-4 split (37.5)
assert abs(scaled_D2([0, 0, 1, 1, 1]) - 25) < 1e-9 and abs(scaled_D2([0, 1, 1, 1, 1]) - 37.5) < 1e-9
for _ in range(100):
    mid = (lo + hi) / 2
    if scaled_D2([0, mid, 1, 1, 1]) < 36: lo = mid
    else: hi = mid
assert abs(scaled_D2([0, lo, 1, 1, 1]) - 36) < 1e-6
# 30 also reachable (trap D line-up itself)
assert abs(scaled_D2([-1, -1, 0, 1, 1]) - 30) < 1e-9

# ---- variant: seven reals, sum 0, squares 12
r7 = best_ratio(7, trials=300000)
assert abs(r7 - 12 / 7) < 1e-9, r7          # 3 and 4 split
assert abs(12 / r7 - 7) < 1e-9
v = [-4] * 3 + [3] * 4
assert sum(v) == 0 and max(v) - min(v) == 7 and sum(x * x for x in v) == 48 + 36 == 84
assert 84 == 7 * 12 and F(49, 7) == 7
# other splits at D = 7 pack fewer squares (2-5: 70, 1-6: 42)
assert sum(x * x for x in [-5] * 2 + [2] * 5) == 70 and sum(x * x for x in [-6] + [1] * 6) == 42
print("all checks pass: answer 25 (choice C), variant 7")
