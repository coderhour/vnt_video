"""Verify 2026-12-24-bug-stays-on-side (amc_practice_amc8_mock_test_template:c2-576): right/up paths (0,0) to (5,5), never above y = x."""
import json, os, re, subprocess, sys
from itertools import product, combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: [N["captions"].get(t) or tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}
# Same words read straight from the voice text, so a caption override can't hide a wrong spoken number.
VOICE = {s["id"]: [tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}
def nums(t): return [int(x) for x in re.findall(r"\d+", t)]
def heard(scene, line, *want):
    """the digits in the VOICE text of `line` (1-based) are exactly these computed numbers, in order ("one" stays a word)"""
    got = nums(VOICE[scene][line - 1])
    assert got == list(want), (scene, line, got, want)
def bank(qid):
    out = subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show", qid], capture_output=True, text=True, cwd=ROOT).stdout
    q = json.loads(out)
    return q, [int(re.sub(r"\D", "", c)) for c in q["choices"]]
from math import comb
def walks(a, b):
    for ups in combinations(range(a + b), b):
        x = y = 0; pts = [(0, 0)]
        for i in range(a + b):
            if i in ups: y += 1
            else: x += 1
            pts.append((x, y))
        yield tuple(pts)
good = lambda p: all(y <= x for x, y in p)
count = lambda a, b: sum(map(good, walks(a, b)))
def table(a, b):
    t = {}
    for y in range(b + 1):
        for x in range(a + 1):
            t[x, y] = 0 if y > x else 1 if y == 0 else t.get((x - 1, y), 0) + t[x, y - 1]
    return t
ans = count(5, 5); allp = list(walks(5, 5)); T = table(5, 5)
q, ch = bank("amc_practice_amc8_mock_test_template:c2-576")
assert ch == [14, 42, 126, 132, 252] and ch[q["correct_index"]] == ans == 42 and q["correct_index"] == 1
heard("question", 2, 5, 5); heard("question", 4, *ch); heard("asked", 1, 10, 5, 5)
for (x, y), v in T.items(): assert v == (count(x, y) if y <= x else 0)
row = lambda t, y, a: [t[x, y] for x in range(y, a + 1)]
# --- solution 1 (row 1 starts 1, 1 + 1, spoken as words)
r1, r2, r3, r4 = (row(T, y, 5) for y in (1, 2, 3, 4))
assert r1 == [1, 2, 3, 4, 5]; heard("sol1-fill", 1, *r1[1:])
def sums(prev, r):   # copy the first, then left + below = new
    out = [prev[1], r[0]]
    for i in range(1, len(r)): out += [r[i-1], prev[i+1], r[i]]
    return out
got = sums(r1, r2); assert got[:2] == [2, 2]; heard("sol1-fill", 2, 2, *got[1:])
got = sums(r2, r3); assert got[:2] == [5, 5]; heard("sol1-fill", 3, 3, *got[1:])
got = sums(r3, r4); assert got[-1] == ans; heard("sol1-fill", 4, 4, *got[1:-1])
assert T[5, 5] == T[5, 4] == ans; heard("sol1-fill", 6, ans)
# --- solution 2: mirror pairing, checked on every path
bad = [p for p in allp if not good(p)]
def twin(p):
    i = next(i for i, (x, y) in enumerate(p) if y == x + 1)
    return p[:i+1] + tuple((y - 1, x + 1) for x, y in p[i+1:])
tw = {twin(p) for p in bad}
assert tw == set(walks(4, 6)) and len(tw) == len(bad) == 210 == comb(10, 4) and len(allp) == 252 == comb(10, 5)
assert 10*9*8*7*6 // (5*4*3*2) == 252 and 10*9*8*7 // (4*3*2) == 210
heard("sol2-all", 2, 5, 10); heard("sol2-all", 3, 10, 9, 6); heard("sol2-all", 4, 5, 5, 4, 3, 2, len(allp))
heard("sol2-flip", 4, 4, 6); heard("sol2-flip", 5, 4, 6); heard("sol2-count", 1, 4, 6, 4, 10)
heard("sol2-count", 2, 10, 9, 8, 7, 4, 3, 2, len(bad)); heard("sol2-count", 3, len(allp), len(bad), ans)
# --- traps
assert count(4, 4) == 14 and count(6, 6) == 132 and len(allp) // 2 == 126
heard("traps", 1, 14, 4, 4); heard("traps", 2, 132, 6, 6); heard("traps", 3, 126, 252, ans)
above = sum(all(y >= x for x, y in p) for p in allp); both = len(allp) - ans - above; assert above == ans and both == 168
heard("traps", 4, 252, ans, above, both); heard("traps", 5, 252)
# --- variant: to (6, 3)
V = table(6, 3); v = count(6, 3); assert v == V[6, 3] == 48 == comb(9, 3) - comb(9, 2)
v1, v2, v3 = (row(V, y, 6) for y in (1, 2, 3)); assert v1 == [1, 2, 3, 4, 5, 6] and v2 == [2, 5, 9, 14, 20] and v3 == [5, 14, 28, 48]
heard("variant", 1, 6, 3); heard("variant-answer", 1, *v1); heard("variant-answer", 2, 2, *v2[:4], v2[3], v1[5], v2[4])
heard("variant-answer", 3, 3, v3[0], v3[0], v2[2], v3[1], v3[1], v2[3], v3[2]); heard("variant-answer", 4, v3[2], v2[4]); heard("variant-answer", 5, v)
print("ok: answer", ans, "variant", v)
