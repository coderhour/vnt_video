import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-tesseract-bug-chase';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // bug 1
const OK = C.green;
const VIO = C.violet; // bug 2
const AMB = C.amber; // marks
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const DIAG = '#cfd4e0';

type Words = Record<string, [string, number][]>;
/** Spoken words of line i (hyphenated words split: "twenty-eight" -> twenty, eight). */
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

const W = (t: string) => <span>{t}</span>;
const BLUE = C.blue;

// ---------- the cube drawing (4-D tesseract: two oblique cubes + 8 diagonal edges; 3-D cube for the variant) ----------
type G = { s: number; tx: number; ty: number; U?: number[][]; bs?: number; ew?: number };
const U4 = [[260, 0], [0, -260], [120, -90], [600, 140]];
const U3 = [[360, 0], [0, -360], [180, -130]];
const vpos = (g: G, v: string): [number, number] => {
  const U = g.U ?? U4;
  let x = 0, y = 0;
  for (let k = 0; k < v.length; k++) if (v[k] === '1') { x += U[k][0]; y += U[k][1]; }
  return [g.tx + g.s * x, g.ty + g.s * y];
};
const allV = (n: number) => range(2 ** n).map((i) => i.toString(2).padStart(n, '0'));
const edgesOf = (n: number) => {
  const out: [string, string][] = [];
  for (const a of allV(n)) for (let k = 0; k < n; k++) if (a[k] === '0') out.push([a, a.slice(0, k) + '1' + a.slice(k + 1)]);
  return out;
};
const nbrs = (v: string) => v.split('').map((c, k) => v.slice(0, k) + (c === '0' ? '1' : '0') + v.slice(k + 1));

const BugG: React.FC<{ x: number; y: number; color: string; k?: number }> = ({ x, y, color, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[-1, 1].map((sx) => [-13, 0, 13].map((dy) => <line key={`${sx}${dy}`} x1={sx * 18} y1={dy} x2={sx * 33} y2={dy * 1.5} stroke="#333" strokeWidth={4} strokeLinecap="round" />))}
    <circle cy={-27} r={11} fill="#333" />
    <circle r={27} fill={color} stroke="#fff" strokeWidth={5} />
    <line x1={0} y1={-22} x2={0} y2={26} stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
    {[[-11, -6], [11, -6], [-11, 12], [11, 12]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={5} fill="#fff" />)}
  </g>
);

type Glow = { a: string; b: string; color: string; start: number; end?: number };
type BugSp = { color: string; path: [string, number][]; pulse?: number[]; ghost?: boolean };
type Lab = { v: string; color: string; dx: number; dy: number; start?: number; end?: number };
const bugAt = (g: G, path: [string, number][], f: number): [number, number] => {
  let p = vpos(g, path[0][0]);
  for (let i = 1; i < path.length; i++) {
    if (f >= path[i][1]) {
      const a = vpos(g, path[i - 1][0]), b = vpos(g, path[i][0]);
      const q = Math.min(1, (f - path[i][1]) / 14), e = q * q * (3 - 2 * q);
      p = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    }
  }
  return p;
};
const Tess: React.FC<{ g: G; glow?: Glow[]; bugs?: BugSp[]; labels?: Lab[]; opacity?: number }> = ({ g, glow = [], bugs = [], labels = [], opacity = 1 }) => {
  const f = useCurrentFrame();
  const n = (g.U ?? U4).length;
  const ew = g.ew ?? 4;
  const dot = Math.max(5, 8 * Math.min(1, g.s * 1.4));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      {edgesOf(n).map(([a, b]) => {
        const p = vpos(g, a), q = vpos(g, b);
        return <line key={a + b} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#cdd3e2" strokeWidth={ew} strokeLinecap="round" />;
      })}
      {glow.map((e, i) => {
        if (f < e.start || f >= (e.end ?? INF)) return null;
        const p = vpos(g, e.a), q = vpos(g, e.b);
        const o = ease(f, e.start, 8) * (1 - ease(f, (e.end ?? INF) - 7, 7));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={e.color} strokeWidth={ew * 2.4} strokeLinecap="round" opacity={o} />;
      })}
      {allV(n).map((v) => {
        const p = vpos(g, v);
        return <circle key={v} cx={p[0]} cy={p[1]} r={dot} fill="#b3bbd0" />;
      })}
      {bugs.map((b, i) => {
        const p = bugAt(g, b.path, f);
        const pk = Math.max(0, ...(b.pulse ?? []).map((s) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26)))));
        return <BugG key={i} x={p[0]} y={p[1]} color={b.color} k={(g.bs ?? 1) * (1 + 0.45 * pk)} />;
      })}
      {labels.map((l, i) => {
        const st = l.start ?? 0;
        if (f < st || f >= (l.end ?? INF)) return null;
        const p = vpos(g, l.v);
        const wd = 36 + 30 * l.v.length;
        return (
          <g key={i} opacity={ease(f, st, 8)}>
            <rect x={p[0] + l.dx - wd / 2} y={p[1] + l.dy - 33} width={wd} height={66} rx={20} fill="#fff" stroke={l.color} strokeWidth={5} />
            <text x={p[0] + l.dx} y={p[1] + l.dy + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink}>{l.v}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- digit tiles, marks, strip ----------
const TW = 84, TH = 96, TG = 8;
const TileRow: React.FC<{ x: number; y: number; digits: string; color: string; start?: number; end?: number; ring?: number[]; ringFrom?: number; over?: { digits: string; from: number }; lift?: { x: number; y: number; s: number; from: number; dur: number } }> = ({
  x, y, digits, color, start = 0, end = INF, ring = [], ringFrom = INF, over, lift,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const shown = over && f >= over.from ? over.digits : digits;
  const p = lift ? ease(f, lift.from, lift.dur) : 1;
  const lx = lift ? lift.x + (x - lift.x) * p : x;
  const ly = lift ? lift.y + (y - lift.y) * p : y;
  const sc = lift ? lift.s + (1 - lift.s) * p : 1;
  const neutral = color === 'neutral';
  return (
    <div style={{ position: 'absolute', left: lx, top: ly, display: 'flex', gap: TG, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {shown.split('').map((d, i) => {
        const r = ring.includes(i) && f >= ringFrom;
        return (
          <div key={i} style={{ width: TW, height: TH, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
            background: neutral ? NEU : color + '26', border: `6px solid ${r ? AMB : neutral ? '#cfd4e2' : color}`, boxShadow: r ? `0 0 14px ${AMB}` : 'none' }}>{d}</div>
        );
      })}
    </div>
  );
};
/** Amber "mark" tiles under places where two strings differ: [place, on, off?]. */
const MarkRow: React.FC<{ x: number; y: number; list: [number, number, number?][]; end?: number }> = ({ x, y, list, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {list.map(([i, on, off = INF]) => {
        if (f < on || f >= off) return null;
        const p = pop(f, on);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (TW + TG), top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 18, background: AMB, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, p)})`, opacity: (1 - ease(f, end - 7, 7)) * (f >= off - 6 ? 1 - ease(f, off - 6, 6) : 1) }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#fff' }} />
          </div>
        );
      })}
    </>
  );
};
const SX = 100, SY = 140;
/** The difference strip: bug 1's string, bug 2's string, and the marks. */
const Strip: React.FC<{ a?: string; b?: string; start?: number; end?: number; marks: [number, number, number?][]; over?: { a: string; b: string; from: number }; lift?: boolean[]; liftSpec?: { a: [number, number]; b: [number, number]; from: number; dur: number } }> = ({
  a = '0000', b = '1100', start = 0, end = INF, marks, over, liftSpec,
}) => (
  <>
    <TileRow x={SX} y={SY} digits={a} color={GRN} start={start} end={end} over={over && { digits: over.a, from: over.from }} lift={liftSpec && { x: liftSpec.a[0], y: liftSpec.a[1], s: 0.3, from: liftSpec.from, dur: liftSpec.dur }} />
    <TileRow x={SX} y={SY + 108} digits={b} color={VIO} start={start} end={end} over={over && { digits: over.b, from: over.from }} lift={liftSpec && { x: liftSpec.b[0], y: liftSpec.b[1], s: 0.3, from: liftSpec.from, dur: liftSpec.dur }} />
    <MarkRow x={SX} y={SY + 224} list={marks} end={end} />
  </>
);
const Pill: React.FC<{ x: number; y: number; texts: [string, number][]; color?: string; end?: number }> = ({ x, y, texts, color = AMB, end = INF }) => {
  const f = useCurrentFrame();
  const cur = [...texts].reverse().find(([, s]) => f >= s);
  if (!cur || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, texts[0][1])})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, color: C.ink, borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, opacity: 1 - ease(f, end - 7, 7) }}>{cur[0]}</div>
  );
};

// ---------- the 4x4 grid of picks ----------
type Paint = { sel: (i: number, j: number) => boolean; from: number; fill?: string; border?: string };
const GOX = 1260, GOY = 300, CW = 130, CH = 100;
const Grid: React.FC<{ n: number; ox?: number; oy?: number; cw?: number; ch?: number; start: number; paints?: Paint[]; rowLab?: number; colLab?: number; end?: number; fs?: number }> = ({
  n, ox = GOX, oy = GOY, cw = CW, ch = CH, start, paints = [], rowLab = start, colLab = start, end = INF, fs = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(n).map((k) => (
        <div key={`r${k}`}>
          <div style={{ position: 'absolute', left: ox - 70, top: oy + k * ch + ch / 2 - 33, width: 56, textAlign: 'center', fontSize: fs, fontWeight: 900, color: GRN, opacity: ease(f, rowLab, 8) }}>{k + 1}</div>
          <div style={{ position: 'absolute', left: ox + k * cw + cw / 2 - 28, top: oy - 66, width: 56, textAlign: 'center', fontSize: fs, fontWeight: 900, color: VIO, opacity: ease(f, colLab, 8) }}>{k + 1}</div>
        </div>
      ))}
      {range(n * n).map((c) => {
        const i = Math.floor(c / n), j = c % n;
        let fill = NEU, border = '#cfd4e2';
        for (const p of paints) if (f >= p.from && p.sel(i, j)) { fill = p.fill ?? fill; border = p.border ?? border; }
        return <div key={c} style={{ position: 'absolute', left: ox + j * cw + 4, top: oy + i * ch + 4, width: cw - 8, height: ch - 8, boxSizing: 'border-box', borderRadius: 16, background: fill, border: `5px solid ${border}` }} />;
      })}
    </div>
  );
};
const isDiag = (i: number, j: number) => i === j;
const cellIn = (list: [number, number][]) => (i: number, j: number) => list.some(([a, b]) => a === i && b === j);
const GREEN_C = 'rgba(33,196,93,0.38)';
const BLUE_C = 'rgba(60,131,246,0.34)';

// ---------- state diagram: 0 (meet), 2 marks, 4 marks ----------
const StateDiagram: React.FC<{ ox: number; oy: number; s: number; t0: number; t42: number; t4l: number; hot?: [number, number][] }> = ({ ox, oy, s, t0, t42, t4l, hot = [] }) => {
  const f = useCurrentFrame();
  const r = 55 * s, sp = 360 * s;
  const X = [ox, ox + sp, ox + 2 * sp];
  const nodeO = ease(f, t0, 10);
  const arrow = (key: string, x1: number, x2: number, y: number, label: string, start: number, col = C.ink, ly = -1) => {
    const o = ease(f, start, 10);
    if (o <= 0) return null;
    const dir = x2 > x1 ? 1 : -1;
    return (
      <g key={key} opacity={o}>
        <line x1={x1} y1={y} x2={x2 - dir * 14} y2={y} stroke={col} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${x2},${y} ${x2 - dir * 22},${y - 13} ${x2 - dir * 22},${y + 13}`} fill={col} />
        <text x={(x1 + x2) / 2} y={y + (ly < 0 ? -34 * 0.9 : 54)} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>{label}</text>
      </g>
    );
  };
  const loop = (key: string, cx: number, label: string, start: number) => {
    const o = ease(f, start, 10);
    if (o <= 0) return null;
    const x1 = cx - 0.45 * r, x2 = cx + 0.45 * r, y1 = oy - 0.9 * r;
    return (
      <g key={key} opacity={o}>
        <path d={`M ${x1} ${y1} C ${cx - 1.3 * r} ${oy - 3 * r}, ${cx + 1.3 * r} ${oy - 3 * r}, ${x2 - 3} ${y1 - 8}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${x2},${y1} ${x2 - 20},${y1 - 22} ${x2 + 9},${y1 - 20}`} fill={C.ink} />
        <text x={cx} y={oy - 2.55 * r - 12} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>{label}</text>
      </g>
    );
  };
  const nodes: [number, string, string][] = [[0, '0', OK], [1, '2', AMB], [2, '4', AMB]];
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      <g opacity={nodeO}>
        {nodes.map(([k, t, col]) => {
          const h = hot.find(([nk, st]) => nk === k && f >= st && f < st + 40);
          return (
            <g key={k}>
              <circle cx={X[k]} cy={oy} r={r} fill="#fff" stroke={h ? VIO : col} strokeWidth={h ? 10 : 7} />
              <text x={X[k]} y={oy + 2} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={C.ink}>{t}</text>
            </g>
          );
        })}
      </g>
      {arrow('a20', X[1] - r - 6, X[0] + r + 12, oy - 14 * s, '1/8', t0)}
      {arrow('a24', X[1] + r + 6, X[2] - r - 12, oy - 14 * s, '1/8', t0)}
      {loop('l2', X[1], '3/4', t0)}
      {arrow('a42', X[2] - r - 6, X[1] + r + 12, oy + 16 * s, '3/4', t42, C.ink, 1)}
      {loop('l4', X[2], '1/4', t4l)}
    </svg>
  );
};

// ---------- question card + choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number }> = ({ x = 60, y = 128, w, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.28, ...fadeUp(f, 4, 8) }}>
      The vertices of a 4-dimensional cube are the {mk(m1, '16 strings of four digits, each 0 or 1')}, and two vertices are joined by an edge when their strings differ in exactly one digit. One bug is at 0000 and another is at 1100. Each minute, each bug moves along an edge chosen at random from its vertex, each of its 4 edges with equal chance, and the two bugs choose independently. {mk(m2, 'What is the expected number of minutes until the two bugs are on the same vertex?')}
    </div>
  );
};
const CHOICES = ['14', '28', '56', '64', '70'];
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x = 60, y = 566, pulses = [], greenAt = INF, start = 4, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${c}}{3}`} size={54} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 52 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const MiniCount: React.FC<{ scene: Scene; seconds: number }> = ({ scene, seconds }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const left = Math.max(0, Math.min(seconds, Math.ceil((scene.frames - f) / 30)));
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 75, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: 60, top: 680, display: 'flex', alignItems: 'center', gap: 30, opacity: ease(f, 0, 10) }}>
      <div style={{ fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: GRN }}>!</span></div>
      <svg width={190} height={180} viewBox="-95 -90 190 180">
        <circle r={R} fill="#fff" stroke={C.line} strokeWidth={14} />
        <circle r={R} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <text y={4} fontSize={84} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{left}</text>
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

// ---------- intro ----------
const G4: G = { s: 1.2, tx: 300, ty: 600 };
const BUG1: BugSp = { color: GRN, path: [['0000', 0]] };
const BUG2: BugSp = { color: VIO, path: [['1100', 0]] };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'when');
  const mid = vpos(G4, '0000').map((v, i) => (v + vpos(G4, '1100')[i]) / 2);
  return (
    <>
      <Tess g={G4}
        bugs={[{ color: GRN, path: [['0000', 0], ['0001', 40], ['0000', 90]] }, { color: VIO, path: [['1100', 0], ['1101', 60], ['1100', 110]] }]}
        labels={[{ v: '0000', color: GRN, dx: 0, dy: 68 }, { v: '1100', color: VIO, dx: 0, dy: -72 }]} />
      <Chip x={60} y={150} start={0} color={C.ink} soft size={48}>Leon</Chip>
      {f >= q && (
        <div style={{ position: 'absolute', left: mid[0] - 70, top: mid[1] - 70, width: 140, height: 140, borderRadius: '50%', background: '#fff', border: `6px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: AMB, transform: `scale(${pop(f, q)})` }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const G3: G = { s: 0.75, tx: 140, ty: 440 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const pulses = [w(6, 'choice'), w(6, 'choice', 0, 0, 1), w(6, 'choice', 0, 0, 2), w(7, 'choice'), w(7, 'choice', 0, 0, 1)];
  return (
    <>
      <Tess g={G4} bugs={[BUG1, BUG2]} labels={[{ v: '0000', color: GRN, dx: 0, dy: 68 }, { v: '1100', color: VIO, dx: 0, dy: -72 }]} opacity={1 - ease(f, 4, 18)} />
      <Win from={0} to={L3}>
        <QCard w={1800} m1={w(1, 'sixteen')} />
      </Win>
      <Win from={L6} to={INF}>
        <QCard w={1800} m1={0} m2={w(5, 'expected')} />
      </Win>
      <ChoiceRow pulses={pulses} />
      <Win from={L3} to={L6}>
        <Tess g={G3}
          glow={[
            { a: '0000', b: '1000', color: AMB, start: w(2, 'differ'), end: L4 },
            ...nbrs('0000').map((b): Glow => ({ a: '0000', b, color: GRN, start: w(4, 'four'), end: L6 })),
            ...nbrs('1100').map((b): Glow => ({ a: '1100', b, color: VIO, start: w(4, 'picked'), end: L6 })),
          ]}
          bugs={[{ ...BUG1, pulse: [w(3, 'zero')] }, { ...BUG2, pulse: [w(3, 'one', 0, 0, 1)] }]}
          labels={[{ v: '0000', color: GRN, dx: 0, dy: 62 }, { v: '1100', color: VIO, dx: 40, dy: -70 }]} />
        {/* L3: two strings differ in one digit */}
        <TileRow x={1000} y={200} digits="0000" color="neutral" start={w(2, 'strings')} end={L4} />
        <TileRow x={1000} y={316} digits="1000" color="neutral" start={w(2, 'differ')} end={L4} ring={[0]} ringFrom={w(2, 'exactly')} />
        <Chip x={1000} y={450} start={w(2, 'one', 0, 0, 0)} end={L4} color={AMB} soft size={52}>1 digit changed</Chip>
        {/* L4: the two bug strings */}
        <TileRow x={1000} y={200} digits="0000" color={GRN} start={w(3, 'zero')} end={L5} />
        <TileRow x={1000} y={316} digits="1100" color={VIO} start={w(3, 'one', 0, 0, 1)} end={L5} />
        <Label x={1400} y={218} center={false} start={w(3, 'zero')} end={L5} color={GRN} size={52} weight={900}>bug 1</Label>
        <Label x={1400} y={334} center={false} start={w(3, 'one', 0, 0, 1)} end={L5} color={VIO} size={52} weight={900}>bug 2</Label>
        {/* L5: four edges each */}
        <Chip x={1000} y={210} start={w(4, 'four')} color={GRN} size={52}>bug 1: 4 edges</Chip>
        <Chip x={1000} y={320} start={w(4, 'picked')} color={VIO} size={52}>bug 2: 4 edges</Chip>
        <Label x={1000} y={440} center={false} start={w(4, 'random')} size={52}>every edge: equal chance</Label>
      </Win>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g: G = { s: 0.8, tx: 400, ty: 590 };
  const w = (p: string, nth = 0) => wf(scene, 0, p, 0, 0, nth);
  return (
    <>
      <Tess g={g} bugs={[BUG1, BUG2]} labels={[{ v: '0000', color: GRN, dx: 0, dy: 62 }, { v: '1100', color: VIO, dx: 0, dy: -68 }]} />
      <Chip x={60} y={140} start={0} color={VIO} size={52}>Asked</Chip>
      <Label x={290} y={150} center={false} start={w('expected')} size={52} weight={900}>expected number = the average wait</Label>
      {[0, 1, 2].map((k) => (
        <Chip key={k} x={1400} y={300 + k * 105} start={w('many') + k * 14} color={MET} soft size={52}>run {k + 1}: …</Chip>
      ))}
      <Label x={1400} y={620} center={false} start={w('runs')} size={52} weight={900} color={MET} w={480}>average of many runs</Label>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow />
    <Tess g={{ s: 0.62, tx: 1180, ty: 745, bs: 0.8, ew: 4 }} bugs={[BUG1, BUG2]} />
    <MiniCount scene={scene} seconds={5} />
  </>
);

// ---------- solution 1: follow the difference ----------
const Marks: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const gm: G = { s: 0.6, tx: 480, ty: 640 };
  const v1 = vpos(gm, '0000'), v2 = vpos(gm, '1100');
  const lf = w(0, 'follow', 0, 0, 1);
  const flip = w(4, 'flip');
  return (
    <>
      <Win from={0} to={L2 + 12}>
        <Tess g={gm} bugs={[BUG1, BUG2]} labels={[{ v: '0000', color: GRN, dx: 0, dy: 62 }, { v: '1100', color: VIO, dx: 10, dy: -62 }]} />
      </Win>
      <Strip start={lf} marks={[[0, w(1, 'first'), flip], [1, w(1, 'two')], [2, flip]]}
        liftSpec={{ a: [v1[0] - 54, v1[1] - 14], b: [v2[0] - 54, v2[1] - 14], from: lf, dur: 28 }}
        over={{ a: '1000', b: '1110', from: flip }} />
      <Pill x={520} y={SY + 244} texts={[['marks: 2', w(1, 'two', 0, 0, 1)]]} />
      <Chip x={100} y={500} start={w(2, 'zero')} color={GRN} soft size={52}>meet when marks: 0</Chip>
      <Chip x={100} y={690} start={w(4, 'stays')} color={AMB} soft size={52}>count stays even</Chip>
      {/* L4: the 4 x 4 grid of picks */}
      <Label x={1460} y={128} start={w(3, 'sixteen')} size={56} weight={900}>4 × 4 = 16 pairs</Label>
      <Label x={1030} y={215} center={false} start={w(3, 'two', 0, 0, 0)} size={48} weight={900} color={VIO}>bug 2</Label>
      <Label x={1030} y={470} center={false} start={w(3, 'picks')} size={48} weight={900} color={GRN}>bug 1</Label>
      <Grid n={4} start={L4} rowLab={w(3, 'picks')} colLab={w(3, 'two', 0, 0, 0)}
        paints={[{ sel: isDiag, from: w(4, 'same'), fill: DIAG, border: MET }]} />
      <Chip x={1030} y={735} start={w(4, 'change')} color={MET} soft size={48}>same place: no change</Chip>
    </>
  );
};

const Moves: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const four = w(4, 'four');
  const meets: [number, number][] = [[0, 1], [1, 0]];
  const to4: [number, number][] = [[2, 3], [3, 2]];
  const rest = (i: number, j: number) => !cellIn([...meets, ...to4])(i, j);
  return (
    <>
      <Strip marks={[[0, 0], [1, 0], [2, four], [3, four]]} over={{ a: '0000', b: '1111', from: four }} />
      <Pill x={520} y={SY + 244} texts={[['marks: 2', 0], ['marks: 4', four]]} />
      <Label x={1460} y={128} start={0} size={56} weight={900}>4 × 4 = 16 pairs</Label>
      <Label x={1030} y={215} center={false} start={0} size={48} weight={900} color={VIO}>bug 2</Label>
      <Label x={1030} y={470} center={false} start={0} size={48} weight={900} color={GRN}>bug 1</Label>
      <Grid n={4} start={0}
        paints={[
          { sel: isDiag, from: 0, fill: DIAG, border: MET },
          { sel: cellIn([[0, 1]]), from: w(0, 'one'), fill: GREEN_C, border: OK },
          { sel: cellIn([[1, 0]]), from: w(0, 'either'), fill: GREEN_C, border: OK },
          { sel: cellIn([[2, 3]]), from: w(2, 'one'), fill: BLUE_C, border: BLUE },
          { sel: cellIn([[3, 2]]), from: w(2, 'each'), fill: BLUE_C, border: BLUE },
          { sel: rest, from: w(3, 'other'), border: AMB },
          { sel: (i, j) => !isDiag(i, j), from: w(4, 'different'), fill: BLUE_C, border: BLUE },
        ]} />
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={520} parts={[[T`\dfrac{2}{16}`, w(1, 'sixteen', 0, -4)], [T`= \dfrac18`, w(1, 'one')], [W('→ meet'), w(1, 'eight')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={520} parts={[[T`\dfrac18`, w(2, 'one', 0, 0, 1)], [W('→ 4 marks'), w(2, 'jump')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={520} parts={[[W('stay at 2 marks:'), w(3, 'two')], [T`\dfrac34`, w(3, 'three')]]} />
      </Win>
      <Label x={1230} y={790} center={false} start={L4 + 20} end={L5} size={48} color={AMB}>one mark goes, one comes</Label>
      <StateDiagram ox={150} oy={700} s={1} t0={L5 + 4} t42={w(4, 'three')} t4l={w(4, 'one')} />
      <Chip x={1030} y={735} start={w(4, 'different')} color={BLUE} soft size={48}>→ 2 marks</Chip>
      <Chip x={1480} y={735} start={w(4, 'stays')} color={MET} soft size={48}>stay</Chip>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const RX = 1100;
  return (
    <>
      <StateDiagram ox={120} oy={360} s={0.75} t0={0} t42={0} t4l={0} hot={[[1, w(0, 'count')], [2, w(1, 'average')]]} />
      <EqSplit x={RX} y={100} parts={[[T`E_2 =`, w(0, 'count')], [T`1`, w(0, 'one', 0, 0, 2)], [T`+ \dfrac34 E_2`, w(1, 'chance')], [T`+ \dfrac18 E_4`, w(1, 'times')]]} end={L4} />
      <Chip x={80} y={520} start={w(0, 'minute')} end={L4} color={GRN} soft size={48}>the 1 = the minute that passed</Chip>
      <EqSplit x={RX} y={265} parts={[[T`E_4 =`, w(1, 'average')], [T`1`, w(1, 'average', 0, 12)], [T`+ \dfrac14 E_4`, w(1, 'where')], [T`+ \dfrac34 E_2`, w(1, 'land')]]} end={L4} />
      <Eq x={RX} y={430} start={w(2, 'tidies')} end={L4} tex={T`\dfrac34 E_4 = 1 + \dfrac34 E_2`} />
      <EqSplit x={RX} y={595} parts={[[T`E_4 = E_2 +`, w(2, 'time', 0, 0, 1)], [T`\dfrac43`, w(2, 'four', 0, 0, 1)]]} end={L4} />
      <Eq x={RX} y={100} start={w(3, 'into')} tex={T`\dfrac14 E_2 = 1 + \dfrac18\left(E_2 + \dfrac43\right)`} size={52} />
      <Eq x={RX} y={265} start={w(3, 'and')} tex={T`\dfrac14 E_2 = 1 + \dfrac18 E_2 + \dfrac16`} />
      <EqSplit x={RX} y={430} parts={[[T`\dfrac18 E_2 =`, w(3, 'one', 0, 0, 1)], [T`\dfrac76`, w(3, 'seven')]]} />
      <EqSplit x={RX} y={595} lastColor={OK} parts={[[T`E_2 = \dfrac76 \times 8`, w(4, 'minutes')], [T`= \dfrac{28}{3}`, L6]]} />
      <ChoiceRow y={722} start={L6 - 2} greenAt={end} />
      <Confetti x={420} y={780} start={end} seed={4} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L2 + L3 + L5}</div>
    </>
  );
};

// ---------- solution 2 ----------
const UNIT = 150;
const Block: React.FC<{ x: number; w: number; y: number; start: number; color: string; dashed?: boolean; label?: React.ReactNode }> = ({ x, w, y, start, color, dashed, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 110, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 20, background: color + '2e', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, opacity: ease(f, start, 8) }}>{p > 0.8 ? label : null}</div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const TY = 430, X0 = 120;
  const gc = (cx: number, cy: number, s: number, col: string, txt: string) => (
    <div style={{ position: 'absolute', left: cx - 65, top: cy - 65, width: 130, height: 130, borderRadius: '50%', background: col, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>{txt}</div>
  );
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L6}>
        <Chip x={100} y={150} start={w(0, 'two')} color={AMB} soft size={52}>at 2 marks</Chip>
        <EqSplit x={440} y={135} size={56} parts={[[W('change:'), w(0, 'something')], [T`\dfrac18 + \dfrac18`, w(0, 'something', 0, 14)], [T`= \dfrac14`, w(0, 'one')], [W('per minute'), w(0, 'four')]]} />
        <EqSplit x={100} y={270} size={56} parts={[[W('chance'), w(1, 'chance')], [T`\dfrac14`, w(1, 'one')], [W('each minute →'), w(1, 'each')], [W('4 minutes on average'), w(1, 'four', 0, 0, 1)]]} />
        <EqSplit x={100} y={430} size={56} parts={[[W('on average: 2 tries'), w(2, 'two')], [W('and 1 detour'), w(2, 'one')]]} end={L3 + 1000} />
        {f >= w(2, 'coin') && gc(1420, 215, pop(f, w(2, 'coin')), AMB, 'coin')}
        <Chip x={1320} y={300} start={w(2, 'meet')} color={OK} size={48}>heads: meet</Chip>
        <Chip x={1320} y={380} start={w(2, 'jump')} color={BLUE} size={48}>tails: 4 marks</Chip>
      </Win>
      <Block x={X0} w={4 * UNIT} y={TY + 100} start={w(1, 'four', 0, 0, 1)} color={GRN} label="4 minutes" />
      <Block x={X0 + 4 * UNIT + 10} w={4 * UNIT} y={TY + 100} start={w(3, 'eight')} color={GRN} label="4 minutes" />
      <Block x={X0 + 8 * UNIT + 20} w={(4 / 3) * UNIT} y={TY + 100} start={w(3, 'detour')} color={BLUE} dashed />
      <Label x={X0 + 8 * UNIT + 20} y={TY + 218} center={false} start={w(3, 'back')} size={48} color={BLUE}>detour</Label>
      <EqSplit x={X0 + 8 * UNIT + 20 + 200} y={TY + 195} size={56} parts={[[T`\dfrac43`, w(3, 'four', 0, 0, 2)], [W('more'), w(3, 'three', 0, 0, 1)]]} />
      <Label x={1320} y={470} center={false} start={w(3, 'three', 0, 0, 0)} size={48} color={BLUE}>chance 3/4 → 4/3</Label>
      <Label x={X0 + 4 * UNIT} y={TY + 218} start={w(3, 'eight')} size={48} color={GRN}>8 minutes</Label>
      <EqSplit x={960} y={TY + 262} center size={64} lastColor={OK} parts={[[T`8 + \dfrac43`, w(4, 'eight')], [T`= \dfrac{28}{3}`, w(4, 'twenty')]]} />
      <Chip x={960} y={300} center start={w(5, 'use')} color={GRN} soft size={52}>When to use it: the chase keeps coming back to one state</Chip>
      <div style={{ display: 'none' }}>{L2 + L4 + L5}</div>
    </>
  );
};

// ---------- traps ----------
const dimOp = (f: number, from: number, a: number, b: number) => ease(f, from, 10) * (0.4 + 0.6 * (ease(f, a, 10) * (1 - ease(f, b, 10))));
const TrapCard: React.FC<{ x: number; w: number; from: number; a: number; b: number; children: React.ReactNode }> = ({ x, w, from, a, b, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dimOp(f, from, a, b) }}>
      <div style={{ position: 'absolute', left: x, top: 130, width: w, height: 720, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const TrapHead: React.FC<{ x: number; y: number; letter: string; tex: string; start: number }> = ({ x, y, letter, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: RED, color: '#fff', borderRadius: 36, padding: '10px 30px', fontWeight: 900, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      <span style={{ fontSize: 52 }}>{letter}</span>
      <Tex tex={tex} size={52} color="#fff" />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const CX = 40, AX = 740, DX = 1330;
  const sq = (i: number, j: number, x0: number, y0: number, col: string, fill: string) => (
    <div key={`${i}${j}`} style={{ position: 'absolute', left: x0 + j * 112, top: y0 + i * 96, width: 104, height: 88, boxSizing: 'border-box', borderRadius: 14, background: fill, border: `5px solid ${col}` }} />
  );
  return (
    <>
      {/* Choice C */}
      <TrapCard x={CX} w={660} from={0} a={0} b={L4}>
        <TrapHead x={CX + 30} y={145} letter="C" tex={T`\dfrac{56}{3}`} start={w(0, 'fifty')} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
          <g opacity={ease(f, w(0, 'only'), 10)}>
            {[0, 1, 2].map((k) => <line key={k} x1={CX + 40 - k * 4} y1={370 + (k - 1) * 16} x2={CX + 82 - k * 4} y2={370 + (k - 1) * 16} stroke={GRN} strokeWidth={5} strokeLinecap="round" />)}
            <BugG x={CX + 150} y={370} color={GRN} k={1.3} />
            <circle cx={CX + 350} cy={370} r={56} fill="none" stroke={MET} strokeWidth={6} strokeDasharray="10 10" />
            <BugG x={CX + 350} y={370} color={VIO} k={1.3} />
          </g>
        </svg>
        <Label x={CX + 425} y={340} center={false} start={w(0, 'only')} size={48} color={VIO}>frozen</Label>
        <Label x={CX + 30} y={430} center={false} start={w(0, 'only')} size={52} weight={900} color={RED}>only one bug moves</Label>
        <Chip x={CX + 30} y={490} start={w(1, 'both')} color={GRN} size={48}>bug 1 flips</Chip>
        <Chip x={CX + 335} y={490} start={w(1, 'moving')} color={VIO} size={48}>bug 2 flips</Chip>
        <EqSplit x={CX + 30} y={565} size={56} parts={[[W('= one bug,'), w(1, 'one')], [W('2 steps'), w(1, 'two')]]} />
        <Label x={CX + 30} y={630} center={false} start={w(2, 'twice')} size={48} weight={800}>alone: twice as long</Label>
        <EqSplit x={CX + 30} y={690} size={56} parts={[[T`2 \times`, w(2, 'two')], [T`\dfrac{28}{3}`, w(2, 'twenty')], [T`= \dfrac{56}{3}`, w(2, 'three')]]} />
      </TrapCard>
      {/* Choice A */}
      <TrapCard x={AX} w={560} from={L4} a={L4} b={L6}>
        <TrapHead x={AX + 30} y={150} letter="A" tex={T`\dfrac{14}{3}`} start={w(3, 'fourteen')} />
        <EqSplit x={AX + 30} y={300} size={56} parts={[[W('meet chance'), w(3, 'chance')], [T`\dfrac14 ?`, w(3, 'one')]]} />
        <EqSplit x={AX + 30} y={430} size={56} parts={[[T`\dfrac24`, w(4, 'two')], [T`\times \dfrac24`, w(4, 'times')], [T`= \dfrac14`, w(4, 'but')]]} />
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, w(4, 'counts'), 10) }}>
          {[0, 1].flatMap((i) => [0, 1].map((j) => (i === j ? sq(i, j, AX + 40, 590, RED, 'rgba(239,67,67,0.22)') : sq(i, j, AX + 40, 590, OK, GREEN_C))))}
        </div>
        <Label x={AX + 280} y={620} center={false} start={w(4, 'same')} size={48} weight={900} color={RED} w={250}>no change!</Label>
      </TrapCard>
      {/* Choices D and E */}
      <TrapCard x={DX} w={550} from={L6} a={L6} b={INF}>
        <Label x={DX + 30} y={150} center={false} start={w(5, 'choices')} size={52} weight={900} color={RED}>D and E</Label>
        <div style={{ position: 'absolute', left: DX + 40, top: 478, width: 470, height: 8, borderRadius: 4, background: MET, opacity: ease(f, w(5, 'longer'), 10) }} />
        {[['C', T`\dfrac{56}{3}`, DX + 90, w(5, 'one')], ['D', T`\dfrac{64}{3}`, DX + 275, w(5, 'd')], ['E', T`\dfrac{70}{3}`, DX + 440, w(5, 'e')]].map(([l, tx, cx, st]) => (
          <div key={l as string} style={{ opacity: ease(f, st as number, 8) }}>
            <div style={{ position: 'absolute', left: (cx as number) - 62, top: 330, width: 124, textAlign: 'center', transform: `scale(${pop(f, st as number)})` }}>
              <Tex tex={tx as string} size={56} />
            </div>
            <div style={{ position: 'absolute', left: (cx as number) - 13, top: 469, width: 26, height: 26, borderRadius: '50%', background: l === 'C' ? RED : MET }} />
            <div style={{ position: 'absolute', left: (cx as number) - 30, top: 505, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 900, color: l === 'C' ? RED : C.ink }}>{l as string}</div>
          </div>
        ))}
        <Label x={DX + 30} y={600} center={false} start={w(5, 'one')} size={48} weight={800} w={490}>C = the one-bug wait</Label>
        <Label x={DX + 30} y={740} center={false} start={w(5, 'too')} size={56} weight={900} color={RED}>too long!</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant: an ordinary cube ----------
const GC: G = { s: 1, tx: 620, ty: 700, U: U3 };
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Tess g={GC} bugs={[{ color: GRN, path: [['000', 0]] }, { color: VIO, path: [['110', 0]] }]}
        glow={[...nbrs('000').map((b): Glow => ({ a: '000', b, color: GRN, start: w(1, 'three') })), ...nbrs('110').map((b): Glow => ({ a: '110', b, color: VIO, start: w(1, 'edges') }))]}
        labels={[{ v: '000', color: GRN, dx: 0, dy: 66, start: w(0, 'zero') }, { v: '110', color: VIO, dx: -105, dy: -62, start: w(0, 'one', 0, 0, 1) }]} />
      <Chip x={1300} y={370} start={w(1, 'expected')} color={AMB} soft size={64}>Expected wait?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.28 }}>
      Same chase on an ordinary cube: bug 1 at 000, bug 2 at 110, each bug picks one of its 3 edges at random. What is the expected wait?
    </div>
    <Tess g={{ s: 0.55, tx: 240, ty: 790, U: U3, bs: 0.8, ew: 3 }} bugs={[{ color: GRN, path: [['000', 0]] }, { color: VIO, path: [['110', 0]] }]}
      labels={[{ v: '000', color: GRN, dx: -100, dy: 6 }, { v: '110', color: VIO, dx: 110, dy: -46 }]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 3);
  const GX3 = 1230;
  return (
    <>
      <Strip a="000" b="110" marks={[[0, w(0, 'marked')], [1, w(0, 'marked', 0, 8)]]} />
      <Label x={SX + 2 * (TW + TG) + TW / 2} y={SY + 330} start={w(1, 'unmarked')} end={L3} size={48} color={MET}>1 unmarked place</Label>
      <Chip x={100} y={570} start={w(1, 'climb')} end={L3} color={AMB} soft size={52}>marks can't climb to 4</Chip>
      <Label x={1440} y={128} start={w(0, 'nine')} size={56} weight={900}>3 × 3 = 9 pairs</Label>
      <Label x={1020} y={215} center={false} start={w(0, 'pairs')} size={48} weight={900} color={VIO}>bug 2</Label>
      <Label x={1020} y={420} center={false} start={w(0, 'pairs')} size={48} weight={900} color={GRN}>bug 1</Label>
      <Grid n={3} ox={GX3} oy={300} start={w(0, 'pairs')}
        paints={[{ sel: cellIn([[0, 1]]), from: w(0, 'one'), fill: GREEN_C, border: OK }, { sel: cellIn([[1, 0]]), from: w(0, 'each'), fill: GREEN_C, border: OK }]} />
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={660} center size={60} parts={[[W('chance'), w(2, 'chance')], [T`\dfrac29`, w(2, 'two')], [W('each minute → average wait'), w(2, 'each')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={960} y={560} center size={96} color={OK} lastColor={C.ink} parts={[[T`\dfrac92`, w(3, 'nine')], [W('minutes'), w(3, 'minutes')]]} />
      </Win>
      <Confetti x={960} y={640} start={end} seed={7} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  return (
    <>
      <Label x={960} y={220} start={w(0, 'two')} end={L2} size={80} weight={900}>Two random walkers?</Label>
      <Label x={960} y={340} start={w(0, 'follow')} end={L2} size={72} weight={900} color={GRN}>Follow their difference</Label>
      <Chip x={960} y={500} center start={w(0, 'write')} end={L2} color={VIO} size={64}>One equation per state</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy bug hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-marks': Marks,
  'sol1-moves': Moves,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the tesseract with the two bugs. No answer, no choices, no marks.
export const Thumb: React.FC = () => {
  const g: G = { s: 0.58, tx: 50, ty: 335, bs: 1.4, ew: 5 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 84 }}>Hyperspace</span>, <span key="b" style={{ color: RED }}>Tag?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: -560, top: -80 }}>
          <ThumbTess g={{ ...g, tx: g.tx + 560, ty: g.ty + 80 }} />
        </svg>
      </div>
    </ThumbFrame>
  );
};
const ThumbTess: React.FC<{ g: G }> = ({ g }) => {
  const a = vpos(g, '0000'), b = vpos(g, '1100');
  return (
    <>
      {edgesOf(4).map(([p, q]) => {
        const u = vpos(g, p), v = vpos(g, q);
        return <line key={p + q} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#b9c1d6" strokeWidth={5} strokeLinecap="round" />;
      })}
      {allV(4).map((v) => { const p = vpos(g, v); return <circle key={v} cx={p[0]} cy={p[1]} r={8} fill="#9aa5c0" />; })}
      <BugG x={a[0]} y={a[1]} color={GRN} k={1.6} />
      <BugG x={b[0]} y={b[1]} color={VIO} k={1.6} />
      {[[a, '0000', GRN, 0, 74], [b, '1100', VIO, 0, -78]].map(([p, t, c, dx, dy]) => {
        const pp = p as [number, number];
        return (
          <g key={t as string}>
            <rect x={pp[0] + (dx as number) - 80} y={pp[1] + (dy as number) - 33} width={160} height={66} rx={20} fill="#fff" stroke={c as string} strokeWidth={6} />
            <text x={pp[0] + (dx as number)} y={pp[1] + (dy as number) + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink}>{t as string}</text>
          </g>
        );
      })}
    </>
  );
};

export type { Scene };
void interpolate;
void clamp;
