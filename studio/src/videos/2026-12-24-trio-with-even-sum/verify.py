"""Verify amc_practice_amc8_mock_test_template:c3-181: every number is derived by enumeration, then matched with the spoken lines (1-based)."""
import json, os, re, subprocess, sys
from itertools import combinations, permutations
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(os.path.join(HERE, "narration.json")))
RAW = {s["id"]: s["lines"] for s in N["scenes"]}
VOICE = {k: [tts.caption(t, True) for t in v] for k, v in RAW.items()}  # digits read from the voice text, not from the caption overrides
nums = lambda t: [int(x) for x in re.findall(r"\d+", t.replace("AMC 8", ""))]
CHECKED = set()
def heard(scene, line, *want):
    """the numbers in the voice text of `line` are exactly these computed ones, in order (a lone "one" stays a word, "zero" too)"""
    got = nums(VOICE[scene][line - 1]); CHECKED.add((scene, line))
    assert got == [int(w) for w in want], (scene, line, got, want)
def finish(ans, var, reveal, vreveal):
    """every line with a number was checked; the answers are not said or captioned before their own reveal lines"""
    miss = [(s, i) for s, v in VOICE.items() for i, t in enumerate(v, 1) if nums(t) and (s, i) not in CHECKED]
    assert not miss, miss
    order = [(s, i) for s, v in RAW.items() for i in range(1, len(v) + 1)]
    said = lambda s, i: nums(VOICE[s][i - 1]) + nums(N.get("captions", {}).get(RAW[s][i - 1], ""))
    for a, r, start in ((ans, reveal, "asked"), (var, vreveal, "variant")):
        assert nums(VOICE[r[0]][r[1] - 1]) == [a]
        for s, i in order[order.index((start, 1)):order.index(r)]: assert a not in said(s, i), (s, i, a)
    print("ok: answer", ans, "variant", var)
q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_mock_test_template:c3-181"], capture_output=True, text=True, cwd=ROOT).stdout)
ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]; letter = lambda v: "Choice " + "ABCDE"[ch.index(v)]
picks = lambda n, k: list(combinations(range(1, n + 1), k))
orders = len(list(permutations(range(3))))
def kinds(n):
    """trios from 1..n by how many odd numbers they have; the sum is even exactly for 0 or 2 odds"""
    K = {k: [t for t in picks(n, 3) if sum(x % 2 for x in t) == k] for k in range(4)}
    for k, ts in K.items(): assert all((sum(t) % 2 == 0) == (k in (0, 2)) for t in ts)
    return K, [x for x in range(1, n + 1) if x % 2], [x for x in range(1, n + 1) if x % 2 == 0]
K, O, E = kinds(9); good = [t for t in picks(9, 3) if sum(t) % 2 == 0]; ans = len(good); every = picks(9, 3)
assert ch[q["correct_index"]] == ans == 44 and q["correct_index"] == 4 and ch == [4, 20, 40, 42, 44]
heard("intro", 1, 3); heard("question", 2, 3, 9); heard("question", 3, *ch)
heard("asked", 1, 1, 2, 3, 1 + 2 + 3, 1, 2, 4, 1 + 2 + 4); assert (1, 2, 3) in good and (1, 2, 4) not in good
heard("asked", 2, 3, 2, 1, 1, 2, 3); heard("parity", 2, 2); heard("parity", 3, 3, 2)
heard("groups", 1, 9, *O, len(O)); heard("groups", 2, *E, len(E))
assert len(K[0]) == len(E) == 4; heard("count", 1, 3, len(E), len(K[0])); heard("count", 2, 2, 2)
pr = list(combinations(O, 2)); assert 5 * 4 == 2 * len(pr); heard("count", 3, len(O), len(O) - 1, 5 * 4, 2, len(pr))
assert len(K[2]) == len(pr) * len(E); heard("count", 4, len(E), len(pr), len(E), len(K[2])); heard("count", 5, 2, len(K[0]), len(K[2])); heard("count", 6, ans); assert letter(ans).lower() in RAW["count"][5].lower()
heard("sol2", 2, 9, 8, 7, 9 * 8 * 7); assert 504 == orders * len(every); heard("sol2", 3, orders, 3, 2, len(every)); heard("sol2", 4, 3)
ep = list(combinations(E, 2)); assert 4 * 3 == 2 * len(ep); heard("sol2", 5, len(O), 2, len(E), 4, 3, len(ep)); heard("sol2", 6, len(O), len(ep), len(K[1])); assert 5 * 6 == len(K[1])
assert len(K[3]) == len(pr); heard("sol2", 7, 3, 3, len(O), len(pr), len(K[3])); odd = len(K[1]) + len(K[3])
heard("sol2", 8, len(K[1]), len(K[3]), odd, len(every), odd, ans); assert len(every) - odd == ans
S = RAW["traps"]
heard("traps", 1, len(K[2]), 2); assert S[0].startswith(letter(len(K[2]))); heard("traps", 2, 2, 4, 6); assert (2, 4, 6) in K[0]
heard("traps", 3, len(K[0])); assert S[2].startswith(letter(len(K[0])))
heard("traps", 4, len(every) // 2, len(every)); assert S[3].startswith(letter(42)); heard("traps", 5, ans, odd)
heard("traps", 6, 5 * 4, len(O), len(E)); assert S[5].startswith(letter(20)); heard("traps", 7, 2, 3)
K, O, E = kinds(11); var = len(K[0]) + len(K[2]); assert var == sum(sum(t) % 2 == 0 for t in picks(11, 3)) == 85
heard("variant", 1, 3, 11); heard("variant-answer", 1, len(O), len(E)); assert 5 * 4 // 2 == len(K[0]) == 10; heard("variant-answer", 2, 3, len(E), 2, 5, 4, len(K[0]))
assert 6 * 5 // 2 == len(list(combinations(O, 2))); heard("variant-answer", 3, 2, 6, 5, 15, len(E), len(K[2])); assert 15 * 5 == len(K[2])
heard("variant-answer", 4, len(K[0]), len(K[2])); heard("variant-answer", 5, var)
finish(ans, var, ("count", 6), ("variant-answer", 5))
