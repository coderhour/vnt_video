"""Checks for amc_practice_amc10_counting_template:c1-104 (answer C = 1632)."""
import json
from itertools import combinations, permutations
from math import factorial as f
from pathlib import Path


def rows(names):
    return ["".join(p) for p in permutations(names)]


def adj(row, pair):
    return pair in row or pair[::-1] in row


def good(row, rules):
    return not any(adj(row, r) for r in rules)


RULES = ["AB", "BC", "CD"]  # E, F, G = Eve, Finn, Gus are free
R7 = rows("ABCDEFG")
assert len(R7) == 5040
ans = sum(good(r, RULES) for r in R7)
choices = [720, 1152, 1632, 1680, 2112]
assert ans == 1632 and choices.index(ans) == 2  # correct_index
assert 5040 - ans > 5040 / 2                    # hook: more than half are ruled out

# Solution 1: every count on screen
one = [sum(adj(r, x) for r in R7) for x in RULES]
assert one == [1440] * 3 and 2 * f(6) == 1440
two = {(x, y): sum(adj(r, x) and adj(r, y) for r in R7) for x, y in combinations(RULES, 2)}
assert two == {("AB", "BC"): 240, ("AB", "CD"): 480, ("BC", "CD"): 240}
assert 2 * f(5) == 240 and 2 * 2 * f(5) == 480
three = [r for r in R7 if all(adj(r, x) for x in RULES)]
assert len(three) == 48 == 2 * f(4) and all("ABCD" in r or "DCBA" in r for r in three)
assert 3 * 1440 == 4320 and 240 + 240 + 480 == 960 and 5040 - 4320 + 960 - 48 == 1632

# Solution 2: save Ben for last
R6 = rows("ACDEFG")
ok6 = [r for r in R6 if not adj(r, "CD")]
assert len(R6) == 720 and len(R6) - len(ok6) == 240 and len(ok6) == 480


def gaps(r):
    """Gap g = just before person g (0..6); Ben may not touch A or C."""
    return [g for g in range(7) if not set(r[max(g - 1, 0):g + 1]) & set("AC")]


touch = [r for r in ok6 if adj(r, "AC")]
assert sum(adj(r, "AC") for r in R6) == 240
assert sum("ACD" in r or "DCA" in r for r in R6) == 48 and len(touch) == 192
assert all(len(gaps(r)) == (4 if adj(r, "AC") else 3) for r in ok6)
built = {r[:g] + "B" + r[g:] for r in ok6 for g in gaps(r)}
assert built == {r for r in R7 if good(r, RULES)}
assert 480 - 192 == 288 and 288 * 3 == 864 and 192 * 4 == 768 and 864 + 768 == 1632

# Traps
assert 5040 - 4320 == 720                    # A: never add back
assert 5040 - 4320 + 240 + 240 - 48 == 1152  # B: two-block overlap left out
assert 5040 - 4320 + 960 == 1680             # D: last 48 skipped
assert 5040 - 4320 + 3 * 480 - 48 == 2112    # E: every overlap as 480

# Variant: six people, Ann not next to Ben, Cal or Dee
V = rows("ABCDEF")
star = ["AB", "AC", "AD"]
assert sum(good(r, star) for r in V) == 144
assert [sum(adj(r, x) for r in V) for x in star] == [240] * 3 and 720 - 3 * 240 == 0
assert all(sum(adj(r, x) and adj(r, y) for r in V) == 48 for x, y in combinations(star, 2))
assert not any(all(adj(r, x) for x in star) for r in V) and 3 * 48 == 144

# Example rows drawn on screen (see brief.md)
broken = lambda r: [x for x in RULES if adj(r, x)]
assert broken("BDACEFG") == []
assert broken("EABFCGD") == ["AB"]
assert broken("EABCFDG") == ["AB", "BC"] and broken("EBCDFAG") == ["BC", "CD"]
assert broken("EABFCDG") == ["AB", "CD"] and broken("EABCDFG") == RULES
assert gaps("EAFCGD") == [0, 5, 6] and broken("EAFCGBD") == []
assert gaps("EACFDG") == [0, 4, 5, 6] and broken("EACFBDG") == []
assert [x for x in star if adj("EBACFD", x)] == ["AB", "AC"]
assert good("AEBCDF", star)

n = json.loads((Path(__file__).parent / "narration.json").read_text())
L = [l for s in n["scenes"] for l in s["lines"]]
assert len(L) <= 60, len(L)
for l in L:
    assert len(l.replace("<short pause> ", "")) <= 104, (len(l), l)
print("all checks pass: 1632, variant 144,", len(L), "lines")
