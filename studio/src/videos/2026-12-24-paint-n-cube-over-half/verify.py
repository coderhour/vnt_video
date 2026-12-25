"""Verify 2026-12-24-paint-n-cube-over-half (amc_practice_amc8_mock_test_template:c2-628): smallest n with over half of an n-cube unpainted."""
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
def groups(n, bottom=True):
    """paint count per unit cube, by enumeration; bottom=False: the z = 0 face stays bare"""
    c = {k: 0 for k in range(7)}
    for x, y, z in product(range(n), repeat=3):
        c[(x == 0) + (x == n-1) + (y == 0) + (y == n-1) + (z == n-1) + (bottom and z == 0)] += 1
    return c
B = {n: groups(n)[0] for n in range(1, 16)}
wins = [n for n in B if 2 * B[n] > n**3]
assert wins == list(range(10, 16)); ans = wins[0]
q, ch = bank("amc_practice_amc8_mock_test_template:c2-628")
assert ch == [6, 7, 8, 9, 10] and ch[q["correct_index"]] == ans == 10 and q["correct_index"] == 4
heard("question", 4, *ch)
# --- solution 1
for n in B: assert B[n] == max(n - 2, 0) ** 3
m = lambda n: (n - 2,) * 3
heard("sol1", 3, 6, *m(6), B[6]); heard("sol1", 4, 6, 6, 6, 6**3, B[6], 2*B[6])
heard("sol1", 5, 7, *m(7), B[7], 7**3, 2*B[7]); heard("sol1", 6, 8, *m(8), B[8], 8**3, 2*B[8])
heard("sol1", 7, 9, *m(9), B[9], 9**3); heard("sol1", 8, 2*B[9])
heard("sol1", 9, *m(10), B[10], 10**3); heard("sol1", 10, 2*B[10]); heard("sol1", 11, ans)
assert B[3] == 1 and B[2] == B[1] == 0 and all(2 * B[n] < n**3 for n in range(1, 6))   # "below six is no better"
heard("sol1", 12, 6, 5, B[5], 5**3, 4, B[4], 4**3, 3)
# --- solution 2: share of an edge, exact integers; grows with n: (n-1)/(n+1) > (n-2)/n for n >= 2
for n in range(2, 500): assert (n - 1) * n > (n - 2) * (n + 1)
heard("sol2", 2, 2, 2, 6, 2, 10); heard("sol2", 4, 9, 10)
heard("sol2", 5, 9, 9 - 2); heard("sol2", 6, 7, 7, 7, 7**3, 9**3); assert 2 * 7**3 < 9**3
heard("sol2", 7, 10, 10 - 2, 4); assert 8 * 5 == 4 * 10
heard("sol2", 8, 4, 4, 4, 4**3, 5**3); heard("sol2", 9, 64, 2 * 4**3, 5**3, 10); assert B[10] * 125 == 64 * 1000
# --- traps
heard("traps", 1, 9, B[9], 9**3); heard("traps", 2, 700, 700 // 2, B[9]); assert B[9] < 350 < 9**3 / 2
assert ans - 2 == 8; heard("traps", 3, 8, 2)
flat = [n for n in range(2, 20) if 2 * (n - 2)**2 > n**2][0]
assert flat == 7; heard("traps", 4, flat); heard("traps", 5, 7, 7, 5**2, 7**2)
assert 5 * 5 * 5 * 49 < 25 * 343          # the cube's share is smaller than the face's share
heard("traps", 7, 6, B[6], 6**3); assert 3 * B[6] < 6**3
# --- variant: bottom not painted
W = {n: groups(n, False)[0] for n in range(1, 16)}
vw = [n for n in W if 2 * W[n] > n**3]; assert vw == list(range(9, 16))
for n in range(2, 16): assert W[n] == (n - 2)**2 * (n - 1)
for n in range(2, 15): assert W[n + 1] * n**3 > W[n] * (n + 1)**3
heard("variant-answer", 2, 7, 5, 5, 6, W[7], 2*W[7], 7**3); heard("variant-answer", 3, 8, 6, 6, 7, W[8], 2*W[8], 8**3)
heard("variant-answer", 4, 7, 9, 7, 7, 8, W[9]); heard("variant-answer", 5, 2*W[9], 9**3); heard("variant-answer", 6, vw[0])
print("ok: answer", ans, "variant", vw[0])
