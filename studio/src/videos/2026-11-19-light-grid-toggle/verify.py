"""Verify 2026-11-19-light-grid-toggle (amc_practice_amc8_number_theory_template:c1-875).

4x4 grid, all off. Pressing a light switches every light in its row and its column
(itself once). Fewest presses so that ONLY the top-left light is on?
Choices: 1, 4, 6, 7, 16; correct_index 3 -> 7.
"""
from itertools import product

N = 4
CELLS = [(r, c) for r in range(N) for c in range(N)]
CHOICES = [1, 4, 6, 7, 16]
CORRECT_INDEX = 3


def hits(presses):
    """How many presses touch each light (press in its row or its column)."""
    return {(a, b): sum(1 for (r, c) in presses if r == a or c == b) for (a, b) in CELLS}


def lit(presses):
    return {cell for cell, h in hits(presses).items() if h % 2 == 1}


def show(on):
    return "\n".join(" ".join("#" if (r, c) in on else "." for c in range(N)) for r in range(N))


# --- brute force over all 2^16 press plans (each light pressed 0 or 1 times) ---
TARGET = {(0, 0)}
pattern_count = {}
best = None
solutions = []
for bits in product([0, 1], repeat=N * N):
    plan = [CELLS[i] for i in range(N * N) if bits[i]]
    on = frozenset(lit(plan))
    pattern_count[on] = pattern_count.get(on, 0) + 1
    if on == TARGET:
        solutions.append(plan)
assert len(solutions) == 1, solutions
answer = len(solutions[0])
assert answer == 7 and CHOICES[CORRECT_INDEX] == answer
print("answer:", answer, "plan:", sorted(solutions[0]))

# Every pattern is reached by exactly one plan (2^16 plans, 2^16 patterns).
assert 2 ** 16 == 65536
assert len(pattern_count) == 65536 and set(pattern_count.values()) == {1}
print("every one of 65536 patterns has exactly one plan")

# Pressing a light twice = not pressing it; order doesn't matter (hit counts only add).
seq = [(0, 0), (1, 2), (0, 0)]
assert lit(seq) == lit([(1, 2)])

# --- Solution 1: the cross (top row + left column) and its hit counts ---
cross = sorted({(0, c) for c in range(N)} | {(r, 0) for r in range(N)})
assert len(cross) == 7 and 4 + 4 - 1 == 7
h = hits(cross)
assert h[(0, 0)] == 7                       # every press is in its row or column
assert all(h[(0, c)] == 4 for c in (1, 2, 3))  # its row: 4 presses; its column: only itself
assert all(h[(r, 0)] == 4 for r in (1, 2, 3))
assert all(h[(r, c)] == 2 for r in (1, 2, 3) for c in (1, 2, 3))  # (r,0) and (0,c)
assert h[(2, 3)] == 2
assert lit(cross) == TARGET
print("cross hit counts: corner 7, edge 4, inside 2")

# One press = its row (4) + its column (4) - itself counted twice = 7 lights switch.
assert len(lit([(1, 2)])) == 7

# A cross works for ANY light on this 4x4 grid (used in Solution 2: every pattern reachable).
for (a, b) in CELLS:
    cr = {(a, c) for c in range(N)} | {(r, b) for r in range(N)}
    assert lit(cr) == {(a, b)}

# Solution 2's on-screen check: the cross for the light in row 3, column 2 (index (2, 1)).
cr21 = {(2, c) for c in range(N)} | {(r, 1) for r in range(N)}
h21 = hits(cr21)
assert h21[(2, 1)] == 7
assert all(h21[(2, c)] == 4 for c in (0, 2, 3)) and all(h21[(r, 1)] == 4 for r in (0, 1, 3))
assert all(h21[(r, c)] == 2 for r in (0, 1, 3) for c in (0, 2, 3))

# --- Traps, as spoken ---
# A (1): press only the top-left -> its row and column light up: 7 lights on.
on_a = lit([(0, 0)])
assert len(on_a) == 7 and (0, 0) in on_a
print("trap A: 1 press ->", len(on_a), "lights on\n" + show(on_a))
# B (4): press the four top-row lights -> top row hit 4 times each (off), every other light hit once: 12 on.
top = [(0, c) for c in range(N)]
hb = hits(top)
assert all(hb[(0, c)] == 4 for c in range(N))
assert all(hb[(r, c)] == 1 for r in (1, 2, 3) for c in range(N))
on_b = lit(top)
assert len(on_b) == 12 and (0, 0) not in on_b
print("trap B: 4 presses ->", len(on_b), "lights on, top-left off\n" + show(on_b))
# C (6): the cross but skip the corner -> corner hit 6 times (off); the six other cross lights on.
six = [p for p in cross if p != (0, 0)]
assert len(six) == 6
hc = hits(six)
assert hc[(0, 0)] == 6
assert all(hc[(0, c)] == 3 for c in (1, 2, 3)) and all(hc[(r, 0)] == 3 for r in (1, 2, 3))
assert all(hc[(r, c)] == 2 for r in (1, 2, 3) for c in (1, 2, 3))
on_c = lit(six)
assert on_c == set(cross) - {(0, 0)} and len(on_c) == 6
print("trap C: 6 presses ->", sorted(on_c))
# E (16): press every light -> each light hit 4 + 4 - 1 = 7 times, all 16 on.
he = hits(CELLS)
assert set(he.values()) == {7}
assert len(lit(CELLS)) == 16
print("trap E: 16 presses -> all 16 on")
# No plan with fewer than 7 presses works (follows from uniqueness; check directly too).
for k in (1, 4, 6):
    assert all(len(p) != k for p in solutions)

# --- Variant: only top-left AND bottom-right on ---
VT = {(0, 0), (3, 3)}
vs = []
for bits in product([0, 1], repeat=N * N):
    plan = [CELLS[i] for i in range(N * N) if bits[i]]
    if lit(plan) == VT:
        vs.append(plan)
assert len(vs) == 1
cross_br = {(3, c) for c in range(N)} | {(r, 3) for r in range(N)}
overlap = set(cross) & cross_br
assert overlap == {(0, 3), (3, 0)}
assert 7 + 7 == 14 and 14 - 2 * 2 == 10
assert set(vs[0]) == set(cross) ^ cross_br and len(vs[0]) == 10
print("variant: 10 presses", sorted(vs[0]))
# Recap challenge (four corners) -- not spoken as a number; just check it is solvable.
corners = {(0, 0), (0, 3), (3, 0), (3, 3)}
pc = set()
for (a, b) in corners:
    pc ^= {(a, c) for c in range(N)} | {(r, b) for r in range(N)}
assert lit(sorted(pc)) == corners
# The cross rule is NOT true on a 3x3 grid (why the recap says "four by four").
N3 = 3
cross3 = {(0, c) for c in range(N3)} | {(r, 0) for r in range(N3)}
h3 = {(a, b): sum(1 for (r, c) in cross3 if r == a or c == b) for a in range(N3) for b in range(N3)}
assert h3[(0, 1)] == 3  # odd: stays on, so the cross fails on 3x3
print("all checks passed")
