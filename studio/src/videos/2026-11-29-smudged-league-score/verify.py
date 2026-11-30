"""Verify 2026-11-29-smudged-league-score (amc_practice_amc8_counting_template:c1-357).
Four teams, round robin, win 3 / tie 1-1 / loss 0. Three teams have 7, 5, 4. Fourth?"""
import itertools, json

CHOICES = [0, 1, 2, 3, 4]
CORRECT_INDEX = 0
GAMES = list(itertools.combinations(range(4), 2))
assert len(GAMES) == 6 == 4 * 3 // 2          # "four times three is twelve ... six games"


def seasons():
    """every season: (points, wins, ties, losses, outcome list); o=0 first wins, 1 second wins, 2 tie"""
    for out in itertools.product(range(3), repeat=6):
        p = [0] * 4; w = [0] * 4; t = [0] * 4; l = [0] * 4
        for (a, b), o in zip(GAMES, out):
            if o == 2:
                p[a] += 1; p[b] += 1; t[a] += 1; t[b] += 1
            else:
                win, lose = (a, b) if o == 0 else (b, a)
                p[win] += 3; w[win] += 1; l[lose] += 1
        yield p, w, t, l, out


def fourth_scores(known):
    known = sorted(known)
    res = set()
    for p, *_ in seasons():
        for i in range(4):
            if sorted(p[j] for j in range(4) if j != i) == known:
                res.add(p[i])
    return res


# ---- main answer
main = fourth_scores([7, 5, 4])
assert main == {0}, main
assert CHOICES[CORRECT_INDEX] == 0

# ---- records: every way to score each total in 3 games (W, T, L)
def records(pts):
    return [(w, t, 3 - w - t) for w in range(4) for t in range(4 - w) if 3 * w + t == pts]
assert records(7) == [(2, 1, 0)]
assert records(5) == [(1, 2, 0)]
assert records(4) == [(1, 1, 1)]
assert records(2) == [(0, 2, 1)]
# spoken bounds
assert 3 + 1 + 1 == 5 < 7            # at most one win -> best 3+1+1 = 5
assert 3 + 3 == 6 and 6 + 1 == 7     # two wins + a tie
assert 3 + 3 == 6 > 5 and 1 + 1 + 1 == 3 < 5   # five team: two wins too many; no wins tops out at 3
assert 3 + 1 + 1 == 5
assert 3 + 1 == 4 and 3 + 3 == 6 > 4 # four team

# ---- total argument
assert 6 * 3 == 18
assert 4 * 3 == 12 and 12 // 2 == 6
tie_spots = 1 + 2 + 1
assert tie_spots == 4 and -(-tie_spots // 2) == 2
assert 18 - 2 == 16 == 7 + 5 + 4
# total = 18 - (#tie games) in every season
for p, w, t, l, out in seasons():
    assert sum(p) == 18 - out.count(2)
    assert sum(w) == sum(l)

# ---- the example season (P=7, Q=5, R=4, S=mystery): P-Q tie, Q-R tie, P beats R, all beat S
P, Q, R, S = 0, 1, 2, 3
want = {(P, Q): 'tie', (Q, R): 'tie', (P, R): P, (P, S): P, (Q, S): Q, (R, S): R}
pts = [0] * 4
for (a, b), r in want.items():
    if r == 'tie': pts[a] += 1; pts[b] += 1
    else: pts[r] += 3
assert pts == [7, 5, 4, 0], pts

# ---- solution 2: wins = losses
wins3 = 2 + 1 + 1; losses3 = 0 + 0 + 1
assert wins3 == 4 and losses3 == 1 and wins3 - losses3 == 3
# mystery team: L - W = 3 with W+T+L = 3  -> W=0, T=0, L=3
sol = [(w, t, l) for w in range(4) for t in range(4) for l in range(4) if w + t + l == 3 and l - w == 3]
assert sol == [(0, 0, 3)]

# ---- traps (none in bank choice_notes; worded "That's what you'd get if you...")
assert 18 - 16 == 2          # C: forget ties
assert 17 - 16 == 1          # B: take away just one tie
assert 18 + 2 == 20 and 20 - 16 == 4   # E: add tie points instead
assert 3 * 1 == 3            # D: give mystery team one win
# D refuted: mystery 1 win; no tie spots left for it (all 4 known spots pair up among the three?) -> 1W 0T 2L
assert wins3 + 1 == 5 and losses3 + 2 == 3
# and no season gives 1, 2, 3, 4 with 7,5,4
for x in (1, 2, 3, 4):
    assert x not in main

# ---- variant: 7, 5, 2 -> 1
var = fourth_scores([7, 5, 2])
assert var == {1}, var
spots = 1 + 2 + 2
assert spots == 5 and spots % 2 == 1
assert (spots + 1) // 2 == 3          # at least three tied games
assert 18 - 3 == 15 and 7 + 5 + 2 == 14 and 15 - 14 == 1

# ---- no figure is drawn to scale (table only); nothing to check for proportions
print("all checks pass: answer", CHOICES[CORRECT_INDEX], "(choice A); variant", var)

# D, three-ties version: wins 4 vs losses 1 still unequal
assert (wins3 + 0, losses3 + 0) == (4, 1) and 1 + 1 + 1 == 3
print("trap D both versions refuted")
