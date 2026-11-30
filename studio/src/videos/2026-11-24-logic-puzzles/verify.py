"""AMC 8 Core Strategies #8: Logic puzzles. Brute-force checks for every number said and every puzzle's unique solution.
Sources (names changed so no two examples share a name and none starts a line as "Ann"/"and"):
demo = amc_practice_amc8_mock_test_template:c2-770 (Ada, Bo, Cy -> Ivy, Jay, Kai);
ex1  = amc_practice_amc8_mock_test_template:c2-765 (names kept);
ex2  = amc_practice_amc8_mock_test_template:c2-787 (Amy, Bo, Cy, Dee -> Amy, Ben, Cal, Dee);
ex3 (hook, short) = amc_practice_amc8_mock_test_template:c2-795 (Ann, Bob, Cat, Dan -> Ava, Bob, Cora, Dan);
not-this-strategy trap = amc_practice_amc8_mock_test_template:c2-763 (tournament wins);
challenge (next video answers it) = amc_practice_amc8_mock_test_template:c2-778 (round table of five)."""
from itertools import permutations, product
from math import comb

K, L = True, False  # knight tells the truth, liar lies


def consistent(types, claims):
    """each speaker's claim is true exactly when the speaker is a knight"""
    return all(t == c for t, c in zip(types, claims))


# ---- hook: 4 people, 2 types each -> 16 mixes
assert 2 ** 4 == 16

# ---- demo: Ivy "Jay is a liar", Jay "Kai is a liar", Kai "Ivy and Jay are both liars"
def demo_claims(i, j, k):
    return (not j, not k, (not i) and (not j))

sols = [t for t in product([K, L], repeat=3) if consistent(t, demo_claims(*t))]
assert sols == [(L, K, L)]  # only Jay is a knight (bank answer: "Only Bo")
# assume Ivy knight -> Jay liar -> Kai knight -> Kai's claim says Ivy is a liar: contradiction
i, j = K, L          # Ivy truthful -> Jay is a liar
k = K                # Jay's "Kai is a liar" is false -> Kai is a knight
assert demo_claims(i, j, k)[:2] == (i, j) and demo_claims(i, j, k)[2] is False  # Kai, a knight, says something false
assert not any(consistent(t, demo_claims(*t)) for t in product([K, L], repeat=3) if t[0] == K)
# trap 1: "both liars" false does NOT mean both knights; here Ivy is a liar and Jay a knight
i, j, k = sols[0]
assert not ((not i) and (not j)) and (i, j) == (L, K)

# ---- ex1: Kim > Lou, Max < Lou, Nia > Kim, Ola < Max (older = earlier); third oldest
P1 = ["Kim", "Lou", "Max", "Nia", "Ola"]
orders = []
for o in permutations(P1):
    r = {p: n for n, p in enumerate(o)}  # 0 = oldest
    if r["Kim"] < r["Lou"] and r["Max"] > r["Lou"] and r["Nia"] < r["Kim"] and r["Ola"] > r["Max"]:
        orders.append(o)
assert orders == [("Nia", "Kim", "Lou", "Max", "Ola")]
ch1 = dict(zip("ABCDE", P1))  # A Kim (2nd), B Lou (3rd, answer), C Max (4th), D Nia (1st), E Ola (5th)
assert orders[0].index(ch1["B"]) == 2
assert [orders[0].index(ch1[c]) + 1 for c in "ACDE"] == [2, 4, 1, 5]

# ---- ex2: race, no ties; exactly one liar
P2 = ["Amy", "Ben", "Cal", "Dee"]
def race_claims(pos):
    return [pos["Amy"] == 2,            # Amy: I finished second
            pos["Dee"] == 1,            # Ben: Dee finished first
            pos["Ben"] == 4,            # Cal: Ben finished last
            pos["Amy"] < pos["Cal"]]    # Dee: Amy finished ahead of Cal

def lies(order):
    pos = {p: n + 1 for n, p in enumerate(order)}
    return 4 - sum(race_claims(pos))

one_liar = [o for o in permutations(P2) if lies(o) == 1]
assert one_liar == [("Dee", "Amy", "Ben", "Cal")]
choices2 = {"A": ("Amy", "Dee", "Ben", "Cal"), "B": ("Dee", "Amy", "Ben", "Cal"), "C": ("Dee", "Amy", "Cal", "Ben"),
            "D": ("Dee", "Ben", "Amy", "Cal"), "E": ("Dee", "Cal", "Amy", "Ben")}
assert {c: lies(o) for c, o in choices2.items()} == {"A": 3, "B": 1, "C": 0, "D": 2, "E": 2}
# the four "assume X is the liar" cases: the other three claims true
for liar, survivors in zip(P2, [[], [], [("Dee", "Amy", "Ben", "Cal")], []]):
    idx = P2.index(liar)
    fits = []
    for o in permutations(P2):
        pos = {p: n + 1 for n, p in enumerate(o)}
        c = race_claims(pos)
        if all(c[n] for n in range(4) if n != idx) and not c[idx]:
            fits.append(o)
    assert fits == survivors, (liar, fits)
# case Amy lies: Dee 1st, Ben last, Amy ahead of Cal forces Dee, Amy, Cal, Ben (Amy IS second)
forced = [o for o in permutations(P2) if (lambda p: p["Dee"] == 1 and p["Ben"] == 4 and p["Amy"] < p["Cal"])({x: n + 1 for n, x in enumerate(o)})]
assert forced == [("Dee", "Amy", "Cal", "Ben")]
# case Ben lies: Amy 2nd, Ben last, Amy ahead of Cal -> Cal 3rd, Dee 1st (makes Ben's claim true)
forced = [o for o in permutations(P2) if (lambda p: p["Amy"] == 2 and p["Ben"] == 4 and p["Amy"] < p["Cal"])({x: n + 1 for n, x in enumerate(o)})]
assert forced == [("Dee", "Amy", "Cal", "Ben")]
# case Dee lies: Dee 1st, Amy 2nd, Ben last -> Cal 3rd, and Amy is ahead of Cal (Dee's claim true)
forced = [o for o in permutations(P2) if (lambda p: p["Amy"] == 2 and p["Dee"] == 1 and p["Ben"] == 4)({x: n + 1 for n, x in enumerate(o)})]
assert forced == [("Dee", "Amy", "Cal", "Ben")]
# trap 3: Amy is ahead of Cal with Ben in between (not right ahead)
assert one_liar[0].index("Cal") - one_liar[0].index("Amy") == 2

# ---- ex3: Ava "Bob and Cora are the same type", Bob "Dan is a liar", Cora "Ava is a knight",
#      Dan "Exactly one of us four is a knight"; how many knights?
def k_claims(a, b, c, d):
    return (b == c, not d, a, sum((a, b, c, d)) == 1)

sols3 = [t for t in product([K, L], repeat=4) if consistent(t, k_claims(*t))]
assert sols3 == [(K, K, K, L)] and sum(sols3[0]) == 3  # answer D = 3
# Cora's claim "Ava is a knight": Cora knight -> Ava knight, Cora liar -> Ava liar, so Ava and Cora match
# Cora's claim "Ava is a knight" is true exactly when Cora is a knight, so Ava and Cora are the same type
assert all(t[0] == t[2] for t in product([K, L], repeat=4) if t[2] == k_claims(*t)[2])
# case both liars: Ava's claim false -> Bob != Cora -> Bob knight -> Dan liar -> only knight is Bob -> Dan's claim true
a, c = L, L
b = not c  # Ava lies, so Bob differs from Cora (a liar): Bob is a knight
assert b is True
d = L  # Bob is truthful: Dan is a liar
assert sum((a, b, c, d)) == 1 and k_claims(a, b, c, d)[3] is True  # Dan, a liar, would be telling the truth
# case both knights: Bob = Cora = knight, Dan liar, 3 knights, Dan's claim false
assert k_claims(K, K, K, L) == (True, True, True, False)
# wrong choices: 0 = all liars (Ava's claim would be true), 1 = Dan's claim, 2 = only Ava and Cora, 4 = Dan a knight
assert k_claims(L, L, L, L)[0] is True
assert not consistent((K, K, K, K), k_claims(K, K, K, K)) and k_claims(K, K, K, K)[3] is False
assert {sum(t) for t in product([K, L], repeat=4) if consistent(t, k_claims(*t))} == {3}

# ---- not-this-strategy trap: 4 teams, each pair plays once, every game has a winner; A 3, B 2, C 1 wins
games = comb(4, 2)
assert games == 4 * 3 // 2 == 6 and 3 + 2 + 1 == 6 and games - (3 + 2 + 1) == 0
teams = "ABCD"
pairs = [(x, y) for n, x in enumerate(teams) for y in teams[n + 1:]]
d_wins = set()
for res in product([0, 1], repeat=len(pairs)):
    w = {t: 0 for t in teams}
    for (x, y), r in zip(pairs, res):
        w[x if r else y] += 1
    if (w["A"], w["B"], w["C"]) == (3, 2, 1):
        d_wins.add(w["D"])
assert d_wins == {0}

# ---- pro tip 2: nobody can say "I am a liar"
assert not any(t == (not t) for t in (K, L))

# ---- challenge (answered next video): five around a table, each says "both my neighbours are liars"
counts = set()
for t in product([K, L], repeat=5):
    claims = [(not t[(n - 1) % 5]) and (not t[(n + 1) % 5]) for n in range(5)]
    if consistent(t, claims):
        counts.add(sum(t))
assert counts == {2}
# one knight fails: the liar across the table sits between two liars
t = (K, L, L, L, L)
assert (not t[2]) and (not t[4]) and not t[3]  # seat 4 (a liar) would be telling the truth
assert consistent((K, L, K, L, L), [(not x) and (not y) for x, y in [((K, L, K, L, L)[(n - 1) % 5], (K, L, K, L, L)[(n + 1) % 5]) for n in range(5)]])
print("all logic-puzzle checks pass")
