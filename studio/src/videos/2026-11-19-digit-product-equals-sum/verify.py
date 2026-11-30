"""Verify 2026-11-19-digit-product-equals-sum (amc_practice_amc8_number_theory_template:c1-691).

How many four-digit numbers have a digit product equal to their digit sum?
Brute force all 9000 four-digit numbers, then check every number the narration says:
the zero rule, the biggest-digit bound, the five trios, the list by first digit,
the placing count, every trap story as spoken, and the five-digit variant.
"""
from itertools import permutations, combinations_with_replacement
from math import prod

CHOICES = [4, 6, 12, 18, 24]
CORRECT_INDEX = 2


def works(n):
    d = [int(c) for c in str(n)]
    return prod(d) == sum(d)


# ---------- brute force ----------
good = [n for n in range(1000, 10000) if works(n)]
print("four-digit numbers that work:", len(good), good)
assert len(good) == 12 == CHOICES[CORRECT_INDEX]
sets = {tuple(sorted(str(n))) for n in good}
assert sets == {("1", "1", "2", "4")}, sets

# asked: example 1231 -> product 6, sum 7 (close, but no)
assert prod([1, 2, 3, 1]) == 6 and sum([1, 2, 3, 1]) == 7

# sol1-zero: any zero digit -> product 0, sum >= 1 (first digit >= 1)
for n in range(1000, 10000):
    if "0" in str(n):
        assert not works(n)

# sol1-bound: sorted digits a<=b<=c<=d (no zeros): sum <= 4d, product = d*abc, so abc <= 4
for n in good:
    a, b, c, d = sorted(int(x) for x in str(n))
    assert a + b + c + d <= 4 * d and a * b * c <= 4

# sol1-test: the five trios with product <= 4, each tested as spoken
trios = [t for t in combinations_with_replacement(range(1, 10), 3) if prod(t) <= 4]
assert trios == [(1, 1, 1), (1, 1, 2), (1, 1, 3), (1, 1, 4), (1, 2, 2)], trios
found = []
for t in trios:
    p, s = prod(t), sum(t)
    # p*d = s + d  ->  d = s / (p - 1)
    sols = [d for d in range(max(t), 10) if p * d == s + d]
    print("trio", t, ": product", p, "x d, sum d +", s, "-> d =", "none" if p == 1 else f"{s}/{p-1}", "valid:", sols)
    found += [t + (d,) for d in sols]
# spoken: 1,1,1: d vs d+3 never; 1,1,2: 2d = d+4 -> 4; 1,1,3: 3d = d+5 -> 2.5;
# 1,1,4: 4d = d+6 -> 2 < 4 fails; 1,2,2: 4d = d+5 -> 5/3 not whole
assert (prod((1, 1, 2)), sum((1, 1, 2))) == (2, 4) and 2 * 4 == 4 + 4
assert 5 / 2 == 2.5 and 6 / 3 == 2 and 2 < 4 and 5 % 3 != 0
assert found == [(1, 1, 2, 4)]
assert prod((1, 1, 2, 4)) == 8 == sum((1, 1, 2, 4))

# sol1-list: by first digit 6 + 3 + 3
by_first = {f: sorted(n for n in good if str(n)[0] == f) for f in "124"}
print("by first digit:", by_first)
assert [len(by_first[f]) for f in "124"] == [6, 3, 3]
assert 3 * 2 * 1 == 6 and 6 + 3 + 3 == 12

# sol2: place the 4 (4 spots), then the 2 (3 spots), ones fill the rest (1 way)
assert 4 * 3 * 1 == 12

# ---------- traps (as spoken) ----------
# E 24: all four digits treated as different: 4*3*2*1 orders
orders = list(permutations("1124"))
assert len(orders) == 4 * 3 * 2 * 1 == 24 == CHOICES[4]
assert len(set(orders)) == 12 == 24 // 2  # swapping the two ones gives the same number
# B 6: divide by two twice
assert 24 // 2 // 2 == 6 == CHOICES[1]
# A 4: place the four, keep 1, 1, 2 stuck in that order
stuck = {s for s in set(orders) if [c for c in s if c != "4"] == ["1", "1", "2"]}
assert len(stuck) == 4 == CHOICES[0]
# D 18: let 1,1,3,3 in too: product 9, sum 8; its six orders push 12 up to 18
assert prod((1, 1, 3, 3)) == 9 and sum((1, 1, 3, 3)) == 8
o1133 = sorted({"".join(s) for s in permutations("1133")})
print("orders of 1133:", o1133)
assert len(o1133) == 6 and 12 + 6 == 18 == CHOICES[3]

# ---------- variant: five-digit numbers ----------
vgood = [n for n in range(10000, 100000) if works(n)]
vsets = sorted({tuple(sorted(int(x) for x in str(n))) for n in vgood})
print("five-digit:", len(vgood), "sets:", vsets)
assert vsets == [(1, 1, 1, 2, 5), (1, 1, 1, 3, 3), (1, 1, 2, 2, 2)]
assert len(vgood) == 40
# bound: sum <= 5d, so the four smaller digits multiply to 5 or less
quads = [q for q in combinations_with_replacement(range(1, 10), 4) if prod(q) <= 5]
assert quads == [(1, 1, 1, 1), (1, 1, 1, 2), (1, 1, 1, 3), (1, 1, 1, 4), (1, 1, 1, 5), (1, 1, 2, 2)], quads
vfound = [q + (d,) for q in quads for d in range(max(q), 10) if prod(q) * d == sum(q) + d]
assert sorted(vfound) == sorted(vsets)
assert (prod((1, 1, 1, 2, 5)), sum((1, 1, 1, 2, 5))) == (10, 10)
assert (prod((1, 1, 1, 3, 3)), sum((1, 1, 1, 3, 3))) == (9, 9)
assert (prod((1, 1, 2, 2, 2)), sum((1, 1, 2, 2, 2))) == (8, 8)
cnt = {s: len({p for p in permutations(s)}) for s in vsets}
print("orders per set:", cnt)
assert cnt[(1, 1, 1, 2, 5)] == 5 * 4 == 20          # five spots for the 5, four for the 2
assert cnt[(1, 1, 1, 3, 3)] == 5 * 4 // 2 == 10     # two spots for the threes, halve for the swap
assert cnt[(1, 1, 2, 2, 2)] == 5 * 4 // 2 == 10     # two spots for the ones, same way
assert 20 + 10 + 10 == 40
assert 40 not in CHOICES

# recap rule: when product == sum (no zeros), the digits other than the biggest multiply to <= digit count
for L in (2, 3, 4, 5):
    for n in range(10 ** (L - 1), 10 ** L):
        if works(n):
            ds = sorted(int(x) for x in str(n))
            assert prod(ds[:-1]) <= L

print("all checks pass")
