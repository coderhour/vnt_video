import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(os.path.join(HERE, "narration.json")))
RAW = {s["id"]: s["lines"] for s in N["scenes"]}
VOICE = {k: [tts.caption(t, True).replace("AMC 8", "AMC").replace("negative ", "-").replace("Negative ", "-") for t in v] for k, v in RAW.items()}  # digits read from the voice text
nums = lambda t: [int(x) for x in re.findall(r"-?\d+", t)]
CHECKED = set()
def heard(scene, line, *want):
    """the numbers in the voice text of `line` (1-based) are exactly these computed ones, in order ("one" and ordinals stay words)"""
    got = nums(VOICE[scene][line - 1]); CHECKED.add((scene, line))
    assert got == [int(w) for w in want], (scene, line, got, want)
def says(scene, line, *parts):
    for p in parts: assert p in RAW[scene][line - 1], (scene, line, p)
def bank(qid):
    q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", qid], capture_output=True, text=True, cwd=ROOT).stdout)
    return q, [int(re.sub(r"\D", "", c)) for c in q["choices"]]
def finish(ans, var, reveal, vreveal):
    """every line with a number was checked; the answers are not said (or captioned) before their own reveal lines"""
    miss = [(s, i, t) for s, v in VOICE.items() for i, t in enumerate(v, 1) if nums(t) and (s, i) not in CHECKED]
    assert not miss, miss
    order = [(s, i) for s, v in RAW.items() for i in range(1, len(v) + 1)]
    said = lambda s, i: nums(VOICE[s][i - 1]) + nums(N["captions"].get(RAW[s][i - 1], ""))
    for a, r, start in ((ans, reveal, "asked"), (var, vreveal, "variant")):
        assert nums(VOICE[r[0]][r[1] - 1]) == [a]
        for s, i in order[order.index((start, 1)):order.index(r)]: assert a not in said(s, i), (s, i, a)
    print("ok: answer", ans, "variant", var)
from itertools import accumulate
def build(a, b, n):
    L = [a, b]
    while len(L) < n: L.append(L[-1] - L[-2])
    return L
L = build(3, 5, 100); ans = sum(L); run = list(accumulate(L)); q, ch = bank("amc_practice_amc8_arithmetic_template:c1-898")
assert ch[q["correct_index"]] == ans and q["correct_index"] == 3
heard("intro", 1, *L[:3]); assert L[3] < 0
heard("question", 2, *L[:2]); heard("question", 4, *L[:4]); heard("question", 5, 100, *ch)
heard("asked", 1, L[1], L[0], L[2], L[2], L[1], L[3]); heard("asked", 2, 100)
heard("sol1-repeat", 2, L[3], L[2], L[4], L[4], L[3], L[5]); heard("sol1-repeat", 3, L[5], L[4], L[6], L[6], L[5], L[7])
heard("sol1-repeat", 4, *L[:2]); assert L[6:8] == L[:2] and all(L[i] == L[i % 6] for i in range(100)); heard("sol1-repeat", 5, 2)
heard("sol1-repeat", 6, 6, *L[:6]); assert all(L[:6] != L[p:p + 6] for p in range(1, 6))
heard("sol1-sum", 1, L[0], L[3], L[1], L[4], L[2], L[5]); assert [L[i] + L[i + 3] for i in range(3)] == [0, 0, 0] and sum(L[:6]) == 0
f, r = divmod(100, 6); heard("sol1-sum", 3, 100, 6, f, r, f, r); heard("sol1-sum", 4, *L[96:]); heard("sol1-sum", 5, L[96], L[97], L[98], -L[99]); heard("sol1-sum", 6, ans)
assert all(L[k] == L[k - 1] - L[k - 2] for k in range(2, 100)) and L[2] + L[3] == L[2] - L[0] and sum(L[2:]) == L[98] - L[0] and ans == L[1] + L[98]
heard("sol2", 3, 2); says("sol2", 4, "hundredth", "ninety-ninth"); heard("sol2", 5, 2); says("sol2", 5, "third", "hundredth"); says("sol2", 6, "ninety-ninth")
heard("sol2", 7, f, 6 * f, L[98]); assert (99 - 96) == 3; heard("sol2", 8, L[1], L[98], ans)
heard("traps", 1, r); heard("traps", 2, ch[1], 5, r, L[4]); heard("traps", 3, ch[4], 3, L[3]); assert sum(L[:5]) == ch[1] and sum(L[:3]) == ch[4] and sum(L[:96]) == ch[0] == 0
heard("traps", 4, ch[2], *run[:6]); assert all(run[i] == run[i % 6] for i in range(100)); heard("traps", 5, ch[2]); assert ch[2] not in run
M = build(2, 9, 50); var = sum(M); heard("variant", 1, *M[:2]); heard("variant", 2, 50)
heard("variant-answer", 1, *M[:6]); assert M[6:12] == M[:6] and sum(M[:6]) == 0
heard("variant-answer", 2, 50, 6, *divmod(50, 6)); heard("variant-answer", 3, 2, *M[48:]); heard("variant-answer", 4, var)
heard("recap", 2, 100, r)
finish(ans, var, ("sol1-sum", 6), ("variant-answer", 4))
