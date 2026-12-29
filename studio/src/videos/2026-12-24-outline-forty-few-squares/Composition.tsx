import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-outline-forty-few-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // squares and the outline (perimeter)
const OK = C.green;
const VIO = C.violet; // hidden sides
const RED = C.red;
const MUT = C.muted;

type RC = [number, number]; // [column, row]
type Pt = [number, number];

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const FLAT = new Map<string, [string, number][]>();
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const WS = (s: Scene, i: number) => {
  const k = `${s.id}:${i}`;
  let v = FLAT.get(k);
  if (!v) {
    const raw = (WORDS as unknown as Words)[k];
    if (!raw) throw new Error(`no words for ${k}`);
    v = raw.flatMap(([w, f]) => toks(w).map((x): [string, number] => [x, f]));
    FLAT.set(k, v);
  }
  return v;
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Answer chimes go at the end of the line. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- text helpers ----------
const g_ = (s: React.ReactNode) => <span style={{ color: OK }}>{s}</span>;
const r_ = (s: React.ReactNode) => <span style={{ color: RED }}>{s}</span>;
const v_ = (s: React.ReactNode) => <span style={{ color: VIO }}>{s}</span>;

type Part = [React.ReactNode, number, number?];
/** Pieces of one row, each appearing at its own frame (a total shows only when it is said). `end` of a part removes just that part. */
const P: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 56, color = C.ink, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', display: 'flex', alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, fontSize: Math.max(48, size), fontWeight: 800, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([n, s, e], i) =>
        f < s || (e !== undefined && f >= e) ? null : (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{n}</span>
        ),
      )}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Ex: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{ flex: 'none' }}>
    <path d="M8 8 L40 40 M40 8 L8 40" stroke={color} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Perimeter counter: the value changes at the given frames. */
const Counter: React.FC<{ start: number; vals: [number, number][]; end?: number }> = ({ start, vals, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cur = vals.filter(([t]) => f >= t).pop();
  return (
    <div style={{ position: 'absolute', left: 780, top: 150, background: C.card, borderRadius: 24, padding: '8px 36px', fontSize: 60, fontWeight: 800, display: 'flex', gap: 18, alignItems: 'baseline', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      Perimeter:
      <span style={{ color: VIO, fontSize: 72, fontWeight: 900, display: 'inline-block', minWidth: 60, transform: `scale(${cur ? 0.9 + 0.1 * pop(f, cur[0]) : 1})` }}>{cur ? cur[1] : '?'}</span>
    </div>
  );
};

// ---------- squares ----------
type Side = 't' | 'r' | 'b' | 'l';
/** One square: light green fill; its four sides draw on in the outline colour. A side in `kill` [red, gone] flashes red, then vanishes. */
const Sq: React.FC<{ x: number; y: number; s: number; fillAt: number; sidesAt?: number; end?: number; kill?: Partial<Record<Side, [number, number]>>; fill?: boolean; grey?: boolean }> = ({
  x, y, s, fillAt, sidesAt, end = INF, kill = {}, fill = true, grey = false,
}) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end - 8, 8);
  if (f < fillAt || o <= 0) return null;
  const IN = 8;
  const x1 = x + IN, x2 = x + s - IN, y1 = y + IN, y2 = y + s - IN;
  const sides: Record<Side, [number, number, number, number]> = { t: [x1, y1, x2, y1], r: [x2, y1, x2, y2], b: [x2, y2, x1, y2], l: [x1, y2, x1, y1] };
  const p = ease(f, sidesAt ?? fillAt, 24);
  const base = grey ? '#b9bfcc' : GRN;
  return (
    <g opacity={o}>
      {fill && <rect x={x} y={y} width={s} height={s} fill={base} fillOpacity={0.28 * ease(f, fillAt, 8)} />}
      {(Object.keys(sides) as Side[]).map((k, i) => {
        const [a, b, c2, d] = sides[k];
        const q = Math.min(1, Math.max(0, p * 4 - i));
        if (q <= 0) return null;
        let col = base;
        let op = 1;
        const kk = kill[k];
        if (kk) {
          if (f >= kk[0]) { col = RED; op = 0.6 + 0.4 * Math.sin((f - kk[0]) / 3) ** 2; }
          if (f >= kk[1]) op = 1 - ease(f, kk[1], 10);
          if (f >= kk[1] + 10) return null;
        }
        return <line key={k} x1={a} y1={b} x2={a + (c2 - a) * q} y2={b + (d - b) * q} stroke={col} strokeWidth={7} strokeLinecap="round" opacity={op} />;
      })}
    </g>
  );
};

/** A dashed "where could it go" square, visible for `dur` frames. */
const Ghost: React.FC<{ x: number; y: number; s: number; start: number; dur?: number }> = ({ x, y, s, start, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const o = ease(f, start, 4) * (1 - ease(f, start + dur - 4, 4));
  return <rect x={x + 8} y={y + 8} width={s - 16} height={s - 16} rx={10} fill={VIO} fillOpacity={0.14 * o} stroke={VIO} strokeWidth={5} strokeDasharray="12 10" opacity={o} />;
};

// ---------- the pre-pause example (7 squares, perimeter 12: no choice, not 40) ----------
const PRE: RC[] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]];
const PRE_LOOP: Pt[] = [[0, 0], [3, 0], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2]];
/** The outline as 12 unit steps (13 points, back at the start). */
const UNITS: Pt[] = (() => {
  const out: Pt[] = [];
  PRE_LOOP.forEach((p, i) => {
    const q = PRE_LOOP[(i + 1) % PRE_LOOP.length];
    const n = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
    for (let k = 0; k < n; k++) out.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
  });
  out.push(out[0]);
  return out;
})();
const INNER: [number, number, number, number][] = (() => {
  const S = new Set(PRE.map(([c, r]) => `${c},${r}`));
  const out: [number, number, number, number][] = [];
  PRE.forEach(([c, r]) => {
    if (S.has(`${c + 1},${r}`)) out.push([c + 1, r, c + 1, r + 1]);
    if (S.has(`${c},${r + 1}`)) out.push([c, r + 1, c + 1, r + 1]);
  });
  return out;
})();

/** The example shape: squares, inner sides (white, then violet dashed from `innerAt`), outline drawn on to `outline` (0..1). */
const Pre: React.FC<{ x0: number; y0: number; cell: number; outline?: number; innerAt?: number }> = ({ x0, y0, cell, outline = 1, innerAt = INF }) => {
  const f = useCurrentFrame();
  const px = (x: number) => x0 + x * cell;
  const py = (y: number) => y0 + y * cell;
  const d = `M ${PRE_LOOP.map(([x, y]) => `${px(x)} ${py(y)}`).join(' L ')} Z`;
  const vio = f >= innerAt;
  return (
    <g>
      {PRE.map(([c, r]) => <rect key={`${c}${r}`} x={px(c)} y={py(r)} width={cell} height={cell} fill={GRN} fillOpacity={0.3} />)}
      {INNER.map(([a, b, c, e], i) => (
        <line key={i} x1={px(a)} y1={py(b)} x2={px(c)} y2={py(e)} stroke={vio ? VIO : '#fff'} strokeWidth={vio ? 7 : 4} strokeDasharray={vio ? '12 9' : undefined} opacity={vio ? ease(f, innerAt, 10) : 1} />
      ))}
      {outline > 0 && <path d={d} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outline} />}
    </g>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m1b?: number; m1c?: number; m2?: number; m3?: number }> = ({ x = 780, y = 150, w, m1 = INF, m1b = INF, m1c = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A flat shape is made of {mk(m1, '1 by 1')} squares joined {mk(m1b, 'edge to edge')}, with {mk(m1c, 'full sides')} touching. Its perimeter is {mk(m2, '40')}. What is the {mk(m3, 'smallest number')} of squares it can have?
    </div>
  );
};
const CHOICES = ['10', '18', '19', '20', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const bc = green ? OK : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${bc}`, borderRadius: 18, padding: '6px 20px', fontSize: 52, fontWeight: 800, display: 'flex', alignItems: 'baseline', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MUT, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start?: number; center?: boolean }> = ({ x, y, start = 0, center = true }) => (
  <Label x={x} y={y} start={start} size={48} weight={700} color={MUT} center={center}>just an example</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = Math.min(12, Math.max(0, (f - 6) / 8));
  const i = Math.min(11, Math.floor(t));
  const a = UNITS[i], b = UNITS[i + 1];
  const cell = 120, x0 = 480, y0 = 230;
  const dx = x0 + (a[0] + (b[0] - a[0]) * (t - i)) * cell;
  const dy = y0 + (a[1] + (b[1] - a[1]) * (t - i)) * cell;
  const dotO = ease(f, 0, 6) * (1 - ease(f, 112, 10));
  return (
    <>
      <Stage>
        <Pre x0={x0} y0={y0} cell={cell} outline={t / 12} />
        <circle cx={dx} cy={dy} r={17} fill={C.ink} stroke="#fff" strokeWidth={5} opacity={dotO} />
      </Stage>
      <Tag x={x0 + 1.5 * cell} y={620} start={10} />
      <P x={980} y={290} size={80} parts={[['perimeter ', wf(scene, 0, 'perimeter')], ['40', wf(scene, 0, 'forty')]]} />
      <P x={980} y={420} size={96} color={VIO} parts={[['?', wf(scene, 0, 'how few')], [' squares', wf(scene, 0, 'squares')]]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cell = 120 - 30 * k, x0 = 480 - 390 * k, y0 = 230 + 20 * k;
  const pulses = sq(scene, 3, 'ten eighteen nineteen twenty twenty');
  const pair = wf(scene, 1, 'edge to edge');
  const corner = wf(scene, 1, 'along');
  const sq1 = (x: number, y: number, o: number) => <rect x={x} y={y} width={60} height={60} fill={GRN} fillOpacity={0.35 * o} stroke={GRN} strokeWidth={5} opacity={o} />;
  return (
    <>
      <Stage>
        <Pre x0={x0} y0={y0} cell={cell} />
        {sq1(800, 625, ease(f, pair, 8))}
        {sq1(860, 625, ease(f, pair, 8))}
        {sq1(800, 711, ease(f, corner, 8))}
        {sq1(860, 771, ease(f, corner, 8))}
      </Stage>
      <Tag x={x0 + 1.5 * cell} y={y0 + 3 * cell + 20} />
      <QCard w={1100} m1={wf(scene, 1, 'one by one')} m1b={pair} m1c={wf(scene, 1, 'full sides')} m2={wf(scene, 2, 'forty')} m3={wf(scene, 2, 'smallest number')} />
      <ChoiceRow x={780} y={500} pulses={pulses} />
      <Label x={1000} y={624} start={pair} size={52} color={OK} center={false}>full sides ✓</Label>
      <Label x={1000} y={740} start={wf(scene, 1, 'full sides')} size={52} color={RED} center={false}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}><Ex />corner only</span></Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const inner = wf(scene, 0, 'touch');
  return (
    <>
      <Stage>
        <Pre x0={90} y0={250} cell={90} innerAt={inner} />
      </Stage>
      <Tag x={225} y={540} />
      <QCard w={1100} />
      <ChoiceRow x={780} y={500} />
      <Label x={60} y={620} start={inner} size={48} color={VIO} center={false}>inner sides: not counted</Label>
      <Label x={60} y={690} start={wf(scene, 0, 'perimeter')} size={48} color={GRN} center={false}>outline = perimeter</Label>
      <Chip x={780} y={615} start={wf(scene, 1, "don't know")} color={VIO} soft size={52}>shape = ?</Chip>
      <Chip x={780} y={732} start={wf(scene, 1, 'few')} color={GRN} size={52}>fewest squares</Chip>
    </>
  );
};

// ---------- triangles (the variant): a clump of 4 ----------
const Clump: React.FC<{ ax: number; ay: number; u: number }> = ({ ax, ay, u }) => {
  const h = 0.866 * 2 * u;
  const L: Pt = [ax - u, ay + h], R: Pt = [ax + u, ay + h], A: Pt = [ax, ay];
  const m1: Pt = [ax - u / 2, ay + h / 2], m2: Pt = [ax + u / 2, ay + h / 2], m3: Pt = [ax, ay + h];
  const pts = (q: Pt[]) => q.map((p) => p.join(',')).join(' ');
  return (
    <g>
      <polygon points={pts([A, L, R])} fill={GRN} fillOpacity={0.3} />
      <polygon points={pts([m1, m2, m3])} fill="none" stroke="#fff" strokeWidth={4} />
      <polygon points={pts([A, L, R])} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" />
    </g>
  );
};
/** One triangle: fill, three inset sides that draw on; a side in `kill` [red, gone] flashes red and vanishes. */
const Tri: React.FC<{ pts: [Pt, Pt, Pt]; fillAt: number; sidesAt: number; end?: number; kill?: Partial<Record<0 | 1 | 2, [number, number]>> }> = ({ pts, fillAt, sidesAt, end = INF, kill = {} }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end - 8, 8);
  if (f < fillAt || o <= 0) return null;
  const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
  const q = pts.map(([x, y]): Pt => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.8]);
  const p = ease(f, sidesAt, 24);
  return (
    <g opacity={o}>
      <polygon points={pts.map((a) => a.join(',')).join(' ')} fill={GRN} fillOpacity={0.28 * ease(f, fillAt, 8)} />
      {([0, 1, 2] as const).map((i) => {
        const a = q[i], b = q[(i + 1) % 3];
        const w = Math.min(1, Math.max(0, p * 3 - i));
        if (w <= 0) return null;
        let col = GRN;
        let op = 1;
        const kk = kill[i];
        if (kk) {
          if (f >= kk[0]) { col = RED; op = 0.6 + 0.4 * Math.sin((f - kk[0]) / 3) ** 2; }
          if (f >= kk[1]) op = 1 - ease(f, kk[1], 10);
          if (f >= kk[1] + 10) return null;
        }
        return <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * w} y2={a[1] + (b[1] - a[1]) * w} stroke={col} strokeWidth={7} strokeLinecap="round" opacity={op} />;
      })}
    </g>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1240} />
    <ChoiceRow x={60} y={500} />
    <Stage>
      <Pre x0={100} y0={628} cell={66} />
    </Stage>
    <Tag x={420} y={690} center={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      Now the pieces are triangles with every side of length 1, joined edge to edge with full sides touching. The perimeter is 24. What is the smallest number of triangles?
    </div>
    <Stage>
      <Clump ax={260} ay={500} u={130} />
    </Stage>
    <Tag x={520} y={640} center={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: grow the shape ----------
const GX = (c: number) => 200 + c * 140;
const GY = (r: number) => 200 + r * 140;
const S = 140;
const SolGrow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const aFill = wf(scene, 1, 'first square', 1);
  const aSides = wf(scene, 1, 'perimeter');
  const four = wf(scene, 1, 'four');
  const join = wf(scene, 2, 'join');
  const bSides = wf(scene, 2, 'brings');
  const plus4 = wf(scene, 2, 'four sides');
  const touch = wf(scene, 3, 'touch');
  const gone = wf(scene, 3, 'disappear');
  const minus = wf(scene, 3, 'minus two');
  const six = wf(scene, 3, 'just two', 1);
  const hop = wf(scene, 4, 'touch');
  const cT = wf(scene, 4, 'adds two');
  const eight = wf(scene, 4, 'adds two', 1);
  const nT = wf(scene, 5, 'touches');
  const nRed = wf(scene, 5, 'or more', 1);
  const nGone = wf(scene, 5, 'disappear');
  const bOff = 120 * (1 - ease(f, join, 24));
  const spots: RC[] = [[0, 0], [1, 1], [0, 3], [1, 2]];
  return (
    <>
      <Stage>
        <Ghost x={GX(0)} y={GY(1)} s={S} start={wf(scene, 0, 'build')} dur={aFill + 4 - wf(scene, 0, 'build')} />
        <Sq x={GX(0)} y={GY(1)} s={S} fillAt={aFill} sidesAt={aSides} kill={{ b: [touch, gone], r: [nRed, nGone] }} />
        <Sq x={GX(0)} y={GY(2) + bOff} s={S} fillAt={join} sidesAt={bSides} kill={{ t: [touch, gone], r: [cT + 4, cT + 24] }} />
        {spots.map(([c, r], i) => <Ghost key={i} x={GX(c)} y={GY(r)} s={S} start={hop + i * 18} />)}
        <Sq x={GX(1)} y={GY(2)} s={S} fillAt={cT} kill={{ l: [cT + 4, cT + 24], t: [nRed, nGone] }} />
        <Sq x={GX(1)} y={GY(1)} s={S} fillAt={nT} kill={{ l: [nRed, nGone], b: [nRed, nGone] }} />
      </Stage>
      <Counter start={wf(scene, 0, 'build')} vals={[[four, 4], [six + 4, 6], [eight + 4, 8]]} />
      <P x={780} y={300} end={L(3)} size={64} parts={[['+4', plus4], [' sides', wf(scene, 2, 'sides')]]} />
      <P x={780} y={300} end={L(4)} size={64} parts={[['4', wf(scene, 3, 'four')], [r_(' − '), minus], [r_('2'), wf(scene, 3, 'minus two', 1)], [' = ', wf(scene, 3, 'is')], [g_('2'), six]]} />
      <Chip x={780} y={300} start={eight} end={L(5)} color={VIO} size={60}>+2 at most</Chip>
      <Label x={780} y={400} start={nT} size={52} color={VIO} center={false}>touches 2 squares</Label>
      <P x={780} y={300} size={64} parts={[['+4', nT], [r_(' − 4'), nGone], [' = ', wf(scene, 5, "doesn't")], [g_('0'), wf(scene, 5, "doesn't")]]} />
    </>
  );
};

// ---------- solution 1: count ----------
const ROW_X = 162, ROW_Y = 420, ROW_S = 84;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const four = wf(scene, 0, 'four');
  const nineteen = wf(scene, 3, 'nineteen');
  const chime = lineEnd(scene, 3);
  const rowAt = wf(scene, 4, 'put');
  const fills = range(19).map((i) => rowAt + i * 3);
  const rowDone = fills[18] + 8;
  const topT = wf(scene, 5, 'top');
  const botT = wf(scene, 5, 'bottom');
  const endT = wf(scene, 5, 'ends');
  const rx2 = ROW_X + 19 * ROW_S;
  const hl = (x1: number, y1: number, x2: number, y2: number, on: number, col: string) => (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, on, 10)} y2={y1 + (y2 - y1) * ease(f, on, 10)} stroke={col} strokeWidth={13} strokeLinecap="round" opacity={ease(f, on, 4)} />
  );
  return (
    <>
      <Stage>
        <Sq x={200} y={340} s={140} fillAt={wf(scene, 0, 'start')} sidesAt={wf(scene, 0, 'start')} end={rowAt} />
        {range(19).map((i) => {
          const o = ease(f, fills[i], 8);
          return o > 0 ? <rect key={i} x={ROW_X + i * ROW_S} y={ROW_Y} width={ROW_S} height={ROW_S} fill={GRN} fillOpacity={0.32 * o} stroke="#fff" strokeWidth={3} /> : null;
        })}
        <rect x={ROW_X} y={ROW_Y} width={19 * ROW_S} height={ROW_S} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, rowDone, 8)} />
        {hl(ROW_X, ROW_Y, rx2, ROW_Y, topT, VIO)}
        {hl(ROW_X, ROW_Y + ROW_S, rx2, ROW_Y + ROW_S, botT, VIO)}
        {hl(ROW_X, ROW_Y, ROW_X, ROW_Y + ROW_S, endT, RED)}
        {hl(rx2, ROW_Y, rx2, ROW_Y + ROW_S, endT, RED)}
      </Stage>
      <Counter start={four} vals={[[four, 4]]} end={rowAt} />
      <P x={780} y={290} end={rowAt} size={60} parts={[['need ', wf(scene, 0, 'need')], ['40', wf(scene, 0, 'forty')]]} />
      <P x={780} y={390} end={rowAt} size={60} parts={[['40 − 4', wf(scene, 0, "that's")], [' = ', wf(scene, 0, 'thirty')], [g_('36'), wf(scene, 0, 'thirty')]]} />
      <P x={780} y={490} end={rowAt} size={60} parts={[['36 ÷ 2', wf(scene, 1, 'two')], [' → at least ', wf(scene, 1, 'least')], [g_('18'), wf(scene, 1, 'eighteen')], [' new', wf(scene, 1, 'new')]]} />
      <P x={780} y={590} end={rowAt} size={72} parts={[['18', wf(scene, 2, 'add')], [' + 1', wf(scene, 2, 'first')], [' = ', wf(scene, 2, 'smallest')], ['?', wf(scene, 2, 'smallest'), nineteen], [g_('19'), nineteen], [g_(' squares'), wf(scene, 3, 'squares')]]} />
      <Badge x={1700} y={330} value="C" start={nineteen} end={rowAt} />
      <Confetti x={1700} y={330} start={nineteen} seed={19} />
      <ChoiceRow x={780} y={730} greenAt={nineteen} end={rowAt} />
      <Label x={960} y={320} start={topT} size={64} color={VIO}>19</Label>
      <Label x={960} y={522} start={botT} size={64} color={VIO}>19</Label>
      <Label x={100} y={432} start={endT} size={64} color={RED}>1</Label>
      <Label x={1796} y={432} start={endT} size={64} color={RED}>1</Label>
      <P x={960} y={640} center size={72} parts={[['19', wf(scene, 5, 'nineteen')], [' + 19', wf(scene, 5, 'nineteen', 0, 0, 1)], [r_(' + 1 + 1'), endT], [' = ', wf(scene, 5, 'makes')], [g_('40 ✓'), wf(scene, 5, 'forty')]]} />
      <Chime start={chime} />
    </>
  );
};

// ---------- solution 2: count the hidden sides ----------
/** n tiles in a snake (cols per row), joined by links. */
const Snake: React.FC<{ n: number; cols?: number; x0: number; y0: number; gap?: number; tile?: number; start: number; linksAt: number; end?: number }> = ({ n, cols = 7, x0, y0, gap = 90, tile = 60, start, linksAt, end = INF }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end - 8, 8);
  if (o <= 0) return null;
  const pos = (i: number): Pt => {
    const r = Math.floor(i / cols), k = i % cols;
    return [x0 + (r % 2 === 0 ? k : cols - 1 - k) * gap, y0 + r * gap];
  };
  return (
    <g opacity={o}>
      {range(n - 1).map((i) => {
        const a = pos(i), b = pos(i + 1);
        const e = ease(f, linksAt + i * 3, 6);
        return e > 0 ? <line key={`l${i}`} x1={a[0] + tile / 2} y1={a[1] + tile / 2} x2={b[0] + tile / 2} y2={b[1] + tile / 2} stroke={VIO} strokeWidth={10} strokeLinecap="round" opacity={e} /> : null;
      })}
      {range(n).map((i) => {
        const [x, y] = pos(i);
        const e = ease(f, start + i * 2, 8);
        return e > 0 ? <rect key={i} x={x} y={y} width={tile} height={tile} rx={6} fill={GRN} fillOpacity={0.55 * e} stroke={GRN} strokeWidth={5} opacity={e} /> : null;
      })}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const count = wf(scene, 0, 'count');
  const touchT = wf(scene, 1, 'touch');
  const hidesT = wf(scene, 1, 'hides');
  const twoT = wf(scene, 1, 'hides two', 1);
  const s2x = 340 + 110 * (1 - ease(f, wf(scene, 1, 'place'), 35));
  const ch = [0, 1, 2, 3].map((i) => 100 + i * 170);
  const chT = [L(2), L(2), wf(scene, 2, 'extra'), wf(scene, 2, 'one more')];
  const lk = [wf(scene, 2, 'links'), wf(scene, 2, 'extra square', 1), wf(scene, 2, 'join', 0, 0, 1)];
  const nineteen = wf(scene, 5, 'nineteen');
  const forty = wf(scene, 5, 'forty');
  return (
    <>
      <Stage>
        {/* L1: three loose squares, every side lit */}
        {[0, 1, 2].map((i) => <Sq key={i} x={120 + i * 210} y={330} s={130} fillAt={i * 8} sidesAt={count + i * 12} end={L(1)} />)}
        {/* L2: two squares join; the touching sides turn red and vanish */}
        <Sq x={200} y={330} s={140} fillAt={L(1)} sidesAt={wf(scene, 1, 'four')} end={L(2)} kill={{ r: [hidesT, twoT] }} />
        <Sq x={s2x} y={330} s={140} fillAt={L(1)} sidesAt={wf(scene, 1, 'four')} end={L(2)} kill={{ l: [hidesT, twoT] }} />
        {/* L3: a chain of four squares, three joins */}
        {ch.map((x, i) => <Sq key={i} x={x} y={360} s={100} fillAt={chT[i]} end={L(3)} />)}
        {lk.map((t, i) => (
          <g key={i} opacity={ease(f, t, 8) * (1 - ease(f, L(3) - 8, 8))}>
            <line x1={ch[i] + 100} y1={410} x2={ch[i + 1]} y2={410} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
            <circle cx={ch[i] + 135} cy={410} r={14} fill={VIO} />
          </g>
        ))}
        <Snake n={18} x0={110} y0={300} start={wf(scene, 3, 'eighteen')} linksAt={wf(scene, 3, 'seventeen')} end={L(5)} />
        <Snake n={19} x0={110} y0={300} start={nineteen} linksAt={wf(scene, 5, 'eighteen')} />
      </Stage>
      {/* L1 */}
      <P x={780} y={300} end={L(1)} size={60} parts={[['all the sides', wf(scene, 0, 'all')]]} />
      <P x={780} y={400} end={L(1)} size={60} parts={[[v_('− the hidden ones'), wf(scene, 0, 'take away')]]} />
      {/* L2 */}
      <P x={780} y={300} end={L(2)} size={60} parts={[['4', wf(scene, 1, 'four')], [' sides each', wf(scene, 1, 'sides')]]} />
      <P x={780} y={400} end={L(2)} size={60} parts={[['each join: ', wf(scene, 1, 'each')], [r_('−2 sides'), twoT]]} />
      <Label x={s2x} y={500} start={touchT} end={L(2)} size={48} color={MUT}>join</Label>
      {/* L3 */}
      <P x={780} y={300} end={L(3)} size={60} parts={[['1 join', wf(scene, 2, 'join')], [' → 2 squares', wf(scene, 2, 'two')]]} />
      <P x={780} y={400} end={L(3)} size={60} parts={[['each extra square: ', wf(scene, 2, 'extra')], [v_('+1 join'), wf(scene, 2, 'one more')]]} />
      {/* L4 */}
      <P x={780} y={290} end={L(5)} size={60} parts={[['18 squares', wf(scene, 3, 'eighteen')]]} />
      <P x={780} y={380} end={L(5)} size={60} parts={[['18 × 4', wf(scene, 3, "that's")], [' = ', wf(scene, 3, 'seventy')], ['72', wf(scene, 3, 'seventy')], [' sides', wf(scene, 3, 'sides')]]} />
      <P x={780} y={470} end={L(4)} size={60} parts={[[v_('17 joins'), wf(scene, 3, 'seventeen')], [' × 2 = ', wf(scene, 3, 'hiding')], [v_('34'), wf(scene, 3, 'thirty')], [' hidden', wf(scene, 3, 'thirty')]]} />
      {/* L5 */}
      <P x={780} y={470} end={L(5)} size={60} parts={[['72 − 34', wf(scene, 4, 'that')], [' = ', wf(scene, 4, 'leaves')], ['38', wf(scene, 4, 'thirty')], [' at most', wf(scene, 4, 'at most')]]} />
      <Chip x={780} y={570} start={wf(scene, 4, 'not enough')} end={L(5)} color={RED} size={60}><Ex size={52} color="#fff" />38 &lt; 40</Chip>
      <Label x={780} y={680} start={wf(scene, 4, 'fewer')} end={L(5)} size={52} color={VIO} center={false}>fewer squares → even less</Label>
      {/* L6 */}
      <P x={780} y={290} end={L(6)} size={60} parts={[['19 squares', nineteen]]} />
      <P x={780} y={380} end={L(6)} size={60} parts={[['19 × 4 = ', wf(scene, 5, 'seventy')], ['76', wf(scene, 5, 'seventy')], [' sides', wf(scene, 5, 'sides')]]} />
      <P x={780} y={470} end={L(6)} size={60} parts={[[v_('18 joins'), wf(scene, 5, 'eighteen')], [' × 2 = ', wf(scene, 5, 'hide')], [v_('36'), wf(scene, 5, 'thirty')]]} />
      <P x={780} y={580} end={L(6)} size={72} parts={[['76 − 36', wf(scene, 5, 'that')], [' = ', wf(scene, 5, 'leaves')], [g_('40 ✓'), forty]]} />
      <ChoiceRow x={780} y={730} start={L(5)} end={L(6)} greenAt={forty} />
      {/* L7 */}
      <Chip x={780} y={300} start={wf(scene, 6, 'when')} color={VIO} size={56}>When to use it</Chip>
      <Label x={780} y={420} start={wf(scene, 6, 'longest')} size={60} weight={800} center={false} w={800}>longest perimeter for a number of squares</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const TX = [50, 510, 970, 1430];
const TW = 440;
const TrapCard: React.FC<{ i: number; start: number; end?: number; value: string }> = ({ i, start, end = INF, value }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: TX[i], top: 140, width: TW, height: 600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>
      <div style={{ textAlign: 'center', fontSize: 84, fontWeight: 900, color: RED, lineHeight: 1.2, marginTop: 6 }}>{value}</div>
      <div style={{ position: 'absolute', right: 20, top: 26 }}><Ex size={56} /></div>
    </div>
  );
};
/** A row of 6 squares with a gap mark in the middle: "a long row". */
const LongRow: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  const xs = [0, 52, 104, 226, 278, 330].map((d) => x + d);
  return (
    <g opacity={o}>
      {xs.map((px, i) => <rect key={i} x={px} y={y} width={52} height={52} fill={GRN} fillOpacity={0.32} stroke="#fff" strokeWidth={3} />)}
      <rect x={x} y={y} width={156} height={52} fill="none" stroke={GRN} strokeWidth={6} />
      <rect x={x + 226} y={y} width={156} height={52} fill="none" stroke={GRN} strokeWidth={6} />
      {[0, 1, 2].map((i) => <circle key={i} cx={x + 176 + i * 20} cy={y + 26} r={6} fill={C.ink} />)}
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L5 = L(5);
  const cx = (i: number) => TX[i] + TW / 2;
  const tenT = wf(scene, 0, 'ten');
  const never = wf(scene, 0, 'never');
  const endsT = wf(scene, 2, 'ends');
  const twoEnds = wf(scene, 4, 'two ends');
  return (
    <>
      <TrapCard i={0} start={0} end={L5} value="10" />
      <TrapCard i={1} start={L(1)} end={L5} value="18" />
      <TrapCard i={2} start={L(2)} end={L5} value="20" />
      <TrapCard i={3} start={L(4)} end={L5} value="21" />
      <Stage>
        {/* 10: ten loose squares */}
        {range(10).map((i) => {
          const o = ease(f, tenT + 4 + i * 4, 8) * (1 - ease(f, L5 - 8, 8));
          return <rect key={i} x={TX[0] + 52 + (i % 5) * 70} y={280 + Math.floor(i / 5) * 70} width={56} height={56} fill={GRN} fillOpacity={0.32 * o} stroke={GRN} strokeWidth={5} opacity={o} />;
        })}
        {/* 18: a long row with a gap mark, its first square forgotten */}
        {range(6).map((i) => {
          const s = i === 0 ? wf(scene, 1, 'forgot') : wf(scene, 1, 'new') + i * 4;
          const o = ease(f, i === 0 ? L(1) + 8 : s, 8) * (1 - ease(f, L5 - 8, 8));
          const grey = i === 0 && f >= wf(scene, 1, 'forgot');
          if (i === 3) return <g key={i} opacity={o}>{[0, 1, 2].map((k) => <circle key={k} cx={TX[1] + 28 + i * 64 + 8 + k * 20} cy={328} r={6} fill={C.ink} />)}</g>;
          return o > 0 ? <rect key={i} x={TX[1] + 28 + i * 64} y={300} width={56} height={56} fill={grey ? '#b9bfcc' : GRN} fillOpacity={0.35 * o} stroke={grey ? RED : GRN} strokeWidth={5} strokeDasharray={grey ? '10 8' : undefined} opacity={o} /> : null;
        })}
        {/* 20 and 21: a long row */}
        <LongRow x={TX[2] + 29} y={312} start={L(2) + 8} end={L5} />
        <LongRow x={TX[3] + 29} y={312} start={L(4) + 8} end={L5} />
        {[0, 1].map((i) => <line key={i} x1={TX[2] + 29 + i * 382} y1={308} x2={TX[2] + 29 + i * 382} y2={368} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, endsT, 8) * (1 - ease(f, L(3) - 8, 8)) * (1 - ease(f, L5 - 8, 8))} />)}
      </Stage>
      {/* 10 */}
      <P x={cx(0)} y={440} center end={L5} size={56} parts={[['40 ÷ 4', wf(scene, 0, 'by four')]]} />
      <Label x={cx(0)} y={520} start={never} end={L5} size={52} color={RED}>not joined</Label>
      {/* 18 */}
      <P x={cx(1)} y={440} center end={L5} size={56} parts={[['18 new', wf(scene, 1, 'new')]]} />
      <Label x={cx(1)} y={520} start={wf(scene, 1, 'forgot')} end={L5} size={52} color={RED}>forgot first</Label>
      {/* 20, then the row of 20 has 42 */}
      <P x={cx(2)} y={400} center end={L(3)} size={56} parts={[['40 ÷ 2', wf(scene, 2, 'half')]]} />
      <Label x={cx(2)} y={470} start={endsT} end={L(3)} size={48} color={VIO}>forgot the ends</Label>
      <Label x={cx(2)} y={400} start={L(3)} end={L5} size={52}>20 in a row</Label>
      <P x={cx(2)} y={470} center end={L5} size={84} parts={[[r_('42'), wf(scene, 3, 'forty two')]]} />
      <Label x={cx(2)} y={590} start={wf(scene, 3, 'more')} end={L5} size={52} color={RED}>more than 40</Label>
      {/* 21 */}
      <Label x={TX[3] + 50} y={240} start={twoEnds} end={L5} size={48} color={RED}>+1</Label>
      <Label x={TX[3] + 390} y={240} start={twoEnds} end={L5} size={48} color={RED}>+1</Label>
      <P x={cx(3)} y={400} center end={L5} size={52} parts={[['(40 + 2)', wf(scene, 4, 'forty')], [' ÷ 2', wf(scene, 4, 'half')]]} />
      <P x={cx(3)} y={480} center end={L5} size={72} parts={[[r_('= 21'), wf(scene, 4, 'half')]]} />
      {/* the fix */}
      <Label x={960} y={250} start={wf(scene, 5, 'ends')} size={60} color={VIO}>the ends are already in the 40</Label>
      <P x={960} y={350} center size={80} parts={[['40 − 2', wf(scene, 5, 'take')], [' = 38', wf(scene, 5, 'thirty')]]} />
      <P x={960} y={470} center size={80} parts={[['38 ÷ 2', wf(scene, 5, 'thirty')], [' = ', wf(scene, 5, 'is')], [g_('19'), wf(scene, 5, 'nineteen')]]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 780, top: 150, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Now the pieces are {mk(wf(scene, 0, 'triangles'), 'triangles')}, and every side has {mk(wf(scene, 0, 'length one'), 'length 1')}. They are joined {mk(wf(scene, 1, 'edge to edge'), 'edge to edge')} with full sides touching. The {mk(wf(scene, 1, 'twenty four'), 'perimeter is 24')}. What is the {mk(wf(scene, 2, 'smallest number'), 'smallest number')} of triangles?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Clump ax={360} ay={240} u={150} />
    </Stage>
    <Tag x={360} y={540} />
    <VCard scene={scene} />
    <Chip x={780} y={520} start={wf(scene, 1, 'twenty four')} color={VIO} size={60}>perimeter 24</Chip>
    <Chip x={780} y={640} start={wf(scene, 2, 'triangles')} color={GRN} size={60}>fewest triangles?</Chip>
  </>
);

// ---------- variant answer ----------
const T1: [Pt, Pt, Pt] = [[200, 520], [350, 520], [275, 390]];
const T2: [Pt, Pt, Pt] = [[275, 390], [425, 390], [350, 520]];
const SH = 130, SY = 360, SB = SY + 112.58;
const SX = (i: number) => 212 + 65 * i;
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const three0 = wf(scene, 0, 'three');
  const newT = wf(scene, 1, 'new one');
  const brings = wf(scene, 1, 'brings');
  const three1 = wf(scene, 1, 'three');
  const touching = wf(scene, 1, 'touching');
  const gone = wf(scene, 1, 'hides two', 1);
  const adds = wf(scene, 1, 'adds one');
  const dx = 130 * (1 - ease(f, newT, 24));
  const t2: [Pt, Pt, Pt] = [[T2[0][0] + dx, T2[0][1]], [T2[1][0] + dx, T2[1][1]], [T2[2][0] + dx, T2[2][1]]];
  const t22 = wf(scene, 4, 'twenty two');
  const zig = wf(scene, 5, 'strip');
  const topT = wf(scene, 5, 'top');
  const botT = wf(scene, 5, 'bottom');
  const oneT = wf(scene, 5, 'one', 0, 0, 0);
  const tris = range(22).map((i): Pt[] => {
    const x0 = SX(i);
    return i % 2 === 0 ? [[x0, SB], [x0 + SH, SB], [x0 + SH / 2, SY]] : [[x0, SY], [x0 + SH, SY], [x0 + SH / 2, SB]];
  });
  const hl = (x1: number, y1: number, x2: number, y2: number, on: number, col: string) => (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, on, 14)} y2={y1 + (y2 - y1) * ease(f, on, 14)} stroke={col} strokeWidth={13} strokeLinecap="round" opacity={ease(f, on, 4)} />
  );
  return (
    <>
      <Stage>
        <Tri pts={T1} fillAt={wf(scene, 0, 'first triangle', 1)} sidesAt={wf(scene, 0, 'perimeter')} end={L(2)} kill={{ 1: [touching, gone] }} />
        <Tri pts={t2} fillAt={newT} sidesAt={brings} end={L(2)} kill={{ 2: [touching, gone] }} />
        <Tri pts={T1} fillAt={L(2)} sidesAt={L(2)} end={zig} />
        {tris.map((q, i) => {
          const o = ease(f, zig + i * 3, 8);
          return o > 0 ? <polygon key={i} points={q.map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.35 * o} stroke="#fff" strokeWidth={3} /> : null;
        })}
        <polygon points={[[SX(0), SB], [SX(0) + 65, SY], [SX(21) + SH, SY], [SX(21) + 65, SB]].map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, zig + 22 * 3, 8)} />
        {hl(SX(0) + 65, SY, SX(21) + SH, SY, topT, VIO)}
        {hl(SX(0), SB, SX(20) + SH, SB, botT, VIO)}
        {hl(SX(0), SB, SX(0) + 65, SY, wf(scene, 5, 'one'), RED)}
        {hl(SX(21) + SH, SY, SX(21) + 65, SB, wf(scene, 5, 'at each'), RED)}
      </Stage>
      <Counter start={wf(scene, 0, 'perimeter')} vals={[[three0, 3], [adds + 4, 4], [L(2), 3]]} end={zig} />
      <P x={780} y={290} end={L(2)} size={64} parts={[['+3', three1], [r_(' − 2'), gone], [' = ', adds], [g_('1'), wf(scene, 1, 'adds one', 1)]]} />
      <P x={780} y={290} end={zig} size={60} parts={[['24 − 3', wf(scene, 2, 'twenty four')], [' = ', wf(scene, 2, 'is')], [g_('21'), wf(scene, 2, 'twenty one')], [' more', wf(scene, 2, 'more')]]} />
      <P x={780} y={390} end={zig} size={60} parts={[['at least ', wf(scene, 2, 'at least')], ['21', wf(scene, 2, 'twenty one', 0, 0, 1)], [' new triangles', wf(scene, 2, 'new')]]} />
      <P x={780} y={510} end={zig} size={72} parts={[['21', wf(scene, 3, 'add')], [' + 1', wf(scene, 3, 'first')], [' = ', wf(scene, 3, 'smallest')], ['?', wf(scene, 3, 'smallest'), t22], [g_('22'), t22], [g_(' triangles'), wf(scene, 4, 'triangles')]]} />
      <Badge x={1745} y={700} value="22" start={t22} end={zig} />
      <Confetti x={1745} y={700} start={t22} seed={22} />
      <Label x={992} y={SY - 100} start={topT} size={64} color={VIO}>11</Label>
      <Label x={927} y={SB + 40} start={botT} size={64} color={VIO}>11</Label>
      <Label x={150} y={SY + 8} start={wf(scene, 5, 'one')} size={64} color={RED}>1</Label>
      <Label x={1762} y={SY + 8} start={wf(scene, 5, 'at each')} size={64} color={RED}>1</Label>
      <P x={960} y={650} center size={72} parts={[['11', wf(scene, 5, 'eleven')], [' + 11', wf(scene, 5, 'eleven', 0, 0, 1)], [r_(' + 1'), oneT], [r_(' + 1'), wf(scene, 5, 'at each')], [g_(' = 24 ✓'), wf(scene, 5, 'each')]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const s1 = wf(scene, 0, 'first square', 1);
  const s2 = wf(scene, 0, 'new square', 1);
  const n2 = wf(scene, 1, 'more');
  const s3 = wf(scene, 1, 'and');
  const six = wf(scene, 0, 'adds two', 1);
  const seq: [string, number][] = [['4', wf(scene, 1, 'one')], ['6', n2], ['8', s3], ['…', wf(scene, 1, 'twos')]];
  return (
    <>
      <Stage>
        <Sq x={160} y={300} s={140} fillAt={s1} end={L(1)} kill={{ r: [s2 + 4, s2 + 24] }} />
        <Sq x={300} y={300} s={140} fillAt={s2} end={L(1)} kill={{ l: [s2 + 4, s2 + 24] }} />
        {/* L2: one, two, three squares with 4, 6, 8 */}
        <Sq x={160} y={300} s={140} fillAt={L(1)} end={L(2)} kill={{ r: [n2 + 4, n2 + 24] }} />
        <Sq x={300} y={300} s={140} fillAt={n2} end={L(2)} kill={{ l: [n2 + 4, n2 + 24], r: [s3 + 4, s3 + 24] }} />
        <Sq x={440} y={300} s={140} fillAt={s3} end={L(2)} kill={{ l: [s3 + 4, s3 + 24] }} />
        {/* L3: five tiles in a row */}
        {range(5).map((i) => <Sq key={i} x={610 + i * 140} y={440} s={140} fillAt={wf(scene, 2, 'square') + i * 6} end={wf(scene, 2, 'happy', 0, -6)} />)}
      </Stage>
      <Chip x={780} y={300} start={wf(scene, 0, 'adds two')} end={L(1)} color={VIO} size={64}>+2 at most</Chip>
      <P x={780} y={420} end={six} size={60} parts={[['first square: ', s1], ['4', s1]]} />
      <P x={780} y={420} end={L(1)} size={60} parts={[['4 + 2 = ', six], [g_('6'), six]]} />
      <Label x={1230} y={300} start={wf(scene, 1, 'one')} end={wf(scene, 1, 'count')} size={56} color={MUT}>perimeter</Label>
      <Label x={1230} y={300} start={wf(scene, 1, 'count')} end={L(2)} size={56} color={MUT}>count in twos</Label>
      <div style={{ position: 'absolute', left: 1230, top: 400, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'pre', fontSize: 84, fontWeight: 900, color: VIO }}>
        <SeqItems items={seq} end={L(2)} />
      </div>
      <Label x={960} y={300} start={wf(scene, 2, 'grab')} end={wf(scene, 2, 'happy', 0, -6)} size={64} color={GRN}>grab some square tiles!</Label>
      <SignOff start={wf(scene, 2, 'happy', 0, -6)} text="Happy building!" />
    </>
  );
};
const SeqItems: React.FC<{ items: [string, number][]; end: number }> = ({ items, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{i > 0 ? ', ' : ''}{t}</span>
      ))}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-grow': SolGrow,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: an outline with no squares drawn in it ("? squares"), "perimeter 40". No answer, no choices.
export const Thumb: React.FC = () => {
  const cell = 130, x0 = 90, y0 = 60;
  const d = `M ${PRE_LOOP.map(([x, y]) => `${x0 + x * cell} ${y0 + y * cell}`).join(' L ')} Z`;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How low', 'can it', <span key="u" style={{ color: VIO }}>go?</span>]}>
      <svg width={700} height={620} viewBox="0 0 700 620">
        <path d={d} fill={GRN} fillOpacity={0.3} />
        <path d={d} fill="none" stroke={GRN} strokeWidth={30} strokeLinejoin="round" opacity={0.25} />
        <path d={d} fill="none" stroke={GRN} strokeWidth={12} strokeLinejoin="round" />
        <text x={285} y={212} fontSize={66} fontWeight={900} fontFamily="Nunito, sans-serif" textAnchor="middle" fill={VIO}>? squares</text>
        <text x={285} y={570} fontSize={84} fontWeight={900} fontFamily="Nunito, sans-serif" textAnchor="middle" fill={C.ink}>perimeter 40</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
