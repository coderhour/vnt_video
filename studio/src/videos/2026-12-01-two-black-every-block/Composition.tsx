import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import VOICE from './voice.json';

export const SLUG = '2026-12-01-two-black-every-block';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = '#8d9ab3';
const FAINT = '#c8cddb';
const GF = 'rgba(12, 194, 129, 0.16)';
const VF = 'rgba(123, 97, 255, 0.16)';
const RF = 'rgba(239, 67, 67, 0.12)';
const BLK = '#333333';
const GL = '#9aa0a6';
const UNP = '#eef0f2';

// ---------- word timing: voice.json = voiced start/end frame of each line (from its WAV); a word's frame is
// estimated from its character position in the spoken text ----------
const VO = VOICE as unknown as Record<string, [number, number]>;
const tokens = (text: string) =>
  text.toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[^a-z0-9'\-\s]/g, ' ').split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken word/phrase of line i (nth match, plus an offset). */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const toks = tokens(s.lines[i].text);
  const want = phrase.toLowerCase().split(' ');
  const total = toks.reduce((a, t) => a + t.length + 1, 0);
  let seen = 0;
  for (let k = 0; k + want.length <= toks.length; k++) {
    if (want.every((t, j) => toks[k + j] === t)) {
      if (seen++ < nth) continue;
      const pos = toks.slice(0, k).reduce((a, t) => a + t.length + 1, 0);
      const [vs, ve] = VO[`${s.id}:${i}`];
      return Math.round(s.lines[i].from + vs + ((ve - vs) * pos) / total + off);
    }
  }
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame where the voice of line i has finished (answer chimes go here). */
const vEnd = (s: Scene, i: number) => s.lines[i].from + Math.round(VO[`${s.id}:${i}`][1]);

// ---------- building blocks ----------
type Part = [string, number, string?];
/** Text pieces on one baseline, each fading in at its own frame (a number shows only when said). */
const Say: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; boxed?: string }> = ({
  x, y, parts, size = 52, center = false, color = C.ink, end = INF, boxed,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(boxed ? { background: '#fff', border: `5px solid ${boxed}`, borderRadius: 999, padding: '6px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' } : {}) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, lineHeight: 1.15, color: c ?? color }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** Outline (and optional tint) around a row, a column or a block of the grid. */
const Band: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; tint?: string; bw?: number }> = ({ x, y, w, h, color, start, end = INF, tint, bw = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: h + 12, boxSizing: 'border-box', border: `${bw}px solid ${color}`, borderRadius: 18, background: tint, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number }> = ({ x1, y1, x2, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const hd = (s: number) => `${ex - 22 * Math.cos(ang + s)},${ey - 22 * Math.sin(ang + s)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <g stroke={color} strokeWidth={9} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        <polyline points={`${hd(0.5)} ${ex},${ey} ${hd(-0.5)}`} />
      </g>
    </svg>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A power: base then a raised exponent, each showing when it is said. */
const Pow: React.FC<{ x: number; y: number; base: string; exp: string; t0: number; t1: number; size?: number; color?: string; end?: number }> = ({ x, y, base, exp, t0, t1, size = 130, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', fontWeight: 900, color, lineHeight: 1, opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ fontSize: size, opacity: ease(f, t0, 8), transform: `scale(${Math.min(1.1, 0.8 + 0.2 * pop(f, t0))})` }}>{base}</span>
      <span style={{ fontSize: Math.max(48, size * 0.62), marginTop: -size * 0.04, opacity: ease(f, t1, 8), transform: `translateY(${(1 - ease(f, t1, 10)) * 12}px)` }}>{exp}</span>
    </div>
  );
};

/** A sum tag: shows the latest of its items (start, text, colour); `pulse` frames make it swell. */
const Tag: React.FC<{ x: number; y: number; items: [number, string, string?][]; end?: number; pulse?: number[]; center?: boolean; pill?: boolean }> = ({
  x, y, items, end = INF, pulse = [], center = false, pill = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end || f < items[0][0]) return null;
  let cur = items[0];
  for (const it of items) if (f >= it[0]) cur = it;
  const col = cur[2] ?? GRN;
  const pu = pulse.reduce((a, t) => (f >= t ? Math.max(a, Math.sin(Math.PI * Math.min(1, (f - t) / 18))) : a), 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${(cur === items[0] ? Math.min(1.08, pop(f, cur[0])) : 1 + 0.08 * Math.sin(Math.PI * Math.min(1, (f - cur[0]) / 10))) * (1 + 0.2 * pu)})`, opacity: ease(f, items[0][0], 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      fontSize: 48, fontWeight: 900, lineHeight: pill ? '52px' : '58px', height: pill ? 52 : 58, padding: pill ? (center ? '0 6px' : '0 16px') : 0, borderRadius: 999, border: pill ? `4px solid ${col}` : 'none', background: pill ? '#fff' : 'transparent', color: col, boxSizing: 'content-box' }}>
      {cur[1]}
    </div>
  );
};

// ---------- the grid ----------
type Geo = { x: number; y: number; s: number };
const gx = (g: Geo, c: number) => g.x + c * g.s;
const gy = (g: Geo, r: number) => g.y + r * g.s;
type Cs = { fill?: string; bc?: string; bw?: number; t?: string | number; tc?: string; ta?: number };
const Grid: React.FC<{ g: Geo; rows: number; cols: number; cell?: (r: number, c: number, f: number) => Cs | undefined; start?: number; end?: number }> = ({ g, rows, cols, cell, start, end = INF }) => {
  const f = useCurrentFrame();
  if ((start !== undefined && f < start) || f >= end) return null;
  const o = (start === undefined ? 1 : ease(f, start, 10)) * (1 - ease(f, end - 7, 7));
  const fs = Math.max(48, Math.round(g.s * 0.6));
  return (
    <div style={{ position: 'absolute', left: g.x, top: g.y, width: cols * g.s, height: rows * g.s, opacity: o }}>
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
        const st = cell?.(r, c, f) ?? {};
        const ta = st.ta ?? 0;
        return (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * g.s, top: r * g.s, width: g.s, height: g.s }}>
            <div style={{ position: 'absolute', inset: 3, boxSizing: 'border-box', borderRadius: 12, background: st.fill ?? '#fff', border: `${st.bw ?? 3}px solid ${st.bc ?? '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: st.tc ?? C.ink, lineHeight: 1 }}>
              {st.t !== undefined && f >= ta && <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, ta))})` }}>{st.t}</span>}
            </div>
          </div>
        );
      }))}
    </div>
  );
};

// ---------- painting helpers ----------
const P = ['BBWBW', 'WWBWB', 'BBWBW', 'WWBWB'];
const Q = ['BWBWB', 'WBWBW', 'WBWBW', 'BWBWB'];
const cp = (ch: string, ta?: number): Cs => (ch === 'B' ? { fill: BLK, bc: BLK } : ch === 'W' ? { fill: '#fff', bc: GL } : { fill: UNP, bc: '#d5d9de', t: '?', tc: FAINT, ta: ta ?? 0 });
const cpn = (): Cs => ({ fill: UNP, bc: '#d5d9de' }); // unpainted, no "?"
const cq = (): Cs => cp('?');
const bw = (idx: number) => (idx % 2 === 0 ? 'B' : 'W'); // 0 = black, 1 = white

const GA: Geo = { x: 150, y: 200, s: 110 };
const cx = (g: Geo, c: number) => gx(g, c) + g.s / 2;
const cy = (g: Geo, r: number) => gy(g, r) + g.s / 2;

/** Fade a group of children in at a frame (and out at `end`). */
const Fx: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>{children}</div>;
};

/** A 2x2 block outline over a grid. */
const Blk: React.FC<{ g: Geo; r: number; c: number; start: number; end?: number; color?: string; tint?: string; bw?: number }> = ({ g, r, c, start, end, color = GRN, tint, bw: b }) => (
  <Band x={gx(g, c)} y={gy(g, r)} w={2 * g.s} h={2 * g.s} color={color} start={start} end={end} tint={tint} bw={b} />
);

/** Small arrow (down or right) centred on (x, y). */
const SA: React.FC<{ x: number; y: number; dir: 'd' | 'r'; color: string; start: number; end?: number; len?: number }> = ({ x, y, dir, color, start, end = INF, len = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = len / 2;
  const pts = dir === 'd' ? [[0, -h], [0, h], [-14, h - 16], [14, h - 16]] : [[-h, 0], [h, 0], [h - 16, -14], [h - 16, 14]];
  const d = `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} M ${pts[2][0]} ${pts[2][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[3][0]} ${pts[3][1]}`;
  return (
    <svg style={{ position: 'absolute', left: x - 40, top: y - 40, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)) }} width={80} height={80} viewBox="-40 -40 80 80">
      <path d={d} stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y + 14} L ${x1} ${y} L ${x1 + (x2 - x1) * p} ${y} L ${x1 + (x2 - x1) * p} ${y + 14}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const VBracket: React.FC<{ x: number; y1: number; y2: number; start: number; color?: string }> = ({ x, y1, y2, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x - 14} ${y1} L ${x} ${y1} L ${x} ${y1 + (y2 - y1) * p} L ${x - 14} ${y1 + (y2 - y1) * p}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Round answer badge. */
const Ans: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 200 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.3), fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Factor row: value boxes with small labels under them and a result. */
const Factors: React.FC<{ x: number; y: number; items: { v: string; t: number; label?: string }[]; res: { v: string; t: number }; color: string; size?: number }> = ({ x, y, items, res, color, size = 80 }) => {
  const f = useCurrentFrame();
  const bwd = items.map((it) => (it.v.length > 1 ? 130 : 90));
  const xs: number[] = [];
  let cur = x;
  bwd.forEach((w) => { xs.push(cur); cur += w + 60; });
  return (
    <>
      {items.map((it, k) => f >= it.t && (
        <div key={k}>
          {k > 0 && <div style={{ position: 'absolute', left: xs[k] - 60, top: y, width: 60, textAlign: 'center', fontSize: size * 0.8, fontWeight: 900, color: MUT, lineHeight: 1.15, opacity: ease(f, it.t, 8) }}>×</div>}
          <div style={{ position: 'absolute', left: xs[k], top: y, width: bwd[k], textAlign: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1.15, opacity: ease(f, it.t, 8), transform: `scale(${Math.min(1.1, pop(f, it.t))})` }}>{it.v}</div>
          {it.label && <div style={{ position: 'absolute', left: xs[k] - 25, top: y + size * 1.2, width: bwd[k] + 50, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, it.t + 4, 8), whiteSpace: 'nowrap' }}>{it.label}</div>}
        </div>
      ))}
      {f >= res.t && <div style={{ position: 'absolute', left: cur - 30, top: y, fontSize: size, fontWeight: 900, color, lineHeight: 1.15, whiteSpace: 'nowrap', opacity: ease(f, res.t, 8), transform: `scale(${Math.min(1.1, pop(f, res.t))})` }}>{res.v}</div>}
    </>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; fs?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, fs = 44, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each square of a {mk(m1, 'grid with 4 rows and 5 columns')} is {mk(m2, 'painted black or white')} so that {mk(m3, 'every 2×2 block of squares has exactly two black squares')}. {mk(m4, 'How many different paintings are possible?')}
    </div>
  );
};
const CHOICES = ['30', '44', '46', '48', '62'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number }> = ({ x, y, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 16px', fontSize: 48, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mi = wd(scene, 0, 'million'), pa = wd(scene, 0, 'paint'), no = wd(scene, 0, 'none'), ru = wd(scene, 0, 'rule');
  const sweep: [number, number][] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [2, 2]];
  const s0 = pa + 2, st = 6;
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => cp(P[r][c])} />
      <Say x={900} y={210} size={64} end={INF} parts={[['20 squares', mi, GRN]]} />
      <Fx x={900} y={310} start={mi} end={INF}><Tex tex="2^{20} = 1{,}048{,}576" size={88} /></Fx>
      <Say x={900} y={440} size={56} end={INF} parts={[['over a million paintings', mi + 4, C.ink]]} />
      {sweep.map(([r, c], k) => (
        <div key={k}>
          <Blk g={GA} r={r} c={c} start={s0 + k * st} end={s0 + (k + 1) * st + 2} />
          {f >= s0 + k * st && f < s0 + (k + 1) * st + 2 && (
            <div style={{ position: 'absolute', left: gx(GA, c + 1) - 34, top: gy(GA, r + 1) - 34, width: 68, height: 68, borderRadius: '50%', background: GRN, border: '4px solid #fff', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '60px', textAlign: 'center' }}>2</div>
          )}
        </div>
      ))}
      <Say x={900} y={560} size={60} end={INF} parts={[['1 rule', ru, VIO]]} />
      <Say x={900} y={650} size={56} end={INF} parts={[['fewer than 1 in 10,000 pass', no, C.ink]]} />
    </>
  );
};

// ---------- question ----------
const GQ: Geo = { x: 110, y: 280, s: 90 }; // the shrunk empty grid (450 x 360)
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 14);
  const g: Geo = { x: GA.x + (GQ.x - GA.x) * k, y: GA.y + (GQ.y - GA.y) * k, s: GA.s + (GQ.s - GA.s) * k };
  const pulses = [wd(scene, 3, 'choice a'), wd(scene, 3, 'choice b'), wd(scene, 3, 'choice c'), wd(scene, 4, 'choice d'), wd(scene, 4, 'choice e')];
  const swap = 14;
  const L3 = at(scene, 2);
  return (
    <>
      <Grid g={g} rows={4} cols={5} end={swap + 8} cell={(r, c) => cp(P[r][c])} />
      <Grid g={g} rows={4} cols={5} start={swap} cell={cq} />
      <Bracket x1={GQ.x + 8} x2={gx(GQ, 5) - 8} y={GQ.y - 26} start={wd(scene, 0, 'five')} />
      <Label x={(GQ.x + gx(GQ, 5)) / 2} y={GQ.y - 100} center start={wd(scene, 0, 'five')} size={52} weight={900} color={VIO}>5 columns</Label>
      <VBracket x={gx(GQ, 5) + 26} y1={GQ.y + 8} y2={gy(GQ, 4) - 8} start={wd(scene, 0, 'four')} />
      <Label x={gx(GQ, 5) + 44} y={GQ.y + 150} start={wd(scene, 0, 'four')} size={52} weight={900} color={VIO}>4 rows</Label>
      <Blk g={GQ} r={0} c={0} start={wd(scene, 1, 'every')} end={L3} />
      <Label x={GQ.x} y={gy(GQ, 4) + 24} start={wd(scene, 1, 'exactly')} end={L3} size={52} weight={900} color={GRN}>exactly 2 black</Label>
      <QCard x={860} y={110} w={1020} m1={wd(scene, 0, 'a grid')} m2={wd(scene, 1, 'painted')} m3={wd(scene, 1, 'every')} m4={L3} />
      <ChoiceRow x={860} y={560} pulses={pulses} start={wd(scene, 3, 'choice a', 0, -6)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const s0 = wd(scene, 1, 'block'), tw = wd(scene, 1, 'twelve');
  const step = (tw - s0) / 11;
  const kc = Math.max(0, Math.min(11, Math.floor((f - s0) / step)));
  const bp = (k: number): [number, number] => [Math.floor(k / 4), k % 4];
  const [br, bc] = f < L3 ? bp(kc) : [0, 0];
  const ex = wd(scene, 2, 'two black');
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => (f >= ex && r < 2 && c < 2 ? cp(r === 0 ? 'B' : 'W') : cpn())} />
      {f >= s0 && (
        <>
          <div style={{ position: 'absolute', left: gx(GA, bc) - 6, top: gy(GA, br) - 6, width: 2 * GA.s + 12, height: 2 * GA.s + 12, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 18, background: f < L3 ? GF : undefined, opacity: ease(f, s0, 6) }} />
          {f < L3 && Array.from({ length: kc }, (_, k) => { const [r, c] = bp(k); return <div key={k} style={{ position: 'absolute', left: gx(GA, c + 1) - 9, top: gy(GA, r + 1) - 9, width: 18, height: 18, borderRadius: '50%', background: GRN, opacity: 0.55 }} />; })}
          <Fx x={900} y={200} start={s0 - 2} end={L3}><span style={{ fontSize: 56, fontWeight: 800 }}>2×2 blocks</span></Fx>
          <Fx x={900} y={280} start={s0 - 2} end={INF}><span style={{ fontSize: 130, fontWeight: 900, color: GRN, lineHeight: 1 }}>× {f >= tw ? 12 : kc + 1}</span></Fx>
        </>
      )}
      <Fx x={900} y={450} start={tw}><Tex tex="3 \times 4 = 12" size={72} /></Fx>
      {f >= L3 && <Blk g={GA} r={0} c={0} start={L3} />}
      <Chip x={900} y={600} start={ex} color={GRN} size={52}>2 black, 2 white</Chip>
      <Band x={GA.x} y={GA.y} w={5 * GA.s} h={4 * GA.s} color={VIO} start={wd(scene, 2, 'whole')} />
      <Chip x={900} y={700} start={wd(scene, 2, 'whole')} color={VIO} soft size={52}>count whole paintings</Chip>
    </>
  );
};

// ---------- try1 ----------
const GP: Geo = { x: 110, y: 250, s: 90 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Grid g={GP} rows={4} cols={5} cell={cq} />
    <QCard x={620} y={110} w={820} />
    <ChoiceRow x={620} y={600} />
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the top row ----------
const FLICK = ['BBWBW', 'WBWWB', 'BWBWB', 'WWWBB', 'BWWBW', 'BBBWB', 'WBBWW'];
const TopRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const five = wd(scene, 1, 'five'), fif = wd(scene, 1, 'fifth'), t32 = wd(scene, 1, 'thirty-two');
  const top = wd(scene, 0, 'top');
  const pat = f >= t32 ? P[0] : FLICK[Math.floor(Math.max(0, f - five) / 9) % FLICK.length];
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => (r === 0 && f >= five ? cp(pat[c]) : cp('?'))} />
      <Band x={GA.x} y={GA.y} w={5 * GA.s} h={GA.s} color={GRN} start={top} tint={GF} />
      <Say x={860} y={230} size={80} parts={[['2', five, C.ink], ['× 2', five + 7, C.ink], ['× 2', five + 14, C.ink], ['× 2', five + 21, C.ink], ['× 2', five + 28, C.ink]]} />
      <Pow x={860} y={380} base="2" exp="5" t0={wd(scene, 1, 'two')} t1={fif} size={130} />
      <Say x={1060} y={400} size={110} parts={[['= 32', t32, GRN]]} />
    </>
  );
};

// ---------- block rule ----------
const Mini: React.FC<{ x: number; y: number; top: string; bot?: string; botAt: number; start: number; s?: number }> = ({ x, y, top, bot, botAt, start, s = 90 }) => {
  const f = useCurrentFrame();
  return (
    <Grid g={{ x, y, s }} rows={2} cols={2} start={start} cell={(r, c) => (r === 0 ? cp(top[c]) : bot && f >= botAt ? { ...cp(bot[c]), ta: botAt } : cq())} />
  );
};
const BlockRule: SceneComponent = ({ scene }) => {
  const mx = [900, 1230, 1560];
  const my = 250;
  const show = wd(scene, 0, 'its');
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => (r === 0 ? cp(P[0][c]) : cpn())} />
      <Blk g={GA} r={0} c={0} start={wd(scene, 0, 'block')} end={INF} />
      <Band x={gx(GA, 0)} y={gy(GA, 0)} w={2 * GA.s} h={GA.s} color="#f59f0a" start={wd(scene, 0, 'top')} bw={8} />
      <Mini x={mx[0]} y={my} top="BB" bot="WW" botAt={wd(scene, 1, 'white')} start={show} />
      <Mini x={mx[1]} y={my} top="WW" bot="BB" botAt={wd(scene, 2, 'black')} start={show} />
      <Mini x={mx[2]} y={my} top="BW" botAt={INF} start={show} />
      <Say x={mx[0]} y={450} size={56} parts={[['2', wd(scene, 1, 'two', 1), C.ink], ['+ 0', wd(scene, 1, 'zero'), C.ink], ['= 2', wd(scene, 1, 'makes'), GRN]]} />
      <Say x={mx[1]} y={450} size={56} parts={[['0', wd(scene, 2, 'must'), C.ink], ['+ 2', wd(scene, 2, 'black'), C.ink], ['= 2', wd(scene, 2, 'black', 0, 10), GRN]]} />
      <Chip x={mx[2]} y={620} start={wd(scene, 3, 'pair')} color={VIO} size={48}>1 black</Chip>
      <Say x={mx[2]} y={450} size={56} parts={[['1', wd(scene, 3, 'exactly'), C.ink], ['+ 1', wd(scene, 3, 'exactly', 0, 8), C.ink], ['= 2', wd(scene, 3, 'too'), GRN]]} />
      <Grid g={{ x: 1450, y: 540, s: 60 }} rows={1} cols={2} start={wd(scene, 3, 'one black')} cell={(_, c) => cp('BW'[c])} />
      <Label x={1596} y={538} start={wd(scene, 3, 'one black')} size={48} color={MUT}>or</Label>
      <Grid g={{ x: 1665, y: 540, s: 60 }} rows={1} cols={2} start={wd(scene, 3, 'one black')} cell={(_, c) => cp('WB'[c])} />
    </>
  );
};

// ---------- forced ----------
const AMBER = '#f59f0a';
const MiniRow: React.FC<{ x: number; y: number; pat: string; start: number; s?: number; end?: number }> = ({ x, y, pat, start, s = 80, end }) => (
  <Grid g={{ x, y, s }} rows={1} cols={5} start={start} end={end} cell={(_, c) => cp(pat[c])} />
);
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const fix = wd(scene, 0, 'fixes'), bot = wd(scene, 0, 'bottom');
  const one = wd(scene, 1, 'one'), nb = wd(scene, 1, 'neighbor');
  const fl = wd(scene, 2, 'flip'), same = wd(scene, 2, 'same');
  const pin = wd(scene, 3, 'pins');
  const need = ['0', '1', '1', '1'];
  const fill = (c: number) => (c < 2 ? fl + c * 4 : pin + (c - 2) * 14);
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => {
        if (r === 0) return cp(P[0][c]);
        if (r === 1 && f >= fill(c)) return { ...cp(P[1][c]), ta: fill(c) };
        if (r === 1 && c === 0 && f >= one && f < L3) return { fill: UNP, bc: AMBER, bw: 8, t: '?', tc: AMBER, ta: one };
        return cpn();
      }} />
      <Say x={860} y={230} size={56} end={L3} parts={[['bottom pair = 2 − top pair', fix, C.ink]]} />
      {need.map((n, c) => <Chip key={c} x={gx(GA, c + 1)} y={gy(GA, 1) - 33} center start={bot + c * 8} end={L2} color={VIO} soft size={48}>{n}</Chip>)}
      {[0, 1, 2, 3].map((c) => <Arr key={c} x1={cx(GA, c) + 30} y1={cy(GA, 1)} x2={cx(GA, c + 1) - 30} y2={cy(GA, 1)} color={VIO} start={nb + c * 14} end={L3} />)}
      <Label x={860} y={330} start={wd(scene, 1, 'forced')} end={L3} size={56} weight={900} color={VIO}>forced!</Label>
      <Blk g={GA} r={0} c={0} start={same} end={L4} />
      {[0, 1].map((c) => <Arr key={c} x1={cx(GA, c)} y1={gy(GA, 1) - 28} x2={cx(GA, c)} y2={gy(GA, 1) + 34} color={VIO} start={fl + c * 4} end={L4} />)}
      {[2, 3, 4].map((c) => <Arr key={c} x1={cx(GA, c - 1) + 30} y1={cy(GA, 1)} x2={cx(GA, c) - 30} y2={cy(GA, 1)} color={VIO} start={pin + (c - 2) * 14 - 6} end={L4 + 160} />)}
      <Say x={860} y={240} size={56} parts={[['top row', wd(scene, 3, 'top'), C.ink]]} />
      <MiniRow x={860} y={310} pat={P[0]} start={wd(scene, 3, 'top')} />
      <SA x={1060} y={450} dir="d" color={VIO} start={wd(scene, 3, 'flipped', 0, -10)} len={70} />
      <MiniRow x={860} y={500} pat={P[1]} start={wd(scene, 3, 'every')} />
      <Label x={1290} y={510} start={wd(scene, 3, 'flipped')} size={56} weight={900} color={VIO}>top row flipped</Label>
    </>
  );
};

// ---------- alternate ----------
const Alternate: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const sw = wd(scene, 0, 'neighbors');
  const alt = wd(scene, 1, 'alternates');
  const one = wd(scene, 2, 'one and one');
  const same = wd(scene, 3, 'same'), flipped = wd(scene, 3, 'flipped'), two = wd(scene, 3, 'two');
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => (r === 0 ? cp(Q[0][c]) : cpn())} />
      {[0, 1, 2, 3].map((c) => (
        <div key={c}>
          <Band x={gx(GA, c)} y={gy(GA, 0)} w={2 * GA.s} h={GA.s} color={AMBER} start={sw + c * 10} end={sw + c * 10 + 12} bw={8} />
          <Fx x={gx(GA, c + 1)} y={122} center start={sw + c * 10 + 6} end={L3}><span style={{ fontSize: 64, fontWeight: 900, color: RED }}>≠</span></Fx>
        </div>
      ))}
      <Label x={gx(GA, 5) + 20} y={gy(GA, 0) + 28} start={alt} size={52} weight={900} color={GRN}>alternates</Label>
      {[0, 1, 2, 3].map((c) => <Chip key={c} x={gx(GA, c + 1)} y={118} center start={one + c * 8} color={VIO} soft size={48}>1</Chip>)}
      <Say x={860} y={420} size={52} end={L4} parts={[['each bottom pair: 1 black too', wd(scene, 2, 'next'), C.ink]]} />
      <Say x={860} y={320} size={52} parts={[['row 2 options', same - 8, MUT]]} end={INF} />
      <Label x={860} y={410} start={same} size={52} weight={800} color={VIO}>same</Label>
      <MiniRow x={1080} y={400} pat={Q[0]} start={same} />
      <Label x={860} y={510} start={flipped} size={52} weight={800} color={GRN}>flipped</Label>
      <MiniRow x={1080} y={500} pat={Q[1]} start={flipped} />
      <Chip x={1530} y={450} start={two} color={VIO} size={56}>2 choices</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = vEnd(scene, 4);
  const lbl = ['top', 'row 2', 'row 3', 'row 4'];
  const alt = wd(scene, 0, 'alternate');
  const thirty = wd(scene, 2, 'thirty');
  const flip = [wd(scene, 3, 'flipping'), wd(scene, 3, 'so'), wd(scene, 3, 'forced')];
  const pre = f < L3;
  return (
    <>
      <Grid g={GA} rows={4} cols={5} cell={(r, c) => {
        if (pre) return r === 0 ? cp(Q[0][c]) : cpn();
        if (r === 0) return cp(P[0][c]);
        if (r >= 1 && f >= flip[r - 1]) return { ...cp(P[r][c]), ta: flip[r - 1] };
        return cpn();
      }} />
      {/* L1-L2: two per row */}
      {[0, 1, 2, 3].map((r) => <Tag key={r} x={gx(GA, 5) + 18} y={gy(GA, r) + 29} end={L3} items={[[wd(scene, 1, 'two', r), '2', VIO]]} />)}
      {/* L3-L4: thirty, then one per row */}
      <Tag x={gx(GA, 5) + 18} y={gy(GA, 0) + 29} items={[[thirty, '30', GRN]]} />
      {[1, 2, 3].map((r) => <Tag key={r} x={gx(GA, 5) + 18} y={gy(GA, r) + 29} items={[[flip[r - 1] + 4, '1', GRN]]} />)}
      <Blk g={GA} r={0} c={0} start={wd(scene, 2, 'same-color')} end={L5} />
      {/* tree */}
      <Chip x={1370} y={180} center start={0} color={C.ink} size={52}>32 top rows</Chip>
      <Arr x1={1330} y1={262} x2={1170} y2={304} color={VIO} start={alt} />
      <Chip x={1100} y={300} center start={alt} color={VIO} size={52}>2 alternate</Chip>
      <Arr x1={1410} y1={262} x2={1570} y2={304} color={GRN} start={thirty} />
      <Chip x={1640} y={300} center start={thirty} color={GRN} size={52}>30 same pair</Chip>
      <Fx x={1640} y={380} center start={thirty + 10}><Tex tex="32 - 2 = 30" size={56} color={GRN} /></Fx>
      {/* working */}
      <Factors x={880} y={470} color={VIO} items={lbl.map((l, k) => ({ v: '2', label: l, t: wd(scene, 1, 'two', k) }))} res={{ v: '= 16', t: wd(scene, 1, 'sixteen') }} />
      <Factors x={880} y={650} color={GRN} items={[{ v: '30', label: 'top', t: thirty }, { v: '1', label: 'row 2', t: flip[0] }, { v: '1', label: 'row 3', t: flip[1] }, { v: '1', label: 'row 4', t: flip[2] }]} res={{ v: '= 30', t: wd(scene, 4, 'thirty') }} />
      <Say x={150} y={690} size={90} parts={[['16', wd(scene, 4, 'sixteen'), VIO], ['+ 30', wd(scene, 4, 'plus'), GRN], ['= 46', wd(scene, 4, 'forty-six'), OK]]} />
      <Ans x={1790} y={560} value="C: 46" start={end} size={190} />
      <Chime start={end} />
    </>
  );
};

// ---------- families ----------
const CARD_Y = 180, CARD_W = 480, CARD_H = 620;
const CARD_X = [860, 1400];
const MG = (k: number): Geo => ({ x: CARD_X[k] + 30, y: CARD_Y + 215, s: 70 }); // mini grids inside the cards
const Card: React.FC<{ k: number; start: number; color: string; dim?: number; undim?: number; title: string }> = ({ k, start, color, dim = INF, undim = INF, title }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.6 * ease(f, dim, 10) * (1 - ease(f, undim, 10)));
  return (
    <div style={{ position: 'absolute', left: CARD_X[k], top: CARD_Y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ padding: '14px 24px', fontSize: 48, fontWeight: 900, color, lineHeight: 1.15 }}>{title}</div>
    </div>
  );
};
const Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const flips = wd(scene, 0, 'flips');
  const col = wd(scene, 1, 'column'), row = wd(scene, 1, 'row', 0, 4);
  const rowsT = wd(scene, 2, 'rows'), colsT = wd(scene, 2, 'columns');
  const G0 = MG(0), G1 = MG(1);
  // L5: each row picks a start colour; L6: each column picks one
  const t5 = wd(scene, 4, 'four'), s16 = wd(scene, 4, 'sixteen');
  const t6 = wd(scene, 5, 'five'), s32 = wd(scene, 5, 'thirty-two');
  const fl = (t: number, k: number) => Math.floor(Math.max(0, f - t) / 8) + k;
  const qStart = [0, 1, 1, 0], pStart = [0, 0, 1, 0, 1];
  return (
    <>
      {/* the two cards sit behind the mini grids */}
      <Card k={0} start={rowsT} color={VIO} dim={L6} title="All rows alternate" />
      <Card k={1} start={colsT} color={GRN} dim={L5} undim={L6} title="All columns alternate" />
      {/* L1-L2: the 30 on the left */}
      <Grid g={GA} rows={4} cols={5} end={L3} cell={(r, c) => cp(P[r][c])} />
      {[0, 1, 2, 3, 4].map((c) => [1, 2, 3].map((r) => <SA key={`${c}${r}`} x={cx(GA, c)} y={gy(GA, r)} dir="d" color={GRN} start={flips + r * 10 + c * 2} end={L3} />))}
      <Label x={GA.x} y={665} start={wd(scene, 0, 'thirty')} end={L2} size={52} weight={900} color={GRN}>30 paintings</Label>
      <Label x={GA.x} y={665} w={600} start={col} end={L3} size={48} weight={900} color={GRN}>30 paintings: every COLUMN alternates</Label>
      {/* L2: Q on the right, rows alternate */}
      <Grid g={G0} rows={4} cols={5} start={wd(scene, 1, 'other')} cell={(r, c) => {
        if (f >= t5 && f < L6) {
          const s = f >= s16 ? qStart[r] : fl(t5 + r * 8, qStart[r]);
          const base = { ...cp(bw(s + c)) };
          return c === 0 ? { ...base, bc: AMBER, bw: 8 } : base;
        }
        return cp(Q[r][c]);
      }} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <SA key={`${r}${c}`} x={gx(G0, c + 1)} y={cy(G0, r)} dir="r" len={34} color={VIO} start={row + r * 8 + c * 2} end={L4} />))}
      <Label x={CARD_X[0]} y={CARD_Y + 505} w={600} start={wd(scene, 1, 'sixteen')} end={L3} size={48} weight={900} color={VIO}>16 paintings: every ROW alternates</Label>
      {/* L3: the two cards */}
      <Grid g={G1} rows={4} cols={5} start={colsT} cell={(r, c) => {
        if (f >= t6) {
          const s = f >= s32 ? pStart[c] : fl(t6 + c * 7, pStart[c]);
          const base = { ...cp(bw(s + r)) };
          return r === 0 ? { ...base, bc: AMBER, bw: 8 } : base;
        }
        return cp(P[r][c]);
      }} />
      {/* L4: one black from each row / each column */}
      <Blk g={G0} r={0} c={0} start={wd(scene, 3, 'both')} end={L5} />
      <Tag x={gx(G0, 5) + 14} y={cy(G0, 0) - 26} end={L5} items={[[wd(scene, 3, 'rows'), '1', VIO]]} />
      <Tag x={gx(G0, 5) + 14} y={cy(G0, 1) - 26} end={L5} items={[[wd(scene, 3, 'rows', 0, 8), '1', VIO]]} />
      <Blk g={G1} r={0} c={0} start={wd(scene, 3, 'both')} end={L5} />
      <Tag x={cx(G1, 0) - 30} y={G1.y - 72} end={L5} items={[[wd(scene, 3, 'columns'), '1', GRN]]} />
      <Tag x={cx(G1, 1) - 30} y={G1.y - 72} end={L5} items={[[wd(scene, 3, 'columns', 0, 8), '1', GRN]]} />
      {/* L5 / L6: the counts */}
      <Pow x={CARD_X[0] + 40} y={CARD_Y + 520} base="2" exp="4" t0={wd(scene, 4, 'two')} t1={wd(scene, 4, 'fourth')} size={80} color={VIO} />
      <Say x={CARD_X[0] + 190} y={CARD_Y + 528} size={80} parts={[['= 16', s16, VIO]]} />
      <Pow x={CARD_X[1] + 40} y={CARD_Y + 520} base="2" exp="5" t0={wd(scene, 5, 'two')} t1={wd(scene, 5, 'fifth')} size={80} color={GRN} />
      <Say x={CARD_X[1] + 190} y={CARD_Y + 528} size={80} parts={[['= 32', s32, GRN]]} />
    </>
  );
};

// ---------- overlap ----------
const Checker: React.FC<{ x: number; y: number; s: number; rows?: number; cols?: number; k: 0 | 1; start: number; from?: [number, number]; slide?: number; color?: string }> = ({ x, y, s, rows = 4, cols = 5, k, start, from, slide = 18, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = from ? ease(f, start, slide) : 1;
  const px = from ? from[0] + (x - from[0]) * p : x;
  const py = from ? from[1] + (y - from[1]) * p : y;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: cols * s, height: rows * s, opacity: ease(f, start, 6), outline: `3px solid ${color}` }}>
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (
        <div key={`${r}${c}`} style={{ position: 'absolute', left: c * s, top: r * s, width: s, height: s, boxSizing: 'border-box', background: (r + c + k) % 2 === 0 ? BLK : '#fff', border: `1px solid ${GL}` }} />
      )))}
    </div>
  );
};
const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 270, cy0 = 520, c1 = 865, c2 = 1135;
  const both = wd(scene, 0, 'both'), twice = wd(scene, 0, 'twice');
  const s16 = wd(scene, 1, 'sixteen'), s32 = wd(scene, 1, 'thirty-two'), minus = wd(scene, 1, 'minus'), s46 = wd(scene, 1, 'forty-six');
  const cs = 34;
  const lx = (c1 + c2) / 2 - (5 * cs) / 2;
  return (
    <>
      <Fx x={c1 - R} y={cy0 - R} start={0}>
        <svg width={c2 - c1 + 2 * R} height={2 * R} viewBox={`${c1 - R} ${cy0 - R} ${c2 - c1 + 2 * R} ${2 * R}`}>
          <circle cx={c1} cy={cy0} r={R} fill={VF} stroke={VIO} strokeWidth={8} />
          <circle cx={c2} cy={cy0} r={R} fill={GF} stroke={GRN} strokeWidth={8} />
        </svg>
      </Fx>
      <Label x={c1 - 150} y={cy0 - 70} center start={wd(scene, 0, 'families')} size={52} weight={900} color={VIO}>rows</Label>
      <Label x={c2 + 150} y={cy0 - 70} center start={wd(scene, 0, 'families')} size={52} weight={900} color={GRN}>columns</Label>
      <Say x={c1 - 150} y={cy0 + 10} center size={80} parts={[['16', s16, VIO]]} />
      <Say x={c2 + 150} y={cy0 + 10} center size={80} parts={[['32', s32, GRN]]} />
      <Checker x={lx} y={cy0 - 160} s={cs} k={0} start={both} from={[1480, 220]} />
      <Checker x={lx} y={cy0 + 18} s={cs} k={1} start={both + 6} from={[1480, 560]} />
      <Chip x={1440} y={cy0 - 40} start={twice} color={RED} size={52}>counted twice</Chip>
      <Say x={(c1 + c2) / 2} y={120} center size={84} parts={[['16', s16, VIO], ['+ 32', s32, GRN], ['− 2', minus, RED], ['= 46', s46, OK]]} />
      <Label x={70} y={330} w={500} start={wd(scene, 2, 'spot')} size={56} weight={900} color={C.ink}>Spot the 2 families → 3 quick numbers</Label>
      {f >= wd(scene, 2, 'three') && (
        <>
          <Say x={70} y={560} size={72} parts={[['16', wd(scene, 2, 'three'), VIO], ['· 32', wd(scene, 2, 'three', 0, 6), GRN], ['· 2', wd(scene, 2, 'three', 0, 12), RED]]} />
        </>
      )}
    </>
  );
};

// ---------- traps ----------
const CW = 910, CH = 332;
const TrapCard: React.FC<{ x: number; y: number; start: number; dim?: number; children: React.ReactNode }> = ({ x, y, start, dim = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.5 * ease(f, dim, 14));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {children}
    </div>
  );
};
const ChoiceTag: React.FC<{ text: string; start: number }> = ({ text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 18, top: 10, width: 200, height: 64, boxSizing: 'border-box', borderRadius: 999, border: `5px solid ${RED}`, color: RED, background: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '54px', textAlign: 'center', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{text}</div>
  );
};
/** Inline "base^exp" piece, optionally crossed out and with a small label below. */
const PowI: React.FC<{ base: string; exp: string; size: number; color?: string; t: number; strike?: number; label?: string }> = ({ base, exp, size, color = C.ink, t, strike = INF, label }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f, t, 8) }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', fontWeight: 900, color, lineHeight: 1.1, fontSize: size }}>
        <span>{base}</span><span style={{ fontSize: Math.max(48, size * 0.62), marginTop: -size * 0.2 }}>{exp}</span>
        {f >= strike && <div style={{ position: 'absolute', left: -6, top: size * 0.5, width: `${ease(f, strike, 10) * 110}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
      </div>
      {label && <div style={{ fontSize: 48, fontWeight: 800, color: MUT, lineHeight: 1.1 }}>{label}</div>}
    </div>
  );
};
const Txt: React.FC<{ t: number; size: number; color?: string; children: React.ReactNode }> = ({ t, size, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  return <div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.1, opacity: ease(f, t, 8), whiteSpace: 'nowrap', paddingTop: 4 }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const sD = wd(scene, 0, 'choice d', 0, -6), sB = at(scene, 1) + 2, sA = at(scene, 2) + 2, sE = at(scene, 3) + 2;
  const e5 = wd(scene, 4, 'four');
  return (
    <>
      {/* D 48 */}
      <TrapCard x={50} y={138} start={sD} dim={sA}>
        <ChoiceTag text="D 48" start={wd(scene, 0, 'forty-eight')} />
        <Say x={246} y={12} size={56} parts={[['16', wd(scene, 0, 'sixteen'), VIO], ['+ 32', wd(scene, 0, 'thirty-two'), GRN], ['= 48', wd(scene, 0, 'thirty-two', 0, 14), RED]]} />
        <Say x={30} y={100} size={48} parts={[['checkerboards counted twice', wd(scene, 0, 'counts'), RED]]} />
        <Checker x={60} y={170} s={30} k={0} start={wd(scene, 0, 'checkerboards')} color={RED} />
        <Checker x={260} y={170} s={30} k={1} start={wd(scene, 0, 'checkerboards', 0, 6)} color={RED} />
        <Say x={450} y={190} size={48} parts={[['in both families', wd(scene, 0, 'twice'), MUT]]} />
      </TrapCard>
      {/* B 44 */}
      <TrapCard x={970} y={138} start={sB} dim={sE}>
        <ChoiceTag text="B 44" start={wd(scene, 1, 'forty-four')} />
        <Say x={246} y={12} size={56} parts={[['16 + 32', wd(scene, 1, 'what'), C.ink], ['− 2', wd(scene, 1, 'away'), C.ink], ['− 2', wd(scene, 1, 'twice'), RED], ['= 44', wd(scene, 1, 'twice', 0, 14), RED]]} />
        <Say x={30} y={100} size={48} parts={[['took the checkerboards away twice', wd(scene, 1, 'away'), RED]]} />
        <Say x={30} y={190} size={48} parts={[['once is enough: − 2 only once', wd(scene, 1, 'once'), GRN]]} />
      </TrapCard>
      {/* A 30 */}
      <TrapCard x={50} y={478} start={sA} dim={sE}>
        <ChoiceTag text="A 30" start={wd(scene, 2, 'thirty')} />
        <Say x={246} y={12} size={56} parts={[['30', wd(scene, 2, 'forced'), RED], ['only the forced ones', wd(scene, 2, 'only'), C.ink]]} />
        <Grid g={{ x: 40, y: 135, s: 34 }} rows={4} cols={5} start={wd(scene, 2, 'misses')} cell={(r, c) => cp(Q[r][c])} />
        <Say x={240} y={150} size={48} parts={[['misses the 16', wd(scene, 2, 'misses'), RED]]} />
        <Say x={240} y={215} size={48} parts={[['where every row alternates', wd(scene, 2, 'every'), C.ink]]} />
      </TrapCard>
      {/* E 62 */}
      <TrapCard x={970} y={478} start={sE}>
        <ChoiceTag text="E 62" start={wd(scene, 3, 'sixty-two')} />
        <div style={{ position: 'absolute', left: 246, top: 4, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <PowI base="2" exp="5" size={60} t={wd(scene, 3, 'using')} strike={e5} label="rows" />
          <Txt t={wd(scene, 3, 'using', 0, 4)} size={60}>+</Txt>
          <PowI base="2" exp="5" size={60} t={wd(scene, 3, 'using', 0, 8)} label="columns" />
          <Txt t={wd(scene, 3, 'using', 0, 12)} size={60}>− 2 = 62</Txt>
        </div>
        <div style={{ position: 'absolute', left: 30, top: 160, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <PowI base="2" exp="4" size={68} color={VIO} t={e5} />
          <Txt t={wd(scene, 4, 'sixteen')} size={68} color={VIO}>= 16</Txt>
        </div>
        <Say x={30} y={262} size={48} parts={[['4 rows, not 5', wd(scene, 4, 'not'), RED]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const GV: Geo = { x: 250, y: 230, s: 100 }; // 5 rows x 3 columns
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Grid g={GV} rows={5} cols={3} cell={cq} />
    <Label x={GV.x - 30} y={cy(GV, 2) - 30} start={wd(scene, 0, 'five')} size={52} weight={900} color={VIO}>
      <span style={{ display: 'inline-block', transform: 'translateX(-100%)' }}>5 rows</span>
    </Label>
    <Label x={GV.x + 150} y={GV.y - 78} center start={wd(scene, 0, 'three')} size={52} weight={900} color={VIO}>3 columns</Label>
    <Blk g={GV} r={0} c={0} start={wd(scene, 0, 'same')} />
    <Label x={760} y={260} w={1000} start={wd(scene, 0, 'same')} size={56} weight={900} color={GRN}>Same rule: every 2×2 block has exactly 2 black</Label>
    <Chip x={760} y={440} start={wd(scene, 0, 'how')} color={GRN} size={64}>How many paintings?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Grid g={{ x: 250, y: 230, s: 100 }} rows={5} cols={3} cell={cq} />
    <Label x={220} y={cy(GV, 2) - 30} start={0} size={52} weight={900} color={VIO}>
      <span style={{ display: 'inline-block', transform: 'translateX(-100%)' }}>5 rows</span>
    </Label>
    <Label x={400} y={GV.y - 78} center start={0} size={52} weight={900} color={VIO}>3 columns</Label>
    <Label x={760} y={290} w={620} start={0} size={52} weight={900} color={GRN}>every 2×2 block has exactly 2 black</Label>
    <Chip x={760} y={440} start={0} color={GRN} size={64}>How many paintings?</Chip>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const GW: Geo = { x: 200, y: 200, s: 100 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = vEnd(scene, 2);
  const rowS = [0, 1, 1, 0, 0], colS = [0, 0, 1];
  const t1 = wd(scene, 0, 'five'), t2 = wd(scene, 1, 'three'), ck = wd(scene, 2, 'checkerboards');
  const fl = (t: number, k: number) => Math.floor(Math.max(0, f - t) / 8) + k;
  const s32 = wd(scene, 2, 'thirty-two'), plus = wd(scene, 2, 'plus'), minus = wd(scene, 2, 'minus'), s38 = wd(scene, 2, 'thirty-eight');
  return (
    <>
      <Grid g={GW} rows={5} cols={3} cell={(r, c) => {
        if (f >= L3) return cp(bw(r + c + (f >= ck + 20 ? 1 : 0)));
        if (f >= L2) {
          const s = f >= wd(scene, 1, 'eight') ? colS[c] : fl(t2 + c * 7, colS[c]);
          return f >= t2 ? { ...cp(bw(s + r)), ...(r === 0 ? { bc: AMBER, bw: 8 } : {}) } : cpn();
        }
        if (f >= t1) {
          const s = f >= wd(scene, 0, 'thirty-two') ? rowS[r] : fl(t1 + r * 7, rowS[r]);
          return { ...cp(bw(s + c)), ...(c === 0 ? { bc: AMBER, bw: 8 } : {}) };
        }
        return cpn();
      }} />
      <Label x={860} y={190} start={wd(scene, 0, 'rows')} size={56} weight={900} color={VIO}>Rows alternate</Label>
      <Pow x={860} y={260} base="2" exp="5" t0={wd(scene, 0, 'two')} t1={wd(scene, 0, 'fifth')} size={110} color={VIO} />
      <Say x={1060} y={280} size={110} parts={[['= 32', wd(scene, 0, 'thirty-two'), VIO]]} />
      <Label x={860} y={430} start={wd(scene, 1, 'columns')} size={56} weight={900} color={GRN}>Columns alternate</Label>
      <Pow x={860} y={500} base="2" exp="3" t0={wd(scene, 1, 'two')} t1={wd(scene, 1, 'cubed')} size={110} color={GRN} />
      <Say x={1060} y={520} size={110} parts={[['= 8', wd(scene, 1, 'eight'), GRN]]} />
      <Say x={860} y={690} size={96} parts={[['32', s32, VIO], ['+ 8', plus, GRN], ['− 2', minus, RED], ['= 38', s38, OK]]} />
      <Checker x={1620} y={620} s={34} rows={5} cols={3} k={0} start={ck} color={RED} />
      <Checker x={1760} y={620} s={34} rows={5} cols={3} k={1} start={ck + 6} color={RED} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const RGq: Geo = { x: 330, y: 280, s: 80 }, RGp: Geo = { x: 1190, y: 280, s: 80 };
  return (
    <>
      <Label x={960} y={170} center start={0} size={60} weight={900}>Every row alternates, or every column does</Label>
      <Grid g={RGq} rows={4} cols={5} start={wd(scene, 0, 'every')} cell={(r, c) => cp(Q[r][c])} />
      <Label x={880} y={410} start={wd(scene, 0, 'or')} size={72} weight={900} color={MUT}>or</Label>
      <Grid g={RGp} rows={4} cols={5} start={wd(scene, 0, 'every', 0, 14)} cell={(r, c) => cp(P[r][c])} />
      <Label x={RGq.x + 200} y={620} center start={wd(scene, 0, 'row')} size={48} weight={900} color={VIO}>rows alternate</Label>
      <Label x={RGp.x + 200} y={620} center start={wd(scene, 0, 'column')} size={48} weight={900} color={GRN}>columns alternate</Label>
      <Label x={960} y={690} center start={wd(scene, 1, 'count')} end={at(scene, 2)} size={52} weight={900}>Count both families, subtract the overlap</Label>
      <Fx x={960} y={750} center start={wd(scene, 1, 'subtract')} end={at(scene, 2)}><Tex tex="16 + 32 - 2" size={72} /></Fx>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'top-row': TopRow,
  'block-rule': BlockRule,
  forced: Forced,
  alternate: Alternate,
  'sol1-count': SolCount,
  families: Families,
  overlap: Overlap,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 4x5 painting with one 2x2 block outlined. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 120;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: RED }}>48</span>?</span>]}>
      <div style={{ position: 'relative', width: 5 * s + 20, height: 4 * s + 20 }}>
        <div style={{ position: 'absolute', left: 10, top: 10, width: 5 * s, height: 4 * s }}>
          {P.map((row, r) => row.split('').map((ch, c) => (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: c * s, top: r * s, width: s, height: s, boxSizing: 'border-box', padding: 4 }}>
              <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 14, background: ch === 'B' ? BLK : '#fff', border: `5px solid ${ch === 'B' ? BLK : GL}` }} />
            </div>
          )))}
          <div style={{ position: 'absolute', left: 2 * s - 6, top: 0 - 6, width: 2 * s + 12, height: 2 * s + 12, boxSizing: 'border-box', border: `10px solid ${GRN}`, borderRadius: 24, background: GF }} />
          <div style={{ position: 'absolute', left: 3 * s - 44, top: 2 * s - 44, width: 88, height: 88, borderRadius: '50%', background: GRN, border: '6px solid #fff', color: '#fff', fontSize: 64, fontWeight: 900, lineHeight: '76px', textAlign: 'center' }}>2</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
