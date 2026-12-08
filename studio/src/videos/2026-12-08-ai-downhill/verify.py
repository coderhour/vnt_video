"""Every number in narration.json / on screen for ep 6 "Walking Downhill Blindfolded" (math-ai, gradient descent).
Run: python3 studio/src/videos/2026-12-08-ai-downhill/verify.py"""
from fractions import Fraction as F

# 1. Toy data: a new bean plant, day 1 -> 3 cm, day 2 -> 6 cm. Rule: guess = w x day (w = the one dial, "weight").
DATA = [(1, 3), (2, 6)]


def guesses(w):
    return [w * d for d, _ in DATA]


def errs(w):
    return [abs(w * d - h) for d, h in DATA]  # how far off (a distance, never negative)


def E(w):
    """Total squared error: square each error, then add (ep 5: 'many AIs square each error first')."""
    return sum(e * e for e in errs(w))


# E(w) = (w - 3)^2 + (2w - 6)^2 = 5 (w - 3)^2 for every w (checked on a grid of tenths and on integers)
assert all(E(F(k, 10)) == 5 * (F(k, 10) - 3) ** 2 for k in range(-100, 200))

# 2. Scoring w = 0 (score scene): guesses 0 and 0; errors 3 and 6; squares 9 and 36; total 45.
assert guesses(0) == [0, 0] and errs(0) == [3, 6] and [e * e for e in errs(0)] == [9, 36] and E(0) == 45

# 3. The valley, w = 0..8 (reveal scene; the dial goes from 0 to 8, it can't go below 0).
VALLEY = {w: E(w) for w in range(0, 9)}
print('valley', VALLEY)
assert [VALLEY[w] for w in range(9)] == [45, 20, 5, 0, 5, 20, 45, 80, 125]
assert min(VALLEY.values()) == 0 and [w for w, v in VALLEY.items() if v == 0] == [3]
# w = 3 fits perfectly: 3 x 1 = 3, 3 x 2 = 6
assert guesses(3) == [3, 6] and errs(3) == [0, 0]


def walk(start, step, lo=0, err=E, hi=None, limit=1000):
    """The blindfold rule: peek one step each way (inside the dial), measure; if a side is lower than where you
    stand, step to the lowest; if neither is lower, stop. Returns the list of positions."""
    path = [start]
    w = start
    for _ in range(limit):
        sides = [x for x in (w - step, w + step) if x >= lo and (hi is None or x <= hi)]
        best = min(sides, key=err)
        assert sum(err(x) == err(best) for x in sides) == 1 or err(best) >= err(w), 'tie between two lower sides'
        if err(best) < err(w):
            w = best
            path.append(w)
        else:
            return path
    raise AssertionError('no stop')


# 4. Walk with steps of 1 from w = 0 (walk scene).
# At 0: only right (the dial starts at 0): w = 1 guesses 1 and 2, errors 2 and 4, squares 4 and 16, total 20 < 45.
assert guesses(1) == [1, 2] and errs(1) == [2, 4] and [e * e for e in errs(1)] == [4, 16] and E(1) == 20 < E(0)
# At 1: left 0 -> 45 (uphill), right 2 -> 5 (lower): step right.
assert E(0) == 45 > E(1) and E(2) == 5 < E(1)
# At 2: left 1 -> 20, right 3 -> 0: step right.
assert E(1) == 20 and E(3) == 0 < E(2)
# TRY-IT 1 (at 3, peek right): w = 4 -> guesses 4 and 8, errors 1 and 2, squares 1 and 4, total 5.
assert guesses(4) == [4, 8] and errs(4) == [1, 2] and [e * e for e in errs(4)] == [1, 4] and E(4) == 5
# At 3: left 2 -> 5, right 4 -> 5: neither lower than 0: stop at 3.
assert E(2) == E(4) == 5 > E(3) == 0
assert walk(0, 1) == [0, 1, 2, 3]

# 5. The slope = change in error for one step to the right (slope scene).
SLOPES = {w: E(w + 1) - E(w) for w in range(0, 4)}
print('slopes (one step right)', SLOPES)
assert SLOPES == {0: -25, 1: -15, 2: -5, 3: 5}
assert 20 - 45 == -25 and 5 - 20 == -15 and 0 - 5 == -5 and 5 - 0 == 5
assert abs(SLOPES[0]) > abs(SLOPES[1]) > abs(SLOPES[2])  # "steep far away, gentle near the bottom"

# 6. TRY-IT 2: steps of 4 from w = 0. At 0: right 4 -> 5 < 45: jump. At 4: left 0 -> 45, right 8 -> 125: both
# higher than 5: stop at 4. Never reaches 3.
assert E(4) == 5 < E(0) == 45 and E(8) == 125 > 5
assert guesses(8) == [8, 16] and errs(8) == [5, 10] and 25 + 100 == 125
assert walk(0, 4) == [0, 4]
# no tie anywhere on this walk
assert E(0) != E(8)

# 7. Tiny steps of one tenth from 0: reaches exactly 3, after 30 steps. Steps of 1: 3 steps.
tiny = walk(F(0), F(1, 10))
assert tiny[-1] == 3 and len(tiny) - 1 == 30
assert len(walk(0, 1)) - 1 == 3

# 8. Where it breaks: a made-up valley with two dips (w = 0..6), walked with steps of 1 from 0.
TWO = [16, 9, 7, 10, 4, 1, 5]
two = walk(0, 1, err=lambda w: TWO[w], hi=6)
print('two-dip walk', two, [TWO[w] for w in two])
assert two == [0, 1, 2] and [TWO[w] for w in two] == [16, 9, 7]
assert TWO[1] == 9 and TWO[3] == 10 and min(TWO[1], TWO[3]) > TWO[2]      # stuck: 9 left, 10 right, both above 7
assert min(TWO) == 1 and TWO.index(1) == 5                                # the deeper dip: error 1 at w = 5
dips = [w for w in range(1, 6) if TWO[w] < TWO[w - 1] and TWO[w] < TWO[w + 1]]
assert dips == [2, 5]                                                     # exactly two dips

# 9. Scale facts [GPT3] Brown et al. 2020, arXiv 2005.14165: 175 billion parameters (sec. 1), GPT-3 175B learning
# rate 0.6 x 10^-4 (Table 2.1), trained on a total of 300 billion tokens (Table 2.1 caption).
assert F(6, 10) * F(1, 10 ** 4) == F(6, 100_000)                          # 0.6 x 10^-4 = 0.00006
assert f"{0.6e-4:.5f}" == "0.00006"
assert 175_000_000_000 > 1_000_000_000 and 300_000_000_000 > 1_000_000_000

# 10. End challenge: error = (gap between w and 5) squared; start 0, step size 3, same blindfold rule (no floor needed:
# every peek below 0 is higher anyway). Path 0 -> 3 -> 6, stop at 6 (error 1). Not the bottom (5).
C = lambda w: (w - 5) ** 2
assert [C(w) for w in (0, 3, 6, 9)] == [25, 4, 1, 16]
assert walk(0, 3, lo=-100, err=C) == [0, 3, 6]
assert C(-3) == 64 > C(0)                                                 # left of 0 is uphill anyway
assert C(3) == 4 > C(6) == 1 and C(9) == 16 > 1                           # at 6: both sides higher: stop
ans = walk(0, 3, lo=-100, err=C)[-1]
choices = [1, 3, 5, 6, 9]
# slips: 1 = the error at the stop, not w; 3 = stops after one step; 5 = the bottom (steps of 3 never land on it);
# 9 = steps uphill (ignores "only if smaller")
assert C(ans) == 1 and 5 % 3 != 0 and walk(0, 3, lo=-100, err=C)[1] == 3 and ans + 3 == 9 and min(range(10), key=C) == 5
assert [c for c in choices if c == ans] == [6] and len(set(choices)) == 5
print('all checks pass')
