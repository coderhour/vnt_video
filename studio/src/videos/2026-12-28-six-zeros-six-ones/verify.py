"""Verify amc_practice_amc10_counting_template:c2-024 (six 0s and six 1s, no three equal digits in a row)
and every number the narration states. Run: python3 verify.py"""
import json
from itertools import combinations, groupby, product
from math import comb
from pathlib import Path

CHOICES = [104, 126, 145, 208, 924]
CORRECT_INDEX = 3


def strings(z, o):
    for c in combinations(range(z + o), z):
        yield "".join("0" if i in c else "1" for i in range(z + o))


def good(s):
    return "000" not in s and "111" not in s


def blocks(s, d):
    return sum(k == d for k, _ in groupby(s))


def cuts(n):
    """ways to write n as an ordered sum of 1s and 2s, grouped by number of parts"""
    out = {}
    for k in range(1, n + 1):
        for p in product((1, 2), repeat=k):
            if sum(p) == n:
                out.setdefault(k, []).append(p)
    return out


# ---- main answer (brute force) ----
every = list(strings(6, 6))
ok = [s for s in every if good(s)]
assert len(every) == comb(12, 6) == 924
assert len(ok) == 208 == CHOICES[CORRECT_INDEX]


def n(z, o, pool=ok):
    return sum(blocks(s, "0") == z and blocks(s, "1") == o for s in pool)


# ---- solution 1 ----
c6 = cuts(6)
assert {k: len(v) for k, v in c6.items()} == {3: 1, 4: 6, 5: 5, 6: 1}
assert c6[3] == [(2, 2, 2)] and all(p.count(2) == 2 for p in c6[4]) and all(p.count(2) == 1 for p in c6[5])
for s in ok:
    z, o = blocks(s, "0"), blocks(s, "1")
    assert abs(z - o) <= 1
    if z != o:  # the digit with more blocks starts and ends
        assert s[0] == s[-1] == ("0" if z > o else "1")
assert [n(k, k) for k in (3, 4, 5, 6)] == [2 * 1, 2 * 36, 2 * 25, 2 * 1]
assert 1 + 36 + 25 + 1 == 63 and 63 * 2 == 126
assert [n(3, 4), n(4, 5), n(5, 6)] == [1 * 6, 6 * 5, 5 * 1] == [6, 30, 5] == [n(4, 3), n(5, 4), n(6, 5)]
assert 6 + 30 + 5 == 41 and 41 * 2 == 82 and 126 + 82 == 208

# ---- solution 2: zeros first, ones in the gaps (k blocks of zeros, m blocks of ones) ----
gap = {k: [n(k, m) // len(c6[k]) for m in (k - 1, k, k + 1)] for k in c6}
assert gap == {4: [1, 6 * 2, 5], 5: [6, 5 * 2, 1], 3: [0, 1 * 2, 6], 6: [5, 1 * 2, 0]}
assert {k: sum(v) for k, v in gap.items()} == {4: 18, 5: 17, 3: 8, 6: 7}
assert 6 * 18 == 108 and 5 * 17 == 85 and 108 + 85 + 8 + 7 == 208
assert [sum(blocks(s, "0") == k for s in ok) for k in (4, 5, 3, 6)] == [108, 85, 8, 7]

# ---- traps ----
assert sum(blocks(s, "0") == blocks(s, "1") for s in ok) == 126 and 208 - 126 == 82
assert 63 + 82 == 145
assert sum(s[0] == "0" for s in ok) == sum(s[0] == "1" for s in ok) == 104

# ---- variant: five 0s and five 1s ----
v = [s for s in strings(5, 5) if good(s)]
assert len(v) == 84
c5 = cuts(5)
assert {k: len(x) for k, x in c5.items()} == {3: 3, 4: 4, 5: 1}
assert all(sorted(p) == [1, 2, 2] for p in c5[3]) and all(p.count(2) == 1 for p in c5[4])
assert [n(k, k, v) for k in (3, 4, 5)] == [18, 32, 2] and 9 + 16 + 1 == 26 and 26 * 2 == 52
assert [n(3, 4, v), n(4, 5, v)] == [12, 4] == [n(4, 3, v), n(5, 4, v)] and 12 + 4 == 16 and 16 * 2 == 32
assert 52 + 32 == 84

# ---- sample strings drawn in brief.md: (string, blocks of 0s, blocks of 1s) ----
for s, z, o in [("00 1 0 11 00 1 0 11", 4, 4), ("00 11 00 11 00 11", 3, 3), ("11 00 1 00 11 00 1", 3, 4),
                ("00 11 0 11 00 11 0", 4, 3), ("11 00 1 0 11 00 1 0", 4, 4), ("00 11 0 1 00 11 0 1", 4, 4),
                ("1 00 11 0 1 00 1 0 1", 4, 5)]:
    t = s.replace(" ", "")
    assert t in ok and (blocks(t, "0"), blocks(t, "1")) == (z, o) and len(s.split()) == z + o, s

# ---- script limits ----
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(nar["captions"]) <= set(lines)

print(f"all checks pass: answer 208 (choice D), variant 84, {len(lines)} lines")
