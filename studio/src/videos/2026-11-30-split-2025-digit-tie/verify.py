"""Checks for amc_practice_amc10_mock_test_template:c2-137:
how many n, 1 <= n <= 2024, have S(n) = S(2025 - n)?  Answer 104 (choice D, index 3)."""
from collections import Counter


def S(m):
    return sum(map(int, str(m)))


def carry_cols(a, b):
    """Columns (0 = ones) that carry out when adding a + b."""
    cols, c, k = [], 0, 0
    while a or b or c:
        s = a % 10 + b % 10 + c
        c = 1 if s >= 10 else 0
        if c:
            cols.append(k)
        a //= 10; b //= 10; k += 1
    return tuple(cols)


def digs(n):  # (thousands, hundreds, tens, ones)
    return tuple(int(x) for x in f"{n:04d}")


N = 2025
choices = [42, 62, 98, 104, 640]
correct_index = 3

# brute force
ties = [n for n in range(1, N) if S(n) == S(N - n)]
assert len(ties) == 104 and choices[correct_index] == 104

# warm-up / hook pairs
assert 1000 + 1025 == N and S(1000) + S(1025) == 9 and carry_cols(1000, 1025) == ()
assert 999 + 1026 == N and S(999) + S(1026) == 36 and carry_cols(999, 1026) == (0, 1, 2)
assert 9 + 6 == 15  # ones column of 999 + 1026
assert S(9) == S(2016) == 9  # the "asked" example

# carry rule: S(a)+S(b) = S(a+b) + 9 * (#carries), for every split of 2025
for n in range(0, N + 1):
    cc = carry_cols(n, N - n)
    assert S(n) + S(N - n) == 9 + 9 * len(cc)
    assert 3 not in cc  # no carry out of the thousands
# equal halves -> odd number of carries -> 1 carry (9 each) or 3 carries (18 each)
assert [9 + 9 * c for c in range(4)] == [9, 18, 27, 36]
assert Counter(S(n) for n in ties) == {9: 42, 18: 62}

by_case = Counter(carry_cols(n, N - n) for n in ties)
assert by_case == {(0,): 6, (2,): 36, (0, 1, 2): 62}, by_case
# no split at all has the single carry out of the tens
assert all(carry_cols(n, N - n) != (1,) for n in range(N + 1))

# column (digit-pair) totals per case, ones first
def pair_sums(n):
    a, b = digs(n), digs(N - n)
    return tuple(a[i] + b[i] for i in (3, 2, 1, 0))
for case, pairs in {(0,): (15, 1, 0, 2), (2,): (5, 2, 10, 1), (0, 1, 2): (15, 11, 9, 1)}.items():
    for n in range(N + 1):
        if carry_cols(n, N - n) == case:
            assert pair_sums(n) == pairs, (n, case)
    assert sum(pairs) == 9 + 9 * len(case)

# case one: the six numbers
case1 = sorted(n for n in ties if carry_cols(n, N - n) == (0,))
assert case1 == [9, 18, 1008, 1017, 2007, 2016]

# case two: thousands 0-1, tens 0-2, ones 0-5 free (2*3*6), hundreds tops up to 9 (always 1..9)
cnt = 0
for a in range(2):
    for c in range(3):
        for d in range(6):
            b = 9 - a - c - d
            assert 1 <= b <= 9
            n = 1000 * a + 100 * b + 10 * c + d
            assert carry_cols(n, N - n) == (2,) and S(n) == S(N - n) == 9
            cnt += 1
assert cnt == 2 * 3 * 6 == 36

# case three: thousands 0-1, hundreds 0-9, tens 2-9, ones 6-9, digit sum 18
def ways(target):  # hundreds + tens = target, hundreds 0..9, tens 2..9
    return sum(1 for t in range(2, 10) if 0 <= target - t <= 9)
row0 = [ways(18 - 0 - d) for d in (6, 7, 8, 9)]
row1 = [ways(18 - 1 - d) for d in (6, 7, 8, 9)]
assert [18 - d for d in (6, 7, 8, 9)] == [12, 11, 10, 9] and [17 - d for d in (6, 7, 8, 9)] == [11, 10, 9, 8]
assert row0 == [7, 8, 8, 8] and row1 == [8, 8, 8, 7]
assert sum(row0) == sum(row1) == 31
assert [t for t in range(2, 10) if 0 <= 12 - t <= 9] == list(range(3, 10))  # tens 3 to 9
three = [n for n in range(1, N) if carry_cols(n, N - n) == (0, 1, 2)]
assert len(three) == 2 * 10 * 8 * 4 == 640  # choice E: every three-carry n
assert sum(1 for n in three if S(n) == 18) == 62
assert 6 + 36 + 62 == 104

# traps
assert 6 + 36 == 42          # A: one-carry ties only
assert sum(row0) + sum(row1) == 62  # B: three-carry ties only
assert 104 - 6 == 98         # C: missing case one
assert carry_cols(1999, 26) == (0, 1, 2) and S(1999) == 28 and S(26) == 8  # E counter-example

# solution 2: the nines check
for n in range(1, N):
    assert S(n) % 9 == n % 9
for n in ties:
    assert n % 9 == 0 and S(n) % 9 == 0
for r in range(9):  # two equal remainders adding to a multiple of 9 must be 0
    if (2 * r) % 9 == 0:
        assert r == 0
assert max(S(n) for n in range(1, N)) == 28
s27 = [n for n in range(1, N) if S(n) == 27]
assert s27 == [999, 1899, 1989, 1998]
assert [N - n for n in s27] == [1026, 126, 36, 27] and all(S(N - n) == 9 for n in s27)

# variant: 1 <= n <= 224, S(n) = S(225 - n)  -> 18
V = 225
vt = [n for n in range(1, V) if S(n) == S(V - n)]
assert len(vt) == 18
vc = Counter(carry_cols(n, V - n) for n in vt)
assert vc == {(0,): 6, (1,): 12}, vc
assert all(len(carry_cols(n, V - n)) <= 2 for n in range(V + 1))
assert sorted(n for n in vt if carry_cols(n, V - n) == (0,)) == [9, 18, 108, 117, 207, 216]
cnt = 0
for b in range(2):
    for d in range(6):
        c = 9 - b - d
        assert 3 <= c <= 9  # partner's tens digit 12 - c <= 9
        n = 100 * b + 10 * c + d
        assert n in vt and carry_cols(n, V - n) == (1,)
        cnt += 1
assert cnt == 12 and 6 + 12 == 18
print("all checks pass: answer 104 (D); variant 18")
