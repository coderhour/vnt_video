"""2^300, 3^200, 10^100, 5^150, 6^120: the largest is d = 5^150 (D). Variant 2^70, 3^50, 5^30, 10^20: 3^50."""
QUESTION = 'amc_practice_amc8_arithmetic_template:c1-191'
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


truth = max(V, key=lambda k: val(V[k])); assert truth == 'd' == re.sub(r'\W', '', Q['choices'][CI]) and [re.sub(r'\W', '', c) for c in Q['choices']] == list('abcde')
a, b, c, d, e = (V[k] for k in 'abcde')
assert max(V, key=lambda k: V[k][1]) == 'a' and max(V, key=lambda k: V[k][0]) == 'c'
assert split(a, 100) == (3, 8) and split(b, 100) == (2, 9) and split(c, 100) == (1, 10) and max('abc', key=lambda k: val(V[k])) == 'c'
assert split(c, 50) == (2, 100) and split(d, 50) == (3, 125) and split(d, 30) == (5, 3125) and split(e, 30) == (4, 1296) and d[1] % 100 and e[1] % 100
G = {k: split(V[k], 10) for k in V}; B = 10 ** 9
assert G['c'] == (10, 10 * B) and G['a'][1] == 2 ** 30 == 8 ** 10 and G['b'][1] == 3 ** 20 == 9 ** 10 and max(G['a'][1], G['b'][1]) < 10 ** 10
assert G['e'][1] == 6 ** 12 == 1296 ** 3 < 2000 ** 3 == 8 * B and G['d'][1] == 5 ** 15 == 3125 ** 3 > 3000 ** 3 == 27 * B and max(G, key=lambda k: G[k][1]) == 'd'
assert val(b) > val(a) and val(b) < val(c) and e[0] > d[0]
VAR = [(2, 70), (3, 50), (5, 30), (10, 20)]; vans = max(VAR, key=val); assert vans == (3, 50)
assert [split(x, 10) for x in VAR] == [(7, 128), (5, 243), (3, 125), (2, 100)] and vans not in (VAR[0], VAR[-1])     # neither the biggest exponent nor the biggest base
check({
    'intro': {0: [5]},
    'question': {1: [5], 2: [a, b, c], 3: [d, e], 4: [5]},
    'sol1-first': {1: [100, 100], 2: [300, 100, 3], 3: [3, 8, (8, 100)], 4: [2, 9, (9, 100)], 5: [c, 10, 8, 9]},
    'sol1-second': {0: [c[1], d[1], 50, 50], 1: [2, 100, 3, 125], 2: [125, 100]},
    'sol1-final': {0: [d[1], e[1], 30, 30], 1: [5, 3125, 4, 1296], 2: [3125, 1296], 3: [V[truth]]},
    'sol2': {0: [5, 10, 10], 1: [(10, 10), 10], 2: [(2, 30), (8, 10), (3, 20), (9, 10), (10, 10)], 3: [(6, 12), (1296, 3), (2000, 3), 8],
             4: [(5, 15), (3125, 3), (3000, 3), 27]},
    'traps': {0: [a], 1: [b, 9, 8, 9, 10], 2: [c, 3], 3: [2, 100], 4: [e, 30, 1296, 3125]},
    'variant': {0: [4], 1: VAR},
    'variant-answer': {0: [4, 10, 10], 1: [7, 128, 5, 243], 2: [3, 125, 2, 100], 3: [243], 4: [vans]},
    'recap': {1: [2]},
})
for i, k in ((0, 'a'), (1, 'b'), (2, 'c'), (4, 'e')): assert SC['traps'][i].startswith('Choice %s, %s' % (k.upper(), spoken(V[k])))
heard(('sol1-final', 3, "That's choice D!"))
before(['asked', 'try1', 'sol1-first', 'sol1-second', 'sol1-final'], ('sol1-final', 3), r'5¹⁵⁰|choice')
before(['variant-answer'], ('variant-answer', 4), '3⁵⁰')
print('OK', truth, 'variant', vans)
