"""Checks every number in the video. Bank: amc_practice_amc10_algebra_template:c6-076 -> D, 176."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def root(x, k):
    """Whole k-th root of x, or None (exact integer search)."""
    lo, hi = 1, 1 << (x.bit_length() // k + 1)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        lo, hi = (mid, hi) if mid**k <= x else (lo, mid - 1)
    return lo if lo**k == x else None


N = range(1, 1001)
CHOICES = [166, 171, 175, 176, 180]
good = [n for n in N if root(n**n, 6)]
assert len(good) == 176 == CHOICES[3]

# solution 1: two tests, 2 x 2 table
for n in N:
    sq, cu = bool(root(n**n, 2)), bool(root(n**n, 3))
    assert sq == (n % 2 == 0 or bool(root(n, 2)))
    assert cu == (n % 3 == 0 or bool(root(n, 3)))
    assert (sq and cu) == (n in good)
assert 10**10 == (10**5) ** 2 and 9**9 == (9**4) ** 2 * 9 and 9**4 == 81**2
assert 2**6 == 64 == 8**2 == 4**3
box = lambda two, three: [n for n in good if (n % 2 == 0) == two and (n % 3 == 0) == three]
assert box(True, True) == list(range(6, 1001, 6)) and len(box(True, True)) == 166 == 1000 // 6
assert box(False, True) == [9, 81, 225, 441, 729] == [r * r for r in (3, 9, 15, 21, 27)] and 33**2 == 1089
assert box(True, False) == [8, 64, 512, 1000] == [r**3 for r in (2, 4, 8, 10)] and 6**3 == 216
assert box(False, False) == [1]
assert [n for n in N if root(n, 6)] == [1, 64, 729] and 4**6 > 1000
assert 166 + 5 + 4 + 1 == 176

# solution 2: copies x n
assert 8**8 == 2**24 == 16**6 and 24 == 6 * 4
assert 10**10 == 2**10 * 5**10 and 10 == 6 * 1 + 4 and root(10**10, 6) is None
assert 9**9 == 3**18 == 27**6

# traps
cubes = [n for n in N if root(n, 3) and n % 6]
assert cubes == [1, 8, 27, 64, 125, 343, 512, 729, 1000]
assert [166, 166 + 4 + 1, 166 + 5 + 4, 176, 166 + 5 + len(cubes)] == CHOICES
assert 27**27 == 3**81 and root(27**27, 2) is None and root(27**27, 6) is None

# variant: tenth power, n <= 100
V = [n for n in range(1, 101) if root(n**n, 10)]
assert len(V) == 13 == 10 + 1 + 1 + 1
assert sorted(set(V) - set(range(10, 101, 10))) == [1, 25, 32]
assert 32 == 2**5 and 3**5 == 243 and 25 == 5**2 and 15**2 == 225 and 2**10 == 1024

# script limits
s = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in s["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(s["captions"]) <= set(lines)
print("all checks pass:", len(lines), "lines")
