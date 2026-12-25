"""Verify c2-034 and every spoken number."""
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

def gap_inside(v, gap, z, n=8):
    """n cars, fronts `gap` apart, zone starts at 0; car k's front reaches 0 at k*gap/v, then moves at z. Exact gaps long after."""
    t = F(n * gap, v) + 100
    x = [z * (t - F(k * gap, v)) for k in range(n)]
    d = {a - b for a, b in zip(x, x[1:])}; assert len(d) == 1
    return d.pop()
def stepsim(v, gap, z):
    """independent: move two cars in 1/100 s steps"""
    a, b, h = F(0), F(-gap), F(1, 100)
    while b < 0: a, b = a + z * h, b + v * h
    assert b == 0
    return a - b
choices = [2, 8, 12, 20, 24]
g = gap_inside(20, 40, 12); assert g == stepsim(20, 40, 12) == choices[4] == 24
t = F(40, 20); say('sol1-follow', f'40 over 20: {t} seconds'); assert t * 12 == g
say('sol1-answer', f'{t} times 12'); say('sol1-answer', f'{g} meters!')
c = 20 - 12; say('sol2', f'20 minus 12: {c} meters'); say('sol2', f'{c*t} meters'); say('sol2', f'40 minus {c*t} is {g}'); assert 40 - c * t == g
# traps
assert [t, c, 12, F(40, 2)] == choices[:4] and F(20, 2) == 10 != 12
for i in range(4): say('traps', f'Choice {"ABCD"[i]}', choices[i])
# variant (fast zone)
w = gap_inside(15, 45, 25); assert w == stepsim(15, 45, 25) == 75
say('variant-answer', f'45 over 15, {F(45,15)} seconds'); say('variant-answer', f'{F(45,15)} times 25'); say('variant-answer', f'{w} meters!')
assert w > 45 and g < 40                             # speed up: spread out; slow down: bunch up
# figure: before the pause only ONE car is inside the zone, so the unknown space is never drawn
# leaks
hidden("24", "24 meters!")
hidden("75", "75 meters!")
print('ok: 24 = E, variant', w)
