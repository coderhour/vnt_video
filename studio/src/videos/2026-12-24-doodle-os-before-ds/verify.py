"""Verify every number spoken in 2026-12-24-doodle-os-before-ds (bank amc_practice_amc8_counting_template:c1-256)."""
import re
from itertools import permutations, combinations
from math import factorial as f
def rows(w): return {"".join(p) for p in permutations(w)}
def touch(r, c=None): return sum(a == b and c in (None, a) for a, b in zip(r, r[1:]))

from collections import Counter
choices, ci = [15, 30, 45, 60, 90], 1
def before(r, a, b): return r.rindex(a) < r.index(b)
allr = rows("DOODLE")
good = {r for r in allr if before(r, "O", "D")}
assert len(allr) == 180 == 720 // 2 // 2 and f(6) == 720 and len(good) == 30 == choices[ci]
assert "OLODED" in good and "DOODLE" not in good and "DOODLE"[0] == "D"
C = Counter(re.sub("[LE]", "", r) for r in allr)
assert len(C) == 6 and set(C.values()) == {30} and 180 // 6 == 30
assert {k for k in C if k[0] == "O"} == {"OODD", "ODOD", "ODDO"}
swap = str.maketrans("OD", "DO")
assert {k for k in C if k[0] == "D"} == {k.translate(swap) for k in C if k[0] == "O"}
# solution 2
assert len({(r.index("L"), r.index("E")) for r in good}) == 30 == 6*5
# traps as spoken
assert 180 // 4 == 45 == choices[2]
assert 180 // 2 == 90 == choices[4]
ends = [k for k in C if k[0] == "O" and k[-1] == "D"]
assert set(ends) == {"OODD", "ODOD"} and sum(C[k] for k in ends) == 60 == choices[3]
assert len(list(combinations(range(6), 2))) == 15 == choices[0] and 15*2 == 30
# variant RACCOON
V = rows("RACCOON")
assert len(V) == 1260 and sum(before(r, "C", "O") for r in V) == 210 == 7*6*5
print("ok: 30 (B), variant 210")
