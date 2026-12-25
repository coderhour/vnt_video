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
from math import prod
def v(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
mult = lambda S, d: [x for x in S if x % d == 0]

E = list(range(2, 51, 2)); H = list(range(1, 26)); ans = v(prod(E), 3); q, ch = bank("amc_practice_amc8_number_theory_template:c1-660")
assert ch[q["correct_index"]] == ans and q["correct_index"] == 1 and prod(E) == 2 ** 25 * prod(H)
heard("intro", 1, 3); heard("question", 2, 2, 50); heard("question", 3, 3); heard("question", 4, *ch)
heard("asked", 1, 3, 3, 3, 3); heard("asked", 2, 3); heard("asked", 3, 45, 3, 3, 5, v(45, 3)); assert 3 * 3 * 5 == 45
heard("sol1-split", 1, 2); heard("sol1-split", 2, 2, 2, 4, 2, 2, 6, 2, 3, 50, 2, 25); heard("sol1-split", 3, len(E), 2, 3, H[-1]); heard("sol1-split", 4, 25)
a, b = mult(H, 3), mult(H, 9); heard("sol1-count", 1, 3, *a[:3], a[-1], 3, a[-1] // 3, len(a)); assert b == [9, 18]
heard("sol1-count", 2, 9, 3, 3, 3, b[1], len(b)); heard("sol1-count", 3, 3, 3 ** 3, 25); heard("sol1-count", 4, len(a), len(b)); heard("sol1-count", 5, len(a) + len(b))
heard("sol2", 1, 3, 6); assert mult(E, 3) == [x for x in range(6, 51, 6)]; heard("sol2", 2, *mult(E, 3), len(mult(E, 3)))
heard("sol2", 3, 9, 18, *mult(E, 9), len(mult(E, 9))); assert mult(E, 9) == list(range(18, 51, 18)); heard("sol2", 4, 27, 54, 50); heard("sol2", 5, len(mult(E, 3)), len(mult(E, 9)), ans)
odd = v(prod(range(1, 51, 2)), 3); al = len(mult(range(1, 51), 3))
heard("traps", 1, len(a), 3, 3, *mult(E, 9)); heard("traps", 2, odd, 50); heard("traps", 3, al, 3, 50); heard("traps", 5, len(E)); assert [len(a), ans, odd, al, len(E)] == ch
W = list(range(4, 121, 4)); var = v(prod(W), 3); J = list(range(1, 31)); assert [4 * j for j in J] == W
heard("variant", 1, 4, 4, 120); heard("variant", 2, 3); heard("variant-answer", 1, 4, 120, 4, 30, 30)
c = [mult(J, d) for d in (3, 9, 27)]; heard("variant-answer", 2, 30, len(c[0]), 3); heard("variant-answer", 3, 9, *c[1], len(c[1])); assert c[2] == [27]
heard("variant-answer", 4, 27, 3, len(c[0]), len(c[1])); heard("variant-answer", 5, var); assert sum(map(len, c)) == var
heard("recap", 1); heard("recap", 2, 3, 9)
finish(ans, var, ("sol1-count", 5), ("variant-answer", 5))
