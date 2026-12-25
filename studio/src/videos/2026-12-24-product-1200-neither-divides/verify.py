"""amc_practice_amc8_number_theory_template:c1-394: product 1200, GCF 10, neither divides the other; the larger number."""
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

CH = [12, 30, 40, 60, 120]; CI = 2
bank("amc_practice_amc8_number_theory_template", "c1-394", CI, CH)
said("question", "one thousand two hundred", 10, *CH)
def pairs(n, g=None): return [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a * a <= n and (g is None or gcd(a, n // a) == g)]
ok = lambda n, g: [p for p in pairs(n, g) if p[1] % p[0]]
assert ok(1200, 10) == [(30, 40)] and CH[CI] == 40
# solution 1
assert 35 * 35 == 1225 > 1200 and 34 * 34 < 1200
tens = [p for p in pairs(1200) if p[0] % 10 == 0 and p[1] % 10 == 0]; assert tens == [(10, 120), (20, 60), (30, 40)]
assert [n for n in range(10, 35, 10)] == [10, 20, 30]
assert 120 % 10 == 0 and gcd(10, 120) == 10 and gcd(20, 60) == 20 and 60 % 20 == 0 and 40 % 30
assert [d for d in range(11, 31) if 30 % d == 0] == [15, 30] and 40 % 15 and 40 % 30
said("sol1-list", "thirty-five times thirty-five", "one thousand two hundred twenty-five", "ten, twenty or thirty")
said("sol1-check", 10, 120, 20, 60, 30); reveal("sol1-check", 40)
# solution 2
sp = lambda n: [(x, n // x) for x in range(1, n + 1) if n % x == 0 and x * x <= n]
assert 1200 // 100 == 12 and sp(12) == [(1, 12), (2, 6), (3, 4)] and [p for p in sp(12) if gcd(*p) > 1] == [(2, 6)]
said("sol2", 12, "one times twelve", "two times six", "three times four", 20, "ten and one hundred twenty", "thirty and forty")
# traps
assert 3 * 4 == CH[0] and 30 == CH[1] and 20 * 60 == 1200 and CH[3] == 60 and lcm(30, 40) == CH[4] == 1200 // 10
said("traps", 12, 30, 60, "twenty times sixty", 120, "thirty and forty", "ten's partner")
# variant
assert ok(450, 5) == [(10, 45)] and 5 * 5 == 25 and 450 // 25 == 18 and sp(18) == [(1, 18), (2, 9), (3, 6)] and gcd(3, 6) == 3 and 90 % 5 == 0
said("variant", 450, 5); said("variant-answer", 25, 18, "one times eighteen", "two times nine", "three times six", "five and ninety", "smaller number is ten"); reveal("variant-answer", 45)
# recap rule: coprime partners x <= y, x divides y only when x is 1
assert all((y % x == 0) == (x == 1) for x in range(1, 60) for y in range(x, 60) if gcd(x, y) == 1)
print("answer 40 (C), variant 45, all checks pass")
