"""Verify c1-922: smallest positive integer that is a sum of >=2 consecutive positive integers in exactly 5 ways."""
from math import prod

def runs(n):
    """All runs (first, last) of >= 2 consecutive positive integers summing to n (brute force)."""
    out = []
    for a in range(1, n):
        s, b = 0, a
        while s < n:
            s += b; b += 1
        if s == n and b - 1 > a:
            out.append((a, b - 1))
    return out

def divisors(n): return [d for d in range(1, n + 1) if n % d == 0]
def odd_part(n):
    while n % 2 == 0: n //= 2
    return n
def odd_divs(n): return [d for d in divisors(n) if d % 2]

# rule: #runs = #odd divisors - 1 (checked to 2000)
for n in range(1, 2001):
    assert len(runs(n)) == len(odd_divs(n)) - 1, n

# answer
ans = next(n for n in range(1, 1000) if len(runs(n)) == 5)
choices = [45, 63, 75, 90, 243]
correct_index = 0
assert ans == 45 == choices[correct_index]
# surprise (traps r1): every choice has exactly five runs
assert all(len(runs(c)) == 5 for c in choices)

# asked: 4+5+6 = 15
assert 4 + 5 + 6 == 15
# sol1 L1-L3: column sums of 4,5,6 / 6,5,4 = 10; 3 columns -> 30 = 2*15
assert [x + y for x, y in zip([4, 5, 6], [6, 5, 4])] == [10, 10, 10] and 3 * 10 == 30 == 2 * 15
# general: count*(first+last) = 2*total; first+last = 2*first + count - 1; opposite parity; first+last >= count+1
for n in range(2, 500):
    for a, b in runs(n):
        c = b - a + 1
        assert c * (a + b) == 2 * n and a + b == 2 * a + c - 1 and (c + a + b) % 2 == 1 and a + b >= c + 1
# sol1 L6-L8: splits of 30 into odd*even, smaller = count
splits = sorted((min(d, 30 // d), max(d, 30 // d)) for d in divisors(30) if (d % 2) != ((30 // d) % 2) and d <= 30 // d)
assert splits == [(1, 30), (2, 15), (3, 10), (5, 6)]
def run_from(count, ends): f = (ends - count + 1) // 2; return (f, f + count - 1)
assert run_from(2, 15) == (7, 8) and run_from(3, 10) == (4, 6) and run_from(5, 6) == (1, 5)
assert sorted(runs(15)) == [(1, 5), (4, 6), (7, 8)]
# L9: odd factor of each split = odd divisors of 15
assert sorted(d for d in divisors(30) if d % 2) == odd_divs(15) == [1, 3, 5, 15]
# L10: 30 same odd divisors, same 3 runs
assert odd_divs(30) == odd_divs(15) and len(runs(30)) == 3
# hunt: divisor count formula; 6 = 6 or 3*2
assert len(divisors(243)) == 6 and 3 ** 5 == 243
assert 3 ** 2 * 7 == 63 and 3 * 5 ** 2 == 75 and 3 ** 2 * 5 == 45
smallest_odd6 = next(n for n in range(1, 1000, 2) if len(divisors(n)) == 6)
assert smallest_odd6 == 45
# even numbers with 5 runs are >= 2*45
assert min(n for n in range(2, 2000, 2) if len(runs(n)) == 5) == 90
# check line: five runs of 45
assert sorted(runs(45)) == [(1, 9), (5, 10), (7, 11), (14, 16), (22, 23)]

# sol2 table: odd numbers below 45, divisor counts
tbl = {n: len(divisors(n)) for n in range(1, 45, 2)}
assert max(tbl.values()) == 4
assert {n for n, k in tbl.items() if k == 3} == {9, 25}
assert {n for n, k in tbl.items() if k == 4} == {15, 21, 27, 33, 35, 39}
assert all(k == 2 for n, k in tbl.items() if n not in {1, 9, 25, 15, 21, 27, 33, 35, 39})
assert divisors(27) == [1, 3, 9, 27]
# even numbers below 45: odd part <= 21, so <= 4 odd divisors
assert max(odd_part(n) for n in range(2, 45, 2)) == 21
assert all(len(odd_divs(n)) <= 4 for n in range(2, 45, 2))
assert max(len(runs(n)) for n in range(1, 45)) == 3

# traps
assert 90 == 2 * 45 and len(runs(90)) == 5
# forgetting the minus one: five divisors -> 81 = 3^4, which has only four runs
assert next(n for n in range(1, 1000, 2) if len(divisors(n)) == 5) == 81 and len(runs(81)) == 4

# variant: exactly seven ways -> eight odd divisors -> 105
v = next(n for n in range(1, 5000) if len(runs(n)) == 7)
assert v == 105 == 3 * 5 * 7
assert 3 ** 3 * 5 == 135 and 3 ** 7 == 2187
assert len(odd_divs(105)) == 8 and odd_divs(105) == [1, 3, 5, 7, 15, 21, 35, 105]
assert next(n for n in range(1, 5000, 2) if len(divisors(n)) == 8) == 105
print("runs of 45:", sorted(runs(45)))
print("runs of 105:", sorted(runs(105)))
print("all checks pass: answer 45 (A), variant 105")
