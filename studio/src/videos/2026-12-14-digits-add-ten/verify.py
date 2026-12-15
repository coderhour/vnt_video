"""verify.py for 2026-12-14-digits-add-ten (amc_practice_amc8_mock_test_template:c2-539).
How many whole numbers from 1 to 999 have digits that add up to 10?  Choices 54, 55, 63, 66, 72; correct_index 2."""
from math import comb

ds = lambda n: sum(map(int, str(n)))
choices = [54, 55, 63, 66, 72]
correct_index = 2

# --- brute force ---
hits = [n for n in range(1, 1000) if ds(n) == 10]
ans = len(hits)
assert ans == 63 == choices[correct_index], ans
assert min(hits) == 19 and max(hits) == 910

# --- hook: 19, 208, 901 share digit sum 10 ---
assert ds(19) == ds(208) == ds(901) == 10

# --- solution 1: split by number of digits; three-digit by hundreds digit ---
assert [n for n in range(1, 10) if ds(n) == 10] == []           # one digit: none
two = [n for n in range(10, 100) if ds(n) == 10]
assert two == [19, 28, 37, 46, 55, 64, 73, 82, 91] and len(two) == 9
def pairs(s):  # ordered digit pairs (b, c), 0..9, b+c = s
    return [(b, s - b) for b in range(10) if 0 <= s - b <= 9]
assert len(pairs(9)) == 10 and pairs(9)[0] == (0, 9) and pairs(9)[-1] == (9, 0)
assert len(pairs(10)) == 9 and pairs(10)[0] == (1, 9)            # (0,10) is out: ten isn't a digit
assert len(pairs(8)) == 9 and len(pairs(1)) == 2
rows = {a: len(pairs(10 - a)) for a in range(1, 10)}
assert list(rows.values()) == [10, 9, 8, 7, 6, 5, 4, 3, 2]
three = [n for n in range(100, 1000) if ds(n) == 10]
row1 = [n for n in three if n // 100 == 1]
assert len(row1) == 10 and min(row1) == 109 and max(row1) == 190
assert sum(rows.values()) == len(three) == 54
assert 10 + 2 == 12 and 12 * 9 // 2 == 54                          # pairing: 9 rows, pairs make 12
assert 54 + 9 == 63

# --- solution 2: pad to three digits, ten marbles into three jars ---
padded = [(a, b, c) for a in range(10) for b in range(10) for c in range(10) if a + b + c == 10]
assert len(padded) == ans and (0, 1, 9) in padded               # nineteen -> 0,1,9
nolimit = [(a, b, 10 - a - b) for a in range(11) for b in range(11 - a)]
assert len(nolimit) == 66 == comb(12, 2) == 12 * 11 // 2
assert 10 + 2 == 12
bad = [t for t in nolimit if max(t) > 9]
assert sorted(bad) == [(0, 0, 10), (0, 10, 0), (10, 0, 0)] and len(bad) == 3
assert 66 - 3 == 63

# --- traps (as spoken) ---
assert comb(12, 2) == 66                      # bank note: forgot the 3 jars holding ten
assert len(three) == 54                        # only three-digit numbers (forgot 19..91)
assert 54 + 1 == 55 and len(pairs(10 - 10)) == 1   # "one more row, hundreds digit ten": b+c=0, one way -> 1000, not allowed
assert 1 + 0 + 0 + 0 == 1
assert 63 + 9 == 72                            # adding the two-digit numbers again on top of 63
# every wrong choice is wrong
assert all(c != ans for i, c in enumerate(choices) if i != correct_index)

# --- variant: digits add up to 11, 1..999 ---
v = len([n for n in range(1, 1000) if ds(n) == 11])
assert v == 69
assert comb(13, 2) == 78 == 13 * 12 // 2
nl11 = [(a, b, 11 - a - b) for a in range(12) for b in range(12 - a)]
assert len(nl11) == 78
bad11 = [t for t in nl11 if max(t) > 9]
assert len([t for t in bad11 if 11 in t]) == 3                 # eleven in one jar
assert len([t for t in bad11 if 10 in t]) == 6                 # ten in one jar, one in another: 3 x 2
assert 3 * 2 == 6 and 3 + 6 == 9 and len(bad11) == 9
assert 78 - 9 == 69
print("all checks pass: answer", ans, "variant", v)
