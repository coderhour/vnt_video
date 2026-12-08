"""Every number in narration.json / on screen for ep 3 "How Close Is Close?" (math-ai): songs on a 0-10 map,
walking distance vs straight-line distance (Pythagorean theorem with squares on the sides), 3 directions, the challenge.
Run: python3 studio/src/videos/2026-12-07-ai-closeness/verify.py"""
from collections import deque
from fractions import Fraction

# 1. The song map: across = how energetic (0 very calm .. 10 full of energy), up = how happy (0 sad .. 10 very happy).
MAP = (0, 10)
SONGS = {'A': (2, 3), 'B': (5, 7), 'C': (8, 3)}  # A = the song you liked
for x, y in SONGS.values():
    assert MAP[0] <= x <= MAP[1] and MAP[0] <= y <= MAP[1]


def across_up(p, q):
    return abs(q[0] - p[0]), abs(q[1] - p[1])


def walking_bfs(p, q, lo=MAP[0], hi=MAP[1]):
    """Fewest grid steps (along grid lines, inside the map) from p to q: brute force, not the formula."""
    seen, todo = {p: 0}, deque([p])
    while todo:
        c = todo.popleft()
        if c == q:
            return seen[c]
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (c[0] + dx, c[1] + dy)
            if lo <= n[0] <= hi and lo <= n[1] <= hi and n not in seen:
                seen[n] = seen[c] + 1
                todo.append(n)


def whole_root(n):
    """The whole number that times itself makes n (brute force), else None."""
    return next((k for k in range(n + 1) if k * k == n), None)


def straight(p, q):
    a, b = across_up(p, q)
    return whole_root(a * a + b * b)


A, B, C = SONGS['A'], SONGS['B'], SONGS['C']
# "From A to C ... eight minus two is six steps. Both at three, zero steps up. Six plus zero: six."
assert across_up(A, C) == (8 - 2, 3 - 3) == (6, 0)
assert walking_bfs(A, C) == 6 + 0 == 6
# try1: "five minus two is three, seven minus three is four, three plus four is seven"
assert across_up(A, B) == (5 - 2, 7 - 3) == (3, 4)
assert walking_bfs(A, B) == 3 + 4 == 7
assert 6 < 7  # "Six beats seven: by walking, Song C wins"
# straight line: C on the same row -> still six; B: 3*3 + 4*4 = 9 + 16 = 25 = 5*5
assert straight(A, C) == 6
assert 3 * 3 == 9 and 4 * 4 == 16 and 9 + 16 == 25 and whole_root(25) == 5 and straight(A, B) == 5
assert 5 < 7  # "it cuts the corner, so it's shorter than seven"
assert 5 < 6  # "Now B wins!" (the answer flips)
print('walking: B', walking_bfs(A, B), 'C', walking_bfs(A, C), '| straight: B', straight(A, B), 'C', straight(A, C))

# the segment A-B's length squared is exactly 25 (coordinates straight from SONGS)
assert (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2 == 25


# 2. The "squares on the sides" drawing (light card, NOT on the map: the slanted square would leave the 0-10 map).
#    Triangle P=(0,0), Q=(3,0), R=(3,4) in card units (y up); right angle at Q.
def area(poly):  # shoelace, exact
    s = sum(Fraction(x1 * y2 - x2 * y1) for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]))
    return abs(s) / 2


P, Q, R = (0, 0), (3, 0), (3, 4)
SQ_ACROSS = [(0, 0), (3, 0), (3, -3), (0, -3)]  # below the across side
SQ_UP = [(3, 0), (7, 0), (7, 4), (3, 4)]  # right of the up side
SQ_SLANT = [(0, 0), (3, 4), (-1, 7), (-4, 3)]  # outward (upper-left) on the slanted side P->R, normal (-4, 3)
assert area(SQ_ACROSS) == 9 and area(SQ_UP) == 16 and area(SQ_SLANT) == 25
for sq in (SQ_ACROSS, SQ_UP, SQ_SLANT):  # really squares: 4 equal sides, square corners
    sides = [(b[0] - a[0], b[1] - a[1]) for a, b in zip(sq, sq[1:] + sq[:1])]
    assert len({dx * dx + dy * dy for dx, dy in sides}) == 1
    assert all(u[0] * v[0] + u[1] * v[1] == 0 for u, v in zip(sides, sides[1:] + sides[:1]))
# the three squares don't overlap the triangle's inside (drawn outward): slant square on the far side of PR from Q
side = lambda p: (R[0] - P[0]) * (p[1] - P[1]) - (R[1] - P[1]) * (p[0] - P[0])
assert side(Q) < 0 and all(side(v) >= 0 for v in SQ_SLANT)
# tiles: the 9 + 16 unit tiles fly into the tilted 5x5 grid of the slanted square: 25 slots, all filled
assert 3 * 3 + 4 * 4 == 5 * 5 == 25
print('squares on the sides:', area(SQ_ACROSS), '+', area(SQ_UP), '=', area(SQ_SLANT))

# Every right triangle (whole-number legs up to 20): area of slant square = sum of the other two (shoelace, not a**2+b**2)
for a in range(1, 21):
    for b in range(1, 21):
        assert area([(0, 0), (a, b), (a - b, b + a), (-b, a)]) == a * a + b * b

# 3. try2: six across, eight up -> 36 + 64 = 100 = 10 * 10; not 14 (walking).
TRY2 = ((3, 1), (9, 9))  # where the builder may draw the two dots (any 6-across, 8-up pair; coordinates NOT said)
assert across_up(*TRY2) == (6, 8)
assert 6 * 6 == 36 and 8 * 8 == 64 and 36 + 64 == 100 and whole_root(100) == 10 and straight(*TRY2) == 10
assert walking_bfs(*TRY2) == 6 + 8 == 14

# 4. Scale-up: a third direction (how loud). Differences 2, 3, 6 -> 4 + 9 + 36 = 49 = 7 * 7.
d = (2, 3, 6)
assert [k * k for k in d] == [4, 9, 36] and sum(k * k for k in d) == 49 and whole_root(49) == 7
# "the triangle trick, used twice": floor diagonal^2 = 4 + 9 = 13, then 13 + 36 = 49 (13 is not a square: not shown)
assert 2 * 2 + 3 * 3 == 13 and whole_root(13) is None and 13 + 6 * 6 == 49
# brute force in 3D: two songs p, q in a 0-10 box with those differences are exactly 7 apart
p3, q3 = (1, 2, 3), (3, 5, 9)
assert tuple(b - a for a, b in zip(p3, q3)) == d and all(0 <= v <= 10 for v in p3 + q3)
assert whole_root(sum((b - a) ** 2 for a, b in zip(p3, q3))) == 7

# 5. Challenge (3 numbers per song, all within the 0-10 scales): P (1, 2, 1), Q (3, 8, 10): gaps 2, 6, 9 -> 11.
#    Wrong choices: 9 (biggest gap), 81 (its square), 17 (walking), 121 (forgot the last step).
CP, CQ = (1, 2, 1), (3, 8, 10)
assert all(0 <= v <= 10 for v in CP + CQ)
gaps = [b - a for a, b in zip(CP, CQ)]
assert gaps == [2, 6, 9] and sum(g * g for g in gaps) == 4 + 36 + 81 == 121
ans = whole_root(121)
assert ans == 11 and sum(gaps) == 17
CHOICES = [9, 11, 17, 81, 121]
assert [c for c in CHOICES if c == ans] == [11] and CHOICES.index(11) == 1  # B
print('challenge:', ans, '(B)')
print('all checks pass')
