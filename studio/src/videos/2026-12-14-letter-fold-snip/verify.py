"""verify.py for 2026-12-14-letter-fold-snip (amc_practice_amc8_geometry_template:c1-933).

A strip [0, L] is folded (1-D model: the strip's width is untouched by folds that halve/third its LENGTH,
and a cut "across" the strip goes edge to edge, so on the open strip each crossing is a full cut mark).
We compose the fold maps exactly (Fractions), then find every point of the open strip that lands on the cut.
"""
from fractions import Fraction as F

def letter(a, b):
    """Fold packet [a,b] into three equal parts like a letter (both end thirds folded onto the middle)."""
    t = (b - a) / 3
    lo, hi = a + t, a + 2 * t
    def f(y):
        if y > hi: return 2 * hi - y
        if y < lo: return 2 * lo - y
        return y
    return f, (lo, hi), [lo, hi]          # creases (in packet coords) at lo, hi

def half(a, b):
    m = (a + b) / 2
    def f(y):
        return 2 * m - y if y > m else y
    return f, (a, m), [m]

def simulate(folds, L=F(360), cut_frac=F(3, 10)):
    """Return (sorted cut marks on the open strip, sorted creases, layers)."""
    a, b = F(0), L
    maps, crease_lists = [], []
    for fold in folds:
        f, (a2, b2), cr = fold(a, b)
        maps.append(f); crease_lists.append(cr)
        a, b = a2, b2
    def full(x, k=len(maps)):
        for f in maps[:k]:
            x = f(x)
        return x
    c = a + (b - a) * cut_frac                       # the cut, not on a crease
    # brute force: every point of a fine exact grid on [0, L]; a mark is a grid step straddling the cut
    N = 36000
    xs = [L * i / N for i in range(N + 1)]
    vals = [full(x) for x in xs]
    marks = [xs[i] for i in range(N) if (vals[i] - c) * (vals[i + 1] - c) < 0 or vals[i] == c]
    # creases: points of the open strip that map onto a fold line made at step k
    creases = []
    for k, cr in enumerate(crease_lists):
        for p in cr:
            v = [full(x, k) for x in xs]
            creases += [xs[i] for i in range(N) if v[i] == p]
    # layers = how many open-strip points sit over one generic packet point
    g = a + (b - a) * F(1, 7)
    layers = sum(1 for i in range(N) if (vals[i] - g) * (vals[i + 1] - g) < 0 or vals[i] == g)
    return sorted(marks), sorted(set(creases)), layers

# ---- main question ------------------------------------------------------------------------------
L = F(360)
marks, creases, layers = simulate([letter, half], L)
pieces = len(marks) + 1
assert layers == 6 == 3 * 2, layers                     # "three times two, six" layers
assert len(marks) == 6                                    # six cut marks on the open strip
assert pieces == 7                                        # SEVEN pieces
for cf in [F(1, 10), F(1, 3), F(1, 2), F(9, 10), F(17, 23)]:   # any cut position (off a crease) gives 7
    m, _, _ = simulate([letter, half], L, cf)
    assert len(m) + 1 == 7

choices = [5, 6, 7, 8, 12]
correct_index = 2
assert choices[correct_index] == pieces

# creases: letter fold 2, half fold 3 (through three layers) -> 5, splitting the strip into 6 equal parts
assert len(creases) == 5 == 2 + 3, creases
assert creases == [L * k / 6 for k in range(1, 6)]
# each sixth holds exactly one cut mark
for k in range(6):
    assert sum(1 for x in marks if L * k / 6 < x < L * (k + 1) / 6) == 1
# between neighbouring marks exactly one crease -> each middle piece holds one crease
for x0, x1 in zip(marks, marks[1:]):
    assert sum(1 for c in creases if x0 < c < x1) == 1
assert len(marks) - 1 == 5 and 5 + 2 == 7               # five middle pieces + two end pieces
assert marks[0] > 0 and marks[-1] < L                     # two (non-empty) end pieces

# traps, as spoken
assert 2 + 3 == 5 == choices[0]                           # A: count the creases
assert len(marks) == 6 == choices[1]                      # B: count the cut marks, forget +1
assert 6 + 2 == 8 == choices[3]                           # D: one piece per layer, plus two ends
assert 6 * 2 == 12 == choices[4]                          # E: every layer falls into two pieces

# other reading (half fold along the width): only 3 cut positions -> 4 pieces, not a choice
assert 3 + 1 == 4 and 4 not in choices

# ---- variant: letter fold, then letter fold again ---------------------------------------------
vm, vc, vl = simulate([letter, letter], F(900))
assert vl == 9 == 3 * 3
assert len(vm) == 9 and len(vm) + 1 == 10                # TEN pieces
assert len(vc) == 8 == 2 + 6                              # creases: two, then six more
assert (len(vm) - 1) == 8 and 8 + 2 == 10                 # eight middle pieces + two ends

# thumb / pre-pause figure: nothing drawn with sixths before the pause (would show 5 creases)
print("main:", pieces, "marks", [str(m) for m in marks], "creases", [str(c) for c in creases])
print("variant:", len(vm) + 1, "creases", len(vc))
print("verify: all OK")
