"""Check: integers k for which x^2 - kx + 6k = 0 has an integer solution (amc10 mock test c1-048), every number the video says."""
import json
from math import isqrt
from pathlib import Path


def good_ks(m, lim=5000):
    """Brute force on the discriminant: k such that x^2 - kx + mk has at least one integer root."""
    out = []
    for k in range(-lim, lim + 1):
        D = k * k - 4 * m * k
        if D >= 0 and isqrt(D) ** 2 == D and any((k + e * isqrt(D)) % 2 == 0 for e in (1, -1)):
            out.append(k)
    return out


def by_roots(m, lim=2000):
    """Second brute force: r^2 = k(r - m), run over the root r. (r - m) | m^2, so |r| <= m^2 + m is enough."""
    assert lim >= m * m + m
    return sorted({r * r // (r - m) for r in range(-lim, lim + 1) if r != m and r * r % (r - m) == 0})


def pairs(n):
    pos = [(u, n // u) for u in range(1, isqrt(n) + 1) if n % u == 0]
    return pos, [(-u, -v) for u, v in pos]


K = good_ks(6)
assert K == by_roots(6) and len(K) == 10
choices = [5, 8, 9, 10, 18]
assert choices[3] == 10                                           # bank correct_index 3 = D

# Solution 1: (r - 6)(s - 6) = 36, k = 12 + u + v
pos, neg = pairs(36)
assert pos == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and len(neg) == 5
ks = [12 + u + v for u, v in pos + neg]
assert ks == [49, 32, 27, 25, 24, -25, -8, -3, -1, 0]             # the k column in brief.md
assert sorted(ks) == K and len(set(ks)) == 10
for (u, v), k in zip(pos + neg, ks):
    r, s = u + 6, v + 6
    assert r + s == k and r * s == 6 * k
    assert all(x * x - k * x + 6 * k == 0 for x in (r, s))        # both roots are integers
    assert (r - 6) * (s - 6) == r * s - 6 * r - 6 * s + 36 == 36
assert (4 + 6, 9 + 6) == (10, 15) and 10 + 15 == 25 and 10 * 15 == 150 == 6 * 25   # opening example
assert (-6 + 6, -6 + 6) == (0, 0) and 12 - 6 - 6 == 0             # k = 0: x^2 = 0

# Solution 2: d = r - 6, k = d + 12 + 36/d (d = 0 would need 36 = 0)
ds = [d for d in range(-36, 37) if d and 36 % d == 0]
assert len([d for d in ds if d > 0]) == 9 and len(ds) == 18
kd = {d: d + 12 + 36 // d for d in ds}
assert sorted(set(kd.values())) == K and kd[4] == kd[9] == 25
assert all(k * d == (d + 6) ** 2 == d * d + 12 * d + 36 for d, k in kd.items())
assert all([e for e in ds if kd[e] == k] == sorted({d, 36 // d}) for d, k in kd.items())
assert [d for d in ds if d * d == 36] == [-6, 6]
assert 18 - 2 == 16 and 16 // 2 == 8 and 8 + 2 == 10

# Traps
assert len(pos) == 5                                              # A: positive pairs only
assert len([p for p in pos + neg if p[0] != p[1]]) == 8           # B: no equal pairs
assert len([k for k in K if k != 0]) == 9                         # C: k = 0 left out
assert len(ds) == 18                                              # E: every divisor by itself

# Variant: x^2 - kx + 4k = 0
V = good_ks(4)
vp, vn = pairs(16)
assert vp == [(1, 16), (2, 8), (4, 4)] and len(vn) == 3
vk = [8 + u + v for u, v in vp + vn]
assert vk == [25, 18, 16, -9, -2, 0] and sorted(vk) == V == by_roots(4) and len(V) == 6
assert (2 + 4, 8 + 4) == (6, 12) and 6 + 12 == 18 and 6 * 12 == 72 == 4 * 18

# Script limits
lines = [l for s in json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95
print("ok", len(lines), "lines")
