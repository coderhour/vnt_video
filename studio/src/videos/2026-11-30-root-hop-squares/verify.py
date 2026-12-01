"""Checks for 2026-11-30-root-hop-squares (amc_practice_amc10_mock_test_template:c2-031)."""
from math import isqrt


def terms(start, limit):
    a = start
    while a < limit:
        yield a
        a += isqrt(a)


def is_sq(n):
    return isqrt(n) ** 2 == n


# Main question: a1 = 1, a_{n+1} = a_n + floor(sqrt(a_n)); squares below 10^6
sq = [t for t in terms(1, 10**6) if is_sq(t)]
assert sq == [4**i for i in range(10)], sq
assert len(sq) == 10
choices = [9, 10, 11, 19, 20]
correct_index = 1
assert choices[correct_index] == len(sq)

# The list shown in Solution 1 (terms up to 64)
lst = [t for t in terms(1, 65)]
assert lst == [1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 24, 28, 33, 38, 44, 50, 57, 64], lst

# Groups by floor(sqrt): square + leftover; leftover countdown 3,2,1,0 for roots 5..8
groups = {}
for t in lst:
    k = isqrt(t)
    groups.setdefault(k, []).append(t - k * k)
assert groups[4] == [0, 4, 8]
assert groups[5] == [3, 8] and groups[6] == [2, 8] and groups[7] == [1, 8] and groups[8] == [0]

# General claims (checked for all m, k up to 2000):
for k in range(1, 2000):
    assert (k + 1) ** 2 - k * k == 2 * k + 1
    # leftover r in 1..k: exactly two terms in group k, enter group k+1 with r-1
    for r in range(1, k + 1):
        a = k * k + r
        b = a + k
        assert isqrt(b) == k  # second term still in group k
        c = b + k
        assert isqrt(c) == k + 1 and c - (k + 1) ** 2 == r - 1
    # from k^2: three terms k^2, k^2+k, k^2+2k, then (k+1)^2 + (k-1)
    assert isqrt(k * k + 2 * k) == k
    assert k * k + 3 * k == (k + 1) ** 2 + (k - 1)

# Doubling rule by brute force: after m^2 the next square term is (2m)^2
seq = list(terms(1, 4**12))
sqs = [t for t in seq if is_sq(t)]
for x, y in zip(sqs, sqs[1:]):
    assert isqrt(y) == 2 * isqrt(x)

# Counting: roots are powers of two below 1000
roots = [isqrt(s) for s in sq]
assert roots == [2**i for i in range(10)] and roots[-1] == 512
assert 512**2 == 262144 and 1024**2 == 1048576 > 10**6

# Traps
assert len(sq) - 1 == 9                                    # A: leave out 1
assert len([4**i for i in range(11)]) == 11                # C: count 4^10 = 1,048,576
p2 = [2**i for i in range(25) if 2**i < 10**6]
assert len(p2) == 20 and len(p2) - 1 == 19                  # E / D: all powers of two
first = [t for t in seq[:6]]
assert first[:4] == [1, 2, 3, 4]
p2_terms = [t for t in terms(1, 100) if t & (t - 1) == 0]
assert p2_terms == [1, 2, 4, 8, 16, 64]                    # 32 skipped; 2 and 8 not squares
assert 32 not in seq

# Variant: start at 9, squares below a million
vsq = [t for t in terms(9, 10**6) if is_sq(t)]
assert [isqrt(t) for t in vsq] == [3 * 2**i for i in range(9)], vsq
assert len(vsq) == 9 and 3 * 2**9 == 1536 and 768**2 < 10**6 < 1536**2
# variant start: 9,12,15 then 18 = 16+2, 22, then 26 = 25+1, 31, then 36
assert list(terms(9, 37)) == [9, 12, 15, 18, 22, 26, 31, 36]

print("all checks pass: answer 10 (B), variant 9")
