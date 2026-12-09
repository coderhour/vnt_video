"""Image posts ("x = ?" cards for the Facebook Page, YouTube Posts and Xiaohongshu; posted by hand).

Each post is one question that looks like a 5-second answer but has a well-known trap and exactly one right answer
(the figure is drawn to scale, never ambiguous on purpose). POSTS below holds every post: card texts (EN + zh), the
platform post texts, and a figure function; `check` recomputes the answer.

    python3 posts/cards.py            # every post
    python3 posts/cards.py 03         # posts whose folder starts with 03

Writes posts/<NN-slug>/: question-en.png / answer-en.png (1080×1350, 4:5: Facebook + YouTube Posts),
question-zh.png / answer-zh.png (1080×1440, 3:4: Xiaohongshu), post.md and index.html (the site's page:
cards + every post text with a Copy button; the list is /posts, `posts_page` in tools/serve.py).
"""
import html, math, pathlib, re, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).parent
LOGO = (HERE.parent / "studio/public/brand/logo.svg").read_text()
LEAF = LOGO.replace("<svg ", '<svg style="width:100%;height:100%" ', 1)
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


# ---------- the posts ----------
EN_FOOT_Q, ZH_FOOT_Q = "Answer in the comments 👇", "把答案写在评论区 👇"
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
    subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=3000", f"--window-size={w},{h}",
                    f"--screenshot={out}", f"file://{f.name}"], check=True, capture_output=True)
    pathlib.Path(f.name).unlink()


def ordinal(n):
    return f"{n}{'st' if n == 1 else 'nd' if n == 2 else 'rd' if n == 3 else 'th'}"


def texts(post):
    """The platform post texts, aimed at parents and grandparents (Facebook's puzzle audience is mostly 55+:
    the grade + "try it on your kids" turns them into sharers to the families Vantee is for)."""
    g = ordinal(post["grade"])
    a = "An" if g[0] in "8" or g.startswith("11") else "A"
    return dict(
        fb=f"{a} {g}-grade math question most adults get wrong 🤔\n\n{post['ask_en']}\n\nComment your answer, then try it on your kids or grandkids 👇\n#math #puzzle #parenting #homeschool",
        yt=f"{g}-grade math, and most adults get it wrong: {post['ask_en']} Comment your answer, then try it on your kids. Solution tomorrow 👇",
        xhs=f"{post['grade_zh']}的数学题，很多大人都答错。\n{post['ask_zh']}\n先别看评论，把答案写下来 👇\n再拿去考考家里的孩子，看谁先答对。\n明天公布答案。\n{post['tags_zh']}",
        ans_en=post["ans_en"] + "\nTry it on your kids or grandkids tonight. Did they get it?\nMore \"looks easy, isn't\" math every week: follow the page / subscribe.",
        ans_zh=post["ans_zh"] + "\n今晚考考家里的孩子，看看他们能不能答对！")


def zh_trap(post):
    return {"9": "9个", "10¢": "0.10元", "1": "1", "5": "5根", "$100": "100元", "24 minutes": "24分钟", "2 times": "2倍"}.get(post["trap"], post["trap"])


# ---------- post.md + index.html ----------
def quote(s):
    return "\n".join("> " + l if l else ">" for l in s.split("\n"))


def post_md(post, num):
    t, x = post["en"], texts(post)
    top, sub = plain(t['q_top'].replace('<br>', ' ')), plain(t['q_sub'].replace('<br>', ' '))
    title = post.get("title") or (top + ("" if top[-1] in ".?!:" else ":") + " " + sub)
    return f"""# #{num} · {title}

Answer: **{post['answer']}**. Trap: **{post['trap']}** ({post['why']}).

Cards: `question-en.png` / `answer-en.png` 1080×1350 (4:5): Facebook Page + YouTube Posts;
`question-zh.png` / `answer-zh.png` 1080×1440 (3:4): Xiaohongshu. Re-render: `python3 posts/cards.py {post['slug'][:2]}`.

## Day 1: post the question (no answer, no link)

**Facebook Page** (photo post, `question-en.png`):
{quote(x['fb'])}

**YouTube Posts** (image post, `question-en.png`):
{quote(x['yt'])}

**Xiaohongshu** (image note, `question-zh.png`), title:
{quote(post['xhs_title'])}

Text:
{quote(x['xhs'])}

Don't reply "wrong" to anyone on day 1: the argument in the comments is what spreads the post.

## Day 2: the answer

**Facebook / YouTube**: reply to your own post (or edit it) with `answer-en.png`:
{quote(x['ans_en'])}

**Facebook only**: add this line at the end of the answer:
{quote("Did your grandkid get it? Give them a math coach → https://vantee.ai/gift?utm_source=facebook&utm_medium=social&utm_campaign=" + post['slug'])}

**Xiaohongshu**: add a comment with `answer-zh.png` and pin it:
{quote(x['ans_zh'])}

## What to note after 48 hours

| Platform | Views | Likes | Comments | Comments ÷ likes | Share of comments saying {post['trap']} |
|---|---|---|---|---|---|
| Facebook | | | | | |
| YouTube Posts | | | | | |
| Xiaohongshu | | | | | |

Comments ÷ likes above 1 means the trap worked (the triangle post that inspired these: 2.4).
Also note Facebook's \"Who viewed your content\" share aged 25–54 (the parents): the first batch was about 23%.
"""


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
        if line.startswith("# "): out.append(f"<h1>{e[2:]}</h1>")
        elif line.startswith("## "): out.append(f"<h2>{e[3:]}</h2>")
        elif line.strip(): out.append(f"<p>{e}</p>")
    flush()
    return "".join(out)


def index_html(post, md, prev, nxt):
    names = ["question-en", "answer-en", "question-zh", "answer-zh"]
    imgs = "".join(f'<a href="{n}.png" download="{post["slug"]}-{n}.png"><img src="{n}.png" title="{n}.png"></a>' for n in names)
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


def main(want=None):
    slugs = [p["slug"] for p in POSTS]
    for i, post in enumerate(POSTS):
        assert post["check"](), post["slug"]
        if want and not post["slug"].startswith(want):
            continue
        d = HERE / post["slug"]
        d.mkdir(exist_ok=True)
        for lang in ("en", "zh"):
            for kind in ("question", "answer"):
                card(post, lang, kind, d / f"{kind}-{lang}.png")
        md = post_md(post, i + 1)
        (d / "post.md").write_text(md)
        (d / "index.html").write_text(index_html(post, md, slugs[i - 1] if i else None, slugs[i + 1] if i + 1 < len(slugs) else None))
        print(d)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
