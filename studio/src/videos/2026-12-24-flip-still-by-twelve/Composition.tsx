import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-flip-still-by-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.12)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 0,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/^=/, '{}=').replace(/=$/, '={}')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the flip pair: two rows of three digit tiles ----------
const TILE_W = 140, TILE_H = 150;
type Kind = 'n' | 'blank' | 'q' | 'ev' | 'od' | 'ok' | 'bad' | 'ch';
type St = [number, string, Kind];
type TS = { st: St[]; hot?: number };
const ts = (t: string, k: Kind = 'n', at0 = 0, hot?: number): TS => ({ st: [[at0, t, k]], hot });
const blank3 = (): TS[] => [ts('', 'blank'), ts('', 'blank'), ts('', 'blank')];
const geo = (cx: number, y: number, sc: number) => {
  const tw = TILE_W * sc, th = TILE_H * sc, g = 14 * sc, vg = 90 * sc, rw = 3 * tw + 2 * g;
  return { tw, th, g, vg, rw, x0: cx - rw / 2, x: (i: number) => cx - rw / 2 + i * (tw + g), ry: (r: number) => y + r * (th + vg) };
};
const KS: Record<Kind, { bg: string; col: string; bd: string }> = {
  n: { bg: NEU, col: C.ink, bd: '#cfd4e2' },
  blank: { bg: '#fff', col: C.ink, bd: '#cfd4e2' },
  q: { bg: VT, col: VIO, bd: VIO },
  ev: { bg: GT, col: GRN, bd: GRN },
  od: { bg: VT, col: VIO, bd: VIO },
  ok: { bg: 'rgba(33,196,93,0.16)', col: OK, bd: OK },
  bad: { bg: RT, col: RED, bd: RED },
  ch: { bg: '#fff', col: VIO, bd: VIO },
};
const Tile: React.FC<{ x: number; y: number; w: number; h: number; sc: number; t: string; kind: Kind; hot?: boolean; glow?: number; op?: number }> = ({ x, y, w, h, sc, t, kind, hot = false, glow = 0, op = 1 }) => {
  const k = KS[kind];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22 * sc, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      fontSize: t.length > 3 ? 52 * sc : t.length > 1 ? 64 * sc : 112 * sc, fontWeight: 900, background: k.bg, color: k.col, border: `${Math.max(4, 6 * sc)}px solid ${hot ? AMB : k.bd}`, opacity: op,
      boxShadow: glow > 0 ? `0 0 ${glow}px ${AMB}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
      {t}
    </div>
  );
};
const Pair: React.FC<{ cx: number; y: number; sc: number; top: TS[]; bot?: TS[]; start?: number; end?: number; botAt?: number; arrowAt?: number; side?: 'l' | 'r'; glow?: [number, number] }> = ({
  cx, y, sc, top, bot, start = 0, end = INF, botAt = start, arrowAt, side = 'l', glow,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = geo(cx, y, sc);
  const rows = [top, bot];
  const a = ease(f, arrowAt ?? botAt + 6, 14);
  const cur = (s: TS) => {
    let r: St = s.st[0];
    for (const e of s.st) if (f >= e[0]) r = e;
    return r;
  };
  const ay1 = g.ry(0) + g.th / 2, ay2 = g.ry(1) + g.th / 2;
  const ax = side === 'l' ? g.x0 - 22 : g.x0 + g.rw + 22;
  const dir = side === 'l' ? -1 : 1;
  const bulge = 80 * Math.max(0.7, sc) * dir;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {rows.map((row, r) => {
        if (!row) return null;
        const o = r === 1 ? ease(f, botAt, 10) : 1;
        return row.map((s, i) => {
          const [, t, k] = cur(s);
          const h = s.hot !== undefined && f >= s.hot;
          const gl = h && glow ? 10 + 8 * Math.sin((f - s.hot!) / 5) * (f >= glow[0] && f < glow[1] ? 1 : 0.2) : 0;
          return <Tile key={`${r}-${i}`} x={g.x(i)} y={g.ry(r)} w={g.tw} h={g.th} sc={sc} t={t} kind={k} hot={h} glow={gl} op={o} />;
        });
      })}
      {bot && (
        <>
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: a }} width={1920} height={1080}>
            <path d={`M ${ax} ${ay1} C ${ax + bulge} ${ay1 + 10}, ${ax + bulge} ${ay2 - 10}, ${ax} ${ay2 - 14 * sc}`} fill="none" stroke={MET} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${ax - dir * 16},${ay2 - 14 * sc} ${ax + dir * 14},${ay2 - 14 * sc - 18} ${ax + dir * 14},${ay2 - 14 * sc + 18}`} fill={MET} />
          </svg>
          <div style={{ position: 'absolute', left: ax + bulge + dir * 14, top: (ay1 + ay2) / 2 - 30, transform: dir < 0 ? 'translateX(-100%)' : 'none', fontSize: 48, fontWeight: 800, color: MET, opacity: a, whiteSpace: 'nowrap' }}>flip</div>
        </>
      )}
    </div>
  );
};
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const oc = T`\;\textcolor{#21c45d}{\checkmark}`;

// ---------- question card and the choice row ----------
const CH = ['8', '12', '14', '16', '20'];
const CORRECT = 2;
/** Highlight that keeps the font weight, so the question never re-wraps. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A three-digit number <Mark on={m1}>does not end in <Tex tex="0" size={sz} /></Mark>. It is <Mark on={m2}>divisible by <Tex tex="12" size={sz} /></Mark>, and so is <Mark on={m3}>the number you get by reversing its digits</Mark>. How many such <span style={{ whiteSpace: 'nowrap' }}>three-digit</span> numbers are there?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === CORRECT && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const Q3 = (): TS[] => [ts('?', 'q'), ts('?', 'q'), ts('?', 'q')];
const digits = (n: string, k: Kind = 'n'): TS[] => n.split('').map((d) => ts(d, k));

// ---------- number tiles, the 2 x 2 grid of end pairs, the middle-digit strip ----------
const Num: React.FC<{ x: number; y: number; t: string; start: number; end?: number; okAt?: number; w?: number; h?: number; size?: number }> = ({ x, y, t, start, end = INF, okAt = start, w = 200, h = 104, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = KS[f >= okAt ? 'ok' : 'n'];
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: k.bg, border: `5px solid ${k.bd}`, color: k.col, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{t}</div>;
};

type Item = [string, number];
const HX = 165, CW = 345, CH_ = 155, CG = 10;
/** Rows = first digit, columns = last digit; items = numbers of cells (0,0), (0,1), (1,0), (1,1); out = a reason a cell stays empty. */
const Grid: React.FC<{ x: number; y?: number; odd?: boolean; start?: number; items: Item[][]; out?: [number, string, number]; count?: Item }> = ({ x, y = 135, odd = false, start = 0, items, out, count }) => {
  const f = useCurrentFrame();
  const col = odd ? VIO : GRN;
  const E = odd ? [2, 6] : [4, 8];
  if (f < start) return null;
  const cx = (c: number) => x + HX + c * (CW + CG), cy = (r: number) => y + 160 + r * (CH_ + CG);
  return (
    <>
      <Chip x={x + HX} y={y} start={start} color={col} size={50}>{odd ? 'odd middle' : 'even middle'}</Chip>
      {count && <Label x={x + HX + 385} y={y + 14} start={count[1]} size={56} weight={900} color={OK}>{count[0]}</Label>}
      {E.map((d, i) => <Label key={`c${d}`} x={cx(i) + CW / 2} y={y + 96} center start={start} size={48} color={C.muted}>last {d}</Label>)}
      {E.map((d, i) => <Label key={`r${d}`} x={x} y={cy(i) + 48} start={start} size={48} color={C.muted}>first {d}</Label>)}
      {items.map((its, k) => {
        const c = k % 2, r = k >> 1;
        const dead = out && out[0] === k && f >= out[2];
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx(c), top: cy(r), width: CW, height: CH_, boxSizing: 'border-box', background: dead ? NEU : '#fff', border: `5px solid ${dead ? '#cfd4e2' : col}`, borderRadius: 26, opacity: ease(f, start, 10) }} />
            {its.map(([t, s], j) => <Num key={t} x={cx(c) + (its.length === 1 ? (CW - 150) / 2 : 17 + j * 161)} y={cy(r) + 27} t={t} start={s} w={150} h={100} size={58} />)}
            {dead && <Label x={cx(c) + CW / 2} y={cy(r) + 48} center start={out[2]} size={52} color={C.muted}>{out[1]}</Label>}
          </div>
        );
      })}
    </>
  );
};
const never = (t: string[]): Item[] => t.map((n) => [n, -30]);
const EVEN = [['444'], ['408', '468'], ['804', '864'], ['828', '888']];
const G1 = 50, G2 = 975; // x of the even / odd grid

/** The five middle digits of one parity; the ones that fit light up. */
const Mids: React.FC<{ x: number; y: number; odd?: boolean; start: number; end?: number; lit: Record<number, number>; gap?: number }> = ({ x, y, odd = false, start, end = INF, lit, gap = 100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 2, 4, 6, 8].map((d0, i) => {
        const d = d0 + (odd ? 1 : 0);
        const on = lit[d] !== undefined && f >= lit[d];
        return <div key={d} style={{ position: 'absolute', left: x + i * gap, top: y, width: 84, height: 84, boxSizing: 'border-box', borderRadius: '50%', background: on ? OK : '#fff', color: on ? '#fff' : odd ? VIO : GRN, border: `5px solid ${on ? OK : odd ? VIO : GRN}`, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? Math.min(1.12, 0.85 + 0.25 * pop(f, lit[d])) : 1})` }}>{d}</div>;
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(820, 230, 1);
  const X = [g.x(0) + 77, g.x(1) + 77];
  const flipAt = wf(scene, 0, 'flips');
  const p = ease(f, flipAt, 24);
  const arc = Math.sin(Math.PI * p);
  const both = wf(scene, 0, 'both');
  return (
    <>
      {['8', '4'].map((t, i) => <Tile key={i} x={X[i]} y={g.ry(0)} w={g.tw} h={g.th} sc={1} t={t} kind="n" />)}
      {f >= flipAt && ['8', '4'].map((t, i) => (
        <Tile key={i} x={X[i] + (X[1 - i] - X[i]) * p} y={g.ry(0) + (g.ry(1) - g.ry(0)) * p + (i ? 46 : -46) * arc} w={g.tw} h={g.th} sc={1} t={t} kind="n" />
      ))}
      <Chip x={1130} y={g.ry(0) + 28} start={both} color={OK} soft size={56}>÷ 12 ✓</Chip>
      <Chip x={1130} y={g.ry(1) + 28} start={both + 6} color={OK} soft size={56}>÷ 12 ✓</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1800} sz={52} m1={wf(scene, 1, 'does')} m2={wf(scene, 2, 'divisible')} m3={wf(scene, 2, 'reversing', 0, -10)} />
    <ChoiceRow x={120} y={440} size={56} pulses={['eight', 'twelve', 'fourteen', 'sixteen', 'twenty'].map((w) => wf(scene, 3, w))} />
    <Pair cx={960} y={590} sc={0.6} top={Q3()} bot={Q3()} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={135} w={1800} sz={48} />
    <ChoiceRow x={60} y={400} size={48} />
    <Chip x={60} y={535} start={wf(scene, 0, 'no zero')} color={GRN} soft size={50}>last digit is not 0</Chip>
    <Chip x={60} y={665} start={wf(scene, 0, 'multiple')} color={GRN} soft size={50}>÷ 12 forwards AND flipped</Chip>
    <Pair cx={1240} y={525} sc={0.75} top={Q3()} bot={Q3()} end={at(scene, 1)} />
    <Pair cx={1240} y={525} sc={0.75} top={digits('132')} bot={digits('231')} start={at(scene, 1)} botAt={wf(scene, 1, 'flips')} />
    <EqSplit x={1430} y={540} size={60} parts={[[T`= 11 \times 12`, wf(scene, 1, 'eleven')], [oc, wf(scene, 1, 'twelves')]]} />
    <Chip x={1440} y={725} start={wf(scene, 1, 'odd')} color={RED} size={52}>odd ✗</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={145} />
    <ChoiceRow x={60} y={490} size={48} />
    <Pair cx={640} y={620} sc={0.55} top={Q3()} bot={Q3()} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: the two tests ----------
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const g = geo(620, 210, 1);
  const g8 = geo(600, 220, 0.9);
  const b1 = wf(scene, 3, 'ends'), b2 = wf(scene, 3, 'ends', 0, 0, 1);
  const bracket = (r: number, s: number) => f >= s && (
    <div style={{ position: 'absolute', left: g.x(1) - 12, top: g.ry(r) - 12, width: 2 * g.tw + g.g + 24, height: g.th + 24, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 30, background: 'rgba(245,159,10,0.10)', opacity: ease(f, s, 10) }} />
  );
  const glow = 22 + 10 * Math.sin(f / 5);
  return (
    <>
      <EqSplit x={960} y={190} center size={110} end={L1} parts={[[T`12 =`, 0], [T`4`, wf(scene, 0, 'four')], [T`{}\times 3`, wf(scene, 0, 'times')]]} />
      <Label x={960} y={370} center start={wf(scene, 0, 'share')} end={L1} size={54} color={C.muted}>4 and 3 share no factor but 1</Label>
      <Chip x={680} y={530} center start={wf(scene, 0, 'we test', 1)} end={L1} color={GRN} size={80}>÷ 4 ?</Chip>
      <Chip x={1240} y={530} center start={wf(scene, 0, 'we test', 1, 6)} end={L1} color={VIO} size={80}>÷ 3 ?</Chip>

      <Win from={L1} to={L2}>
        <Chip x={1040} y={135} start={L1} color={VIO} size={56}>÷ 3 ?</Chip>
        <Pair cx={600} y={220} sc={0.9} top={digits('132')} bot={digits('231')} start={L1} botAt={wf(scene, 1, 'flipping')} />
        <Eq x={1040} y={g8.ry(0) + 40} start={wf(scene, 1, 'add')} tex={T`1 + 3 + 2 = 6`} size={64} />
        <Eq x={1040} y={g8.ry(1) + 28} start={wf(scene, 1, 'same')} tex={T`2 + 3 + 1 = 6`} size={64} />
        <Chip x={960} y={680} center start={wf(scene, 1, 'one check')} color={VIO} soft size={56}>same digits, same sum: one check</Chip>
      </Win>

      <Win from={L2} to={L3}>
        <Chip x={960} y={150} center start={L2} color={GRN} size={56}>÷ 4 ?</Chip>
        <EqSplit x={960} y={300} center size={100} parts={[[T`100 =`, wf(scene, 2, 'one hundred')], [T`4 \times 25`, wf(scene, 2, 'four', 0, 0, 1)]]} />
        <Chip x={960} y={510} center start={wf(scene, 2, 'only')} color={GRN} soft size={60}>only the last two digits matter</Chip>
      </Win>

      <Win from={L3}>
        <Pair cx={620} y={210} sc={1} top={blank3()} bot={blank3()} start={L3} />
        {['first', 'middle', 'last'].map((t, i) => <Label key={t} x={g.x(i) + g.tw / 2} y={g.ry(0) - 72} center start={L3 + 4} size={48} color={C.muted}>{t}</Label>)}
        {['last', 'middle', 'first'].map((t, i) => <Label key={t} x={g.x(i) + g.tw / 2} y={g.ry(1) + g.th + 14} center start={b2} size={48} color={C.muted}>{t}</Label>)}
        {bracket(0, b1)}
        {bracket(1, b2)}
        {f >= b1 && <Tile x={g.x(1)} y={g.ry(0)} w={g.tw} h={g.th} sc={1} t="" kind="blank" hot glow={f >= b2 ? glow : 10} />}
        {f >= b2 && <Tile x={g.x(1)} y={g.ry(1)} w={g.tw} h={g.th} sc={1} t="" kind="blank" hot glow={glow} />}
        <Label x={1130} y={g.ry(0) + 44} start={b1} size={52} color={AMB}>ends in middle, last</Label>
        <Label x={1130} y={g.ry(1) + 44} start={b2} size={52} color={AMB}>ends in middle, first</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: which end digits ----------
const Ends: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const row = (odd: boolean) => {
    const i = odd ? 2 : 0;
    const vals = odd ? [10, 30, 50, 70, 90] : [0, 20, 40, 60, 80];
    const ws = odd ? 'ten thirty fifty seventy ninety' : 'zero twenty forty sixty eighty';
    const col = odd ? VIO : GRN;
    const t = sq(scene, i, ws);
    const endAt = odd ? wf(scene, 3, 'two') : wf(scene, 1, 'four or');
    const midAt = odd ? L2 : wf(scene, 0, 'even');
    const e: TS = { st: [[0, '', 'blank'], [endAt, odd ? '2, 6' : '4, 8', 'ch']] };
    const m: TS = { st: [[0, '', 'blank'], [midAt, odd ? 'odd' : 'even', odd ? 'od' : 'ev']] };
    return (
      <>
        {vals.map((v, k) => <Chip key={v} x={80 + k * 175} y={180} start={t[k]} color={col} soft size={60}>{v}</Chip>)}
        <Pair cx={1500} y={210} sc={0.95} top={[e, m, e]} bot={[e, m, e]} start={odd ? L2 : 0} />
      </>
    );
  };
  return (
    <>
      <Win to={L2}>
        {row(false)}
        <Label x={90} y={320} start={wf(scene, 0, 'multiples')} size={56} color={GRN}>all multiples of 4</Label>
        <Label x={90} y={470} start={wf(scene, 1, 'end digits')} size={56}>end digits:</Label>
        <Chip x={430} y={455} start={wf(scene, 1, 'four or')} color={OK} size={62}>4</Chip>
        <Chip x={560} y={455} start={wf(scene, 1, 'or eight', 1)} color={OK} size={62}>8</Chip>
        <Chip x={90} y={610} start={wf(scene, 1, 'zero')} color={RED} soft size={62}>0</Chip>
        <Strike x={84} y={654} w={110} start={wf(scene, 1, "isn't")} />
        <Label x={230} y={622} start={wf(scene, 1, "isn't")} size={56} color={RED}>not at either end</Label>
      </Win>
      <Win from={L2}>
        {row(true)}
        <Label x={90} y={320} start={wf(scene, 2, 'two past')} size={56} color={VIO}>each is 2 past a multiple of 4</Label>
        <EqSplit x={90} y={430} size={60} parts={[[T`2 + 2 = 4${oc}`, wf(scene, 3, 'two')], [T`\qquad 2 + 6 = 8${oc}`, wf(scene, 3, 'six')]]} />
        <Chip x={90} y={590} start={L2} color={GRN} soft size={52}>even middle: ends 4 or 8</Chip>
        <Chip x={90} y={710} start={wf(scene, 3, 'two')} color={VIO} soft size={52}>odd middle: ends 2 or 6</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: even middle ----------
const Even: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const m44 = wf(scene, 1, 'is four', 1);
  const m0 = wf(scene, 2, 'zero'), m6 = wf(scene, 2, 'six');
  const m2 = wf(scene, 3, 'two'), m8 = wf(scene, 3, 'or eight', 1);
  const items: Item[][] = [
    [['444', wf(scene, 1, 'four hundred')]],
    [['408', m0 + 10], ['468', m6 + 10]],
    [['804', wf(scene, 2, 'eight and four', 0, 0)], ['864', wf(scene, 2, 'the same')]],
    [['828', m2 + 10], ['888', m8 + 10]],
  ];
  const X = 1010;
  return (
    <>
      <Grid x={G1} items={items} count={['7 numbers', wf(scene, 3, 'seven')]} />
      <Chip x={X} y={135} start={wf(scene, 0, 'multiple')} color={VIO} soft size={52}>digit sum: multiple of 3</Chip>
      <Label x={X} y={410} start={wf(scene, 0, 'even')} size={48} color={C.muted}>middle</Label>
      <Mids x={X + 200} y={398} start={wf(scene, 0, 'even')} end={L[1]} lit={{}} gap={120} />
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={X} y={270} size={64} parts={[[T`4 + 4 =`, wf(scene, 1, 'four')], [T`8`, wf(scene, 1, 'eight')]]} />
        <Mids x={X + 200} y={398} start={L[1] - 10} lit={{ 4: m44 }} gap={120} />
        <Eq x={X} y={530} start={m44 + 6} tex={T`8 + ${gc(4)} = 12${oc}`} size={64} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={X} y={270} size={64} parts={[[T`4 + 8 =`, wf(scene, 2, 'four')], [T`12`, wf(scene, 2, 'twelve')]]} />
        <Mids x={X + 200} y={398} start={L[2] - 10} lit={{ 0: m0, 6: m6 }} gap={120} />
        <Eq x={X} y={530} start={m0 + 6} tex={T`12 + ${gc(0)} = 12${oc}`} size={64} />
        <Eq x={X} y={630} start={m6 + 6} tex={T`12 + ${gc(6)} = 18${oc}`} size={64} />
      </Win>
      <Win from={L[3]}>
        <EqSplit x={X} y={270} size={64} parts={[[T`8 + 8 =`, wf(scene, 3, 'eight')], [T`16`, wf(scene, 3, 'sixteen')]]} />
        <Mids x={X + 200} y={398} start={L[3] - 10} lit={{ 2: m2, 8: m8 }} gap={120} />
        <Eq x={X} y={530} start={m2 + 6} tex={T`16 + ${gc(2)} = 18${oc}`} size={64} />
        <Eq x={X} y={630} start={m8 + 6} tex={T`16 + ${gc(8)} = 24${oc}`} size={64} />
      </Win>
      <EqSplit x={G1 + HX} y={680} size={76} lastColor={OK} parts={[[T`1`, wf(scene, 3, 'one')], [T`{}+ 4`, wf(scene, 3, 'plus four')], [T`{}+ 2`, wf(scene, 3, 'plus two')], [T`= 7`, wf(scene, 3, 'seven')]]} />
    </>
  );
};

// ---------- solution 1: odd middle, then the total ----------
const Odd: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const m5 = wf(scene, 0, 'five');
  const m1 = wf(scene, 1, 'one'), m7 = wf(scene, 1, 'seven');
  const m3 = wf(scene, 2, 'three'), m9 = wf(scene, 2, 'nine');
  const items: Item[][] = [
    [['252', wf(scene, 0, 'two hundred')]],
    [['216', m1 + 10], ['276', m7 + 10]],
    [['612', wf(scene, 1, 'six and two')], ['672', wf(scene, 1, 'the same')]],
    [['636', m3 + 10], ['696', m9 + 10]],
  ];
  const X = 1010, Y1 = 640, Y2 = 745;
  const total = wf(scene, 4, 'fourteen');
  return (
    <>
      <Grid x={G1} items={EVEN.map(never)} count={['7 numbers', -30]} />
      <Grid x={G2} odd start={wf(scene, 0, 'odd')} items={items} count={['7 numbers', wf(scene, 2, 'seven')]} />
      <Win from={0} to={L[1]}>
        <EqSplit x={X} y={Y1} size={60} parts={[[T`2 + 2 =`, wf(scene, 0, 'two')], [T`4`, wf(scene, 0, 'four')]]} />
        <Mids x={X + 350} y={Y1} odd start={wf(scene, 0, 'odd')} lit={{ 5: m5 }} />
        <Eq x={X} y={Y2} start={m5 + 6} tex={T`4 + ${gc(5)} = 9${oc}`} size={60} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={X} y={Y1} size={60} parts={[[T`2 + 6 =`, wf(scene, 1, 'two')], [T`8`, wf(scene, 1, 'eight')]]} />
        <Mids x={X + 350} y={Y1} odd start={L[1] - 10} lit={{ 1: m1, 7: m7 }} />
        <EqSplit x={X} y={Y2} size={56} gap={32} parts={[[T`8 + ${gc(1)} = 9${oc}`, m1 + 6], [T`8 + ${gc(7)} = 15${oc}`, m7 + 6]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={X} y={Y1} size={60} parts={[[T`6 + 6 =`, wf(scene, 2, 'six')], [T`12`, wf(scene, 2, 'twelve')]]} />
        <Mids x={X + 350} y={Y1} odd start={L[2] - 10} lit={{ 3: m3, 9: m9 }} />
        <EqSplit x={X} y={Y2} size={56} gap={32} parts={[[T`12 + ${gc(3)} = 15${oc}`, m3 + 6], [T`12 + ${gc(9)} = 21${oc}`, m9 + 6]]} />
      </Win>
      <EqSplit x={960} y={670} center size={100} end={L[4]} parts={[[T`7`, wf(scene, 3, 'seven')], [T`{}+ 7`, wf(scene, 3, 'seven', 0, 0, 1)], [T`= \;?`, wf(scene, 3, 'makes')]]} />
      <ChoiceRow x={G1 + 20} y={700} size={60} start={L[4]} greenAt={wf(scene, 4, 'c')} />
      <Confetti x={1560} y={748} start={total} seed={5} />
      <Badge x={1560} y={748} value="14" start={total} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: two ladders on the middle digit ----------
const LY = (k: number) => 220 + k * 98;
type Rung = { need: string; needAt: number; n: string; nAt: number };
const Ladder: React.FC<{ x: number; odd?: boolean; start: number; rungs: Rung[]; totalAt: number }> = ({ x, odd = false, start, rungs, totalAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = odd ? VIO : GRN;
  return (
    <>
      <Label x={x} y={140} start={start} size={48} color={col}>middle</Label>
      <Label x={x + 190} y={140} start={start} size={48} color={C.muted}>ends add to</Label>
      {rungs.map((r, k) => (
        <div key={k}>
          {f >= r.nAt && <div style={{ position: 'absolute', left: x - 12, top: LY(k) - 6, width: 482, height: 96, boxSizing: 'border-box', borderRadius: 28, background: 'rgba(33,196,93,0.13)', opacity: ease(f, r.nAt, 10) }} />}
          <div style={{ position: 'absolute', left: x + 30, top: LY(k), width: 84, height: 84, borderRadius: '50%', background: col, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + k * 3, 8) }}>{2 * k + (odd ? 1 : 0)}</div>
          <Label x={x + 240} y={LY(k) + 4} center start={r.needAt} size={62} weight={900}>{r.need}</Label>
          <Label x={x + 312} y={LY(k) + 4} start={r.nAt} size={62} weight={900} color={OK}>→ {r.n}</Label>
        </div>
      ))}
      <Label x={x + 30} y={730} start={totalAt} size={68} weight={900} color={OK}>7 numbers</Label>
    </>
  );
};
const SideBox: React.FC<{ start: number; end?: number; odd?: boolean; rows: { tex: string; at: number; way: string; wayAt: number }[] }> = ({ start, end = INF, odd = false, rows }) => (
  <Win from={start} to={end}>
    <Card x={1100} y={150} w={760} h={440} start={start} color={odd ? VIO : GRN} />
    <Label x={1140} y={175} start={start} size={52} color={odd ? VIO : GRN}>{odd ? 'each end: 2 or 6' : 'each end: 4 or 8'}</Label>
    {rows.map((r, k) => (
      <div key={r.tex}>
        <Eq x={1140} y={268 + k * 100} start={r.at} tex={r.tex} size={60} />
        <Chip x={1530} y={264 + k * 100} start={r.wayAt} color={k === 1 ? AMB : MET} soft size={48}>{r.way}</Chip>
      </div>
    ))}
  </Win>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), tip = wf(scene, 6, 'when both');
  const c2 = wf(scene, 2, 'two'), c3 = wf(scene, 3, 'one'), s16 = wf(scene, 3, 'sixteen');
  const d12 = wf(scene, 2, 'twelve');
  const e8 = wf(scene, 5, 'eight'), c5 = wf(scene, 5, 'two numbers');
  const [t3, t5, t9] = sq(scene, 5, 'three five nine');
  const c1 = wf(scene, 5, 'one each');
  const two1 = wf(scene, 1, 'two orders'), ways = sq(scene, 1, 'eight sixteen', 'eight and four');
  const two4 = wf(scene, 4, 'two orders');
  return (
    <>
      <Win to={tip + 4}>
        <Ladder x={70} start={wf(scene, 0, 'middle')} totalAt={wf(scene, 3, 'seven')} rungs={[
          { need: '12', needAt: d12, n: '2', nAt: c2 },
          { need: '16', needAt: s16, n: '1', nAt: c3 },
          { need: '8', needAt: wf(scene, 3, 'eight'), n: '1', nAt: c3 },
          { need: '12', needAt: d12, n: '2', nAt: c2 },
          { need: '16', needAt: s16, n: '1', nAt: c3 },
        ]} />
        <Ladder x={575} odd start={wf(scene, 4, 'middle')} totalAt={wf(scene, 5, 'seven', 0, 0, 1)} rungs={[
          { need: '8', needAt: e8, n: '2', nAt: c5 },
          { need: '12', needAt: t3, n: '1', nAt: c1 },
          { need: '4', needAt: t5, n: '1', nAt: c1 },
          { need: '8', needAt: e8, n: '2', nAt: c5 },
          { need: '12', needAt: t9, n: '1', nAt: c1 },
        ]} />
        <SideBox start={wf(scene, 0, 'even')} end={L4} rows={[
          { tex: T`4 + 4 = 8`, at: wf(scene, 0, 'eight'), way: '1 way', wayAt: ways[0] },
          { tex: T`4 + 8 = 12`, at: wf(scene, 0, 'twelve'), way: '2 orders', wayAt: two1 },
          { tex: T`8 + 8 = 16`, at: wf(scene, 0, 'sixteen'), way: '1 way', wayAt: ways[1] },
        ]} />
        <SideBox odd start={L4} rows={[
          { tex: T`2 + 2 = 4`, at: wf(scene, 4, 'four'), way: '1 way', wayAt: two4 + 8 },
          { tex: T`2 + 6 = 8`, at: wf(scene, 4, 'eight'), way: '2 orders', wayAt: two4 },
          { tex: T`6 + 6 = 12`, at: wf(scene, 4, 'twelve'), way: '1 way', wayAt: two4 + 8 },
        ]} />
        <Label x={1110} y={625} start={wf(scene, 2, 'multiple')} size={52}>digit sum: multiple of 3</Label>
        <EqSplit x={1110} y={725} size={76} lastColor={OK} parts={[[T`7 + 7 =`, wf(scene, 5, 'again')], [T`14`, wf(scene, 5, 'again', 0, 10)]]} />
      </Win>
      <Card x={300} y={230} w={1320} h={440} start={tip} color={VIO} />
      <Label x={960} y={270} center start={tip + 4} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={390} center start={tip + 10} size={64} weight={900} color={VIO}>both endings share a digit</Label>
      <Label x={960} y={510} center start={wf(scene, 6, 'sort')} size={64} weight={900} color={GRN}>sort by that digit</Label>
    </>
  );
};

// ---------- traps ----------
const MIRROR = ['444', '828', '888', '252', '636', '696'];
const PairCounts: React.FC<{ x: number; odd?: boolean; start: number; twoAt: number; hiAt: number; oneAt: number }> = ({ x, odd = false, start, twoAt, hiAt, oneAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [a, b] = odd ? [2, 6] : [4, 8];
  const col = odd ? VIO : GRN;
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      {[[a, a], [a, b], [b, a], [b, b]].map(([p, q], k) => {
        const hi = k === 0 && f >= hiAt;
        const one = k === 0 && f >= oneAt;
        return (
          <div key={k} style={{ position: 'absolute', left: x + (k % 2) * 385, top: 330 + (k >> 1) * 140, width: 370, height: 125, boxSizing: 'border-box', borderRadius: 24, background: hi ? 'rgba(245,159,10,0.14)' : '#fff', border: `6px solid ${hi ? AMB : col}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted }}>{p} _ {q}</span>
            <span style={{ fontSize: 68, color: hi ? AMB : col, opacity: ease(f, twoAt, 8) }}>{one ? 1 : 2}</span>
          </div>
        );
      })}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const g = geo(960, 310, 0.75);
  const two = wf(scene, 0, 'two hundred');
  const mir = (s: number, e: number, okAt: number) => MIRROR.map((n, i) => <Num key={`${n}${s}`} x={185 + i * 258} y={340} w={230} t={n} start={s + i * 4} end={e} okAt={okAt} />);
  return (
    <>
      <Card x={100} y={150} w={1700} h={690} start={0} />
      {/* A */}
      {hdr('A: 8', wf(scene, 0, 'eight'), L2)}
      <Pair cx={960} y={310} sc={0.75} top={digits('252')} bot={digits('252')} start={wf(scene, 0, 'what')} end={L1} botAt={wf(scene, 0, 'flip')} />
      <Strike x={g.x0 - 12} y={g.ry(0) + g.th / 2 - 5} w={g.rw + 24} start={two + 14} end={L1} />
      {mir(wf(scene, 1, 'six'), L2, wf(scene, 1, 'never'))}
      <EqSplit x={960} y={500} center end={L2} size={72} parts={[[T`14 - 6 = 8`, wf(scene, 1, 'of those')]]} />
      <Label x={960} y={670} center start={wf(scene, 1, 'never')} end={L2} size={58} color={OK}>flips into itself: allowed ✓</Label>
      {/* E */}
      {hdr('E: 20', wf(scene, 2, 'twenty'), L3)}
      {mir(wf(scene, 2, 'what'), L3, 0)}
      <Label x={960} y={490} center start={wf(scene, 2, 'twice')} end={L3} size={64} weight={900} color={RED}>each counted twice</Label>
      <Eq x={960} y={640} center start={wf(scene, 2, 'once')} end={L3} size={84} tex={T`14 + 6 = 20`} />
      {/* B */}
      {hdr('B: 12', wf(scene, 3, 'twelve'), L5)}
      {['408', '804'].map((n, i) => {
        const y = 340 + i * 190;
        const q = i ? wf(scene, 4, 'sixty-seven') : wf(scene, 4, 'thirty-four');
        return (
          <div key={n}>
            <Num x={330} y={y} w={260} h={130} size={84} t={n} start={wf(scene, 3, 'what')} end={L5} okAt={q} />
            <Strike x={318} y={y + 60} w={284} start={wf(scene, 3, 'zero')} end={wf(scene, 4, 'is')} />
            <Eq x={650} y={y + 14} start={q} end={L5} size={80} tex={T`= ${i ? 67 : 34} \times 12${oc}`} />
          </div>
        );
      })}
      <Label x={960} y={715} center start={wf(scene, 3, 'zero')} end={wf(scene, 4, 'is')} size={56} color={RED}>0 in the middle</Label>
      <Label x={960} y={715} center start={wf(scene, 4, 'twelves')} end={L5} size={56} color={OK}>0 in the middle is fine</Label>
      {/* D */}
      {hdr('D: 16', wf(scene, 5, 'sixteen'), INF)}
      {[false, true].map((odd) => (
        <PairCounts key={String(odd)} x={odd ? 980 : 150} odd={odd} start={wf(scene, 5, 'what')} twoAt={wf(scene, 5, 'two')} hiAt={wf(scene, 6, odd ? 'two and two' : 'four and four')} oneAt={wf(scene, 6, 'one middle')} />
      ))}
      <EqSplit x={960} y={680} center end={L6 + 8} size={80} parts={[[T`8`, wf(scene, 5, 'eight')], [T`{}\times 2`, wf(scene, 5, 'two')], [T`= 16`, wf(scene, 5, 'digits')]]} />
      <EqSplit x={960} y={680} center size={80} lastColor={OK} parts={[[T`16`, L6 + 8], [T`{}- 2`, wf(scene, 6, "that's")], [T`= 14`, wf(scene, 6, 'two fewer')]]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s: number[] }> = ({ s }) => (
  <>
    <Card x={60} y={170} w={880} h={430} start={0} color={VIO} />
    <Label x={110} y={200} start={s[0]} size={56}>three-digit number</Label>
    <Label x={110} y={290} start={s[1]} size={56}>last digit is not 0</Label>
    <Label x={110} y={380} start={s[2]} size={56}>÷ 36 forwards and flipped</Label>
    <Chip x={110} y={480} start={s[3]} color={GRN} size={56}>How many?</Chip>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const g = geo(1370, 230, 0.9);
  const d = wf(scene, 1, 'divisible');
  return (
    <>
      <VCard s={[wf(scene, 0, 'three-digit'), wf(scene, 0, "doesn't"), d, wf(scene, 1, 'how')]} />
      <Pair cx={1370} y={230} sc={0.9} top={Q3()} bot={Q3()} start={wf(scene, 0, 'three-digit')} botAt={wf(scene, 1, 'flip')} />
      {[0, 1].map((r) => <Chip key={r} x={1600} y={g.ry(r) + 22} start={d + 26 + r * 6} color={AMB} soft size={56}>÷ 36</Chip>)}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s={[0, 0, 0, 0]} />
    <Pair cx={560} y={640} sc={0.5} top={Q3()} bot={Q3()} />
    <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const n = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const Y = 660;
  const six = wf(scene, 4, 'six');
  return (
    <>
      <Grid x={G1} start={n(0, 'ends')} count={['3 numbers', n(1, 'three')]} out={[0, '1 is odd', n(3, 'one')]}
        items={[[], [['468', n(1, 'a six', 1)]], [['864', n(1, 'order')]], [['828', n(1, 'a two', 1)]]]} />
      <Grid x={G2} odd start={n(0, 'ends', 0) + 8} count={['3 numbers', n(2, 'three')]} out={[3, '6 is even', n(3, 'six which')]}
        items={[[['252', n(2, 'five')]], [['216', n(2, 'a one', 1)]], [['612', n(2, 'order')]], []]} />
      <EqSplit x={G1 + 20} y={Y} end={L1} size={84} parts={[[T`36 =`, n(0, 'thirty-six')], [T`4 \times 9`, n(0, 'four')]]} />
      <Chip x={G2} y={Y + 6} start={n(0, 'multiple')} end={L1} color={VIO} soft size={56}>digit sum: multiple of 9</Chip>
      <Win to={at(scene, 3)}>
        <EqSplit x={G1 + 10} y={Y} size={56} parts={[[T`4 + 8 + ${gc(6)} = 18${oc}`, n(1, 'a six', 1)]]} />
        <EqSplit x={G1 + 10} y={Y + 95} size={56} parts={[[T`8 + 8 + ${gc(2)} = 18${oc}`, n(1, 'a two', 1)]]} />
        <EqSplit x={G2 + 10} y={Y} size={56} parts={[[T`2 + 6 + ${gc(1)} = 9${oc}`, n(2, 'a one', 1)]]} />
        <EqSplit x={G2 + 10} y={Y + 95} size={56} parts={[[T`2 + 2 + ${gc(5)} = 9${oc}`, n(2, 'five')]]} />
      </Win>
      <Win from={at(scene, 3)} to={six}>
        <EqSplit x={G1 + 10} y={Y} size={64} parts={[[T`4 + 4 + \textcolor{#8d9ab3}{1} = 9`, n(3, 'one')]]} color={C.muted} />
        <EqSplit x={G2 + 10} y={Y} size={64} parts={[[T`6 + 6 + \textcolor{#8d9ab3}{6} = 18`, n(3, 'six which')]]} color={C.muted} />
      </Win>
      <Confetti x={960} y={750} start={six} seed={9} />
      <Badge x={960} y={750} value="6" start={six} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const g = geo(760, 200, 1);
  const chg = wf(scene, 1, 'only');
  const b = wf(scene, 1, 'ending');
  const sumAt = wf(scene, 1, 'digit sum');
  return (
    <>
      <EqSplit x={960} y={200} center size={120} end={L1} parts={[[T`12 =`, 0], [T`4`, wf(scene, 0, 'four')], [T`{}\times 3`, wf(scene, 0, 'three')]]} />
      <Chip x={960} y={430} center start={wf(scene, 0, 'the ending')} end={L1} color={GRN} size={64}>÷ 4 → check the ending</Chip>
      <Chip x={960} y={590} center start={wf(scene, 0, 'the digit')} end={L1} color={VIO} size={64}>÷ 3 → check the digit sum</Chip>
      <Win from={L1}>
        <Pair cx={760} y={200} sc={1} top={digits('408')} bot={digits('804')} start={L1} botAt={wf(scene, 1, 'flip')} />
        {[0, 1].map((r) => (
          <div key={r}>
            <Chip x={1080} y={g.ry(r) + 30} start={sumAt + r * 10} color={VIO} soft size={54}>digit sum 12</Chip>
            {f >= chg && <div style={{ position: 'absolute', left: g.x(1) - 10, top: g.ry(r) - 12, width: 2 * g.tw + g.g + 20, height: g.th + 24, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 30, opacity: ease(f, chg, 10) }} />}
            <Label x={1500} y={g.ry(r) + 40} start={b} size={54} weight={900} color={AMB}>ending {r ? '04' : '08'}</Label>
          </div>
        ))}
        <Label x={960} y={690} center start={b} size={60} weight={900}>same sum, new ending</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Flip it and test it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Test,
  'sol1-ends': Ends,
  'sol1-even': Even,
  'sol1-odd': Odd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the flip pair with "?" tiles. No answer, no choices.
const TRow: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 112, height: 150, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, background: VT, color: VIO, border: `6px solid ${VIO}` }}>?</div>
    ))}
    <div style={{ marginLeft: 14, background: '#fff', border: `5px solid ${AMB}`, color: AMB, borderRadius: 999, padding: '4px 20px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>÷ 12 ?</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same Test,', <span key="b" style={{ color: RED }}>Backwards?</span>]}>
    <div style={{ width: 570, marginLeft: 90, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <TRow />
      <svg width={352} height={110} viewBox="0 0 352 110">
        <path d="M 176 8 L 176 74" stroke={MET} strokeWidth={14} strokeLinecap="round" />
        <polygon points="176,106 142,66 210,66" fill={MET} />
      </svg>
      <TRow />
    </div>
  </ThumbFrame>
);
