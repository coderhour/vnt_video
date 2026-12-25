"""Verify 2026-12-24-pyramid-7-5-3-1 (amc_practice_amc8_mock_test_template:c2-629): centered pyramid 7, 5, 3, 1, bottom not painted."""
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
def pyr(sizes):
    top = sizes[0]
    return {(x, y, z) for z, s in enumerate(sizes) for x in range((top-s)//2, (top+s)//2) for y in range((top-s)//2, (top+s)//2)}
SIDE = [(1,0,0), (-1,0,0), (0,1,0), (0,-1,0)]
def open_faces(S, c, floor=False):
    d = SIDE + [(0,0,1)] + ([(0,0,-1)] if floor else [])
    return [v for v in d if tuple(a + b for a, b in zip(c, v)) not in S]
def clean(S, floor=False): return {c for c in S if not open_faces(S, c, floor)}
S = pyr([7, 5, 3, 1]); C = clean(S); ans = len(C)
q, ch = bank("amc_practice_amc8_mock_test_template:c2-629")
assert ch == [10, 25, 34, 35, 49] and ch[q["correct_index"]] == ans == 35 and q["correct_index"] == 3
layer = lambda X, z: sum(c[2] == z for c in X)
total = len(S); heard("intro", 1, total); heard("question", 3, 7, 7, 5, 5, 3, 3); heard("question", 5, *ch)
heard("asked", 1, layer(S, 0), layer(S, 1), layer(S, 2), total); assert layer(S, 3) == 1
per = [layer(C, z) for z in range(4)]; assert per == [25, 9, 1, 0]
heard("s1-layer1", 1, 7, 7); heard("s1-layer1", 3, 7 - 5, 5, 5); heard("s1-layer1", 5, 5, 5, per[0])
heard("s1-layer2", 1, 5, 5, 3, 3); heard("s1-layer2", 2, 3, 3, per[1]); heard("s1-top", 3, per[0], per[1]); heard("s1-top", 4, ans)
# what is left after the ring = exactly the footprint of the next layer
for z in range(3): assert {c[:2] for c in C if c[2] == z} == {c[:2] for c in S if c[2] == z + 1}
# --- solution 2: painted = exactly one cube per stack
tops = {c for c in S if (c[0], c[1], c[2] + 1) not in S}
assert S - C == tops and len(tops) == 7 * 7 == 49
for c in S - tops: assert not open_faces(S, c)
heard("s2", 1, total); heard("s2", 2, 7, 7); heard("s2", 3, len(tops)); heard("s2", 4, 4); heard("s2", 6, 49, total, 49, ans)
# --- traps
heard("traps", 1, per[0], per[1] + per[2]); assert ch[1] == per[0]
under = (3, 3, 2); assert under in C and (3, 3, 3) in S and ch[2] == ans - 1; heard("traps", 2, ans - 1)
A = clean(S, floor=True); assert len(A) == 10 == ch[0] and layer(A, 0) == 0; heard("traps", 4, 10); heard("traps", 5, per[0])
assert len(S - C) == ch[4]; heard("traps", 6, len(S - C))
# --- variant
T = pyr([8, 6, 4, 2]); D = clean(T); v = [layer(D, z) for z in range(4)]
assert len(D) == 56 and v == [36, 16, 4, 0] and layer(T, 3) == 4 and len(T) - 8 * 8 == 56
heard("variant", 1, 8, 8, 6, 6, 4, 4, 2, 2); heard("variant-answer", 1, 8, 8, 6, 6, v[0]); heard("variant-answer", 2, 6, 6, 4, 4, v[1], 4, 4, 2, 2, v[2])
heard("variant-answer", 3, 4); heard("variant-answer", 4, *v[:3]); heard("variant-answer", 5, len(D))
print("ok: answer", ans, "variant", len(D))
