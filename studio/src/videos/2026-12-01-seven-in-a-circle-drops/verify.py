"""Checks for amc_practice_amc10_mock_test_template:c2-136 (circle of seven, exactly 3 drops)."""
from fractions import Fraction as F
from itertools import permutations, combinations
from math import factorial


def circle_drops(p):
    n = len(p)
    return sum(p[i] > p[(i + 1) % n] for i in range(n))


def line_drops(p):
    return sum(p[i] > p[i + 1] for i in range(len(p) - 1))


# --- Brute force: all 5040 seatings of 7 people around the circle ---
perms7 = list(permutations(range(1, 8)))
dist = {}
for p in perms7:
    d = circle_drops(p)
    dist[d] = dist.get(d, 0) + 1
assert sum(dist.values()) == 5040
ans = F(dist[3], 5040)
assert ans == F(151, 360), ans
choices = [F(19, 240), F(1, 6), F(397, 1680), F(151, 360), F(151, 315)]
assert choices.index(ans) == 3  # bank correct_index = 3 (D)

# circles up to rotation: 720, distribution 1,57,302,302,57,1 for 1..6 drops
assert {k: v // 7 for k, v in dist.items()} == {1: 1, 2: 57, 3: 302, 4: 302, 5: 57, 6: 1}
assert 0 not in dist and 7 not in dist  # a circle always has 1..6 drops

# --- Step shared by both solutions: cut just after the tallest (7) ---
# read a1..a6 then 7: circle drops = line drops of a1..a6 + 1 (7 -> a1 is a drop, a6 -> 7 is not)
for p in perms7:
    i = p.index(7)
    line = [p[(i + 1 + j) % 7] for j in range(6)]
    assert circle_drops(p) == line_drops(line) + 1
lines6 = list(permutations(range(1, 7)))
row6 = [sum(1 for q in lines6 if line_drops(q) == k) for k in range(6)]
assert row6 == [1, 57, 302, 302, 57, 1]
assert F(row6[2], 720) == ans

# --- Solution 1: grow the line, adding the new tallest person each time ---
# Insert new tallest into a line of n-1 with k drops: inside a drop or at the end keeps k (k+1 spots);
# inside a rise or at the front makes k+1 (n-1-k spots, = n-k-1 rises + front).
def grow(rows_up_to):
    row = [1]  # one person: 0 drops
    rows = [row]
    for n in range(2, rows_up_to + 1):
        new = [0] * n
        for k, c in enumerate(row):
            new[k] += c * (k + 1)
            new[k + 1] += c * (n - 1 - k)
        row = new
        rows.append(row)
    return rows

rows = grow(6)
assert rows == [[1], [1, 1], [1, 4, 1], [1, 11, 11, 1], [1, 26, 66, 26, 1], [1, 57, 302, 302, 57, 1]]
for n in range(1, 7):  # check every row by brute force
    bf = [sum(1 for q in permutations(range(n)) if line_drops(q) == k) for k in range(n)]
    assert bf == rows[n - 1]
# the worked step on screen: 2 drops in six = 3*66 (keep) + 4*26 (add one)
assert 3 * 66 + 4 * 26 == 302
# the insertion-rule example: line 2 5 1 4 3 (one drop? check) -> spot counts
ex = (2, 5, 1, 4, 3)
assert line_drops(ex) == 2
keep = add = 0
for pos in range(6):
    q = ex[:pos] + (6,) + ex[pos:]
    if line_drops(q) == 2:
        keep += 1
    else:
        assert line_drops(q) == 3
        add += 1
assert (keep, add) == (3, 3)

# --- Solution 2: mirror + one-drop count ---
# reversing a line of six turns each drop into a rise: k drops <-> 5-k drops
for q in lines6:
    assert line_drops(q[::-1]) == 5 - line_drops(q)
# 0 drops: 1 line. 1 drop: pick who goes in the first rising group (2^6 = 64 subsets),
# minus the 7 picks {}, {1}, {1,2}, ..., {1..6} that give no drop at all.
one = 0
for r in range(7):
    for s in combinations(range(1, 7), r):
        rest = sorted(set(range(1, 7)) - set(s))
        line = sorted(s) + rest
        if line_drops(line) == 1:
            one += 1
        else:
            assert line_drops(line) == 0 and list(s) == list(range(1, r + 1))
assert one == 2 ** 6 - 7 == 57
# 2 drops and 3 drops are mirrors, so equal; together 720 - 1 - 57 - 57 - 1
assert 720 - 1 - 57 - 57 - 1 == 604 and 604 // 2 == 302

# the circle can also be mirrored directly: c drops <-> 7 - c drops
for p in perms7[:500]:
    assert circle_drops(p[::-1]) == 7 - circle_drops(p)

# --- Traps ---
# A: tallest counted as two drops -> six need 1 drop: 57/720
assert F(57, 720) == F(19, 240)
# B: six possible counts (1..6) treated as equally likely
assert F(1, 6) == choices[1]
# C: wrap step assumed always a drop (without cutting at the tallest) -> line of seven with 2 drops
row7 = [sum(1 for q in perms7 if line_drops(q) == k) for k in range(7)]
assert row7 == [1, 120, 1191, 2416, 1191, 120, 1]
assert F(row7[2], 5040) == F(397, 1680)
# E: line of seven, no wrap step, exactly 3 drops
assert F(row7[3], 5040) == F(151, 315)

# --- Variant: six people in a circle, exactly 3 drops ---
perms6 = list(permutations(range(1, 7)))
v = F(sum(1 for p in perms6 if circle_drops(p) == 3), 720)
assert v == F(11, 20), v
# method: cut after tallest -> line of five with 2 drops
assert 2 ** 5 - 6 == 26
assert 120 - 1 - 26 - 26 - 1 == 66  # the middle count is its own mirror
assert F(66, 120) == F(11, 20)

# --- On-screen example circle (scene "asked" and the cut) ---
example = (3, 6, 2, 7, 1, 5, 4)  # clockwise from the top
assert circle_drops(example) == 4
i = example.index(7)
cut = [example[(i + 1 + j) % 7] for j in range(6)]
assert cut == [1, 5, 4, 3, 6, 2] and line_drops(cut) == 3  # 3 + 1 = 4

# --- Narration sanity: line count and caption length ---
import json, re, os
nj = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
lines = [l for sc in nj["scenes"] for l in sc["lines"]]
assert len(lines) <= 61, len(lines)  # 61 after the review fix added a trap line; the video is 6:30, under 7 min
for l in lines:
    assert len(re.sub(r"<[^>]+>", "", l)) <= 100, l
assert "Vantee" not in " ".join(lines)

print("all checks pass: answer 151/360 (D); variant 11/20")
