"""verify.py for 2026-12-21-palindromes-by-nine
Question amc_practice_amc8_mixed_template:c1-303: five-digit palindromes divisible by 9.
Every number the narration states is checked here."""
from itertools import product

choices = [90, 99, 100, 110, 900]
correct_index = 2

# --- brute force over all five-digit numbers
pal = [n for n in range(10000, 100000) if str(n) == str(n)[::-1]]
assert len(pal) == 900                       # trap E: every five-digit palindrome
hits = [n for n in pal if n % 9 == 0]
ans = len(hits)
assert ans == 100 == choices[correct_index]

# --- hook / asked: Pearl's locker number 25452
assert 25452 % 9 == 0 and sum(map(int, "25452")) == 18

# --- solution 1: outer sum 2x+2y, middle digit z tops it up
def outer(x, y): return 2 * x + 2 * y
assert outer(1, 2) == 6 and (6 + 3) == 9 and 12321 % 9 == 0          # x=1,y=2 -> z=3, digits add to 9
assert outer(3, 7) == 20 and 20 + 7 == 27 and 37773 % 9 == 0         # x=3,y=7 -> 20, top up to 27, z=7
for x, y in product(range(1, 10), range(10)):                        # top-up is always 0..8
    assert 0 <= (-outer(x, y)) % 9 <= 8
assert outer(4, 5) == 18 and 18 + 0 == 18 and 18 + 9 == 27          # z = 0 or 9
assert 45054 % 9 == 0 and 45954 % 9 == 0
pairs = list(product(range(1, 10), range(10)))
assert len(pairs) == 90 == 9 * 10
sums = {outer(x, y) for x, y in pairs}
assert min(sums) == 2 and max(sums) == 36 and all(s % 2 == 0 for s in sums)
assert [m for m in range(2, 37) if m % 18 == 0] == [18, 36]          # even multiples of 9 from 2 to 36
p9 = [(x, y) for x, y in pairs if x + y == 9]
p18 = [(x, y) for x, y in pairs if x + y == 18]
assert p9[0] == (1, 8) and p9[1] == (2, 7) and p9[-1] == (9, 0) and len(p9) == 9
assert p18 == [(9, 9)]
bonus = [(x, y) for x, y in pairs if outer(x, y) % 9 == 0]
assert len(bonus) == 10 and 90 + 10 == 100
# per-pair count of middle digits matches 1 or 2
for x, y in pairs:
    k = sum(1 for z in range(10) if (outer(x, y) + z) % 9 == 0)
    assert k == (2 if (x, y) in bonus else 1)

# --- why the bonus needs x + y = 9 or 18: 2 and 9 share no factor
for t in range(1, 19):
    assert (2 * t % 9 == 0) == (t % 9 == 0)
assert all(x + y in (9, 18) for x, y in bonus)   # x + y = 0 impossible (x >= 1)

# --- traps
assert 90 == len(pairs)                          # A: one middle digit per pair
assert 90 + len(p9) == 99                        # B: what you'd get if you missed the pair 9,9
assert 99099 % 9 == 0 and 99999 % 9 == 0
assert 110 - 90 == 20 and len(bonus) == 10       # D: would need twenty bonus pairs
assert 9 * 10 * 10 == 900                        # E: all palindromes, no nine test

# --- variant: five-digit palindromes starting with 5, divisible by 9  (5 y z y 5)
v = [n for n in pal if str(n)[0] == "5" and n % 9 == 0]
assert len(v) == 11
outs = [10 + 2 * y for y in range(10)]
assert min(outs) == 10 and max(outs) == 28 and all(o % 2 == 0 for o in outs)
assert [o for o in outs if o % 9 == 0] == [18] and 10 + 2 * 4 == 18
for y in range(10):
    k = sum(1 for z in range(10) if (10 + 2 * y + z) % 9 == 0)
    assert k == (2 if y == 4 else 1)
assert 54045 % 9 == 0 and 54945 % 9 == 0 and 10 + 1 == 11

# --- solution 2 (inside first): leftovers of 2x for x = 1..9, and exactly one x per inside (y, z)
left = [(2 * x) % 9 for x in range(1, 10)]
assert [2 * x for x in range(1, 10)] == [2, 4, 6, 8, 10, 12, 14, 16, 18]
assert left == [2, 4, 6, 8, 1, 3, 5, 7, 0] and sorted(left) == list(range(9))
for y, z in product(range(10), range(10)):
    assert sum(1 for x in range(1, 10) if (2 * x + 2 * y + z) % 9 == 0) == 1
assert 10 * 10 == 100
# trap D story: each of the ten bonus pairs given two extra numbers
assert 90 + 2 * len(bonus) == 110 == choices[3]

# --- the variant answer must not equal the main answer
assert len(v) != ans
print("OK: answer", ans, "(choice C, index 2); variant", len(v))
