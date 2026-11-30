"""Verify amc_practice_amc8_mixed_template:c1-297 and every number the narration states."""
from itertools import permutations
from math import gcd, factorial

choices = [2, 3, 4, 6, 24]
correct_index = 3

def numbers(div):
    out = []
    for n in range(7):  # runs n..n+3, n = 0..6
        for p in permutations(range(n, n + 4)):
            if p[0] == 0:
                continue
            v = int("".join(map(str, p)))
            if v % div == 0:
                out.append(v)
    return sorted(out)

# --- main answer (brute force)
good = numbers(36)
assert good == [3456, 3564, 4356, 4536, 5364, 5436], good
assert len(good) == choices[correct_index] == 6

# sol1-split: 36 = 4 x 9, gcd 1 -> divisible by 36 iff by 4 and 9
assert 4 * 9 == 36 and gcd(4, 9) == 1
assert all((x % 36 == 0) == (x % 4 == 0 and x % 9 == 0) for x in range(1, 10000))

# sol1-sums: run sums 6,10,14,18,22,26,30; only 18 is a multiple of 9, from 3456
sums = [sum(range(n, n + 4)) for n in range(7)]
assert sums == [6, 10, 14, 18, 22, 26, 30]
assert [s for s in sums if s % 9 == 0] == [18] and sums.index(18) == 3

# sol1-endings: 4 tens choices x 3 ones = 12 endings; passing ones
digits = [3, 4, 5, 6]
endings = [10 * a + b for a in digits for b in digits if a != b]
assert len(endings) == 12 == 4 * 3
assert endings == [34, 35, 36, 43, 45, 46, 53, 54, 56, 63, 64, 65]
passing = [e for e in endings if e % 4 == 0]
assert passing == [36, 56, 64]
assert 36 == 4 * 9 and 46 == 4 * 11 + 2 and 56 == 4 * 14 and 64 == 4 * 16
assert not any(e % 4 == 0 for e in [43, 45, 46])

# sol1-count: two orders in front of each ending; 36 -> 4536, 5436
def with_ending(e):
    a, b = divmod(e, 10)
    rest = [d for d in digits if d not in (a, b)]
    return sorted(int(f"{x}{y}{a}{b}") for x, y in permutations(rest))
assert with_ending(36) == [4536, 5436]
assert all(len(with_ending(e)) == 2 for e in passing)
assert sorted(sum((with_ending(e) for e in passing), [])) == good
assert 3 * 2 == 6

# sol2: sum = 4n + 6, n = 0..6 -> 6..30, always even, multiples of 9 in range 9,18,27, even only 18 -> n = 3
assert all(sum(range(n, n + 4)) == 4 * n + 6 for n in range(7))
assert 4 * 0 + 6 == 6 and 4 * 6 + 6 == 30
assert [m for m in range(6, 31) if m % 9 == 0] == [9, 18, 27]
assert [m for m in range(6, 31) if m % 9 == 0 and m % 2 == 0] == [18]
assert (18 - 6) // 4 == 3
# last digit even: 4 or 6; ending in 4 needs even tens (rule true for all digits); ending in 6 needs odd tens
assert all((10 * t + 4) % 4 == 0 if t % 2 == 0 else (10 * t + 4) % 4 != 0 for t in range(10))
assert all((10 * t + 6) % 4 == 0 if t % 2 == 1 else (10 * t + 6) % 4 != 0 for t in range(10))
assert [d for d in digits if d % 2 == 0] == [4, 6]
assert [t for t in digits if t != 4 and t % 2 == 0] == [6]
assert [t for t in digits if t != 6 and t % 2 == 1] == [3, 5]

# traps
# E 24: every order of 3456 (skip the 4 test); 4*3*2*1 = 24; an ending 65 is odd
assert len(list(permutations(digits))) == 24 == 4 * 3 * 2 * 1
assert 65 % 2 == 1 and 65 % 4 != 0
assert any(x % 100 == 65 for x in (int("".join(map(str, p))) for p in permutations(digits)))
# B 3: endings alone
assert len(passing) == 3
# C 4: only endings with the smaller digit first -> 34,35,36,45,46,56; two pass -> 2*2 = 4
small_first = [e for e in endings if e // 10 < e % 10]
assert small_first == [34, 35, 36, 45, 46, 56]
assert [e for e in small_first if e % 4 == 0] == [36, 56] and 2 * 2 == 4
# A 2: "must end in 36" -> 4536, 5436 (both real multiples), but 3456 = 36 * 96 ends in 56
assert [x for x in good if x % 100 == 36] == [4536, 5436]
assert 3456 == 36 * 96 and 3456 % 100 == 56

# --- variant: divisible by 18 -> 12
var = numbers(18)
assert len(var) == 12, var
assert 18 == 2 * 9 and gcd(2, 9) == 1
assert all(set(str(x)) == set("3456") for x in var)
assert sorted({x % 10 for x in var}) == [4, 6]
assert 3 * 2 * 1 == 6 and 2 * 6 == 12

print("all checks pass: answer", choices[correct_index], "(D), variant", len(var))
