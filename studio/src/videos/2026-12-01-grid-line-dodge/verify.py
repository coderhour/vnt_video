"""Checks for 2026-12-01-grid-line-dodge
(amc_practice_amc10_counting_template:c1-631).

4x4 dot grid (x, y in 1..4). Fewest chosen dots that force three on one
straight line. Answer 9 (choice index 2). Variant: fewest that force FOUR on
one line -> 13.
"""
from itertools import combinations
from fractions import Fraction

PTS = [(x, y) for x in range(1, 5) for y in range(1, 5)]
ALL = set(PTS)


def collinear(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) == 0


# --- every straight line through >= 3 grid dots -------------------------
lines = set()
for a, b in combinations(PTS, 2):
    on = frozenset(p for p in PTS if collinear(a, b, p))
    if len(on) >= 3:
        lines.add(on)
lines = list(lines)
assert len(lines) == 14, len(lines)          # hook fact: 14 lines


def slope(L):
    (x1, y1), (x2, y2) = sorted(L)[:2]
    return 'inf' if x1 == x2 else Fraction(y2 - y1, x2 - x1)


slopes = sorted({str(slope(L)) for L in lines})
assert slopes == sorted(['0', 'inf', '1', '-1']), slopes   # only rows, cols, 45-degree diagonals
by = {s: sum(1 for L in lines if str(slope(L)) == s) for s in slopes}
assert by == {'0': 4, 'inf': 4, '1': 3, '-1': 3}, by
assert sum(1 for L in lines if len(L) == 4) == 10   # 4 rows, 4 cols, 2 long diagonals
assert sum(1 for L in lines if len(L) == 3) == 4    # 4 short diagonals


def safe(S, k=3):
    S = set(S)
    return all(len(S & L) < k for L in lines)


# --- brute force: biggest safe set, and that 9 always forces a line ------
best = max(n for n in range(17) if any(safe(S) for S in combinations(PTS, n)))
assert best == 8
assert not any(safe(S) for S in combinations(PTS, 9))
answer = best + 1
assert answer == 9
choices = [7, 8, 9, 10, 11]
assert choices.index(answer) == 2               # bank correct_index

safe8 = [S for S in combinations(PTS, 8) if safe(S)]
print('safe 8-dot sets:', len(safe8))

# --- the on-screen 8-dot dodge: the border dots minus the 4 corners -------
ring = {(2, 1), (3, 1), (1, 2), (4, 2), (1, 3), (4, 3), (2, 4), (3, 4)}
assert safe(ring) and len(ring) == 8
corners = {(1, 1), (4, 1), (1, 4), (4, 4)}
middle = {(2, 2), (3, 2), (2, 3), (3, 3)}
assert ring == ALL - corners - middle
# each short diagonal holds exactly 2 ring dots, the long diagonals 0
for L in lines:
    if len(L) == 3:
        assert len(L & ring) == 2
    if len(L) == 4 and str(slope(L)) in ('1', '-1'):
        assert len(L & ring) == 0
# 7 picks can dodge too (any 7 of the ring) -> choice 7 is not enough
assert safe(list(ring)[:7])

# --- Solution 1 bound: rows. 9 dots in 4 rows -> some row has >= 3 --------
for S in combinations(PTS, 9):
    rows = [sum(1 for p in S if p[1] == y) for y in range(1, 5)]
    assert max(rows) >= 3
# --- Solution 2: empty dots. 9 chosen -> 7 empty; each safe row needs >= 2 empty
assert 16 - 9 == 7 and 4 * 2 == 8 and 7 < 8
assert 16 - 8 == 8   # with 8 chosen, exactly 2 empty per row is possible

# --- why no steep / shallow lines: two equal hops must fit in 3 units ----
# a line through 3 grid dots spans >= 2 primitive hops (a, b); 2|a| <= 3, 2|b| <= 3
for a in range(-3, 4):
    for b in range(-3, 4):
        if (a, b) == (0, 0):
            continue
        fits = 2 * abs(a) <= 3 and 2 * abs(b) <= 3
        assert fits == (abs(a) <= 1 and abs(b) <= 1)

# --- traps ----------------------------------------------------------------
assert 4 * 2 == 8            # choice 8: the biggest safe set, forgot the +1
assert 9 < 10 < 11           # 10 and 11 force a line but are not the fewest
# 10 and 11 also force a line (supersets of 9)
assert not any(safe(S) for S in combinations(PTS, 10))

# --- variant: fewest dots that force FOUR on one line ---------------------
lines4 = [L for L in lines if len(L) == 4]
assert len(lines4) == 10


def safe4(S):
    S = set(S)
    return all(len(S & L) < 4 for L in lines4)


best4 = max(n for n in range(17) if any(safe4(S) for S in combinations(PTS, n)))
assert best4 == 12
assert not any(safe4(S) for S in combinations(PTS, 13))
assert best4 + 1 == 13
# on-screen variant dodge: leave out (1,1), (2,3), (3,4), (4,2)
holes = {(1, 1), (2, 3), (3, 4), (4, 2)}
assert len({x for x, _ in holes}) == 4 and len({y for _, y in holes}) == 4
assert (1, 1) in [p for p in holes if p[0] == p[1]]          # on the main diagonal
assert (2, 3) in [p for p in holes if p[0] + p[1] == 5]      # on the other diagonal
assert safe4(ALL - holes) and len(ALL - holes) == 12

print('all checks pass: answer', answer, '| variant', best4 + 1)
