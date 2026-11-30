"""verify.py for 2026-11-29-seven-votes-clear-winner (amc_practice_amc8_counting_template:c1-612).
Every number the narration states is checked here. Run: python3 verify.py"""
from itertools import product
from math import comb

CHOICES = [30, 33, 34, 35, 36]
CORRECT_INDEX = 1


def results(n):
    """All vote results (Maya, Sam, Theo) for n votes."""
    return [(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a)]


def clear_winner(r):
    m = max(r)
    return r.count(m) == 1


# brute force from individual ballots: 3^7 ballot sequences -> distinct results
seen = set()
for ballots in product(range(3), repeat=7):
    seen.add(tuple(ballots.count(i) for i in range(3)))
assert len(seen) == 36 == comb(9, 2) == len(results(7))
good = [r for r in seen if clear_winner(r)]
assert len(good) == 33
assert CHOICES[CORRECT_INDEX] == 33

# --- Solution 1: count all, then cross out the shared tops
# Ana gets k votes -> Ben and Cole split 7-k in (8-k) ways
per_k = [sum(1 for r in results(7) if r[0] == k) for k in range(8)]
assert per_k == [8, 7, 6, 5, 4, 3, 2, 1]
assert sum(per_k) == 36
assert 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 == 36
# a tie between all three is impossible: 7 isn't a multiple of 3
assert 7 % 3 != 0
# shared top: two tie for most
bad = sorted(r for r in seen if not clear_winner(r))
assert bad == [(1, 3, 3), (3, 1, 3), (3, 3, 1)]
assert 3 + 3 + 1 == 7
# "two leaders with two each is four, the third gets three and wins" (2,2,3 has a winner)
assert clear_winner((2, 2, 3)) and 2 + 2 + 3 == 7
# 4,4 would already be 8 votes
assert 4 + 4 == 8 > 7
assert 36 - 3 == 33

# --- Solution 2: count the winner directly
# winner gets k; the other two split 7-k, each fewer than k
def splits(k, n=7):
    return [(x, n - k - x) for x in range(n - k + 1) if x < k and n - k - x < k]

table = {k: len(splits(k)) for k in range(8)}
assert table == {0: 0, 1: 0, 2: 0, 3: 1, 4: 4, 5: 3, 6: 2, 7: 1}
assert splits(3) == [(2, 2)]
assert splits(4) == [(0, 3), (1, 2), (2, 1), (3, 0)]
assert 2 + 2 + 2 == 6 < 7     # winner with 2 can't happen
assert 1 + 2 + 3 + 4 + 1 == 11
assert 11 * 3 == 33
# each result has only one winner, so the three leaders' lists don't overlap
assert sum(sum(1 for r in good if r.index(max(r)) == i) for i in range(3)) == 33
for i in range(3):
    assert sum(1 for r in good if r.index(max(r)) == i) == 11

# --- Traps (as spoken)
assert 36 in CHOICES                      # forgot to cross out ties
assert 36 - 1 == 35 in CHOICES            # crossed out 3,3,1 just once
assert 36 - 2 == 34 in CHOICES            # found two of the three orders of 3,3,1, missed one
assert 36 - 6 != 34 and 36 - 3 - 3 == 30  # (alt. story for 30, not narrated)
assert (1 + 2 + 3 + 4) * 3 == 30 in CHOICES  # winner needs 4+ votes (forgot 3,2,2)
assert 4 > 7 / 2                          # "more than half" = 4 or more

# --- Variant: nine votes, three leaders
assert len(results(9)) == comb(11, 2) == 55
assert 10 + 9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 == 55
vbad = sorted(r for r in results(9) if not clear_winner(r))
assert vbad == [(1, 4, 4), (3, 3, 3), (4, 1, 4), (4, 4, 1)]
assert 4 + 4 + 1 == 9 and 3 + 3 + 3 == 9
assert 3 + 1 == 4
vgood = sum(1 for r in results(9) if clear_winner(r))
assert vgood == 51 == 55 - 4
# brute force from ballots too
vs = {tuple(b.count(i) for i in range(3)) for b in product(range(3), repeat=9)}
assert len(vs) == 55 and sum(clear_winner(r) for r in vs) == 51
# 5,5 is already ten
assert 5 + 5 == 10 > 9

print("all checks pass: answer 33 (index 1), variant 51")
