"""n in 1..30 with 3^5 | n! -> 19 (C). Variant n in 1..40 with 2^8 | n! -> 31."""
from math import factorial as f
def v(p, n):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
choices = [15, 18, 19, 20, 26]
S = [n for n in range(1, 31) if f(n) % 3**5 == 0]
assert S == list(range(12, 31)) and len(S) == 19 == choices[2] == 30 - 12 + 1
assert [(n, v(3, n)) for n in range(1, 13) if v(3, n)] == [(3, 1), (6, 1), (9, 2), (12, 1)]
assert [v(3, f(n)) for n in (3, 6, 9, 10, 11, 12)] == [1, 2, 4, 4, 4, 5]
# solution 2: the quick count is complete below 27
assert all(n // 3 + n // 9 == v(3, f(n)) for n in range(1, 27)) and 27 // 3 + 27 // 9 != v(3, f(27))
assert (11 // 3, 11 // 9, 12 // 3, 12 // 9) == (3, 1, 4, 1)
fail = [n for n in range(1, 31) if n not in S]
assert fail == list(range(1, 12)) and len(fail) == 11 < len(S) and 30 - 11 == 19
# traps
fake = next(n for n in range(1, 31) if n // 3 == 5)   # nine counted as one three
assert fake == 15 and 30 - fake == choices[0] == len(range(fake, 31)) - 1   # and the plus one forgotten
assert len(range(12, 30)) == choices[1]
assert len(range(11, 31)) == choices[3] and v(3, f(11)) == 4
assert len(range(5, 31)) == choices[4] and f(5) == 120 and v(3, 120) == 1
# variant
T = [n for n in range(1, 41) if f(n) % 2**8 == 0]
assert [v(2, n) for n in (2, 4, 6, 8, 9, 10)] == [1, 2, 1, 3, 0, 1]
assert [v(2, f(n)) for n in (6, 8, 9, 10)] == [4, 7, 7, 8]
assert T == list(range(10, 41)) and len(T) == 31 == 40 - 10 + 1
print("OK 19, variant 31")
