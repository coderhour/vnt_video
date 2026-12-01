"""Verify amc_practice_amc10_counting_template:c3-001 (grid paths (0,0)->(7,7), never above y = x, exactly 5 turns).
Every number the narration states is checked here. Run: python3 verify.py"""
from math import comb
from itertools import combinations, product

CHOICES = [84, 105, 120, 175, 225]
CORRECT_INDEX = 1


def all_paths(n, below=True):
    """Every R/U word from (0,0) to (n,n); if below, never above y = x."""
    out = []

    def rec(x, y, w):
        if x == n and y == n:
            out.append(w)
            return
        if x < n:
            rec(x + 1, y, w + "R")
        if y < n and (not below or y + 1 <= x):
            rec(x, y + 1, w + "U")
    rec(0, 0, "")
    return out


def turns(w):
    return sum(1 for a, b in zip(w, w[1:]) if a != b)


def corners(w):
    """Points where the path turns; peaks = up then right, valleys = right then up."""
    x = y = 0
    peaks, valleys = [], []
    for i, s in enumerate(w):
        if s == "R":
            x += 1
        else:
            y += 1
        if i + 1 < len(w) and w[i + 1] != s:
            (peaks if s == "U" else valleys).append((x, y))
    return peaks, valleys


def count(n, t, below=True):
    return sum(1 for w in all_paths(n, below) if turns(w) == t)


# --- main answer, brute force -----------------------------------------------------
ans = count(7, 5)
assert ans == 105 == CHOICES[CORRECT_INDEX]
assert len(all_paths(7)) == 429  # Catalan sanity check

# intro hook: five-turn and nine-turn paths tie exactly
assert count(7, 9) == 105

# example paths from the brief
ex5 = "RRRUURRUURRUUU"   # peaks (3,2),(5,4); middle corner (5,2)
assert len(ex5) == 14 and ex5.count("R") == 7 and turns(ex5) == 5 and ex5 in all_paths(7)
assert corners(ex5) == ([(3, 2), (5, 4)], [(3, 0), (5, 2), (7, 4)])
ex9 = "RR" + "U" + "R" + "UU" + "R" + "U" + "RR" + "U" + "R" + "UU"
assert len(ex9) == 14 and turns(ex9) == 9 and ex9 in all_paths(7)

# --- sol1: runs and corners --------------------------------------------------------
good = [w for w in all_paths(7) if turns(w) == 5]
for w in good:
    assert w[0] == "R" and w[-1] == "U"          # first step right, last step up
    runs = [len(r) for r in "".join(c if i == 0 or c == w[i - 1] else " " + c for i, c in enumerate(w)).split()]
    assert len(runs) == 6                         # right, up, right, up, right, up
# a five-turn path (any, ignoring the line) that starts R and ends U stays under iff both peaks are on/below
for w in all_paths(7, below=False):
    if turns(w) == 5 and w[0] == "R":
        assert w[-1] == "U"
        pk, _ = corners(w)
        assert ((w in good) == all(y <= x for x, y in pk))
# any path starting with U pokes above at once
assert all(w[0] == "R" for w in all_paths(7))

# middle corner V = (p, q): first peak on row q at x in [q, p-1], second peak in column p at y in [q+1, p]
def paths_from_middle(p, q, n=7):
    res = []
    for x1 in range(q, p):
        for y2 in range(q + 1, p + 1):
            res.append("R" * x1 + "U" * q + "R" * (p - x1) + "U" * (y2 - q) + "R" * (n - p) + "U" * (n - y2))
    return res

by_mid = {}
for w in good:
    by_mid.setdefault(corners(w)[1][1], []).append(w)
spots = [(p, q) for p in range(1, 7) for q in range(1, 7) if q < p]
assert len(spots) == 15 and set(by_mid) == set(spots)
for (p, q) in spots:
    assert sorted(paths_from_middle(p, q)) == sorted(by_mid[(p, q)])
    assert len(by_mid[(p, q)]) == (p - q) ** 2
# worked example: middle corner (5,2) is 3 steps right of the line -> 3 x 3 = 9
assert len(range(2, 5)) == 3 and len(range(3, 6)) == 3 and len(by_mid[(5, 2)]) == 9
assert [(x, 2) for x in range(2, 5)] == [(2, 2), (3, 2), (4, 2)]
assert [(5, y) for y in range(3, 6)] == [(5, 3), (5, 4), (5, 5)]
# groups by distance from the line: 5,4,3,2,1 spots with 1,4,9,16,25 paths each
groups = {d: sum(1 for p, q in spots if p - q == d) for d in range(1, 6)}
assert groups == {1: 5, 2: 4, 3: 3, 4: 2, 5: 1}
terms = [groups[d] * d * d for d in range(1, 6)]
assert terms == [5, 16, 27, 32, 25] and sum(terms) == 105

# --- sol2: flip the top corners across the line -------------------------------------
pairs = [(X, Y) for X in combinations(range(1, 7), 2) for Y in combinations(range(1, 7), 2)]
assert comb(6, 2) == 15 and len(pairs) == 225
# every (columns, rows) choice is exactly one start-R end-U five-turn path, line ignored
startR = [w for w in all_paths(7, below=False) if turns(w) == 5 and w[0] == "R"]
assert len(startR) == 225
assert sorted((tuple(x for x, _ in corners(w)[0]), tuple(y for _, y in corners(w)[0])) for w in startR) == sorted(pairs)
below = [(X, Y) for X, Y in pairs if all(y <= x for x, y in zip(X, Y))]
above = [(X, Y) for X, Y in pairs if all(y >= x for x, y in zip(X, Y))]
on = [(X, Y) for X, Y in pairs if X == Y]
mixed = [(X, Y) for X, Y in pairs if (X, Y) not in below and (X, Y) not in above]
assert len(below) == len(above) == 105 and len(on) == 15 and len(mixed) == 30
assert {(Y, X) for X, Y in below} == set(above)                     # the flip pairs them up
fa = [(X, Y) for X, Y in mixed if Y[0] > X[0]]                         # first corner above, second below
assert all(X[0] < Y[0] < Y[1] < X[1] for X, Y in fa) and len(fa) == comb(6, 4) == 15
assert len(mixed) - len(fa) == 15
assert 225 - 30 == 195 and 195 + 15 == 210 and 210 // 2 == 105

# --- traps ---------------------------------------------------------------------------
assert comb(6, 2) ** 2 == 225                                        # E: line ignored
assert (225 + 15) // 2 == 120                                        # C: forgot the 30 mixed paths
assert comb(7, 4) * comb(7, 3) // 7 == 175 == count(7, 7)            # D: four runs each way = seven turns
assert 84 < 105                                                      # A: too few

# --- variant: (0,0) -> (6,6), exactly 5 turns ------------------------------------------
v = count(6, 5)
assert v == 50
vspots = [(p, q) for p in range(1, 6) for q in range(1, 6) if q < p]
assert len(vspots) == 10
vg = {d: sum(1 for p, q in vspots if p - q == d) for d in range(1, 5)}
assert vg == {1: 4, 2: 3, 3: 2, 4: 1}
assert 4 * 1 + 3 * 4 + 2 * 9 + 1 * 16 == 50
assert comb(5, 2) ** 2 == 100 and comb(5, 2) == 10 and 2 * comb(5, 4) == 10
assert (100 - 10 + 10) // 2 == 50

print("all checks passed: answer", ans, "variant", v)

# --- brief example figures -------------------------------------------------------------
def from_peaks(X, Y, n=7):
    (x1, x2), (y1, y2) = X, Y
    return "R" * x1 + "U" * y1 + "R" * (x2 - x1) + "U" * (y2 - y1) + "R" * (n - x2) + "U" * (n - y2)

assert from_peaks((3, 5), (2, 4)) == ex5
flipped = from_peaks((2, 4), (3, 5))          # sol2-flip L1: corners (2,3),(4,5), on/above the line
assert corners(flipped)[0] == [(2, 3), (4, 5)] and turns(flipped) == 5 and flipped not in good
on_line = from_peaks((2, 5), (2, 5))          # sol2-flip L3: corners (2,2),(5,5)
assert on_line in good and corners(on_line)[0] == [(2, 2), (5, 5)]
mix = from_peaks((1, 5), (3, 4))              # sol2-flip L4-L5: (1,3) above, (5,4) below, 1 < 3 < 4 < 5
assert corners(mix)[0] == [(1, 3), (5, 4)] and turns(mix) == 5 and mix not in good
# middle-corner example (5,2): the 9 paths through it
assert sorted(by_mid[(5, 2)]) == sorted(from_peaks((a, 5), (2, b)) for a in (2, 3, 4) for b in (3, 4, 5))
# variant example path on 6x6: corners (2,1),(4,3); middle corner (4,1)
vex = from_peaks((2, 4), (1, 3), n=6)
assert turns(vex) == 5 and vex in all_paths(6)
print("figure checks passed")
