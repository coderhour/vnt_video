"""Verify 2026-12-15-four-dots-hold-center (amc_practice_amc10_counting_template:c2-047).
Brute force over all 4-subsets of 12 equally spaced points; exact geometry with fractions-free integer tests."""
from itertools import combinations, permutations
from math import cos, sin, pi, comb

N = 12
P = [(cos(2 * pi * k / N), sin(2 * pi * k / N)) for k in range(N)]


def no_neighbors(s, n=N):
    return all((b - a) % n not in (1, n - 1) for a, b in combinations(s, 2))


def center_strictly_inside(s, n=N):
    """Convex polygon with vertices s (sorted, on the circle). Strictly inside iff the
    origin is strictly left of every directed edge (counter-clockwise order)."""
    pts = [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in sorted(s)]
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        cross = x1 * y2 - x2 * y1  # (p1 - O) x (p2 - O)  = orientation of O w.r.t. edge
        if cross <= 1e-9:
            return False
    return True


def gaps(s, n=N):
    s = sorted(s)
    return [((s[(i + 1) % len(s)] - s[i]) % n) for i in range(len(s))]


sets = [s for s in combinations(range(N), 4) if no_neighbors(s)]
good = [s for s in sets if center_strictly_inside(s)]
on_side = [s for s in sets if 6 in gaps(s)]
assert len(sets) == 105
assert len(good) == 93
assert len(on_side) == 12 and len(sets) - len(on_side) == 93
# center strictly inside <=> all gaps < 6 (cross-check of the rule)
for s in sets:
    assert center_strictly_inside(s) == (max(gaps(s)) < 6)
    assert max(gaps(s)) <= 6  # a gap is never more than six when there are no neighbors

choices = [31, 81, 93, 99, 105]
correct_index = 2
assert choices[correct_index] == len(good)

# example on screen: dots 0, 3, 5, 9 -> gaps 3, 2, 4, 3
assert gaps((0, 3, 5, 9)) == [3, 2, 4, 3] and sum([3, 2, 4, 3]) == 12

# gap lists: ordered 4-tuples of 2..5 adding to 12
lists = [t for t in __import__('itertools').product(range(2, 6), repeat=4) if sum(t) == 12]
assert len(lists) == 31
assert 5 + 5 + 2 + 2 == 14
assert 3 + 2 + 2 == 7
pat = {}
for t in lists:
    pat.setdefault(tuple(sorted(t, reverse=True)), []).append(t)
assert {k: len(v) for k, v in pat.items()} == {(5, 3, 2, 2): 12, (4, 4, 2, 2): 6, (4, 3, 3, 2): 12, (3, 3, 3, 3): 1}
assert 12 + 6 + 12 + 1 == 31
assert len(set(permutations((5, 3, 2, 2)))) == 12 and len(set(permutations((4, 4, 2, 2)))) == 6
assert len(set(permutations((4, 3, 3, 2)))) == 12
assert 12 * 31 == 372 and 372 // 4 == 93 and 372 % 4 == 0
# each choice counted exactly 4 times by (start, list)
from collections import Counter
cnt = Counter()
for start in range(N):
    for t in lists:
        pts, p = [], start
        for g in t:
            pts.append(p % N); p += g
        cnt[frozenset(pts)] += 1
assert len(cnt) == 93 and set(cnt.values()) == {4}

# Solution 2: allow gaps up to 6
lists6 = [t for t in __import__('itertools').product(range(2, 7), repeat=4) if sum(t) == 12]
assert len(lists6) == 35 and len(lists6) - len(lists) == 4
assert sorted(set(tuple(sorted(t)) for t in lists6 if 6 in t)) == [(2, 2, 2, 6)]
assert 35 * 12 // 4 == 105 and comb(7, 3) == 35
assert 6 * 2 == 12 and 105 - 12 == 93
# bad sets: a diameter as a side, other two dots on one side, gaps 2,2,2
for s in on_side:
    assert sorted(gaps(s)) == [2, 2, 2, 6]
per_diam = Counter()
for s in on_side:
    g = gaps(sorted(s)); ss = sorted(s)
    i = g.index(6)
    per_diam[frozenset((ss[i], ss[(i + 1) % 4]))] += 1
assert len(per_diam) == 6 and set(per_diam.values()) == {2}

# traps
assert 105 - 6 == 99            # one choice per diameter removed
assert 105 - 2 * 12 == 81       # bad choices taken away twice
assert len(lists) == 31         # lists, no start, no divide
assert len(sets) == 105         # center rule ignored

# variant: same 12 dots, choose 3, no neighbors, center strictly inside the triangle
sets3 = [s for s in combinations(range(N), 3) if no_neighbors(s)]
good3 = [s for s in sets3 if center_strictly_inside(s)]
assert len(good3) == 40
lists3 = [t for t in __import__('itertools').product(range(2, 6), repeat=3) if sum(t) == 12]
p3 = Counter(tuple(sorted(t, reverse=True)) for t in lists3)
assert p3 == {(5, 5, 2): 3, (5, 4, 3): 6, (4, 4, 4): 1}
assert len(lists3) == 10 and 10 * 12 // 3 == 40
# variant check: center inside <=> all gaps < 6 also for triangles (gaps can exceed 6 here)
for s in sets3:
    assert center_strictly_inside(s) == (max(gaps(s)) < 6)

print("OK: answer 93 (C), variant 40; 105 no-neighbor sets, 12 with center on a side, 31 gap lists")
