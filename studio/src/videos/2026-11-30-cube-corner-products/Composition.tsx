import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-cube-corner-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = '#7b61ff';
const ORG = '#f59e0b';
const RED = C.red;
const OK = C.green;
const GRN = C.primary;
const MUT = C.muted;
const PAIR = ['#3c83f6', '#ec4899', '#0ea5a5', '#6b7280']; // diagonals 4-8, 3-7, 2-6, 1-5

// ---------- the cube (oblique drawing; screen x = 220 + 340x + 170z, y = 720 - 340y - 130z) ----------
const CORNERS: [number, number, number][] = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) CORNERS.push([x, y, z]);
const ci = (x: number, y: number, z: number) => x * 4 + y * 2 + z;
const HIDDEN = ci(0, 0, 1);
const EDGES: [number, number][] = [];
for (let i = 0; i < 8; i++)
  for (let j = i + 1; j < 8; j++) {
    const d = CORNERS[i].reduce((s, v, k) => s + (v !== CORNERS[j][k] ? 1 : 0), 0);
    if (d === 1) EDGES.push([i, j]);
  }
const isPurple = (i: number) => (CORNERS[i][0] + CORNERS[i][1] + CORNERS[i][2]) % 2 === 0;
const raw = (i: number): [number, number] => {
  const [x, y, z] = CORNERS[i];
  return [220 + 340 * x + 170 * z, 720 - 340 * y - 130 * z];
};
type View = { dx: number; dy: number; s: number };
const V1: View = { dx: 0, dy: 0, s: 1 };
const sp = (i: number, v: View = V1): [number, number] => {
  const [x, y] = raw(i);
  return [v.dx + v.s * x, v.dy + v.s * y];
};
const lab = (m: Record<string, number>) => CORNERS.map((c) => m[c.join('')]);
const MAIN = lab({ '000': 1, '100': 8, '110': 2, '010': 7, '001': 6, '101': 3, '111': 5, '011': 4 });
const SWAP = lab({ '000': 1, '100': 8, '110': 2, '010': 7, '001': 6, '101': 3, '111': 4, '011': 5 }); // purple 1,2,3,5
const DOPP = lab({ '000': 1, '111': 8, '110': 2, '001': 7, '101': 3, '010': 6, '011': 4, '100': 5 }); // 8 opposite 1
const VAR = lab({ '000': 2, '100': 9, '110': 3, '010': 8, '001': 7, '101': 4, '111': 6, '011': 5 });
const SCRAMBLED = lab({ '000': 5, '100': 8, '110': 7, '010': 1, '001': 2, '101': 4, '111': 3, '011': 6 });
const idx = (m: number[], n: number) => m.indexOf(n);

type CornerFx = { label?: number | string | null; labelAt?: number; fillAt?: number };
type EdgeHi = { a: number; b: number; color: string; start: number; end?: number; w?: number };
type Diag = { a: number; b: number; color: string; start: number; end?: number; w?: number };
type Ring = { i: number; color: string; start: number; end?: number };
type PillSpec = { a: number; b: number; text: string; start: number; end?: number; color: string; t?: number; dx?: number; dy?: number; size?: number };

const hasEdge = (a: number, b: number) => EDGES.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
const dashedEdge = (a: number, b: number) => a === HIDDEN || b === HIDDEN;

const win = (f: number, start: number, end = INF, dur = 8) => ease(f, start, dur) * (1 - ease(f, end - dur, dur));

const CubeG: React.FC<{
  v?: View;
  corners?: CornerFx[];
  edges?: EdgeHi[];
  diags?: Diag[];
  rings?: Ring[];
  pills?: PillSpec[];
  metal?: boolean;
  r?: number;
  fs?: number;
  opacity?: number;
}> = ({ v = V1, corners, edges = [], diags = [], rings = [], pills = [], metal = false, r = 36, fs = 48, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={opacity}>
      {EDGES.map(([a, b], k) => {
        const [x1, y1] = sp(a, v);
        const [x2, y2] = sp(b, v);
        const d = dashedEdge(a, b);
        return (
          <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={metal ? '#5b6770' : d ? '#9aa3ab' : '#333'} strokeWidth={metal ? 10 : d ? 4 : 5} strokeLinecap="round" strokeDasharray={d ? '12 10' : undefined} />
        );
      })}
      {edges.map((e, k) => {
        const o = win(f, e.start, e.end ?? INF, 6);
        if (o <= 0) return null;
        const [x1, y1] = sp(e.a, v);
        const [x2, y2] = sp(e.b, v);
        const d = dashedEdge(e.a, e.b);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={e.color} strokeWidth={e.w ?? 12} strokeLinecap="round" strokeDasharray={d ? '12 10' : undefined} opacity={o} />;
      })}
      {diags.map((e, k) => {
        const o = win(f, e.start, e.end ?? INF, 8);
        if (o <= 0) return null;
        const [x1, y1] = sp(e.a, v);
        const [x2, y2] = sp(e.b, v);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={e.color} strokeWidth={e.w ?? 6} strokeLinecap="round" strokeDasharray="4 14" opacity={o} />;
      })}
      {CORNERS.map((_, i) => {
        const [cx, cy] = sp(i, v);
        const fx = corners?.[i] ?? {};
        const fp = ease(f, fx.fillAt ?? INF, 10);
        const fillC = isPurple(i) ? PUR : ORG;
        const lp = fx.label !== undefined && fx.label !== null ? ease(f, fx.labelAt ?? 0, 10) : 0;
        return (
          <g key={i} opacity={i === HIDDEN ? 0.7 : 1}>
            <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={metal ? '#5b6770' : '#333'} strokeWidth={3} />
            {fp > 0 && <circle cx={cx} cy={cy} r={r} fill={fillC} opacity={fp} />}
            {lp > 0 && (
              <text x={cx} y={cy + 2 + (1 - lp) * -34} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={fp > 0.5 ? '#fff' : C.ink} opacity={lp}>
                {fx.label}
              </text>
            )}
          </g>
        );
      })}
      {rings.map((g, k) => {
        const o = win(f, g.start, g.end ?? INF, 6);
        if (o <= 0) return null;
        const [cx, cy] = sp(g.i, v);
        return <circle key={k} cx={cx} cy={cy} r={r + 10 + 3 * Math.sin((f - g.start) / 3)} fill="none" stroke={g.color} strokeWidth={8} opacity={o} />;
      })}
      {pills.map((p, k) => {
        const o = win(f, p.start, p.end ?? INF, 8);
        if (o <= 0) return null;
        const [x1, y1] = sp(p.a, v);
        const [x2, y2] = sp(p.b, v);
        const t = p.t ?? 0.5;
        const size = p.size ?? 44;
        const w = p.text.length * size * 0.56 + 44;
        const cx = x1 + (x2 - x1) * t + (p.dx ?? 0);
        const cy = y1 + (y2 - y1) * t + (p.dy ?? 0);
        return (
          <g key={k} opacity={o}>
            <rect x={cx - w / 2} y={cy - size * 0.75} width={w} height={size * 1.5} rx={size * 0.75} fill={p.color} />
            <text x={cx} y={cy + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill="#fff">
              {p.text}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const Cube: React.FC<React.ComponentProps<typeof CubeG>> = (p) => (
  <Stage>
    <CubeG {...p} />
  </Stage>
);

/** Corner effects from a label array. */
const mkCorners = (labels: number[] | null, labelAt: (i: number, n: number) => number, fillAt: (i: number, n: number) => number = () => INF): CornerFx[] =>
  CORNERS.map((_, i) => ({ label: labels ? labels[i] : null, labelAt: labelAt(i, labels ? labels[i] : 0), fillAt: fillAt(i, labels ? labels[i] : 0) }));
const colored = (labels: number[] | null, at0 = 0) => mkCorners(labels, () => at0, () => at0);
const plain = (): CornerFx[] => mkCorners(null, () => 0);

const flashAll = (start: number, per: number, dur: number, color: string, w = 14): EdgeHi[] =>
  EDGES.map(([a, b], k) => ({ a, b, color, start: start + k * per, end: start + k * per + dur, w }));
const pairDiags = (labels: number[], pairs: [number, number][], start: number, end?: number): Diag[] =>
  pairs.map(([p, q], k) => ({ a: idx(labels, p), b: idx(labels, q), color: PAIR[k], start: start + k * 5, end }));
const MAIN_PAIRS: [number, number][] = [[4, 8], [3, 7], [2, 6], [1, 5]];

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; y2?: number; moveAt?: number }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, y2, moveAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const yy = y2 === undefined ? y : y + (y2 - y) * ease(f, moveAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, background: bg, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, start, end = INF, color = OK, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const CHOICES = ['184', '190', '196', '200', '204'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <span style={{ position: 'absolute', right: -14, top: -22, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The question card (verbatim prompt). */
const QCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 860, top: 130, width: 1000, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      The numbers 1 through 8 are placed at the eight vertices of a cube, one number at each vertex. For each of the 12 edges, the two numbers at its ends are multiplied. What is the smallest possible sum of the 12 products?
    </div>
  );
};

const VCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 900, top: 190, width: 940, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      Put the numbers 2 through 9 on the corners of the cube. Same rule: multiply along each edge. What is the smallest possible sum?
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={860} y={690} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={430} y={560} tick={TICK} />
  </>
);

// ---------- scene 1: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const p0 = L(0, 0.3);
  const p1 = L(0, 0.55);
  const rings: Ring[] = CORNERS.map((_, i) => ({ i, color: ORG, start: p0 + i * 2, end: p0 + i * 2 + 14 }));
  const edges: EdgeHi[] = flashAll(p1, 1.5, 12, ORG, 14);
  return (
    <>
      <Cube metal edges={edges} rings={rings} corners={mkCorners(SCRAMBLED, (i) => L(0, 0.3 + i * 0.045))} />
      <Badge x={1300} y={230} start={p0} bg={PUR} size={56}>8 corners</Badge>
      <Badge x={1300} y={350} start={p1} bg={ORG} size={56}>12 bars</Badge>
      <Badge x={1300} y={500} start={L(0, 0.75)} bg={C.ink} size={56}>total = ?</Badge>
    </>
  );
};

// ---------- scene 2: question ----------
const QV: View = { dx: 20, dy: 130, s: 0.8 };
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e0 = ci(0, 0, 0);
  const e1 = ci(1, 0, 0);
  return (
    <>
      <Cube v={QV} corners={plain()} rings={[{ i: e0, color: GRN, start: L(2, 0.3), end: L(3) }, { i: e1, color: GRN, start: L(2, 0.3), end: L(3) }]} edges={[{ a: e0, b: e1, color: GRN, start: L(2, 0.3), end: L(2, 0.8), w: 14 }, ...flashAll(L(3, 0.1), 4, 14, GRN, 12)]} />
      <QCard start={0} />
      <ChoiceRow x={860} y={690} start={(i) => L(0, 0.1) + i * 6} pulse={(i) => L(4, 0.06 + i * 0.185)} />
    </>
  );
};

// ---------- scene 3: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c = ci(0, 0, 0);
  const cs = plain();
  cs[c] = { label: '?', labelAt: L(0, 0.2) };
  return (
    <>
      <Cube v={QV} corners={cs} pills={[{ a: ci(1, 0, 0), b: ci(1, 1, 0), text: 'a × b', start: L(0, 0.5), color: ORG, t: 0.62, dx: -100, size: 44 }]} edges={[{ a: ci(1, 0, 0), b: ci(1, 1, 0), color: ORG, start: L(0, 0.5), w: 14 }]} />
      <Label x={900} y={220} start={L(0, 0.5)} size={56} weight={900}>each edge scores a × b</Label>
      <Badge x={900} y={380} start={L(1, 0.1)} bg={C.ink} size={64}>Total = ?</Badge>
      <Badge x={900} y={540} start={L(1, 0.55)} bg={GRN} size={64}>smallest total</Badge>
    </>
  );
};

// ---------- scene 5: sol1-split ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const a8 = ci(1, 0, 0);
  const a7 = ci(1, 1, 0);
  const cs: CornerFx[] = CORNERS.map((_, i) => {
    if (f < L(2)) return i === a8 ? { label: 8, labelAt: L(0, 0.35) } : i === a7 ? { label: 7, labelAt: L(0, 0.35) } : {};
    const order = [0, 3, 5, 6, 1, 2, 4, 7].indexOf(i); // sweep
    const num = MAIN[i];
    return { label: f >= L(4) ? num : null, labelAt: L(4, 0.04 + (num - 1) * 0.1), fillAt: L(2, 0.12 + order * 0.07) };
  });
  const purpleIdx = CORNERS.map((_, i) => i).filter(isPurple);
  const pp: Diag[] = [];
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) pp.push({ a: purpleIdx[a], b: purpleIdx[b], color: PUR, start: L(3, 0.1 + (a + b) * 0.05), end: L(4), w: 5 });
  const edges: EdgeHi[] = [
    { a: a8, b: a7, color: RED, start: 0, end: L(1), w: 16 },
    ...flashAll(L(2, 0.5), 3, 12, GRN, 14),
    ...flashAll(L(5, 0.15), 3, 14, GRN, 14),
  ];
  return (
    <>
      <Cube corners={cs} edges={edges} diags={pp} pills={[{ a: a8, b: a7, text: '8 × 7 = 56', start: L(0, 0.35), end: L(1), color: RED, t: 0.75, dx: -150, size: 48 }]} />
      <Win from={L(1)} to={L(2)}>
        {[5, 6, 7, 8].map((n, i) => (
          <Badge key={n} x={900 + i * 130} y={300} start={L(1, 0.15 + i * 0.1)} bg={ORG} size={64}>{n}</Badge>
        ))}
        <Label x={900} y={420} start={L(1, 0.5)} size={56} weight={900}>never share an edge?</Label>
      </Win>
      <Win from={L(2)}>
        <Label x={900} y={190} w={900} start={L(2, 0.55)} size={52} weight={900}>every edge joins a <span style={{ color: PUR }}>purple</span> corner to an <span style={{ color: ORG }}>orange</span> one</Label>
      </Win>
      <Badge x={900} y={330} start={L(3, 0.45)} end={L(4)} bg={PUR} size={52}>no purple–purple edge</Badge>
      <Win from={L(4)}>
        {[1, 2, 3, 4].map((n, i) => (
          <Badge key={n} x={900 + i * 130} y={420} start={L(4, 0.1 + i * 0.1)} bg={PUR} size={64}>{n}</Badge>
        ))}
      </Win>
      <Win from={L(4)}>
        {[5, 6, 7, 8].map((n, i) => (
          <Badge key={n} x={900 + i * 130} y={530} start={L(4, 0.45 + i * 0.1)} bg={ORG} size={64}>{n}</Badge>
        ))}
      </Win>
      <Badge x={900} y={660} start={L(5, 0.3)} bg={GRN} size={52}>small × big only</Badge>
    </>
  );
};

// ---------- scene 6: sol1-skip ----------
const SolSkip: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c8 = idx(MAIN, 8);
  const c5 = idx(MAIN, 5);
  const edgesOf = (c: number, color: string, start: number, end?: number): EdgeHi[] =>
    EDGES.filter(([a, b]) => a === c || b === c).map(([a, b]) => ({ a, b, color, start, end, w: 14 }));
  const edges = [...edgesOf(c8, ORG, 0, L(2)), ...edgesOf(c5, ORG, L(2), L(3, 0.2))];
  const diags: Diag[] = [
    { a: c8, b: idx(MAIN, 4), color: PAIR[0], start: L(1, 0.2), end: L(2) },
    { a: c5, b: idx(MAIN, 1), color: PAIR[3], start: L(2, 0.5), end: L(3, 0.2) },
    ...pairDiags(MAIN, MAIN_PAIRS, L(5, 0.5)),
  ];
  const p4 = sp(idx(MAIN, 4));
  const p1 = sp(idx(MAIN, 1));
  return (
    <>
      <Cube corners={colored(MAIN)} edges={edges} diags={diags} rings={[{ i: c8, color: ORG, start: 0, end: L(2) }, { i: c5, color: ORG, start: L(2), end: L(3, 0.2) }]} />
      <Label x={p4[0]} y={p4[1] - 125} center start={L(1, 0.4)} end={L(2)} size={48} weight={900} color={PAIR[0]}>opposite</Label>
      <Label x={p1[0] - 10} y={p1[1] + 50} center start={L(2, 0.7)} end={L(3, 0.2)} size={48} weight={900} color={PAIR[3]}>opposite</Label>
      <Eq x={900} y={190} start={L(3, 0.1)} tex={T`\text{skipped product} = \text{saved}`} size={56} />
      <Eq x={900} y={300} start={L(4, 0.35)} tex={T`\color{#f59e0b}8 \text{ skips } 4\text{: saves } 8 \times 4 = 32`} size={56} />
      <Eq x={900} y={410} start={L(5, 0.15)} tex={T`\color{#ec4899}7 \text{ skips } 3`} size={56} />
      <Eq x={900} y={510} start={L(5, 0.4)} tex={T`\color{#0ea5a5}6 \text{ skips } 2`} size={56} />
      <Eq x={900} y={610} start={L(5, 0.65)} tex={T`\color{#6b7280}5 \text{ skips } 1`} size={56} />
    </>
  );
};

// ---------- scene 7: sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const edgesOf = (n: number, start: number, end: number): EdgeHi[] => {
    const c = idx(MAIN, n);
    return EDGES.filter(([a, b]) => a === c || b === c).map(([a, b]) => ({ a, b, color: ORG, start, end, w: 14 }));
  };
  const edges = [...edgesOf(8, 0, L(1)), ...edgesOf(7, L(1), L(2)), ...edgesOf(6, L(2), L(3)), ...edgesOf(5, L(3), L(4))];
  const rows = [
    T`\color{#f59e0b}8 \times (1+2+3) = 8 \times 6 = 48`,
    T`\color{#f59e0b}7 \times (1+2+4) = 7 \times 7 = 49`,
    T`\color{#f59e0b}6 \times (1+3+4) = 6 \times 8 = 48`,
    T`\color{#f59e0b}5 \times (2+3+4) = 5 \times 9 = 45`,
  ];
  return (
    <>
      <Cube corners={colored(MAIN)} edges={edges} />
      {rows.map((t, i) => (
        <Eq key={i} x={880} y={160 + i * 95} start={L(i, 0.2)} tex={t} size={56} />
      ))}
      <Eq x={880} y={540} start={L(3, 0.7)} tex={T`3 + 3 + 3 + 3 = 12 \text{ edges}`} size={56} />
      <Tick x={1700} y={546} start={L(3, 0.85)} size={56} />
      <Eq x={880} y={635} start={L(4, 0.3)} tex={T`48 + 49 + 48 + 45 =`} size={62} />
      <Label x={1640} y={604} start={L(5, 0.22)} size={120} weight={900} color={OK}>190</Label>
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        <ChoiceRow x={880} y={770} start={() => 0} ok={{ i: 1, at: L(5, 0.22) }} />
      </div>
      <Chime start={L(5, 0.85)} />
    </>
  );
};

// ---------- scene 8: sol2-formula ----------
const SV: View = { dx: 60, dy: 180, s: 0.75 };
const TX = 900;
const TY = 215;
const CW = 125;
const RH = 85;
const SolFormula: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const diags = pairDiags(MAIN, MAIN_PAIRS, L(2, 0.55));
  const cells = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const s = L(1, 0.3 + (r * 4 + c) * 0.04);
      const diag = r === c;
      const hi = ease(f, L(2, 0.1 + (diag ? 0.3 : 0.1)), 10);
      cells.push(
        <div key={`${r}${c}`} style={{ position: 'absolute', left: TX + 100 + c * CW, top: TY + 70 + r * RH, width: CW, height: RH, boxSizing: 'border-box', border: `${hi > 0 ? 7 : 2}px solid ${hi > 0 ? (diag ? ORG : GRN) : C.line}`, background: hi > 0 ? (diag ? 'rgba(245,158,11,0.16)' : 'rgba(12,194,129,0.12)') : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s, 8), transform: `scale(${0.8 + 0.2 * pop(f, s)})` }}>
          {(r + 1) * (c + 5)}
        </div>,
      );
    }
  return (
    <>
      <Cube v={SV} corners={colored(MAIN)} diags={diags} />
      <Badge x={900} y={130} start={L(0, 0.35)} bg={PUR} size={44}>purple total</Badge>
      <Label x={1240} y={130} start={L(0, 0.55)} size={56} weight={900}>×</Label>
      <Badge x={1310} y={130} start={L(0, 0.7)} bg={ORG} size={44}>orange total</Badge>
      {[0, 1, 2, 3].map((k) => (
        <div key={`h${k}`}>
          <Label x={TX + 100 + k * CW + CW / 2} y={TY + 4} center start={L(1, 0.05 + k * 0.05)} size={52} weight={900} color={ORG}>{k + 5}</Label>
          <Label x={TX + 50} y={TY + 70 + k * RH + 14} center start={L(1, 0.05 + k * 0.05)} size={52} weight={900} color={PUR}>{k + 1}</Label>
        </div>
      ))}
      {cells}
      <Label x={1550} y={380} start={L(2, 0.15)} size={44} weight={900} color={GRN} w={330}>12 edges</Label>
      <Label x={1550} y={480} start={L(2, 0.45)} size={44} weight={900} color={ORG} w={330}>4 opposite corners</Label>
      <Eq x={720} y={640} start={L(3, 0.45)} tex={T`\text{edge sum} = \text{purple total} \times \text{orange total}`} size={52} />
      <Eq x={720} y={725} start={L(3, 0.75)} tex={T`\qquad - \text{opposite-corner products}`} size={52} />
    </>
  );
};

// ---------- scene 9: sol2-best ----------
const BV: View = { dx: 60, dy: 180, s: 0.75 };
const SolBest: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cube = f < L(6) ? MAIN : SWAP;
  const swapT = L(6, 0.1);
  const corners = colored(cube);
  const diags = [...pairDiags(MAIN, MAIN_PAIRS, L(3, 0.45), L(6)), ...pairDiags(SWAP, [[1, 4], [2, 6], [3, 7], [5, 8]], L(8, 0.1), L(10, 0.6))];
  void swapT;
  return (
    <>
      <Cube v={BV} corners={corners} diags={diags} />
      {/* A: totals */}
      <Eq x={900} y={150} start={L(0, 0.1)} end={L(3)} tex={T`\color{#7b61ff}\text{purple} + \color{#f59e0b}\text{orange} = 36`} size={56} />
      <Label x={900} y={235} start={L(0, 0.6)} end={L(3)} size={52} weight={900} color={GRN}>far apart → smaller product</Label>
      <Eq x={900} y={330} start={L(1, 0.3)} end={L(3)} tex={T`\color{#7b61ff}1 + 2 + 3 + 4 = 10`} size={56} />
      <Eq x={900} y={420} start={L(1, 0.75)} end={L(3)} tex={T`\color{#f59e0b}\text{orange} = 26`} size={56} />
      <Eq x={900} y={520} y2={150} moveAt={L(3)} start={L(2, 0.3)} end={L(6)} tex={T`10 \times 26 = 260`} size={62} />
      {/* B: opposite pairs */}
      <Win from={L(3, 0.2)} to={L(6)}>
        {[...MAIN_PAIRS].reverse().map(([a, b], k) => (
          <Badge key={k} x={900 + k * 235} y={265} start={L(3, 0.25 + k * 0.12)} bg={PAIR[3 - k]} size={52}>{`${a}–${b}`}</Badge>
        ))}
      </Win>
      <Eq x={900} y={375} start={L(4, 0.3)} end={L(6)} tex={T`5 + 12 + 21 + 32 = 70`} size={62} />
      <Eq x={900} y={490} start={L(5, 0.25)} end={L(6)} tex={T`260 - 70 = 190`} size={66} color={OK} />
      <Tick x={1480} y={496} start={L(5, 0.5)} end={L(6)} size={60} />
      {/* C: another split */}
      <Eq x={900} y={170} start={L(6, 0.35)} end={L(11)} tex={T`\color{#7b61ff}\text{purple: } 1, 2, 3, 5`} size={56} />
      <Eq x={900} y={255} start={L(6, 0.35)} end={L(11)} tex={T`\color{#f59e0b}\text{orange: } 4, 6, 7, 8`} size={56} />
      <Eq x={900} y={345} start={L(7, 0.1)} end={L(11)} tex={T`11 \times 25 = 275`} size={62} />
      <Eq x={900} y={625} start={L(9, 0.25)} end={L(11)} tex={T`275 - 77 = 198`} size={66} color={RED} />
      <Badge x={1470} y={637} start={L(9, 0.6)} end={L(11)} bg={RED} size={44}>worse</Badge>
      <Badge x={900} y={730} start={L(10, 0.35)} end={L(11)} bg={C.ink} size={52}>every other split: 198 or more</Badge>
      <Win from={L(8, 0.1)} to={L(11)}>
        {([[1, 4], [2, 6], [3, 7], [5, 8]] as [number, number][]).map(([a, b], k) => (
          <Badge key={k} x={900 + k * 235} y={425} start={L(8, 0.12 + k * 0.1)} bg={PAIR[k]} size={52}>{`${a}–${b}`}</Badge>
        ))}
      </Win>
      <Eq x={900} y={530} start={L(8, 0.55)} end={L(11)} tex={T`4 + 12 + 21 + 40 = 77`} size={62} />
      {/* tip */}
      <Win from={L(11)}>
        <Card x={880} y={200} w={980} h={330} start={L(11)} color={GRN} />
        <Label x={920} y={240} start={L(11, 0.25)} size={56} weight={900} w={900}>Pick this one when…</Label>
        <Label x={920} y={330} start={L(11, 0.4)} size={56} weight={800} w={900} color={GRN}>a messy sum of products folds into one big product</Label>
      </Win>
    </>
  );
};

// ---------- scene 10: traps ----------
const TrapRow: React.FC<{ y: number; start: number; end: number; tex: string; size?: number; color?: string }> = (p) => <Eq x={920} y={p.y} start={p.start} end={p.end} tex={p.tex} size={p.size ?? 56} color={p.color} />;
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const labels = f < L(3) ? DOPP : MAIN;
  const dpairs: [number, number][] = [[1, 8], [2, 7], [3, 6], [4, 5]];
  const diags: Diag[] = [
    ...pairDiags(DOPP, dpairs, L(0, 0.55), L(3)),
    { a: idx(MAIN, 3), b: idx(MAIN, 7), color: PAIR[1], start: L(3, 0.1), end: L(4) },
    { a: idx(MAIN, 2), b: idx(MAIN, 6), color: PAIR[2], start: L(4, 0.1), end: L(5) },
    { a: idx(MAIN, 3), b: idx(MAIN, 7), color: PAIR[1], start: L(5, 0.1), end: L(6) },
    ...pairDiags(MAIN, MAIN_PAIRS, L(6, 0.2)),
  ];
  const chip = (txt: string, start: number, end: number) => (
    <Badge x={920} y={160} start={start} end={end} bg={RED} size={56}>{txt}</Badge>
  );
  return (
    <>
      <Cube corners={colored(labels)} diags={diags} />
      {/* D 200 */}
      <Card x={880} y={130} w={990} h={690} start={0} end={L(3)} />
      {chip('D  200', 0, L(3))}
      <Win from={L(0, 0.3)} to={L(3)}>
        {dpairs.map(([a, b], k) => (
          <Badge key={k} x={920 + k * 225} y={260} start={L(0, 0.55 + k * 0.1)} bg={PAIR[k]} size={52}>{`${a}–${b}`}</Badge>
        ))}
      </Win>
      <TrapRow y={370} start={L(1, 0.3)} end={L(3)} tex={T`8 + 14 + 18 + 20 = 60`} size={60} />
      <TrapRow y={470} start={L(1, 0.65)} end={L(3)} tex={T`260 - 60 = 200`} size={62} color={RED} />
      <Cross x={1480} y={476} start={L(1, 0.85)} end={L(3)} size={60} />
      <TrapRow y={590} start={L(2, 0.2)} end={L(3)} tex={T`\text{skip } 8 \times 1 \text{ saves } 8`} size={56} color={RED} />
      <TrapRow y={690} start={L(2, 0.55)} end={L(3)} tex={T`\text{skip } 8 \times 4 \text{ saves } 32`} size={56} color={OK} />
      {/* A 184 */}
      <Card x={880} y={130} w={990} h={600} start={L(3)} end={L(4)} />
      {chip('A  184', L(3), L(4))}
      <TrapRow y={270} start={L(3, 0.3)} end={L(4)} tex={T`5 + 12 + {\color{#ef4343}27} + 32 = 76`} size={62} />
      <TrapRow y={380} start={L(3, 0.5)} end={L(4)} tex={T`3 \times 7 \neq 27`} size={62} color={RED} />
      <TrapRow y={500} start={L(3, 0.75)} end={L(4)} tex={T`260 - 76 = 184`} size={62} color={RED} />
      <Cross x={1480} y={506} start={L(3, 0.85)} end={L(4)} size={60} />
      {/* C 196 */}
      <Card x={880} y={130} w={990} h={600} start={L(4)} end={L(5)} />
      {chip('C  196', L(4), L(5))}
      <TrapRow y={270} start={L(4, 0.3)} end={L(5)} tex={T`5 + {\color{#ef4343}6} + 21 + 32 = 64`} size={62} />
      <TrapRow y={380} start={L(4, 0.5)} end={L(5)} tex={T`2 \times 6 \neq 6`} size={62} color={RED} />
      <TrapRow y={500} start={L(4, 0.75)} end={L(5)} tex={T`260 - 64 = 196`} size={62} color={RED} />
      <Cross x={1480} y={506} start={L(4, 0.85)} end={L(5)} size={60} />
      {/* E 204 */}
      <Card x={880} y={130} w={990} h={600} start={L(5)} end={L(6)} />
      {chip('E  204', L(5), L(6))}
      <TrapRow y={270} start={L(5, 0.3)} end={L(6)} tex={T`5 + 12 + {\color{#ef4343}7} + 32 = 56`} size={62} />
      <TrapRow y={380} start={L(5, 0.5)} end={L(6)} tex={T`3 \times 7 \neq 7`} size={62} color={RED} />
      <TrapRow y={500} start={L(5, 0.75)} end={L(6)} tex={T`260 - 56 = 204`} size={62} color={RED} />
      <Cross x={1480} y={506} start={L(5, 0.85)} end={L(6)} size={60} />
      {/* the right way */}
      <Card x={880} y={260} w={990} h={260} start={L(6)} color={OK} />
      <Win from={L(6)}>
        <Tick x={920} y={300} start={L(6, 0.2)} size={64} />
        <Eq x={1010} y={298} start={L(6, 0.2)} tex={T`5 + 12 + 21 + 32 = 70`} size={64} color={OK} />
        <Label x={920} y={410} start={L(6, 0.5)} size={46} weight={800} color={MUT}>the four opposite products</Label>
      </Win>
    </>
  );
};

// ---------- scene 11: variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Cube v={{ dx: 0, dy: 40, s: 1 }} corners={plain()} />
      {[2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 110 + i * 86, top: 132 + 5 * Math.sin(f / 12 + i), width: 76, height: 76, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${i < 4 ? PUR : ORG}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, ...fadeUp(f, L(0, 0.1 + i * 0.05), 10), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          {n}
        </div>
      ))}
      <VCard start={L(0, 0.2)} />
      <Badge x={900} y={560} start={L(1, 0.55)} bg={GRN} size={64}>smallest sum = ?</Badge>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard start={0} />
    <Countdown scene={scene} seconds={5} x={430} y={560} tick={TICK} />
  </>
);

// ---------- scene 13: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const vp: [number, number][] = [[2, 6], [3, 7], [4, 8], [5, 9]];
  return (
    <>
      <Cube corners={colored(VAR)} diags={pairDiags(VAR, vp, L(2, 0.1))} />
      <Eq x={880} y={160} start={L(0, 0.2)} tex={T`\color{#7b61ff}2 + 3 + 4 + 5 = 14`} size={58} />
      <Eq x={880} y={250} start={L(0, 0.65)} tex={T`\color{#f59e0b}\text{orange} = 30`} size={58} />
      <Eq x={880} y={360} start={L(1, 0.3)} tex={T`14 \times 30 = 420`} size={62} />
      <Eq x={880} y={470} start={L(2, 0.5)} tex={T`12 + 21 + 32 + 45 = 110`} size={62} />
      <Eq x={880} y={580} start={L(3, 0.2)} tex={T`420 - 110 =`} size={66} />
      <Badge x={1320} y={576} start={L(4, 0.2)} bg={OK} size={96}>310</Badge>
      <Chime start={L(4, 0.8)} />
    </>
  );
};

// ---------- scene 14: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Cube corners={colored(null, L(0, 0.25))} />
      <Card x={880} y={190} w={980} h={330} start={L(1, 0.1)} color={GRN} />
      <Eq x={920} y={225} start={L(1, 0.2)} tex={T`\text{edge sum} = \text{big product}`} size={56} />
      <Eq x={920} y={310} start={L(1, 0.35)} tex={T`\qquad - \text{opposite corners}`} size={56} />
      <Label x={920} y={420} start={L(1, 0.6)} size={56} weight={900} color={GRN}>make the totals lopsided</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SolSplit,
  'sol1-skip': SolSkip,
  'sol1-total': SolTotal,
  'sol2-formula': SolFormula,
  'sol2-best': SolBest,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube with "?" corners, 8 and 7 on one edge. No answer, no colour split.
export const Thumb: React.FC = () => {
  const v: View = { dx: 330 - 1.05 * 475, dy: 330 - 1.05 * 485, s: 1.05 };
  const a8 = ci(1, 0, 0);
  const a7 = ci(1, 1, 0);
  const cs: CornerFx[] = CORNERS.map((_, i) => ({ label: i === a8 ? 8 : i === a7 ? 7 : '?', labelAt: -100 }));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Smallest', <span key="t" style={{ color: RED }}>Edge Sum?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660 }}>
          <CubeG v={v} r={46} fs={60} corners={cs} edges={[{ a: a8, b: a7, color: RED, start: -100, w: 18 }]} pills={[{ a: a8, b: a7, text: '8 × 7?', start: -100, color: RED, dx: 0, size: 56 }]} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
