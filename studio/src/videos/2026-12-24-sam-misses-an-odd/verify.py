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
odds = lambda n: list(range(1, 2 * n, 2)); S = lambda n: sum(odds(n))
solve = lambda total: [(n, k) for n in range(1, total + 2) for k in [n * n - total] if k in range(1, 2 * n, 2)]
assert all(S(n) == n * n for n in range(1, 200))
[(n, ans)] = solve(373); q, ch = bank("amc_practice_amc8_mock_test_template:c2-742")
assert ch[q["correct_index"]] == ans and q["correct_index"] == 3 and n == 20 and sum(x for x in odds(20) if x != ans) == 373
heard("question", 2, *odds(4)); heard("question", 4, 373); heard("question", 5, *ch)
heard("sol1-squares", 2, 3, S(2), 5, S(3), 7, S(4)); heard("sol1-squares", 3, S(2), S(3), S(4))
heard("sol1-squares", 4, 3, 2, 2); heard("sol1-squares", 5, 5, 3, 3, 7, 4, 4, 2); assert [k * k - (k - 1) ** 2 for k in (2, 3, 4)] == [3, 5, 7]
heard("sol1-find", 1, 373); heard("sol1-find", 2, 19, 19, S(19)); heard("sol1-find", 3, 20, 20, S(20)); assert S(19) < 373 < S(20)
heard("sol1-find", 4, S(20)); heard("sol1-find", 5, S(20) - 373)
assert odds(20)[-1] == 2 * 20 - 1 == 39; says("sol1-check", 1, "twentieth"); heard("sol1-check", 1, 20, odds(20)[-1])
heard("sol1-check", 2, 21, 21, S(21), S(21) - 373); heard("sol1-check", 3, odds(21)[-1], S(21) - 373); assert S(21) - 373 > odds(21)[-1]
heard("sol1-check", 4, 40, 2); assert all(S(k + 1) - S(k) > 40 for k in range(21, 999))
heard("sol2", 1); assert all((S(k) - x) % 2 == (k - 1) % 2 for k in range(1, 30) for x in odds(k)) and 373 % 2 == 1
heard("sol2", 4, 18, 18, 18, S(18)); assert S(18) < 373
heard("sol2", 5, 22, S(22), S(22) - 373, odds(22)[-1]); assert S(22) - 373 > odds(22)[-1]; heard("sol2", 6, 20, S(20), 373, ans)
heard("traps", 2, ch[0], 373 + ch[0], ch[1], 373 + ch[1]); heard("traps", 3, ch[2], 373 + ch[2], ch[4], 373 + ch[4])
sq = [S(19), S(20), S(21)]; heard("traps", 4, *sq, 4); assert not {373 + ch[i] for i in (0, 1, 2, 4)} & {k * k for k in range(99)}
heard("traps", 5, 2); assert abs(ch[2] - ans) == abs(ch[4] - ans) == 2 and min(abs(ch[i] - ans) for i in (0, 1)) > 2
[(m, var)] = solve(150); assert m == 13; heard("variant", 2, 150)
heard("variant-answer", 1, 12, 12, S(12)); heard("variant-answer", 2, 13, 13, S(13), 150); assert S(12) < 150 < S(13); heard("variant-answer", 3, var)
heard("variant-answer", 4, odds(13)[-1]); says("variant-answer", 4, "thirteenth"); heard("variant-answer", 5, 14, 14, S(14), S(14) - 150, odds(14)[-1]); assert all(S(j) - 150 > odds(j)[-1] for j in range(14, 999))
finish(ans, var, ("sol1-find", 5), ("variant-answer", 3))
