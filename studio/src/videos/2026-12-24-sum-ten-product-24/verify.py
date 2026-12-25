"""amc_practice_amc8_number_theory_template:c1-685: 4-digit numbers, digit sum 10, digit product 24."""
import json
from math import prod
from itertools import combinations_with_replacement as cwr, permutations
r = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json"))
q = next(q for q in (r.get("questions") or [x for d in r["rounds"] for x in d["questions"]]) if q["id"] == "c1-685")
C = [int(c.strip("\\()")) for c in q["choices"]]
assert C == [6, 12, 18, 24, 30]
ds = lambda n: [int(c) for c in str(n)]
hits = lambda s, p: [n for n in range(1000, 10000) if sum(ds(n)) == s and prod(ds(n)) == p]
H = hits(10, 24); ans = len(H)
assert C.index(ans) == q["correct_index"] == 3
assert {tuple(sorted(ds(n))) for n in H} == {(1, 2, 3, 4)}
# solution 1: all sets with product 24, by biggest digit, with sums
sets = {s: sum(s) for s in cwr(range(1, 10), 4) if prod(s) == 24}
assert sets == {(1, 1, 3, 8): 13, (1, 1, 4, 6): 12, (1, 2, 2, 6): 11, (1, 2, 3, 4): 10, (2, 2, 2, 3): 9}
assert [d for d in range(1, 10) if 24 % d] == [5, 7, 9] and 2 ** 4 == 16 < 24
assert 4 * 3 * 2 * 1 == ans == len(set(permutations((1, 2, 3, 4))))
# solution 2
assert 24 == 3 * 8 and all(sum(d % 3 == 0 for d in s) == 1 for s in sets)
assert [s for s in cwr(range(1, 10), 3) if sum(s) == 4] == [(1, 1, 2)] and prod((1, 1, 2)) == 2 != 24 // 6
E3 = {s: sum(s) for s in cwr(range(1, 10), 3) if prod(s) == 8}
assert E3 == {(1, 1, 8): 10, (1, 2, 4): 7, (2, 2, 2): 6} and 10 - 3 == 7
# traps
assert 3 * 2 * 1 == C[0] and 24 // 2 == C[1] and 3 * 3 * 2 * 1 == C[2] and C[4] > 24
assert len([p for p in permutations((0, 1, 2, 3)) if p[0]]) == 18
assert max(len(set(permutations(s))) for s in cwr(range(10), 4)) == 24
# variant
V = hits(11, 40)
assert V == [2225, 2252, 2522, 5222] and 40 == 5 * 8 and 11 - 5 == 6 and E3[(2, 2, 2)] == 6
assert [s for s, t in E3.items() if t == 6] == [(2, 2, 2)]
assert [t for t in E3 if max(t) <= 3] == [(2, 2, 2)]
assert [t for t in cwr(range(1, 5), 3) if prod(t) == 6] == [(1, 2, 3)]
print("answer 24 (D), variant 4")
