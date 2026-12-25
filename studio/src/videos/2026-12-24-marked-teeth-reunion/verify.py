"""c1-370: gears 16 and 28 teeth, marks touching, B makes 3 turns a minute. Seconds until the marks touch again? 80.
Stepped tooth by tooth. Variant: 15 and 24 teeth, 6 turns a minute."""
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


CH = [20, 40, 80, 140, 160]; CORRECT = 2


def meets(a, b, rpm, k=2):
    out, i, j, t = [], 0, 0, 0
    while len(out) < k:                                        # one tooth of each gear passes the meeting spot
        i, j, t = (i + 1) % a, (j + 1) % b, t + 1
        if i == j == 0: out.append((t, F(t, b) * F(60, rpm)))
    return out


(t1, s1), (t2, s2) = meets(16, 28, 3)
assert s1 == CH[CORRECT] == 80 and s2 == CH[4]
turn = F(60, 3); B, A = F(t1, 28), F(t1, 16); assert (t1, B, A, turn) == (112, 4, 7, 20)
said('question', 1, 16, 28); said('question', 3, 3); said('question', 5, *CH)
no = [28 * k for k in range(1, 9) if 28 * k < t1]; assert all(x % 16 for x in no)
said('sol1-teeth', 2, 16, 28); said('sol1-multiple', 0, *no); said('sol1-multiple', 1, t1, A, 16); said('sol1-multiple', 2, B, 28)
said('sol1-time', 0, 3, 60, turn); said('sol1-time', 1, B); said('sol1-time', 2, s1)
after = [F(28 * k, 16) for k in range(1, 5)]; assert after == [F(7, 4), F(7, 2), F(21, 4), 7]
said('sol2', 2, 28, 28 - 16); said('sol2', 3, 12, 16, F(12, 16), '1¾'); said('sol2', 4, '3½', '5¼'); said('sol2', 5, 4, 7); said('sol2', 6, 4, 20, 80)
# traps
assert turn == CH[0] and 1 - after[0] % 1 == F(1, 4); said('traps', 0, 20)
assert 2 * turn == CH[1] and after[1] % 1 == F(1, 2); said('traps', 1, 40, 2)
assert A * turn == CH[3]; said('traps', 2, 140, 7, 20); assert s1 / A < turn; said('traps', 4, 160)
# variant
(t1, s1), _ = meets(15, 24, 6); assert (t1, s1, F(t1, 24), F(60, 6)) == (120, 50, 5, 10)
lst = [24 * k for k in range(1, 6)]; assert lst[-1] == t1 and all(x % 15 for x in lst[:-1])
said('variant', 0, 15, 24); said('variant', 1, 6); said('variant-answer', 0, *lst); said('variant-answer', 1, t1, 15, 5); said('variant-answer', 2, 6, 60, 10); said('variant-answer', 3, s1)
# added by the checker
assert s2 == CH[4] == 2 * CH[CORRECT]                          # trap E: exactly the second meeting
assert all((28 * k) % 16 for k in (1, 2, 3)) and 28 * 4 == 7 * 16 == 112
assert min(n for n in range(1, 1000) if n % 15 == 0 and n % 24 == 0) == 120
print('OK: 80 s; variant 50 s')
