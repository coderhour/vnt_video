"""Verify c2-143 and every spoken number."""
import json, os
from fractions import Fraction as F
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../.claude/skills/math-explainer/scripts"))
import tts
CAP = {s["id"]: [N.get("captions", {}).get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def say(scene, *parts):
    """some line of the scene shows all parts (built from DERIVED numbers)"""
    assert any(all(str(p) in l for p in parts) for l in CAP[scene]), (scene, parts)
def hidden(ans, reveal):
    """`reveal` is a line of its own, and no line before it in its half (question or variant) shows the answer; choice list excluded"""
    import re
    flat = [(sc, l) for sc in CAP for l in CAP[sc]]
    end = [l for _, l in flat].index(reveal)
    start = 0 if CAP["variant"][0] not in [l for _, l in flat[:end]] else [l for _, l in flat].index(CAP["variant"][0])
    for sc, l in flat[start:end]:
        if sc == "question" and l.startswith("Is it "): continue
        assert not re.search(r"(?<![\d.,])" + ans + r"(?![\d])", l), (sc, l)

from math import ceil, floor
def count(L, v, gap):
    """simulate: boxes put on at 0, gap, 2gap ...; look right after a late one is put on; also check the count never changes later"""
    seen = set()
    for n in range(100, 140):
        now = n * gap
        ages = [now - k * gap for k in range(n + 1) if v * (now - k * gap) < L]
        assert all(v * a != L for a in range(0, now + 1, gap))      # nobody exactly at the end: no ambiguity
        seen.add(tuple(sorted(ages)))
    assert len(seen) == 1
    return list(seen.pop())
choices = [5, 6, 12, 13, 17]
ages = count(50, 4, 3); assert len(ages) == choices[0] == 5
ride = F(50, 4); assert ride == F(25, 2)
say('sol1-ride', '50 divided by 4', '12.5 seconds')
lst = ', '.join(map(str, ages[:-1])) + f' and {ages[-1]}'; say('sol1-count', lst); assert ages[-1] < ride < ages[-1] + 3 == 15
say('sol1-count', f'says {ages[1]}. Then {ages[2]}, then {ages[3]}, then {ages[4]}'); say('sol1-count', '5 boxes!')
pos = [4 * a for a in ages]; assert pos[0] == 0
say('sol2', ', '.join(map(str, pos[1:-1])) + f' and {pos[-1]} meters'); say('sol2', f'next spot would be {pos[-1]+12}'); assert pos[-1] + 12 > 50
assert 50 - pos[-1] == 2
# traps
assert len(ages) + 1 == choices[1] and 4 * 15 == 60 > 50
assert floor(ride) == choices[2] and ceil(ride) == choices[3] and ceil(F(50, 3)) == choices[4]
# variant
va = count(75, 2, 5); assert len(va) == 8
assert [2 * a for a in va] == list(range(0, 71, 10)) and F(75, 2) == F(375, 10) and va[-1] == 35
say('variant-answer', '37.5', va[-1]); say('variant-answer', '8 boxes!')
# figure: before the pause only ONE box (the new one) is on the belt, so nothing can be counted or measured
# leaks
hidden("5", "5 boxes!")
hidden("8", "8 boxes!")
print('ok: 5 = A, variant', len(va))
