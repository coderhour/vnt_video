"""amc_practice_amc8_geometry_template:c1-674: same-shape boxes, volumes 54 and 128, small surface 90."""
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

CH = [120, 150, 160, 164, 180]; CI = 2
bank("amc_practice_amc8_geometry_template", "c1-674", CI, CH)
said("question", 54, 90, 128, *CH)
def cuberoot(r):
    f = lambda n: next(i for i in range(1, 100) if i ** 3 == n)
    return F(f(r.numerator), f(r.denominator))
S = lambda a, b, c: 2 * (a * b + a * c + b * c)
# solution 1
r = F(128, 54); assert r == F(64, 27); k = cuberoot(r); assert k == F(4, 3) and k * k == F(16, 9)
assert 90 * k * k == CH[CI] == 160 and 90 // 9 == 10
said("sol1-ratio", 128, 54, 64, 27, "four times four times four", 64, "three times three times three", 27, "four over three")
said("sol1-area", "sixteen over nine", 90, "ten times sixteen"); reveal("sol1-area", 160)
# solution 2: the only whole-number box with V 54, S 90, and its scaled copy
fit = [(a, b, c) for a in range(1, 55) for b in range(a, 55) for c in range(b, 55) if a * b * c == 54 and S(a, b, c) == 90]
assert fit == [(3, 3, 6)]
big = [(n, n, 2 * n) for n in range(1, 20) if 2 * n ** 3 == 128]; assert big == [(4, 4, 8)] and S(*big[0]) == 160
faces = lambda a, b, c: sorted((a * b, a * c, b * c))
assert faces(3, 3, 6) == [9, 18, 18] and faces(4, 4, 8) == [16, 32, 32] and sum(faces(3, 3, 6)) == 45 and sum(faces(4, 4, 8)) == 80
said("sol2", 54, "three by three by six", "other boxes fit too")   # shown true by the loop below
said("sol2", 9, 18, 18, 45, 90, 16, 32, 32, 80, 160)
# any real shape with V 54, S 90 scales to 160 (numeric: a is free, b and c solve the two equations)
seen = 0
for t in range(200, 420):
    a = t / 100; bc = 54 / a; s = (45 - bc) / a; d = s * s - 4 * bc
    if d < 0: continue
    b, c = (s - d ** .5) / 2, (s + d ** .5) / 2; g = (128 / (a * b * c)) ** (1 / 3); seen += 1
    assert abs(S(a, b, c) - 90) < 1e-6 and abs(S(a * g, b * g, c * g) - 160) < 1e-6
assert seen > 5
# traps
assert 90 * F(4, 3) == CH[0]
assert 90 + 90 // 3 + 90 // 3 == CH[1] and 160 - 150 == 10 == 90 * F(1, 3) * F(1, 3)
assert 128 - 54 == 74 and 90 + 74 == CH[3]
assert 2 * 90 == CH[4] and 2 < r < F(5, 2)
said("traps", 120, 150, 90, 30, 30, "ten more", 164, 74, 90, 180)
# variant
k = cuberoot(F(81, 24)); assert F(81, 24) == F(27, 8) and k == F(3, 2) and k * k == F(9, 4) and 126 // 9 == 14 and 126 / (k * k) == 56
assert 3 * 3 * 9 == 81 and S(3, 3, 9) == 126 and 2 * 2 * 6 == 24 and S(2, 2, 6) == 56
said("variant", 81, 126, 24); said("variant-answer", 81, 24, 27, 8, "nine over four", 126, 14); reveal("variant-answer", 56)
# off-scale figure before the pause: drawn boxes are neither 3x3x6 / 4x4x8 nor at scale 4:3
small, large = (150, 190, 260), (240, 304, 416)
assert all(F(l, s) == F(8, 5) for s, l in zip(small, large)) and F(8, 5) ** 2 * 90 > 230
print("answer 160 (C), variant 56, all checks pass")
