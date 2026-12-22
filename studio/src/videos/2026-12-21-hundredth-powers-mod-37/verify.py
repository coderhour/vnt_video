"""Checks for 2026-12-21-hundredth-powers-mod-37 (amc_practice_amc10_number_theory_template:c1-419)."""
from math import gcd

P, E = 37, 100
choices = [0, 1, 18, 35, 36]
correct_index = 0

# Brute force: exact big-integer sum
S = sum(k**E for k in range(1, P))
assert S % P == 0
assert choices[correct_index] == S % P
assert len(str(36**100)) == 156          # "one hundred fifty-six digits"

# The surprise: 1000 = 27*37 + 1
assert 37 * 27 == 999 and 1000 % 37 == 1
assert pow(10, 3, P) == 1
assert pow(10, 99, P) == 1 and pow(1000, 33, P) == 1
assert pow(10, 100, P) == 10              # ten^100 leaves ten
assert pow(10, 198, P) == 1 and pow(1000, 66, P) == 1
assert pow(100, 100, P) == 100 % P == 26  # hundred^100 acts like 100: leaves 26
assert 200 % P == 15 and 40 % P == 3 and 30 % P == 30

# Swapping a number for its remainder keeps the remainder of its powers
for a in range(1, 300):
    assert pow(a, E, P) == pow(a % P, E, P)

# Solution 1: groups {a, 10a, 100a} (mod 37), 12 disjoint triples covering 1..36
seen, groups = set(), []
for a in range(1, P):
    if a in seen:
        continue
    g = [a, 10 * a % P, 100 * a % P]
    assert len(set(g)) == 3
    seen |= set(g)
    groups.append(g)
assert len(groups) == 12 and seen == set(range(1, P))
assert groups[0] == [1, 10, 26] and groups[1] == [2, 20, 15]
print("groups:", groups)
assert 1 + 10 + 100 == 111 == 3 * 37
for g in groups:
    a = g[0]
    grp = sum(x**E for x in g)
    assert grp % P == 0
    # acts like a^100 * (1 + 10 + 100)
    assert grp % P == (pow(a, E, P) * 111) % P

# Solution 2: x10 shuffles 1..36; x100 undoes it
shuf = [10 * k % P for k in range(1, P)]
assert sorted(shuf) == list(range(1, P))
assert all((100 * (10 * k % P)) % P == k for k in range(1, P))
assert shuf[:4] == [10, 20, 30, 3]
r = S % P
assert sum(pow(x, E, P) for x in shuf) % P == r
assert (10 * r - r) % P == 0
# 9r multiple of 37 with 0 <= r <= 36 forces r = 0
assert [x for x in range(P) if (9 * x) % P == 0] == [0]
assert gcd(9, 37) == 1

# Traps
assert 1**E == 1                                   # B: only the first term
assert len(range(1, P)) == 36                      # E: every term "is 1"
assert sum(pow(k, 36, P) for k in range(1, P)) % P == 36   # fun fact: power 36 -> 36
assert E % 36 != 0
assert 36 - 1 == 35                                # D: all-ones, one short
for k in range(1, P):                              # C: pairs k, 37-k equal (even power)
    assert pow(k, E, P) == pow(P - k, E, P)
assert (P - 1) // 2 == 18
assert pow(1, E, P) + pow(36, E, P) != 1           # a pair is not "worth one" (1 + 1 = 2)
assert 36 % P == P - 1 and pow(36, E, P) == pow(-1, E) % P == 1 and (pow(1, E, P) + pow(36, E, P)) % P == 2  # 36 acts like -1
assert all(pow(k, 72, P) == 1 for k in range(1, P)) and pow(2, E, P) != 1  # k^36 isn't the ONLY power leaving 1; k^100 doesn't
assert set(choices) - {0} == {1, 18, 35, 36}

# Variant: 1^50 + ... + 14^50 mod 13 -> 1
Q, F = 13, 50
V = sum(k**F for k in range(1, 15))
assert V % Q == 1
assert 27 == 2 * 13 + 1 and pow(3, 3, Q) == 1
assert pow(27, 16, Q) == 1 and pow(3, 48, Q) == 1 and pow(3, 50, Q) == 9
assert pow(9, 50, Q) == pow(3, 100, Q) == 3 and pow(27, 33, Q) == 1
assert 1 + 9 + 3 == 13
vg, vs = [], set()
for a in range(1, Q):
    if a in vs:
        continue
    g = [a, 3 * a % Q, 9 * a % Q]
    vs |= set(g); vg.append(g)
    assert sum(x**F for x in g) % Q == 0
assert len(vg) == 4 and vs == set(range(1, Q))
print("variant groups:", vg)
assert sum(k**F for k in range(1, 13)) % Q == 0
assert 13**F % Q == 0 and 14 % Q == 1 and 14**F % Q == 1
print("all checks pass; answer", S % P, "variant", V % Q)
