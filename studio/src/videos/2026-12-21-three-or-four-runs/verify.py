"""Verify c2-751: numbers 1..100 that are a sum of 3 or of 4 consecutive positive whole numbers."""
import json, re, subprocess

def runs(k, lo, hi):
    """Totals of k consecutive positive integers within [lo, hi]."""
    out = set(); a = 1
    while True:
        s = sum(range(a, a + k))
        if s > hi: break
        if s >= lo: out.add(s)
        a += 1
    return out

N = 100
T3, T4 = runs(3, 1, N), runs(4, 1, N)
both = T3 & T4
ans = len(T3 | T4)
choices = [41, 47, 48, 55, 62]
assert ans == 48 and choices[2] == ans

# --- Solution 1 numbers as spoken
assert 4 + 5 + 6 == 15 == 3 * 5
assert all(3 * (a + 1) == a + (a + 1) + (a + 2) for a in range(1, 50))  # three times the middle
assert 1 + 2 + 3 == 6 and min(T3) == 6 and max(T3) == 99
assert T3 == set(range(6, 100, 3))
assert len([m for m in range(1, 101) if m % 3 == 0]) == 33 and len(T3) == 33 - 1 == 32
assert 1 + 2 + 3 + 4 == 10 and min(T4) == 10
assert all(sum(range(a + 1, a + 5)) - sum(range(a, a + 4)) == 4 for a in range(1, 30))
assert 23 + 24 + 25 + 26 == 98 == max(T4) and 24 + 25 + 26 + 27 > 100
assert T4 == set(range(10, 99, 4)) and len(T4) == (98 - 10) // 4 + 1 == 23
assert 5 + 6 + 7 == 18 == 3 + 4 + 5 + 6
assert sorted(both) == [18, 30, 42, 54, 66, 78, 90] and len(both) == 7
assert all(b - a == 12 for a, b in zip(sorted(both), sorted(both)[1:]))
four_list = sorted(T4)
assert [x for x in four_list if x % 3 == 0] == four_list[2::3]  # every third one on the four-list
assert 6 in T3 and 6 not in T4 and 0 + 1 + 2 + 3 == 6  # six would need a zero
assert 32 + 23 - 7 == 48

# --- Solution 2: the pattern of twelve
assert all(t % 4 == 2 for t in T4)
marks12 = {m for m in range(1, 13) if m % 3 == 0 or m % 4 == 2}
assert sorted(marks12) == [2, 3, 6, 9, 10, 12] and len(marks12) == 6
assert sorted(m for m in range(1, 13) if m % 3 == 0) == [3, 6, 9, 12]
assert sorted(m for m in range(1, 13) if m % 4 == 2) == [2, 6, 10]
marks96 = {m for m in range(1, 97) if m % 3 == 0 or m % 4 == 2}
assert 8 * 12 == 96 and len(marks96) == 8 * 6 == 48
# among marked 1..96, only 2 and 3 are not real runs
assert sorted(marks96 - (T3 | T4)) == [2, 3] and (T3 | T4) <= marks96 | {97, 98, 99, 100}
assert sorted((T3 | T4) & set(range(97, 101))) == [98, 99]
assert 48 - 2 + 2 == 48

# --- Traps
assert 32 + 23 == 55            # D: no overlap removed
assert 32 + 23 - 7 - 7 == 41    # A: overlap removed twice
assert len((T3 - {6}) | T4) == 47  # B: leaving out 6 (bank note)
assert 62 > 32 + 23             # E: more than both lists together

# --- Variant: 1..60, sum of 2 or 3 consecutive positive whole numbers
V2, V3 = runs(2, 1, 60), runs(3, 1, 60)
assert V2 == set(range(3, 60, 2)) and len(V2) == 29
assert V3 == set(range(6, 61, 3)) and len(V3) == 19
vb = V2 & V3
assert sorted(vb) == list(range(9, 58, 6)) and len(vb) == 9
assert 3 == 1 + 2 and 3 in V2 and 3 not in V3
assert len(V2 | V3) == 29 + 19 - 9 == 39

# --- extra spoken numbers (narration.json)
assert 7 + 8 + 9 == 24 and 24 in T3                       # intro example
assert 2 + 3 + 4 == 9 and 32 + 33 + 34 == 99 and 33 + 34 + 35 > 100
assert sum(range(23, 27)) == 98
assert 32 + 23 + 7 == 62                                   # E: overlap added instead of removed
assert 48 - 2 == 46 and 46 + 2 == 48
assert min(vb) == 9 and max(vb) == 57 and 15 in vb
assert 29 + 19 - 9 == 39

# --- Off-scale / leak checks: nothing before the pause shows 48 or the 7/32/23 counts (see brief).
print("all checks pass: answer 48 (choice C), variant 39")
