"""Verify amc_practice_amc8_counting_template:c1-387: every number is derived by enumeration, then matched with the spoken lines (1-based)."""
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
q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_counting_template:c1-387"], capture_output=True, text=True, cwd=ROOT).stdout)
ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]; letter = lambda v: "Choice " + "ABCDE"[ch.index(v)]
picks = lambda n, k: list(combinations(range(1, n + 1), k))
orders = len(list(permutations(range(3))))
def apart(n, k): return [t for t in picks(n, k) if all(b - a >= 2 for a, b in zip(t, t[1:]))]
def squeeze(t): return tuple(x - i for i, x in enumerate(t))
def split(n):
    A = picks(n, 3); no = apart(n, 3); nb = [(i, i + 1) for i in range(1, n)]
    joins = [(p, x) for p in nb for x in range(1, n + 1) if x not in p]; times = {t: sum(set(p) <= set(t) for p in nb) for t in A}
    runs = [t for t in A if times[t] == 2]; yes = [t for t in A if times[t]]
    assert max(times.values()) == 2 and all((t[2] - t[0] == 2) == (t in runs) for t in A) and len(yes) == len(A) - len(no) == len(joins) - len(runs)
    assert {squeeze(t) for t in no} == set(picks(n - 2, 3)); return A, no, nb, joins, runs, yes
n = 10; A, no, nb, joins, runs, yes = split(n); ans = len(yes)
assert ch[q["correct_index"]] == ans == 64 and q["correct_index"] == 1
heard("intro", 1, 3, n); heard("question", 2, 3, n); heard("question", 3, 2, 4, 5); heard("question", 4, *ch)
heard("asked", 1, 2, 4, 5, 4, 5, 2, 5, 8); assert (2, 4, 5) in yes and (2, 5, 8) in no
heard("asked", 2, 4, 5, 6, 2, 2, 3); assert (4, 5, 6) in yes; heard("asked", 3, 3)
heard("all", 2, 10, 9, 8, 10, 9, 8, 10 * 9 * 8); heard("all", 3, orders, 3, 2); heard("all", 4, 720, orders, len(A)); assert 720 == orders * len(A)
heard("squeeze", 1, 2, 5, 8); heard("squeeze", 2, 2, *squeeze((2, 5, 8)))
for t in no: s = squeeze(t); assert all(s[i + 1] - s[i] == t[i + 1] - t[i] - 1 >= 1 for i in (0, 1))
for s in picks(n - 2, 3): assert (s[0], s[1] + 1, s[2] + 2) in no
heard("squeeze", 3, 2); heard("squeeze", 4, n, n - 2); heard("squeeze", 5, 2, 2); heard("squeeze", 6, 8, 8, 7, 6, 8 * 7 * 6); heard("squeeze", 7, orders, len(no)); assert 336 == orders * len(no)
heard("squeeze", 8, len(A), len(no)); heard("squeeze", 9, ans); assert letter(ans).lower() in RAW["squeeze"][8].lower()
heard("pairs", 1, 2, 2, 3, *nb[-1]); heard("pairs", 2, nb[-1][0], len(nb)); heard("pairs", 3, n - 2, len(nb), n - 2, len(joins))
assert [p for p in nb if set(p) <= {4, 5, 6}] == [(4, 5), (5, 6)]; heard("pairs", 4, 4, 5, 6, 4, 5, 5, 6)
heard("pairs", 5, 3, runs[-1][0], len(runs)); assert runs[0][0] == 1; heard("pairs", 6, len(joins), len(runs), ans)
S = RAW["traps"]
for i, v in enumerate((len(no), len(A), len(joins), len(joins) + len(runs))): assert S[i].startswith(letter(v)), i
heard("traps", 1, len(no)); heard("traps", 2, len(A)); heard("traps", 3, len(joins), len(nb), n - 2); heard("traps", 4, len(joins) + len(runs), len(runs), times3 := 3); assert all(sum(set(p) <= set(t) for p in nb) + 1 == times3 for t in runs)
A, no, nb, joins, runs, yes = split(12); var = len(yes); assert var == 100
heard("variant", 1, 3, 12); heard("variant", 2, 2); heard("variant-answer", 1, 12, 11, 10, orders, len(A)); assert 12 * 11 * 10 // 6 == len(A) == 220
heard("variant-answer", 2, 12, 10, 10, 9, 8, orders, len(no)); heard("variant-answer", 3, len(A), len(no)); heard("variant-answer", 4, var)
heard("variant-answer", 5, len(nb), 12 - 2, len(joins), len(runs), var); assert len(joins) - len(runs) == var
finish(ans, var, ("squeeze", 9), ("variant-answer", 4))
