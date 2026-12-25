"""verify.py for amc_practice_amc8_mixed_template:c1-537 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}

def said(scene, line, *parts):
    """the 1-based caption line holds every computed part, as whole numbers, in this order"""
    c, pos = CAP[scene][line - 1], 0
    for p in parts:
        m = re.search(r'(?<![\d/])' + re.escape(str(p)) + r'(?![\d/])', c[pos:])
        assert m, (scene, line, p, c)
        pos += m.end()

def first(value, scene, line):
    """value is not on any caption between the choices and its reveal"""
    ids = list(CAP)
    for i in ids[ids.index('asked'):ids.index(scene) + 1]:
        for k, c in enumerate(CAP[i], 1):
            if i == scene and k >= line: return
            assert not re.search(r'(?<![\d/])' + re.escape(str(value)) + r'(?![\d/])', c), ('leak', i, k, c)

def wins(k): return F(sum(all(c) for c in product((0, 1), repeat=k)), 2 ** k)   # all k coins heads, by listing
def game(sides): return sum(wins(k) for k in range(1, sides + 1)) / sides

CH = [F(1, 64), F(7, 64), F(1, 8), F(21, 128), F(1, 6)]
assert game(6) == CH[3]
w = [wins(k) for k in range(1, 7)]
said('question', 5, *CH)
said('sol1', 1, F(1, 6)); said('sol1', 2, w[0]); said('sol1', 3, w[1]); said('sol1', 4, *w[2:])
left = F(1)
for _ in range(6): left /= 2                              # shading half of what's left, six times
assert left == F(1, 64) and sum(w) == 1 - left == F(63, 64); said('sol1', 6, 6, left, sum(w))
assert F(63, 64) / 6 == F(63, 384) and (63 // 3, 384 // 3) == (21, 128); said('sol1', 8, '63/384', 3)
said('sol1', 9, CH[3]); first(CH[3], 'sol1', 9)
# solution 2: every (roll, six coins) outcome
good = [sum(all(c[:r]) for c in product((0, 1), repeat=6)) for r in range(1, 7)]
assert good == [32, 16, 8, 4, 2, 1] and sum(good) == 63 and F(sum(good), 6 * 64) == CH[3]
said('sol2', 3, *[2 ** k for k in range(1, 7)], 6); said('sol2', 4, 6, 64, 6 * 64)
said('sol2', 5, good[0]); said('sol2', 6, *good[1:5]); said('sol2', 7, sum(good), '63/384')
# traps
assert wins(6) == CH[0] and wins(3) == CH[2]
said('traps', 1, CH[4]); said('traps', 2, CH[0], 6); said('traps', 3, CH[2], 3)
assert w[0] / 6 == F(1, 12) and w[1] / 6 == F(1, 24) and F(1, 12) + F(1, 24) == CH[2] and CH[1] < CH[2]
said('traps', 4, F(1, 12)); said('traps', 5, F(1, 24)); said('traps', 6, CH[2], 4); said('traps', 7, CH[1], CH[2])
# variant: spinner 1-4
a = game(4); u = [wins(k) for k in range(1, 5)]
assert a == F(15, 64) and a not in CH and sum(u) == F(15, 16)
said('variant-answer', 1, F(1, 4)); said('variant-answer', 2, *u); said('variant-answer', 3, 4, u[3], sum(u))
said('variant-answer', 5, a); first(a, 'variant-answer', 5)
print("OK: 21/128 (D); variant 15/64")
