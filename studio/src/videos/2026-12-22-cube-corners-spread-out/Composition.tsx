import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-cube-corners-spread-out';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const VIO = '#7b61ff';
const RED = '#ef4343';
const GREY = '#999999';
const INF = 1e9;
const T = String.raw;

// ---------- cube geometry ----------
type V3 = [number, number, number];
type View = { x: number; y: number; s: number }; // screen position of corner (0,0,0), scale
const MAIN: View = { x: 360, y: 760, s: 1 };
const CORN: V3[] = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) CORN.push([x, y, z]);
const key = (v: V3) => v.join('');
const dist = (a: V3, b: V3) => a.filter((c, i) => c !== b[i]).length;
const pt = (v: V3, o: View = MAIN): [number, number] => [o.x + o.s * (320 * v[0] + 170 * v[1]), o.y + o.s * (-320 * v[2] - 130 * v[1])];
const EDGES: [V3, V3][] = [];
const FDIAG: [V3, V3][] = [];
const LDIAG: [V3, V3][] = [];
CORN.forEach((a, i) => CORN.forEach((b, j) => {
  if (j <= i) return;
  const d = dist(a, b);
  if (d === 1) EDGES.push([a, b]);
  else if (d === 2) FDIAG.push([a, b]);
  else LDIAG.push([a, b]);
}));
const nb = (v: V3): V3[] => [0, 1, 2].map((k) => { const w = [...v] as V3; w[k] = 1 - w[k]; return w; });
const hidden = (a: V3, b: V3) => key(a) === '010' || key(b) === '010';
const EVEN = (v: V3) => (v[0] + v[1] + v[2]) % 2 === 0;
const V = (s: string): V3 => [Number(s[0]), Number(s[1]), Number(s[2])];

// ---------- primitives ----------
const Sh: React.FC<{ a?: number; b?: number; d?: number; children: React.ReactNode }> = ({ a = 0, b = INF, d = 7, children }) => {
  const f = useCurrentFrame();
  if (f < a - 1 || f >= b) return null;
  return <g opacity={ease(f, a, d) * (1 - ease(f, b - d, d))}>{children}</g>;
};
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const Tx: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, a = 0, b = INF, size = 52, color = C.ink, w, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, opacity: p * (1 - ease(f, b - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: 800, lineHeight: 1.2, color }}>{children}</div>
  );
};
const Q: React.FC<{ x: number; y: number; a?: number; b?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, a = 0, b = INF, tex, size = 64, color = C.ink, center = false }) => (
  <Tx x={x} y={y} a={a} b={b} center={center} color={color}><Tex tex={tex} size={size} color={color} /></Tx>
);
const Chip: React.FC<{ x: number; y: number; a?: number; b?: number; color: string; soft?: boolean; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, a = 0, b = INF, color, soft = false, size = 50, w, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, a, 6) * (1 - ease(f, b - 7, 7)),
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: w ? 36 : 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, lineHeight: 1.2, whiteSpace: w ? 'normal' : 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const XMark: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 22, color = RED }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-r},${-r} L${r},${r} M${r},${-r} L${-r},${r}`} stroke="#fff" strokeWidth={17} strokeLinecap="round" />
    <path d={`M${-r},${-r} L${r},${r} M${r},${-r} L${-r},${r}`} stroke={color} strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Tick: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 22 }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-r},0 L${-r * 0.3},${r * 0.8} L${r},${-r * 0.8}`} stroke="#fff" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={`M${-r},0 L${-r * 0.3},${r * 0.8} L${r},${-r * 0.8}`} stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);

// ---------- cube pieces ----------
type Col = Record<string, string>;
const Cube: React.FC<{ o?: View; fills?: Col; opac?: Record<string, number>; pulse?: (v: V3, f: number) => number; dotR?: number; sw?: number; edgeColor?: string }> = ({ o = MAIN, fills = {}, opac = {}, pulse, dotR = 16, sw = 6, edgeColor = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <>
      {EDGES.map(([a, b], i) => {
        const [x1, y1] = pt(a, o), [x2, y2] = pt(b, o);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={edgeColor} strokeWidth={sw} strokeLinecap="round" strokeDasharray={hidden(a, b) ? `${sw * 2} ${sw * 1.7}` : undefined} />;
      })}
      {CORN.map((v, i) => {
        const [x, y] = pt(v, o);
        const k = key(v);
        const r = dotR + (pulse ? pulse(v, f) : 0);
        return <circle key={i} cx={x} cy={y} r={r} fill={fills[k] ?? '#fff'} stroke={fills[k] ? '#fff' : GREY} strokeWidth={fills[k] ? 3 : 4} opacity={opac[k] ?? 1} />;
      })}
    </>
  );
};
const Pick: React.FC<{ v: string; a?: number; b?: number; fill?: string; r?: number; o?: View }> = ({ v, a = 0, b = INF, fill = GRN, r = 22, o = MAIN }) => {
  const [x, y] = pt(V(v), o);
  return <Sh a={a} b={b} d={6}><circle cx={x} cy={y} r={r} fill={fill} stroke="#fff" strokeWidth={4} /></Sh>;
};
const Ring: React.FC<{ v: string; a?: number; b?: number; color?: string; r?: number; o?: View }> = ({ v, a = 0, b = INF, color = VIO, r = 34, o = MAIN }) => {
  const [x, y] = pt(V(v), o);
  return <Sh a={a} b={b} d={6}><circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={8} /></Sh>;
};
const Cross: React.FC<{ v: string; a?: number; b?: number; o?: View }> = ({ v, a = 0, b = INF, o = MAIN }) => {
  const [x, y] = pt(V(v), o);
  return <Sh a={a} b={b} d={6}><XMark x={x} y={y} r={20} /></Sh>;
};
/** Diagonals that the oblique view draws through another corner are bowed a little away from it, so no corner looks like it sits on a line. */
const bowCtrl = (p: V3, q: V3, o: View): [number, number] => {
  const [x1, y1] = pt(p, o), [x2, y2] = pt(q, o);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  if (dist(p, q) !== 2) return [mx, my]; // long diagonals pass 19 px from two other corners whichever way they bow, so they stay straight
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  let best: { d: number; side: number } | null = null;
  for (const c of CORN) {
    if (key(c) === key(p) || key(c) === key(q)) continue;
    const [cx, cy] = pt(c, o);
    const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / (L * L)));
    const d = Math.hypot(cx - x1 - t * dx, cy - y1 - t * dy);
    const side = Math.sign((cx - x1) * dy - (cy - y1) * dx) || 1;
    if (!best || d < best.d) best = { d, side };
  }
  const need = 48 * o.s;
  if (!best || best.d >= need) return [mx, my];
  const h = 2 * (need - best.d);
  const nx = -dy / L, ny = dx / L; // left normal
  const sgn = best.side > 0 ? 1 : -1; // push away from the corner
  return [mx - nx * h * sgn, my - ny * h * sgn];
};
const Seg: React.FC<{ p: string; q: string; a?: number; b?: number; color?: string; sw?: number; dash?: string; x?: boolean; tick?: boolean; o?: View; op?: number }> = ({ p, q, a = 0, b = INF, color = RED, sw = 12, dash, x = false, tick = false, o = MAIN, op = 1 }) => {
  const [x1, y1] = pt(V(p), o), [x2, y2] = pt(V(q), o);
  const [cx, cy] = bowCtrl(V(p), V(q), o);
  return (
    <Sh a={a} b={b} d={6}>
      <g opacity={op}>
        <path d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} />
        {x && <XMark x={(x1 + x2 + 2 * cx) / 4} y={(y1 + y2 + 2 * cy) / 4} />}
        {tick && <Tick x={(x1 + x2 + 2 * cx) / 4} y={(y1 + y2 + 2 * cy) / 4} />}
      </g>
    </Sh>
  );
};
const SegV: React.FC<{ p: V3; q: V3; a?: number; b?: number; color?: string; sw?: number; dash?: string; x?: boolean; o?: View }> = ({ p, q, ...r }) => <Seg p={key(p)} q={key(q)} {...r} />;

// ---------- size table ----------
const LABELS = ['0 corners', '1 corner', '2 corners', '3 corners', '4 corners', '5+ corners'];
const VALS = ['1', '8', '16', '8', '2', '0'];
/** reveal[i] = frame at which row i's count appears (-1000 = already shown, undefined = not yet). */
const Table: React.FC<{ x?: number; y?: number; reveal: (number | undefined)[]; rows?: number; vals?: string[]; labels?: string[]; hi?: number; hiColor?: string; a?: number }> = ({ x = 1000, y = 130, reveal, rows = 6, vals = VALS, labels = LABELS, hi = -1, hiColor = VIO, a = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {labels.slice(0, rows).map((l, i) => {
        const r = reveal[i];
        const p = r === undefined ? 0 : pop(f, r);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * 58, width: 500, height: 52, boxSizing: 'border-box', background: '#fff', border: `4px solid ${hi === i ? hiColor : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', fontSize: 42, fontWeight: 800, color: C.ink, opacity: ease(f, a + i * 3, 8) }}>
            <span>{l}</span>
            <span style={{ display: 'inline-block', minWidth: 90, textAlign: 'right', fontSize: 46, fontWeight: 900, color: GRN, transform: `scale(${p})`, opacity: r === undefined ? 0 : 1 }}>{vals[i]}</span>
          </div>
        );
      })}
    </>
  );
};
const KNOWN = -1000;

const lineEnd = (s: Scene, i: number) => at(s, i, 0.86);
const stepIdx = (f: number, a: number, per: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor((f - a) / per)));

// ---------- question card ----------
const QCard: React.FC<{ s: Scene; x: number; y: number; w: number; size?: number; early?: boolean }> = ({ s, x, y, w, size = 46, early = false }) => {
  const f = useCurrentFrame();
  const o1 = early ? 1 : ease(f, at(s, 1, 0), 8);
  const o2 = early ? 1 : ease(f, at(s, 2, 0), 8);
  const o3 = early ? 1 : ease(f, at(s, 3, 0), 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.32, opacity: early ? 1 : ease(f, at(s, 1, 0), 8) }}>
      <span style={{ opacity: o1 }}>A set of corners of a cube is called <b style={{ color: GRN }}>spread out</b> </span>
      <span style={{ opacity: o2 }}>if no two corners in the set are joined by an <b style={{ color: RED }}>edge</b> of the cube. </span>
      <span style={{ opacity: o3 }}>How many spread-out sets are there, counting the empty set?</span>
    </div>
  );
};
const CHOICES = ['27', '33', '34', '35', '37'];
const ChoiceRow: React.FC<{ x: number; y: number; a: (i: number) => number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, a(i), 10), background: C.card, borderRadius: 18, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontWeight: 900 }}>
          <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: 56 }}>{c}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p0 = at(scene, 1, 0.1);
  const a = at(scene, 0, 0.2);
  const strike = ease(f, at(scene, 0, 0.6), 14);
  return (
    <>
      <Stage>
        <Cube pulse={(v, ff) => { const i = CORN.findIndex((c) => key(c) === key(v)); const t = (ff - (p0 + i * 7)) / 18; return t < 0 || t > 1 ? 0 : 9 * Math.sin(Math.PI * t); }} />
      </Stage>
      <Chip x={1180} y={300} a={a} color={RED} size={150}>33?</Chip>
      {f >= a + 4 && <div style={{ position: 'absolute', left: 1160, top: 392, width: 330 * strike, height: 14, background: C.ink, borderRadius: 7, transform: 'rotate(-5deg)', transformOrigin: '0 50%' }} />}
      <Tx x={1180} y={520} a={at(scene, 1, 0.3)} size={56} color={C.muted}>8 corners · 12 edges</Tx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage><Cube /></Stage>
    <QCard s={scene} x={1000} y={130} w={870} />
    <ChoiceRow x={1000} y={640} a={(i) => at(scene, 3, 0.45) + i * 5} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Cube />
        <Pick v="001" a={A(1, 0.05)} b={A(1, 0.78)} />
        <Pick v="101" a={A(1, 0.2)} b={A(1, 0.62)} />
        <Seg p="001" q="101" a={A(1, 0.4)} b={A(1, 0.62)} x />
        <Pick v="111" a={A(1, 0.7)} b={A(2, 0)} />
        <Pick v="001" a={A(1, 0.7)} b={A(2, 0)} />
        <Seg p="001" q="111" a={A(1, 0.78)} b={A(2, 0)} color={GRN} sw={5} dash="12 10" tick />
      </Stage>
      <Chip x={1000} y={170} a={A(0, 0.3)} color={VIO} soft size={52}>pick 0 to 8 corners</Chip>
      <Tx x={1000} y={380} a={A(1, 0.45)} b={A(1, 0.7)} size={56} color={RED}>an edge joins them: ✗</Tx>
      <Tx x={1000} y={380} a={A(1, 0.78)} b={A(2, 0)} size={56} color={GRN}>no edge between: ✓</Tx>
      <Chip x={1000} y={560} a={A(2, 0.45)} color={GRN} soft size={60}>∅ = 1 set ✓</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Cube o={{ x: 1000, y: 830, s: 0.6 }} dotR={11} sw={4} /></Stage>
    <QCard s={scene} x={780} y={130} w={1080} size={44} early />
    <ChoiceRow x={780} y={420} a={() => -100} />
    <Countdown scene={scene} seconds={5} x={400} y={560} tick={TICK} />
  </>
);

// ---------- sol1-small ----------
const Small: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const k = stepIdx(useCurrentFrame(), A(2, 0.1), 9, 8);
  const lit = useCurrentFrame() >= A(2, 0.1) && useCurrentFrame() < A(2, 0.1) + 9 * 8 + 6;
  return (
    <>
      <Stage>
        <Cube />
        {lit && CORN.map((c, i) => (i === k ? <Pick key={i} v={key(c)} a={A(2, 0.1) + k * 9} b={A(2, 0.1) + k * 9 + 9} /> : null))}
      </Stage>
      <Table reveal={[A(1, 0.55), A(2, 0.8), undefined, undefined, undefined, undefined]} hi={-1} />
      <Tx x={1000} y={510} a={A(0, 0.3)} size={50} color={C.muted} w={850}>sorted by how many corners we pick</Tx>
      <Chip x={1000} y={660} a={A(1, 0.3)} b={A(2, 0)} color={GRN} soft size={54}>∅ = the empty set</Chip>
    </>
  );
};

// ---------- sol1-pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const s1 = A(1, 0.12);
  const cnt = Math.max(0, Math.min(12, Math.floor((f - s1) / 6) + 1));
  const d0 = A(3, 0.1);
  return (
    <>
      <Stage>
        <Cube />
        {EDGES.map(([a, b], i) => <SegV key={i} p={a} q={b} a={s1 + i * 6} b={s1 + i * 6 + 14} sw={14} />)}
        {FDIAG.map(([a, b], i) => <SegV key={i} p={a} q={b} a={d0 + i * 5} color={GRN} sw={5} />)}
        {LDIAG.map(([a, b], i) => <SegV key={i} p={a} q={b} a={d0 + 12 * 5 + 10 + i * 8} color={VIO} sw={6} />)}
      </Stage>
      <Table reveal={[KNOWN, KNOWN, A(2, 0.8), undefined, undefined, undefined]} hi={2} />
      <Q x={1000} y={490} a={A(0, 0.55)} tex={T`\dbinom{8}{2} = 28`} size={64} />
      {cnt > 0 && f < A(2, 0) + 200 && <Tx x={1535} y={255} a={s1} size={72} color={RED}>−{cnt}</Tx>}
      <Q x={1000} y={665} a={A(2, 0.25)} b={A(3, 0)} tex={T`28 - 12 = 16`} size={64} />
      <Q x={1000} y={665} a={A(3, 0.2)} tex={T`\textcolor{#0cc281}{12} + \textcolor{#7b61ff}{4} = 16`} size={64} />
      <Tx x={1000} y={760} a={A(3, 0.3)} size={44} color={C.muted}>face diagonals + long diagonals</Tx>
    </>
  );
};

// ---------- sol1-triples ----------
const CENTERS = ['000', '100', '010', '110', '001', '101', '011', '111'];
const Triples: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const c0 = A(3, 0.0);
  const per = Math.floor((A(3, 0.8) - c0) / 8);
  const idx = f < c0 ? 0 : stepIdx(f, c0, per, 8);
  const cen = CENTERS[idx];
  const nbs = nb(V(cen));
  const st = f < c0 ? A(1, 0.1) : c0 + idx * per;
  const trio = [nbs[0], nbs[1], nbs[2]];
  return (
    <>
      <Stage>
        <Cube />
        <Ring v={cen} a={f < c0 ? A(1, 0.1) : c0 - 2} />
        {trio.map((n, i) => (
          <Pick key={`${cen}${i}`} v={key(n)} a={st + 6 + i * 5} b={f < c0 ? INF : c0 + (idx + 1) * per} />
        ))}
        {[[0, 1], [1, 2], [0, 2]].map(([i, j]) => (
          <SegV key={`d${cen}${i}${j}`} p={trio[i]} q={trio[j]} a={f < c0 ? A(2, 0.25) : st + 22} b={f < c0 ? INF : c0 + (idx + 1) * per} color={GREY} sw={5} dash="10 9" />
        ))}
      </Stage>
      <Tx x={1000} y={500} a={A(1, 0.1)} size={48} color={VIO}>purple ring: the center corner</Tx>
      <Tx x={1000} y={565} a={A(1, 0.55)} size={48} color={GRN}>green: its 3 neighbors</Tx>
      <Tx x={1000} y={630} a={A(2, 0.3)} b={A(3, 0)} size={48} color={C.muted} w={850}>dashed: no edge between any two of them</Tx>
      <Tx x={1000} y={650} a={A(3, 0.0)} size={96} color={VIO}>×{idx + 1}</Tx>
      <Table reveal={[KNOWN, KNOWN, KNOWN, A(3, 0.85), undefined, undefined]} hi={3} />
    </>
  );
};

// ---------- sol1-why3 ----------
const Why3: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const sq = [[1100, 220], [1400, 220], [1400, 520], [1100, 520]]; // 0 TL, 1 TR, 2 BR, 3 BL
  const out = A(2, 0.0);
  return (
    <>
      <Stage>
        <Sh a={A(0, 0.35)} b={out} d={8}>
          <polygon points={sq.map((p) => p.join(',')).join(' ')} fill="#fff" stroke={C.ink} strokeWidth={6} />
          {sq.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill="#fff" stroke={GREY} strokeWidth={4} />)}
        </Sh>
        <Sh a={A(1, 0.2)} b={out} d={8}>
          <line x1={sq[0][0]} y1={sq[0][1]} x2={sq[2][0]} y2={sq[2][1]} stroke={GRN} strokeWidth={5} strokeDasharray="12 10" />
          <circle cx={sq[0][0]} cy={sq[0][1]} r={22} fill={GRN} stroke="#fff" strokeWidth={4} />
          <circle cx={sq[2][0]} cy={sq[2][1]} r={22} fill={GRN} stroke="#fff" strokeWidth={4} />
        </Sh>
        <Sh a={A(1, 0.6)} b={out} d={8}>
          <line x1={sq[1][0]} y1={sq[1][1]} x2={sq[0][0]} y2={sq[0][1]} stroke={RED} strokeWidth={12} strokeLinecap="round" />
          <XMark x={(sq[0][0] + sq[1][0]) / 2} y={sq[0][1]} />
          <circle cx={sq[1][0]} cy={sq[1][1]} r={22} fill="none" stroke={VIO} strokeWidth={8} />
        </Sh>
        <Cube />
        <Sh a={A(2, 0.1)} d={10}><polygon points={['001', '101', '111', '011'].map((k) => pt(V(k)).join(',')).join(' ')} fill={GRN} fillOpacity={0.15} /></Sh>
        <Pick v="001" a={A(2, 0.5)} />
        <Pick v="111" a={A(2, 0.65)} />
        <SegV p={[0, 0, 1]} q={[1, 1, 1]} a={A(2, 0.7)} color={GRN} sw={5} dash="12 10" />
        <Seg p="001" q="000" a={A(3, 0.15)} x />
        <Seg p="111" q="110" a={A(3, 0.25)} x />
        <Pick v="100" a={A(3, 0.6)} />
        <Ring v="101" a={A(3, 0.7)} />
        <Seg p="101" q="001" a={A(4, 0.1)} color={VIO} sw={14} />
        <Seg p="101" q="111" a={A(4, 0.25)} color={VIO} sw={14} />
        <Seg p="101" q="100" a={A(4, 0.4)} color={VIO} sw={14} />
      </Stage>
      <Chip x={1000} y={600} a={A(1, 0.55)} b={out} color={GRN} soft size={56}>at most 2 per face</Chip>
      <Chip x={1000} y={200} a={A(2, 0.1)} color={GRN} soft size={52}>top face</Chip>
      <Tx x={1000} y={330} a={A(3, 0.15)} size={52} color={RED} w={850}>nothing under the top two</Tx>
      <Tx x={1000} y={470} a={A(3, 0.55)} size={52} color={GRN} w={850}>so the bottom pick sits under a third corner</Tx>
      <Chip x={1000} y={640} a={A(4, 0.4)} color={VIO} size={52}>its three neighbors</Chip>
    </>
  );
};

// ---------- sol1-fours ----------
const Fours: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const mini = (o: View, team: boolean, a: number, b: number) => (
    <Sh a={a} b={b} d={8}>
      <Cube o={o} dotR={9} sw={3} fills={Object.fromEntries(CORN.filter((c) => EVEN(c) === team).map((c) => [key(c), team ? GRN : VIO]))} />
    </Sh>
  );
  return (
    <>
      <Stage>
        <Cube />
        <Pick v="001" a={A(0, 0.4)} />
        <Pick v="111" a={A(0, 0.55)} />
        <Seg p="001" q="111" a={A(0, 0.6)} color={GRN} sw={5} dash="12 10" />
        <Pick v="000" a={A(1, 0.1)} b={A(1, 0.5)} />
        <Pick v="110" a={A(1, 0.18)} b={A(1, 0.5)} />
        <Seg p="000" q="001" a={A(1, 0.3)} b={A(1, 0.5)} x />
        <Seg p="110" q="111" a={A(1, 0.33)} b={A(1, 0.5)} x />
        <Pick v="100" a={A(1, 0.58)} />
        <Pick v="010" a={A(1, 0.68)} />
        <Seg p="100" q="010" a={A(1, 0.75)} color={GRN} sw={5} dash="12 10" tick />
        {mini({ x: 1020, y: 815, s: 0.38 }, true, A(2, 0.2), A(3, 0))}
        {mini({ x: 1330, y: 815, s: 0.38 }, false, A(2, 0.4), A(3, 0))}
      </Stage>
      <Table reveal={[KNOWN, KNOWN, KNOWN, KNOWN, A(2, 0.82), A(3, 0.8)]} hi={4} />
      <Tx x={1560} y={680} a={A(2, 0.4)} b={A(3, 0)} size={48} color={C.muted} w={300}>every other corner</Tx>
      <Chip x={1000} y={540} a={A(3, 0.15)} color={VIO} soft size={52}>top ≤ 2 + bottom ≤ 2</Chip>
      <Tx x={1000} y={650} a={A(3, 0.4)} size={52} color={RED}>so 5 can't fit</Tx>
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Stage><Cube /></Stage>
      <Table reveal={[KNOWN, KNOWN, KNOWN, KNOWN, KNOWN, KNOWN]} />
      <Q x={1000} y={490} a={A(0, 0.55)} tex={T`1 + 8 + 16 + 8 + 2`} size={72} />
      <Q x={1000} y={590} a={A(1, 0.3)} tex={T`= 35`} size={80} color={GRN} />
      <Answer x={1730} y={735} value="D" start={end} chime={CHIME} />
      <Confetti x={1730} y={735} start={end} seed={17} />
    </>
  );
};

// ---------- sol2-teams ----------
const TEAM: Col = Object.fromEntries(CORN.map((c) => [key(c), EVEN(c) ? GRN : VIO]));
const Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const fills: Col = {};
  CORN.forEach((c, i) => { if (f >= A(0, 0.15) + i * 6) fills[key(c)] = TEAM[key(c)]; });
  const puls = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - A(1, 0.1)) / 60)));
  const opac: Record<string, number> = {};
  const gOnly = f >= A(2, 0.1) && f < A(2, 0.55);
  const pOnly = f >= A(2, 0.55);
  CORN.forEach((c) => { opac[key(c)] = (gOnly && !EVEN(c)) || (pOnly && EVEN(c)) ? 0.25 : 1; });
  return (
    <>
      <Stage>
        <Cube fills={fills} opac={opac} />
        <g opacity={f >= A(1, 0.1) && f < A(2, 0) ? puls : 0}>
          {EDGES.map(([a, b], i) => {
            const [x1, y1] = pt(a), [x2, y2] = pt(b);
            const [g, p] = EVEN(a) ? [[x1, y1], [x2, y2]] : [[x2, y2], [x1, y1]];
            const mx = (g[0] + p[0]) / 2, my = (g[1] + p[1]) / 2;
            return (
              <g key={i}>
                <line x1={g[0]} y1={g[1]} x2={mx} y2={my} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
                <line x1={mx} y1={my} x2={p[0]} y2={p[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </Stage>
      <Chip x={1000} y={200} a={A(0, 0.3)} color={GRN} size={56}>green team</Chip>
      <Chip x={1000} y={330} a={A(0, 0.5)} color={VIO} size={56}>purple team</Chip>
      <Tx x={1000} y={490} a={A(1, 0.3)} size={52} color={C.ink} w={850}>every edge: green ↔ purple</Tx>
      <Tx x={1000} y={620} a={A(2, 0.1)} b={A(2, 0.55)} size={56} color={GRN}>green only: no edge ✓</Tx>
      <Tx x={1000} y={620} a={A(2, 0.55)} size={56} color={VIO}>purple only: no edge ✓</Tx>
    </>
  );
};

// ---------- sol2-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const tog = (i: number) => (Math.floor((f - A(0, 0.1) - i * 14) / 24) % 2 === 0 ? 1 : 0);
  return (
    <>
      <Stage><Cube fills={TEAM} /></Stage>
      <div style={{ position: 'absolute', left: 1000, top: 150, display: 'flex', gap: 28, opacity: ease(f, A(0, 0.05), 10) }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 130, textAlign: 'center' }}>
            <div style={{ width: 62, height: 62, borderRadius: '50%', margin: '0 auto', background: GRN, border: '4px solid #fff', opacity: f > A(0, 0.1) && tog(i) === 0 ? 0.2 : 1, boxShadow: '0 3px 10px rgba(0,0,0,0.12)' }} />
            <div style={{ fontSize: 48, fontWeight: 900, color: tog(i) === 1 ? GRN : C.muted, marginTop: 6 }}>{f > A(0, 0.1) && tog(i) === 0 ? 'out' : 'in'}</div>
          </div>
        ))}
      </div>
      <Q x={1000} y={330} a={A(0, 0.6)} tex={T`2^4 = 16`} size={80} color={GRN} />
      <Q x={1000} y={450} a={A(1, 0.1)} tex={T`+\; 16`} size={80} color={VIO} />
      <Chip x={1000} y={580} a={A(1, 0.5)} color={RED} soft size={52}>∅ counted twice</Chip>
      <Q x={1000} y={700} a={A(2, 0.45)} tex={T`16 + 16 - 1 = 31`} size={80} />
    </>
  );
};

// ---------- sol2-mixed ----------
const DIAGS = ['000-111', '100-011', '010-101', '001-110'];
const Mixed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const l3 = A(3, 0.05);
  const flashes = ['100', '010', '001', '011', '101', '110'];
  const d0 = A(4, 0.05);
  const per4 = Math.floor((A(4, 0.9) - d0) / 4);
  const di = f < d0 ? -1 : stepIdx(f, d0, per4, 4);
  const inD = f >= d0 && f < A(5, 0);
  const picks = f < A(4, 0) ? 1 : 0;
  void picks;
  const fills: Col = {};
  CORN.forEach((c) => { fills[key(c)] = EVEN(c) ? '#8fe6c4' : '#c3b8ff'; });
  return (
    <>
      <Stage>
        <Cube fills={fills} />
        <Pick v="000" a={A(0, 0.35)} b={A(4, 0)} />
        {['100', '010', '001'].map((k, i) => <Cross key={k} v={k} a={A(1, 0.25) + i * 8} b={A(4, 0)} />)}
        <Ring v="111" a={A(2, 0.25)} b={A(2, 0.45)} />
        <Pick v="111" a={A(2, 0.45)} b={A(4, 0)} />
        <Seg p="000" q="111" a={A(2, 0.55)} b={A(4, 0)} color={VIO} sw={7} />
        {flashes.map((k, i) => {
          const near = ['000', '111'].find((q) => dist(V(q), V(k)) === 1) as string;
          return <Seg key={k} p={k} q={near} a={l3 + i * 16} b={l3 + i * 16 + 15} sw={14} x />;
        })}
        {inD && DIAGS.map((d, i) => {
          const [p, q] = d.split('-');
          return (
            <g key={d}>
              <Seg p={p} q={q} a={d0 + i * per4} b={i === 3 ? INF : d0 + (i + 1) * per4} color={VIO} sw={i === di ? 8 : 5} />
              <Pick v={p} a={d0 + i * per4} b={d0 + (i + 1) * per4} />
              <Pick v={q} a={d0 + i * per4} b={d0 + (i + 1) * per4} />
            </g>
          );
        })}
      </Stage>
      <Chip x={1000} y={160} a={A(0, 0.35)} b={A(4, 0)} color={GRN} size={52}>pick a green corner</Chip>
      <Tx x={1000} y={290} a={A(1, 0.25)} b={A(3, 0)} size={52} color={RED} w={850}>its 3 purple neighbors: out</Tx>
      <Tx x={1000} y={400} a={A(2, 0.3)} b={A(3, 0)} size={52} color={VIO} w={850}>left: only the far corner</Tx>
      <Tx x={1000} y={290} a={A(3, 0.1)} b={A(4, 0)} size={52} color={RED} w={850}>every other corner touches one of these two</Tx>
      <Tx x={1000} y={170} a={A(4, 0.1)} b={A(5, 0)} size={64} color={VIO}>long diagonals</Tx>
      {di >= 0 && <Tx x={1000} y={310} a={d0} b={A(5, 0)} size={88} color={VIO}>×{di + 1}</Tx>}
      <Q x={1000} y={200} a={A(5, 0.3)} tex={T`31 + 4 = 35`} size={80} />
      <div style={{ position: 'absolute', left: 1000, top: 400, width: 860, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 30, padding: '20px 32px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, A(6, 0.1), 10), transform: `translateY(${(1 - ease(f, A(6, 0.1), 10)) * 20}px)` }}>
        Two teams? Count the <span style={{ color: GRN }}>one-team</span> sets + the <span style={{ color: VIO }}>mixed</span> sets.
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; a: number; letter: string; num: string; tex: string; color?: string; tag?: string }> = ({ x, y, w, a, letter, num, tex, color = RED, tag }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 205, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, padding: '14px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 900 }}>
        <span style={{ color: C.muted, fontSize: 48 }}>{letter}</span>
        <span style={{ color }}>{num}</span>
        {tag && <span style={{ fontSize: 44, color: '#fff', background: RED, borderRadius: 999, padding: '2px 22px' }}>{tag}</span>}
      </div>
      <div style={{ marginTop: 6 }}><Tex tex={tex} size={52} /></div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const R = (n: string) => T`\textcolor{#ef4343}{\cancel{${n}}}`;
  return (
    <>
      <TrapCard x={80} y={110} w={870} a={A(0, 0.05)} letter="A" num="27" tex={T`1 + 8 + 16 + ${R('8')} + 2 = 27`} />
      <TrapCard x={970} y={110} w={870} a={A(1, 0.05)} letter="B" num="33" tag="the tempting one" tex={T`1 + 8 + 16 + 8 + ${R('2')} = 33`} />
      <TrapCard x={80} y={335} w={870} a={A(2, 0.05)} letter="C" num="34" tex={T`${R('1')} + 8 + 16 + 8 + 2 = 34`} />
      <TrapCard x={970} y={335} w={870} a={A(3, 0.05)} letter="E" num="37" tex={T`1 + 8 + 16 + 8 + 2 + \textcolor{#ef4343}{2} = 37`} />
      <TrapCard x={80} y={560} w={1760} a={A(3, 0.8)} letter="D" num="35" color={GRN} tex={T`1 + 8 + 16 + 8 + 2 = 35`} />
    </>
  );
};

// ---------- variant ----------
const PR: Record<string, [number, number]> = { P1: [300, 720], P2: [620, 720], P3: [460, 440], Q1: [640, 630], Q2: [960, 630], Q3: [800, 350] };
const PEDGES: [string, string][] = [['P1', 'P2'], ['P2', 'P3'], ['P3', 'P1'], ['Q1', 'Q2'], ['Q2', 'Q3'], ['Q3', 'Q1'], ['P1', 'Q1'], ['P2', 'Q2'], ['P3', 'Q3']];
const Prism: React.FC<{ a?: number; fills?: Record<string, string>; glow?: [number, number, string][] }> = ({ a = -50, fills = {}, glow = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PEDGES.map(([p, q], i) => {
        const hid = p === 'Q1' || q === 'Q1';
        const [x1, y1] = PR[p], [x2, y2] = PR[q];
        const k = ease(f, a + i * 4, 10);
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeDasharray={hid ? '12 10' : undefined} />;
      })}
      {Object.entries(PR).map(([n, [x, y]]) => <circle key={n} cx={x} cy={y} r={fills[n] ? 22 : 16} fill={fills[n] ?? '#fff'} stroke={fills[n] ? '#fff' : GREY} strokeWidth={fills[n] ? 4 : 4} opacity={ease(f, a, 8)} />)}
      {glow.map(([s, e, c], i) => (
        <Sh key={i} a={s} b={e}>
          {PEDGES.slice(0, 3).map(([p, q], j) => <line key={j} x1={PR[p][0]} y1={PR[p][1]} x2={PR[q][0]} y2={PR[q][1]} stroke={c} strokeWidth={14} strokeLinecap="round" />)}
        </Sh>
      ))}
    </>
  );
};
const VarQ: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage><Prism a={A(0, 0.1)} /></Stage>
      <Chip x={1000} y={170} a={A(0, 0.5)} color={VIO} soft size={52}>6 corners · 9 edges</Chip>
      <div style={{ position: 'absolute', left: 1000, top: 330, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, opacity: ease(useCurrentFrame(), A(1, 0), 8) }}>
        A triangular prism: how many <b style={{ color: GRN }}>spread-out</b> sets of its corners, counting the empty set?
      </div>
    </>
  );
};
const VarPause: SceneComponent = ({ scene }) => (
  <>
    <Stage><Prism /></Stage>
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>
      How many spread-out sets of its 6 corners, counting the empty set?
    </div>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  const L4 = A(4, 0);
  const fills: Record<string, string> = f >= A(4, 0.2) ? { P1: GRN, ...(f >= A(4, 0.4) ? { P2: VIO } : {}) } : {};
  return (
    <>
      <Stage>
        <Prism glow={[[A(2, 0.1), A(3, 0), VIO]]} fills={fills} />
        <Sh a={A(2, 0.1)} b={A(3, 0)} d={8}>
          <line x1={PR.Q1[0]} y1={PR.Q1[1]} x2={PR.Q2[0]} y2={PR.Q2[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <line x1={PR.Q2[0]} y1={PR.Q2[1]} x2={PR.Q3[0]} y2={PR.Q3[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <line x1={PR.Q3[0]} y1={PR.Q3[1]} x2={PR.Q1[0]} y2={PR.Q1[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
        </Sh>
        <Sh a={A(4, 0.6)}><XMark x={PR.P3[0]} y={PR.P3[1]} r={20} /></Sh>
        <Sh a={A(4, 0.3)}>
          <line x1={PR.P1[0]} y1={PR.P1[1]} x2={PR.P3[0]} y2={PR.P3[1]} stroke={RED} strokeWidth={0} />
        </Sh>
      </Stage>
      <Table rows={4} labels={['0 corners', '1 corner', '2 corners', '3 corners']} vals={['1', '6', '6', '0']} reveal={[A(0, 0.4), A(0, 0.92), A(1, 0.92), A(2, 0.88)]} hi={f >= A(2, 0.1) && f < A(3, 0) ? 3 : -1} />
      <Q x={1000} y={385} a={A(1, 0.2)} tex={T`\dbinom{6}{2} = 15`} size={56} />
      <Q x={1000} y={560} a={A(1, 0.6)} tex={T`15 - 9 = 6`} size={56} />
      <Chip x={380} y={750} a={A(2, 0.3)} b={A(3, 0)} color={VIO} soft size={52} center>front ≤ 1</Chip>
      <Chip x={800} y={225} a={A(2, 0.4)} b={A(3, 0)} color={VIO} soft size={52} center>back ≤ 1</Chip>
      <Q x={1000} y={645} a={A(3, 0.45)} tex={T`1 + 6 + 6 = 13`} size={72} />
      <Answer x={1730} y={300} value="13" start={end} chime={CHIME} />
      <Tx x={1000} y={745} a={L4 + 20} size={46} color={RED} w={860}>a triangle can't split into two teams</Tx>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 250, width: 1400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 40, padding: '40px 56px', textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', ...fadeUp(f, A(0, 0.1)) }}>
        Count by <span style={{ color: GRN }}>size</span>; <span style={{ color: VIO }}>symmetry</span> describes the big sets.
      </div>
      <Chip x={290} y={600} a={A(0, 0.55)} color={GRN} soft size={50}>sort by size</Chip>
      <Chip x={720} y={600} a={A(0, 0.65)} color={VIO} soft size={50}>use the teams</Chip>
      <Chip x={1190} y={600} a={A(0, 0.75)} color={RED} soft size={50}>skip the edges</Chip>
      <SignOff start={A(1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-small': Small,
  'sol1-pairs': Pairs,
  'sol1-triples': Triples,
  'sol1-why3': Why3,
  'sol1-fours': Fours,
  'sol1-total': Total,
  'sol2-teams': Teams,
  'sol2-count': Count,
  'sol2-mixed': Mixed,
  traps: Traps,
  'var-q': VarQ,
  'var-pause': VarPause,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: RED }}>No</span> Two</span>, 'Touching?']}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} style={{ position: 'absolute', left: 0, top: 0 }} viewBox="-40 -20 700 640">
          <Cube o={{ x: 20, y: 570, s: 1.2 }} dotR={20} sw={9} />
          <Pick v="001" r={30} o={{ x: 20, y: 570, s: 1.2 }} a={-40} />
          <Pick v="111" r={30} o={{ x: 20, y: 570, s: 1.2 }} a={-40} />
          <Pick v="100" r={30} fill={RED} o={{ x: 20, y: 570, s: 1.2 }} a={-40} />
          <Pick v="110" r={30} fill={RED} o={{ x: 20, y: 570, s: 1.2 }} a={-40} />
          <Seg p="100" q="110" a={-40} sw={16} x o={{ x: 20, y: 570, s: 1.2 }} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
