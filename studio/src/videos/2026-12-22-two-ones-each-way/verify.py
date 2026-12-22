"""Checks for 2026-12-22-two-ones-each-way (amc_practice_amc10_counting_template:c2-019)."""
import itertools as it
from collections import Counter

CHOICES = [36, 48, 84, 90, 96]
CORRECT_INDEX = 3


def rows_with(n, k):
    return [r for r in it.product([0, 1], repeat=n) if sum(r) == k]


def grids(R, C, r, c):
    for g in it.product(rows_with(C, r), repeat=R):
        if all(sum(g[i][j] for i in range(R)) == c for j in range(C)):
            yield g


# --- brute force: main question ---
ALL = list(grids(4, 4, 2, 2))
assert len(ALL) == 90
assert CHOICES[CORRECT_INDEX] == 90

# --- Solution 1: split on overlap of rows 1 and 2 ---
TOP = rows_with(4, 2)
assert len(TOP) == 6  # 4 choose 2
by_overlap = Counter(sum(a & b for a, b in zip(g[0], g[1])) for g in ALL)
assert by_overlap == {2: 6, 0: 36, 1: 48}, by_overlap
# per top row: same 1, none 6, one 8 -> 15
for top in TOP:
    sub = [g for g in ALL if g[0] == top]
    assert len(sub) == 15
    c = Counter(sum(a & b for a, b in zip(g[0], g[1])) for g in sub)
    assert c == {2: 1, 0: 6, 1: 8}
    # case three: 4 possible second rows, 2 completions each
    seconds = Counter(g[1] for g in sub if sum(a & b for a, b in zip(g[0], g[1])) == 1)
    assert len(seconds) == 4 and set(seconds.values()) == {2}
    # case two: row 2 is the complement, row 3 any of 6
    seconds0 = Counter(g[1] for g in sub if sum(a & b for a, b in zip(g[0], g[1])) == 0)
    assert len(seconds0) == 1 and list(seconds0.values()) == [6]
assert 6 * (1 + 6 + 8) == 90

# --- Solution 2: top half column counts must mirror the bottom half ---
def half_counts(rows):
    return tuple(sum(col) for col in zip(*rows))

tops = Counter(half_counts(h) for h in it.product(TOP, repeat=2))
total = 0
by_type = Counter()
for v, f in tops.items():
    need = tuple(2 - x for x in v)
    total += f * tops.get(need, 0)
    by_type[tuple(sorted(v, reverse=True))] += f * tops.get(need, 0)
assert total == 90
assert by_type == {(2, 2, 0, 0): 6, (1, 1, 1, 1): 36, (2, 1, 1, 0): 48}, by_type
assert tops[(2, 2, 0, 0)] == 1 and tops[(1, 1, 1, 1)] == 6 and tops[(2, 1, 1, 0)] == 2
assert sum(1 for v in tops if sorted(v) == [0, 1, 1, 2]) == 12  # 4 spots for the 2, then 3 for the 0
assert sum(1 for v in tops if sorted(v) == [0, 0, 2, 2]) == 6

# --- traps ---
assert 6 * 6 == 36          # A: only case two
assert 6 * 8 == 48          # B: only case three
assert 36 + 48 == 84        # C: forgets case one
assert 6 * 2 + 36 + 48 == 96  # E: case one counted twice (rows 3 and 4 "swapped")

# --- variant: 3x3, two 1s in every row and column ---
V = list(grids(3, 3, 2, 2))
assert len(V) == 6
cv = Counter(sum(a & b for a, b in zip(g[0], g[1])) for g in V)
assert cv == {1: 6}  # copying row 1 is impossible
assert len(rows_with(3, 2)) == 3 and 3 * 2 == 6
# row 2 == row 1 leaves column counts (2,2,0): row 3 would need two 1s in one column
for top in rows_with(3, 2):
    assert not any(g[0] == top and g[1] == top for g in V)

# --- example grids used on screen (must be valid) ---
EXAMPLES = {
    "intro_schedule": ((1, 1, 0, 0), (0, 1, 1, 0), (1, 0, 0, 1), (0, 0, 1, 1)),
    "case_one": ((1, 1, 0, 0), (1, 1, 0, 0), (0, 0, 1, 1), (0, 0, 1, 1)),
    "case_two": ((1, 1, 0, 0), (0, 0, 1, 1), (1, 0, 1, 0), (0, 1, 0, 1)),
    "case_three": ((1, 1, 0, 0), (1, 0, 1, 0), (0, 1, 0, 1), (0, 0, 1, 1)),
}
for name, g in EXAMPLES.items():
    assert g in ALL, name
assert sum(a & b for a, b in zip(*EXAMPLES["case_three"][:2])) == 1

print("all checks pass: 90 (D); cases 6+36+48; variant 6")
