"""Verify 2026-11-18-lamp-shadow-walk (amc_practice_amc8_geometry_template:c1-615).

Setup (feet, post at x = 0): lamp height H, Zoe (5 ft) at distance d from the post,
shadow s on the far side. The ray from the lamp top through her head hits the ground
at the shadow tip x = d + s.  Similar triangles: H / (d + s) = 5 / s.
All arithmetic in Fractions, so nothing is rounded.
"""
import json
import pathlib
from fractions import Fraction as F

BANK = pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")
CHOICES = [9, 10, 12, 15, 20]


def bank_question():
    data = json.loads(BANK.read_text())
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    for q in qs:
        if q.get("id") == "c1-615":
            return q
    raise SystemExit("question c1-615 not found")


def shadow(H, h, d):
    """Shadow length of a person of height h standing d from a lamp of height H."""
    return F(h) * d / (F(H) - h)


def solve(h, s1, walk, s2):
    """Brute force: lamp heights H (in 1/4 ft up to 200 ft) and start distances d
    (in 1/4 ft up to 200 ft) giving both shadows."""
    hits = []
    for H4 in range(4 * h + 1, 800 + 1):
        H = F(H4, 4)
        # shadow = h*d/(H-h)  =>  d = s1*(H-h)/h
        d = F(s1) * (H - h) / h
        if shadow(H, h, d) == s1 and shadow(H, h, d + walk) == s2:
            hits.append((H, d))
    return hits


q = bank_question()
assert [c.strip("\\()") for c in q["choices"]] == [str(c) for c in CHOICES]

# --- original problem ---------------------------------------------------------
h, s1, walk, s2 = 5, 4, 6, 6
hits = solve(h, s1, walk, s2)
assert hits == [(20, 12)], hits
H, d = hits[0]
assert CHOICES[q["correct_index"]] == H == 20
print("answer H =", H, "start distance d =", d, "-> choice", "ABCDE"[q["correct_index"]])

# Solution 1: two similar-triangle equations, 4H = 5(d+4) and 6H = 5(d+12).
assert d + s1 == 16 and d + walk + s2 == 24          # tip positions: d+4, d+12
assert walk + s2 == 12                               # "d plus twelve"
assert 4 * H == 5 * d + 20 and 6 * H == 5 * d + 60   # 5(d+4) = 5d+20, 5(d+12) = 5d+60
assert 6 * H - 4 * H == 2 * H and 60 - 20 == 40 and 2 * H == 40
assert 4 * H == 80 and (80 - 20) == 60 and F(60, 5) == d == 12   # 80 = 5d + 20 -> d = 12
assert F(H, d + s1) == F(5, 4) and H == 20 and d + s1 == 16      # check: 20 to 16 is 5 to 4
assert d + walk == 18 and F(H, d + walk + s2) == F(5, 6)         # 18 away, tip 24, 20 to 24 = 5 to 6

# Solution 2: triangle above her head (tall H-5, flat d) ~ shadow triangle (tall 5, flat s).
for dd in (d, d + walk):
    assert F(shadow(H, h, dd), dd) == F(h, H - h)          # shadow : distance = 5 : (H-5), fixed
assert s2 - s1 == 2 and F(s2 - s1, walk) == F(1, 3)       # 2 extra shadow per 6 extra walk
assert F(h, H - h) == F(1, 3)                             # 5 is one third of H - 5
assert H - h == 15 and h + 15 == H                        # H - 5 = 15, H = 20
assert F(s1) == F(1, 3) * 12 and F(s2) == F(1, 3) * 18    # 4 is 1/3 of 12; 6 is 1/3 of 18

# --- traps (each story reproduces its choice) ------------------------------
assert h + s1 == 9 == CHOICES[0]          # A: height + first shadow
assert s1 + s2 == 10 == CHOICES[1]        # B: add the two shadows
assert d == 12 == CHOICES[2]              # C: her starting distance, not the height
assert H - h == 15 == CHOICES[3]          # D: lamp above her head; forgot to add 5 back
assert sorted(CHOICES[:4] + [H]) == CHOICES and len(set(CHOICES)) == 5

# Off-scale figure (drawn before the reveal, px, y up): lamp 420, Zoe 150,
# first spot d=189 shadow 105, second d=342 shadow 190. Ray must be straight, and
# measuring the lamp with ANY labelled length as a ruler must not give a choice.
LPX, ZPX = 420, 150
for (dpx, spx) in ((189, 105), (342, 190)):
    assert F(spx, dpx) == F(ZPX, LPX - ZPX)               # lamp top, head, tip collinear
for px, ft in ((ZPX, 5), (105, 4), (342 - 189, 6), (190, 6)):
    est = F(LPX) * ft / px
    assert all(abs(est - c) >= 1 for c in CHOICES), (px, ft, float(est))
    assert min(CHOICES, key=lambda c: abs(c - est)) != H, (px, ft, float(est))

# --- variant: Sam 6 ft, shadow 3, walks 10, shadow 5 -------------------------
vh, vs1, vwalk, vs2 = 6, 3, 10, 5
vhits = solve(vh, vs1, vwalk, vs2)
assert vhits == [(36, 15)], vhits
VH, vd = vhits[0]
assert vs2 - vs1 == 2 and F(2, vwalk) == F(1, 5)          # 2 extra shadow per 10 extra walk
assert F(vh, VH - vh) == F(1, 5) and VH - vh == 30        # 6 is 1/5 of the lamp above his head
assert vh + 30 == VH == 36
assert F(vs1) == F(1, 5) * 15 and vd + vs1 == 18 and F(VH, 18) == F(6, 3)   # check: 36 to 18 is 6 to 3
assert vd + vwalk == 25 and vd + vwalk + vs2 == 30 and F(VH, 30) == F(6, 5)  # 25 away, tip 30
assert VH not in CHOICES
VLPX, SPX = 570, 150                                      # variant drawing, also off-scale
for (dpx, spx) in ((252, 90), (420, 150)):
    assert F(spx, dpx) == F(SPX, VLPX - SPX)
for px, ft in ((SPX, 6), (90, 3), (420 - 252, 10), (150, 5)):
    assert abs(F(VLPX) * ft / px - VH) >= 2, (px, ft)
print("variant H =", VH, "start distance =", vd)
print("all checks pass")
