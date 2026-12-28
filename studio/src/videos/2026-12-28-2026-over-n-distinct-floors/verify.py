"""Checks for 2026-12-28-2026-over-n-distinct-floors (amc_practice_amc10_mixed_template:c4-065)."""
import json
import math
from fractions import Fraction as F
from pathlib import Path

N = 2026
val = {n: N // n for n in range(1, N + 1)}
answer = len(set(val.values()))
choices = [44, 45, 88, 89, 90]
assert answer == 89 and choices.index(answer) == 3  # bank correct_index 3 (D)
assert answer < 100  # intro

# sol1-list
assert [val[n] for n in (1, 2, 3)] == [2026, 1013, 675]
assert val[1] - val[2] == 1013 and val[2] - val[3] == 338  # "drop by hundreds"
assert val[1013] == 2 and all(val[n] == 1 for n in range(1014, N + 1)) and N - 1014 + 1 > 1000
assert 45 ** 2 == 2025 < N < 46 ** 2

# sol1-drop
for n in range(1, N):
    assert F(N, n) - F(N, n + 1) == F(N, n * (n + 1))
assert F(N, 2) == 1013

# sol1-small: drops > 1 up to n = 44, so n = 1..45 are all different
assert 44 * 45 == 1980 and F(N, 1980) > 1
assert all(F(N, n * (n + 1)) > 1 and val[n] > val[n + 1] for n in range(1, 45))
first = {val[n] for n in range(1, 46)}
assert len(first) == 45 and min(first) == 45 == val[45]

# sol1-big: drops < 1 from n = 45 on
assert 45 * 46 == 2070 > N
assert all(F(N, n * (n + 1)) < 1 and val[n] - val[n + 1] in (0, 1) for n in range(45, N))
second = {val[n] for n in range(46, N + 1)}
assert val[46] == 44 and val[N] == 1 and second == set(range(1, 45)) and not first & second
assert (val[52], val[53], val[54]) == (38, 38, 37)  # zoom inset: stays, down 1

# sol2: the window of n for a value v is (N/(v+1), N/v]
window = {v: [n for n in val if val[n] == v] for v in range(1, N + 1)}
assert window[10] == list(range(185, 203))
assert F(N, 11) > 184 and F(N, 10) < 203
for v in range(1, N + 1):
    width = F(N, v) - F(N, v + 1)
    assert width == F(N, v * (v + 1))
    if v <= 44:
        assert width > 1 and window[v]
    else:
        assert width < 1 and len(window[v]) <= 1 and all(n <= 45 for n in window[v])
assert window[45] == [45] and window[44] == [46]

# traps
assert len(second) == 44  # A: small values only
assert len(first) == 45  # B: n up to 45 only
assert len({val[n] for n in range(1, 45)}) + 44 == 88  # C: first group stopped at n = 44
assert 45 + 45 == 90  # E: 45 in both groups
assert max(second) == 44

# variant: 300 -> 33 (the parent's variant is 1000 -> 62)
M = 300
vv = {n: M // n for n in range(1, M + 1)}
assert len(set(vv.values())) == 33 == 17 + 16
assert 17 ** 2 == 289 < M < 18 ** 2 and 16 * 17 == 272 < M < 306 == 17 * 18
a, b = {vv[n] for n in range(1, 18)}, {vv[n] for n in range(18, M + 1)}
assert len(a) == 17 and min(a) == 17 == vv[17] and vv[18] == 16 and b == set(range(1, 17))

# recap rule, for every number up to 2999: up to the root all new; after it, steps of 0 or 1 down to 1
for m in range(1, 3000):
    s = math.isqrt(m)
    v = [m // n for n in range(1, m + 1)]
    assert len(set(v[:s])) == s and v[-1] == 1
    assert all(x - y in (0, 1) for x, y in zip(v[s:], v[s + 1:]))

# script shape
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58
print("all checks pass: 89 (D); variant 300 -> 33")

# sol2 window pictures: value 40 only at n = 50, value 50 only at n = 40
assert window[40] == [50] and window[50] == [40]
