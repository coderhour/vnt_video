"""Verify 2026-12-24-six-flags-in-a-row (amc_practice_amc8_mixed_template:c1-494).
Row of 2 red, 2 blue, 2 green flags, no equal neighbors. Answer 30 (choice C). Variant RRBBGY -> 84."""
from collections import Counter
from itertools import combinations, permutations
from math import factorial as F

CHOICES, CORRECT = [6, 24, 30, 36, 90], 2
word = lambda s: "".join(dict(red="R", blue="B", green="G")[w] for w in s.split(", "))
def rows(s): return {"".join(p) for p in permutations(s)}
def touch(t): return {a for a, b in zip(t, t[1:]) if a == b}
def glued(cs, pool): return sum(set(cs) <= touch(t) for t in pool)


ALL = rows("RRBBGG")
GOOD = {t for t in ALL if not touch(t)}
ANS = len(GOOD)
assert ANS == 30 == CHOICES[CORRECT]
assert word("red, blue, red, green, blue, green") in GOOD
assert not any(t.startswith(word("red, blue, blue")) for t in GOOD)

# ---- Solution 1: 6 starts x 5 finishes
starts = Counter(t[:2] for t in GOOD)
assert len(starts) == 3 * 2 == 6 and set(starts.values()) == {5}
fin = {t[2:] for t in GOOD if t[:2] == "RB"}
assert Counter("RRBBGG") - Counter("RB") == Counter("RBGG")
assert {f[0] for f in fin} == {"R", "G"}
c1, c2 = [f for f in fin if f[0] == "R"], [f for f in fin if f[0] == "G"]
assert c1 == ["R" + word("green, blue, green")]
assert Counter(f[1] for f in c2) == {"R": 2, "B": 2}      # fourth flag: red or blue, then two orders
for x in "RB":
    left = "".join((Counter("RBG") - Counter(x)).elements())
    assert len(set(left)) == 2 and x not in left
assert len(c1) == 1 and len(c2) == 2 * 2 == 4 and 1 + 4 == 5 and 6 * 5 == ANS

# ---- Solution 2: glue
assert F(6) == 720 and 720 // 2 // 2 // 2 == 90 == len(ALL)
assert all(glued(c, ALL) == F(5) // 4 == 120 // 4 == 30 for c in "RBG") and 90 - 3 * 30 == 0
two = [glued(p, ALL) for p in combinations("RBG", 2)]
assert two == [F(4) // 2] * 3 == [12] * 3 and sum(two) == 36
assert glued("RBG", ALL) == F(3) == 3 * 2 * 1 == 6 and 36 - 6 == ANS
assert len(list(combinations("RBG", 1))) == len(list(combinations("RBG", 2))) == 3   # -3, +3 for a triple-touch row

# ---- Traps
assert len(ALL) == CHOICES[4]
assert 90 - 90 + 36 == CHOICES[3]
assert 36 - 6 - 6 == CHOICES[1]
assert len(starts) == CHOICES[0]

# ---- Variant RRBBGY
V = rows("RRBBGY")
assert len(V) == 720 // 4 == 180
assert glued("R", V) == glued("B", V) == F(5) // 2 == 60 and 60 + 60 == 120
assert glued("RB", V) == F(4) == 24
VA = sum(not touch(t) for t in V)
assert VA == 180 - 120 + 24 == 84
print("answer", ANS, "(C); variant", VA, "; all checks pass")
