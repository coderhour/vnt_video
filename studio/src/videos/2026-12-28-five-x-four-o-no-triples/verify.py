"""Verify amc_practice_amc10_counting_template:c1-192 (five X, four O, no three identical letters in a row)
and every number the narration states. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations, groupby, product
from pathlib import Path

CHOICES = [26, 44, 45, 64, 126]
CORRECT_INDEX = 2


def strings(x, o):
    return ["".join("X" if i in c else "O" for i in range(x + o)) for c in combinations(range(x + o), x)]


def good(s):
    return "XXX" not in s and "OOO" not in s


def blocks(s):
    """(sizes of the X blocks, sizes of the O blocks)"""
    r = [(k, len(list(g))) for k, g in groupby(s)]
    return [n for k, n in r if k == "X"], [n for k, n in r if k == "O"]


def cuts(n):
    """ways to cut n letters into blocks of 1 or 2, grouped by number of blocks"""
    out = {}
    for k in range(1, n + 1):
        for p in product((1, 2), repeat=k):
            if sum(p) == n:
                out.setdefault(k, []).append(p)
    return out


def by_counts(ok):
    return Counter(tuple(map(len, blocks(s))) for s in ok)


# ---- answer (brute force) ----
all_s = strings(5, 4)
ok = [s for s in all_s if good(s)]
assert len(ok) == 45 == CHOICES[CORRECT_INDEX]

# ---- solution 1 ----
cx, co = cuts(5), cuts(4)
assert {k: len(v) for k, v in cx.items()} == {3: 3, 4: 4, 5: 1}
assert set(cx[3]) == {(1, 2, 2), (2, 1, 2), (2, 2, 1)} and all(sorted(p) == [1, 1, 1, 2] for p in cx[4])
assert {k: len(v) for k, v in co.items()} == {2: 1, 3: 3, 4: 1}
assert co[2] == [(2, 2)] and co[3] == [(1, 1, 2), (1, 2, 1), (2, 1, 1)]
for s in ok:
    x, o = map(len, blocks(s))
    assert abs(x - o) <= 1
    if x != o:  # the letter with more blocks starts and ends
        assert s[0] == s[-1] == ("X" if x > o else "O")
assert by_counts(ok) == {(3, 3): 2 * 3 * 3, (4, 4): 2 * 4 * 1, (3, 2): 3 * 1, (4, 3): 4 * 3, (5, 4): 1, (3, 4): 3 * 1}
assert 9 + 4 == 13 and 13 * 2 == 26 and 3 + 12 + 1 + 3 == 19 and 26 + 19 == 45

# ---- solution 2: O first, X in the five gaps ----
fills = [g for g in product((0, 1, 2), repeat=5) if sum(g) == 5]


def build(g):
    return "O".join("X" * n for n in g)


assert Counter(g.count(2) for g in fills) == {0: 1, 1: 5 * 4, 2: 5 * 6}
assert all(g.count(1) == 1 and g.count(0) == 2 for g in fills if g.count(2) == 2)
assert len(list(combinations(range(4), 2))) == 6 and 3 * 2 > 5
assert 1 + 20 + 30 == 51 == len(fills) == sum("XXX" not in s for s in all_s)
bad = [g for g in fills if "OOO" in build(g)]
# exactly the fills with two empty neighbouring inside gaps (inside gaps = 1, 2, 3)
assert bad == [g for g in fills if g[1] == g[2] == 0 or g[2] == g[3] == 0] and len(bad) == 2 * 3
assert sorted(build(g) for g in fills if g not in bad) == sorted(ok) and 51 - 6 == 45

# ---- strings drawn on screen (brief.md) ----
assert blocks("XXOXOOXXO") == ([2, 1, 2], [1, 2, 1]) and "XXOXOOXXO" in ok
assert blocks("XOOXXOOXX") == ([1, 2, 2], [2, 2]) and "XOOXXOOXX" in ok
assert blocks("OXXOXXOXO") == ([2, 2, 1], [1, 1, 1, 1]) and "OXXOXXOXO" in ok
assert "OXXOOXOXX" in ok and blocks("OXXOOXOXX") == ([2, 1, 2], [1, 2, 1])
assert build((1, 1, 1, 1, 1)) == "XOXOXOXOX"
assert build((2, 1, 0, 1, 1)) == "XXOXOOXOX" and "XXOXOOXOX" in ok
assert build((2, 0, 2, 1, 0)) == "XXOOXXOXO" and "XXOOXXOXO" in ok
assert build((2, 0, 0, 1, 2)) == "XXOOOXOXX" and (2, 0, 0, 1, 2) in bad
assert build((2, 1, 0, 0, 2)) == "XXOXOOOXX" and (2, 1, 0, 0, 2) in bad

# ---- traps ----
assert len(all_s) == 126 == 9 * 8 * 7 * 6 // (4 * 3 * 2 * 1) == CHOICES[4]             # no rule (bank note)
assert sum(len(blocks(s)[0]) == len(blocks(s)[1]) for s in ok) == 26 == CHOICES[0]     # equal counts only
assert 45 - 26 == 19
assert [s for s in ok if len(blocks(s)[0]) == 5] == ["XOXOXOXOX"] and 45 - 1 == 44 == CHOICES[1]
assert 9 + 4 + 3 + 12 + 1 + 3 == 32 and 32 * 2 == 64 == CHOICES[3]                     # doubled every case

# ---- variant: six X, three O ----
v = [s for s in strings(6, 3) if good(s)]
vx, vo = cuts(6), cuts(3)
assert len(v) == 10 and 10 not in CHOICES
assert vx[3] == [(2, 2, 2)] and len(vx[4]) == 6 and all(sorted(p) == [1, 1, 2, 2] for p in vx[4]) and min(vx) == 3
assert {k: len(p) for k, p in vo.items()} == {2: 2, 3: 1}
assert by_counts(v) == {(3, 2): 1 * 2, (3, 3): 1 * 1 * 2, (4, 3): 6 * 1} and 2 + 2 + 6 == 10

# ---- script shape ----
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)

print(f"all checks pass: answer 45 (choice C), variant 10, {len(lines)} lines")
