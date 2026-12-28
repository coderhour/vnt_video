import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-checker-blocks-3-by-3';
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
const AMBER = '#f59f0a';
const AMBERT = '#b86e00'; // amber dark enough for text
const BLK = '#333333';
const GL = '#9aa0a6';
const UNP = '#eef0f2';

// ---------- word timing (words.json): "same-color" and "sixty-four" are one word each ----------
const WT = WORDS as unknown as Record<string, [string, number][]>;
const SEG = WORDS as unknown as Record<string, [number, number][]>;
/** Scene-relative frame of a spoken word/phrase of line i (nth match, plus an offset). */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WT[`${s.id}:${i}`];
  const want = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + want.length <= ws.length; k++) {
    if (want.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame where the voice of line i has finished (answer chimes go here). */
const vEnd = (s: Scene, i: number) => s.lines[i].from + SEG[`${s.id}:${i}:segs`].slice(-1)[0][1];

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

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
const P = ['BBW', 'WWB', 'BBW']; // every column alternates, not a checkerboard
const Q = ['BWB', 'BWB', 'WBW']; // every row alternates, not a checkerboard
const cp = (ch: string, ta?: number): Cs => (ch === 'B' ? { fill: BLK, bc: BLK } : ch === 'W' ? { fill: '#fff', bc: GL } : { fill: UNP, bc: '#d5d9de', t: '?', tc: FAINT, ta: ta ?? 0 });
const cq = (): Cs => cp('?', -30); // already there at frame 0

const GA: Geo = { x: 170, y: 225, s: 160 };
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

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode, nw = false) => (on >= INF ? <span style={{ whiteSpace: nw ? 'nowrap' : undefined }}>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; fs?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, fs = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      Each square of a {mk(m1, '3-by-3 grid')} is {mk(m2, 'colored black or white')}. Every {mk(m3, '2-by-2 block', true)} of four squares inside the grid must have {mk(m3, 'exactly 2 black squares')}. {mk(m4, 'How many different colorings are possible?')}
    </div>
  );
};
const CHOICES = ['8', '12', '14', '16', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[] }> = ({ x, y, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 54, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

/** Empty "?" box that turns into the answer at `t`. */
const Box: React.FC<{ x: number; y: number; start: number; t: number; value: string; size?: number }> = ({ x, y, start, t, value, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size * 1.7, height: size * 1.3, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : FAINT}`, background: on ? OK : '#fff', color: on ? '#fff' : FAINT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, lineHeight: 1, opacity: ease(f, start, 8), transform: `scale(${on ? pop(f, t) : 1})` }}>{on ? value : '?'}</div>
  );
};

/** One or more rows of a pattern, drawn as a small grid. */
const Rows: React.FC<{ x: number; y: number; pat: string[]; start: number; end?: number; s?: number }> = ({ x, y, pat, start, end, s = 90 }) => (
  <Grid g={{ x, y, s }} rows={pat.length} cols={pat[0].length} start={start} end={end} cell={(r, c) => cp(pat[r][c])} />
);

const BLOCKS: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const four = wd(scene, 0, 'four');
  return (
    <>
      <Grid g={GA} rows={3} cols={3} cell={cq} />
      <Rows x={820} y={230} pat={['B']} s={120} start={0} />
      <Label x={960} y={246} start={wd(scene, 0, 'or')} size={72} weight={900} color={MUT}>or</Label>
      <Rows x={1060} y={230} pat={['W']} s={120} start={wd(scene, 0, 'white')} />
      <Label x={1200} y={246} start={wd(scene, 0, 'white')} size={72} weight={900}>?</Label>
      {BLOCKS.map(([r, c], k) => <Blk key={k} g={GA} r={r} c={c} start={four + k * 22} end={k < 3 ? four + (k + 1) * 22 + 4 : INF} tint={GF} bw={10} />)}
      <Label x={820} y={430} start={four} size={72} weight={900} color={GRN}>4 little blocks</Label>
      <Label x={820} y={540} start={wd(scene, 0, 'same')} size={64} weight={900}>all want the same thing</Label>
    </>
  );
};

// ---------- question ----------
const GQ: Geo = { x: 100, y: 270, s: 130 };
const QX = 720;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 14);
  const g: Geo = { x: GA.x + (GQ.x - GA.x) * k, y: GA.y + (GQ.y - GA.y) * k, s: GA.s + (GQ.s - GA.s) * k };
  const row = wd(scene, 1, 'three'), col = wd(scene, 1, 'three', 1);
  const ev = wd(scene, 2, 'every');
  return (
    <>
      <Grid g={g} rows={3} cols={3} cell={cq} />
      <VBracket x={gx(GQ, 3) + 26} y1={GQ.y + 8} y2={gy(GQ, 3) - 8} start={row} />
      <Label x={gx(GQ, 3) + 44} y={cy(GQ, 1) - 32} start={row} weight={900} color={VIO}>3 rows</Label>
      <Bracket x1={GQ.x + 8} x2={gx(GQ, 3) - 8} y={GQ.y - 26} start={col} />
      <Label x={cx(GQ, 1)} y={GQ.y - 100} center start={col} weight={900} color={VIO}>3 columns</Label>
      <Blk g={GQ} r={0} c={0} start={ev} bw={10} tint={GF} />
      <Chip x={cx(GQ, 1)} y={700} center start={wd(scene, 2, 'exactly')} color={GRN} size={56}>2 black</Chip>
      <QCard x={QX} y={140} w={1150} m1={row} m2={wd(scene, 1, 'colored')} m3={wd(scene, 2, 'exactly')} m4={wd(scene, 3, 'how')} />
      <ChoiceRow x={QX} y={580} pulses={['eight', 'twelve', 'fourteen', 'sixteen', 'eighteen'].map((w) => wd(scene, 3, w))} />
    </>
  );
};

// ---------- asked ----------
/** The block painted on the big grid, rest blank: shows what "turned" means without giving away a full coloring. */
const Sample: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Grid g={{ x, y, s: 48 }} rows={3} cols={3} start={start} cell={(r, c) => (r < 2 && c < 2 ? cp('BW'[r]) : { fill: UNP, bc: '#d5d9de' })} />
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const s0 = wd(scene, 0, 'block'), s4 = wd(scene, 0, 'four', 1), ov = wd(scene, 0, 'overlap');
  const t = (k: number) => Math.round(s0 + ((s4 - s0) * k) / 3);
  const kc = BLOCKS.filter((_, k) => f >= t(k)).length;
  const b = wd(scene, 1, 'two'), w = wd(scene, 1, 'two', 1);
  const whole = wd(scene, 1, 'whole'), turned = wd(scene, 1, 'turned');
  return (
    <>
      <Grid g={GQ} rows={3} cols={3} cell={(r, c) => {
        if (r === 0 && c < 2 && f >= b) return cp('B');
        if (r === 1 && c < 2 && f >= w) return cp('W');
        if (r === 1 && c === 1 && f >= ov && f < L2) return { ...cq(), fill: '#fde7bf', bc: AMBER, bw: 8, tc: AMBER };
        return cq();
      }} />
      {BLOCKS.map(([r, c], k) => <Blk key={k} g={GQ} r={r} c={c} start={t(k)} end={k < 3 ? t(k + 1) + 4 : L2} tint={GF} bw={10} />)}
      <Blk g={GQ} r={0} c={0} start={L2} bw={10} />
      <QCard x={QX} y={140} w={1150} />
      <ChoiceRow x={QX} y={580} />
      {kc > 0 && <Label x={QX} y={710} start={s0} end={L2} size={72} weight={900} color={GRN}>2×2 blocks: {kc}</Label>}
      <Label x={QX + 520} y={724} start={ov} end={L2} weight={900} color={AMBERT}>center: in all 4</Label>
      <Chip x={cx(GQ, 1)} y={700} center start={b} color={GRN} size={50}>2 black, 2 white</Chip>
      <Sample x={QX + 40} y={688} start={whole} />
      {f >= turned && (
        <div style={{ position: 'absolute', left: QX + 280, top: 688, width: 144, height: 144, transform: `rotate(${90 * ease(f, turned, 26)}deg)` }}>
          <Sample x={0} y={0} start={turned} />
        </div>
      )}
      <Label x={QX + 480} y={696} w={620} start={turned} weight={900} color={VIO}>a turned one counts separately</Label>
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Grid g={{ x: 70, y: 270, s: 130 }} rows={3} cols={3} cell={cq} />
    <QCard x={510} y={140} w={900} />
    <ChoiceRow x={510} y={720} />
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the top row ----------
const SAME = ['BBB', 'BBW', 'BWW', 'WBB', 'WWB', 'WWW']; // top rows with a same-color pair
const ALT = ['BWB', 'WBW'];
const TOPS = [...SAME, ...ALT];
const TopRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wd(scene, 1, 'three'), eight = wd(scene, 1, 'eight');
  const t = (k: number) => Math.round(three + ((eight - three) * k) / 7);
  const n = TOPS.filter((_, k) => f >= t(k)).length;
  return (
    <>
      <Grid g={GA} rows={3} cols={3} cell={(r, c) => (r === 0 && n > 0 ? cp(TOPS[n - 1][c]) : cq())} />
      <Band x={GA.x} y={GA.y} w={3 * GA.s} h={GA.s} color={GRN} start={wd(scene, 0, 'top')} bw={10} />
      <Label x={820} y={270} start={wd(scene, 0, 'one')} end={at(scene, 1)} size={64} weight={900} color={GRN}>one row at a time</Label>
      {TOPS.map((p, k) => <Rows key={p} x={820 + Math.floor(k / 4) * 340} y={210 + (k % 4) * 100} pat={[p]} s={84} start={t(k)} />)}
      <Say x={820} y={670} size={110} parts={[['2', wd(scene, 1, 'two')], ['× 2', wd(scene, 1, 'two', 1)], ['× 2', wd(scene, 1, 'two', 2)], ['= 8', eight, GRN]]} />
      <Label x={1480} y={350} w={380} start={wd(scene, 1, 'each')} size={56} weight={900} color={MUT}>each square: black or white</Label>
    </>
  );
};

// ---------- block rule ----------
const Mini: React.FC<{ x: number; y: number; top: string; bot?: string; botAt: number; start: number; s: number }> = ({ x, y, top, bot, botAt, start, s }) => {
  const f = useCurrentFrame();
  return (
    <Grid g={{ x, y, s }} rows={2} cols={2} start={start} cell={(r, c) => (r === 0 ? cp(top[c]) : bot && f >= botAt ? cp(bot[c]) : cq())} />
  );
};
const BlockRule: SceneComponent = ({ scene }) => {
  const mx = [800, 1160, 1520], my = 220, s = 120, sy = 490;
  const one = wd(scene, 3, 'one');
  return (
    <>
      <Grid g={GA} rows={3} cols={3} cell={(r, c) => (r === 0 ? cp(P[0][c]) : cq())} />
      <Blk g={GA} r={0} c={0} start={wd(scene, 0, 'block')} bw={10} />
      <Band x={GA.x + 12} y={GA.y + 12} w={2 * GA.s - 24} h={GA.s - 24} color={AMBER} start={wd(scene, 0, 'top')} bw={10} />
      <Label x={800} y={275} start={wd(scene, 0, 'top')} end={at(scene, 1)} size={60} weight={900} color={AMBERT}>top pair: painted</Label>
      <Label x={800} y={435} start={wd(scene, 0, 'painted')} end={at(scene, 1)} size={60} weight={900} color={GRN}>bottom pair: ?</Label>
      <Mini x={mx[0]} y={my} s={s} top="BB" bot="WW" botAt={wd(scene, 1, 'white')} start={at(scene, 1)} />
      <Mini x={mx[1]} y={my} s={s} top="WW" bot="BB" botAt={wd(scene, 2, 'black')} start={at(scene, 2)} />
      <Mini x={mx[2]} y={my} s={s} top="BW" botAt={INF} start={one} />
      <Say x={mx[0] + s} y={sy} center size={64} parts={[['2', wd(scene, 1, 'two', 1)], ['+ 0', wd(scene, 1, 'zero')], ['= 2', wd(scene, 1, 'makes'), GRN]]} />
      <Say x={mx[1] + s} y={sy} center size={64} parts={[['0', wd(scene, 2, 'must')], ['+ 2', wd(scene, 2, 'black')], ['= 2', wd(scene, 2, 'black', 0, 10), GRN]]} />
      <Say x={mx[2] + s} y={sy} center size={64} parts={[['1', wd(scene, 3, 'exactly')], ['+ 1', wd(scene, 3, 'exactly', 0, 8)], ['= 2', wd(scene, 3, 'too'), GRN]]} />
      <Label x={mx[2] + s} y={590} center start={wd(scene, 3, 'pair')} weight={900} color={VIO}>bottom pair:</Label>
      <Rows x={mx[2] - 50} y={670} pat={['BW']} s={70} start={wd(scene, 3, 'exactly')} />
      <Label x={mx[2] + s} y={674} center start={wd(scene, 3, 'exactly')} color={MUT}>or</Label>
      <Rows x={mx[2] + 150} y={670} pat={['WB']} s={70} start={wd(scene, 3, 'exactly')} />
    </>
  );
};

// ---------- forced ----------
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const top = [wd(scene, 0, 'black'), wd(scene, 0, 'black', 1), wd(scene, 0, 'white')];
  const wh = wd(scene, 1, 'white'), oth = wd(scene, 1, 'other'), bl = wd(scene, 1, 'black');
  const mid = [wh, wh + 6, bl];
  const bot = wd(scene, 3, 'forced');
  const works = wd(scene, 2, 'works'), fl = wd(scene, 2, 'flipped');
  const ex: [string, string][] = [['BBW', 'WWB'], ['BWW', 'WBB'], ['BBB', 'WWW']];
  return (
    <>
      <Grid g={GA} rows={3} cols={3} cell={(r, c) => {
        const t = r === 0 ? top[c] : r === 1 ? mid[c] : bot + c * 5;
        return f >= t ? cp(P[r][c]) : cq();
      }} />
      <Band x={GA.x + 12} y={GA.y + 12} w={2 * GA.s - 24} h={GA.s - 24} color={AMBER} start={top[1] + 8} end={L3} bw={10} />
      <Blk g={GA} r={0} c={0} start={wd(scene, 1, 'under')} end={oth} bw={10} />
      <Blk g={GA} r={0} c={1} start={oth} end={L3} bw={10} />
      {[0, 1].map((c) => <SA key={c} x={cx(GA, c)} y={gy(GA, 1)} dir="d" len={56} color={VIO} start={wh - 8 + c * 6} end={L4} />)}
      <SA x={gx(GA, 2)} y={cy(GA, 1)} dir="r" len={56} color={VIO} start={bl - 8} end={L4} />
      {[0, 1, 2].map((c) => <SA key={c} x={cx(GA, c)} y={gy(GA, 2)} dir="d" len={56} color={VIO} start={bot - 6 + c * 5} />)}
      <Label x={800} y={gy(GA, 0) + 48} start={top[1] + 8} end={L3} size={56} weight={900} color={AMBERT}>same-color pair</Label>
      <Label x={800} y={gy(GA, 1) + 10} start={wd(scene, 1, 'under')} end={L3} size={56} weight={900} color={VIO}>2 black on top → 0 below</Label>
      <Label x={800} y={gy(GA, 1) + 90} start={oth} end={L3} size={56} weight={900} color={GRN}>other block: 1 black so far → 1 more</Label>
      {ex.map((p, k) => <Rows key={k} x={800 + k * 350} y={330} pat={p} s={96} start={works + k * 14} />)}
      <Label x={800} y={220} start={fl} size={64} weight={900} color={VIO}>next row = top row flipped</Label>
      <Label x={800} y={gy(GA, 2) + 10} start={wd(scene, 3, 'flipped')} size={56} weight={900}>flipped row: still a same-color pair</Label>
      <Chip x={800} y={gy(GA, 2) + 100} start={bot} color={VIO} size={56}>bottom row: forced</Chip>
    </>
  );
};

// ---------- alternate ----------
const Alternate: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const nb = wd(scene, 0, 'neighbors'), alt = wd(scene, 0, 'alternates');
  const top = [wd(scene, 0, 'black'), wd(scene, 0, 'white'), wd(scene, 0, 'black', 1)];
  const one = wd(scene, 1, 'one'), next = wd(scene, 1, 'next');
  const b = wd(scene, 2, 'black'), w = wd(scene, 2, 'white');
  return (
    <>
      <Grid g={GA} rows={3} cols={3} cell={(r, c) => {
        if (r === 0 && f >= top[c]) return cp(ALT[0][c]);
        if (r === 1 && f >= b) return cp(ALT[f >= w ? 1 : 0][c]);
        return cq();
      }} />
      {[0, 1].map((c) => <Band key={c} x={gx(GA, c) + 12} y={GA.y + 12} w={2 * GA.s - 24} h={GA.s - 24} color={AMBER} start={nb + c * 24} end={nb + c * 24 + 26} bw={10} />)}
      {[0, 1].map((c) => <Fx key={c} x={gx(GA, c + 1)} y={GA.y - 100} center start={top[c + 1] + 4} end={one + c * 24}><Tex tex="\boldsymbol{\neq}" size={56} color={RED} /></Fx>)}
      <Label x={800} y={gy(GA, 0) + 40} start={alt} size={64} weight={900} color={VIO}>top row alternates</Label>
      {[0, 1].map((c) => <Blk key={c} g={GA} r={0} c={c} start={one + c * 24} end={c ? L3 : one + 26} bw={10} />)}
      {[0, 1].map((c) => <Chip key={c} x={gx(GA, c + 1)} y={GA.y - 88} center start={one + c * 24} color={VIO} soft size={48}>1</Chip>)}
      <Label x={800} y={gy(GA, 1) + 40} start={next} size={64} weight={900} color={VIO}>next row alternates too</Label>
      <Label x={800} y={gy(GA, 2) + 40} start={one} end={L3} size={56} weight={900}>each top pair: 1 black, 1 white</Label>
      <Rows x={800} y={530} pat={[ALT[0]]} s={110} start={b} />
      <Rows x={800} y={670} pat={[ALT[1]]} s={110} start={w} />
      <Label x={1170} y={552} start={wd(scene, 2, 'same')} size={60} weight={900}>same row</Label>
      <Label x={1170} y={692} start={wd(scene, 2, 'flipped')} size={60} weight={900}>flipped row</Label>
      <Chip x={1540} y={612} start={wd(scene, 2, 'two')} color={VIO} size={60}>2 choices</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const two = wd(scene, 0, 'two'), lower = wd(scene, 0, 'lower');
  const m = [1, 2, 3].map((k) => wd(scene, 0, 'two', k + 1)); // two top rows, two choices, then two × two × two
  const six = wd(scene, 1, 'six'), fo = wd(scene, 1, 'forced'), more = wd(scene, 1, 'six', 1);
  const ans = wd(scene, 3, 'fourteen'), end = vEnd(scene, 3);
  return (
    <>
      <Grid g={GA} rows={3} cols={3} cell={(r, c) => {
        if (f < L2) return r === 0 ? (f >= two ? cp(ALT[0][c]) : cq()) : f >= lower ? cp(ALT[(Math.floor((Math.min(f, m[2]) - lower) / 16) + (r === 2 ? Math.floor((Math.min(f, m[2]) - lower) / 32) : 0)) % 2][c]) : cq();
        if (r === 0) return f >= six ? cp(P[0][c]) : cq();
        return f >= fo + (r - 1) * 8 ? cp(P[r][c]) : cq();
      }} />
      {[0, 1].map((r) => <SA key={r} x={cx(GA, 1)} y={gy(GA, r + 1)} dir="d" len={56} color={VIO} start={fo + r * 8} />)}
      <Chip x={1310} y={135} center start={0} color={C.ink} size={52}>8 top rows</Chip>
      <Arr x1={1240} y1={216} x2={1110} y2={256} color={VIO} start={two} />
      <Chip x={1010} y={262} center start={two} color={VIO} size={52}>2 alternate</Chip>
      {ALT.map((p, k) => <Rows key={p} x={938} y={362 + k * 72} pat={[p]} s={48} start={two + 6 + k * 6} />)}
      <Arr x1={1380} y1={216} x2={1510} y2={256} color={GRN} start={six} />
      <Chip x={1600} y={262} center start={six} color={GRN} size={52}>6 have a pair</Chip>
      {SAME.map((p, k) => <Rows key={p} x={1430 + (k % 2) * 196} y={358 + Math.floor(k / 2) * 66} pat={[p]} s={48} start={six + 6 + k * 4} />)}
      {['top', 'row 2', 'row 3'].map((l, k) => <Label key={l} x={795 + k * 155} y={645} center start={m[k]} size={48} color={MUT}>{l}</Label>)}
      {[0, 1, 2].map((k) => <Label key={k} x={795 + k * 155} y={550} center start={m[k]} size={80} weight={900} color={VIO}>2</Label>)}
      {[1, 2].map((k) => <Label key={k} x={718 + k * 155} y={556} center start={m[k]} size={68} weight={900} color={MUT}>×</Label>)}
      <Label x={1175} y={550} start={wd(scene, 0, 'eight')} size={80} weight={900} color={VIO}>= 8</Label>
      <Say x={1420} y={550} size={80} color={GRN} parts={[['6', six + 6], ['× 1', fo], ['= 6', more]]} />
      <Label x={1420} y={645} start={fo} size={48} color={MUT}>1 way each</Label>
      <Say x={820} y={733} size={96} parts={[['8', L3 + 2, VIO], ['+ 6', wd(scene, 2, 'six'), GRN], ['=', wd(scene, 2, 'makes')]]} />
      <Box x={1150} y={725} start={wd(scene, 2, 'makes')} t={ans} value="14" />
      <Chip x={1370} y={740} start={wd(scene, 3, 'choice')} color={OK} size={64}>Choice C</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- families ----------
const CARD_X = [170, 1010], CARD_W = 740, CARD_Y = 135, CARD_H = 700;
const FG = (k: number): Geo => ({ x: CARD_X[k] + 190, y: 318, s: 120 });
const Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const flips = wd(scene, 0, 'flips'), colW = wd(scene, 0, 'column'), oth = wd(scene, 1, 'other'), rowW = wd(scene, 1, 'row');
  const G0 = FG(0), G1 = FG(1);
  const both = wd(scene, 3, 'both'), r1 = wd(scene, 3, 'rows'), c1 = wd(scene, 3, 'columns');
  const t5 = wd(scene, 4, 'picks'), e5 = wd(scene, 4, 'eight'), t6 = wd(scene, 5, 'picks'), e6 = wd(scene, 5, 'eight');
  const pick = (t: number, e: number, k: number, base: string) => (f >= t && f < e ? 'BW'[(Math.floor((f - t) / 10) >> k) % 2] : base);
  const other = (ch: string, k: number) => (k % 2 === 0 ? ch : ch === 'B' ? 'W' : 'B');
  const amb = (on: boolean): Cs => (on ? { bc: AMBER, bw: 10 } : {});
  const card = (k: number, start: number, color: string) => f >= start && (
    <div style={{ position: 'absolute', left: CARD_X[k], top: CARD_Y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }} />
  );
  return (
    <>
      {card(0, wd(scene, 2, 'rows'), VIO)}
      {card(1, wd(scene, 2, 'columns'), GRN)}
      <Grid g={G1} rows={3} cols={3} start={0} cell={(r, c) => ({ ...cp(other(pick(t6, e6, c, P[0][c]), r)), ...amb(r === 0 && f >= t6) })} />
      <Grid g={G0} rows={3} cols={3} start={oth} cell={(r, c) => ({ ...cp(other(pick(t5, e5, r, Q[r][0]), c)), ...amb(c === 0 && f >= t5 && f < L6) })} />
      {[0, 1, 2].map((a) => [1, 2].map((b) => (
        <div key={`${a}${b}`}>
          <SA x={cx(G1, a)} y={gy(G1, b)} dir="d" len={46} color={GRN} start={flips + b * 10} end={L4} />
          <SA x={gx(G0, b)} y={cy(G0, a)} dir="r" len={46} color={VIO} start={rowW + b * 10} end={L4} />
        </div>
      )))}
      <Label x={cx(G1, 1)} y={152} center start={colW} size={56} weight={900} color={GRN}>every column alternates</Label>
      <Label x={cx(G0, 1)} y={152} center start={rowW} size={56} weight={900} color={VIO}>every row alternates</Label>
      <Label x={cx(G1, 1)} y={720} center start={wd(scene, 0, 'six')} end={L3} size={60} weight={900} color={GRN}>the 6 forced ones</Label>
      <Label x={cx(G0, 1)} y={720} center start={wd(scene, 1, 'eight')} end={L3} size={60} weight={900} color={VIO}>the other 8</Label>
      {[G0, G1].map((g, k) => <Blk key={k} g={g} r={0} c={0} start={both} end={k ? L6 : L5} color={AMBER} bw={10} />)}
      {[0, 1].map((k) => <Tag key={`r${k}`} x={G0.x - 90} y={cy(G0, k) - 30} end={L5} items={[[r1 + k * 8, '1', VIO]]} />)}
      {[0, 1].map((k) => <Tag key={`c${k}`} x={cx(G1, k)} y={G1.y - 78} center end={L6} items={[[c1 + k * 8, '1', GRN]]} />)}
      <Label x={cx(G0, 1)} y={720} center start={r1 + 8} end={L5} size={60} weight={900} color={VIO}>1 + 1 = 2 black</Label>
      <Label x={cx(G1, 1)} y={720} center start={c1 + 8} end={L6} size={60} weight={900} color={GRN}>1 + 1 = 2 black</Label>
      <Say x={cx(G0, 1)} y={715} center size={88} parts={[['2', wd(scene, 4, 'two'), VIO], ['× 2', wd(scene, 4, 'two', 1), VIO], ['× 2', wd(scene, 4, 'two', 2), VIO], ['= 8', e5, VIO]]} />
      <Say x={cx(G1, 1)} y={715} center size={88} parts={[['2', t6, GRN], ['× 2', t6 + 10, GRN], ['× 2', t6 + 20, GRN], ['= 8', e6, GRN]]} />
    </>
  );
};

// ---------- overlap ----------
const Checker: React.FC<{ x: number; y: number; s: number; rows?: number; cols?: number; k: 0 | 1; start: number; from?: [number, number]; go?: number; corner?: number }> = ({ x, y, s, rows = 3, cols = 3, k, start, from, go = 0, corner = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = from ? ease(f, go, 22) : 1;
  return (
    <div style={{ position: 'absolute', left: from ? from[0] + (x - from[0]) * p : x, top: from ? from[1] + (y - from[1]) * p : y, width: cols * s, height: rows * s, opacity: ease(f, start, 6), outline: `4px solid ${RED}` }}>
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (
        <div key={`${r}${c}`} style={{ position: 'absolute', left: c * s, top: r * s, width: s, height: s, boxSizing: 'border-box', background: (r + c + k) % 2 === 0 ? BLK : '#fff', border: r + c === 0 && f >= corner ? `8px solid ${AMBER}` : `1px solid ${GL}` }} />
      )))}
    </div>
  );
};
const Overlap: SceneComponent = ({ scene }) => {
  const R = 280, cy0 = 550, c1 = 830, c2 = 1110, mid = (c1 + c2) / 2, cs = 48;
  const ch = wd(scene, 0, 'checkerboards'), both = wd(scene, 0, 'both'), corner = wd(scene, 0, 'corner');
  const n1 = wd(scene, 1, 'eight'), n2 = wd(scene, 1, 'eight', 1);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={c1} cy={cy0} r={R} fill={VF} stroke={VIO} strokeWidth={8} />
        <circle cx={c2} cy={cy0} r={R} fill={GF} stroke={GRN} strokeWidth={8} />
      </svg>
      <Label x={c1 - 138} y={cy0 - 70} center start={0} weight={900} color={VIO}>rows</Label>
      <Label x={c2 + 138} y={cy0 - 70} center start={0} weight={900} color={GRN}>columns</Label>
      <Say x={c1 - 138} y={cy0 + 5} center size={88} parts={[['8', n1, VIO]]} />
      <Say x={c2 + 138} y={cy0 + 5} center size={88} parts={[['8', n2, GRN]]} />
      <Checker x={mid - 1.5 * cs} y={cy0 - 160} s={cs} k={0} start={ch} from={[1470, 200]} go={both} corner={corner} />
      <Checker x={mid - 1.5 * cs} y={cy0 + 16} s={cs} k={1} start={ch + 6} from={[1670, 200]} go={both + 4} corner={corner} />
      <Label x={1430} y={400} w={440} start={corner} size={56} weight={900} color={AMBERT}>corner color sets the rest</Label>
      <Chip x={1430} y={590} start={wd(scene, 0, 'counted')} color={RED} size={52}>counted twice</Chip>
      <Say x={mid} y={135} center size={88} parts={[['8', n1, VIO], ['+ 8', n2, GRN], ['− 2', wd(scene, 1, 'minus'), RED], ['= 14', wd(scene, 1, 'fourteen'), OK]]} />
      <Label x={60} y={420} w={460} start={wd(scene, 2, 'spot')} size={60} weight={900}>Spot the 2 families</Label>
      <Label x={60} y={600} w={460} start={wd(scene, 2, 'three')} size={60} weight={900} color={VIO}>→ 3 quick numbers</Label>
    </>
  );
};

// ---------- traps ----------
const CW = 910, CH = 335;
const TrapCard: React.FC<{ x: number; y: number; start: number; dim?: number; tag: string; children: React.ReactNode }> = ({ x, y, start, dim = INF, tag, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - 0.5 * ease(f, dim, 14)) }}>
      <div style={{ position: 'absolute', left: 24, top: 18, padding: '2px 24px', borderRadius: 999, border: `5px solid ${RED}`, color: RED, fontSize: 52, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{tag}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const s8 = wd(scene, 0, 'eight'), s16 = wd(scene, 1, 'sixteen'), s18 = wd(scene, 2, 'eighteen'), s12 = wd(scene, 3, 'twelve');
  const lo = wd(scene, 0, 'leaves'), ck = wd(scene, 1, 'checkerboards'), once = wd(scene, 4, 'count');
  const tw = wd(scene, 3, 'two', 1);
  return (
    <>
      <TrapCard x={50} y={135} start={s8} dim={L5} tag="A 8">
        <Say x={210} y={20} size={56} parts={[['only the row family', wd(scene, 0, 'only'), VIO]]} />
        <Say x={30} y={112} size={56} parts={[['leaves out the column family', lo, RED]]} />
        <Rows x={34} y={194} pat={P} s={38} start={lo} />
        <Say x={200} y={226} size={52} parts={[['every column alternates', wd(scene, 0, 'column'), GRN]]} />
      </TrapCard>
      <TrapCard x={970} y={135} start={s16} dim={L5} tag="D 16">
        <Say x={250} y={16} size={64} parts={[['8', wd(scene, 1, 'eight'), VIO], ['+ 8', wd(scene, 1, 'eight', 1), GRN], ['= 16', wd(scene, 1, 'eight', 1, 12), RED]]} />
        <Say x={30} y={112} size={56} parts={[['counts these 2 boards twice', wd(scene, 1, 'counts'), RED]]} />
        <Checker x={40} y={194} s={36} k={0} start={ck} />
        <Checker x={200} y={194} s={36} k={1} start={ck + 6} />
      </TrapCard>
      <TrapCard x={50} y={487} start={s18} dim={L5} tag="E 18">
        <Say x={250} y={16} size={64} parts={[['16', wd(scene, 2, 'sixteen')], ['+ 2', wd(scene, 2, 'plus'), RED], ['= 18', wd(scene, 2, 'two', 1, 8), RED]]} />
        <Say x={30} y={120} size={56} parts={[['adds the 2 boards once more', wd(scene, 2, 'adds'), RED]]} />
        <Say x={30} y={220} size={56} parts={[['take them away instead', wd(scene, 2, 'instead'), GRN]]} />
      </TrapCard>
      <TrapCard x={970} y={487} start={s12} tag="B 12">
        <Say x={250} y={16} size={64} parts={[['16', wd(scene, 3, 'sixteen')], ['− 2', wd(scene, 3, 'two')], ['− 2', tw, RED], ['= 12', tw + 10, RED]]} />
        <Say x={30} y={112} size={56} parts={[['took the 2 boards away twice', wd(scene, 3, 'took'), RED]]} />
        <Checker x={40} y={194} s={36} k={0} start={wd(scene, 4, 'checkerboards')} />
        <Checker x={200} y={194} s={36} k={1} start={wd(scene, 4, 'checkerboards', 0, 6)} />
        <Chip x={370} y={220} start={once} color={OK} size={52}>each counts once</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const GV: Geo = { x: 290, y: 235, s: 100 }; // 6 rows x 4 columns
const VarSetup: React.FC<{ t: [number, number, number, number]; w: number }> = ({ t: [row, col, same, how], w }) => (
  <>
    <Grid g={GV} rows={6} cols={4} cell={cq} />
    <Label x={80} y={cy(GV, 3) - 82} start={row} size={56} weight={900} color={VIO}>6 rows</Label>
    <Label x={gx(GV, 2)} y={GV.y - 86} center start={col} size={56} weight={900} color={VIO}>4 columns</Label>
    <Blk g={GV} r={0} c={0} start={same} bw={10} tint={GF} />
    <Label x={790} y={270} w={w} start={same} size={60} weight={900} color={GRN}>Same rule: every 2×2 block has exactly 2 black</Label>
    <Label x={790} y={560} w={w} start={how} size={64} weight={900}>How many colorings are possible?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => <VarSetup w={900} t={[wd(scene, 0, 'six'), wd(scene, 0, 'four'), wd(scene, 0, 'same'), wd(scene, 0, 'how')]} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarSetup w={600} t={[-20, -20, -20, -20]} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const ROW_S = 'BWWBBW', COL_S = 'BBWB'; // starting colors: a row-family and a column-family coloring
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const t1 = wd(scene, 0, 'picks'), e1 = wd(scene, 0, 'sixty-four'), t2 = wd(scene, 1, 'picks'), e2 = wd(scene, 1, 'sixteen');
  const six = wd(scene, 0, 'six', 1), four = wd(scene, 1, 'four', 1);
  const ck = wd(scene, 2, 'checkerboards'), ans = wd(scene, 3, 'seventy-eight');
  const pick = (t: number, e: number, k: number, base: string) => (f < e ? 'BW'[(Math.floor((f - t) / 8) >> (k % 3)) % 2] : base);
  const other = (ch: string, k: number) => (k % 2 === 0 ? ch : ch === 'B' ? 'W' : 'B');
  const twos = (n: number, a: number, e: number, col: string): Part[] => Array.from({ length: n }, (_, k) => [k ? '× 2' : '2', Math.round(a + ((e - a) * k) / n), col]);
  return (
    <>
      <Grid g={GV} rows={6} cols={4} cell={(r, c) => {
        if (f >= L3) return f >= ck ? cp('BW'[(r + c) % 2]) : cq();
        if (f >= L2) return f >= t2 ? { ...cp(other(pick(t2, e2, c, COL_S[c]), r)), ...(r === 0 ? { bc: AMBER, bw: 8 } : {}) } : cq();
        return f >= t1 ? { ...cp(other(pick(t1, e1, r, ROW_S[r]), c)), ...(c === 0 ? { bc: AMBER, bw: 8 } : {}) } : cq();
      }} />
      <Label x={80} y={cy(GV, 3) - 82} start={-20} size={56} weight={900} color={VIO}>6 rows</Label>
      <Label x={gx(GV, 2)} y={GV.y - 86} center start={-20} size={56} weight={900} color={VIO}>4 columns</Label>
      <Label x={790} y={170} start={wd(scene, 0, 'rows')} size={60} weight={900} color={VIO}>Rows alternate</Label>
      <Say x={790} y={250} size={80} parts={[...twos(6, six, e1, VIO), ['= 64', e1, VIO]]} />
      <Label x={790} y={390} start={wd(scene, 1, 'columns')} size={60} weight={900} color={GRN}>Columns alternate</Label>
      <Say x={790} y={470} size={80} parts={[...twos(4, four, e2, GRN), ['= 16', e2, GRN]]} />
      <Checker x={1535} y={390} s={34} rows={6} cols={4} k={0} start={ck} />
      <Checker x={1705} y={390} s={34} rows={6} cols={4} k={1} start={ck + 6} />
      <Label x={1688} y={610} center start={wd(scene, 2, 'counted')} weight={900} color={RED}>counted twice</Label>
      <Say x={790} y={710} size={96} parts={[['64', wd(scene, 2, 'sixty-four'), VIO], ['+ 16', wd(scene, 2, 'plus'), GRN], ['− 2', wd(scene, 2, 'minus'), RED], ['=', wd(scene, 2, 'is')]]} />
      <Box x={1430} y={702} start={wd(scene, 2, 'is')} t={ans} value="78" />
      <Chime start={vEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g0: Geo = { x: 420, y: 160, s: 125 }, g1: Geo = { x: 1125, y: 160, s: 125 };
  const row = wd(scene, 0, 'row'), col = wd(scene, 0, 'column');
  return (
    <>
      <Rows x={g0.x} y={g0.y} pat={Q} s={125} start={row} />
      <Label x={960} y={310} center start={wd(scene, 0, 'or')} size={72} weight={900} color={MUT}>or</Label>
      <Rows x={g1.x} y={g1.y} pat={P} s={125} start={col} />
      <Label x={cx(g0, 1)} y={555} center start={row} size={56} weight={900} color={VIO}>every row alternates</Label>
      <Label x={cx(g1, 1)} y={555} center start={col} size={56} weight={900} color={GRN}>every column alternates</Label>
      <Label x={960} y={655} center start={wd(scene, 1, 'count')} size={60} weight={900}>Count both, subtract the overlap</Label>
      <Say x={960} y={745} center size={88} parts={[['8', wd(scene, 1, 'both'), VIO], ['+ 8', wd(scene, 1, 'families'), GRN], ['− 2', wd(scene, 1, 'subtract'), RED]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3x3 grid with one half-painted 2x2 block. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 160;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Color', <span key="a">the <span style={{ color: RED }}>Grid!</span></span>]}>
      <div style={{ position: 'relative', width: 3 * s + 20, height: 3 * s + 20 }}>
        <Grid g={{ x: 10, y: 10, s }} rows={3} cols={3} cell={(r, c) => (r === 0 && c < 2 ? cp('BW'[c]) : { ...cq(), tc: MUT })} />
        <div style={{ position: 'absolute', left: 4, top: 4, width: 2 * s + 12, height: 2 * s + 12, boxSizing: 'border-box', border: `10px solid ${GRN}`, borderRadius: 24 }} />
        <div style={{ position: 'absolute', left: 10 + s - 44, top: 10 + s - 44, width: 88, height: 88, borderRadius: '50%', background: GRN, border: '6px solid #fff', color: '#fff', fontSize: 64, fontWeight: 900, lineHeight: '76px', textAlign: 'center', boxSizing: 'border-box' }}>2</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
