"""a = 2^100, b = 10^30, c = 3^60: c < b < a (E). Variant 7^20 < 2^60 < 3^40."""
QUESTION = 'amc_practice_amc8_arithmetic_template:c1-173'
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

assert orders[CI] == truth == 'c < b < a'
a, b, c = V['a'], V['b'], V['c']
assert split(c, b[1]) == (2, 9) and split(a, 10) == (10, 1024) and split(b, 10) == (3, 1000) and split(c, 10) == (6, 729)
VAR = [(2, 60), (3, 40), (7, 20)]; vs = sorted(VAR, key=val); assert vs == [(7, 20), (2, 60), (3, 40)]
G = [split(x, 20) for x in VAR]; assert G == [(3, 8), (2, 9), (1, 7)]
assert vs != sorted(VAR) and vs != sorted(VAR, key=lambda x: x[1])            # neither shortcut works in the variant
es, bs = sorted(p[1] for p in V.values()), sorted(p[0] for p in V.values())
check({
    'intro': {0: [a[1], b[1], c[1]]},
    'asked': {0: [a, a[1]]},
    'sol1-pairs': {0: [b[1], c[1]], 1: [c[1], b[1], c[1], c[0], b[1]], 2: [3, 3, 9, b[1], 9, (9, b[1])], 3: [9, b[0]]},
    'sol1-tens': {0: [10, 2 ** 10], 1: [a[1], a[1] // 10, 10, (1024, 10)], 2: [3, 10 ** 3, b[1], b[1] // 3, (1000, 10)], 3: [1024, 1000]},
    'sol2': {1: [a[1], b[1], c[1], 10, 10], 2: [10, 1024, 3, 1000], 3: [6, 3 ** 6], 4: [729, 1000, 1000, 1024], 5: [10]},
    'traps': {0: bs, 1: es, 3: [(2, 10), 1000], 4: [(9, 30), (10, 30)]},
    'variant-answer': {0: [60, 40, 20, 20, 20], 1: [3, 8, 2, 9], 2: [7], 3: [7, 8, 8, 9]},
    'recap': {1: [10, 1000], 2: [10]},
})
# captions in words (superscript glyphs were unreadable): check the spoken powers instead
heard(('question', 1, 'A is %s, B is %s, and C is %s.' % tuple(map(spoken, (a, b, c)))), ('sol2', 3, 'Three to the sixth is ' + W(3 ** 6)),
      ('variant', 1, 'They are %s, %s, and %s.' % tuple(map(spoken, VAR))), ('variant-answer', 4, ', '.join(map(spoken, vs)).capitalize()))
# traps: letter and order as spoken
T = SC['traps']
for i, o in ((0, by_base), (1, by_exp), (3, 'c < a < b'), (4, 'b < a < c')):
    assert o != truth and T[i].startswith('Choice %s, %s,' % (L5[orders.index(o)], say(o))) and cap(T[i]).split(', ')[1] == o, T[i]
assert 'only the bases' in T[0] and 'only the exponents' in T[1]
heard(('question', 3, "Is it %s? Is it %s? Or %s?" % tuple(map(say, orders[:3]))), ('question', 4, "Or is it %s? Or %s?" % tuple(map(say, orders[3:]))),
      ('sol1-tens', 5, "It's %s. That's choice %s!" % (say(truth), L5[CI])), ('sol2', 4, say(truth)))
before(['asked', 'try1', 'sol1-pairs', 'sol1-tens'], ('sol1-tens', 5), r'c < b|choice')
before(['variant-answer'], ('variant-answer', 4), '[⁰]')
print('OK', truth, 'variant', vs)
