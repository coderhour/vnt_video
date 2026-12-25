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

def L(y, m): return calendar.monthrange(y, m)[1]
def count(y, m, w): return sum(wd(y, m, d) == w for d in range(1, L(y, m)+1))
def first(y, m, w): return next(d for d in range(1, 8) if wd(y, m, d) == w)
def five(y, w): return [calendar.month_name[m] for m in range(1, 13) if count(y, m, w) == 5]
def year(y, w): return sum(count(y, m, w) for m in range(1, 13))
C = [3, 4, 5, 6, 7]
assert wd(2027) == "Friday" and not leap(2027)
F = five(2027, "Sunday"); assert F == ["January", "May", "August", "October"] and len(F) == C[1]
said("January, May, August and October")
for m in range(1, 13):   # the "first Sunday" rule
    assert (count(2027, m, "Sunday") == 5) == (first(2027, m, "Sunday") <= L(2027, m)-28)
S = [wd(2027, m) for m in range(1, 13)]; f = [first(2027, m, "Sunday") for m in range(1, 13)]
assert f == [3, 7, 7, 4, 2, 6, 4, 1, 5, 3, 7, 5], f
said(f"January has 31 days and starts on a {S[0]}. Its first Sunday is day {f[0]}", f"3 weekdays later, on a {S[1]}", f"March starts on a {S[2]} too. Its first Sunday is day {f[2]}",
     f"April starts on a {S[3]}: day {f[3]}", f"May starts on a {S[4]}: day {f[4]}", f"June starts on a {S[5]}, and July on a {S[6]}. First Sundays: day {f[5]} and day {f[6]}",
     f"August starts on a {S[7]}", f"September starts on a {S[8]}: day {f[8]}", f"October starts on a {S[9]}", f"November is a {S[10]} start: day {f[10]}", f"December starts on a {S[11]}: day {f[11]}")
said("After 31 days, move 3 weekdays. After 30 days, move 2.")
assert all((W.index(S[m])-W.index(S[m-1])) % 7 == {31: 3, 30: 2, 28: 0}[L(2027, m)] for m in range(1, 12))
# solution 2
assert 365 == 52*7+1 and wd(2027, 12, 31) == "Friday" and year(2027, "Friday") == 53 and year(2027, "Sunday") == 52
assert 12*4 == 48 and 52-48 == 4 and 5*7+1 == 36 > 31    # six Sundays need 36 days
# traps
M31 = [m for m in range(1, 13) if L(2027, m) == 31]; assert len(M31) == C[4]
assert [calendar.month_name[m] for m in M31 if count(2027, m, "Sunday") < 5] == ["March", "July", "December"]
assert all(f[m-1] > 3 for m in (3, 7, 12)) and 53-48 == C[2] and 48+C[0] == 51 and 48+C[3] == 54
assert [w for w in W if year(2027, w) == 53] == ["Friday"]
assert max(year(y, w) for y in range(2001, 2029) for w in W) == 53
# variant
assert wd(2029) == "Monday" == wd(2029, 12, 31) and not leap(2029) and year(2029, "Monday") == 53 and len(five(2029, "Monday")) == 5 == 53-48
print("ok: 4 (B)", F, "; variant 5", five(2029, "Monday"))
