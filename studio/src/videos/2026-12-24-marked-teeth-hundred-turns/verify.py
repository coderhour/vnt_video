"""c1-361: gears 18 and 42, marked teeth touching; touches again in 100 small turns. Every spoken number is derived."""
import json, os
from math import lcm, gcd
from itertools import count
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = {s['id']: s['lines'] for s in json.load(open(HERE + '/narration.json'))['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def say(scene, line, *parts):
    """The spoken line (1-based) contains every part, in order; the parts are built from computed numbers."""
    t = TEXT[scene][line - 1].lower(); i = 0
    for p in parts:
        p = (w(p) if isinstance(p, int) else p).lower()
        j = t.find(p, i); assert j >= 0, (scene, line, p, t); i = j + len(p)
CHOICES = [7, 14, 15, 18, 42]; INDEX = 1
def touches(a, b, turns):
    return sum(t % a == 0 and t % b == 0 for t in range(1, a * turns + 1))     # tooth by tooth, start excluded
a, b, n = 18, 42, 100
L = lcm(a, b); ans = touches(a, b, n); total = a * n
assert ans == 14 == CHOICES[INDEX]
say('question', 2, a, b); say('question', 4, n); say('question', 5, *CHOICES)
assert [k * b for k in range(1, 4)] == [42, 84, L] and 42 % a and 84 % a
say('sol1-repeat', 2, a, b); say('sol1-repeat', 3, a, b); say('sol1-repeat', 4, b, 2 * b, a); say('sol1-repeat', 5, L, L // a, a, L)
left = total - 10 * L; g = left // L; rest = left - g * L
assert 10 + g == ans and 0 < rest < L
say('sol1-total', 1, n, a, total); say('sol1-total', 2, L, 10, 10 * L); say('sol1-total', 3, left, g, g * L)
say('sol1-total', 4, rest); say('sol1-total', 5, ans)
p, q = L // a, L // b; assert (p, q) == (7, 3) and a == 6 * q and b == 6 * p
say('sol2', 2, a, b, a, q, b, p); say('sol2', 3, p, q, p * q); assert p * a == q * b == p * q * 6 and gcd(p, q) == 1
say('sol2', 4, q, p); say('sol2', 5, p, n, p, n // p, n % p); say('sol2', 6, n % p, ans)
assert -(-n // p) == 15 == ans + 1; say('traps', 1, ans + 1, n % p); say('traps', 2, ans + 1); say('traps', 3, p)
big = total // b; assert big == 42 and big - ans > big / 2; say('traps', 4, big, big)
say('traps', 6, a, a, a * p, n); assert a * p > n
a, b, n = 24, 30, 48; v = touches(a, b, n); L = lcm(a, b); p, q = L // a, L // b
assert v == 9 and a == 6 * q and b == 6 * p
say('variant', 1, a, b); say('variant', 2, n); say('variant-answer', 1, a, q, b, p); say('variant-answer', 2, p, q, L)
assert gcd(p, q) == 1; say('variant-answer', 3, q, p, p); say('variant-answer', 4, 'fives', n); say('variant-answer', 5, v); say('variant-answer', 6, v, p * v, n - p * v)
import re
SPLIT = True; ATTR = 'a'
def teeth(tag): return 24 if 'VARS' in tag else 18             # a = turns of the small gear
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
# the marks are home when the voice says so (teeth passed = 18 or 24 times the small turns)
def home(sid, f, n): assert abs(N[sid, 'a'][f] - n) < 1e-9, (sid, f, N[sid, 'a'][f])
home('sol1-repeat', word('sol1-repeat', 1, 'eighteen'), 18); home('sol1-repeat', line_end('sol1-repeat', 1), 42)
home('sol1-repeat', word('sol1-repeat', 4, 'meet'), lcm(18, 42)); home('variant-answer', word('variant-answer', 1, 'teeth'), lcm(24, 30))
assert N['question', '0.14 * (1 - ease(f, 0, 40))'][word('question', 2, 'marked')] == 0
print('OK', ans, v)
