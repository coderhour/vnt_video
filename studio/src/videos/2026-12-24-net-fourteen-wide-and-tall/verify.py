"""Verify 2026-12-24-net-fourteen-wide-and-tall (amc_practice_amc8_mixed_template:c1-895)."""
import json, sys
from fractions import Fraction as F
from itertools import *
from math import gcd, lcm, prod
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
N = json.loads((HERE / "narration.json").read_text())
CAP = {s["id"]: [N.get("captions", {}).get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def said(scene, i, *parts):
    """every derived string is in that line's caption"""
    for p in parts: assert str(p) in CAP[scene][i], (scene, i, p, CAP[scene][i])
def hidden(x, upto):
    """x is spoken nowhere before scene `upto`, line 0 (choice row excepted)"""
    for s in CAP:
        if s == upto: return
        if s != "question": assert not any(str(x) in c for c in CAP[s]), (x, s)
bank, qid = "amc_practice_amc8_mixed_template:c1-895".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [F(c.strip("\\()")) for c in q["choices"]]
half = lambda v: f"{int(v)} and a half" if v % 1 else str(int(v))
import re
def solve(W, T, c): w = F(W - c, 2); h = F(T, 2) - w; return w, h, c * w * h
# the bank figure: column of 4 rects (w, h, w, h), one flap on each side of the second
R = [tuple(map(int, m)) for m in re.findall(r'<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"', q["figure"])]
col = sorted((r for r in R if r[2] == 72), key=lambda r: r[1]); flaps = [r for r in R if r[2] != 72]
u = F(72, 6); assert [r[3] / u for r in col] == [4, 3, 4, 3] and all((r[2] / u, r[3] / u, r[1]) == (4, 3, col[1][1]) for r in flaps) and len(flaps) == 2
assert (max(r[0] + r[2] for r in R) - min(r[0] for r in R)) / u == 14 == (max(r[1] + r[3] for r in R) - min(r[1] for r in R)) / u
w, h, vol = solve(14, 14, 6); assert (w, h, vol) == (4, 3, 72) and vol == CH[q["correct_index"]] and q["correct_index"] == 2
# folding: the flap edges match the box end w by h; six faces in equal pairs
assert sorted([(6, w)] * 2 + [(6, h)] * 2 + [(w, h)] * 2) == sorted([(6, r[3] / u) for r in col] + [(r[2] / u, r[3] / u) for r in flaps])
said("sol1-across", 1, 14 - 6, f"w is {w}"); said("sol1-down", 0, 14 // 2); said("sol1-down", 1, f"h is {h}")
said("sol1-answer", 0, "6 by 4 by 3"); said("sol1-answer", 1, 6 * w); said("sol1-answer", 2, 72); hidden(72, "sol1-answer")
# solution 2: test every choice
H = {int(c): c / 24 for c in CH}; tall = {c: 2 * (4 + x) for c, x in H.items()}
assert tall == {48: 12, 60: 13, 72: 14, 84: 15, 96: 16} and H[60] == F(5, 2) and H[84] == F(7, 2)
said("sol2", 2, "h 2", "12 tall"); said("sol2", 3, "h 4", "16 tall"); said("sol2", 4, "h 2 and a half", "13 tall", "h 3 and a half", "15 tall"); said("sol2", 5, "h 3", "14 tall")
# traps
assert 6 * 4 * 4 == 96 and 2 * (4 + 4) == 16 and 6 * 14 == 84 and 6 * (14 - 6) == 48 and 6 * 5 * 2 == 60 and 2 * (5 + 2) == 14 and 5 + 6 + 5 == 16
# variant
assert solve(20, 16, 10) == (5, 3, 150) and 150 not in CH
said("variant-answer", 0, "w is 5"); said("variant-answer", 1, "h is 3"); said("variant-answer", 2, "10 by 5 by 3", 50); said("variant-answer", 3, 150); hidden(150, "variant-answer")
# off-scale drawing (px): column 240, flap / w 180, h 80. No ruler (6, 14 across, 14 down, in any mix) lands nearest 72
C, Wp, Hp = 240, 180, 80; rulers = [F(6, C), F(14, 2 * Wp + C), F(14, 2 * (Wp + Hp))]
for a, b in product(rulers, repeat=2):
    est = 6 * Wp * a * Hp * b
    near = min(abs(est - c) for c in CH); assert abs(est - 72) > near, float(est)
print("answer 72 (C); variant 150: all checks pass")
