"""Verify 2026-12-24-five-wins-each (amc_practice_amc8_mock_test_template:c2-319)."""
from itertools import combinations
from math import comb

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 1


def brute(n):
    """All 2^C(n,2) tournaments, as a set of sorted win lists."""
    seqs = {(0,) * n}
    for a, b in combinations(range(n), 2):
        nxt = set()
        for s in seqs:
            for w in (a, b):
                t = list(s)
                t[w] += 1
                nxt.add(tuple(t))
        seqs = nxt
    return seqs


def landau_max(n, need):
    best = 0

    def rec(seq, lo):
        nonlocal best
        if len(seq) == n:
            if sum(seq) == comb(n, 2):
                best = max(best, sum(s >= need for s in seq))
            return
        for s in range(lo, n):
            if sum(seq) + s >= comb(len(seq) + 1, 2):
                rec(seq + [s], s)

    rec([], 0)
    return best


def wins(beats):
    for a, b in combinations(beats, 2):
        assert (b in beats[a]) != (a in beats[b])
    return {t: len(v) for t, v in beats.items()}


ALL = brute(7)                                       # every reachable win list (all outcomes)
ans = max(sum(w >= 5 for w in s) for s in ALL)
assert ans == 3 == CHOICES[CORRECT_INDEX] == landau_max(7, 5)

# games + bound
assert 7 * 6 == 42 and 42 // 2 == 21 == comb(7, 2) and all(sum(s) == 21 for s in ALL)
assert 5 * 5 == 25 > 21 and 6 * 5 > 25 and 7 * 5 > 25
assert 4 * 5 == 20 < 21
# top: four teams play 6 + 12 = 18 games, so at most 18 wins (and 18 can be reached)
assert 4 * 3 // 2 == 6 == comb(4, 2) and 7 - 4 == 3 and 4 * 3 == 12 and 6 + 12 == 18 < 20
assert max(sum(s[:4]) for s in ALL) == 18
# build: A > B > C > A, all beat D E F G
b = {t: set("DEFG") for t in "ABC"}
b["A"].add("B"); b["B"].add("C"); b["C"].add("A")
b.update(D=set("EFG"), E=set("FG"), F=set("G"), G=set())
w = wins(b)
assert w["A"] == w["B"] == w["C"] == 4 + 1 == 5 and sum(w.values()) == 21

# losses: 6 games, at least 5 wins <=> at most 1 loss
assert 6 - 5 == 1 and 4 * 1 == 4 < 6 == comb(4, 2)
assert all(comb(k, 2) > k for k in range(4, 8))      # any bigger group fails too
assert comb(3, 2) == 3 == 3 * 1

# traps
order = [6 - i for i in range(7)]                    # ranked order: each beats all below
assert order[:3] == [6, 5, 4] and sum(x >= 5 for x in order) == 2 == CHOICES[0] and tuple(order) in ALL
assert max(k for k in range(8) if 5 * k <= 21) == 4 == CHOICES[2]      # total check only
assert comb(3, 2) == 3 and 21 - 18 == 3                                  # games between the other three
assert CHOICES[3] == 5 and 5 * 5 == 25
assert CHOICES[4] == 7 - 1 == 6 and 6 * 5 == 30

# variant: 9 teams, at least 6 wins
v = landau_max(9, 6)
assert v == 5
assert 9 - 1 == 8 and 8 - 6 == 2
assert 6 * 2 == 12 < 15 == 6 * 5 // 2                # six teams
assert all(comb(k, 2) > 2 * k for k in range(6, 10))   # any bigger group fails too
assert 15 - 5 == 10 == comb(5, 2) and 5 * 2 == 10    # one fewer: exact fit
c = "ABCDE"
vb = {t: {c[(i + 1) % 5], c[(i + 2) % 5]} | set("FGHI") for i, t in enumerate(c)}
vb.update(F=set("GHI"), G=set("HI"), H=set("I"), I=set())
vw = wins(vb)
assert all(vw[t] == 2 + 4 == 6 for t in c) and sum(vw.values()) == 36
print("answer", ans, "B | variant", v)
