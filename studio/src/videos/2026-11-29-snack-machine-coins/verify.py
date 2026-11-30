"""Verify c1-818: ordered sequences of nickels/dimes/quarters summing to 35 cents (variant: 40)."""
import json, subprocess
from math import comb, factorial
from functools import lru_cache

COINS = (5, 10, 25)

def seqs(total):
    if total == 0:
        return [()]
    out = []
    for c in COINS:
        if c <= total:
            out += [(c,) + s for s in seqs(total - c)]
    return out

# Bank
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_counting_template:c1-818"], capture_output=True, text=True).stdout)
vals = [int(c.strip("\\()")) for c in q["choices"]]
assert vals == [21, 23, 26, 29, 34]

all35 = seqs(35)
assert len(all35) == 26 == vals[q["correct_index"]]

# Solution 1: cases
assert 35 // 5 == 7 and 2 * 25 > 35 and 2 * 5 == 10
noq = [s for s in all35 if 25 not in s]
withq = [s for s in all35 if 25 in s]
assert len(noq) == 21 and len(withq) == 5
assert all(s.count(25) <= 1 for s in all35)      # two quarters = 50 > 35
by_dimes = {d: len([s for s in noq if s.count(10) == d]) for d in range(5)}
assert by_dimes == {0: 1, 1: 6, 2: 10, 3: 4, 4: 0}
assert 1 + 6 + 10 + 4 == 21
assert comb(6, 1) == 6 and 5 * 4 // 2 == 10 and comb(5, 2) == 10 and comb(4, 1) == 4
assert 4 * 10 == 40 > 35
q_nn = [s for s in withq if s.count(5) == 2]
q_d = [s for s in withq if s.count(10) == 1]
assert len(q_nn) == 3 and len(q_d) == 2 and 3 + 2 == 5 and 21 + 5 == 26

# Solution 2: last-coin table (in cents)
@lru_cache(None)
def w(n):
    if n < 0: return 0
    if n == 0: return 1
    return sum(w(n - c) for c in COINS)
table = {n: w(n) for n in range(0, 45, 5)}
assert table == {0: 1, 5: 1, 10: 2, 15: 3, 20: 5, 25: 9, 30: 15, 35: 26, 40: 44}
assert 1 + 1 == 2 and 2 + 1 == 3 and 3 + 2 == 5 and 5 + 3 + 1 == 9 and 9 + 5 + 1 == 15 and 15 + 9 + 2 == 26
for n in range(5, 45, 5):
    assert len(seqs(n)) == table[n]

# Traps (as spoken)
assert 21 + 2 == 23                       # quarter+dime only (bank note)
assert factorial(3) == 6 and 21 + 6 + 2 == 29   # if the two nickels were different coins
# 34: too many, the two cases cover every way -> 26

# Variant: 40 cents
all40 = seqs(40)
assert len(all40) == 44 == 26 + 15 + 3
print("ok: 35c ->", len(all35), "; 40c ->", len(all40))
