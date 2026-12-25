"""A(2,3), B(10,9), C on the x-axis, AC + CB smallest: x = 4 (B). Variant (1,4), (8,10): x = 3."""
QUESTION = 'amc_practice_amc8_geometry_template:c1-872'
import json, math, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts')); import tts

BANK, QID = json.load(open('/home/brad/code/vnt/priv/quiz_banks/%s.json' % QUESTION.split(':')[0])), QUESTION.split(':')[1]


def find(o):
    if isinstance(o, dict):
        if o.get('id') == QID: return o
        o = list(o.values())
    for v in o if isinstance(o, list) else []:
        r = find(v)
        if r: return r


Q = find(BANK); CI = Q['correct_index']
N = json.load(open(HERE / 'narration.json'))
SC = {s['id']: s['lines'] for s in N['scenes']}
cap = lambda l: N['captions'].get(l) or tts.caption(l, True)
LOW = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789'); S = '⁰¹²³⁴⁵⁶⁷⁸⁹'


def nums(l):
    """every number a caption shows, in order: 12 -> 12, 2³⁰ -> (2, 30), ∛6 -> ('root', 3, 6)"""
    out = []
    for k, r, sign, n, e in re.findall(r'([%s]?)([√∛]?)(−?)(\d{1,3}(?:,\d{3})+|\d+)([%s]*)' % (S, S), re.sub(r'AMC 8', '', cap(l))):
        n = int(n.replace(',', '')) * (-1 if sign else 1)
        out.append(('root', 3 if r == '∛' else int(k.translate(LOW) or 2), n) if r else (n, int(e.translate(LOW))) if e else n)
    return out


U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
IR = dict(one='first', two='second', three='third', five='fifth', eight='eighth', nine='ninth', twelve='twelfth')


def W(n):
    if n < 0: return 'negative ' + W(-n)
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    k, w = (100, 'hundred') if n < 1000 else (1000, 'thousand')
    return W(n // k) + ' ' + w + (' ' + W(n % k) if n % k else '')


def O(n):
    h, s, l = W(n).rpartition('-'); return h + s + (IR.get(l) or (l[:-1] + 'ieth' if l.endswith('y') else l + 'th'))


def spoken(x):
    """the words the voice must say for a number shown in the caption"""
    if isinstance(x, int): return W(x)
    if x[0] == 'root': return 'the %s root of %s' % ({2: 'square', 3: 'cube'}.get(x[1]) or O(x[1]), W(x[2]))
    return W(x[0]) + {2: ' squared', 3: ' cubed'}.get(x[1], ' to the ' + (O(x[1]) if x[1] < 100 else 'power ' + W(x[1])))


def check(expected):
    """expected: scene -> {line index: numbers computed from the data}. Every line that shows a number must be listed."""
    for s, L in SC.items():
        for i, l in enumerate(L):
            want = expected.get(s, {}).get(i, []); assert nums(l) == want, (s, i, cap(l), nums(l), want)
            at = 0
            for x in want:
                if (s, i) == ('intro', 0): break      # the intro may say "a hundred"
                at = l.lower().find(spoken(x), at); assert at >= 0, (s, i, l, spoken(x)); at += len(spoken(x))


def heard(*pairs):
    """the spoken words behind the captions, where a caption is written by hand"""
    for s, i, frag in pairs: assert frag in SC[s][i], (s, i, SC[s][i])


def before(scenes, stop, bad):
    """no line before the reveal (scene, line) matches `bad`"""
    for s in scenes:
        for i, l in enumerate(SC[s]):
            if (s, i) == stop: return
            assert not re.search(bad, cap(l)), (s, i, cap(l))
    assert False, stop


from fractions import Fraction as F
CH = [int(re.search(r'\d+', c).group()) for c in Q['choices']]
(ax, ay), (bx, by) = [(int(x), int(y)) for x, y in re.findall(r'\((\d+), (\d+)\)', Q['prompt'])]
p, q, r, s = 1, 4, 8, 10                                            # variant
tot = lambda x, a, b, c, d: math.hypot(x - a, b) + math.hypot(c - x, d)


def solve(a, b, c, d):
    x = a + F((c - a) * b, b + d)                                   # where the line from (a, -b) to (c, d) meets the axis
    t = tot(float(x), a, b, c, d); assert abs(t - math.hypot(c - a, b + d)) < 1e-9
    assert all(tot(k / 1000, a, b, c, d) > t for k in range(-20000, 30001) if F(k, 1000) != x)
    assert x.denominator == 1; return int(x)


ans, vans = solve(ax, ay, bx, by), solve(p, q, r, s)
assert ans == 4 == CH[CI] and vans == 3
w, h = bx - ax, ay + by; k = math.gcd(w, h); assert (h // k, w // k) == (3, 2) and h // k == ay     # 3 up for 2 across, one step reaches the axis
assert by % ay == 0; m = by // ay; part = w // (m + 1); assert w % (m + 1) == 0 and ax + part == ans
vw, vh = r - p, q + s; assert vh == 2 * vw and q // 2 == vans - p == 2
# traps: 2 under A, 10 under B, 6 the midpoint (best only for equal heights), 5 a bent mirror path
assert sorted([ax, bx, F(ax + bx, 2), 5, ans]) == sorted(CH)
assert all(solve(ax, z, bx, z) == F(ax + bx, 2) for z in range(1, 20)) and solve(ax, ay, bx, by) < F(ax + bx, 2)
assert F(ay, 5 - ax) != F(by, bx - 5)
assert all(tot(c, ax, ay, bx, by) > tot(ans, ax, ay, bx, by) for c in CH if c != ans)
assert tot(ax, ax, ay, bx, by) - ay > math.hypot(ans - bx, by) and tot(bx, ax, ay, bx, by) - by > math.hypot(ans - ax, ay)
check({
    'question': {1: [ax, ay, bx, by], 3: CH},
    'sol1-mirror': {1: [ay, ay], 2: [ax, -ay]},
    'sol1-line': {1: [ax, bx, w], 2: [ay, by, h], 3: [h, w, h // k, w // k], 4: [ay, w // k], 5: [ax, w // k], 6: [ans]},
    'sol2': {2: [2, ay, by], 3: [by, m, ay, m], 4: [m, m + 1, w, part], 5: [ax, part, ans]},
    'traps': {0: [ax], 1: [bx], 2: [(ax + bx) // 2, ax, bx], 4: [5], 5: [ay, 5 - ax, by, bx - 5]},
    'variant': {0: [p, q, r, s]},
    'variant-answer': {0: [p, -q], 1: [vw, q, s, vh], 2: [vh, vw, 2, 1], 3: [q, vans - p], 4: [p, vans - p], 5: [vans]},
})
for c in CH:
    if c != ans: assert any(l.startswith('Choice %s, %s,' % ('ABCDE'[CH.index(c)], W(c))) for l in SC['traps']), c
heard(('sol1-line', 6, 'choice ' + 'ABCDE'[CI]))
before(['intro', 'question', 'asked', 'try1', 'sol1-mirror', 'sol1-line'], ('sol1-line', 6), r'(?<!2, )\b4\b(?!, 5)')
before(['variant', 'variant-answer'], ('variant-answer', 5), r'\b3\b')


# off-scale drawings (px, axis origin at x = 400): no labelled length used as a ruler gives the answer, even with the mirror trick
def readings(xa, xb, ha, hb, a, b):
    c = xa + (xb - xa) * ha / (ha + hb); S_ = [(xa - 400) / a, (xb - 400) / b, (xb - xa) / (b - a)]
    return [v for u in S_ for v in ((c - 400) / u, a + (c - xa) / u, b - (xb - c) / u)]


R = readings(620, 1480, 280, 440, ax, bx); print([round(v, 1) for v in R])
assert all(min(CH, key=lambda c: abs(c - v)) != ans for v in R)
R = readings(520, 1360, 300, 400, p, r); print([round(v, 1) for v in R]); assert all(abs(v - vans) >= .9 for v in R)
# the flip needs both ends on the same side of the axis, as the recap says
assert min(ay, by, q, s) > 0 and 'both ends on one side' in SC['recap'][0]
print('OK', ans, 'variant', vans)
