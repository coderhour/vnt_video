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
def codes(L, n): S = ["".join(p) for p in product(L, repeat=n)]; return S, [s for s in S if set(s) == set(L)]
S, good = codes("ABC", 4); ans = len(good)
q, ch = bank("amc_practice_amc8_mixed_template:c1-488")
assert ch[q["correct_index"]] == ans == 36 and q["correct_index"] == 2
heard("intro", 1, 4); heard("question", 2, 4); heard("question", 4, *ch); heard("asked", 1, 2); assert {"ABCC", "CCBA"} <= set(good) and "AABB" not in good
assert all(sorted(Counter(s).values()) == [1, 1, 2] for s in good); by = Counter(Counter(s).most_common(1)[0][0] for s in good); assert set(by.values()) == {12} and len(by) == 3
after = [sum(1 for j in range(i + 1, 4)) for i in range(3)]; places = {tuple(i for i in range(4) if s[i] == "A") for s in good if s.count("A") == 2}
assert after == [3, 2, 1] and len(places) == sum(after) == 6
heard("sol1-double", 1, 3); heard("sol1-double", 2, 2); heard("sol1-double", 3, 3); heard("sol1-spots", 1, 2, 2, 4); heard("sol1-spots", 3, 3, 2, len(places)); heard("sol1-spots", 4, 2, 2); heard("sol1-spots", 5, 6, 2, by["A"])
t = "First A in spot one? The other has three places after it. In spot two? Two places. In spot three? Just one."
assert RAW["sol1-spots"][1] == t and N["captions"][t].endswith("In spot 2? 2 places. In spot 3? Just 1."); CHECKED.add(("sol1-spots", 2))  # after = [3, 2, 1] above
heard("sol1-total", 1, 3, by["A"]); heard("sol1-total", 2, ans)
miss = [[s for s in S if l not in s] for l in "ABC"]; bad = [s for s in S if len(set(s)) < 3]; mono = [s for s in S if len(set(s)) == 1]
assert {len(m) for m in miss} == {16} and len(mono) == 3 and all(sum(s in m for m in miss) == 2 for s in mono) and 48 - 3 == len(bad)
heard("sol2", 2, 4, 3, 3, 3, 3, 3, len(S)); heard("sol2", 3, 2, 2, 2, 2, len(miss[2])); heard("sol2", 4, 16, 3, 16, 48); heard("sol2", 5, 4); heard("sol2", 6, 3, 48, 3, len(bad)); heard("sol2", 7, len(S), len(bad), ans)
heard("traps", 1, factorial(4), 4, 3, 2, 4); heard("traps", 2, 3); heard("traps", 3, len(S) - 48, 48, len(S), 48); heard("traps", 4, 4); heard("traps", 5, len(bad)); heard("traps", 6, len(S))
assert [factorial(4), len(S) - 48, ans, len(bad), len(S)] == ch
S, good = codes("ABCD", 5); var = len(good); assert var == 240 == 4 * comb(5, 2) * factorial(3)
heard("variant", 1, 5); heard("variant", 2, 4); heard("variant-answer", 1, 5, 4, 4); heard("variant-answer", 2, 2, 5, 4, 3, 2, comb(5, 2)); assert [sum(1 for j in range(i + 1, 5)) for i in range(4)] == [4, 3, 2, 1] and 4 + 3 + 2 + 1 == comb(5, 2); heard("variant-answer", 3, 3, 3, 3, 2, 6); heard("variant-answer", 4, 4, 10, 6); heard("variant-answer", 5, var); heard("recap", 2, 2)
finish(ans, var, ("sol1-total", 2), ("variant-answer", 5))
