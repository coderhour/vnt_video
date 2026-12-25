"""amc_practice_amc8_mixed_template:c1-444: multiples of 7 below 1000 with digit sum 7 -> 6 (D). Variant: multiples of 8 below 500, digit sum 8 -> 5."""
import json, os
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
say = {s['id']: s['lines'] for s in N['scenes']}
ds = lambda n: sum(map(int, str(n)))
choices = [3, 4, 5, 6, 7]
hits = [n for n in range(1, 1000) if n % 7 == 0 and ds(n) == 7]
assert hits == [7, 70, 133, 322, 511, 700]
assert choices.index(len(hits)) == 3
assert len(range(7, 1000, 7)) == 142 > 100
assert 14 % 7 == 0 and ds(14) == 5
# Solution 1
assert all(n % 9 == ds(n) % 9 for n in range(1, 1000))
assert all((n - 7) % 63 == 0 for n in hits)
jumps = list(range(7, 1000, 63))
assert jumps == [7, 70, 133, 196, 259, 322, 385, 448, 511, 574, 637, 700, 763, 826, 889, 952]
assert jumps[-1] + 63 == 1015 > 1000
assert ds(196) == ds(259) == 16
assert all(ds(n) > 7 for n in jumps if n not in hits)
assert [n for n in jumps if n > 700] == [763, 826, 889, 952]
# Solution 2: h + 2t is a multiple of 7, at most 14
assert 98 % 7 == 0 and 100 - 98 == 2 and 10 - 7 == 3
g = {}
for h in range(10):
    for t in range(10):
        for o in range(10):
            if h + t + o == 7:
                assert h + 2 * t <= 14
                assert ((2 * h + 3 * t + o) % 7 == 0) == ((100 * h + 10 * t + o) % 7 == 0) == ((h + 2 * t) % 7 == 0)
                if (h + 2 * t) % 7 == 0: g.setdefault(h + 2 * t, []).append((t, 100 * h + 10 * t + o))
assert g[0] == [(0, 7)] and g[14] == [(7, 70)]
assert sorted(g[7]) == [(0, 700), (1, 511), (2, 322), (3, 133)] and set(g) == {0, 7, 14}
assert max(h + 2 * t for h in range(8) for t in range(8 - h)) == 2 * 7 and 2 * 4 > 7
# Traps
assert len([n for n in hits if n <= 511]) == 5
assert len([n for n in hits if n >= 100]) == 4
assert len([n for n in hits if '0' not in str(n) and n != 7]) == 3
assert 1015 % 7 == 0 and ds(1015) == 7 and len(hits) + 1 == 7
# Variant
v = [n for n in range(1, 500) if n % 8 == 0 and ds(n) == 8]
vj = list(range(8, 500, 72))
assert vj == [8, 80, 152, 224, 296, 368, 440] and v == [8, 80, 152, 224, 440] and len(v) == 5
assert ds(296) == ds(368) == 17 and 440 + 72 > 500
# reveals
assert say['sol1-list'][-1].startswith('Six numbers') and say['variant-answer'][-1] == 'Five numbers!'
# the numbers SPOKEN in the lists, read back from the captions, against the computed ones
import re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../.claude/skills/math-explainer/scripts'))
import tts
def heard(sc, i):
    t = say[sc][i]
    return [int(x) for x in re.findall(r'\d+', N['captions'].get(t) or tts.caption(t, True))]
L = [heard('sol1-list', i) for i in range(5)]
assert [x for x in L[0] + L[1] + L[2] + L[3] + L[4] if x in jumps] == [7, 70, 133, 7, 196, 259, 322, 385, 448, 511, 574, 637, 700, 763, 826, 889, 952, 7]
assert sorted({x for l in L for x in l} - {16}) == jumps
assert [x for x in heard('sol2', 7) if x > 9] == [n for _, n in sorted(g[7])]
assert sorted({x for i in (1, 2) for x in heard('variant-answer', i)} - {17, 500}) == vj
print('ok: 6 (D), variant 5')
