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
T = lambda n: sum(range(1, n + 1))
solve = lambda total: [(n, k) for n in range(1, total + 2) for k in [n * (n + 1) // 2 - total] if 1 <= k <= n]   # every list, every skip
[(n, ans)] = solve(500); q, ch = bank("amc_practice_amc8_arithmetic_template:c1-861")
assert ch[q["correct_index"]] == ans and q["correct_index"] == 1 and n == 32
assert all(sum(x for x in range(1, m + 1) if x != k) != 500 or (m, k) == (n, ans) for m in range(1, 60) for k in range(1, m + 1))
heard("question", 2, 1, 2, 3); heard("question", 3, 500); heard("question", 4, *ch); heard("asked", 2, 2)
assert all(T(m) == m * (m + 1) // 2 for m in range(1, 99)); heard("sol1-full", 2, 500)
heard("sol1-try", 1, 500, 2 * 500, 2 * 500); heard("sol1-try", 2, 30, 30, 30 * 30, 30)
heard("sol1-try", 3, 31, 32, T(31)); heard("sol1-try", 4, 32, 33, T(32), 500); assert T(31) < 500 < T(32); heard("sol1-try", 6, T(32) - 500)
gap = T(33) - 500; assert gap > 33
heard("sol1-longer", 1, 33, T(33)); heard("sol1-longer", 2, gap, 33)
heard("sol1-longer", 3, 30); assert all((T(m + 1) - T(m)) > 30 for m in range(33, 999))
heard("sol2", 2, T(31), T(32), T(33)); full = {T(m): m for m in range(1, 99)}
heard("sol2", 3, ch[0], 500 + ch[0]); heard("sol2", 4, ch[2], 500 + ch[2], ch[3], 500 + ch[3]); assert not {500 + ch[i] for i in (0, 2, 3)} & set(full)
heard("sol2", 5, ch[4], full[500 + ch[4]], ch[4]); assert full[500 + ch[4]] < ch[4]; heard("sol2", 6, ans, 500 + ans, full[500 + ans])
heard("traps", 1, ch[0], T(31), 500 - T(31), 500); heard("traps", 2, n); heard("traps", 3, n + 1); heard("traps", 4, gap, 33)
assert [500 - T(31), ans, n, n + 1, gap] == ch
[(m, var)] = solve(200); heard("variant", 1, 1, 2, 3); heard("variant", 2, 200)
heard("variant-answer", 1, 19, 19, 20, T(19)); heard("variant-answer", 2, 20, 20, 21, T(20), 200); assert T(19) < 200 < T(20) and m == 20
heard("variant-answer", 4, var); heard("variant-answer", 5, T(21), T(21) - 200, 21); assert all(T(j) - 200 > j for j in range(21, 999))
finish(ans, var, ("sol1-try", 6), ("variant-answer", 4))
