"""Brute-force checks for 2026-12-25-picky-doubles-matches (question c5-149 and the variant)."""
import json
from itertools import permutations
from pathlib import Path

fs = frozenset


def pairings(items):
    if not items:
        yield fs()
        return
    a, rest = items[0], items[1:]
    for b in rest:
        for tail in pairings([x for x in rest if x != b]):
            yield tail | {fs((a, b))}


AB, CD = fs("AB"), fs("CD")

# Main question, straight from the definition: seat all 8! orders, erase every name that doesn't exist
setups = {fs((fs((fs(p[0:2]), fs(p[2:4]))), fs((fs(p[4:6]), fs(p[6:8]))))) for p in permutations("ABCDEFGH")}
teams = lambda s: fs().union(*s)
ok = lambda t: AB not in t and CD not in t
good = [s for s in setups if ok(teams(s))]
assert len(setups) == 315 == 105 * 3
assert len(good) == 234 == 78 * 3

# Solution 1: sets of teams
T = list(pairings(list("ABCDEFGH")))
assert len(T) == len(set(T)) == 105 == 7 * 5 * 3 * 1
assert all(sum(teams(s) == t for s in setups) == 3 for t in T)
ab, cd = [t for t in T if AB in t], [t for t in T if CD in t]
both = [t for t in ab if CD in t]
assert len(ab) == len(cd) == 15 == 5 * 3 * 1 and len(both) == 3
assert 105 - 15 - 15 == 75 and 75 + 3 == sum(map(ok, T)) == 78

# Solution 2: Ann's partner
by = {p: sum(ok(t) and fs(("A", p)) in t for t in T) for p in "BCDEFGH"}
assert by == {"B": 0, "C": 15, "D": 15, "E": 12, "F": 12, "G": 12, "H": 12}
assert 2 * 15 == 30 and 15 - 3 == 12 and 4 * 12 == 48 and 30 + 48 == 78

# Traps: named matches (x2), named teams in each match (x2 x2)
named_matches = {(fs((fs(p[0:2]), fs(p[2:4]))), fs((fs(p[4:6]), fs(p[6:8])))) for p in permutations("ABCDEFGH")}
assert len(named_matches) == 630
assert sum(ok(m[0] | m[1]) for m in named_matches) == 468 == 2 * 234
named_teams = {fs(((fs(p[0:2]), fs(p[2:4])), (fs(p[4:6]), fs(p[6:8])))) for p in permutations("ABCDEFGH")}
assert sum(ok(fs(t for m in s for t in m)) for s in named_teams) == 936 == 4 * 234

# The bank's key
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c5-149":
            return x
        x = list(x.values())
    if isinstance(x, list):
        return next((r for r in map(find, x) if r), None)


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"] == [rf"\({n}\)" for n in (234, 315, 468, 630, 936)] and q["correct_index"] == 0

# Variant: 6 players, 3 teams, one team rests
V = list(pairings(list("ABCDEF")))
assert len(V) == 15 == 5 * 3 * 1
assert sum(AB in t for t in V) == sum(CD in t for t in V) == 3
assert sum(AB in t and CD in t for t in V) == 1
assert sum(map(ok, V)) == 10 == 15 - 3 - 3 + 1
assert len({(t, rest) for t in V if ok(t) for rest in t}) == 30

# Script limits
N = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for sc in N["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and all(len(l) <= 110 for l in lines), [l for l in lines if len(l) > 102]
assert all(k in lines for k in N["captions"])
print("all checks pass;", len(lines), "lines")
