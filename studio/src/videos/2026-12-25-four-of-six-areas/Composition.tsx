import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-of-six-areas';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const INK = C.ink;
const DEEP = '#5b3df5';
const NEU = '#dfe6f2';
const PX = 1040; // right panel x

// ---------- geometry (screen px, y down; exact and to scale, checked by verify.py) ----------
type Pt = [number, number];
type Geo = Record<string, Pt>;
type V = 'm' | 'v';
const GM: Geo = { A: [340, 260], B: [80, 770], C: [920, 770], D: [570, 770], E: [746, 617], F: [177.5, 578.75], P: [524, 668] };
const GV: Geo = { A: [200, 230], B: [80, 770], C: [920, 770], D: [710, 770], E: [632, 554], F: [160, 410], P: [540, 590] };
const CM: Geo = { BPD: [391, 736], DPC: [671, 736], CPE: [730, 685], FPB: [260, 672], APF: [347, 502], APE: [537, 515] };
const CV: Geo = { BPD: [443, 710], DPC: [723, 710], CPE: [697, 638], FPB: [260, 590], APF: [300, 410], APE: [457, 458] };
const geo = (v: V) => (v === 'm' ? GM : GV);
const cen = (v: V) => (v === 'm' ? CM : CV);
const HC: Pt = [877.9, 586.7]; // foot of the height from C on line BE
const HA: Pt = [438.3, 687.7]; // from A on BE
const HB: Pt = [487.2, 586.4]; // from B on AD
const poly = (g: Geo, r: string) => r.split('').map((c) => g[c].join(',')).join(' ');
const pt = (g: Geo, p: string | Pt): Pt => (typeof p === 'string' ? g[p] : p);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type Reg = { r: string; color: string; from: number; to?: number; op?: number; mode?: 'fill' | 'out' | 'flash'; sw?: number };
type Seg = { a: string | Pt; b: string | Pt; color: string; w?: number; dash?: boolean; dot?: boolean; from: number; to?: number; dur?: number };
type Lab = { t: string; p: Pt; color?: string; from: number; to?: number; px?: number; bounce?: number[]; pulse?: boolean };

const lab = (v: V, k: string, t: string, from: number, color = INK, o: Partial<Lab> = {}): Lab => ({ t, p: cen(v)[k], from, color, px: 52, ...o });
const KN = ['BPD', 'DPC', 'CPE', 'FPB'];
const known = (v: V, from = -20, o: Partial<Lab> = {}): Lab[] =>
  (v === 'm' ? ['14', '10', '12', '21'] : ['15', '5', '4', '20']).map((t, i) => lab(v, KN[i], t, from, INK, o));
const xyL = (v: V, x: string, y: string, from: number, o: Partial<Lab> = {}): Lab[] => [lab(v, 'APF', x, from, GRN, { px: 60, ...o }), lab(v, 'APE', y, from, VIO, { px: 60, ...o })];

const NAME_OFF: Record<string, Pt> = { A: [0, -46], B: [-48, 46], C: [48, 46], D: [0, 58], E: [12, -56], F: [-48, 0], P: [34, -44] };

const RightMark: React.FC<{ c: Pt; p: Pt; q: Pt; u: number; size?: number; color: string; start: number; end?: number }> = ({ c, p, q, u, size = 24, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = (a: Pt): Pt => { const d = Math.hypot(a[0] - c[0], a[1] - c[1]); return [(a[0] - c[0]) / d, (a[1] - c[1]) / d]; };
  const a = n(p), b = n(q), s = size * u;
  const pts = [[c[0] + a[0] * s, c[1] + a[1] * s], [c[0] + (a[0] + b[0]) * s, c[1] + (a[1] + b[1]) * s], [c[0] + b[0] * s, c[1] + b[1] * s]];
  return <polyline points={pts.map((p2) => p2.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={4 * u} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

/** Perpendicular tick marks at fractions of a->b (part marks), visible from `start` until `end`. */
const Ticks: React.FC<{ a: Pt; b: Pt; at: number[]; u: number; start: number; end?: number; color?: string }> = ({ a, b, at: ts, u, start, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, len = 26 * u;
  return (
    <g opacity={o}>
      {ts.map((t, i) => {
        const p = lerpP(a, b, t);
        return <line key={i} x1={p[0] - nx * len} y1={p[1] - ny * len} x2={p[0] + nx * len} y2={p[1] + ny * len} stroke={color} strokeWidth={7 * u} strokeLinecap="round" />;
      })}
    </g>
  );
};

const QTag: React.FC<{ p: Pt; u: number; start: number }> = ({ p, u, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.2, pop(f, start))})`}>
      <circle r={34 * u} fill={AMB} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={50 * u} fontWeight={900} fill="#fff">?</text>
    </g>
  );
};
const TickMark: React.FC<{ p: Pt; u: number; start: number }> = ({ p, u, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.2, pop(f, start))})`}>
      <circle r={26 * u} fill={GRN} />
      <path d={`M${-12 * u} ${1 * u} L${-3 * u} ${11 * u} L${13 * u} ${-9 * u}`} stroke="#fff" strokeWidth={6 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const EqTag: React.FC<{ p: Pt; u: number; start: number; t?: string }> = ({ p, u, start, t = '=' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.2, pop(f, start))})`}>
      <circle r={36 * u} fill={VIO} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={56 * u} fontWeight={900} fill="#fff">{t}</text>
    </g>
  );
};

const Fig: React.FC<{
  v?: V; tx?: number; ty?: number; s?: number; regions?: Reg[]; segs?: Seg[]; labels?: Lab[]; names?: boolean; npx?: number;
  base?: string[]; unk?: number | null; extra?: (u: number, g: Geo) => React.ReactNode; fr?: number;
}> = ({ v = 'm', tx = 0, ty = 0, s = 1, regions = [], segs = [], labels = [], names = true, npx = 50, base = KN, unk = null, extra, fr }) => {
  const cf = useCurrentFrame();
  const f = fr ?? cf;
  const u = 1 / s;
  const g = geo(v);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        {base.map((k) => <polygon key={k} points={poly(g, k)} fill={NEU} fillOpacity={0.55} />)}
        {unk !== null && (
          <>
            <polygon points={poly(g, 'APF')} fill={GRN} fillOpacity={0.2 * ease(f, unk, 10)} />
            <polygon points={poly(g, 'APE')} fill={VIO} fillOpacity={0.2 * ease(f, unk, 10)} />
          </>
        )}
        {regions.map((r, i) => {
          if (f < r.from - 1 || (r.to !== undefined && f >= r.to)) return null;
          const o = r.mode === 'flash' ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - r.from) / 26))) : ease(f, r.from, 10) * (r.to === undefined ? 1 : 1 - ease(f, r.to - 8, 8));
          const out = r.mode === 'out' || r.mode === 'flash';
          return (
            <polygon key={i} points={poly(g, r.r)} fill={r.mode === 'out' ? 'none' : r.color} fillOpacity={o * (r.op ?? 0.4)} stroke={out ? r.color : 'none'} strokeOpacity={o}
              strokeWidth={(r.sw ?? 9) * u} strokeLinejoin="round" />
          );
        })}
        <polygon points={poly(g, 'ABC')} fill="none" stroke={INK} strokeWidth={6 * u} strokeLinejoin="round" />
        {(['AD', 'BE', 'CF'] as const).map((l) => <line key={l} x1={g[l[0]][0]} y1={g[l[0]][1]} x2={g[l[1]][0]} y2={g[l[1]][1]} stroke={INK} strokeWidth={5 * u} />)}
        {segs.map((sg, i) => {
          if (f < sg.from - 1 || (sg.to !== undefined && f >= sg.to)) return null;
          const a = pt(g, sg.a), b = pt(g, sg.b);
          const e = lerpP(a, b, ease(f, sg.from, sg.dur ?? 14));
          const o = sg.to === undefined ? 1 : 1 - ease(f, sg.to - 8, 8);
          return <line key={i} x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={sg.color} strokeWidth={(sg.w ?? 12) * u} strokeLinecap="round"
            strokeDasharray={sg.dash ? `${16 * u} ${12 * u}` : sg.dot ? `${3 * u} ${14 * u}` : undefined} opacity={o} />;
        })}
        {['D', 'E', 'F', 'P'].map((k) => <circle key={k} cx={g[k][0]} cy={g[k][1]} r={(k === 'P' ? 10 : 8) * u} fill={INK} />)}
        {extra?.(u, g)}
        {names && (
          <g fontSize={npx * u} fontWeight={900} fill={INK} stroke="#f6f7fb" strokeWidth={7 * u} paintOrder="stroke" strokeLinejoin="round" textAnchor="middle" dominantBaseline="central">
            {Object.keys(NAME_OFF).map((k) => (
              <text key={k} x={g[k][0] + NAME_OFF[k][0] * u * (npx / 50)} y={g[k][1] + NAME_OFF[k][1] * u * (npx / 50)} textAnchor={k === 'F' ? 'end' : 'middle'}>{k}</text>
            ))}
          </g>
        )}
        {labels.map((l, i) => {
          if (f < l.from - 1 || (l.to !== undefined && f >= l.to)) return null;
          const o = ease(f, l.from, 8) * (l.to === undefined ? 1 : 1 - ease(f, l.to - 8, 8));
          let sc = Math.min(1.25, pop(f, l.from)) * (l.pulse ? 1 + 0.12 * Math.sin(f / 5) : 1);
          for (const b of l.bounce ?? []) sc *= 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - b) / 20)));
          return (
            <g key={i} transform={`translate(${l.p[0]} ${l.p[1]}) scale(${sc})`} opacity={o}>
              <text textAnchor="middle" dominantBaseline="central" fontSize={(l.px ?? 52) * u} fontWeight={900} fill={l.color ?? INK} stroke="#fff" strokeWidth={8 * u} paintOrder="stroke" strokeLinejoin="round">{l.t}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ---------- panel pieces ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = INK, box = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)),
      ...(box ? { border: `6px solid ${GRN}`, borderRadius: 22, padding: '8px 26px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [React.ReactNode, number];
/** Parts of one row, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 56, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
const c = (s: Scene, i: number, t = 0) => at(s, i, t);

const PROMPT_M = 'In triangle ABC, segments AD, BE and CF meet at P, with D, E and F on BC, CA and AB. Triangles BPD, DPC, CPE and FPB have areas 14, 10, 12 and 21. What is the area of triangle ABC?';
const PROMPT_V = 'Same kind of picture, new areas: BPD\u00a0=\u00a015, DPC\u00a0=\u00a05, CPE\u00a0=\u00a04 and FPB\u00a0=\u00a020. What is the area of triangle ABC?';
const QCard: React.FC<{ x: number; y: number; w: number; v: V; size?: number; start?: number }> = ({ x, y, w, v, size = 42, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '26px 32px', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start) }}>
      {v === 'm' ? PROMPT_M : PROMPT_V}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number[]; rightAt?: number; size?: number }> = ({ x, y, start, pulse = [], rightAt = INF, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start) }}>
      {['96', '100', '108', '112', '120'].map((t, i) => {
        const right = i === 4 && f >= rightAt;
        const sc = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (pulse[i] ?? INF)) / 18)));
        return (
          <div key={t} style={{ transform: `scale(${sc})`, padding: '8px 24px', fontSize: size, fontWeight: 900, borderRadius: 22, border: `5px solid ${right ? OK : C.line}`, background: right ? OK : '#fff', color: right ? '#fff' : INK, whiteSpace: 'nowrap' }}>
            {right ? '✓ ' : ''}{t}
          </div>
        );
      })}
    </div>
  );
};

/** 15 equal cells; groups of cells light up in colours from their frame. */
const Bar: React.FC<{ x: number; y: number; w: number; groups: [number, number, string, number][]; mark?: number; start?: number }> = ({ x, y, w, groups, mark, start = 0 }) => {
  const f = useCurrentFrame();
  const cw = w / 15;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, ...fadeUp(f, start) }}>
      {Array.from({ length: 15 }, (_, i) => {
        const g = groups.find(([a, b]) => i >= a && i < b);
        const on = g ? ease(f, g[3] + (i - g[0]) * 3, 8) : 0;
        return <div key={i} style={{ position: 'absolute', left: i * cw, top: 0, width: cw - 4, height: 84, boxSizing: 'border-box', borderRadius: 10, border: `4px solid ${on > 0 ? g![2] : C.line}`, background: on > 0 ? g![2] : '#fff', opacity: 0.35 + 0.65 * (on > 0 ? on : 1) }} />;
      })}
      {mark !== undefined && <div style={{ position: 'absolute', left: mark * cw - 3, top: -18, width: 6, height: 120, background: INK, borderRadius: 3 }} />}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const q = c(scene, 0, 0.66);
  return (
    <>
      <Fig labels={[...known('m', -20), lab('m', 'APF', '?', q, RED, { px: 72 }), lab('m', 'APE', '?', q + 8, RED, { px: 72 })]}
        regions={[{ r: 'APF', color: GRN, from: q, mode: 'flash', op: 0.5 }, { r: 'APE', color: VIO, from: q + 8, mode: 'flash', op: 0.5 }]} />
      <Chip x={PX} y={150} start={0} color={VIO} soft>AMC 10-style</Chip>
      <Parts x={PX} y={340} size={66} parts={[['14', c(scene, 0, 0.02)], ['+ 10', c(scene, 0, 0.09)], ['+ 12', c(scene, 0, 0.15)], ['+ 21', c(scene, 0, 0.21)], ['= 57', c(scene, 0, 0.3)]]} />
      <Label x={PX} y={500} start={q} size={56} color={RED}>2 pieces still missing</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = c(scene, 1), l2 = c(scene, 2), l3 = c(scene, 3);
  const six = ['APF', 'FPB', 'BPD', 'DPC', 'CPE', 'APE'];
  const regions: Reg[] = [
    ...six.map((r, i): Reg => ({ r, color: [GRN, AMB, BLU, VIO, AMB, GRN][i], from: l1 + 40 + i * 14, mode: 'flash', op: 0.45 })),
    ...['BPD', 'DPC', 'CPE', 'FPB'].map((r, i): Reg => ({ r, color: [BLU, VIO, AMB, GRN][i], from: c(scene, 2, [0.22, 0.4, 0.58, 0.78][i]), mode: 'flash', op: 0.55 })),
    { r: 'ABC', color: VIO, from: l3, mode: 'flash', op: 0.3, sw: 14 },
  ];
  const segs: Seg[] = [
    { a: 'A', b: 'D', color: DEEP, from: c(scene, 0, 0.2), dur: 14, to: l1 },
    { a: 'B', b: 'E', color: DEEP, from: c(scene, 0, 0.45), dur: 14, to: l1 },
    { a: 'C', b: 'F', color: DEEP, from: c(scene, 0, 0.68), dur: 14, to: l1 },
  ];
  const pP = c(scene, 0, 0.88);
  const dots = (u: number, g: Geo) => (
    <>
      {f >= pP && f < pP + 30 && <circle cx={g.P[0]} cy={g.P[1]} r={(16 + 34 * Math.sin((Math.PI * (f - pP)) / 30)) * u} fill="none" stroke={DEEP} strokeWidth={8 * u} />}
      {['D', 'E', 'F'].map((k, i) => f >= l1 + 6 + i * 12 && f < l1 + 40 + i * 12 && <circle key={k} cx={g[k][0]} cy={g[k][1]} r={(14 + 22 * Math.sin((Math.PI * (f - l1 - 6 - i * 12)) / 34)) * u} fill="none" stroke={DEEP} strokeWidth={7 * u} />)}
    </>
  );
  return (
    <>
      <Fig labels={known('m', -20)} regions={regions} segs={segs} extra={dots} />
      <QCard x={1000} y={120} w={880} v="m" />
      <ChoiceRow x={1000} y={640} start={0} pulse={[0.4, 0.5, 0.6, 0.74, 0.88].map((t) => c(scene, 3, t))} size={50} />
      <Label x={1040} y={560} start={l2} size={48} color={C.muted}>four areas given</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const k = c(scene, 1, 0.1);
  const extra = (u: number, g: Geo) => (
    <>
      {KN.map((n, i) => <TickMark key={n} p={[cen('m')[n][0] - 62 * u, cen('m')[n][1]]} u={u} start={k + i * 8} />)}
      {['D', 'E', 'F'].map((n, i) => <QTag key={n} p={lerpP(g[n], g.P, 0.0) as Pt} u={u} start={c(scene, 2, 0.25 + i * 0.15)} />)}
    </>
  );
  return (
    <>
      <Fig labels={[...known('m', -20), lab('m', 'APF', '?', c(scene, 1, 0.5), RED, { px: 72 }), lab('m', 'APE', '?', c(scene, 1, 0.55), RED, { px: 72 })]}
        regions={[{ r: 'APF', color: GRN, from: c(scene, 1, 0.5), op: 0.3 }, { r: 'APE', color: VIO, from: c(scene, 1, 0.55), op: 0.3 }]} extra={extra} />
      <Chip x={PX} y={200} start={k} color={GRN} soft>✓ known: 4 pieces</Chip>
      <Chip x={PX} y={320} start={c(scene, 1, 0.5)} color={RED} soft>? missing: 2 pieces at corner A</Chip>
      <Chip x={PX} y={460} start={c(scene, 2, 0.2)} color={AMB} soft>D, E, F: where? unknown</Chip>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; v: V }> = ({ scene, v }) => (
  <>
    <Fig v={v} tx={70} ty={v === 'm' ? 375 : 420} s={0.5} npx={46} labels={[...known(v, -20, { px: 38 }).map((l, i) => (v === 'm' && i === 1 ? { ...l, p: [640, 745] as Pt } : v === 'm' && i === 2 ? { ...l, p: [795, 690] as Pt } : l)), lab(v, 'APF', '?', -20, RED, { px: 56 }), lab(v, 'APE', '?', -20, RED, { px: 56 })]} />
    <QCard x={60} y={120} w={1100} v={v} />
    {v === 'm' && <ChoiceRow x={620} y={600} start={0} size={42} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// shared heights: a small side sketch
const SideSketch: React.FC<{ start: number; hStart: number }> = ({ start, hStart }) => {
  const f = useCurrentFrame();
  const tip: Pt = [1250, 400], l: Pt = [1060, 650], m: Pt = [1480, 650], r: Pt = [1760, 650];
  if (f < start) return null;
  const o = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <polygon points={`${tip} ${l} ${m}`} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={`${tip} ${m} ${r}`} fill={BLU} fillOpacity={0.35} stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
      <line x1={l[0]} y1={l[1]} x2={r[0]} y2={r[1]} stroke={INK} strokeWidth={6} />
      <circle cx={tip[0]} cy={tip[1]} r={10} fill={INK} />
      {f >= hStart && <line x1={tip[0]} y1={tip[1]} x2={tip[0]} y2={650} stroke={INK} strokeWidth={6} strokeDasharray="16 12" opacity={ease(f, hStart, 10)} />}
      {f >= hStart && <polyline points={`${tip[0] - 24},650 ${tip[0] - 24},626 ${tip[0]},626`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, hStart, 10)} />}
    </svg>
  );
};

const Sol1Tool: SceneComponent = ({ scene }) => {
  const x0 = c(scene, 0, 0.55), y0 = c(scene, 0, 0.8);
  return (
    <>
      <Fig base={KN} unk={x0} labels={[...known('m', -20), lab('m', 'APF', '?', -20, RED, { px: 64, to: x0 }), lab('m', 'APE', '?', -20, RED, { px: 64, to: y0 }), lab('m', 'APF', 'x', x0, GRN, { px: 64 }), lab('m', 'APE', 'y', y0, VIO, { px: 64 })]} />
      <Label x={PX} y={130} start={c(scene, 0, 0.5)} size={52} color={GRN}>x = area of APF</Label>
      <Label x={PX} y={200} start={c(scene, 0, 0.75)} size={52} color={VIO}>y = area of APE</Label>
      <Label x={PX} y={290} start={c(scene, 1, 0.2)} size={50}>same tip, bases on one line</Label>
      <SideSketch start={c(scene, 1, 0.3)} hStart={c(scene, 2, 0.1)} />
      <Chip x={PX} y={680} start={c(scene, 2, 0.45)} color={AMB} soft size={38}>same height: areas compare like bases</Chip>
      <Eq x={PX} y={755} start={c(scene, 2, 0.7)} tex={T`\text{area} : \text{area} = \text{base} : \text{base}`} size={48} />
    </>
  );
};

const mkLabs = (v: V, x: string, y: string, from: number): Lab[] => [...known(v, -20), ...xyL(v, x, y, from)];

const Sol1Be: SceneComponent = ({ scene }) => {
  const c3 = c(scene, 3), c1 = c(scene, 1);
  const regions: Reg[] = [
    { r: 'CPE', color: AMB, from: c(scene, 0, 0.45), to: c3, op: 0.45 },
    { r: 'CPB', color: BLU, from: c(scene, 1, 0.15), to: c3, op: 0.35 },
    { r: 'APE', color: AMB, from: c3, op: 0.45 },
    { r: 'APB', color: BLU, from: c3, op: 0.35 },
    { r: 'APB', color: VIO, from: c(scene, 4, 0.3), mode: 'out', sw: 12 },
  ];
  const segs: Seg[] = [
    { a: 'B', b: 'E', color: DEEP, w: 10, from: 0, dur: 16 },
    { a: 'E', b: HC, color: INK, dot: true, w: 8, from: c(scene, 0, 0.4), to: c3 },
    { a: 'C', b: HC, color: INK, dash: true, w: 6, from: c(scene, 0, 0.5), to: c3 },
    { a: 'A', b: HA, color: INK, dash: true, w: 6, from: c(scene, 3, 0.3) },
    { a: 'E', b: 'P', color: AMB, w: 16, from: c(scene, 2, 0.1) },
    { a: 'P', b: 'B', color: BLU, w: 16, from: c(scene, 2, 0.35) },
  ];
  const extra = (u: number, g: Geo) => (
    <>
      <RightMark c={HC} p={g.C} q={g.E} u={u} color={INK} start={c(scene, 0, 0.7)} end={c3} />
      <Ticks a={g.P} b={g.E} at={[0, 1]} u={u} start={c(scene, 2, 0.15)} />
      <Ticks a={g.P} b={g.B} at={[0, 0.5, 1]} u={u} start={c(scene, 2, 0.4)} />
      <RightMark c={HA} p={g.A} q={g.E} u={u} color={INK} start={c(scene, 3, 0.5)} />
    </>
  );
  const e3 = c3;
  return (
    <>
      <Fig unk={-30} labels={mkLabs('m', 'x', 'y', -30)} regions={regions} segs={segs} extra={extra} />
      <Eq x={PX} y={140} start={c(scene, 0, 0.5)} end={e3} tex={T`CPE = 12`} />
      <Parts x={PX} y={240} end={e3} parts={[[T`CPB =`, c1 + 20], [T`14 + 10`, c(scene, 1, 0.3)], [T`= 24`, c(scene, 1, 0.55)]]} />
      <Eq x={PX} y={340} start={c(scene, 1, 0.78)} end={e3} tex={T`24 = 2 \times 12`} />
      <Chip x={PX} y={470} start={c(scene, 2, 0.3)} color={AMB} soft>EP: 1 part</Chip>
      <Chip x={PX} y={570} start={c(scene, 2, 0.55)} color={BLU} soft>PB: 2 parts</Chip>
      <Eq x={PX} y={140} start={c(scene, 3, 0.65)} tex={T`APB = 2 \times APE`} />
      <Eq x={PX} y={250} start={c(scene, 4, 0.4)} tex={T`APB = 2${T`\textcolor{#7b61ff}{y}`}`} />
    </>
  );
};

const Sol1Ad: SceneComponent = ({ scene }) => {
  const c2 = c(scene, 2), c3 = c(scene, 3);
  const regions: Reg[] = [
    { r: 'APB', color: AMB, from: c(scene, 0, 0.25), to: c2, op: 0.45 },
    { r: 'BPD', color: BLU, from: c(scene, 0, 0.55), to: c2, op: 0.4 },
    { r: 'APC', color: AMB, from: c(scene, 2, 0.15), op: 0.4 },
    { r: 'DPC', color: BLU, from: c(scene, 2, 0.6), op: 0.4 },
    { r: 'APC', color: VIO, from: c(scene, 2, 0.15), mode: 'out', sw: 12 },
  ];
  const pl = (k: number) => 1 + 0.12 * Math.sin(k);
  void pl;
  const segs: Seg[] = [
    { a: 'A', b: 'D', color: DEEP, w: 10, from: 0, dur: 16 },
    { a: 'B', b: HB, color: INK, dash: true, w: 6, from: c(scene, 0, 0.3), to: c2 },
    { a: 'A', b: 'P', color: AMB, w: 16, from: c(scene, 1, 0.1) },
    { a: 'P', b: 'D', color: BLU, w: 16, from: c(scene, 1, 0.25) },
  ];
  const extra = (u: number, g: Geo) => <RightMark c={HB} p={g.B} q={g.A} u={u} color={INK} start={c(scene, 0, 0.5)} end={c2} />;
  return (
    <>
      <Fig unk={-30} labels={mkLabs('m', 'x', 'y', -30)} regions={regions} segs={segs} extra={extra} />
      <Parts x={PX} y={120} parts={[[T`B:\ APB = 2y,`, c(scene, 0, 0.3)], [T`BPD = 14`, c(scene, 0, 0.6)]]} size={50} />
      <Parts x={PX} y={210} parts={[[T`AP : PD = 2y : 14`, c(scene, 1, 0.3)], [T`= y : 7`, c(scene, 1, 0.65)]]} />
      <Parts x={PX} y={320} parts={[[T`C:\ APC = y + 12,`, c(scene, 2, 0.3)], [T`DPC = 10`, c(scene, 2, 0.6)]]} size={50} />
      <Chip x={PX} y={410} start={c(scene, 2, 0.55)} color={AMB} soft size={44}>same height from C</Chip>
      <Eq x={PX} y={500} start={c(scene, 3, 0.4)} tex={T`AP : PD = (y + 12) : 10`} />
      <Eq x={PX} y={620} start={c(scene, 4, 0.3)} box size={64} tex={T`\dfrac{y}{7} = \dfrac{y + 12}{10}`} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const c3 = c(scene, 3), c4 = c(scene, 4);
  const y28 = c(scene, 1, 0.8), x35 = c(scene, 2, 0.75);
  const labs: Lab[] = [...known('m', -20), lab('m', 'APF', 'x', -20, GRN, { px: 60, to: x35 }), lab('m', 'APE', 'y', -20, VIO, { px: 60, to: y28 }),
    lab('m', 'APE', '28', y28, VIO, { px: 60 }), lab('m', 'APF', '35', x35, GRN, { px: 60 })];
  const fin = (u: number) => <polygon points={poly(GM, 'ABC')} fill="none" stroke={OK} strokeWidth={14 * u} strokeLinejoin="round" opacity={ease(useCurrentFrame(), c4, 10)} />;
  const rows: [number, number, string, string?][] = [
    [150, c(scene, 0, 0.25), T`10y = 7(y + 12)`], [250, c(scene, 0, 0.7), T`10y = 7y + 84`],
    [350, c(scene, 1, 0.2), T`3y = 84`], [450, c(scene, 1, 0.75), T`y = 28`, VIO],
    [550, c(scene, 2, 0.2), T`APB = 2 \times 28 = 56`], [650, c(scene, 2, 0.6), T`x = 56 - 21 = 35`, GRN],
  ];
  return (
    <>
      <Fig unk={-30} labels={labs} extra={fin} />
      {rows.map(([y, s, tex, col], i) => <Eq key={i} x={PX} y={y} start={s} end={c3} tex={tex} color={col ?? INK} />)}
      <Eq x={PX} y={160} start={c3 + 4} tex={T`14 + 10 + 12 + 21 = 57`} />
      <Parts x={PX} y={290} size={64} parts={[[T`57 + 35 + 28 =`, c(scene, 3, 0.35)], [<span key="b" style={{ display: 'inline-block', minWidth: 190, height: 84, border: `6px solid ${GRN}`, borderRadius: 18, background: '#fff', textAlign: 'center', fontSize: 66, fontWeight: 900, color: OK, lineHeight: '84px' }}>{useCurrentFrame() >= c4 + 4 ? '120' : ''}</span>, c(scene, 3, 0.35)]]} />
      <ChoiceRow x={PX} y={520} start={c3} rightAt={c4 + 18} size={50} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const c2 = c(scene, 2);
  const regions: Reg[] = [
    { r: 'FPB', color: AMB, from: c(scene, 1, 0.1), to: c2, op: 0.45 }, { r: 'BPC', color: BLU, from: c(scene, 1, 0.3), to: c2, op: 0.35 },
    { r: 'APF', color: AMB, from: c(scene, 2, 0.1), op: 0.45 }, { r: 'APC', color: BLU, from: c(scene, 2, 0.5), op: 0.3 },
  ];
  const segs: Seg[] = [
    { a: 'C', b: 'F', color: DEEP, w: 10, from: 0, dur: 16 },
    { a: 'F', b: 'P', color: AMB, w: 16, from: c(scene, 1, 0.05) }, { a: 'P', b: 'C', color: BLU, w: 16, from: c(scene, 1, 0.2) },
  ];
  return (
    <>
      <Fig unk={-30} labels={mkLabs('m', '35', '28', -30)} regions={regions} segs={segs} />
      <Chip x={PX} y={130} start={c(scene, 0, 0.45)} color={GRN} soft>Check along line CF</Chip>
      <Eq x={PX} y={260} start={c(scene, 1, 0.45)} tex={T`FP : PC = 21 : 24 = 7 : 8`} />
      <Eq x={PX} y={390} start={c(scene, 2, 0.6)} tex={T`APC = 28 + 12 = 40`} />
      <Eq x={PX} y={520} start={c(scene, 3, 0.3)} tex={T`35 : 40 = 7 : 8`} />
      <Chip x={PX} y={650} start={c(scene, 3, 0.65)} color={OK}>✓ both ratios match</Chip>
    </>
  );
};

const Sol2Be: SceneComponent = ({ scene }) => {
  const c1 = c(scene, 1), c2 = c(scene, 2), c3 = c(scene, 3);
  const regions: Reg[] = [
    { r: 'APC', color: GRN, from: c(scene, 0, 0.55), mode: 'flash', op: 0.4 }, { r: 'APB', color: VIO, from: c(scene, 0, 0.68), mode: 'flash', op: 0.4 }, { r: 'BPC', color: BLU, from: c(scene, 0, 0.8), mode: 'flash', op: 0.4 },
    { r: 'CPE', color: AMB, from: c(scene, 2, 0.15), to: c3, op: 0.5 }, { r: 'CBE', color: AMB, from: c(scene, 2, 0.2), to: c3, mode: 'out', sw: 10 },
    { r: 'APE', color: AMB, from: c(scene, 2, 0.6), to: c3, op: 0.5 }, { r: 'ABE', color: AMB, from: c(scene, 2, 0.65), to: c3, mode: 'out', sw: 10 },
    { r: 'APC', color: GRN, from: c3 + 6, op: 0.35 }, { r: 'ABC', color: GRN, from: c3 + 10, mode: 'out', sw: 12 },
  ];
  const segs: Seg[] = [
    { a: 'B', b: 'E', color: DEEP, w: 10, from: c1, dur: 16 },
    { a: 'E', b: 'P', color: AMB, w: 16, from: c(scene, 1, 0.12) }, { a: 'P', b: 'B', color: BLU, w: 16, from: c(scene, 1, 0.22) },
  ];
  const extra = (u: number, g: Geo) => (
    <>
      <Ticks a={g.P} b={g.E} at={[0, 1]} u={u} start={c(scene, 1, 0.15)} />
      <Ticks a={g.P} b={g.B} at={[0, 0.5, 1]} u={u} start={c(scene, 1, 0.25)} />
    </>
  );
  return (
    <>
      <Fig labels={known('m', -20)} regions={regions} segs={segs} extra={extra} />
      <Eq x={PX} y={110} start={c(scene, 0, 0.1)} box tex={T`\text{share} = \dfrac{\text{part}}{\text{whole}}`} size={54} />
      <Eq x={PX} y={290} start={c(scene, 1, 0.3)} end={c3} tex={T`CPE : CPB = 12 : 24`} />
      <Eq x={PX} y={380} start={c(scene, 1, 0.6)} end={c3} tex={T`EP = \dfrac{1}{3}\,EB`} />
      <Eq x={PX} y={540} start={c(scene, 2, 0.35)} end={c3} tex={T`CPE = \dfrac{1}{3}\,CBE`} />
      <Eq x={PX} y={690} start={c(scene, 2, 0.78)} end={c3} tex={T`APE = \dfrac{1}{3}\,ABE`} />
      <Eq x={PX} y={330} start={c3 + 14} box size={66} tex={T`APC = \dfrac{1}{3}\,ABC`} />
    </>
  );
};

const Sol2Cf: SceneComponent = ({ scene }) => {
  const c1 = c(scene, 1), c2 = c(scene, 2);
  const regions: Reg[] = [
    { r: 'FPB', color: AMB, from: c(scene, 0, 0.3), to: c2, op: 0.45 }, { r: 'BPC', color: BLU, from: c(scene, 0, 0.55), to: c2, op: 0.35 },
    { r: 'APB', color: VIO, from: c(scene, 2, 0.3), op: 0.35 }, { r: 'ABC', color: GRN, from: c(scene, 2, 0.7), mode: 'out', sw: 12 },
  ];
  const segs: Seg[] = [
    { a: 'C', b: 'F', color: DEEP, w: 10, from: 0, dur: 16 },
    { a: 'F', b: 'P', color: AMB, w: 16, from: c(scene, 0, 0.3) }, { a: 'P', b: 'C', color: BLU, w: 16, from: c(scene, 0, 0.55) },
  ];
  return (
    <>
      <Fig labels={known('m', -20)} regions={regions} segs={segs} />
      <Parts x={PX} y={120} parts={[[T`21 + 24`, c(scene, 0, 0.35)], [T`= 45`, c(scene, 0, 0.7)]]} />
      <Eq x={PX} y={210} start={c1 + 8} tex={T`FP = \dfrac{21}{45}\,FC`} />
      <Eq x={PX} y={375} start={c(scene, 1, 0.65)} tex={T`\dfrac{21}{45} = \dfrac{7}{15}`} />
      <Eq x={PX} y={550} start={c(scene, 2, 0.45)} box size={60} tex={T`APB = \dfrac{7}{15}\,ABC`} />
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene }) => {
  const c2 = c(scene, 2);
  const regions: Reg[] = [
    { r: 'APC', color: GRN, from: c(scene, 0, 0.1), op: 0.4 }, { r: 'APB', color: VIO, from: c(scene, 0, 0.55), op: 0.4 }, { r: 'BPC', color: BLU, from: c(scene, 1, 0.15), op: 0.4 },
  ];
  const w = 780;
  const cw = w / 15;
  return (
    <>
      <Fig labels={known('m', -20)} regions={regions} />
      <Bar x={PX} y={150} w={w} groups={[[0, 5, GRN, c(scene, 0, 0.1)], [5, 12, VIO, c(scene, 0, 0.55)], [12, 15, BLU, c(scene, 1, 0.15)]]} />
      <Label x={PX + 0.5 * cw} y={245} start={c(scene, 0, 0.1)} size={48} color={GRN}>APC</Label>
      <Label x={PX + 6 * cw} y={245} start={c(scene, 0, 0.55)} size={48} color={VIO}>APB</Label>
      <Label x={PX + 12 * cw} y={245} start={c(scene, 1, 0.15)} size={48} color={BLU}>BPC</Label>
      <Eq x={PX} y={320} start={c(scene, 0, 0.1)} end={c2} tex={T`\dfrac{1}{3} = \dfrac{5}{15}`} />
      <Eq x={PX} y={470} start={c(scene, 0, 0.62)} end={c2} tex={T`\dfrac{5}{15} + \dfrac{7}{15} = \dfrac{12}{15}`} />
      <Eq x={PX} y={650} start={c(scene, 1, 0.4)} end={c2} tex={T`BPC = \dfrac{3}{15} = \dfrac{1}{5}`} />
      <Eq x={PX} y={340} start={c(scene, 2, 0.1)} tex={T`BPC = 24`} />
      <Parts x={PX} y={450} size={72} parts={[[T`5 \times 24 =`, c(scene, 2, 0.4)], [<span key="a" style={{ display: 'inline-block', border: `6px solid ${GRN}`, borderRadius: 18, background: '#fff', padding: '4px 26px', fontSize: 80, fontWeight: 900, color: OK }}>120</span>, c(scene, 2, 0.82)]]} />
      <Chip x={PX} y={650} start={c(scene, 3, 0.15)} color={VIO} size={42}>One big triangle known? Use shares.</Chip>
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

type Trap = { id: string; from: number; to: number; head: string; sub: string; rows: string[]; fig: Reg[]; };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => c(scene, i);
  const pcs = (list: string[], color: string): Reg[] => list.map((r) => ({ r, color, from: -20, op: 0.3 }));
  const traps: Trap[] = [
    { id: '108', from: L(0), to: L(1), head: '108', sub: 'if you leave out the 12', rows: [T`14 + 10 + 21 + 35 + 28 = 108`], fig: pcs(['BPD', 'DPC', 'FPB', 'APF', 'APE'], RED) },
    { id: '96', from: L(1), to: L(2), head: '96', sub: 'if you leave out 14 and 10', rows: [T`12 + 21 + 35 + 28 = 96`], fig: pcs(['CPE', 'FPB', 'APF', 'APE'], RED) },
    { id: '100', from: L(2), to: L(4), head: '100', sub: 'if you double triangle ADC', rows: [T`10 + 12 + 28 = 50`, T`2 \times 50 = 100`], fig: [{ r: 'ADC', color: RED, from: -20, mode: 'out', sw: 12 }, { r: 'ADC', color: RED, from: -20, op: 0.2 }] },
    { id: '112', from: L(4), to: L(6), head: '112', sub: 'if you double triangle APB', rows: [T`35 + 21 = 56`, T`2 \times 56 = 112`], fig: [{ r: 'APB', color: RED, from: -20, mode: 'out', sw: 12 }, { r: 'APB', color: RED, from: -20, op: 0.2 }] },
  ];
  const cur = traps.find((t) => f >= t.from - 1 && f < t.to + 6) ?? traps[0];
  const lastTrap = f >= L(4);
  const segs: Seg[] = [];
  void segs;
  const labs = [...known('m', -20).map((l, i) => (i === 1 ? { ...l, p: [640, 742] as Pt } : i === 2 ? { ...l, p: [795, 690] as Pt } : l)), lab('m', 'APF', '35', -20, GRN, { px: 56 }), lab('m', 'APE', '28', -20, VIO, { px: 56 })];
  const extra = (u: number) => f >= L(3) && f < L(4) + 10 ? <circle cx={GM.D[0]} cy={GM.D[1]} r={16 * u} fill={RED} /> : null;
  return (
    <>
      <Fig tx={40} ty={5} s={0.68} npx={48} base={[]} labels={labs.map((l) => ({ ...l, px: 52 }))} regions={cur.fig.map((r) => ({ ...r, from: cur.from }))} extra={extra} />
      {traps.map((t) => (
        <div key={t.id}>
          <Panel x={740} y={130} w={1140} h={t.id === '100' ? 580 : t.id === '112' ? 590 : 330} start={t.from} end={t.to + 4} />
          <Chip x={780} y={160} start={t.from + 4} end={t.to} color={RED} size={72}>{t.head}</Chip>
          <Label x={780} y={280} start={t.from + 10} end={t.to} size={50} color={RED}>{t.sub}</Label>
          {t.rows.map((r, i) => <Eq key={i} x={780} y={370 + i * 110} start={t.from + 24 + i * 22} end={t.id === '112' ? L(5) : t.to} tex={r} size={60} />)}
        </div>
      ))}
      {/* line 3: D is not a midpoint */}
      <Chip x={780} y={600} start={c(scene, 3, 0.15)} end={L(4)} color={RED} soft size={48}>D is the midpoint of BC?</Chip>
      <Strike x={780} y={670} w={620} start={c(scene, 3, 0.55)} end={L(4)} />
      <Eq x={1450} y={594} start={c(scene, 3, 0.62)} end={L(4)} tex={T`14 \neq 10`} color={RED} size={56} />
      {/* line 5: seven fifteenths is less than half */}
      <Bar x={780} y={400} w={780} start={L(5)} groups={[[0, 7, RED, L(5) + 4]]} mark={7.5} />
      <Eq x={780} y={510} start={c(scene, 5, 0.5)} tex={T`\dfrac{7}{15} < \dfrac{1}{2}`} size={60} />
      {lastTrap ? null : null}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const q = [0.08, 0.3, 0.55, 0.78].map((t) => c(scene, 1, t));
  const regions: Reg[] = KN.map((r, i): Reg => ({ r, color: [BLU, VIO, AMB, GRN][i], from: q[i], mode: 'flash', op: 0.5 }));
  const labs = ['15', '5', '4', '20'].map((t, i) => lab('v', KN[i], t, q[i] + 10));
  return (
    <>
      <Fig v="v" base={[]} labels={labs} regions={[...regions, { r: 'ABC', color: VIO, from: c(scene, 2, 0.1), mode: 'flash', op: 0.3, sw: 14 }]} />
      <QCard x={1000} y={120} w={880} v="v" />
      <Eq x={1040} y={480} start={c(scene, 2, 0.45)} tex={T`ABC = \;?`} size={80} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const c1 = c(scene, 1), c2 = c(scene, 2), c3 = c(scene, 3), c4 = c(scene, 4);
  const y6 = c(scene, 3, 0.85);
  const labs: Lab[] = [...known('v', -20), lab('v', 'APF', '?', -20, RED, { px: 60, to: y6 }), lab('v', 'APE', '?', -20, RED, { px: 60, to: c1 + 20 }), lab('v', 'APE', 'y', c1 + 20, VIO, { px: 60, to: y6 }), lab('v', 'APE', '6', y6, VIO, { px: 60 })];
  const regions: Reg[] = [{ r: 'APE', color: VIO, from: c1 + 20, op: 0.2 }, { r: 'ABC', color: OK, from: c4, mode: 'out', sw: 14 }];
  const segs: Seg[] = [
    { a: 'B', b: 'E', color: DEEP, w: 10, from: 0, dur: 16, to: c2 },
    { a: 'E', b: 'P', color: AMB, w: 16, from: c(scene, 0, 0.45), to: c2 }, { a: 'P', b: 'B', color: BLU, w: 16, from: c(scene, 0, 0.6), to: c2 },
    { a: 'A', b: 'D', color: DEEP, w: 10, from: c2, dur: 16 },
  ];
  const extra = (u: number, g: Geo) => (
    <>
      <Ticks a={g.P} b={g.E} at={[0, 1]} u={u} start={c(scene, 0, 0.5)} end={c2} />
      <Ticks a={g.P} b={g.B} at={[0, 0.2, 0.4, 0.6, 0.8, 1]} u={u} start={c(scene, 0, 0.65)} end={c2} />
    </>
  );
  return (
    <>
      <Fig v="v" base={KN} labels={labs} regions={regions} segs={segs} extra={extra} />
      <Eq x={PX} y={140} start={c(scene, 0, 0.2)} end={c2} tex={T`4 : (15 + 5) = 4 : 20`} />
      <Chip x={PX} y={270} start={c(scene, 0, 0.5)} end={c2} color={AMB} soft>EP: 1 part</Chip>
      <Chip x={PX} y={370} start={c(scene, 0, 0.7)} end={c2} color={BLU} soft>PB: 5 parts</Chip>
      <Eq x={PX} y={500} start={c1 + 30} end={c2} tex={T`APB = 5y`} />
      <Eq x={PX} y={140} start={c(scene, 2, 0.1)} end={c3} tex={T`\text{from }B:\ \dfrac{5y}{15} = \dfrac{y}{3}`} size={56} />
      <Eq x={PX} y={290} start={c(scene, 2, 0.55)} end={c3} tex={T`\text{from }C:\ \dfrac{y + 4}{5}`} size={56} />
      <Eq x={PX} y={140} start={c3 + 4} end={c4} tex={T`\dfrac{y}{3} = \dfrac{y + 4}{5}`} />
      <Eq x={PX} y={310} start={c(scene, 3, 0.35)} end={c4} tex={T`5y = 3y + 12`} />
      <Eq x={PX} y={410} start={c(scene, 3, 0.6)} end={c4} tex={T`2y = 12`} />
      <Eq x={PX} y={510} start={c(scene, 3, 0.8)} end={c4} tex={T`y = 6`} color={VIO} />
      <Eq x={PX} y={140} start={c(scene, 4, 0.08)} tex={T`APB = 5 \times 6 = 30`} />
      <Eq x={PX} y={240} start={c(scene, 4, 0.3)} tex={T`APC = 6 + 4 = 10`} />
      <Eq x={PX} y={340} start={c(scene, 4, 0.5)} tex={T`BPC = 15 + 5 = 20`} />
      <Eq x={PX} y={470} start={c(scene, 4, 0.75)} box size={64} tex={T`30 + 10 + 20 = 60`} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c1 = c(scene, 1);
  const regions: Reg[] = [
    { r: 'CPE', color: AMB, from: c(scene, 0, 0.3), op: 0.45 }, { r: 'CPB', color: BLU, from: c(scene, 0, 0.36), op: 0.35 },
    { r: 'APE', color: AMB, from: c(scene, 0, 0.6), op: 0.45 }, { r: 'APB', color: BLU, from: c(scene, 0, 0.66), op: 0.35 },
  ];
  const flash = (k: number) => ({ color: 'rgba(91,61,245,0.30)', w: 34, from: c(scene, 1, 0.25 + k * 0.22), dur: 14, to: c(scene, 1, 0.25 + k * 0.22) + 40 });
  const segs: Seg[] = [
    { a: 'B', b: 'E', color: DEEP, w: 10, from: 0, dur: 16, to: c1 },
    ...(['A', 'B', 'C'] as const).map((k, i): Seg => ({ a: k, b: ['D', 'E', 'F'][i], ...flash(i) })),
  ];
  const extra = (u: number, g: Geo) => (
    <>
      <EqTag p={lerpP(g.A, g.P, 0.5)} u={u} start={c(scene, 1, 0.35)} />
      <EqTag p={lerpP(g.P, g.E, 0.6)} u={u} start={c(scene, 1, 0.57)} />
      <EqTag p={lerpP(g.F, g.P, 0.55)} u={u} start={c(scene, 1, 0.79)} />
    </>
  );
  const MC = (y: number, s: number, a: string, b: string, col: string) => (
    <Label x={PX} y={y} start={s} size={52} color={col}>{a}<span style={{ color: INK, fontWeight: 700 }}> {b}</span></Label>
  );
  return (
    <>
      <Fig unk={-30} labels={mkLabs('m', '35', '28', -30)} regions={regions} segs={segs} extra={extra} />
      <Chip x={PX} y={150} start={c(scene, 0, 0.45)} color={VIO} soft size={46}>one line, two sides, same ratio</Chip>
      {MC(290, c(scene, 0, 0.7), 'From C:', 'CPE and CPB', AMB)}
      {MC(380, c(scene, 0, 0.8), 'From A:', 'APE and APB', BLU)}
      {MC(520, c(scene, 1, 0.3), 'Each line through P:', 'one equation', GRN)}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} v="m" />,
  'sol1-tool': Sol1Tool, 'sol1-be': Sol1Be, 'sol1-ad': Sol1Ad, 'sol1-solve': Sol1Solve, 'sol1-check': Sol1Check,
  'sol2-be': Sol2Be, 'sol2-cf': Sol2Cf, 'sol2-finish': Sol2Finish,
  traps: Traps, variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} v="v" />,
  'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with 14, 10, 12, 21 and a red "?" in each top piece. No answer, no points, no sum.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Two Are', <span key="u" style={{ color: RED }}>Missing</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig fr={1000} tx={-45} ty={-85} s={0.75} names={false} base={KN}
        labels={[...known('m', 0, { px: 47 }).map((l, i) => ({ ...l, p: ([[391, 734], [645, 738], [780, 692], [255, 668]] as Pt[])[i] })), lab('m', 'APF', '?', 0, RED, { px: 120 }), lab('m', 'APE', '?', 0, RED, { px: 120 })]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
