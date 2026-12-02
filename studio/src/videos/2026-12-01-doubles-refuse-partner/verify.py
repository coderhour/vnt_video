"""verify.py for 2026-12-01-doubles-refuse-partner (amc_practice_amc8_counting_template:c1-344).
Brute force: every way to split players into unordered pairs, Ann and Bo (players 0, 1) never partners."""
import json, pathlib

def pairings(people):
    if not people:
        yield []
        return
    first, rest = people[0], people[1:]
    for i, p in enumerate(rest):
        for tail in pairings(rest[:i] + rest[i + 1:]):
            yield [frozenset((first, p))] + tail

def as_sets(n):
    return {frozenset(pr) for pr in pairings(list(range(n)))}

# --- the question: 8 players, Ann = 0, Bo = 1
all8 = as_sets(8)
assert len(all8) == 105 == 7 * 5 * 3 * 1
bad8 = [p for p in all8 if frozenset((0, 1)) in p]
assert len(bad8) == 15 == 5 * 3 * 1
good8 = len(all8) - len(bad8)
assert good8 == 90 == 105 - 15

bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"))
qs = bank["questions"] if isinstance(bank, dict) and "questions" in bank else bank
q = next(x for x in qs if x["id"] == "c1-344")
vals = [int(c.strip("\\()")) for c in q["choices"]]
assert vals == [15, 75, 90, 96, 105], vals
assert vals[q["correct_index"]] == good8 == 90  # choice C

# warm-up: four players pair up in 3 ways (listed on screen)
assert len(as_sets(4)) == 3 == 3 * 1
# six players pair freely in 15 ways
assert len(as_sets(6)) == 15 == 5 * 3 * 1

# Solution 2: Ann's partner among 6 (not herself, not Bo), each leaves 15 pairings
by_partner = {}
for p in all8:
    partner = next(iter(next(t for t in p if 0 in t) - {0}))
    by_partner[partner] = by_partner.get(partner, 0) + 1
assert len(by_partner) == 7 and all(v == 15 for v in by_partner.values())
assert sum(v for k, v in by_partner.items() if k != 1) == 6 * 15 == 90
assert 7 * 15 == 105

# Traps
assert len(bad8) == 15                      # A: counts only the bad pairings
assert 105 - 2 * 15 == 75                   # B: takes the bad ones away twice
#   "counted Ann with Bo and Bo with Ann as two teams": ordered (Ann,Bo)+(Bo,Ann) = 2 x 15 bad
assert 2 * len(bad8) == 30 and 105 - 30 == 75
assert 96 % 15 != 0 and 90 % 15 == 0        # D: not a multiple of fifteen
assert 15 * 6 == 90 and 15 * 7 == 105       # the two multiples around 96
assert len(all8) == 105                     # E: ignores the rule

# --- variant: 10 players, Cora = 0, Milo = 1
all10 = as_sets(10)
assert len(all10) == 945 == 9 * 7 * 5 * 3 * 1
bad10 = sum(1 for p in all10 if frozenset((0, 1)) in p)
assert bad10 == 105
assert len(all10) - bad10 == 840 == 945 - 105 == 8 * 105

# no figure lengths: nothing drawn to scale. No choice value may be a stray on-screen count before the reveal:
# the pre-pause screen shows 8 players, 4 pairs, Ann, Bo only.
print("OK: answer 90 (choice C), variant 840")
