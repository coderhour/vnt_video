"""Checks every number in the video. Bank: amc_practice_amc10_number_theory_template:c4-124 -> A, 32."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def root4(x):
    """Whole fourth root of x, or None (exact integer search)."""
    lo, hi = 1, 1 << (x.bit_length() // 4 + 1)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        lo, hi = (mid, hi) if mid**4 <= x else (lo, mid - 1)
    return lo if lo**4 == x else None


N = range(1, 101)
good = [n for n in N if root4(n ** (n + 2))]
CHOICES = [32, 35, 50, 52, 100]
assert len(good) == 32 == CHOICES[0]

# hook, piles
assert root4(10**12) == 1000 == 2**3 * 5**3 and root4(9**11) is None
assert 9**11 == 3**22 and 22 == 4 * 5 + 2

# solution 1: three cases
c1 = [n for n in N if (n + 2) % 4 == 0]
assert c1 == list(range(2, 99, 4)) and len(c1) == 25 and set(c1) <= set(good)
assert [n for n in good if n % 4 == 0] == [4, 16, 36, 64, 100]
assert [n for n in good if n % 2] == [1, 81]
assert [n for n in N if root4(n)] == [1, 16, 81]
assert all((n + 2) % 4 == 2 for n in N if n % 4 == 0)

# solution 2: n^(n+2) = (n^q)^4 * n^r, only n^r matters; rows n = 1, 2, 3, 0 mod 4
assert 9**11 == (9**2) ** 4 * 9**3 and 9**3 == 729 and 5**4 < 729 < 6**4
assert [(row + 2) % 4 for row in (1, 2, 3, 4)] == [3, 0, 1, 2]
for n in N:
    assert bool(root4(n ** (n + 2))) == bool(root4(n ** ((n + 2) % 4)))
assert [sum(n % 4 == r for n in good) for r in (1, 2, 3, 0)] == [2, 25, 0, 5]
assert 81 == 1 + 4 * 20  # row 1, box 21

# traps
odd_squares = [n for n in N if n % 2 and int(n**0.5) ** 2 == n]
assert odd_squares == [1, 9, 25, 49, 81]
assert [25 + 5 + 2, 25 + 5 + 5, 25 + 25, 25 + 25 + 2, 100] == CHOICES
assert 8**10 == 2**30 and 30 % 4 == 2 and root4(8**10) is None

# variant: n^(n+1), 1..50
V = [n for n in range(1, 51) if root4(n ** (n + 1))]
assert len(V) == 17 == 12 + 4 + 1
assert [n for n in V if n % 4 == 3] == list(range(3, 48, 4))
assert [n for n in V if n % 4 == 1] == [1, 9, 25, 49]
assert [n for n in V if n % 2 == 0] == [16]

# script limits
s = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in s["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(s["captions"]) <= set(lines)
print("all checks pass:", len(lines), "lines")
