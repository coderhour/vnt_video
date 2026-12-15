"""verify.py for 2026-12-15-two-hops-one-spot
(amc_practice_amc10_mock_test_template:c1-671). Brute force over all functions."""
from fractions import Fraction as Fr
from itertools import product, combinations

def funcs(n):
    return list(product(range(1, n + 1), repeat=n))

def f_(f, x):
    return f[x - 1]

def ff_const(f, n):
    return len({f_(f, f_(f, x)) for x in range(1, n + 1)}) == 1

N = 4
F = funcs(N)
assert len(F) == 256 == 4 ** 4
good = [f for f in F if ff_const(f, N)]
assert len(good) == 40
P = Fr(40, 256)
assert P == Fr(5, 32)
choices = [Fr(1, 16), Fr(1, 8), Fr(5, 32), Fr(3, 16), Fr(1, 4)]
assert choices.index(P) == 2  # correct_index 2 -> choice C
assert Fr(40 // 8, 256 // 8) == P  # "divide both by eight"

# center c: f(c) = c for every good f; every output points straight at c
for f in good:
    c = f_(f, f_(f, 1))
    assert f_(f, c) == c
    outs = set(f)
    assert all(f_(f, y) == c for y in outs)
    # ring two numbers (not center, not pointing at center) are never outputs
    ring2 = [x for x in range(1, 5) if x != c and f_(f, x) != c]
    assert all(x not in outs for x in ring2)

# per center = 1: cases by number of ring-two numbers
def ring2_count(f):
    c = f_(f, f_(f, 1))
    return sum(1 for x in range(1, 5) if x != c and f_(f, x) != c)
center1 = [f for f in good if f_(f, f_(f, 1)) == 1]
assert len(center1) == 10
cases = [sum(1 for f in center1 if ring2_count(f) == k) for k in range(4)]
assert cases == [1, 6, 3, 0]          # case one 1, case two 3*2=6, case three 3, all three impossible
assert 3 * 2 == 6 and 1 + 6 + 3 == 10 and 4 * 10 == 40
# every center gives ten
for c in range(1, 5):
    assert sum(1 for f in good if f_(f, f_(f, 1)) == c) == 10

# Solution 2: by output set
by_size = {}
for f in good:
    by_size[len(set(f))] = by_size.get(len(set(f)), 0) + 1
assert by_size == {1: 4, 2: 36}
assert 4 * 3 == 12 and 2 * 2 == 4 and 4 - 1 == 3 and 12 * 3 == 36 and 36 + 4 == 40
# two extra outputs would need 5 numbers: center + 2 outputs + 2 distinct non-output pointers
assert 1 + 2 + 2 == 5 > 4
assert max(len(set(f)) for f in good) == 2

# Traps (stories as spoken; none given by the bank)
# A: skip case two -> 1 + 3 = 4 per center, x4 = 16
assert (1 + 3) * 4 == 16 and Fr(16, 256) == Fr(1, 16)
# B: case three forgets to choose its ring-one number -> 1 + 6 + 1 = 8, x4 = 32
assert (1 + 6 + 1) * 4 == 32 and Fr(32, 256) == Fr(1, 8)
# D as spoken: skip route two's minus one (3 -> 4 patterns) AND forget the +4 one-output functions -> 12 x 4 = 48
# (skipping only the minus one and keeping the +4 would give 12*4 + 4 = 52, not 48)
assert 12 * 4 + 4 == 52 != 48
assert 12 * 4 == 48 and Fr(48, 256) == Fr(3, 16)
assert 48 - 36 == 12 == 4 * 3
# E: 64 -> see the three-step story below
assert Fr(64, 256) == Fr(1, 4)
ex = (1, 3, 4, 1)  # 1->1, 2->3, 3->4, 4->1: trip from 2 needs three steps
assert not ff_const(ex, 4)
assert f_(ex, f_(ex, 2)) == 4 and f_(ex, f_(ex, f_(ex, 2))) == 1

# intro / question figure: a random-looking function that does NOT have the property
intro_f = (2, 3, 1, 1)
assert not ff_const(intro_f, 4)

# E story as spoken: count functions where THREE steps bring everyone to one spot
def fff_const(f, n):
    return len({f_(f, f_(f, f_(f, x))) for x in range(1, n + 1)}) == 1
assert sum(1 for f in F if fff_const(f, 4)) == 64
assert fff_const(ex, 4)  # 2 -> 3 -> 4 -> 1 counts there, but not in our two-step count

# Variant: f from {1,2,3} to itself, chance that f(f(x)) is the same for every x
F3 = funcs(3)
assert len(F3) == 27 == 3 ** 3
g3 = [f for f in F3 if ff_const(f, 3)]
assert len(g3) == 9
for h in range(1, 4):
    assert sum(1 for f in g3 if f_(f, f_(f, 1)) == h) == 3   # both at the hub: 1, one at the other: 2
assert 1 + 2 == 3 and 3 * 3 == 9
assert Fr(9, 27) == Fr(1, 3)
print("all checks pass: 40/256 = 5/32 (C); variant 9/27 = 1/3")

# Route two enumeration as spoken: (hub, other output) pairs x 4 patterns = 48 listings, 40 distinct
lst = []
for h in range(1, 5):
    for m in range(1, 5):
        if m == h: continue
        rest = [x for x in range(1, 5) if x not in (h, m)]
        for a, b in product((h, m), repeat=2):
            f = [0] * 4; f[h-1] = h; f[m-1] = h; f[rest[0]-1] = a; f[rest[1]-1] = b
            lst.append(tuple(f))
assert len(lst) == 48 and len(set(lst)) == 40
assert all(ff_const(f, 4) for f in lst)
assert sum(1 for f in lst if len(set(f)) == 1) == 12 == 4 * 3   # each constant listed 3 times
# variant hub count where from: both at hub 1 + one at the other 2 = 3
print("route-two listing ok")
