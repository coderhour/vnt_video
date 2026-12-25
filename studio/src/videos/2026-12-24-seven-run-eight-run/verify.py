"""Verify amc_practice_amc8_number_theory_template:c1-916 and every number the narration states."""
CHOICES = [0, 1, 2, 3, 4]; CORRECT = 2
def sums(k, lo=100, hi=200):          # every k-run of integers whose sum is strictly between lo and hi (starts may be negative)
    return sorted({sum(range(s, s + k)) for s in range(-400, 400) if lo < sum(range(s, s + k)) < hi})
S7, S8 = sums(7), sums(8)
both = [n for n in S7 if n in S8]
assert both == [140, 196] and len(both) == 2 == CHOICES[CORRECT]
# solution 1
for m in range(-50, 50): assert sum(range(m - 3, m + 4)) == 7 * m
assert S7 == [105, 112, 119, 126, 133, 140, 147, 154, 161, 168, 175, 182, 189, 196] == [n for n in range(101, 200) if n % 7 == 0]
assert sum(range(9, 17)) == 100 and len(range(9, 17)) == 8
assert S8 == [108, 116, 124, 132, 140, 148, 156, 164, 172, 180, 188, 196] == list(range(108, 200, 8))
assert 100 % 7 and 200 % 7            # reading "between" inclusively changes nothing
# solution 2
for s in range(-50, 50):
    r = list(range(s, s + 8)); t = {r[i] + r[7 - i] for i in range(4)}
    assert len(t) == 1 and (T := t.pop()) % 2 and sum(r) == 4 * T and r[3] + r[4] == T
assert [28 * k for k in (3, 5, 7, 9)] == [84, 140, 196, 252]
assert [n for n in range(1, 2000) if n % 7 == 0 and n % 8 == 4] == [28 * k for k in range(1, 72, 2)]
for odd in range(1, 80, 2):            # every 28 * odd works: split 7 * odd into the two middle neighbors
    lo = (7 * odd - 1) // 2; assert lo + lo + 1 == 7 * odd and sum(range(lo - 3, lo + 5)) == 28 * odd == sum(range(4 * odd - 3, 4 * odd + 4))
# traps
assert sum(range(17, 24)) == 140 == sum(range(14, 22)) and len(range(17, 24)) == 7 and len(range(14, 22)) == 8
assert [n for n in both if n <= 140] == [140] and len(both + [84]) == CHOICES[3] and 84 < 100
m28 = [n for n in range(101, 200) if n % 28 == 0]; assert m28 == [112, 140, 168, 196] and len(m28) == CHOICES[4]
assert [n for n in m28 if n not in S8] == [112, 168] and 112 // 28 % 2 == 0 and 168 // 28 % 2 == 0
# variant
V = [n for n in sums(5) if n in sums(6)]; assert V == [105, 135, 165, 195] and len(V) == 4
assert [15 * k for k in (5, 7, 9, 11, 13, 15)] == [75, 105, 135, 165, 195, 225]
for s in range(-50, 50):
    r = list(range(s, s + 6)); assert sum(r) == 3 * (r[2] + r[3]) and (r[2] + r[3]) % 2 and all(r[i] + r[5-i] == r[2] + r[3] for i in range(3))
    assert sum(range(s, s + 5)) == 5 * (s + 2)
assert [n for n in range(1, 2000) if n % 5 == 0 and n % 6 == 3] == [15 * k for k in range(1, 134, 2)]
print("OK: answer 2 (140, 196); variant 4 (105, 135, 165, 195)")
