"""verify.py for amc_practice_amc8_counting_template:c1-616 (2026-12-14-apples-oranges-split).

Ann, Ben and Cy share 6 identical apples and 6 identical oranges; each kid gets exactly 4 pieces.
Answer 19 (choice B, index 1). Variant: 5 apples + 7 oranges, 4 each -> 18.
Every number the narration states is checked below.
"""
import json, subprocess
from itertools import product
from math import comb

q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_counting_template:c1-616"], capture_output=True, text=True).stdout)
choices = [7, 19, 28, 49, 784]
assert [int(c.strip('\\()')) for c in q["choices"]] == choices
assert q["correct_index"] == 1


def shares(apples, oranges, kids=3, each=4):
    """Brute force: every (apples_i, oranges_i) per kid, totals and per-kid sums exact."""
    out = []
    for a in product(range(apples + 1), repeat=kids):
        if sum(a) != apples:
            continue
        for o in product(range(oranges + 1), repeat=kids):
            if sum(o) == oranges and all(x + y == each for x, y in zip(a, o)):
                out.append((a, o))
    return out


ways = shares(6, 6)
assert len(ways) == 19 == choices[q["correct_index"]]

# Oranges are forced: each apple split gives exactly one fruit split.
apple_splits = [a for a, _ in ways]
assert len(set(apple_splits)) == 19
for a, o in ways:
    assert o == tuple(4 - x for x in a)
# "twelve pieces" = all the fruit; 12 - 6 apples = 6 oranges
assert 3 * 4 == 12 == 6 + 6 and 12 - 6 == 6
# five apples -> minus one orange; six -> minus two
assert 4 - 5 == -1 and 4 - 6 == -2
# each kid 0..4 apples, adding to six
assert all(max(a) <= 4 for a in apple_splits)

# Solution 1: list by Ann's apples
by_ann = {k: sorted((b, c) for (x, b, c) in apple_splits if x == k) for k in range(5)}
assert by_ann[0] == [(2, 4), (3, 3), (4, 2)]                 # "two and four, three and three, four and two"
assert len(by_ann[1]) == 4 and by_ann[1][0] == (1, 4) and by_ann[1][-1] == (4, 1)   # "one and four up to four and one"
assert len(by_ann[2]) == 5 and by_ann[2][0] == (0, 4) and by_ann[2][-1] == (4, 0)   # "zero and four up to four and zero"
assert len(by_ann[3]) == 4 and len(by_ann[4]) == 3
assert 6 - 1 == 5 and 6 - 2 == 4 and 6 - 3 == 3 and 6 - 4 == 2
assert 3 + 4 + 5 + 4 + 3 == 19

# Solution 2: stars and bars minus overflow
assert 6 + 2 == 8 and comb(8, 2) == 8 * 7 // 2 == 28
unlimited = [a for a in product(range(7), repeat=3) if sum(a) == 6]
assert len(unlimited) == 28
bad_ann = sorted([a for a in unlimited if a[0] >= 5], reverse=True)
assert bad_ann == [(6, 0, 0), (5, 1, 0), (5, 0, 1)]          # spoken in this order
bad = [a for a in unlimited if max(a) >= 5]
assert len(bad) == 9 == 3 * 3
assert not any(sum(1 for x in a if x >= 5) >= 2 for a in unlimited)  # two kids can't both be greedy (5+5 > 6)
assert 28 - 9 == 19

# sol2 L8: "the four-piece rule took ways AWAY" (28 unlimited apple shares -> 19 legal fruit shares)
# six apples alone (no limit) = 28 > 19 = apples and oranges -> the four-piece rule removes ways
assert 28 > 19

# Traps
assert 28 * 28 == 784                         # bank note: both kinds shared separately, no link
assert 28 == comb(8, 2)                       # bank note: ignoring the per-kid limit
# "Twenty-eight counts Ann with six apples and minus two oranges"
assert (6, 0, 0) in unlimited and 4 - 6 == -2
# 7 = forget the limit AND who gets which, listing splits like 4,1,1 (as spoken)
unordered = {tuple(sorted(a, reverse=True)) for a in unlimited}
assert len(unordered) == 7 and (4, 1, 1) in unordered
assert len({tuple(sorted(a)) for a in apple_splits}) == 5      # with the limit it would be 5, not 7
assert len({a for a in apple_splits if sorted(a) == [1, 1, 4]}) == 3   # "four, one, one can go three ways"
# 49 = seven apple splits times seven orange splits (same no-limit, no-order story for each kind)
assert len({tuple(sorted(o, reverse=True)) for o in product(range(7), repeat=3) if sum(o) == 6}) == 7
assert 7 * 7 == 49
assert 784 > 19 and 49 > 19 and 7 < 19

# Variant: 5 apples + 7 oranges, 4 each -> 18
v = shares(5, 7)
assert len(v) == 18
va = [a for a, _ in v]
assert all(max(a) <= 4 for a in va) and 12 - 5 == 7
assert 5 + 2 == 7 and comb(7, 2) == 21
vu = [a for a in product(range(6), repeat=3) if sum(a) == 5]
assert len(vu) == 21 and len([a for a in vu if max(a) >= 5]) == 3
assert 21 - 3 == 18

print("all checks pass: answer 19 (choice B), variant 18")
