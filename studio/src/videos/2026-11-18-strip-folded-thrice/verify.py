"""Verify 2026-11-18-strip-folded-thrice (amc_practice_amc8_geometry_template:c1-962).

Physical model: a strip [0, 2^n] (original top side = "top"). Each fold lifts the right half of the
current stack up and over onto the left half: a point at position x > L/2 goes to L - x and its
layer turns upside down. Because the right half swings UPWARD, every layer at the fold line bends
with its CURRENT top surface on the inside. Opened flat with the original top up:
  layer face up (original top inside)      -> valley -> crease points DOWN
  layer upside down (original bottom inside) -> hill -> crease points UP
"""
from fractions import Fraction as F

CHOICES = [3, 4, 5, 6, 7]
CORRECT_INDEX = 1


def fold(n):
    """Return the crease pattern left->right ('D'/'U') and per-fold (down, up, layers) after n folds."""
    N = 2 ** n
    pts = [F(k, 1) for k in range(N + 1)]          # sample every unit point of the strip
    state = {t: (t, False) for t in pts}           # t -> (position, upside_down)
    creases, per_fold = {}, []
    L = F(N)
    for _ in range(n):
        mid = L / 2
        d = u = 0
        new = {}
        for t, (x, flip) in state.items():
            if x == mid:
                creases[t] = 'U' if flip else 'D'
                d += not flip
                u += flip
            if x > mid:
                new[t] = (L - x, not flip)
            else:
                new[t] = (x, flip)
        layers = d + u                         # one crease per layer at the fold line
        per_fold.append((d, u, layers))
        state = new
        L = mid
    pattern = ''.join(creases[t] for t in sorted(creases))
    return pattern, per_fold


def flipback(s):
    """The old pattern turned upside down and read backwards."""
    return ''.join('U' if c == 'D' else 'D' for c in reversed(s))


# --- the question: three folds ---
p1, _ = fold(1)
p2, _ = fold(2)
p3, per3 = fold(3)
assert p1 == 'D'
assert p2 == 'DDU', p2                        # sol1: two folds -> down, down, up
assert p3 == 'DDUDDUU', p3                    # sol1: all seven
assert len(p3) == 7 == 1 + 2 + 4
ans = p3.count('D')
assert ans == 4 and CHOICES[CORRECT_INDEX] == ans
print('pattern 1..3 folds:', p1, p2, p3, '-> down =', ans)

# Solution 1: left half = two-fold pattern, middle D, right half = flipped & backwards
assert p3[:3] == p2 and p3[3] == 'D' and p3[4:] == flipback(p2) == 'DUU'
assert p2.count('D') + 1 + flipback(p2).count('D') == 2 + 1 + 1 == 4

# Recap rule: pattern(n+1) = pattern(n) + D + flipback(pattern(n)), checked up to 8 folds
for n in range(1, 8):
    assert fold(n + 1)[0] == fold(n)[0] + 'D' + flipback(fold(n)[0]), n

# Solution 2: layers per fold, exactly half face up from fold 2 on
assert per3 == [(1, 0, 1), (1, 1, 2), (2, 2, 4)], per3
assert sum(d for d, _, _ in per3) == 1 + 1 + 2 == 4
for n in range(2, 9):
    for k, (d, u, layers) in enumerate(fold(n)[1]):
        assert layers == 2 ** k
        if k >= 1:
            assert d == u == layers // 2
print('sol2 per-fold (down, up, layers):', per3)

# Traps
ups = p3.count('U')
assert ups == 3 == CHOICES[0]                                   # A: counting ups
upside = ''.join('U' if c == 'D' else 'D' for c in reversed(p3))   # opened with the other side up
assert upside.count('D') == 3
copy_no_flip = p2 + 'D' + p2                                    # C: copy D D U without flipping
assert copy_no_flip == 'DDUDDDU' and copy_no_flip.count('D') == 5 == CHOICES[2]
assert p2.count('D') + 4 == 6 == CHOICES[3]                     # D: two folds right, all 4 new down
assert 1 + 2 + 4 == 7 == CHOICES[4]                             # E: all seven down
print('traps: A', ups, ' C', copy_no_flip.count('D'), ' D', 6, ' E', 7)

# Variant: four folds, how many point down?
p4, per4 = fold(4)
assert per4[3][2] == 8 and per4[3][0] == 4                     # 8 layers, 4 face up
v = p4.count('D')
assert v == 8 == 4 + 4
assert p4 == p3 + 'D' + flipback(p3)
assert p3.count('D') + 1 + flipback(p3).count('D') == 4 + 1 + 3 == 8
print('variant (4 folds):', p4, '-> down =', v, ', up =', p4.count('U'))
print('ALL OK')
