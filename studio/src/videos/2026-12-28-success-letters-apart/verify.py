"""Verify 2026-12-28-success-letters-apart (amc_practice_amc10_mock_test_template:c1-611).

How many arrangements of the letters in SUCCESS have no two S's adjacent and the two C's not adjacent?
Choices: 72, 84, 96, 108, 120; correct_index 2 (96).
Variant: TATTOO with no two T's adjacent and the two O's not adjacent -> 10.
"""
import json
from itertools import combinations, permutations
from math import comb, factorial
from pathlib import Path

CHOICES = [72, 84, 96, 108, 120]
CORRECT_INDEX = 2


def words(s):
    return {"".join(p) for p in permutations(s)}


def drop(base, letter, k):
    """Every way to put k copies of letter into different gaps of base."""
    out = []
    for gaps in combinations(range(len(base) + 1), k):
        out.append("".join((letter if i in gaps else "") + (base[i] if i < len(base) else "") for i in range(len(base) + 1)))
    return out


# --- answer (brute force over all 420 arrangements)
W = words("SUCCESS")
good = {w for w in W if "SS" not in w and "CC" not in w}
assert len(W) == 420 and len(good) == 96 == CHOICES[CORRECT_INDEX]
assert len("SUCCESS") == 7 and "CC" in "SUCCESS" and "SUCCESS".endswith("SS")
assert [("SUCCESS").count(c) for c in "SCUE"] == [3, 2, 1, 1]
assert len(good) < 100  # intro question

# --- Solution 1: line up UCCE, drop the S's into gaps, take out CC
base = words("UCCE")
assert factorial(4) == 24 and 24 // 2 == 12 == len(base)
assert 5 * 4 == 20 and 20 // 2 == 10 == comb(5, 3) == comb(5, 2)
s_apart = [w for b in base for w in drop(b, "S", 3)]
assert len(s_apart) == len(set(s_apart)) == 12 * 10 == 120
assert set(s_apart) == {w for w in W if "SS" not in w}
assert len(set(permutations(["CC", "U", "E"]))) == 6 and comb(4, 3) == 4
bad = {w for w in s_apart if "CC" in w}
assert len(bad) == 6 * 4 == 24 and 120 - 24 == 96
assert set(s_apart) - bad == good

# --- Solution 2: build only the good ones
apart = [b for b in base if "CC" not in b]
together = [b for b in base if "CC" in b]
assert len(apart) == len(together) == 6 and "CUCE" in apart and "UCCE" in together
direct = {w for b in apart for w in drop(b, "S", 3)}
rescued = {w for b in together for w in drop(b, "S", 3) if "CC" not in w}
assert len(direct) == 6 * 10 == 60
assert 4 * 3 == 12 and 12 // 2 == 6 == comb(4, 2) and len(rescued) == 6 * 6 == 36
assert all("CSC" in w for w in rescued)
assert 60 + 36 == 96 and direct | rescued == good and not direct & rescued

# --- traps (each story reproduces its choice)
assert 120 - 24 - 24 == 72 == CHOICES[0]                # A: took the bad 24 away twice
assert 120 - 36 == 84 == CHOICES[1]                     # B: took away the rescued ones, not the bad ones
assert 6 // 2 == 3 and 3 * 4 == 12 and 120 - 12 == 108 == CHOICES[3]  # D: halved the block orders
assert len(s_apart) == 120 == CHOICES[4]                # E: ignored the C rule

# --- variant: TATTOO
V = {w for w in words("TATTOO") if "TT" not in w and "OO" not in w}
vb = words("AOO")
v_apart = [w for b in vb for w in drop(b, "T", 3)]
assert len(vb) == 3 and comb(4, 3) == 4 and len(set(v_apart)) == 3 * 4 == 12
assert len(set(permutations(["OO", "A"]))) == 2 and comb(3, 3) == 1
v_bad = {w for w in v_apart if "OO" in w}
assert v_bad == {"TOOTAT", "TATOOT"} and len(V) == 12 - 2 == 10 and 10 not in CHOICES
assert V == set(v_apart) - v_bad

# --- examples drawn in brief.md
assert "SUCSCES" in good and "USCCSES" in bad and "SCUCSES" in direct and "SUCSCES" in rescued

# --- script limits
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58
print(f"SUCCESS: {len(good)} (choice {'ABCDE'[CORRECT_INDEX]}), TATTOO: {len(V)}, {len(lines)} lines. all checks passed")
