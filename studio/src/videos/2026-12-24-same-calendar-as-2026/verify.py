import calendar, datetime, json, os
W = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
D = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(D+"/narration.json"))
# captions = the narration with numbers as digits; said() checks a sentence built from the data is really in the script
import sys; sys.path.insert(0, D+"/../../../../.claude/skills/math-explainer/scripts"); import tts
CAP = [N.get("captions", {}).get(l) or tts.caption(l, True) for s in N["scenes"] for l in s["lines"]]
def said(*parts):
    for p in parts: assert any(p in c for c in CAP), p
def wd(y, m=1, d=1): return W[datetime.date(y, m, d).weekday()]
leap = calendar.isleap

def cal(y):  # whole calendar: every (month, day) -> weekday
    return {(m, d): datetime.date(y, m, d).weekday() for m in range(1, 13) for d in range(1, calendar.monthrange(y, m)[1]+1)}
def nxt(y): return next(z for z in range(y+1, y+60) if cal(z) == cal(y))
def moves(a, b): return sum(1+leap(y) for y in range(a, b))
C = [2032, 2033, 2037, 2043, 2054]
assert wd(2026) == "Thursday" and not leap(2026) and nxt(2026) == 2037 == C[2]
for z in range(2027, 2060):  # the two-part test equals "same whole calendar"
    assert (cal(z) == cal(2026)) == (moves(2026, z) % 7 == 0 and not leap(z)) == (wd(z) == "Thursday" and not leap(z))
# walk as spoken
said(f"2027 starts on a {wd(2027)}", f"2028 starts on a {wd(2028)}", f"2029 starts on a {wd(2029)}",
     f"{wd(2030)}, {wd(2031)}, and {wd(2032)} in 2032", f"2033 starts on a {wd(2033)}", f"{wd(2034)}, {wd(2035)}, and {wd(2036)} in 2036")
assert wd(2037) == "Thursday" and [y for y in range(2026, 2038) if leap(y)] == [2028, 2032, 2036]
# solution 2: choice -> years later, leap years passed, moves
T = {z: (z-2026, sum(map(leap, range(2026, z))), moves(2026, z)) for z in C}
assert T[2032] == (6, 1, 7) and T[2033] == (7, 2, 9) and T[2037] == (11, 3, 14), T
said("2032 is 6 years later, and we pass one leap year. 7 moves", "2033 is 7 years later, and we pass 2 leap years. 9 moves", "2037 is 11 years later, and we pass 3. 14 moves")
assert not leap(2037) and [z for z in C if moves(2026, z) % 7 == 0 and not leap(z)] == [2037, 2043, 2054]  # first choice that passes both tests
said("And it's not a leap year, so it fits")
# traps
a, b = cal(2032), cal(2026)
assert leap(2032) and all(a[k] == b[k] for k in b if k[0] <= 2) and all(a[k] == (b[k]+1) % 7 for k in b if k[0] > 2)
assert 2026+7 == 2033                                   # one move per year only
assert cal(2043) == cal(2026) == cal(2054) and 2054-2026 == 28
# variant
assert wd(2027) == "Friday" and not leap(2027) and nxt(2027) == 2038
M = [moves(2027, z) for z in range(2028, 2039)]
assert M == [1, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14] and leap(2028) and leap(2032) and leap(2036) and not leap(2038), M
said("2028 is at 1.", "2029 is at 3", "4, 5, and 6 in 2032", "over 7, to 8", "9, 10, and 11 in 2036", "jump to 13", "makes 14")
print("ok: 2037 (C); variant 2038")
