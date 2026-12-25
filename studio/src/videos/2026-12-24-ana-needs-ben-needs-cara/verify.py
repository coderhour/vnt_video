import json, os, re, subprocess, sys
from itertools import combinations, permutations, product
from math import comb, factorial
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(os.path.join(HERE, "narration.json")))
RAW = {s["id"]: s["lines"] for s in N["scenes"]}
VOICE = {k: [tts.caption(t, True) for t in v] for k, v in RAW.items()}  # digits read from the voice text, not from the caption overrides
nums = lambda t: [int(x) for x in re.findall(r"\d+", t)]
CHECKED = set()
def heard(scene, line, *want):
    """the numbers in the voice text of `line` (1-based) are exactly these computed ones, in order ("one" stays a word)"""
    got = nums(VOICE[scene][line - 1]); CHECKED.add((scene, line))
    assert got == [int(w) for w in want], (scene, line, got, want)
def bank(qid):
    q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", qid], capture_output=True, text=True, cwd=ROOT).stdout)
    return q, [int(re.sub(r"\D", "", c)) for c in q["choices"]]
def finish(ans, var, reveal, vreveal):
    """every line with a number was checked; the answers are not said (or captioned) before their own reveal lines"""
    miss = [(s, i) for s, v in VOICE.items() for i, t in enumerate(v, 1) if nums(t) and (s, i) not in CHECKED]
    assert not miss, miss
    order = [(s, i) for s, v in RAW.items() for i in range(1, len(v) + 1)]
    said = lambda s, i: nums(VOICE[s][i - 1]) + nums(N["captions"].get(RAW[s][i - 1], ""))
    for a, r, start in ((ans, reveal, "asked"), (var, vreveal, "variant")):
        assert nums(VOICE[r[0]][r[1] - 1]) == [a]
        for s, i in order[order.index((start, 1)):order.index(r)]: assert a not in said(s, i), (s, i, a)
    print("ok: answer", ans, "variant", var)
A, B, C = 0, 1, 2
def split(n, k):
    S = [set(c) for c in combinations(range(n), k)]; r1 = [s for s in S if A in s and B not in s]; r2 = [s for s in S if B in s and C not in s]
    good = [s for s in S if s not in r1 and s not in r2]
    return S, r1, r2, good, [s for s in good if A in s], [s for s in good if A not in s and B in s], [s for s in good if A not in s and B not in s]
S, r1, r2, good, c1, c2, c3 = split(8, 4); ans = len(good)
q, ch = bank("amc_practice_amc8_counting_template:c1-308")
assert ch[q["correct_index"]] == ans == 30 and q["correct_index"] == 2
heard("question", 2, 8, 4); heard("question", 4, *ch); heard("asked", 3, 3, 8 - 3)
assert any(B in s and A not in s for s in good) and any(C in s and B not in s for s in good)
heard("sol1-cases", 2, 3); assert all({A, B, C} <= s for s in c1); heard("sol1-ana", 2, 3, 5, len(c1))
assert all(C in s for s in c2); heard("sol1-ben", 1, 2, 2); heard("sol1-ben", 2, 2, 5, 5, 4, 5 * 4); heard("sol1-ben", 3, 5 * 4, len(c2)); assert len(c2) == 5 * 4 // 2
heard("sol1-neither", 1, 3, 5, 6); heard("sol1-neither", 2, 4, 6, 6 - 4); heard("sol1-neither", 3, 6, 5, 6 * 5 // 2, len(c3)); assert 6 * 5 // 2 == len(c3)
heard("sol1-total", 1, 3, len(c1), len(c2), len(c3)); heard("sol1-total", 2, ans)
assert 8 * 7 * 6 * 5 // 24 == len(S) and factorial(4) == 24 and 6 * 5 * 4 // factorial(3) == len(r1) == len(r2) and not [s for s in r1 if s in r2]
heard("sol2", 2, 4, 8, 8, 7, 6, 5); heard("sol2", 3, 4, 4, 3, 2, factorial(4), len(S)); heard("sol2", 4, 6, 3); heard("sol2", 5, 3, 6, 6, 5, 4, factorial(3), 3, len(r1)); heard("sol2", 6, 3, 6, len(r2)); heard("sol2", 8, len(S), len(r1), len(r2), ans)
assert len({x for t in r1 for x in t} - {A}) == len({x for t in r2 for x in t} - {B}) == 6
heard("traps", 1, len(c3), 2); heard("traps", 2, len(c2) + len(c3), len(c1)); heard("traps", 3, ans + len(c1), ans, len(c1)); heard("traps", 4, 2); heard("traps", 5, len(S), 4, 8)
assert [len(c3), len(c2) + len(c3), ans, ans + len(c1), len(S)] == ch
S, r1, r2, good, c1, c2, c3 = split(9, 3); var = len(good); assert var == 42 and [len(c1), len(c2), len(c3)] == [1, 6, 35] and 7 * 6 * 5 // 6 == 35
heard("variant", 1, 9, 3); heard("variant-answer", 2, 6, len(c2)); heard("variant-answer", 3, 3, 7, 7, 6, 5, 6, len(c3)); heard("variant-answer", 4, len(c2), len(c3)); heard("variant-answer", 5, var)
finish(ans, var, ("sol1-total", 2), ("variant-answer", 5))
