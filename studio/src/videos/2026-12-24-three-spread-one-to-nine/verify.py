"""Verify amc_practice_amc8_counting_template:c1-295: every number is derived by enumeration, then matched with the spoken lines (1-based)."""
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
q = json.loads(subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_counting_template:c1-295"], capture_output=True, text=True, cwd=ROOT).stdout)
ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]; letter = lambda v: "Choice " + "ABCDE"[ch.index(v)]
picks = lambda n, k: list(combinations(range(1, n + 1), k))
orders = len(list(permutations(range(3))))
def apart(n, k): return [t for t in picks(n, k) if all(b - a >= 2 for a, b in zip(t, t[1:]))]
def squeeze(t): return tuple(x - i for i, x in enumerate(t))
n = 9; good = apart(n, 3); ans = len(good)
assert ch[q["correct_index"]] == ans == 35 and q["correct_index"] == 2 and ch == [20, 28, 35, 56, 84]
heard("intro", 1, 3, n); heard("question", 2, 3, n); heard("question", 3, 2)
heard("asked", 1, 1, 5, 9, 9, 5, 1); heard("asked", 2, 1, 4, 7, 1, 2, 6, 2); assert (1, 5, 9) in good and (1, 4, 7) in good and (1, 2, 6) not in good
rows = {}
for t in good: rows.setdefault(t[1], (set(), set())); rows[t[1]][0].add(t[0]); rows[t[1]][1].add(t[2])
rows = {m: (sorted(a), sorted(b)) for m, (a, b) in sorted(rows.items())}
for m, (a, b) in rows.items(): assert len([t for t in good if t[1] == m]) == len(a) * len(b)
a, b = rows[4]; assert a == [1, 2] and b == list(range(6, 10))
heard("middle", 1, 3); heard("middle", 2, 4, 4 - 1, a[1], len(a)); heard("middle", 3, 4 + 1, b[0], b[-1], len(b)); heard("middle", 4, len(a), len(b), len(a) * len(b), 4)
lo, hi = min(rows), max(rows); assert rows[lo][0] == [1] and rows[hi][1] == [n]
heard("table", 1, lo, hi, n); heard("table", 2, lo, len(rows[lo][1]), rows[lo][1][0], rows[lo][1][-1], len(rows[lo][1]))
f = [(len(a), len(b)) for a, b in rows.values()]; assert all(y[0] == x[0] + 1 and y[1] == x[1] - 1 for x, y in zip(f, f[1:]))
assert f[0] == (1, 5) and f[-1] == (5, 1); heard("table", 4, *[x for r in f[1:] for x in r][:-1])
heard("table", 5, *[x * y for x, y in f]); assert sum(x * y for x, y in f) == ans; heard("table", 6, ans); assert letter(ans) in RAW["table"][5]
ex, back = (2, 4, 9), (1, 2, 5)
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
d = len(picks(n - 1, 3)); heard("traps", 2, d, n - 1); assert RAW["traps"][1].startswith(letter(d))
d3 = len(picks(n - 3, 3)); heard("traps", 3, d3, 3, n - 3); assert RAW["traps"][2].startswith(letter(d3))
heard("traps", 4, 3, 2, 2)
nb = [(i, i + 1) for i in range(1, n)]; joins = [(pr, x) for pr in nb for x in range(1, n + 1) if x not in pr]
heard("traps", 5, len(every) - len(joins)); assert RAW["traps"][4].startswith(letter(len(every) - len(joins)))
heard("traps", 6, len(nb), n - 2, len(joins)); heard("traps", 7, len(every), len(joins), len(every) - len(joins), 1, 2, 3)
times = {t: sum(set(pr) <= set(t) for pr in nb) for t in every}; runs = [t for t in every if times[t] == 2]
assert times[1, 2, 3] == 2 and max(times.values()) == 2 and all(t[2] - t[0] == 2 for t in runs) and len(every) - len(joins) + len(runs) == ans
heard("traps", 8, 2, 2, 3, len(runs), len(runs))
V = apart(9, 4); var = len(V); assert {squeeze(t) for t in V} == set(picks(6, 4)); assert var == 15 == 6 * 5 // 2 == len(picks(6, 2))
heard("variant", 1, 9, 4); heard("variant-answer", 1, 4, 3, 3, 9, 9 - 3); heard("variant-answer", 2, 4, 9 - 3)
heard("variant-answer", 3, 4, 6 - 4, 6, 5); heard("variant-answer", 4, var); heard("recap", 1, 2, 1, 2)
finish(ans, var, ("table", 6), ("variant-answer", 4))
