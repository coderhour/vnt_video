"""Checks for 2026-12-21-binary-bulbs-apart (amc_practice_amc10_number_theory_template:c1-839)."""
def good(n): return '11' not in bin(n)[2:]

# Brute force: 1..1000
ans = sum(good(n) for n in range(1, 1001))
assert ans == 143
choices = [88, 142, 143, 144, 232]
assert choices.index(ans) == 2  # correct_index 2

# 1000 in binary, place values
assert bin(1000)[2:] == '1111101000'
assert 512+256+128+64+32+8 == 1000
assert not good(1000)

# Solution 1: by number of binary digits
by_len = {}
for n in range(1, 2**11):
    if good(n): by_len[n.bit_length()] = by_len.get(n.bit_length(), 0) + 1
counts = [by_len[k] for k in range(1, 11)]
assert counts == [1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
assert by_len[11] == 89
# explicit small lists shown on screen
lst = lambda k: [bin(n)[2:] for n in range(2**(k-1), 2**k) if good(n)]
assert lst(1) == ['1'] and lst(2) == ['10'] and lst(3) == ['100', '101']
assert lst(4) == ['1000', '1001', '1010']
assert lst(5) == ['10000', '10001', '10010', '10100', '10101']
# every good number with 2+ digits starts "10"
assert all(s.startswith('10') for k in range(2, 11) for s in lst(k))
# ends-in-0 / ends-in-01 split: k digits = (k-1)-digit good + "0", or (k-2)-digit good + "01"
for k in range(3, 11):
    a = sorted(s + '0' for s in lst(k-1)); b = sorted(s + '01' for s in lst(k-2))
    assert sorted(lst(k)) == sorted(a + b)
    assert by_len[k] == by_len[k-1] + by_len[k-2]
# 5-digit split shown: ends 0 -> from 1000,1001,1010 ; ends 01 -> from 100,101
assert sorted(s for s in lst(5) if s.endswith('0')) == ['10000', '10010', '10100']
assert sorted(s for s in lst(5) if s.endswith('01')) == ['10001', '10101']
# range check: 10-digit numbers are 512..1023; largest good 10-digit = 1010101010 = 682 <= 1000
assert max(n for n in range(512, 1024) if good(n)) == int('1010101010', 2) == 682
assert all(not good(n) for n in range(1001, 1024))
assert all(bin(n)[2:].startswith('11') for n in range(1001, 1024))
assert 2**10 == 1024 and 1024 > 1000
assert sum(counts) == 143

# Solution 2: pad to 10 bulbs; 0..1023 <-> all 10-bit patterns
def safe(L): return sum('11' not in format(m, f'0{L}b') for m in range(2**L)) if L else 1
s = [safe(L) for L in range(0, 11)]
assert s == [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]
for L in range(2, 11): assert s[L] == s[L-1] + s[L-2]  # ends in off: s[L-1]; ends in on (so off before): s[L-2]
assert s[10] - 1 == 143  # remove all-off = 0
# identity seen on screen: 1+1+2+...+55 = 144 - 1
assert sum(counts) == s[10] - 1

# Traps
assert sum(counts[:9]) == 88          # A: leave out 10-digit numbers
assert 143 + 1 == 144                  # D: count zero
assert 143 + 89 == 232                 # E: add 11-digit count (all > 1000)
assert 143 - 1 == 142                  # B: subtract one too many (e.g. throw out the number 1 as well)
assert good(1)

# Variant: 1..100
v = sum(good(n) for n in range(1, 101))
assert v == 33
assert bin(100)[2:] == '1100100'
assert [by_len[k] for k in range(1, 8)] == [1, 1, 2, 3, 5, 8, 13]
assert sum([1, 1, 2, 3, 5, 8, 13]) == 33 == s[7] - 1 == 34 - 1
assert max(n for n in range(64, 128) if good(n)) == int('1010101', 2) == 85 <= 100
assert 2**7 == 128 > 100
print('all checks pass: answer 143 (C), variant 33')
