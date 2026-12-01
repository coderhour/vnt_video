"""Checks for 2026-12-01-floor-roots-flip-grid (amc_practice_amc10_mock_test_template:c2-096).
Sum of floor(sqrt(5j)) for j = 1..500. Answer 16445 (choice C)."""
from math import isqrt
from collections import Counter

N, D = 500, 5
terms = [isqrt(D * j) for j in range(1, N + 1)]
ANS = sum(terms)
assert ANS == 16445
choices = [16415, 16435, 16445, 16455, 16465]
assert choices.index(ANS) == 2  # bank correct_index = 2 (C)
assert terms[:4] == [2, 3, 3, 4] and terms[-1] == 50  # root 5,10,15,20 -> 2,3,3,4; root 2500 = 50

# ---- Solution 1: how often does each value k appear? ----
cnt = Counter(terms)
# value k appears once per multiple of 5 in [k^2, (k+1)^2)
for k in range(0, 51):
    assert cnt[k] == sum(1 for m in range(5, 2501, 5) if k * k <= m < (k + 1) ** 2)
# value 7: 50, 55, 60 (between 49 and 64)
assert [m for m in range(5, 2501, 5) if 49 <= m < 64] == [50, 55, 60]
# block 0 (values 0..4): only 2,3,4 appear, 1,2,1 times
assert [cnt[k] for k in range(5)] == [0, 0, 1, 2, 1]
# block 1 (values 5..9): counts 3,2,3,4,3 with the listed multiples
sq = [25, 36, 49, 64, 81, 100]
lists = [[m for m in range(5, 2501, 5) if sq[i] <= m < sq[i + 1]] for i in range(5)]
assert lists == [[25, 30, 35], [40, 45], [50, 55, 60], [65, 70, 75, 80], [85, 90, 95]]
# each gap 2k+1 grows by exactly 10 when k grows by 5; both ends shift by a multiple of 5
for k in range(1, 45):
    assert (2 * (k + 5) + 1) - (2 * k + 1) == 10
    assert ((k + 5) ** 2 - k * k) % 5 == 0 and ((k + 6) ** 2 - (k + 1) ** 2) % 5 == 0
# so counts go up by 2 per block: block m (1..9) = 2m+1, 2m, 2m+1, 2m+2, 2m+1
for m in range(1, 10):
    assert [cnt[5 * m + r] for r in range(5)] == [2*m+1, 2*m, 2*m+1, 2*m+2, 2*m+1]
assert [cnt[5 * 2 + r] for r in range(5)] == [5, 4, 5, 6, 5]
assert cnt[50] == 1
# block total = middle value * block size + 2 (for blocks 1..9); block 0 total 2+3+3+4 = 12
tot = {m: sum((5*m + r) * cnt[5*m + r] for r in range(5)) for m in range(10)}
assert tot[0] == 12 == 2 + 3 + 3 + 4
assert tot[1] == 7 * 15 + 2 == 107
# balance around 7: 5 and 9 both 3 times (cancel); 6 twice (-2), 8 four times (+4): net +2
assert (-2) * 3 + 2 * 3 == 0 and (-1) * 2 + 1 * 4 == 2
sizes, mids = [], []
for m in range(1, 10):
    size = sum(cnt[5*m + r] for r in range(5)); mid = 5*m + 2
    sizes.append(size); mids.append(mid)
    assert tot[m] == mid * size + 2
assert sizes == [15, 25, 35, 45, 55, 65, 75, 85, 95] and mids[0] == 7 and mids[-1] == 47
assert [tot[m] for m in range(10)] == [12, 107, 302, 597, 992, 1487, 2082, 2777, 3572, 4467]
assert sum(tot.values()) == 16395
assert 4 + sum(sizes) + 1 == 500  # every term accounted for
assert 16395 + 50 == ANS

# ---- Solution 2: flip the grid, count empty spots row by row ----
box = N * 50
assert box == 25000
# row k (1..50) is empty in column j  <=>  5j < k^2
empty = [sum(1 for j in range(1, N + 1) if D * j < k * k) for k in range(1, 51)]
for k in range(1, 51):
    assert empty[k - 1] == (k * k - 1) // 5  # multiples of 5 below k^2
assert empty[3] == 3 and [5, 10, 15] == [m for m in range(5, 16, 5) if m < 16]
assert sum(k * k for k in range(1, 51)) == 50 * 51 * 101 // 6 == 42925
rems = [(k * k - 1) % 5 for k in range(1, 6)]
assert rems == [0, 3, 3, 0, 4] and sum(rems) == 10
assert all((k * k - 1) % 5 == rems[(k - 1) % 5] for k in range(1, 51))
assert (42925 - 50 - 100) % 5 == 0 and (42925 - 50 - 100) // 5 == 8555 == sum(empty)
assert box - sum(empty) == ANS
# dots = sum of terms (each column j has floor(sqrt 5j) dots, all <= 50)
assert max(terms) <= 50 and sum(terms) == box - sum(empty)

# ---- Traps ----
assert 42925 % 5 == 0 and 42925 // 5 == 8585 and 25000 - 8585 == 16415          # A: k^2/5 with no rounding
le = sum(sum(1 for j in range(1, N + 1) if D * j <= k * k) for k in range(1, 51))  # count up to AND incl. k^2
assert le == 8565 and 25000 - le == 16435                                          # B: on-curve spots counted empty
on_curve = sum(1 for k in range(1, 51) for j in range(1, N + 1) if D * j == k * k)
assert on_curve == 10 and le - sum(empty) == 10
assert 25000 - (8565 - 20) == 16455                                                # D: the ten taken back twice
assert 25000 - (8565 - 30) == 16465                                                # E: thirty taken back
assert sorted([16415, 16435, 16455, 16465, ANS]) == choices

# ---- Variant: floor(sqrt(2j)), j = 1..50 ----
v = sum(isqrt(2 * j) for j in range(1, 51))
assert v == 315
assert isqrt(100) == 10 and 50 * 10 == 500
vrows = [sum(1 for j in range(1, 51) if 2 * j < k * k) for k in range(1, 11)]
assert vrows == [(k * k - 1) // 2 for k in range(1, 11)] == [0, 1, 4, 7, 12, 17, 24, 31, 40, 49]
assert sum(vrows) == 185 and 500 - 185 == v
print("all checks pass: answer", ANS, "variant", v)
