"""2026-12-24-squares-twelve-divides (amc_practice_amc8_arithmetic_template:c1-678): perfect squares 1..10,000 that are multiples of 12."""
choices = [8, 9, 16, 17, 33]; correct_index = 2
roots = [r for r in range(1, 10001) if r * r <= 10000]
assert roots == list(range(1, 101)) and 100 * 100 == 10000
good = lambda m: [r for r in roots if r * r % m == 0]
g = good(12)
assert len(g) == 16 == choices[correct_index]
# solution 1
assert all(r % 3 == 0 for r in roots if r * r % 3 == 0) and all(r * r % 2 for r in roots if r % 2) and all(r * r % 4 == 0 for r in roots if r % 2 == 0)
assert g == list(range(6, 97, 6)) == [r for r in roots if r % 2 == 0 and r % 3 == 0] and 96 // 6 == 16 and 96 + 6 == 102 > 100
assert 6 * 6 == 36 == 3 * 12 and 5 * 5 == 25
# solution 2
assert 12 * 3 == 36 and min(r * r for r in g) == 36
assert [r * r for r in g] == [36 * k * k for k in range(1, 17)]
assert 277 < 10000 / 36 < 278 and 10000 / 36 > 277.5 and 16 * 16 == 256 < 277 and 17 * 17 == 289 > 278
# traps
twelve = [r for r in roots if r % 12 == 0]; three = [r for r in roots if r % 3 == 0]
assert len(twelve) == choices[0] and len(three) == choices[4] and 9 % 12 and 3 in three
assert len([r for r in range(0, 101) if r * r % 12 == 0]) == choices[3]
assert len([r for r in range(0, 101) if r % 12 == 0]) == choices[1]
# variant: multiples of 45
v = good(45)
assert v == list(range(15, 91, 15)) == [r for r in roots if r % 3 == 0 and r % 5 == 0] and len(v) == 6 == 90 // 15
assert 90 + 15 == 105 > 100 and 3 * 3 * 5 == 45 and 15 * 15 == 225 == 5 * 45
# sign-off: ages that are multiples of 6
assert all((6 * k) ** 2 % 12 == 0 for k in range(1, 20))
print('ok', len(g), len(v))
