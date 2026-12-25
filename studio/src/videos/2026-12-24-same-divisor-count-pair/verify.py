"""amc_practice_amc8_number_theory_template:c1-425: a < b, GCF 12, LCM 360, same number of divisors, a + b."""
from math import gcd, lcm, isqrt

import json, pathlib, re
def bank(name, qid, ci):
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
    return q
N = json.loads((pathlib.Path(__file__).parent / "narration.json").read_text())
SC = {s["id"]: s["lines"] for s in N["scenes"]}

CH = [120, 132, 156, 204, 372]; CI = 1
bank("amc_practice_amc8_number_theory_template", "c1-425", CI)
def D(n): return [d for d in range(1, n + 1) if n % d == 0]
def d(n): return len(D(n))
def pairs(g, l): return [(a, b) for a in D(l) for b in D(l) if a < b and gcd(a, b) == g and lcm(a, b) == l]
P = pairs(12, 360)
assert P == [(12, 360), (24, 180), (36, 120), (60, 72)]
good = [p for p in P if d(p[0]) == d(p[1])]
assert good == [(60, 72)] and sum(good[0]) == CH[CI] == 132
assert D(6) == [1, 2, 3, 6]
# solution 1
assert 360 // 12 == 30
sp = [(x, 30 // x) for x in range(1, 6) if 30 % x == 0]
assert sp == [(1, 30), (2, 15), (3, 10), (5, 6)] and all(gcd(*p) == 1 for p in sp)
assert [(12 * x, 12 * y) for x, y in sp] == P
assert 60 == 2 * 2 * 3 * 5 and 3 * 2 * 2 == 12 == d(60) and 72 == 2 ** 3 * 3 ** 2 and 4 * 3 == 12 == d(72)
assert [(d(a), d(b)) for a, b in P] == [(6, 24), (8, 18), (9, 16), (12, 12)]
assert len(range(0, 3 + 1)) == 4 and len(range(0, 2 + 1)) == 3      # 72: zero to three twos, zero to two threes
assert sorted(2 ** i * 3 ** j for i in range(4) for j in range(3)) == D(72)
# solution 2
assert set(D(12)) < set(D(360)) and 360 not in D(12)
assert 36 == 6 * 6 and d(36) % 2 == 1 and isqrt(120) ** 2 != 120 and d(120) % 2 == 0
assert all((d(n) % 2 == 1) == (isqrt(n) ** 2 == n) for n in range(1, 500))      # "only squares have an odd number"
assert D(24) == [1, 2, 3, 4, 6, 8, 12, 24]
assert D(180)[:9] == [1, 2, 3, 4, 5, 6, 9, 10, 12] and d(180) > 8
for n in (60, 72): assert len([x for x in D(n) if x * x < n]) == 6
# traps
assert [36 + 120, 24 + 180, 12 + 360] == CH[2:] and 60 + 60 == CH[0] and gcd(60, 60) == 60
# variant
V = pairs(3, 180)
assert 180 // 3 == 60 and V == [(3, 180), (9, 60), (12, 45), (15, 36)]
assert [(a // 3, b // 3) for a, b in V] == [(1, 60), (3, 20), (4, 15), (5, 12)]
vg = [p for p in V if d(p[0]) == d(p[1])]
assert vg == [(12, 45)] and d(12) == d(45) == 6 and 12 + 45 == 57
assert set(D(3)) < set(D(180))
assert d(9) % 2 == 1 and d(60) % 2 == 0 and d(36) % 2 == 1 and d(15) % 2 == 0
assert "thirty-two" in SC["sol1-count"][-1] and "Fifty-seven" in SC["variant-answer"][-1]
print("answer 132 (B), variant 57, all checks pass")
