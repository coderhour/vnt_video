"""Verify two-houses-one-river (amc_practice_amc8_geometry_template:c1-479): A 3 km, B 5 km from the river (same side), feet 6 km apart.
Shortest A -> river -> B = 10 (index 1). Variant 7, 8, 20 -> 25."""
import heapq, itertools, json, math, pathlib, re
HERE = pathlib.Path(__file__).parent
BANK = '/home/brad/code/vnt/priv/quiz_banks/'


def find(o, i):
    if isinstance(o, dict):
        if o.get('id') == i: return o
        o = list(o.values())
    for v in o if isinstance(o, list) else []:
        r = find(v, i)
        if r: return r


def bank(qid):
    b, i = qid.split(':')
    q = find(json.load(open(BANK + b + '.json')), i)
    return [int(re.search(r'\d+', c).group()) for c in q['choices']], q['correct_index']


N = json.load(open(HERE / 'narration.json'))
SC = {s['id']: s['lines'] for s in N['scenes']}
ALL = [l for s in N['scenes'] for l in s['lines']]
U = {w: k for k, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
TENS = {w: 10 * k for k, w in enumerate('x x twenty thirty forty fifty sixty seventy eighty ninety'.split()) if k > 1}


def spoken(text):
    """numbers said in a line, in order ('one' alone is skipped: mostly a pronoun)"""
    out, cur, last = [], None, 0
    for t in re.findall(r"[a-z]+|[.,:?]", text.lower().replace('-', ' ')):
        if t in U and (cur is None or last > 10 and (last != 100 or cur % 100 == 0) and U[t] < (100 if last == 100 else 10)): cur = (cur or 0) + U[t]; last = 1
        elif t in U: out.append(cur); cur = U[t]; last = 1
        elif t in TENS and last == 100: cur += TENS[t]; last = TENS[t]
        elif t in TENS:
            if cur is not None: out.append(cur)
            cur = TENS[t]; last = TENS[t]
        elif t == 'hundred': cur *= 100; last = 100
        elif cur is not None: out.append(cur); cur, last = None, 0
    if cur is not None: out.append(cur)
    return [x for x in out if x != 1]


from fractions import Fraction as F
CH, ci = bank('amc_practice_amc8_geometry_template:c1-479')
a, b, g = 3, 5, 6
va, vb, vg = 7, 8, 20
walk = lambda x, a, b, g: math.hypot(x, a) + math.hypot(g - x, b)


def solve(a, b, g):
    m = min(walk(k * g / 200000, a, b, g) for k in range(-20000, 220001))      # every stop on the river, also past both ends
    s = math.isqrt(g * g + (a + b) ** 2); assert s * s == g * g + (a + b) ** 2 and abs(m - s) < 1e-6
    return s


ans, vans = solve(a, b, g), solve(va, vb, vg)
assert ans == 10 == CH[ci] and vans == 25
Q = SC['question']; assert spoken(Q[1])[-1] == a and spoken(Q[2]) == [b] and spoken(Q[3]) == [g] and spoken(Q[5]) == CH
M = SC['sol1-line']
assert spoken(SC['sol1-mirror'][1]) == [b] and spoken(M[2]) == [g, a, b, a + b]
assert spoken(M[3]) == [g, a + b, g * g, (a + b) ** 2, ans ** 2] and spoken(M[5]) == [ans]
# solution 2: the best stop, equal angles, 3-4-5 pieces
x = F(g * a, a + b); assert abs(walk(float(x), a, b, g) - ans) < 1e-12 and F(a) / x == F(b) / (g - x) == F(4, 3) == F(a + b, g)
l1, l2 = F(5, 4) * a, F(5, 4) * b
assert l1 ** 2 == x ** 2 + a * a and l2 ** 2 == (g - x) ** 2 + b * b and l1 + l2 == ans and (l1, l2, l1 + l2) == (F(15, 4), F(25, 4), F(40, 4))
S2 = SC['sol2']
assert spoken(S2[2]) == [2, a, b] and spoken(S2[3]) == [a + b, g, 4, 3, 3, 4, 5] and spoken(S2[5]) == [15, 4, 25, 4] and spoken(S2[6]) == [40, 4, 10]
# traps
T = {8: ([8, a, b, g], a + b), 11: ([11, g, b, a], g + b), 14: ([14, a, g, b], a + g + b), 12: ([12], round(walk(g, a, b, g)))}
assert sorted(T) == sorted(set(CH) - {ans})
for c, (nums, value) in T.items():
    line = next(l for l in SC['traps'] if l.startswith('Choice ' + 'ABCDE'[CH.index(c)]))
    assert value == c and spoken(line) == nums, (line, spoken(line))
under = next(l for l in SC['traps'] if l.startswith('Six squared'))
assert spoken(under) == [g, a, g * g + a * a, 7, b, 12] and 6.7 < math.sqrt(45) < 7 and 11.7 < walk(g, a, b, g) < 12
# variant
A = SC['variant-answer']
assert spoken(SC['variant'][0]) == [va, vb] and spoken(SC['variant'][1]) == [vg]
assert spoken(A[0]) == [vg, va, vb, va + vb] and spoken(A[1]) == [va + vb, vg, (va + vb) ** 2, vg ** 2, vans ** 2] and spoken(A[3]) == [vans]
assert (va + vb, vg, vans) == (3 * 5, 4 * 5, 5 * 5)
for l in ALL[ALL.index(SC['asked'][0]):ALL.index(M[5])]: assert ans not in spoken(l)
for l in SC['variant'] + A[:3]: assert vans not in spoken(l)


def readings(ua, ub, ug, a, b, g):
    """off-scale drawing (px per km for the heights and for the gap): the shortest drawn walk read with every label and every sum of labels"""
    w = math.hypot(g * ug, a * ua + b * ub)
    seg = [(a * ua, a), (b * ub, b), (g * ug, g)]
    return [w / sum(p for p, _ in c) * sum(u for _, u in c) for k in (1, 2, 3) for c in itertools.combinations(seg, k)]


r = readings(88, 88, 40, a, b, g); print([round(x, 1) for x in r]); assert all(min(CH, key=lambda c: abs(c - x)) != ans for x in r)
r = readings(40, 40, 15, va, vb, vg); print([round(x, 1) for x in r]); assert all(abs(x - vans) > 1 for x in r)
print('OK', ans, 'variant', vans, 'stop', x)
