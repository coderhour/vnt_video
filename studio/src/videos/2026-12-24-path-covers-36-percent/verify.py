"""2 m path inside a square garden covers 36%: side 20 (D). Variant 3 m, 64%: side 15."""
import json, os, re, subprocess
from fractions import Fraction as F
from math import pi, hypot
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def val(c):
    return eval(re.sub(r"(\d)\*?pi", r"\1*pi", c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "pi")))
eq = lambda a, b, t=1e-9: abs(a - b) < t
near = lambda CH, v: min(range(5), key=lambda i: abs(CH[i] - v))

q = bank("amc_practice_amc8_mock_test_template:c2-032"); CH = [val(c) for c in q["choices"]]
assert q["correct_index"] == 3
share = lambda s, w: 1 - F(s - 2 * w, 1) ** 2 / F(s) ** 2      # path's share of a side-s garden
def solve(w, p):  # every side in quarter meters up to 200; the share falls as the side grows, so there is one answer
    S = [F(k, 4) for k in range(8 * w + 1, 801)]
    v = [share(s, w) for s in S]; assert all(a > b for a, b in zip(v, v[1:]))
    return [s for s, x in zip(S, v) if x == p]
assert solve(2, F(36, 100)) == [20] and CH[3] == 20 and [share(c, 2) == F(36, 100) for c in CH] == [False, False, False, True, False]
# solution 1
assert 100 - 36 == 64 and F(8, 10) ** 2 == F(64, 100) and 1 - F(8, 10) == F(2, 10) and 2 + 2 == 4 and F(2, 10) * 20 == 4 and 10 * 2 == 20
# solution 2: 10 x 10 grid, ring one square wide
ring = [(i, j) for i in range(10) for j in range(10) if min(i, j) == 0 or max(i, j) == 9]
assert len(ring) == 36 == 100 - 8 * 8 and 20 / 10 == 2
# traps
assert F(2, 10) * CH[0] == 2                      # A: only 2 m of path across
assert 8 * 8 == 64 and 8 + 4 == CH[1]             # B: 64% read as 64 square meters
assert CH[2] == 20 - 4                            # C: the lawn's side
assert CH[4] - 4 == 21 and F(21, 25) == F(84, 100)  # E
# variant
assert solve(3, F(64, 100)) == [15]
assert 100 - 64 == 36 and F(6, 10) ** 2 == F(36, 100) and 3 + 3 == 6 and F(4, 10) * 15 == 6 and F(2, 10) * 15 == 3 and 5 * 3 == 15
# off-scale figures before the pauses: garden 560 px, path 90 px (main), 70 px (variant)
v = 560 / 90 * 2; print("ruler reads", v); assert near(CH, v) != 3
v = 560 / 70 * 3; assert abs(v - 15) > 5
assert abs(share(560, 90) - F(36, 100)) > F(1, 10) and abs(share(560, 70) - F(64, 100)) > F(1, 10)
# the figures as drawn (sizes read from the scenes)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
one = lambda pat: [F(x) for x in re.search(pat, src).groups()]
TS, TP = one(r"const TRUE: G = \{.*?S: (\d+), p: (\d+)"); VS, VP = one(r"const VarAnswer[\s\S]*?const g: G = \{.*?S: (\d+), p: (\d+)")
RS, RP = one(r"const Recap[\s\S]*?const g: G = \{.*?S: (\d+), p: (\d+)"); XS, XP, XE = one(r"S: (\d+), p: f < L4 \? (\d+) : ([\d.]+)")
for S, P in ((TS, TP), (RS, RP), (XS, XP)): assert P / S == F(2, 20) and share(S, P) == F(36, 100) and (S - 2 * P) / S == F(16, 20)
assert VP / VS == F(3, 15) and share(VS, VP) == F(64, 100) and XE / XS == F(2, 25)
SMP, SMS = one(r"const SM = \(p = (\d+)\).*?S: (\d+)"); SVP, = one(r"SM\((\d+)\)")
THS, THP = one(r"export const Thumb[\s\S]*?const g: G = \{.*?S: (\d+), p: (\d+)")
for S, P in ((SMS, SMP), (THS, THP)):  # off-scale: neither the ruler nor the shaded share gives the answer
    assert near(CH, float(S / P * 2)) != 3 and abs(share(S, P) - F(36, 100)) > F(1, 10)
assert abs(SMS / SVP * 3 - 15) > 5 and abs(share(SMS, SVP) - F(64, 100)) > F(1, 10)
print("OK: D 20, variant 15")
