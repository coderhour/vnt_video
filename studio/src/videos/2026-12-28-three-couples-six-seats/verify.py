"""Verify amc_practice_amc10_counting_template:c1-411 (three couples, round table of 6, no partners adjacent,
rotations equal), its trap stories and the variant. Runs from any directory."""
import json
from itertools import permutations
from math import factorial as f
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINES = {s["id"]: s["lines"] for s in json.loads((HERE / "narration.json").read_text())["scenes"]}


def adj(p, a, b):
    n = len(p)
    return (p.index(a) - p.index(b)) % n in (1, n - 1)


def rings(people):
    """Every seating once per rotation class: first person pinned at chair 0 (chairs clockwise)."""
    return [(people[0], *r) for r in permutations(people[1:])]


C = [("Ivy", "Ian"), ("Nora", "Ned"), ("Tess", "Tom")]
P = [x for c in C for x in c]
R = rings(P)
# pinning is the same as counting rotation classes directly
assert len({min(p[i:] + p[:i] for i in range(6)) for p in permutations(P)}) == len(R) == 120 == 5 * 4 * 3 * 2 * 1
glued = lambda p, cs: sum(adj(p, *c) for c in cs)
good = [p for p in R if glued(p, C) == 0]
assert len(good) == 32
choices = [16, 32, 48, 64, 88]
assert choices.index(len(good)) == 1  # B = bank correct_index

# Solution 1
for c in C:
    assert sum(adj(p, *c) for p in R) == 48 == 2 * f(4) and f(4) == 24
assert 3 * 48 == 144 > 120
for i in range(3):
    two = [c for j, c in enumerate(C) if j != i]
    assert sum(glued(p, two) == 2 for p in R) == 24 == 6 * 4 and f(3) == 6
assert 3 * 24 == 72
assert sum(glued(p, C) == 3 for p in R) == 16 == 2 * 8
assert 1 - 3 + 3 == 1  # an all-glued seating still counts once after the add-back
assert 120 - 144 + 72 - 16 == 32

# Solution 2: Ivy at chair 0, Ian's chair
by = {k: [p for p in good if p[k] == "Ian"] for k in range(1, 6)}
assert [len(by[k]) for k in range(1, 6)] == [0, 8, 16, 8, 0]
couple = {x: i for i, c in enumerate(C) for x in c}
for p in by[3]:  # across: pairs (1,2) and (4,5) each hold one person from each couple
    assert couple[p[1]] != couple[p[2]] and couple[p[4]] != couple[p[5]]
assert 2 * 2 * 2 * 2 == 16
for p in by[2]:  # row 3-4-5, middle 4, lone chair 1
    assert couple[p[4]] == couple[p[1]] and couple[p[3]] == couple[p[5]]
assert len({p[4] for p in by[2]}) == 4 and 4 * 2 == 8 and 16 + 8 + 8 == 32

# Traps
assert 120 - 144 + 72 == 48  # C: stops after adding back the pairs
assert len(by[3]) == 16      # A: only Ian straight across; also the all-glued count (above)
assert 48 + 16 == 64         # D: last step added, not subtracted
bad = sum(glued(p, C) >= 1 for p in R)
assert bad == 88 and 32 + 88 == 120  # E: the bad seatings

# Seatings drawn (brief.md)
assert ("Ivy", "Nora", "Tom", "Ian", "Ned", "Tess") in good                       # asked
thumb = ("Ivy", "Tess", "Ned", "Nora", "Ian", "Tom")
assert [c for c in C if adj(thumb, *c)] == [("Nora", "Ned")]                        # one touching pair

# Variant: Hazel, two single friends, two couples, 7 chairs
VC = C[1:]
V = rings(["Hazel", "Zoe", "Max", "Nora", "Ned", "Tess", "Tom"])
assert len(V) == 720 == f(6)
for c in VC:
    assert sum(adj(p, *c) for p in V) == 240 == 2 * 120 and f(5) == 120
assert 2 * 240 == 480
assert sum(glued(p, VC) == 2 for p in V) == 96 == 24 * 4 and f(4) == 24
vgood = [p for p in V if glued(p, VC) == 0]
assert len(vgood) == 336 == 720 - 480 + 96
assert ("Hazel", "Nora", "Tess", "Zoe", "Ned", "Tom", "Max") in vgood

# Script contract
assert LINES["sol1-end"][-1] == "Thirty-two! Choice B."
assert LINES["variant-answer"][-1] == "Three hundred thirty-six!"
assert LINES["question"][-1] == ("Choice A: sixteen. Choice B: thirty-two. Choice C: forty-eight. "
                                 "Choice D: sixty-four. Choice E: eighty-eight.")
assert sum(map(len, LINES.values())) <= 58
print("all checks pass: answer 32 (choice B), variant 336")
