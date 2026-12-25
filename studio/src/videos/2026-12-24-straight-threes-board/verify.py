"""Verify amc_practice_amc8_counting_template:c1-821: 3x6 board, 1x3 tiles."""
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


CHOICES, CORRECT = [4, 5, 6, 8, 9], 2


def pieces(t, n, k):
    s, c = "", 0
    V = {x[0][1] for x, d in t if d == "V"}
    H = {x[0] for x, d in t if d == "H"}
    while c < n:
        if c in V: s += "S"; c += 1
        else: assert all((r, c) in H for r in range(k)); s += "B"; c += k
    return s


a = {n: [pieces(t, n, 3) for t in tilings(board(3, n), 3)] for n in range(1, 8)}
N = {n: len(x) for n, x in a.items()}
ans = N[6]
assert ans == CHOICES[CORRECT] == 6
said("question", 3, "Is it " + ", ".join(map(w, CHOICES[:-1])) + ", or " + w(CHOICES[-1]))
by = Counter(x.count("B") for x in a[6])
assert by == {0: 1, 1: 4, 2: 1}                       # no 3 blocks: that needs 9 columns
assert {len(x) for x in a[6] if x.count("B") == 1} == {4}
said("sol1-count", 0, "one way"); said("sol1-count", 2, w(4) + " pieces", w(by[1]) + " ways"); said("sol1-count", 3, "one way")
said("sol1-count", 4, f"one plus {w(by[1])} plus one"); said("sol1-count", 5, w(ans) + " coverings", "choice " + "ABCDE"[CORRECT])
assert N[1] == N[2] == 1 and N[3] == 2; said("sol2", 2, w(N[3]) + " ways")
for n in (4, 5, 6, 7): assert N[n] == N[n - 1] + N[n - 3]
said("sol2", 5, f"four wide: {w(N[3])} plus {w(N[1])} is {w(N[4])}", f"five wide: {w(N[4])} plus {w(N[2])} is {w(N[5])}")
said("sol2", 6, f"six wide: {w(N[5])} plus {w(N[3])}. {w(N[6])} again")
# traps
assert N[5] == 4; said("traps", 0, w(N[5]), "three by five")
assert ans - by[0] == 5; said("traps", 1, w(ans - 1))
f = [1, 1]
while len(f) < 6: f.append(f[-1] + f[-2])
assert f[-1] == 8; said("traps", 2, w(f[-1]) + " is", ", ".join(map(w, f)))
assert N[7] == 9; said("traps", 4, f"{w(N[7])} is", f"{w(N[6])} plus {w(N[4])}")
assert {N[5], ans - 1, f[-1], N[7]} == set(CHOICES) - {ans}
# variant 4x8 with 1x4
v = [pieces(t, 8, 4) for t in tilings(board(4, 8), 4)]
vb = Counter(x.count("B") for x in v)
assert len(v) == 7 and vb == {0: 1, 1: 5, 2: 1}
said("variant-answer", 2, "four standing", "five pieces", w(vb[1]) + " places")
said("variant-answer", 4, f"one plus {w(vb[1])} plus one"); said("variant-answer", 5, w(len(v)) + " coverings")
print("OK", ans, len(v), a[6])
