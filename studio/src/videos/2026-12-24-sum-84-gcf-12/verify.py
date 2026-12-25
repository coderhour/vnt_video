"""Verify 2026-12-24-sum-84-gcf-12 (amc_practice_amc8_number_theory_template:c1-406)."""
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
bank, qid = "amc_practice_amc8_number_theory_template:c1-406".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [F(c.strip("\\()")) for c in q["choices"]]
half = lambda v: f"{int(v)} and a half" if v % 1 else str(int(v))
def table(S, g): return [(a, S - a, lcm(a, S - a)) for a in range(1, S // 2 + 1) if gcd(a, S - a) == g]
T = table(84, 12); assert T == [(12, 72, 72), (24, 60, 120), (36, 48, 144)]
assert max(t[2] for t in T) == 144 == CH[q["correct_index"]] and q["correct_index"] == 2
said("sol1-blocks", 1, 84 // 12); assert all(7 % p for p in range(2, 7))
for i, (a, b, m) in enumerate(T):
    x, y = a // 12, b // 12; assert x + y == 7 and gcd(x, y) == 1 and m == 12 * x * y
    said("sol1-list", 0, f"{x} plus {y}"); said("sol1-list", 2 + i, f"{x} and {y}", f"{a} and {b}", f"12 times {x} times {y}")
    if i < 2: said("sol1-list", 2 + i, f"is {m}")
    said("sol2", 2, f"{x} by {y} holds {x*y}" )
said("sol1-list", 5, 144)
P = [x * (7 - x) for x in range(1, 4)]; assert P == [6, 10, 12] == sorted(P) and 12 * 12 == 144
for s in ("intro", "asked", "try1", "sol1-blocks"): assert not any("144" in c for c in CAP[s])
# traps
assert [CH[0], CH[1]] == [T[0][2], T[1][2]] and 12 * F(7, 2) ** 2 == 147 == CH[3] and 12 * F(7, 2) == 42 == gcd(42, 42) and 42 + 42 == 84
assert 12 * F(84, 2) == 504 == CH[4] and max(P) == 12
# variant: sum 60, factor 6
U = table(60, 6); assert U == [(6, 54, 54), (18, 42, 126)] and 126 not in CH
assert 60 // 6 == 10 and gcd(5, 5) == 5 and gcd(4, 6) == 2 and gcd(3, 7) == 1 and [x * (10 - x) for x in range(1, 6)] == [9, 16, 21, 24, 25]
said("variant-answer", 2, "18 and 42"); said("variant-answer", 4, "6 times 3 times 7"); said("variant-answer", 5, 126); hidden(126, "variant-answer")
print("answer 144 (C); variant 126: all checks pass")
