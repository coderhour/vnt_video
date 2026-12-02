"""Verify amc_practice_amc8_mixed_template:c1-393 (factor-count records, 1..60) and every number the narration states."""

def d(n):
    return sum(n % k == 0 for k in range(1, n + 1))

def records(N):
    out, best = [], 0
    for n in range(1, N + 1):
        if d(n) > best:
            out.append(n); best = d(n)
    return out

# Main answer (brute force against the literal definition too)
rec = records(60)
lit = [n for n in range(1, 61) if all(d(n) > d(m) for m in range(1, n))]
assert rec == lit == [1, 2, 4, 6, 12, 24, 36, 48, 60]
choices = [8, 9, 10, 12, 16]
assert choices[1] == len(rec) == 9          # correct_index 1
assert [d(n) for n in rec] == [1, 2, 3, 4, 6, 8, 9, 10, 12]

# Solution 1 lines
assert d(12) == 6 and [(a, 12 // a) for a in range(1, 13) if 12 % a == 0 and a <= 12 // a] == [(1, 12), (2, 6), (3, 4)]
assert d(1) == 1 and d(2) == 2 and d(3) == 2 and d(4) == 3 and d(5) == 2 and d(6) == 4
assert max(d(n) for n in range(7, 12)) == 4 and [n for n in range(7, 12) if d(n) == 4] == [8, 10]
assert max(d(n) for n in range(13, 24)) == 6 and [n for n in range(13, 24) if d(n) == 6] == [18, 20] and d(16) == 5
pairs = lambda n: [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a <= n // a]
assert pairs(24) == [(1, 24), (2, 12), (3, 8), (4, 6)] and d(24) == 8
assert max(d(n) for n in range(25, 36)) == 8 and [n for n in range(25, 36) if d(n) == 8] == [30]
assert pairs(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and d(36) == 9
assert max(d(n) for n in range(37, 48)) == 8 and [n for n in range(37, 48) if d(n) == 8] == [40, 42]
assert d(48) == 10
assert max(d(n) for n in range(49, 60)) == 8 and [n for n in range(49, 60) if d(n) == 8] == [54, 56]
assert [a for a, b in pairs(60)] == [1, 2, 3, 4, 5, 6] and d(60) == 12

# Solution 2: smallest number with at least k factors
smallest = {k: min(n for n in range(1, 61) if d(n) >= k) for k in range(1, 13)}
assert smallest == {1: 1, 2: 2, 3: 4, 4: 6, 5: 12, 6: 12, 7: 24, 8: 24, 9: 36, 10: 48, 11: 60, 12: 60}
assert sorted(set(smallest.values())) == rec and len(set(smallest.values())) == 9
assert 12 < 16 and d(12) >= 5

# Traps
assert len([n for n in rec if n != 1]) == 8                       # A: leave out 1
assert d(60) == 12                                                # D: factors of 60
new_score, seen = [], set()                                       # C: every NEW score
for n in range(1, 61):
    if d(n) not in seen:
        new_score.append(n); seen.add(d(n))
assert len(new_score) == 10 and set(new_score) - set(rec) == {16} and d(16) == 5
ties = [n for n in range(1, 61) if all(d(n) >= d(m) for m in range(1, n))]   # E: ties allowed
assert len(ties) == 15 and 3 in ties and d(3) == d(2) == 2 and 15 < 16

# Variant: 1..180
v = records(180)
assert v == rec + [120, 180] and len(v) == 11
assert [d(n) for n in (72, 84, 90, 96, 108)] == [12] * 5
assert max(d(n) for n in range(61, 120)) == 12
assert d(120) == 16 and d(144) == 15 and d(168) == 16 and d(180) == 18
assert max(d(n) for n in range(121, 180)) == 16
assert 9 + 2 == 11
print("all checks pass: answer 9 (choice B), variant 11")
