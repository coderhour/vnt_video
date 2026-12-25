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
from collections import Counter
def split(sizes):
    P = [(g, i) for g, n in enumerate(sizes) for i in range(n)]; S = list(combinations(P, 4)); g = lambda s: Counter(p[0] for p in s)
    return P, S, [s for s in S if len(g(s)) == 3], g
P, S, good, g = split((4, 4, 4)); ans = len(good)
q, ch = bank("amc_practice_amc8_counting_template:c1-309")
assert ch[q["correct_index"]] == ans == 288 and q["correct_index"] == 2
heard("question", 2, 4, 4, 4); heard("question", 3, 4); heard("question", 4, *ch); assert max(max(g(s).values()) for s in good) == 2
assert all(sorted(g(s).values()) == [1, 1, 2] for s in good); by = Counter(g(s).most_common(1)[0][0] for s in good); assert len(set(by.values())) == 1 and len(by) == 3
pair = comb(4, 2); assert pair == 4 * 3 // 2 and by[0] == pair * 16
heard("sol1-double", 1, 3); heard("sol1-double", 2, 2, 2); heard("sol1-double", 3, 3); heard("sol1-pair", 1, 2, 4); heard("sol1-pair", 2, 4, 3, 12); heard("sol1-pair", 3, 12, pair)
heard("sol1-rest", 1, 4, 4, 4, 4, 16); heard("sol1-rest", 2, pair, 16, by[0], 2); heard("sol1-total", 1, 3, by[0]); heard("sol1-total", 2, ans)
miss = [[s for s in S if k not in g(s)] for k in range(3)]; bad = [s for s in S if len(g(s)) < 3]; mono = [s for s in S if len(g(s)) == 1]
assert {len(m) for m in miss} == {70} and 8 * 7 * 6 * 5 // 24 == 70 and 12 * 11 * 10 * 9 // 24 == len(S) and all(sum(s in m for m in miss) == 2 for s in mono) and len(mono) == 3 and 210 - 3 == len(bad)
heard("sol2", 2, 4, 12, 12, 11, 10, 9); heard("sol2", 3, 4, 4, 3, 2, factorial(4), len(S)); heard("sol2", 4, 4, 8, 8, 7, 6, 5, 24, 70); heard("sol2", 5, 70, 3, 70, sum(map(len, miss))); heard("sol2", 6, 4); heard("sol2", 7, len(mono), len(bad)); heard("sol2", 8, len(S), len(bad), ans)
trios = [s for s in combinations(P, 3) if len(g(s)) == 3]; add = Counter(frozenset(t + (p,)) for t in trios for p in P if p not in t); tot = sum(add.values())
assert set(add.values()) == {2} and len(add) == ans and tot == len(trios) * 9
heard("traps", 1, len(trios), 4, 4, 4, 3); heard("traps", 2, tot, 12 - 3); heard("traps", 3, 2); heard("traps", 4, tot, ans); heard("traps", 5, tot // 4, 4); heard("traps", 6, 2, 2); heard("traps", 7, len(S), 4, 12)
assert [len(trios), tot // 4, ans, len(S), tot] == ch
P, S, good, g = split((5, 3, 2)); var = len(good); by = Counter(g(s).most_common(1)[0][0] for s in good); assert var == 105 and len(P) == 10
heard("variant", 1, 10, 5, 3, 2); heard("variant", 2, 4); heard("variant-answer", 1, 2, 5, 4, comb(5, 2), 3, 2, by[0]); heard("variant-answer", 2, 2, 3, comb(3, 2), 5, 2, by[1]); heard("variant-answer", 3, 5, 3, by[2])
heard("variant-answer", 4, by[0], by[1], by[2]); heard("variant-answer", 5, var)
finish(ans, var, ("sol1-total", 2), ("variant-answer", 5))
