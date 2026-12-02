"""Verify c1-971: keys +3 and x2, exactly 4 presses, screen 40. Count positive whole starts."""
from fractions import Fraction as F
from itertools import product

CHOICES = [4, 5, 6, 7, 8]
CORRECT_INDEX = 2

def starts_forward(target, presses, add=3, lo=1, hi=1000):
    out = set()
    for s in range(lo, hi):
        for keys in product("AD", repeat=presses):
            x = s
            for k in keys:
                x = x + add if k == "A" else 2 * x
            if x == target:
                out.add(s)
    return out

def rows_back(target, presses, add=3, allow_frac=False):
    rows = [{target}]
    for _ in range(presses):
        nxt = set()
        for x in rows[-1]:
            if x - add > 0:
                nxt.add(x - add)
            if allow_frac or (x == int(x) and int(x) % 2 == 0):
                nxt.add(F(x) / 2 if allow_frac else x // 2)
        rows.append(nxt)
    return rows

# brute force main answer
S = starts_forward(40, 4)
assert S == {2, 4, 7, 11, 14, 28}, S
assert len(S) == CHOICES[CORRECT_INDEX] == 6
# number of key orders = number of starts (each start has exactly one order)
paths = [(s, k) for s in range(1, 100) for k in product("AD", repeat=4)
         if (lambda x: [x := (x + 3 if c == "A" else 2 * x) for c in k][-1])(s) == 40]
assert len(paths) == 6

# backward tree rows as narrated
R = rows_back(40, 4)
assert R[1] == {37, 20}
assert R[2] == {34, 17, 10}
assert R[3] == {31, 17, 14, 7, 5}
assert R[4] == {28, 14, 11, 7, 4, 2} == S
# "17 was in row two as well"; 14 and 7 in row 3 and row 4
assert 17 in R[2] and 17 in R[3]
# per-branch claims
assert 34 - 3 == 31 and 34 // 2 == 17 and 17 - 3 == 14 and 10 - 3 == 7 and 10 // 2 == 5
assert 31 - 3 == 28 and 14 - 3 == 11 and 14 // 2 == 7 and 7 - 3 == 4 and 5 - 3 == 2
# check line: 11 -> 14 -> 17 -> 20 -> 40
assert (11 + 3 + 3 + 3) * 2 == 40

# Solution 2: sort by number of doubles; add worth 3 * 2^(doubles after it)
by_d = {}
for keys in product("AD", repeat=4):
    d = keys.count("D")
    worth = sum(3 * 2 ** keys[i + 1:].count("D") for i, k in enumerate(keys) if k == "A")
    rest = 40 - worth
    if rest > 0 and rest % (2 ** d) == 0:
        by_d.setdefault(d, set()).add(rest // 2 ** d)
assert by_d == {0: {28}, 1: {14, 11}, 2: {7, 4}, 3: {2}}, by_d
assert 4 * 3 == 12 and 40 - 12 == 28
assert F(40, 16) == F(5, 2)  # four doubles: not whole
# worth values said: 3, 6, 12, 24
assert [3 * 2 ** j for j in range(4)] == [3, 6, 12, 24]
assert 1 + 2 + 2 + 1 == 6

# Trap 4: cross out any number already seen in an earlier row
seen = {40}
row = {40}
crossed = []
for _ in range(4):
    nxt = set()
    for x in row:
        if x - 3 > 0: nxt.add(x - 3)
        if x % 2 == 0: nxt.add(x // 2)
    crossed.append(sorted(nxt & seen))
    nxt -= seen
    seen |= nxt
    row = nxt
assert crossed == [[], [], [17], [7]], crossed
assert row == {28, 11, 4, 2} and len(row) == 4
# Trap 5: stop one row early (three presses back): row three holds five numbers
assert len(R[3]) == 5
# (side fact, not narrated: dropping the 37 branch would leave {11, 7, 4, 2})
# Trap 7: also halve 5 and count 2.5
assert len(R[4] | {F(5, 2)}) == 7
# Trap 8: work back five presses
R5 = rows_back(40, 5)
assert R5[5] == {25, 14, 11, 8, 7, 4, 2, 1} and len(R5[5]) == 8
assert starts_forward(40, 5) == R5[5]

# Variant: +3 / x2, exactly 3 presses, screen 26
V = starts_forward(26, 3)
assert V == {17, 10, 7, 5} and len(V) == 4
RV = rows_back(26, 3)
assert RV[1] == {23, 13} and RV[2] == {20, 10} and RV[3] == {17, 10, 7, 5}
assert 10 in RV[2] and 10 in RV[3]

print("all checks pass: answer 6 (choice C), variant 4")

# key orders shown in the sol2 key strips (A = +3, D = x2), and each start has exactly one order
ORDERS = {28: "AAAA", 14: "ADAA", 11: "AAAD", 7: "DAAD", 4: "AADD", 2: "ADDD"}
for s, k in ORDERS.items():
    x = s
    for c in k:
        x = x + 3 if c == "A" else 2 * x
    assert x == 40, (s, k)
assert sorted(p[0] for p in paths) == sorted(ORDERS)
# variant orders
VORD = {17: "AAA", 10: "DAA", 7: "AAD", 5: "DAD"}
for s, k in VORD.items():
    x = s
    for c in k:
        x = x + 3 if c == "A" else 2 * x
    assert x == 26, (s, k)
print("key orders ok")
