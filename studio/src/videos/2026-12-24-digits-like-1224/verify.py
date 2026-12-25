"""Verify amc_practice_amc8_counting_template:c1-129: four-digit numbers whose digits never go down (like 1224)."""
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
CH, ci = bank("c1-129")
EX, BAD, EXS, EXBOX = 1224, 1324, "1224", [1, 2, 0, 1, 0, 0, 0, 0, 0]
def up(n): s = str(n); return all(a <= b for a, b in zip(s, s[1:]))
good = [n for n in range(1000, 10_000) if up(n)]
ANS = len(good)
assert ANS == CH[ci] == 495 and ci == 2 and EX in good and BAD not in good
assert all("0" not in str(n) for n in good)

# Solution 1: rows = length, columns = first digit 1..9
allup = [n for n in range(1, 10_000) if up(n)]
row = {k: [sum(len(str(n)) == k and str(n)[0] == str(d) for n in allup) for d in range(1, 10)] for k in range(1, 5)}
assert all(row[k] == [sum(row[k - 1][d:]) for d in range(9)] for k in (2, 3, 4))
assert row[1] == [1] * 9 and row[2] == list(range(9, 0, -1)) and sum(row[2]) == 45
assert num("table-short", 3) == [2, 8, 7, 6, 1, 9, 8, 1, 45]
assert row[2][6:] == [3, 2, 1] and row[3][6] == 6 and num("table-trick", 1) == [7, 8, 9, 2, 3, 2, 1, 6]
assert num("table-trick", 3) == row[3][::-1] and num("table-four", 1) == row[4][::-1]
assert sum(row[4]) == ANS

# Solution 2: four dots in nine boxes, eight dividers, twelve spots
sets = {"".join(map(str, c)) for c in combinations_with_replacement(range(1, 10), 4)}
assert sets == {str(n) for n in good}                        # one multiset = one number
rows = set()
for c in combinations(range(12), 4):                         # dot spots -> number
    rows.add("".join(str(p - i + 1) for i, p in enumerate(c)))
assert rows == sets and comb(12, 4) == ANS
assert [EXS.count(str(d)) for d in range(1, 10)] == EXBOX
assert num("dots", 2) == [8, 9, 12] and num("dots", 4) == [4, 1, 12, 11, 10, 9]   # "one at a time" reads as 1
assert 4 * 3 * 2 * 1 == 24 and 12 * 11 * 10 * 9 // 24 == ANS == 11 * 5 * 9 and num("dots", 7)[:4] == [11, 5, 9, 495]

# friendly groups use every cell of the row once
g = [(165, 35), (120, 20), (84, 56), (10, 4, 1)]
assert sorted(x for t in g for x in t) == sorted(row[4]) and [sum(t) for t in g] == [200, 140, 140, 15] and 200 + 2 * 140 + 15 == ANS

# Traps, as spoken
assert len({"".join(sorted(p)) for p in permutations("123456789", 4)}) == 9 * 8 * 7 * 6 // 24 == CH[0] == 126   # A: no repeats
assert len(list(combinations(range(10), 4))) == 10 * 9 * 8 * 7 // 24 == CH[1] == 210                            # B: no repeats, zero in
assert sum(up(f"{n:04d}") for n in range(10_000)) == comb(4 + 9, 4) == CH[3] == 715 and up("0124") and int("0124") == 124  # D
assert comb(4 + 10, 4) == CH[4] == 1001                                                                         # E: ten dividers

# Variant: five digits
v = sum(up(n) for n in range(10_000, 100_000))
assert v == 1287 == num("variant-answer", 3)[0] and 5 + 8 == 13 and v not in CH
assert num("variant-answer", 1) == [13, 12, 11, 10, 9, 5, 4, 3, 2, 1] and 13 * 12 * 11 * 10 * 9 // 120 == 13 * 11 * 9 == v
# Every number SPOKEN in these lines, in order, against the values derived above
def said(scene, i, *want): assert num(scene, i) == list(want), (scene, i, num(scene, i), want)
said("table-four", 2, 165, 35, 200); said("table-four", 3, 120, 20, 140, 84, 56); said("table-four", 4, 10, 4, 1, 15, 200, 140, 15); said("table-four", 5, ANS)
said("question", 1, *map(int, EXS)); said("asked", 1, *map(int, str(BAD)), 2, 3); said("forced", 1, 4, 2, 1, 2, 1, *map(int, EXS))
assert sorted("4212") == list(EXS)
said("traps", 0, CH[0], 9, 8, 7, 6, 24); said("traps", 1, CH[1], 10, 9, 8, 7, 24); said("traps", 2, CH[3], 10, 9, 4 + 9)
said("traps", 3, 0, 1, 2, 4, 124, 4); said("traps", 4, CH[4], 10, 4 + 10); said("variant-answer", 0, 9, 5, 5, 8, 13); said("variant-answer", 2, 12, 4, 3, 10, 5, 2, 13, 11, 9)
print("ok: 495 (C), variant", v)
