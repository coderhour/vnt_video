"""Verify 2026-12-24-area-triple-perimeter (amc_practice_amc8_mixed_template:c1-871)."""
CHOICES = [48, 50, 64, 98, 104]
CORRECT_INDEX = 3


def rects(k, limit=1500):
    return [(a, b) for a in range(1, limit) for b in range(a, limit) if a * b == k * 2 * (a + b)]


per = lambda r: 2 * (r[0] + r[1])
R = rects(3)
assert R == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)]
ans = max(map(per, R))
assert ans == 98 == CHOICES[CORRECT_INDEX]

# asked + solution 1
for a in range(1, 60):
    for b in range(a, 300):
        assert 3 * per((a, b)) == 6 * a + 6 * b
        assert 6 * a + 6 * b <= 12 * b
        if a <= 6:
            assert a * b <= 6 * b < 6 * a + 6 * b
        if a > 12:
            assert a * b > 12 * b
tab = {a: (6 * a, a - 6) for a in range(7, 13)}
assert tab == {7: (42, 1), 8: (48, 2), 9: (54, 3), 10: (60, 4), 11: (66, 5), 12: (72, 6)}
assert [(a, n // d) for a, (n, d) in tab.items() if n % d == 0] == R and 66 % 5
assert {r: per(r) for r in R} == {(12, 12): 48, (10, 15): 50, (9, 18): 54, (8, 24): 64, (7, 42): 98}
assert 7 + 42 == 49 and 2 * 49 == 98
assert 7 * 42 == 294 == 3 * 98

# solution 2
for a, b in R:
    assert 6 * a + 6 * b - 36 == a * b - 36 and (a - 6) * (b - 6) == 36
pairs = [(d, 36 // d) for d in range(1, 7) if 36 % d == 0]
assert pairs == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and [(p + 6, q + 6) for p, q in pairs] == R
sums = sorted((p + q for p, q in pairs), reverse=True)
assert sums[:2] == [37, 20] and 1 + 36 == 37 and 2 + 18 == 20
assert all(per((p + 6, q + 6)) == 2 * (p + q) + 24 for p, q in pairs)      # bigger sum, bigger perimeter
assert (1 + 6, 36 + 6) == (7, 42)

# traps
assert sorted(map(per, R))[:2] == [48, 50] == CHOICES[:2] and per((12, 12)) == 48 and per((10, 15)) == 50
assert max(per(r) for r in R if r[0] >= 8) == 64 == CHOICES[2]
assert 104 // 2 == 52 and 3 * 104 == 312
areas = [a * (52 - a) for a in range(1, 27)]
assert areas == sorted(areas) and 312 not in areas                          # the area only grows, and skips 312
assert 6 * 46 == 276 < 312 < 315 == 7 * 45

# variant: 4 times
V = rects(4)
assert all((a - 8) * (b - 8) == 64 and a > 8 for a, b in V)
assert 4 * 2 == 8 and 8 * 8 == 64
vp = [(d, 64 // d) for d in range(1, 9) if 64 % d == 0]
assert max(vp, key=sum) == (1, 64) and (1 + 8, 64 + 8) == (9, 72)
assert 9 + 72 == 81 and max(map(per, V)) == 162 == 2 * 81
# recap: the most uneven pair has the biggest sum
assert all(max(p, key=sum) == p[0] for p in (pairs, vp))
# sign-off puzzle has answers
assert [r for r in ((a, b) for a in range(1, 50) for b in range(a, 50)) if r[0] * r[1] == per(r)] == [(3, 6), (4, 4)]
# figure before the pauses: 7 by 4 shape, not the shape of any rectangle that works
assert all(4 * b != 7 * a for a, b in R + V)
print("answer", ans, "D | variant", max(map(per, V)))
