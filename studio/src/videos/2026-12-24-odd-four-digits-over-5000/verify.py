"""Verify amc_practice_amc8_counting_template:c1-122: odd four-digit numbers > 5000 with four different digits."""
import sys; sys.dont_write_bytecode = True
import json, os, re, sys
from itertools import combinations, combinations_with_replacement, permutations, product
from math import comb, prod
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../../.claude/skills/math-explainer/scripts"))
import tts
N = json.load(open(os.path.join(HERE, "narration.json")))
SC = {s["id"]: [re.sub(r"\s*<[^>]+>\s*", " ", l) for l in s["lines"]] for s in N["scenes"]}
def num(scene, i):
    """The numbers SPOKEN in a line, in order (derived from the narration, digits spoken one by one stay separate)."""
    t = re.sub(r"\bone\b", "1", tts.digits(SC[scene][i].replace("AMC 8", "AMC")), flags=re.I)
    t = re.sub(r"\btwo\b", "2", t, flags=re.I)
    W = dict(zip("three four five six seven eight nine ten".split(), range(3, 11)))
    t = re.sub(r"\b(" + "|".join(W) + r")\b", lambda m: str(W[m[1].lower()]), t, flags=re.I)
    return [int(x) for x in re.findall(r"\d+", t.replace(",", " ").replace("-digit", " "))]
def bank(qid):
    d = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"))
    q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == qid)
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, ci = bank("c1-122")
def hits(lo, hi): return [n for n in range(lo + 1, hi) if n % 2 and len(set(str(n))) == len(str(n))]
H = hits(5000, 10_000)
assert len(H) == 1232 == CH[ci] and ci == 2
assert 7043 in H and 6163 not in H and str(6163).count("6") == 2
assert min(n for n in range(5000, 10_000) if n % 2) > 5000                    # five is a safe first digit
first, last = sorted({n // 1000 for n in H}), sorted({n % 10 for n in H})
assert first == num("slots", 1) == [5, 6, 7, 8, 9] and last == num("slots", 3) == [1, 3, 5, 7, 9]
both = sorted(set(first) & set(last))
assert both == [5, 7, 9] == num("slots", 4)[:3]

# Solution 1: cases by the first digit
odd = [n for n in H if n // 1000 % 2]; even = [n for n in H if n // 1000 % 2 == 0]
assert len(odd) == 672 == 3 * 4 * 8 * 7 and len(even) == 560 == 2 * 5 * 8 * 7 and 672 + 560 == 1232
assert num("case-odd", 3) == [3, 4, 3 * 4, 8, 96, 7, 672] and num("case-even", 1) == [2, 5, 10, 8, 80, 7, 560]

# Solution 2: 5 x 5 grid of (first, last)
grid = list(product(first, last)); pairs = sorted({(n // 1000, n % 10) for n in H})
assert len(grid) == 25 and [p for p in grid if p not in pairs] == [(d, d) for d in both] and len(pairs) == 22
assert all(sum((n // 1000, n % 10) == p for n in H) == 56 for p in pairs) and 22 * 50 == 1100 and 22 * 6 == 132 and 1100 + 132 == 1232

# Traps, as spoken
assert 5 * 4 * 56 == CH[0] == 1120                                             # A: four odd endings every time
assert 25 * 56 == CH[4] == 1400 and 5125 % 2 and 5125 > 5000 and str(5125).count("5") == 2   # E (bank): five every time
assert (25 - 1) * 56 == CH[3] == 1344                                          # D: one matching pair removed
assert CH[1] == 1200 and 1200 % 56 and 21 * 56 == 1176 < 1200 < 22 * 56        # B: not a multiple of 56

# Variant: odd, three digits, over 600, all different
W = hits(600, 1000); vp = {(n // 100, n % 10) for n in W}
assert len(W) == 144 == num("variant-answer", 3)[0] and 4 * 5 == 20 and len(vp) == 18 and 18 * 8 == 144
assert sorted(set(range(6, 10)) & {1, 3, 5, 7, 9}) == [7, 9] and all(sum((n // 100, n % 10) == p for n in W) == 8 for p in vp)
# Every number SPOKEN in these lines, in order, against the values derived above
def said(scene, i, *want): assert num(scene, i) == list(want), (scene, i, num(scene, i), want)
said("asked", 0, 7043, 5000, 4); said("asked", 1, 6163, 6); said("case-odd", 0, 1, 5, 7, 9, 3, 4); said("case-even", 0, 2, 6, 8, 2, 5)
said("case-even", 2, 1, len(odd), len(even)); said("case-even", 3, len(H)); said("grid", 2, 5, 5, 7, 7, 9, 9); said("grid", 3, 25, 3, 22)
said("grid", 4, 8, 7, 56); said("grid", 5, 22, 50, 1100, 22, 6, 132); said("grid", 6, len(H))
said("traps", 0, CH[0], 4); said("traps", 2, CH[4], 5, 25, 56); said("traps", 3, 5125, 2); said("traps", 4, CH[3], 1); said("traps", 5, 24, 56, 5, 7, 9, 3)
said("traps", 6, CH[1], 56, 56); said("traps", 7, 21, 1176, 1, 1200); said("variant-answer", 1, 4, 5, 20, 7, 9, 2, 18); said("variant-answer", 2, 8, 18, 8)
print("ok: 1232 (C), variant 144")
