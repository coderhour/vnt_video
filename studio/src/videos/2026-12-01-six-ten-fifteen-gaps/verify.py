"""Verify amc_practice_amc10_number_theory_template:c1-510.

How many positive integers cannot be written as 6a + 10b + 15c (a, b, c >= 0)?
Choices: 14, 15, 17, 29, 30; correct_index 1 -> 15.
"""

LIMIT = 300


def buildable(coins, limit=LIMIT):
    ok = [False] * (limit + 1)
    ok[0] = True
    for n in range(1, limit + 1):
        ok[n] = any(n >= c and ok[n - c] for c in coins)
    return ok


# ---- brute force ----
ok = buildable((6, 10, 15))
gaps = [n for n in range(1, LIMIT + 1) if not ok[n]]
assert gaps == [1, 2, 3, 4, 5, 7, 8, 9, 11, 13, 14, 17, 19, 23, 29], gaps
assert all(ok[n] for n in range(30, LIMIT + 1))  # everything from 30 on
choices = [14, 15, 17, 29, 30]
assert choices[1] == len(gaps) == 15
# independent triple-loop brute force
S = {6 * a + 10 * b + 15 * c for a in range(60) for b in range(40) for c in range(30)}
assert [n for n in range(1, 200) if n not in S] == gaps

# ---- Solution 1: rows of six, columns by remainder mod 6 ----
tf = sorted({10 * b + 15 * c for b in range(20) for c in range(20)})  # tens-and-fifteens totals
assert tf[:7] == [0, 10, 15, 20, 25, 30, 35]
assert 25 == 10 + 15 and 35 == 20 + 15
first = {}
for t in tf:
    first.setdefault(t % 6, t)
assert first == {0: 0, 4: 10, 3: 15, 2: 20, 1: 25, 5: 35}, first
# a number is buildable iff it is >= the first tens-and-fifteens total in its column
for n in range(0, LIMIT + 1):
    assert ok[n] == (n >= first[n % 6]), n
per_col = {r: [n for n in gaps if n % 6 == r] for r in range(6)}
assert per_col == {0: [], 4: [4], 3: [3, 9], 2: [2, 8, 14], 1: [1, 7, 13, 19], 5: [5, 11, 17, 23, 29]}
assert [len(per_col[r]) for r in (0, 4, 3, 2, 1, 5)] == [0, 1, 2, 3, 4, 5]
assert 0 + 1 + 2 + 3 + 4 + 5 == 15
# grid for the video: 1..36 in rows of six (column k holds numbers = k mod 6, k = 1..6)
assert max(gaps) <= 36 and 35 <= 36

# ---- Solution 2: forced blocks / starters / pairs to 59 ----
def starter(n):
    c0 = n % 2  # sixes, tens even -> fifteens parity fixed
    b0 = n % 3  # sixes, fifteens are multiples of 3, each ten leaves 1
    a0 = n % 5  # tens, fifteens multiples of 5, each six leaves 1
    return 6 * a0 + 10 * b0 + 15 * c0

for n in range(0, LIMIT + 1):
    # forced minimum: any representation has a = a0 mod 5, b = b0 mod 3, c = c0 mod 2
    assert ok[n] == (n >= starter(n)), n
    assert (n - starter(n)) % 30 == 0
assert 30 == 5 * 6
starters = sorted({6 * a + 10 * b + 15 * c for a in range(5) for b in range(3) for c in range(2)})
assert len(starters) == 30 and max(starters) == 59 == 6 * 4 + 10 * 2 + 15
assert 30 not in starters
big = [m for m in starters if m > 30]
assert len(big) == 15 and sorted(m - 30 for m in big) == gaps
assert 59 - 30 == 29 == max(gaps)
for n in range(0, 30):
    assert starter(n) + starter(29 - n) == 59
    assert starter(n) in (n, n + 30)
    assert ok[n] != ok[29 - n]  # exactly one of each pair is buildable

# ---- traps ----
assert len([g for g in gaps if g != 1]) == 14            # A: forgot 1
assert len(gaps) + len([25, 35]) == 17                  # C: also counted 25 and 35
assert ok[25] and ok[35]
assert max(gaps) == 29                                  # D: largest gap, not the count
assert len(starters) == 30                              # E: counted all thirty starters

# ---- variant: 4a + 6b + 9c ----
okv = buildable((4, 6, 9))
gv = [n for n in range(1, LIMIT + 1) if not okv[n]]
assert gv == [1, 2, 3, 5, 7, 11], gv
assert len(gv) == 6
tfv = sorted({6 * b + 9 * c for b in range(30) for c in range(30)})
assert tfv[:5] == [0, 6, 9, 12, 15]
firstv = {}
for t in tfv:
    firstv.setdefault(t % 4, t)
assert firstv == {0: 0, 2: 6, 1: 9, 3: 15}
for n in range(LIMIT + 1):
    assert okv[n] == (n >= firstv[n % 4])
assert {r: [n for n in gv if n % 4 == r] for r in range(4)} == {0: [], 1: [1, 5], 2: [2], 3: [3, 7, 11]}
assert 2 + 1 + 3 == 6
assert 15 == 6 + 9

print("all checks pass: answer 15 (B); variant 6")
