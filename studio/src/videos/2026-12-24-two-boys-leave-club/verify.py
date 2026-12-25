"""Verify 2026-12-24-two-boys-leave-club (amc_practice_amc8_mixed_template:c1-202)."""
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
bank, qid = "amc_practice_amc8_mixed_template:c1-202".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [F(c.strip("\\()")) for c in q["choices"]]
half = lambda v: f"{int(v)} and a half" if v % 1 else str(int(v))
# main: totals
girls, staying = 5 * 146, 5 * 155; boys = 12 - 5; stay = boys - 2
assert (boys, stay, 5 + stay) == (7, 5, 10)
ans = F(girls + staying, 10)
assert ans == F(301, 2) == CH[q["correct_index"]] and q["correct_index"] == 2
# brute force: whole-number heights that fit every clue all give the same mean
left = 12 * 150 - girls - staying; n = 0
for g in combinations_with_replacement(range(138, 155), 4):
    g5 = girls - sum(g)
    if g5 not in range(138, 155): continue
    for b in ((155,) * 5, (150, 152, 155, 158, 160)):
        two = (left // 2, left - left // 2); full = [*g, g5, *b, *two]
        assert F(sum(full), 12) == 150 and F(sum(g) + g5, 5) == 146 and F(sum(b), 5) == 155
        assert F(sum(full) - sum(two), 10) == ans; n += 1
assert n > 100
said("sol1-who", 0, 12, 5, boys); said("sol1-who", 1, stay, 10)
said("sol1-totals", 0, girls); said("sol1-totals", 1, staying); said("sol1-totals", 2, girls, staying, girls + staying)
said("sol1-answer", 1, half(ans)); assert ans > 150
assert left == 295 and F(left, 2) < 150; said("sol1-check", 0, 12 * 150); said("sol1-check", 1, girls + staying, left)
# solution 2
gap = 155 - 146; assert gap == 9 and 146 + F(gap, 2) == ans
said("sol2", 1, gap); said("sol2", 3, half(F(gap, 2))); said("sol2", 4, half(146 + F(gap, 2)))
# traps
below, above = 5 * (150 - 146), 5 * (155 - 150); up = F(above - below, 10)
assert up == F(1, 2) and 150 + up == ans and 150 - up == CH[0] and CH[1] == 150
said("traps", 1, half(CH[0])); said("traps", 2, f"averaging {150 - 146} below 150: {below} below", f"averaging {155 - 150} above: {above} above"); said("traps", 3, above - below)
assert CH[3] == ans + F(1, 2) and CH[4] == F(150 + 155, 2); said("traps", 5, half(CH[4]))
hidden("150 and a half", "sol1-answer")
# variant: 12 students mean 151, 4 girls mean 140, boys who stay mean 160
g, b = 4 * 140, (12 - 4 - 2) * 160; v = F(g + b, 10); gone = 12 * 151 - g - b
assert v == 152 and v not in CH and gone == 292 and F(140 + 160, 2) != v            # the two who left: 146 cm each
said("sol1-answer", 0, girls + staying); said("variant-answer", 0, 12 - 4, 6); said("variant-answer", 2, g, b); said("variant-answer", 3, g + b); said("variant-answer", 4, v)
hidden(152, "traps")
print("answer 150.5 (C); variant 152: all checks pass")
