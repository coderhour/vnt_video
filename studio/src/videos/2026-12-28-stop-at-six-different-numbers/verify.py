"""Verify mock_test c2-009: a fair die is rolled until a 6; expected number of different numbers seen (6 included) = 7/2.
Variant: roll until an even number; expected number of different numbers seen (last roll included) = 7/4."""
import json
from fractions import Fraction as F
from functools import lru_cache
from itertools import permutations
from pathlib import Path

CHOICES = [F(5, 2), F(3), F(7, 2), F(4), F(6)]
CORRECT_INDEX = 2


def dist_count(stop, faces=6):
    """Exact distribution of the number of different numbers seen, stopping roll included (DP over the set seen)."""
    others = [f for f in range(1, faces + 1) if f not in stop]

    @lru_cache(None)
    def P(seen):
        move = 1 - F(len(seen), faces)  # chance a roll changes anything
        out = {1: F(len(stop), faces) / move}
        for u in others:
            if u not in seen:
                for k, p in P(seen | {u}).items():
                    out[k + 1] = out.get(k + 1, 0) + F(1, faces) / move * p
        return out

    return P(frozenset())


def mean(d):
    assert sum(d.values()) == 1
    return sum(k * p for k, p in d.items())


# --- Main question
dist = dist_count({6})
assert mean(dist) == F(7, 2)
assert [i for i, c in enumerate(CHOICES) if c == mean(dist)] == [CORRECT_INDEX]
assert min(dist) == 1 and max(dist) == 6
assert len({2, 5, 2, 6}) == 3  # the example in `asked`

# Solution 1: race of k against 6; a roll that is neither leaves the race undecided (geometric series)
half = F(1, 6) / (1 - F(4, 6))
assert half == F(1, 2) and 5 * half == F(5, 2) and 1 + 5 * half == F(7, 2)

# Solution 2: the 6 is equally likely in each spot of the first-appearance order
rolls = [4, 4, 2, 6, 2, 1, 4, 5, 1, 3]  # strip in the brief
assert list(dict.fromkeys(rolls)) == [4, 2, 6, 1, 5, 3]
assert len(set(rolls[:rolls.index(6) + 1])) == 3
pos = [0] * 6
for perm in permutations(range(1, 7)):
    pos[perm.index(6)] += 1
assert pos == [120] * 6
assert all(dist[k] == F(1, 6) for k in range(1, 7))  # so 6 first (1) = 6 after the other five (6) = 1/6
assert sum(range(1, 7)) == 21 and F(21, 6) == F(7, 2)

# --- Wrong choices
assert 5 * half == CHOICES[0]                     # A: the 6 itself left out
assert 6 * half == CHOICES[1]                     # B: the 6 given chance 1/2 too (its real chance is 1)
assert CHOICES[3] - 1 == 3 and F(3, 5) > half     # D: would need 3/5 for each of 1..5
assert 1 + 5 * F(3, 5) == CHOICES[3]
assert CHOICES[4] == max(dist) and dist[6] == F(1, 6)  # E: all six show up only when the 6 lands last

# --- Variant: stop at an even number
v = mean(dist_count({2, 4, 6}))
quarter = F(1, 6) / F(4, 6)  # the 3 against the three faces 2, 4, 6
assert quarter == F(1, 4) and v == 1 + 3 * quarter == F(7, 4)
assert v not in (F(7, 2), mean(dist_count({5, 6})))  # not this question's answer, not the parent's variant (7/3)

# --- Script contract
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print(f"all checks pass: answer 7/2 (C); variant 7/4; {len(lines)} lines")
