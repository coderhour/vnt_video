"""Verify 2026-11-17-team-girls-zoe-max (amc_practice_amc8_counting_template:c1-306).

A team of 5 is chosen from 6 boys and 5 girls. More girls than boys. Zoe (a girl) and
Max (a boy) are not both on the team. How many teams? Choices 146, 147, 151, 177, 181;
correct_index 1 (147).
"""
from itertools import combinations
from math import comb

CHOICES = [146, 147, 151, 177, 181]
CORRECT_INDEX = 1


def kids(boys, girls):
    b = ["Max"] + [f"B{i}" for i in range(2, boys + 1)]
    g = ["Zoe"] + [f"G{i}" for i in range(2, girls + 1)]
    return b, g


def teams(boys, girls, size):
    b, g = kids(boys, girls)
    for t in combinations(b + g, size):
        nb = sum(x in b for x in t)
        if size - nb > nb:  # more girls than boys
            yield t, size - nb


def brute(boys, girls, size, rule=True):
    return sum(1 for t, _ in teams(boys, girls, size)
               if not (rule and "Zoe" in t and "Max" in t))


def by_girls(boys, girls, size, pred=lambda t: True):
    out = {}
    for t, ng in teams(boys, girls, size):
        if pred(t):
            out[ng] = out.get(ng, 0) + 1
    return out


both = lambda t: "Zoe" in t and "Max" in t
no_max = lambda t: "Max" not in t
max_in = lambda t: "Max" in t and "Zoe" not in t

# ---- the question -------------------------------------------------------------
ans = brute(6, 5, 5)
assert ans == 147 == CHOICES[CORRECT_INDEX], ans
print("answer", ans, "choice", "ABCDE"[CHOICES.index(ans)])

# ---- solution 1: count by girls, then subtract the teams with both --------------
assert comb(5, 3) == comb(5, 2) == 5 * 4 // 2 == 10      # 3 girls of 5 = 2 sit out
assert comb(6, 2) == 6 * 5 // 2 == 15                    # 2 boys of 6
assert comb(5, 4) == 5 and comb(6, 1) == 6
all_more = by_girls(6, 5, 5)
assert all_more == {3: 150, 4: 30, 5: 1}, all_more
assert 150 + 30 + 1 == 181 == brute(6, 5, 5, rule=False)
bad = by_girls(6, 5, 5, both)
assert comb(4, 2) == 4 * 3 // 2 == 6 and comb(5, 1) == 5
assert comb(4, 3) == comb(4, 1) == 4
assert bad == {3: 30, 4: 4}, bad                         # 5 girls: 0 bad (no Max)
assert bad.get(5, 0) == 0
assert 30 + 4 + 0 == 34 and 181 - 34 == 147
print("sol1: more girls", all_more, "total 181; bad", bad, "= 34; 181 - 34 = 147")

# ---- solution 2: is Max on the team? -------------------------------------------
nm = by_girls(6, 5, 5, no_max)
assert comb(5, 2) == 10 and nm == {3: 100, 4: 25, 5: 1} and sum(nm.values()) == 126, nm
mi = by_girls(6, 5, 5, max_in)
assert comb(4, 3) * 5 == 20 and mi == {3: 20, 4: 1} and sum(mi.values()) == 21, mi
assert 126 + 21 == 147
print("sol2: no Max", nm, "= 126; Max in (no Zoe)", mi, "= 21; 126 + 21 = 147")

# ---- traps ----------------------------------------------------------------------
assert 181 == CHOICES[4]                 # E: forgot the rule
assert 181 - 30 == 151 == CHOICES[2]     # C: subtracted only the 3-girl bad teams
assert 181 - 4 == 177 == CHOICES[3]      # D: subtracted only the 4-girl bad teams
assert 150 + 30 == 180 and 180 - 34 == 146 == CHOICES[0]  # A: forgot the all-girls team
print("traps: E 181, C 181-30=151, D 181-4=177, A 180-34=146")

# ---- variant: same 6 boys and 5 girls, a team of FOUR ---------------------------
v = brute(6, 5, 4)
vm = by_girls(6, 5, 4)
assert vm == {3: 60, 4: 5} and sum(vm.values()) == 65, vm   # 2-2 tie excluded
assert comb(5, 3) * 6 == 60 and comb(5, 4) == 5
vb = by_girls(6, 5, 4, both)
assert vb == {3: 6}, vb                  # Max is the only boy; 4-girl teams have no Max
assert 65 - 6 == 59 == v
vnm = sum(by_girls(6, 5, 4, no_max).values())
vmi = sum(by_girls(6, 5, 4, max_in).values())
assert vnm == 10 * 5 + 5 == 55 and vmi == 4 and vnm + vmi == 59
print("variant (team of 4):", vm, "= 65; bad", vb, "; 65 - 6 =", v)
print("OK")
