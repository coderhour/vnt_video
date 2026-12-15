"""Checks for 2026-12-15-seven-cars-one-siding (amc_practice_amc10_mixed_template:c2-020).
Seven cars arrive in some order; each goes straight out or onto a dead-end siding (last in, first out);
they must leave as 1..7. Count the arrival orders that work. Answer 429 (choice B)."""
from itertools import permutations
from math import comb, factorial


def works(order):
    """Greedy simulation (forced: see moves())."""
    siding, need = [], 1
    for c in order:
        if c == need:
            need += 1
            while siding and siding[-1] == need:
                siding.pop(); need += 1
        else:
            siding.append(c)
    return need == len(order) + 1


def moves(order):
    """IN/OUT word with 'straight out' = IN then OUT at once. None if the order jams."""
    siding, need, w = [], 1, []
    for c in order:
        siding.append(c); w.append('I')
        while siding and siding[-1] == need:
            siding.pop(); need += 1; w.append('O')
    return ''.join(w) if need == len(order) + 1 else None


def decode(word):
    """Word -> arrival order: the k-th OUT hands out car k and takes the latest IN still waiting."""
    n = word.count('I')
    label, stack, ins, k = [None] * n, [], 0, 1
    for ch in word:
        if ch == 'I':
            stack.append(ins); ins += 1
        else:
            label[stack.pop()] = k; k += 1
    return tuple(label)


def dyck(n):
    out = []
    def go(w, i, o):
        if i == n and o == n: out.append(w); return
        if i < n: go(w + 'I', i + 1, o)
        if o < i: go(w + 'O', i, o + 1)
    go('', 0, 0)
    return out


# --- brute force over all orders ---
count = {n: sum(works(p) for p in permutations(range(1, n + 1))) for n in range(0, 9)}
assert [count[n] for n in range(9)] == [1, 1, 2, 5, 14, 42, 132, 429, 1430]
ANS = count[7]
assert ANS == 429
choices = [132, 429, 572, 1430, 3432]
assert choices.index(ANS) == 1  # correct_index 1 = B
assert factorial(7) == 5040 and 5040 - 429 == 4611  # hook: most orders jam
assert ANS < 5040 / 2

# three cars: only 2,3,1 jams
bad3 = [p for p in permutations((1, 2, 3)) if not works(p)]
assert bad3 == [(2, 3, 1)]
# and 3,1,2 works (3 waits, 1 out, 2 out, 3 out)
assert works((3, 1, 2))

# --- Solution 1: split by the first car ---
for n in range(1, 9):
    for k in range(1, n + 1):
        P = [p for p in permutations(range(1, n + 1)) if p[0] == k and works(p)]
        # the k-1 small cars all arrive right after k, before any big car
        for p in P:
            assert set(p[1:k]) == set(range(1, k))
        assert len(P) == count[k - 1] * count[n - k]
a = [1]
for n in range(1, 9):
    a.append(sum(a[k - 1] * a[n - k] for k in range(1, n + 1)))
assert a == [count[n] for n in range(9)]
assert [a[k - 1] * a[3 - k] for k in (1, 2, 3)] == [2, 1, 2]
assert [a[k - 1] * a[4 - k] for k in range(1, 5)] == [5, 2, 2, 5] and a[4] == 14
assert [a[k - 1] * a[5 - k] for k in range(1, 6)] == [14, 5, 4, 5, 14] and a[5] == 42
assert [a[k - 1] * a[6 - k] for k in range(1, 7)] == [42, 14, 10, 10, 14, 42] and a[6] == 132
terms7 = [a[k - 1] * a[7 - k] for k in range(1, 8)]
assert terms7 == [132, 42, 28, 25, 28, 42, 132] and sum(terms7) == 429
assert a[3] * a[3] == 25  # "car four first: 5 x 5"

# --- Solution 2: IN/OUT words = never-above-diagonal paths ---
for n in range(0, 8):
    W = dyck(n)
    orders = {decode(w) for w in W}
    good = {p for p in permutations(range(1, n + 1)) if works(p)}
    assert len(orders) == len(W) == len(good) and orders == good
    for p in good:
        assert decode(moves(p)) == p  # one word per order, one order per word
assert decode('IIOIOO') == (3, 1, 2)
assert moves((3, 1, 2)) == 'IIOIOO'
# grid: right = IN, up = OUT, never above y = x; each corner = left + below
G = {}
for i in range(8):
    for j in range(8):
        if j > i: continue
        G[i, j] = 1 if (i, j) == (0, 0) else G.get((i - 1, j), 0) + G.get((i, j - 1), 0)
assert G[7, 7] == 429
assert [G[n, n] for n in range(8)] == [1, 1, 2, 5, 14, 42, 132, 429]  # the diagonal = solution 1's list
GRID = [[G.get((i, j), None) for i in range(8)] for j in range(8)]  # GRID[outs][ins] for the builder
for j in range(8):
    print('outs', j, [G.get((i, j)) for i in range(8)])

# --- traps ---
assert comb(14, 7) == 3432  # E: every path, ignoring the "no OUT from an empty siding" rule
assert count[6] == 132 and count[8] == 1430  # A: six cars, D: eight cars
assert 572 not in count.values()  # C: not the count for any number of cars

# --- variant: six cars, car 3 arrives first -> 2 x 5 = 10 ---
V = [p for p in permutations(range(1, 7)) if p[0] == 3 and works(p)]
assert len(V) == 10 == a[2] * a[3]
print('all checks pass: answer', ANS, '| variant', len(V))
