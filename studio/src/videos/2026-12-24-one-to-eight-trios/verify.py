"""Verify amc_practice_amc8_counting_template:c1-672: every number is derived by enumeration, then matched with the spoken lines (1-based)."""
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
q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_counting_template:c1-672"], capture_output=True, text=True, cwd=ROOT).stdout)
ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]; letter = lambda v: "Choice " + "ABCDE"[ch.index(v)]
picks = lambda n, k: list(combinations(range(1, n + 1), k))
orders = len(list(permutations(range(3))))
def apart(n, k): return [t for t in picks(n, k) if all(b - a >= 2 for a, b in zip(t, t[1:]))]
def squeeze(t): return tuple(x - i for i, x in enumerate(t))
n = 8; good = apart(n, 3); ans = len(good)
assert ch[q["correct_index"]] == ans == 20 and q["correct_index"] == 2 and ch == [10, 15, 20, 35, 56]
heard("intro", 1, n, 3); heard("question", 2, 3, n); heard("question", 3, 2)
heard("asked", 1, 1, 4, 6, 1, 4, 5); heard("asked", 2, 6, 4, 1, 1, 4, 6); assert (1, 4, 6) in good and (1, 4, 5) not in good
# list by smallest, then by middle
L = {}
for t in good: L.setdefault(t[0], {}).setdefault(t[1], []).append(t[2])
W = {s: [len(L[s][m]) for m in sorted(L[s])] for s in sorted(L)}; T = {s: sum(w) for s, w in W.items()}
assert W == {1: [4, 3, 2, 1], 2: [3, 2, 1], 3: [2, 1], 4: [1]} and min(m for m in L[1]) == 3 and L[1][6] == [8]
heard("list", 2, 2, 2, 3, n); heard("list", 3, 3, *L[1][3], len(L[1][3])); heard("list", 4, 4, len(L[1][4]), 5, len(L[1][5]), 6); heard("list", 5, 7, *W[1][:-1], T[1]); assert max(L[1]) == 6 and 7 + 2 > n
heard("rest", 1, 2, min(L[2]), W[1][0]); assert W[2] == W[1][1:]
heard("rest", 2, *W[2][:-1], T[2]); heard("rest", 3, 3, W[3][0], T[3], 4, 4, 6, 8); assert L[4] == {6: [8]}
assert 5 not in L and 5 + 2 == 7 and 5 + 4 == 9 > n; heard("rest", 4, 5, 7, 9, 9); heard("rest", 5, T[1], T[2], T[3]); assert T[4] == 1 and sum(T.values()) == ans
heard("rest", 6, ans); assert letter(ans) in RAW["rest"][5]
ex, back = (1, 4, 6), (3, 4, 6)
# squeeze = bijection onto plain trios from 1..n-2; every gap shrinks by one and stays >= 1
top = n - 2; assert {squeeze(t) for t in good} == set(picks(top, 3)) and len(picks(top, 3)) == ans and max(t[2] for t in good) == n
for t in good:
    s = squeeze(t); assert all((s[i + 1] - s[i]) == (t[i + 1] - t[i]) - 1 >= 1 for i in (0, 1))
for s in picks(top, 3):
    t = (s[0], s[1] + 1, s[2] + 2); assert t in good and all((t[i + 1] - t[i]) == (s[i + 1] - s[i]) + 1 for i in (0, 1))
heard("squeeze", 1, *ex); heard("squeeze", 2, 2); heard("squeeze", 3, *ex, *squeeze(ex)); assert ex in good
heard("squeeze", 4, min(b - a for t in good for a, b in zip(t, t[1:]))); heard("squeeze", 5, n, top, top)
heard("back", 1, 2, *back, back[0], back[1] + 1, back[2] + 2); assert back in picks(top, 3)
heard("back", 2, 2); heard("back", 3, top, top, top - 1, top - 2); p = top * (top - 1) * (top - 2)
heard("back", 4, top, top - 1, top - 2, p); heard("back", 5, 3, 2, orders); heard("back", 6, p, orders, p // orders); assert p == orders * ans
heard("back", 7, 3)
every = picks(n, 3); assert n * (n - 1) * (n - 2) // orders == len(every)
heard("traps", 1, len(every), n, n - 1, n - 2, orders); assert RAW["traps"][0].startswith(letter(len(every)))
d = len(picks(n - 1, 3)); heard("traps", 2, d, n - 1); assert RAW["traps"][1].startswith(letter(d)); heard("traps", 3, 3, 2, 2)
heard("traps", 4, T[1]); assert RAW["traps"][3].startswith(letter(T[1]))
heard("traps", 5, len(picks(6, 2)), top, 2); assert RAW["traps"][4].startswith(letter(len(picks(6, 2))))
V = apart(11, 4); var = len(V); assert {squeeze(t) for t in V} == set(picks(8, 4)); o4 = len(list(permutations(range(4)))); p4 = 8 * 7 * 6 * 5; assert p4 == o4 * var and var == 70
heard("variant", 1, 4, 11, 2); heard("variant-answer", 1, 1, 2, 3); heard("variant-answer", 2, 11, 3, 11 - 3, 4, 11 - 3)
heard("variant-answer", 3, 8, 7, 6, 5, p4); heard("variant-answer", 4, 4, 3, 2, o4); heard("variant-answer", 5, p4, o4); heard("variant-answer", 6, var); heard("recap", 1, 2, 1, 2)
finish(ans, var, ("rest", 6), ("variant-answer", 6))
