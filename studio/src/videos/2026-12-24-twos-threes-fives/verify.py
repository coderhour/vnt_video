"""a = 2^21, b = 3^14, c = 5^9: c < a < b (D). Variant 3^15 < 2^24 < 7^9."""
QUESTION = 'amc_practice_amc8_arithmetic_template:c1-197'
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


V = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r'(\w) = (\d+)\^\{(\d+)\}', Q['prompt'])}
val = lambda p: p[0] ** p[1]
rank = lambda key: ' < '.join(sorted(V, key=key))


def split(p, g):
    """p as g equal groups: (factors per group, value of a group)"""
    assert p[1] % g == 0; k = p[1] // g; v = p[0] ** k; assert v ** g == val(p); return k, v



orders = [re.sub(r"[^a-c<]", "", c).replace("<", " < ") for c in Q["choices"]]
truth = rank(lambda k: val(V[k])); L5 = "ABCDE"
by_base, by_exp = rank(lambda k: V[k][0]), rank(lambda k: V[k][1])
say = lambda o: ", ".join(o.upper().split(" < "))

assert orders[CI] == truth == 'c < a < b'
a, b, c = V['a'], V['b'], V['c']
assert split(a, 7) == (3, 8) and split(b, 7) == (2, 9) and split(c, 3) == (3, 125) and split(a, 3) == (7, 128) and c[1] % 7
M = 10 ** 6
assert M < 1024 ** 2 < 1.05 * M and 2 * M < val(a) == 2 * 1024 ** 2 == 2 * 2 ** 20 < 2.1 * M and 1.95 * M < val(c) == 125 * 15625 < 2 * M and 2187 > 2000 and val(b) == 2187 ** 2 > 4 * M
VAR = [(2, 24), (3, 15), (7, 9)]; vs = sorted(VAR, key=val); assert vs == [(3, 15), (2, 24), (7, 9)]
G = [split(x, 3) for x in VAR]; assert G == [(8, 256), (5, 243), (3, 343)]
assert vs != sorted(VAR) and vs != sorted(VAR, key=lambda x: x[1])            # neither shortcut works in the variant
es, bs = sorted(p[1] for p in V.values()), sorted(p[0] for p in V.values())
check({
    'question': {1: [a, b, c]},
    'asked': {0: [a[1], b[1], c[1]]},
    'sol1-sevens': {0: [a[1], b[1], 7], 1: [a[1], 7, 3, 8, (8, 7)], 2: [b[1], 7, 2, 9, (9, 7)], 3: [8, 9]},
    'sol1-threes': {0: [c[1], 7, c[1], a[1], 3], 1: [c[1], 3, 3, 125, (125, 3)], 2: [a[1], 3, 7, 128, (128, 3)], 3: [125, 128]},
    'sol2': {1: [(2, 10), 1024, 20, 1, 2, 2], 2: [125, 125 ** 2, 125, 2], 3: [(3, 7), 3 ** 7, 2000, 4], 4: [2, 2, 4]},
    'traps': {0: bs, 1: es, 3: [125, 128], 4: [3]},
    'variant': {0: [3], 1: VAR},
    'variant-answer': {0: [24, 15, 9, 3, 3], 1: [8, 256, 5, 243, 3, 343], 2: [243, 256, 256, 343], 3: vs},
    'recap': {1: [2]},
})
T = SC['traps']
for i, o in ((0, by_base), (1, by_exp), (3, 'a < c < b'), (4, 'b < c < a')):
    assert o != truth and T[i].startswith('Choice %s, %s,' % (L5[orders.index(o)], say(o))) and cap(T[i]).split(', ')[1] == o, T[i]
assert 'only the bases' in T[0] and 'only the exponents' in T[1]
assert truth.replace('c < a', 'a < c') == 'a < c < b'                          # choice B is the truth with the close pair swapped
heard(('question', 3, "Is it %s? Is it %s? Or %s?" % tuple(map(say, orders[:3]))), ('question', 4, "Or is it %s? Or %s?" % tuple(map(say, orders[3:]))),
      ('sol1-threes', 5, "It's %s. That's choice %s!" % (say(truth), L5[CI])), ('sol2', 4, say(truth)))
before(['asked', 'try1', 'sol1-sevens', 'sol1-threes'], ('sol1-threes', 5), r'c < a|choice')
before(['variant-answer'], ('variant-answer', 3), r'\d[⁰¹²³⁴⁵⁶⁷⁸⁹]')
print('OK', truth, 'variant', vs)
