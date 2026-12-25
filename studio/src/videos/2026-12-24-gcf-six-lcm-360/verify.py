"""amc_practice_amc8_number_theory_template:c1-423: ordered pairs < 100, GCF 6, LCM 360."""
from math import gcd, lcm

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

CH = [2, 4, 6, 8, 12]; CI = 1
bank("amc_practice_amc8_number_theory_template", "c1-423", CI)
def pairs(g, l, lim): return [(a, b) for a in range(1, lim) for b in range(1, lim) if gcd(a, b) == g and lcm(a, b) == l]
good = pairs(6, 360, 100)
assert sorted(good) == [(24, 90), (30, 72), (72, 30), (90, 24)] and len(good) == CH[CI] == 4
# solution 1
assert 360 // 6 == 60
splits = [(x, 60 // x) for x in range(1, 61) if 60 % x == 0 and x * x < 60]
assert splits == [(1, 60), (2, 30), (3, 20), (4, 15), (5, 12), (6, 10)]
cop = [p for p in splits if gcd(*p) == 1]
assert cop == [(1, 60), (3, 20), (4, 15), (5, 12)] and gcd(2, 30) == 2 and gcd(6, 10) == 2
full = [(6 * x, 6 * y) for x, y in cop]
assert full == [(6, 360), (18, 120), (24, 90), (30, 72)]
assert all(gcd(a, b) == 6 and lcm(a, b) == 360 for a, b in full)
assert all(lcm(6 * x, 6 * y) == 6 * x * y for x, y in cop)
assert [p for p in full if max(p) < 100] == [(24, 90), (30, 72)]
# solution 2: packs 4, 3, 5 on top of a six each
assert 6 == 2 * 3 and 360 == 2 ** 3 * 3 ** 2 * 5
from itertools import product
ways = []
for who in product("ab", repeat=3):
    a = b = 6
    for pack, w in zip((4, 3, 5), who):
        if w == "a": a *= pack
        else: b *= pack
    ways.append((a, b))
assert len(set(ways)) == 8 and sorted(w for w in ways if max(w) < 100) == sorted(good)
assert 6 * 5 == 30 and 30 * 4 == 120 and 6 * 4 == 24
assert sorted(w for w in good if w[0] % 5 == 0) == [(30, 72), (90, 24)]
for p in (4, 3, 5): assert gcd(6 * p, 6 * p) > 6          # same pack in both: GCF grows
# traps
assert len([p for p in good if p[0] < p[1]]) == CH[0]
assert 2 * len([(24, 90), (30, 72), (18, 120)]) == CH[2] and 120 > 100
assert 2 * len(full) == CH[3]
assert 2 * len(splits) == CH[4]
# variant
v = pairs(5, 420, 150)
assert 420 // 5 == 84
vc = [(x, 84 // x) for x in range(1, 10) if 84 % x == 0 and gcd(x, 84 // x) == 1]
assert vc == [(1, 84), (3, 28), (4, 21), (7, 12)]
assert [(5 * x, 5 * y) for x, y in vc] == [(5, 420), (15, 140), (20, 105), (35, 60)]
assert len(v) == 6 and sorted(v) == sorted([(15, 140), (20, 105), (35, 60), (140, 15), (105, 20), (60, 35)])
assert "Four" in SC["sol1-pairs"][-1] and "Six" in SC["variant-answer"][-1]
print("answer 4 (B), variant 6, all checks pass")
