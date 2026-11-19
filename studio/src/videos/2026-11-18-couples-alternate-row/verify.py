"""Brute-force check: n couples in a row, men and women alternate, no one next to their own partner."""
from itertools import permutations

NAMES = {3: (["Max", "Leo", "Sam"], ["Mia", "Lily", "Sue"]),
         4: (["Max", "Leo", "Sam", "Tom"], ["Mia", "Lily", "Sue", "Tia"])}


def people(n):
    # ("M", i) is man i, ("W", i) is his partner
    return [("M", i) for i in range(n)] + [("W", i) for i in range(n)]


def alternates(row):
    return all(row[k][0] != row[k + 1][0] for k in range(len(row) - 1))


def no_partners(row):
    return all(row[k][1] != row[k + 1][1] for k in range(len(row) - 1))


def count(n, partner_rule=True):
    return sum(1 for r in permutations(people(n))
               if alternates(r) and (not partner_rule or no_partners(r)))


def women_orders(men, n):
    """Women's orders that work with men standing in spots 1, 3, 5... (men first)."""
    out = []
    for w in permutations(range(n)):
        row = []
        for m, ww in zip(men, w):
            row += [("M", m), ("W", ww)]
        if no_partners(row):
            out.append(w)
    return out


# --- the question: answer 12, choices 6/12/24/36/72, correct_index 1 ---
ans = count(3)
assert ans == 12
choices = [6, 12, 24, 36, 72]
assert choices.index(ans) == 1
print("answer:", ans)

# Solution 1: men first -> 6 men's orders, each with exactly ONE women's order; women first the same.
men_first = [r for r in permutations(people(3)) if alternates(r) and no_partners(r) and r[0][0] == "M"]
assert len(men_first) == 6 and ans - len(men_first) == 6
for men in permutations(range(3)):
    w = women_orders(men, 3)
    assert len(w) == 1
    a, b, c = men
    # spot 2 = partner of man in spot 5, spot 4 = partner of first man, spot 6 = partner of middle man
    assert w[0] == (c, a, b)
mn, wn = NAMES[3]
w = women_orders((0, 1, 2), 3)[0]
assert [wn[i] for i in w] == ["Sue", "Mia", "Lily"]
print("sol1: Max Leo Sam -> women", [wn[i] for i in w], "; 2 starts x 6 x 1 =", 2 * 6 * 1)

# Solution 2: left to right, the number of choices at each spot is 6, 2, 1, 1, 1, 1 for every row.
def choices_per_spot(n):
    seen = set()
    def go(prefix):
        k = len(prefix)
        if k == 2 * n:
            return
        opts = [p for p in people(n) if p not in prefix
                and (k == 0 or (p[0] != prefix[-1][0] and p[1] != prefix[-1][1]))]
        # only follow prefixes that can still be finished
        live = [p for p in opts if extendable(prefix + [p], n)]
        seen.add((k, len(live)))
        for p in live:
            go(prefix + [p])
    def extendable(prefix, n):
        rest = [p for p in people(n) if p not in prefix]
        for r in permutations(rest):
            row = prefix + list(r)
            if alternates(row) and no_partners(row):
                return True
        return False
    go([])
    return seen
spots = choices_per_spot(3)
assert spots == {(0, 6), (1, 2), (2, 1), (3, 1), (4, 1), (5, 1)}, spots
# also: spot 2 offers 2 people (other gender, not spot 1's partner) with no look-ahead needed
assert 6 * 2 * 1 * 1 * 1 * 1 == ans
print("sol2: 6 x 2 x 1 x 1 x 1 x 1 =", ans)

# --- traps ---
no_rule = count(3, partner_rule=False)
assert no_rule == 72 == 2 * 6 * 6                      # E: ignore the partner rule
assert no_rule // 2 == 36 == 6 * 6                     # D: ignore the rule AND who starts (men first only)
assert len(men_first) == 6                             # A: men always first
# C: check only spot 2 (between Max and Leo -> Sue), let the other two women swap freely
only_spot2 = [w for w in permutations(range(3)) if w[0] not in (0, 1)]
assert len(only_spot2) == 2 and 2 * 6 * 2 == 24
# ...and Lily (Leo's partner) in spot 4, next to Leo, is what breaks one of those two
bad = [w for w in only_spot2 if w not in women_orders((0, 1, 2), 3)]
assert [wn[i] for i in bad[0]] == ["Sue", "Lily", "Mia"]
print("traps: E 72, D 36, A 6, C 24 (only spot two checked) ok")

# --- variant: four couples ---
var = count(4)
assert var == 144
for men in permutations(range(4)):
    assert len(women_orders(men, 4)) == 3
mn, wn = NAMES[4]
w4 = [[wn[i] for i in w] for w in women_orders((0, 1, 2, 3), 4)]
assert sorted(w4) == sorted([["Sue", "Tia", "Mia", "Lily"], ["Sue", "Tia", "Lily", "Mia"],
                             ["Tia", "Mia", "Lily", "Sue"]])
# spot 2 (between Max and Leo) is Sue or Tia; if Sue, Tia must be in spot 4
assert {w[0] for w in w4} == {"Sue", "Tia"}
assert all(w[1] == "Tia" for w in w4 if w[0] == "Sue")
assert 2 * 24 * 3 == var
print("variant: 2 x 24 x 3 =", var, "; women for Max Leo Sam Tom:", w4)
print("ok")
