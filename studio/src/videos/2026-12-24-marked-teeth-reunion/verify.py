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
SPLIT = False; ATTR = 'n'
def teeth(tag): return 1
# motion: replay the gear count of every scene frame by frame from Composition.tsx; at most 1/5 tooth a frame (eased peaks too), so the rims never strobe
import math
_D = os.path.dirname(os.path.abspath(__file__))
WD = json.load(open(_D + '/words.json')); SRC = open(_D + '/Composition.tsx').read()
TL = {s['id']: s for s in json.load(open(_D + '/../../../public/' + os.path.basename(_D) + '/timeline.json'))['scenes']}


def toks(sid, i): return [(p, f) for x, f in WD[f'{sid}:{i}'] for p in (x.split('-') if SPLIT else [x])]
def word(sid, i, x, nth=0, off=0): return TL[sid]['lines'][i]['from'] + [f for a, f in toks(sid, i) if a == x][nth] + off
def line_end(sid, i): l = TL[sid]['lines'][i]; return l['from'] + min(l['frames'] - 4, toks(sid, i)[-1][1] + 14)


def rp(f, xs, ys, ez=False):
    xs = list(xs)
    for i in range(1, len(xs)): xs[i] = max(xs[i], xs[i - 1] + 1)
    if f <= xs[0]: return ys[0]
    for x, y, a, b in zip(xs, xs[1:], ys, ys[1:]):
        if f <= y:
            p = (f - x) / (y - x)
            if ez: p = 2 * p * p if p < .5 else 1 - 2 * (1 - p) ** 2
            return a + (b - a) * p
    return ys[-1]


def ease(f, start, dur=15):                                    # lib/anim.ts: bezier(0.33, 0, 0.2, 1)
    x = min(1, max(0, (f - start) / dur)); lo, hi = 0, 1
    for _ in range(40):
        t = (lo + hi) / 2
        if 3 * (1 - t) ** 2 * t * .33 + 3 * (1 - t) * t * t * .2 + t ** 3 < x: lo = t
        else: hi = t
    return 3 * (1 - lo) * lo * lo + lo ** 3


class Scene(dict):
    """Names of one scene component, looked up in its own `const` lines."""
    def __init__(self, sid, body):
        self.cuts = set(); self.defs = {}
        for st in re.findall(r'const (\w+ = .*?);', body):
            for d in re.split(r', (?=\w+ = )', st): k, e = d.split(' = ', 1); self.defs[k] = e
        self.base = dict(true=True, rp=rp, ease=ease, roll=self.roll, scene=sid, at=lambda s, i: TL[s]['lines'][i]['from'], lineEnd=line_end,
                         w=lambda i, x, nth=0, off=0: word(sid, i, x, nth, off), wd=word, wf=word)
    def roll(self, f, xs):
        n = 0
        for s, e, a, b in xs:
            assert int(a) == a and int(b) == b                 # a skip jumps whole teeth: the rims look the same
            self.cuts.add(math.ceil(s))
            if f >= s: n = rp(f, [s, e], [a, b])
        return n
    def __missing__(self, k):
        if k in self.base: return self.base[k]
        self[k] = v = self.val(self.defs[k]); return v
    def val(self, e): return eval(e.replace('useCurrentFrame()', 'f').replace('scene.frames', 'frames'), {}, self)
    def at(self, e, f): self.clear(); self['f'] = f; self['frames'] = TL[self['scene']]['frames']; return self.val(e)


IDS = {c: i for i, c in re.findall(r"^  '?([\w-]+)'?: (\w+),$", SRC, re.M)}
N = {}                                                         # (scene, expression) -> teeth passed at every frame
for comp, body in re.findall(r"^const (\w+): SceneComponent = (.*?)^(?:\};|\);)", SRC, re.S | re.M):
    sid = IDS[comp]; sc = Scene(sid, body)
    for tag in re.findall(r'<Gears [^\n]*', body):
        e = re.search(r' %s=\{([^}]*)\}' % ATTR, tag)[1]
        N[sid, e] = ns = [sc.at(e, f) * teeth(tag) for f in range(TL[sid]['frames'])]
        peak = max([abs(q - p) for f, (p, q) in enumerate(zip(ns, ns[1:]), 1) if f not in sc.cuts] or [0])
        if os.environ.get('PEAK'): print(sid, e, round(peak, 3))
        else: assert peak <= 0.2 + 1e-9, (sid, e, peak)
assert len(N) >= SRC.count('<Gears ') - 1 and {k[0] for k in N} >= {'intro', 'variant-answer', 'recap'}
# the marks are home when the voice says so: whole turns of B (and of A only at a meeting)
def home(sid, e, f, n, both): assert abs(N[sid, e][f] - n) < 1e-9 and n % (24 if sid == 'variant-answer' else 28) == 0 and (n % (15 if sid == 'variant-answer' else 16) == 0) == both, (sid, f, n)
for k, x in enumerate(('twenty-eight', 'fifty-six', 'eighty-four'), 1): home('sol1-multiple', 'n', word('sol1-multiple', 0, x) + 36, 28 * k, False)
home('sol1-multiple', 'n', word('sol1-multiple', 1, 'yes'), 112, True)
home('sol1-time', 'n', word('sol1-time', 2, 'eighty'), 112, True); assert F(112) / F('1.4') == 80 and F(28 * 3, 60) == F('1.4')      # clock: teeth / 1.4 a second
home('sol2', 'n1', word('sol2', 0, 'gear', 1), 28, False)
for i, x, k, nth, val in ((4, 'two', 2, 0, 'half'), (4, 'three', 3, 1, 'fourth'), (5, 'four', 4, 0, 'seven')): home('sol2', 'n2', word('sol2', i, val), 28 * k, k == 4)
home('traps', 'n', word('traps', 1, 'half'), 56, False); home('traps', 'n', TL['traps']['lines'][3]['from'], 7 * 16, True)
home('variant-answer', 'n', word('variant-answer', 3, 'fifty'), 120, True); assert F(120) / F('2.4') == 50 and F(24 * 6, 60) == F('2.4')
print('OK: 80 s; variant 50 s')
