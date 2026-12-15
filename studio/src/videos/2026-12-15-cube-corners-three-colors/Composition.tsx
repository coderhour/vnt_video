import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-cube-corners-three-colors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const ERR = '#ef4343';
const GREY = '#c8ccd2';
const MUT = '#8d9ab3';
const RC = '#e8413c';
const BC = '#2f6fe4';
const GLOW = 'rgba(12,194,129,0.38)';
const PGLOW = 'rgba(123,97,255,0.42)';

type Pt = [number, number];
type Pts = Record<string, Pt>;
type G = { x: number; y: number; k: number };
type Edge = [string, string];
type Seg = [string, string, number, number?, string?]; // a, b, start, end, colour key (paint: R/W/B) or css colour (glow)
type Tag = [string, string, number, string, number?, number?]; // a, b, start, label, end, t along edge

// ---------- cube geometry ----------
const G0: G = { x: 420, y: 760, k: 1 };
const cubePts = (g: G): Pts => {
  const o: Pts = {};
  for (let c = 0; c < 8; c++) {
    const x = c & 1, y = (c >> 1) & 1, z = (c >> 2) & 1;
    o[`${x}${y}${z}`] = [g.x + g.k * (320 * x + 150 * y), g.y - g.k * (110 * y + 320 * z)];
  }
  return o;
};
const CUBE_E: Edge[] = (() => {
  const o: Edge[] = [];
  const k = (n: number) => `${n & 1}${(n >> 1) & 1}${(n >> 2) & 1}`;
  for (let c = 0; c < 8; c++) for (let b = 0; b < 3; b++) { const d = c ^ (1 << b); if (d > c) o.push([k(c), k(d)]); }
  return o;
})();
// named edges and where a label sits on them (t from a to b), chosen so labels never touch each other or a crossing
const EN: Record<string, { a: string; b: string; t: number; c: string }> = {
  TF: { a: '001', b: '101', t: 0.5, c: 'R' }, TR: { a: '101', b: '111', t: 0.5, c: 'W' },
  TB: { a: '011', b: '111', t: 0.5, c: 'W' }, TL: { a: '001', b: '011', t: 0.5, c: 'B' },
  BF: { a: '000', b: '100', t: 0.5, c: 'W' }, BR: { a: '100', b: '110', t: 0.5, c: 'R' },
  BB: { a: '010', b: '110', t: 0.5, c: 'B' }, BL: { a: '000', b: '010', t: 0.3, c: 'W' },
  VFL: { a: '000', b: '001', t: 0.5, c: 'W' }, VFR: { a: '100', b: '101', t: 0.7, c: 'B' },
  VBR: { a: '110', b: '111', t: 0.5, c: 'W' }, VBL: { a: '010', b: '011', t: 0.3, c: 'R' },
};
const NAMES = Object.keys(EN);
const FREE = ['TF', 'TR', 'TB', 'TL', 'BF'];
const FORCED = ['VFL', 'VFR', 'VBR', 'VBL', 'BL', 'BB', 'BR']; // numbered 1..7 in the order they are forced
const NUMV: Record<string, string> = { R: '0', W: '1', B: '2' };
const parity = (k: string) => k.split('').reduce((s, c) => s + +c, 0) % 2 === 0; // even = dark
const cornerEdges = (k: string) => NAMES.filter((n) => EN[n].a === k || EN[n].b === k);

const EX = (start: number, names: string[] = NAMES, gap = 0, end?: number): Seg[] =>
  names.map((n, i) => [EN[n].a, EN[n].b, start + i * gap, end, EN[n].c] as Seg);
const GLW = (names: string[], start: number, gap = 0, end?: number, c = GLOW): Seg[] =>
  names.map((n, i) => [EN[n].a, EN[n].b, start + i * gap, end, c] as Seg);
const TAGS = (names: string[], start: (i: number) => number): Tag[] =>
  names.map((n, i) => [EN[n].a, EN[n].b, start(i), String(i + 1), undefined, EN[n].t] as Tag);

const vis = (f: number, s: number, e?: number) => ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e - 8, 8));

// ---------- edge stroke (white = white on a dark outline) ----------
const Stroke: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; sw?: number; op?: number }> = ({ x1, y1, x2, y2, c, sw = 1, op = 1 }) => {
  if (c === '?') return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={8 * sw} strokeDasharray={`${14 * sw} ${10 * sw}`} strokeLinecap="round" opacity={op} />;
  if (c === 'W') return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#333" strokeWidth={18 * sw} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={14 * sw} strokeLinecap="round" />
    </g>
  );
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c === 'R' ? RC : c === 'B' ? BC : c} strokeWidth={14 * sw} strokeLinecap="round" opacity={op} />;
};

// ---------- the wireframe figure (cube or prism) ----------
type Badge = [string, 'ok' | 'bad' | '?', number, number?];
type Num = [string, number, number?]; // edge name, start, end
const Fig: React.FC<{
  pts: Pts; edges: Edge[]; paint?: Seg[]; glow?: Seg[]; tags?: Tag[]; nums?: Num[]; badges?: Badge[]; rings?: [string, number, number?, string?][];
  dl?: number; dark?: (k: string) => boolean; sw?: number; w?: number; h?: number; show?: number;
}> = ({ show = -100, pts, edges, paint = [], glow = [], tags = [], nums = [], badges = [], rings = [], dl, dark = parity, sw = 1, w = 1920, h = 1080 }) => {
  const f = useCurrentFrame();
  const all = Object.values(pts);
  const cx = all.reduce((s, p) => s + p[0], 0) / all.length, cy = all.reduce((s, p) => s + p[1], 0) / all.length;
  const part = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const hid = (a: string, b: string) => '010' in pts && (a === '010' || b === '010'); // hidden back-bottom-left corner: its 3 edges are drawn fainter and thinner
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, show, 8) }} width={w} height={h}>
      {edges.map(([a, b], i) => <Stroke key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} c="?" sw={hid(a, b) ? sw * 0.8 : sw} op={hid(a, b) ? 0.5 : 1} />)}
      {glow.map((s, i) => {
        if (f < s[2]) return null;
        const A = pts[s[0]], B = pts[s[1]], e = part(A, B, ease(f, s[2], 12));
        return <line key={i} x1={A[0]} y1={A[1]} x2={e[0]} y2={e[1]} stroke={s[4] ?? GLOW} strokeWidth={32 * sw} strokeLinecap="round" opacity={vis(f, s[2], s[3])} />;
      })}
      {paint.map((s, i) => {
        if (f < s[2]) return null;
        const A = pts[s[0]], B = pts[s[1]], e = part(A, B, ease(f, s[2], 12));
        const h = hid(s[0], s[1]);
        return <Stroke key={i} x1={A[0]} y1={A[1]} x2={e[0]} y2={e[1]} c={s[4] ?? 'R'} sw={h ? sw * 0.8 : sw} op={vis(f, s[2], s[3]) * (h ? 0.5 : 1)} />;
      })}
      {Object.entries(pts).map(([k, p]) => {
        if (dl !== undefined && f >= dl) {
          const d = dark(k);
          return <circle key={k} cx={p[0]} cy={p[1]} r={16 * sw} fill={d ? '#333' : '#fff'} stroke="#333" strokeWidth={5 * sw} opacity={ease(f, dl, 10)} />;
        }
        return <circle key={k} cx={p[0]} cy={p[1]} r={12 * sw} fill="#9aa3b5" />;
      })}
      {rings.map(([k, s, e, c], i) => f >= s && (
        <circle key={i} cx={pts[k][0]} cy={pts[k][1]} r={36 * sw} fill="none" stroke={c ?? MUT} strokeWidth={7} opacity={vis(f, s, e)} />
      ))}
      {tags.map(([a, b, s, label, e, t = 0.5], i) => {
        if (f < s) return null;
        const p = part(pts[a], pts[b], t);
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.1, pop(f, s))})`} opacity={vis(f, s, e)}>
            <circle r={27 * sw} fill={VIO} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={13 * sw} fontSize={36 * sw} fontWeight={900} fill="#fff">{label}</text>
          </g>
        );
      })}
      {nums.map(([n, s, e], i) => {
        if (f < s) return null;
        const E = EN[n], p = part(pts[E.a], pts[E.b], E.t);
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.1, pop(f, s))})`} opacity={vis(f, s, e)}>
            <rect x={-29} y={-32} width={58} height={64} rx={16} fill="#fff" stroke={E.c === 'R' ? RC : E.c === 'B' ? BC : '#333'} strokeWidth={6} />
            <text textAnchor="middle" y={16} fontSize={48} fontWeight={900} fill={C.ink}>{NUMV[E.c]}</text>
          </g>
        );
      })}
      {badges.map(([k, t, s, e], i) => {
        if (f < s) return null;
        const p = pts[k];
        let dx = p[0] - cx, dy = p[1] - cy;
        const n = Math.hypot(dx, dy) || 1;
        dx = (dx / n) * 58 * sw; dy = (dy / n) * 58 * sw;
        const colr = t === 'bad' ? ERR : t === '?' ? VIO : OK;
        const r = 32 * sw;
        const pulse = t === '?' ? 1 + 0.08 * Math.sin((f - s) / 4) : 1;
        return (
          <g key={i} transform={`translate(${p[0] + dx} ${p[1] + dy}) scale(${Math.min(1.1, pop(f, s)) * pulse})`} opacity={vis(f, s, e)}>
            <circle r={r} fill={colr} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={15 * sw} fontSize={46 * sw} fontWeight={900} fill="#fff">{t === 'ok' ? '✓' : t === 'bad' ? '✗' : '?'}</text>
          </g>
        );
      })}
    </svg>
  );
};
const Cube: React.FC<Omit<React.ComponentProps<typeof Fig>, 'pts' | 'edges'> & { g?: G }> = ({ g = G0, ...rest }) => <Fig pts={cubePts(g)} edges={CUBE_E} {...rest} />;

// ---------- text pieces ----------
const T: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: p * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
type Part = [string, number, string?];
const Say: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number; color?: string }> = ({ x, y, parts, size = 56, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, fontSize: size, fontWeight: 800, lineHeight: 1.15, color: c ?? color }}>{t}</span>
      ))}
    </div>
  );
};
const Stamp: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 54, top: y - 54, width: 108, height: 108, borderRadius: '50%', border: `10px solid ${ERR}`, color: ERR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: '#fff', transform: `rotate(-10deg) scale(${Math.min(1.12, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>✗</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Swatch: React.FC<{ x: number; y: number; c: string; r?: number; start: number; end?: number }> = ({ x, y, c, r = 44, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.08, pop(f, start))})`}>
        <circle r={r + 5} fill="#333" opacity={c === 'W' ? 1 : 0} />
        <circle r={r} fill={c === 'R' ? RC : c === 'B' ? BC : '#fff'} />
      </g>
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; s1?: number; s2?: number; s3?: number; size?: number }> = ({ x, y, w, s1 = -10, s2 = -10, s3 = -10, size = 42 }) => {
  const f = useCurrentFrame();
  const sp = (s: number, t: string) => <span style={{ opacity: ease(f, s, 10) }}>{t} </span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, s1 - 4, 8) }}>
      {sp(s1, "Each of a cube's 12 edges is painted red, white or blue.")}
      {sp(s2, 'At every corner, the 3 edges that meet are all the same color, or all different.')}
      {sp(s3, 'Turns count as different. How many paintings?')}
    </div>
  );
};
const CHOICES = ['3', '24', '81', '243', '729'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; start?: number; greenAt?: number }> = ({ x, y, w = 880, pulses = [], start = 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 50, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MUT, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- corner inset: three edges from one dot ----------
type Cols = [string, string, string]; // right, back, up
const Inset: React.FC<{ x: number; y: number; cols: Cols; start: number; end?: number; k?: number; label?: string; kind?: 'ok' | 'bad' | null; resolve?: [number, number, string]; labelColor?: string }> = ({
  x, y, cols, start, end = INF, k = 0.5, label = '', kind = null, resolve, labelColor }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ends: Pt[] = [[x + 320 * k, y], [x + 150 * k * 1.1, y - 110 * k * 1.1], [x, y - 320 * k]];
  const col = kind === 'bad' ? ERR : OK;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {ends.map((e, i) => {
          let c = cols[i];
          if (resolve && resolve[0] === i && f >= resolve[1]) c = resolve[2];
          return <Stroke key={i} x1={x} y1={y} x2={e[0]} y2={e[1]} c={c} />;
        })}
        {resolve && f < resolve[1] && (() => {
          const e = ends[resolve[0]];
          return <text x={e[0] + 16} y={e[1] + 14} fontSize={56} fontWeight={900} fill={VIO}>?</text>;
        })()}
        <circle cx={x} cy={y} r={14} fill="#9aa3b5" />
        {kind && (
          <g transform={`translate(${x - 4} ${y + 52}) scale(${Math.min(1.1, pop(f, start + 6))})`}>
            <circle r={30} fill={col} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={14} fontSize={44} fontWeight={900} fill="#fff">{kind === 'ok' ? '✓' : '✗'}</text>
          </g>
        )}
      </svg>
      {label && <div style={{ position: 'absolute', left: x - 24, top: y + 92, fontSize: 48, fontWeight: 900, color: labelColor ?? col, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

const TurnArrow: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end = INF, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M -160 0 A 160 60 0 0 1 150 -6" fill="none" stroke={VIO} strokeWidth={11} strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - p)} />
        {p > 0.9 && <polygon points="170,6 126,-18 142,-44" fill={VIO} transform="rotate(8 150 -6)" />}
      </g>
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const seven = ['000', '010', '110', '001', '101', '011', '111'];
  const tq = at(scene, 0, 0.7), tok = at(scene, 0, 0.97);
  return (
    <>
      <Cube
        paint={EX(-20)}
        badges={[...seven.map((k, i) => [k, 'ok', at(scene, 0, 0.1 + i * 0.08)] as Badge), ['100', '?', tq, tok], ['100', 'ok', tok]]}
        rings={[['100', tq, undefined, VIO]]}
      />
      <T x={1000} y={300} start={tok + 6} size={64} weight={900} color={OK}>checks itself!</T>
      <Chip x={1000} y={470} start={tok + 20} color={VIO} size={110}>How?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const gap = Math.floor((scene.lines[1].frames * 0.55) / 12);
  const flash: Seg[] = CUBE_E.map(([a, b], i) => [a, b, L1 + 40 + i * gap, L1 + 40 + i * gap + 18, PGLOW]);
  const n = Math.max(0, Math.min(12, Math.floor((f - (L1 + 40)) / gap) + 1));
  const sw0 = L1 + 40 + 12 * gap + 12;
  const corner: Seg[] = ['TF', 'TL', 'VFL'].map((nm, i) => [EN[nm].a, EN[nm].b, L2 + 30 + i * 22, L3 - 4, PGLOW]);
  const pulses = [L4 + 8, L4 + 70, L4 + 120, L5 + 6, L5 + 80];
  return (
    <>
      <Cube glow={[...flash, ...corner]} rings={[['001', L2 + 20, L3, VIO]]} />
      {f >= L1 && f < sw0 && <T x={420} y={150} start={L1 + 40} end={sw0} center size={64} color={VIO}>{n} edges</T>}
      <Swatch x={250} y={200} c="R" end={L3} start={sw0} />
      <Swatch x={420} y={200} c="W" end={L3} start={sw0 + 10} />
      <Swatch x={590} y={200} c="B" end={L3} start={sw0 + 20} />
      <T x={420} y={120} start={L3 + 4} center size={52} weight={900} color={VIO}>turns count as different</T>
      <TurnArrow x={420} y={250} start={L3 + 10} end={L4} />
      <QCard x={1000} y={90} w={880} s1={L1 + 6} s2={L1 + 6} s3={L1 + 6} />
      <ChoiceRow x={1000} y={560} start={L1 + 8} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Cube rings={[['001', 10, undefined, VIO]]} glow={['TF', 'TL', 'VFL'].map((nm, i) => [EN[nm].a, EN[nm].b, 14 + i * 6, undefined, PGLOW] as Seg)} />
      <T x={1000} y={120} start={6} end={L2} size={56} weight={900}>Edges at one corner</T>
      <Inset x={1000} y={470} k={0.42} cols={['R', 'R', 'R']} start={at(scene, 0, 0.12)} kind="ok" label="all same" />
      <Inset x={1300} y={470} k={0.42} cols={['R', 'W', 'B']} start={at(scene, 0, 0.62)} kind="ok" label="all different" />
      <Inset x={1600} y={470} k={0.42} cols={['R', 'R', 'W']} start={L1 + 10} kind="bad" label="two + one" />
      <Chip x={1000} y={680} start={L2 + 8} color={VIO} size={52}>a turned copy = a new painting</Chip>
      <TurnArrow x={420} y={250} start={L2 + 12} />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Cube g={{ x: 70, y: 700, k: 0.62 }} sw={0.7} />
    <QCard x={420} y={110} w={820} />
    <ChoiceRow x={420} y={520} w={820} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Cube />
      <Chip x={1000} y={110} start={at(scene, 0, 0.3)} color={GRN} size={56}>free first, then forced</Chip>
      <Inset x={1060} y={520} k={0.55} cols={['R', 'B', '?']} start={L1 + 8} end={L2} resolve={[2, INF, 'W']} />
      <T x={1000} y={600} start={L1 + 50} end={L2} size={48} weight={900} color={VIO} w={850}>two edges known: the third has only one choice</T>
      <Inset x={1020} y={440} k={0.42} cols={['W', 'W', '?']} start={L2 + 8} resolve={[2, at(scene, 2, 0.3), 'W']} />
      <T x={1260} y={330} start={L2 + 8} size={46} weight={900} w={600}>same, same: the third matches</T>
      <Inset x={1020} y={800} k={0.42} cols={['R', 'B', '?']} start={at(scene, 2, 0.5)} resolve={[2, at(scene, 2, 0.78), 'W']} />
      <T x={1260} y={690} start={at(scene, 2, 0.5)} size={46} weight={900} w={600}>different: the missing color</T>
    </>
  );
};

const SolFree: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Cube glow={GLW(FREE, at(scene, 0, 0.12), 20)} paint={EX(L1 + 50, FREE, 14)} />
      <Chip x={1000} y={200} start={L1 + 4} color={GRN} size={72}>5 free edges</Chip>
      <T x={1000} y={340} start={at(scene, 0, 0.3)} size={50} color={MUT} w={850}>top four, plus the front bottom</T>
    </>
  );
};

const SolForced: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const T0 = [L1 + 14, at(scene, 1, 0.55), L2 + 14, at(scene, 2, 0.55), L3 + 24, L4 + 14, at(scene, 4, 0.58)];
  const topCorners: [string, string[]][] = [['001', ['TF', 'TL']], ['101', ['TF', 'TR']], ['111', ['TR', 'TB']], ['011', ['TB', 'TL']]];
  const pulse: Seg[] = topCorners.flatMap(([, es], i) => GLW(es, at(scene, 0, 0.2 + i * 0.2), 0, at(scene, 0, 0.2 + i * 0.2) + 36, PGLOW));
  const rings: [string, number, number?, string?][] = topCorners.map(([k], i) => [k, at(scene, 0, 0.2 + i * 0.2), at(scene, 0, 0.2 + i * 0.2) + 40, VIO]);
  const badge = (k: string, i: number): Badge => [k, 'ok', T0[i] + 16];
  return (
    <>
      <Cube
        paint={[...EX(-20, FREE), ...FORCED.map((n, i) => [EN[n].a, EN[n].b, T0[i], undefined, EN[n].c] as Seg)]}
        glow={[...GLW(FREE, -20), ...pulse]}
        rings={rings}
        tags={TAGS(FORCED, (i) => T0[i] + 8)}
        badges={[badge('001', 0), badge('101', 1), badge('111', 2), badge('011', 3), badge('000', 4), badge('010', 5), badge('110', 6)]}
      />
      <T x={1000} y={150} start={at(scene, 0, 0.15)} size={56} weight={900} color={VIO}>forced edges: 1 to 7</T>
      <T x={1000} y={260} start={L1 + 8} end={L2} size={50} weight={800} w={850}>red + blue: the missing color is white</T>
      <T x={1000} y={260} start={L2 + 8} end={L3} size={50} weight={800} w={850}>white + white: white</T>
      <T x={1000} y={260} start={L3 + 8} end={L4} size={50} weight={800} w={850}>walk around the bottom</T>
    </>
  );
};

const SolLast: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const seven = ['001', '101', '111', '011', '000', '010', '110'];
  return (
    <>
      <Cube
        paint={EX(-20)}
        glow={[...GLW(FREE, -20), ...GLW(['BF', 'BR', 'VFR'], 8, 8, L1, PGLOW)]}
        tags={TAGS(FORCED, () => -20)}
        rings={[['100', 4, undefined, VIO]]}
        badges={[...seven.map((k) => [k, 'ok', -20] as Badge), ['100', '?', 4, L1 + 4], ['100', 'ok', L1 + 4]]}
      />
      <T x={1000} y={200} start={L1 + 10} size={60} weight={900} color={OK}>all different ✓</T>
      <T x={1000} y={360} start={L2 + 8} end={L3} size={54} weight={900} w={850}>5 free edges → 1 painting each?</T>
      <Chip x={1000} y={560} start={L3 + 6} color={VIO} size={46}>Does the last corner ALWAYS work?</Chip>
    </>
  );
};

// ---------- solution 2 ----------
const TRIPLES: [string, string][] = [['0 + 0 + 1 = 1', '0'], ['0 + 0 + 2 = 2', '0'], ['1 + 1 + 0 = 2', '0'], ['1 + 1 + 2 = 4', '0'], ['2 + 2 + 0 = 4', '0'], ['2 + 2 + 1 = 5', '0']];
const SolNumbers: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const rows: [string, number][] = [['0 + 0 + 0 = 0', at(scene, 1, 0.3)], ['1 + 1 + 1 = 3', at(scene, 1, 0.5)], ['2 + 2 + 2 = 6', at(scene, 1, 0.72)], ['0 + 1 + 2 = 3', L2 + 40]];
  return (
    <>
      {(['R', 'W', 'B'] as const).map((c, i) => (
        <span key={c}>
          <Swatch x={380 + i * 480} y={170} c={c} start={at(scene, 0, 0.25 + i * 0.22)} />
          <T x={380 + i * 480 + 70} y={120} start={at(scene, 0, 0.3 + i * 0.22)} size={84} weight={900}>{String(i)}</T>
        </span>
      ))}
      {rows.map(([t, s], i) => (
        <span key={i}>
          <T x={260} y={290 + i * 92} start={s} size={62} weight={900} color={OK}>{t}</T>
          <T x={720} y={298 + i * 92} start={L2 + 110} size={48} weight={800} color={OK}>✓ multiple of 3</T>
        </span>
      ))}
      <T x={1230} y={240} start={L3 + 4} end={L4} size={48} weight={900} color={ERR}>two + one: never</T>
      {TRIPLES.map(([t], i) => (
        <T key={i} x={1230} y={300 + i * 76} start={L3 + 20 + i * 12} end={L4} size={54} weight={900} color={ERR}>{t} ✗</T>
      ))}
      <Mark3 start={at(scene, 3, 0.45)} end={L4} y={300} />
      <T x={260} y={720} start={L4 + 10} size={64} weight={900} color={VIO}>every corner: sum is a multiple of 3</T>
    </>
  );
};
const Mark3: React.FC<{ start: number; end: number; y: number }> = ({ start, end, y }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 1210, top: y - 8, width: 440, height: 76, borderRadius: 18, border: `6px solid ${VIO}`, opacity: ease(f, start, 8) }} />;
};

const DARKS = ['000', '110', '101', '011'];
const LIGHTS = ['100', '010', '001', '111'];
const SLOT_X = [1000, 1460, 1000, 1460];
const SLOT_Y = [240, 240, 340, 340];
const Fly: React.FC<{ from: Pt; to: Pt; start: number; label: string; color: string }> = ({ from, to, start, label, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 20);
  const x = from[0] + (to[0] - from[0]) * p, y = from[1] + (to[1] - from[1]) * p - Math.sin(Math.PI * p) * 40;
  return (
    <div style={{ position: 'absolute', left: x - 29, top: y - 32, width: 58, height: 64, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `6px solid ${color}`, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '52px', color: C.ink }}>{label}</div>
  );
};
const SolChecker: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), LU = at(scene, 3), L3 = at(scene, 4), L4 = at(scene, 5), L5 = at(scene, 6);
  const pts = cubePts(G0);
  const dl = at(scene, 0, 0.1);
  const tg = (g: number) => at(scene, 1, 0.1 + g * 0.2);
  const fl: Seg[] = ['BF', 'VFL', 'BL', 'VFR'].map((n, i) => [EN[n].a, EN[n].b, at(scene, 0, 0.55 + i * 0.1), at(scene, 0, 0.55 + i * 0.1) + 22, PGLOW]);
  const darkGlow: Seg[] = DARKS.flatMap((k, g) => cornerEdges(k).map((n) => [EN[n].a, EN[n].b, tg(g), tg(g) + 50, PGLOW] as Seg));
  const rings: [string, number, number?, string?][] = [...DARKS.map((k, g) => [k, tg(g), tg(g) + 50, VIO] as [string, number, number?, string?]), ['100', LU + 4, undefined, OK]];
  const flies: React.ReactNode[] = [];
  DARKS.forEach((k, g) => cornerEdges(k).forEach((n, j) => {
    const E = EN[n];
    const a = pts[E.a], b = pts[E.b];
    flies.push(<Fly key={`${g}${j}`} from={[a[0] + (b[0] - a[0]) * E.t, a[1] + (b[1] - a[1]) * E.t]} to={[SLOT_X[g] + j * 110 + 27, SLOT_Y[g] + 30]} start={tg(g) + 4 + j * 8} label={NUMV[E.c]} color={E.c === 'R' ? RC : E.c === 'B' ? BC : '#333'} />);
  }));
  return (
    <>
      <Cube
        paint={EX(-20)}
        nums={NAMES.map((n) => [n, -10] as Num)}
        dl={dl}
        glow={[...fl, ...darkGlow]}
        rings={rings}
        badges={[['010', 'ok', at(scene, 5, 0.15)], ['001', 'ok', at(scene, 5, 0.28)], ['111', 'ok', at(scene, 5, 0.41)], ['100', '?', at(scene, 5, 0.58), at(scene, 5, 0.82)], ['100', 'ok', at(scene, 5, 0.82)]]}
      />
      <T x={1000} y={120} start={dl + 10} size={50} weight={900}>● dark   ○ light corners</T>
      {DARKS.map((_, g) => (
        <span key={g}>
          <T x={SLOT_X[g] + 62} y={SLOT_Y[g] - 4} start={tg(g)} end={L3} size={50} color={MUT}>+</T>
          <T x={SLOT_X[g] + 172} y={SLOT_Y[g] - 4} start={tg(g)} end={L3} size={50} color={MUT}>+</T>
          <T x={SLOT_X[g] + 300} y={SLOT_Y[g] - 4} start={tg(g) + 46} end={L3} size={50} weight={900} color={VIO}>= 3</T>
        </span>
      ))}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 }}>{flies}</div>
      <FlyHide start={L3} />
      <T x={1000} y={470} start={L2 + 6} end={LU} size={52} weight={900} color={VIO}>dark = all 12 edges = light</T>
      <T x={1000} y={470} start={LU + 6} end={L3 + 40} size={52} weight={900} color={OK} w={850}>the unchecked corner is light: dark corners all pass</T>
      <T x={915} y={742} start={LU + 8} size={48} weight={900} color={OK}>◀ light, unchecked</T>
      <T x={1000} y={240} start={L3 + 6} end={L4} size={54} weight={900}>dark: 3 + 3 + 3 + 3</T>
      <T x={1000} y={330} start={at(scene, 4, 0.5)} end={L4} size={52} weight={900} color={OK}>multiple of 3 → total too</T>
      <T x={1000} y={240} start={L4 + 6} end={L5} size={52} weight={900}>light: ✓ ✓ ✓ and the last ?</T>
      <T x={1000} y={330} start={at(scene, 5, 0.55)} end={L5} size={46} weight={900} color={VIO} w={850}>total − three multiples of 3</T>
      <T x={1000} y={400} start={at(scene, 5, 0.82)} end={L5} size={50} weight={900} color={OK}>= a multiple of 3 ✓</T>
      <T x={1000} y={240} start={L5 + 6} size={58} weight={900}>dark: 3 + 3 + 3 + 3 = 12</T>
      <T x={1000} y={340} start={at(scene, 6, 0.45)} size={58} weight={900}>light: 3 + 3 + 3 + 3 = 12</T>
    </>
  );
};
// flying numbers stay on screen until the sum row is replaced: cover them with a card-coloured block
const FlyHide: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: 990, top: 220, width: 900, height: 200, background: C.bg }} />;
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <Cube
        paint={EX(-20)}
        glow={GLW(FREE, -20)}
        tags={TAGS(FORCED, () => -20)}
        badges={['001', '101', '111', '011', '000', '010', '110', '100'].map((k) => [k, 'ok', -20] as Badge)}
      />
      <T x={1000} y={130} start={at(scene, 0, 0.45)} end={L4} size={50} weight={900} color={GRN} w={850}>each choice of the 5 free edges → exactly 1 painting</T>
      <T x={1000} y={300} start={L1 + 10} end={L4} size={46} weight={900} color={VIO} w={850}>each good painting ← its own 5 free edges</T>
      <Say x={1000} y={450} size={60} end={L4} parts={[['3 × 3 × 3 × 3 × 3', L2 + 40]]} />
      <Say x={1000} y={540} size={64} end={L4} parts={[['= 3⁵ = 243', at(scene, 2, 0.8), OK]]} />
      <Chip x={1000} y={660} start={L3 + 6} color={OK} size={64}>D ✓ 243</Chip>
      <Chime start={at(scene, 3, 0.92)} />
      <Chip x={1000} y={240} start={L4 + 8} color={VIO} size={52}>number them 0, 1, 2</Chip>
      <T x={1000} y={380} start={L4 + 20} size={52} weight={900} w={850}>all same or all different: look at the sum</T>
    </>
  );
};

// ---------- traps ----------
const BFS = [...CUBE_E].sort((e1, e2) => {
  const w = (e: Edge) => Math.min(...e.map((k) => k.split('').reduce((s, c) => s + +c, 0)));
  return w(e1) - w(e2) || w(e1) + 0;
});
const TrapHead: React.FC<{ y: number; start: number; end: number; letter: string; v: string }> = ({ y, start, end, letter, v }) => (
  <T x={1000} y={y} start={start} end={end} size={60} weight={900} color={MUT}>Choice {letter}: {v}</T>
);
const Gate: React.FC<{ to: number; children: React.ReactNode }> = ({ to, children }) => (useCurrentFrame() < to ? <>{children}</> : null);
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const ticks = Array.from({ length: 8 }, (_, i) => at(scene, 3, 0.4 + i * 0.07));
  const f = useCurrentFrame();
  const eight = ['000', '100', '010', '110', '001', '101', '011', '111'];
  return (
    <>
      <Cube
        paint={[
          ...BFS.map(([a, b], i) => [a, b, L1 + 14 + i * 7, L2, 'R'] as Seg),
          ...EX(L2 + 6, NAMES, 0, L3 + 20),
          ...EX(L3 + 20, NAMES, 0, L5 - 4),
          ...EX(L5 + 4, NAMES),
        ]}
        glow={[
          ...GLW(FREE, L5 + 4),
          ...GLW(['VFL'], at(scene, 5, 0.55), 0, at(scene, 5, 0.7), GLOW),
          ...GLW(['VFL'], at(scene, 5, 0.7), 0, undefined, 'rgba(123,97,255,0.8)'),
        ]}
        rings={[['111', L2 + 20, L3, OK], ['000', L2 + 20, L3, OK]]}
        badges={[
          ...eight.filter((k) => k !== '100').map((k) => [k, 'ok', ticks[eight.indexOf(k)], L5 - 4] as Badge),
          ['100', 'ok', ticks[1], L4 + 8], ['100', '?', L4 + 14, L4 + 70], ['100', 'ok', L4 + 70, L5 - 4],
        ]}
      />
      {/* A */}
      <TrapHead y={120} start={4} end={L2} letter="A" v="3" />
      <Gate to={L2}>{(['R', 'W', 'B'] as const).map((c, i) => (
        <Fig key={c} show={at(scene, 0, 0.45 + i * 0.12)} pts={cubePts({ x: 1010 + i * 280, y: 420, k: 0.45 })} edges={CUBE_E} sw={0.6}
          paint={CUBE_E.map(([a, b]) => [a, b, -100, undefined, c] as Seg)} />
      ))}</Gate>
      <T x={1000} y={560} start={L1 + 10} end={L2} size={50} w={850} weight={900} color={VIO}>neighbors pass the color along: 3 ways</T>
      <Stamp x={1760} y={150} start={at(scene, 1, 0.8)} end={L2} />
      {/* B */}
      <TrapHead y={120} start={L2 + 4} end={L3} letter="B" v="24" />
      <T x={1000} y={230} start={L2 + 24} end={L3} size={50} weight={900} color={ERR} w={850}>only all-different corners</T>
      <T x={1000} y={330} start={at(scene, 2, 0.55)} end={L3} size={50} weight={900} color={OK} w={850}>both kinds are allowed</T>
      <Stamp x={1700} y={170} start={at(scene, 2, 0.4)} end={L3} />
      {/* C */}
      <TrapHead y={120} start={L3 + 4} end={L5} letter="C" v="81" />
      <T x={1000} y={210} start={L3 + 14} end={L4} size={52} weight={900} w={880}>3¹² ÷ 3 ÷ 3 ÷ … ÷ 3</T>
      {Array.from({ length: 8 }, (_, i) => {
        const gone = i === 7 && f >= L4 + 20;
        return (
          <Chip key={i} x={1000 + i * 108} y={300} start={ticks[i]} end={i === 7 ? L5 - 4 : L5 - 4} color={gone ? GREY : OK} size={40}>{gone ? '−' : '÷3'}</Chip>
        );
      })}
      <T x={1000} y={400} start={at(scene, 3, 0.85)} end={L4} size={56} weight={900}>= 3⁴ = 81</T>
      <Stamp x={1700} y={500} start={at(scene, 3, 0.92)} end={L4} />
      <T x={1000} y={610} start={at(scene, 3, 0.3)} end={L4} size={48} weight={900} color={VIO} w={820}>3 same + 6 different = 9 of 27 = 1 in 3</T>
      <T x={1000} y={410} start={L4 + 40} end={L5} size={56} weight={900} color={OK}>3¹² ÷ 3⁷ = 3⁵</T>
      <T x={1000} y={500} start={L4 + 12} end={L5} size={44} weight={800} color={VIO} w={850}>the last corner passes by itself</T>
      {/* E */}
      <TrapHead y={120} start={L5 + 4} end={INF} letter="E" v="729" />
      <Say x={1000} y={230} size={64} parts={[['3⁶ = 729', at(scene, 5, 0.3)]]} />
      <Stamp x={1560} y={260} start={at(scene, 5, 0.45)} />
      <T x={1000} y={380} start={at(scene, 5, 0.55)} size={48} weight={900} color={VIO} w={850}>a 6th edge is never free: it's forced</T>
      <Chip x={90} y={575} start={at(scene, 5, 0.72)} color={VIO} size={46}>forced</Chip>
    </>
  );
};

// ---------- variant: hexagonal prism ----------
const SHEAR = 0.3;
const HP: Pts = (() => {
  const o: Pts = {};
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 3) * k;
    const x = 640 + 300 * Math.cos(a) + SHEAR * 90 * Math.sin(a), y = 720 + 90 * Math.sin(a);
    o[`b${k}`] = [x, y]; o[`t${k}`] = [x, y - 300];
  }
  return o;
})();
const HP_E: Edge[] = [
  ...Array.from({ length: 6 }, (_, k) => [`b${k}`, `b${(k + 1) % 6}`] as Edge),
  ...Array.from({ length: 6 }, (_, k) => [`t${k}`, `t${(k + 1) % 6}`] as Edge),
  ...Array.from({ length: 6 }, (_, k) => [`b${k}`, `t${k}`] as Edge),
];
const hexDark = (k: string) => (+k[1] + (k[0] === 't' ? 1 : 0)) % 2 === 0;
const shiftPts = (p: Pts, dx: number, dy: number, s: number): Pts => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, [640 + (v[0] - 640) * s + dx, 720 + (v[1] - 720) * s + dy] as Pt])) as Pts;
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Fig pts={HP} edges={HP_E} />
      <T x={1000} y={130} start={at(scene, 0, 0.3)} size={56} weight={900}>12 corners</T>
      <T x={1000} y={220} start={at(scene, 0, 0.5)} size={56} weight={900}>18 edges</T>
      <T x={1000} y={310} start={at(scene, 0, 0.72)} size={56} weight={900} color={VIO}>3 at every corner</T>
      <div style={{ position: 'absolute', left: 1000, top: 430, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.35, opacity: ease(useCurrentFrame(), L1 + 6, 10) }}>
        Red, white or blue. At every corner, all the same or all different. How many paintings?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={shiftPts(HP, -300, -60, 0.6)} edges={HP_E} sw={0.7} />
    <div style={{ position: 'absolute', left: 560, top: 180, width: 760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.35 }}>
      Hexagonal prism: red, white or blue edges, all same or all different at every corner. How many paintings?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const free: Edge[] = [...Array.from({ length: 6 }, (_, k) => [`t${k}`, `t${(k + 1) % 6}`] as Edge), ['b0', 'b1']];
  const verts: Edge[] = Array.from({ length: 6 }, (_, k) => [`b${k}`, `t${k}`] as Edge);
  const bottom: Edge[] = [['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'b5'], ['b5', 'b0']];
  const tv = (i: number) => L1 + 12 + i * 18;
  const tb = (i: number) => at(scene, 1, 0.55) + i * 16;
  return (
    <>
      <Fig
        pts={HP} edges={HP_E}
        glow={free.map(([a, b], i) => [a, b, at(scene, 0, 0.3) + i * 12, undefined, GLOW] as Seg)}
        tags={[
          ...verts.map(([a, b], i) => [a, b, tv(i), String(i + 1), undefined, i === 1 || i === 5 ? 0.72 : 0.5] as Tag),
          ...bottom.map(([a, b], i) => [a, b, tb(i), String(i + 7)] as Tag),
        ]}
        dl={L2 + 4} dark={hexDark}
        badges={[['b0', 'ok', L2 + 90]]}
      />
      <Chip x={1000} y={170} start={at(scene, 0, 0.4)} color={GRN} size={60}>7 free</Chip>
      <Chip x={1000} y={290} start={L1 + 6} color={VIO} size={60}>11 forced</Chip>
      <T x={1000} y={410} start={L2 + 10} size={50} weight={900} color={MUT} w={850}>dark and light corners alternate</T>
      <T x={1000} y={560} start={L3 + 20} size={72} weight={900}>7 free → 3⁷ = 2187</T>
      <Chime start={at(scene, 3, 0.85)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <T x={1000} y={180} start={6} end={L2} w={850} size={56} weight={900}>Color rule → sum rule.<br />Then color freely and let the rule finish.</T>
      <Cube
        paint={EX(L1 + 4)}
        glow={GLW(FREE, L1 + 6, 8)}
        tags={TAGS(FORCED, (i) => at(scene, 1, 0.4) + i * 8)}
        badges={['001', '101', '111', '011', '000', '010', '110', '100'].map((k) => [k, 'ok', at(scene, 1, 0.8)] as Badge)}
      />
      <Chip x={1000} y={520} start={L1 + 8} end={L2} color={GRN} size={56}>5 free</Chip>
      <Chip x={1280} y={520} start={at(scene, 1, 0.45)} end={L2} color={VIO} size={56}>7 forced</Chip>
      <T x={1000} y={660} start={at(scene, 1, 0.75)} end={L2} size={60} weight={900}>12 = 5 + 7 → 3⁵</T>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': SolRule,
  'sol1-free': SolFree,
  'sol1-forced': SolForced,
  'sol1-last': SolLast,
  'sol2-numbers': SolNumbers,
  'sol2-checker': SolChecker,
  'sol2-answer': SolAnswer,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the painted example cube, two corner insets (✓) and a small ✗ inset. No answer, no choices, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Same, or', 'All', <span key="d" style={{ color: GRN }}>Different?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 640 }}>
      <Cube g={{ x: 20, y: 570, k: 0.92 }} sw={1.1} w={680} h={640} paint={EX(-100)} />
      <ThumbInset x={545} y={170} cols={['W', 'W', 'W']} kind="ok" />
      <ThumbInset x={545} y={360} cols={['R', 'B', 'W']} kind="ok" />
      <ThumbInset x={545} y={530} cols={['R', 'R', 'W']} kind="bad" small />
    </div>
  </ThumbFrame>
);
const ThumbInset: React.FC<{ x: number; y: number; cols: Cols; kind: 'ok' | 'bad'; small?: boolean }> = ({ x, y, cols, kind, small }) => {
  const k = small ? 0.22 : 0.3;
  const ends: Pt[] = [[x + 320 * k, y], [x + 165 * k, y - 121 * k], [x, y - 320 * k]];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={680} height={640}>
      {ends.map((e, i) => <Stroke key={i} x1={x} y1={y} x2={e[0]} y2={e[1]} c={cols[i]} sw={small ? 0.8 : 1} />)}
      <circle cx={x} cy={y} r={11} fill="#9aa3b5" />
      <g transform={`translate(${x - 4} ${y + (small ? 40 : 46)})`}>
        <circle r={small ? 26 : 32} fill={kind === 'ok' ? OK : ERR} stroke="#fff" strokeWidth={4} />
        <text textAnchor="middle" y={small ? 12 : 15} fontSize={small ? 38 : 46} fontWeight={900} fill="#fff">{kind === 'ok' ? '✓' : '✗'}</text>
      </g>
    </svg>
  );
};

export type { Scene };
