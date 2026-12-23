"""verify.py for amc_practice_amc8_counting_template:c1-126.
Four-digit numbers whose first two digits add up to the same as the last two (like 2745)."""

CHOICES = [285, 330, 570, 600, 615]
CORRECT_INDEX = 4


def digs(n, width=4):
    return [int(c) for c in str(n).zfill(width)]


# --- brute force the question ---
good = [n for n in range(1000, 10000) if (lambda a, b, c, d: a + b == c + d)(*digs(n))]
ANS = len(good)
assert ANS == 615 == CHOICES[CORRECT_INDEX], ANS

# --- intro / question examples ---
assert 2 + 7 == 4 + 5 == 9 and 2745 in good
assert 5472 in good  # "Backwards, it still works!" (2745 reversed)
# reversing any good number with nonzero last digit stays good (true claim, not spoken as a rule)
for n in good:
    r = int(str(n)[::-1])
    if r >= 1000:
        assert r in good
assert 3205 in good and 3 + 2 == 0 + 5  # "thirty-two oh five" (back pair may start with zero)
assert 1001 in good                      # "ten oh one", smallest target 1
assert 9999 in good and 9 + 9 == 18     # biggest target 18

# --- solution 1: sort by the target sum s ---
front = lambda s: sum(1 for a in range(1, 10) for b in range(10) if a + b == s)  # no leading zero
back = lambda s: sum(1 for c in range(10) for d in range(10) if c + d == s)      # any digits
assert front(0) == 0
# target four: fronts 13, 22, 31, 40 (04 not allowed); backs add 04
assert [10 * a + (4 - a) for a in range(1, 5)] == [13, 22, 31, 40]
assert front(4) == 4 and back(4) == 5 and front(4) * back(4) == 20
for s in range(1, 10):
    assert front(s) == s and back(s) == s + 1
small = [front(s) * back(s) for s in range(1, 10)]
assert small == [2, 6, 12, 20, 30, 42, 56, 72, 90]
assert sum(small) == 330
# target fifteen: pairs 69, 78, 87, 96
assert [10 * a + (15 - a) for a in range(6, 10)] == [69, 78, 87, 96]
assert front(15) == back(15) == 4 and 4 * 4 == 16
for s in range(10, 19):
    assert front(s) == back(s) == 19 - s
assert [front(s) for s in range(10, 19)] == [9, 8, 7, 6, 5, 4, 3, 2, 1]
big = [front(s) * back(s) for s in range(10, 19)]
assert big[:3] == [81, 64, 49] and big[-1] == 1
assert sum(big) == 285
assert 330 + 285 == 615 == sum(front(s) * back(s) for s in range(0, 19))

# --- solution 2: let zero lead, then remove the fakes ---
allpairs = [back(s) for s in range(19)]
assert allpairs[0] == 1 and allpairs[9] == 10 and allpairs[18] == 1
up = sum(k * k for k in range(1, 11))
down = sum(k * k for k in range(9, 0, -1))
assert up == 385 and down == 285 and up + down == 670
all4 = sum(1 for n in range(10000) if (lambda a, b, c, d: a + b == c + d)(*digs(n)))
assert all4 == 670
fakes = [n for n in range(1000) if (lambda a, b, c, d: a + b == c + d)(*digs(n))]
assert 312 in fakes and 0 + 3 == 1 + 2  # "oh three one two"
# second digit b leaves b+1 back pairs
assert [back(b) for b in range(10)] == list(range(1, 11))
assert len(fakes) == sum(range(1, 11)) == 55
assert 670 - 55 == 615

# --- traps ---
assert CHOICES[0] == 285 == sum(front(s) * back(s) for s in range(10, 19))   # only targets 10..18 (bank note)
assert CHOICES[1] == 330 == sum(front(s) * back(s) for s in range(1, 10))    # only targets 1..9 (bank note)
# 570: what you'd get if the back pair couldn't start with zero either
assert CHOICES[2] == 570 == sum(front(s) * front(s) for s in range(19)) == 2 * 285
# 600: no clean slip found; spoken only as "fifteen short"
assert ANS - CHOICES[3] == 15

# --- variant: every digit from 0..4 ---
D = range(5)
var = sum(1 for a in range(1, 5) for b in D for c in D for d in D if a + b == c + d)
vb = lambda s: sum(1 for c in D for d in D if c + d == s)
assert [vb(s) for s in range(9)] == [1, 2, 3, 4, 5, 4, 3, 2, 1]
assert [vb(s) ** 2 for s in range(9)] == [1, 4, 9, 16, 25, 16, 9, 4, 1]
assert sum(vb(s) ** 2 for s in range(9)) == 85
assert sum(vb(b) for b in D) == 1 + 2 + 3 + 4 + 5 == 15
VAR = var
assert VAR == 85 - 15 == 70

# no figure: nothing drawn to scale. Pre-pause screens show only 2745, 5472, 3205 and the choices.
print("answer", ANS, "choice", "ABCDE"[CORRECT_INDEX], "variant", VAR)
print("OK")
