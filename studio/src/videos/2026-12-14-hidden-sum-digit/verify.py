"""Verify amc_practice_amc8_counting_template:c1-127 and every number the narration states.

Question: how many three-digit numbers have one digit that is the sum of the other two?
Choices 108, 117, 126, 135, 144; correct_index 2 -> 126.
Variant: same rule, every digit 0..5 -> 40.
"""
from collections import Counter

CHOICES = [108, 117, 126, 135, 144]
CORRECT_INDEX = 2


def digits(n):
    return n // 100, n // 10 % 10, n % 10


def rules(n):
    a, b, c = digits(n)
    return (a == b + c, b == a + c, c == a + b)


def good(n, maxd=9):
    if max(digits(n)) > maxd:
        return False
    return any(rules(n))


# hook / question examples
assert rules(253) == (False, True, False)  # 5 = 2 + 3
assert good(523) and good(110) and good(101) and good(220) and good(211) and good(202)

# brute force answer
ans = sum(good(n) for n in range(100, 1000))
assert ans == 126 == CHOICES[CORRECT_INDEX], ans

# --- Solution 1: place by place ---
first = [n for n in range(100, 1000) if rules(n)[0]]
middle = [n for n in range(100, 1000) if rules(n)[1]]
last = [n for n in range(100, 1000) if rules(n)[2]]
# first digit a gives a+1 ways: 2 for a=1 (110, 101), 3 for a=2 (220, 211, 202), 10 for a=9
for a in range(1, 10):
    assert sum(1 for n in first if n // 100 == a) == a + 1
assert sorted(n for n in first if n // 100 == 1) == [101, 110]
assert sorted(n for n in first if n // 100 == 2) == [202, 211, 220]
assert sum(range(2, 11)) == 54 == len(first)
# middle: first digit 1 -> last digit 0..8, 9 ways; first digit 2 -> 8 ways; first digit 9 -> 1 way (990)
for a in range(1, 10):
    assert sum(1 for n in middle if n // 100 == a) == 10 - a
assert sorted(n % 10 for n in middle if n // 100 == 1) == list(range(9))
assert [n for n in middle if n // 100 == 9] == [990]
assert sum(range(1, 10)) == 45 == len(middle) == len(last)
assert 54 + 45 + 45 == 144
# doubles
assert rules(770) == (True, True, False)
assert rules(707) == (True, False, True)
cnt = Counter()
for lst in (first, middle, last):
    cnt.update(lst)
doubles = sorted(n for n, k in cnt.items() if k == 2)
assert max(cnt.values()) == 2  # nothing counted three times
assert doubles == sorted([110 * a for a in range(1, 10)] + [101 * a for a in range(1, 10)])
# "doubles happen only when one digit is zero and the other two match"
for n in doubles:
    d = sorted(digits(n))
    assert d[0] == 0 and d[1] == d[2] and d[1] > 0
for n in range(100, 1000):
    d = sorted(digits(n))
    if d[0] == 0 and d[1] == d[2] and d[1] > 0:
        assert cnt[n] == 2
assert len([n for n in doubles if n % 10 == 0]) == 9  # 110..990
assert len([n for n in doubles if n % 10 != 0]) == 9  # 101..909
assert 9 + 9 == 18 and 144 - 18 == 126
# a triple would need a = b + c, b = a + c, c = a + b -> all zero
for a in range(10):
    for b in range(10):
        for c in range(10):
            if a == b + c and b == a + c and c == a + b:
                assert (a, b, c) == (0, 0, 0)

# --- Solution 2: by digit sets (biggest digit = sum of the other two) ---
for n in range(100, 1000):
    if good(n):
        a, b, c = digits(n)
        s = max(a, b, c)
        rest = sorted((a, b, c))
        assert rest[2] == rest[0] + rest[1] == s
pairs_distinct = [(x, y) for x in range(1, 10) for y in range(x + 1, 10) if x + y <= 9]
assert len([p for p in pairs_distinct if p[0] == 1]) == 7  # 1 with 2..8
assert len([p for p in pairs_distinct if p[0] == 2]) == 5  # 2 with 3..7
assert len([p for p in pairs_distinct if p[0] == 3]) == 3
assert len([p for p in pairs_distinct if p[0] == 4]) == 1
assert len(pairs_distinct) == 16 and 16 * 6 == 96
same = [x for x in range(1, 10) if 2 * x <= 9]
assert same == [1, 2, 3, 4] and len(same) * 3 == 12  # e.g. 2,2,4 -> 3 orders
zero_sets = list(range(1, 10))  # {0, L, L}
assert len(zero_sets) * 2 == 18  # 770 and 707
# group check vs brute force
grp = Counter()
for n in range(100, 1000):
    if good(n):
        d = sorted(digits(n))
        if d[0] == 0:
            grp["zero"] += 1
        elif d[0] == d[1]:
            grp["same"] += 1
        else:
            grp["distinct"] += 1
assert grp == {"distinct": 96, "same": 12, "zero": 18}, grp
assert 96 + 12 + 18 == 126

# --- Traps (as spoken) ---
assert 54 + 45 + 45 == 144 == CHOICES[4]            # E: forget the double counts (bank note)
assert 144 - 9 == 135 == CHOICES[3]                 # D: take away only one kind of double
assert 96 + 12 + 9 == 117 == CHOICES[1]             # B: give each zero set (0,7,7) just one order
assert 144 - 2 * 18 == 108 == CHOICES[0]            # A: remove both copies of each double

# --- Variant: every digit five or less ---
v = sum(good(n, 5) for n in range(100, 1000))
assert v == 40, v
vf = sum(1 for n in range(100, 1000) if max(digits(n)) <= 5 and rules(n)[0])
vm = sum(1 for n in range(100, 1000) if max(digits(n)) <= 5 and rules(n)[1])
vl = sum(1 for n in range(100, 1000) if max(digits(n)) <= 5 and rules(n)[2])
assert vf == 2 + 3 + 4 + 5 + 6 == 20
assert vm == vl == 5 + 4 + 3 + 2 + 1 == 15
assert vf + vm + vl == 50
assert rules(550) == (True, True, False) and rules(505) == (True, False, True)
assert 50 - 5 - 5 == 40
print("all checks pass: answer 126 (choice C), variant 40")
