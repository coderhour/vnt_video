"""Verify 2026-12-24-four-mirror-shading (amc_practice_amc8_geometry_template:c1-993)."""
import json, re, sys
from itertools import *
from math import prod
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
N = json.loads((HERE / "narration.json").read_text())
CAP = {s["id"]: [N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def said(scene, i, *parts):
    """every derived string is in that line's caption"""
    for p in parts: assert re.search(r"(?<!\w)" + re.escape(str(p)) + r"(?!\w)", CAP[scene][i]), (scene, i, p, CAP[scene][i])
def hidden(x, upto):
    """x is spoken nowhere before line 0 of `upto` (the choice row excepted)"""
    for s in CAP:
        if s == upto: return
        if s != "question": assert not any(re.search(rf"\b{x}\b", c) for c in CAP[s]), (x, s)
bank, qid = "amc_practice_amc8_geometry_template:c1-993".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [int(c.strip("\\()")) for c in q["choices"]]; ANS = CH[q["correct_index"]]
L = "ABCDE"
def trap(line, value, letter):
    """that trap line names this choice's letter and value"""
    assert CH[L.index(letter)] == value != ANS; said("traps", line, value, letter)
def maps(n): return [lambda r, c: (r, n + 1 - c), lambda r, c: (n + 1 - r, c), lambda r, c: (c, r), lambda r, c: (n + 1 - c, n + 1 - r)]
def orbit(n, sq):
    o = {sq}
    while True:
        new = o | {m(*s) for m in maps(n) for s in o}
        if new == o: return frozenset(o)
        o = new
def groups(n): return {orbit(n, s) for s in product(range(1, n + 1), repeat=2)}
def lines(n, S): return sum({m(*s) for s in S} == set(S) for m in maps(n))
def fewest(n, S):
    """every shading with all 4 mirror lines is a union of groups: try them all"""
    G = list(groups(n))
    fits = [set().union(*u) for k in range(len(G) + 1) for u in combinations(G, k) if S <= set().union(*u)]
    assert all(lines(n, f) == 4 for f in fits)
    return min(len(f) - len(S) for f in fits)
# the shaded squares are read from the bank's figure
S = {(int(y) // 30 + 1, int(x) // 30 + 1) for x, y in re.findall(r'<rect x="(\d+)" y="(\d+)" width="30" height="30" fill="#cccccc"', q["figure"])}
assert S == {(1, 1), (1, 4), (2, 2), (3, 2), (3, 3), (5, 5)} and lines(5, S) < 4
said("intro", 0, len(S)); said("question", 1, "5 by 5", len(S))
assert fewest(5, S) == ANS == 15 and q["correct_index"] == 3
need = lambda sq: len(orbit(5, sq) - S)
corner, edge, ringc, rings, mid = (1, 1), (1, 4), (2, 2), (3, 2), (3, 3)
assert [need(x) for x in (corner, ringc, rings, edge, mid)] == [2, 3, 3, 7, 0]
assert orbit(5, corner) == {(1, 1), (1, 5), (5, 1), (5, 5)} and orbit(5, mid) == {mid} and len(orbit(5, edge)) == 8
assert orbit(5, ringc) | orbit(5, rings) == set(product((2, 3, 4), repeat=2)) - {mid} and orbit(5, rings) == {(2, 3), (3, 2), (3, 4), (4, 3)}
said("sol1-corners", 1, 2); said("sol1-ring", 1, 3); said("sol1-ring", 2, 3); said("sol1-edge", 3, 8, 7)
said("sol1-total", 0, "2 plus 3 plus 3 plus 7"); said("sol1-total", 1, 15, "D"); hidden(15, "sol1-total")
# edge group as told: left-right flip, then down, then a diagonal fold gives two per side
a = {edge, (1, 2)}; b = a | {(5, c) for _, c in a}; assert b | {(c, r) for r, c in b} == orbit(5, edge)
assert all(sum(s in side for s in orbit(5, edge)) == 2 for side in ([(1, c) for c in range(1, 6)], [(5, c) for c in range(1, 6)], [(r, 1) for r in range(1, 6)], [(r, 5) for r in range(1, 6)]))
# the finished grid: no group partly shaded, one group (the side middles) still white
F = set().union(*(orbit(5, s) for s in S)); assert lines(5, F) == 4 and len(F) == 21 and all(g <= F or not g & F for g in groups(5)) and sum(not g & F for g in groups(5)) == 1
# solution 2
white = [g for g in groups(5) if not g & S]; assert white == [frozenset({(1, 3), (3, 1), (3, 5), (5, 3)})]
assert len(groups(5)) - 1 == 5; said("sol2", 2, 5); said("sol2", 3, 4); said("sol2", 4, "25 minus 4 is 21", 6); said("sol2", 5, "21 minus 6 is 15")
# traps
on_mirror = lambda n, s: any(m(*s) == s for m in maps(n))
trap(0, 2 + 3 + 3, "A"); said("traps", 0, "2 plus 3 plus 3"); trap(1, 2 + 3 + 3 + 3, "B"); trap(3, 2 + 3 + 7, "C"); trap(4, 4 + 3 + 3 + 7, "E")
assert not on_mirror(5, edge) and all(m(*edge) != edge for m in maps(5)); said("traps", 2, 8, 4)
# variant: 4 x 4
V = {(2, 3), (1, 2), (3, 4)}
assert fewest(4, V) == 9 and len(orbit(4, (2, 3)) - V) == 3 and len(orbit(4, (1, 2)) - V) == 6 and (3, 4) in orbit(4, (1, 2)) and not orbit(4, (1, 1)) & V
assert len(orbit(4, (1, 2))) == 8 and len(orbit(4, (2, 3))) == 4
said("variant-answer", 0, 4, 3); said("variant-answer", 1, 8, 6); said("variant-answer", 2, "3 plus 6"); said("variant-answer", 3, 9); hidden(9, "variant-answer")
print("answer 15 (D); variant 9: all checks pass")
