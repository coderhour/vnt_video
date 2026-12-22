"""Checks for 2026-12-22-couples-never-across (amc_practice_amc10_mock_test_template:c2-146).
Run: python3 verify.py  (asserts everything the narration claims)."""
from itertools import permutations

CHOICES = [12, 24, 48, 96, 480]
CORRECT_INDEX = 2


def seatings(n, across=True):
    """All numbered-chair seatings of n couples at 2n chairs (chairs 0..2n-1).
    Returns list of tuples seat[chair] = (gender, couple)."""
    N = 2 * n
    out = []
    for par in (0, 1):
        men_ch = [c for c in range(N) if c % 2 == par]
        wom_ch = [c for c in range(N) if c % 2 != par]
        for mp in permutations(range(n)):
            for wp in permutations(range(n)):
                seat = [None] * N
                for c, k in zip(men_ch, mp):
                    seat[c] = ('M', k)
                for c, k in zip(wom_ch, wp):
                    seat[c] = ('W', k)
                ok = True
                for c in range(N):
                    for d in [1] + ([n] if across else []):
                        o = seat[(c + d) % N]
                        if o[1] == seat[c][1]:
                            ok = False
                if ok:
                    out.append(tuple(seat))
    return out


def up_to_rotation(seats, N):
    canon = set()
    for s in seats:
        canon.add(min(tuple(s[(i + r) % N] for i in range(N)) for r in range(N)))
    return canon


# ---- main question: 5 couples, 10 chairs, no neighbor, no across, rotations same
S5 = seatings(5)
assert len(S5) == 480, len(S5)                      # numbered-chair count (trap E)
R5 = up_to_rotation(S5, 10)
assert len(R5) == 48, len(R5)                       # the answer
assert CHOICES[CORRECT_INDEX] == 48
# every round seating appears exactly 10 times among numbered ones (no symmetric seating)
assert len(S5) == 10 * len(R5)

# ---- Solution 1: pin Adam (couple 0) to chair 1 (index 0); men 3,5,7,9 in 4! orders
pinned = [s for s in S5 if s[0] == ('M', 0)]
assert len(pinned) == 48
men_orders = {tuple(s[c] for c in (2, 4, 6, 8)) for s in pinned}
assert len(men_orders) == 24
for mo in men_orders:
    assert sum(1 for s in pinned if tuple(s[c] for c in (2, 4, 6, 8)) == mo) == 2

# the example: Adam 1, Ben 3, Carl 5, Dan 7, Eli 9 (1-based chairs); wives' allowed chairs
men = {1: 'A', 3: 'B', 5: 'C', 7: 'D', 9: 'E'}
def nb(c, d):
    return (c - 1 + d) % 10 + 1
allowed = {}
for c, k in men.items():
    bad = {nb(c, 1), nb(c, -1), nb(c, 5)}
    allowed[k] = sorted({2, 4, 6, 8, 10} - bad)
assert allowed == {'A': [4, 8], 'B': [6, 10], 'C': [2, 8], 'D': [4, 10], 'E': [2, 6]}, allowed
# each free chair fits exactly two wives
for ch in (2, 4, 6, 8, 10):
    assert sum(ch in v for v in allowed.values()) == 2
# the loop order: Ava-4-Dina-10-Bella-6-Eve-2-Cleo-8-Ava, one loop of length 5
loop, w, ch = [], 'A', 4
seen = set()
while w not in seen:
    seen.add(w); loop.append((w, ch))
    nxt = [k for k, v in allowed.items() if ch in v and k != w][0]
    nch = [x for x in allowed[nxt] if x != ch][0]
    w, ch = nxt, nch
assert loop == [('A', 4), ('D', 10), ('B', 6), ('E', 2), ('C', 8)], loop
# the two fillings
def fillings(allowed):
    res = []
    ks = sorted(allowed)
    def rec(i, used, cur):
        if i == len(ks):
            res.append(dict(cur)); return
        for x in allowed[ks[i]]:
            if x not in used:
                cur[ks[i]] = x; rec(i + 1, used | {x}, cur); del cur[ks[i]]
    rec(0, set(), {})
    return res
F = fillings(allowed)
assert len(F) == 2
assert {'A': 4, 'D': 10, 'B': 6, 'E': 2, 'C': 8} in F
assert {'A': 8, 'C': 2, 'E': 6, 'B': 10, 'D': 4} in F
# Solution 2: three-seat rule, all clockwise or all counterclockwise
for f in F:
    dirs = {(f[k] - c) % 10 for c, k in men.items()}
    assert dirs in ({3}, {7})
assert 24 * 2 == 48 and 2 * 120 * 2 == 480 and 480 // 10 == 48

# ---- traps
assert 2 * 120 * 4 // 10 == 96                       # D: two separate loops (4 ways)
assert 1 * 120 * 2 // 10 == 24                       # B: forget even chairs
assert 24 * 1 == 24                                  # B: think wives forced (pinned method)
assert 1 * 120 * 1 // 10 == 12                       # A: drop both factors of two

# ---- variant: 4 couples, 8 chairs, same rules, rotations same -> 12
S4 = seatings(4)
assert len(S4) == 96
# across from a man is a man in 8 chairs, so the across rule changes nothing
assert len(seatings(4, across=False)) == 96
R4 = up_to_rotation(S4, 8)
assert len(R4) == 12, len(R4)
men4 = {1: 'A', 3: 'B', 5: 'C', 7: 'D'}
al4 = {}
for c, k in men4.items():
    assert (c - 1 + 4) % 8 + 1 in men4               # across chair holds a man
    bad = {(c - 1 + 1) % 8 + 1, (c - 1 - 1) % 8 + 1}
    al4[k] = sorted({2, 4, 6, 8} - bad)
assert al4 == {'A': [4, 6], 'B': [6, 8], 'C': [2, 8], 'D': [2, 4]}, al4
F4 = fillings(al4)
assert len(F4) == 2
assert {'A': 4, 'D': 2, 'C': 8, 'B': 6} in F4
assert 6 * 2 == 12
print("all checks pass: answer 48 (choice C), variant 12")
