"""Verify ant-box-long-crossing (amc_practice_amc8_geometry_template:c1-443): ant on the outside of a 15 x 5 x 3 box, corner to farthest corner.
Answer 17 (index 2). Variant 24 x 4 x 3 -> 25."""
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


CH, ci = bank('amc_practice_amc8_geometry_template:c1-443')
L, h, d = 15, 3, 5          # long edge, height, depth
VL, vh, vd = 24, 3, 4


def routes(a, b, c):
    """two-face routes: pair (x, y) side by side, z is the shared edge -> (x + y, z, diagonal squared)"""
    return {p: (sum(p), a + b + c - sum(p), sum(p) ** 2 + (a + b + c - sum(p)) ** 2) for p in itertools.combinations(sorted((a, b, c)), 2)}


def solve(a, b, c):
    R = routes(a, b, c); m = min(r[2] for r in R.values()); s = math.isqrt(m)
    assert s * s == m and s - 1e-9 <= geodesic((a, b, c)) < s + 0.03
    assert min(R, key=lambda p: R[p][2]) == tuple(sorted((a, b, c))[:2])      # the two shortest sides
    return R, s


R, ans = solve(L, d, h)
V, vans = solve(VL, vd, vh)
print(R, ans, V, vans)
assert ans == 17 == CH[ci] and vans == 25
assert spoken(SC['question'][-1]) == CH                          # choices read in the bank's order
assert sorted(spoken(SC['question'][1])[-3:]) == sorted((L, h, d))
assert sorted(spoken(SC['variant'][0])) == sorted((VL, vh, vd))
# six two-face routes = three shapes, each twice
A = [(ax, 0) for ax in range(3)]; B = [(ax, 1) for ax in range(3)]
assert len([1 for f in A for g in B if f[0] != g[0]]) == 6 == 2 * len(R)
# solution 1, line by line
lo, hi = sorted((h, d)); p = h + d
assert spoken(SC['sol1-unfold'][3]) == [2, h, d, p, L]
o = SC['sol1-others']
assert spoken(SC['sol1-pyth'][0]) == [p, L, p * p, L * L] and spoken(SC['sol1-pyth'][1])[0] == p * p + L * L == R[(lo, hi)][2]
assert spoken(o[0]) == [h, L, h + L, d]
e1, e2 = (h + L) ** 2 + d * d, (d + L) ** 2 + h * h
assert spoken(o[1]) == [h + L, d, (h + L) ** 2, d * d, e1] and spoken(o[2]) == [d, L, d + L, h, d + L, h, e2]
assert {e1, e2, ans ** 2} == {r[2] for r in R.values()} and max(e1, e2, ans ** 2) != ans ** 2
# solution 2
base = h * h + d * d + L * L; s2 = SC['sol2']
assert all(r[2] == base + 2 * q[0] * q[1] for q, r in R.items())
assert spoken(s2[0]) == [3, lo, hi, L] and spoken(s2[1]) == [lo, hi, L, base]
assert spoken(s2[3]) == [p, p, lo, lo, hi, hi, 2, lo, hi] and p * p == lo * lo + hi * hi + 2 * lo * hi
assert spoken(s2[4]) == [lo, hi, 2, lo * hi, 2 * lo * hi, base, 2 * lo * hi, ans ** 2]
assert spoken(s2[5]) == [lo, L, 2 * lo * L, hi, L, 2 * hi * L]
# traps: value -> how the script gets it, checked against the bank's choices
T = {23: ([23, 3, h, d, L], h + d + L), 18: ([18, L, h, d], L + h), 15: ([15, d, h], L), 16: ([16, base], math.floor(math.sqrt(base)))}
assert sorted(T) == sorted(set(CH) - {ans})
for v, (line_nums, value) in T.items():
    line = next(l for l in SC['traps'] if l.startswith('Choice ' + 'ABCDE'[CH.index(v)]))
    assert value == v and spoken(line) == line_nums, (line, spoken(line), line_nums)
tunnel = math.dist((0, 0, 0), (L, d, h)); assert abs(tunnel ** 2 - base) < 1e-9 and tunnel < ans
assert spoken(SC['traps'][4]) == [16, 16 ** 2, 16] and 16 < tunnel < 16.1 and spoken(o[6]) == [ans, ans, ans ** 2]
# variant
a = SC['variant-answer']; vlo, vhi = sorted((vh, vd)); vp = vlo + vhi
assert spoken(a[0]) == [2, vlo, vhi, vp, VL] and spoken(a[1]) == [vp, VL, vp, VL, vp ** 2, VL ** 2]
assert spoken(a[2]) == [vans ** 2] and spoken(a[3]) == [vans, vans, vans, vans ** 2]

# nothing says the answer before its reveal
W = "Seventeen. That's choice C!"
for l in ALL[ALL.index(SC['asked'][0]):ALL.index(W)]: assert ans not in spoken(l), l
for l in SC['variant'] + SC['try2'] + a[:3]: assert vans not in spoken(l), l

n = lambda *v: math.hypot(sum(x[0] for x in v), sum(x[1] for x in v))


def readings(Lv, Hv, Dv, l, h, d):
    """off-scale drawing: the straight start-to-far distance on screen, read with each labelled edge, sums of edges, and the front diagonal"""
    ab = n(Lv, Hv, Dv)
    return [ab / px * u for px, u in ((n(Lv), l), (n(Hv), h), (n(Dv), d), (n(Lv) + n(Hv), l + h), (n(Lv) + n(Dv), l + d),
            (n(Hv) + n(Dv), h + d), (n(Lv) + n(Hv) + n(Dv), l + h + d), (n(Lv, Hv), math.hypot(l, h)))]


r = readings(*((740, 0), (0, -160), (200, -80)), L, h, d); print([round(x, 1) for x in r])
assert all(min(CH, key=lambda c: abs(c - x)) != ans for x in r)
r = readings(*((680, 0), (0, -200), (160, -120)), VL, vh, vd); print([round(x, 1) for x in r])
assert all(abs(x - vans) > 0.4 for x in r)
print('crosses the shared long edge at', L * h / p, 'of', L, '| OK', ans, 'variant', vans)
