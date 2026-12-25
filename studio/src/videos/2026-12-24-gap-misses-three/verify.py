"""Verify amc_practice_amc8_counting_template:c1-394: every number is derived by enumeration, then matched with the spoken lines (1-based)."""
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
q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_counting_template:c1-394"], capture_output=True, text=True, cwd=ROOT).stdout)
ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]; letter = lambda v: "Choice " + "ABCDE"[ch.index(v)]
picks = lambda n, k: list(combinations(range(1, n + 1), k))
orders = len(list(permutations(range(3))))
def split(n, m):
    P = picks(n, 2); G = {r: [x for x in range(1, n + 1) if x % m == r] for r in range(m)}
    out = [p for p in P if (p[1] - p[0]) % m == 0]; assert all(((b - a) % m == 0) == (a % m == b % m) for a, b in P)
    return P, G, out, [p for p in P if (p[1] - p[0]) % m]
P, G, out, good = split(30, 3); ans = len(good)
assert ch[q["correct_index"]] == ans == 300 and q["correct_index"] == 2
heard("intro", 1, 2, 3); heard("question", 2, 2, 30); heard("question", 3, 3); heard("question", 4, *ch)
heard("asked", 1, 2, 9, 9 - 2, 3); heard("asked", 2, 2, 8, 8 - 2, 3); heard("asked", 3, 9, 2, 2, 9); assert (2, 9) in good and (2, 8) in out
heard("all", 2, 30, 29, 30, 29, 30 * 29); heard("all", 3, len(P)); assert 870 == 2 * len(P)
heard("groups", 1, 3); heard("groups", 2, *G[1][:3], G[1][-1], 3); heard("groups", 3, 2, *G[2][:3], G[2][-1], *G[0][:3], G[0][-1])
assert all({x % 3, (x + 1) % 3, (x + 2) % 3} == {0, 1, 2} for x in range(1, 29)) and {len(g) for g in G.values()} == {10}
heard("groups", 4, 3, 3, 30, len(G), len(G[0])); heard("groups", 5, 2, 3, 3); heard("groups", 6, 3, 3); assert all(y in g for g in G.values() for x in g for y in (x - 3, x + 3) if 1 <= y <= 30)
one = len(list(combinations(G[0], 2))); assert 10 * 9 == 2 * one; heard("count", 1, 10, 9, one); heard("count", 2, 3, 3, one, len(out)); assert 3 * one == len(out)
heard("count", 3, len(P), len(out)); heard("count", 4, ans); assert letter(ans) .lower() in RAW["count"][3].lower()
gp = list(combinations(G, 2)); assert all(len(G[a]) * len(G[b]) == 100 for a, b in gp)
heard("sol2", 1, 2); heard("sol2", 2, 2, len(G), len(gp)); heard("sol2", 3, 10, 10, 10, 10, 100); heard("sol2", 4, len(gp), 100, ans)
S = RAW["traps"]; third = len(P) // 3; assert 3 * third == len(P)
for i, v in ((0, len(out)), (1, len(P)), (2, len(P) - one), (4, len(P) - third)): assert S[i].startswith(letter(v)), i
heard("traps", 1, len(out), 3); heard("traps", 2, len(P)); heard("traps", 3, len(P) - one); heard("traps", 4, len(P), one, 3)
heard("traps", 5, len(P) - third); heard("traps", 6, len(P), third, len(P) - third)
assert all(sum((x - y) % 3 == 0 for y in range(1, 31) if y != x) == 9 for x in range(1, 31)) and 9 * 3 < 29; heard("traps", 7, 9, 29)
P, G, out, good = split(20, 4); var = len(good); assert var == 150
heard("variant", 1, 2, 20); heard("variant", 2, 4); heard("variant-answer", 1, 20, 19, len(P)); assert 20 * 19 == 2 * len(P)
assert {len(g) for g in G.values()} == {5}; heard("variant-answer", 2, 4, len(G), 5); heard("variant-answer", 3, 5, 4, 5 * 4 // 2, len(G), len(out)); assert 4 * 10 == len(out)
heard("variant-answer", 4, len(P), len(out)); heard("variant-answer", 5, var); heard("recap", 1, 3, 2)
finish(ans, var, ("count", 4), ("variant-answer", 5))
