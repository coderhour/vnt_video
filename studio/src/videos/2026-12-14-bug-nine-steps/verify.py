"""Verify c1-858: bug on a corner of a 5x5 grid, exactly 9 side-sharing steps. Run: python3 verify.py"""
import json, subprocess

def reach(n, steps):
    cur = {(0, 0)}
    for _ in range(steps):
        nxt = set()
        for r, c in cur:
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                rr, cc = r + dr, c + dc
                if 0 <= rr < n and 0 <= cc < n:
                    nxt.add((rr, cc))
        cur = nxt
    return cur

def fewest(n):  # BFS fewest steps from corner
    d = {(0, 0): 0}; q = [(0, 0)]
    for r, c in q:
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            rr, cc = r + dr, c + dc
            if 0 <= rr < n and 0 <= cc < n and (rr, cc) not in d:
                d[(rr, cc)] = d[(r, c)] + 1; q.append((rr, cc))
    return d

# bank answer
choices = [9, 12, 13, 24, 25]; correct_index = 1
S = reach(5, 9)
assert len(S) == choices[correct_index] == 12

dark = {(r, c) for r in range(5) for c in range(5) if (r + c) % 2 == 0}
light = {(r, c) for r in range(5) for c in range(5) if (r + c) % 2 == 1}
assert S == light
# corners all dark
assert all((r + c) % 2 == 0 for r, c in [(0, 0), (0, 4), (4, 0), (4, 4)])
# row counts of dark: 3,2,3,2,3 -> 13
rows = [sum(1 for c in range(5) if (r + c) % 2 == 0) for r in range(5)]
assert rows == [3, 2, 3, 2, 3] and sum(rows) == 13 == len(dark)
assert 25 - 13 == 12
# fewest steps = row + column; light squares need 1,3,5,7, max 7
F = fewest(5)
assert all(F[(r, c)] == r + c for r in range(5) for c in range(5))
assert sorted({F[s] for s in light}) == [1, 3, 5, 7] and max(F[s] for s in light) == 7
assert max(F.values()) == 8 and F[(4, 4)] == 8  # far corner gets eight
# back-and-forth: reachable at k steps => reachable at k+2
for k in range(1, 8):
    assert reach(5, k) <= reach(5, k + 2)
# hook: after 9 steps it might be right next to the start
assert (0, 1) in S and (1, 0) in S
# stripes: odd labels 1,3,5,7 hold 2,4,4,2
stripe = {k: sum(1 for r in range(5) for c in range(5) if r + c == k) for k in range(9)}
assert [stripe[k] for k in (1, 3, 5, 7)] == [2, 4, 4, 2] and 2 + 4 + 4 + 2 == 12
# even steps land on dark (13 = the corner's own color)
assert reach(5, 8) == dark and len(reach(5, 10)) == 13
# traps
assert 25 == 5 * 5                      # whole board
assert len(dark) == 13                  # corner's own color
assert 25 - 1 == 24                     # everything except the start
assert len(dark - {(0, 0)}) == 12       # other dark squares still wrong color
assert 9 == 9 * 1                       # one square per step
# variant: 6x6, exactly 8 steps
V = reach(6, 8)
dark6 = {(r, c) for r in range(6) for c in range(6) if (r + c) % 2 == 0}
assert len(dark6) == 18 == 36 // 2
F6 = fewest(6)
assert F6[(5, 5)] == 10
assert all(F6[s] <= 8 for s in dark6 - {(5, 5)})
assert V == dark6 - {(5, 5)} and len(V) == 17 == 18 - 1
print("all checks pass: answer 12 (choice B), variant 17")
