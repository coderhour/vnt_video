"""Verify every number spoken in 2026-12-24-not-first-not-last-row (bank amc_practice_amc8_mixed_template:c1-482)."""
import re
from itertools import permutations, combinations
from math import factorial as f
def rows(w): return {"".join(p) for p in permutations(w)}
def touch(r, c=None): return sum(a == b and c in (None, a) for a, b in zip(r, r[1:]))

choices, ci = [72, 78, 96, 102, 114], 1
def groups(w, a, b):
    R = rows(w); A = {r for r in R if r[0] == a}; B = {r for r in R if r[-1] == b}
    return len(R), len(A), len(B), len(A & B), len(R - A - B)
n, a, b, both, good = groups("ABCDE", "A", "B")
assert (n, a, b, both, good) == (120, 24, 24, 6, 78) and good == choices[ci] == n - a - b + both
G = [r for r in rows("ABCDE") if r[0] != "A" and r[-1] != "B"]
assert "BACDE" in G and "ACDEB"[0] == "A" and "ACDEB"[-1] == "B"
# solution 2
assert sum(r[0] == "B" for r in G) == 24 and sum(r[0] in "CDE" for r in G) == 54 == 3*3*6
assert {r[0] for r in G} == set("BCDE")
assert all(len({r[-1] for r in G if r[0] == x}) == 3 for x in "CDE") and 24 + 54 == 78
# traps as spoken
assert n - a - b == 72 == choices[0]
assert n - a == 96 == choices[2]
assert n - a + both == 102 == choices[3]
assert n - both == 114 == choices[4]
# variant MATH
assert groups("MATH", "M", "H") == (24, 6, 6, 2, 14) and 24 - 6 - 6 + 2 == 14
print("ok: 78 (B), variant 14")
