"""Checks for amc_practice_amc10_algebra_template:c6-102 (workers starting one at a time).

A team of n identical workers finishes in 4 h all together. They start one at a time with
equal gaps g, everyone works until the job is done (time T after the first start), the last
starts before the end, and the first works 3x as long as the last. Find T. Answer 6 (choice A).
"""
from fractions import Fraction as F

CHOICES = [6, 8, 9, 10, 12]
CORRECT_INDEX = 0


def finish_time(n, g, all_together):
    """Exact event simulation: worker k starts at k*g; each does 1/(n*all_together) job per hour."""
    rate = F(1, n * all_together)
    done, t, working = F(0), F(0), 0
    for k in range(n):
        start = k * g
        # work until this worker's start (or until the job is done)
        if working:
            need = (1 - done) / (working * rate)
            if t + need <= start:
                return t + need
            done += working * rate * (start - t)
        t = start
        working += 1
    return t + (1 - done) / (working * rate)


def first_last_ratio(n, g, all_together):
    T = finish_time(n, g, all_together)
    last = T - (n - 1) * g
    assert last > 0, "last worker must start before the job is done"
    return T, T / last


# 1. Brute force: for many team sizes n and gaps g, the ratio 3 happens exactly when T = 6.
hits = set()
for n in range(2, 13):
    for num in range(1, 200):
        g = F(num, 20)  # gaps 0.05 .. 9.95 h
        T = finish_time(n, g, 4)
        if T - (n - 1) * g <= 0:
            continue  # last worker would start after the job is done
        T, r = first_last_ratio(n, g, 4)
        if r == 3:
            hits.add(T)
            assert g == F(4, n - 1)
    # the exact gap 4/(n-1) gives ratio 3 and T = 6 for every n
    T, r = first_last_ratio(n, F(4, n - 1), 4)
    assert (T, r) == (6, 3), (n, T, r)
assert hits == {6}, hits
assert CHOICES[CORRECT_INDEX] == 6

# ratio is strictly increasing in g (so g = 4/(n-1) is the only gap that works)
for n in range(2, 8):
    gs = [F(k, 50) for k in range(1, 400) if finish_time(n, F(k, 50), 4) > (n - 1) * F(k, 50)]
    rs = [first_last_ratio(n, g, 4)[1] for g in gs]
    assert all(a < b for a, b in zip(rs, rs[1:]))

# 2. Solution 1 (staircase + flipped copy = rectangle): staircase area = n*(T + T/3)/2 = 4n
for n in range(2, 13):
    T = F(6)
    g = (T - T / 3) / (n - 1)
    bars = [T - k * g for k in range(n)]
    assert sum(bars) == n * (T + T / 3) / 2 == 4 * n
    # flipped copy: row k gets bars[k] + bars[n-1-k], all equal to T + T/3 = 4T/3
    assert all(bars[k] + bars[n - 1 - k] == F(4, 3) * T for k in range(n))
# 2T/3 = 4 -> T = 6
assert F(2, 3) * 6 == 4

# 3. Solution 2: two workers: T + T/3 = 8 -> T = 6; check with five workers 1 h apart
assert 6 + F(6, 3) == 2 * 4
five = [6 - k for k in range(5)]
assert five == [6, 5, 4, 3, 2] and sum(five) == 5 * 4 and five[0] == 3 * five[-1]
assert finish_time(5, F(1), 4) == 6

# 4. Traps: average of first and last for each choice must be 4 (only 6 works)
avg = {c: (F(c) + F(c, 3)) / 2 for c in CHOICES}
assert avg == {6: 4, 8: F(16, 3), 9: 6, 10: F(20, 3), 12: 8}
assert 4 * 3 == 12            # choice E: all-together time x 3 (bank choice note)
assert F(8) / 2 == 4          # choice B: if the last worker worked 0 h, T/2 = 4 -> T = 8
assert avg[12] == 2 * 4       # with 12 the team does twice the job

# 5. Variant: all together 6 h, first works 5x the last -> T = 10 (last works 2)
for n in range(2, 13):
    g = F(8, n - 1)
    T, r = first_last_ratio(n, g, 6)
    assert (T, r) == (10, 5), (n, T, r)
assert (10 + F(10, 5)) / 2 == 6 and F(3, 5) * 10 == 6
assert 10 + 2 == 2 * 6
vhits = set()
for n in range(2, 9):
    for num in range(1, 300):
        g = F(num, 20)
        T = finish_time(n, g, 6)
        if T - (n - 1) * g <= 0:
            continue
        T, r = first_last_ratio(n, g, 6)
        if r == 5:
            vhits.add(T)
assert vhits == {10}, vhits

print("all checks pass: first worker works 6 hours (choice A); variant 10 hours")
