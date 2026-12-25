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
subsets = lambda n: [set(c) for k in range(n + 1) for c in combinations(range(n), k)]
def split(n):  # people 0 (Ana) and 1 (Ben)
    S = subsets(n); no = [s for s in S if not s & {0, 1}]; hit = [s for s in S if s & {0, 1}]
    return S, no, hit, [s for s in hit if len(s) < 2], [s for s in hit if len(s) >= 2]
S, no, hit, small, good = split(8); ans = len(good)
q, ch = bank("amc_practice_amc8_counting_template:c1-297")
assert ch[q["correct_index"]] == ans == 190 and q["correct_index"] == 1
heard("question", 2, 8); heard("question", 3, 2); heard("question", 4, *ch); heard("asked", 1, min(map(len, good)), max(map(len, good))); heard("asked", 2, 2)
heard("sol1-all", 2, 2, 8); heard("sol1-all", 3, *[2 ** i for i in range(1, 9)]); assert len(S) == 2 ** 8 and set() in S and set() in no
heard("sol1-neither", 1, 8 - 2); heard("sol1-neither", 2, 2, 6, len(no)); heard("sol1-neither", 3, len(S), len(no), len(hit))
assert small == [{0}, {1}]; heard("sol1-small", 1, 2); heard("sol1-small", 4, len(small), len(hit), len(small)); heard("sol1-small", 5, ans)
both = [s for s in good if {0, 1} <= s]; a_any = [s for s in S if 0 in s and 1 not in s]; a = [s for s in good if s in a_any]; b = [s for s in good if 1 in s and 0 not in s]
heard("sol2", 1, 3); heard("sol2", 2, 2, 6, len(both)); heard("sol2", 3, 6, len(a_any)); heard("sol2", 4, len(a)); heard("sol2", 5, len(b)); heard("sol2", 6, len(both), len(a), len(b), ans)
withA = [s for s in S if 0 in s]; size2 = [s for s in S if len(s) >= 2]
heard("traps", 1, len(hit)); heard("traps", 2, len(hit) - 1, 2); heard("traps", 3, len(withA)); heard("traps", 4, 2, 7); assert 2 ** 7 == len(withA) and {0} in withA
heard("traps", 6, len(size2)); heard("traps", 7, len(S), 8); assert len(size2) == len(S) - 1 - 8
assert sorted([len(withA), ans, len(hit) - 1, len(hit), len(size2)]) == ch
S, no, hit, small, good = split(6); var = len(good); assert len(small) == 2 and var == 46
heard("variant", 1, 6); heard("variant", 2, 2); heard("variant-answer", 1, 6, len(S)); heard("variant-answer", 2, 4, len(no)); heard("variant-answer", 3, len(S), len(no), len(hit)); heard("variant-answer", 5, var)
finish(ans, var, ("sol1-small", 5), ("variant-answer", 5))
