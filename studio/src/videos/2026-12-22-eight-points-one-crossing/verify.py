"""Verify 2026-12-22-eight-points-one-crossing (amc_practice_amc10_counting_template:c3-015).
8 points on a circle, pair into 4 chords, exactly 1 pair of chords crosses. Answer 28 (choice C).
Variant: 6 points, exactly one crossing -> 6."""
from itertools import combinations
from math import comb


def matchings(pts):
    if not pts:
        yield []
        return
    a = pts[0]
    for i in range(1, len(pts)):
        b = pts[i]
        rest = pts[1:i] + pts[i + 1:]
        for m in matchings(rest):
            yield [(a, b)] + m


def cross(c, d):
    a, b = sorted(c)
    x, y = sorted(d)
    return (a < x < b) != (a < y < b)


def ncross(m):
    return sum(cross(c, d) for c, d in combinations(m, 2))


def one_cross(n):
    return [m for m in matchings(list(range(n))) if ncross(m) == 1]


# --- the question ---
all8 = list(matchings(list(range(8))))
assert len(all8) == 105  # 7*5*3*1 pairings in all
nc8 = [m for m in all8 if ncross(m) == 0]
assert len(nc8) == 14
one8 = one_cross(8)
ANSWER = len(one8)
assert ANSWER == 28
choices = [20, 24, 28, 32, 36]
assert choices.index(ANSWER) == 2  # correct_index 2 -> C

# --- Solution 1: the X's four endpoints split the other 4 points into 4 arcs, each even ---
def gaps(m):
    """gaps (points strictly between consecutive X endpoints, going around)"""
    [(c, d)] = [(c, d) for c, d in combinations(m, 2) if cross(c, d)]
    ends = sorted(c + d)
    g = [ends[(i + 1) % 4] - ends[i] - 1 for i in range(4)]
    g[3] = ends[0] + 8 - ends[3] - 1
    return ends, g

case = {"one arc": 0, "adjacent": 0, "opposite": 0}
xsets = {"one arc": set(), "adjacent": set(), "opposite": set()}
for m in one8:
    ends, g = gaps(m)
    assert all(x % 2 == 0 for x in g)  # every arc even
    s = sorted(g, reverse=True)
    if s == [4, 0, 0, 0]:
        k = "one arc"
    else:
        assert s == [2, 2, 0, 0]
        i = [j for j in range(4) if g[j] == 2]
        k = "opposite" if (i[1] - i[0]) == 2 else "adjacent"
    case[k] += 1
    xsets[k].add(tuple(ends))
assert case == {"one arc": 16, "adjacent": 8, "opposite": 4}
assert {k: len(v) for k, v in xsets.items()} == {"one arc": 8, "adjacent": 8, "opposite": 4}
assert 8 * 2 + 8 * 1 + 4 * 1 == 28
# 4 points in a row pair without crossing in exactly 2 ways; 2 points in 1 way; X endpoints cross in 1 way
assert sum(ncross(m) == 0 for m in matchings([0, 1, 2, 3])) == 2
assert sum(ncross(m) == 1 for m in matchings([0, 1, 2, 3])) == 1
# a chord between two different "rooms" always crosses the X: check every one-crossing matching
# has no chord joining two different arcs (implied by gaps even + exactly one crossing), and directly:
X = [(0, 2), (1, 3)]  # generic: endpoints at 0,1,2,3 of a bigger circle is not general; do it on the 8-circle
for ends in combinations(range(8), 4):
    a, b, c, d = ends
    xx = [(a, c), (b, d)]
    def arc(p):
        if a < p < b: return 0
        if b < p < c: return 1
        if c < p < d: return 2
        return 3
    free = [p for p in range(8) if p not in ends]
    for p, q in combinations(free, 2):
        if arc(p) != arc(q):
            assert cross((p, q), xx[0]) or cross((p, q), xx[1])
        else:
            assert not cross((p, q), xx[0]) and not cross((p, q), xx[1])

# rotation counts for the patterns (X = endpoint, o = free point)
def rotations(pat):
    return {pat[i:] + pat[:i] for i in range(len(pat))}
assert len(rotations("XXXXoooo")) == 8
assert len(rotations("XooXooXX")) == 8   # adjacent arcs of 2
assert len(rotations("XooXXooX")) == 4   # opposite arcs of 2: a half turn gives the same picture

# trap sums
assert 8 * 1 + 8 + 4 == 20       # A: one way for 4 in a row
assert 16 + 8 == 24              # B: forgot opposite arcs
assert 16 + 8 + 8 == 32          # D: 8 spins for the opposite case
assert 16 + 16 + 4 == 36         # E: counting adjacent case twice (which arc is 'first')

# --- Solution 2: uncross. Each one-crossing drawing uncrosses 2 ways into a no-crossing drawing;
# each no-crossing drawing + a pair of chords that face each other (bound the same region) crosses into one. ---
def uncross(m):
    [(c, d)] = [(c, d) for c, d in combinations(m, 2) if cross(c, d)]
    a, b, cc, dd = sorted(c + d)
    rest = [x for x in m if x not in (c, d)]
    return [rest + [(a, b), (cc, dd)], rest + [(a, dd), (b, cc)]]

def key(m):
    return tuple(sorted(tuple(sorted(c)) for c in m))

for m in one8:
    u = uncross(m)
    assert all(ncross(x) == 0 for x in u) and key(u[0]) != key(u[1])

def facing(c, d, m):
    """c, d face each other: no other chord separates them (crossing them back gives exactly 1 crossing)"""
    a, b, x, y = sorted(c + d)
    new = [e for e in m if e not in (c, d)] + [(a, x), (b, y)]
    return ncross(new) == 1

shape_count = {}
total = 0
for m in nc8:
    f = sum(facing(c, d, m) for c, d in combinations(m, 2))
    shape_count[f] = shape_count.get(f, 0) + 1
    total += f
assert shape_count == {6: 2, 3: 4, 4: 8}, shape_count   # pinwheel 2x6, ladder 4x3, fork 8x4
assert 2 * 6 + 4 * 3 + 8 * 4 == 56 == total
assert total // 2 == 28
# the crossing pair made this way is always the unique crossing; each one-crossing matching hit exactly twice
hits = {}
for m in nc8:
    for c, d in combinations(m, 2):
        if facing(c, d, m):
            a, b, x, y = sorted(c + d)
            new = key([e for e in m if e not in (c, d)] + [(a, x), (b, y)])
            hits[new] = hits.get(new, 0) + 1
assert len(hits) == 28 and set(hits.values()) == {2}

# the shapes: pinwheel = 4 chords each joining neighbours; ladder = 4 parallel chords; fork = the rest
def shape(m):
    short = sum((abs(a - b) in (1, 7)) for a, b in m)
    return short
pin = [m for m in nc8 if shape(m) == 4]
assert len(pin) == 2

# --- variant: 6 points, exactly one crossing ---
assert len(list(matchings(list(range(6))))) == 15
V = len(one_cross(6))
assert V == 6
assert len(rotations("XXXXoo")) == 6   # the 2 free points sit side by side, 1 way to pair
nc6 = [m for m in matchings(list(range(6))) if ncross(m) == 0]
assert len(nc6) == 5
fv = sorted(sum(facing(c, d, m) for c, d in combinations(m, 2)) for m in nc6)
assert fv == [2, 2, 2, 3, 3] and sum(fv) // 2 == 6

# known formula check (not used in the video): one crossing among 2n points = C(2n, n-2)
assert len(one_cross(10)) == comb(10, 3) == 120
print("all checks pass: answer 28 (C), variant 6")
