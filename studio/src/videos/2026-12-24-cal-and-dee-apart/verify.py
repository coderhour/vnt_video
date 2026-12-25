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
A, B, C, D = 0, 1, 2, 3
def split(n, k):
    S = [set(c) for c in combinations(range(n), k)]; r1 = [s for s in S if A in s and B not in s]; r2 = [s for s in S if {C, D} <= s]
    good = [s for s in S if s not in r1 and s not in r2]; return S, r1, r2, good, [s for s in good if A in s], [s for s in good if A not in s]
S, r1, r2, good, w, wo = split(7, 3); ans = len(good)
q, ch = bank("amc_practice_amc8_counting_template:c1-303")
assert ch[q["correct_index"]] == ans == 21 and q["correct_index"] == 2
heard("question", 2, 3, 7); heard("question", 4, *ch); heard("asked", 3, 4, 7 - 4)
heard("sol1-with", 1, 2); heard("sol1-with", 3, 5, len(w)); assert len([s for s in S if {A, B} <= s]) == len(w) == 5
noA = [s for s in S if A not in s]; cd = [s for s in noA if {C, D} <= s]; assert 6 * 5 * 4 // 6 == len(noA)
heard("sol1-without", 1, 6, 3); heard("sol1-without", 2, 6, 5, 4, 120); heard("sol1-without", 3, 3, 6, 6, len(noA)); heard("sol1-without", 4, 4, len(cd)); heard("sol1-without", 5, len(noA), len(cd), len(wo))
heard("sol1-total", 1, len(w), len(wo)); heard("sol1-total", 2, ans)
two = [s for s in r1 if s in r2]; assert two == [{A, C, D}] and 7 * 6 * 5 // 6 == len(S) and 5 * 4 // 2 == len(r1); bad = len(r1) + len(r2) - 1; assert bad == len(S) - ans
heard("sol2", 2, 3, 7, 7, 6, 5, 6, len(S)); heard("sol2", 3, 2, 5); heard("sol2", 4, 5, 4, len(r1)); heard("sol2", 5, 5, len(r2)); heard("sol2", 7, len(r1), len(r2), bad, len(S), bad, ans)
heard("traps", 1, len(wo), len(w)); heard("traps", 2, len(noA) + len(w), len(noA), len(w), len(cd)); heard("traps", 3, len(S) - len(r1) - len(r2), len(S), len(r1), len(r2)); heard("traps", 5, len(S) - len(r2), len(S), len(r2))
assert [len(wo), len(S) - len(r1) - len(r2), ans, len(noA) + len(w), len(S) - len(r2)] == ch
S, r1, r2, good, w, wo = split(7, 4); var = len(good); noA = [s for s in S if A not in s]; cd = [s for s in noA if {C, D} <= s]
pairs = [s for s in S if {A, B} <= s]; assert var == 18 and len(pairs) == 10 and len(w) == 9 and len(noA) == 15 and len(cd) == 6
heard("variant", 1, 7, 2, 4); heard("variant-answer", 1, 2, 5, len(pairs)); heard("variant-answer", 2, len(w)); heard("variant-answer", 3, 4, 6, 2, 6, 5, len(noA))
heard("variant-answer", 4, 2, 4, 4, 3, len(cd)); heard("variant-answer", 5, len(noA), len(cd), len(wo)); heard("variant-answer", 6, len(w), len(wo)); heard("variant-answer", 7, var)
finish(ans, var, ("sol1-total", 2), ("variant-answer", 7))
