"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from math import gcd, lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
R = range(1, 101)

def passes(n, gap=12, k=3):
    return k * lcm(n, n + gap) < n * (n + gap)

# Answer, straight from the definition
good = [n for n in R if passes(n)]
assert len(good) == 33
assert [25, 32, 33, 41, 50][2] == len(good)

# Hook and first example
assert (lcm(7, 19), lcm(8, 20)) == (133, 40) and gcd(7, 19) == 1 and gcd(8, 20) == 4
assert 8 * 20 == 160 and 160 // 4 == 40 and gcd(2, 5) == 1
assert lcm(12, 24) == 24 and 12 * 24 == 288 and 288 // 3 == 96 and 12 in good

# Solution 1: gcd(n, n+12) = gcd(n, 12); rows of twelve
assert all(gcd(n, n + 12) == gcd(n, 12) == gcd(n + 12, 12) for n in R)
assert all(lcm(n, n + 12) == n * (n + 12) // gcd(n, n + 12) for n in R)
assert [k for k in range(1, 13) if 12 % k == 0] == [1, 2, 3, 4, 6, 12]
assert good == [n for n in R if gcd(n, 12) > 3]
assert [gcd(n, 12) for n in range(1, 13)] == [1, 2, 3, 4, 1, 6, 1, 4, 3, 2, 1, 12]
assert [n for n in range(1, 13) if n in good] == [4, 6, 8, 12]
assert 8 * 12 == 96 and sum(n <= 96 for n in good) == 32
assert [n for n in good if n > 96] == [100] and 100 % 12 == 4

# Solution 2: multiples of 4 or 6
m4, m6 = {n for n in R if n % 4 == 0}, {n for n in R if n % 6 == 0}
assert (len(m4), len(m6), len(m4 & m6)) == (25, 16, 8) and 16 * 6 == 96
assert m4 & m6 == {n for n in R if n % 12 == 0} == set(range(12, 97, 12))
assert sorted(m4 | m6) == good

# Traps
assert lcm(6, 18) == 18 and F(6 * 18, 3) == 36                  # A: 6 passes
assert 25 + 16 == 41                                            # D
assert sum(3 * lcm(n, n + 12) <= n * (n + 12) for n in R) == 50  # E: "<=" (gcd 3 let in)
assert lcm(3, 15) == 15 == F(3 * 15, 3) and not passes(3)
assert sum(n % 3 == 0 for n in R) == 33 and lcm(4, 16) == 16 < F(64, 3) and passes(4)

# Variant: gap 18
v = [n for n in R if passes(n, 18)]
assert [k for k in range(1, 19) if 18 % k == 0] == [1, 2, 3, 6, 9, 18]
s6, s9 = set(range(6, 101, 6)), set(range(9, 101, 9))
assert (len(s6), len(s9), sorted(s6 & s9)) == (16, 11, [18, 36, 54, 72, 90])
assert v == sorted(s6 | s9) and len(v) == 22 == 16 + 11 - 5

# Script shape
f = HERE / "narration.json"
if f.exists():
    nar = json.loads(f.read_text())
    lines = [l for sc in nar["scenes"] for l in sc["lines"]]
    assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
    assert all(len(l.split()) <= 21 for l in lines), [l for l in lines if len(l.split()) > 21]
    print(len(lines), "lines")
print("all checks pass: 33 (C), variant 22")
