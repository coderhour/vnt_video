"""verify.py for 2026-12-14-sixes-not-four-nine (amc_practice_amc8_number_theory_template:c1-825)."""
R = range(100, 1000)
good = [n for n in R if n % 6 == 0 and n % 4 and n % 9]
ans = len(good)
choices = [25, 50, 75, 100, 150]
assert ans == 50 and choices[1] == ans  # correct_index 1

# question scene: three-digit numbers 100..999
assert len(R) == 900
# sol1: multiples of six
m6 = [n for n in R if n % 6 == 0]
assert m6[0] == 102 == 6 * 17 and m6[-1] == 996 == 6 * 166
assert len(m6) == 166 - 17 + 1 == 150
# cross out multiples of four: they are the multiples of twelve (6 and 4 first meet at 12)
from math import lcm
assert lcm(6, 4) == 12 and lcm(6, 9) == 18 and lcm(12, 18) == 36 and lcm(4, 9) == 36
assert all((n % 4 == 0) == (n % 12 == 0) for n in m6)
assert 999 // 12 == 83 and 99 // 12 == 8 and 83 - 8 == 75
m12 = [n for n in R if n % 12 == 0]
assert len(m12) == 75
left = [n for n in m6 if n % 12]
assert len(left) == 150 - 75 == 75
# nine: among multiples of six, nine divides <=> multiple of 18
assert all((n % 9 == 0) == (n % 18 == 0) for n in m6)
assert 108 % 18 == 0 and 108 % 12 == 0 and 108 % 4 == 0 and 108 % 9 == 0
# 18 x even = multiple of 36 -> four divides it
assert all((18 * k) % 36 == 0 and (18 * k) % 4 == 0 for k in range(2, 100, 2))
still = [n for n in left if n % 18 == 0]
assert all((n // 18) % 2 == 1 for n in still)
assert still[0] == 18 * 7 == 126 and still[-1] == 18 * 55 == 990
assert len(range(7, 56, 2)) == 25 == len(still)
assert 75 - 25 == ans == len([n for n in left if n % 18])

# sol2: pattern, 6k with k odd and not a multiple of 3
for k in range(1, 400):
    ok = (6 * k) % 4 != 0 and (6 * k) % 9 != 0
    assert ok == (k % 2 == 1 and k % 3 != 0)
assert [k for k in range(1, 7) if k % 2 and k % 3] == [1, 5]
assert (6 * 1, 6 * 5) == (6, 30)
assert sorted({n % 36 for n in good}) == [6, 30]
assert all(bool(n % 6 == 0 and n % 4 and n % 9) == (n % 36 in (6, 30)) for n in range(1, 5000))
# any 36 in a row hold exactly two
assert all(sum(1 for n in range(s, s + 36) if n % 36 in (6, 30)) == 2 for s in range(1, 500))
assert 900 % 36 == 0 and 900 // 36 == 25 and 2 * 25 == ans
assert 102 % 36 == 30  # first code fits the pattern

# traps
m18 = [n for n in R if n % 18 == 0]
m36 = [n for n in R if n % 36 == 0]
assert len(m18) == 50 and len(m36) == 25
assert 999 // 18 == 55 and 99 // 18 == 5 and 999 // 36 == 27 and 99 // 36 == 2
assert 150 - 75 - 50 == 25 == choices[0]          # A: never add the 36s back
assert 150 - 75 - 50 + 25 == ans                    # fix: add back
assert 150 - 75 == 75 == choices[2]                 # C: only twelves
assert 150 - 50 == 100 == choices[3]                # D: only eighteens
assert 150 == choices[4]                            # E: nothing taken away
# each multiple of 36 is taken away twice
assert all(n % 12 == 0 and n % 18 == 0 for n in m36)

# variant: 1..250, multiples of 5, neither 2 nor 3
V = range(1, 251)
v = [n for n in V if n % 5 == 0 and n % 2 and n % 3]
assert 250 // 5 == 50 and 250 // 10 == 25 and 250 // 15 == 16 and 250 // 30 == 8
assert 50 - 25 - 16 + 8 == len(v) == 17
vans = 17
# variant answer not an intermediate spoken before its reveal
assert vans not in (50, 25, 16, 8)
# main answer 50 not spoken before reveal (pre-reveal numbers)
pre = [6, 4, 9, 100, 999, 102, 17, 996, 166, 150, 12, 83, 8, 75, 18, 108, 36, 2, 7, 126, 55, 990, 25]
assert ans not in pre
print("all checks pass: answer", ans, "(B), variant", vans)
# narration "where from" counts
assert 166 - 16 == 150
assert len(range(1, 56, 2)) == 28 and 28 - 3 == 25
