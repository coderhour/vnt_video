"""Verify 2026-12-14-socks-in-the-dark (amc_practice_amc8_counting_template:c1-876).

Drawer: 3 red, 5 blue, 9 green. Fewest socks to be SURE of 3 pairs (no sock in two pairs).
Brute force over every possible hand (counts per colour), then check every number the narration says.
"""
from itertools import product

CHOICES = [7, 8, 9, 10, 11]
CORRECT_INDEX = 1


def pairs(hand):
    return sum(c // 2 for c in hand)


def fewest_sure(limits, goal):
    """Smallest n such that EVERY hand of n socks (within limits) has >= goal pairs."""
    hands = list(product(*[range(l + 1) for l in limits]))
    for n in range(sum(limits) + 1):
        sized = [h for h in hands if sum(h) == n]
        if sized and all(pairs(h) >= goal for h in sized):
            return n
    return None


def biggest_short(limits, goal):
    """Largest hand with fewer than goal pairs."""
    hands = product(*[range(l + 1) for l in limits])
    return max(sum(h) for h in hands if pairs(h) < goal)


# ---- main question ----
LIM = (3, 5, 9)  # red, blue, green
ans = fewest_sure(LIM, 3)
assert ans == 8, ans
assert CHOICES[CORRECT_INDEX] == ans
assert biggest_short(LIM, 3) == 7

# sol1: two pairs = 4 socks, at most one single per colour (3 colours) -> 4 + 3 = 7
assert 2 * 2 + 3 == 7
# the unlucky hand: 5 green, 1 red, 1 blue -> 7 socks, exactly 2 pairs
G, R, B = 5, 1, 1
assert (R, B, G) <= LIM and R <= 3 and B <= 5 and G <= 9
assert R + B + G == 7 and pairs((R, B, G)) == 2
assert G // 2 == 2 and G % 2 == 1  # five green = two pairs + one single
# every 8th sock makes a third pair
for i in range(3):
    h = [R, B, G]
    h[i] += 1
    assert pairs(h) == 3
# no 7-sock hand has 3 pairs guaranteed; every 8-sock hand does
assert any(pairs(h) == 2 for h in product(range(4), range(6), range(10)) if sum(h) == 7)
assert all(pairs(h) >= 3 for h in product(range(4), range(6), range(10)) if sum(h) == 8)

# sol2: at most 3 singles. 8 socks -> at least 5 paired -> even -> at least 6 -> 3 pairs
for h in product(range(4), range(6), range(10)):
    singles = sum(c % 2 for c in h)
    assert singles <= 3
    assert sum(h) - singles == 2 * pairs(h)
assert 8 - 3 == 5 and 6 // 2 == 3
assert 7 - 3 == 4 and 4 // 2 == 2

# asked scene: 2 green = 1 pair, 4 green = 2 pairs, 3 green = 1 pair
assert 2 // 2 == 1 and 4 // 2 == 2 and 3 // 2 == 1

# ---- traps (as spoken) ----
assert 7 == biggest_short(LIM, 3)          # seven: biggest hand with only two pairs, one short
assert 7 + 2 == 9                          # nine: "third pair needs two brand new socks"
assert 6 + 3 + 1 == 10                     # ten: six for the pairs + one of each colour + one more
assert 9 + 2 == 11                         # eleven: all nine green first, then two more
assert 9 // 2 == 4                         # nine green already hold four pairs
# all wrong choices really fail to be the fewest / are not sure
assert fewest_sure(LIM, 3) not in (7, 9, 10, 11)

# ---- variant: 4 red, 6 blue, 8 green, 2 yellow; sure of 4 pairs ----
VLIM = (4, 6, 8, 2)
v = fewest_sure(VLIM, 4)
assert v == 11, v
assert biggest_short(VLIM, 4) == 10
assert 3 * 2 == 6 and 6 + 4 == 10
vh = (1, 1, 7, 1)  # red, blue, green, yellow
assert all(a <= b for a, b in zip(vh, VLIM)) and sum(vh) == 10 and pairs(vh) == 3
for i in range(4):
    h = list(vh)
    if h[i] < VLIM[i]:
        h[i] += 1
        assert pairs(h) == 4
# also check: variant answer not a main-question choice confusion; recap rule (pairs*2 + colours) holds here
assert (4 - 1) * 2 + 4 + 1 == v
assert (3 - 1) * 2 + 3 + 1 == ans

# off-scale note: the only figure is a drawer of socks drawn at true counts 3/5/9 (a count, not a ruler)
print("all checks pass: answer", ans, "(choice B), variant", v)
