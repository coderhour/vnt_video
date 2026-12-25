"""Verify amc_practice_amc8_counting_template:c1-827: 3x4 board minus top-left and bottom-right corners, dominoes."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """integer -> spoken words"""
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(scene, i, *parts):
    """line i of the scene contains every part, built below from COMPUTED numbers"""
    for p in parts:
        assert p.lower() in LINES[scene][i].lower(), (scene, i, p, LINES[scene][i])


from collections import Counter

def tilings(cells, k):
    """all coverings of a set of (row, col) by straight 1xk tiles, as frozensets of (cells, "H"/"V")"""
    if not cells: return [frozenset()]
    r, c = min(cells)
    out = []
    for d, t in (("H", [(r, c + j) for j in range(k)]), ("V", [(r + j, c) for j in range(k)])):
        if set(t) <= cells:
            out += [x | {(tuple(t), d)} for x in tilings(cells - set(t), k)]
    return out


def board(r, c, gone=()): return frozenset((i, j) for i in range(r) for j in range(c)) - set(gone)


CHOICES, CORRECT = [3, 4, 5, 6, 11], 2
B = board(3, 4, {(0, 0), (2, 3)})
T = [{x for x, _ in t} for t in tilings(B, 2)]
ans = len(T)
assert ans == CHOICES[CORRECT] == 5
said("question", 3, "Is it " + ", ".join(map(w, CHOICES[:-1])) + ", or " + w(CHOICES[-1]))
nb = lambda q, S: {p for p in S if abs(p[0] - q[0]) + abs(p[1] - q[1]) == 1}
D = lambda p, q: tuple(sorted((p, q)))
assert nb((1, 0), B) == {(2, 0), (1, 1)}; said("sol1-start", 0, "only two neighbors")


def forced(cells):
    """places dominoes while some square has one partner; returns (dominoes, cells left)"""
    cells, out = set(cells), []
    while True:
        one = [c for c in sorted(cells) if len(nb(c, cells)) == 1]
        if not one: return out, cells
        p = nb(one[0], cells).pop(); out.append(D(one[0], p)); cells -= {one[0], p}


down = [t for t in T if D((1, 0), (2, 0)) in t]; right = [t for t in T if D((1, 0), (1, 1)) in t]
pair = [t for t in down if D((2, 1), (2, 2)) in t]; rest = [t for t in down if t not in pair]
assert (len(down), len(right), len(pair), len(rest)) == (4, 1, 3, 1)
assert B - {(1, 0), (2, 0), (2, 1), (2, 2)} == {(r, c) for r in (0, 1) for c in (1, 2, 3)}   # a 2x3 block
assert rest[0] == {D((1, 0), (2, 0)), D((2, 1), (1, 1)), D((2, 2), (1, 2)), D((1, 3), (0, 3)), D((0, 1), (0, 2))}
o, left = forced(B - {(1, 0), (1, 1)})
assert not left and set(o) == {D((2, 0), (2, 1)), D((2, 2), (1, 2)), D((1, 3), (0, 3)), D((0, 1), (0, 2))}
said("sol1-down", 2, w(len(pair)) + " coverings"); said("sol1-down", 5, f"{w(3)} plus {w(1)} is {w(len(down))}")
said("sol1-right", 3, f"{w(len(down))} plus {w(len(right))}"); said("sol1-right", 4, w(ans) + " coverings", "choice " + "ABCDE"[CORRECT])
# solution 2: which rows cross the middle cut
L = {c for c in B if c[1] < 2}
assert len(L) == 5; said("sol2", 1, w(len(L)) + " squares")
cr = Counter(tuple(r for r in range(3) if D((r, 1), (r, 2)) in t) for t in T)
assert cr == {(0,): 2, (2,): 2, (0, 1, 2): 1}          # the middle row alone: none
assert {(2 - r, 3 - c) for r, c in B} == set(B)        # half turn
assert L - {(0, 1)} == {(1, 0), (1, 1), (2, 0), (2, 1)}
assert not nb((0, 1), L - {(1, 1)})                    # middle crossing strands the top left-side square
o, left = forced({c for c in B if c[1] > 1} - {(0, 2)}); assert not left and len(o) == 2
assert len(L) % 2 == 1 and {sum((r, 1) in d and (r, 2) in d for d in t for r in range(3)) for t in T} == {1, 3}
said("sol2", 8, f"{w(cr[0,])} plus {w(cr[2,])} plus {w(cr[0,1,2])} is {w(ans)}")
# traps
full = len(tilings(board(3, 4), 2))
assert (len(down), len(pair), 2 * len(pair), full) == (4, 3, 6, 11)
for i, n in enumerate((4, 3, 6, 11)): said("traps", i, w(n))
assert {4, 3, 6, 11} == set(CHOICES) - {ans}
# variant: both top corners gone
C = board(3, 4, {(0, 0), (0, 3)})
U = [{x for x, _ in t} for t in tilings(C, 2)]
R = [t for t in U if D((1, 0), (1, 1)) in t]; dn = [t for t in U if t not in R]
dd = [t for t in dn if D((1, 3), (2, 3)) in t]; dl = [t for t in dn if D((1, 2), (1, 3)) in t]
assert (len(R), len(dd), len(dl), len(U)) == (2, 3, 1, 6) and len(dd) + len(dl) == len(dn)
assert all({D((2, 0), (2, 1)), D((0, 1), (0, 2))} <= t for t in R)
o, left = forced(C - {(1, 0), (2, 0), (1, 2), (1, 3)}); assert not left
said("variant-answer", 1, w(len(R)) + " ways"); said("variant-answer", 3, w(len(dd)) + " ways"); said("variant-answer", 4, "one way")
said("variant-answer", 5, f"{w(len(R))} plus {w(len(dd))} plus {w(len(dl))}"); said("variant-answer", 6, w(len(U)) + " coverings")
print("OK", ans, len(U))
