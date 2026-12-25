"""Brute-force checks for 2026-12-25-two-pairs-kept-apart (question c5-024 and the variant)."""
import json
from itertools import combinations
from math import comb
from pathlib import Path


def splits(people, size):
    if not people:
        yield ()
        return
    first, rest = people[0], people[1:]
    for mates in combinations(rest, size - 1):
        left = [p for p in rest if p not in mates]
        for tail in splits(left, size):
            yield (frozenset((first, *mates)), *tail)


def together(split, a, b):
    return any(a in t and b in t for t in split)


def team(split, p):
    return next(t for t in split if p in t)


# Main question: A..I = Ann, Bob, Cy, Di, Eli, Fay, Gus, Hana, Ivy
S = list(splits(list("ABCDEFGHI"), 3))
assert len(S) == len({frozenset(s) for s in S}) == 280 == (8 * 7 // 2) * (5 * 4 // 2)
ab = [s for s in S if together(s, "A", "B")]
cd = [s for s in S if together(s, "C", "D")]
both = [s for s in ab if together(s, "C", "D")]
good = [s for s in S if not together(s, "A", "B") and not together(s, "C", "D")]
assert len(ab) == len(cd) == 70 == 7 * 10
assert len(both) == 20 == 5 * 4
assert all(team(s, "A") != team(s, "C") for s in both)
assert 280 - 70 - 70 == 140 and 140 + 20 == len(good) == 160

# Solution 2 cases: how many of Cy, Di sit on the third team
third = lambda s: next(t for t in s if "A" not in t and "B" not in t)
case1 = [s for s in good if not third(s) & {"C", "D"}]
case2 = [s for s in good if len(third(s) & {"C", "D"}) == 1]
assert len(case1) == 40 == 2 * 5 * 4
assert len(case2) == 120 == 4 * 5 * (4 * 3 // 2)
for who, other in ("CD", "DC"):
    for host in "AB":
        assert sum(who in third(s) and other in team(s, host) for s in case2) == 30
assert len(case1) + len(case2) == 160

# Traps
assert len(S) - len(ab) == 210 and 140 - 20 == 120
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c5-024":
            return x
        x = list(x.values())
    if isinstance(x, list):
        return next((r for r in map(find, x) if r), None)


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(160\)"

# Variant: 8 people, two teams of 4, same rules
V = list(splits(list("ABCDEFGH"), 4))
vab = [s for s in V if together(s, "A", "B")]
vcd = [s for s in V if together(s, "C", "D")]
vboth = [s for s in vab if together(s, "C", "D")]
vgood = [s for s in V if not together(s, "A", "B") and not together(s, "C", "D")]
assert len(V) == 35 == comb(7, 3)
assert len(vab) == len(vcd) == 15 and len(vboth) == 7 == 6 + 1
assert len(vgood) == 12 == 2 * 6 == 35 - 15 - 15 + 7

# Script limits
N = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for sc in N["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
print("all checks pass;", len(lines), "lines")
