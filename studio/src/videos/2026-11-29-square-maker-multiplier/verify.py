"""verify.py for 2026-11-29-square-maker-multiplier (amc_practice_amc8_number_theory_template:c1-282).

For each k, m = smallest positive integer with k*m a perfect square. Count k in 1..100 with m == k.
Brute force, then every number the narration states (trap stories as spoken)."""
from math import isqrt

def is_sq(n): return isqrt(n) ** 2 == n

def m_of(k):
    m = 1
    while not is_sq(k * m):
        m += 1
    return m

def count(N): return sum(1 for k in range(1, N + 1) if m_of(k) == k)

def has_sq_factor(k): return any(k % (d * d) == 0 for d in range(2, isqrt(k) + 1))

CHOICES = [39, 58, 61, 63, 66]
CORRECT_INDEX = 2
ans = count(100)
assert ans == 61 == CHOICES[CORRECT_INDEX]
# m == k  <=>  no square > 1 divides k
assert all((m_of(k) == k) == (not has_sq_factor(k)) for k in range(1, 201))

# asked: 12 -> m = 3 (12*3 = 36); 6 -> m = 6 (6*6 = 36, nothing smaller)
assert m_of(12) == 3 and 12 * 3 == 36 and is_sq(36)
assert m_of(6) == 6 and not any(is_sq(6 * j) for j in range(1, 6))
# asked: 1 counts (1*1 = 1); 6 = 2*3: m needs a 2 and a 3, so m = 6
assert m_of(1) == 1 and is_sq(1)
assert all((6 * j) % 1 == 0 and (not is_sq(6 * j) or j % 6 == 0) for j in range(1, 200))
# sol1: 12 = 4*3, 4 square; 3*3 = 9; 4*9 = 36. 6 = 2*3 no square factor
assert 12 == 4 * 3 and 3 * 3 == 9 and 4 * 9 == 36 and not has_sq_factor(6)
# squares to check: 4, 9, 25, 49; 11^2 = 121 > 100; anything 16 or 36 divides, 4 divides
assert 11 * 11 == 121 > 100 and 7 * 7 == 49
for s in (16, 36):
    assert all(k % 4 == 0 for k in range(1, 101) if k % s == 0)
# every square factor > 1 of k <= 100 implies one of 4,9,25,49 divides k
assert all(has_sq_factor(k) == any(k % p == 0 for p in (4, 9, 25, 49)) for k in range(1, 101))

# sol1 sieve, numbers as spoken
mult = lambda s, N=100: [k for k in range(1, N + 1) if k % s == 0]
crossed = set(mult(4)); assert len(mult(4)) == 25 and 100 // 4 == 25
m9 = mult(9); assert len(m9) == 11 and [k for k in m9 if k in crossed] == [36, 72]
new9 = [k for k in m9 if k not in crossed]; assert len(new9) == 9; crossed |= set(m9)
m25 = mult(25); assert m25 == [25, 50, 75, 100] and 100 in crossed
new25 = [k for k in m25 if k not in crossed]; assert new25 == [25, 50, 75]; crossed |= set(m25)
m49 = mult(49); assert m49 == [49, 98] and not any(k in crossed for k in m49); crossed |= set(m49)
assert len(crossed) == 25 + 9 + 3 + 2 == 39
assert 100 - 39 == 61 == ans

# sol2 inclusion-exclusion: overlaps are only 36, 72 (4&9) and 100 (4&25); 9*25=225, 4*49=196 > 100
assert [k for k in range(1, 101) if k % 36 == 0] == [36, 72] and [k for k in range(1, 101) if k % 100 == 0] == [100]
assert 9 * 25 == 225 > 100 and 4 * 49 == 196 > 100 and 9 * 49 > 100 and 25 * 49 > 100
assert 100 - 25 - 11 - 4 - 2 + 2 + 1 == 61
# multiples subtracted twice: exactly 36, 72, 100
twice = [k for k in range(1, 101) if sum(k % p == 0 for p in (4, 9, 25, 49)) >= 2]
assert twice == [36, 72, 100]

# traps
assert 100 - ans == 39 == CHOICES[0] == sum(has_sq_factor(k) for k in range(1, 101))  # A: counted the crossed-out ones
assert 100 - 25 - 11 - 4 - 2 == 58 == CHOICES[1]                                        # B: no add-back
assert 100 - 25 - 11 - 4 + 2 + 1 == 63 == CHOICES[3]                                    # D: forgot 49
assert 63 - 61 == 2 and m49 == [49, 98]                                                  # 49 and 98 slip through
assert sum(1 for k in range(1, 101) if not any(k % p == 0 for p in (4, 9, 25))) == 63
assert 100 - 25 - 11 + 2 == 66 == CHOICES[4]                                             # E: only 4 and 9
slip = [k for k in range(1, 101) if not any(k % p == 0 for p in (4, 9)) and has_sq_factor(k)]
assert slip == [25, 49, 50, 75, 98] and 66 - 61 == 5
assert sum(1 for k in range(1, 101) if not any(k % p == 0 for p in (4, 9))) == 66

# variant: 1..50
v = count(50); assert v == 31
assert (50 // 4, 50 // 9, 50 // 25, 50 // 49, 50 // 36, 50 // 100) == (12, 5, 2, 1, 1, 0)
assert 50 - 12 - 5 - 2 - 1 + 1 == 31
assert [k for k in range(1, 51) if sum(k % p == 0 for p in (4, 9, 25, 49)) >= 2] == [36]
assert v not in CHOICES

# off-scale: no figure in this question
print("OK: answer", ans, "(choice C, index 2); variant 1..50 ->", v)
