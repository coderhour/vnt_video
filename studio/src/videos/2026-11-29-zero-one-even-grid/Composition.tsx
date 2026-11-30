import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-zero-one-even-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#8d9ab3';
const FAINT = '#c8cddb';
const GF = 'rgba(12, 194, 129, 0.16)';
const VF = 'rgba(123, 97, 255, 0.16)';
const AF = 'rgba(245, 159, 10, 0.18)';
const RF = 'rgba(239, 67, 67, 0.12)';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const WR = WORDS as unknown as Record<string, any[]>;
const WS = (s: Scene, i: number): [string, number][] => WR[`${s.id}:${i}`];
/** Scene-relative frame of a spoken word/phrase of line i (nth match, plus an offset). */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame where the voice of line i has finished (answer chimes go here). */
const vEnd = (s: Scene, i: number) => {
  const sg = WR[`${s.id}:${i}:segs`] as [number, number][];
  const l = s.lines[i];
  return l.from + Math.min(l.frames - 4, sg[sg.length - 1][1]);
};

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

const GA: Geo = { x: 200, y: 215, s: 120 }; // the main 4 x 4 grid (480 x 480): tags to its right, sums under it
const rowTagY = (r: number) => gy(GA, r) + 34;
const RTX = gx(GA, 4) + 18;
const colTagX = (c: number) => gx(GA, c) + 60;
const CTY = gy(GA, 4) + 14;

const BLOCK = [[1, 1, 0], [0, 1, 0], [1, 0, 1]];
const FULL = [[1, 1, 0, 0], [0, 1, 0, 1], [1, 0, 1, 0], [0, 0, 1, 1]];
const blockCell = (r: number, c: number, ta?: number): Cs => ({ fill: GF, bc: GRN, t: FULL[r][c], ta });
const forcedCell = (r: number, c: number, ta?: number): Cs => ({ fill: VF, bc: VIO, tc: VIO, t: FULL[r][c], ta });
const qCell = (): Cs => ({ t: '?', tc: FAINT, ta: 0 });

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each square of a {mk(m1, '4 × 4 grid')} gets {mk(m2, 'a 0 or a 1')} so that {mk(m3, 'every row and every column has an even sum')}. How many ways can this be done?
    </div>
  );
};
const CHOICES = ['16', '64', '256', '512', '4096'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, w = 920, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MUT, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const z = wd(scene, 0, 'zeros');
  const rw = wd(scene, 0, 'row');
  const cl = wd(scene, 0, 'column');
  const q = wd(scene, 0, 'how');
  const g: Geo = { x: 720, y: GA.y, s: 120 };
  const flick = [1, 4, 6, 9, 11, 14];
  const f = useCurrentFrame();
  return (
    <>
      <Grid g={g} rows={4} cols={4} cell={(r, c, ff) => {
        const k = r * 4 + c;
        if (ff < z) return undefined;
        const st = z + ((k * 3) % 18);
        if (flick.includes(k) && ff >= st && ff < st + 34) return { t: (Math.floor((ff - st) / 6) + k) % 2, ta: st, tc: C.ink };
        return { t: '?', tc: FAINT, ta: z };
      }} />
      <div style={{ position: 'absolute', left: g.x - 6, top: g.y - 6, width: 4 * g.s * ease(f, rw, 12) + 12, height: g.s + 12, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 18, background: GF, opacity: f >= rw ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: g.x - 6, top: g.y - 6, width: g.s + 12, height: 4 * g.s * ease(f, cl, 14) + 12, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 18, background: VF, opacity: f >= cl ? 1 : 0 }} />
      <Chip x={960} y={725} center start={q} color={GRN} size={56}>How many ways?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 12);
  const g: Geo = { x: 720 - 520 * k, y: GA.y, s: 120 };
  const pulses = [wd(scene, 3, 'sixteen'), wd(scene, 3, 'sixty-four'), wd(scene, 3, 'two'), wd(scene, 3, 'five'), wd(scene, 3, 'four')];
  return (
    <>
      <Grid g={g} rows={4} cols={4} cell={qCell} />
      <QCard x={960} y={170} w={920} m1={wd(scene, 1, 'four')} m2={wd(scene, 1, 'a', 1)} m3={wd(scene, 2, 'every')} />
      <ChoiceRow x={960} y={520} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const MiniRow: React.FC<{ x: number; y: number; digits: number[]; start: number; ones: string; end: number }> = ({ x, y, digits, start, ones, end }) => (
  <>
    <Grid g={{ x, y, s: 84 }} rows={1} cols={4} start={start} end={end} cell={(_, c) => ({ t: digits[c], ta: start, fill: GF, bc: GRN })} />
    <Say x={x + 4 * 84 + 30} y={y + 12} size={48} end={end} parts={[[ones, start + 4, C.ink], ['even ✓', start + 14, GRN]]} />
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const t0 = wd(scene, 0, 'zero'), t2 = wd(scene, 0, 'two'), t4 = wd(scene, 0, 'four');
  const boxes: React.ReactNode[] = [];
  const tickAt = (i: number) => (i < 4 ? wd(scene, 1, 'rows') + i * 7 : wd(scene, 1, 'columns') + (i - 4) * 6);
  const showAt = (i: number) => wd(scene, 1, 'eight') + i * 4;
  for (let i = 0; i < 8; i++) {
    const x = i < 4 ? RTX + 6 : colTagX(i - 4) - 28;
    const y = i < 4 ? rowTagY(i) : CTY + 4;
    boxes.push(<CheckBox key={i} x={x} y={y} show={showAt(i)} tick={tickAt(i)} />);
  }
  return (
    <>
      <Grid g={GA} rows={4} cols={4} cell={qCell} />
      <Band x={gx(GA, 0)} y={gy(GA, 0)} w={480} h={GA.s} color={GRN} start={wd(scene, 0, 'row')} end={L2} />
      <Label x={960} y={205} start={0} end={L2} size={56} weight={900}>What we know</Label>
      <MiniRow x={960} y={300} digits={[0, 0, 0, 0]} end={L2} start={t0} ones="0 ones" />
      <MiniRow x={960} y={410} digits={[1, 0, 1, 0]} end={L2} start={t2} ones="2 ones" />
      <MiniRow x={960} y={520} digits={[1, 1, 1, 1]} end={L2} start={t4} ones="4 ones" />
      <Say x={960} y={250} size={60} parts={[['8 checks:', wd(scene, 1, 'eight'), GRN], ['4 rows', wd(scene, 1, 'four'), C.ink], ['+ 4 columns', wd(scene, 1, 'four', 1), C.ink]]} />
      {boxes}
    </>
  );
};
const CheckBox: React.FC<{ x: number; y: number; show: number; tick: number }> = ({ x, y, show, tick }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const on = f >= tick;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 56, height: 56, boxSizing: 'border-box', borderRadius: 12, border: `5px solid ${on ? GRN : MUT}`, background: on ? GRN : '#fff', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '46px', textAlign: 'center', opacity: ease(f, show, 6), transform: `scale(${on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - tick) / 10)) : 1})` }}>
      {on ? '✓' : ''}
    </div>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Grid g={{ x: 90, y: 170, s: 100 }} rows={4} cols={4} />
    <QCard x={560} y={150} w={800} />
    <ChoiceRow x={90} y={640} w={1200} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: free squares, forced squares ----------
const SolFree: SceneComponent = ({ scene }) => {
  const bGreen = wd(scene, 1, 'three');
  const dig = wd(scene, 1, "here's");
  const rowBlk = [0, 1, 2].map((k) => wd(scene, 2, 'rows') + k * 12);
  const rowF = [0, 1, 2].map((k) => wd(scene, 2, 'so') + k * 14);
  const colBlk = [0, 1, 2].map((k) => wd(scene, 3, 'columns') + k * 8);
  const colF = [0, 1, 2].map((k) => wd(scene, 3, 'bottom') + k * 10);
  const cornerAt = wd(scene, 4, 'corner');
  return (
    <>
      <Grid g={GA} rows={4} cols={4} cell={(r, c, f) => {
        if (r < 3 && c < 3) {
          const st: Cs = {};
          if (f >= bGreen) { st.fill = GF; st.bc = GRN; }
          const ta = dig + (r * 3 + c) * 3;
          if (f >= ta) { st.t = BLOCK[r][c]; st.ta = ta; }
          return st;
        }
        if (c === 3 && r < 3 && f >= rowF[r]) return forcedCell(r, c, rowF[r]);
        if (r === 3 && c < 3 && f >= colF[c]) return forcedCell(r, c, colF[c]);
        if (r === 3 && c === 3 && f >= cornerAt) return { bc: AMB, bw: 8, t: '?', tc: AMB, ta: cornerAt };
        return undefined;
      }} />
      {/* L2: the 3 x 3 bracket */}
      <Bracket x1={gx(GA, 0) + 8} x2={gx(GA, 3) - 8} y={gy(GA, 0) - 20} start={wd(scene, 1, 'by')} />
      <Label x={(gx(GA, 0) + gx(GA, 3)) / 2} y={gy(GA, 0) - 88} center start={wd(scene, 1, 'by')} size={56} weight={900} color={GRN}>3×3</Label>
      {/* title and legend */}
      <Chip x={960} y={200} start={wd(scene, 0, 'strategy')} color={GRN} size={52}>Free squares → forced squares</Chip>
      <Legend y={340} start={wd(scene, 1, 'any')} fill={GF} bc={GRN} text="free: any 0 or 1" />
      <Legend y={440} start={wd(scene, 2, 'so')} fill={VF} bc={VIO} text="forced: the sum decides" />
      <Legend y={540} start={cornerAt} fill="#fff" bc={AMB} text="corner: both want a say" />
      {/* L3: row tags */}
      {[0, 1, 2].map((r) => (
        <Tag key={`r${r}`} x={RTX} y={rowTagY(r)} items={[[rowBlk[r], String([2, 1, 2][r]), MUT], [rowF[r] + 6, '2 ✓', GRN]]} />
      ))}
      {/* L4: column tags */}
      {[0, 1, 2].map((c) => (
        <Tag key={`c${c}`} x={colTagX(c)} y={CTY} center items={[[colBlk[c], String([2, 2, 1][c]), MUT], [colF[c] + 6, '2 ✓', GRN]]} />
      ))}
      {/* L5: both want a say */}
      <Band x={gx(GA, 0)} y={gy(GA, 3)} w={480} h={GA.s} color={AMB} start={wd(scene, 4, 'row')} end={INF} />
      <Band x={gx(GA, 3)} y={gy(GA, 0)} w={GA.s} h={480} color={VIO} start={wd(scene, 4, 'column')} end={INF} />
      <Arr x1={RTX + 200} y1={gy(GA, 3) + 60} x2={RTX - 6 - 14 + 0} y2={gy(GA, 3) + 60} color={AMB} start={wd(scene, 4, 'row')} />
      <Arr x1={gx(GA, 3) + 60} y1={CTY + 80} x2={gx(GA, 3) + 60} y2={gy(GA, 4) + 6} color={VIO} start={wd(scene, 4, 'column')} />
    </>
  );
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y + 14} L ${x1} ${y} L ${x1 + (x2 - x1) * p} ${y} L ${x1 + (x2 - x1) * p} ${y + 14}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Legend: React.FC<{ y: number; start: number; fill: string; bc: string; text: string }> = ({ y, start, fill, bc, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, start, 10) }}>
      <div style={{ width: 60, height: 60, borderRadius: 14, background: fill, border: `6px solid ${bc}`, boxSizing: 'border-box' }} />
      <div style={{ fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

// ---------- solution 1: the checks ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 4);
  const cs = wd(scene, 0, 'even');
  const rowEven = [0, 1, 2, 3].map((k) => wd(scene, 0, 'all') + k * 5);
  const flyAt = wd(scene, 1, 'four');
  const pulses = [wd(scene, 2, 'one'), wd(scene, 2, 'to'), wd(scene, 2, 'three')];
  const aha = wd(scene, 3, 'four');
  const SX = 698, SY = [0, 1, 2, 3].map((r) => rowTagY(r));
  const fp = ease(f, flyAt, 16);
  return (
    <>
      <Grid g={GA} rows={4} cols={4} cell={(r, c) => {
        if (r < 3 && c < 3) return blockCell(r, c);
        if (r === 3 && c === 3) return f >= cs ? { ...forcedCell(r, c, cs), bc: AMB, bw: 6 } : { bc: AMB, bw: 8, t: '?', tc: AMB };
        return forcedCell(r, c);
      }} />
      {/* row tags */}
      {[0, 1, 2].map((r) => <Tag key={r} x={RTX} y={SY[r]} end={flyAt} items={[[0, '2 ✓', GRN], [rowEven[r], 'even ✓', GRN]]} />)}
      <Tag x={RTX} y={SY[3]} end={flyAt} items={[[cs + 3, '2 ✓', GRN], [rowEven[3], 'even ✓', GRN]]} />
      {/* L2: the four tags fly together */}
      {f >= flyAt && f < flyAt + 22 && [0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: SX + (1010 - SX) * fp, top: SY[k] + (330 - SY[k]) * fp, opacity: 1 - ease(f, flyAt + 12, 8), whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, lineHeight: '52px', height: 52, padding: '0 16px', borderRadius: 999, border: `4px solid ${GRN}`, background: '#fff', color: GRN }}>even ✓</div>
      ))}
      <Say x={960} y={300} boxed={GRN} size={52} end={L3} parts={[['4 even rows', flyAt + 16, GRN], ['→ total: even', wd(scene, 1, 'total'), VIO]]} />
      {/* column tags */}
      {[0, 1, 2].map((c) => <Tag key={c} x={colTagX(c)} y={CTY} center pulse={[pulses[c]]} items={[[0, '2 ✓', GRN]]} />)}
      <Tag x={colTagX(3)} y={CTY} center pulse={[aha]} items={[[aha, '2 ✓', GRN]]} />
      {f >= aha && f < aha + 40 && <Band x={gx(GA, 3)} y={gy(GA, 0)} w={GA.s} h={480} color={OK} start={aha} end={aha + 40} />}
      {/* L3: total minus three columns */}
      <Say x={960} y={250} size={52} end={L4} parts={[['total: even', wd(scene, 2, 'count'), C.ink]]} />
      <Say x={960} y={330} size={52} end={L4} parts={[['− columns 1, 2, 3: even', wd(scene, 2, 'columns'), C.ink]]} />
      <Say x={960} y={410} size={56} end={L4} parts={[['= column 4: even ✓', wd(scene, 3, 'leaves'), OK]]} />
      {/* L4: one block <-> one grid */}
      <Grid g={{ x: 960, y: 290, s: 56 }} rows={3} cols={3} start={wd(scene, 4, 'block')} cell={() => ({ fill: GF, bc: GRN })} />
      <Grid g={{ x: 1370, y: 262, s: 56 }} rows={4} cols={4} start={wd(scene, 4, 'grid')} cell={(r, c) => (r < 3 && c < 3 ? { fill: GF, bc: GRN } : { fill: VF, bc: VIO })} />
      <Arr x1={1160} y1={374} x2={1340} y2={374} color={MUT} start={wd(scene, 4, 'builds')} />
      <Arr x1={1340} y1={374} x2={1160} y2={374} color={MUT} start={wd(scene, 4, 'no')} />
      <Label x={960} y={540} start={wd(scene, 4, 'good', 1)} size={64} weight={900} color={GRN}>1 block ↔ 1 grid</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = vEnd(scene, 3);
  const tog = wd(scene, 0, 'each');
  const sq9 = wd(scene, 0, 'nine');
  const mk4 = wd(scene, 1, 'make');
  return (
    <>
      <Grid g={GA} rows={4} cols={4} cell={(r, c, ff) => {
        if (r < 3 && c < 3) {
          const k = r * 3 + c;
          if (ff >= tog + k * 3) return { fill: GF, bc: GRN, t: (Math.floor((ff - tog - k * 3) / 10) + k) % 2, ta: 0 };
          return blockCell(r, c);
        }
        if (r === 3 && c === 3) return ff < tog ? forcedCell(r, c) : { fill: VF, bc: VIO };
        return ff < tog ? forcedCell(r, c) : { fill: VF, bc: VIO };
      }} />
      <Say x={960} y={215} size={60} parts={[['9 squares', sq9, GRN], ['each: 0 or 1', wd(scene, 0, 'zero'), C.ink]]} />
      <Say x={960} y={350} size={64} end={mk4} parts={[['2 × 2 × … × 2', wd(scene, 0, 'two'), C.ink], ['(9 times)', wd(scene, 0, 'nine', 1), VIO]]} />
      <Pow x={960} y={330} base="2" exp="9" t0={wd(scene, 1, 'two')} t1={wd(scene, 1, 'ninth')} />
      <Say x={1180} y={350} size={110} parts={[['=', wd(scene, 2, 'ways'), C.ink]]} />
      <Say x={1260} y={350} size={110} parts={[['512', wd(scene, 3, 'five', 0, 4), OK]]} />
      <ChoiceRow x={900} y={640} w={980} start={L3} greenAt={end} />
      <Confetti x={1560} y={470} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: row by row ----------
const MiniRows: React.FC<{ x: number; y: number; rows: number[][]; start: number; step: number; end?: number }> = ({ x, y, rows, start, step, end = INF }) => (
  <>
    {rows.map((d, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      return <Grid key={i} g={{ x: x + col * 300, y: y + row * 70, s: 60 }} rows={1} cols={4} start={start + i * step} end={end} cell={(_, c) => ({ t: d[c], ta: start + i * step, fill: GF, bc: GRN })} />;
    })}
  </>
);
const EVEN8 = [[0, 0, 0, 0], [0, 0, 1, 1], [0, 1, 0, 1], [0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 1, 1]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const rowHi = wd(scene, 0, 'row');
  const rowAt = [0, 1, 2].map((k) => wd(scene, 2, 'three') + k * 12);
  const r4 = [0, 1, 2, 3].map((k) => wd(scene, 3, 'bottom') + k * 10);
  const cyc = (k: number, from: number) => (Math.floor((f - from) / (9 + 3 * k)) + k) % 2;
  const pick = wd(scene, 1, 'pick');
  const forcedAt = wd(scene, 1, 'fourth');
  const cA = cyc(0, pick), cB = cyc(1, pick), cC = cyc(2, pick);
  const colTick = [0, 1, 2, 3].map((k) => wd(scene, 4, 'columns') + k * 5);
  return (
    <>
      <Grid g={GA} rows={4} cols={4} cell={(r, c) => {
        if (r < 3 && f >= rowAt[r]) return c < 3 ? blockCell(r, c, rowAt[r]) : forcedCell(r, c, rowAt[r] + 6);
        if (r === 3 && f >= r4[c]) return forcedCell(r, c, r4[c]);
        return undefined;
      }} />
      {/* L1: rows highlighted one at a time */}
      {[0, 1, 2, 3].map((r) => <Band key={r} x={gx(GA, 0)} y={gy(GA, r)} w={480} h={GA.s} color={AMB} start={rowHi + r * 12} end={rowHi + (r + 1) * 12} />)}
      <Chip x={960} y={200} start={wd(scene, 0, 'build')} end={L2} color={GRN} size={52}>Build it row by row</Chip>
      {/* L2: one even row, then all eight */}
      <Win from={L2} to={L3}>
        <Grid g={{ x: 960, y: 215, s: 110 }} rows={1} cols={4} cell={(_, c) => {
          if (c < 3) return { fill: GF, bc: GRN, t: f >= pick ? [cA, cB, cC][c] : '?', tc: f >= pick ? C.ink : FAINT, ta: 0 };
          return f >= forcedAt ? { fill: VF, bc: VIO, tc: VIO, t: (cA + cB + cC) % 2, ta: forcedAt } : { t: '?', tc: FAINT, ta: 0 };
        }} />
        <Label x={1000} y={328} start={wd(scene, 1, 'freely')} size={52} color={GRN}>free</Label>
        <Label x={1290} y={328} start={forcedAt} size={52} color={VIO}>forced</Label>
      </Win>
      <Win from={L2} to={L4}>
        <MiniRows x={960} y={420} rows={EVEN8} start={wd(scene, 1, 'eight')} step={4} />
        <Label x={1560} y={530} start={wd(scene, 1, 'eight')} size={52} color={GRN}>8 even rows</Label>
      </Win>
      {/* L3 */}
      <Tag x={RTX} y={rowTagY(0)} end={L5} items={[[wd(scene, 2, 'eight', 1), '8', GRN]]} />
      <Tag x={RTX} y={rowTagY(1)} end={L5} items={[[wd(scene, 2, 'eight', 2), '8', GRN]]} />
      <Tag x={RTX} y={rowTagY(2)} end={L5} items={[[wd(scene, 2, 'eight', 3), '8', GRN]]} />
      <Say x={960} y={740} size={72} end={L4} parts={[['8', wd(scene, 2, 'eight', 1), GRN], ['× 8', wd(scene, 2, 'eight', 2), GRN], ['× 8', wd(scene, 2, 'eight', 3), GRN]]} />
      {/* L4: row four is forced */}
      {[0, 1, 2, 3].map((c) => <Arr key={c} x1={colTagX(c)} y1={gy(GA, 4) + 70} x2={colTagX(c)} y2={gy(GA, 4) + 8} color={VIO} start={wd(scene, 3, 'fix') + c * 8} end={L5} />)}
      <Label x={960} y={260} w={880} start={wd(scene, 3, 'column')} end={L5} size={56} weight={900} color={VIO}>each column fixes its bottom square</Label>
      {/* L5: is row four even? */}
      {[0, 1, 2, 3].map((c) => <Tag key={c} x={colTagX(c)} y={CTY} center items={[[colTick[c], '2 ✓', GRN]]} />)}
      <Tag x={RTX} y={rowTagY(3)} items={[[wd(scene, 4, 'row'), 'even?', AMB], [wd(scene, 4, 'still'), 'even ✓', GRN]]} />
      <Say x={960} y={260} size={52} end={L6} parts={[['columns: all even', wd(scene, 4, 'all'), C.ink], ['→ total even', wd(scene, 4, 'so'), VIO]]} />
      <Say x={960} y={360} size={52} end={L6} parts={[['total − 3 even rows', wd(scene, 4, 'minus'), C.ink]]} />
      <Say x={960} y={450} size={56} end={L6} parts={[['= row 4: even ✓', wd(scene, 4, 'still'), OK]]} />
      {/* L6 */}
      <Say x={960} y={330} size={110} end={L7} parts={[['8', wd(scene, 5, 'eight'), GRN], ['× 8', wd(scene, 5, 'eight', 1), GRN], ['× 8', wd(scene, 5, 'eight', 2), GRN], ['= 512', wd(scene, 5, 'five'), OK]]} />
      {/* L7 */}
      <Chip x={960} y={250} start={wd(scene, 6, 'when')} color={VIO} size={56}>When to use it</Chip>
      <Chip x={960} y={380} start={wd(scene, 6, 'whole')} color={GRN} soft size={52}>Whole rows are quick to count</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 910, CH = 332;
const TrapCard: React.FC<{ x: number; y: number; start: number; dim?: number; children: React.ReactNode }> = ({ x, y, start, dim = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dim, 14));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {children}
    </div>
  );
};
const ChoiceTag: React.FC<{ text: string; start: number; strikeAt: number }> = ({ text, start, strikeAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= start && (
        <div style={{ position: 'absolute', left: 18, top: 10, width: 200, height: 64, boxSizing: 'border-box', borderRadius: 999, border: `5px solid ${RED}`, color: RED, background: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '54px', textAlign: 'center', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{text}</div>
      )}
      <Strike x={8} y={38} w={220} start={strikeAt} />
    </>
  );
};
const TG: Geo = { x: 18, y: 84, s: 58 };
const TTX = TG.x + 4 * TG.s + 22;
const ttY = (r: number) => TG.y + r * TG.s;
const cyc2 = (f: number, k: number) => (Math.floor(f / (6 + (k % 4) * 2)) + k) % 2;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = wd(scene, 0, 'sixteen', 0, -8), sC = at(scene, 2) + 2, sB = at(scene, 4) + 2, sE = at(scene, 6) + 2;
  return (
    <>
      {/* A 16 */}
      <TrapCard x={50} y={138} start={sA} dim={sC}>
        <ChoiceTag text="A 16" start={wd(scene, 0, 'sixteen')} strikeAt={wd(scene, 1, 'just')} />
        <Say x={246} y={12} size={56} parts={[['2', wd(scene, 0, 'two'), C.ink], ['× 2', wd(scene, 0, 'two', 1), C.ink], ['× 2', wd(scene, 0, 'two', 2), C.ink], ['× 2', wd(scene, 0, 'two', 3), C.ink], ['= 16', wd(scene, 0, 'two', 3, 22), RED]]} />
        <Grid g={TG} rows={4} cols={4} cell={(r) => {
          if (r === 0 && f >= wd(scene, 0, 'top')) return { fill: GF, bc: GRN };
          if (r > 0 && f >= wd(scene, 1, 'count')) return { fill: AF, bc: AMB };
          return undefined;
        }} />
        <Tag x={TTX} y={ttY(0)} pill={false} items={[[wd(scene, 1, 'even'), 'even?', AMB], [wd(scene, 1, 'eight'), '8 choices', GRN]]} />
        {[1, 2, 3].map((r) => <Tag key={r} x={TTX} y={ttY(r)} pill={false} items={[[wd(scene, 1, 'count') + r * 4, 'count too!', AMB]]} />)}
      </TrapCard>
      {/* C 256 */}
      <TrapCard x={970} y={138} start={sC} dim={sB}>
        <ChoiceTag text="C 256" start={sC + 4} strikeAt={wd(scene, 3, 'even')} />
        <Pow x={246} y={4} base="2" exp="8" t0={wd(scene, 2, 'eight')} t1={wd(scene, 2, 'eight')} size={64} />
        <Say x={360} y={12} size={56} parts={[['= 256', wd(scene, 2, 'multiplied', 0, 14), RED]]} />
        <Label x={600} y={16} start={wd(scene, 2, 'twos')} size={48} color={AMB}>8 twos</Label>
        <Grid g={TG} rows={4} cols={4} cell={(r) => {
          if (r < 2 && f >= wd(scene, 2, 'top')) return { fill: GF, bc: GRN };
          if (r >= 2 && f >= wd(scene, 3, 'still')) return { fill: AF, bc: AMB };
          return undefined;
        }} />
        {[0, 1].map((r) => <Tag key={r} x={TTX} y={ttY(r)} pill={false} items={[[wd(scene, 3, 'must') + r * 4, 'must be even', VIO]]} />)}
        {[2, 3].map((r) => <Tag key={r} x={TTX} y={ttY(r)} pill={false} items={[[wd(scene, 3, 'still') + (r - 2) * 4, 'still choices', AMB]]} />)}
      </TrapCard>
      {/* B 64 */}
      <TrapCard x={50} y={478} start={sB} dim={sE}>
        <ChoiceTag text="B 64" start={sB + 4} strikeAt={wd(scene, 5, 'only')} />
        <Say x={246} y={12} size={56} parts={[['8', wd(scene, 4, 'eight'), C.ink], ['× 8', wd(scene, 4, 'ways'), C.ink], ['= 64', wd(scene, 4, 'each', 0, 4), RED]]} />
        <Grid g={TG} rows={4} cols={4} cell={(r) => {
          if (r < 2 && f >= wd(scene, 4, 'two')) return { fill: GF, bc: GRN };
          if (r === 2 && f >= wd(scene, 5, 'free')) return { fill: GF, bc: GRN };
          if (r >= 2 && f >= wd(scene, 4, 'last')) return { fill: VF, bc: VIO };
          return undefined;
        }} />
        <Tag x={TTX} y={ttY(2)} pill={false} items={[[wd(scene, 4, 'last'), 'forced?', VIO], [wd(scene, 5, 'free'), 'free: × 8', GRN]]} />
        <Tag x={TTX} y={ttY(3)} pill={false} items={[[wd(scene, 4, 'last', 0, 6), 'forced?', VIO], [wd(scene, 5, 'forced'), 'forced ✓', VIO]]} />
      </TrapCard>
      {/* E 4096 */}
      <TrapCard x={970} y={478} start={sE}>
        <ChoiceTag text="E 4096" start={sE + 4} strikeAt={wd(scene, 7, 'must')} />
        <Pow x={246} y={4} base="2" exp="12" t0={wd(scene, 6, 'twelve')} t1={wd(scene, 6, 'twelve')} size={64} />
        <Say x={400} y={12} size={56} parts={[['= 4096', wd(scene, 6, 'multiplied', 0, 14), RED]]} />
        <Label x={660} y={16} start={wd(scene, 6, 'twos')} size={48} color={AMB}>12 twos</Label>
        <Grid g={TG} rows={4} cols={4} cell={(r, c, ff) => {
          if (r > 2) return undefined;
          const k = r * 4 + c;
          const hot = ff >= wd(scene, 6, 'anything');
          const lastAt = wd(scene, 7, 'last') + r * 8;
          if (c === 3 && ff >= lastAt) {
            const sum = [0, 1, 2].reduce((a, cc) => a + cyc2(ff, r * 4 + cc), 0);
            return { fill: VF, bc: VIO, tc: VIO, t: sum % 2, ta: lastAt };
          }
          if (ff >= wd(scene, 6, 'rows')) return hot ? { fill: GF, bc: GRN, t: cyc2(ff, k), ta: 0 } : { fill: GF, bc: GRN };
          return undefined;
        }} />
        {[0, 1, 2].map((r) => <Tag key={r} x={TTX} y={ttY(r)} pill={false} items={[[wd(scene, 7, 'must') + r * 4, 'must be even', VIO], [wd(scene, 7, 'last') + r * 8 + 4, 'last: forced', VIO]]} />)}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const GV: Geo = { x: 660, y: 330, s: 100 };
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={960} y={120} center start={0} color={GRN} size={56}>Your turn!</Chip>
      <Grid g={GV} rows={3} cols={6} start={wd(scene, 0, 'grid')} />
      <Label x={GV.x - 30} y={GV.y + 110} start={wd(scene, 0, 'three')} size={52} weight={900} color={VIO}>
        <span style={{ display: 'inline-block', transform: 'translateX(-100%)' }}>3 rows</span>
      </Label>
      <Label x={960} y={GV.y - 80} center start={wd(scene, 0, 'six')} size={52} weight={900} color={VIO}>6 columns</Label>
      <Label x={960} y={GV.y + 330} center start={wd(scene, 1, 'every')} size={52} weight={800}>every row and column: even sum</Label>
      <Chip x={960} y={GV.y + 420} center start={wd(scene, 1, 'how')} color={GRN} size={56}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Grid g={{ x: 100, y: 260, s: 100 }} rows={3} cols={6} />
    <Label x={100} y={590} start={0} size={52} weight={900} color={VIO}>3 rows × 6 columns</Label>
    <Label x={100} y={670} start={0} size={52}>every row and column: even sum</Label>
    <Chip x={100} y={750} start={0} color={GRN} size={52}>How many?</Chip>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const GW: Geo = { x: 260, y: 270, s: 100 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = vEnd(scene, 3);
  const lastRow = wd(scene, 0, 'row'), lastCol = wd(scene, 0, 'column');
  const blk = wd(scene, 0, 'block');
  const corner = wd(scene, 1, 'corner'), done = wd(scene, 1, 'works');
  return (
    <>
      <Grid g={GW} rows={3} cols={6} cell={(r, c) => {
        if (r === 2 && c === 5) {
          if (f >= done) return { fill: VF, bc: OK, bw: 7, t: '✓', tc: OK, ta: done };
          if (f >= corner) return { fill: VF, bc: AMB, bw: 8, t: '?', tc: AMB, ta: corner };
        }
        if (r === 2 && f >= lastRow) return { fill: VF, bc: VIO };
        if (c === 5 && f >= lastCol) return { fill: VF, bc: VIO };
        if (r < 2 && c < 5 && f >= blk) return { fill: GF, bc: GRN };
        return undefined;
      }} />
      {/* brackets: 5 across, 2 down */}
      <Bracket x1={gx(GW, 0) + 8} x2={gx(GW, 5) - 8} y={gy(GW, 0) - 18} start={wd(scene, 0, 'five')} />
      <Label x={(gx(GW, 0) + gx(GW, 5)) / 2} y={gy(GW, 0) - 90} center start={wd(scene, 0, 'five')} size={60} weight={900} color={GRN}>5</Label>
      <Label x={gx(GW, 0) - 60} y={gy(GW, 0) + 70} center start={wd(scene, 0, 'two')} size={60} weight={900} color={GRN}>2</Label>
      <Band x={gx(GW, 0)} y={gy(GW, 0)} w={500} h={200} color={GRN} start={wd(scene, 0, 'two')} end={wd(scene, 1, 'the')} />
      <Say x={960} y={230} size={64} parts={[['10 free squares', wd(scene, 1, 'ten'), GRN]]} />
      <Pow x={960} y={340} base="2" exp="10" t0={wd(scene, 2, 'two')} t1={wd(scene, 2, 'tenth')} />
      <Say x={1200} y={362} size={110} parts={[['= 1024', wd(scene, 3, 'one', 0, 4), OK]]} />
      <Label x={960} y={540} start={wd(scene, 2, 'ten')} size={52} color={VIO}>ten 2s multiplied</Label>
      <Confetti x={1660} y={660} start={end} seed={9} />
      <Badge x={1660} y={660} value="1024" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const RG: Geo = { x: 1100, y: 215, s: 100 };
  return (
    <>
      <Chip x={960} y={215} center end={L2} start={wd(scene, 0, 'fill')} color={GRN} size={56}>Fill the free squares</Chip>
      <Chip x={960} y={360} center end={L2} start={wd(scene, 0, 'let')} color={VIO} size={56}>→ the rule forces the rest</Chip>
      <Chip x={960} y={505} center end={L2} start={wd(scene, 0, 'count')} color={OK} size={56}>→ count only the free ones</Chip>
      <Grid g={RG} rows={4} cols={4} start={L2} end={L3} cell={(r, c, f) => {
        if (r === 3 && f >= wd(scene, 1, 'row')) return { fill: VF, bc: VIO };
        if (c === 3 && f >= wd(scene, 1, 'column')) return { fill: VF, bc: VIO };
        if (r < 3 && c < 3 && f >= wd(scene, 1, 'free')) return { fill: GF, bc: GRN };
        return undefined;
      }} />
      <Label x={110} y={300} w={820} start={wd(scene, 1, 'free')} end={L3} size={60} weight={900} color={GRN}>free = all but the last row and the last column</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy grid filling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-free': SolFree,
  'sol1-check': SolCheck,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 4x4 grid, a few digits, the rest "?". No answer, no choices.
const THUMB = [[1, 0, '?', '?'], ['?', 1, '?', 0], [0, '?', 1, '?'], ['?', '?', 0, 1]] as (string | number)[][];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only 0s', <span key="u" style={{ color: RED }}>and 1s?</span>]}>
    <div style={{ position: 'relative', width: 650, height: 580 }}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 440, height: 440 }}>
        {THUMB.map((row, r) => row.map((v, c) => {
          const q = v === '?';
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: c * 110, top: r * 110, width: 110, height: 110, boxSizing: 'border-box', padding: 4 }}>
              <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${q ? '#cfd4e2' : VIO}`, background: q ? '#fff' : VF, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: q ? FAINT : VIO }}>{v}</div>
            </div>
          );
        }))}
      </div>
      <div style={{ position: 'absolute', left: 456, top: 120 + 10, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>sum?</div>
      <div style={{ position: 'absolute', left: 220 + 110 - 60, top: 470, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(3deg)' }}>add up?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
