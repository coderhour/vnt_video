"""Verify amc_practice_amc8_counting_template:c1-257 (4 red + 4 blue tiles, no three of one color in a row)
and every number the narration states. Run: python3 verify.py"""
from itertools import combinations, groupby, product

CHOICES = [22, 32, 34, 36, 70]
CORRECT_INDEX = 2


def rows(r, b):
    n = r + b
    for c in combinations(range(n), r):
        s = ["B"] * n
        for i in c:
            s[i] = "R"
        yield "".join(s)


def good(s):
    return "RRR" not in s and "BBB" not in s


def runs(s):
    return [(k, len(list(g))) for k, g in groupby(s)]


def cuts(n):
    """compositions of n into parts 1 or 2, grouped by number of parts"""
    out = {}
    for k in range(1, n + 1):
        for p in product((1, 2), repeat=k):
            if sum(p) == n:
                out.setdefault(k, []).append(p)
    return out


# ---- main answer (brute force) ----
all_rows = list(rows(4, 4))
ok = [s for s in all_rows if good(s)]
assert len(all_rows) == 70
assert len(ok) == 34 == CHOICES[CORRECT_INDEX]

# ---- solution 1: blocks ----
c4 = cuts(4)
assert {k: len(v) for k, v in c4.items()} == {2: 1, 3: 3, 4: 1}   # no 1-block cut (4 in a row banned)
assert c4[3] == [(1, 1, 2), (1, 2, 1), (2, 1, 1)]
# block counts differ by at most one in every good row
for s in ok:
    rr = sum(1 for k, _ in runs(s) if k == "R")
    bb = sum(1 for k, _ in runs(s) if k == "B")
    assert abs(rr - bb) <= 1
    if rr != bb:  # more-blocks color starts and ends
        big = "R" if rr > bb else "B"
        assert s[0] == big and s[-1] == big
equal = 2 * (1 * 1 + 3 * 3 + 1 * 1)
assert 1 + 9 + 1 == 11 and equal == 22
unequal = 1 * 3 + 3 * 1 + 3 * 1 + 1 * 3
assert unequal == 12 and equal + unequal == 34


def count_by_blocks(rb, bb):
    return sum(1 for s in ok if sum(k == "R" for k, _ in runs(s)) == rb and sum(k == "B" for k, _ in runs(s)) == bb)


assert count_by_blocks(2, 2) == 2 and count_by_blocks(3, 3) == 18 and count_by_blocks(4, 4) == 2
assert count_by_blocks(2, 3) == 3 and count_by_blocks(3, 2) == 3 and count_by_blocks(3, 4) == 3 and count_by_blocks(4, 3) == 3
assert count_by_blocks(2, 4) == 0 and count_by_blocks(4, 2) == 0

# ---- solution 2: blue first, red in the gaps ----
# blue in k blocks -> k-1 inside gaps (each exactly one red block), 2 end gaps (0 or 1 red block)
def gap_count(k):
    tot = 0
    for m, cs in c4.items():
        ends = m - (k - 1)
        if ends < 0 or ends > 2:
            continue
        placements = {0: 1, 1: 2, 2: 1}[ends]
        tot += len(cs) * placements
    return tot


assert gap_count(3) == 1 + 6 + 1 == 8          # red 2 blocks: 1; red 3: 3 cuts x 2 ends = 6; red 4: 1
assert 3 * 2 == 6 and 8 * 3 == 24
assert gap_count(2) == 2 + 3 == 5              # red 2 blocks: 1 cut x 2 ends; red 3 blocks: 3 cuts x 1
assert gap_count(4) == 3 + 2 == 5              # red 3 blocks: 3 cuts; red 4 blocks: 1 cut x 2 ends
assert sum(len(c4[k]) * gap_count(k) for k in c4) == 24 + 5 + 5 == 34
for k in c4:  # cross-check the gap count against brute force
    assert len(c4[k]) * gap_count(k) == sum(1 for s in ok if sum(x == "B" for x, _ in runs(s)) == k)

# ---- traps ----
assert 70 == len(all_rows)                                   # ignore the rule (bank note)
assert 22 == sum(1 for s in ok if sum(k == "R" for k, _ in runs(s)) == sum(k == "B" for k, _ in runs(s)))  # bank note
assert 34 - 22 == 12
zigzag = [s for s in ok if len(runs(s)) == 8]
assert sorted(zigzag) == ["BRBRBRBR", "RBRBRBRB"] and 34 - len(zigzag) == 32   # forget the 4-and-4 zigzags
bad = [s for s in all_rows if not good(s)]
assert len(bad) == 36 == 70 - 34                             # count the rule-breaking rows instead

# ---- variant: 5 red, 3 blue ----
v = [s for s in rows(5, 3) if good(s)]
assert len(v) == 16
c5, c3 = cuts(5), cuts(3)
assert {k: len(x) for k, x in c5.items()} == {3: 3, 4: 4, 5: 1}
assert {k: len(x) for k, x in c3.items()} == {2: 2, 3: 1}
assert 3 * 2 == 6 and 3 * 1 * 2 == 6 and 4 * 1 == 4 and 6 + 6 + 4 == 16
# red in 5 singles needs >= 4 blue blocks: impossible
assert not any(sum(k == "R" for k, _ in runs(s)) == 5 for s in v)

print("all checks pass: answer 34 (choice C), variant 16")
