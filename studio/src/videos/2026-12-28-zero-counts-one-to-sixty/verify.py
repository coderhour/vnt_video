"""Verify c1-659: how many k in 1..60 are NOT the number of trailing zeros of any n!  (answer 11, index 2)."""
import json
from math import factorial
from pathlib import Path


def tz_brute(n):
    s = str(factorial(n))
    return len(s) - len(s.rstrip('0'))


def v5(n):
    c = 0
    while n % 5 == 0:
        n //= 5
        c += 1
    return c


Z = [tz_brute(n) for n in range(451)]  # never decreases and Z[450] > 80, so this covers 1..80
assert all(a <= b for a, b in zip(Z, Z[1:])) and Z[450] > 80
reached = set(Z)


def missing(top):
    return [k for k in range(1, top + 1) if k not in reached]


# --- main answer
choices = [9, 10, 11, 12, 13]
assert missing(60) == [5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60]
assert len(missing(60)) == 11 == choices[2]

# --- solution 1 numbers as spoken
assert (Z[5], Z[10], Z[20]) == (1, 2, 4)
assert v5(25) == 2 and v5(125) == 3 and 250 == 2 * 125 and v5(250) == 3
for n, before, after in [(25, 4, 6), (50, 10, 12), (75, 16, 18), (100, 22, 24), (125, 28, 31), (150, 35, 37),
                         (175, 41, 43), (200, 47, 49), (225, 53, 55), (250, 59, 62)]:
    assert (Z[n - 1], Z[n]) == (before, after), n
assert (249 // 5, 249 // 25, 249 // 125) == (49, 9, 1) and 49 + 9 + 1 == 59 == Z[249]
assert 61 not in reached and 62 in reached
for n in range(1, 451):  # only multiples of 5 change the count, by the number of fives in them
    assert Z[n] - Z[n - 1] == v5(n)

# --- solution 2
assert max(k for k in reached if k <= 60) == 59 and Z.index(59) == 245
assert len({Z[m] for m in range(5, 246, 5)}) == 49 == 245 // 5
assert len(reached & set(range(1, 61))) == 49 and 60 - 49 == 11

# --- traps
to59 = missing(59)
assert len(to59) == 10                                    # 10: stopped at fifty-nine
assert len(range(25, 250, 25)) == 9 == len(to59) - 1      # 9: that slip and one skip for 125
assert len(missing(61)) == 12                             # 12: 61 put on the list
assert len(missing(61)) + 1 == 13                         # 13: 61 and zero
assert all(Z[n] == 0 for n in (1, 2, 3, 4))               # zero shows up

# --- variant: 1..80 -> 15 (parent's variant is 0..100 -> 19)
assert len(missing(80)) == 15 and 80 - 65 == 15
assert (325 // 5, 325 // 25, 325 // 125) == (65, 13, 2) and 65 + 13 + 2 == 80 == Z[325] and Z.index(80) == 325
assert len(reached & set(range(1, 81))) == 65
assert 13 + 2 == 15 and [m for m in range(5, 326, 5) if v5(m) == 3] == [125, 250]
assert {60, 61} <= set(missing(80))

# --- the script itself
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('missing 1..60:', missing(60), '->', len(missing(60)))
print('variant missing 1..80:', missing(80), '->', len(missing(80)))
print('all checks pass')
