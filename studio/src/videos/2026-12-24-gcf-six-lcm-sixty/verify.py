"""amc_practice_amc8_number_theory_template:c1-417: GCF 6, LCM 60, sum of all possible larger numbers."""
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
    k = next(i for i, l in enumerate(SC[scene]) if l.lower().removeprefix("it's ").startswith(w(n) + "."))
    ids = list(SC); start = ids.index("asked") if scene.startswith("sol") else ids.index("variant")
    before = [l for s in ids[start:ids.index(scene)] for l in SC[s]] + SC[scene][:k]
    import re
    assert not [l for l in before if re.search(r"(?<![-\w])" + w(n) + r"(?![-\w]| hundred| thousand)", l.lower())], (scene, n)

CH = [30, 60, 72, 90, 108]; CI = 3
bank("amc_practice_amc8_number_theory_template", "c1-417", CI, CH)
said("question", 6, 60, *CH)
def pairs(g, l): return [(a, b) for a in range(1, l + 1) for b in range(a, l + 1) if gcd(a, b) == g and lcm(a, b) == l]
P = pairs(6, 60); assert P == [(6, 60), (12, 30)]
assert sum({b for _, b in P}) == CH[CI] == 90
# solution 1
S = [n for n in range(6, 61, 6) if 60 % n == 0]; assert S == [6, 12, 30, 60]
said("sol1-list", *S)
assert lcm(6, 12) == 12 and lcm(6, 30) == 30 and lcm(12, 30) == 60 and gcd(12, 30) == 6
assert all(gcd(s, 60) == s for s in S) and lcm(6, 60) == 60
assert [(a, b) for b in S for a in S if a < b and gcd(a, b) == 6 and lcm(a, b) == 60] == [(12, 30), (6, 60)]
assert all(gcd(n, n) == lcm(n, n) for n in S)
reveal("sol1-check", 90)
said("sol1-check", "ninety. it's choice " + "abcde"[CI])
# solution 2
sp = lambda n: [(x, n // x) for x in range(1, n + 1) if n % x == 0 and x * x <= n]
assert 60 // 6 == 10 and sp(10) == [(1, 10), (2, 5)] and all(gcd(*p) == 1 for p in sp(10))
assert [(6 * x, 6 * y) for x, y in sp(10)] == P and gcd(6 * 2, 6 * 2) == 12
said("sol2", 10, "one times ten", "two times five", "six and sixty", "twelve and thirty", 90)
# traps
assert max(P[1]) == CH[0] and max(P[0]) == CH[1] and 60 + 12 == CH[2] and sum(map(sum, P)) == CH[4]
said("traps", 30, "twelve and thirty", 60, "six and sixty", 72, "sixty plus twelve", 108)
# variant
Q = pairs(4, 80); assert Q == [(4, 80), (16, 20)] and sum(b for _, b in Q) == 100
assert sp(80 // 4) == [(1, 20), (2, 10), (4, 5)] and [p for p in sp(20) if gcd(*p) > 1] == [(2, 10)]
said("variant", 4, 80); said("variant-answer", "one times twenty", "two times ten", "four times five", "four and eighty", "sixteen and twenty", "eighty and twenty"); reveal("variant-answer", 100)
print("answer 90 (D), variant 100, all checks pass")
