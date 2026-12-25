import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-robot-min-two-blocks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

/** Scene-relative frame where `phrase` (nth occurrence) is spoken in line i, estimated from its character position. */
const cue = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const L = s.lines[i];
  const t = L.text.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = t.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
  }
  return L.from + Math.round(6 + (L.frames - 18) * (idx / t.length)) + off;
};
/** Frames of several phrases said in order (each searched after the previous one). */
const seq = (s: Scene, i: number, phrases: string[], after = '') => {
  const L = s.lines[i];
  const t = L.text.toLowerCase();
  let pos = after ? t.indexOf(after.toLowerCase()) + after.length : 0;
  return phrases.map((p) => {
    const idx = t.indexOf(p.toLowerCase(), pos);
    if (idx < 0) throw new Error(`"${p}" not found after ${pos} in line ${i} of ${s.id}`);
    pos = idx + p.length;
    return L.from + Math.round(6 + (L.frames - 18) * (idx / t.length));
  });
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = 28, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: `8px ${pad}px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
// ---------- grid helpers ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const gp = (ox: number, oy: number, u: number) => (x: number, y: number): [number, number] => [ox + x * u, oy - y * u];
const dirCol = (d: string) => (d === 'R' ? GRN : VIO);
const Bd: React.FC<{ x: number; y: number; v: string; start: number; color?: string; r?: number; end?: number }> = ({ x, y, v, start, color = AMB, r = 32, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
      <circle r={r} fill={color} />
      <text textAnchor="middle" dy="0.35em" fontSize={48} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );
};
const Ring: React.FC<{ x: number; y: number; start: number; end?: number; r?: number; color?: string }> = ({ x, y, start, end = INF, r = 40, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.12 * Math.sin((f - start) / 4);
  return <circle cx={x} cy={y} r={r * k} fill="none" stroke={color} strokeWidth={7} opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};
const Arr: React.FC<{ dir: 'R' | 'U'; size: number; color?: string }> = ({ dir, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <path d={dir === 'R' ? 'M14 50 H84 M58 24 L86 50 L58 76' : 'M50 86 V16 M24 42 L50 14 L76 42'} stroke={color ?? dirCol(dir)} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- figure: one street grid for the whole video ----------
const GREYL = '#c5cad8';
const GREYP = '#9aa3b8';
type Sg = { d: 'R' | 'U'; n: number; x: number; y: number };
const mkSegs = (first: 'R' | 'U', lens: number[]): Sg[] => {
  let x = 0, y = 0, d = first;
  return lens.map((n) => {
    const s = { d, n, x, y };
    if (d === 'R') x += n; else y += n;
    d = d === 'R' ? 'U' : 'R';
    return s;
  });
};
const GOOD = mkSegs('R', [3, 2, 2, 4, 3, 2]);
const BAD = mkSegs('R', [2, 3, 1, 5, 5]);
const CORE = mkSegs('R', [4, 3, 4, 5]);
const FULL = mkSegs('U', [2, 3, 3, 3, 3, 2]);
const G8 = { ox: 150, oy: 800, u: 84, n: 8 };
type Geo = { ox: number; oy: number; u: number; n: number };
const gpt = (g: Geo) => gp(g.ox, g.oy, g.u);

const Streets: React.FC<{ g?: Geo; flag?: boolean }> = ({ g = G8, flag = false }) => {
  const { ox, oy, u, n } = g;
  return (
    <g>
      {range(n + 1).map((i) => <line key={`v${i}`} x1={ox + i * u} y1={oy} x2={ox + i * u} y2={oy - n * u} stroke={GREYL} strokeWidth={3} />)}
      {range(n + 1).map((i) => <line key={`h${i}`} x1={ox} y1={oy - i * u} x2={ox + n * u} y2={oy - i * u} stroke={GREYL} strokeWidth={3} />)}
      {range(n + 1).flatMap((y) => range(n + 1).map((x) => <circle key={`${x}-${y}`} cx={ox + x * u} cy={oy - y * u} r={5} fill={GREYL} />))}
      <circle cx={ox} cy={oy} r={14} fill={C.ink} />
      <circle cx={ox + n * u} cy={oy - n * u} r={14} fill={C.ink} />
      <text x={ox} y={oy + 62} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>(0,0)</text>
      <text x={ox + n * u} y={oy - n * u - (flag ? 70 : 26)} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>({n},{n})</text>
      {flag && (
        <g transform={`translate(${ox + n * u} ${oy - n * u})`}>
          <line x1={0} y1={0} x2={0} y2={-48} stroke={C.ink} strokeWidth={5} />
          <path d="M0 -48 L-34 -36 L0 -24 Z" fill={RED} />
        </g>
      )}
    </g>
  );
};

/** Runs drawn from corner to corner. `starts[i]` = frame run i begins; `prog` (in steps) overrides. */
const RunPath: React.FC<{ segs: Sg[]; g?: Geo; starts?: number[]; dur?: number; prog?: number; lw?: number; o?: number; col?: (i: number, f: number) => string; dash?: number[]; end?: number; from?: number }> = ({
  segs, g = G8, starts = [], dur = 14, prog, lw = 12, o = 1, col, dash = [], end = INF, from = 0,
}) => {
  const f = useCurrentFrame();
  if (f >= end || f < from) return null;
  let cum = 0;
  return (
    <g opacity={o * (1 - ease(f, end - 6, 6))}>
      {segs.map((s, i) => {
        const p = prog !== undefined ? Math.max(0, Math.min(1, (prog - cum) / s.n)) : ease(f, starts[i] ?? INF, dur);
        cum += s.n;
        if (p <= 0.001) return null;
        const x1 = g.ox + s.x * g.u, y1 = g.oy - s.y * g.u;
        const L = s.n * g.u * p;
        const dash1 = dash.includes(i);
        return <line key={i} x1={x1} y1={y1} x2={x1 + (s.d === 'R' ? L : 0)} y2={y1 - (s.d === 'U' ? L : 0)} stroke={col ? col(i, f) : dirCol(s.d)} strokeWidth={lw} strokeLinecap={dash1 ? 'butt' : 'round'} strokeDasharray={dash1 ? `${lw * 1.6} ${lw * 1.2}` : undefined} />;
      })}
    </g>
  );
};
/** Halo behind one run (first / last run highlight). */
const Halo: React.FC<{ s: Sg; g?: Geo; start: number; end?: number }> = ({ s, g = G8, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = g.ox + s.x * g.u, y1 = g.oy - s.y * g.u;
  return <line x1={x1} y1={y1} x2={x1 + (s.d === 'R' ? s.n * g.u : 0)} y2={y1 - (s.d === 'U' ? s.n * g.u : 0)} stroke={AMB} strokeWidth={34} strokeLinecap="round" opacity={0.45 * ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};
/** Length tag next to a run. */
const Tag: React.FC<{ s: Sg; g?: Geo; start: number; color?: string; end?: number }> = ({ s, g = G8, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mx = g.ox + (s.x + (s.d === 'R' ? s.n / 2 : 0)) * g.u + (s.d === 'U' ? 40 : 0);
  const my = g.oy - (s.y + (s.d === 'U' ? s.n / 2 : 0)) * g.u + (s.d === 'R' ? -40 : 0);
  const c = color ?? dirCol(s.d);
  return (
    <g transform={`translate(${mx} ${my}) scale(${pop(f, start)})`}>
      <circle r={30} fill="#fff" stroke={c} strokeWidth={5} />
      <text textAnchor="middle" dy="0.35em" fontSize={44} fontWeight={900} fill={c}>{s.n}</text>
    </g>
  );
};
const Robot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-3} y={-58} width={6} height={16} fill={C.ink} />
    <circle cy={-60} r={7} fill={AMB} />
    <rect x={-32} y={-42} width={64} height={52} rx={16} fill={VIO} />
    <circle cx={-12} cy={-20} r={9} fill="#fff" /><circle cx={12} cy={-20} r={9} fill="#fff" />
    <circle cx={-12} cy={-20} r={4} fill={C.ink} /><circle cx={12} cy={-20} r={4} fill={C.ink} />
    <circle cx={-20} cy={16} r={11} fill={C.ink} /><circle cx={20} cy={16} r={11} fill={C.ink} />
  </g>
);

// ---------- chips and strips ----------
type StripP = { dirs: string; x: number; y: number; start: number; size?: number; stagger?: number; end?: number; hollow?: boolean; ring?: number[]; ringAt?: number; dashed?: number[]; pairs?: number[]; pairsAt?: number[]; ringColor?: string };
const Strip: React.FC<StripP> = ({ dirs, x, y, start, size = 84, stagger = 6, end = INF, hollow = false, ring = [], ringAt = INF, dashed = [], pairs = [], pairsAt = [], ringColor = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const step = size + 14;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {pairs.map((i, k) => f >= (pairsAt[k] ?? INF) && <div key={`p${i}`} style={{ position: 'absolute', left: i * step - 10, top: -10, width: 2 * step - 4, height: size + 20, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 24, opacity: ease(f, pairsAt[k], 8) }} />)}
      {dirs.split('').map((d, i) => {
        const col = hollow ? '#aab1c4' : dirCol(d);
        const dash = dashed.includes(i);
        return (
          <div key={i} style={{ position: 'absolute', left: i * step, top: 0, width: size, height: size, boxSizing: 'border-box', borderRadius: 16, border: `${dash || hollow ? 5 : 4}px ${dash || hollow ? 'dashed' : 'solid'} ${col}`, background: hollow ? 'transparent' : d === 'R' ? C.primarySoft : C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start + i * stagger)})` }}>
            <Arr dir={d as 'R' | 'U'} size={size * 0.62} color={col} />
          </div>
        );
      })}
      {ring.map((i) => f >= ringAt && <div key={`r${i}`} style={{ position: 'absolute', left: i * step - 9, top: -9, width: size + 18, height: size + 18, boxSizing: 'border-box', border: `7px solid ${ringColor}`, borderRadius: 22, opacity: ease(f, ringAt, 8) }} />)}
    </div>
  );
};

// ---------- cards, choices, table ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; n?: number; a?: number; b?: number; m3?: number; m4?: number; hl?: boolean }> = ({ x, y, w, sz, n = 8, a = INF, b = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      A path goes from {mk(a, '(0,0)')} to {mk(b, `(${n},${n})`)} using {2 * n} steps of length 1, each to the right or up.{' '}
      {mk(m3, 'A run is a longest block of steps in the same direction.')} How many such paths have {mk(m4, <>every run of length at least 2</>)}?
    </div>
  );
};
const CH = ['63', '82', '126', '145', '208'];
const Choices: React.FC<{ x: number; y: number; w?: number; size?: number; pulses?: number[]; red?: ([number, number] | undefined)[]; okAt?: number; start?: number }> = ({ x, y, w = 940, size = 48, pulses = [], red = [], okAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const rr = red[i];
        const isRed = rr !== undefined && f >= rr[0] && f < rr[1];
        const ok = i === 4 && f >= okAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: ok ? OK : isRed ? '#fdecec' : C.card, color: ok ? '#fff' : isRed ? RED : C.ink, border: `4px solid ${ok ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (ok ? Math.min(1.1, pop(f, okAt)) : 1)})` }}>
            <span style={{ opacity: 0.55, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{ok ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** "ways to split N" table (runs 1..k). Values show at `at[i]`, "?" before. `lit[i]` = [from, to) highlight. */
const SplitTable: React.FC<{ x?: number; y?: number; cols?: number[]; label?: string; vals: number[]; at?: number[]; lit?: [number, number][]; start?: number }> = ({ x = 920, y = 120, cols = [1, 2, 3, 4], label = 'ways to split 8', vals, at: att = [], lit = [], start = 0 }) => {
  const f = useCurrentFrame();
  const LW = 340, CW = 140, H = 66;
  const cell = (i: number, content: React.ReactNode, top: number, strong: boolean) => {
    const on = lit[i] && f >= lit[i][0] && f < lit[i][1];
    return (
      <div key={`${top}${i}`} style={{ position: 'absolute', left: LW + i * CW, top, width: CW - 8, height: H, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${on ? AMB : 'transparent'}`, background: on ? 'rgba(245,159,10,0.16)' : strong ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: strong ? C.ink : MET }}>{content}</div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: LW + cols.length * CW, height: 2 * H + 8, ...fadeUp(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: H, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: MET }}>runs</div>
      <div style={{ position: 'absolute', left: 0, top: H + 8, height: H, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800 }}>{label}</div>
      {cols.map((c, i) => cell(i, c, 0, false))}
      {cols.map((c, i) => cell(i, f >= (att[i] ?? INF) ? <span style={{ color: OK, transform: `scale(${pop(f, att[i])})`, display: 'inline-block' }}>{vals[i]}</span> : '?', H + 8, true))}
    </div>
  );
};

const Switch: React.FC<{ x: number; y: number; color: string; flips: number[]; a: string; b: string }> = ({ x, y, color, flips, a, b }) => {
  const f = useCurrentFrame();
  const done = flips.filter((s) => f >= s);
  const cur = done.length % 2;
  const p = done.length === 0 ? 0 : cur + ((1 - cur) - cur) * (1 - ease(f, done[done.length - 1], 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900 }}>
      <span style={{ color: p < 0.5 ? color : MET }}>{a}</span>
      <div style={{ position: 'relative', width: 150, height: 66, borderRadius: 33, background: color, opacity: 0.9 }}>
        <div style={{ position: 'absolute', top: 7, left: 7 + p * 84, width: 52, height: 52, borderRadius: 26, background: '#fff' }} />
      </div>
      <span style={{ color: p >= 0.5 ? color : MET }}>{b}</span>
    </div>
  );
};

const Card2: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, textAlign: 'center', lineHeight: 1.15, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})` }}>{children}</div>
  );
};
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = true, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: ok ? OK : RED, transform: `scale(${pop(f, start)})` }}>{ok ? '✓' : '✗'}</div>;
};

const PX = 930;
const P8 = gpt(G8);
const RUNC = (segs: Sg[]) => (i: number) => dirCol(segs[i].d);
const GREYC = () => GREYP;
const NEUC = () => '#5d6a85';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(1, (f - 18) / 150)) * 12.2;
  // robot position along GOOD
  let cum = 0, rx = 0, ry = 0;
  for (const s of GOOD) {
    const d = Math.max(0, Math.min(s.n, p - cum));
    if (p >= cum) { rx = s.x + (s.d === 'R' ? d : 0); ry = s.y + (s.d === 'U' ? d : 0); }
    cum += s.n;
  }
  const [px, py] = P8(rx, ry);
  return (
    <>
      <Svg>
        <Streets flag />
        <RunPath segs={GOOD} prog={p} col={NEUC} lw={10} />
        <Robot x={px} y={py - 8} />
      </Svg>
      <Label x={1390} y={400} start={at(scene, 1)} size={96} weight={900}>How many <span style={{ color: VIO }}>routes</span>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const z1 = cue(scene, 1, 'zero, zero'), z2 = cue(scene, 1, 'eight, eight');
  const a = seq(scene, 1, ['sixteen steps']);
  const ch = at(scene, 3, 0.45);
  return (
    <>
      <Svg>
        <Streets />
        <Ring x={P8(0, 0)[0]} y={P8(0, 0)[1]} start={at(scene, 1, 0.2)} end={at(scene, 1, 0.2) + 50} r={34} />
        <Ring x={P8(8, 8)[0]} y={P8(8, 8)[1]} start={at(scene, 1, 0.45)} end={at(scene, 1, 0.45) + 50} r={34} />
      </Svg>
      <QCard x={PX - 10} y={118} w={950} sz={46} a={z1} b={z2} m3={at(scene, 2, 0.1)} m4={cue(scene, 3, 'every run')} />
      <Choices x={PX - 10} y={588} w={950} size={46} pulses={[0, 1, 2, 3, 4].map((i) => ch + i * 8)} />
      <Chip x={PX} y={790} start={4} end={at(scene, 1)} color={VIO} soft size={52}>Hi, I'm Vantee</Chip>
      <Chip x={PX} y={730} start={a[0]} color={C.ink} soft size={48}>16 steps</Chip>
      <Chip x={PX + 300} y={730} start={cue(scene, 1, 'right')} color={GRN} soft size={48}>→ 1</Chip>
      <Chip x={PX + 480} y={730} start={cue(scene, 1, 'up')} color={VIO} soft size={48}>↑ 1</Chip>
    </>
  );
};


// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const nums = seq(scene, 0, ['three', 'two', 'two', 'four', 'three', 'and two'], 'six runs:');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const works = cue(scene, 0, 'it works');
  const b = [L1 + 6, L1 + 24, L1 + 42, L1 + 58, L1 + 70];
  const bad = cue(scene, 1, 'just a single');
  const [sx, sy] = P8(2.5, 3);
  return (
    <>
      <Svg>
        <Streets />
        <Halo s={GOOD[0]} start={cue(scene, 2, 'first run')} />
        <Halo s={GOOD[5]} start={cue(scene, 2, 'last run')} />
        <RunPath segs={GOOD} starts={nums} dur={16} end={L1} />
        {GOOD.map((s, i) => <Tag key={i} s={s} start={nums[i] + 10} end={L1} />)}
        <RunPath segs={BAD} starts={b} dur={14} from={L1} end={L2} col={(i, f) => (i === 2 ? (f >= bad ? RED : dirCol('R')) : i < 2 ? dirCol(BAD[i].d) : GREYP)} />
        {BAD.slice(0, 3).map((s, i) => <Tag key={`b${i}`} s={s} start={i === 2 ? bad : b[i] + 10} end={L2} color={i === 2 ? RED : undefined} />)}
        <RunPath segs={GOOD} starts={[L2, L2, L2, L2, L2, L2]} dur={14} />
        {GOOD.map((s, i) => <Tag key={`g${i}`} s={s} start={L2 + 12} />)}
      </Svg>
      <Win from={0} to={L1}>
        <Chip x={PX} y={260} start={nums[5] + 20} color={GRN} soft size={72}>6 runs</Chip>
        <Mk x={PX + 330} y={240} start={works} />
      </Win>
      <Win from={L1} to={L2}>
        <Chip x={PX} y={260} start={bad} color={RED} soft size={64}>a run of 1 step</Chip>
        <Mk x={sx + 36} y={sy - 150} start={bad + 6} ok={false} size={90} />
      </Win>
      <Win from={L2}>
        <Label x={1390} y={300} start={L2 + 6} size={72} weight={900} w={880}>First and last runs count too</Label>
      </Win>
    </>
  );
};

// ---------- pause scenes ----------
const GP1: Geo = { ox: 90, oy: 660, u: 62, n: 8 };
const GP2: Geo = { ox: 100, oy: 640, u: 70, n: 6 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Streets g={GP1} /></Svg>
    <QCard x={660} y={130} w={720} sz={44} />
    <Choices x={660} y={690} w={800} size={36} />
    <Countdown scene={scene} seconds={5} x={1670} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: runs ----------
const SolRuns: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const lift = at(scene, 0, 0.45);
  const cs = [0, 1, 2, 3, 4, 5].map((i) => lift + i * 10);
  return (
    <>
      <Svg>
        <Streets />
        <RunPath segs={GOOD} starts={[0, 0, 0, 0, 0, 0]} dur={1} end={lift} />
        <RunPath segs={GOOD} starts={[0, 0, 0, 0, 0, 0]} dur={1} from={lift} o={0.22} />
      </Svg>
      <Win from={0} to={L2}>
        {GOOD.map((s, i) => <Chip key={i} x={PX + i * 148} y={150} start={cs[i]} color={dirCol(s.d)} size={48} pad={18}>{s.d === 'R' ? '→' : '↑'} {s.n}</Chip>)}
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={PX} y={330} size={72} parts={[[T`${gc(3)} + ${gc(2)} + ${gc(3)} = 8`, cue(scene, 1, 'right runs')]]} />
        <EqSplit x={PX} y={450} size={72} parts={[[T`${vc(2)} + ${vc(4)} + ${vc(2)} = 8`, cue(scene, 1, 'the up runs')]]} />
      </Win>
      <SplitTable vals={[1, 5, 6, 1]} start={L2 + 10} />
      <Card2 x={PX} y={340} w={880} h={130} start={cue(scene, 2, 'split eight')} color={AMB}>
        <span style={{ fontSize: 64 }}>8 = parts, each ≥ 2</span>
      </Card2>
    </>
  );
};

// ---------- solution 1: split eight ----------
const BW = 50;
const Bar: React.FC<{ x: number; y: number; parts: number[]; start: number; cols?: string[]; label?: string; lit?: [number, number] }> = ({ x, y, parts, start, cols = [C.blue, AMB, C.blue], label, lit }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let off = 0, k = 0;
  const on = lit && f >= lit[0] && f < lit[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: BW }}>
      {on && <div style={{ position: 'absolute', left: -12, top: -10, width: 8 * BW + 90 + 240, height: BW + 20, border: `6px solid ${AMB}`, borderRadius: 18, boxSizing: 'border-box' }} />}
      {parts.map((n, pi) => {
        const o0 = off;
        off += n * BW + 16;
        return range(n).map((j) => {
          k++;
          return <div key={`${pi}-${j}`} style={{ position: 'absolute', left: o0 + j * BW, top: 0, width: BW - 4, height: BW, borderRadius: 8, background: cols[pi % cols.length], transform: `scale(${pop(f, start + k * 2)})` }} />;
        });
      })}
      {label && <div style={{ position: 'absolute', left: off + 20, top: -18, whiteSpace: 'nowrap', opacity: ease(f, start + 12, 8) }}><Tex tex={label} size={56} color={C.ink} /></div>}
    </div>
  );
};
const SPL: [number, number][] = [[2, 6], [3, 5], [4, 4], [5, 3], [6, 2]];
const SolSplit: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const cell = [cue(scene, 0, 'one way'), cue(scene, 1, 'five ways'), cue(scene, 4, 'six'), cue(scene, 5, 'one way')];
  const n2 = seq(scene, 1, ['two', 'three', 'four', 'five', 'six'], 'first can be');
  const x5 = seq(scene, 6, ['one', 'five', 'six', 'one'], 'table:');
  const pul = (i: number): [number, number] => [x5[i], x5[i] + 34];
  const ex = cue(scene, 3, 'two extra');
  return (
    <>
      <Svg><Streets /></Svg>
      <SplitTable vals={[1, 5, 6, 1]} at={cell} lit={[pul(0), pul(1), pul(2), pul(3)]} />
      <Win from={0} to={Ls[1]}>
        <Bar x={PX} y={340} parts={[8]} start={cue(scene, 0, 'eight')} label="8" cols={[C.blue]} />
      </Win>
      <Win from={Ls[1]} to={Ls[3]}>
        {SPL.map(([a, b], i) => <Bar key={i} x={PX} y={310 + i * 74} parts={[a, b]} start={n2[i]} label={`${a} + ${b}`} lit={i === 0 || i === 4 ? [Ls[2] + 20, Ls[3]] : undefined} />)}
        <Label x={1700} y={420} start={Ls[2] + 20} size={120} color={AMB} weight={900}>≠</Label>
      </Win>
      <Win from={Ls[3]} to={Ls[4]}>
        {[0, 1, 2].map((i) => <Bar key={i} x={PX + i * 150} y={330} parts={[2]} start={cue(scene, 3, 'three parts') + i * 8} cols={[C.blue]} />)}
        <EqSplit x={PX} y={440} size={72} parts={[[T`8 - 6 = 2`, ex]]} />
        {[0, 1].map((i) => <Bar key={i} x={PX + i * 120} y={580} parts={[1]} start={ex + 8 + i * 6} cols={['#ff8a1f']} />)}
        <Label x={PX + 300} y={575} center={false} start={ex + 20} size={52} color='#ff8a1f'>2 extra steps</Label>
      </Win>
      <Win from={Ls[4]} to={Ls[5]}>
        <Label x={PX + 200} y={290} start={cue(scene, 4, 'same part')} size={52} color={AMB} weight={900}>same part</Label>
        {['4 + 2 + 2', '2 + 4 + 2', '2 + 2 + 4'].map((t, i) => <Eq key={i} x={PX + 60} y={360 + i * 84} start={cue(scene, 4, 'same part') + 6 + i * 8} tex={t} size={64} />)}
        <Label x={PX + 590} y={290} center={false} start={cue(scene, 4, 'different')} size={52} color={C.blue} weight={900}>different parts</Label>
        {['3 + 3 + 2', '3 + 2 + 3', '2 + 3 + 3'].map((t, i) => <Eq key={i} x={PX + 600} y={360 + i * 84} start={cue(scene, 4, 'different') + 10 + i * 8} tex={t} size={64} />)}
        <EqSplit x={PX + 200} y={650} size={72} parts={[[T`3 + 3 =`, cue(scene, 4, 'six') - 14], [T`6`, cue(scene, 4, 'six')]]} lastColor={OK} />
      </Win>
      <Win from={Ls[5]} to={Ls[6]}>
        <Bar x={PX} y={320} parts={[2, 2, 2, 2]} start={Ls[5] + 4} label="2 + 2 + 2 + 2" cols={[C.blue, AMB]} />
        <EqSplit x={PX} y={460} size={72} parts={[[T`5 \times 2 = 10 > 8`, cue(scene, 5, 'five parts')]]} />
        <Label x={PX} y={570} center={false} start={cue(scene, 5, 'at least ten')} size={64} color={RED} weight={900}>5 parts: impossible</Label>
      </Win>
    </>
  );
};

const LblNode: React.FC<{ tex: string; label: string; color: string; size?: number }> = ({ tex, label, color, size = 96 }) => (
  <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
    <Tex tex={tex} size={size} />
    <div style={{ fontSize: 48, color, fontWeight: 900 }}>{label}</div>
  </div>
);
const TBL0 = [-30, -30, -30, -30];

// ---------- solution 1: equal numbers of runs ----------
const SolSame: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2, 3].map((i) => at(scene, i));
  const rs = seq(scene, 2, ['one', 'two', 'three', 'four'], 'for');
  const rows = [[1, 1], [5, 25], [6, 36], [1, 1]];
  return (
    <>
      <Svg><Streets /></Svg>
      <SplitTable vals={[1, 5, 6, 1]} at={TBL0} />
      <Win from={0} to={Ls[1]}>
        <Strip dirs="RURU" x={PX} y={320} start={cue(scene, 0, 'so their')} size={76} stagger={2} />
        <Label x={PX + 400} y={330} center={false} start={cue(scene, 0, 'so their')} size={52} color={GRN} weight={900}>equal</Label>
        <Strip dirs="RURUR" x={PX} y={430} start={cue(scene, 0, 'numbers are')} size={76} stagger={2} />
        <Label x={PX + 490} y={440} center={false} start={cue(scene, 0, 'numbers are')} size={52} color={VIO} weight={900}>differ by 1</Label>
        <Strip dirs="RR" x={PX} y={540} start={cue(scene, 0, 'take turns')} size={76} hollow />
        <Label x={PX + 230} y={550} center={false} start={cue(scene, 0, 'take turns')} size={48} color={MET}>= one longer run</Label>
      </Win>
      <Win from={Ls[1]} to={Ls[2]}>
        <EqSplit x={PX + 40} y={360} size={96} parts={[
          [<LblNode key="a" tex={gc(5)} label="right split" color={GRN} />, cue(scene, 1, 'right split')],
          [T`\times`, cue(scene, 1, 'up split') - 10],
          [<LblNode key="b" tex={vc(5)} label="up split" color={VIO} />, cue(scene, 1, 'up split')],
          [T`= 25`, cue(scene, 1, 'twenty-five') - 8],
        ]} />
      </Win>
      <Win from={Ls[2]}>
        <Win from={0} to={Ls[3]}>
          {rows.map(([a, p], i) => <EqSplit key={i} x={PX + 60} y={320 + i * 78} size={60} parts={[[T`${gc(a)} \times ${vc(a)} = ${p}`, rs[i]]]} />)}
          <EqSplit x={PX + 60} y={650} size={72} parts={[[T`1 + 25 + 36 + 1 =`, cue(scene, 2, 'sum')], [T`63`, cue(scene, 2, 'sixty-three')]]} lastColor={OK} />
        </Win>
      </Win>
      <Win from={Ls[3]}>
        <Strip dirs="RURU" x={PX} y={330} start={cue(scene, 3, 'start right')} size={76} />
        <Label x={PX + 400} y={340} center={false} start={cue(scene, 3, 'start right')} size={52} color={MET} weight={800}>start right</Label>
        <Strip dirs="URUR" x={PX} y={440} start={cue(scene, 3, 'up')} size={76} />
        <Label x={PX + 400} y={450} center={false} start={cue(scene, 3, 'up')} size={52} color={MET} weight={800}>start up</Label>
        <EqSplit x={PX + 40} y={580} size={80} parts={[[T`2 \times 63 =`, cue(scene, 3, 'double')], [T`126`, cue(scene, 3, 'one hundred')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: one extra run ----------
const CardPair: React.FC<{ y?: number; a?: number; b?: number }> = ({ y = 680, a = 0, b = INF }) => (
  <>
    <Card2 x={PX} y={y} w={400} h={145} start={a} color={GRN}>
      <span style={{ fontSize: 60 }}>126</span><span style={{ fontSize: 44, color: MET }}>equal numbers</span>
    </Card2>
    <Card2 x={PX + 440} y={y} w={430} h={145} start={b} color={VIO}>
      <span style={{ fontSize: 60 }}>82</span><span style={{ fontSize: 44, color: MET }}>one extra run</span>
    </Card2>
  </>
);
const SolDiffer: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const c3 = cue(scene, 2, 'three and two');
  const c4 = cue(scene, 2, 'four and three');
  return (
    <>
      <Svg><Streets /></Svg>
      <SplitTable vals={[1, 5, 6, 1]} at={TBL0} />
      <CardPair a={4} b={cue(scene, 4, 'eighty-two') - 6} />
      <Win from={0} to={Ls[4]}>
        <Strip dirs="RUR" x={PX} y={290} start={6} size={70} ring={[0, 2]} ringAt={cue(scene, 0, 'start and end')} />
        <Label x={PX + 290} y={300} center={false} start={cue(scene, 0, 'must start')} size={50} color={GRN} weight={900}>only one possible start</Label>
      </Win>
      <Win from={Ls[4]}>
        <Strip dirs="URU" x={PX} y={290} start={Ls[4] + 4} size={70} />
        <Label x={PX + 290} y={300} center={false} start={Ls[4] + 8} size={50} color={VIO} weight={900}>one extra ↑ run</Label>
      </Win>
      <Win from={Ls[1]} to={Ls[3]}>
        <EqSplit x={PX} y={400} size={64} parts={[[T`5 \times 1 = 5`, cue(scene, 1, 'five times one')]]} />
        <Label x={PX + 450} y={410} center={false} start={cue(scene, 1, 'two right')} size={48} color={MET}>2 → runs, 1 ↑ run</Label>
      </Win>
      <Win from={Ls[2]} to={Ls[3]}>
        <EqSplit x={PX} y={480} size={64} parts={[[T`6 \times 5 = 30`, c3]]} />
        <Label x={PX + 450} y={490} center={false} start={c3} size={48} color={MET}>3 → , 2 ↑</Label>
        <EqSplit x={PX} y={560} size={64} parts={[[T`1 \times 6 = 6`, c4]]} />
        <Label x={PX + 450} y={570} center={false} start={c4} size={48} color={MET}>4 → , 3 ↑</Label>
      </Win>
      <Win from={Ls[3]} to={Ls[4]}>
        <EqSplit x={PX} y={440} size={72} parts={[[T`5 + 30 + 6 =`, cue(scene, 3, 'five plus')], [T`41`, cue(scene, 3, 'forty-one')]]} lastColor={OK} />
      </Win>
      <Win from={Ls[4]}>
        <EqSplit x={PX} y={440} size={72} parts={[[T`2 \times 41 =`, cue(scene, 4, 'forty-one more') - 20], [T`82`, cue(scene, 4, 'eighty-two')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, cue(scene, 0, 'plus'), 22);
  const end = lineEnd(scene, 0);
  const w208 = cue(scene, 0, 'two hundred eight', 0, 4);
  return (
    <>
      <Svg><Streets /></Svg>
      <Card2 x={PX - 20 + 50 * k} y={270} w={400} h={145} start={0} color={GRN}><span style={{ fontSize: 60 }}>126</span><span style={{ fontSize: 44, color: MET }}>equal numbers</span></Card2>
      <Card2 x={PX + 520 - 50 * k} y={270} w={430} h={145} start={0} color={VIO}><span style={{ fontSize: 60 }}>82</span><span style={{ fontSize: 44, color: MET }}>one extra run</span></Card2>
      <EqSplit x={1390} y={470} size={96} center parts={[[T`126 +`, cue(scene, 0, 'plus') - 24], [T`82 =`, cue(scene, 0, 'plus') + 4], [T`208`, w208]]} lastColor={OK} />
      <Chip x={1390} y={660} center start={w208 + 6} color={OK} size={104}>E · 208</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: corners ----------
const SX = 1060;
const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const cA = [cue(scene, 1, 'exactly two') + 20, cue(scene, 1, 'exactly two') + 70];
  const startX = cue(scene, 2, 'start'), endX = cue(scene, 2, 'the end');
  const [c1x, c1y] = P8(4, 0), [c2x, c2y] = P8(8, 3);
  const [f1x, f1y] = P8(3, 2), [f2x, f2y] = P8(6, 5);
  const ins = ease(f, 0, 10) * (1 - ease(f, Ls[1] - 8, 8));
  const flip = (a: number) => [a, a + 55, a + 100];
  return (
    <>
      <Svg>
        <Streets />
        <RunPath segs={CORE} starts={[Ls[1] + 4, Ls[1] + 24, Ls[1] + 44, Ls[1] + 62]} dur={16} end={Ls[2]} />
        <Ring x={c1x} y={c1y} start={cA[0]} end={Ls[2]} r={36} />
        <Ring x={c2x} y={c2y} start={cA[1]} end={Ls[2]} r={36} />
        <RunPath segs={FULL} starts={[Ls[2] + 4, Ls[2] + 20, Ls[2] + 36, Ls[2] + 50, Ls[2] + 64, Ls[2] + 78]} dur={14} dash={[0, 5]} from={Ls[2]} />
        <Ring x={f1x} y={f1y} start={Ls[2] + 40} r={36} />
        <Ring x={f2x} y={f2y} start={Ls[2] + 70} r={36} />
        <g opacity={ins}>
          <polyline points="960,420 1090,420 1090,290" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <polyline points="1090,420 1090,290" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <circle cx={1090} cy={420} r={34} fill="none" stroke={AMB} strokeWidth={7} />
          <polyline points="1560,420 1560,290 1690,290" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <polyline points="1560,290 1690,290" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Svg>
      <div style={{ opacity: ins }}>
        <Label x={1110} y={470} start={cue(scene, 0, 'mark only')} size={52} color={AMB} weight={900}>→ then ↑<br />marked</Label>
        <Label x={1620} y={470} start={cue(scene, 0, 'mark only') + 8} size={52} color={MET} weight={900}>↑ then →<br />not marked</Label>
      </div>
      <Win from={Ls[1]}>
        <Strip dirs="RURU" x={SX} y={290} start={Ls[1] + 30} size={84} pairs={[0, 2]} pairsAt={cA} />
        <Win from={Ls[2]} to={Ls[3] + 400}>
          <Strip dirs="U" x={SX - 98} y={290} start={startX} size={84} dashed={[0]} />
          <Strip dirs="R" x={SX + 4 * 98} y={290} start={endX} size={84} dashed={[0]} />
        </Win>
      </Win>
      <Win from={Ls[3]} to={Ls[4]}>
        <Strip dirs="RURURU" x={SX - 98} y={440} start={Ls[3] + 8} size={84} pairs={[0, 2, 4]} pairsAt={[Ls[3] + 20, Ls[3] + 28, Ls[3] + 36]} />
        <div style={{ position: 'absolute', left: SX - 98 + 4 * 98 - 10, top: 430, width: 2 * 98 - 4, height: 104, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 24, opacity: ease(f, Ls[3] + 30, 8) }} />
        <Label x={SX - 98} y={560} center={false} start={Ls[3] + 34} size={60} color={RED} weight={900}>3 marked corners</Label>
      </Win>
      <Win from={Ls[4]}>
        <Label x={PX} y={470} center={false} start={Ls[4] + 6} size={56} color={GRN} weight={900}>→ runs: 2 or 3</Label>
        <Switch x={PX + 560} y={462} color={GRN} flips={flip(Ls[4] + 40)} a="2" b="3" />
        <Label x={PX} y={600} center={false} start={Ls[4] + 6} size={56} color={VIO} weight={900}>↑ runs: 2 or 3</Label>
        <Switch x={PX + 560} y={592} color={VIO} flips={flip(Ls[4] + 75)} a="2" b="3" />
      </Win>
    </>
  );
};

// ---------- solution 2: squares ----------
const CornerTable: React.FC<{ x?: number; y?: number; waysAt: number[]; sqAt: number[] }> = ({ x = 920, y = 330, waysAt, sqAt }) => {
  const f = useCurrentFrame();
  const LW = 200, CW = 148, H = 64;
  const sums = ['0{+}1', '1{+}5', '5{+}6', '6{+}1', '1{+}0'], ways = [1, 6, 11, 7, 1], sq = [1, 36, 121, 49, 1];
  const box = (left: number, top: number, content: React.ReactNode, key: string, hi = false) => (
    <div key={key} style={{ position: 'absolute', left, top, width: CW - 8, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, borderRadius: 12, background: hi ? '#fff' : 'transparent' }}>{content}</div>
  );
  const lab = (top: number, t: string, c: string) => <div key={t} style={{ position: 'absolute', left: 0, top, height: H, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: c }}>{t}</div>;
  const rowY = [0, H + 6, 2 * (H + 6), 3 * (H + 6)];
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, 0, 8) }}>
      {lab(rowY[0], 'c', MET)}{lab(rowY[1], 'sum', MET)}{lab(rowY[2], 'ways', C.ink)}{lab(rowY[3], 'squared', VIO)}
      {range(5).map((i) => (
        <div key={i}>
          {box(LW + i * CW, rowY[0], <span style={{ color: MET }}>{i}</span>, 'h')}
          {f >= waysAt[i] && box(LW + i * CW, rowY[1], <Tex tex={sums[i]} size={48} color={MET} />, 's', true)}
          {f >= waysAt[i] && box(LW + i * CW, rowY[2], <span style={{ color: GRN, transform: `scale(${pop(f, waysAt[i])})`, display: 'inline-block' }}>{ways[i]}</span>, 'w', true)}
          {f >= sqAt[i] && box(LW + i * CW, rowY[3], <span style={{ color: VIO, transform: `scale(${pop(f, sqAt[i])})`, display: 'inline-block' }}>{sq[i]}</span>, 'q', true)}
        </div>
      ))}
    </div>
  );
};
const SolSquares: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const wa = seq(scene, 2, ['one', 'six', 'eleven', 'seven', 'and one'], 'corners:');
  const sa = seq(scene, 3, ['one', 'thirty-six', 'one hundred', 'forty-nine', 'and one'], 'number:');
  const t2 = cue(scene, 0, 'two runs'), t3 = cue(scene, 0, 'three runs');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <Streets />
        <RunPath segs={mkSegs('U', [8, 8])} starts={[wa[0] - 10, wa[0] + 12]} dur={20} lw={10} />
      </Svg>
      <SplitTable vals={[1, 5, 6, 1]} at={TBL0} lit={[[INF, INF], [t2, t2 + 60], [t3, t3 + 60], [INF, INF]]} />
      <Win from={0} to={Ls[2]}>
        <EqSplit x={PX + 20} y={380} size={80} parts={[[T`5 +`, cue(scene, 0, 'five ways') - 8], [T`6 =`, t3], [T`11`, cue(scene, 0, 'eleven')]]} lastColor={OK} />
      </Win>
      <Win from={Ls[1]} to={Ls[2]}>
        <EqSplit x={PX + 20} y={510} size={84} parts={[
          [<LblNode key="a" tex={gc(11)} label="right" color={GRN} size={84} />, cue(scene, 1, 'eleven for right')],
          [T`\times`, cue(scene, 1, 'times') ],
          [<LblNode key="b" tex={vc(11)} label="up" color={VIO} size={84} />, cue(scene, 1, 'for up')],
          [T`= 121`, cue(scene, 1, 'one hundred')],
        ]} />
      </Win>
      <Win from={Ls[2]}>
        <Label x={PX} y={282} center={false} start={Ls[2] + 6} size={48} color={MET} weight={800}>c corners → c or c + 1 runs</Label>
        <CornerTable y={335} waysAt={wa} sqAt={sa} />
      </Win>
      <Win from={Ls[4]}>
        <EqSplit x={PX} y={640} size={60} parts={[[T`1 + 36 + 121 + 49 + 1 =`, Ls[4] + 4], [T`208`, cue(scene, 4, 'two hundred eight')]]} lastColor={OK} />
        <Mk x={1830} y={612} start={end} size={80} />
        <Chime start={end} />
      </Win>
      <Card2 x={PX} y={738} w={380} h={80} start={Ls[5] + 6} color={VIO}><span style={{ fontSize: 44 }}>Runs: 2 cases</span></Card2>
      <Card2 x={PX + 410} y={738} w={500} h={80} start={cue(scene, 5, 'pick the corner')} color={GRN}><span style={{ fontSize: 44 }}>Corners: square, add</span></Card2>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const never = cue(scene, 3, 'never');
  return (
    <>
      <Choices x={380} y={100} w={1160} size={52} red={[[Ls[0], Ls[1]], [Ls[2], Ls[3]], [Ls[1], Ls[2]], [Ls[3], Ls[4]]]} okAt={never} />
      <Win from={0} to={Ls[1]}>
        <EqSplit x={960} y={270} size={80} center parts={[[rc('1 + 25 + 36 + 1 = 63'), cue(scene, 0, 'sixty-three')]]} />
        <Strip dirs="RURU" x={560} y={430} start={cue(scene, 0, 'equal')} size={90} />
        <Strip dirs="URUR" x={560} y={550} start={cue(scene, 0, 'only the paths') } size={90} hollow />
        <Label x={1020} y={565} center={false} start={cue(scene, 0, 'only the paths') + 12} size={56} color={RED} weight={900}>missing</Label>
      </Win>
      <Win from={Ls[1]} to={Ls[2]}>
        <EqSplit x={960} y={270} size={80} center parts={[[rc('2 \\times 63 = 126'), cue(scene, 1, 'one hundred')]]} />
        <Strip dirs="RUR" x={700} y={430} start={cue(scene, 1, 'no paths')} size={90} hollow />
        <Label x={1020} y={445} center={false} start={cue(scene, 1, 'no paths') + 12} size={56} color={RED} weight={900}>missing</Label>
      </Win>
      <Win from={Ls[2]} to={Ls[3]}>
        <EqSplit x={960} y={270} size={80} center parts={[[rc('2 \\times 41 = 82'), cue(scene, 2, 'eighty-two')]]} />
        <Strip dirs="RURU" x={560} y={430} start={cue(scene, 2, 'opposite')} size={90} hollow />
        <Label x={1020} y={445} center={false} start={cue(scene, 2, 'opposite') + 12} size={56} color={RED} weight={900}>equal numbers missing</Label>
      </Win>
      <Win from={Ls[3]} to={Ls[4]}>
        <EqSplit x={960} y={270} size={80} center parts={[[rc('63 + 82 = 145'), cue(scene, 3, 'one hundred forty-five')]]} />
        <EqSplit x={960} y={420} size={80} center parts={[[T`2 \times 63 + 82 = 208`, never]]} lastColor={OK} color={OK} />
      </Win>
      <Win from={Ls[4]} to={Ls[5]}>
        <Label x={960} y={230} start={Ls[4] + 4} size={64} weight={900}>equal numbers: 2 starts</Label>
        <Strip dirs="RURU" x={760} y={340} start={cue(scene, 4, 'either')} size={90} />
        <Strip dirs="URUR" x={760} y={470} start={cue(scene, 4, 'either') + 14} size={90} />
      </Win>
      <Win from={Ls[5]}>
        <Label x={960} y={230} start={Ls[5] + 4} size={64} weight={900}>one extra run: 1 start</Label>
        <Strip dirs="RUR" x={810} y={360} start={cue(scene, 5, 'no choice')} size={90} ring={[0]} ringAt={cue(scene, 5, 'goes first')} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const G6: Geo = { ox: 150, oy: 800, u: 105, n: 6 };
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; a?: number; b?: number; m4?: number }> = ({ x, y, w, sz, a = INF, b = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      A path goes from {mk(a, '(0,0)')} to {mk(b, '(6,6)')} using 12 steps of length 1, each to the right or up. How many such paths have {mk(m4, 'every run of length at least 2')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Streets g={G6} /></Svg>
    <VCard x={PX - 10} y={130} w={950} sz={48} a={cue(scene, 0, 'zero')} b={cue(scene, 0, 'six, six')} m4={cue(scene, 1, 'at least')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Streets g={GP2} /></Svg>
    <VCard x={600} y={140} w={760} sz={44} />
    <Countdown scene={scene} seconds={5} x={1670} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const c0 = seq(scene, 0, ['one way', 'three ways', 'one way'], 'split six:');
  const c0b = [c0[0], c0[1], cue(scene, 0, 'one way', 1)];
  const end = lineEnd(scene, 3);
  return (
    <>
      <Svg><Streets g={G6} /></Svg>
      <SplitTable cols={[1, 2, 3]} label="ways to split 6" vals={[1, 3, 1]} at={c0b} />
      <Eq x={PX + 340 + 40} y={272} start={cue(scene, 0, 'two parts')} tex={T`2+4,\; 3+3,\; 4+2`} size={48} color={MET} />
      <Win from={Ls[1]} to={Ls[4]}>
        <EqSplit x={PX} y={350} size={60} parts={[[T`1 \times 1 + 3 \times 3 + 1 \times 1 =`, cue(scene, 1, 'one plus nine')], [T`11`, cue(scene, 1, 'eleven')]]} lastColor={OK} />
        <EqSplit x={PX} y={430} size={64} parts={[[T`2 \times 11 =`, cue(scene, 1, 'double')], [T`22`, cue(scene, 1, 'twenty-two')]]} lastColor={OK} />
      </Win>
      <Win from={Ls[2]} to={Ls[4]}>
        <EqSplit x={PX} y={520} size={60} parts={[[T`3 \times 1 + 1 \times 3 =`, cue(scene, 2, 'three plus three')], [T`6`, cue(scene, 2, 'is six')]]} lastColor={OK} />
        <EqSplit x={PX} y={600} size={64} parts={[[T`2 \times 6 =`, cue(scene, 2, 'double')], [T`12`, cue(scene, 2, 'twelve')]]} lastColor={OK} />
      </Win>
      <Win from={Ls[3]} to={Ls[4]}>
        <EqSplit x={PX} y={700} size={72} parts={[[T`22 + 12 =`, Ls[3] + 4], [T`34`, cue(scene, 3, 'thirty-four')]]} lastColor={OK} />
      </Win>
      <Chip x={1650} y={690} start={cue(scene, 3, 'thirty-four') + 6} color={OK} size={88}>34</Chip>
      <Chime start={end} />
      <Win from={Ls[4]}>
        <Eq x={PX - 30} y={380} start={Ls[4] + 6} tex={T`(0{+}1)^2+(1{+}3)^2+(3{+}1)^2+(1{+}0)^2`} size={48} />
        <EqSplit x={PX} y={490} size={72} parts={[[T`1 + 16 + 16 + 1 =`, cue(scene, 4, 'one plus sixteen')], [T`34`, cue(scene, 4, 'thirty-four')]]} lastColor={OK} />
        <Mk x={1700} y={470} start={lineEnd(scene, 4) - 10} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const Ls = [0, 1, 2].map((i) => at(scene, i));
  const st = seq(scene, 0, ['describe', 'count', 'combine']);
  const steps = ['describe by runs', 'count the splits', 'combine → and ↑'];
  return (
    <>
      <Win from={0} to={Ls[1]}>
        {steps.map((t, i) => (
          <Card2 key={i} x={460} y={170 + i * 190} w={1000} h={150} start={st[i] - 8} color={i === 0 ? AMB : i === 1 ? C.blue : GRN}>
            <span style={{ fontSize: 72 }}>{i + 1}. {t}</span>
          </Card2>
        ))}
      </Win>
      <Win from={Ls[1]} to={Ls[2]}>
        <Label x={960} y={190} start={Ls[1] + 4} size={80} weight={900}>Which direction can start?</Label>
        <Strip dirs="RU" x={780} y={380} start={cue(scene, 1, 'direction')} size={100} />
        <Strip dirs="UR" x={780} y={520} start={cue(scene, 1, 'direction') + 16} size={100} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-runs': SolRuns,
  'sol1-split': SolSplit,
  'sol1-same': SolSame,
  'sol1-differ': SolDiffer,
  'sol1-answer': SolAnswer,
  'sol2-corners': SolCorners,
  'sol2-squares': SolSquares,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8x8 street grid, one good path in one colour, a robot on (5,2). No run lengths, no count.
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 56, oy: 580, u: 64, n: 8 };
  const P = gpt(g);
  const [rx, ry] = P(5, 2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two-Block', <span key="r" style={{ color: RED }}>Rule!</span>]}>
      <svg width={600} height={640} viewBox="0 0 600 640">
        <g>
          {range(9).map((i) => <line key={`v${i}`} x1={g.ox + i * g.u} y1={g.oy} x2={g.ox + i * g.u} y2={g.oy - 8 * g.u} stroke={GREYL} strokeWidth={4} />)}
          {range(9).map((i) => <line key={`h${i}`} x1={g.ox} y1={g.oy - i * g.u} x2={g.ox + 8 * g.u} y2={g.oy - i * g.u} stroke={GREYL} strokeWidth={4} />)}
        </g>
        <RunPath segs={GOOD} g={g} starts={[-30, -30, -30, -30, -30, -30]} dur={1} lw={16} col={() => GRN} />
        <circle cx={P(0, 0)[0]} cy={P(0, 0)[1]} r={17} fill={C.ink} />
        <circle cx={P(8, 8)[0]} cy={P(8, 8)[1]} r={17} fill={C.ink} />
        <Robot x={rx} y={ry - 14} s={1.5} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
