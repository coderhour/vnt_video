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

O = list(range(1, 50, 2)); A = list(range(1, 50)); Ev = list(range(2, 50, 2)); ans = v(prod(O), 3); q, ch = bank("amc_practice_amc8_number_theory_template:c1-649")
assert ch[q["correct_index"]] == ans and q["correct_index"] == 2
heard("question", 2, 49); heard("question", 3, 3); heard("question", 4, *ch)
heard("asked", 1, 3, 3, 3, 3); heard("asked", 2, 3); heard("asked", 3, 18, 2, 3, 3, v(18, 3)); assert 2 * 3 * 3 == 18
m3, m9, m27 = (mult(O, d) for d in (3, 9, 27)); heard("sol1-first", 1, 3, 3); heard("sol1-first", 2, *m3); heard("sol1-first", 3, m3[-1] + 6, 49, len(m3), 3)
heard("sol1-more", 1, 9, 3, 3, 3, 9); heard("sol1-more", 2, 9, *m9, len(m9)); heard("sol1-more", 3, *m27, 3, 3, 3, 3); assert m27 == [27]
heard("sol1-more", 4, 4, 3 ** 4, 49); heard("sol1-more", 5, len(m3), len(m9)); heard("sol1-more", 6, len(m3) + len(m9) + len(m27)); assert ans == 12
heard("sol2", 1, 49); lay = [len(mult(A, d)) for d in (3, 9, 27)]; assert lay[2] == 1
heard("sol2", 2, 49, lay[0], 3, lay[1], 9, 27); heard("sol2", 3, sum(lay)); assert sum(lay) == v(prod(A), 3)
assert [x // 2 for x in Ev] == list(range(1, 25)); heard("sol2", 4, 2, 2, 1, 2, 2, 2, 24)
h = range(1, 25); heard("sol2", 5, 24, len(mult(h, 3)), 3, len(mult(h, 9)), 9, v(prod(Ev), 3)); assert not mult(h, 27) and len(mult(h, 3)) + len(mult(h, 9)) == v(prod(Ev), 3)
heard("sol2", 6, sum(lay), v(prod(Ev), 3), ans)
heard("traps", 1, len(m3), 1, 3, *m9)
heard("traps", 2, sum(min(v(x, 3), 2) for x in O), 27, 2, 3); heard("traps", 3, len(mult(A, 3)), 3, 1, 3); heard("traps", 4, v(prod(A), 3), 49)
assert [len(m3), sum(min(v(x, 3), 2) for x in O), ans, len(mult(A, 3)), v(prod(A), 3)] == ch
W = list(range(1, 80, 2)); var = v(prod(W), 5); f5, f25 = mult(W, 5), mult(W, 25); heard("variant", 1, 79); heard("variant", 2, 5)
heard("variant-answer", 1, 5, *f5[:3], f5[-1], len(f5)); assert f25 == [25, 75]; heard("variant-answer", 2, 25, 5, 5, *f25, 5)
heard("variant-answer", 3, 5, 125, len(f5), len(f25)); heard("variant-answer", 4, var); assert var == len(f5) + len(f25)
heard("recap", 1, 3, 9, 27); heard("recap", 2, 3)
finish(ans, var, ("sol1-more", 6), ("variant-answer", 4))
