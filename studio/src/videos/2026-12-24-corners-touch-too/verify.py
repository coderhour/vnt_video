"""Verify 2026-12-24-corners-touch-too (amc_practice_amc8_counting_template:c1-734)."""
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
bank, qid = "amc_practice_amc8_counting_template:c1-734".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [int(c.strip("\\()")) for c in q["choices"]]; ANS = CH[q["correct_index"]]
L = "ABCDE"
def trap(line, value, letter):
    """that trap line names this choice's letter and value"""
    assert CH[L.index(letter)] == value != ANS; said("traps", line, value, letter)
SQ = list(product(range(2), range(3)))                       # (row, column)
near = lambda a, b: a != b and max(abs(a[0] - b[0]), abs(a[1] - b[1])) == 1
T = [(i, j) for i, j in combinations(range(6), 2) if near(SQ[i], SQ[j])]
ix = {s: i for i, s in enumerate(SQ)}
def grids(k): return [g for g in product(range(k), repeat=6) if all(g[i] != g[j] for i, j in T)]
col = lambda g, c: (g[ix[0, c]], g[ix[1, c]])
G = grids(4); assert len(G) == ANS == 48 and q["correct_index"] == 1
R, B, Gr, Y = range(4)
assert len({col(g, 0) for g in G}) == 12 == 4 * 3
mid = {col(g, 1) for g in G if col(g, 0) == (R, B)}; assert mid == {(Gr, Y), (Y, Gr)}
last = {col(g, 2) for g in G if col(g, 0) == (R, B) and col(g, 1) == (Gr, Y)}; assert last == {(R, B), (B, R)}
said("sol1-first", 2, "4 times 3 is 12"); said("sol1-next", 3, 2); said("sol1-last", 1, 2); said("sol1-total", 0, "12 ways"); said("sol1-total", 1, 48, "B"); hidden(48, "sol1-total")
# asked: outer columns never touch; solution 2: a middle square touches every other square
assert not any(near((r, 0), (s, 2)) for r in range(2) for s in range(2)) and all(near((r, 1), s) for r in range(2) for s in SQ if s != (r, 1))
assert any(col(g, 0) == col(g, 2) for g in G)
assert len({col(g, 1) for g in G}) == 12 and all(sum(col(g, 1) == m for g in G) == 2 * 2 for m in {col(g, 1) for g in G}); said("sol2", 4, "12 times 2 times 2 is 48")
# traps
two = {(col(g, 0), col(g, 1)) for g in G}; trap(0, len(two), "A"); said("traps", 0, "12 times 2")
trap(1, 12 * (2 * 2) * 2, "D"); said("traps", 1, "12 times 4"); pairs = [p for p in product(range(4), repeat=2) if p[0] != p[1]]
trap(3, len(pairs) ** 2, "E"); said("traps", 3, "12 times 12"); assert not set(range(4)) - {R, B, Gr, Y}
trap(5, 3 * len(two), "C"); said("traps", 5, "3 times 24"); assert all(sum((col(g, 0), col(g, 1)) == t for g in G) == 2 for t in two)
# variant
V = grids(5); assert len(V) == 720 == (5 * 4) * (3 * 2) * (3 * 2)
said("variant-answer", 0, 5, 4, 20); said("variant-answer", 1, 6); said("variant-answer", 3, "20 times 6 is 120"); said("variant-answer", 4, 720); hidden(720, "variant-answer")
print("answer 48 (B); variant 720: all checks pass")
