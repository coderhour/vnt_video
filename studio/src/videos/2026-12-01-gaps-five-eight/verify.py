"""Verify: largest subset of {1..50} with no two elements differing by 5 or 8 (answer 24, choice C),
the narration's claims, the trap sets and the variant (1..40, no gaps of 3 or 4 -> 18)."""
from functools import lru_cache


def best(N, diffs):
    """Exact maximum by DP over the last max(diffs) choices."""
    m = max(diffs)
    full = (1 << m) - 1

    @lru_cache(None)
    def f(i, mask):  # bit k of mask = number i-1-k chosen
        if i > N:
            return 0
        r = f(i + 1, (mask << 1) & full)
        if all(not (mask >> (d - 1)) & 1 for d in diffs):
            r = max(r, 1 + f(i + 1, ((mask << 1) | 1) & full))
        return r
    return f(1, 0)


def ok(s, diffs):
    s = set(s)
    return all(x + d not in s for x in s for d in diffs)


def clash(s, diffs):
    s = sorted(s)
    return [(a, b) for a in s for b in s if b - a in diffs]


# --- main answer
choices = [22, 23, 24, 25, 26]
assert best(50, (5, 8)) == 24 and choices[2] == 24  # correct_index 2

# --- Solution 1: the loop 1..13
loop, x = [1], 1
while True:
    x = x + 5 if x + 5 <= 13 else x - 8
    if x == 1:
        break
    loop.append(x)
assert loop == [1, 6, 11, 3, 8, 13, 5, 10, 2, 7, 12, 4, 9], loop
# every clashing pair inside 1..13 is a loop neighbour pair: 8 pairs gap 5 + 5 pairs gap 8 = 13
pairs5 = [(a, a + 5) for a in range(1, 9)]
pairs8 = [(a, a + 8) for a in range(1, 6)]
assert len(pairs5) == 8 and len(pairs8) == 5
ring = {frozenset((loop[i], loop[(i + 1) % 13])) for i in range(13)}
assert ring == {frozenset(p) for p in pairs5 + pairs8}
# ring of 13 holds at most 6; same for any 13 in a row
assert best(13, (5, 8)) == 6
from itertools import combinations
for a in (1, 14, 27):  # each block of 13 in a row: brute force, at most 6
    blk = list(range(a, a + 13))
    assert max(k for k in range(14) for c in combinations(blk, k) if ok(c, (5, 8))) == 6
# tail 40..50: five 5-apart pairs + 50 alone -> at most 6
tail_pairs = [(40, 45), (41, 46), (42, 47), (43, 48), (44, 49)]
assert sorted([v for p in tail_pairs for v in p] + [50]) == list(range(40, 51))
assert best(11, (5, 8)) == 6
assert 3 * 6 + 6 == 24

# --- Solution 2: 13-hour clock (hour 13 = remainder 0)
hour = lambda n: (n - 1) % 13 + 1
assert hour(14) == 1 and hour(13) == 13 and hour(26) == 13
for a in range(1, 51):
    for b in range(a + 1, 51):
        if b - a in (5, 8):
            assert (hour(b) - hour(a)) % 13 in (5, 8)  # 5 forward or 5 back
        if hour(a) == hour(b):
            assert b - a in (13, 26, 39)
counts = {h: sum(1 for n in range(1, 51) if hour(n) == h) for h in range(1, 14)}
assert all(counts[h] == 4 for h in range(1, 12)) and counts[12] == 3 and counts[13] == 3
star = [1]
while len(star) < 13:
    star.append(hour(star[-1] + 5))
assert star == loop  # the star is the same loop
# removing 12 and 13 leaves chains 5,10,2,7 and 4,9,1,6,11,3,8
i12, i13 = star.index(12), star.index(13)
assert star[i13 + 1:i12] == [5, 10, 2, 7]
assert star[i12 + 1:] + star[:i13] == [4, 9, 1, 6, 11, 3, 8]
hours = [1, 2, 4, 5, 8, 11]
S = [n for n in range(1, 51) if hour(n) in hours]
assert len(S) == 24 and ok(S, (5, 8))
assert S == [1, 2, 4, 5, 8, 11, 14, 15, 17, 18, 21, 24, 27, 28, 30, 31, 34, 37, 40, 41, 43, 44, 47, 50]
bank_example = [1, 2, 4, 5, 8, 11, 14, 15, 17, 18, 21, 24, 27, 28, 30, 31, 34, 37, 40, 43, 46, 47, 49, 50]
assert len(bank_example) == 24 and ok(bank_example, (5, 8))  # the bank's (different) example is valid too

# --- traps
only8 = list(range(1, 9)) + list(range(17, 25)) + list(range(33, 41)) + [49, 50]
assert len(only8) == 26 and ok(only8, (8,)) and best(50, (8,)) == 26 and (1, 6) in clash(only8, (5,))
only5 = [n for n in range(1, 51) if (n - 1) % 10 < 5]
assert len(only5) == 25 and ok(only5, (5,)) and best(50, (5,)) == 25 and (3, 11) in clash(only5, (8,))
assert 23 < 50 * 6 / 13 < 23.1  # "about twenty-three" (23.08)
assert 22 < 24 and 23 < 24  # too small: a 24-set exists

# greedy from the start gives only 20 (not used in narration, note for the brief)
g = []
for n in range(1, 51):
    if n - 5 not in g and n - 8 not in g:
        g.append(n)
assert len(g) == 20

# --- variant: 1..40, no two differ by 3 or 4 -> 18
assert best(40, (3, 4)) == 18
h7 = lambda n: (n - 1) % 7 + 1
star7 = [1]
while len(star7) < 7:
    star7.append(h7(star7[-1] + 3))
assert sorted(star7) == list(range(1, 8))  # one loop of 7
assert best(7, (3, 4)) == 3 and 5 * 3 == 15
assert sorted([36, 39, 37, 40, 38]) == list(range(36, 41)) and best(5, (3, 4)) == 3
V = [n for n in range(1, 41) if h7(n) in (1, 2, 3)]
assert len(V) == 18 and ok(V, (3, 4)) and V[-1] == 38
print("all checks pass: answer 24, variant 18")
