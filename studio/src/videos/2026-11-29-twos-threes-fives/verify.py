"""verify.py for 2026-11-29-twos-threes-fives (amc_practice_amc8_mixed_template:c1-394).
Run: python3 verify.py  (every number the narration states is asserted here)."""
from itertools import product, permutations


def nd(n):
    return sum(1 for d in range(1, n + 1) if n % d == 0)


def smooth(n):
    for p in (2, 3, 5):
        while n % p == 0:
            n //= p
    return n == 1


def exps(n):
    out = []
    for p in (2, 3, 5):
        e = 0
        while n % p == 0:
            n //= p
            e += 1
        out.append(e)
    return tuple(out)


# ---- main question: brute force over every whole number below 1000
ans = [n for n in range(1, 1000) if smooth(n) and nd(n) == 24]
assert ans == [360, 480, 540, 600, 864], ans
choices = [4, 5, 6, 8, 24]
correct_index = 1
assert choices[correct_index] == len(ans) == 5

# ---- asked: sixty = 2^2 * 3 * 5 (example of an allowed number)
assert 60 == 2 * 2 * 3 * 5 == 2**2 * 3 * 5 and smooth(60)

# ---- rule example: eighteen = 2 * 3^2, factors 1,2,3,6,9,18 -> 2 * 3 = 6
assert 18 == 2 * 3**2
assert [d for d in range(1, 19) if 18 % d == 0] == [1, 2, 3, 6, 9, 18]
assert nd(18) == (1 + 1) * (2 + 1) == 6
# rule holds for every allowed number (sanity)
for n in range(1, 5000):
    if smooth(n):
        a, b, c = exps(n)
        assert nd(n) == (a + 1) * (b + 1) * (c + 1)


# ---- patterns: 24 split into at most three factors, each >= 2 (unordered)
def splits(n, k, mn=2):
    if n == 1:
        yield ()
        return
    if k == 0:
        return
    for f in range(mn, n + 1):
        if n % f == 0:
            for rest in splits(n // f, k - 1, f):
                yield (f,) + rest


pats = sorted(tuple(sorted(s, reverse=True)) for s in splits(24, 3))
assert pats == sorted([(24,), (12, 2), (8, 3), (6, 4), (6, 2, 2), (4, 3, 2)]), pats
assert len(pats) == 6  # "six patterns" (also trap 6)


def numbers_of(pat, lim=1000):
    e = [f - 1 for f in pat] + [0] * (3 - len(pat))
    vals = {2 ** x * 3 ** y * 5 ** z for x, y, z in set(permutations(e))}
    return sorted(vals), sorted(v for v in vals if v < lim)


# smallest = biggest exponent on 2, then 3, then 5
assert numbers_of((24,))[0][0] == 2**23 > 1000
assert min(numbers_of((12, 2))[0]) == 2**11 * 3 and 2**11 * 3 > 1000 and 2**11 == 2048
assert min(numbers_of((8, 3))[0]) == 2**7 * 3**2 == 128 * 9 == 1152 > 1000
assert numbers_of((6, 4))[1] == [864] and 2**5 * 3**3 == 32 * 27 == 864
assert min(v for v in numbers_of((6, 4))[0] if v != 864) == 2**3 * 3**5 == 1944 > 1000
assert numbers_of((6, 2, 2))[1] == [480] and 2**5 * 3 * 5 == 480
assert min(v for v in numbers_of((6, 2, 2))[0] if v != 480) == 3**5 * 2 * 5 == 2430 > 1000
# "move either big exponent off the two -> passes one thousand"
for pat, keep in (((6, 4), 864), ((6, 2, 2), 480)):
    for v in numbers_of(pat)[0]:
        assert v == keep or v > 1000
# last pattern 4x3x2: exponents 3,2,1, six orders
allv, under = numbers_of((4, 3, 2))
assert len(set(permutations([3, 2, 1]))) == 6
assert 2**3 * 3**2 * 5 == 360 and 2**3 * 3 * 5**2 == 600 and 2**2 * 3**3 * 5 == 540
assert under == [360, 540, 600]
assert sorted(set(allv) - set(under)) == [1350, 1500, 2250]
assert 1 + 1 + 3 == 5

# ---- solution 2: sort by the number of fives
def count_c(c):
    return sorted(n for n in ans if exps(n)[2] == c)

assert count_c(0) == [864]
rest1 = sorted(m for m in range(1, 200) if smooth(m) and m % 5 and nd(m) == 12)
assert rest1 == [72, 96, 108] and 1000 / 5 == 200 and 24 // 2 == 12
assert [5 * m for m in rest1] == count_c(1) == [360, 480, 540]
rest2 = sorted(m for m in range(1, 40) if smooth(m) and m % 5 and nd(m) == 8)
assert rest2 == [24] and 1000 / 25 == 40 and 24 // 3 == 8 and 25 * 24 == 600
# three fives: rest needs 24/4 = 6 factors, smallest such 2^a3^b is 12 -> 1500
assert min(m for m in range(1, 100) if smooth(m) and m % 5 and nd(m) == 6) == 12 and 125 * 12 == 1500
# four fives: 625 alone has five factors; anything bigger passes 1000
assert nd(625) == 5 and 625 * 2 > 1000 and 5**5 > 1000
assert count_c(3) == count_c(4) == []
assert 1 + 3 + 1 == 5

# ---- traps (none in choice_notes: all worded "That's what you'd get if you...")
all_three = [n for n in ans if all(e > 0 for e in exps(n))]
assert all_three == [360, 480, 540, 600] and len(all_three) == 4  # choice 4: missed 864
assert len(pats) == 6  # choice 6: counted patterns
assert 6 + 2 == 8 and len(set(permutations([3, 2, 1]))) + len([480, 864]) == 8  # choice 8
assert 24 == choices[4]  # choice 24: the factor count itself

# ---- variant: under 1000, only 2,3,5, exactly twenty factors -> 4
var = [n for n in range(1, 1000) if smooth(n) and nd(n) == 20]
assert var == [240, 432, 648, 810], var
vp = sorted(tuple(sorted(s, reverse=True)) for s in splits(20, 3))
assert vp == sorted([(20,), (10, 2), (5, 4), (5, 2, 2)])
assert 2**19 > 1000 and 2**9 * 3 == 1536 > 1000
assert 2**4 * 3**3 == 432 and 2**3 * 3**4 == 648
assert 2**4 * 15 == 240 and 3**4 * 10 == 810 and 15 == 3 * 5 and 10 == 2 * 5
for pat in vp:
    for v in numbers_of(pat)[0]:
        assert (v < 1000) == (v in var)
assert 2 + 2 == len(var) == 4

print("OK: answer", len(ans), ans, "| variant", len(var), var)
