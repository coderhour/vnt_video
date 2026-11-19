"""Verify 2026-11-18-bike-roads-a-to-b (amc_practice_amc8_counting_template:c1-479).

Mia rides from A to B, never using a road twice (towns may repeat). Brute force: every trail
from A that ends at B.  Roads: A-C, C-B, top loop C-P-Q-C, bottom loop C-R-S-C.
"""
from collections import Counter
from math import comb

CHOICES = [1, 5, 7, 9, 13]
CORRECT_INDEX = 4


def trails(edges, start, end):
    """All trails (no repeated road) from start that finish at end."""
    adj = {}
    for i, (u, v) in enumerate(edges):
        adj.setdefault(u, []).append((v, i))
        adj.setdefault(v, []).append((u, i))
    out = []

    def go(node, used, path):
        if node == end:
            out.append(path)  # B has one road, so arriving at B ends the ride
            return
        for nxt, i in adj[node]:
            if i not in used:
                go(nxt, used | {i}, path + [nxt])

    go(start, frozenset(), [start])
    return out


def loop_signature(path, loops):
    """Order in which loops are entered, e.g. ('top', 'bottom')."""
    seq = []
    for town in path:
        for name, towns in loops.items():
            if town in towns and (not seq or seq[-1] != name):
                seq.append(name)
    return tuple(seq)


# ---------- main question ----------
E = [("A", "C"), ("C", "B"), ("C", "P"), ("P", "Q"), ("Q", "C"), ("C", "R"), ("R", "S"), ("S", "C")]
LOOPS = {"top": {"P", "Q"}, "bottom": {"R", "S"}}
rides = trails(E, "A", "B")
for r in rides:
    print("  " + ", ".join(r))
n = len(rides)
print("rides:", n)
assert n == 13 and CHOICES[CORRECT_INDEX] == n

# a ride can't go C-P-C (same road back): every visit to P sits next to Q
for r in rides:
    for i, t in enumerate(r):
        if t in "PQRS":
            mate = {"P": "Q", "Q": "P", "R": "S", "S": "R"}[t]
            assert mate in (r[i - 1], r[i + 1])
    assert r.count("C") in (1, 2, 3)  # 1 = no loops, 2 = one loop, 3 = both loops
    assert r[-1] == "B" and r.count("B") == 1

# Solution 1: cases by loops ridden
by_case = Counter(len(loop_signature(r, LOOPS)) for r in rides)
sigs = Counter(loop_signature(r, LOOPS) for r in rides)
print("cases:", dict(sigs))
assert sigs[()] == 1
assert sigs[("top",)] == 2 and sigs[("bottom",)] == 2
assert sigs[("top", "bottom")] == 4 and sigs[("bottom", "top")] == 4
both = sigs[("top", "bottom")] + sigs[("bottom", "top")]
assert both == 2 * 2 * 2 == 8          # 2 orders x 2 directions x 2 directions
assert 1 + 2 + 2 + 8 == 13
# example ride shown on screen: bottom loop (S first), then top loop (P first)
assert ["A", "C", "S", "R", "C", "P", "Q", "C", "B"] in rides
# example in sol2: skip top, bottom loop R first
assert ["A", "C", "R", "S", "C", "B"] in rides

# Solution 2: 3 choices per loop (skip / one way / other way) = 9 plans,
# plans riding both loops (2 x 2 = 4) each get a second order -> +4
plans = 3 * 3
assert plans == 9
both_plans = 2 * 2
assert both_plans == 4
assert plans + both_plans == 13

# ---------- traps ----------
trap_A = 1                      # only the plain ride A, C, B (no loops)
trap_B = 1 + 2 + 2              # forgot rides using both loops
trap_C = 1 + 2 + 2 + 2          # both loops: only top-first / bottom-first, no directions
trap_D = 3 * 3                  # stopped at 3 x 3 plans, ignoring order
assert trap_D == 1 + 2 + 2 + 2 * 2  # same as counting both-loop rides as 2 x 2, no order
assert [trap_A, trap_B, trap_C, trap_D] == CHOICES[:4]
assert sigs[()] == trap_A
print("traps:", trap_A, trap_B, trap_C, trap_D)

# hook: ten fingers aren't enough
assert n > 10 and n - 10 == 3

# ---------- variant: a third loop at C (C-X-Y-C) ----------
EV = E + [("C", "X"), ("X", "Y"), ("Y", "C")]
LV = dict(LOOPS, third={"X", "Y"})
vr = trails(EV, "A", "B")
nv = len(vr)
print("variant rides:", nv)
vk = Counter(len(loop_signature(r, LV)) for r in vr)
print("variant by number of loops:", dict(vk))
assert vk[0] == 1
assert vk[1] == 3 * 2 == 6                       # pick the loop 3 ways, 2 directions
assert vk[2] == 3 * (2 * 2 * 2) == 24            # loop to skip 3 ways; 2 orders x 2 x 2 directions
assert vk[3] == (3 * 2 * 1) * (2 * 2 * 2) == 48  # 6 orders x 8 directions
assert nv == 1 + 6 + 24 + 48 == 79
assert comb(3, 2) == 3
assert nv not in CHOICES

print("all checks pass")
