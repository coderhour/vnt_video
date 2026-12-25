"""c2-937: cone cup (point down) holds 192 mL. From half height to 3/4 of the height: how much more? 57.
Volumes checked by numeric slicing as well as cubes. Variant: 135 mL, from 1/3 to 2/3."""
import re
from fractions import Fraction as F

import json, os
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
_L = {s['id']: s['lines'] for s in _n['scenes']}


def said(scene, i, *bits):
    """Every computed value must be in the shown caption of that line (numbers converted by the shared caption code)."""
    import sys
    sys.path.insert(0, '/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts')
    import tts
    t = _L[scene][i]; c = _n['captions'].get(t) or tts.caption(t, True)
    for b in bits:
        assert re.search(r'(?<![\d/])' + re.escape(str(b)) + r'(?![\d/])', c), (scene, i, b, c)


CH = [24, 48, 57, 81, 96]; CORRECT = 2


def fill(frac, full, n=2400):
    """Water up to frac of the height, by thin slices (radius grows in step with height)."""
    k = int(frac * n); return full * sum((i + .5)**2 for i in range(k)) / sum((i + .5)**2 for i in range(n))


H, T = F(1, 2), F(3, 4)
lo, hi = 192 * H**3, 192 * T**3; ans = hi - lo
assert abs(fill(H, 192) - lo) < .01 and abs(fill(T, 192) - hi) < .01 and ans == CH[CORRECT] == 57
said('question', 1, 192); said('question', 4, *CH)
said('sol1-half', 3, H**3); said('sol1-half', 4, H**3, 192, 8, lo)
said('sol1-more', 1, T, T**3); said('sol1-more', 2, 192, 64, 3, 27, hi); said('sol1-more', 3, lo, hi); said('sol1-more', 4, ans)
parts = [k**3 for k in range(1, 5)]; one = F(192, parts[3]); assert parts == [1, 8, 27, 64] and one == 3
said('sol2', 1, parts[1]); said('sol2', 2, parts[2], parts[3]); said('sol2', 3, 192, 64, one)
said('sol2', 5, 8, 27, parts[2] - parts[1]); said('sol2', 6, 19, 3, ans); assert 19 * one == ans
# traps
assert 192 * (T - H) == CH[1] == 48 and T - H == F(1, 4); said('traps', 0, 48, '1/4')
assert hi == CH[3]; said('traps', 2, 81); assert lo == CH[0]; said('traps', 3, 24); assert 192 * H == CH[4]; said('traps', 4, 96, '1/8')
# variant
a, b = 135 * F(1, 3)**3, 135 * F(2, 3)**3; assert (a, b, b - a) == (5, 40, 35) and b / a == 8 and F(135, 27) == 5
said('variant', 0, 135); said('variant', 1, '1/3', '2/3'); said('variant-answer', 1, 135, 27, 5); said('variant-answer', 2, 8, 7, 5); said('variant-answer', 3, 35); said('variant-answer', 4, 5, 40, 8)
# pre-pause figure, off scale: lines drawn at 42% and 80% of the height; reading heights, flat area or volume off it
for p in (1, 2, 3):
    v = 192 * (.80**p - .42**p); assert min(CH, key=lambda c: abs(c - v)) != ans, (p, v)
for p in (1, 2, 3): assert abs(135 * (.74**p - .26**p) - 35) > 10, p      # variant figure: 26% and 74%
# added by the checker
one_step = fill(F(1, 4), 192); assert all(abs(fill(F(k, 4), 192) / one_step - k**3) < .01 for k in range(1, 5))     # sol2: 1, 8, 27, 64 parts
one_step = fill(F(1, 3), 135); assert all(abs(fill(F(k, 3), 135) / one_step - k**3) < .01 for k in range(1, 4))     # variant: 1, 8, 27
said('variant-answer', 0, 3, 27)
print('OK: 57 mL; variant 35 mL')
