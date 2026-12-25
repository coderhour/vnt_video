"""Verify ant-cube-edge-four (amc_practice_amc8_geometry_template:c1-476): cube, edge 4, corner A to opposite corner G on the surface.
d^2 = 80 (index 2). Variant edge 5 -> 125."""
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


def geodesic(dims, step=0.5):
    """Brute force over the whole surface: Dijkstra through points on all 12 edges, straight inside each face (upper bound, very close)."""
    pts = set()
    for ax in range(3):
        o = [i for i in range(3) if i != ax]
        for u, v, k in itertools.product((0, dims[o[0]]), (0, dims[o[1]]), range(round(dims[ax] / step) + 1)):
            p = [0, 0, 0]; p[ax], p[o[0]], p[o[1]] = k * step, u, v
            pts.add(tuple(p))
    face = {}
    for p in pts:
        for ax in range(3):
            if p[ax] in (0, dims[ax]): face.setdefault((ax, p[ax]), []).append(p)
    s, t = (0, 0, 0), tuple(dims)
    dist, pq, done = {s: 0.0}, [(0.0, s)], set()
    while pq:
        d, u = heapq.heappop(pq)
        if u == t: return d
        if u in done: continue
        done.add(u)
        for ax in range(3):
            for v in face.get((ax, u[ax]), []) if u[ax] in (0, dims[ax]) else []:
                nd = d + math.dist(u, v)
                if nd < dist.get(v, 1e18): dist[v] = nd; heapq.heappush(pq, (nd, v))


CH, ci = bank('amc_practice_amc8_geometry_template:c1-476')
s, v = 4, 5


def dsq(e):
    g = geodesic((e, e, e), 0.125); q = e * e + (2 * e) ** 2
    assert math.sqrt(q) - 1e-9 <= g < math.sqrt(q) + 0.005
    return q


ans, vans = dsq(s), dsq(v)
assert ans == 80 == CH[ci] and vans == 125 and all(dsq(e) == 5 * e * e for e in (1, 2, 3))
# the two faces: none touches both A and G
assert not {(0, 0), (1, 0), (2, 0)} & {(0, 1), (1, 1), (2, 1)}
# "three or more faces only comes out longer": front -> right -> top, crossing the right/top edge before G (by symmetry the other three-face trips)
three = lambda k, m=200: min(math.hypot(s, p) + math.hypot(q, s - p) + (s - q) for p in (i * s / m for i in range(m + 1)) for q in (i * s / m for i in range(k)))
assert three(100) > three(150) > three(200) > math.sqrt(ans)
assert spoken(SC['question'][-1]) == CH
assert spoken(SC['sol1-unfold'][3]) == [2, s, s, s, 2 * s]
P = SC['sol1-pyth']; assert spoken(P[2]) == [s, 2 * s] and spoken(P[3]) == [s * s, 4 * s * s] and spoken(P[4]) == [ans]
# solution 2: crossing point = middle of the edge, each piece squared 20
cross = min((k / 1000 * s for k in range(1001)), key=lambda x: math.hypot(s, x) + math.hypot(s, s - x)); assert abs(cross - s / 2) < 1e-6
S2 = SC['sol2']; piece = (s // 2) ** 2 + s * s
assert spoken(S2[1]) == [2 * s, s] and spoken(S2[2]) == [s, s // 2] and spoken(S2[4]) == [s // 2, s]
assert spoken(S2[5]) == [s // 2, s, (s // 2) ** 2, s * s, piece, piece] and spoken(S2[7]) == [4, piece, ans] and 4 * piece == ans
# traps
T = {32: ([32, 16, 16], 2 * s * s), 48: ([48, 16, 16, 16], round(math.dist((0, 0, 0), (s, s, s)) ** 2)),
     128: ([128, 2 * s, 2 * s], 2 * (2 * s) ** 2), 144: ([144, 3, 3 * s], (3 * s) ** 2)}
assert sorted(T) == sorted(set(CH) - {ans})
for c, (nums, value) in T.items():
    line = next(l for l in SC['traps'] if l.startswith('Choice ' + 'ABCDE'[CH.index(c)]))
    assert value == c and spoken(line) == nums, (line, spoken(line))
# variant
a = SC['variant-answer']
assert spoken(a[0]) == [2, v, v, v, 2 * v] and spoken(a[1]) == [v, 2 * v, v * v, 4 * v * v] and spoken(a[2]) == [vans]
assert spoken(a[3]) == [ans, 5, s * s, vans, 5, v * v]
for l in ALL[ALL.index(SC['asked'][0]):ALL.index(P[4])]: assert ans not in spoken(l)
for l in SC['variant'] + a[:2]: assert vans not in spoken(l)

n = lambda *v: math.hypot(sum(x[0] for x in v), sum(x[1] for x in v))


def readings(Lv, Hv, Dv, e):
    """off-scale cube: screen distance A to G read with each edge and each face diagonal, squared"""
    ab, r2 = n(Lv, Hv, Dv), math.sqrt(2)
    return [(ab / px * u) ** 2 for px, u in ((n(Lv), e), (n(Hv), e), (n(Dv), e), (n(Lv, Hv), e * r2), (n(Lv, Dv), e * r2), (n(Hv, Dv), e * r2))]


r = readings((340, 0), (0, -340), (160, -120), s); print([round(x) for x in r])
assert all(min(CH, key=lambda c: abs(c - x)) != ans for x in r)
r = readings((320, 0), (0, -320), (180, -140), v); print([round(x) for x in r])
assert all(abs(x - vans) > 10 for x in r)
print('OK', ans, 'variant', vans)
