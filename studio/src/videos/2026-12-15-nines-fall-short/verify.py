"""verify.py for 2026-12-15-nines-fall-short
Question amc_practice_amc10_number_theory_template:c4-105: smallest positive N with digit sum 2024 and 11 | N;
first two digits of N. Choices 17, 44, 49, 89, 98; correct_index 1 (44). Variant: digit sum 150 -> 33.
Brute force: a reachability DP over (digits left, digit sum, value mod 11), then build the smallest N greedily.
"""
import sys
sys.set_int_max_str_digits(0)

def smallest(S, m=11):
    # reach[k][r] = bitmask of digit sums reachable by a k-digit string (leading zeros ok) with value = r (mod m)
    full = (1 << (S + 1)) - 1
    reach = [[1 if r == 0 else 0 for r in range(m)]]
    def ok(k, s, r):
        return s >= 0 and (reach[k][r] >> s) & 1
    k = 0
    while True:
        k += 1
        p = pow(10, k - 1, m)
        prev = reach[-1]; nxt = [0] * m
        for r in range(m):
            if prev[r]:
                for d in range(10):
                    nxt[(r + d * p) % m] |= (prev[r] << d) & full
        reach.append(nxt)
        if any(ok(k - 1, S - d, (-d * p) % m) for d in range(1, 10)):
            L = k
            break
    digits, s, r = [], 0, 0
    for pos in range(L, 0, -1):
        p = pow(10, pos - 1, m)
        for d in range(1 if pos == L else 0, 10):
            s2, r2 = s + d, (r + d * p) % m
            if ok(pos - 1, S - s2, (-r2) % m):
                digits.append(d); s, r = s2, r2
                break
    N = int(''.join(map(str, digits)))
    assert sum(digits) == S and N % m == 0
    return N

# plain brute force: smallest multiple of 11 below 10**6 for each digit sum
first = {}
for n in range(11, 10 ** 6, 11):
    first.setdefault(sum(map(int, str(n))), n)
# (odd digit sums below 11 are impossible: the two place sums would differ by an odd amount under 11)
for S in sorted(first):
    if S >= 2:
        assert smallest(S) == first[S], S

def alt(n):  # odd places (from the right) minus even places
    ds = list(map(int, str(n)))[::-1]
    return sum(ds[0::2]) - sum(ds[1::2])

for n in range(1, 200000):       # the 11 test, exactly as stated
    assert (n % 11 == 0) == (alt(n) % 11 == 0)

choices = [17, 44, 49, 89, 98]; correct_index = 1
N = smallest(2024)
s = str(N)
assert len(s) == 226 and s == '44' + '9' * 224
assert int(s[:2]) == choices[correct_index] == 44

# narration numbers
assert 224 * 9 == 2016 and 2024 - 2016 == 8          # 224 nines = 2016, eight short
assert 225 * 9 == 2025 and 2025 - 2024 == 1          # 225 nines one too many
assert (113, 112) == (len(range(1, 226, 2)), len(range(2, 226, 2)))
assert 113 * 9 - 112 * 9 == 9
konrad = int('8' + '9' * 224)                         # choice D story (bank note)
assert sum(map(int, str(konrad))) == 2024 and alt(konrad) == 8 and konrad % 11 != 0
eE = int('98' + '9' * 223)                            # choice E story: the 8 moved to 2nd place
assert len(str(eE)) == 225 and sum(map(int, str(eE))) == 2024 and alt(eE) == 10 and eE % 11 != 0
# no 225-digit number works: every 225-digit number with sum 2024 is all nines but one 8
for pos in range(225):
    t = ['9'] * 225; t[pos] = '8'; v = int(''.join(t))
    assert alt(v) in (8, 10) and v % 11 != 0
assert 226 * 9 == 2034 and 2034 - 2024 == 10
assert (113, 113) == (len(range(1, 227, 2)), len(range(2, 227, 2)))
# losses a (odd) + b (even) = 10, difference = b - a, multiple of 11 only for a = b = 5
assert [(a, 10 - a) for a in range(11) if ((10 - a) - a) % 11 == 0] == [(5, 5)]
assert 226 % 2 == 0 and 9 - 5 == 4                    # first digit sits in place 226 (even)
assert alt(N) == 0
# 121 example
assert alt(121) == 0 and 121 == 11 * 11 and (1 + 1) - 2 == 0
# Solution 2: all-nines minus helper D
nines = int('9' * 226)
assert nines % 11 == 0 and 99 == 11 * 9
D = nines - N
assert D == 55 * 10 ** 224 and sum(map(int, str(D))) == 10 and D % 11 == 0
# D's biggest start: no D (digit sum 10, multiple of 11, <= 226 digits) beats 55 then zeros
# (alt(D) in [-10,10] with even parity -> 0 -> even-place sum 5 -> lead digit (place 226) <= 5, place 225 <= 5)
# choice A story (bank note): 1 then 7 then 224 nines
a17 = int('17' + '9' * 224)
assert sum(map(int, str(a17))) == 2024 and (9 - 1, 9 - 7) == (8, 2) and alt(a17) == 8 - 2 == 6 and a17 % 11 != 0
# choice C story: 4, then nines, last digit 4 (odd side's five on the last digit)
c49 = int('4' + '9' * 224 + '4')
assert len(str(c49)) == 226 and sum(map(int, str(c49))) == 2024 and c49 % 11 == 0 and c49 > N
assert str(c49)[:2] == '49'

# Variant: digit sum 150
V = smallest(150)
sv = str(V)
assert sv == '33' + '9' * 16 and int(sv[:2]) == 33
assert 16 * 9 == 144 and 17 * 9 == 153 and 153 - 150 == 3
assert (9, 8) == (len(range(1, 18, 2)), len(range(2, 18, 2))) and 9 * 9 - 8 * 9 == 9
assert sorted({9 - a + (3 - a) for a in range(4)}) == [6, 8, 10, 12]
assert all(v % 11 != 0 for v in (6, 8, 10, 12))
assert 18 * 9 == 162 and 162 - 150 == 12 and 9 - 6 == 3
assert [(a, 12 - a) for a in range(13) if ((12 - a) - a) % 11 == 0] == [(6, 6)]
print('OK: answer 44 (choice B), variant 33')
# variant L5 as spoken: losses a + b = 12 differ by an even number, at most 12; only 0 is a multiple of 11
diffs = {(12 - a) - a for a in range(13)}
assert all(x % 2 == 0 and abs(x) <= 12 for x in diffs) and [x for x in diffs if x % 11 == 0] == [0]
print('OK: variant split check')
