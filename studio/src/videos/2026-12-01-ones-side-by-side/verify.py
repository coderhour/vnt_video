"""Verify 2026-12-01-ones-side-by-side (amc_practice_amc8_counting_template:c1-397)."""
from itertools import product
from math import comb

CHOICES = [34, 64, 94, 107, 120]
CORRECT_INDEX = 2


def strings(n):
    return [''.join(p) for p in product('01', repeat=n)]


def has_pair(s):
    return '11' in s


# Brute force
total7 = len(strings(7))
assert total7 == 2 ** 7 == 128
bad = sum(has_pair(s) for s in strings(7))
assert bad == 94 == CHOICES[CORRECT_INDEX]
safe = {n: sum(not has_pair(s) for s in strings(n)) for n in range(1, 9)}
assert [safe[n] for n in range(1, 8)] == [2, 3, 5, 8, 13, 21, 34]
assert 128 - 34 == 94

# Solution 1: grow safe strings by last digit (zero-endings, one-endings)
z, o = 1, 1  # length 1: "0", "1"
rows = [(1, z, o)]
for n in range(2, 8):
    z, o = z + o, z  # zero after any safe string; one only after a zero-ending
    rows.append((n, z, o))
for n, zz, oo in rows:
    assert zz == sum(1 for s in strings(n) if not has_pair(s) and s[-1] == '0')
    assert oo == sum(1 for s in strings(n) if not has_pair(s) and s[-1] == '1')
    assert zz + oo == safe[n]
# narration: length two -> two end in zero, one ends in one, total three; "one, one" is the one thrown out
assert rows[1] == (2, 2, 1) and safe[2] == 3 and [s for s in strings(2) if has_pair(s)] == ['11']
# each total = sum of the two before
for n in range(3, 9):
    assert safe[n] == safe[n - 1] + safe[n - 2]

# Solution 2: one-zero bricks. Append a 0 -> length 8; k bricks "10" and 8-2k zeros -> C(8-k, k)
by_ones = {k: sum(1 for s in strings(7) if not has_pair(s) and s.count('1') == k) for k in range(8)}
bricks = {k: comb(8 - k, k) for k in range(5)}
assert bricks == {0: 1, 1: 7, 2: 15, 3: 10, 4: 1}
for k in range(5):
    assert by_ones[k] == bricks[k]
assert all(by_ones[k] == 0 for k in range(5, 8))
assert 8 - 1 == 7  # one brick + six zeros = seven pieces
assert 2 + 4 == 6 and 6 * 5 // 2 == 15  # two bricks + four zeros = six pieces
assert 3 + 2 == 5 and comb(5, 3) == 10  # three bricks + two zeros = five pieces
assert 4 * 2 == 8  # four bricks fill eight spots
assert 1 + 7 + 15 + 10 + 1 == 34
# extra zero trick: safe 7-strings <-> 8-strings built only from "10" and "0"
def tiles(n):
    if n == 0:
        return ['']
    out = [t + '0' for t in tiles(n - 1)]
    if n >= 2:
        out += [t + '10' for t in tiles(n - 2)]
    return out
assert sorted(t[:-1] for t in tiles(8)) == sorted(s for s in strings(7) if not has_pair(s))
assert all(t.endswith('0') for t in tiles(8))

# Example string on screen: 0110100 counts (two ones touch); 1010000 is safe
assert has_pair('0110100') and not has_pair('1010000')
assert '1010000'.count('1') == 2

# Traps
assert CHOICES[0] == safe[7]                      # forgot to subtract (bank note)
assert 128 - safe[6] == 107 == CHOICES[3]         # used length-six count 21
assert safe[6] == 21
fewer_than_two = sum(1 for s in strings(7) if s.count('1') < 2)
assert fewer_than_two == 8 == 1 + 7
assert 128 - 8 == 120 == CHOICES[4]               # only threw out strings with fewer than two ones
assert 128 // 2 == 64 == CHOICES[1]               # guessed half
assert 94 > 64

# Variant: 8 digits
assert 2 ** 8 == 256
assert safe[8] == 21 + 34 == 55
var = sum(has_pair(s) for s in strings(8))
assert var == 256 - 55 == 201

print("all checks pass: answer 94 (index 2), variant 201")
