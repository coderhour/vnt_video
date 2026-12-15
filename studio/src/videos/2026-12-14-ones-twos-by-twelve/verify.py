"""Verify c1-307: eight-digit numbers of only 1s and 2s divisible by 12. Answer 22 (choice C, index 2)."""
from itertools import product
from math import comb, gcd
import json, subprocess

def nums(n):
    return [int("".join(p)) for p in product("12", repeat=n)]

def count12(n):
    return sum(1 for x in nums(n) if x % 12 == 0)

# --- main answer (brute force) ---
ans = count12(8)
assert ans == 22, ans
choices = [20, 21, 22, 24, 32]
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_mixed_template:c1-307"], capture_output=True, text=True).stdout)
assert choices[q["correct_index"]] == ans and q["correct_index"] == 2

# --- sol1-split: 12 = 4 x 3, gcd 1; 2 x 6 fails (18 divides by 2 and 6, not 12) ---
assert 4 * 3 == 12 and gcd(4, 3) == 1
assert 2 * 6 == 12 and gcd(2, 6) == 2
assert 18 % 2 == 0 and 18 % 6 == 0 and 18 % 12 != 0
for x in range(1, 10000):
    assert (x % 12 == 0) == (x % 4 == 0 and x % 3 == 0)

# --- sol1-four: endings 11, 12, 21, 22; only 12 divides by 4; 22 = 4*5 + 2 ---
ends = [11, 12, 21, 22]
assert [e for e in ends if e % 4 == 0] == [12]
assert 11 % 2 == 1 and 21 % 2 == 1 and 22 == 4 * 5 + 2
assert all(x % 100 == 12 for x in nums(8) if x % 12 == 0)
assert 2 ** 6 == 64  # six free places, 64 fronts

# --- sol1-three: ending adds 1+2 = 3; front sum = 6 + (number of twos) ---
assert 1 + 2 == 3
for p in product("12", repeat=6):
    k = p.count("2")
    assert sum(map(int, p)) == 6 + k
good_k = [k for k in range(7) if (6 + k) % 3 == 0]
assert good_k == [0, 3, 6]
# brute: count fronts by k among divisible numbers
by_k = {}
for x in nums(8):
    if x % 12 == 0:
        k = str(x)[:6].count("2"); by_k[k] = by_k.get(k, 0) + 1
assert by_k == {0: 1, 3: 20, 6: 1}

# --- sol1-count: 6*5*4 = 120 ordered picks, each set 3*2*1 = 6 ways, 120/6 = 20; 1 + 20 + 1 = 22 ---
assert 6 * 5 * 4 == 120 and 3 * 2 * 1 == 6 and 120 // 6 == 20 == comb(6, 3)
assert 1 + 20 + 1 == 22

# --- sol2: remainder table (counts of fronts by digit-sum remainder mod 3), each new count = other two old counts ---
row = [1, 0, 0]  # empty front
rows = []
for n in range(1, 7):
    new = [row[(r - 1) % 3] + row[(r - 2) % 3] for r in range(3)]
    tot = sum(row)
    assert all(new[r] == tot - row[r] for r in range(3))  # "the other two old counts added"
    row = new; rows.append(tuple(row))
    # brute check
    b = [0, 0, 0]
    for p in product((1, 2), repeat=n):
        b[sum(p) % 3] += 1
    assert tuple(b) == tuple(row)
assert rows == [(0, 1, 1), (2, 1, 1), (2, 3, 3), (6, 5, 5), (10, 11, 11), (22, 21, 21)], rows
assert 22 + 21 + 21 == 64
# 20-digit example in "when would you pick this": table still works (sanity)
row = [1, 0, 0]
for n in range(18):
    row = [row[(r - 1) % 3] + row[(r - 2) % 3] for r in range(3)]
assert row[0] == sum(comb(18, k) for k in range(19) if (18 + k) % 3 == 0)

# --- traps ---
# A 20: drop the all-ones and all-twos fronts (bank note)
assert 22 - 2 == 20 == comb(6, 3)
# B 21: "what you'd get if you said a third of the 64 fronts work": 64/3 = 21.33..., about 21
assert 64 // 3 == 21 and 21 < 64 / 3 < 22
# E 32: "what you'd get if you said half the 64 fronts work"
assert 64 // 2 == 32
# D 24 / E 32: more than the complete list of 22
assert 24 > 22 and 32 > 22

# --- variant: seven digits, only 1s and 2s, divisible by 12 -> 10 ---
v = count12(7)
assert v == 10, v
assert all(x % 100 == 12 for x in nums(7) if x % 12 == 0)
assert 5 + 3 == 8
vk = [k for k in range(6) if (8 + k) % 3 == 0]
assert vk == [1, 4] and 8 + 1 == 9 and 8 + 4 == 12
assert comb(5, 1) == 5 and comb(5, 4) == 5 and 5 + 5 == 10

print("all checks pass: answer 22 (choice C), variant 10")
