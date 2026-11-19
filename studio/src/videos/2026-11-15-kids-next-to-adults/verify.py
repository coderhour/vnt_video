"""Verify 2026-11-15-kids-next-to-adults (amc_practice_amc8_mixed_template:c1-495).

Three adults and three children sit in a row of 6 seats. Every child must sit next to
at least one adult. How many ways? Choices 36, 288, 360, 432, 720; correct_index 2 (360).
"""
from itertools import combinations, permutations, product
from math import comb, factorial

CHOICES = [36, 288, 360, 432, 720]
CORRECT_INDEX = 2


def ok(pattern):
    """pattern: string of 'A'/'C'. Every C has an A neighbour."""
    n = len(pattern)
    return all(
        any(0 <= j < n and pattern[j] == "A" for j in (i - 1, i + 1))
        for i in range(n) if pattern[i] == "C"
    )


def patterns(adults, kids):
    n = adults + kids
    return ["".join("C" if i in cs else "A" for i in range(n)) for cs in combinations(range(n), kids)]


def brute_people(adults, kids):
    """Seat distinct people a0.., c0.. in every order and count valid orders."""
    people = [f"a{i}" for i in range(adults)] + [f"c{i}" for i in range(kids)]
    return sum(ok("".join(p[0].upper() for p in order)) for order in permutations(people))


def gap_count(adults, kids):
    """Solution 1: adults first; gaps = 2 ends (<= 1 kid) + (adults-1) middles (<= 2 kids)."""
    caps = [1] + [2] * (adults - 1) + [1]
    sols = [g for g in product(*[range(c + 1) for c in caps]) if sum(g) == kids]
    return sols


# ---- the question -------------------------------------------------------------
all6 = patterns(3, 3)
good6 = [p for p in all6 if ok(p)]
assert len(all6) == 20 == comb(6, 3) == 6 * 5 * 4 // (3 * 2 * 1)
assert len(good6) == 10
fill = factorial(3) * factorial(3)
assert fill == 36
answer = len(good6) * fill
assert answer == 360 == brute_people(3, 3)
assert CHOICES[CORRECT_INDEX] == answer
print("good patterns:", good6)

# Solution 1: gaps _A_A_A_ = (left end, middle 1, middle 2, right end)
gaps = gap_count(3, 3)
assert len(gaps) == 10
no_end = [g for g in gaps if g[0] == 0 and g[3] == 0]
left_only = [g for g in gaps if g[0] == 1 and g[3] == 0]
right_only = [g for g in gaps if g[0] == 0 and g[3] == 1]
both_ends = [g for g in gaps if g[0] == 1 and g[3] == 1]
assert sorted(g[1:3] for g in no_end) == [(1, 2), (2, 1)]
assert sorted(g[1:3] for g in left_only) == [(0, 2), (1, 1), (2, 0)]
assert len(right_only) == 3
assert sorted(g[1:3] for g in both_ends) == [(0, 1), (1, 0)]
assert 2 + 3 + 3 + 2 == 10
# gap model is exactly the valid patterns (one-to-one)
def from_gaps(g):
    return "C" * g[0] + "A" + "C" * g[1] + "A" + "C" * g[2] + "A" + "C" * g[3]
assert sorted(from_gaps(g) for g in gaps) == sorted(good6)
# why the caps: 2 kids at an end, or 3 in a middle gap, break the rule
assert not ok("CCAAAC") and not ok("ACCCAA") and ok("ACCACA")

# Solution 2: complement
bad = [p for p in all6 if not ok(p)]
start_cc = [p for p in all6 if p.startswith("CC")]
end_cc = [p for p in all6 if p.endswith("CC")]
mid_ccc = [p for p in all6 if not p.startswith("CC") and not p.endswith("CC") and "CCC" in p]
assert len(start_cc) == 4 and len(end_cc) == 4 and not set(start_cc) & set(end_cc)
assert sorted(mid_ccc) == ["AACCCA", "ACCCAA"]
assert sorted(start_cc + end_cc + mid_ccc) == sorted(bad) and len(bad) == 10
assert 20 - 10 == 10

# ---- traps --------------------------------------------------------------------
assert 1 * fill == CHOICES[0] == 36                      # A: just one pattern (e.g. CACACA)
ccc_anywhere = [p for p in all6 if "CCC" in p]           # 4: seats 1-3, 2-4, 3-5, 4-6
assert len(ccc_anywhere) == 4
bad_double = len(start_cc) + len(end_cc) + len(ccc_anywhere)  # 12: end CCC counted twice
assert bad_double == 12 and (20 - bad_double) * fill == CHOICES[1] == 288   # B
forgot_mid = [p for p in all6 if not (p.startswith("CC") or p.endswith("CC"))]  # forget stuck middle kid
assert len(forgot_mid) == 12 and len(forgot_mid) * fill == CHOICES[3] == 432  # D
assert factorial(6) == 6 * 5 * 4 * 3 * 2 * 1 == CHOICES[4] == 720            # E: ignore the rule

# ---- variant: 3 adults, 4 children, 7 seats -------------------------------------
vg = gap_count(3, 4)
assert len(vg) == 8
assert [g for g in vg if g[0] == 0 and g[3] == 0] == [(0, 2, 2, 0)]
assert sorted(g[1:3] for g in vg if g[0] + g[3] == 1 and g[0] == 1) == [(1, 2), (2, 1)]
assert len([g for g in vg if g[0] + g[3] == 1]) == 4
assert len([g for g in vg if g[0] == 1 and g[3] == 1]) == 3
assert 1 + 4 + 3 == 8
assert len([p for p in patterns(3, 4) if ok(p)]) == 8
assert factorial(3) == 6 and factorial(4) == 24 == 4 * 3 * 2 * 1
v_answer = 8 * 6 * 24
assert v_answer == 1152 == brute_people(3, 4)
print("question:", answer, "| variant:", v_answer)
print("all checks pass")
