"""Checks for 2026-12-15-coefficients-hit-2024 (amc_practice_amc10_algebra_template:c2-031).

Q: How many polynomials P(x) with every coefficient 0, 1 or 2 satisfy P(2) = 2024?
Choices 33, 45, 46, 47, 1013; correct_index 2 -> 46.
"""
import itertools
from functools import lru_cache

N = 2024


def brute(n, digits=(0, 1, 2)):
    """All coefficient lists (a0, a1, ..., ak) with sum a_i 2^i = n (trailing zeros dropped)."""
    k = n.bit_length()  # 2^k > n, so no coefficient on x^k or higher can be nonzero
    out = set()
    for coefs in itertools.product(digits, repeat=max(k, 1)):
        if sum(a << i for i, a in enumerate(coefs)) == n:
            c = list(coefs)
            while c and c[-1] == 0:
                c.pop()
            out.add(tuple(c))
    return out


# --- brute force ---
sols = brute(N)
assert len(sols) == 46, len(sols)
choices = [33, 45, 46, 47, 1013]
assert choices.index(len(sols)) == 2  # bank correct_index

# --- warm-up: P(2) = 4 -> x^2, 2x, x + 2 ---
assert brute(4) == {(0, 0, 1), (0, 2), (2, 1)}

# --- the recurrence (Solution 1) ---
@lru_cache(None)
def ways(n):
    if n < 0:
        return 0
    if n == 0:
        return 1  # everything left is zero: one way
    if n % 2:
        return ways((n - 1) // 2)          # constant must be 1
    return ways(n // 2) + ways(n // 2 - 1)  # constant 0 or 2


for n in range(0, 300):
    assert ways(n) == max(len(brute(n)), 1)  # brute(0) = {()} (the zero polynomial)
assert ways(N) == 46
# peel step: constant 0 -> Q(2)=1012, constant 2 -> Q(2)=1011
assert (N - 0) // 2 == 1012 and (N - 2) // 2 == 1011
# every solution's constant term is 0 or 2
assert {s[0] if s else 0 for s in sols} == {0, 2}

# --- the tally ladder (top-down), rows (big, small): (tally_big, tally_small) ---
ladder = [((1012, 1011), (1, 1)), ((506, 505), (1, 2)), ((253, 252), (1, 3)), ((126, 125), (4, 3)),
          ((63, 62), (4, 7)), ((31, 30), (11, 7)), ((15, 14), (18, 7)), ((7, 6), (25, 7)),
          ((3, 2), (32, 7)), ((1, 0), (39, 7))]
tally = {N: 1}
rows = []
while any(k > 0 for k in tally):
    new = {}
    for k, t in tally.items():
        if k == 0:
            new[0] = new.get(0, 0) + t  # finished
            continue
        kids = [(k - 1) // 2] if k % 2 else [k // 2, k // 2 - 1]
        for c in kids:
            new[c] = new.get(c, 0) + t
    tally = new
    rows.append(dict(tally))
for (pair, tl), r in zip(ladder, rows):
    assert pair[0] == pair[1] + 1  # each row is two neighbours
    assert r == {pair[0]: tl[0], pair[1]: tl[1]}, (pair, r)
assert rows[len(ladder)] == {0: 46}
assert 39 + 7 == 46
# the pair rule: big even -> (L, L+R); big odd -> (L+R, R); matches every step
for (p, (L, R)), (_, nxt) in zip(ladder, ladder[1:]):
    assert nxt == ((L, L + R) if p[0] % 2 == 0 else (L + R, R)), p
# each row's tallies really are ways-counts weighted: sum tally*ways = 46
for (p, (L, R)) in ladder:
    assert L * ways(p[0]) + R * ways(p[1]) == 46

# --- Solution 2: binary walk, digits of 2024 read from the right, start (1, 0) ---
def walk(n):
    L, R = 1, 0
    seen = []
    for d in reversed(bin(n)[2:]):
        L, R = (L, L + R) if d == '0' else (L + R, R)
        seen.append((L, R))
    return L, seen


assert bin(N)[2:] == '11111101000'
assert walk(N)[1] == [(1, 1), (1, 2), (1, 3), (4, 3), (4, 7), (11, 7), (18, 7), (25, 7), (32, 7), (39, 7), (46, 7)]
assert walk(N)[1][:10] == [tl for _, tl in ladder]  # same tallies as the ladder
assert walk(N)[0] == 46
# bigger number of each row = 2024 halved and rounded down; its parity = binary digit from the right
bigs = [N >> k for k in range(11)]
assert bigs == [2024, 1012, 506, 253, 126, 63, 31, 15, 7, 3, 1]
assert [b % 2 for b in bigs] == [int(d) for d in reversed('11111101000')]
for n in range(1, 3000):
    assert walk(n)[0] == ways(n)

# --- traps ---
assert ways(2025) == ways(1012) == 33 and len(brute(2025)) == 33   # choice A
assert walk(1012)[0] == 33 and bin(1012)[2:] == '1111110100'
assert sum(1 for s in sols if 2 not in s) == 1   # the plain binary one; dropping it gives 45
assert 46 - 1 == 45 and 46 + 1 == 47
assert len(brute(N, digits=(0, 1, 2, 3))) == 1013   # choice E: threes allowed
assert 1012 + 1 == 1013

# --- variant: P(2) = 40 -> 11 ---
assert len(brute(40)) == 11 and ways(40) == 11
assert bin(40)[2:] == '101000'
assert walk(40)[1] == [(1, 1), (1, 2), (1, 3), (4, 3), (4, 7), (11, 7)]
assert brute(40) >= {(0, 0, 0, 1, 0, 1), (0, 0, 0, 1, 2)}  # x^5 + x^3 and 2x^4 + x^3

print("all checks pass: 46 (choice C); variant P(2)=40 -> 11")

# --- extra on-screen numbers ---
assert 1024 + 512 + 256 + 128 + 64 + 32 + 8 == 2024 and (0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1) in sols  # plain binary one
assert walk(1012)[1] == [(1, 1), (1, 2), (3, 2), (3, 5), (8, 5), (13, 5), (18, 5), (23, 5), (28, 5), (33, 5)]
assert len(bin(10 ** 6)) - 2 == 20
assert 2025 % 2 == 1 and (2025 - 1) // 2 == 1012
print("extra checks pass")
