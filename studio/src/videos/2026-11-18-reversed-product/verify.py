"""Verify 2026-11-18-reversed-product (amc_practice_amc8_mock_test_template:c2-138).

Two-digit n, no zero digit, m = reverse of n. Count n with n*m a palindrome.
Choices: A 2, B 3, C 4, D 6, E 8; correct_index 2 (C = 4).
"""

def rev(k):
    return int(str(k)[::-1])

def pal(k):
    return str(k) == str(k)[::-1]

NS = [10 * a + b for a in range(1, 10) for b in range(1, 10)]
CHOICES = [2, 3, 4, 6, 8]
CORRECT_INDEX = 2

# --- brute force answer
good = [n for n in NS if pal(n * rev(n))]
assert good == [11, 12, 21, 22], good
assert CHOICES[CORRECT_INDEX] == len(good) == 4

# --- hook
assert 12 * 21 == 252 and pal(252)
assert 13 * 31 == 403 and not pal(403)
# asked: example palindrome
assert pal(565)

# --- Solution 1: sort by size
prods = [n * rev(n) for n in NS]
assert min(prods) == 11 * 11 == 121 and max(prods) == 99 * 99 == 9801
assert all(100 <= p <= 9999 for p in prods)  # three or four digits

# three-digit products, each pair once, smaller digit first (a <= b)
pairs = [(a, b) for a in range(1, 10) for b in range(a, 10)]
three = [(a, b, (10*a+b) * (10*b+a)) for a, b in pairs if (10*a+b) * (10*b+a) < 1000]
assert [(10*a+b, p) for a, b, p in three] == [
    (11, 121), (12, 252), (13, 403), (14, 574), (15, 765), (16, 976),
    (22, 484), (23, 736)], three
# the "too big" boundaries said on screen
assert 17 * 71 == 1207 and 24 * 42 == 1008 and 33 * 33 == 1089
# digit 1: b >= 7 is too big; digit 2: b >= 4 too big; both digits >= 3: at least 1089
assert all((10+b) * (10*b+1) >= 1207 for b in range(7, 10))
assert all((20+b) * (10*b+2) >= 1008 for b in range(4, 10))
assert all((10*a+b) * (10*b+a) >= 1089 for a in range(3, 10) for b in range(a, 10))
survivors = [p for a, b, p in three if pal(p)]
assert survivors == [121, 252, 484]

# four-digit palindromes x y y x = 1001x + 110y are multiples of 11
assert 1001 == 11 * 91 and 110 == 11 * 10
for x in range(1, 10):
    for y in range(10):
        p = 1001 * x + 110 * y
        assert pal(p) and p % 11 == 0
assert all(int(f"{x}{y}{y}{x}") == 1001*x + 110*y for x in range(1, 10) for y in range(10))
# 11 prime -> 11 | n or 11 | m; two-digit multiples of 11 with no zero digit have equal digits
mult11 = [n for n in NS if n % 11 == 0]
assert mult11 == [11, 22, 33, 44, 55, 66, 77, 88, 99]
assert all(rev(n) == n for n in mult11)
for n in NS:  # 11 divides n*m only when n is a multiple of 11
    assert ((n * rev(n)) % 11 == 0) == (n % 11 == 0)
assert 11 * 11 < 1000 and 22 * 22 < 1000
squares4 = [n * n for n in mult11 if n >= 33]
assert squares4 == [1089, 1936, 3025, 4356, 5929, 7744, 9801]
assert not any(pal(s) for s in squares4)
# no four-digit product is a palindrome at all
assert not any(pal(p) for p in prods if p >= 1000)
assert len(set(survivors)) == 3  # three products -> four numbers n

# --- Solution 2: columns  hundreds a*b | tens a*a + b*b | ones b*a
for n in NS:
    a, b = divmod(n, 10)
    assert n * rev(n) == 100 * a * b + 10 * (a*a + b*b) + a * b
    if a * b <= 9 and a*a + b*b <= 9:  # no carries -> mirrored digits
        assert pal(n * rev(n))
nocarry = [(a, b) for a in range(1, 10) for b in range(1, 10) if a*a + b*b <= 9]
assert nocarry == [(1, 1), (1, 2), (2, 1), (2, 2)]
assert sorted({a*a + b*b for a, b in nocarry}) == [2, 5, 8]
assert all(a * b <= 9 for a, b in nocarry)
assert 1*1 + 3*3 == 10  # 13: first one that carries
assert all(a*a + b*b >= 10 for a in range(1, 10) for b in range(1, 10) if max(a, b) >= 3)
# 13 x 31 columns 3 | 10 | 3 -> 403
assert (1*3, 1*1 + 3*3, 3*1) == (3, 10, 3) and 100*3 + 10*10 + 3 == 403
# three-digit carry cases: the carry lands on the hundreds digit only, so hundreds = ones + carry != ones
for a, b, p in three:
    ab, mid = a * b, a*a + b*b
    if mid >= 10:
        assert ab <= 9
        h, t, o = p // 100, (p // 10) % 10, p % 10
        assert o == ab and t == mid % 10 and h == ab + mid // 10 and h != o
# every carry case fails (Solution 1 proves it): good == no-carry list
assert good == [10*a + b for a, b in nocarry]

# --- traps
# A 2: only the numbers with two different digits
assert len([n for n in good if n // 10 != n % 10]) == 2 == CHOICES[0]
# B 3: counting products instead of numbers
assert len({n * rev(n) for n in good}) == 3 == CHOICES[1]
# D 6: also counting 13 and 31
assert len(good + [13, 31]) == 6 == CHOICES[3]
# D story: letting the middle column hold a ten adds exactly 13 and 31
assert [10*a+b for a in range(1,10) for b in range(1,10) if a*a+b*b <= 10] == [11, 12, 13, 21, 22, 31]
# E 8: checking only the end digits (first digit == last digit of n*m) lets in exactly 8 numbers
ends = [n for n in NS if str(n * rev(n))[0] == str(n * rev(n))[-1]]
assert ends == [11, 12, 21, 22, 59, 78, 87, 95] and len(ends) == 8 == CHOICES[4], ends
assert 59 * 95 == 5605 and 78 * 87 == 6786 and not pal(5605) and not pal(6786)
# D 6 (digit-sum story): "at most ten" instead of "at most nine" gives 6 numbers
assert len([1 for a in range(1, 10) for b in range(1, 10) if a*a + b*b <= 10]) == 6 == CHOICES[3]
assert 32 * 32 == 1024 and 31 * 31 == 961

# --- variant: n * n palindrome, n two-digit, no zero digit
var = [n for n in NS if pal(n * n)]
assert var == [11, 22, 26], var
assert [n * n for n in var] == [121, 484, 676]
# columns hundreds a*a | tens 2ab | ones b*b
for n in NS:
    a, b = divmod(n, 10)
    assert n * n == 100*a*a + 10*(2*a*b) + b*b
nocarry_sq = [10*a + b for a in range(1, 10) for b in range(1, 10)
              if a*a <= 9 and 2*a*b <= 9 and b*b <= 9 and pal((10*a+b)**2)]
assert nocarry_sq == [11, 22]
# no-carry with a != b is never a palindrome (outer digits a*a != b*b)
for a in range(1, 4):
    for b in range(1, 4):
        if a != b and 2*a*b <= 9:
            assert not pal((10*a+b)**2)
assert 2 * 3 * 3 > 9  # 33 already carries
# 26 is a carry case: 4 | 24 | 36
assert (2*2, 2*2*6, 6*6) == (4, 24, 36) and 26 * 26 == 676
# size split: 3-digit squares for n = 11..31 (skip 20, 30), 32*32 = 1024
assert 31 * 31 == 961 and 32 * 32 == 1024
three_sq = [n for n in NS if n * n < 1000]
assert three_sq == [11, 12, 13, 14, 15, 16, 17, 18, 19,
                    21, 22, 23, 24, 25, 26, 27, 28, 29, 31]
assert [n for n in three_sq if pal(n*n)] == [11, 22, 26]
# four-digit square palindrome -> multiple of 11 -> n in 33..99, the same seven squares
assert [n for n in NS if n * n >= 1000 and (n * n) % 11 == 0] == [33, 44, 55, 66, 77, 88, 99]
assert len(var) == 3

print("answer:", len(good), good, "products", survivors)
print("variant:", len(var), var)
print("all checks passed")
