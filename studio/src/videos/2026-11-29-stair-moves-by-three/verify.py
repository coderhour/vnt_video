"""Verify every number in 2026-11-29-stair-moves-by-three (bank amc_practice_amc8_counting_template:c1-824)."""
from itertools import product
from math import comb

def climbs(n):
    """All ordered lists of 1s and 2s adding to n (brute force over move lists)."""
    out = []
    for m in range(1, n + 1):
        for seq in product((1, 2), repeat=m):
            if sum(seq) == n:
                out.append(seq)
    return out

ALL = climbs(10)
good = [c for c in ALL if len(c) % 3 == 0]
CHOICES = [15, 24, 25, 30, 34]
CORRECT_INDEX = 1
assert len(good) == 24 and CHOICES[CORRECT_INDEX] == 24

# by number of moves
by_moves = {}
for c in ALL:
    by_moves[len(c)] = by_moves.get(len(c), 0) + 1
assert sorted(by_moves) == [5, 6, 7, 8, 9, 10]            # "ten, nine, eight, seven, six or five moves"
assert by_moves == {10: 1, 9: 9, 8: 28, 7: 35, 6: 15, 5: 1}
assert sum(by_moves.values()) == 1 + 9 + 28 + 35 + 15 + 1 == 89
for c in ALL:                                              # moves = 10 - (number of two-steps)
    assert len(c) == 10 - c.count(2)
assert max(c.count(2) for c in ALL) == 5 and 2 * 5 == 10   # up to five two-steps; five reach the top
assert [m for m in by_moves if m % 3 == 0] == [9, 6] or sorted(m for m in by_moves if m % 3 == 0) == [6, 9]
assert 3 not in by_moves                                   # three moves can't reach ten (max 6)

# nine moves: one two-step, eight one-steps, nine spots
nine = [c for c in ALL if len(c) == 9]
assert all(c.count(2) == 1 and c.count(1) == 8 for c in nine) and len(nine) == 9
# six moves: four two-steps, two one-steps
six = [c for c in ALL if len(c) == 6]
assert all(c.count(2) == 4 and c.count(1) == 2 for c in six)
# listing by first one-step position: 5 + 4 + 3 + 2 + 1
firsts = {}
for c in six:
    ones = [i + 1 for i, x in enumerate(c) if x == 1]
    firsts[ones[0]] = firsts.get(ones[0], 0) + 1
assert firsts == {1: 5, 2: 4, 3: 3, 4: 2, 5: 1}
# first one-step at move 1: second at moves 2..6
assert sorted([i + 1 for i, x in enumerate(c) if x == 1][1] for c in six if c[0] == 1) == [2, 3, 4, 5, 6]
assert 5 + 4 + 3 + 2 + 1 == 15 == len(six)
assert 9 + 15 == 24

# solution 2: choose the spots
assert comb(9, 1) == 9 and 6 * 5 == 30 and 30 // 2 == 15 == comb(6, 2) == comb(6, 4)

# traps (as spoken)
assert len(six) == 15 == CHOICES[0]                        # A: only six-move ways
assert 10 + 15 == 25 == CHOICES[2]                         # C: ten spots for the lone two-step
assert len(ALL) == 89 and round(89 / 3) == 30 == CHOICES[3]  # D: a third of 89 is about 30
assert by_moves[8] == 28 and by_moves[10] == 1              # "eight moves alone has 28, ten moves just one"
assert CHOICES[4] == 34 and 34 > 24                         # E: too many, only 6 and 9 qualify

# variant: nine steps, moves a multiple of three
V = climbs(9)
vg = [c for c in V if len(c) % 3 == 0]
assert len(vg) == 21
vm = sorted({len(c) for c in V}, reverse=True)
assert vm == [9, 8, 7, 6, 5]                                # "nine, eight, seven, six, five"
assert max(c.count(2) for c in V) == 4                      # up to four two-steps
assert [c for c in V if len(c) == 9] == [(1,) * 9]          # nine moves: all ones, one way
v6 = [c for c in V if len(c) == 6]
assert all(c.count(2) == 3 and c.count(1) == 3 for c in v6) and len(v6) == 20
assert 6 * 5 * 4 == 120 and 3 * 2 * 1 == 6 and 120 // 6 == 20 == comb(6, 3)
assert 1 + 20 == 21

# figure check: the asked-scene example, five two-steps = five moves
assert sum((2, 2, 2, 2, 2)) == 10
print("all checks pass: answer 24 (choice B), variant 21")
