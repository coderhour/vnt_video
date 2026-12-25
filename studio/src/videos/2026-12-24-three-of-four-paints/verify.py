"""Verify 2026-12-24-three-of-four-paints (amc_practice_amc8_counting_template:c1-747)."""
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
bank, qid = "amc_practice_amc8_counting_template:c1-747".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [int(c.strip("\\()")) for c in q["choices"]]; ANS = CH[q["correct_index"]]
L = "ABCDE"
def trap(line, value, letter):
    """that trap line names this choice's letter and value"""
    assert CH[L.index(letter)] == value != ANS; said("traps", line, value, letter)
# squares: 0 top left, 1 top right, 2 bottom left, 3 bottom right
SIDE = [(0, 1), (2, 3), (0, 2), (1, 3)]; DIAG = [(0, 3), (1, 2)]
ok = lambda g: all(g[a] != g[b] for a, b in SIDE)
def count(k, used=3): return [g for g in product(range(k), repeat=4) if ok(g) and len(set(g)) == used]
G = count(4); assert len(G) == ANS == 48 and q["correct_index"] == 4
assert all(sum(g[a] == g[b] for a, b in combinations(range(4), 2)) == 1 == sum(g[a] == g[b] for a, b in DIAG) for g in G)  # one matching pair, on a diagonal
RED = 0
six = sum(g[0] == g[3] == RED for g in G); assert six == 3 * 2 == 6 and 2 * 4 * six == 48
said("sol1-fill", 3, "3 times 2 is 6"); said("sol1-total", 0, 2, 4, 6); said("sol1-total", 1, 48, "E"); hidden(48, "sol1-total")
noy = [g for g in G if 3 not in g]; assert len(noy) == 12 == 3 * 2 * 2 and 4 * 12 == 48
assert all(sum(k not in g for g in G) == 12 for k in range(4)); said("sol2", 3, "3 times 2 times 2 is 12"); said("sol2", 4, "4 times 12 is 48")
# traps
trap(0, 4 * six, "C"); assert sum(g[0] == g[3] for g in G) == 24; said("traps", 0, "4 times 6")
trap(1, 2 * six, "A"); said("traps", 1, "2 times 6"); trap(2, 2 * 4 * 2, "B"); said("traps", 2, "2 times 4 times 2")
loose = [g for g in product(range(4), repeat=4) if g[0] == g[3] and g[1] != g[0] and g[2] != g[0]]
trap(4, len(loose), "D"); assert len(loose) == 4 * 3 * 3 == 36 and any(len(set(g)) == 2 for g in loose); said("traps", 5, "4 times 3 times 3")
# variant
v = len(count(5)); assert v == 120 == 2 * 5 * 4 * 3; said("variant-answer", 2, "2 times 5 is 10", "4 times 3 is 12", "10 times 12"); said("variant-answer", 3, v); hidden(v, "variant-answer")
print("answer 48 (E); variant 120: all checks pass")
