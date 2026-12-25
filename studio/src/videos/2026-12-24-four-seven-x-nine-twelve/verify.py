"""Verify 2026-12-24-four-seven-x-nine-twelve (amc_practice_amc8_mock_test_template:c3-150)."""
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
bank, qid = "amc_practice_amc8_mock_test_template:c3-150".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [F(c.strip("\\()")) for c in q["choices"]]
half = lambda v: f"{int(v)} and a half" if v % 1 else str(int(v))
def works(known):
    """all rational x (not just whole) with mean = median: median must be one of the two inner known numbers or x"""
    a, b, c, d = sorted(known); S = sum(known); cand = {F(5 * b - S), F(S, 4), F(5 * c - S)}
    ok = sorted(x for x in cand if F(S + x) / 5 == sorted([*known, x])[2])
    scan = [F(k, 4) for k in range(-400, 800) if (S + F(k, 4)) / 5 == sorted([*known, F(k, 4)])[2]]
    assert scan == ok
    return ok
K = [4, 7, 9, 12]; S = sum(K); X = works(K)
assert S == 32 and X == [3, 8, 13] and sum(X) == 24 == CH[q["correct_index"]] and q["correct_index"] == 1
said("sol1-setup", 0, S)
for sc, x, m in (("sol1-seven", 3, 7), ("sol1-x", 8, 8), ("sol1-nine", 13, 9)):
    L = sorted([*K, x]); assert L[2] == m and sum(L) == 5 * m
    said(sc, 2, ", ".join(map(str, L))); said(sc, 1, f"x is {x}")
    if sc != "sol1-x": said(sc, 0, 5 * m); assert 5 * m - S == x
said("sol1-sum", 0, "3, 8 and 13"); said("sol1-sum", 1, sum(X)); hidden("24", "sol1-sum")
# x small -> 7 is the middle, x big -> 9, in between x
for x in range(-20, 60): assert sorted([*K, x])[2] == (7 if x <= 7 else 9 if x >= 9 else x)
# seesaw
for m, x, i in ((7, 3, 2), (9, 13, 5)):
    lo, hi = [m - k for k in K if k < m], [k - m for k in K if k > m]
    assert m + sum(lo) - sum(hi) == x
    said("sol2", i, *[f"{abs(m-k)} below" if k < m else f"{k-m} above" for k in K if k != m and not (m == 7 and k == 9)])
    said("sol2", i + 1, f"{sum(lo)} below and {sum(hi)} above", f"{abs(x-m)} {'below' if x < m else 'above'} {m}: {x}")
assert 9 - 7 == 2; said("sol2", 2, "9 sits 2 above"); said("sol2", 4, "32 over 4: 8")
# traps
assert CH == [21, 24, 27, 32, 45] and 8 + 13 == CH[0] and sum(X) + 3 == CH[2] and S == CH[3] and S + 13 == CH[4]
# variant
K2 = [2, 10, 11, 13]; S2 = sum(K2); assert S2 == 36 and works(K2) == [19]
assert 5 * 10 - S2 == 14 and sorted([*K2, 14])[2] == 11 and F(S2, 4) == 9 < 10 and 5 * 11 - S2 == 19
said("variant-answer", 0, S2); said("variant-answer", 1, 50, 14); said("variant-answer", 2, 9); said("variant-answer", 3, 55)
said("variant-answer", 4, 19); said("variant-answer", 5, ", ".join(map(str, sorted([*K2, 19])))); hidden(19, "variant-answer")
print("answer 24 (B); variant 19: all checks pass")
