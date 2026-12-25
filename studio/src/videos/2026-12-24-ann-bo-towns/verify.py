"""Ann from P, Bo from Q meet after 120 min; Ann reaches Q 80 min later. Bo reaches P how many min after meeting? 180 (D)."""
from fractions import Fraction as F
CH = [80, 120, 160, 180, 240]; IDX = 3
def bo_after(meet, ann_after, bo_part):
    """Real distances: Bo's part is walked by Bo in `meet`, by Ann in `ann_after`; then Bo walks Ann's part."""
    bo, ann = F(bo_part, meet), F(bo_part, ann_after)
    ann_part = ann * meet
    # full simulation check: meet where the positions agree
    road = ann_part + bo_part
    assert road / (ann + bo) == meet and road / ann == meet + ann_after
    return road / bo - meet
MEET = 2 * 60; assert MEET == 120
assert {bo_after(MEET, 80, L) for L in range(100, 9000, 37)} == {180}
assert CH[IDX] == 180
# minute-by-minute walk: Bo's part 4800 m -> Bo 40 m/min, Ann 60 m/min
p, q, t = 0, 12000, 0
while p < q: t += 1; p += 60; q -= 40
assert t == 120 and p == q == 7200
while p < 12000: t += 1; p += 60
assert t - 120 == 80
t = 120
while q > 0: t += 1; q -= 40
assert t - 120 == 180
# solution 1
assert 80 == 2 * 40 and 120 == 3 * 40 and 120 == 60 * 2 and 60 * 3 == 180 and 180 > 120
# solution 2
assert 120 * 120 == 14400 and F(14400, 80) == 180 and F(80, 120) == F(120, 180) and 120**2 == 80 * 180
# traps
assert CH[0] == 80 and CH[1] == MEET
assert 120 - 80 == 40 and 120 + 40 == CH[2] == 160
k = 2                                     # E: Ann twice as fast as Bo
assert 120 * k == CH[4] == 240 and F(120, k) == 60 != 80
# variant: 36 and 100 after meeting -> meet after 60
assert 36 * 100 == 3600 and [t for t in range(1, 500) if t * t == 3600] == [60]
assert [t for t in range(1, 500) if F(t, 36) * t == 100] == [60]
assert bo_after(60, 36, 720) == 100
# off-scale figures. Before the pause P-end : Q-end pieces are 52 : 48 (true 60 : 40)
off = F(52, 100); near = lambda x: min(CH, key=lambda c: abs(c - x))
for est in (120 * off / (1 - off), 80 * off / (1 - off)): assert near(est) != 180
assert F(7200, 12000) == F(3, 5)          # true scale from sol1-parts line 2
assert abs(36 * 1 - 60) > 20              # variant drawn at the midpoint: no hint of 60 (true split 5 : 3)
assert F(60, 96) == F(5, 8)
print("OK 180 (D), variant 60")
