"""Verify 2026-12-15-knight-round-trip (amc_practice_amc10_mock_test_template:c1-991).
Coordinates: (r, c), r = row from the TOP (0..R-1), c = column from the left. Corner (0,0) color = "green" (r+c even).
"""
import json, subprocess

HOPS = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]


def graph(R, C, holes=()):
    sq = [(r, c) for r in range(R) for c in range(C) if (r, c) not in holes]
    S = set(sq)
    return sq, {s: [(s[0] + a, s[1] + b) for a, b in HOPS if (s[0] + a, s[1] + b) in S] for s in sq}


def longest_cycle(R, C, holes=()):
    sq, A = graph(R, C, holes)
    idx = {s: i for i, s in enumerate(sq)}
    best = [0, None]
    for st in sq:
        path, used = [st], {st}

        def dfs(u):
            for v in A[u]:
                if v == st and len(path) >= 3 and len(path) > best[0]:
                    best[0], best[1] = len(path), list(path)
                if v not in used and idx[v] > idx[st]:
                    used.add(v); path.append(v); dfs(v); path.pop(); used.discard(v)
        dfs(st)
    return best


def has_cycle_of_len(R, C, L, holes=()):
    sq, A = graph(R, C, holes)
    starts = sq[:1] if L == len(sq) else sq   # a loop through every square passes sq[0]
    for st in starts:
        found = []

        def dfs(path, used):
            if found:
                return
            u = path[-1]
            if len(path) == L:
                if st in A[u]:
                    found.append(list(path))
                return
            for v in A[u]:
                if v not in used:
                    used.add(v); path.append(v); dfs(path, used); path.pop(); used.discard(v)
        dfs([st], {st})
        if found:
            return found[0]
    return None


def is_loop(cyc, R, C):
    _, A = graph(R, C)
    return len(set(cyc)) == len(cyc) and all(cyc[(i + 1) % len(cyc)] in A[cyc[i]] for i in range(len(cyc)))


green = lambda s: (s[0] + s[1]) % 2 == 0

# --- main question -------------------------------------------------------
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc10_mock_test_template:c1-991"], capture_output=True, text=True, check=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [12, 16, 20, 24, 25]

best, cyc = longest_cycle(5, 5)
assert best == 24, best
assert choices[q["correct_index"]] == 24 == best

sq, A = graph(5, 5)
G = [s for s in sq if green(s)]; P = [s for s in sq if not green(s)]
assert len(sq) == 25 and len(G) == 13 and len(P) == 12           # "thirteen green, twelve purple"
assert all(green(s) for s in [(0, 0), (0, 4), (4, 0), (4, 4)])  # "all four corners are green"
# "the knight in the middle, on green: all eight hops land on purple"
assert green((2, 2)) and len(A[(2, 2)]) == 8 and all(not green(t) for t in A[(2, 2)])
# every hop flips the color (any square)
assert all(green(s) != green(t) for s in sq for t in A[s])
# "an L is three side-by-side steps" -> 3 switches, odd
assert all(abs(a) + abs(b) == 3 for a, b in HOPS)

# The loop shown in sol1-build: skips the TOP-RIGHT corner (0,4), starts at bottom-left (4,0).
LOOP = [(4, 0), (2, 1), (0, 0), (1, 2), (2, 4), (4, 3), (3, 1), (1, 0), (2, 2), (0, 3), (1, 1), (3, 0),
        (4, 2), (3, 4), (1, 3), (0, 1), (2, 0), (4, 1), (3, 3), (1, 4), (0, 2), (2, 3), (4, 4), (3, 2)]
assert is_loop(LOOP, 5, 5) and len(LOOP) == 24
assert set(sq) - set(LOOP) == {(0, 4)}                              # "it skipped just one green corner"
assert sum(green(s) for s in LOOP) == 12 and sum(not green(s) for s in LOOP) == 12   # 12 + 12
assert 12 + 12 == 24

# which square can a 24-loop skip? only a corner (not said as a rule on screen beyond the shown loop, kept for the reviewer)
for h in sq:
    c = has_cycle_of_len(5, 5, 24, holes=(h,))
    corner = h in [(0, 0), (0, 4), (4, 0), (4, 4)]
    assert (c is not None) == corner, h

# --- solution 2: row + column sum ----------------------------------------
# rows numbered 1..5 from the BOTTOM, columns 1..5 from the left; bottom-left corner = 1 + 1 = 2
rc = lambda s: (5 - s[0]) + (s[1] + 1)
assert rc((4, 0)) == 2
# one hop changes the sum by one or by three
assert {abs(rc(t) - rc(s)) for s in sq for t in A[s]} == {1, 3}
# a loop of n hops: sum returns home, so n even; hops == squares in a loop
# every hop flips the parity of the sum (checked above: changes are 1 or 3), so any closed trip has an even
# number of hops: no odd loop exists at all
assert all((rc(t) - rc(s)) % 2 == 1 for s in sq for t in A[s])
assert 25 % 2 == 1 and max(n for n in range(26) if n % 2 == 0) == 24

# --- traps ------------------------------------------------------------------
# 25: an open tour visiting all 25 squares exists (Greta's hook), but no 25-loop
TOUR = None
def find_tour(start):
    path, used = [start], {start}
    def dfs():
        if len(path) == 25:
            return True
        for v in sorted(A[path[-1]], key=lambda v: len([w for w in A[v] if w not in used])):  # Warnsdorff order
            if v not in used:
                used.add(v); path.append(v)
                if dfs(): return True
                path.pop(); used.discard(v)
        return False
    return list(path) if dfs() else None
TOUR = find_tour((4, 0))
assert TOUR and len(set(TOUR)) == 25 and all(TOUR[i + 1] in A[TOUR[i]] for i in range(24))
assert TOUR[0] not in A[TOUR[-1]]        # "it can't hop home"
print("hook tour (r,c from top-left):", TOUR)
# 12: only the purple squares; each purple comes with a green partner -> 12 * 2 = 24
assert len(P) == 12 and 12 * 2 == 24
# 16: the outer ring has 16 squares; both hops out of a corner leave the ring
ring = [s for s in sq if s[0] in (0, 4) or s[1] in (0, 4)]
assert len(ring) == 16
for cnr in [(0, 0), (0, 4), (4, 0), (4, 4)]:
    assert len(A[cnr]) == 2 and all(t not in ring for t in A[cnr])
# 20: twenty-square loops do exist, but 24 is longer
L20 = has_cycle_of_len(5, 5, 20)
assert L20 is not None and 20 < 24
print("a 20-loop:", L20)

# --- variant: 3 x 7 board -----------------------------------------------------
vsq, VA = graph(3, 7)
vg = [s for s in vsq if green(s)]; vp = [s for s in vsq if not green(s)]
assert len(vsq) == 21 and len(vg) == 11 and len(vp) == 10           # "eleven" corner color, "ten" other
assert all(green(s) for s in [(0, 0), (0, 6), (2, 0), (2, 6)])
vbest, vcyc = longest_cycle(3, 7)
assert vbest == 20 == 10 + 10
VLOOP = [(0, 0), (1, 2), (2, 0), (0, 1), (1, 3), (2, 5), (0, 6), (1, 4), (2, 6), (0, 5), (2, 4), (1, 6),
         (0, 4), (2, 3), (1, 5), (0, 3), (2, 2), (1, 0), (0, 2), (2, 1)]
assert is_loop(VLOOP, 3, 7) and len(VLOOP) == 20
print("variant loop skips:", set(vsq) - set(VLOOP))
print("ALL CHECKS PASS: answer 24 (choice D), variant 20")
