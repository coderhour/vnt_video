"""Brute-force check for 2026-12-28-tom-beside-sue-ten-chairs
(amc_practice_amc10_mock_test_template:c1-623).

Chairs 0..9 clockwise. Rotations are the same; mirror images are NOT (the question only names rotations).
"""
import json
from collections import Counter
from itertools import combinations, permutations
from pathlib import Path

N = 10
BOYS = ["Tom", "Max", "Sam", "Ben", "Dan"]
GIRLS = ["Sue", "Ivy", "Kim", "Joy", "Mia"]
BOY = set(BOYS)


def key(s):
    """Rotation class: spin until Tom is in chair 0."""
    i = s.index("Tom")
    return s[i:] + s[:i]


def beside(s):
    return (s.index("Tom") - s.index("Sue")) % N in (1, N - 1)


# "No two girls together" with 5 girls in 10 round chairs forces girl, boy, girl, boy ...
patterns = [c for c in combinations(range(N), 5) if all((g + 1) % N not in c for g in c)]
assert patterns == [(0, 2, 4, 6, 8), (1, 3, 5, 7, 9)]
for c in patterns:  # the chairs just after the girls are 5 different boys' chairs = all of them
    assert {(g + 1) % N for g in c} == set(range(N)) - set(c)

# every legal seating (chairs labelled), before the Tom-Sue rule
legal = []
for girl_chairs in patterns:
    boy_chairs = [c for c in range(N) if c not in girl_chairs]
    for b in permutations(BOYS):
        for g in permutations(GIRLS):
            s = [None] * N
            for c, p in zip(boy_chairs, b):
                s[c] = p
            for c, p in zip(girl_chairs, g):
                s[c] = p
            legal.append(tuple(s))
assert len(legal) == 28800
together = [s for s in legal if beside(s)]

# --- answer ---------------------------------------------------------------
choices = [576, 1152, 2304, 2880, 14400]
answer = len({key(s) for s in together})
assert answer == choices[1] == 1152
assert set(Counter(key(s) for s in together).values()) == {10}

# --- solution 1: Tom fixed at the top -------------------------------------
fixed = [s for s in together if s[0] == "Tom"]
assert len(fixed) == 1152
assert {tuple(i for i in range(N) if s[i] not in BOY) for s in fixed} == {(1, 3, 5, 7, 9)}
assert {s.index("Sue") for s in fixed} == {1, 9}
assert 4 * 3 * 2 * 1 == 24 and 24 * 24 == 576 and 2 * 576 == 1152

# --- solution 2: fair share -----------------------------------------------
free = [s for s in legal if s[0] == "Tom"]
assert 5 * 4 * 3 * 2 * 1 == 120 and len(free) == 24 * 120 == 2880
share = Counter(s.index("Sue") for s in free)
assert share == {c: 576 for c in (1, 3, 5, 7, 9)} and 2880 / 5 == 576
assert share[1] + share[9] == 2 * 576 == 1152

# --- traps ----------------------------------------------------------------
# A 576: Sue on one side only; or mirror images also merged
assert sum(s[1] == "Sue" for s in fixed) == 24 * 24 == choices[0]
mirror = {min(k, key(k[::-1])) for k in fixed}
assert len(mirror) == 1152 / 2 == choices[0]
# C 2304: doubling again for which five chairs are the girls' chairs (Tom at the top leaves one pattern)
assert 2 * 1152 == choices[2] and sum(0 not in c for c in patterns) == 1
# D 2880: no Tom-Sue rule
assert len(free) == choices[3]
# E 14400: boys on five set chairs, girls on the other five, no Tom-Sue rule; each seating counted 5 times
set_chairs = [s for s in legal if s[0] in BOY]
assert len(set_chairs) == 120 * 120 == choices[4]
assert set(Counter(key(s) for s in set_chairs).values()) == {5}
assert [k for k in range(N) if all((c + k) % 2 == 0 for c in range(0, N, 2))] == [0, 2, 4, 6, 8]

# --- variant: Tom and Sue NOT side by side --------------------------------
apart = {key(s) for s in legal if not beside(s)}
assert len(apart) == 3 * 576 == 1728 and {s.index("Sue") for s in apart} == {3, 5, 7}
assert 1152 + 1728 == 2880

# --- script format --------------------------------------------------------
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print(f"all checks passed: answer {answer} (B), variant {len(apart)}, {len(lines)} lines")
