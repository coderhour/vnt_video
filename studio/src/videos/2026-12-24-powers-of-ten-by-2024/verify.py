"""Checks every number used in narration.json / brief.md (c2-060: remainders of 10^n divided by 2024)."""
import json
from itertools import combinations
from math import lcm, prod
from pathlib import Path


def walk(m):
    """Remainders of 10, 10^2, ... up to the first repeat: (list, index in the list where the loop starts)."""
    seen, r = [], 10 % m
    while r not in seen:
        seen.append(r)
        r = r * 10 % m
    return seen, seen.index(r)


# Main question
L, tail = walk(2024)
brute = {pow(10, n, 2024) for n in range(1, 5001)}
assert set(L) == brute and len(L) == 24 and tail == 2
assert L == [10, 100, 1000, 1904, 824, 144, 1440, 232, 296, 936, 1264, 496, 912, 1024, 120, 1200, 1880, 584,
             1792, 1728, 1088, 760, 1528, 1112], L
assert L[tail] == 1000 and 11120 - 5 * 2024 == 1000 and pow(10, 25, 2024) == 1000
assert 10000 - 4 * 2024 == 1904 and 4 * 2024 == 8096
assert 19040 - 9 * 2024 == 824 and 9 * 2024 == 18216
assert 2024 - len(L) == 2000  # remainders never hit

# Solution 2
assert 2024 == 8 * 11 * 23 == 8 * 253
assert 10**5 - 10**2 == 99900 == 100 * 999
for a, b in combinations(range(1, 80), 2):  # same remainder <=> three zeros and a gap that is a multiple of 22
    assert ((10**b - 10**a) % 2024 == 0) == (a >= 3 and (b - a) % 22 == 0)
assert 10 % 8 == 2 and 100 % 8 == 4 and 1000 % 8 == 0
assert all((10**k - 1) % 11 == (0 if k % 2 == 0 else 9) for k in range(1, 60))
W, t = walk(23)
assert t == 0 and W == [10, 8, 11, 18, 19, 6, 14, 2, 20, 16, 22, 13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1], W
assert all(W[i] + W[i + 11] == 23 for i in range(11)) and 10 * 22 - 9 * 23 == 13 == 23 - 10
assert min(k for k in range(1, 99) if (10**k - 1) % 23 == 0) == 22 and lcm(2, 22) == 22

# Traps
choices = [22, 23, 24, 44, 46]
assert choices[2] == len(L) and 22 + 1 == 23 and 2 * 22 == 44 and 44 + 2 == 46
assert (10**25 - 10**3) % 2024 == 0  # so 44 steps are two laps of the same loop

# Variant: 1232
V, vt = walk(1232)
assert 1232 == 16 * 7 * 11 and V == [10, 100, 1000, 144, 208, 848, 1088, 1024, 384] and vt == 3
assert len(V) == 9 == len({pow(10, n, 1232) for n in range(1, 2001)})
assert [pow(10, n, 16) for n in range(1, 5)] == [10, 4, 8, 0]
assert walk(7) == ([3, 2, 6, 4, 5, 1], 0) and 999999 == 7 * 142857 == 11 * 90909
assert 10000 - 8 * 1232 == 144 and 3840 - 3 * 1232 == 144

n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
long = [l for l in lines if len(l) > 105]
assert not long, long
print("all checks pass;", len(lines), "lines")
