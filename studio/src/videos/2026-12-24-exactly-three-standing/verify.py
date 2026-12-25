"""Verify amc_practice_amc8_counting_template:c1-817: 2x7 dominoes, exactly 3 standing."""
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
from math import comb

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


CHOICES, CORRECT = [5, 6, 10, 20, 21], 2


def pieces(t, n):
    """covering -> string of S (standing) and B (2x2 block); fails if a lying domino is not stacked"""
    s, c = "", 0
    V = {x[0][1] for x, d in t if d == "V"}
    H = {x[0] for x, d in t if d == "H"}
    while c < n:
        if c in V: s += "S"; c += 1
        else: assert (0, c) in H and (1, c) in H; s += "B"; c += 2
    return s


A = [pieces(t, 7) for t in tilings(board(2, 7), 2)]
assert len(set(A)) == len(A)
by = Counter(x.count("S") for x in A)
good = [x for x in A if x.count("S") == 3]
ans = len(good)
assert ans == CHOICES[CORRECT] == 10
assert {len(x) for x in good} == {5} and {x.count("B") for x in good} == {2}
said("question", 3, "Is it " + ", ".join(map(w, CHOICES[:-1])) + ", or " + w(CHOICES[-1]))
said("sol1-count", 0, f"{w(7)} minus {w(3)} leaves {w(7-3)}")
said("sol1-count", 1, f"hold {w((7-3)//2)} blocks")
said("sol1-count", 2, f"{w(3+2)} pieces", "three standing", "two blocks")
said("sol1-count", 4, f"five times four is {w(5*4)}")
said("sol1-count", 6, f"cut {w(20)}"); assert 5 * 4 // 2 == ans
said("sol1-count", 7, f"{w(ans)} coverings", "choice " + "ABCDE"[CORRECT])
# solution 2: how the 3 standing dominoes are shared among the 3 gaps
g = Counter(tuple(sorted(map(len, x.split("B")), reverse=True)) for x in good)
assert g == {(3, 0, 0): 3, (2, 1, 0): 6, (1, 1, 1): 1}
said("sol2", 3, f"so {w(g[3,0,0])} ways"); said("sol2", 4, f"{w(g[2,1,0])} ways"); assert 3 * 2 == 6
said("sol2", 5, "one way"); said("sol2", 6, f"{w(3)} plus {w(6)} plus one is {w(ans)}")
# traps, each choice once
assert sum(by.values()) == 21; said("traps", 0, w(len(A)) + " counts every covering")
assert 5 * 4 == 20; said("traps", 1, w(20))
said("traps", 2, w(len(good[0])))
assert by[5] == 6; said("traps", 3, w(by[5]), "five standing")
assert {21, 20, 5, 6} == set(CHOICES) - {ans}
# variant
v = [x for x in (pieces(t, 8) for t in tilings(board(2, 8), 2)) if x.count("S") == 4]
assert len(v) == comb(6, 2) == 15 and {len(x) for x in v} == {6} and {x.count("B") for x in v} == {2}
said("variant-answer", 1, w(6) + " pieces"); said("variant-answer", 2, f"six times five is {w(30)}")
said("variant-answer", 4, w(len(v)) + " coverings")
brief = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "brief.md")).read()
import re
assert set(re.findall(r"\b[SB]{5}\b", brief)) == set(good)      # the ten thumbnails
print("OK", ans, len(v), good)
