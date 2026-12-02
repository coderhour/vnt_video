"""Verification for amc_practice_amc10_counting_template:c2-065 (answer 49, choice B)."""
from itertools import permutations, combinations, product
from collections import deque
from math import comb, factorial


def inv(p):
    return sum(1 for i in range(len(p)) for j in range(i + 1, len(p)) if p[i] > p[j])


def min_moves(n):
    """BFS over all orders: fewest adjacent swaps to reach the sorted line."""
    start = tuple(range(1, n + 1))
    dist = {start: 0}
    q = deque([start])
    while q:
        p = q.popleft()
        for i in range(n - 1):
            r = list(p); r[i], r[i + 1] = r[i + 1], r[i]; r = tuple(r)
            if r not in dist:
                dist[r] = dist[p] + 1; q.append(r)
    return dist


# 1. Fewest moves = number of out-of-order pairs (checked for every order of 7)
d7 = min_moves(7)
assert len(d7) == factorial(7) == 5040
assert all(d7[p] == inv(p) for p in d7)
answer = sum(1 for p in d7 if d7[p] == 18)
assert answer == 49
choices = [35, 49, 50, 55, 56]
assert choices[1] == answer  # correct_index 1

# 2. Total pairs, flip trick
assert comb(7, 2) == 21 == 7 * 6 // 2
assert all(inv(p[::-1]) == 21 - inv(p) for p in d7)
assert sum(1 for p in d7 if inv(p) == 3) == 49

# 3. One swap changes the count by exactly 1
for p in d7:
    for i in range(6):
        r = list(p); r[i], r[i + 1] = r[i + 1], r[i]
        assert abs(inv(r) - inv(p)) == 1

# 4. Insertion lists: c2..c7 with 0 <= ck <= k-1, sum 3 -> 49; and each list gives one line
lists = [c for c in product(*[range(k) for k in range(2, 8)]) if sum(c) == 3]
assert len(lists) == 49

def build(c):  # c[k-2] = number of shorter children to the right of child k
    line = [1]
    for k, ck in zip(range(2, 8), c):
        pos = len(line) - ck
        line.insert(pos, k)
    return tuple(line)

built = {build(c) for c in lists}
assert len(built) == 49 and all(inv(p) == 3 for p in built)

# Cases: one child adds 3 / 2+1 / 1+1+1
case3 = sum(1 for c in lists if sorted(c)[-1] == 3)
case21 = sum(1 for c in lists if sorted(c, reverse=True)[:2] == [2, 1])
case111 = sum(1 for c in lists if sorted(c, reverse=True)[:3] == [1, 1, 1])
assert (case3, case21, case111) == (4, 25, 20)
assert 4 == len(range(4, 8)) and 25 == 5 * 5 and 20 == comb(6, 3)
assert 4 + 25 + 20 == 49

# 5. Stars and bars: 56 - 6 - 1
free = [c for c in product(range(4), repeat=6) if sum(c) == 3]
assert len(free) == comb(8, 3) == 56
bad2 = [c for c in free if c[0] >= 2]   # child two adds 2 or 3
bad3 = [c for c in free if c[1] >= 3]   # child three adds 3
assert len(bad2) == 6 and sum(1 for c in bad2 if c[0] == 2) == 5 and sum(1 for c in bad2 if c[0] == 3) == 1
assert len(bad3) == 1
assert not [c for c in free if c[0] >= 2 and c[1] >= 3]
assert 56 - 6 - 1 == 49

# 6. Traps
assert 56 - 1 == 55   # forget child two's limit
assert 56 - 6 == 50   # forget child three's limit
assert comb(7, 3) == 35

# 7. Figure lines
line18 = (6, 7, 4, 5, 3, 1, 2)
assert inv(line18) == 18 and line18[::-1] == (2, 1, 3, 5, 4, 7, 6) and inv(line18[::-1]) == 3
assert build((1, 0, 0, 1, 0, 1)) == (2, 1, 3, 5, 4, 7, 6)
after = (6, 7, 4, 3, 5, 1, 2)  # swap the 5 and 3 (positions 4,5)
assert inv(after) == 17

# 8. Variant: 6 children, exactly 13 moves -> 14
d6 = min_moves(6)
assert comb(6, 2) == 15 and 15 - 13 == 2
v = sum(1 for p in d6 if d6[p] == 13)
assert v == 14
assert 4 + comb(5, 2) == 14

print("all checks pass: answer", answer, "variant", v)
