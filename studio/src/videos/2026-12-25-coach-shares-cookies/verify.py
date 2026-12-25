"""Checks every number in narration.json / brief.md for amc_practice_amc10_number_theory_template:c1-309."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def ns(k):
    """All positive n that work. n + 1 divides k + 1 forces n <= k; search past it so the claim itself is tested."""
    return [n for n in range(1, 2 * k + 50) if (n * n + k) % (n + 1) == 0]


def divs(x):
    return [d for d in range(1, x + 1) if x % d == 0]


N = {k: ns(k) for k in range(1, 1001)}

# Answer (brute force) and the divisor rule for every k
hits = [k for k in N if len(N[k]) == 4]
assert hits == [15, 80, 624]
CHOICES = [2, 3, 4, 5, 6]
assert CHOICES.index(len(hits)) == 1  # B
assert all([n + 1 for n in N[k]] == divs(k + 1)[1:] for k in N)

# Solution 1: sharing n rows of n among n + 1 people leaves one
assert all(n * n == (n + 1) * (n - 1) + 1 for n in range(1, 200))
assert divs(8) == [1, 2, 4, 8] and N[7] == [1, 3, 7]
five = [x for x in range(1, 2402) if len(divs(x)) == 5]
assert five == [2**4, 3**4, 5**4, 7**4] == [16, 81, 625, 2401]
for x in five:
    one, p, m, q, sq = divs(x)
    assert m * m == sq == x and p * p == m and p * q == x and len(divs(p)) == 2

# Solution 2
assert all(n * n + k == (n * n - 1) + (k + 1) for n in range(1, 30) for k in range(1, 30))
assert N[15] == [1, 3, 7, 15] and [(n * n + 15) // (n + 1) for n in N[15]] == [8, 6, 8, 15]
assert [n * n + 15 for n in N[15]] == [16, 24, 64, 240]

# Traps
fourths = [a**4 for a in range(1, 10) if a**4 <= 1001]
assert fourths == [1, 16, 81, 256, 625] and len(fourths) == 5  # D
assert len(divs(256)) == 9 and 6**4 == 1296 > 1001              # C keeps 256, E would need 6^4
assert len(fourths) - 1 == 4
assert len([x for x in (16, 81, 625) if x % 2]) == 2             # A
assert N[0 + 5] == [1, 2, 5] and len(divs(6)) == 4               # another 4-divisor example gives 3

# Variant: exactly two n, k from 1 to 200
v = [k for k in range(1, 201) if len(N[k]) == 2]
assert [k + 1 for k in v] == [4, 9, 25, 49, 121, 169] and len(v) == 6 and 17**2 == 289 > 201

# Packaging
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and ("CHAPTERS" in meta["description"] or "0:00 " in meta["description"])
print("ok", len(lines), "lines; longest", max(map(len, lines)), "; title", len(meta["title"]))
