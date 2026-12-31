"""AMC 10 Core Strategies #7: Casework, level 2. Brute-force checks for every number said in the video.
Sources: all own questions, written for this video: demo (two counters on a 3x3 board), ex1 (four-digit multiples of 5, digit sum 26),
ex2 and hook (three dice, one number = product of the other two), ex3 (rabbit schedule: 4 friends, 4 days), traps, tips.
Challenge = own numbers in the shape of amc_practice_amc10_algebra_template:c2-011 (a power equal to 1), checked in challenge_verify.py."""
from collections import Counter
from itertools import combinations, combinations_with_replacement, permutations, product

# demo: red and blue on different squares of a 3x3 board, never touching (corners count as touching)
B = list(product(range(3), repeat=2))
free = lambda r, board: [b for b in board if max(abs(b[0] - r[0]), abs(b[1] - r[1])) > 1]
kind = lambda r: ("center", "side", "corner")[(r[0] != 1) + (r[1] != 1)]
per = {k: {len(free(r, B)) for r in B if kind(r) == k} for k in ("center", "corner", "side")}
assert per == {"center": {0}, "corner": {5}, "side": {3}}
assert Counter(map(kind, B)) == {"corner": 4, "side": 4, "center": 1}
assert 9 - 1 - 5 == 3 and 9 - 1 - 3 == 5  # red touches 3 from a corner, 5 from a side
assert sum(len(free(r, B)) for r in B) == 32 == 4 * 5 + 4 * 3
# safe: a quarter turn matches the ways of one corner with the ways of the next, one to one
turn = lambda s: (s[1], 2 - s[0])
assert {turn(b) for b in free((0, 0), B)} == set(free(turn((0, 0)), B)) and turn((0, 0)) == (0, 2)

# ex1
N = [n for n in range(1000, 10000) if n % 5 == 0 and len(set(str(n))) == 4 and sum(map(int, str(n))) == 26]
assert len(N) == 12 and all(n % 10 == 5 for n in N) and 9 + 8 + 7 == 24
groups = [g for g in combinations([d for d in range(10) if d != 5], 3) if sum(g) == 21]
assert groups == [(4, 8, 9), (6, 7, 8)] and {tuple(sorted(map(int, str(n)[:3]))) for n in N} == set(groups)
assert [p for p in combinations_with_replacement(range(10), 2) if sum(p) == 12] == [(3, 9), (4, 8), (5, 7), (6, 6)]  # 6+6 repeats too
assert len(list(permutations(range(3)))) == 6
assert Counter(str(n)[0] for n in N) == {"4": 2, "6": 2, "7": 2, "8": 4, "9": 2}  # tip 2: the other split

# ex2
R = list(product(range(1, 7), repeat=3))
ok = lambda r: any(r[i] == r[i - 1] * r[i - 2] for i in range(3))
W = [r for r in R if ok(r)]
assert len(R) == 216 and len(W) == 25
assert Counter(map(min, W)) == {1: 16, 2: 9} and 3 * 3 > 6
sets = Counter(tuple(sorted(r)) for r in W)
assert sets == {(1, 1, 1): 1, **{(1, k, k): 3 for k in range(2, 7)}, (2, 2, 4): 3, (2, 3, 6): 6}
assert 25 - 9 == 16 and 25 - 6 + 3 == 22 and 25 - 1 == 24 and 25 - 1 + 3 == 27  # choices A, B, C, E
# trap 3: number groups are not equally likely
assert len(sets) == 8 and len(list(combinations_with_replacement(range(1, 7), 3))) == 56 and 8 * 216 != 25 * 56

# ex3: pairs per day, friends N O R T
PAIRS = [frozenset(p) for p in combinations("NORT", 2)]
twice = [s for s in product(PAIRS, repeat=4) if all(sum(f in d for d in s) == 2 for f in "NORT")]
good = [s for s in twice if len(set(s)) == 4]
assert len(PAIRS) == 6 and len(good) == 72 and len(twice) == 90  # answer C; choice E drops the pair rule
assert set(Counter(s[0] for s in good).values()) == {12}  # six Monday twins; choice A
no = frozenset("NO")
tue = Counter(s[1] for s in good if s[0] == no)
assert no not in tue and tue[frozenset("RT")] == 4
assert {p: c for p, c in tue.items() if len(p & no) == 1} == {frozenset(p): 2 for p in ("NR", "NT", "OR", "OT")}
assert {s[2:] for s in good if s[:2] == (no, frozenset("NR"))} == set(permutations([frozenset("OT"), frozenset("RT")]))
wed = {s[2] for s in good if s[:2] == (no, frozenset("RT"))}
assert wed == {frozenset(p) for p in ("NR", "NT", "OR", "OT")}
loose = [s for s in twice if s[0] == no and s[1] == frozenset("RT")]
assert len(loose) == 6
assert 6 * (2 + 4) == 36 and 6 * (8 + len(loose)) == 84 and 6 * (8 + 4) == 72  # choices B, D, C
assert sum(1 for s in twice if s[0] == s[1]) == 6  # without the pair rule, Tuesday can copy Monday

# trap 1, trap 2 (corner (0,0) cut off), when NOT to use
assert 8 * 5 == 40 != 32
cut = [b for b in B if b != (0, 0)]
assert {r: len(free(r, cut)) for r in cut if kind(r) == "side"} == {(0, 1): 3, (1, 0): 3, (1, 2): 2, (2, 1): 2}
assert {sum(d == 6 for d in r) for r in product(range(1, 7), repeat=4)} - {0} == {1, 2, 3, 4}

# every figure position in brief.md: the example schedules
for s in (["NO", "NR", "OT", "RT"], ["NO", "RT", "NR", "OT"], ["NO", "RT", "NT", "OR"]):
    assert tuple(map(frozenset, s)) in good
print("ok")

# figures.json (everything the scenes draw)
import json, pathlib
F = json.loads((pathlib.Path(__file__).parent / "figures.json").read_text())
assert {tuple(s) for s in F["corners"]} == {b for b in B if kind(b) == "corner"} and len(F["corners"]) == 4
assert {tuple(s) for s in F["sides"]} == {b for b in B if kind(b) == "side"} and len(F["sides"]) == 4
assert F["minRolls"] == [Counter(map(min, R))[k] for k in range(1, 7)]
assert {tuple(sorted(g)) for g in F["groups"]} == set(groups)
for g, o in zip(F["groups"], F["orders"]):
    assert len(o) == 6 and set(o) == {"".join(map(str, p)) for p in permutations(g)}
assert sorted(F["numbers"]) == sorted(map(str, N)) == sorted(x + "5" for o in F["orders"] for x in o)
assert {tuple(r) for r in F["rolls224"]} == {r for r in W if sorted(r) == [2, 2, 4]} and len(F["rolls224"]) == 3
assert {tuple(r) for r in F["rolls236"]} == {r for r in W if sorted(r) == [2, 3, 6]} and len(F["rolls236"]) == 6
assert {tuple(g) for g in F["wins"]} == set(sets) and len(F["wins"]) == 8
assert set(map(frozenset, F["pairs"])) == set(PAIRS) and len(F["pairs"]) == 6
assert tuple(map(frozenset, F["example"])) in good
assert {tuple(map(frozenset, u)) for u in F["unused"]} == {s[2:] for s in good if s[:2] == (no, frozenset("RT"))} and len(F["unused"]) == 4
print("figures ok")
# Example 1, "with a 9": the pairs that make 12 on screen are all there are; only 8 + 4 repeats no digit (9 and 5 are used)
assert {p for p in combinations_with_replacement(range(10), 2) if sum(p) == 12} == {(4, 8), (3, 9), (5, 7), (6, 6)}
print("pairs ok")
