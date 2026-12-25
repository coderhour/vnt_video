"""amc_practice_amc8_mock_test_template:c2-616: whole-number box, volume 360, least surface area."""
import json, pathlib
from math import gcd, lcm
from fractions import Fraction as F
from itertools import product
def bank(name, qid, ci, nums):
    p = pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{name}.json")
    if not p.exists(): return
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "choices" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    q = next(walk(json.loads(p.read_text())))
    assert q["correct_index"] == ci
    assert [int("".join(ch for ch in c if ch.isdigit())) for c in q["choices"]] == nums
SC = {s["id"]: s["lines"] for s in json.loads((pathlib.Path(__file__).parent / "narration.json").read_text())["scenes"]}
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
D = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return D[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def said(scene, *parts):
    """every part is spoken in this scene, in this order"""
    t = " ".join(SC[scene]).lower(); i = 0
    for p in parts:
        p = (w(p) if isinstance(p, int) else p).lower(); j = t.find(p, i)
        assert j >= 0, (scene, p); i = j + len(p)
def reveal(scene, n):
    """n is first spoken in the scene's reveal line"""
    k = next(i for i, l in enumerate(SC[scene]) if l.startswith(w(n).capitalize() + "."))
    ids = list(SC); start = ids.index("asked") if scene.startswith("sol") else ids.index("variant")
    before = [l for s in ids[start:ids.index(scene)] for l in SC[s]] + SC[scene][:k]
    import re
    assert not [l for l in before if re.search(r"(?<![-\w])" + w(n) + r"(?![-\w]| hundred| thousand)", l.lower())], (scene, n)

CH = [312, 314, 324, 332, 348]; CI = 0
bank("amc_practice_amc8_mock_test_template", "c2-616", CI, CH)
said("question", 360, *CH)
def boxes(v): return [(a, b, v // a // b) for a in range(1, v + 1) if v % a == 0 for b in range(a, v // a + 1) if v // a % b == 0 and v // a // b >= b]
F3 = lambda a, b, c: sorted((a * b, a * c, b * c))
S = lambda a, b, c: 2 * sum(F3(a, b, c))
B = boxes(360); m = min(S(*b) for b in B)
assert m == CH[CI] and [b for b in B if S(*b) == m] == [(6, 6, 10)]
# solution 1
assert 8 ** 3 == 512 > 360 >= 7 ** 3 and 360 % 7 and sorted({b[0] for b in B}) == [1, 2, 3, 4, 5, 6]
assert 5 * 12 == 6 * 10 == 60 and 5 + 12 == 17 and 6 + 10 == 16
best = {a: min((b for b in B if b[0] == a), key=lambda b: S(*b)) for a in range(1, 7)}
for a, b in best.items():                      # least surface = closest pair
    assert b[2] - b[1] == min(q[2] - q[1] for q in B if q[0] == a)
assert all(2 * b[1] * b[2] >= 360 > max(CH) for b in B if b[0] <= 2)
assert best[3] == (3, 10, 12) and best[4] == (4, 9, 10) and best[5] == (5, 8, 9) and best[6] == (6, 6, 10)
assert [b for b in B if b[0] == 6] == [(6, 6, 10)]
L = SC["sol1-list"]
for a in (3, 4, 5, 6):
    b = best[a]; line = L[a - 2].lower()
    want = [w(a), w(360 // a), f"{w(b[1])} by {w(b[2])}", *map(w, F3(*b))] + ([w(S(*b))] if a < 6 else [])
    i = 0
    for x in want: j = line.find(x, i); assert j >= 0, (a, x); i = j + len(x)
reveal("sol1-list", 312)
# solution 2: exactly one edge is a multiple of 5
assert 2 ** 3 * 3 ** 2 * 5 == 360 and all(sum(e % 5 == 0 for e in b) == 1 for b in B)
five = {}
for b in B:
    e = next(x for x in b if x % 5 == 0); r = tuple(sorted(x for x in b if x != e) if b.count(e) == 1 else ()); s = S(*b)
    if e not in five or s < five[e][1]: five[e] = (r, s)
assert [five[e] for e in (5, 10, 15, 20)] == [((8, 9), 314), ((6, 6), 312), ((4, 6), 348), ((3, 6), 396)]
long = [five[e][1] for e in sorted(five) if e >= 20]; assert long == sorted(long) and long[0] == 396 and all(x < y for x, y in zip(long, long[1:]))
said("sol2", "five, the others", 72, "eight by nine", 314, "ten", 36, "six by six", 312, "fifteen", 24, "four by six", 348, "twenty", "three by six", 396)
# traps: each wrong choice is a real box
T = {s: [b for b in B if S(*b) == s] for s in CH}
assert T == {312: [(6, 6, 10)], 314: [(5, 8, 9)], 324: [(5, 6, 12)], 332: [(4, 9, 10)], 348: [(4, 6, 15)]}
assert 5 + 8 + 9 == 6 + 6 + 10 == 22
for s in CH[1:]: said("traps", s, " by ".join(map(w, T[s][0])))
# variant
B = boxes(108); m = min(S(*b) for b in B); assert m == 144 and [b for b in B if S(*b) == m] == [(3, 6, 6)]
assert 5 ** 3 == 125 > 108 > 4 ** 3 and not [b for b in B if b[0] == 4]
assert [(x, 27 // x) for x in range(1, 6) if 27 % x == 0] == [(1, 27), (3, 9)]
half = {a: min((sum(F3(*b)), b, F3(*b)) for b in B if b[0] == a) for a in (1, 2, 3)}
assert half[3] == (72, (3, 6, 6), [18, 18, 36]) and half[2][:2] == (84, (2, 6, 9)) and all(b[1] * b[2] == 108 for b in B if b[0] == 1)
said("variant-answer", 125, 27, 36, 18, 18, 36, 72, 54, "six by nine", 84, 108, 72); reveal("variant-answer", 144)
print("answer 312 (A), variant 144, all checks pass")
