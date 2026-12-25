"""Verify 2026-12-24-no-escape-up-or-down (amc_practice_amc10_counting_template:c1-628).
Fewest different numbers that force 3 rising or 4 falling (gaps allowed) = 7 (choice B)."""
import json
from itertools import combinations, permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def scores(p):
    """(up, down): longest rising / falling chain ending at each number."""
    out = []
    for i, x in enumerate(p):
        up = 1 + max([out[j][0] for j in range(i) if p[j] < x], default=0)
        down = 1 + max([out[j][1] for j in range(i) if p[j] > x], default=0)
        out.append((up, down))
    return out


def chain(p, k, rising):
    """Direct definition, independent of scores()."""
    want = (lambda c: list(c) == sorted(c)) if rising else (lambda c: list(c) == sorted(c, reverse=True))
    return any(want(c) for c in combinations(p, k))


def dodges(p, r, d):
    return not chain(p, r, True) and not chain(p, d, False)


def fewest(r, d):
    """Insert the new maximum everywhere: every dodging list of n+1 comes from a dodging list of n."""
    level, n = [()], 0
    while level:
        n += 1
        level = [q for p in level for i in range(n) if dodges(q := p[:i] + (n,) + p[i:], r, d)]
    return n


# --- the question: straight brute force over all orders
assert any(dodges(p, 3, 4) for p in permutations(range(1, 7)))
assert not any(dodges(p, 3, 4) for p in permutations(range(1, 8)))
assert fewest(3, 4) == 7
choices = [6, 7, 8, 12, 13]
assert choices.index(7) == 1  # correct_index 1 = B

# --- intro shuffles (10 bars) and the highlighted chains
for p, c, rising in [((4, 9, 2, 7, 1, 10, 5, 3, 8, 6), (4, 7, 10), True),
                     ((8, 3, 10, 6, 1, 9, 4, 2, 7, 5), (8, 6, 4, 2), False),
                     ((5, 1, 8, 10, 3, 7, 2, 9, 6, 4), (5, 8, 10), True)]:
    assert sorted(p) == list(range(1, 11)) and c in list(combinations(p, len(c)))
    assert list(c) == sorted(c, reverse=not rising)

assert (10, 7, 6, 4) in list(combinations((5, 1, 8, 10, 3, 7, 2, 9, 6, 4), 4))  # thumb falling chain

# --- "asked" example 5 2 8 1 9: rising three with a gap, no falling four
ex = (5, 2, 8, 1, 9)
assert (2, 8, 9) in list(combinations(ex, 3)) and not chain(ex, 4, False)

# --- solution 1: two dodging lists of six, teams
assert dodges((3, 2, 1, 6, 5, 4), 3, 4)
six = (4, 2, 6, 1, 5, 3)
assert dodges(six, 3, 4)


def teams(p):
    low = [x for i, x in enumerate(p) if all(y > x for y in p[:i])]
    return low, [x for x in p if x not in low]


assert teams(six) == ([4, 2, 1], [6, 5, 3])
for n in range(1, 8):  # the Low team always falls; Climb falls whenever there is no rising three
    for p in permutations(range(1, n + 1)):
        low, climb = teams(p)
        assert low == sorted(low, reverse=True)
        if not chain(p, 3, True):
            assert climb == sorted(climb, reverse=True)
        s = scores(p)
        assert len(set(s)) == n  # solution 2: no two numbers share a seat
assert scores(six) == [(1, 1), (1, 2), (2, 1), (1, 3), (2, 2), (2, 3)]
assert (3 - 1) * (4 - 1) + 1 == 7

# --- traps
assert (3 - 1) * (4 - 1) == 6 and 3 * 4 == 12 and 3 * 4 + 1 == 13 and (3 - 1) * 4 == 8

# --- variant: 4 rising or 4 falling -> 10
nine = (3, 2, 1, 6, 5, 4, 9, 8, 7)
assert dodges(nine, 4, 4)
assert sorted(scores(nine)) == [(u, d) for u in (1, 2, 3) for d in (1, 2, 3)]
assert fewest(4, 4) == 10 == 3 * 3 + 1

# --- packaging and script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert all(len(t) <= 105 for t in lines), [t for t in lines if len(t) > 105]
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60
print("ok", len(lines), "lines; title", len(meta["title"]))
