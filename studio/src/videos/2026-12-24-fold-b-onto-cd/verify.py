"""Verify 2026-12-24-fold-b-onto-cd (amc_practice_amc8_mixed_template:c1-773): fold an 8 x 10 rectangle from A so D lands on BC; DE = ?"""
import json, os, re, subprocess, sys
from itertools import product, combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: [N["captions"].get(t) or tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}
# Same words read straight from the voice text, so a caption override can't hide a wrong spoken number.
VOICE = {s["id"]: [tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}
def nums(t): return [int(x) for x in re.findall(r"\d+", t)]
def heard(scene, line, *want):
    """the digits in the VOICE text of `line` (1-based) are exactly these computed numbers, in order ("one" stays a word)"""
    got = nums(VOICE[scene][line - 1])
    assert got == list(want), (scene, line, got, want)
def bank(qid):
    out = subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", qid], capture_output=True, text=True, cwd=ROOT).stdout
    q = json.loads(out)
    return q, [int(re.sub(r"\D", "", c)) for c in q["choices"]]
from fractions import Fraction as F
from math import isqrt, sqrt
def fold(w, h):
    """exact fold: A=(0,0), B=(w,0), C=(w,h), D=(0,h). Returns D', E with D' = mirror image of D in line AE, D' on BC."""
    r = isqrt(h*h - w*w); assert r*r == h*h - w*w
    P = (F(w), F(r))                                    # on BC, at distance h from A
    # crease = perpendicular bisector of DD' ; it passes through A (AD = AD'); E is where it meets y = h
    mx, my = P[0] / 2, (P[1] + h) / 2
    E = (mx * h / my, F(h))
    # reflect D in AE and check it really lands on P
    t = (0 * E[0] + h * E[1]) / (E[0]**2 + E[1]**2)
    assert (2*t*E[0], 2*t*E[1] - h) == P
    return P, E
d2 = lambda a, b: (a[0]-b[0])**2 + (a[1]-b[1])**2
def dot(o, a, b): return (a[0]-o[0])*(b[0]-o[0]) + (a[1]-o[1])*(b[1]-o[1])
w, h = 8, 10; A, B, C, D = (0,0), (w,0), (w,h), (0,h)
P, E = fold(w, h); assert P == (8, 6) and E == (5, 10)
DE, BP, PC, EC = E[0], P[1], h - P[1], w - E[0]
q, ch = bank("amc_practice_amc8_mixed_template:c1-773")
assert ch == [3, 4, 5, 6, 8] and ch[q["correct_index"]] == DE == 5 and q["correct_index"] == 2
heard("question", 2, w, h); heard("question", 5, *ch)
# --- solution 1
assert d2(A, P) == h*h and d2(E, P) == DE**2 and dot(B, A, P) == 0 and dot(C, E, P) == 0
heard("sol1", 2, h, h); heard("sol1", 4, h, w); heard("sol1", 5, 10, h*h, h*h, w*w, h*h - w*w, BP); heard("sol1", 6, h, h, BP, PC)
heard("sol1b", 2, w)
assert [x for x in range(-99, 99) if (w - x)**2 + PC**2 == x*x] == [DE]
for x in range(-20, 20): assert (w - x)**2 == w*w - 2*w*x + x*x
heard("sol1b", 5, w, w, w*w, 2*w); heard("sol1b", 6, PC, PC**2); heard("sol1b", 7, 2*w, 2*w, w*w, PC**2, w*w + PC**2, 2*w)
assert F(w*w + PC**2, 2*w) == DE; heard("sol1b", 8, DE)
# --- solution 2: the big triangle A B D' goes to D' C E by a quarter turn and a half
assert dot(P, A, E) == 0                                # right angle at D'
k = F(PC, w); assert k == F(1, 2)
turn = lambda v: (-v[1]*k, v[0]*k)
assert turn((B[0]-A[0], B[1]-A[1])) == (C[0]-P[0], C[1]-P[1]) and turn((P[0]-B[0], P[1]-B[1])) == (E[0]-C[0], E[1]-C[1])
heard("sol2", 7, w, PC); heard("sol2", 8, h, h * k)
# --- traps: each wrong choice is a length in the picture
assert (EC, PC, BP, w) == (3, 4, 6, 8)
heard("traps", 1, BP); heard("traps", 2, PC); heard("traps", 3, EC, w, DE); heard("traps", 4, w, PC, w); heard("traps", 6, DE, EC, PC, DE)
assert EC**2 + PC**2 == DE**2 and PC != w
# --- variant 18 x 30
W, H = 18, 30; P2, E2 = fold(W, H); x2 = E2[0]; assert x2 == 10 and P2 == (18, 24)
heard("variant", 1, W, H); heard("variant-sol", 1, H, H, W, H*H, W*W); heard("variant-sol", 2, H*H - W*W, P2[1], P2[1])
heard("variant-sol", 3, H, P2[1], H - P2[1]); assert F(H - P2[1], W) == F(1, 3) and F(H, 3) == x2
heard("variant-sol", 4, W, 6, H); heard("variant-sol", 5, x2); heard("variant-sol", 6, W, x2, W - x2, H - P2[1], W - x2, x2)
assert (W - x2)**2 + (H - P2[1])**2 == x2**2
# --- drawing before the pause: sheet drawn 8 wide and 8.8 tall. A ruler set by either label must not read nearest 5.
hd = 8.8; pc = hd - sqrt(hd*hd - 64); de = (64 + pc*pc) / 16
near = lambda v: min(ch, key=lambda c: abs(c - v))
assert abs(pc - 5.134) < .001 and abs(de - 5.647) < .001 and near(de) == 6 and near(de * 10 / hd) == 6
vpc = 22 - sqrt(22*22 - 18*18); vde = (18*18 + vpc*vpc) / 36     # variant sheet drawn 18 by 22
assert round(vde) != x2 and round(vde * 30 / 22) != x2
print("ok: answer", DE, "variant", x2, "| off-scale: D' height", round(hd - pc, 3), "DE", round(de, 3))
