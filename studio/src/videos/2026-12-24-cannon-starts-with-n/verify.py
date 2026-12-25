"""Verify every number spoken in 2026-12-24-cannon-starts-with-n (bank amc_practice_amc8_counting_template:c1-249)."""
import re
from itertools import permutations, combinations
from math import factorial as f
def rows(w): return {"".join(p) for p in permutations(w)}
def touch(r, c=None): return sum(a == b and c in (None, a) for a, b in zip(r, r[1:]))

choices, ci = [6, 12, 18, 24, 36], 2
def ok(w, c): return {r for r in rows(w) if r[0] == c and touch(r, c) == 0}
good = ok("CANNON", "N")
assert len(good) == 18 == choices[ci] and "CANNON"[0] == "C" and "NN" in "CANNON"
pairs = {tuple(i + 1 for i, c in enumerate(r) if c == "N")[1:] for r in good}
assert pairs == {(3, 5), (3, 6), (4, 6)}
assert 3*2*1 == 6 and len(pairs)*6 == 18
# solution 2: four places, front one forced, two of the other three
def places(w, c):
    rest = w.replace(c, ""); n = len(rest); out = set()
    for p in permutations(rest):
        for g in combinations(range(1, n + 1), 2):
            out.add("".join((c if i == 0 or i in g else "") + (p[i] if i < n else "") for i in range(n + 1)))
    return out
assert places("CANNON", "N") == good and len(list(combinations(range(3), 2))) == 3
# traps as spoken
four = list(combinations([3, 4, 5, 6], 2))
assert len(four) == 6 and 6*6 == 36 == choices[4] and sum(b - a == 1 for a, b in four) == 3
no_start = [r for r in rows("CANNON") if touch(r) == 0]
assert len(no_start) == 24 == 4*6 == choices[3]
assert 2*6 == 12 == choices[1] and 1*6 == 6 == choices[0] and (3, 5) in pairs
# variant BELIEVE
v = ok("BELIEVE", "E")
assert len(v) == 144 and places("BELIEVE", "E") == v and 4*3*2*1 == 24 and 4*3 == 12 and 12 // 2 == 6 and 24*6 == 144
print("ok: 18 (C), variant 144")
