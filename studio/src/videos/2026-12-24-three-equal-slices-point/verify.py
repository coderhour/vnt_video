"""amc_practice_amc8_geometry_template:c1-865: A(0,0), B(12,0), C(3,9); P makes three equal areas; sum of its coordinates."""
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

CH = [6, 8, 12, 16, 24]; CI = 1
bank("amc_practice_amc8_geometry_template", "c1-865", CI, CH)
said("question", "zero, zero", "twelve, zero", "three, nine", *CH)
def area(p, q, r): return abs(F((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]), 2))
def solve(A, B, C, n=6):     # every point of a 1/n grid strictly inside with three equal areas
    out = []; t = area(A, B, C)
    for i in range(1, B[0] * n):
        for j in range(1, C[1] * n):
            p = (F(i, n), F(j, n)); s = [area(p, A, B), area(p, B, C), area(p, C, A)]
            if s[0] == s[1] == s[2] and sum(s) == t: out.append(p)
    return out
A, B, C = (0, 0), (12, 0), (3, 9); P = (5, 3)
assert solve(A, B, C, 3) == [P] and sum(P) == CH[CI] == 8       # unique also because each equal area fixes one line
# solution 1
assert area(A, B, C) == 54 and 54 // 3 == 18 and F(12, 2) * 3 == 18
Dp = (4, 0); assert area(Dp, C, A) == 18 == F(4 * 9, 2) and area(P, C, A) == 18
assert (P[0] - Dp[0]) * C[1] == (P[1] - Dp[1]) * C[0] and (P[0] - Dp[0], P[1] - Dp[1]) == (1, 3)
said("sol1-height", 12, 9, 54, 18, "six times its height", 18, "three"); said("sol1-slide", 18, "four, zero", 18, "five, three"); reveal("sol1-slide", 8)
# solution 2
M = (6, 0); assert area(C, A, M) == area(C, M, B) == 27
for t in range(1, 12):
    p = (M[0] + F(t, 12) * (C[0] - M[0]), M[1] + F(t, 12) * (C[1] - M[1]))
    assert area(p, A, M) == area(p, M, B) and area(p, C, A) == area(p, B, C)
assert (C[0] - M[0], C[1] - M[1]) == (-3, 9) and (M[0] - 1, M[1] + 3) == P and 54 - 18 == 36
assert (F(0 + 12 + 3, 3), F(0 + 0 + 9, 3)) == P
# traps
assert sum(A + B + C) == CH[4] and sum(C) == CH[2] and sum(M) == CH[0]
assert (sum(A), sum(B), sum(C)) == (0, 12, 12)
for i, j in product(range(1, 48), range(1, 36)):              # inside: x + y < 12
    p = (F(i, 4), F(j, 4)); s = [area(p, A, B), area(p, B, C), area(p, C, A)]
    if min(s) > 0 and sum(s) == 54: assert sum(p) < 12
assert [c for c in CH if c >= 12] == [12, 16, 24]; said("traps", 24, 12, 6, 16, "twelve, sixteen and twenty-four")
# variant
A, B, C = (0, 0), (15, 0), (6, 12); P = (7, 4)
assert solve(A, B, C, 1) == [P] and sum(P) == 11 and (F(15 + 6, 3), F(12, 3)) == P and area(A, B, C) == 90 and area(P, A, B) == 30 == F(15 * 4, 2)
said("variant", "zero, zero", "fifteen, zero", "six, twelve"); said("variant-answer", 21, 7, 12, 4, 90, 30, "seven, four"); reveal("variant-answer", 11)
# pre-pause sketch (px, y down): not to scale, and with AB as a 12-ruler its balance point does not read nearest 8
a, b, c = (420, 700), (1320, 700), (645, 440); u = F(b[0] - a[0], 12)
g = (F(a[0] + b[0] + c[0], 3) - a[0], a[1] - F(a[1] + b[1] + c[1], 3)); s = sum(g) / u
assert min(CH, key=lambda x: abs(x - s)) != 8
print("answer 8 (B), variant 11, all checks pass; sketch reads", float(s))
