"""Checks for 2026-11-30-own-or-next-seat (amc_practice_amc10_counting_template:c2-014).

Six guests, round table, guest k may not sit in seat k or seat k+1 (seat 6 -> seat 1).
Answer: C, 80.  Variant: five guests, same rules -> 13.
"""
from itertools import combinations, permutations
from math import comb, factorial


def good(n, wrap=True, ban_next=True):
    """Seatings p (p[k] = seat of guest k, 0-based) avoiding the banned seats."""
    cnt = 0
    for p in permutations(range(n)):
        ok = True
        for k in range(n):
            if p[k] == k:
                ok = False
            if ban_next:
                if wrap and p[k] == (k + 1) % n:
                    ok = False
                if not wrap and p[k] == k + 1:
                    ok = False
        cnt += ok
    return cnt


def loop_links(n):
    # ring S0 G0 S1 G1 ... S(n-1) G(n-1) back to S0; link 2k = (G k, S k) "own",
    # link 2k+1 = (G k, S k+1) "next". Consecutive links share a node.
    links = []
    for k in range(n):
        links.append((k, k))            # guest k, own seat
        links.append((k, (k + 1) % n))  # guest k, next seat
    return links


def picks(n, k):
    """Sets of k banned pairs sharing no guest and no seat (brute force)."""
    links = loop_links(n)
    c = 0
    for s in combinations(range(2 * n), k):
        gs = [links[i][0] for i in s]
        ss = [links[i][1] for i in s]
        if len(set(gs)) == k and len(set(ss)) == k:
            c += 1
    return c


def nontouching_on_loop(L, k):
    return sum(1 for s in combinations(range(L), k)
               if all((b - a) % L not in (1, L - 1) for a, b in combinations(s, 2)))


def domino(L, k):
    # k dominoes + (L-2k) singles on a loop of L links: place one domino (L ways),
    # the rest is a row of (L-k-1) pieces, choose which k-1 are dominoes; divide by k.
    if k == 0:
        return 1
    num = L * comb(L - k - 1, k - 1)
    assert num % k == 0
    return num // k


# --- main question -------------------------------------------------------
choices = [76, 78, 80, 96, 265]
correct_index = 2
ans = good(6)
assert ans == 80 == choices[correct_index], ans

# question facts on screen
assert factorial(6) == 720 == 6 * 5 * 4 * 3 * 2 * 1
assert len(loop_links(6)) == 12  # twelve banned pairs

# clash-free picks == non-touching links on the 12-link loop (brute force both ways)
m = [picks(6, k) for k in range(7)]
assert m == [1, 12, 54, 112, 105, 36, 2], m
assert m == [nontouching_on_loop(12, k) for k in range(7)]
assert m == [domino(12, k) for k in range(7)]
# the narration's arithmetic
assert 12 * 9 // 2 == 54 and 12 * 9 % 2 == 0          # two links: 12 then 9, over 2
assert 3 * 2 + 6 == 12 and 2 + 6 == 8 and comb(8, 2) == 28 and 12 * 28 // 3 == 112
assert 3 * 2 + 4 == 10 and comb(7, 3) == 35 and 12 * 35 // 4 == 105  # four: 7 pieces
assert comb(6, 4) == 15 and 12 * 15 // 5 == 36                        # five: 6 pieces
# six links = every other link: all "own" (identity) or all "next" (shift by one)
six = [s for s in combinations(range(12), 6)
       if all((b - a) % 12 not in (1, 11) for a, b in combinations(s, 2))]
assert sorted(six) == [tuple(range(0, 12, 2)), tuple(range(1, 12, 2))]

terms = [(-1) ** k * m[k] * factorial(6 - k) for k in range(7)]
assert terms == [720, -1440, 1296, -672, 210, -36, 2], terms
assert [m[k] * factorial(6 - k) for k in range(7)] == [720, 12 * 120, 54 * 24, 112 * 6, 105 * 2, 36, 2]
assert sum(terms) == 80

# --- inclusion-exclusion is exact: each seating with j>=1 banned pairs counted once
for j in range(1, 7):
    assert sum((-1) ** (k + 1) * comb(j, k) for k in range(1, j + 1)) == 1

# --- traps ---------------------------------------------------------------
assert sum(terms[:6]) == 78                 # B: forget the +2
assert sum(terms[:6]) - 2 == 76             # A: subtract the 2 instead of adding
assert good(6, wrap=False) == 96            # D: seat 6 not next to seat 1 (11 links, a line)
line_m = [sum(1 for s in combinations(range(11), k)
              if all(b - a > 1 for a, b in combinations(s, 2))) for k in range(7)]
assert line_m == [1, 11, 45, 84, 70, 21, 1] == [comb(12 - k, k) for k in range(7)]
assert sum((-1) ** k * line_m[k] * factorial(6 - k) for k in range(7)) == 96
assert good(6, ban_next=False) == 265       # E: own seat only (derangements)

# --- variant: five guests -----------------------------------------------
v = good(5)
assert v == 13, v
vm = [picks(5, k) for k in range(6)]
assert vm == [1, 10, 35, 50, 25, 2] == [domino(10, k) for k in range(6)], vm
assert 10 * 7 // 2 == 35
assert 2 * 2 + 4 == 8 and comb(6, 2) == 15 and 10 * 15 // 3 == 50   # three: 2 dominoes + 4 singles
assert 3 * 2 + 2 == 8 and comb(5, 3) == 10 and 10 * 10 // 4 == 25   # four: 3 dominoes + 2 singles
vterms = [(-1) ** k * vm[k] * factorial(5 - k) for k in range(6)]
assert vterms == [120, -240, 210, -100, 25, -2], vterms
assert sum(vterms) == 13

# hook fact: the 12 banned pairs form ONE loop (bipartite graph is a single 12-cycle)
adj = {}
for g, s in loop_links(6):
    adj.setdefault(('G', g), []).append(('S', s))
    adj.setdefault(('S', s), []).append(('G', g))
assert all(len(v_) == 2 for v_ in adj.values()) and len(adj) == 12
seen, cur, prev = {('S', 0)}, ('S', 0), None
while True:
    nxt = [x for x in adj[cur] if x != prev][0]
    if nxt == ('S', 0):
        break
    seen.add(nxt); prev, cur = cur, nxt
assert len(seen) == 12  # single cycle through all 12 nodes

print("all checks pass: answer 80 (C), variant 13")
