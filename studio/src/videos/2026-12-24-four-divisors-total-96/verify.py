"""c1-235: how many numbers have exactly 4 divisors adding up to 96? Answer 3 (index 2, C). Variant total 120 -> 2."""
import json, os
from math import isqrt, prod

T, V = 96, 120
CHOICES, IDX = [1, 2, 3, 4, 5], 2
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
prime = lambda n: n > 1 and all(n % d for d in range(2, isqrt(n) + 1))
four = lambda t: [n for n in range(1, t + 1) if len(divs(n)) == 4 and sum(divs(n)) == t]   # n <= divisor sum
pairs = lambda t: [(a, t // a) for a in divs(t) if a * a <= t]
good = lambda t: [(a - 1, b - 1) for a, b in pairs(t) if a != b and prime(a - 1) and prime(b - 1)]
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
S = {s["id"]: s["lines"] for s in N["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
def says(scene, i, *nums):
    line = S[scene][i].lower()
    for n in nums: assert w(n) in line, (scene, i, n, line)

ans = four(T)
assert ans == [62, 69, 77] and len(ans) == CHOICES[IDX]
# shapes: exactly 4 divisors <=> p*q or p^3
for n in range(1, 2000):
    ps = [p for p in range(2, n + 1) if n % p == 0 and prime(p)]
    assert (len(divs(n)) == 4) == ((len(ps) == 2 and prod(ps) == n) or (len(ps) == 1 and ps[0] ** 3 == n))
says("sol1-shape", 1, *divs(15), 4); assert len(divs(15)) == 4
says("sol1-shape", 3, *divs(8)); assert len(divs(8)) == 4
# cubes
cube = lambda p: sum(divs(p ** 3))
assert cube(2) < cube(3) == 40 < T < V < cube(5) == 156
says("sol1-cube", 0, *divs(27), 40); says("sol1-cube", 1, 156, T)
# rectangle
for p in range(2, 40):
    for q in range(p + 1, 40):
        if prime(p) and prime(q): assert sum(divs(p * q)) == (1 + p) * (1 + q)
assert (1 + 3) * (1 + 5) == 24 == sum(divs(15)); says("sol1-rect", 3, 4, 6, 24)
# table
P = pairs(T)
assert P == [(1, 96), (2, 48), (3, 32), (4, 24), (6, 16), (8, 12)] and 10 * 10 > T
says("sol1-table", 1, *[x for p in P for x in p])
assert [k for k in range(1, 10) if T % k] == [5, 7, 9]; says("sol1-table", 2, 5, 7, 9, len(P))
assert [a - 1 for a, _ in P[:2]] == [0, 1]
for k, (a, b) in enumerate(P[2:]):
    says("sol1-table", 4 + k, a, b, a - 1, b - 1)
    if prime(a - 1) and prime(b - 1): says("sol1-table", 4 + k, (a - 1) * (b - 1))
assert not prime(15) and [p * q for p, q in good(T)] == ans
assert S["sol1-table"][-1] == "Three numbers! Choice C."
# ladder: every prime p with 1 + p <= 9
L = [p for p in range(2, 9) if prime(p)]
assert L == [2, 3, 5, 7] and all(T % (p + 1) == 0 for p in L)
Q = [T // (p + 1) - 1 for p in L]; assert Q == [31, 23, 15, 11] and [q for q in Q if not prime(q)] == [15]
says("sol2", 2, 2, 3, 32, 31, 4, 24, 23); says("sol2", 3, 5, 6, 16, 15, 7, 8, 12, 11)
# traps: A stop at 62; B lose 8x12; D keep 6x16; E keep every pair but 1x96
G = good(T)
assert G[0] == (2, 31) and 2 * 31 == 62 and len(G[:1]) == CHOICES[0]
assert len([g for g in G if g != (7, 11)]) == CHOICES[1] and 7 * 11 == 77
assert len(G) + 1 == CHOICES[3] and len(divs(5 * 15)) == 6
assert len(P[1:]) == CHOICES[4] and len(divs(1 * 47)) == 2 and 2 * 48 == T
# variant
assert four(V) == [87, 95] and good(V) == [(3, 29), (5, 19)]
assert 10 * 12 == V < 11 * 11; says("variant-answer", 0, 40, 156, 10, 11); assert S["variant-answer"][3] == "Two numbers!" and len(four(V)) == 2
bad = [a for a, b in pairs(V) if not (prime(a - 1) and prime(b - 1))]
assert bad == [1, 2, 3, 5, 8, 10]; says("variant-answer", 2, *bad); says("variant-answer", 1, 4, 30, 3, 29, 6, 20, 5, 19)
says("variant-answer", 4, 87, 95, V)
# rectangle figure (schematic): 1-strip is 100 px, p-strip 500, q-strip 700; not a scale drawing of any solution
assert all(abs(700 / 500 - q / p) > 0.1 for p, q in G + good(V)) and abs(500 / 100 - 7) >= 2
print("ok:", ans, "->", len(ans), "| variant", four(V))
