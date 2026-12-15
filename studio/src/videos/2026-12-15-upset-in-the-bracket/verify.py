"""Verify amc_practice_amc10_mock_test_template:c3-028 (master 4 wins the bracket).

Bracket slots 0..7. Quarterfinals (0,1) (2,3) (4,5) (6,7); semifinals = slots 0-3 and 4-7.
Players: masters 1,2,3,4 and novices N1..N4 (ids 5..8). All 8! assignments are equally likely.
Run: python3 verify.py  (asserts everything, prints a summary)
"""
from fractions import Fraction as F
from itertools import permutations
from math import comb


def make_beats(masters, upsets):
    """masters = ranks; smaller rank wins, except (winner, loser) pairs in upsets.
    Every master beats every novice; novice vs novice: lower id (never matters for us)."""
    def beats(a, b):
        am, bm = a in masters, b in masters
        if am and not bm:
            return True
        if bm and not am:
            return False
        if (a, b) in upsets:
            return True
        if (b, a) in upsets:
            return False
        return a < b
    return beats


def play(order, beats, log=None):
    rnd = list(order)
    r = 1
    while len(rnd) > 1:
        nxt = []
        for i in range(0, len(rnd), 2):
            a, b = rnd[i], rnd[i + 1]
            w = a if beats(a, b) else b
            if log is not None:
                log.append((r, a, b, w))
            nxt.append(w)
        rnd = nxt
        r += 1
    return rnd[0]


# ---------- the question ----------
beats = make_beats({1, 2, 3, 4}, {(4, 1)})
players = [1, 2, 3, 4, 5, 6, 7, 8]
assert beats(4, 1) and beats(2, 4) and beats(3, 4) and beats(1, 2) and beats(1, 3) and beats(2, 3)
assert all(beats(m, n) for m in (1, 2, 3, 4) for n in (5, 6, 7, 8))

total = wins = 0
meet_round = {}          # round in which 4 meets 1, among 4's wins
good_all_opposite = 0    # 1,2,3 all in the half without 4
fail_by_meet = {1: 0, 2: 0, 3: 0, None: 0}
for p in permutations(players):
    total += 1
    log = []
    w = play(p, beats, log)
    half4 = set(p[0:4]) if 4 in p[0:4] else set(p[4:8])
    opp = not ({1, 2, 3} & half4)
    m = [r for (r, a, b, _) in log if {a, b} == {1, 4}]
    if w == 4:
        wins += 1
        meet_round[m[0]] = meet_round.get(m[0], 0) + 1
    if opp:
        good_all_opposite += 1
    # claim: 4 wins <=> 1,2,3 all in the opposite half
    assert (w == 4) == opp
    if w != 4:
        fail_by_meet[m[0] if m else None] += 1

P = F(wins, total)
assert P == F(4, 35), P
assert meet_round == {3: wins}  # every win: 4 meets 1 in the final
# if 4 meets 1 in round 1 or 2, 4 never wins (and the winner is 2 or 3)
for p in permutations(players):
    log = []
    w = play(p, beats, log)
    m = [r for (r, a, b, _) in log if {a, b} == {1, 4}]
    if m and m[0] == 1:
        assert w == 2, (p, w)          # nobody left who beats 2
    if m and m[0] == 2:
        assert w in (2, 3), (p, w)     # 1 knocked out at most one of 2, 3; the other survives

# ---------- the counts on screen ----------
s1 = F(4, 7) * F(3, 6) * F(2, 5)
assert s1 == F(24, 210) == F(4, 35)
assert 4 * 3 * 2 == 24 and 7 * 6 * 5 == 210
assert comb(7, 3) == 35 and comb(4, 3) == 4
assert F(comb(4, 3), comb(7, 3)) == F(4, 35)
# halfmate view by enumeration: 4's three halfmates are a uniform 3-subset of the other 7
from itertools import combinations
others = [1, 2, 3, 5, 6, 7, 8]
groups = list(combinations(others, 3))
assert len(groups) == 35
assert sum(1 for g in groups if not set(g) & {1, 2, 3}) == 4

# ---------- choices and traps ----------
choices = [F(1, 35), F(2, 35), F(8, 105), F(3, 35), F(4, 35)]
correct_index = 4
assert choices[correct_index] == P
assert F(1, comb(7, 3)) == F(1, 35)                  # A: one good group only
assert comb(8, 4) == 70 and F(4, 70) == F(2, 35)     # B: divide by 8 choose 4
assert F(4, 35) * F(2, 3) == F(8, 105)               # C: times 2/3
assert F(3, 35) == choices[3]                        # D: three good groups instead of four
# C's premise is false: whenever 1,2,3 share the half without 4, master 1 wins that half every time
for p in permutations(players):
    for h in (p[0:4], p[4:8]):
        if {1, 2, 3} <= set(h) and 4 not in h:
            assert play(h, beats) == 1

# ---------- variant ----------
# 8 players: masters 1,2,3 + 5 novices; 1 beats 2, 2 beats 3, 3 beats 1 (upset). P(3 wins)?
vbeats = make_beats({1, 2, 3}, {(3, 1)})
assert vbeats(1, 2) and vbeats(2, 3) and vbeats(3, 1)
vt = vw = 0
case_other_half = case_other_qf = 0
for p in permutations(players):
    vt += 1
    w = play(p, vbeats)
    i3 = p.index(3)
    half3 = set(p[0:4]) if i3 < 4 else set(p[4:8])
    partner = p[i3 ^ 1]
    other_qf = set(half3) - {3, partner}
    a = not ({1, 2} & half3)
    b = other_qf == {1, 2}
    assert (w == 3) == (a or b), p
    vw += (w == 3)
    case_other_half += a
    case_other_qf += b
VP = F(vw, vt)
assert VP == F(1, 3), VP
# ordered placements of 1 then 2 into the 7 free slots: 7*6 = 42
assert 4 * 3 == 12 and 2 * 1 == 2 and 7 * 6 == 42
assert F(12 + 2, 42) == F(14, 42) == F(1, 3)
assert F(case_other_half, vt) == F(12, 42) and F(case_other_qf, vt) == F(2, 42)

print("P(master 4 wins) =", P, "(choice E)")
print("variant P(master 3 wins) =", VP)
print("all checks passed")
