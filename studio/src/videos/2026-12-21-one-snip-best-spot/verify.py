"""verify.py for 2026-12-21-one-snip-best-spot (amc_practice_amc8_geometry_template:c1-955).

A square sheet is folded in half, then in half again, into a smaller square (4 layers). One straight cut.
Greatest number of pieces after unfolding? Choices 2, 3, 4, 5, 8; correct_index 3 -> 5.

Model: sheet [0,2]x[0,2]. Fold 1 along x = 1 (right half onto left), fold 2 along y = 1. Folded square [0,1]^2:
  sides x=1 and y=1 are FOLDS, sides x=0 and y=0 are OPEN edges, corner K=(0,0) holds the 4 sheet corners,
  corner C=(1,1) is the sheet's center.
A sheet point maps to the folded point by reflecting across each fold in order; a cut line L in the folded
square cuts the sheet wherever the folded image lies on L. Pieces = connected regions of the sheet where the
sign of L(folded image) is constant (raster with label propagation, numpy only).
"""
import json, random
import numpy as np

def fold(v, folds):
    for p in folds:
        v = np.where(v > p, 2 * p - v, v)
    return v

def pieces(W, H, fx, fy, p, q, N=80, sizes=False):
    """Sheet W x H, folds fx (vertical lines, in order) / fy; cut = line through folded points p, q."""
    xs = (np.arange(int(N * W)) + 0.5) / N
    ys = (np.arange(int(N * H)) + 0.5) / N
    X, Y = np.meshgrid(xs, ys)
    u, v = fold(X, fx), fold(Y, fy)
    (x1, y1), (x2, y2) = p, q
    d = ((x2 - x1) * (v - y1) - (y2 - y1) * (u - x1)) / np.hypot(x2 - x1, y2 - y1)
    # pixels within 1.5 px of the cut are the cut itself (so pieces that only touch at a point stay apart)
    s = np.where(np.abs(d) < 1.5 / N, -1, (d > 0).astype(int))
    lab = np.arange(s.size).reshape(s.shape)
    lab = np.where(s < 0, -1, lab)
    while True:
        old = lab.copy()
        for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)):
            nb = np.roll(lab, sh, axis=ax); ns = np.roll(s, sh, axis=ax)
            ok = (ns == s) & (s >= 0)
            if ax == 0:
                if sh == 1: ok[0, :] = False
                else: ok[-1, :] = False
            else:
                if sh == 1: ok[:, 0] = False
                else: ok[:, -1] = False
            lab = np.where(ok, np.minimum(lab, nb), lab)
        if np.array_equal(lab, old):
            break
    if sizes:
        _, cnt = np.unique(lab[lab >= 0], return_counts=True)
        return sorted((c / N**2 for c in cnt), reverse=True)   # piece areas in unit squares
    return len(np.unique(lab[lab >= 0]))

MAIN = dict(W=2, H=2, fx=[1], fy=[1])
def main(p, q, N=80): return pieces(MAIN['W'], MAIN['H'], MAIN['fx'], MAIN['fy'], p, q, N)

# --- bank ---
bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) and 'questions' in bank else bank
qq = next(x for x in qs if x.get('id') == 'c1-955')
choices = [2, 3, 4, 5, 8]
assert [int(c.strip('\\() ')) for c in qq['choices']] == choices
ANSWER = choices[qq['correct_index']]
assert ANSWER == 5

# --- each kind of cut, as spoken in sol1-cases (folded square [0,1]^2) ---
cases = {
    'open x=0 -> fold x=1 (across)':        ((0, 0.3), (1, 0.4), 3),
    'open y=0 -> fold y=1 (across, turned)': ((0.3, 0), (0.4, 1), 3),
    'fold x=1 -> fold y=1 (center corner)':  ((1, 0.7), (0.7, 1), 2),
    'open x=0 -> fold y=1 (neighbor fold)':  ((0, 0.7), (0.3, 1), 3),
    'open y=0 -> fold x=1 (neighbor fold)':  ((0.7, 0), (1, 0.3), 3),
    'open x=0 -> open y=0 (corner K)':       ((0, 0.3), (0.3, 0), 5),
    # corner cases
    'through C to open side x=0':            ((1, 1), (0, 0.4), 4),
    'through C to open side y=0':            ((1, 1), (0.4, 0), 4),
    'diagonal C-K':                          ((1, 1), (0, 0), 4),
    'mixed corners (0,1)-(1,0)':             ((0, 1), (1, 0), 5),
    'through K to fold x=1':                 ((0, 0), (1, 0.4), 3),
    'through K to fold y=1':                 ((0, 0), (0.4, 1), 3),
    'through (0,1) to open y=0':             ((0, 1), (0.5, 0), 5),
    'through (0,1) to fold x=1':             ((0, 1), (1, 0.5), 3),
    'parallel to a side, y=0.5':             ((0, 0.5), (1, 0.5), 3),
}
for name, (p, q, want) in cases.items():
    got = main(p, q)
    assert got == want, (name, got, want)
print('cut kinds OK:', {k: v[2] for k, v in cases.items()})

# --- random sweep: endpoints on the boundary, at least 0.08 from corners ---
def bpt(t):
    side, f = divmod(t, 1.0)
    f = 0.08 + 0.84 * f
    return [(f, 0), (1, f), (1 - f, 1), (0, 1 - f)][int(side) % 4]
random.seed(955)
seen = set()
for _ in range(150):
    a, b = random.uniform(0, 4), random.uniform(0, 4)
    if int(a) == int(b): continue
    n = main(bpt(a), bpt(b), N=50)
    if n >= 5: n = main(bpt(a), bpt(b), N=120)
    seen.add(n)
seen |= {v[2] for v in cases.values()}
print('counts seen:', sorted(seen))
assert max(seen) == ANSWER == 5
assert seen == {2, 3, 4, 5}       # 8 never happens

# --- the brief's exact cuts (brief.md "Cuts") and what each unfolded sheet shows ---
def areas(p, q): return pieces(2, 2, [1], [1], p, q, 100, sizes=True)
brief = {1: ((0, 0.35), (1, 0.35)), 2: ((0.35, 0), (0.35, 1)), 3: ((1, 0.7), (0.7, 1)), 4: ((0, 0.7), (0.3, 1)),
         5: ((0.7, 0), (1, 0.3)), 6: ((0, 0.35), (0.35, 0)), 7: ((1, 1), (0, 0.4))}
A = {k: areas(*v) for k, v in brief.items()}
assert [len(A[k]) for k in range(1, 8)] == [3, 3, 2, 3, 3, 5, 4], A
assert len([a for a in A[6] if a < 0.1]) == 4           # cut 6: four small corner bits + one big piece
assert len([a for a in A[4] if a < 0.1]) == 2           # cut 4: two notches + the rest
assert len([a for a in A[3] if a < 0.2]) == 1           # cut 3: one diamond hole + the frame
print('brief cuts:', {k: [round(a, 3) for a in v] for k, v in A.items()})

# --- numbers spoken ---
layers = 2 * 2
assert layers == 4                                   # "Two folds make four layers"
assert layers * 2 == 8                               # trap E: four layers times two pieces each (bank note)
corner_bits = 4; assert corner_bits == 4             # trap C: only the four corner bits (bank note)
assert corner_bits + 1 == ANSWER                     # four corner bits plus the big middle piece
assert cases['fold x=1 -> fold y=1 (center corner)'][2] == 2   # trap A as spoken: snip the center corner -> 2
assert cases['open x=0 -> fold x=1 (across)'][2] == 3          # trap B as spoken: cut straight across -> 3
assert cases['through C to open side x=0'][2] == 2 + 2 == 4    # sol2: through the center corner, two plus two
# sol2 rule: pieces = 1 (center part, touches both folds) + 4 / 2**(folds the other part touches)
assert 1 + 4 // 2**0 == 5 and 1 + 4 // 2**1 == 3 and 1 + 4 // 2**2 == 2

# --- figure: no lengths are given or drawn, so nothing can act as a ruler (off-scale rule: n/a) ---

# --- rejected variant (kept as a check): three folds (x=2, y=2, x=1). Its max is NOT the corner snip's 7: the cut along
# the folded rectangle's diagonal, through two corners, gives 8 (pieces meeting at single points). Too subtle -> not used.
assert pieces(4, 4, [2, 1], [2], (0, 0.4), (0.4, 0), 60) == 7
assert pieces(4, 4, [2, 1], [2], (1, 0), (0, 2), 60) == 8

# --- variant: fold the square in half ONCE (x = 1) -> 1 x 2 rectangle, 2 layers; one cut; greatest number of pieces? ---
def var(p, q, N=60): return pieces(2, 2, [1], [], p, q, N)
# folded rectangle [0,1] x [0,2]: side u=1 is the fold; u=0, v=0, v=2 are open edges
vcases = {
    'bottom open -> top open, misses fold':  ((0.3, 0), (0.6, 2), 3),
    'snip open corner (0,0)':                ((0, 0.4), (0.4, 0), 3),
    'sliver along the open side':            ((0, 1.8), (0.2, 0), 3),
    'diagonal through fold corner (1,2)':    ((0, 0), (1, 2), 3),
    'diagonal (1,0)-(0,2)':                  ((1, 0), (0, 2), 3),
    'straight across (hits the fold)':       ((0, 1), (1, 1), 2),
    'snip the fold corner (1,0)':            ((0.6, 0), (1, 0.4), 2),
    'open side -> fold':                     ((0, 0.5), (1, 1.5), 2),
}
for name, (p, q, want) in vcases.items():
    got = var(p, q); assert got == want, (name, got, want)
vseen = {v[2] for v in vcases.values()}
def bpt2(t):
    side, f = divmod(t, 1.0)
    f = 0.06 + 0.88 * f
    return [(f, 0), (1, 2 * f), (1 - f, 2), (0, 2 - 2 * f)][int(side) % 4]
for _ in range(120):
    a, b = random.uniform(0, 4), random.uniform(0, 4)
    if int(a) == int(b): continue
    n = var(bpt2(a), bpt2(b), N=30)
    if n >= 3: n = var(bpt2(a), bpt2(b), N=90)
    vseen.add(n)
print('variant counts seen:', sorted(vseen))
v_areas = pieces(2, 2, [1], [], (0.3, 0), (0.6, 2), 100, sizes=True)   # the brief's shown variant cut
assert len(v_areas) == 3 and v_areas[0] > v_areas[1]  # two edge strips + the middle piece
VANSWER = 3
assert max(vseen) == VANSWER
# spoken: one fold side, three open sides; part away from the fold: two layers apart = 2; fold part = 1; 2 + 1
assert 2 ** 1 == 2 and 2 + 1 == VANSWER
# "a cut that CROSSES the fold leaves just two" (both parts run along the fold). A cut ending exactly at a fold corner
# does not cross it (diagonal through (1,2) gives 3), hence "crosses".
for k in ('straight across (hits the fold)', 'snip the fold corner (1,0)', 'open side -> fold'):
    assert vcases[k][2] == 2
assert var((0, 0.2), (1, 1.7)) == 2 and var((0.5, 0), (1, 1)) == 2
print('ALL OK: answer', ANSWER, '(choice D), variant', VANSWER)
