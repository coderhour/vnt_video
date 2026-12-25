"""Verify c1-440 and every spoken number."""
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

def pass_time(LA, LB, vA, vB):
    """A starts with its front at B's near end; time until A's back clears B's far end. B may move toward A (vB<0)."""
    # A occupies [vA t - LA, vA t]; B occupies [vB t, vB t + LB]; clear when A's back = B's far end
    return F(LA + LB, vA - vB)

def solve(LA, LB, opp, same):
    hits = set()
    for s2 in range(1, 401):                       # speeds in halves up to 200
        for f2 in range(s2 + 1, 401):
            f, s = F(f2, 2), F(s2, 2)
            if pass_time(LA, LB, f, -s) == opp and pass_time(LA, LB, f, s) == same: hits.add((f, s))
    assert len(hits) == 1
    return hits.pop()

choices = [8, 16, 20, 24, 40]
fast, slow = solve(150, 250, 10, 50)
assert (fast, slow) == solve(250, 150, 10, 50)      # whichever train is longer
assert choices[3] == fast == 24
L = 150 + 250; tot, dif = F(L, 10), F(L, 50)
assert F(50, 10) == 5                              # intro: five times as long
assert (tot, dif) == (fast + slow, fast - slow) and tot - dif == 2 * slow
say('sol1-opposite', f'= {L} meters'); say('sol1-opposite', f'{L} over 10: {tot}'); say('sol1-same', f'{L} over 50: {dif}')
say('sol1-answer', f'add up to {tot}', f'{dif} apart'); say('sol1-answer', f'extra {dif}', f'up to {tot-dif}')
say('sol1-answer', f'Half of {tot-dif} is {slow}'); say('sol1-answer', f'{fast} meters per second!')
# solution 2
assert tot - 20 == 20                              # equal speeds: no pass in the same direction
say('sol2', f'Try {fast}', f'goes {tot-fast}'); say('sol2', f'gain is {dif}', f"{dif*50} meters"); assert dif * 50 == L
# traps
assert [dif, slow, tot / 2, tot] == [choices[i] for i in (0, 1, 2, 4)]
for i in (0, 1, 2, 4): say('traps', f'Choice {"ABCDE"[i]}', choices[i])
# variant
f, s = solve(120, 180, 6, 75); assert f == 27
l = 300; assert l == 120 + 180
say('variant-answer', f'{l} over 6 is {F(l,6)}'); say('variant-answer', f'{l} over 75 is {F(l,75)}')
say('variant-answer', f'Take off {f-s}: {2*s}', f'is {s}'); say('variant-answer', f'{f} meters per second!')
# leaks
hidden("24", "24 meters per second!")
hidden("27", "27 meters per second!")
print('ok: 24 = D, variant', f)
