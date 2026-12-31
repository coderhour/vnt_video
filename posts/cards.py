"""Image posts ("x = ?" cards for the Facebook Page, YouTube Posts, TikTok, Pinterest and Xiaohongshu; posted by hand).

Each post is one question that looks like a 5-second answer but has a well-known trap and exactly one right answer
(the figure is drawn to scale, never ambiguous on purpose). POSTS below holds every post: card texts (EN + zh), the
platform post texts, and a figure function; `check` recomputes the answer.

    python3 posts/cards.py            # every post
    python3 posts/cards.py 03         # posts whose folder starts with 03
    python3 posts/cards.py --text     # only post.md + index.html, no card rendering (add a number to limit it)

Writes posts/<NN-slug>/: question-en.png / answer-en.png (1080×1350, 4:5: Facebook + YouTube Posts + TikTok + Pinterest),
question-zh.png / answer-zh.png (1080×1440, 3:4: Xiaohongshu), post.md and index.html (the site's page:
cards + every post text with a Copy button; the list is /posts, `posts_page` in tools/serve.py).
A post with `video=` also needs `pin=`: its Pinterest title, a short name of the puzzle that never gives the answer.

Reading check (required for every new or changed post): open the rendered PNGs, question cards first, EN and zh, and read
each as a stranger scrolling past who sees only the picture, not the post text. Fix, re-render and look again until all pass:
1. The headline asks the question ("How many liters each time?", not "Drain it twice.").
2. One read is enough: full short sentences, one step per line, nothing clipped ("the same number of liters", not "the same again").
3. Every fact needed for the ONE right answer is on the card (full tank, pure juice, first time, ...); it matches `ask_en` / `ask_zh`.
4. The figure agrees with the words and can't be misread (a juice-water mix drawn all blue reads as pure water).
5. Each "?" sits on the thing being asked for, and nothing gives away the answer or calls out the trap.
6. Layout: no word alone on a line, no overlap, nothing cut off, small labels readable on a phone.
7. The zh card sounds natural, not translated.
Then check that the answer cards are right and match the question.
"""
import glob, html, math, os, pathlib, re, shutil, subprocess, sys, tempfile
from PIL import Image

HERE = pathlib.Path(__file__).parent
LOGO = (HERE.parent / "studio/public/brand/logo.svg").read_text()
LEAF = LOGO.replace("<svg ", '<svg style="width:100%;height:100%" ', 1)
# google-chrome, else Playwright's Chromium (or CHROME=/path)
CHROME = os.environ.get("CHROME") or shutil.which("google-chrome") or (sorted(glob.glob(os.path.expanduser("~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome"))) or ["google-chrome"])[-1]
NUNITO = (HERE / "fonts/nunito-latin.woff2").as_uri()  # the videos' font (Google Fonts, OFL), for the wordmark


def brand_mark(s, cn):
    """The videos' logo lockup (BrandMark in studio/src/lib/Brand.tsx) at font size s: leaf + gradient "Vantee"
    + green ".ai" (EN only; China cuts never show the domain), with the smile under "nt"."""
    ai = "" if cn else '<span style="color:#0cc281">.ai</span>'
    return (f'<span style="display:inline-flex;align-items:center;gap:{s / 6}px">'
            f'<span style="height:{s * 1.55}px;width:{s * 1.55}px;margin:{-s * 0.18}px {-s * 0.24}px {-s * 0.18}px 0;display:inline-flex">'
            + LEAF + '</span>'
            f'<span style="position:relative;font-family:VNunito;font-size:{s}px;font-weight:900;line-height:1;letter-spacing:{-s / 84}px">'
            f'<span style="background:linear-gradient(90deg,#8a4dff 0%,#6a6cff 50%,#3c9cf6 100%);-webkit-background-clip:text;color:transparent">Vantee</span>{ai}'
            f'<svg width="{s * 0.75}" height="{s * 0.24}" viewBox="0 0 150 46" style="position:absolute;left:{s * 1.226}px;top:{s * 1.024}px">'
            f'<path d="M10 10 Q75 46 140 10" stroke="#6a6cff" stroke-width="14" fill="none" stroke-linecap="round"/></svg></span></span>')
GREEN, INK, MUTED, RED, VIOLET, BLUE, AMBER = "#0cc281", "#333333", "#8a91a0", "#ef4343", "#7b61ff", "#3c83f6", "#f59f0a"
GSOFT, RSOFT = "rgba(12,194,129,0.22)", "rgba(239,67,67,0.22)"


# ---------- SVG helpers (figures are 900 × 660) ----------
def T(x, y, s, size=44, color=INK, anchor="middle", weight=800, italic=False, font=None):
    f = (f' font-family="{font}"' if font else "") + (' font-style="italic"' if italic else "")
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="{anchor}"'
            f'{f}>{s}</text>')

def L(x1, y1, x2, y2, color=INK, w=8, dash=None, cap="round"):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" stroke-width="{w}" stroke-linecap="{cap}"{d}/>'

def R(x, y, w, h, fill="none", stroke=INK, sw=8, rx=0, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'

def P(points, fill="none", stroke=INK, sw=8):
    pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in points)
    return f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'

def wedge(cx, cy, r, a0, a1, fill=GSOFT, stroke=GREEN, sw=6):
    """Pie wedge between math angles a0 < a1 (degrees, counter-clockwise from east; screen y is down)."""
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1))
    big = 1 if a1 - a0 > 180 else 0
    return f'<path d="M{cx},{cy} L{x0:.1f},{y0:.1f} A{r},{r} 0 {big} 0 {x1:.1f},{y1:.1f} Z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'

def polar(cx, cy, r, a):
    return cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))

def arrow(x1, y1, x2, y2, color=MUTED, w=7):
    a = math.atan2(y2 - y1, x2 - x1)
    h = [(x2, y2), (x2 - 26 * math.cos(a - 0.45), y2 - 26 * math.sin(a - 0.45)), (x2 - 26 * math.cos(a + 0.45), y2 - 26 * math.sin(a + 0.45))]
    return L(x1, y1, x2 - 14 * math.cos(a), y2 - 14 * math.sin(a), color, w) + P(h, color, color, 2)

def svg(body):
    return f'<svg width="900" height="660" viewBox="0 0 900 660">{body}</svg>'


# ---------- figures: fig(answer: bool, zh: bool) -> svg ----------
def fig_clock(ans, zh):
    cx, cy, R0 = 450, 330, 290
    def pt(r, deg):  # clockwise from 12
        return cx + r * math.sin(math.radians(deg)), cy - r * math.cos(math.radians(deg))
    def arc(r, d0, d1, fill, stroke):
        (x0, y0), (x1, y1) = pt(r, d0), pt(r, d1)
        return f'<path d="M{cx},{cy} L{x0:.1f},{y0:.1f} A{r},{r} 0 0 1 {x1:.1f},{y1:.1f} Z" fill="{fill}" stroke="{stroke}" stroke-width="6"/>'
    s = [f'<circle cx="{cx}" cy="{cy}" r="{R0}" fill="#fff" stroke="{INK}" stroke-width="14"/>']
    for m in range(60):
        big = m % 5 == 0
        s.append(L(*pt(R0 - (40 if big else 22), m * 6), *pt(R0 - 10, m * 6), INK, 8 if big else 3))
    for h in range(1, 13):
        x, y = pt(R0 - 84, h * 30)
        s.append(T(x, y + 19, h, 54, weight=700))
    s.append(arc(120, 105, 180, GSOFT, GREEN))
    lx, ly = pt(160, 142.5)
    if ans:
        s.append(arc(168, 90, 105, "rgba(239,67,67,0.25)", RED))
        tx, ty = pt(128, 78)
        s.append(T(tx, ty + 4, "15°", 40, RED, weight=900))
        s.append(T(lx, ly + 16, "75°", 44, GREEN, weight=900))
    else:
        s.append(T(lx, ly + 18, "x", 58, GREEN, weight=900, italic=True))
    s.append(L(cx, cy, *pt(128, 105), INK, 20))
    s.append(L(cx, cy, *pt(178, 180), INK, 12))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="16" fill="{INK}"/>')
    return svg("".join(s))


def fig_grid(ans, zh):
    if not ans:
        x0, y0, c = 210, 90, 160
        s = [R(x0, y0, 3 * c, 3 * c, "#fff", INK, 10)]
        for i in (1, 2):
            s += [L(x0 + i * c, y0, x0 + i * c, y0 + 3 * c, INK, 10, cap="butt"), L(x0, y0 + i * c, x0 + 3 * c, y0 + i * c, INK, 10, cap="butt")]
        return svg("".join(s))
    s, c = [], 66
    def grid(x0, y0):
        g = [R(x0, y0, 3 * c, 3 * c, "#fff", "#b9bfcc", 5)]
        for i in (1, 2):
            g += [L(x0 + i * c, y0, x0 + i * c, y0 + 3 * c, "#b9bfcc", 5, cap="butt"), L(x0, y0 + i * c, x0 + 3 * c, y0 + i * c, "#b9bfcc", 5, cap="butt")]
        return "".join(g)
    xs, y0 = (45, 351, 657), 170
    for x in xs:
        s.append(grid(x, y0))
    for i in range(3):  # 9 small
        for j in range(3):
            s.append(R(xs[0] + i * c + 7, y0 + j * c + 7, c - 14, c - 14, GSOFT, GREEN, 5, 4))
    for k, (i, j, col) in enumerate([(0, 0, BLUE), (1, 0, VIOLET), (0, 1, AMBER), (1, 1, RED)]):  # 4 medium
        o = 6 + k * 5
        s.append(R(xs[1] + i * c + o, y0 + j * c + o, 2 * c - 2 * o, 2 * c - 2 * o, "none", col, 6, 6))
    s.append(R(xs[2] + 8, y0 + 8, 3 * c - 16, 3 * c - 16, "none", RED, 8, 8))  # 1 big
    lab = ("1×1", "2×2", "3×3")
    for x, n, l in zip(xs, ("9", "4", "1"), lab):
        s.append(T(x + 1.5 * c, y0 - 30, l, 40, MUTED))
        s.append(T(x + 1.5 * c, y0 + 3 * c + 100, n, 90, INK, weight=900))
    s.append(T(xs[1] - 47, y0 + 3 * c + 96, "+", 70, MUTED))
    s.append(T(xs[2] - 47, y0 + 3 * c + 96, "+", 70, MUTED))
    return svg("".join(s))


def fig_batball(ans, zh):
    m = (lambda v: f"{v:.2f}元") if zh else (lambda v: f"${v:.2f}" if v >= 1 else f"{round(v * 100)}¢")
    if not ans:
        bat = ('<g transform="translate(300,320) rotate(-35)">'
               f'<rect x="-250" y="-22" width="150" height="44" rx="20" fill="#7a5230"/>'
               f'<rect x="-110" y="-44" width="360" height="88" rx="44" fill="#c98a4b" stroke="#7a5230" stroke-width="6"/>'
               f'<circle cx="-262" cy="0" r="30" fill="#7a5230"/></g>')
        ball = (f'<circle cx="650" cy="300" r="95" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                f'<path d="M585,232 Q630,300 585,368" fill="none" stroke="{RED}" stroke-width="7" stroke-dasharray="12 9"/>'
                f'<path d="M715,232 Q670,300 715,368" fill="none" stroke="{RED}" stroke-width="7" stroke-dasharray="12 9"/>')
        tag = T(450, 560, ("球拍 + 球 = " if zh else "bat + ball = ") + m(1.10), 64, INK, weight=900)
        tag2 = T(450, 630, "球拍比球贵 1 元" if zh else "bat = ball + $1.00", 44, MUTED)
        return svg(bat + ball + tag + tag2)
    s, x0, u = [], 150, 0.05
    small = "5分" if zh else "5¢"
    w5, w100 = 90, 560
    s.append(T(x0 - 20, 205, "球" if zh else "ball", 46, anchor="end"))
    s.append(R(x0, 150, w5, 90, GSOFT, GREEN, 6, 10) + T(x0 + w5 / 2, 210, small, 38, GREEN, weight=900))
    s.append(T(x0 - 20, 355, "球拍" if zh else "bat", 46, anchor="end"))
    s.append(R(x0, 300, w5, 90, GSOFT, GREEN, 6, 10) + T(x0 + w5 / 2, 360, small, 38, GREEN, weight=900))
    s.append(R(x0 + w5, 300, w100, 90, "rgba(123,97,255,0.15)", VIOLET, 6, 10) + T(x0 + w5 + w100 / 2, 360, m(1.00), 46, VIOLET, weight=900))
    s.append(L(x0, 450, x0 + w5 + w100, 450, MUTED, 5) + L(x0, 430, x0, 470, MUTED, 5) + L(x0 + w5 + w100, 430, x0 + w5 + w100, 470, MUTED, 5))
    s.append(T(x0 + (w5 + w100) / 2, 530, ("一共 " if zh else "total ") + m(1.10), 54, INK, weight=900))
    s.append(T(x0 + (w5 + w100) / 2, 610, "两个小块 = 1.10 − 1.00 = 0.10 元" if zh else "2 small parts = $1.10 − $1.00 = 10¢", 40, MUTED))
    return svg("".join(s))


def _tri():
    A, C = (70, 590), (590, 590)
    ab = (C[0] - A[0]) * math.sin(math.radians(70)) / math.sin(math.radians(60))
    B = (A[0] + ab * math.cos(math.radians(50)), A[1] - ab * math.sin(math.radians(50)))
    return A, B, C

def fig_triangle(ans, zh):
    A, B, C = _tri()
    s = [L(20, 590, 880, 590, INK, 8), P([A, B, C], "#fff", INK, 9)]
    s.append(wedge(*A, 70, 0, 50, "rgba(60,131,246,0.18)", BLUE, 5))
    s.append(wedge(*B, 70, 230, 290, "rgba(60,131,246,0.18)", BLUE, 5))
    s.append(wedge(*C, 75, 0, 110, GSOFT, GREEN, 6))
    s.append(T(*polar(*A, 120, 25), "50°", 48, BLUE, weight=900).replace('y="', 'dy="16" y="'))
    s.append(T(*polar(*B, 118, 260), "60°", 48, BLUE, weight=900).replace('y="', 'dy="16" y="'))
    if ans:
        s.append(wedge(*C, 55, 110, 180, "rgba(239,67,67,0.18)", RED, 5))
        s.append(T(*polar(*C, 105, 145), "70°", 40, RED, weight=900).replace('y="', 'dy="14" y="'))
        s.append(T(*polar(*C, 140, 55), "110°", 52, GREEN, weight=900).replace('y="', 'dy="18" y="'))
    else:
        s.append(T(*polar(*C, 125, 55), "x", 64, GREEN, weight=900, italic=True).replace('y="', 'dy="20" y="'))
    return svg("".join(s))


OPS = [("20", 170), ("+", 96), ("20", 170), ("×", 96), ("0", 92), ("+", 96), ("1", 92)]

def fig_ops(ans, zh):
    total = sum(w for _, w in OPS)
    x, cs = 450 - total / 2, []
    for t, w in OPS:
        cs.append((t, x + w / 2)); x += w
    y = 250 if ans else 340
    s = []
    if ans:
        x1, x2 = cs[2][1] - 85, cs[4][1] + 50
        s.append(R(x1, y - 105, x2 - x1, 135, RSOFT, RED, 6, 18))
        s.append(arrow((x1 + x2) / 2, y + 40, (x1 + x2) / 2, y + 120, RED))
        s.append(T((x1 + x2) / 2, y + 210, "0", 110, RED, weight=900, font="DejaVu Serif"))
        s.append(T(450, y + 350, "20 + 0 + 1 = 21", 96, GREEN, weight=900, font="DejaVu Serif"))
        s.append(T(450, 70, "× 先算" if zh else "× comes first", 44, MUTED))
    for t, cx in cs:
        s.append(T(cx, y, t, 104, INK, weight=900, font="DejaVu Serif"))
    if not ans:
        s.append(T(450, y + 150, "不用计算器" if zh else "No calculator", 44, MUTED))
    return svg("".join(s))


def fig_fence(ans, zh):
    gx0, gx1, gy, pxm = 90, 810, 400, 36  # 20 m over 720 px
    s = [L(40, gy, 860, gy, "#9b7b55", 10)]
    def post(m, n=None, col=INK):
        x = gx0 + m * pxm
        out = R(x - 11, gy - 170, 22, 170, "#c98a4b", "#7a5230", 5, 4)
        if n:
            out += f'<circle cx="{x}" cy="{gy - 215}" r="30" fill="{GREEN}"/>' + T(x, gy - 201, n, 38, "#fff", weight=900)
        return out
    def dim(m0, m1, y, label, col=MUTED):
        a, b = gx0 + m0 * pxm, gx0 + m1 * pxm
        return (L(a, y, b, y, col, 4) + L(a, y - 16, a, y + 16, col, 4) + L(b, y - 16, b, y + 16, col, 4)
                + T((a + b) / 2, y + 50, label, 40, col, weight=800))
    if ans:
        s.append(R(gx0, gy - 130, 720, 14, "#e0c39a", "none", 0) + R(gx0, gy - 70, 720, 14, "#e0c39a", "none", 0))
        for i, m in enumerate(range(0, 21, 4), 1):
            s.append(post(m, i))
        for g in range(5):
            s.append(dim(g * 4 + 0.3, g * 4 + 3.7, gy + 40, "4 m" if not zh else "4米", BLUE))
        s.append(dim(0, 20, gy + 160, "20 m" if not zh else "20米", INK))
    else:
        s.append(R(gx0, gy - 130, 4 * pxm, 14, "#e0c39a", "none", 0) + R(gx0, gy - 70, 4 * pxm, 14, "#e0c39a", "none", 0))
        s.append(L(gx0 + 4 * pxm + 20, gy - 100, gx1 - 20, gy - 100, MUTED, 6, "4 18"))
        s.append(post(0) + post(4) + post(20))
        s.append(T(gx0 + 12 * pxm, gy - 140, "?", 90, GREEN, weight=900))
        s.append(dim(0, 4, gy + 40, "4 m" if not zh else "4米", BLUE))
        s.append(dim(0, 20, gy + 160, "20 m" if not zh else "20米", INK))
    return svg("".join(s))


def fig_fraction(ans, zh):
    x0, y0, a = 210, 90, 480
    h = a / 2
    s = [R(x0, y0, a, a, "#fff", INK, 10)]
    s.append(P([(x0 + h, y0 + h), (x0 + h, y0 + a), (x0 + a, y0 + a)], "rgba(12,194,129,0.55)", "none", 0))
    if ans:
        for p, q in [((x0, y0 + h), (x0 + h, y0 + h)), ((x0, y0), (x0 + h, y0 + h)), ((x0 + h, y0), (x0 + a, y0 + h)), ((x0, y0 + h), (x0 + h, y0 + a))]:
            s.append(L(*p, *q, RED, 5, "14 10"))
        k = 1
        for qx, qy in [(0, 0), (1, 0), (0, 1), (1, 1)]:
            for cx3, cy3 in [(1, 2), (2, 1)]:
                cx, cy = x0 + qx * h + cx3 * h / 3, y0 + qy * h + cy3 * h / 3
                s.append(T(cx, cy + 16, k, 46, GREEN if (qx, qy, cx3) == (1, 1, 1) else MUTED, weight=900)); k += 1
    s.append(L(x0 + h, y0, x0 + h, y0 + a, INK, 8, cap="butt"))
    s.append(L(x0 + h, y0 + h, x0 + a, y0 + h, INK, 8, cap="butt"))
    s.append(L(x0 + h, y0 + h, x0 + a, y0 + a, INK, 8))
    s.append(R(x0, y0, a, a, "none", INK, 10))
    return svg("".join(s))


def fig_percent(ans, zh):
    m = (lambda v: f"{v}元") if zh else (lambda v: f"${v}")
    def tag(cx, label, col=INK, fill="#fff"):
        x, y, w, hh = cx - 115, 230, 230, 150
        return (f'<path d="M{x + 40},{y} H{x + w} V{y + hh} H{x + 40} L{x},{y + hh / 2} Z" fill="{fill}" stroke="{col}" stroke-width="8" stroke-linejoin="round"/>'
                f'<circle cx="{x + 42}" cy="{y + hh / 2}" r="12" fill="none" stroke="{col}" stroke-width="6"/>'
                + T(cx + 26, y + hh / 2 + 21, label, 50 if label.endswith("元") else 58, col, weight=900))
    if ans:
        s = [tag(140, m(100)), tag(450, m(150)), tag(760, m(75), GREEN, "#e6f9f1")]
        s += [arrow(262, 305, 330, 305, BLUE), arrow(572, 305, 640, 305, RED)]
        s += [T(296, 200, "+50%", 46, BLUE, weight=900), T(606, 200, "−50%", 46, RED, weight=900)]
        s += [T(296, 470, "+ 50", 42, BLUE), T(606, 470, "− 75", 42, RED)]
        s += [T(450, 590, "150 的一半 = 75" if zh else "half of 150 is 75, not 50", 46, MUTED)]
        return svg("".join(s))
    s = [tag(140, m(100)), tag(760, "?", GREEN, "#e6f9f1")]
    s += [arrow(262, 305, 440, 305, BLUE), arrow(462, 305, 640, 305, RED)]
    s += [T(351, 250, "+50%", 52, BLUE, weight=900), T(551, 250, "−50%", 52, RED, weight=900)]
    s += [T(351, 380, "涨价" if zh else "up", 40, BLUE), T(551, 380, "降价" if zh else "down", 40, RED)]
    return svg("".join(s))


def fig_log(ans, zh):
    def log(y, cuts, nums=False):
        x0, w, hh = 90, 700, 110
        out = (f'<rect x="{x0}" y="{y}" width="{w}" height="{hh}" rx="20" fill="#c98a4b" stroke="#7a5230" stroke-width="6"/>'
               f'<ellipse cx="{x0 + w}" cy="{y + hh / 2}" rx="26" ry="{hh / 2}" fill="#e8c193" stroke="#7a5230" stroke-width="6"/>'
               f'<ellipse cx="{x0 + w}" cy="{y + hh / 2}" rx="11" ry="{hh / 5}" fill="none" stroke="#a5703c" stroke-width="4"/>')
        for i in range(1, cuts + 1):
            cx = x0 + w * i / (cuts + 1)
            out += L(cx, y - 18, cx, y + hh + 18, RED, 7, "13 9")
            if nums:
                out += f'<circle cx="{cx}" cy="{y - 42}" r="22" fill="{RED}"/>' + T(cx, y - 31, i, 30, "#fff", weight=900)
        return out
    if ans:
        s = [log(100, 3, True), T(450, 280, "3 刀 = 12 分钟 → 每刀 4 分钟" if zh else "3 cuts = 12 min → 4 min per cut", 42, INK),
             log(430, 7, True), T(450, 610, "8 段要 7 刀：7 × 4 = 28 分钟" if zh else "8 pieces = 7 cuts: 7 × 4 = 28 min", 42, GREEN, weight=900)]
    else:
        s = [log(110, 3), T(450, 290, "4 段 → 12 分钟" if zh else "4 pieces → 12 min", 46, INK, weight=900),
             log(400, 0), T(450, 580, "8 段 → ? 分钟" if zh else "8 pieces → ? min", 46, GREEN, weight=900)]
    return svg("".join(s))


def fig_square2(ans, zh):
    cm = "厘米" if zh else " cm"
    a = 140
    sx, sy = 170, 330
    bx, by = 400, 190
    s = [R(sx, sy, a, a, "rgba(60,131,246,0.15)", BLUE, 8), R(bx, by, 2 * a, 2 * a, GSOFT, GREEN, 8)]
    s += [T(sx + a / 2, sy + a + 56, f"3{cm}", 40, BLUE), T(sx - 18, sy + a / 2 + 14, f"3{cm}", 40, BLUE, anchor="end")]
    s += [T(bx + a, by + 2 * a + 56, f"6{cm}", 40, GREEN), T(bx + 2 * a + 18, by + a + 14, f"6{cm}", 40, GREEN, anchor="start")]
    if ans:
        s += [L(bx + a, by, bx + a, by + 2 * a, GREEN, 5, "14 10"), L(bx, by + a, bx + 2 * a, by + a, GREEN, 5, "14 10")]
        s += [T(sx + a / 2, sy + a / 2 + 18, "9", 54, BLUE, weight=900)]
        for i in range(2):
            for j in range(2):
                s.append(T(bx + a / 2 + i * a, by + a / 2 + 18 + j * a, "9", 54, GREEN, weight=900))
        s.append(T(450, 620, "4 个小正方形放得下" if zh else "4 small squares fit inside", 44, MUTED))
    else:
        s += [T(bx + a, by + a + 26, "?", 90, GREEN, weight=900)]
    return svg("".join(s))


# ---------- Fun Math figures (posts 11-16, the Fun Math shorts' questions, banks/math_fun_facts.json) ----------
def fig_birthday(ans, zh):
    if not ans:  # a 365-day calendar, two days the same
        c, x0, y0, s = 30, 75, 40, []
        for d in range(365):
            x, y = x0 + (d % 25) * c, y0 + (d // 25) * c
            hit = d in (47, 211)
            s.append(R(x + 3, y + 3, c - 6, c - 6, RED if hit else "#e3e6ee", "none", 0, 5))
        s.append(T(450, 560, "365 天的生日，几个人里有两人同一天？" if zh else "365 possible birthdays", 44, MUTED))
        s.append(T(450, 630, "超过 50% 的机会" if zh else "better than a 50% chance of a match?", 44, MUTED))
        return svg("".join(s))
    cx, cy, r = 450, 290, 255  # 23 people, all 253 pairs
    pts = [polar(cx, cy, r, 90 + i * 360 / 23) for i in range(23)]
    s = [L(*pts[i], *pts[j], VIOLET, 1.6) for i in range(23) for j in range(i + 1, 23)]
    s += [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="{GREEN}"/>' for x, y in pts]
    s.append(T(450, 630, "23 人 → 253 对" if zh else "23 people → 253 pairs", 52, VIOLET, weight=900))
    return svg("".join(s))


def fig_rope(ans, zh):
    def ring(cx, cy, r, fill, label=None, gap=26):
        g = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{BLUE}" stroke-width="6"/>',
             f'<circle cx="{cx}" cy="{cy}" r="{r + gap}" fill="none" stroke="{AMBER}" stroke-width="8"/>',
             L(cx, cy - r - 4, cx, cy - r - gap + 4, GREEN if ans else RED, 6)]
        if label:
            g.append(T(cx + 22, cy - r - gap / 2 + 14, label, 40, GREEN if ans else RED, anchor="start", weight=900))
        return "".join(g)
    if not ans:
        s = [ring(450, 340, 220, "#dbeafe", ("空隙 = ?" if zh else "gap = ?"), 34)]
        s.append(T(450, 350, "地球" if zh else "Earth", 56, BLUE, weight=900))
        s.append(T(450, 410, "绳子 +1 米" if zh else "rope + 1 m", 44, AMBER, weight=900))
        s.append(T(450, 650, "（空隙画大了）" if zh else "(gap drawn much bigger than real)", 32, MUTED))
        return svg("".join(s))
    s = [ring(260, 330, 190, "#dbeafe", "16 cm" if not zh else "16厘米"), ring(700, 330, 70, "#fde2c4", "16 cm" if not zh else "16厘米")]
    s += [T(260, 345, "地球" if zh else "Earth", 48, BLUE, weight=900), T(700, 450, "篮球" if zh else "basketball", 40, AMBER, weight=900)]
    s.append(T(450, 620, "任何圆，绳子 +1 米，空隙都一样" if zh else "any circle, + 1 m of rope: same gap", 42, MUTED))
    return svg("".join(s))


def fig_ring(ans, zh):
    """Hoop radius 10, ring radius 2, to scale (30 px per unit). Answer: the ring at each quarter of the trip;
    rolling inside, it spins at −(10 − 2)/2 = −4× the center's angle, so its arrow points up again at every quarter."""
    cx, cy, u = 450, 330, 30
    s = [f'<circle cx="{cx}" cy="{cy}" r="{10 * u}" fill="#fff" stroke="{INK}" stroke-width="12"/>']
    def ring(a, label=None):
        x, y = polar(cx, cy, 8 * u, a)
        g = [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{2 * u}" fill="#ede8ff" stroke="{VIOLET}" stroke-width="8"/>', arrow(x, y + 34, x, y - 40, VIOLET, 7)]
        if label:
            lx, ly = polar(cx, cy, 4.6 * u, a)
            g.append(T(lx, ly + 16, label, 46, GREEN, weight=900))
        return "".join(g)
    if not ans:
        s.append(L(cx, cy, cx + 10 * u, cy, MUTED, 5, dash="14 12"))
        s.append(T(cx + 5 * u, cy - 16, "10", 48, INK, weight=900))
        s.append(f'<circle cx="{cx}" cy="{cy}" r="7" fill="{INK}"/>')
        s.append(ring(270))
        s.append(L(cx, cy + 8 * u, cx + 2 * u, cy + 8 * u, MUTED, 5))
        s.append(T(cx + 2 * u + 14, cy + 8 * u + 14, "2", 42, VIOLET, anchor="start", weight=900))
        s.append(T(cx, cy - 130, "贴着里面滚一圈 ↺" if zh else "rolls all the way around ↺", 38, MUTED, weight=800))
        return svg("".join(s))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{8 * u}" fill="none" stroke="{GREEN}" stroke-width="5" stroke-dasharray="14 12"/>')
    for k, a in enumerate((0, 90, 180, 270)):
        s.append(ring(270 + a + 90, str(k + 1)) if k < 3 else ring(270, "4"))
    s += [T(cx, cy - 6, "圆心的路" if zh else "center's path", 32, GREEN, weight=800), T(cx, cy + 34, "半径 8" if zh else "radius 8", 32, GREEN, weight=800)]
    return svg("".join(s))


def fig_stairs(ans, zh):
    """Staircase of 15 unit squares, rows 5-4-3-2-1 from the bottom, left-aligned. Answer: the corner trick, each
    square shows how many rectangles have it as their top-right square (column × row, counted from bottom-left)."""
    c, x0, yb = 104, 190, 600  # cell, left edge, bottom edge
    s = []
    for r in range(1, 6):
        for k in range(1, 7 - r):
            x, y = x0 + (k - 1) * c, yb - r * c
            s.append(R(x, y, c, c, GSOFT if ans else "#fff", INK, 7))
            if ans:
                s.append(T(x + c / 2, y + c / 2 + 17, k * r, 48, INK, weight=900))
    if ans:
        s += [T(x0 + (k - 0.5) * c, yb + 46, k, 34, MUTED) for k in range(1, 6)]
        s += [T(x0 - 30, yb - (r - 0.5) * c + 12, r, 34, MUTED) for r in range(1, 6)]
        s.append(T(640, yb - 4.4 * c, "列 × 行" if zh else "column × row", 40, GREEN, weight=900))
    return svg("".join(s))


def fig_dots(ans, zh):
    """20 dots, 4 rows of 5. Answer: one tilted square of each kind (side vectors (1,1): 6 of them, (2,1): 4)."""
    u, x0, y0 = 150, 150, 555
    xy = lambda i, j: (x0 + i * u, y0 - j * u)
    s = []
    if ans:
        for q, fill, col in (([(1, 0), (2, 1), (1, 2), (0, 1)], "rgba(123,97,255,0.18)", VIOLET), ([(1, 1), (3, 0), (4, 2), (2, 3)], "rgba(60,131,246,0.14)", BLUE)):
            s.append(P([xy(*v) for v in q], fill, col, 8))
    s += [f'<circle cx="{xy(i, j)[0]}" cy="{xy(i, j)[1]}" r="17" fill="{INK}"/>' for i in range(5) for j in range(4)]
    return svg("".join(s))


def fig_hexagon(ans, zh):
    """Regular hexagon, side 2, cut into 24 unit triangles (axial lattice, |a|, |b|, |a + b| <= 2). Answer: the two big
    side-3 triangles (one up, one down) that most people miss."""
    cx, cy, u = 450, 330, 140
    xy = lambda a, b: (cx + u * (a + b / 2), cy - u * b * math.sqrt(3) / 2)
    ok = lambda a, b: max(abs(a), abs(b), abs(a + b)) <= 2
    pts = [(a, b) for a in range(-2, 3) for b in range(-2, 3) if ok(a, b)]
    s = [P([xy(*v) for v in ((2, 0), (0, 2), (-2, 2), (-2, 0), (0, -2), (2, -2))], "#fff", INK, 10)]
    s += [L(*xy(a, b), *xy(a + da, b + db), INK, 5) for a, b in pts for da, db in ((1, 0), (0, 1), (-1, 1)) if ok(a + da, b + db)]
    if ans:
        box = [(a, b) for a in range(-3, 3) for b in range(-3, 3)]
        up = [t for t in ([(a, b), (a + 3, b), (a, b + 3)] for a, b in box) if all(ok(*v) for v in t)]
        dn = [t for t in ([(a + 3, b), (a, b + 3), (a + 3, b + 3)] for a, b in box) if all(ok(*v) for v in t)]
        assert len(up) == len(dn) == 1
        s.append(P([xy(*v) for v in up[0]], "rgba(239,67,67,0.12)", RED, 10))
        s.append(P([xy(*v) for v in dn[0]], "rgba(60,131,246,0.12)", BLUE, 10))
    return svg("".join(s))


def rev3(n):
    return int(f"{n:03d}"[::-1])


def fig_1089(ans, zh):
    MONO = "DejaVu Sans Mono"
    if not ans:
        rows = (["1. 选一个三位数：721", "2. 倒过来，大减小：721 − 127", "3. 把结果倒过来，相加", "换一个数试试！"] if zh else
                ["1. Pick a number: 721", "2. Reverse it, subtract: 721 − 127", "3. Reverse the answer, add", "Now try your own number!"])
        s = [T(80, 150 + i * 120, t, 50, MUTED if i == 3 else INK, anchor="start", weight=800) for i, t in enumerate(rows)]
        return svg("".join(s))
    s = []
    for cx, n in ((225, 721), (675, 532)):
        d = n - rev3(n)
        s += [T(cx, 150, f"{n} − {rev3(n)} = {d}", 42, INK, font=MONO), T(cx, 260, f"{d} + {rev3(d)} =", 42, INK, font=MONO),
              T(cx, 390, "1089", 110, GREEN, weight=900, font=MONO)]
    s.append(L(450, 90, 450, 420, "#d8dce6", 4))
    s.append(T(450, 540, "差总是 99 的倍数" if zh else "the difference is always a multiple of 99", 42, MUTED))
    s.append(T(450, 610, "所以永远是 1089" if zh else "so it always ends at 1089", 42, MUTED))
    return svg("".join(s))


def fig_penny(ans, zh):
    if not ans:
        s = [R(60, 180, 330, 200, GSOFT, GREEN, 8, 24), T(225, 300, "100万元" if zh else "$1,000,000", 60, GREEN, weight=900),
             T(225, 440, "现在就给" if zh else "right now", 44, MUTED), T(450, 300, "或" if zh else "or", 52, MUTED),
             f'<circle cx="675" cy="280" r="100" fill="#e8a36a" stroke="#a65f2c" stroke-width="10"/>',
             T(675, 302, "1分" if zh else "1¢", 64, "#6b3b16", weight=900),
             T(675, 440, "每天翻一倍" if zh else "doubles every day", 44, MUTED), T(675, 500, "翻 30 天" if zh else "for 30 days", 44, MUTED)]
        return svg("".join(s))
    top, h, x0, w = 70, 450, 120, 66  # days 21-30, to scale
    base = top + h
    val = lambda d: 2 ** (d - 1) / 100  # dollars (zh: 元)
    s = []
    for i, d in enumerate(range(21, 31)):
        bh = h * val(d) / val(30)
        s.append(R(x0 + i * (w + 10), base - bh, w, bh, "#e8a36a" if d < 30 else GREEN, "none", 0, 6))
        s.append(T(x0 + i * (w + 10) + w / 2, base + 46, d, 34, MUTED, weight=700))
    my = base - h * 1e6 / val(30)
    s.append(L(x0 - 20, my, x0 + 10 * (w + 10), my, RED, 5, "14 10"))
    s.append(T(x0 - 30, my + 12, "100万" if zh else "$1M", 34, RED, anchor="end", weight=900))
    s.append(T(x0 + 9 * (w + 10) - 14, top + 34, "536.9万元" if zh else "$5,368,709", 44, GREEN, anchor="end", weight=900))
    s.append(T(x0 + 2 * (w + 10), 260, "第 20 天：才 5243 元" if zh else "day 20: only $5,243", 40, MUTED, anchor="start"))
    s.append(T(x0 - 30, base + 46, "第" if zh else "day", 34, MUTED, anchor="end", weight=700))
    return svg("".join(s))


def fig_pizza(ans, zh):
    k = 19  # px per inch, both pizzas to scale
    unit = "寸" if zh else "″"
    def pie(cx, cy, d, label):
        r = d / 2 * k
        g = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#f9d27a" stroke="#c98a4b" stroke-width="12"/>']
        for a in range(0, 360, 72):
            x, y = polar(cx, cy, r * 0.55, a + 20)
            g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 0.13:.1f}" fill="#d1503a"/>')
        if ans:
            g.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 0.42:.1f}" fill="#fff" opacity="0.9"/>')
            g.append(T(cx, cy + 16, label, 46 if d > 12 else 40, INK, weight=900))
        return "".join(g)
    s = [pie(250, 310, 18, "254"), pie(650, 180, 12, "113"), pie(650, 440, 12, "113")]
    s += [T(250, 540, f"18{unit}", 52, INK, weight=900), T(790, 195, f"12{unit}", 46, INK, anchor="start", weight=900),
          T(790, 455, f"12{unit}", 46, INK, anchor="start", weight=900)]
    if ans:
        s += [T(250, 620, "254 平方英寸" if zh else "254 sq in", 46, GREEN, weight=900), T(650, 620, "113 + 113 = 226", 46, RED, weight=900)]
    else:
        s.append(T(450, 630, "同样的价钱，同样的厚度" if zh else "same price, same thickness", 44, MUTED))
    return svg("".join(s))


def fig_nines(ans, zh):
    if not ans:
        s = [T(450, 250, "0.999…", 160, INK, weight=900, font="DejaVu Serif"),
             T(450, 340, "9 永远写不完" if zh else "the 9s never end", 44, MUTED)]
        for cx, t in ((240, "比 1 小一点点" if zh else "a bit less than 1"), (660, "正好等于 1" if zh else "exactly 1")):
            s += [R(cx - 190, 420, 380, 110, "#fff", VIOLET, 6, 55), T(cx, 490, t, 42, VIOLET, weight=900)]
        return svg("".join(s))
    rows = [("x = 0.999…", INK), ("10x = 9.999…", INK), ("10x − x = 9.999… − 0.999…", INK), ("9x = 9", INK), ("x = 1", GREEN)]
    s = [T(450, 100 + i * 118, t, 92 if i == 4 else 56, c, weight=900, font="DejaVu Serif") for i, (t, c) in enumerate(rows)]
    return svg("".join(s))


def fig_flash(ans, zh):
    """Static card: the whole sum (the GIF flashes it one number at a time, `flash_fig`); answer: grouped."""
    if not ans:
        s = [T(450, 110 + i * 105, ("+ " if i else "") + f"{FLASH[2 * i]} + {FLASH[2 * i + 1]}", 80, INK, weight=900, font="DejaVu Serif")
             for i in range(4)] + [T(450, 560, "心算，不许用笔" if zh else "in your head, no paper", 44, MUTED)]
        return svg("".join(s))
    th, tens = [n for n in FLASH if n >= 1000], [n for n in FLASH if n < 1000]
    rows = [(f"1000 × {len(th)} = {sum(th)}", BLUE), (" + ".join(map(str, tens)) + f" = {sum(tens)}", VIOLET),
            (f"{sum(th)} + {sum(tens)} = {sum(FLASH)}", GREEN)]
    s = [T(450, 150 + i * 150, t, 64 if i < 2 else 84, c, weight=900, font="DejaVu Serif") for i, (t, c) in enumerate(rows)]
    s.append(T(450, 600, "4090 + 10 = 4100，不是 5000" if zh else "4090 + 10 = 4100, not 5000", 44, RED))
    return svg("".join(s))


def flash_fig(text, k, size=230, color=INK):
    """One GIF frame: `text` big in the middle, k of len(FLASH) progress dots filled."""
    n = len(FLASH)
    dots = "".join(f'<circle cx="{450 + (i - (n - 1) / 2) * 56:.1f}" cy="600" r="16" fill="{VIOLET if i < k else "#dcd6f5"}"/>' for i in range(n))
    return svg((T(450, 330 + size * 0.36, text, size, color, weight=900, font="DejaVu Serif") if text else "") + dots)


# ---------- the posts ----------
FLASH = [1000, 40, 1000, 30, 1000, 20, 1000, 10]  # 17-flash-4100
EN_FOOT_Q, ZH_FOOT_Q = "Answer in the comments 👇", "把答案写在评论区 👇"
# ---------- AMC 8 Core Formula challenge figures (posts 22-31, .claude/skills/math-formula/challenges.json) ----------
def right_mark(x, y, dx, dy, k=26):
    """Right-angle mark at corner (x, y), legs toward unit directions dx and dy."""
    return (f'<path d="M{x + dx[0] * k},{y + dx[1] * k} L{x + (dx[0] + dy[0]) * k},{y + (dx[1] + dy[1]) * k} '
            f'L{x + dy[0] * k},{y + dy[1] * k}" fill="none" stroke="{INK}" stroke-width="4"/>')


def house(cx, yb, col):
    return R(cx - 60, yb - 90, 120, 90, "#fff", col, 7) + P([(cx - 78, yb - 86), (cx, yb - 150), (cx + 78, yb - 86)], "#fff", col, 7)


def fig_trip(ans, zh):
    """Home → aunt at 40, back at 60, 5 hours in all. Answer: 120 = 3 h out + 2 h back."""
    sp = (lambda v: f"{v} 千米/时") if zh else (lambda v: f"{v} mph")
    d = "千米" if zh else "miles"
    s = [house(130, 400, BLUE), house(770, 400, VIOLET), T(130, 450, "家" if zh else "home", 38, BLUE),
         T(770, 450, "姨妈家" if zh else "aunt", 38, VIOLET), L(210, 400, 690, 400, MUTED, 5, "14 10")]
    s += [arrow(220, 250, 680, 250, GREEN, 8), arrow(680, 330, 220, 330, RED, 8),
          T(450, 225, sp(40), 46, GREEN, weight=900), T(450, 380, sp(60), 46, RED, weight=900)]
    if ans:
        s += [T(450, 120, f"120 {d}", 64, INK, weight=900),
              T(450, 535, "去 120 ÷ 40 = 3 小时，回 120 ÷ 60 = 2 小时" if zh else "there: 120 ÷ 40 = 3 h · back: 120 ÷ 60 = 2 h", 38, INK),
              T(450, 605, "3 + 2 = 5 小时 ✓" if zh else "3 h + 2 h = 5 h ✓", 46, GREEN, weight=900)]
    else:
        s += [T(450, 120, f"? {d}", 64, INK, weight=900), T(450, 560, "往返一共 5 小时" if zh else "round trip: 5 hours", 50, INK, weight=900)]
    return svg("".join(s))


def fig_trapezoid(ans, zh):
    """Right trapezoid to scale (unit 36 px): top 9, bottom 15, slanted side 10, two right angles on the left.
    Answer: the height cuts off a 6-8-10 triangle, so the height is 8."""
    u, x0, yb = 36, 180, 540
    yt = yb - 8 * u
    tl, tr, br, bl = (x0, yt), (x0 + 9 * u, yt), (x0 + 15 * u, yb), (x0, yb)
    s = [P([tl, tr, br, bl], GSOFT if ans else "#fff", INK, 8), right_mark(*tl, (1, 0), (0, 1)), right_mark(*bl, (1, 0), (0, -1))]
    s += [T(x0 + 4.5 * u, yt - 22, "9", 50), T(x0 + 7.5 * u, yb + 58, "15", 50), T(x0 + 12 * u + 34, yt + 4 * u - 10, "10", 50, anchor="start")]
    if ans:
        s += [L(tr[0], yt, tr[0], yb, GREEN, 6, "14 10"), right_mark(tr[0], yb, (-1, 0), (0, -1), 22),
              T(tr[0] - 16, yt + 4 * u + 18, "8", 50, GREEN, anchor="end", weight=900),
              T(tr[0] + 3 * u, yb - 18, "6", 42, GREEN, weight=900),
              T(450, 640, "6-8-10 直角三角形，高 = 8" if zh else "a 6-8-10 right triangle: height 8", 40, MUTED)]
    return svg("".join(s))


def fig_walk(ans, zh):
    """9 east, 5 north, 3 east, 11 north (unit 28 px). Answer: 12 east and 16 north in all, so 20 straight."""
    u, x0, y0 = 28, 230, 600
    pts = [(0, 0), (9, 0), (9, 5), (12, 5), (12, 16)]
    xy = [(x0 + a * u, y0 - b * u) for a, b in pts]
    m = "米" if zh else " m"
    s = []
    if ans:
        s += [L(*xy[0], x0 + 12 * u, y0, MUTED, 4, "10 10"), L(x0 + 12 * u, y0, *xy[4], MUTED, 4, "10 10"),
              L(*xy[0], *xy[4], GREEN, 9), T(x0 + 6 * u - 30, y0 - 8 * u - 20, f"20{m}", 56, GREEN, anchor="end", weight=900),
              T(x0, 110, "一共：东 12 · 北 16" if zh else "in all: 12 east · 16 north", 36, MUTED, anchor="start")]
    for (a, b), lab, (dx, dy) in zip(zip(xy, xy[1:]), ("9", "5", "3", "11"), ((0, 50), (24, 14), (0, -22), (24, 14))):
        s.append(arrow(*a, *b, BLUE, 8))
        s.append(T((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy, lab + m, 40, BLUE, anchor="start" if dx else "middle", weight=900))
    s += [f'<circle cx="{xy[0][0]}" cy="{xy[0][1]}" r="14" fill="{INK}"/>', T(xy[0][0] - 24, xy[0][1] + 12, "起点" if zh else "start", 36, INK, anchor="end"),
          f'<circle cx="{xy[4][0]}" cy="{xy[4][1]}" r="14" fill="{RED}"/>']
    if not ans:
        s += [L(*xy[0], *xy[4], RED, 5, "14 12"), T(x0 + 6 * u - 30, y0 - 8 * u - 20, "?", 70, RED, anchor="end", weight=900)]
    s.append(T(760, 90, "北 ↑" if zh else "N ↑", 40, MUTED))
    return svg("".join(s))


def fig_hyp(ans, zh):
    """Right triangle, legs 6 and 8, hypotenuse 10 (unit 56 px), height from the right angle to the hypotenuse.
    Answer: the area two ways, 6 × 8 = 10 × h."""
    u, cx, cy = 56, 200, 560
    C, B, A = (cx, cy), (cx + 8 * u, cy), (cx, cy - 6 * u)
    t = ((C[0] - A[0]) * (B[0] - A[0]) + (C[1] - A[1]) * (B[1] - A[1])) / (10 * u) ** 2
    H = (A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]))
    s = [P([A, B, C], GSOFT if ans else "#fff", INK, 8), right_mark(*C, (1, 0), (0, -1)),
         T(cx - 22, cy - 3 * u + 16, "6", 50, anchor="end"), T(cx + 4 * u, cy + 58, "8", 50),
         T((A[0] + B[0]) / 2 + 26, (A[1] + B[1]) / 2 - 22, "10", 50, anchor="start"),
         L(*C, *H, GREEN if ans else RED, 7, "14 10"),
         T((C[0] + H[0]) / 2 + 22, (C[1] + H[1]) / 2 + 36, "4.8" if ans else "?", 54, GREEN if ans else RED, anchor="start", weight=900)]
    if ans:
        s += [T(860, 120, "面积 = 6 × 8 ÷ 2" if zh else "area = 6 × 8 ÷ 2", 40, MUTED, anchor="end"), T(860, 175, "= 10 × 高 ÷ 2" if zh else "= 10 × height ÷ 2", 40, MUTED, anchor="end")]
    return svg("".join(s))


def fig_garden(ans, zh):
    """Square garden, side 12 (unit 28 px), each side grows by 3. Answer: the new L-shaped strip is two 3 × 12
    strips plus a 3 × 3 corner: 36 + 36 + 9 = 81."""
    u, x0, y0 = 28, 200, 90
    a, b = 12 * u, 3 * u
    m = "米" if zh else " m"
    s = [R(x0, y0, a + b, a + b, "rgba(60,131,246,0.12)", BLUE, 6, dash="16 10"), R(x0, y0, a, a, GSOFT, GREEN, 8)]
    s += [T(x0 + a + b + 20, y0 + a + b / 2 + 14, f"+3{m}", 40, BLUE, anchor="start"),
          T(x0 + a + b / 2, y0 + a + b + 52, f"+3{m}", 40, BLUE)]
    if ans:
        s += [L(x0 + a, y0, x0 + a, y0 + a + b, BLUE, 4), L(x0, y0 + a, x0 + a, y0 + a, BLUE, 4),
              T(x0 + a + b / 2, y0 + a / 2 + 16, "36", 44, BLUE, weight=900), T(x0 + a / 2, y0 + a + b / 2 + 16, "36", 44, BLUE, weight=900),
              T(x0 + a + b / 2, y0 + a + b / 2 + 14, "9", 40, BLUE, weight=900),
              T(x0 + a / 2, y0 + a / 2 + 24, f"12{m}", 70, GREEN, weight=900),
              T(x0 - 20, y0 + a / 2 + 14, "12", 44, GREEN, anchor="end", weight=900)]
    else:
        s += [T(x0 + a / 2, y0 + a / 2 - 10, "原来的花园" if zh else "old garden", 44, GREEN),
              T(x0 + a / 2, y0 + a / 2 + 70, "边长 = ?" if zh else "side = ?", 52, GREEN, weight=900),
              T(780, y0 + 150, "+81", 54, BLUE, weight=900), T(780, y0 + 205, "平方米" if zh else "m²", 40, BLUE)]
    return svg("".join(s))


def fig_diagonals(ans, zh):
    """Regular 12-gon. Question: one sample diagonal. Answer: the 9 diagonals from one corner."""
    cx, cy, r = 450, 330, 270
    v = [polar(cx, cy, r, 90 + 30 * k) for k in range(12)]
    s = [P(v, "#fff", INK, 8)]
    if ans:
        s += [L(*v[0], *v[k], GREEN, 5) for k in range(2, 11)]
        s.append(f'<circle cx="{v[0][0]}" cy="{v[0][1]}" r="16" fill="{GREEN}"/>')
        s.append(T(cx, cy + 40, "9", 110, GREEN, weight=900))
    else:
        s += [L(*v[1], *v[6], RED, 7)]
    s += [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9" fill="{INK}"/>' for x, y in v[1 if ans else 0:]]
    return svg("".join(s))


def cylinder(cx, yb, rpx, hpx, water, label_r, col):
    """Upright cylinder (radius rpx, height hpx px) with water up to `water` px."""
    ry = rpx * 0.22
    yt = yb - hpx
    s = ""
    if water:
        yw = yb - water
        s += (f'<path d="M{cx - rpx},{yw} V{yb} A{rpx},{ry} 0 0 0 {cx + rpx},{yb} V{yw} Z" fill="rgba(60,131,246,0.35)"/>'
              f'<ellipse cx="{cx}" cy="{yw}" rx="{rpx}" ry="{ry}" fill="rgba(60,131,246,0.5)" stroke="{BLUE}" stroke-width="4"/>')
    s += (L(cx - rpx, yt, cx - rpx, yb, col, 7) + L(cx + rpx, yt, cx + rpx, yb, col, 7)
          + f'<path d="M{cx - rpx},{yb} A{rpx},{ry} 0 0 0 {cx + rpx},{yb}" fill="none" stroke="{col}" stroke-width="7"/>'
          + f'<ellipse cx="{cx}" cy="{yt}" rx="{rpx}" ry="{ry}" fill="none" stroke="{col}" stroke-width="7"/>'
          + L(cx, yt, cx + rpx, yt, col, 4) + T(cx + rpx / 2, yt - ry - 14, label_r, 40, col))
    return s


def fig_pour(ans, zh):
    """Radius 4, height 9 full of water → radius 6 (unit 32 px). Answer: depth 4 (16 × 9 = 36 × 4)."""
    u, yb = 32, 600
    s = [cylinder(210, yb, 4 * u, 9 * u, 9 * u, "r = 4", INK), cylinder(640, yb, 6 * u, 9 * u, 4 * u if ans else 0, "r = 6", INK),
         T(210 - 4 * u - 20, yb - 4.5 * u + 16, "9", 50, BLUE, anchor="end", weight=900), arrow(360, 300, 420, 300, MUTED)]
    if ans:
        s += [T(640, yb - 2 * u + 22, "4", 64, GREEN, weight=900), T(450, 80, "4 × 4 × 9 = 6 × 6 × 4", 46, MUTED)]
    else:
        s += [T(640, yb - 2 * u + 22, "?", 70, RED, weight=900), T(640, yb - 4 * u - 30, "水多深？" if zh else "how deep?", 38, RED)]
    return svg("".join(s))


def fig_hundred(ans, zh):
    """1-100 in a 10 × 10 grid. Answer: multiples of 6 (violet), of 10 (blue), of both (red: 30, 60, 90)."""
    c, x0, y0 = 54, 180, 40
    s = []
    for n in range(1, 101):
        i, j = (n - 1) % 10, (n - 1) // 10
        fill, col = "#fff", INK
        if ans and n % 30 == 0:
            fill, col = RSOFT, RED
        elif ans and n % 6 == 0:
            fill, col = "rgba(123,97,255,0.22)", VIOLET
        elif ans and n % 10 == 0:
            fill, col = "rgba(60,131,246,0.22)", BLUE
        s.append(R(x0 + i * c, y0 + j * c, c, c, fill, "#c8ccd6", 2))
        s.append(T(x0 + i * c + c / 2, y0 + j * c + c / 2 + 9, n, 24, col, weight=800 if fill != "#fff" else 600))
    if ans:
        s.append(T(450, 635, "6的倍数 16 个 · 10的倍数 10 个 · 两者都是 3 个" if zh else "16 sixes · 10 tens · 3 are both", 36, MUTED))
    return svg("".join(s))


def fig_mean(ans, zh):
    """6 numbers, mean 15; take 2 away, the 4 left have mean 12. Answer: 90 − 48 = 42, two numbers → 21."""
    s = []
    for k in range(6):
        x = 120 + k * 132
        gone = k >= 4
        s.append(f'<circle cx="{x}" cy="160" r="54" fill="{RSOFT if gone else "#e9ecf3"}" stroke="{RED if gone else INK}" stroke-width="6"/>')
        s.append(T(x, 178, "21" if gone and ans else "?", 50, RED if gone else INK, weight=900))
    s += [T(450, 290, "6 个数的平均数 = 15" if zh else "6 numbers: average 15", 46, INK),
          T(450, 360, "拿走 2 个，剩下 4 个的平均数 = 12" if zh else "take 2 away: the 4 left average 12", 46, INK),
          L(592, 230, 838, 230, RED, 5)]
    if ans:
        s += [T(450, 460, "6 × 15 = 90 · 4 × 12 = 48", 46, MUTED),
              T(450, 540, "拿走的两个数加起来 90 − 48 = 42" if zh else "the 2 taken away add to 90 − 48 = 42", 44, GREEN, weight=900),
              T(450, 610, "42 ÷ 2 = 21", 46, GREEN, weight=900)]
    else:
        s.append(T(450, 500, "拿走的 2 个数，平均数 = ?" if zh else "average of the 2 taken away = ?", 46, RED, weight=900))
    return svg("".join(s))


def fig_similar(ans, zh):
    """Triangle ABC (AB = AC = 10, unit 46 px), D on AB and E on AC at 4 from A, DE ∥ BC, triangle ADE = 8.
    Answer: every length × 2.5, so the area × 6.25: 50; the trapezoid is 50 − 8 = 42."""
    u = 46
    A, B, C = (230, 90), (230, 90 + 10 * u), (230 + 10 * u, 90)
    D, E = (230, 90 + 4 * u), (230 + 4 * u, 90)
    s = [P([D, B, C, E], GSOFT if ans else "#fff", INK, 8), P([A, D, E], "rgba(60,131,246,0.18)", BLUE, 8)]
    s += [T(A[0] - 24, A[1] + 12, "A", 42, MUTED, anchor="end"), T(B[0] - 24, B[1] + 12, "B", 42, MUTED, anchor="end"),
          T(C[0] + 22, C[1] + 12, "C", 42, MUTED, anchor="start"), T(D[0] - 24, D[1] + 14, "D", 42, MUTED, anchor="end"),
          T(E[0], E[1] - 22, "E", 42, MUTED)]
    s += [T(A[0] - 24, A[1] + 2 * u + 16, "4", 46, BLUE, anchor="end", weight=900),
          T(A[0] - 24, A[1] + 7 * u + 16, "6", 46, INK, anchor="end", weight=900),
          T(A[0] + 1.35 * u, A[1] + 1.35 * u + 16, "8", 50, BLUE, weight=900)]
    s.append(T(A[0] + 3.8 * u, A[1] + 4.4 * u + 20, "42" if ans else "?", 70, GREEN if ans else RED, weight=900))
    if ans:
        s.append(T(620, 520, "长度 × 2.5" if zh else "lengths × 2.5", 40, MUTED))
        s.append(T(620, 575, "面积 × 6.25 = 50" if zh else "area × 6.25 = 50", 40, MUTED))
    else:
        s.append(T(640, 540, "DE ∥ BC", 44, MUTED))
    return svg("".join(s))


# ---------- explainer figures (posts 32-36: questions with an answer video on vantee.ai/v) ----------
def fig_goldfish(ans, zh):
    """200 fish in a 20 × 10 grid: 180 goldfish (orange), 20 others (gray). Answer: 100 goldfish crossed out, so
    the 100 left are 80 goldfish + 20 others = 80%."""
    c, x0, y0 = 40, 70, 90
    s = []
    for k in range(200):
        i, j = k % 20, k // 20
        x, y = x0 + i * c + c / 2, y0 + j * c + c / 2
        gold = k < 180
        gone = ans and k < 100
        s.append(f'<ellipse cx="{x}" cy="{y}" rx="15" ry="10" fill="{"#f59f0a" if gold else "#9aa1ae"}" opacity="{0.25 if gone else 1}"/>'
                 f'<path d="M{x + 13},{y} l9,-8 v16 z" fill="{"#f59f0a" if gold else "#9aa1ae"}" opacity="{0.25 if gone else 1}"/>')
        if gone:
            s.append(L(x - 14, y - 12, x + 14, y + 12, RED, 3))
    s.append(T(450, 60, "180 金鱼 + 20 别的鱼 = 200" if zh else "180 goldfish + 20 others = 200", 40, INK))
    if ans:
        s.append(T(450, 560, "拿走 100 条：剩 80 金鱼 + 20 别的鱼" if zh else "take 100: 80 goldfish + 20 others left", 40, INK))
        s.append(T(450, 625, "20 条别的鱼要占 20%，总数只能剩 100" if zh else "the 20 others must be 20%, so only 100 fish left", 38, GREEN, weight=900))
    else:
        s.append(T(450, 580, "金鱼占 90% → 拿走几条金鱼，变成 80%？" if zh else "90% → take out how many for 80%?", 40, RED, weight=900))
    return svg("".join(s))


def fig_ladder(ans, zh):
    """Box 12 tall, 12 deep against a wall; ladder foot 9 from the box, over the box's top edge to the wall (unit 16 px).
    Answer: rise 12 per 9 across, so at the wall (21 across) it is 28 high: 21-28-35."""
    u, x0, yb = 16, 200, 600
    X = lambda a: x0 + a * u
    Y = lambda b: yb - b * u
    ft = "米" if zh else " ft"
    s = [L(X(-4), yb, X(21), yb, INK, 6), L(X(21), yb, X(21), Y(34), INK, 10),
         R(X(9), Y(12), 12 * u, 12 * u, "#eceef3", INK, 6),
         T(X(15), Y(6) + 14, "箱子" if zh else "box", 40, MUTED),
         T(X(4.5), yb + 50, f"9{ft}", 40, INK), T(X(15), yb + 50, f"12{ft}", 40, INK),
         T(X(9) + 14, Y(10.5) + 14, f"12{ft}", 36, INK, anchor="start"),
         T(X(21) + 20, Y(30), "墙" if zh else "wall", 40, MUTED, anchor="start")]
    if ans:
        s += [L(X(0), yb, X(9), Y(12), BLUE, 12), L(X(9), Y(12), X(21), Y(28), GREEN, 12),
              T(X(3.5) - 24, Y(7), "15", 48, BLUE, anchor="end", weight=900), T(X(14) - 24, Y(21), "+20", 48, GREEN, anchor="end", weight=900),
              T(X(21) + 20, Y(14), f"28{ft}", 44, GREEN, anchor="start", weight=900),
              T(X(-4), Y(32), "21-28-35", 46, GREEN, anchor="start", weight=900)]
    else:
        s += [L(X(0), yb, X(21), Y(28), "#a0522d", 12), T(X(7) - 30, Y(16), "梯子 = ?" if zh else "ladder = ?", 48, RED, anchor="end", weight=900)]
    s.append(f'<circle cx="{X(0)}" cy="{yb}" r="10" fill="{INK}"/>')
    return svg("".join(s))


def fig_buses(ans, zh):
    """Road A → B, 40 minutes, a bus each way every 8 minutes. Answer: when Jo leaves A, 4 buses from B are already on
    the road (left 8, 16, 24, 32 min ago); 5 more leave B while she drives (at 0, 8, 16, 24, 32 min): 9."""
    xa, xb, y = 110, 790, 330
    k = (xb - xa) / 40  # px per minute of driving
    s = [L(xa, y, xb, y, "#c8ccd6", 26), L(xa, y, xb, y, "#fff", 3, "20 16"),
         f'<circle cx="{xa}" cy="{y}" r="30" fill="{BLUE}"/>', T(xa, y + 16, "A", 44, "#fff", weight=900),
         f'<circle cx="{xb}" cy="{y}" r="30" fill="{VIOLET}"/>', T(xb, y + 16, "B", 44, "#fff", weight=900),
         R(xa + 30, y - 110, 80, 50, GREEN, GREEN, 4, 12), T(xa + 70, y - 74, "Jo", 34, "#fff", weight=900), arrow(xa + 120, y - 85, xa + 220, y - 85, GREEN, 7),
         T(450, 80, "每 8 分钟各发一班 · 单程 40 分钟" if zh else "a bus each way every 8 min · trip: 40 min", 40, INK)]
    if ans:
        for m in (8, 16, 24, 32):  # already on the road when Jo leaves: m minutes from A
            x = xa + m * k
            s += [R(x - 34, y + 50, 68, 44, BLUE, BLUE, 4, 10), T(x, y + 83, "←", 34, "#fff", weight=900)]
        s += [T(450, y + 170, "出发时路上已有 4 辆 + 途中 B 再发 5 辆" if zh else "4 already on the road + 5 leave B on her way", 40, INK),
              T(450, y + 240, "4 + 5 = 9", 60, GREEN, weight=900)]
    else:
        s.append(T(450, y + 190, "她会遇到几辆 B → A 的车？" if zh else "how many B → A buses does she meet?", 44, RED, weight=900))
    return svg("".join(s))


def fig_circle_rect(ans, zh):
    """Rectangle ABCD, AB = 30, AD = 25 (unit 14 px); circle through A and B touching DC: center 8 above AB, r = 17."""
    u, x0, yb = 14, 240, 470
    X = lambda a: x0 + a * u
    Y = lambda b: yb - b * u
    s = [R(X(0), Y(25), 30 * u, 25 * u, "#fff", INK, 7),
         f'<circle cx="{X(15)}" cy="{Y(8)}" r="{17 * u}" fill="{GSOFT if ans else "none"}" stroke="{BLUE}" stroke-width="7"/>',
         T(X(0) - 20, yb + 14, "A", 42, MUTED, anchor="end"), T(X(30) + 20, yb + 14, "B", 42, MUTED, anchor="start"),
         T(X(30) + 20, Y(25) + 14, "C", 42, MUTED, anchor="start"), T(X(0) - 20, Y(25) + 14, "D", 42, MUTED, anchor="end"),
         T(X(7.5), yb + 52, "30", 44, INK), T(X(0) - 20, Y(12.5) + 14, "25", 44, INK, anchor="end")]
    s.append(f'<circle cx="{X(15)}" cy="{Y(8)}" r="9" fill="{INK}"/>')
    if ans:
        s += [L(X(15), Y(8), X(15), Y(25), GREEN, 6), L(X(15), Y(8), X(0), yb, GREEN, 6), L(X(15), Y(8), X(15), yb, MUTED, 4, "10 8"),
              T(X(15) + 14, Y(17) + 14, "r", 44, GREEN, anchor="start", italic=True, font="DejaVu Serif"),
              T(X(7.5) - 10, Y(4) - 16, "r", 44, GREEN, anchor="end", italic=True, font="DejaVu Serif"),
              T(X(15) + 14, Y(4) + 14, "25 − r", 34, MUTED, anchor="start"), T(X(7.5), yb - 14, "15", 36, MUTED),
              T(450, 645, "r² = 15² + (25 − r)²  →  r = 17", 40, GREEN, weight=900)]
    else:
        s.append(T(X(15) + 14, Y(16), "r = ?", 52, RED, anchor="start", weight=900))
    return svg("".join(s))


def fig_hill(ans, zh):
    """A 3 km hill: up at 12 km/h, down at 10 m/s (= 36 km/h). Answer: 15 min up + 5 min down: 6 km in 20 min = 18 km/h."""
    s = [P([(90, 560), (450, 170), (810, 560)], "rgba(12,194,129,0.15)", GREEN, 8),
         T(450, 140, "3 千米 上坡，同一条路 下坡" if zh else "3 km up, same 3 km down", 40, INK),
         arrow(200, 470, 360, 300, BLUE, 8), arrow(540, 300, 700, 470, RED, 8),
         T(250, 340, "12 千米/时" if zh else "12 km/h", 44, BLUE, anchor="end", weight=900),
         T(650, 340, "10 米/秒" if zh else "10 m/s", 44, RED, anchor="start", weight=900)]
    if ans:
        s += [T(650, 395, "= 36 千米/时" if zh else "= 36 km/h", 40, RED, anchor="start"),
              T(240, 530, "15 分钟" if zh else "15 min", 40, BLUE), T(660, 530, "5 分钟" if zh else "5 min", 40, RED),
              T(450, 630, "6 千米 ÷ 20 分钟 = 18 千米/时" if zh else "6 km in 20 min = 18 km/h", 46, GREEN, weight=900)]
    else:
        s.append(T(450, 630, "全程平均速度 = ? 千米/时" if zh else "average for the round trip = ? km/h", 44, RED, weight=900))
    return svg("".join(s))


def diag_cells(w, h):
    """Unit cells whose inside the diagonal (0, 0)–(w, h) of a w × h grid passes through."""
    return [(i, j) for i in range(w) for j in range(h) if h * i < (j + 1) * w and h * (i + 1) > j * w]

def fig_diagonal(ans, zh):
    """A 30 × 18 grid and its diagonal (unit 26 px). Answer: 1 + 29 + 17 = 47 line crossings, minus the 5 grid
    points it goes through: 42 = 30 + 18 − 6 (six 5 × 3 blocks, 7 squares each)."""
    u, x0, yb = 26, 80, 520
    X = lambda a: x0 + a * u
    Y = lambda b: yb - b * u
    s = []
    if ans:
        s += [R(X(i), Y(j + 1), u, u, GSOFT, "none", 0) for i, j in diag_cells(30, 18)]
    s += [L(X(i), Y(0), X(i), Y(18), "#c3c9d6", 2, cap="butt") for i in range(31)]
    s += [L(X(0), Y(j), X(30), Y(j), "#c3c9d6", 2, cap="butt") for j in range(19)]
    s += [R(X(0), Y(18), 30 * u, 18 * u, "none", INK, 5), L(X(0), Y(0), X(30), Y(18), RED if ans else BLUE, 6)]
    s += [T(X(15), yb + 52, "30", 44, INK), T(X(0) - 16, Y(9) + 15, "18", 44, INK, anchor="end")]
    if ans:
        s += [f'<circle cx="{X(5 * k)}" cy="{Y(3 * k)}" r="10" fill="{RED}"/>' for k in range(1, 6)]
        s.append(T(450, 640, "斜线穿过 5 个格点：47 − 5 = 42" if zh else "it hits 5 grid points: 47 − 5 = 42", 40, GREEN, weight=900))
    else:
        s.append(T(450, 640, "斜线穿过几个小方格？" if zh else "how many squares does it cross?", 44, RED, weight=900))
    return svg("".join(s))


def tank(x, y, w, h, juice, water, col_label, zh):
    """A tank (top-left x, y), filled from the bottom: `juice` then `water`, as fractions of full."""
    jh, wh = h * juice, h * water
    return (R(x, y + h - jh - wh, w, wh, "rgba(60,131,246,0.18)", "none", 0) + R(x, y + h - jh, w, jh, "rgba(245,159,10,0.45)", "none", 0)
            + f'<path d="M{x},{y} V{y + h} H{x + w} V{y}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            + T(x + w / 2, y + h + 50, col_label, 38, INK))

def fig_drain(ans, zh):
    """64 L of juice; drain x, refill with water, twice; 36 L of juice left. Answer: each drain keeps ¾: 64 → 48 → 36, x = 16."""
    w, h, y = 160, 300, 140
    xs = (60, 370, 680)
    lj = (lambda v: f"果汁 {v} 升") if zh else (lambda v: f"{v} L juice")
    s = [tank(xs[0], y, w, h, 1, 0, lj(64), zh)]
    if ans:  # juice and water drawn apart, to show the fraction
        s += [tank(xs[1], y, w, h, 48 / 64, 16 / 64, lj(48), zh), tank(xs[2], y, w, h, 36 / 64, 28 / 64, lj(36), zh)]
    else:  # stirred: one color, paler each time (never all blue: that reads as pure water)
        for x, mix, lab in ((xs[1], "#f8dfb4", "果汁 + 水" if zh else "juice + water"), (xs[2], "#fbebcf", lj(36))):
            s += [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{mix}"/>', tank(x, y, w, h, 0, 0, lab, zh)]
        s.append(T(xs[2] + w / 2, y + h + 98, "+ 水 28 升" if zh else "+ 28 L water", 36, MUTED))
    for x, lab in ((xs[0] + w, "倒掉" if zh else "drain"), (xs[1] + w, "再倒" if zh else "again")):
        s += [arrow(x + 35, y + h / 2, x + 115, y + h / 2, MUTED, 7), T(x + 75, y + h / 2 - 30, lab if ans else "倒掉 ? 升" if zh else "drain ? L", 30, MUTED if ans else RED), T(x + 75, y + h / 2 + 50, "加水" if zh else "+ water", 30, MUTED)]
        if ans:
            s.append(T(x + 75, 100, "× ¾", 48, GREEN, weight=900))
    if ans:
        s += [
              T(450, 630, "每次倒掉 ¼ 桶 = 16 升" if zh else "each drain takes ¼ of the tank: 16 L", 42, GREEN, weight=900)]
    if not ans:  # no "× ¾" row above or line below: trim to the tanks
        return f'<svg width="900" height="440" viewBox="0 120 900 440">{"".join(s)}</svg>'
    return svg("".join(s))


def fig_robot(ans, zh):
    """A robot facing north turns right 12°, 24°, 36°, … Answer: after n turns it has turned 12 × (1 + … + n);
    n = 5 gives 180° (south), n = 15 gives 1440° = 4 full turns."""
    cx, cy, r = 250, 340, 180
    s = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" stroke="#c3c9d6" stroke-width="6"/>']
    for a, lab in ((90, "北" if zh else "N"), (0, "东" if zh else "E"), (270, "南" if zh else "S"), (180, "西" if zh else "W")):
        x, y = polar(cx, cy, r + 40, a)
        s.append(T(x, y + 16, lab, 44, RED if lab in ("N", "北") else MUTED, weight=900))
    for k, a in enumerate((12, 36, 72)):  # heading after turns 1, 2, 3 (clockwise from north)
        x, y = polar(cx, cy, r - 30, 90 - a)
        s.append(L(cx, cy, x, y, "#c3c9d6", 5, "10 8"))
        tx, ty = polar(cx, cy, r - 8, 90 - a + 2)
        s.append(T(tx + 12, ty, ("1", "2", "3")[k], 30, MUTED, anchor="start"))
    s.append(arrow(cx, cy + 60, cx, cy - 150, BLUE, 14))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="16" fill="{INK}"/>')
    x0 = 510
    rows = [("第1次 右转 12°" if zh else "turn 1: 12°", INK), ("第2次 右转 24°" if zh else "turn 2: 24°", INK),
            ("第3次 右转 36°" if zh else "turn 3: 36°", INK), ("……每次多 12°" if zh else "… 12° more each time", MUTED)]
    if ans:
        rows = [("5 次：180° → 朝南" if zh else "5 turns: 180°, south", RED), ("15 次：12 × 120" if zh else "15 turns: 12 × 120", GREEN),
                ("= 1440°" if zh else "= 1440°", GREEN), ("= 4 整圈 ✓" if zh else "= 4 full turns ✓", GREEN)]
    for i, (t, c) in enumerate(rows):
        s.append(T(x0, 200 + i * 80, t, 36, c, anchor="start", weight=900 if ans else 800))
    if not ans:
        s.append(T(x0, 560, "第几次后又朝北？" if zh else "north again when?", 38, RED, anchor="start", weight=900))
    return svg("".join(s))


SQ = [(1, 0), (4, 1), (3, 4), (0, 3)]  # 40-nine-dots-inside: the tilted square, on a 0..4 dot grid

def lattice_inside(poly):
    """Dots strictly inside a convex polygon (counter-clockwise corners)."""
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    return [(x, y) for x in range(min(xs), max(xs) + 1) for y in range(min(ys), max(ys) + 1)
            if all((bx - ax) * (y - ay) - (by - ay) * (x - ax) > 0 for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]))]

def fig_dot_square(ans, zh):
    """Square (1,0) (4,1) (3,4) (0,3) on dot paper (unit 120 px): 9 dots inside, only the corners on its sides.
    Answer: the 4 × 4 box minus four 1-by-3 corner triangles: 16 − 6 = 10."""
    u, x0, yb = 120, 210, 580
    X = lambda a: x0 + a * u
    Y = lambda b: yb - b * u
    pts = [(X(a), Y(b)) for a, b in SQ]
    s = []
    if ans:
        s.append(R(X(0), Y(4), 4 * u, 4 * u, "none", MUTED, 5, dash="14 10"))
        for (ax, ay), (bx, by) in zip(SQ, SQ[1:] + SQ[:1]):  # corner triangle under each side
            cx, cy = (bx, ay) if (bx - ax) * (by - ay) > 0 else (ax, by)
            s.append(P([(X(ax), Y(ay)), (X(bx), Y(by)), (X(cx), Y(cy))], RSOFT, RED, 4))
    s.append(P(pts, GSOFT if ans else "rgba(60,131,246,0.12)", BLUE, 8))
    inside = lattice_inside(SQ)
    for a in range(5):
        for b in range(5):
            big = (a, b) in inside and not ans
            s.append(f'<circle cx="{X(a)}" cy="{Y(b)}" r="{13 if big else 9}" fill="{VIOLET if big else "#9aa1b0"}"/>')
    if ans:
        s.append(T(X(2.5), Y(2.5) + 20, "10", 56, GREEN, weight=900))
        s.append(T(450, 650, "16 − 4 × 1.5 = 10", 40, GREEN, weight=900))
    else:
        s.append(T(450, 650, "里面有 9 个点" if zh else "9 dots inside", 40, VIOLET, weight=900))
    return svg("".join(s))


def clock_face(cx, cy, r, h, m, col):
    s = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" stroke="{col}" stroke-width="10"/>']
    for k in range(12):
        a = math.radians(k * 30)
        s.append(L(cx + (r - 26) * math.sin(a), cy - (r - 26) * math.cos(a), cx + (r - 10) * math.sin(a), cy - (r - 10) * math.cos(a), INK, 6 if k % 3 == 0 else 3))
    ha, ma = math.radians((h % 12 + m / 60) * 30), math.radians(m * 6)
    s += [L(cx, cy, cx + r * 0.5 * math.sin(ha), cy - r * 0.5 * math.cos(ha), INK, 14),
          L(cx, cy, cx + r * 0.75 * math.sin(ma), cy - r * 0.75 * math.cos(ma), INK, 8), f'<circle cx="{cx}" cy="{cy}" r="10" fill="{INK}"/>']
    return "".join(s)

def fig_clocks(ans, zh):
    """Both set right at 12:00; one gains 2 min a day, the other loses 3. Answer: the gap grows 5 min a day, and a
    12-hour gap (720 min) looks like none: day 144, both show 4:48 (+4 h 48 min and −7 h 12 min)."""
    h, m = (4, 48) if ans else (12, 0)
    s = [clock_face(235, 300, 175, h, m, BLUE), clock_face(665, 300, 175, h, m, RED),
         T(235, 540, "每天快 2 分钟" if zh else "+2 min a day", 42, BLUE, weight=900), T(665, 540, "每天慢 3 分钟" if zh else "−3 min a day", 42, RED, weight=900)]
    if ans:
        s += [T(235, 92, "快 4 时 48 分" if zh else "4 h 48 min fast", 36, BLUE), T(665, 92, "慢 7 时 12 分" if zh else "7 h 12 min slow", 36, RED),
              T(450, 630, "第 144 天：相差 12 小时，看起来一样" if zh else "day 144: 12 hours apart = same face", 40, GREEN, weight=900)]
    else:
        s.append(T(450, 630, "今天都对准 12:00" if zh else "both right at 12:00 today", 40, MUTED))
    return svg("".join(s))


def fig_three_tri(ans, zh):
    """Rectangle ABCD 10 × 6 (unit 56 px, A bottom left), E on BC 3 up, F on DC 4 from D: ABE = 15, ECF = 9,
    ADF = 12, AEF = 60 − 36 = 24. Only the areas are shown; the side lengths are never labelled."""
    u, x0, yb = 56, 170, 530
    X = lambda a: x0 + a * u
    Y = lambda b: yb - b * u
    A, B, C, D, E, F = (X(0), Y(0)), (X(10), Y(0)), (X(10), Y(6)), (X(0), Y(6)), (X(10), Y(3)), (X(4), Y(6))
    s = [P([A, B, E], "rgba(60,131,246,0.16)", BLUE, 5), P([E, C, F], "rgba(245,159,10,0.2)", AMBER, 5), P([A, D, F], "rgba(123,97,255,0.16)", VIOLET, 5),
         P([A, E, F], GSOFT if ans else "#fff", GREEN if ans else INK, 6), R(X(0), Y(6), 10 * u, 6 * u, "none", INK, 7)]
    s += [T(X(7), Y(1) + 16, "15", 48, BLUE, weight=900), T(X(8.6), Y(4.95) + 16, "9", 48, AMBER, weight=900), T(X(1.3), Y(3.9) + 16, "12", 48, VIOLET, weight=900),
          T(X(5.2), Y(3.15) + 20, "24" if ans else "?", 64, GREEN if ans else RED, weight=900)]
    for lab, (x, y), dx, dy in (("A", A, -22, 40), ("B", B, 22, 40), ("C", C, 22, -8), ("D", D, -22, -8), ("E", E, 26, 14), ("F", F, 0, -22)):
        s.append(T(x + dx, y + dy, lab, 38, MUTED))
    if ans:
        s.append(T(450, 640, "长方形 = 60，60 − 36 = 24" if zh else "rectangle = 60, and 60 − 36 = 24", 40, GREEN, weight=900))
    return svg("".join(s))


def fig_round(ans, zh):
    """Jan rounds to tenths, then to a whole number; Tim rounds once. The question shows a harmless example where they agree
    (7.38), so the rule is clear; the answer shows 2.46 → 2.5 → 3 vs 2. x.45 to x.49 differ: 5 in each of 10 blocks, 50."""
    n, mid, j, t = ("2.46", "2.5", "3", "2") if ans else ("7.38", "7.4", "7", "7")
    jan, tim = ("小简" if zh else "Jan"), ("小提" if zh else "Tim")
    def chip(x, y, t, col, w=160):
        return R(x - w / 2, y - 48, w, 80, "#fff", col, 6, 18) + T(x, y + 8, t, 46, col, weight=900)
    def lab(x, y, *lines):
        return "".join(T(x, y - 34 * (len(lines) - 1 - i), l, 30, "#5b6270") for i, l in enumerate(lines))
    s = [T(450, 50, ("例如 " if zh else "Example: ") + n, 42, INK, weight=900),
         T(75, 206, jan, 46, BLUE, weight=900), chip(225, 200, n, INK), arrow(320, 200, 450, 200, BLUE), chip(540, 200, mid, BLUE),
         arrow(635, 200, 765, 200, BLUE), chip(830, 200, j, BLUE, 110),
         T(75, 386, tim, 46, RED, weight=900), chip(225, 380, n, INK), arrow(320, 380, 765, 380, RED), chip(830, 380, t, RED, 110),
         lab(385, 172, *(("保留", "一位小数") if zh else ("nearest", "tenth"))), lab(700, 172, *(("取整数",) if zh else ("nearest", "whole"))),
         lab(542, 352, "直接取整数" if zh else "nearest whole number")]
    if ans:
        s.append(T(450, 530, "0.45–0.49, 1.45–1.49, … 9.45–9.49", 42, INK))
        s.append(T(450, 610, "每组 5 个数，共 10 组" if zh else "5 numbers in each group, 10 groups", 42, GREEN, weight=900))
    else:
        s.append(T(450, 490, "这个数，两人结果相同。" if zh else "Same answer for this number.", 38, "#5b6270"))
        s.append(T(450, 590, "1000 个数里，有几个结果不同？" if zh else "How many of the 1,000 come out different?", 40, RED, weight=900))
    return svg("".join(s))


def swim_meets():
    """(time s, 'head'|'behind') of every meeting of Ana (west end, 3 m/s) and Ben (east end, 5 m/s) in a 75 m
    pool, turning at each wall, in the first 120 s (exact: one linear solve per stretch between turns)."""
    from fractions import Fraction as Fr
    def at(v, start, t):
        d = (v * t + start) % 150
        return (d if d <= 75 else 150 - d), (v if d < 75 else -v)
    br = sorted({Fr(25 * k) for k in range(6)} | {Fr(15 * k) for k in range(9)})
    out = {}
    for a, b in zip(br, br[1:]):
        (pa, va), (pb, vb) = at(3, 0, (a + b) / 2), at(5, 75, (a + b) / 2)
        t = (a + b) / 2 + (pb - pa) / (va - vb) if va != vb else None
        if t is not None and a <= t <= b and 0 < t <= 120:
            out[t] = "head" if va * vb < 0 else "behind"
    return sorted(out.items())

def fig_pool(ans, zh):
    """75 m pool, Ana 3 m/s from the west end, Ben 5 m/s from the east end, 2 minutes. Answer: 6 head-on passes + 2
    times Ben catches Ana from behind (at 37.5 s and 112.5 s) = 8. Answer figure: the meetings on a 0–120 s timeline."""
    x0, x1 = 100, 800
    s = [R(x0, 110, x1 - x0, 190, "rgba(60,131,246,0.14)", BLUE, 7, 10), L(x0, 205, x1, 205, "#fff", 5, "22 14"),
         T(450, 355, "75 米" if zh else "75 m", 40, INK), L(x0, 330, x1, 330, MUTED, 4), L(x0, 316, x0, 344, MUTED, 4), L(x1, 316, x1, 344, MUTED, 4),
         f'<circle cx="{x0 + 40}" cy="160" r="22" fill="{GREEN}"/>', arrow(x0 + 70, 160, x0 + 190, 160, GREEN, 7), T(x0 + 210, 172, ("小安 3 米/秒" if zh else "Ana 3 m/s"), 36, GREEN, anchor="start", weight=900),
         f'<circle cx="{x1 - 40}" cy="250" r="22" fill="{VIOLET}"/>', arrow(x1 - 70, 250, x1 - 190, 250, VIOLET, 7), T(x1 - 210, 262, ("小本 5 米/秒" if zh else "Ben 5 m/s"), 36, VIOLET, anchor="end", weight=900)]
    if ans:
        y, k = 470, (x1 - x0) / 120
        s += [L(x0, y, x1, y, INK, 5), T(x0, y + 50, "0", 32, MUTED), T(x1, y + 50, "120 秒" if zh else "120 s", 32, MUTED)]
        for t, kind in swim_meets():
            s.append(f'<circle cx="{x0 + float(t) * k:.1f}" cy="{y}" r="{16 if kind == "behind" else 12}" fill="{RED if kind == "behind" else BLUE}"/>')
        s += [T(450, 420, "迎面 6 次" if zh else "6 head-on", 36, BLUE, anchor="end", weight=900), T(470, 420, "+ 从后面追上 2 次" if zh else "+ 2 from behind", 36, RED, anchor="start", weight=900),
              T(450, 630, "6 + 2 = 8", 52, GREEN, weight=900)]
    else:
        s.append(T(450, 470, "各自碰到池壁马上折返" if zh else "each turns at every wall", 40, MUTED))
        s.append(T(450, 590, "前 2 分钟，相遇几次？" if zh else "how many meetings in 2 minutes?", 44, RED, weight=900))
    return svg("".join(s))


def digits_upto(n):
    return sum(len(str(k)) for k in range(1, n + 1))

def fig_pages(ans, zh):
    """Book pages 1, 2, 3, …; digits printed = 2 × pages. Answer: 1–9 are 9 short, 10–99 even, each 3-digit page
    1 over: 100–108. 9 + 180 + 27 = 216 = 2 × 108."""
    s = [P([(450, 150), (120, 110), (120, 380), (450, 420)], "#fff", INK, 7), P([(450, 150), (780, 110), (780, 380), (450, 420)], "#fff", INK, 7),
         T(170, 360, "7", 44, MUTED, anchor="start"), T(730, 360, "8", 44, MUTED, anchor="end")]
    for i in range(4):
        s += [L(170, 170 + i * 40, 410, 180 + i * 40, "#d6dae3", 8), L(490, 180 + i * 40, 730, 170 + i * 40, "#d6dae3", 8)]
    if ans:
        rows = [("1–9：9 页，9 个数字（少 9）" if zh else "1–9: 9 pages, 9 digits (9 short)", RED),
                ("10–99：90 页，180 个（刚好）" if zh else "10–99: 90 pages, 180 digits (even)", INK),
                ("100–108：9 页，27 个（多 9）" if zh else "100–108: 9 pages, 27 digits (9 over)", GREEN)]
        for i, (t, c) in enumerate(rows):
            s.append(T(450, 500 + i * 60, t, 38, c, weight=900))
    else:
        s += [T(450, 500, "页码 1, 2, 3, …" if zh else "pages 1, 2, 3, …", 42, INK),
              T(450, 590, "数字个数 = 页数的 2 倍" if zh else "digits printed = 2 × pages", 44, RED, weight=900)]
    return svg("".join(s))


def fig_circle25(ans, zh):
    """Circle x² + y² = 625 (unit 11 px). Answer: its 20 whole-number points: 4 on the axes, 8 from 15-20-25,
    8 from 7-24-25."""
    u, cx, cy = 11, 450, 325
    s = [L(cx - 300, cy, cx + 300, cy, "#c3c9d6", 4), L(cx, cy - 300, cx, cy + 300, "#c3c9d6", 4),
         f'<circle cx="{cx}" cy="{cy}" r="{25 * u}" fill="none" stroke="{INK}" stroke-width="6"/>']
    for k in range(-25, 26, 5):
        if k:
            s += [L(cx + k * u, cy - 8, cx + k * u, cy + 8, "#c3c9d6", 3), L(cx - 8, cy - k * u, cx + 8, cy - k * u, "#c3c9d6", 3)]
    if ans:
        for x in range(-25, 26):
            for y in range(-25, 26):
                if x * x + y * y == 625:
                    col = BLUE if 0 in (x, y) else (VIOLET if {abs(x), abs(y)} == {15, 20} else GREEN)
                    s.append(f'<circle cx="{cx + x * u}" cy="{cy - y * u}" r="12" fill="{col}"/>')
        s += [T(cx + 7 * u + 18, cy - 24 * u + 10, "(7, 24)", 34, GREEN, anchor="start", weight=900),
              T(cx + 15 * u + 20, cy - 20 * u + 4, "(15, 20)", 34, VIOLET, anchor="start", weight=900),
              T(cx, cy + 12, "4 + 8 + 8 = 20", 40, INK, weight=900).replace('y="', 'dy="-50" y="')]
    else:
        s += [f'<circle cx="{cx + 25 * u}" cy="{cy}" r="12" fill="{BLUE}"/>', T(cx + 25 * u - 14, cy - 22, "(25, 0)", 34, BLUE, anchor="end", weight=900),
              T(cx - 25 * u * 0.72, cy - 25 * u * 0.72 - 20, "r = 25", 38, INK, anchor="end", weight=900)]
    return svg("".join(s))


POSTS = [
    dict(slug="01-clock-angle", fig=fig_clock, answer="75°", trap="90°",
         check=lambda: abs(180 - 3.5 * 30) == 75,
         why="forgetting that the hour hand has moved past the 3",
         en=dict(q_top="It's <b>3:30</b>.", q_sub="What is the angle <i>x</i> between the clock hands?", q_box="<i>x</i> = ?",
                 a_top="<i>x</i> = <g>75°</g>, not 90°", a_sub="In 30 minutes the hour hand moves<br>halfway from 3 to 4: half of 30° = <r>15°</r>.", a_box="90° − 15° = 75°"),
         zh=dict(q_top="现在是 <b>3点30分</b>", q_sub="时针和分针的夹角 <i>x</i> 是多少度？", q_box="<i>x</i> = ?",
                 a_top="<i>x</i> = <g>75°</g>，不是 90°", a_sub="30分钟里，时针从3走向4，走了一半：<br>30° 的一半 = <r>15°</r>", a_box="90° − 15° = 75°"),
         xhs_title="3点30分，时针和分针夹角是多少度？",
         grade=4, grade_zh="四年级", ask_en="It's 3:30. What's the angle between the clock hands? 🕞", ask_zh="3点30分，时针和分针的夹角是多少度？",
         tags_zh="#数学思维 #小学数学 #趣味数学 #一起来烧脑 #亲子数学",
         ans_en="Answer: 75°, not 90°! In 30 minutes the hour hand moves halfway from 3 to 4, which is half of 30° = 15°. So 90° − 15° = 75°.",
         ans_zh="答案：75°，不是 90°！30分钟里时针从3走到3和4的正中间，走了30°的一半 = 15°，所以 90° − 15° = 75°。"),

    dict(slug="02-count-squares", fig=fig_grid, answer="14", trap="9",
         check=lambda: sum((3 - k + 1) ** 2 for k in (1, 2, 3)) == 14,
         why="counting only the small squares",
         en=dict(q_top="How many <b>squares</b>?", q_sub="Count every square you can find.", q_box="? squares",
                 a_top="<g>14</g> squares, not 9", a_sub="The big ones count too: four 2×2 squares<br>and the whole 3×3 square.", a_box="9 + 4 + 1 = 14"),
         zh=dict(q_top="图中有几个<b>正方形</b>？", q_sub="大的小的都要数。", q_box="? 个",
                 a_top="<g>14</g> 个，不是 9 个", a_sub="大正方形也要算：4个 2×2，<br>还有1个 3×3。", a_box="9 + 4 + 1 = 14"),
         xhs_title="一个井字格，有几个正方形？",
         grade=3, grade_zh="三年级", ask_en="How many squares are in this picture? Count every size. 🟩", ask_zh="图中一共有几个正方形？大的小的都要数。",
         tags_zh="#数学思维 #小学数学 #趣味数学 #一起来烧脑 #亲子数学",
         ans_en="Answer: 14, not 9! There are 9 small squares, 4 medium 2×2 squares and 1 big 3×3 square: 9 + 4 + 1 = 14.",
         ans_zh="答案：14个，不是9个！9个小正方形，4个 2×2 的中正方形，1个 3×3 的大正方形：9 + 4 + 1 = 14。"),

    dict(slug="03-bat-and-ball", fig=fig_batball, answer="5¢", trap="10¢",
         check=lambda: abs((1.10 - 1.00) / 2 - 0.05) < 1e-9 and abs(0.05 + 1.05 - 1.10) < 1e-9,
         why="taking $1.10 − $1.00, which makes the bat only 90¢ more",
         en=dict(q_top="A bat and a ball cost <b>$1.10</b>.", q_sub="The bat costs $1.00 more than the ball.<br>How much is the ball?", q_box="ball = ?",
                 a_top="Ball = <g>5¢</g>, not 10¢", a_sub="If the ball were 10¢, the bat would be $1.10<br>and together they'd cost <r>$1.20</r>.", a_box="5¢ + $1.05 = $1.10"),
         zh=dict(q_top="球拍和球一共 <b>1.10元</b>", q_sub="球拍比球贵 1元。<br>球多少钱？", q_box="球 = ?",
                 a_top="球 = <g>0.05元</g>，不是 0.10元", a_sub="如果球是0.10元，球拍就是1.10元，<br>加起来是 <r>1.20元</r>。", a_box="0.05 + 1.05 = 1.10"),
         xhs_title="球拍和球一共1.10元，球多少钱？",
         grade=6, grade_zh="五年级", ask_en="A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much is the ball? ⚾", ask_zh="球拍和球一共1.10元，球拍比球贵1元。球多少钱？",
         tags_zh="#数学思维 #小学数学 #趣味数学 #一起来烧脑 #亲子数学",
         ans_en="Answer: 5¢, not 10¢! If the ball is 10¢, the bat is $1.10 and the total is $1.20. With a 5¢ ball, the bat is $1.05: $1.05 − 5¢ = $1.00 more, and 5¢ + $1.05 = $1.10.",
         ans_zh="答案：0.05元，不是0.10元！如果球是0.10元，球拍就是1.10元，加起来1.20元。球0.05元、球拍1.05元：贵1元，加起来正好1.10元。"),

    dict(slug="04-outside-angle", fig=fig_triangle, answer="110°", trap="70°",
         check=lambda: 180 - (180 - 50 - 60) == 50 + 60 == 110,
         why="finding the inside angle (70°) and stopping there",
         en=dict(q_top="Find the angle <i>x</i>.", q_sub="The triangle's angles are 50° and 60°.<br><i>x</i> is outside, on the straight line.", q_box="<i>x</i> = ?",
                 a_top="<i>x</i> = <g>110°</g>, not 70°", a_sub="70° is the inside angle. <i>x</i> and 70° make<br>a straight line: 180° − 70° = 110°.", a_box="<i>x</i> = 50° + 60° = 110°"),
         zh=dict(q_top="求角 <i>x</i>", q_sub="三角形的两个角是 50° 和 60°，<br><i>x</i> 在三角形外面，靠着直线。", q_box="<i>x</i> = ?",
                 a_top="<i>x</i> = <g>110°</g>，不是 70°", a_sub="70° 是里面的角。<i>x</i> 和 70° 拼成一条直线：<br>180° − 70° = 110°", a_box="<i>x</i> = 50° + 60° = 110°"),
         xhs_title="三角形外面的角 x 是多少度？",
         grade=8, grade_zh="四年级", ask_en="A triangle has angles of 50° and 60°. Find the outside angle x. 📐", ask_zh="三角形的两个角是50°和60°，外面的角 x 是多少度？",
         tags_zh="#数学思维 #小学数学 #几何 #一起来烧脑 #亲子数学",
         ans_en="Answer: 110°, not 70°! The third inside angle is 180° − 50° − 60° = 70°, and x sits next to it on a straight line: 180° − 70° = 110°. Shortcut: an outside angle = the two far inside angles added, 50° + 60°.",
         ans_zh="答案：110°，不是70°！第三个内角是 180° − 50° − 60° = 70°，x 和它拼成平角：180° − 70° = 110°。秒算：外角 = 不相邻的两个内角之和，50° + 60° = 110°。"),

    dict(slug="05-times-zero", fig=fig_ops, answer="21", trap="1", title="20 + 20 × 0 + 1 = ?",
         check=lambda: 20 + 20 * 0 + 1 == 21 and (20 + 20) * 0 + 1 == 1,
         why="working left to right: 20 + 20 = 40, × 0 = 0, + 1 = 1",
         en=dict(q_top="Solve it in <b>5 seconds</b>.", q_sub="Only one answer is right.", q_box="= ?",
                 a_top="<g>21</g>, not 1", a_sub="Multiply before you add:<br>20 × 0 = <r>0</r> comes first.", a_box="= 21"),
         zh=dict(q_top="<b>5秒</b>算出来", q_sub="只有一个答案是对的。", q_box="= ?",
                 a_top="<g>21</g>，不是 1", a_sub="先乘除，后加减：<br>先算 20 × 0 = <r>0</r>。", a_box="= 21"),
         xhs_title="20 + 20 × 0 + 1 = ？",
         grade=5, grade_zh="四年级", ask_en="20 + 20 × 0 + 1 = ? No calculator!", ask_zh="20 + 20 × 0 + 1 = ？不用计算器。",
         tags_zh="#数学思维 #小学数学 #运算顺序 #一起来烧脑 #亲子数学",
         ans_en="Answer: 21, not 1! Multiply before you add, so 20 × 0 = 0 comes first. Then 20 + 0 + 1 = 21.",
         ans_zh="答案：21，不是1！先乘除后加减，先算 20 × 0 = 0，再算 20 + 0 + 1 = 21。"),

    dict(slug="06-fence-posts", fig=fig_fence, answer="6", trap="5",
         check=lambda: 20 // 4 + 1 == 6,
         why="dividing 20 ÷ 4 = 5, which counts the gaps, not the posts",
         en=dict(q_top="A <b>20 m</b> fence", q_sub="A post every 4 m, at both ends too.<br>How many posts?", q_box="? posts",
                 a_top="<g>6</g> posts, not 5", a_sub="20 ÷ 4 = 5 counts the <b>gaps</b>.<br>There's always one more post than gaps.", a_box="5 gaps → 6 posts"),
         zh=dict(q_top="<b>20米</b>长的篱笆", q_sub="每隔4米立一根柱子，两头都要立。<br>一共几根柱子？", q_box="? 根",
                 a_top="<g>6</g> 根，不是 5 根", a_sub="20 ÷ 4 = 5 数的是<b>间隔</b>。<br>两头都立，柱子比间隔多一根。", a_box="5个间隔 → 6根"),
         xhs_title="20米篱笆，每4米一根柱子，几根？",
         grade=4, grade_zh="五年级", ask_en="A 20 m fence has a post every 4 m, including both ends. How many posts? 🪵", ask_zh="20米长的篱笆，每隔4米立一根柱子，两头都立。一共几根？",
         tags_zh="#数学思维 #小学数学 #植树问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 6, not 5! 20 ÷ 4 = 5 counts the gaps between posts. With a post at both ends there's one more post than gaps: 6.",
         ans_zh="答案：6根，不是5根！20 ÷ 4 = 5 算的是间隔数。两头都立柱子，柱子数 = 间隔数 + 1 = 6。"),

    dict(slug="07-shaded-part", fig=fig_fraction, answer="1/8", trap="1/4",
         check=lambda: 0.5 * 0.5 * 0.5 == 1 / 8,
         why="seeing 4 pieces and saying 1/4, but the pieces aren't the same size",
         en=dict(q_top="What part is <b>shaded</b>?", q_sub="The square is cut into 4 pieces.", q_box="? of the square",
                 a_top="<g>1/8</g>, not 1/4", a_sub="The 4 pieces aren't equal. Cut the square into<br>8 pieces the size of the green one.", a_box="1/2 × 1/2 × 1/2 = 1/8"),
         zh=dict(q_top="阴影占正方形的<b>几分之几</b>？", q_sub="正方形被分成了4块。", q_box="= ?",
                 a_top="<g>1/8</g>，不是 1/4", a_sub="这4块大小不一样。把正方形分成<br>和绿色一样大的块，一共8块。", a_box="1/2 × 1/2 × 1/2 = 1/8"),
         xhs_title="阴影部分占几分之几？",
         grade=4, grade_zh="五年级", ask_en="What fraction of the square is shaded? 🟩", ask_zh="阴影部分占正方形的几分之几？",
         tags_zh="#数学思维 #小学数学 #分数 #一起来烧脑 #亲子数学",
         ans_en="Answer: 1/8, not 1/4! The 4 pieces aren't the same size. The right half is cut in half (1/4), and that quarter is cut in half again: 1/2 × 1/2 × 1/2 = 1/8.",
         ans_zh="答案：1/8，不是1/4！这4块不一样大。右半边再分一半是1/4，这1/4再分一半是1/8：1/2 × 1/2 × 1/2 = 1/8。"),

    dict(slug="08-up-and-down", fig=fig_percent, answer="$75", trap="$100",
         check=lambda: 100 * 1.5 * 0.5 == 75,
         why="thinking +50% and −50% cancel out",
         en=dict(q_top="A <b>$100</b> jacket", q_sub="The price goes up 50%,<br>then the new price goes down 50%.", q_box="price now = ?",
                 a_top="<g>$75</g>, not $100", a_sub="The −50% is taken from <b>$150</b>, not from $100:<br>half of 150 is 75.", a_box="100 → 150 → 75"),
         zh=dict(q_top="一件 <b>100元</b> 的外套", q_sub="先涨价 50%，<br>再按新价格降价 50%。", q_box="现在 = ?",
                 a_top="<g>75元</g>，不是 100元", a_sub="降价50%是从 <b>150元</b> 降，不是从100元：<br>150 的一半是 75。", a_box="100 → 150 → 75"),
         xhs_title="先涨50%再降50%，价格回到原价了吗？",
         grade=7, grade_zh="六年级", ask_en="A $100 jacket goes up 50%. Then the new price goes down 50%. What does it cost now? 🧥", ask_zh="一件100元的外套，先涨价50%，再按新价格降价50%。现在多少钱？",
         tags_zh="#数学思维 #小学数学 #百分数 #一起来烧脑 #亲子数学",
         ans_en="Answer: $75, not $100! Up 50%: $100 + $50 = $150. Down 50% of the NEW price: $150 − $75 = $75.",
         ans_zh="答案：75元，不是100元！涨50%：100 + 50 = 150元。再降新价格的50%：150 − 75 = 75元。"),

    dict(slug="09-cutting-a-log", fig=fig_log, answer="28 minutes", trap="24 minutes",
         check=lambda: 12 / (4 - 1) * (8 - 1) == 28,
         why="doubling 12 because the pieces doubled",
         en=dict(q_top="Cut a log into <b>4 pieces</b>:<br>12 minutes.", q_sub="Same speed. How long for <b>8 pieces</b>?", q_box="? minutes",
                 a_top="<g>28</g> minutes, not 24", a_sub="Count the <b>cuts</b>, not the pieces:<br>4 pieces = 3 cuts, so each cut takes 4 min.", a_box="7 cuts × 4 = 28"),
         zh=dict(q_top="把木头锯成 <b>4段</b>，用12分钟", q_sub="速度不变，锯成 <b>8段</b> 要几分钟？", q_box="? 分钟",
                 a_top="<g>28</g> 分钟，不是 24", a_sub="要数<b>锯了几刀</b>，不是几段：<br>4段只要锯3刀，每刀4分钟。", a_box="7刀 × 4 = 28"),
         xhs_title="锯成4段要12分钟，锯成8段要几分钟？",
         grade=4, grade_zh="五年级", ask_en="Cutting a log into 4 pieces takes 12 minutes. At the same speed, how long for 8 pieces? 🪚", ask_zh="把木头锯成4段要12分钟。速度不变，锯成8段要几分钟？",
         tags_zh="#数学思维 #小学数学 #锯木头问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 28 minutes, not 24! 4 pieces need only 3 cuts, so each cut takes 12 ÷ 3 = 4 minutes. 8 pieces need 7 cuts: 7 × 4 = 28 minutes.",
         ans_zh="答案：28分钟，不是24分钟！锯成4段只要锯3刀，每刀 12 ÷ 3 = 4 分钟。锯成8段要锯7刀：7 × 4 = 28 分钟。"),

    dict(slug="10-double-the-side", fig=fig_square2, answer="4 times", trap="2 times",
         check=lambda: (6 * 6) / (3 * 3) == 4,
         why="doubling the area because the side doubled",
         en=dict(q_top="Double the side of a <b>square</b>.", q_sub="How many times bigger is its area?", q_box="area × ?",
                 a_top="<g>4</g> times, not 2", a_sub="The side doubles in <b>both</b> directions:<br>2 × 2 = 4.", a_box="36 = 4 × 9"),
         zh=dict(q_top="正方形的边长<b>扩大到2倍</b>", q_sub="面积扩大到几倍？", q_box="面积 × ?",
                 a_top="<g>4</g> 倍，不是 2 倍", a_sub="长和宽<b>都</b>变成2倍：<br>2 × 2 = 4。", a_box="36 = 4 × 9"),
         xhs_title="边长变2倍，面积变几倍？",
         grade=5, grade_zh="六年级", ask_en="A square's side goes from 3 cm to 6 cm. How many times bigger is its area? 🟦", ask_zh="正方形的边长从3厘米变成6厘米，面积变成原来的几倍？",
         tags_zh="#数学思维 #小学数学 #面积 #一起来烧脑 #亲子数学",
         ans_en="Answer: 4 times, not 2! The small square is 3 × 3 = 9 cm², the big one 6 × 6 = 36 cm² = 4 × 9. Both the length and the width double: 2 × 2 = 4.",
         ans_zh="答案：4倍，不是2倍！小正方形 3 × 3 = 9 平方厘米，大正方形 6 × 6 = 36 平方厘米 = 4 × 9。长和宽都变成2倍：2 × 2 = 4。"),

    # ---- Fun Math (the Fun Math shorts' questions; banks/math_fun_facts.json m-001..m-009) ----
    dict(slug="11-birthday-23", fig=fig_birthday, answer="23 people", trap="183", trap_zh="183人", title="How many people for a 50% chance of a shared birthday?",
         check=lambda: (1 - math.prod((365 - i) / 365 for i in range(23)) > 0.5 > 1 - math.prod((365 - i) / 365 for i in range(22))) and 23 * 22 // 2 == 253,
         why="183 is half of 365, but it counts days, not pairs of people",
         en=dict(q_top="Two people, <b>same birthday</b>.", q_sub="How many people do you need in a room<br>for a better than 50% chance?", q_box="? people",
                 a_top="Just <g>23</g>, not 183", a_sub="Count <b>pairs</b>, not people: 23 people<br>make 253 pairs, 253 chances to match.", a_box="23 people → 50.7%"),
         zh=dict(q_top="两个人<b>同一天生日</b>", q_sub="一个房间里要有几个人，<br>机会才超过 50%？", q_box="? 人",
                 a_top="只要 <g>23</g> 人，不是 183", a_sub="要数<b>两两配对</b>，不是人数：<br>23 人有 253 对，253 次机会。", a_box="23人 → 50.7%"),
         xhs_title="几个人里，两人同一天生日的机会超过一半？",
         grade=7, grade_zh="六年级", ask_en="How many people do you need in a room for a better than 50% chance that two share a birthday? 🎂", ask_zh="一个房间里要有几个人，才有超过一半的机会，两个人同一天生日？",
         tags_zh="#数学思维 #趣味数学 #生日悖论 #一起来烧脑 #亲子数学",
         ans_en="Answer: just 23, not 183! What matters is the PAIRS: 23 people make 23 × 22 ÷ 2 = 253 pairs, and each pair is a chance to match. The chance all 23 birthdays are different is about 49.3%, so a shared birthday is about 50.7%. With 57 people it's 99%.",
         ans_zh="答案：只要23人，不是183人！关键是两两配对：23人有 23 × 22 ÷ 2 = 253 对，每一对都是一次撞生日的机会。23人生日全不同的概率约 49.3%，所以有人同一天的概率约 50.7%。57人就到 99% 了。"),

    dict(slug="12-rope-around-earth", fig=fig_rope, answer="about 16 cm", trap="thinner than a hair", trap_zh="比头发丝还细", title="Add 1 m to a rope around the Earth. How big is the gap?",
         check=lambda: round(100 / (2 * math.pi)) == 16,
         why="1 m spread over 40,000 km feels like nothing, but the gap doesn't depend on the Earth's size",
         en=dict(q_top="A rope fits snugly<br>around the <b>Earth</b>.", q_sub="Add just <b>1 meter</b> and lift it evenly.<br>How big is the gap under it?", q_box="gap = ?",
                 a_top="About <g>16 cm</g> (6 inches)!", a_sub="Circumference = 2π × radius, so 1 m more<br>adds 1 ÷ 2π m to the radius, on <b>any</b> circle.", a_box="1 m ÷ 2π ≈ 16 cm"),
         zh=dict(q_top="一根绳子紧紧绕<b>地球</b>一圈", q_sub="绳子只加长 <b>1 米</b>，均匀撑起来，<br>下面的空隙有多大？", q_box="空隙 = ?",
                 a_top="约 <g>16 厘米</g>！", a_sub="周长 = 2π × 半径，周长多 1 米，<br>半径就多 1 ÷ 2π 米，<b>任何</b>圆都一样。", a_box="1米 ÷ 2π ≈ 16厘米"),
         xhs_title="绕地球一圈的绳子加长1米，空隙有多大？",
         grade=7, grade_zh="六年级", ask_en="A rope fits snugly around the Earth's equator (40,000 km). Add just 1 meter and lift it evenly all the way around. How big is the gap under it? 🌍", ask_zh="一根绳子紧紧绕地球赤道一圈（约4万公里）。绳子只加长1米，均匀撑起来，下面的空隙有多大？",
         tags_zh="#数学思维 #趣味数学 #圆的周长 #一起来烧脑 #亲子数学",
         ans_en="Answer: about 16 cm (6 inches), big enough for a cat to crawl under! Circumference = 2π × radius, so 1 m more rope adds 1 ÷ 2π ≈ 0.16 m to the radius. The Earth's size cancels out: around a basketball, the gap is the same 16 cm.",
         ans_zh="答案：约16厘米，猫都能钻过去！周长 = 2π × 半径，周长多1米，半径就多 1 ÷ 2π ≈ 0.16 米。地球多大根本不影响：绕篮球一圈加1米，空隙也是16厘米。"),

    dict(slug="13-trick-1089", fig=fig_1089, answer="1089", trap="it depends", trap_zh="看选的数", title="The 1089 trick: reverse, subtract, reverse, add",
         check=lambda: all((d := abs(n - rev3(n))) + rev3(d) == 1089 for n in range(100, 1000) if abs(n // 100 - n % 10) >= 2),
         why="it looks like the answer must depend on the number you pick",
         en=dict(q_top="The <b>3-digit</b> trick", q_sub="Pick one whose first and last digits differ by 2+.<br>Reverse, subtract. Reverse the answer, add.", q_box="= ?",
                 a_top="Always <g>1089</g>!", a_sub="The difference is always a multiple of 99<br>(198, 297, … 891), and each one ends at 1089.", a_box="= 1089"),
         zh=dict(q_top="<b>三位数</b>魔术", q_sub="首尾两位相差 2 以上。倒过来，大减小；<br>再把结果倒过来，相加。", q_box="= ?",
                 a_top="永远是 <g>1089</g>！", a_sub="差总是 99 的倍数（198、297 … 891），<br>每一个倒过来相加都是 1089。", a_box="= 1089"),
         xhs_title="随便选个三位数，最后都会变成同一个数？",
         grade=3, grade_zh="三年级", ask_en="Pick a 3-digit number whose first and last digits differ by at least 2 (like 721). Reverse it and subtract the smaller from the bigger. Reverse the answer and ADD. What do you get? 🔢", ask_zh="选一个三位数，首尾两位相差2以上（比如721）。倒过来，大减小；再把结果倒过来，相加。得多少？",
         tags_zh="#数学思维 #小学数学 #数学魔术 #一起来烧脑 #亲子数学",
         ans_en="Answer: 1089, every time! 721 − 127 = 594, 594 + 495 = 1089. The difference of a number and its reverse is always 99 × (first digit − last digit): 198, 297, … 891. Each has a 9 in the middle and outer digits adding to 9, so adding its reverse always gives 1089.",
         ans_zh="答案：永远是1089！721 − 127 = 594，594 + 495 = 1089。一个数减去它的倒序数，差总是 99 ×（首位 − 末位）：198、297 … 891。它们中间都是9、两头加起来是9，所以倒过来一加都是1089。"),

    dict(slug="14-doubling-penny", fig=fig_penny, answer="the penny", trap="$1,000,000", trap_zh="100万元", title="$1,000,000 now, or 1 penny that doubles every day for 30 days?",
         check=lambda: 2 ** 29 == 536870912 and 2 ** 19 == 524288 and 2 ** 29 / 100 > 5 * 10 ** 6,
         why="after 20 days the penny is only $5,243, but doubling speeds up",
         en=dict(q_top="Which is worth <b>more</b>?", q_sub="$1,000,000 right now, or 1 penny<br>that doubles every day for 30 days?", q_box="which one?",
                 a_top="The <g>penny</g>: $5.37 million", a_sub="Day 20 is only $5,243. Doubling looks slow,<br>then each new day beats all the others combined.", a_box="2²⁹¢ = $5,368,709"),
         zh=dict(q_top="哪个<b>更值钱</b>？", q_sub="现在就给 100万元，还是 1分钱<br>每天翻一倍，翻 30 天？", q_box="选哪个？",
                 a_top="选 <g>1分钱</g>：约 537万元", a_sub="第20天才 5243 元。翻倍开头很慢，<br>后面每一天都比前面所有天加起来还多。", a_box="2²⁹分 = 536.9万元"),
         xhs_title="100万元，还是每天翻倍的1分钱？",
         grade=4, grade_zh="四年级", ask_en="Which is worth more: $1,000,000 right now, or 1 penny that doubles every day for 30 days? 💰", ask_zh="现在就给你100万元，还是给你1分钱、每天翻一倍、翻30天？选哪个？",
         tags_zh="#数学思维 #趣味数学 #指数增长 #一起来烧脑 #亲子数学",
         ans_en="Answer: the penny, by a mile! Day 1: 1¢, day 2: 2¢, day 3: 4¢ … day 30: 2²⁹ cents = $5,368,709.12. On day 20 it's only $5,242.88, so almost all the money comes in the last 10 days.",
         ans_zh="答案：选1分钱，差得远！第1天1分，第2天2分，第3天4分……第30天是 2²⁹ 分 = 5,368,709.12 元。第20天才 5,242.88 元，几乎所有的钱都在最后10天。"),

    dict(slug="15-pizza-18-vs-two-12", fig=fig_pizza, answer="one 18-inch pizza", trap="two 12-inch", trap_zh="两个12寸", title="One 18-inch pizza or two 12-inch pizzas?",
         check=lambda: 9 * 9 > 2 * 6 * 6 and round(math.pi * 81) == 254 and round(math.pi * 36) == 113 and round(2 * math.pi * 36) == 226,
         why="12 + 12 = 24 > 18, but area grows with the square of the size",
         en=dict(q_top="Which is <b>more pizza</b>?", q_sub="One 18-inch pizza,<br>or two 12-inch pizzas?", q_box="which one?",
                 a_top="The <g>one 18-inch</g> pizza!", a_sub="Area = π × radius²: π × 9² ≈ 254 sq in,<br>π × 6² ≈ 113, and two of those = 226.", a_box="81π > 72π"),
         zh=dict(q_top="哪边<b>披萨更多</b>？", q_sub="一个 18 寸披萨，<br>还是两个 12 寸披萨？", q_box="选哪个？",
                 a_top="<g>一个 18 寸</g>更多！", a_sub="面积 = π × 半径²：π × 9² ≈ 254，<br>π × 6² ≈ 113，两个加起来 226。", a_box="81π > 72π"),
         xhs_title="一个18寸披萨，还是两个12寸？",
         grade=7, grade_zh="六年级", ask_en="Same price, same thickness: which gives you more pizza, one 18-inch pizza or two 12-inch pizzas? 🍕", ask_zh="同样的价钱、同样的厚度：一个18寸披萨，还是两个12寸披萨，哪边更多？",
         tags_zh="#数学思维 #小学数学 #圆的面积 #一起来烧脑 #亲子数学",
         ans_en="Answer: the one 18-inch pizza! Pizza sizes are diameters. 18-inch: π × 9² ≈ 254 square inches. Two 12-inch: 2 × π × 6² ≈ 226. The big one has 12.5% more, because area grows with the square of the size.",
         ans_zh="答案：一个18寸更多！披萨的尺寸是直径。18寸：π × 9² ≈ 254 平方英寸。两个12寸：2 × π × 6² ≈ 226 平方英寸。大的多了12.5%，因为面积跟着尺寸的平方变大。"),

    dict(slug="16-point-nine-repeating", fig=fig_nines, answer="exactly 1", trap="less than 1", trap_zh="小于1", title="0.999…: a tiny bit less than 1, or exactly 1?",
         check=lambda: __import__("fractions").Fraction(9, 10) / (1 - __import__("fractions").Fraction(1, 10)) == 1,
         why="it feels like it's always a tiny bit short, but there's no last 9 to be short after",
         en=dict(q_top="The 9s <b>never end</b>.", q_sub="Is 0.999… a tiny bit less than 1,<br>or exactly equal to 1?", q_box="< 1 or = 1 ?",
                 a_top="<g>Exactly 1</g>!", a_sub="Times 10 moves every 9 one place left,<br>and the endless 9s cancel when you subtract.", a_box="0.999… = 1"),
         zh=dict(q_top="9 <b>永远写不完</b>", q_sub="0.999… 比 1 小一点点，<br>还是正好等于 1？", q_box="< 1 还是 = 1 ?",
                 a_top="<g>正好等于 1</g>！", a_sub="乘 10，每个 9 往左挪一位，<br>相减时无穷多个 9 正好抵消。", a_box="0.999… = 1"),
         xhs_title="0.999…到底等不等于1？",
         grade=7, grade_zh="五年级", ask_en="0.999… has 9s that never end. Is it a tiny bit less than 1, or exactly equal to 1? 🤯", ask_zh="0.999… 的9永远写不完。它比1小一点点，还是正好等于1？",
         tags_zh="#数学思维 #小学数学 #循环小数 #一起来烧脑 #亲子数学",
         ans_en="Answer: exactly 1! Call it x = 0.999…. Then 10x = 9.999…, and 10x − x = 9, so 9x = 9 and x = 1. Another way: 1/3 = 0.333…, and 3 × 0.333… = 0.999… = 3 × 1/3 = 1. (0.999 with a fixed number of 9s IS less than 1; it's the never-ending 9s that make it equal.)",
         ans_zh="答案：正好等于1！设 x = 0.999…，那么 10x = 9.999…，10x − x = 9，所以 9x = 9，x = 1。再看一种：1/3 = 0.333…，3 × 0.333… = 0.999…，而 3 × 1/3 = 1。（只写有限个9的 0.999 确实小于1，是“永远写不完”让它等于1。）"),
    dict(slug="17-flash-4100", fig=fig_flash, flash=FLASH, answer="4100", trap="5000", trap_zh="5000", title="Flash math: add 1000 + 40 + 1000 + 30 + 1000 + 20 + 1000 + 10 in your head",
         check=lambda: sum(FLASH) == 4100,
         why="adding left to right, 4090 + 10 feels like it rolls over to the next thousand",
         en=dict(q_top="Add them <b>in your head</b>.", q_sub="No paper, no calculator.<br>What's the total?", q_box="Total = ?",
                 a_top="<g>4100</g>, not 5000", a_sub="Add the thousands, then the small numbers.<br>4090 + 10 only rolls over the <r>hundreds</r>.", a_box="4000 + 100 = 4100"),
         zh=dict(q_top="<b>心算</b>，加起来是多少？", q_sub="不许用笔，不许用计算器。", q_box="总和 = ?",
                 a_top="<g>4100</g>，不是 5000", a_sub="先加千，再加小的数。<br>4090 + 10 只进到<r>百位</r>。", a_box="4000 + 100 = 4100"),
         xhs_title="心算挑战：8个数，加起来是多少？",
         grade=3, grade_zh="二年级", ask_en="Watch the numbers flash and add them in your head. No paper, no pausing. What's the total? 🧠", ask_zh="盯住图里的数，心算加起来。不许用笔，不许暂停。总和是多少？",
         tags_zh="#数学思维 #小学数学 #心算 #一起来烧脑 #亲子数学",
         ans_en="Answer: 4100, not 5000! Add the thousands first: 1000 × 4 = 4000. Then the small numbers: 40 + 30 + 20 + 10 = 100. 4000 + 100 = 4100. Adding left to right, most people reach 4090, and + 10 feels like the jump to 5000, but it only rolls over the hundreds.",
         ans_zh="答案：4100，不是5000！先加千：1000 × 4 = 4000；再加小的数：40 + 30 + 20 + 10 = 100；4000 + 100 = 4100。从左往右加，到4090再加10，脑子容易跳到5000，其实只进到百位。"),
    dict(slug="18-rolling-ring", fig=fig_ring, video="2026-10-30-rolling-ring", pin="A Ring Rolling Inside a Hoop", answer="4 turns", trap="5", trap_zh="5圈", title="A ring rolls around the inside of a hoop. How many turns?",
         check=lambda: (10 - 2) * 2 * math.pi / (2 * 2 * math.pi) == 4 and 10 / 2 == 5,
         why="dividing the hoop's rim by the ring's rim, 10 ÷ 2 = 5, but the ring's center only goes around a circle of radius 8",
         en=dict(q_top="A ring rolls <b>inside</b> a hoop.", q_sub="Ring radius 2, hoop radius 10, no slipping.<br>How many times does the ring turn?", q_box="? turns",
                 a_top="<g>4</g> turns, not 5", a_sub="Follow the <b>center</b>: it goes around a circle of<br>radius 10 − 2 = 8, and each turn moves it 2π × 2.", a_box="8 ÷ 2 = 4"),
         zh=dict(q_top="小圆在大圆<b>里面</b>滚一圈", q_sub="小圆半径 2，大圆半径 10，不打滑。<br>回到起点时，小圆自己转了几圈？", q_box="? 圈",
                 a_top="<g>4</g> 圈，不是 5 圈", a_sub="看<b>圆心</b>：它走的圆半径是 10 − 2 = 8，<br>小圆每转一圈，圆心走 2π × 2。", a_box="8 ÷ 2 = 4"),
         xhs_title="小圆在大圆里滚一圈，自己转了几圈？",
         grade=8, grade_zh="初二", ask_en="A small ring (radius 2) rolls all the way around the inside of a big hoop (radius 10), without slipping, until it's back where it started. How many full turns does the ring make? 🔄", ask_zh="半径2的小圆，贴着半径10的大圆里面滚一圈（不打滑），回到起点。小圆自己转了几圈？",
         tags_zh="#数学思维 #初中数学 #圆 #一起来烧脑 #亲子数学",
         ans_en="Answer: 4, not 5! 10 ÷ 2 = 5 would be right on a straight road as long as the hoop's rim. But the ring's center only goes around a circle of radius 10 − 2 = 8, and each full turn moves the center one ring rim (2π × 2). So 2π × 8 ÷ (2π × 2) = 4. (Roll it around the OUTSIDE and it's 6!)",
         ans_zh="答案：4圈，不是5圈！10 ÷ 2 = 5 是在一条和大圆周长一样长的直路上滚的结果。小圆的圆心只走了一个半径 10 − 2 = 8 的圆，小圆每转一圈，圆心走 2π × 2。所以 2π × 8 ÷ (2π × 2) = 4。（在大圆外面滚，是6圈！）"),
    dict(slug="19-staircase-rectangles", fig=fig_stairs, video="2026-10-30-staircase-rectangles", pin="Count the Rectangles in the Staircase", answer="70", trap="15", trap_zh="15个",
         title="How many rectangles are in this staircase of 15 squares?",
         check=lambda: sum(1 for r1 in range(1, 6) for r2 in range(r1, 6) for c1 in range(1, 6) for c2 in range(c1, 6) if r2 + c2 <= 6) == 70
                       == sum(k * r for r in range(1, 6) for k in range(1, 7 - r)),
         why="counting only the 15 small squares, when long strips and big blocks count too",
         en=dict(q_top="How many <b>rectangles</b>?", q_sub="Any size, as long as it stays inside the stairs.<br>Squares count too!", q_box="? rectangles",
                 a_top="<g>70</g> rectangles, not 15", a_sub="Each square is the <b>top-right corner</b> of<br>column × row rectangles. Add them all up.", a_box="15 + 20 + 18 + 12 + 5 = 70"),
         zh=dict(q_top="图中有几个<b>长方形</b>？", q_sub="大小不限，不能超出台阶。<br>正方形也算！", q_box="? 个",
                 a_top="<g>70</g> 个，不是 15 个", a_sub="每个小方格是 列 × 行 个长方形的<b>右上角</b>，<br>全部加起来。", a_box="15 + 20 + 18 + 12 + 5 = 70"),
         xhs_title="15个小方格搭成台阶，有几个长方形？",
         grade=5, grade_zh="五年级", ask_en="How many rectangles are in this staircase? Any size counts, squares too, but it must stay inside the stairs. 🪜", ask_zh="15个小方格搭成的台阶里，一共有几个长方形？大小不限，正方形也算，但不能超出台阶。",
         tags_zh="#数学思维 #小学数学 #数图形 #一起来烧脑 #亲子数学",
         ans_en="Answer: 70, not 15! Long strips and big blocks count too. The quick way: a rectangle fits exactly when its top-right square is in the stairs. A square in column 3, row 2 (from the bottom left) is the top-right corner of 3 × 2 = 6 rectangles. Do that for all 15 squares: 15 + 20 + 18 + 12 + 5 = 70.",
         ans_zh="答案：70个，不是15个！长条和大块也要算。快速数法：长方形的右上角方格在台阶里，它就一定在台阶里。从左下角数，第3列第2行的方格是 3 × 2 = 6 个长方形的右上角。15个方格都这样算：15 + 20 + 18 + 12 + 5 = 70。"),
    dict(slug="20-dot-grid-squares", fig=fig_dots, video="2026-10-29-dot-grid-squares", pin="How Many Squares on 20 Dots?", answer="30", trap="20", trap_zh="20个",
         title="20 dots: how many squares, tilted ones too?",
         check=lambda: sum((5 - k) * (4 - k) for k in (1, 2, 3)) == 20 and sum((5 - p - q) * (4 - p - q) for p in (1, 2) for q in (1, 2) if p + q <= 3) == 10,
         why="counting only the straight squares and missing the tilted ones",
         en=dict(q_top="How many <b>squares</b>?", q_sub="All 4 corners on dots. Every size,<br>tilted ones too!", q_box="? squares",
                 a_top="<g>30</g> squares, not 20", a_sub="20 straight ones, plus <b>10 tilted</b>:<br>6 like the purple one, 4 like the blue one.", a_box="20 + 6 + 4 = 30"),
         zh=dict(q_top="能连出几个<b>正方形</b>？", q_sub="四个顶点都在点上，大小不限，<br>斜着的也算！", q_box="? 个",
                 a_top="<g>30</g> 个，不是 20 个", a_sub="正着的20个，再加<b>斜着的10个</b>：<br>紫色这种6个，蓝色这种4个。", a_box="20 + 6 + 4 = 30"),
         xhs_title="20个点，能连出几个正方形？",
         grade=6, grade_zh="五年级", ask_en="20 dots in 4 rows of 5. How many squares have all 4 corners on dots? Every size, tilted ones too! 🔲", ask_zh="4行5列共20个点，四个顶点都在点上的正方形有几个？大小不限，斜着的也算！",
         tags_zh="#数学思维 #小学数学 #数图形 #一起来烧脑 #亲子数学",
         ans_en="Answer: 30, not 20! Straight squares: 12 small, 6 of size 2 and 2 of size 3 make 20. But squares can stand on a corner: 6 small tilted ones (like a diamond in a 2 × 2 box) and 4 bigger tilted ones (in a 3 × 3 box). 20 + 6 + 4 = 30.",
         ans_zh="答案：30个，不是20个！正着的：12个小的，6个边长2的，2个边长3的，共20个。斜着的也是正方形：小菱形那样的6个，更大的斜正方形4个。20 + 6 + 4 = 30。"),
    dict(slug="21-hexagon-triangles", fig=fig_hexagon, video="2026-10-31-hexagon-triangles", pin="Count the Triangles in the Hexagon", answer="38", trap="24", trap_zh="24个",
         title="A hexagon cut into 24 little triangles: how many triangles in all?",
         check=lambda: 24 + 12 + 2 == 38,
         why="counting only the 24 small triangles",
         en=dict(q_top="How many <b>triangles</b>?", q_sub="24 little triangles make this hexagon.<br>Count every size!", q_box="? triangles",
                 a_top="<g>38</g> triangles, not 24", a_sub="12 more with side 2, and two <b>big ones</b><br>stretched across the hexagon.", a_box="24 + 12 + 2 = 38"),
         zh=dict(q_top="图中有几个<b>三角形</b>？", q_sub="六边形被分成24个小三角形，<br>大的小的都要数！", q_box="? 个",
                 a_top="<g>38</g> 个，不是 24 个", a_sub="边长2的还有12个，<br>还有横跨六边形的<b>两个大三角形</b>。", a_box="24 + 12 + 2 = 38"),
         xhs_title="六边形里藏着几个三角形？",
         grade=5, grade_zh="五年级", ask_en="This hexagon is cut into 24 little triangles. How many triangles of any size can you find? 🔺", ask_zh="这个六边形被分成24个小三角形。大大小小一共有几个三角形？",
         tags_zh="#数学思维 #小学数学 #数图形 #一起来烧脑 #亲子数学",
         ans_en="Answer: 38, not 24! Besides the 24 little ones there are 12 triangles with side 2 (6 point up, 6 point down), and 2 big triangles with side 3 that stretch across the hexagon, one pointing up and one down. 24 + 12 + 2 = 38.",
         ans_zh="答案：38个，不是24个！除了24个小三角形，边长2的还有12个（6个尖朝上，6个尖朝下），还有2个边长3的大三角形横跨整个六边形，一个朝上一个朝下。24 + 12 + 2 = 38。"),

    # ---- AMC 8 Core Formula challenges (.claude/skills/math-formula/challenges.json; the formula videos aren't on vantee.ai/v, so no video link) ----
    dict(slug="22-round-trip", fig=fig_trip, answer="120 miles", trap="125", trap_zh="125千米",
         title="40 mph there, 60 mph back, 5 hours round trip: how far?",
         check=lambda: 120 / 40 + 120 / 60 == 5 and (40 + 60) / 2 * 5 / 2 == 125,
         why="averaging 40 and 60 to 50 mph, when the slow trip takes longer",
         en=dict(q_top="<b>40 mph</b> there, <b>60 mph</b> back.", q_sub="Same road. The round trip takes 5 hours.<br>How far away is the aunt?", q_box="? miles",
                 a_top="<g>120</g> miles, not 125", a_sub="You spend <b>longer</b> at 40 mph,<br>so the average isn't 50.", a_box="3 h + 2 h = 5 h"),
         zh=dict(q_top="去时 <b>40</b>，回来 <b>60</b>", q_sub="去时每小时40千米，回来每小时60千米，<br>沿原路往返共5小时。姨妈家多远？", q_box="? 千米",
                 a_top="<g>120</g> 千米，不是 125", a_sub="慢的那一趟<b>用时更长</b>，<br>平均速度不是50。", a_box="3小时 + 2小时 = 5小时"),
         xhs_title="去40回60，往返5小时，有多远？",
         grade=7, grade_zh="六年级", ask_en="Sam drives to his aunt's at 40 mph and comes back the same way at 60 mph. The round trip takes 5 hours. How many miles away does his aunt live? 🚗", ask_zh="小山开车去姨妈家，每小时40千米；沿原路回来，每小时60千米。往返一共5小时。姨妈家离出发地多少千米？",
         tags_zh="#数学思维 #小学数学 #行程问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 120 miles, not 125! The average speed is NOT 50 mph, because Sam spends longer at the slow speed. Check: 120 ÷ 40 = 3 hours there, 120 ÷ 60 = 2 hours back, 3 + 2 = 5 hours. ✓",
         ans_zh="答案：120千米，不是125！平均速度不是50，因为慢的那一趟用时更长。验算：去 120 ÷ 40 = 3小时，回 120 ÷ 60 = 2小时，3 + 2 = 5小时。✓"),
    dict(slug="23-right-trapezoid", fig=fig_trapezoid, answer="96", trap="120", trap_zh="120",
         title="A trapezoid with sides 9 and 15 and a slanted side of 10: what's its area?",
         check=lambda: (9 + 15) / 2 * math.sqrt(10 ** 2 - (15 - 9) ** 2) == 96 and (9 + 15) / 2 * 10 == 120,
         why="using the slanted side 10 as the height",
         en=dict(q_top="Find the <b>area</b>.", q_sub="Two right angles. The parallel sides are 9 and 15,<br>the slanted side is 10.", q_box="area = ?",
                 a_top="<g>96</g>, not 120", a_sub="10 is slanted, not the height.<br>The height makes a <b>6-8-10</b> triangle: 8.", a_box="(9 + 15) ÷ 2 × 8 = 96"),
         zh=dict(q_top="求梯形的<b>面积</b>", q_sub="有两个直角，上下底是 9 和 15，<br>斜着的腰是 10。", q_box="面积 = ?",
                 a_top="<g>96</g>，不是 120", a_sub="10 是斜边，不是高。<br>高围出一个 <b>6-8-10</b> 三角形：高是 8。", a_box="(9 + 15) ÷ 2 × 8 = 96"),
         xhs_title="这个梯形的面积，很多人算成120",
         grade=7, grade_zh="八年级", ask_en="This trapezoid has two right angles. Its parallel sides are 9 and 15, and the slanted side is 10. What is its area? 📐", ask_zh="这个梯形有两个直角，上下底是9和15，斜着的腰是10。面积是多少？",
         tags_zh="#数学思维 #初中数学 #几何 #一起来烧脑 #亲子数学",
         ans_en="Answer: 96, not 120! The slanted side 10 is not the height. Drop the height from the top corner: it leaves 15 − 9 = 6 at the bottom, and a right triangle with sides 6 and 10 has height 8 (6-8-10). Area = (9 + 15) ÷ 2 × 8 = 96.",
         ans_zh="答案：96，不是120！斜着的10不是高。从上底的角往下作高，下面多出 15 − 9 = 6，斜边10、底6的直角三角形，高是8（6-8-10）。面积 = (9 + 15) ÷ 2 × 8 = 96。"),
    dict(slug="24-the-walk", fig=fig_walk, answer="20 m", trap="28", trap_zh="28米",
         title="9 m east, 5 m north, 3 m east, 11 m north: how far from the start?",
         check=lambda: math.hypot(9 + 3, 5 + 11) == 20 and 9 + 3 + 5 + 11 - 28 == 0,
         why="adding 12 east and 16 north, when the straight line is the long side of a right triangle",
         en=dict(q_top="How far is she from the <b>start</b>?", q_sub="9 m east, 5 m north, 3 m east, 11 m north.<br>In a straight line.", q_box="? m",
                 a_top="<g>20</g> m, not 28", a_sub="12 east and 16 north in all.<br>The straight line is the <b>long side</b>.", a_box="12² + 16² = 20²"),
         zh=dict(q_top="她离<b>起点</b>有多远？", q_sub="向东9米，向北5米，向东3米，向北11米。<br>算直线距离。", q_box="? 米",
                 a_top="<g>20</g> 米，不是 28", a_sub="一共向东12米、向北16米，<br>直线距离是<b>斜边</b>。", a_box="12² + 16² = 20²"),
         xhs_title="东9北5东3北11，离起点多远？",
         grade=8, grade_zh="八年级", ask_en="Mia walks 9 m east, 5 m north, 3 m east, then 11 m north. How far is she from where she started, in a straight line? 🚶‍♀️", ask_zh="小米向东走9米，向北5米，再向东3米，然后向北11米。她离出发点的直线距离是多少米？",
         tags_zh="#数学思维 #初中数学 #勾股定理 #一起来烧脑 #亲子数学",
         ans_en="Answer: 20 m, not 28! Add each direction: 9 + 3 = 12 m east, 5 + 11 = 16 m north. The straight line home is the long side of a right triangle: 12² + 16² = 144 + 256 = 400 = 20².",
         ans_zh="答案：20米，不是28米！把方向分开加：向东 9 + 3 = 12米，向北 5 + 11 = 16米。直线距离是直角三角形的斜边：12² + 16² = 144 + 256 = 400 = 20²。"),
    dict(slug="25-height-to-the-long-side", fig=fig_hyp, answer="4.8", trap="5", trap_zh="5",
         title="Right triangle 6, 8, 10: how long is the height to the long side?",
         check=lambda: 6 * 8 / 10 == 4.8,
         why="guessing the line from the right angle to the MIDDLE of the long side (that one is 5, but it isn't the height)",
         en=dict(q_top="How long is the <b>height</b>?", q_sub="A right triangle with sides 6, 8 and 10.<br>The height goes from the right angle to the long side.", q_box="height = ?",
                 a_top="<g>4.8</g>, not 5", a_sub="Find the <b>area</b> two ways:<br>6 × 8 = 10 × height.", a_box="48 ÷ 10 = 4.8"),
         zh=dict(q_top="斜边上的<b>高</b>是多少？", q_sub="直角三角形三边是 6、8、10。<br>高从直角顶点垂直画到斜边。", q_box="高 = ?",
                 a_top="<g>4.8</g>，不是 5", a_sub="用<b>面积</b>算两遍：<br>6 × 8 = 10 × 高。", a_box="48 ÷ 10 = 4.8"),
         xhs_title="6、8、10的直角三角形，斜边上的高是多少？",
         grade=6, grade_zh="五年级", ask_en="A right triangle has sides 6, 8 and 10. How long is the height from the right angle down to the long side? 📐", ask_zh="一个直角三角形三边是6、8、10。从直角顶点到斜边的高是多少？",
         tags_zh="#数学思维 #小学数学 #三角形面积 #一起来烧脑 #亲子数学",
         ans_en="Answer: 4.8, not 5! Work out the area two ways. With the two short sides: 6 × 8 ÷ 2 = 24. With the long side as the base: 10 × height ÷ 2 = 24. So the height is 48 ÷ 10 = 4.8. (5 is the line to the MIDDLE of the long side, which isn't the height.)",
         ans_zh="答案：4.8，不是5！面积用两种方法算：两条直角边，6 × 8 ÷ 2 = 24；斜边当底，10 × 高 ÷ 2 = 24。所以高 = 48 ÷ 10 = 4.8。（5是到斜边中点的线段，不是高。）"),
    dict(slug="26-bigger-garden", fig=fig_garden, answer="12 m", trap="27", trap_zh="27米",
         title="Each side of a square garden grows 3 m and the area grows 81 m²: how long was each side?",
         check=lambda: (12 + 3) ** 2 - 12 ** 2 == 81 == 2 * 3 * 12 + 3 * 3 and 81 / 3 == 27,
         why="dividing 81 by 3, as if the new part were one strip",
         en=dict(q_top="A square garden <b>grows</b>.", q_sub="Each side gets 3 m longer.<br>The area grows by 81 m². How long was each side?", q_box="side = ?",
                 a_top="<g>12</g> m, not 27", a_sub="The new part is <b>two strips</b> and a corner:<br>3 × 12 + 3 × 12 + 3 × 3 = 81.", a_box="36 + 36 + 9 = 81"),
         zh=dict(q_top="正方形花园<b>扩大</b>了", q_sub="每条边加长3米，面积增加81平方米。<br>原来每条边多长？", q_box="边长 = ?",
                 a_top="<g>12</g> 米，不是 27", a_sub="多出来的是<b>两条长条</b>加一个角：<br>3 × 12 + 3 × 12 + 3 × 3 = 81。", a_box="36 + 36 + 9 = 81"),
         xhs_title="边长加3米，面积多81，原来边长多少？",
         grade=7, grade_zh="六年级", ask_en="Each side of a square garden grows by 3 m, and its area grows by 81 m². How long was each side at first? 🌱", ask_zh="一个正方形花园每条边加长3米，面积就增加81平方米。原来每条边长多少米？",
         tags_zh="#数学思维 #小学数学 #面积 #一起来烧脑 #亲子数学",
         ans_en="Answer: 12 m, not 27! The new part is an L shape: two strips, each 3 × side, plus a 3 × 3 corner. So 6 × side + 9 = 81, 6 × side = 72, side = 12. Check: 15 × 15 − 12 × 12 = 225 − 144 = 81. ✓",
         ans_zh="答案：12米，不是27米！多出来的是一个L形：两条长条，每条 3 × 边长，再加一个 3 × 3 的角。所以 6 × 边长 + 9 = 81，边长 = 12。验算：15 × 15 − 12 × 12 = 225 − 144 = 81。✓"),
    dict(slug="27-twelve-sided-diagonals", fig=fig_diagonals, answer="54", trap="108", trap_zh="108条",
         title="How many diagonals does a 12-sided shape have?",
         check=lambda: sum(1 for i in range(12) for j in range(i + 1, 12) if (j - i) % 12 not in (1, 11)) == 54 == 12 * 9 // 2,
         why="12 corners × 9 diagonals each, which counts every diagonal twice (once from each end)",
         en=dict(q_top="How many <b>diagonals</b>?", q_sub="A 12-sided shape. A diagonal joins two corners<br>that are not next to each other, like the red one.", q_box="? diagonals",
                 a_top="<g>54</g>, not 108", a_sub="9 from each corner, but each diagonal<br>has <b>two ends</b>, so halve it.", a_box="12 × 9 ÷ 2 = 54"),
         zh=dict(q_top="有几条<b>对角线</b>？", q_sub="十二边形。对角线连接两个不相邻的顶点，<br>比如红色这条。", q_box="? 条",
                 a_top="<g>54</g> 条，不是 108", a_sub="每个顶点出发 9 条，但每条对角线<br>有<b>两个端点</b>，要除以 2。", a_box="12 × 9 ÷ 2 = 54"),
         xhs_title="十二边形有几条对角线？",
         grade=6, grade_zh="五年级", ask_en="A 12-sided shape: how many diagonals does it have? A diagonal joins two corners that are not next to each other. 🔷", ask_zh="一个十二边形有几条对角线？对角线连接两个不相邻的顶点。",
         tags_zh="#数学思维 #小学数学 #数图形 #一起来烧脑 #亲子数学",
         ans_en="Answer: 54, not 108! From each corner you can draw a diagonal to 9 others (not itself, not its 2 neighbors). 12 × 9 = 108 counts every diagonal twice, once from each end. 108 ÷ 2 = 54.",
         ans_zh="答案：54条，不是108！每个顶点能连到9个顶点（去掉自己和两个相邻的）。12 × 9 = 108 把每条对角线从两头各数了一次，108 ÷ 2 = 54。"),
    dict(slug="28-pour-the-water", fig=fig_pour, answer="4", trap="6", trap_zh="6",
         title="Pour a full cylinder (radius 4, height 9) into one with radius 6: how deep is the water?",
         check=lambda: 4 * 4 * 9 / (6 * 6) == 4 and 9 * 4 / 6 == 6,
         why="scaling by the radius (6 is 1.5 × 4), when the floor's area grows 1.5 × 1.5 times",
         en=dict(q_top="Pour it all into the <b>wider</b> one.", q_sub="Radius 4, 9 deep, full of water →<br>an empty cylinder with radius 6.", q_box="? deep",
                 a_top="<g>4</g> deep, not 6", a_sub="The floor is 1.5 × 1.5 = <b>2.25 times</b> bigger,<br>so the water is 2.25 times shallower.", a_box="9 ÷ 2.25 = 4"),
         zh=dict(q_top="倒进<b>更粗</b>的圆柱里", q_sub="半径4、高9的圆柱装满了水，<br>全部倒进半径6的空圆柱。", q_box="水深 = ?",
                 a_top="水深 <g>4</g>，不是 6", a_sub="底面积是 1.5 × 1.5 = <b>2.25 倍</b>，<br>水深就是原来的 2.25 分之一。", a_box="9 ÷ 2.25 = 4"),
         xhs_title="把水倒进更粗的圆柱，水有多深？",
         grade=7, grade_zh="六年级", ask_en="A cylinder with radius 4 and height 9 is full of water. All of it is poured into an empty cylinder with radius 6. How deep is the water? 🥛", ask_zh="一个半径4、高9的圆柱装满了水，全部倒进一个半径6的空圆柱里。水有多深？",
         tags_zh="#数学思维 #小学数学 #圆柱体积 #一起来烧脑 #亲子数学",
         ans_en="Answer: 4, not 6! The water's volume stays the same. The floor's area goes with radius × radius: 4 × 4 = 16 before, 6 × 6 = 36 after (π cancels). So 16 × 9 = 36 × depth, depth = 144 ÷ 36 = 4.",
         ans_zh="答案：4，不是6！水的体积不变。底面积跟着 半径 × 半径 变：原来 4 × 4 = 16，现在 6 × 6 = 36（π约掉）。所以 16 × 9 = 36 × 水深，水深 = 144 ÷ 36 = 4。"),
    dict(slug="29-neither-6-nor-10", fig=fig_hundred, answer="77", trap="74", trap_zh="74个",
         title="From 1 to 100, how many numbers are multiples of neither 6 nor 10?",
         check=lambda: sum(1 for n in range(1, 101) if n % 6 and n % 10) == 77 and 100 - 16 - 10 == 74,
         why="crossing out 30, 60 and 90 twice (they're multiples of both 6 and 10)",
         en=dict(q_top="From <b>1 to 100</b>,", q_sub="how many numbers are multiples<br>of <b>neither</b> 6 nor 10?", q_box="? numbers",
                 a_top="<g>77</g>, not 74", a_sub="30, 60 and 90 are multiples of <b>both</b>.<br>Cross them out only once.", a_box="100 − (16 + 10 − 3) = 77"),
         zh=dict(q_top="从 <b>1 到 100</b>，", q_sub="既不是6的倍数、<br>也不是10的倍数的数有几个？", q_box="? 个",
                 a_top="<g>77</g> 个，不是 74", a_sub="30、60、90 <b>两边都算了</b>，<br>只能去掉一次。", a_box="100 − (16 + 10 − 3) = 77"),
         xhs_title="1到100，不是6也不是10的倍数有几个？",
         grade=5, grade_zh="五年级", ask_en="From 1 to 100, how many whole numbers are multiples of neither 6 nor 10? 🔢", ask_zh="从1到100的整数中，既不是6的倍数、也不是10的倍数的有几个？",
         tags_zh="#数学思维 #小学数学 #容斥原理 #一起来烧脑 #亲子数学",
         ans_en="Answer: 77, not 74! There are 16 multiples of 6 and 10 multiples of 10. But 30, 60 and 90 are on both lists, so only 16 + 10 − 3 = 23 numbers get crossed out. 100 − 23 = 77.",
         ans_zh="答案：77个，不是74个！6的倍数有16个，10的倍数有10个。但30、60、90两边都算了一次，所以要去掉的只有 16 + 10 − 3 = 23 个。100 − 23 = 77。"),
    dict(slug="30-two-taken-away", fig=fig_mean, answer="21", trap="18", trap_zh="18",
         title="6 numbers average 15. Take 2 away and the rest average 12. What do the 2 average?",
         check=lambda: (6 * 15 - 4 * 12) / 2 == 21,
         why="guessing the 2 must be 3 above the average, when the drop is shared by 4 numbers",
         en=dict(q_top="Take <b>two</b> away.", q_sub="6 numbers average 15. Take 2 away,<br>and the 4 left average 12.", q_box="the 2 average = ?",
                 a_top="<g>21</g>, not 18", a_sub="Work with <b>totals</b>, not averages:<br>90 − 48 = 42 for the 2 numbers.", a_box="42 ÷ 2 = 21"),
         zh=dict(q_top="<b>拿走</b>两个数", q_sub="6个数的平均数是15，拿走2个后，<br>剩下4个的平均数是12。", q_box="这2个的平均数 = ?",
                 a_top="<g>21</g>，不是 18", a_sub="算<b>总和</b>，别算平均数：<br>90 − 48 = 42 是这两个数的和。", a_box="42 ÷ 2 = 21"),
         xhs_title="拿走两个数，平均数从15变成12，拿走的是多少？",
         grade=6, grade_zh="四年级", ask_en="6 numbers have an average of 15. Two of them are taken away, and the 4 left have an average of 12. What is the average of the 2 taken away? ➗", ask_zh="6个数的平均数是15。去掉其中2个，剩下4个的平均数是12。去掉的两个数，平均数是多少？",
         tags_zh="#数学思维 #小学数学 #平均数 #一起来烧脑 #亲子数学",
         ans_en="Answer: 21, not 18! Use totals. The 6 numbers add to 6 × 15 = 90. The 4 left add to 4 × 12 = 48. So the 2 taken away add to 90 − 48 = 42, and their average is 42 ÷ 2 = 21.",
         ans_zh="答案：21，不是18！用总和算：6个数的和是 6 × 15 = 90，剩下4个的和是 4 × 12 = 48。拿走的两个数加起来 90 − 48 = 42，平均数 42 ÷ 2 = 21。"),
    dict(slug="31-cut-the-triangle", fig=fig_similar, answer="42", trap="12", trap_zh="12",
         title="The small triangle has area 8. What is the area of the rest?",
         check=lambda: 8 * (10 / 4) ** 2 - 8 == 42 and 8 * 6 / 4 == 12,
         why="scaling the area like a length (6 is 1.5 × 4, so 1.5 × 8)",
         en=dict(q_top="The blue triangle's area is <b>8</b>.", q_sub="AD = 4, DB = 6, and DE is parallel to BC.<br>What is the area of the green part?", q_box="area = ?",
                 a_top="<g>42</g>, not 12", a_sub="The big triangle is 2.5 times as wide <b>and</b> tall:<br>8 × 2.5 × 2.5 = 50.", a_box="50 − 8 = 42"),
         zh=dict(q_top="蓝色三角形的面积是 <b>8</b>", q_sub="AD = 4，DB = 6，DE 平行于 BC。<br>下面那块的面积是多少？", q_box="面积 = ?",
                 a_top="<g>42</g>，不是 12", a_sub="大三角形的长和宽<b>都</b>是 2.5 倍：<br>8 × 2.5 × 2.5 = 50。", a_box="50 − 8 = 42"),
         xhs_title="小三角形面积是8，剩下的梯形面积是多少？",
         grade=8, grade_zh="九年级", ask_en="In triangle ABC, AD = 4, DB = 6, and DE is parallel to BC. The small triangle ADE has area 8. What is the area of the rest (DBCE)? 🔺", ask_zh="三角形ABC中，AD = 4，DB = 6，DE平行于BC。小三角形ADE的面积是8。梯形DBCE的面积是多少？",
         tags_zh="#数学思维 #初中数学 #相似三角形 #一起来烧脑 #亲子数学",
         ans_en="Answer: 42, not 12! AB = 4 + 6 = 10, so the big triangle is the small one scaled by 10 ÷ 4 = 2.5. Area grows in both directions: 8 × 2.5 × 2.5 = 50. The rest is 50 − 8 = 42.",
         ans_zh="答案：42，不是12！AB = 4 + 6 = 10，大三角形是小三角形放大 10 ÷ 4 = 2.5 倍。面积要乘两次：8 × 2.5 × 2.5 = 50。剩下的部分 50 − 8 = 42。"),
    # ---- AMC 8 explainers with an answer video on vantee.ai/v (posts 32-36; question = the video's quiz-bank question) ----
    dict(slug="32-goldfish-pond", fig=fig_goldfish, video="2026-10-31-goldfish-pond", pin="The Goldfish Pond Percent Puzzle", answer="100", trap="20", trap_zh="20条",
         title="200 fish, 90% goldfish: take out how many goldfish to make it 80%?",
         check=lambda: (180 - 100) / (200 - 100) == 0.8 and 200 * 0.1 == 20,
         why="taking 10% of 200, when the 20 other fish have to become 20% of what's left",
         en=dict(q_top="A pond has <b>200 fish</b>.", q_sub="90% are goldfish. How many goldfish must you<br>take out so 80% of the fish left are goldfish?", q_box="? goldfish",
                 a_top="<g>100</g> goldfish, not 20", a_sub="The <b>20 other fish</b> never move.<br>To be 20%, only 100 fish can be left.", a_box="80 out of 100 = 80%"),
         zh=dict(q_top="池塘里有 <b>200 条鱼</b>", q_sub="90% 是金鱼。要拿走几条金鱼，<br>剩下的鱼里金鱼才占 80%？", q_box="? 条",
                 a_top="<g>100</g> 条，不是 20 条", a_sub="<b>20 条别的鱼</b>一直都在，<br>要占 20%，总数只能剩 100 条。", a_box="100 条里 80 条 = 80%"),
         xhs_title="200条鱼，金鱼90%变80%，要拿走几条？",
         grade=6, grade_zh="六年级", ask_en="A pond has 200 fish, and 90% of them are goldfish. How many goldfish must be taken out so that 80% of the fish left are goldfish? 🐟", ask_zh="池塘里有200条鱼，90%是金鱼。要拿走几条金鱼，剩下的鱼里金鱼才占80%？",
         tags_zh="#数学思维 #小学数学 #百分数 #一起来烧脑 #亲子数学",
         ans_en="Answer: 100, not 20! There are 20 fish that aren't goldfish, and they all stay. For goldfish to be 80%, those 20 must be 20% of what's left, so only 100 fish can remain. 200 − 100 = 100 goldfish come out (80 goldfish + 20 others = 100 ✓).",
         ans_zh="答案：100条，不是20条！不是金鱼的20条一直都在。金鱼要占80%，这20条就要占20%，所以只能剩100条鱼。200 − 100 = 100 条金鱼要拿走（剩 80 条金鱼 + 20 条别的鱼 ✓）。"),
    dict(slug="33-ladder-over-the-box", fig=fig_ladder, video="2026-10-30-ladder-over-box", pin="How Long Is the Ladder?", answer="35 ft", trap="15", trap_zh="15米",
         title="A ladder leans over a 12 × 12 box to the wall, its foot 9 from the box: how long is it?",
         check=lambda: math.hypot(9, 12) == 15 and 12 / 9 * 21 == 28 and math.hypot(21, 28) == 35,
         why="stopping at the box: 9-12-15 is only the piece up to the box's edge",
         en=dict(q_top="How long is the <b>ladder</b>?", q_sub="Its foot is 9 ft from a 12 × 12 ft box.<br>It touches the box's edge and reaches the wall.", q_box="ladder = ?",
                 a_top="<g>35</g> ft, not 15", a_sub="15 only reaches the box. It keeps rising <b>12 per 9</b>:<br>21 ft across, 28 ft up at the wall.", a_box="21² + 28² = 35²"),
         zh=dict(q_top="<b>梯子</b>有多长？", q_sub="箱子高12米、深12米，靠着墙。梯子脚离箱子9米，<br>搭过箱子的边，一直靠到墙上。", q_box="梯子 = ?",
                 a_top="<g>35</g> 米，不是 15", a_sub="15 只到箱子边。它每横走 9 就升高 12：<br>横 21 米，到墙时高 28 米。", a_box="21² + 28² = 35²"),
         xhs_title="梯子搭过箱子靠到墙上，有多长？",
         grade=8, grade_zh="八年级", ask_en="A box 12 ft tall and 12 ft deep sits against a wall. A ladder's foot is 9 ft from the box; it touches the box's top outer edge and reaches the wall. How long is the ladder? 🪜", ask_zh="一个高12米、深12米的箱子靠着墙。梯子脚离箱子9米，梯子搭过箱子外侧的上边，靠到墙上。梯子有多长？",
         tags_zh="#数学思维 #初中数学 #勾股定理 #一起来烧脑 #亲子数学",
         ans_en="Answer: 35 ft, not 15! 9-12-15 is only the piece up to the box. The ladder keeps the same slope, rising 12 ft for every 9 ft across. The wall is 9 + 12 = 21 ft from the foot, so it meets the wall 28 ft up. Length: 21² + 28² = 35².",
         ans_zh="答案：35米，不是15！9-12-15 只是到箱子边的那一段。梯子坡度不变，每横走9米升高12米。墙离梯子脚 9 + 12 = 21 米，所以靠到墙上的高度是28米。长度：21² + 28² = 35²。"),
    dict(slug="34-buses-every-8", fig=fig_buses, video="2026-11-18-buses-every-8", pin="How Many Buses Does She Pass?", answer="9 buses", trap="5", trap_zh="5辆",
         title="Buses every 8 minutes, a 40-minute trip: how many oncoming buses do you meet?",
         check=lambda: sum(1 for t in range(-80, 81, 8) if -40 < t < 40) == 9 and 40 // 8 == 5,
         why="40 ÷ 8 = 5 counts only the buses that leave B during the trip, not the 4 already on the road",
         en=dict(q_top="Buses every <b>8 minutes</b>.", q_sub="Both towns, same times. Trip: 40 min.<br>Jo rides A → B. How many oncoming buses?", q_box="? buses",
                 a_top="<g>9</g> buses, not 5", a_sub="<b>4 are already on the road</b> when she leaves,<br>and 5 more leave B while she drives.", a_box="4 + 5 = 9"),
         zh=dict(q_top="每 <b>8 分钟</b>发一班车", q_sub="两个城同时发车，单程 40 分钟。<br>小乔从 A 坐到 B，路上会遇到几辆 B → A 的车？", q_box="? 辆",
                 a_top="<g>9</g> 辆，不是 5 辆", a_sub="她出发时<b>路上已经有 4 辆</b>，<br>途中 B 又发出 5 辆。", a_box="4 + 5 = 9"),
         xhs_title="每8分钟一班车，路上能遇到几辆？",
         grade=5, grade_zh="五年级", ask_en="Buses leave town A and town B every 8 minutes, at the same times. Each trip takes 40 minutes. Jo rides from A to B. How many buses going the other way does she pass on the road? 🚌", ask_zh="A城和B城每8分钟同时各发一班车，单程40分钟。小乔从A坐到B，路上会遇到几辆从B开往A的车？（在车站遇到的不算）",
         tags_zh="#数学思维 #小学数学 #行程问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 9, not 5! 40 ÷ 8 = 5 only counts buses that leave B during her trip. When Jo leaves, 4 buses from B are already on the road (they left 8, 16, 24 and 32 minutes ago). 4 + 5 = 9.",
         ans_zh="答案：9辆，不是5辆！40 ÷ 8 = 5 只算了她路上B城新发的车。小乔出发时，B城8、16、24、32分钟前发的4辆车已经在路上了。4 + 5 = 9。"),
    dict(slug="35-circle-in-a-rectangle", fig=fig_circle_rect, video="2026-11-15-circle-through-rectangle", pin="Find the Radius of the Circle", answer="17", trap="15", trap_zh="15",
         title="A circle through two corners of a 30 × 25 rectangle touches the top: what's its radius?",
         check=lambda: 15 ** 2 + (25 - 17) ** 2 == 17 ** 2,
         why="taking half of 30, the center's sideways distance, as the radius",
         en=dict(q_top="Find the <b>radius</b>.", q_sub="The rectangle is 30 by 25. The circle goes through<br>A and B and just touches the top side.", q_box="<i>r</i> = ?",
                 a_top="<g>17</g>, not 15", a_sub="The center is <b>r below the top</b>, so 25 − r above AB.<br>Then the right triangle 15, 25 − r, r.", a_box="15² + 8² = 17²"),
         zh=dict(q_top="求圆的<b>半径</b>", q_sub="长方形长30、宽25。圆经过 A 和 B，<br>并且刚好碰到上边。", q_box="<i>r</i> = ?",
                 a_top="<g>17</g>，不是 15", a_sub="圆心离上边 <b>r</b>，离 AB 就是 25 − r。<br>直角三角形三边：15、25 − r、r。", a_box="15² + 8² = 17²"),
         xhs_title="圆穿过长方形两个角，半径多少？",
         grade=8, grade_zh="八年级", ask_en="Rectangle ABCD is 30 wide and 25 tall. A circle goes through corners A and B and just touches the top side. What is its radius? ⭕", ask_zh="长方形ABCD长30、宽25。一个圆经过A、B两个角，并且刚好碰到上边。半径是多少？",
         tags_zh="#数学思维 #初中数学 #勾股定理 #一起来烧脑 #亲子数学",
         ans_en="Answer: 17, not 15! The center sits r below the top side, so it is 25 − r above AB, and 15 to the side of A. From the center to A is also r: 15² + (25 − r)² = r², so 225 + 625 = 50r and r = 17. Check: 15² + 8² = 17².",
         ans_zh="答案：17，不是15！圆心在上边下面 r 处，离 AB 是 25 − r，离 A 横向 15。圆心到 A 也是 r：15² + (25 − r)² = r²，225 + 625 = 50r，r = 17。验算：15² + 8² = 17²。"),
    dict(slug="36-up-and-down-the-hill", fig=fig_hill, video="2026-10-31-hill-average-speed", pin="Average Speed Up and Down a Hill", answer="18 km/h", trap="24", trap_zh="24",
         title="Up a 3 km hill at 12 km/h, down at 10 m/s: what's the average speed?",
         check=lambda: 6 / (3 / 12 + 3 / 36) == 18 and 10 * 3600 / 1000 == 36 and (12 + 36) / 2 == 24,
         why="averaging 12 and 36, when the slow climb takes 3 times as long",
         en=dict(q_top="Up and down a <b>3 km</b> hill.", q_sub="Up at 12 km/h, back down at 10 m/s.<br>Average speed for the round trip?", q_box="? km/h",
                 a_top="<g>18</g> km/h, not 24", a_sub="10 m/s = 36 km/h. Up takes <b>15 min</b>, down 5 min:<br>6 km in 20 minutes.", a_box="6 km ÷ ⅓ h = 18"),
         zh=dict(q_top="上坡 <b>12 千米/时</b>，下坡 <b>10 米/秒</b>", q_sub="小乔骑车上一个 3 千米的坡，再原路下来。<br>全程平均速度是多少千米/时？", q_box="? 千米/时",
                 a_top="<g>18</g>，不是 24", a_sub="10 米/秒 = 36 千米/时。<br>上坡 <b>15 分钟</b>，下坡 5 分钟。", a_box="6 ÷ ⅓ = 18"),
         xhs_title="上坡12千米/时，下坡10米/秒，平均多快？",
         grade=6, grade_zh="六年级", ask_en="Jo bikes up a 3 km hill at 12 km/h, then back down the same hill at 10 meters per second. What is her average speed for the whole round trip, in km/h? 🚴", ask_zh="小乔骑车上一个3千米的坡，速度12千米/时；再原路下坡，速度10米/秒。全程平均速度是多少千米/时？",
         tags_zh="#数学思维 #小学数学 #行程问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 18 km/h, not 24! First, 10 m/s = 36 km/h. Averaging 12 and 36 gives 24, but she spends much longer going up: 3 km at 12 km/h is 15 minutes, down at 36 km/h is 5 minutes. 6 km in 20 minutes (⅓ hour) = 18 km/h.",
         ans_zh="答案：18千米/时，不是24！先换单位：10米/秒 = 36千米/时。12和36平均是24，但上坡用的时间长得多：3千米、12千米/时是15分钟；下坡36千米/时只要5分钟。20分钟（⅓小时）骑6千米 = 18千米/时。"),
    dict(slug="37-diagonal-squares", fig=fig_diagonal, video="2026-11-19-diagonal-30-by-18", pin="A Diagonal Across the Grid", answer="42", trap="48", trap_zh="48",
         title="A diagonal across a 30 × 18 grid: how many squares does it pass through?",
         check=lambda: len(diag_cells(30, 18)) == 42 == 30 + 18 - math.gcd(30, 18) and 30 + 18 == 48,
         why="adding 30 and 18, when 6 times the line slips through a grid corner and enters only one new square",
         en=dict(q_top="Draw the <b>diagonal</b>.", q_sub="A 30 by 18 grid of little squares.<br>How many squares does it pass through?", q_box="? squares",
                 a_top="<g>42</g>, not 48", a_sub="Each grid line it crosses starts a new square,<br><b>but 5 times it goes through a corner</b>.", a_box="30 + 18 − 6 = 42"),
         zh=dict(q_top="画一条<b>对角线</b>", q_sub="一个 30 × 18 的方格长方形。<br>对角线穿过了几个小方格？", q_box="? 个",
                 a_top="<g>42</g> 个，不是 48", a_sub="每穿过一条格线就进一个新方格，<br><b>穿过格点时只进一个</b>：路上有 5 个格点。", a_box="30 + 18 − 6 = 42"),
         xhs_title="30×18的方格，对角线穿过几个格子？",
         grade=6, grade_zh="六年级", ask_en="A 30 by 18 rectangle is drawn on grid paper. A diagonal goes from one corner to the opposite corner. How many of the little squares does it pass through (not just touch at a corner)? 📐", ask_zh="在方格纸上画一个30×18的长方形，从一个角到对角画一条对角线。对角线穿过了几个小方格？（只碰到格点的不算）",
         tags_zh="#数学思维 #小学数学 #找规律 #一起来烧脑 #亲子数学",
         ans_en="Answer: 42, not 48! Every time the diagonal crosses a grid line it enters a new square: 1 + 29 + 17 = 47. But 5 times it goes right through a grid corner, crossing two lines at once and entering just one new square. 47 − 5 = 42. Shortcut: 30 + 18 − 6, where 6 is the biggest number that divides both 30 and 18.",
         ans_zh="答案：42个，不是48！对角线每穿过一条格线，就进入一个新方格：1 + 29 + 17 = 47。但它有5次正好穿过格点，一次跨两条线，只进一个新方格。47 − 5 = 42。速算：30 + 18 − 6，6是30和18的最大公因数。"),
    dict(slug="38-drain-twice", fig=fig_drain, video="2026-11-18-tank-drain-twice", pin="The Juice and Water Tank", answer="16 liters", trap="14", trap_zh="14升",
         title="Drain some juice, top up with water, twice: 64 L became 36 L. How much each time?",
         check=lambda: [x for x in range(1, 64) if 64 * (1 - x / 64) ** 2 == 36] == [16] and (64 - 36) / 2 == 14,
         why="splitting the 28 L of juice lost in half, when the second drain takes out watered-down juice",
         en=dict(q_top="How many liters were<br>drained <b>each time</b>?", q_sub="A tank is full: 64 L of pure juice.<br>Drain some, refill with water, stir.<br>Drain the <b>same number of liters</b>, refill again.<br>Now only 36 L of juice is left.", q_box="? L each time",
                 a_top="<g>16</g> L, not 14", a_sub="Each drain keeps the same <b>fraction</b> of the juice:<br>64 → 48 → 36, ¾ each time.", a_box="64 × ¾ × ¾ = 36"),
         zh=dict(q_top="<b>每次</b>倒掉几升？", q_sub="满满一桶 64 升纯果汁。倒掉一些，加满水，搅匀。<br>再倒掉<b>同样的升数</b>，再加满水。<br>现在桶里只剩 36 升果汁。", q_box="每次 ? 升",
                 a_top="<g>16</g> 升，不是 14", a_sub="每次留下果汁的<b>同一个比例</b>：<br>64 → 48 → 36，每次留 ¾。", a_box="64 × ¾ × ¾ = 36"),
         xhs_title="果汁倒掉两次再加水，每次倒了几升？",
         grade=7, grade_zh="七年级", ask_en="A tank holds 64 liters of pure juice. Some is drained, the tank is topped up with water and stirred. Then the same number of liters is drained again and topped up with water. Now the tank has 36 liters of juice in it. How many liters were drained each time? 🧃", ask_zh="一个桶装满64升纯果汁。倒掉一些，再加满水，搅匀；然后再倒掉同样多的升数，再加满水。现在桶里还有36升果汁。每次倒掉了几升？",
         tags_zh="#数学思维 #初中数学 #浓度问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 16 liters, not 14! 64 − 36 = 28 liters of juice are gone, but not 14 + 14: the second drain pours out watered-down juice, so it takes less juice. Each drain keeps the same fraction, and 36/64 = ¾ × ¾. So each drain keeps ¾ of the tank and pours out ¼ of 64 = 16 liters (juice lost: 16, then 12).",
         ans_zh="答案：16升，不是14！果汁一共少了 64 − 36 = 28 升，但不是 14 + 14：第二次倒掉的是兑了水的果汁，倒出的果汁更少。每次留下的比例一样，36/64 = ¾ × ¾，所以每次留 ¾，倒掉 64 的 ¼ = 16 升（倒掉的果汁：16升，然后12升）。"),
    dict(slug="39-robot-turns", fig=fig_robot, video="2026-11-18-robot-turns-north", pin="The Turning Robot", answer="15 turns", trap="30", trap_zh="30次",
         title="A robot turns right 12°, then 24°, then 36°… after how many turns does it face north again?",
         check=lambda: next(n for n in range(1, 100) if 6 * n * (n + 1) % 360 == 0) == 15 and 360 // 12 == 30 and 6 * 5 * 6 == 180,
         why="360 ÷ 12, as if every turn were 12°; the turns grow",
         en=dict(q_top="Facing <b>north</b> again?", q_sub="A robot facing north turns right 12°, then 24°,<br>then 36°… each turn 12° more than the last.", q_box="after ? turns",
                 a_top="<g>15</g> turns, not 30", a_sub="The turns <b>grow</b>. After n turns: 12 × (1 + … + n).<br>After 15: 1440°, exactly 4 full turns.", a_box="12 × 120 = 4 × 360"),
         zh=dict(q_top="什么时候又<b>朝北</b>？", q_sub="机器人朝北，先右转 12°，再右转 24°，<br>再右转 36°……每次多转 12°。第几次后又朝北？", q_box="第 ? 次",
                 a_top="<g>15</g> 次，不是 30", a_sub="每次转得<b>越来越多</b>：n 次共转 12 × (1 + … + n)。<br>15 次：1440°，正好 4 圈。", a_box="12 × 120 = 4 × 360"),
         xhs_title="机器人每次多转12°，第几次又朝北？",
         grade=6, grade_zh="六年级", ask_en="A robot faces north. It turns right 12°, then 24°, then 36°, and so on: each turn is 12° more than the one before. After how many turns is it facing north again for the first time? 🤖", ask_zh="一个机器人面朝北。它先向右转12°，再向右转24°，再向右转36°……每次比上一次多转12°。转完第几次后，它第一次重新面朝北？",
         tags_zh="#数学思维 #小学数学 #角度 #一起来烧脑 #亲子数学",
         ans_en="Answer: 15 turns, not 30! 360 ÷ 12 = 30 would be right if every turn were 12°, but the turns grow. After n turns the robot has turned 12 × (1 + 2 + … + n) degrees. After 5 turns that's 180°: it faces south. After 15 turns it's 12 × 120 = 1440°, exactly 4 full turns, and no smaller number works.",
         ans_zh="答案：15次，不是30！360 ÷ 12 = 30 只在每次都转12°时才对，可是每次转得越来越多。转n次一共转了 12 × (1 + 2 + … + n) 度。转5次是180°：面朝南。转15次是 12 × 120 = 1440°，正好4整圈，更少的次数都不行。"),
    dict(slug="40-nine-dots-inside", fig=fig_dot_square, video="2026-11-18-tilted-square-9-dots", pin="Area of a Tilted Square on Dots", answer="10", trap="9", trap_zh="9",
         title="A tilted square on dot paper with 9 dots inside: what's its area?",
         check=lambda: (abs(sum(ax * by - bx * ay for (ax, ay), (bx, by) in zip(SQ, SQ[1:] + SQ[:1]))) / 2 == 10 and len(lattice_inside(SQ)) == 9
                        and all(math.gcd(bx - ax, by - ay) == 1 for (ax, ay), (bx, by) in zip(SQ, SQ[1:] + SQ[:1]))),
         why="one square unit per dot inside, which forgets the dots on the corners",
         en=dict(q_top="Find the <b>area</b>.", q_sub="The dots are 1 apart. Its corners are on dots,<br>and 9 dots are inside it.", q_box="area = ?",
                 a_top="<g>10</g>, not 9", a_sub="Draw the 4 × 4 box around it and <b>cut off<br>the 4 corner triangles</b> (1 by 3 each).", a_box="16 − 4 × 1.5 = 10"),
         zh=dict(q_top="求正方形的<b>面积</b>", q_sub="相邻两点相距 1。正方形的四个角都在点上，<br>里面有 9 个点。", q_box="面积 = ?",
                 a_top="<g>10</g>，不是 9", a_sub="在外面画一个 4 × 4 的大正方形，<br><b>减去四个角上的三角形</b>（每个 1 × 3）。", a_box="16 − 4 × 1.5 = 10"),
         xhs_title="斜着的正方形里有9个点，面积是多少？",
         grade=6, grade_zh="六年级", ask_en="The dots are 1 unit apart. A tilted square has its corners on four of the dots, and exactly 9 dots are inside it. What is its area? 🔲", ask_zh="点阵中相邻两点相距1。一个斜着的正方形四个角都在点上，里面正好有9个点。这个正方形的面积是多少？",
         tags_zh="#数学思维 #小学数学 #面积 #一起来烧脑 #亲子数学",
         ans_en="Answer: 10, not 9! Nine dots inside doesn't mean 9 square units. Draw the 4 × 4 box around the tilted square: area 16. Cut off the 4 corner triangles, each 1 by 3, so 1.5 each: 16 − 6 = 10. (Pick's rule agrees: 9 inside, plus half of the 4 corner dots, minus 1 = 10.)",
         ans_zh="答案：10，不是9！里面有9个点，不等于面积是9。在斜正方形外面画一个4 × 4的大正方形，面积16；减去四个角上的三角形，每个是1 × 3的一半，1.5：16 − 6 = 10。（皮克定理也一样：里面9个点 + 4个角上的点的一半 − 1 = 10。）"),
    dict(slug="41-two-wrong-clocks", fig=fig_clocks, video="2026-11-15-gaining-losing-clocks", pin="Two Wrong Clocks", answer="144 days", trap="720", trap_zh="720天",
         title="One clock gains 2 minutes a day, one loses 3: when do they show the same time again?",
         check=lambda: next(d for d in range(1, 1000) if 5 * d % 720 == 0) == 144 and 720 // (3 - 2) == 720 and (12 * 60 + 2 * 144) % 720 == (12 * 60 - 3 * 144) % 720 == 288,
         why="subtracting the rates (3 − 2 = 1 minute a day), when the clocks drift in opposite directions",
         en=dict(q_top="Two <b>wrong</b> clocks.", q_sub="Both are right today. One gains 2 min a day,<br>one loses 3. When do they next match?", q_box="in ? days",
                 a_top="<g>144</g> days, not 720", a_sub="They drift <b>apart</b>: the gap grows 5 min a day.<br>On a clock face, 12 hours apart looks like no gap.", a_box="720 min ÷ 5 = 144"),
         zh=dict(q_top="两个<b>不准</b>的钟", q_sub="今天都对准了。一个每天快 2 分钟，<br>一个每天慢 3 分钟。几天后两个钟又显示同一时间？", q_box="? 天后",
                 a_top="<g>144</g> 天，不是 720", a_sub="它们往<b>两边</b>走：每天差距多 2 + 3 = 5 分钟。<br>钟面上差 12 小时，看起来就一样。", a_box="720 分 ÷ 5 = 144"),
         xhs_title="一个钟每天快2分，一个慢3分，几天后又一样？",
         grade=5, grade_zh="五年级", ask_en="Two ordinary 12-hour clocks are both set to the right time today. One gains 2 minutes a day, and the other loses 3 minutes a day. In how many days will they next show exactly the same time? ⏰", ask_zh="两个普通的12小时钟今天都对准了时间。一个每天快2分钟，另一个每天慢3分钟。几天后两个钟会再次显示完全相同的时间？",
         tags_zh="#数学思维 #小学数学 #时钟问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 144 days, not 720! They drift in opposite directions, so the gap grows by 2 + 3 = 5 minutes a day, not 3 − 2 = 1. And they don't need to be a whole day apart: on a 12-hour face, 12 hours apart looks the same. 12 hours = 720 minutes, and 720 ÷ 5 = 144. On day 144 one is 4 h 48 min fast, the other 7 h 12 min slow, and both show the same time.",
         ans_zh="答案：144天，不是720！两个钟往相反方向走，差距每天增加 2 + 3 = 5 分钟，不是 3 − 2 = 1。而且不用差一整天：12小时的钟面上，差12小时看起来一模一样。12小时 = 720分钟，720 ÷ 5 = 144。第144天，一个快4小时48分，一个慢7小时12分，显示的时间相同。"),
    dict(slug="42-three-triangles", fig=fig_three_tri, video="2026-11-19-rectangle-three-triangles", pin="Find the Middle Triangle's Area", answer="24", trap="36", trap_zh="36",
         title="Three corner triangles of a rectangle are 15, 9 and 12: what's the middle triangle?",
         check=lambda: [S for S in range(37, 200) if S * (72 - S) == 720] == [60] and 10 * 3 / 2 == 15 and 3 * 6 / 2 == 9 and 6 * 4 / 2 == 12 and 15 + 9 + 12 == 36,
         why="adding the three corner triangles, which is everything outside the middle one",
         en=dict(q_top="Find the <b>middle</b> triangle.", q_sub="In rectangle ABCD, E is on BC and F is on DC.<br>The three corner triangles are 15, 9 and 12.", q_box="area AEF = ?",
                 a_top="<g>24</g>, not 36", a_sub="36 is everything <b>outside</b> it. The three corners<br>force the rectangle to be 60.", a_box="60 − 36 = 24"),
         zh=dict(q_top="求<b>中间</b>三角形的面积", q_sub="E 在 BC 上，F 在 DC 上。<br>三个角上的三角形面积是 15、9、12。", q_box="AEF = ?",
                 a_top="<g>24</g>，不是 36", a_sub="36 是它<b>外面</b>三块的和。<br>三个角的面积决定了长方形是 60。", a_box="60 − 36 = 24"),
         xhs_title="长方形三个角的三角形是15、9、12，中间多大？",
         grade=8, grade_zh="八年级", ask_en="E is on side BC and F is on side DC of rectangle ABCD. Triangle ABE has area 15, triangle ECF has area 9 and triangle ADF has area 12. What is the area of the middle triangle AEF? 📐", ask_zh="长方形ABCD中，E在BC边上，F在DC边上。三角形ABE面积15，三角形ECF面积9，三角形ADF面积12。中间的三角形AEF面积是多少？",
         tags_zh="#数学思维 #初中数学 #面积 #一起来烧脑 #亲子数学",
         ans_en="Answer: 24, not 36! 15 + 9 + 12 = 36 is everything OUTSIDE the middle triangle. Call the rectangle w by h with area S. From 15 and 12, BE = 30/w and DF = 24/h, and triangle ECF gives (h − BE)(w − DF) = 18. Multiply out: S − 54 + 720/S = 18, so S = 60 (or 12, too small to hold 36). A 10 × 6 rectangle works: 15, 9 and 12 check. Middle: 60 − 36 = 24.",
         ans_zh="答案：24，不是36！15 + 9 + 12 = 36 是中间三角形外面三块的和。设长方形长w、宽h，面积S。由15和12得 BE = 30/w，DF = 24/h；三角形ECF给出 (h − BE)(w − DF) = 18。展开：S − 54 + 720/S = 18，所以 S = 60（另一个解12太小，装不下36）。10 × 6 的长方形正好：15、9、12都对。中间：60 − 36 = 24。"),
    dict(slug="43-round-twice", fig=fig_round, video="2026-11-19-rounding-twice", pin="Round Twice or Round Once?", answer="50", trap="10", trap_zh="10",
         title="Round to the nearest tenth, then to a whole number, or round once: how often do they differ?",
         check=lambda: (lambda D, H: sum(1 for k in range(1000) if (D(k) / 100).quantize(D("0.1"), H).quantize(D("1"), H) != (D(k) / 100).quantize(D("1"), H)))(
             __import__("decimal").Decimal, __import__("decimal").ROUND_HALF_UP) == 50 and len(range(45, 1000, 100)) == 10,
         why="counting only the exact ties 0.45, 1.45, … 9.45; 2.46 to 2.49 split them too",
         en=dict(q_top="How often do they <b>differ</b>?", q_sub="Jan and Tim round the same 1,000 numbers:<br>0.00, 0.01, 0.02, … up to 9.99. (5 rounds up.)<br>Jan rounds twice. Tim rounds once.", q_box="? numbers",
                 a_top="<g>50</g>, not 10", a_sub="2.46 → 2.5 → <b>3</b> for Jan, but 2.46 → <b>2</b> for Tim.<br>Any number ending in .45 to .49 does this.", a_box="5 × 10 = 50"),
         zh=dict(q_top="有几个数结果<b>不同</b>？", q_sub="小简和小提把同样的 1000 个数四舍五入：<br>0.00, 0.01, 0.02, … 一直到 9.99。<br>小简分两次，小提只用一次。", q_box="? 个数",
                 a_top="<g>50</g> 个，不是 10", a_sub="小简：2.46 → 2.5 → <b>3</b>；小提：2.46 → <b>2</b>。<br>小数部分是 .45 到 .49 的数都这样。", a_box="5 × 10 = 50"),
         xhs_title="四舍五入两次和一次，结果会不一样吗？",
         grade=5, grade_zh="五年级", ask_en="Jan and Tim both round the same 1,000 numbers: 0.00, 0.01, 0.02, … up to 9.99. Jan rounds twice: first to the nearest tenth, then to the nearest whole number. Tim rounds once, straight to the nearest whole number. (5 rounds up.) For how many of the 1,000 numbers are their answers different? 🔢", ask_zh="小简和小提把同样的1000个数四舍五入：0.00、0.01、0.02……一直到9.99。小简分两次：先保留一位小数，再取整数；小提只用一次，直接取整数。比如7.38：小简先得7.4，再得7；小提直接得7，结果相同。这1000个数里，有几个数两人的结果不同？",
         tags_zh="#数学思维 #小学数学 #四舍五入 #一起来烧脑 #亲子数学",
         ans_en="Answer: 50, not 10! It isn't just the ties like 2.45. Take 2.46: Jan rounds it to 2.5, then up to 3. Tim rounds 2.46 straight down to 2. The same happens for 2.45, 2.46, 2.47, 2.48 and 2.49: 5 numbers in every whole-number block, from 0.45 to 9.49. 10 blocks × 5 = 50.",
         ans_zh="答案：50个，不是10！不只是2.45这样的数。比如2.46：小简先得2.5，再得3；小提直接得2。2.45、2.46、2.47、2.48、2.49都这样：每个整数段有5个，从0.45到9.49。10段 × 5 = 50。"),
    dict(slug="44-two-swimmers", fig=fig_pool, video="2026-11-18-pool-swimmers-meet", pin="How Often Do the Swimmers Meet?", answer="8 times", trap="6", trap_zh="6次",
         title="Two swimmers go back and forth in a 75 m pool for 2 minutes: how many times do they meet?",
         check=lambda: len(swim_meets()) == 8 and sum(k == "head" for _, k in swim_meets()) == 6,
         why="counting only the head-on passes; twice Ben catches up with Ana from behind",
         en=dict(q_top="How often do they <b>meet</b>?", q_sub="75 m pool, opposite ends: Ana 3 m/s, Ben 5 m/s.<br>Both turn at every wall. Meetings in 2 minutes?", q_box="? times",
                 a_top="<g>8</g> times, not 6", a_sub="6 head-on passes, <b>plus 2 times Ben catches<br>Ana from behind</b>.", a_box="6 + 2 = 8"),
         zh=dict(q_top="两人<b>相遇</b>几次？", q_sub="75 米的泳池，小安（3 米/秒）和小本（5 米/秒）<br>从两头同时出发，碰壁就折返。2 分钟内相遇几次？", q_box="? 次",
                 a_top="<g>8</g> 次，不是 6", a_sub="迎面相遇 6 次，<br><b>还有 2 次是小本从后面追上小安</b>。", a_box="6 + 2 = 8"),
         xhs_title="75米泳池来回游2分钟，两人相遇几次？",
         grade=6, grade_zh="六年级", ask_en="Ana and Ben start at opposite ends of a 75 m pool at the same moment. Ana swims 3 meters per second and Ben 5 meters per second, and each turns around at once at every wall. In the first 2 minutes, how many times are they at the same spot? (Passing in either direction counts.) 🏊", ask_zh="小安和小本同时从75米泳池的两头出发。小安每秒游3米，小本每秒游5米，碰到池壁马上折返。前2分钟里，两人有几次在同一位置？（迎面和追上都算）",
         tags_zh="#数学思维 #小学数学 #行程问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 8, not 6! Head-on, they meet every time they've swum another 150 m between them (75 m the first time): 6 times in 2 minutes. But twice Ben, the faster one, catches Ana from behind going the same way: at 37.5 s and at 112.5 s, both times 37.5 m from Ana's end. 6 + 2 = 8.",
         ans_zh="答案：8次，不是6！迎面相遇：两人合起来每多游150米就迎面一次（第一次是75米），2分钟里6次。但还有两次是游得快的小本从后面追上小安：在37.5秒和112.5秒，都在离小安出发端37.5米处。6 + 2 = 8。"),
    dict(slug="45-page-digits", fig=fig_pages, video="2026-10-30-page-digits", pin="Count the Digits in a Book", answer="108 pages", trap="99", trap_zh="99页",
         title="Numbering a book's pages took twice as many digits as pages: how many pages?",
         check=lambda: next(n for n in range(1, 1000) if digits_upto(n) == 2 * n) == 108 and digits_upto(99) == 189,
         why="assuming every page has 2 digits; pages 1 to 9 have only one, and each 3-digit page makes up one",
         en=dict(q_top="Count the <b>digits</b>.", q_sub="A book's pages are numbered 1, 2, 3, …<br>That takes exactly twice as many digits as pages.", q_box="? pages",
                 a_top="<g>108</g> pages, not 99", a_sub="Pages 1–9 are <b>9 digits short</b>. Each 3-digit page<br>makes up 1, so 9 of them: pages 100 to 108.", a_box="9 + 180 + 27 = 2 × 108"),
         zh=dict(q_top="数一数<b>数字</b>", q_sub="一本书的页码是 1, 2, 3, …<br>印页码用的数字个数正好是页数的 2 倍。", q_box="? 页",
                 a_top="<g>108</g> 页，不是 99", a_sub="1–9 页<b>少 9 个数字</b>。每个三位数页码多 1 个，<br>要 9 个：第 100 到 108 页。", a_box="9 + 180 + 27 = 2 × 108"),
         xhs_title="页码用的数字是页数的2倍，书有几页？",
         grade=4, grade_zh="四年级", ask_en="The pages of a book are numbered 1, 2, 3, and so on. Printing all the page numbers takes exactly twice as many digits as there are pages. How many pages does the book have? 📖", ask_zh="一本书的页码从1开始编：1、2、3……印完所有页码用的数字个数，正好是页数的2倍。这本书有几页？",
         tags_zh="#数学思维 #小学数学 #页码问题 #一起来烧脑 #亲子数学",
         ans_en="Answer: 108, not 99! Pages 1 to 9 use 1 digit each, so they're 9 digits short of 2 per page. Pages 10 to 99 use exactly 2 each. Every 3-digit page uses 1 extra, so it takes 9 of them to make up the gap: pages 100 to 108. Check: 9 + 180 + 27 = 216 = 2 × 108.",
         ans_zh="答案：108页，不是99！1到9页每页1个数字，比每页2个少了9个。10到99页正好每页2个。每个三位数页码多用1个，要9个才能补上：第100到108页。验算：9 + 180 + 27 = 216 = 2 × 108。"),
    dict(slug="46-points-25-away", fig=fig_circle25, video="2026-11-18-points-25-from-origin", pin="Whole-Number Points on a Circle", answer="20", trap="12", trap_zh="12",
         title="A circle of radius 25 around (0, 0): how many whole-number points are on it?",
         check=lambda: sum(1 for x in range(-25, 26) for y in range(-25, 26) if x * x + y * y == 625) == 20
                        and sum(1 for x in range(-25, 26) for y in range(-25, 26) if x * x + y * y == 625 and 7 not in (abs(x), abs(y))) == 12,
         why="the 4 points on the axes plus the 8 from 15-20-25, missing 7-24-25",
         en=dict(q_top="Points on the <b>circle</b>.", q_sub="Radius 25, centered at (0, 0). How many points<br>with whole-number x and y are exactly on it?", q_box="? points",
                 a_top="<g>20</g>, not 12", a_sub="Not just 15-20-25 (3-4-5 times 5):<br><b>7-24-25</b> works too. 4 + 8 + 8.", a_box="4 + 8 + 8 = 20"),
         zh=dict(q_top="圆上的<b>整数点</b>", q_sub="以 (0, 0) 为圆心、半径 25 画圆。<br>横、纵坐标都是整数的点，有几个正好在圆上？", q_box="? 个",
                 a_top="<g>20</g> 个，不是 12", a_sub="不只是 15-20-25（3-4-5 放大 5 倍），<br><b>7-24-25</b> 也行。4 + 8 + 8。", a_box="4 + 8 + 8 = 20"),
         xhs_title="半径25的圆上，有几个整数点？",
         grade=8, grade_zh="八年级", ask_en="On graph paper, draw a circle of radius 25 centered at (0, 0). How many points with whole-number coordinates, like (25, 0), lie exactly on the circle? ⭕", ask_zh="在坐标纸上以 (0, 0) 为圆心画一个半径25的圆。横、纵坐标都是整数的点（比如 (25, 0)），有几个正好在圆上？",
         tags_zh="#数学思维 #初中数学 #勾股定理 #一起来烧脑 #亲子数学",
         ans_en="Answer: 20, not 12! There are 4 on the axes, like (25, 0). Then 15² + 20² = 25² (the 3-4-5 triangle, times 5) gives 8 more: (±15, ±20) and (±20, ±15). Most people stop there, but 7² + 24² = 625 too: 8 more, like (7, 24). 4 + 8 + 8 = 20.",
         ans_zh="答案：20个，不是12！坐标轴上4个，比如 (25, 0)。15² + 20² = 25²（3-4-5 放大5倍）再给8个：(±15, ±20) 和 (±20, ±15)。很多人到这里就停了，但 7² + 24² = 625 也成立：再8个，比如 (7, 24)。4 + 8 + 8 = 20。"),
]


# ---------- cards ----------
PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{{margin:0;width:{w}px;height:{h}px;background:#f6f7fb;font-family:'Noto Sans CJK SC',sans-serif;color:#333;
 display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:64px 56px 54px;box-sizing:border-box}}
.top{{font-size:{topfs}px;font-weight:700;line-height:1.12;text-align:center}}
.sub{{font-size:42px;color:#555;text-align:center;line-height:1.35;margin-top:16px}}
g{{color:#0cc281;font-weight:900}} r{{color:#ef4343;font-weight:900}} i{{font-family:'DejaVu Serif',serif}}
.box{{font-size:{boxfs}px;font-weight:900;background:#d9f7ea;border:7px solid #0cc281;border-radius:44px;padding:4px 56px;font-family:'DejaVu Serif','Noto Sans CJK SC',serif;white-space:nowrap}}
.chipw{{text-align:center;margin-bottom:22px}} .chip{{display:inline-block;font-size:34px;font-weight:800;border-radius:999px;padding:8px 28px;background:#ede8ff;color:#7b61ff}} .chip.a{{background:#fdeaea;color:#ef4343}}
.foot{{display:flex;width:100%;justify-content:space-between;align-items:center;font-size:36px;color:#8a91a0;font-weight:700}}
@font-face{{font-family:VNunito;src:url('{nunito}') format('woff2');font-weight:200 1000;font-display:block}}
</style></head><body>
<div><div class="chipw"><span class="chip {chipc}">{chip}</span></div><div class="top">{top}</div><div class="sub">{sub}</div></div>
{fig}
<div class="box">{box}</div>
<div class="foot"><span>{foot}</span>{logo}</div>
</body></html>"""


def plain(s):
    return re.sub(r"<[^>]+>", "", s)


def card(post, lang, kind, out):
    t = post[lang]
    q = kind == "question"
    w, h = (1080, 1350) if lang == "en" else (1080, 1440)
    box = t["q_box" if q else "a_box"]
    n = len(plain(box)) * (1.7 if lang == "zh" and re.search(r"[一-鿿]", plain(box)) else 1)
    boxfs = min(96 if q else 80, int(1500 / max(n, 1)))
    top = t["q_top" if q else "a_top"]
    topfs = 76 if len(plain(top)) <= (24 if lang == "en" else 14) else 64
    trap = post["trap"] if lang == "en" else post.get("trap_zh") or zh_trap(post)
    if q:
        chip = f"{ordinal(post['grade'])}-grade math · most adults miss it" if lang == "en" else f"{post['grade_zh']}数学题 · 很多大人都答错"
        foot = EN_FOOT_Q if lang == "en" else ZH_FOOT_Q
    else:
        chip = f"Did you say {trap}? Most adults do." if lang == "en" else f"你答的是 {trap} 吗？很多大人都是。"
        foot = "Try it on your kids or grandkids tonight!" if lang == "en" else "今晚考考家里的孩子吧！"
    page = PAGE.format(chip=chip, chipc="q" if q else "a", w=w, h=h, top=top, sub=t["q_sub" if q else "a_sub"], box=box, boxfs=boxfs, topfs=topfs,
                       fig=post["fig"](not q, lang == "zh"), foot=foot, logo=brand_mark(44, lang == "zh"), nunito=NUNITO)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
        f.write(page)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=3000", f"--window-size={w},{h}",
                    f"--screenshot={out}", f"file://{f.name}"], check=True, capture_output=True)
    pathlib.Path(f.name).unlink()


def gif(post, lang, out):
    """question-<lang>.gif: the question card with the numbers flashed one at a time (the Flash Mental mini app in
    Vantee), a blank beat between them so repeated 1000s read as separate flashes, then "?" held; it loops."""
    frames = [(flash_fig("心算开始" if lang == "zh" else "Ready?", 0, 120, VIOLET), 1800)]
    for k, n in enumerate(post["flash"]):
        frames += [(flash_fig(("+ " if k else "") + str(n), k + 1), 900), (flash_fig("", k + 1), 200)]
    frames.append((flash_fig("?", len(post["flash"]), 300, VIOLET), 4000))
    with tempfile.TemporaryDirectory() as d:
        ims = []
        for i, (f, ms) in enumerate(frames):
            png = f"{d}/{i:02d}.png"
            card({**post, "fig": lambda a, z, f=f: f}, lang, "question", png)
            ims.append(Image.open(png).convert("RGB").resize((720, 900 if lang == "en" else 960), Image.LANCZOS))
        ims[0].save(out, save_all=True, append_images=ims[1:], duration=[ms for _, ms in frames], loop=0, optimize=True)


def ordinal(n):
    return f"{n}{'st' if n == 1 else 'nd' if n == 2 else 'rd' if n == 3 else 'th'}"


def texts(post):
    """The platform post texts, aimed at parents and grandparents (Facebook's puzzle audience is mostly 55+:
    the grade + "try it on your kids" turns them into sharers to the families Vantee is for)."""
    g = ordinal(post["grade"])
    a = "An" if g[0] in "8" or g.startswith("11") else "A"
    first = ". Answer video in the first comment" if video_url(post) else ""
    return dict(
        fb=f"{a} {g}-grade math question most adults get wrong 🤔\n\n{post['ask_en']}\n\nComment your answer, then try it on your kids or grandkids{first} 👇\n#math #puzzle #parenting #homeschool",
        yt=f"{g}-grade math, and most adults get it wrong: {post['ask_en']} Comment your answer, then try it on your kids. Solution tomorrow 👇",
        xhs=f"{post['grade_zh']}的数学题，很多大人都答错。\n{post['ask_zh']}\n先别看评论，把答案写下来 👇\n再拿去考考家里的孩子，看谁先答对。\n明天公布答案。\n{post['tags_zh']}",
        ans_en=post["ans_en"] + "\nTry it on your kids or grandkids tonight. Did they get it?\nMore \"looks easy, isn't\" math every week: follow the page / subscribe.",
        ans_zh=post["ans_zh"] + "\n今晚考考家里的孩子，看看他们能不能答对！")


def zh_trap(post):
    return {"9": "9个", "10¢": "0.10元", "1": "1", "5": "5根", "$100": "100元", "24 minutes": "24分钟", "2 times": "2倍"}.get(post["trap"], post["trap"])


# ---------- post.md + index.html ----------
def utm(post):
    return "utm_source=facebook&utm_medium=social&utm_campaign=" + post["slug"]


def video_url(post, site="fb"):
    """The post's explainer as vnt's short link `/<site>/<NN>-<video name>`, site = fb | yt | tt | pin (redirects to `/v/<slug>`
    with that platform's utm parameters; vnt changes `video-short-link`, `video-short-link-platforms`, `video-short-link-pinterest`), or None (`video=` = a videos/ slug exported to vnt). The name is the
    slug without its date; vnt resolves it to the NEWEST video of that name, so an older one keeps its full slug."""
    if v := post.get("video"):
        assert (HERE.parent / "videos" / v / "meta.json").exists(), f"{post['slug']}: no video {v}"
        name = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", v)
        newer = [p.name for p in (HERE.parent / "videos").glob(f"????-??-??-{name}") if p.name > v]
        return f"https://vantee.ai/{site}/{post['slug'].split('-')[0]}-{v if newer else name}"


def fb_link(post):
    """Day-2 Facebook line (non-video posts): the gift page, at the end of the answer."""
    return "Did your grandkid get it? Give them a math coach → https://vantee.ai/gift?" + utm(post)


def video_comment(url):
    """Day-1 first comment (Facebook, YouTube) (pinned) when the post has an answer video: the link and no answer, so the answer
    is a reason to click. "A shortcut": every explainer's Solution 2 is one (box trick, corner trick, ...); reword if a
    linked video has no shortcut solution."""
    return f"Got an answer? 🤔 Check it here. The video shows the answer, plus a shortcut most people never see (no sign-up needed) 👉 {url}"


def first_comment(post, name, site):
    url = video_url(post, site)
    return f"\n**{name} first comment**: post it right after the question, then pin it (text only, no answer):\n{quote(video_comment(url))}\n" if url else ""


def tiktok(post):
    """TikTok photo post: the caption points to the bio link (a link in a caption or comment is plain text there)."""
    url, g = video_url(post, "tt"), ordinal(post["grade"])
    more = "Answer video: link in bio 👆" if url else "Answer tomorrow 👇"
    cap = f"{g}-grade math, and most adults get it wrong 🤔 {post['ask_en']} Comment your answer, then try it on your kids. {more}\n#math #puzzle #parenting #homeschool"
    bio = f"\n**TikTok bio link** (Edit profile → Website; replace the previous post's link):\n{quote(url)}\n" if url else ""
    return f"\n**TikTok** (photo post, `question-en.png`), caption:\n{quote(cap)}\n{bio}"


def pinterest(post):
    """Pinterest pin: the pin itself links to the answer video, so a post without one gets no pin. People find pins by
    search, so the title says grade + "math puzzle with answer". Limits: title 100, alt text 500 (help.pinterest.com),
    description 500 (the lowest figure given)."""
    url, g = video_url(post, "pin"), ordinal(post["grade"])
    if not url:
        return ""
    ask = re.sub(r"[\u23e9-\u23ff\u2600-\U0001ffff\u200d]+", "", post["ask_en"]).strip()  # no emoji: search and screen readers
    title = f"{g} Grade Math Puzzle with Answer: {post['pin']}"
    desc = f"{ask} Most adults get it wrong. Try it with your kids, then tap through for the video answer, step by step. No sign-up needed. A {'elementary' if post['grade'] <= 5 else 'middle school'} math brain teaser for home, homeschool or class.".replace("A elem", "An elem")
    alt = f"Math puzzle card with a picture and the question: {ask}"
    assert len(title) <= 100 and len(desc) <= 500 and len(alt) <= 500, f"{post['slug']}: Pinterest text too long"
    topics = f"math puzzles, brain teasers, {'elementary' if post['grade'] <= 5 else 'middle school'} math, homeschool math"
    return f"""
**Pinterest** (a pin, `question-en.png`; first time: do the setup at the top of the Image posts page):

1. On pinterest.com click Create → Pin and upload `question-en.png` (never the answer card).
2. Paste the title, description, link and alt text below, and pick the math puzzles board.
3. Tagged topics: {topics}.
4. Publish (or schedule it), then open the pin and click it once: it must land on the answer video. One pin a day is enough.

**Pinterest title**:
{quote(title)}

**Pinterest description**:
{quote(desc)}

**Pinterest link**:
{quote(url)}

**Pinterest alt text**:
{quote(alt)}

If Pinterest refuses the link: open it in a browser and paste the full address it lands on instead (the visit still counts as Pinterest).
"""


def quote(s):
    return "\n".join("> " + l if l else ">" for l in s.split("\n"))


def video_block(post):
    if not video_url(post):
        return ""
    links = "".join(f"\n{name}:\n{quote(video_url(post, site))}\n" for name, site in (("Facebook", "fb"), ("YouTube", "yt"), ("TikTok", "tt"), ("Pinterest", "pin")))
    return f"\n**Answer video on vantee.ai** (no login; one link per platform, so visits are counted apart):\n{links}"


def day2_en(post, x):
    if video_url(post):
        return f"""**Facebook**: nothing (the first comment already links the answer video).

**Pinterest**: nothing (the pin already links the answer video).

**YouTube / TikTok**: comment the answer on your own post (on YouTube with `answer-en.png`):
{quote(x['ans_en'])}"""
    return f"""**Facebook / YouTube / TikTok**: comment the answer on your own post (on Facebook and YouTube with `answer-en.png`):
{quote(x['ans_en'])}

**Facebook only**: add this line at the end of the answer:
{quote(fb_link(post))}"""


def post_md(post, num):
    t, x = post["en"], texts(post)
    top, sub = plain(t['q_top'].replace('<br>', ' ')), plain(t['q_sub'].replace('<br>', ' '))
    gif_note = ("\n**Day 1 on Facebook / YouTube: post `question-en.gif` instead of the PNG** (the numbers flash one at a time;"
                " test whether it animates: Facebook turns GIFs into looping video). Xiaohongshu: the PNG.") if post.get("flash") else ""
    title = post.get("title") or (top + ("" if top[-1] in ".?!:" else ":") + " " + sub)
    pin_note = "Pinterest is slow: after 30 days, note the pin's impressions, saves and outbound clicks instead.\n" if video_url(post) else ""
    return f"""# #{num} · {title}

Answer: **{post['answer']}**. Trap: **{post['trap']}** ({post['why']}).
{video_block(post)}
Cards: `question-en.png` / `answer-en.png` 1080×1350 (4:5): Facebook Page + YouTube Posts + TikTok{" + Pinterest" if video_url(post) else ""};
`question-zh.png` / `answer-zh.png` 1080×1440 (3:4): Xiaohongshu.{gif_note} Re-render: `python3 posts/cards.py {post['slug'][:2]}`.

## Day 1: post the question (no answer{"; links only in the first comments, the TikTok bio and the Pinterest pin" if video_url(post) else ""})

**Facebook Page** (photo post, `question-en.png`):
{quote(x['fb'])}
{first_comment(post, "Facebook", "fb")}
**YouTube Posts** (image post, `question-en.png`):
{quote(x['yt'])}
{first_comment(post, "YouTube", "yt")}{tiktok(post)}{pinterest(post)}
**Xiaohongshu** (image note, `question-zh.png`), title:
{quote(post['xhs_title'])}

Text:
{quote(x['xhs'])}

Don't reply "wrong" to anyone on day 1: the argument in the comments is what spreads the post.

## Day 2: the answer

{day2_en(post, x)}

**Xiaohongshu**: add a comment with `answer-zh.png` and pin it:
{quote(x['ans_zh'])}

## What to note after 48 hours

| Platform | Views | Likes | Comments | Comments ÷ likes | Share of comments saying {post['trap']} |
|---|---|---|---|---|---|
| Facebook | | | | | |
| YouTube Posts | | | | | |
| TikTok | | | | | |
| Xiaohongshu | | | | | |

Comments ÷ likes above 1 means the trap worked (the triangle post that inspired these: 2.4).
Also note Facebook's \"Who viewed your content\" share aged 25–54 (the parents): the first batch was about 23%.
{pin_note}"""


def md_html(text):
    out, q = [], []
    def flush():
        if q:
            out.append(f'<div class="q"><button onclick="cp(this)">Copy</button><pre>{html.escape(chr(10).join(q))}</pre></div>')
            q.clear()
    rows = []
    for line in text.splitlines():
        if line.startswith(">"):
            q.append(line[2:] if line != ">" else ""); continue
        flush()
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if not set("".join(cells)) <= set("-"):
                rows.append(cells)
            continue
        if rows:
            out.append("<table>" + "".join("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>" for r in rows) + "</table>")
            rows = []
        e = html.escape(line)
        e = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", e)
        e = re.sub(r"`(.+?)`", r"<code>\1</code>", e)
        e = re.sub(r"(https://[^\s<]+)", r'<a href="\1" target="_blank">\1</a>', e)
        if line.startswith("# "): out.append(f"<h1>{e[2:]}</h1>")
        elif line.startswith("## "): out.append(f"<h2>{e[3:]}</h2>")
        elif line.strip(): out.append(f"<p>{e}</p>")
    flush()
    return "".join(out)


def index_html(post, md, prev, nxt):
    names = ["question-en.png", "answer-en.png", "question-zh.png", "answer-zh.png"] + (["question-en.gif", "question-zh.gif"] if post.get("flash") else [])
    imgs = "".join(f'<a href="{n}" download="{post["slug"]}-{n}"><img src="{n}" title="{n}"></a>' for n in names)
    nav = (f'<a href="/posts">← Image posts</a>' + (f' · <a href="/posts/{prev}/">‹ {prev}</a>' if prev else "")
           + (f' · <a href="/posts/{nxt}/">{nxt} ›</a>' if nxt else ""))
    return ('<!doctype html><meta charset="utf-8"><title>' + html.escape(post["slug"]) + '</title><style>body{font-family:sans-serif;margin:24px;background:#f6f7fb;max-width:980px}'
            '.row{display:flex;gap:12px;overflow-x:auto}.row img{height:440px;border-radius:12px}p{margin:6px 0;line-height:1.5}'
            '.q{position:relative;background:#fff;border-left:4px solid #0cc281;border-radius:10px;padding:12px 90px 12px 16px;margin:8px 0}'
            '.q pre{margin:0;white-space:pre-wrap;font:16px/1.5 sans-serif}table{border-collapse:collapse;background:#fff}td{border:1px solid #e3e6ee;padding:6px 10px}'
            '.q button{position:absolute;top:10px;right:10px;padding:6px 14px;border:0;border-radius:8px;background:#0cc281;color:#fff;font-weight:700;cursor:pointer}</style>'
            '<script>function cp(b){const t=b.nextElementSibling.textContent;const ok=()=>{b.textContent="Copied ✓";setTimeout(()=>b.textContent="Copy",1500)};'
            'if(navigator.clipboard&&isSecureContext){navigator.clipboard.writeText(t).then(ok)}else{const a=document.createElement("textarea");a.value=t;'
            'document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();ok()}}</script>'
            f'<p>{nav}</p><div class="row">{imgs}</div><p>Click a card to download it.</p>{md_html(md)}')


def main(want=None, text=False):
    slugs = [p["slug"] for p in POSTS]
    for i, post in enumerate(POSTS):
        assert post["check"](), post["slug"]
        if want and not post["slug"].startswith(want):
            continue
        d = HERE / post["slug"]
        d.mkdir(exist_ok=True)
        for lang in () if text else ("en", "zh"):
            for kind in ("question", "answer"):
                card(post, lang, kind, d / f"{kind}-{lang}.png")
            if post.get("flash"):
                gif(post, lang, d / f"question-{lang}.gif")
        md = post_md(post, i + 1)
        (d / "post.md").write_text(md)
        (d / "index.html").write_text(index_html(post, md, slugs[i - 1] if i else None, slugs[i + 1] if i + 1 < len(slugs) else None))
        print(d)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--text"]
    main(args[0] if args else None, "--text" in sys.argv)
