"""Verify 2026-11-19-pepper-word-40 (amc_practice_amc8_counting_template:c1-261).

Arrangements of PEPPER in alphabetical order (E < P < R). Which word is position 40?
Choices: A PPERPE, B PPPEER, C PPPERE, D PPPREE, E PPREEP. correct_index = 2 (C).
"""
from itertools import permutations

def words(s):
    return sorted(set("".join(p) for p in permutations(s)))

def pos(lst, w):          # 1-based place
    return lst.index(w) + 1

def block(lst, prefix):   # (first, last) 1-based places of words with this prefix
    ps = [i + 1 for i, w in enumerate(lst) if w.startswith(prefix)]
    assert ps == list(range(ps[0], ps[-1] + 1))
    return ps[0], ps[-1], len(ps)

W = words("PEPPER")
assert len(W) == 60 == 6 * 10              # R: 6 spots; Es: 5*4/2 = 10
assert W[0] == "EEPPPR" and W[1] == "EEPPRP"   # thumb list stub
choices = ["PPERPE", "PPPEER", "PPPERE", "PPPREE", "PPREEP"]
answer = W[40 - 1]
assert answer == choices[2] == "PPPERE", answer

# Solution 1: groups from the front
assert block(W, "E") == (1, 20, 20) and 5 * 4 == 20
assert block(W, "PE") == (21, 32, 12) and 4 * 3 == 12
assert block(W, "PPE") == (33, 38, 6) and 3 * 2 * 1 == 6
assert 20 + 12 + 6 == 38
assert block(W, "PPP") == (39, 41, 3)
assert W[38] == "PPPEER" and W[39] == "PPPERE" and W[40] == "PPPREE"

# Solution 2: groups from the back
assert 5 * 4 // 2 == 10
assert block(W, "R") == (51, 60, 10)
assert block(W, "PR") == (45, 50, 6) and 4 * 3 // 2 == 6
assert block(W, "PPR") == (42, 44, 3)
assert block(W, "PPP")[1] == 41 and W[41 - 1] == "PPPREE"
assert block(W, "P") == (21, 50, 30)

# Traps: true place of each wrong choice + stories
places = {c: pos(W, c) for c in choices}
assert places == {"PPERPE": 38, "PPPEER": 39, "PPPERE": 40, "PPPREE": 41, "PPREEP": 42}, places
assert block(W, "PPE")[1] == places["PPERPE"]          # A: last PPE word
assert block(W, "PPP")[0] == places["PPPEER"]          # B: first PPP word
assert W[40] == "PPPREE"                               # D: numbering from zero, "40" = 41st word
assert block(W, "PPR")[0] == places["PPREEP"]          # E: first PPR word, after all PPP words

# Variant: BANANA, position 25 (A < B < N)
V = words("BANANA")
assert len(V) == 60
assert block(V, "AA") == (1, 12, 12) and 4 * 3 == 12
assert block(V, "AB") == (13, 18, 6) and 4 * 3 // 2 == 6
assert block(V, "AN")[0] == 19
assert block(V, "ANA") == (19, 24, 6) and 3 * 2 * 1 == 6
assert V[25 - 1] == "ANBAAN", V[24]
assert block(V, "ANB")[0] == 25

print("answer:", answer, "(C)")
print("wrong-choice places:", places)
print("variant BANANA #25:", V[24])
print("all checks pass")
