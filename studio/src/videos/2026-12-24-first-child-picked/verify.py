"""Ten in a line, pick 3, no two adjacent, child 1 picked: 21 (B). Variant: nine in a line, child 5 picked: 11."""
from itertools import combinations as C
apart = lambda t: all(b - a > 1 for a, b in zip(t, t[1:]))
choices = [15, 21, 28, 36, 56]
good = [t for t in C(range(1, 11), 3) if apart(t) and 1 in t]
assert len(good) == choices[1] == 21
assert (1, 4, 8) in good and (1, 4, 5) not in good
# solution 1: sorted by the lower of the other two
low = {l: [t[2] for t in good if t[1] == l] for l in range(2, 11)}
assert low[2] == [] and low[3] == [5, 6, 7, 8, 9, 10] and low[4] == [6, 7, 8, 9, 10]
assert [len(low[l]) for l in range(3, 9)] == [6, 5, 4, 3, 2, 1] and low[8] == [10] and low[9] == [] and low[10] == []
assert sum([6, 5, 4, 3, 2, 1]) == 21
# solution 2: all pairs minus neighbor pairs
pairs = list(C(range(3, 11), 2)); nb = [p for p in pairs if p[1] - p[0] == 1]
assert 8 * 7 == 56 and len(pairs) == 28 == 56 // 2 and [p[0] for p in nb] == list(range(3, 10)) and len(nb) == 7 and 28 - 7 == 21
# traps
assert len(pairs) == choices[2]                                             # C: neighbor rule ignored
assert len(list(C(range(2, 11), 2))) == 9 * 8 // 2 == choices[3]            # D: any two of the other nine
free = [t for t in C(range(1, 11), 3) if apart(t)]
assert len(free) == choices[4] and (2, 4, 6) in free                        # E: child 1 not required
assert sum(len(low[l]) for l in range(4, 9)) == 5 + 4 + 3 + 2 + 1 == choices[0]  # A: list starts at 4
# variant
v = [t for t in C(range(1, 10), 3) if apart(t) and 5 in t]
rest = [tuple(x for x in t if x != 5) for t in v]
assert {x for r in rest for x in r} == {1, 2, 3, 7, 8, 9}
assert sum(a < 5 < b for a, b in rest) == 9 and [r for r in rest if r[1] < 5] == [(1, 3)] and [r for r in rest if r[0] > 5] == [(7, 9)]
assert len(v) == 11 and 11 not in choices
print("ok: 21 (B); variant 11")
