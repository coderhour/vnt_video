"""Verify 2026-11-29-knight-five-hops (amc_practice_amc8_number_theory_template:c1-874).

A chess knight starts on a corner square of an 8x8 board. After exactly 5 moves, how many
different squares could it be on?  Choices 16, 31, 32, 63, 64; correct_index 2 (32).
Board: (x, y), x = column 0..7 left->right, y = row 0..7 bottom->top. Start (0, 0) = bottom-left.
Dark squares = (x + y) even (a real chessboard: the a1 corner is dark).
No lengths are drawn, so no off-scale check applies (the board is a plain 8x8 grid).
"""
from collections import deque, Counter

CHOICES = [16, 31, 32, 63, 64]
CORRECT_INDEX = 2
JUMPS = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]


def nbrs(s, n):
    x, y = s
    return {(x + a, y + b) for a, b in JUMPS if 0 <= x + a < n and 0 <= y + b < n}


def after(k, n, start=(0, 0)):
    """Set of squares the knight can be on after EXACTLY k moves (brute force)."""
    cur = {start}
    for _ in range(k):
        cur = set().union(*(nbrs(s, n) for s in cur))
    return cur


def fewest(n, start=(0, 0)):
    d = {start: 0}
    q = deque([start])
    while q:
        s = q.popleft()
        for t in nbrs(s, n):
            if t not in d:
                d[t] = d[s] + 1
                q.append(t)
    return d


dark = lambda s: (s[0] + s[1]) % 2 == 0
N = 8
ALL = {(x, y) for x in range(N) for y in range(N)}
LIGHT = {s for s in ALL if not dark(s)}
DARK = ALL - LIGHT

# --- brute force answer ----------------------------------------------------
five = after(5, N)
assert len(five) == 32 == CHOICES[CORRECT_INDEX]
assert five == LIGHT
print("after exactly 5 moves:", len(five), "squares = all light squares")

# --- Solution 1: color flip -------------------------------------------------
assert dark((0, 0))                          # the knight starts on a dark corner
for s in ALL:                                # a side-by-side step switches color
    for t in [(s[0] + 1, s[1]), (s[0], s[1] + 1)]:
        if t in ALL:
            assert dark(s) != dark(t)
assert all(abs(a) + abs(b) == 3 == 2 + 1 for a, b in JUMPS)   # three unit steps
assert all(dark(s) != dark(t) for s in ALL for t in nbrs(s, N))  # every move flips
assert 5 % 2 == 1
assert len(ALL) == 64 and len(LIGHT) == 32 == 64 // 2
# map of fewest moves
d = fewest(N)
assert set(d) == ALL
assert Counter(d.values()) == {0: 1, 1: 2, 2: 9, 3: 20, 4: 21, 5: 10, 6: 1}
assert {d[s] for s in LIGHT} == {1, 3, 5}                 # light squares: odd numbers only
assert max(d[s] for s in LIGHT) == 5
assert [s for s in ALL if d[s] == 6] == [(7, 7)] and dark((7, 7))  # only far corner needs 6
assert sum(1 for s in ALL if d[s] == 1) == 2              # "the two squares one move away"
# wiggle: hop away and back = +2 moves, same square
for s in ALL:
    assert all(s in nbrs(t, N) for t in nbrs(s, N))
assert 3 + 2 == 5 and 1 + 2 == 3
for k in (1, 3):
    assert {s for s in LIGHT if d[s] == k} <= five
print("fewest-move counts:", sorted(Counter(d.values()).items()))
print("map (top row first):")
for y in range(N - 1, -1, -1):
    print("  " + " ".join(str(d[(x, y)]) for x in range(N)))

# --- Solution 2: spread move by move ---------------------------------------
counts = [len(after(k, N)) for k in range(1, 6)]
assert counts == [2, 10, 22, 31, 32], counts
four = after(4, N)
assert four == DARK - {(7, 7)}                 # every dark square except the far corner
assert min(len(nbrs(s, N)) for s in ALL) == 2  # every square has >= 2 knight moves (corners: 2)
assert len(nbrs((0, 0), N)) == 2
for s in LIGHT:
    nb = nbrs(s, N)
    assert len(nb) >= 2 and all(dark(t) for t in nb)
    assert len(nb & {(7, 7)}) <= 1 and nb & four
print("spread:", counts)

# --- Traps -----------------------------------------------------------------
assert len(ALL) == 64 == CHOICES[4]
assert len(DARK) == 32 and not (DARK & five)          # half are dark, none reachable
assert len(ALL - {(0, 0)}) == 63 == CHOICES[3]
assert (DARK - {(0, 0)}) and not ((DARK - {(0, 0)}) & five)
# 31: stop one move early (after four moves): 31 dark squares
assert len(four) == 31 == CHOICES[1] and all(dark(s) for s in four)
# 16: "five hops can't pass the middle": bottom four rows hold 16 light squares
bottom = {s for s in LIGHT if s[1] <= 3}
assert len(bottom) == 16 == CHOICES[0]
top_row_light = [s for s in LIGHT if s[1] == 7]
assert len(top_row_light) == 4 and all(d[s] == 5 for s in top_row_light)
assert 5 * 2 == 10                                   # five hops can climb up to ten rows
print("traps: 64 all, 63 all but start, 31 after four moves, 16 bottom-half light squares")

# --- Variant: 7x7 board, exactly 7 moves -----------------------------------
V = 7
VALL = {(x, y) for x in range(V) for y in range(V)}
vlight = {s for s in VALL if not dark(s)}
vdark = VALL - vlight
assert len(VALL) == 49
assert all(dark(c) for c in [(0, 0), (6, 0), (0, 6), (6, 6)])   # all four corners share the start color
assert len(vdark) == 25 and len(vlight) == 24
seven = after(7, V)
assert seven == vlight and len(seven) == 24
vd = fewest(V)
assert {vd[s] for s in vlight} == {1, 3, 5}
assert 7 % 2 == 1
assert len(seven) not in CHOICES
print("variant 7x7, 7 moves:", len(seven))
print("ALL CHECKS PASS")
