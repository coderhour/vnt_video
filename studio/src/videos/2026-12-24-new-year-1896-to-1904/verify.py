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

def moves(a, b, leapf=leap): return sum(1+bool(leapf(y)) for y in range(a, b))
C = ["Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
def after(w, n): return W[(W.index(w)+n) % 7]
assert wd(1896) == "Wednesday" and wd(1904) == "Friday" == C[2]
assert moves(1896, 1904) == 9 == (datetime.date(1904,1,1)-datetime.date(1896,1,1)).days - 8*364 and divmod(9, 7) == (1, 2)
assert leap(1896) and not leap(1900) and leap(1904) and 1900 % 4 == 0 == 1900 % 100
assert [k for k in range(1600, 2001) if k % 400 == 0] == [1600, 2000]
said(f"1897, starts on a {wd(1897)}", f"{wd(1898)}, {wd(1899)}, and {wd(1900)} in 1900", f"{wd(1901)} in 1901", f"{wd(1902)} in 1902, and {wd(1903)} in 1903")
assert after("Wednesday", 1) == "Thursday"              # hopped over by the double move
# traps
assert after("Wednesday", moves(1896, 1904, lambda y: False)) == C[1]          # no leap day in 1896: 8
assert after("Wednesday", moves(1896, 1904, lambda y: y % 4 == 0)) == C[3]     # 1900 counted: 10
assert after("Wednesday", 8 + sum(y % 4 == 0 for y in range(1896, 1905))) == C[4]  # and 1904: 11
assert [n for n in range(1, 15) if after("Wednesday", n) == C[0]] == [7, 14]
said("counted leap days in both 1900 and 1904", "8 plus 1 is 9 moves", "like 7 or 14 moves")
# variant
assert wd(1996) == "Monday" and wd(2004) == "Thursday" and moves(1996, 2004) == 10 and divmod(10, 7) == (1, 3)
assert [y for y in range(1996, 2004) if leap(y)] == [1996, 2000]
print("ok: Friday (C); variant Thursday")
