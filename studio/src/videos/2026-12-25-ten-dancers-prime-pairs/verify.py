"""Checks every number in narration.json / brief.md: brute force first, then each solution's branches."""
import json, os
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
prime = lambda n: n > 1 and all(n % d for d in range(2, n))


def pairings(nums):
    """Every way to split nums into unordered pairs."""
    if not nums:
        yield []
        return
    a, rest = nums[0], nums[1:]
    for b in rest:
        for p in pairings([x for x in rest if x != b]):
            yield [(a, b)] + p


def dances(n):
    """All-prime pairings of 1..n, as {odd: even} maps (brute force, no parity assumption)."""
    out = []
    for p in pairings(list(range(1, n + 1))):
        if all(prime(a + b) for a, b in p):
            assert all((a + b) % 2 for a, b in p)
            m = {}
            for a, b in p:
                m[a], m[b] = b, a
            out.append(m)
    return out


W = dances(10)
choices = [12, 18, 20, 24, 26]
assert len(W) == 26 == choices[4]
n_ = lambda **k: sum(all(w[int(a[1:])] == b for a, b in k.items()) for w in W)  # n_(d5=2, d7=4)

# Grid
odds, evens = range(1, 10, 2), range(2, 11, 2)
sums = {a + b for a in odds for b in evens}
assert sums == set(range(3, 20, 2)) and {s for s in sums if not prime(s)} == {9, 15}
opn = {a: [b for b in evens if prime(a + b)] for a in odds}
assert opn == {1: [2, 4, 6, 10], 3: [2, 4, 8, 10], 5: [2, 6, 8], 7: [4, 6, 10], 9: [2, 4, 8, 10]}
refuse = {b: [a for a in odds if not prime(a + b)] for b in evens}
assert refuse == {2: [7], 4: [5], 6: [3, 9], 8: [1, 7], 10: [5]}

# Solution 1
assert (n_(d5=2, d7=4), n_(d5=2, d7=10), n_(d5=2, d7=6)) == (2, 2, 4) and n_(d5=2) == 8
assert n_(d5=2, d7=4, d1=6) == 2 and n_(d5=2, d7=10, d1=6) == 2
assert n_(d5=2, d7=6, d1=4) == n_(d5=2, d7=6, d1=10) == 2
assert n_(d5=6, d7=4) == n_(d5=6, d7=10) == 4 and n_(d5=6) == 8
assert n_(d5=6, d7=4, d1=2) == n_(d5=6, d7=4, d1=10) == n_(d5=6, d7=10, d1=2) == n_(d5=6, d7=10, d1=4) == 2
assert n_(d5=8, d7=4, d1=6) == n_(d5=8, d7=4) == 2 == n_(d5=8, d7=10) == n_(d5=8, d7=10, d1=6)
assert n_(d5=8, d7=6) == 6 and n_(d5=8) == 10

# Solution 2
assert all(n_(d5=2, d6=a, d8=b) == 2 for a in (1, 7) for b in (3, 9))
assert all(sum(w[5] == 6 and w[8] == a and w[2] == b for w in W) == 2
           for a in (3, 9) for b in {1, 3, 9} - {a})
assert n_(d5=8, d6=7) == 6 and n_(d5=8, d6=1) == 4
assert n_(d5=8, d6=1, d2=3) == n_(d5=8, d6=1, d2=9) == 2

# Traps
assert 8 * 3 == 24 and 26 - n_(d5=8, d7=6) == 20 and sum(map(len, opn.values())) == 18
assert len([(a, b) for a in opn[3] for b in opn[9] if a != b]) == 12
assert max(Counter((w[3], w[9]) for w in W).values()) > 1  # the rest is not forced

# Variant: 1 to 8
V = dances(8)
assert len(V) == 6
v = lambda **k: [w for w in V if all(w[int(a[1:])] == b for a, b in k.items())]
row = {a: [b for b in range(2, 9, 2) if prime(a + b)] for a in range(1, 8, 2)}
col = {b: [a for a in range(1, 8, 2) if prime(a + b)] for b in range(2, 9, 2)}
assert row == {1: [2, 4, 6], 3: [2, 4, 8], 5: [2, 6, 8], 7: [4, 6]}
assert [k for k, x in {**row, **col}.items() if len(x) == 2] == [7, 8] and min(map(len, col.values())) == 2
assert len(v(d7=4)) == len(v(d7=6)) == 3
assert [(w[3], w[5]) for w in v(d7=4, d1=2)] == [(8, 6)] and len(v(d7=4, d1=6)) == 2
assert [(w[3], w[5]) for w in v(d7=6, d1=2)] == [(4, 8)] and len(v(d7=6, d1=4)) == 2

# Script shape
n = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass: answer", len(W), "| variant", len(V), "| lines", len(lines))
