"""Checks for amc_practice_amc10_mock_test_template:c2-008 and the video's variant. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def bounds(a, b, start="", flips=60):
    """Exact (P(a first), P(b first), P(undecided)) after `flips` more flips, straight from the rules."""
    keep = max(len(a), len(b)) - 1
    live, wa, wb = {start: F(1)}, F(0), F(0)
    for _ in range(flips):
        nxt = {}
        for s, pr in live.items():
            for c in "HT":
                t = s + c
                if t.endswith(a):
                    wa += pr / 2
                elif t.endswith(b):
                    wb += pr / 2
                else:
                    nxt[t[-keep:]] = nxt.get(t[-keep:], 0) + pr / 2
        live = nxt
    return wa, wb, sum(live.values())


def is_chance(a, b, p, start=""):
    """p lies inside exact bounds less than 1e-9 apart (so the game also ends with probability 1)."""
    lo, _, left = bounds(a, b, start, 400)
    assert left < F(1, 10**9) and lo <= p <= lo + left, (a, b, start, float(lo))


# Main question: from the start, after leading tails and right after the first H, Ana's chance is the same p = 1/3
ANA, BEN = "HTH", "HHT"
p = F(1, 3)
for start in ("", "T", "TT", "H", "TH", "HTT"):
    is_chance(ANA, BEN, p, start)
is_chance(ANA, BEN, F(0), "HH")  # Ben is sure after HH
is_chance(BEN, ANA, F(1), "HH")
is_chance(ANA, BEN, F(2, 3), "HT")  # after HT Ana can still lose
is_chance(BEN, ANA, F(2, 3))
assert p == F(1, 4) + F(1, 4) * p and 4 * p == 1 + p and 3 * p == 1

# Cross-check without states: write out every list of 16 flips
wins = {"A": 0, "B": 0, "-": 0}
for f in product("HT", repeat=16):
    w = "".join(f)
    i, j = w.find(ANA), w.find(BEN)
    wins["-" if i == j else "A" if j < 0 or 0 <= i < j else "B"] += 1
assert F(wins["A"], 2**16) <= p <= F(wins["A"] + wins["-"], 2**16)
assert (F(wins["A"], 2**16), F(wins["B"], 2**16)) == bounds(ANA, BEN, "", 16)[:2]

# Solution 2: the four cards after the first H, and the 64 games
assert "H" + "HT" == BEN and "H" + "TH" == ANA  # card HH: Ben is sure (checked above)
is_chance(ANA, BEN, p, "HTT")
assert (64 // 2, 64 // 4, 64 // 4) == (32, 16, 16) and (16 // 2, 16 // 4, 16 // 4) == (8, 4, 4)

# Wrong choices: 1/4 no do-over, 3/8 do-over called 50-50, 2/3 Ben's chance
assert F(1, 2) * F(1, 2) == F(1, 4) and F(1, 4) + F(1, 4) * F(1, 2) == F(3, 8) and 1 - p == F(2, 3)

# Variant: Mia HTTH, Leo HHT -> 1/5; both do-overs (…TH and …TTT) give the same chance again
MIA, LEO = "HTTH", "HHT"
q = F(1, 5)
for start in ("", "H", "HTH", "HTTT"):
    is_chance(MIA, LEO, q, start)
is_chance(MIA, LEO, F(0), "HH")
assert F(1, 2) + F(1, 8) + F(1, 4) + F(1, 8) == 1  # Leo, Mia, TH do-over, TTT do-over
assert q == F(1, 8) / (F(1, 8) + F(4, 8)) and q == F(1, 8) + F(3, 8) * q

# The bank's answer
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-008" and "choices" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)):
                return r


bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    question = find(json.loads(bank.read_text()))
    assert question["choices"][question["correct_index"]] == r"\(\frac{1}{3}\)"

# The script
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("all checks pass: Ana 1/3 (choice B), variant 1/5,", len(lines), "lines")
