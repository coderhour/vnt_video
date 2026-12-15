"""verify.py for amc_practice_amc10_mock_test_template:c1-992 (2026-12-15-add-or-double-dots)."""
from math import gcd
from collections import deque

CHOICES = [63, 82, 86, 91, 100]
CORRECT_INDEX = 2
N = 10


def reach(n, k):
    """BFS from (1,1); moves never shrink a coordinate, so pruning at > n is exact."""
    moves = lambda x, y: [(x + y, y), (x, x + y), (k * x, y), (x, k * y)]
    seen = {(1, 1)}
    q = deque(seen)
    while q:
        p = q.popleft()
        for a, b in moves(*p):
            if a <= n and b <= n and (a, b) not in seen:
                seen.add((a, b))
                q.append((a, b))
    return seen


R = reach(N, 2)
assert len(R) == CHOICES[CORRECT_INDEX] == 86

# characterisation: gcd is a power of 2
def pow_of(g, k):
    while g % k == 0:
        g //= k
    return g == 1

pairs = [(a, b) for a in range(1, N + 1) for b in range(1, N + 1)]
assert R == {p for p in pairs if pow_of(gcd(*p), 2)}

# counts by gcd (spoken: 63, 19, 3, 1)
by = {g: sum(1 for p in pairs if gcd(*p) == g) for g in range(1, 11)}
assert (by[1], by[2], by[4], by[8]) == (63, 19, 3, 1)
assert 63 + 19 + 3 + 1 == 86
gcf4 = sorted(p for p in pairs if gcd(*p) == 4)
assert gcf4 == [(4, 4), (4, 8), (8, 4)]
assert [p for p in pairs if gcd(*p) == 8] == [(8, 8)]

# partner counts by bigger number (spoken: 2:1 3:2 4:2 5:4 6:2 7:6 8:4 9:6 10:4, total 31)
partners = {n: sum(1 for k in range(1, n) if gcd(k, n) == 1) for n in range(2, 11)}
assert partners == {2: 1, 3: 2, 4: 2, 5: 4, 6: 2, 7: 6, 8: 4, 9: 6, 10: 4}
assert sum(partners.values()) == 31 and 31 * 2 == 62 and 62 + 1 == 63
assert sum(partners[n] for n in range(2, 6)) == 9 and 9 * 2 == 18 and 18 + 1 == 19
assert sum(1 for a in range(1, 6) for b in range(1, 6) if gcd(a, b) == 1) == 19

# sample path (1,1)->(2,1)->(2,3)->(4,3), all legal moves
def legal(p, q, k=2):
    x, y = p
    return q in [(x + y, y), (x, x + y), (k * x, y), (x, k * y)]
path = [(1, 1), (2, 1), (2, 3), (4, 3)]
assert all(legal(path[i], path[i + 1]) for i in range(3))
assert (3, 3) not in R and (5, 10) not in R and gcd(3, 3) == 3 and gcd(5, 10) == 5

# undo chain for (3,7): (3,7)->(3,4)->(3,1)->(2,1)->(1,1), each reversed step is an adding move
chain = [(3, 7), (3, 4), (3, 1), (2, 1), (1, 1)]
assert all(legal(chain[i + 1], chain[i]) for i in range(4))
assert (3, 7) in R
# subtractive Euclid ends at (1,1) for every gcd-1 pair
def undo(a, b):
    while a != b:
        a, b = (a - b, b) if a > b else (a, b - a)
    return a, b
assert all(undo(*p) == (1, 1) for p in pairs if gcd(*p) == 1)
# (2,3) -> (4,3) -> (4,6)
assert legal((2, 3), (4, 3)) and legal((4, 3), (4, 6)) and (4, 6) in R
# every gcd-2^j pair is (2^j a, 2^j b) from a reachable coprime pair by doubling
assert all(p in R for p in pairs if gcd(*p) in (1, 2, 4, 8))

# Solution 2: blocked dots
m3 = [x for x in range(1, 11) if x % 3 == 0]; m5 = [x for x in range(1, 11) if x % 5 == 0]
assert len(m3) ** 2 == 9 and len(m5) ** 2 == 4
blocked3 = {(a, b) for a in m3 for b in m3}
blocked5 = {(a, b) for a in m5 for b in m5}
blocked7 = {(7, 7)}
assert not (blocked3 & blocked5) and not (blocked3 & blocked7) and not (blocked5 & blocked7)
blocked = blocked3 | blocked5 | blocked7
assert len(blocked) == 14 and 100 - 14 == 86
assert blocked == set(pairs) - R

# traps (spoken as "that's what you'd get if you...")
assert by[1] == 63                     # A: only GCF one (bank note)
assert by[1] + by[2] == 82             # B: stopped at GCF two
assert 100 - len(blocked3) == 91       # D: only blocked multiples of three
assert len(pairs) == 100               # E: every dot (bank note)
assert (5, 5) in blocked and (7, 7) in blocked and (2, 2) in R and (8, 8) in R

# Variant: moves (x+y,y), (x,x+y), (3x,y), (x,3y); grid 1..10 -> 71
V = reach(N, 3)
assert V == {p for p in pairs if pow_of(gcd(*p), 3)}
assert sum(1 for p in pairs if gcd(*p) == 3) == 7 and sum(1 for p in pairs if gcd(*p) == 9) == 1
assert sum(1 for a in range(1, 4) for b in range(1, 4) if gcd(a, b) == 1) == 7
assert len(V) == 63 + 7 + 1 == 71
assert 71 not in CHOICES

print("OK: answer 86 (choice C, index 2); variant 71")
