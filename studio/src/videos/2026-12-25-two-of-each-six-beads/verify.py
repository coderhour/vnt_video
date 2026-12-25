"""Six beads RRBBGG in a ring, turns are the same. Spots 1..6 clockwise from the top; an arrangement = string, char i = spot i+1."""
import json, os
from itertools import permutations
from math import comb, factorial as f

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))

turn = lambda s, k: s[-k % len(s):] + s[:-k % len(s)]  # k steps clockwise: spot i -> i + k
mirror = lambda s: s[0] + s[:0:-1]
circle = lambda s: frozenset(turn(s, k) for k in range(len(s)))
arrs = lambda beads: {"".join(p) for p in permutations(beads)}
fixed = lambda A, k: {s for s in A if turn(s, k) == s}

assert turn("RBGRBG", 1) == "GRBGRB" and turn("RBGRBG", 3) == "RBGRBG"
A = arrs("RRBBGG")
C = {circle(s) for s in A}
CHOICES = [11, 15, 16, 30, 90]
assert len(C) == 16 == CHOICES[2]

# Solution 1: beads passed on the short way between the reds
FILLS = ["BBGG", "BGBG", "BGGB", "GBBG", "GBGB", "GGBB"]
assert len(FILLS) == comb(4, 2) == 6
ZERO = ["RR" + x for x in FILLS]                   # reds at 1, 2; open 3 4 5 6
ONE = ["R" + x[0] + "R" + x[1:] for x in FILLS]    # reds at 1, 3; open 2 4 5 6
TWO = ["R" + x[:2] + "R" + x[2:] for x in FILLS]   # reds at 1, 4; open 2 3 | 5 6
groups = [{circle(s) for s in g} for g in (ZERO, ONE, TWO)]
assert [len(g) for g in groups] == [6, 6, 4] and set.union(*groups) == C
assert [len(circle(s)) for s in ZERO + ONE] == [6] * 12
assert turn("RBBRGG", 3) == "RGGRBB" and turn("RBGRGB", 3) == "RGBRBG"      # the two swaps
assert turn("RBGRBG", 3) == "RBGRBG" and turn("RGBRGB", 3) == "RGBRGB"      # the two that stay
TWO_REPS = ["RBBRGG", "RBGRGB", "RBGRBG", "RGBRGB"]
assert {circle(s) for s in TWO_REPS} == groups[2]

# Solution 2
assert len(A) == 90 == comb(6, 2) * comb(4, 2) and comb(6, 2) == 15
assert len({turn("RRBGBG", k) for k in range(6)}) == 6
assert [len(fixed(A, k)) for k in range(6)] == [90, 0, 0, 6, 0, 0] and f(3) == 6
special = {c for c in C if len(c) == 3}
assert special == {circle("RBGRBG"), circle("RGBRGB")} and set.union(*map(set, special)) == fixed(A, 3)
assert {len(c) for c in C} == {3, 6} and 90 - 6 == 84 and 84 // 6 + 6 // 3 == 14 + 2 == 16
assert (90 + 6) / 6 == 16

# Traps
assert 90 // 6 == 15 and 90 // 3 == 30
top_red = [s for s in A if s[0] == "R"]
assert len(top_red) == 30 == f(5) // (f(2) * f(2))
assert sorted(sum(s in c for s in top_red) for c in C) == [1] * 2 + [2] * 14
flip_classes = {c | circle(mirror(next(iter(c)))) for c in C}
assert len(flip_classes) == 11 and sum(len(c) for c in flip_classes) == 90
assert sum(circle(mirror(next(iter(c)))) != c for c in C) == 10  # 5 mirror pairs: 16 - 5 = 11
PAIRS = [("RRBBGG", "RRGGBB"), ("RRBGBG", "RRGBGB"), ("RBRBGG", "RBRGGB"), ("RGRBBG", "RGRGBB"), ("RBGRBG", "RGBRGB")]
assert {frozenset(map(circle, p)) for p in PAIRS} == {frozenset((c, circle(mirror(next(iter(c)))))) for c in C if circle(mirror(next(iter(c)))) != c}
assert all(x in ZERO + ONE + TWO_REPS for p in PAIRS for x in p)
assert circle(mirror("RBGRBG")) == circle("RGBRGB")
assert mirror("RBGRBG") == "RGBRGB"  # left-right mirror through spots 1 and 4

# Variant: eight beads, four red, two blue, two green
V = arrs("RRRRBBGG")
VC = {circle(s) for s in V}
assert len(V) == 420 == comb(8, 4) * comb(4, 2) and (comb(8, 4), comb(4, 2)) == (70, 6)
assert [len(fixed(V, k)) for k in range(8)] == [420, 0, 0, 0, 12, 0, 0, 0] and 4 * 3 == 12
assert sorted({len(c) for c in VC}) == [4, 8]
assert 420 - 12 == 408 and 408 // 8 == 51 and 12 // 4 == 3 and len(VC) == 54 == 51 + 3
assert 420 % 8  # 52.5
assert len(circle("RRBGRRBG")) == 4  # the drawn matching example
assert {c for c in VC if len(c) == 4} == {circle(h * 2) for h in ("RRBG", "RRGB", "RBRG")}

# Files
n = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
m = json.load(open(os.path.join(ROOT, "videos", os.path.basename(HERE), "meta.json")))
assert len(m["title"]) <= 60 and "\n0:00 The question" in m["description"] and m["mp4"] == "pending"
print("ok", len(lines), "lines, title", len(m["title"]))
# Rings drawn in brief.md
assert [turn("RRBGBG", k) for k in range(6)] == ["RRBGBG", "GRRBGB", "BGRRBG", "GBGRRB", "BGBGRR", "RBGBGR"]
assert [turn("RBGRBG", k) for k in range(3)] == ["RBGRBG", "GRBGRB", "BGRBGR"]
assert [turn("RGBRGB", k) for k in range(3)] == ["RGBRGB", "BRGBRG", "GBRGBR"]
assert "RRBGRBRG" in V and len(circle("RRBGRBRG")) == 8
