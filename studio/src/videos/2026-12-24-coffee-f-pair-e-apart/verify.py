"""Verify every number spoken in 2026-12-24-coffee-f-pair-e-apart (bank amc_practice_amc8_counting_template:c1-237)."""
import re
from itertools import permutations, combinations
from math import factorial as f
def rows(w): return {"".join(p) for p in permutations(w)}
def touch(r, c=None): return sum(a == b and c in (None, a) for a, b in zip(r, r[1:]))

choices, ci = [24, 36, 48, 60, 96], 1
def split(w, g, a):
    """(rows with the g pair together, of those the a pair together, a pair apart)"""
    G = [r for r in rows(w) if g + g in r]
    return len(G), sum(a + a in r for r in G), sum(a + a not in r for r in G)
glued, bad, good = split("COFFEE", "F", "E")
assert (glued, bad, good) == (60, 24, 36) and good == choices[ci]
assert "FF" in "COFFEE" and "EE" in "COFFEE"           # COFFEE itself fails
assert 5*4*3*2*1 == 120 and 120 // 2 == glued and 4*3*2*1 == bad and glued - bad == good
# solution 2: every good row = an order of (FF, C, O) + the E's in two different places of four
G = {r for r in rows("COFFEE") if "FF" in r and "EE" not in r}
built = set()
for p in permutations(["FF", "C", "O"]):
    for gaps in combinations(range(4), 2):
        built.add("".join(("E" if i in gaps else "") + (p[i] if i < 3 else "") for i in range(4)))
assert built == G and f(3) == 6 and 4*3 // 2 == 6 and 6*6 == 36
# traps as spoken
assert choices[3] == glued and choices[0] == bad
assert 24 // 2 == 12 and 60 - 12 == choices[2]
assert 120 - 24 == choices[4]
# variant BALLOON
g, b, v = split("BALLOON", "L", "O")
assert (g, b, v) == (360, 120, 240) and 6*5*4*3*2 == 720 and 720 // 2 == g and f(5) == b and g - b == v
print("ok: 36 (B), variant 240")
