"""Verify amc_practice_amc10_mock_test_template:c1-407.
Three-digit n (ones digit != 0), n + reverse(n) a palindrome: answer 188 (index 2).
Also every number the narration states, the hook claim, the trap stories, and the variant (two-digit -> 44)."""
from itertools import product

choices = [144, 180, 188, 196, 225]
correct_index = 2

rev = lambda n: int(str(n)[::-1])
pal = lambda n: str(n) == str(n)[::-1]

nums = [n for n in range(100, 1000) if n % 10 != 0]
good = [n for n in nums if pal(n + rev(n))]
assert len(good) == 188 == choices[correct_index]

def dig(n):
    return n // 100, n // 10 % 10, n % 10  # first, middle, last

# place value: sum = 101*(first+last) + 20*middle
for a, b, c in product(range(1, 10), range(10), range(1, 10)):
    n = 100*a + 10*b + c
    assert n + rev(n) == 101*(a + c) + 20*b

# case split
case1 = [n for n in nums if (dig(n)[0] + dig(n)[2]) <= 9 and dig(n)[1] <= 4]   # no carries at all
case2 = [n for n in nums if (dig(n)[0] + dig(n)[2]) <= 9 and dig(n)[1] >= 5]   # only the tens column carries
case3 = [n for n in nums if (dig(n)[0] + dig(n)[2]) >= 10]                     # ones column carries
assert len(case1) + len(case2) + len(case3) == len(nums)
assert all(pal(n + rev(n)) for n in case1) and len(case1) == 180            # always palindrome
assert not any(pal(n + rev(n)) for n in case2)                              # never
c3good = [n for n in case3 if pal(n + rev(n))]
assert len(c3good) == 8 and all(n + rev(n) == 1111 for n in c3good)
assert all(dig(n)[0] + dig(n)[2] == 11 and dig(n)[1] == 0 for n in c3good)
assert sorted(c3good) == [209, 308, 407, 506, 605, 704, 803, 902]
# case 3: sum has four digits, under 2000
assert all(1000 <= n + rev(n) < 2000 for n in case3)
assert max(n + rev(n) for n in nums) == 1998
# outer-pair counts: total t (2..9) has t-1 pairs with no zeros; 1+2+...+8 = 36
for t in range(2, 10):
    assert len([(a, c) for a in range(1, 10) for c in range(1, 10) if a + c == t]) == t - 1
assert sum(range(1, 9)) == 36 and 36 * 5 == 180
p11 = [(a, c) for a in range(1, 10) for c in range(1, 10) if a + c == 11]
assert len(p11) == 8 and p11[0] == (2, 9) and p11[-1] == (9, 2)
assert 180 + 8 == 188
# case 3 column logic: tens column 2b+1 odd; no tens carry -> hundreds digit 1; tens carry -> hundreds digit 2
for b in range(10):
    t = 2*b + 1
    assert t % 2 == 1
    hund = (11 + (t >= 10)) % 10
    assert hund == (2 if t >= 10 else 1)
    assert ((t % 10) == hund) == (b == 0)

# hook: three-digit sums vs four-digit sums among palindromes: 180 vs 8
assert len([n for n in good if n + rev(n) < 1000]) == 180
assert len([n for n in good if n + rev(n) >= 1000]) == 8

# examples on screen
assert 123 + 321 == 444 and pal(444)
assert 119 + 911 == 1030 and not pal(1030)
assert 143 + 341 == 484 and pal(484)
assert 209 + 902 == 1111
assert 109 + 901 == 1010 and not pal(1010)
assert 101 * 5 == 505 and 505 + 20 * 4 == 585 and pal(585)
assert 505 + 20 * 5 == 605 and not pal(605)
# sol2: 1111 + 20b, b<=9 reaches at most 1291; palindromes in [1111, 1291] are 1111 and 1221 only
assert 20 * 9 == 180 and 1111 + 180 == 1291
assert [p for p in range(1111, 1292) if pal(p)] == [1111, 1221]
assert (1221 - 1111) == 110 and 110 % 20 != 0
# sol2: for outer total >= 10 the sum ends in the total's last digit and starts with 1
for T in range(10, 19):
    for b in range(10):
        s = 101*T + 20*b
        assert s % 10 == T % 10 and str(s)[0] == '1'

# traps
assert 36 * 4 == 144                                   # A: middle digit only up to 3
assert 180 == len(case1)                               # B: no-carry case only
assert 180 + 2 * 8 == 196                              # D: carry cases counted twice
pairs10 = len([(a, c) for a in range(1, 10) for c in range(1, 10) if a + c <= 10])
assert pairs10 == 45 and 45 * 5 == 225                 # E: outer total 10 treated as no-carry
assert not any(pal(n + rev(n)) for n in nums if dig(n)[0] + dig(n)[2] == 10)

# variant: two-digit n, ones digit != 0, n + reverse palindrome -> 44 = 36 + 8
v = [n for n in range(10, 100) if n % 10 and pal(n + rev(n))]
assert len(v) == 44
for n in range(10, 100):
    if n % 10:
        assert n + rev(n) == 11 * (n // 10 + n % 10)
assert len([n for n in v if n // 10 + n % 10 <= 9]) == 36
assert len([n for n in v if n // 10 + n % 10 >= 10]) == 8 and all(n + rev(n) == 121 for n in v if n + rev(n) >= 100)
assert 11 * 7 == 77 and 11 * 11 == 121 and 36 + 8 == 44
assert 44 not in choices
print("all checks pass: answer", choices[correct_index], "variant 44")
