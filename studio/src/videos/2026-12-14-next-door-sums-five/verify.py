"""verify.py for 2026-12-14-next-door-sums-five (amc_practice_amc8_number_theory_template:c1-695).
Smallest n with digit sums of n and n+1 both multiples of 5. Run: python3 verify.py"""

def S(n): return sum(map(int, str(n)))

def trailing_nines(n):
    k = 0
    while n % 10 == 9:
        k += 1; n //= 10
    return k

def smallest(m, limit=10**6):
    return next(n for n in range(1, limit) if S(n) % m == 0 and S(n + 1) % m == 0)

choices = [499, 4999, 49999, 59999, 499999]
correct_index = 2
ans = smallest(5)
assert ans == 49999 == choices[correct_index]
assert S(49999) == 40 and S(50000) == 5

# asked / sol1-roll: 14 -> 1+4 = 5; 14 + 1 = 15: digit sum 5 -> 6 (up by one); 5 and 6 one apart
assert S(14) == 1 + 4 == 5 and S(15) == 6
# two numbers one apart are never both multiples of 5
assert all(not (a % 5 == 0 and (a + 1) % 5 == 0) for a in range(0, 1000))
# so no carry (k = 0) never works: change +1
assert all(S(n + 1) - S(n) == 1 for n in range(1, 1000) if n % 10 != 9)
# carry law: S(n+1) - S(n) = 1 - 9k (k = trailing nines), checked by brute force
for n in range(1, 200000):
    assert S(n + 1) - S(n) == 1 - 9 * trailing_nines(n)
# examples spoken in sol1
assert (S(59), S(60)) == (14, 6) and 14 - 6 == 8          # one nine: lose 9, gain 1: down by eight
assert (S(199), S(200)) == (19, 2) and 19 - 2 == 17        # two nines: down by seventeen
assert 9 * 2 - 1 == 17 and 9 * 3 - 1 == 26 and 9 * 4 - 1 == 35
drops = {k: 9 * k - 1 for k in range(1, 6)}
assert drops == {1: 8, 2: 17, 3: 26, 4: 35, 5: 44}
assert 35 % 5 == 0 and all(drops[k] % 5 for k in (1, 2, 3))
assert min(k for k in range(1, 30) if (9 * k - 1) % 5 == 0) == 4
# next k that works is 9 (nine nines: far bigger)
assert sorted(k for k in range(1, 14) if (9 * k - 1) % 5 == 0) == [4, 9]
# smallest with four nines: 9999 (36), then d9999
assert S(9999) == 36 and 36 % 5 == 1
assert [S(int(f"{d}9999")) for d in (1, 2, 3, 4)] == [37, 38, 39, 40]
assert 36 + 4 == 40
# sol2: losing nine = losing ten, gaining one -> remainder by 5 moves up 1 per nine; carry +1
for k in range(0, 8):
    assert (1 - 9 * k) % 5 == (1 + k) % 5
assert 1 + 4 == 5  # carry + four nines = a full lap of 5
assert all((S(n + 1) - S(n)) % 5 == 0 for n in range(1, 200000) if trailing_nines(n) == 4)
# sol2 work backwards: n+1 ends in four zeros; d+1 must be a multiple of 5
assert S(10000) == 1 and S(50000) == 5 and 50000 - 1 == 49999
assert min(m for m in range(1, 10) if m % 5 == 0) == 5

# traps (choice notes): every n+1 has digit sum 5 except D's
assert (S(499), S(500)) == (22, 5) and 22 % 5 and S(499) - S(500) == 17
assert (S(4999), S(5000)) == (31, 5) and 31 % 5 and S(4999) - S(5000) == 26
assert (S(59999), S(60000)) == (41, 6) and 41 % 5 and 6 % 5
assert (S(499999), S(500000)) == (49, 5) and 49 % 5 and S(499999) - S(500000) == 44
for i, c in enumerate(choices):
    ok = S(c) % 5 == 0 and S(c + 1) % 5 == 0
    assert ok == (i == correct_index)
# E 499999 works for neither? n fails, n+1 works
assert S(499999 + 1) % 5 == 0

# variant: both digit sums multiples of 7 -> 69999
v = smallest(7)
assert v == 69999 and S(69999) == 42 and S(70000) == 7
assert [d for d in drops.values() if d % 7 == 0] == [35]
assert 35 == 5 * 7 and 36 % 7 == 1 and 36 + 6 == 42 and S(70000) == 7 and 42 % 7 == 0
assert [S(int(f"{d}9999")) for d in range(1, 7)] == [37, 38, 39, 40, 41, 42]
# sol1-drops L6: next nine-count that works is 9; such an n is at least 999999999 > 49999
assert 9 * 9 - 1 == 80 and 80 % 5 == 0 and 999999999 > 49999
# variant: fewest nines for 7 is 4, next is 11 (n >= 99999999999 > 69999)
assert [k for k in range(1, 12) if (9 * k - 1) % 7 == 0] == [4, 11]
assert min(d for d in range(1, 10) if (36 + d) % 7 == 0) == 6
# every k-count that works for 5 gives n >= 10**k - 1
assert all(int("9" * k) >= 10**k - 1 for k in (4, 9))
print("all checks pass: answer", ans, "variant", v)
