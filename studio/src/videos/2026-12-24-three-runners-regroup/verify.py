"""Verify c1-444 and every spoken number."""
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

from math import lcm
def first(track, vs, tmax=5000):
    """first t > 0 with all at one spot: at such t the two fastest gaps are whole laps, so t is a multiple of 1/6 s; scan 1/6 s"""
    for k in range(1, tmax * 6):
        if len({(v * k) % (track * 6) for v in vs}) == 1: return F(k, 6)
def where(track, v, t): return (v * t) % track
G, P, O = 4, 6, 7; T = 600
choices = [100, 150, 200, 300, 600]
ans = first(T, [G, P, O]); assert ans == choices[4] == 600
gp, og, op = first(T, [G, P]), first(T, [G, O]), first(T, [P, O])
assert (gp, og, op) == (300, 200, 600)
say('sol1-pair1', f'{T} over {P-G}: {gp}'); assert (O - P) * gp == T / 2                # half a lap ahead
assert O - P == 1 and op == T                                                          # one second per meter
assert F((P - G) * ans, T) == 2                                                        # "two laps on Green"
say('sol1-pair2', f'run {G*ans//T}, {P*ans//T} and {O*ans//T} whole laps'); assert all(v * ans % T == 0 for v in (G, P, O))
say('sol1-pair2', '600 seconds!')
# solution 2
say('sol2', f'at {P-G} meters per second', f'Orange at {O-G}'); say('sol2', f'every {gp} seconds'); say('sol2', f'{T} over {O-G}: {og}')
say('sol2', ', '.join(str(gp * i) for i in range(1, ans // gp + 1)), ', '.join(str(og * i) for i in range(1, ans // og + 1)))
assert lcm(int(gp), int(og)) == ans
# traps: every wrong choice is a real moment
assert F(T, P) == 100 and where(T, O, 100) == 100 and where(T, P, 100) == 0            # A: Orange just past the start
assert F(T, G) == 150 and where(T, G, 150) == 0 and where(T, P, 150) == 300            # B: Purple half a lap away
assert where(T, O, 200) == where(T, G, 200) != where(T, P, 200)                        # C
assert where(T, P, 300) == where(T, G, 300) and abs(where(T, O, 300) - where(T, G, 300)) == 300   # D
for i in range(4): say('traps', f'Choice {"ABCD"[i]}, {choices[i]}')
# variant
v = first(480, [3, 7, 9]); assert v == 240
say('variant-answer', f'480 over {7-3} is {F(480,4)}', f'480 over {9-3} is {F(480,6)}'); assert lcm(120, 80) == v
assert {where(480, x, v) for x in (3, 7, 9)} == {240} and F(3 * v, 480) == F(3, 2)     # halfway round, not at the start
say('variant-answer', f'{3*v} meters'); say('variant-answer', f'{v} seconds!')
# leaks
hidden("600 seconds", "600 seconds!")
hidden("240", "240 seconds!")
print('ok: 600 = E, variant', v)
