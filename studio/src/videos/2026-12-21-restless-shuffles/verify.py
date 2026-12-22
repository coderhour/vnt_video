"""Checks for 2026-12-21-restless-shuffles (amc_practice_amc10_mock_test_template:c2-139).
Shuffles are tuples over 1..n (index 0 unused for readability: s[x] = sigma(x))."""
from itertools import permutations
from collections import Counter

def perms(n):
    return [(None,) + p for p in permutations(range(1, n + 1))]

def comp(s, t):  # x -> s(t(x))
    return (None,) + tuple(s[t[x]] for x in range(1, len(s)))

def moves_all(s):
    return all(s[x] != x for x in range(1, len(s)))

def shape(s):
    n, seen, parts = len(s) - 1, set(), []
    for i in range(1, n + 1):
        if i in seen: continue
        L, j = 0, i
        while j not in seen:
            seen.add(j); j = s[j]; L += 1
        parts.append(L)
    return tuple(sorted(parts, reverse=True))

def P(*imgs):  # build from images of 1..n
    return (None,) + imgs

# ---------- main question ----------
S4 = perms(4)
D4 = [s for s in S4 if moves_all(s)]
assert len(D4) == 9
pairs = [(s, t) for s in D4 for t in D4 if comp(s, t) == comp(t, s)]
assert len(pairs) == 33
choices = [15, 27, 33, 39, 45]
assert choices.index(len(pairs)) == 2   # correct_index 2

# shapes of the 9: 3 double swaps, 6 four-cycles
sh = Counter(shape(s) for s in D4)
assert sh == {(2, 2): 3, (4,): 6}
doubles = [s for s in D4 if shape(s) == (2, 2)]
cycles = [s for s in D4 if shape(s) == (4,)]
# four-cycles: start at 1, order the other three -> 3! = 6
assert len(cycles) == 6

def partners(s, pool):
    return [t for t in pool if comp(s, t) == comp(t, s)]

# ---------- Solution 1: "where does 1 go?" ----------
# Rule: tau(sigma(x)) = sigma(tau(x)), so tau(1) fixes tau(sigma(1)), tau(sigma(sigma(1))), ...
sw = P(2, 1, 4, 3)          # 1<->2, 3<->4
cyc = P(2, 3, 4, 1)         # 1->2->3->4->1
# four-cycle: tau(1) decides everything; tau(1) in {2,3,4} -> 3 partners
pc = partners(cyc, D4)
assert len(pc) == 3 and sorted(t[1] for t in pc) == [2, 3, 4]
assert set(pc) == {cyc, comp(cyc, cyc), comp(cyc, comp(cyc, cyc))}   # its own repeats
assert all(len(partners(c, D4)) == 3 for c in cycles)
# the four-cycle's partners in ALL 24 shuffles: 4 (adds do-nothing)
assert len(partners(cyc, S4)) == 4
# double swap: tau(1) decides tau(2) = sw(tau(1)); then tau(3) decides tau(4)
ps = partners(sw, D4)
assert len(ps) == 5
by1 = Counter(t[1] for t in ps)
assert by1 == {2: 1, 3: 2, 4: 2}
# branch tau(1)=2: tau(2)=1, tau(3) in {3,4} but must move -> 4 only
assert [t for t in ps if t[1] == 2] == [P(2, 1, 4, 3)]
assert sorted(t for t in ps if t[1] == 3) == sorted([P(3, 4, 1, 2), P(3, 4, 2, 1)])
assert sorted(t for t in ps if t[1] == 4) == sorted([P(4, 3, 1, 2), P(4, 3, 2, 1)])
# the five = 3 double swaps + 2 four-cycles (1->3->2->4->1 and 1->4->2->3->1)
assert Counter(shape(t) for t in ps) == {(2, 2): 3, (4,): 2}
assert P(3, 4, 2, 1) in ps   # 1->3->2->4->1
assert P(4, 3, 1, 2) in ps   # 1->4->2->3->1
assert all(len(partners(d, D4)) == 5 for d in doubles)
assert 3 * 5 + 6 * 3 == 33
# full partner lists among all 24 shuffles: 8 for a double swap (adds do-nothing, 1<->2, 3<->4)
p24 = partners(sw, S4)
assert len(p24) == 8
assert set(p24) - set(ps) == {P(1, 2, 3, 4), P(2, 1, 3, 4), P(1, 2, 4, 3)}

# ---------- Solution 2: the 9 x 9 table in blocks ----------
blk = Counter()
for s, t in pairs:
    blk[(shape(s), shape(t))] += 1
assert blk[((2, 2), (2, 2))] == 9        # all double swaps commute with each other
assert blk[((2, 2), (4,))] == 6
assert blk[((4,), (2, 2))] == 6
assert blk[((4,), (4,))] == 12           # itself + its reverse
assert 9 + 6 + 6 + 12 == 33
for c in cycles:
    inv = tuple([None] + [c.index(x) for x in range(1, 5)])
    sq = comp(c, c)
    assert set(partners(c, D4)) == {c, inv, sq} and shape(sq) == (2, 2)
# each four-cycle's square is the ONE double swap it commutes with; 6 cycles, 2 per double swap
assert Counter(comp(c, c) for c in cycles) == {d: 2 for d in doubles}
# symmetry: the table is symmetric, diagonal = 9
assert all((t, s) in pairs for s, t in pairs)
assert sum(1 for s, t in pairs if s == t) == 9

# ---------- traps ----------
assert 3 * 5 == 15                 # A: only double swaps as sigma
assert 3 * 3 + 6 * 3 == 27         # B: double swap partners = only the 3 double swaps
assert 3 * 7 + 6 * 3 == 39         # D: keeping 1<->2 and 3<->4 (they fix numbers)
assert 9 * 5 == 45                 # E: five partners for every sigma
# trap D: those two single swaps really commute with sw but fix numbers
for t in (P(2, 1, 3, 4), P(1, 2, 4, 3)):
    assert comp(sw, t) == comp(t, sw) and not moves_all(t)

# ---------- variant: same question on {1,...,5} ----------
S5 = perms(5)
D5 = [s for s in S5 if moves_all(s)]
assert len(D5) == 44
sh5 = Counter(shape(s) for s in D5)
assert sh5 == {(5,): 24, (3, 2): 20}
assert 4 * 3 * 2 * 1 == 24 and 10 * 2 == 20   # start at 1, order the other 4; pick the swap pair, 2 directions
v = sum(1 for s in D5 for t in D5 if comp(s, t) == comp(t, s))
assert v == 136
for s in D5:
    n = len(partners(s, D5))
    assert n == (4 if shape(s) == (5,) else 2)
assert 24 * 4 + 20 * 2 == 96 + 40 == 136
# triangle+swap: partners = turn the triangle 1 or 2 steps AND flip the pair
ts = P(2, 3, 1, 5, 4)
pt = partners(ts, D5)
assert len(pt) == 2 and all(t[4] == 5 and t[5] == 4 for t in pt)
assert len(partners(ts, S5)) == 6
print("all checks pass: 33 (choice C); variant 136")

# ---------- table order used on screen (brief) ----------
def loop(*seq):  # 1 -> seq[1] -> ... -> back to 1
    img = [None] * 5
    for a, b in zip(seq, seq[1:] + seq[:1]):
        img[a] = b
    return tuple(img)
D1, D2, D3 = P(2, 1, 4, 3), P(3, 4, 1, 2), P(4, 3, 2, 1)
L = [loop(1, 3, 2, 4), loop(1, 4, 2, 3), loop(1, 2, 3, 4), loop(1, 4, 3, 2), loop(1, 2, 4, 3), loop(1, 3, 4, 2)]
order = [D1, D2, D3] + L
assert sorted(order) == sorted(D4)
lit = [[comp(a, b) == comp(b, a) for b in order] for a in order]
for i in range(6):   # loop i squares to D(i//2)
    assert comp(L[i], L[i]) == order[i // 2]
    assert [j for j in range(9) if lit[3 + i][j]] == sorted([i // 2, 3 + i, 3 + (i ^ 1)])
for r in range(3):
    assert [j for j in range(9) if lit[r][j]] == [0, 1, 2, 3 + 2 * r, 4 + 2 * r]
assert sum(map(sum, lit)) == 33
print("table layout ok")
