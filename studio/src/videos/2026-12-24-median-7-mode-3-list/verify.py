"""Verify 2026-12-24-median-7-mode-3-list (amc_practice_amc8_mixed_template:c1-205).

Nine positive whole numbers, median 7, only mode 3; adding 23 makes the mean of ten numbers 8.
Greatest possible largest number.  Choices 14 15 16 17 20, correct_index 3 (17).
"""
from collections import Counter
from itertools import combinations_with_replacement as cwr

CHOICES = [14, 15, 16, 17, 20]


def best(n, med, mode, total):
    """Every sorted list: {copies of the mode: (largest, list)} plus every reachable largest number."""
    out, m = {}, n // 2
    for front in cwr(range(1, med + 1), m):
        room = total - sum(front) - med
        for back in cwr(range(med, room + 1), n - m - 2):
            x = room - sum(back)
            if x < back[-1]:
                continue
            L = front + (med,) + back + (x,)
            assert len(L) == n and sum(L) == total and L[m] == med and list(L) == sorted(L)
            c = Counter(L)
            k = c[mode]
            if all(v < k for a, v in c.items() if a != mode):
                out[k] = max(out.get(k, (0, ())), (x, L))
    return out


# --- main ---
total = 10 * 8 - 23
assert 10 * 8 == 80 and total == 57
B = best(9, 7, 3, total)
assert set(B) == {2, 3, 4}                       # one 3 or five 3s never works
assert max(B.values())[0] == 17 == CHOICES[3]
assert B[4] == (16, (3, 3, 3, 3, 7, 7, 7, 8, 16))
assert B[2] == (14, (1, 2, 3, 3, 7, 8, 9, 10, 14))
assert B[3] == (17, (1, 3, 3, 3, 7, 7, 8, 8, 17))


def split(L, m):
    """(front sum, seats median..second-last sum, sum of all but the largest)"""
    return sum(L[:m]), sum(L[m:-1]), sum(L[:-1])


assert split(B[4][1], 4) == (12, 29, 41) and 57 - 41 == 16
assert split(B[2][1], 4) == (9, 34, 43) and 57 - 43 == 14
assert split(B[3][1], 4) == (10, 30, 40) and 57 - 40 == 17
assert (sum(B[3][1]) + 23) == 80
# --- solution 2: trades ---
f4, b4, t4 = split(B[4][1], 4)
f3, b3, t3 = split(B[3][1], 4)
f2, b2, t2 = split(B[2][1], 4)
assert f4 - f3 == 2 and b3 - b4 == 1 and t4 - t3 == 1
assert f3 - f2 == 1 and b2 - b3 == 4 and (b3, b2) == (30, 34)
# --- traps ---
assert B[2][0] == CHOICES[0] and B[4][0] == CHOICES[2]
b = [1, 3, 3, 3, 7, 8, 8, 9]                      # 7 used once; others at most twice
assert sum(b[:4]) == 10 and sum(b) == 42 and 57 - 42 == 15 == CHOICES[1]
assert sum(b[5:]) == min(sum(t) for t in cwr(range(8, 15), 3) if max(Counter(t).values()) <= 2)
e = [1, 2, 3, 3] + [7] * 4
assert sum(e) == 37 and 57 - 37 == 20 == CHOICES[4]
assert Counter(e)[7] == 4 > Counter(e)[3] == 2     # mode would be 7
# --- variant: seven numbers, median 6, only mode 2, add 13 -> mean 7 ---
vt = 8 * 7 - 13
assert 8 * 7 == 56 and vt == 43
V = best(7, 6, 2, vt)
assert set(V) == {2, 3}
assert V[2] == (17, (1, 2, 2, 6, 7, 8, 17)) and sum(V[2][1][:-1]) == 26
assert V[3] == (18, (2, 2, 2, 6, 6, 7, 18)) and sum(V[3][1][:3]) == 6 and sum(V[3][1][:-1]) == 25
# --- one 3 alone never works, and the ties named in solution 2 ---
assert 1 not in B and 5 not in B and 1 not in V
assert Counter([1, 3, 3, 3, 7, 7, 7])[7] == 3 and Counter([1, 1, 3, 3])[1] == Counter([1, 1, 3, 3])[3] == 2
print("ok: 17 (D), variant 18")
