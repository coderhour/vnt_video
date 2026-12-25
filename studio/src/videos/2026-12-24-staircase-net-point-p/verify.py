"""Folds the nets in 3D and reads off which corners meet. Everything the narration states is derived here."""

import json, re
BANKS = "/home/brad/code/vnt/priv/quiz_banks/"
def bank(name, qid):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "prompt" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    return next(walk(json.load(open(BANKS + name + ".json"))))
strip = lambda c: re.sub(r"\\[()]|\^\\circ", "", c)

from collections import defaultdict
q = bank("amc_practice_amc8_mock_test_template", "c2-619")

def fold(cells):
    """cells: list of (col,row), y down. Rolls the cube over the net. -> {net point: cube corner}, one entry per (cell, point)."""
    add = lambda *v: tuple(map(sum, zip(*v))); neg = lambda a: tuple(-x for x in a)
    # frame on a face: r = 3D direction of net-right, d = net-down, n = outward normal; face centre = n
    fr = {cells[0]: ((1, 0, 0), (0, 1, 0), (0, 0, 1))}; todo = [cells[0]]
    while todo:
        c = todo.pop(); r, d, n = fr[c]
        for dc, f in {(1, 0): (neg(n), d, r), (-1, 0): (n, d, neg(r)), (0, 1): (r, neg(n), d), (0, -1): (r, n, neg(d))}.items():
            m = (c[0] + dc[0], c[1] + dc[1])
            if m in cells and m not in fr: fr[m] = f; todo.append(m)
    assert len({f[2] for f in fr.values()}) == 6                # six different faces: a real cube net
    at, sq = {}, defaultdict(set)
    for (x, y), (r, d, n) in fr.items():
        for px, py in ((0, 0), (1, 0), (0, 1), (1, 1)):
            corner = add(n, r if px else neg(r), d if py else neg(d)); p = (x + px, y + py)
            assert at.setdefault(p, corner) == corner           # joined squares agree
            sq[p].add(cells.index((x, y)) + 1)
    return at, sq

net = [(0, 0), (1, 0), (1, 1), (2, 1), (2, 2), (3, 2)]          # squares 1..6
# the net and the labelled points really are the bank figure's
polys = [[tuple(map(float, p.split(","))) for p in s.split()] for s in re.findall(r'polygon points="([^"]+)"', q["figure"])]
unit = lambda x, y: (round((x - 22.2)/44), round((y - 28)/44))
assert [min(unit(*p) for p in poly) for poly in polys] == net
pts = {l: unit(float(x), float(y)) for x, y, l in re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*/><text[^>]*>(\w)<', q["figure"])}
assert pts == {"P": (0, 0), "A": (2, 0), "B": (4, 2), "C": (2, 3), "D": (3, 3), "E": (4, 3)}
at, sq = fold(net)
meets = [l for l in "ABCDE" if at[pts[l]] == at[pts["P"]]]
assert meets == ["D"] and q["choices"][q["correct_index"]] == "D"
assert len(at) == 14 and len(set(at.values())) == 8
teams = defaultdict(list)
for p, c in at.items(): teams[c].append(p)
for t in teams.values(): assert len(set().union(*(sq[p] for p in t))) == sum(len(sq[p]) for p in t) == 3   # three squares per corner
turns = sorted(p for p in at if len(sq[p]) == 3)
assert turns == [(1, 1), (2, 1), (2, 2), (3, 2)] and sq[1, 1] == {1, 2, 3} and sq[2, 1] == {2, 3, 4}
# zip: bottom edge of 1 = left edge of 3
assert at[0, 1] == at[1, 2]
BL = lambda k: (net[k-1][0], net[k-1][1] + 1); TR = lambda k: (net[k-1][0] + 1, net[k-1][1])
team = lambda p: sorted(teams[at[p]])
assert team((0, 1)) == sorted(BL(k) for k in (1, 3, 5)) and BL(5) == pts["C"]
assert team(pts["A"]) == sorted(TR(k) for k in (2, 4, 6)) and TR(2) == pts["A"] and TR(6) == pts["B"]
full = {at[p] for p in turns} | {at[0, 1], at[pts["A"]]}
assert len(full) == 6
assert sorted(p for p in at if at[p] not in full) == sorted([pts["P"], (1, 0), pts["D"], pts["E"]])
assert (len(sq[0, 0]), len(sq[pts["E"]]), sq[pts["D"]]) == (1, 1, {5, 6})
# jumps: far corners of any two joined squares are opposite cube corners
opp = lambda a, b: all(x == -y for x, y in zip(a, b))
def jumps(net, at):
    J = set()
    for x, y in net:
        for w, h in ((2, 1), (1, 2)):
            if (x + w - 1, y + h - 1) in net:
                for a, b in (((x, y), (x + w, y + h)), ((x + w, y), (x, y + h))):
                    assert opp(at[a], at[b]); J |= {(a, b), (b, a)}
    return J
J = jumps(net, at); assert ((0, 0), (2, 1)) in J and ((2, 1), (3, 3)) in J
dist = lambda a, b: sum(x != y for x, y in zip(at[a], at[b]))
assert dist((0, 0), pts["A"]) == 2 and at[pts["A"]] == at[pts["B"]] and at[pts["C"]] == at[0, 1] and dist((0, 0), (0, 1)) == 1
assert at[pts["E"]] == at[1, 0] and dist((0, 0), (1, 0)) == 1
# variant: two rows of three
net2 = [(0, 0), (1, 0), (2, 0), (2, 1), (3, 1), (4, 1)]
at2, sq2 = fold(net2); lab = dict(zip("JKLM", [(2, 2), (3, 2), (4, 2), (5, 2)]))
assert [l for l in lab if at2[lab[l]] == at2[0, 0]] == ["L"]
J2 = jumps(net2, at2); assert ((0, 0), (2, 1)) in J2 and ((2, 1), (4, 2)) in J2
assert net2[3] == (2, 1) and (net2[4][0] + 1, net2[4][1] + 1) == lab["L"]
print("OK: P meets D; variant: P meets L")
