"""sqrt 2, cbrt 3, 4th root 5, 5th root 6, 6th root 7: the largest is c (C). Variant sqrt 3, cbrt 6, 4th root 10: cbrt 6."""
QUESTION = 'amc_practice_amc8_arithmetic_template:c1-198'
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


V = {}
for k, i, n in re.findall(r'(\w) = \\sqrt(?:\[(\d)\])?\{(\d+)\}', Q['prompt']): V[k] = ('root', int(i or 2), int(n))
assert len(V) == 5 and [re.sub(r'\W', '', c) for c in Q['choices']] == list('abcde')


def up(r, e):
    """the root r to the power e: (number of groups, whole number)"""
    assert e % r[1] == 0; g = e // r[1]; assert abs((r[2] ** (1 / r[1])) ** e / r[2] ** g - 1) < 1e-9; return g, r[2] ** g


big = lambda R: max(R, key=lambda r: r[2] ** (60 // r[1]))                     # exact: every index divides 60
truth = big(V.values()); a, b, c, d, e = (V[k] for k in 'abcde'); assert truth == c == V[re.sub(r'\W', '', Q['choices'][CI])]
assert up(a, 6) == (3, 8) and up(b, 6) == (2, 9) and up(b, 12) == (4, 81) and up(c, 12) == (3, 125) and up(c, 20) == (5, 3125) and up(d, 20) == (4, 1296)
assert up(e, 12) == (2, 49) and up(a, 12) == (6, 64) and 12 % d[1]
assert [r[1] for r in V.values()] == [2, 3, 4, 5, 6] and [r[2] for r in V.values()] == [2, 3, 5, 6, 7]
VAR = [('root', 2, 3), ('root', 3, 6), ('root', 4, 10)]; vans = big(VAR); assert vans == VAR[1]
assert [up(r, 12) for r in VAR] == [(6, 729), (4, 1296), (3, 1000)]
check({
    'intro': {0: [5, 5]},
    'question': {1: [5], 2: [a, b, c], 3: [d, e], 4: [5]},
    'asked': {0: [d, d[1], d[2]]},
    'sol1-ab': {0: [2], 1: [2], 2: [a[1], b[1], 6], 3: [6, 3, 2, (2, 3), 8], 4: [6, 2, 3, 3, (3, 2), 9], 5: [9, 8]},
    'sol1-bc': {0: [b[1], c[1], 12], 1: [12, 4, 3, (3, 4), 81], 2: [12, 3, 5, (5, 3), 125]},
    'sol1-de': {0: [c[1], d[1], 20], 1: [20, 5, 5, (5, 5), 3125], 2: [20, 4, 6, (6, 4), 1296], 3: [125], 4: [12, 2, 7, (7, 2), 49], 5: [5], 6: [truth]},
    'sol2': {0: [2, 3, 4, 6, 12], 1: [4], 2: [(2, 6), 64, 81, 125, 49], 3: [5, 12]},
    'traps': {0: [e, 49], 1: [a], 2: [64, 125], 3: [b], 4: [d, 1296, 3125]},
    'variant': {0: [3], 1: VAR},
    'variant-answer': {0: [2, 3, 4, 12, 3], 1: [VAR[0], (3, 6), 729], 2: [VAR[1], (6, 4), 1296, VAR[2], (10, 3), 1000], 3: [1296], 4: [vans]},
})
for i, k in ((0, 'e'), (1, 'a'), (3, 'b'), (4, 'd')): assert SC['traps'][i].startswith('Choice %s, %s,' % (k.upper(), spoken(V[k])))
assert max(V.values(), key=lambda r: r[2]) == e and min(V.values(), key=lambda r: r[1]) == a and big([a, b]) == b
heard(('sol1-de', 6, "That's choice C!"), ('sol1-ab', 2, 'the sixth power'), ('sol1-bc', 0, 'the twelfth power'), ('sol1-de', 0, 'the twentieth power'), ('sol1-de', 3, 'the twelfth power'),
      ('sol2', 1, 'the twelfth power'), ('sol2', 3, 'the twentieth power'), ('traps', 4, 'the twentieth power'), ('variant-answer', 0, 'the twelfth power'))
before(['asked', 'try1', 'sol1-ab', 'sol1-bc', 'sol1-de'], ('sol1-de', 6), r'choice|⁴√5')     # the answer is not singled out as the example
before(['variant-answer'], ('variant-answer', 4), 'largest number is ∛6')
print('OK', truth, 'variant', vans)
