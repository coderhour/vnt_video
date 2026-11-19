"""Verify every number in the marbles "red never behind" video (run: python3 verify.py)."""
import json
import re
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb
from pathlib import Path

HERE = Path(__file__).parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json")
CHOICES = [F(1, 20), F(1, 6), F(1, 4), F(1, 3), F(1, 2)]
CORRECT_INDEX = 2

if BANK.exists():
    q = next(x for x in json.loads(BANK.read_text())["questions"] if x["id"] == "c1-1000")
    parsed = [F(*map(int, re.findall(r"\d+", c))) for c in q["choices"]]
    assert parsed == CHOICES, parsed
    assert q["correct_index"] == CORRECT_INDEX


def never_behind(order):
    lead = 0
    for c in order:
        lead += 1 if c == "R" else -1
        if lead < 0:
            return False
    return True


def color_orders(reds, blues):
    n = reds + blues
    return ["".join("R" if i in s else "B" for i in range(n)) for s in combinations(range(n), reds)]


def brute(reds, blues):
    """Labelled marbles, every one of the n! draw orders equally likely."""
    marbles = ["R"] * reds + ["B"] * blues
    perms = list(permutations(range(len(marbles))))
    good = sum(never_behind([marbles[i] for i in p]) for p in perms)
    return F(good, len(perms)), perms, marbles


def grid(w, h, wall=True):
    """Ways to reach each dot (x = reds, y = blues); with the wall, dots with y > x are 0."""
    g = {}
    for y in range(h + 1):
        for x in range(w + 1):
            if wall and y > x:
                g[x, y] = 0
            elif x == 0 and y == 0:
                g[x, y] = 1
            else:
                g[x, y] = g.get((x - 1, y), 0) + g.get((x, y - 1), 0)
    return g


# --- Main question: brute force over all 720 labelled orders ---
p, perms, marbles = brute(3, 3)
assert p == F(1, 4) == CHOICES[CORRECT_INDEX]
# each of the 20 colour orders appears exactly 3! * 3! = 36 times -> colour orders equally likely
counts = {}
for pr in perms:
    k = "".join(marbles[i] for i in pr)
    counts[k] = counts.get(k, 0) + 1
assert len(counts) == 20 and set(counts.values()) == {36}

# --- Solution 1: the list ---
orders = color_orders(3, 3)
assert len(orders) == 20 == comb(6, 3) == 6 * 5 * 4 // (3 * 2 * 1)
good = [o for o in orders if never_behind(o)]
TREE = ["RRRBBB", "RRBRBB", "RRBBRB", "RBRRBB", "RBRBRB"]   # orders one..five in the narrated order
assert sorted(good) == sorted(TREE) and len(TREE) == 5
assert all(o[0] == "R" for o in good)                         # first draw must be red
assert never_behind("RB") and not never_behind("RBB")         # after R,B (tie) the third must be red
assert "RRBB" + "RB" in TREE and not never_behind("RRBBB")    # tie after RRBB -> red then blue
assert F(len(good), 20) == F(1, 4)

# --- Solution 2: grid with a wall ---
g = grid(3, 3)
assert [g[x, 0] for x in range(4)] == [1, 1, 1, 1]
assert [g[x, 1] for x in range(1, 4)] == [1, 2, 3] and g[0, 1] == 0
assert [g[x, 2] for x in range(2, 4)] == [2, 5] and g[1, 2] == 0
assert g[3, 3] == 5 and g[2, 3] == 0
assert grid(3, 3, wall=False)[3, 3] == 20
FREE = grid(3, 3, wall=False)
assert [FREE[x, 1] for x in range(4)] == [1, 2, 3, 4]
assert [FREE[x, 2] for x in range(4)] == [1, 3, 6, 10]
assert [FREE[x, 3] for x in range(4)] == [1, 4, 10, 20]

# --- Traps ---
assert F(1, 20) == F(sum(o == "RRRBBB" for o in orders), 20)              # only reds first
bad = 20 - len(good)
assert bad == 15 and F(len(good), bad) == F(1, 3)                         # good / bad (odds)
assert F(sum(o[0] == "R" for o in orders), 20) == F(1, 2)                 # only checked draw one
assert not never_behind("RBB")                                            # sneaks ahead later
assert F(20, 6) == F(10, 3) and F(20, 3).denominator == 3                 # 3 1/3 and 6 2/3: not whole
for c in CHOICES:
    assert (c * 20).denominator == 1 or c in (F(1, 6), F(1, 3))
assert all(c != p for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)

# --- Variant: 4 red, 2 blue ---
pv, _, _ = brute(4, 2)
assert pv == F(3, 5)
gv = grid(4, 2)
assert [gv[x, 0] for x in range(5)] == [1] * 5
assert [gv[x, 1] for x in range(1, 5)] == [1, 2, 3, 4]
assert [gv[x, 2] for x in range(2, 5)] == [2, 5, 9]
assert comb(6, 2) == 15 == 6 * 5 // (2 * 1)
assert F(9, 15) == F(3, 5) == F(sum(never_behind(o) for o in color_orders(4, 2)), 15)

# --- Narration invariants ---
n = json.loads((HERE / "narration.json").read_text())
lines = [ln for s in n["scenes"] for ln in s["lines"]]
assert 50 <= len(lines) <= 60, len(lines)
assert lines.count("Hi, I'm Vantee.") == 1 and n["scenes"][0]["lines"][0] != "Hi, I'm Vantee."
assert sum("Vantee" in ln for ln in lines) == 1
assert len(n["scenes"][0]["lines"]) <= 2 and n["scenes"][0]["chapter"] == "The question"
for s in n["scenes"]:
    if s.get("kind") == "pause":
        assert s["hold"] == 5, s["id"]
for ln in lines:
    cap = re.sub(r"<[^>]+>\s*", "", ln)
    assert len(cap) <= 100, (len(cap), cap)
    assert not re.search(r"\d", cap.replace("AMC 8", "")), cap         # spoken form only
    assert not re.search(r"\b(obviously|clearly|simply)\b", cap, re.I), cap
for bad_word in ("R's", "B's"):
    assert all(bad_word not in ln for ln in lines)

TITLE = "AMC 8 Practice: Marble Probability and Grid Paths — Red Never Behind?"
assert len(TITLE) <= 70, len(TITLE)

print("answer 1/4 (choice C): 5 good of 20 colour orders; labelled brute force 180/720")
print("grid 3x3 with wall -> 5, without -> 20; traps 1/20, 1/3 = 5/15, 1/2, 20/6 and 20/3 not whole")
print("variant 4R 2B -> 9/15 = 3/5;", len(lines), "lines; title", len(TITLE), "chars")
print("all checks pass")
