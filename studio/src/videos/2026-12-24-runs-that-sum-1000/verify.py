"""Verify c1-923: 1000 as a sum of more than two consecutive positive integers; sum of all possible counts."""
CHOICES = [21, 30, 41, 46, 47]
CORRECT_INDEX = 3


def runs(total):
    out = {}
    for a in range(1, total + 1):
        s = k = 0
        while s < total:
            s += a + k
            k += 1
        if s == total:
            assert k not in out
            out[k] = (a, a + k - 1)
    return out


r = runs(1000)
assert r == {1: (1000, 1000), 5: (198, 202), 16: (55, 70), 25: (28, 52)}, r
counts = sorted(k for k in r if k > 2)
assert counts == [5, 16, 25] and sum(counts) == 46 == CHOICES[CORRECT_INDEX]

# solution 1
odd = [d for d in range(1, 1001, 2) if 1000 % d == 0]
assert 1000 == 8 * 125 and odd == [1, 5, 25, 125]
assert 7 + 8 + 9 == 3 * 8 and 3 + 4 + 5 == 3 * 4
assert 1000 // 5 == 200 and (200 - 2, 200 + 2) == r[5]
assert 1000 // 25 == 40 and (40 - 12, 40 + 12) == r[25] and 12 * 2 + 1 == 25
assert 1000 // 125 == 8 and 62 * 2 + 1 == 125 and 8 - 62 < 1
assert 1000 // 125 == 8 and 8 * 2 == 16 and 62 + 63 == 125 and (62 - 7, 63 + 7) == r[16] and 2 + 14 == 16
assert 1000 // 25 == 40 and 40 * 2 == 80 and 80 > 25            # last term >= 80 > pair sum
assert [2 * 1000 // p for p in (25, 5, 1)] == [80, 400, 2000]   # smaller pair sums need more terms

# solution 2: 2 x total = count x (first + last), opposite parity, count the smaller part
def split(total):
    n = 2 * total
    return [(d, n // d) for d in range(1, n + 1, 2) if n % d == 0 and (n // d) % 2 == 0]


assert split(1000) == [(1, 2000), (5, 400), (25, 80), (125, 16)]
for t in range(3, 400):
    rr = runs(t)
    assert sorted(min(p) for p in split(t)) == sorted(rr)
    for k, (a, b) in rr.items():
        assert k * (a + b) == 2 * t and (k + a + b) % 2 == 1 and b >= k and a + b > k

# traps (all from the bank's notes)
assert [5 + 16, 5 + 25, 16 + 25, 1 + 5 + 16 + 25] == [CHOICES[0], CHOICES[1], CHOICES[2], CHOICES[4]]

# variant 84
v = runs(84)
assert {k: x for k, x in v.items() if k > 2} == {3: (27, 29), 7: (9, 15), 8: (7, 14)} and sum(k for k in v if k > 2) == 18
assert split(84) == [(1, 168), (3, 56), (7, 24), (21, 8)]
print("answer 46, variant 18, all checks pass")
