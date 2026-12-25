import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bisectors-meet-at-e';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const NOW = -99;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const EDGE = '#5b6477';
const TXT = String.raw;
/** KaTeX colour wrapper. */
const col = (c: string, t: string) => TXT`\textcolor{${c}}{${t}}`;

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- small building blocks ----------
const fade = (f: number, s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 8, 8));

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Right-aligned row: `head` then an optional `tail` ("+ p") whose p is struck out at `strike`; it stays on screen, so the row stays true. */
const RowR: React.FC<{ y: number; start: number; head: string; tail?: string; strike?: number; end?: number; size?: number; color?: string }> = ({
  y, start, head, tail, strike = INF, end = INF, size = 56, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={head} size={size} color={color} />
      {tail && (
        <span style={{ position: 'relative', marginLeft: 2 }}>
          <Tex tex={tail} size={size} color={VIO} />
          <span style={{ position: 'absolute', right: -10, top: '50%', width: 56, height: 6, borderRadius: 3, background: RED, transform: `rotate(-50deg) scaleX(${ease(f, strike, 12)})` }} />
        </span>
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = C.line, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '18px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, opacity: fade(f, start, end) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
    </>
  );
};

const CHOICES = ['26', '32', '58', '64', '116'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; active?: number[]; start?: number }> = ({ x, y, w, size, active, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const on = active && f >= active[i] && f < (active[i + 1] ?? active[i] + 40);
        return (
          <div key={i} style={{ background: on ? C.violetSoft : '#fff', border: `4px solid ${on ? VIO : C.line}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the triangle figure (OFF scale on purpose, coordinates from verify.py) ----------
type K = 'A' | 'B' | 'C' | 'D' | 'E';
type V = [number, number];
type Pts = Record<K, V>;
const MP: Pts = { A: [403, 222], B: [200, 780], C: [700, 780], D: [980, 780], E: [1063, 176] };
const VP: Pts = { A: [481, 590], B: [200, 780], C: [640, 780], D: [900, 780], E: [713, 623] };

const dirOf = (p: V, q: V) => Math.atan2(q[1] - p[1], q[0] - p[0]);
const norm = (d: number) => { while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; };
const edgePts = (c: V, a: number, b: number, r: number) => ({
  p1: [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)] as V,
  p2: [c[0] + r * Math.cos(b), c[1] + r * Math.sin(b)] as V,
  sweep: norm(b - a) > 0 ? 1 : 0,
});
const sectorD = (c: V, a: number, b: number, r: number) => {
  const { p1, p2, sweep } = edgePts(c, a, b, r);
  return `M${c[0]},${c[1]} L${p1[0]},${p1[1]} A${r},${r} 0 0 ${sweep} ${p2[0]},${p2[1]} Z`;
};
const arcD = (c: V, a: number, b: number, r: number) => {
  const { p1, p2, sweep } = edgePts(c, a, b, r);
  return `M${p1[0]},${p1[1]} A${r},${r} 0 0 ${sweep} ${p2[0]},${p2[1]}`;
};
const midDir = (a: number, b: number) => a + norm(b - a) / 2;

type Wedge = { v: K; a: K | number; b: K | number; r: number; color: string; op?: number; start: number; end?: number };
type Tint = { ks: K[]; color: string; op?: number; start: number; end?: number };
type FigP = {
  pts: Pts; k?: number; ox?: number; oy?: number; tk?: number; sw?: number;
  base?: number; cd?: number; bisB?: number; bisC?: number; dot?: number; letters?: number;
  aLab?: string; aStart?: number; arcB?: number; arcC?: number; xText?: string; xStart?: number; xPulse?: number;
  qB?: number; qC?: number; qE?: number; qEnd?: number; pB?: number; twoP?: number;
  note?: number; notePulse?: number;
  eR?: { arc: number; x: number; q: number; size?: number }; cR?: number[]; pR?: [number, number]; // mark radii at E, C, B
  wedges?: Wedge[]; tints?: Tint[]; hlC?: [number, number]; dashC?: [number, number];
};
const SOL = { k: 0.8, ox: 20, oy: 50 };

const Fig: React.FC<FigP> = ({
  pts, k = 1, ox = 0, oy = 0, tk = 1, sw = 1,
  base = NOW, cd = NOW, bisB = INF, bisC = INF, dot = INF, letters = NOW,
  aLab, aStart = NOW, arcB = INF, arcC = INF, xText, xStart = INF, xPulse = INF,
  qB = INF, qC = INF, qE = INF, qEnd = INF, pB = INF, twoP = INF, note = INF, notePulse = INF,
  eR = { arc: 120, x: 175, q: 150 }, cR = [62, 80], pR = [150, 175],
  wedges = [], tints = [], hlC, dashC,
}) => {
  const f = useCurrentFrame();
  const S = (p: V): V => [ox + k * p[0], oy + k * p[1]];
  const P = (key: K) => S(pts[key]);
  const A = P('A'), B = P('B'), Cc = P('C'), D = P('D'), E = P('E');
  const dir = (key: K | number, v: V) => (typeof key === 'number' ? key : dirOf(v, P(key)));
  const pol = (c: V, a: number, r: number): V => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const seg = (a: V, b: V, start: number, color: string, w: number, dash?: string, dur = 18) => {
    const d = ease(f, start, dur);
    if (d <= 0) return null;
    return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * d} y2={a[1] + (b[1] - a[1]) * d} stroke={color} strokeWidth={w * sw} strokeLinecap="round" strokeDasharray={dash} />;
  };
  const show = (s: number, e = INF) => f >= s && f < e;
  const aB = dirOf(B, A), mB = dirOf(B, E), cB = dirOf(B, Cc);
  const aC = dirOf(Cc, A), mC = dirOf(Cc, E), dC = dirOf(Cc, D), bC = dirOf(Cc, B);
  const eB = dirOf(E, B), eC = dirOf(E, Cc);
  const txt = (p: V, t: string, size: number, color: string, start: number, extra?: React.CSSProperties) =>
    show(start) && (
      <text x={p[0]} y={p[1]} fontSize={size * tk} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={ease(f, start, 10)} style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 8 * sw, ...extra }}>{t}</text>
    );
  const xp = pol(E, midDir(eB, eC), eR.x * k);
  const pulse = 1 + 0.35 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - xPulse) / 26)));
  const np = 1 + 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - notePulse) / 26)));
  const mQ = (start: number, p: V, size = 64) => show(start, qEnd) && txt(p, '?', size, VIO, start);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {tints.map((t, i) => show(t.start, t.end ?? INF) && (
          <polygon key={i} points={t.ks.map((q) => P(q).join(',')).join(' ')} fill={t.color} opacity={(t.op ?? 0.2) * fade(f, t.start, t.end ?? INF)} />
        ))}
        {wedges.map((w, i) => {
          const v = P(w.v);
          return show(w.start, w.end ?? INF) && <path key={i} d={sectorD(v, dir(w.a, v), dir(w.b, v), w.r * k)} fill={w.color} opacity={(w.op ?? 0.45) * fade(f, w.start, w.end ?? INF)} />;
        })}
        {seg(A, B, base, EDGE, 8)}
        {seg(A, Cc, base, EDGE, 8)}
        {seg(B, Cc, base, EDGE, 8)}
        {seg(Cc, D, cd, '#9aa3b5', 5)}
        {seg(B, E, bisB, VIO, 8)}
        {seg(Cc, E, bisC, VIO, 8)}
        {hlC && show(hlC[0], hlC[1]) && <line x1={Cc[0]} y1={Cc[1]} x2={E[0]} y2={E[1]} stroke={OK} strokeWidth={14 * sw} strokeLinecap="round" opacity={fade(f, hlC[0], hlC[1])} />}
        {dashC && show(dashC[0], dashC[1]) && (() => {
          const m = midDir(aC, bC); const q = pol(Cc, m, 330 * k);
          return <line x1={Cc[0]} y1={Cc[1]} x2={q[0]} y2={q[1]} stroke={RED} strokeWidth={8 * sw} strokeDasharray="16 12" strokeLinecap="round" opacity={fade(f, dashC[0], dashC[1])} />;
        })()}
        {show(arcB) && (
          <g stroke={VIO} strokeWidth={6 * sw} fill="none" opacity={ease(f, arcB, 12)}>
            <path d={arcD(B, aB, mB, 90 * k)} /><path d={arcD(B, mB, cB, 90 * k)} />
          </g>
        )}
        {show(arcC) && (
          <g stroke={VIO} strokeWidth={6 * sw} fill="none" opacity={ease(f, arcC, 12)}>
            {cR.map((r) => <g key={r}><path d={arcD(Cc, aC, mC, r * k)} /><path d={arcD(Cc, mC, dC, r * k)} /></g>)}
          </g>
        )}
        {show(xStart) && <path d={arcD(E, eB, eC, eR.arc * k)} stroke={OK} strokeWidth={7 * sw} fill="none" opacity={ease(f, xStart, 12)} />}
        {show(twoP) && <path d={arcD(B, aB, cB, 250 * k)} stroke={VIO} strokeWidth={6 * sw} fill="none" opacity={ease(f, twoP, 12)} />}
        {show(dot) && <circle cx={E[0]} cy={E[1]} r={13 * sw} fill={VIO} opacity={ease(f, dot, 8)} />}
        {txt(pol(B, midDir(aB, mB), pR[0] * k), 'p', 58, VIO, pB)}
        {txt(pol(B, midDir(mB, cB), pR[1] * k), 'p', 58, VIO, pB)}
        {txt(pol(B, midDir(aB, cB), 305 * k), '2p', 58, VIO, twoP)}
        {aLab && txt([A[0] + 84 * k, A[1] + 6 * k], aLab, 56, C.ink, aStart)}
        {xText && show(xStart) && (
          <text x={xp[0]} y={xp[1]} fontSize={(eR.size ?? 68) * tk * pulse} fontWeight={900} fill={OK} textAnchor="middle" dominantBaseline="central" opacity={ease(f, xStart, 10)} style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 8 * sw }}>{xText}</text>
        )}
        {mQ(qB, pol(B, midDir(aB, cB), 115 * k))}
        {mQ(qC, pol(Cc, midDir(aC, bC), 125 * k))}
        {mQ(qE, pol(E, midDir(eB, eC), eR.q * k), eR.size)}
        {show(letters) && (
          <g opacity={ease(f, letters, 10)} fontSize={54 * tk} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 8 * sw }}>
            <text x={A[0] - 46 * k} y={A[1] - 10 * k}>A</text>
            <text x={B[0] - 46 * k} y={B[1] + 10 * k}>B</text>
            <text x={Cc[0] + 8 * k} y={Cc[1] + 48 * k}>C</text>
            {show(cd) && <text x={D[0] + 8 * k} y={D[1] + 48 * k} opacity={ease(f, cd, 10)}>D</text>}
            {show(dot) && <text x={E[0] + 40 * k} y={E[1] - 4 * k} opacity={ease(f, dot, 10)}>E</text>}
          </g>
        )}
      </svg>
      {show(note) && (
        <div style={{ position: 'absolute', left: 70, top: 118, fontSize: 44, fontWeight: 800, color: C.muted, fontStyle: 'italic', opacity: ease(f, note, 10), transform: `scale(${np})`, transformOrigin: '0 50%' }}>Not to scale</div>
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = () => (
  <Fig pts={MP} base={0} cd={0} bisB={22} bisC={34} dot={50} letters={0} qB={50} qC={56} qE={62} />
);

const PROMPT = 'In triangle ABC, ∠A = 64°. Side BC is extended to D. The bisector of ∠ABC and the bisector of ∠ACD meet at E. What is x, the measure of ∠BEC?';
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L6 = l(5);
  return (
    <>
      <Fig pts={MP} k={1} base={0} cd={l(2, 0.35)} letters={0} aLab="64°" aStart={l(1, 0.55)} bisB={l(3, 0.25)} bisC={l(3, 0.55)} dot={l(3, 0.85)}
        xText="x" xStart={l(4, 0.3)} note={4}
        wedges={[
          { v: 'A', a: 'B', b: 'C', r: 80, color: AMB, op: 0.5, start: l(1, 0.55), end: l(2) },
          { v: 'C', a: 'A', b: 'D', r: 120, color: AMB, op: 0.4, start: l(2, 0.6), end: l(3) },
        ]} />
      <div style={{ position: 'absolute', left: 1180, top: 120, width: 680, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 34px', fontSize: 42, fontWeight: 700, lineHeight: 1.32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 4, 10) }}>{PROMPT}</div>
      <ChoiceRow x={1180} y={520} w={690} size={50} start={4} active={[L6 + 12, L6 + 50, L6 + 90, L6 + 128, L6 + 160]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig pts={MP} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} xText="x" xStart={NOW} note={NOW} notePulse={l(1, 0.78)} xPulse={l(1, 0.42)}
        arcB={l(0, 0.3)} arcC={l(0, 0.62)} />
      <Card x={1180} y={200} w={680} start={l(0, 0.05)} color={VIO}>A bisector cuts an angle into <span style={{ color: VIO }}>two equal halves</span>.</Card>
      <Label x={1180} y={470} start={l(1, 0.1)} size={56} color={OK} w={680}>Find x = ∠BEC, the angle between the two bisectors.</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={MP} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} xText="x" xStart={NOW} note={NOW} arcB={NOW} arcC={NOW} />
    <Label x={1180} y={150} start={0} size={56} w={680}>What is x = ∠BEC?</Label>
    <ChoiceRow x={1180} y={230} w={700} size={44} />
    <Countdown scene={scene} seconds={5} x={1520} y={610} tick={TICK} label={<span />} />
  </>
);

// ---- Solution 1 ----
const T1: V = [120, 720], T2: V = [600, 720], T3: V = [470, 330], TD: V = [900, 720];
const toolAng = { a1: dirOf(T1, T2), a2: dirOf(T1, T3), n1: dirOf(T3, T2), n2: dirOf(T3, T1), o1: dirOf(T2, TD), o3: dirOf(T2, T3), nb: dirOf(T2, T1) };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { a1, a2, n1, n2, o1, o3, nb } = toolAng;
  const alpha = a2 - a1; // negative (up)
  const s = ease(f, l(0, 0.45), 45);
  const out = l(3, 0) - 4;
  const op = fade(f, 0, out);
  const g = { c: [lerp(T1[0], T2[0], s), lerp(T1[1], T2[1], s)] as V, a: a1, b: a2 };
  const pu = { c: [lerp(T3[0], T2[0], s), lerp(T3[1], T2[1], s)] as V, a: lerp(n1, o3, s), b: lerp(n2, o1 + alpha, s) };
  // purple at T3 spans T3->T2 .. T3->T1; at T2 it fills the rest of the outside angle: o3 .. o1+alpha
  return (
    <>
    <div style={{ opacity: op }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= l(1, 0.1) && <path d={sectorD(T2, o1, o3, 120)} fill={BLU} opacity={0.22 * ease(f, l(1, 0.1), 12)} />}
        {f >= l(1, 0.1) && <path d={sectorD(T2, nb, o3, 80)} fill={AMB} opacity={0.7 * ease(f, l(1, 0.1), 12)} />}
        <polygon points={[T1, T2, T3].map((p) => p.join(',')).join(' ')} fill="none" stroke={EDGE} strokeWidth={8} strokeLinejoin="round" />
        <line x1={T2[0]} y1={T2[1]} x2={TD[0]} y2={TD[1]} stroke="#9aa3b5" strokeWidth={5} strokeLinecap="round" />
        <path d={sectorD(g.c, g.a, g.b, 90)} fill={OK} opacity={0.8} />
        <path d={sectorD(pu.c, pu.a, pu.b, 90)} fill={VIO} opacity={0.8} />
        {f >= l(1, 0.1) && <path d={arcD(T2, o1, o3, 135)} stroke={BLU} strokeWidth={8} fill="none" opacity={ease(f, l(1, 0.1), 12)} />}
      </svg>
      <Eq x={960} y={230} start={l(1, 0.3)} end={out} tex={TXT`${col(BLU, TXT`\text{outside}`)} + ${col(AMB, TXT`\text{neighbor}`)} = 180^\circ`} />
      <Eq x={960} y={350} start={l(1, 0.62)} end={out} tex={TXT`${col(OK, TXT`\text{far}`)} + ${col(VIO, TXT`\text{far}`)} + ${col(AMB, TXT`\text{neighbor}`)} = 180^\circ`} />
      <Eq x={960} y={230} start={l(2, 0.1)} end={out} tex={TXT`${col(BLU, TXT`\text{outside}`)} + ${col(AMB, TXT`\cancel{\text{neighbor}}`)} = 180^\circ`} />
      <Eq x={960} y={350} start={l(2, 0.1)} end={out} tex={TXT`${col(OK, TXT`\text{far}`)} + ${col(VIO, TXT`\text{far}`)} + ${col(AMB, TXT`\cancel{\text{neighbor}}`)} = 180^\circ`} />
      <Eq x={960} y={500} start={l(2, 0.6)} end={out} tex={TXT`${col(BLU, TXT`\text{outside}`)} = ${col(OK, TXT`\text{far}`)} + ${col(VIO, TXT`\text{far}`)}`} size={64} />
    </div>
      <div style={{ opacity: ease(f, out + 2, 10) }}>
        <Fig pts={MP} {...SOL} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} note={NOW} pB={l(3, 0.55)} />
        <Label x={1180} y={300} start={l(3, 0.5)} size={56} color={VIO} w={680}>each half of ∠B = p</Label>
      </div>
    </>
  );
};

const Small: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig pts={MP} {...SOL} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} note={NOW} pB={NOW} xText="x" xStart={l(0, 0.35)}
        tints={[{ ks: ['B', 'C', 'E'], color: BLU, op: 0.2, start: l(0, 0.05) }]}
        wedges={[{ v: 'C', a: 'E', b: 'D', r: 140, color: OK, op: 0.5, start: l(1, 0.1) }]} />
      <Label x={1180} y={200} start={l(0, 0.2)} size={52} color={BLU} w={680}>△BCE has angles p and x</Label>
      <Label x={1180} y={330} start={l(1, 0.15)} size={52} color={OK} w={680}>∠ECD is its outside angle</Label>
      <Eq x={1180} y={470} start={l(1, 0.65)} tex={TXT`\angle ECD = x + p`} size={64} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig pts={MP} {...SOL} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} note={NOW} pB={NOW} xText="x" xStart={NOW} twoP={l(0, 0.6)}
        tints={[{ ks: ['A', 'B', 'C'], color: OK, op: 0.14, start: l(0, 0.05), end: l(2) }]}
        hlC={[l(2, 0.15), l(4, 0.5)]}
        wedges={[
          { v: 'C', a: 'A', b: 'D', r: 150, color: AMB, op: 0.28, start: l(1, 0.4), end: l(2) },
          { v: 'C', a: 'E', b: 'D', r: 150, color: OK, op: 0.45, start: l(2, 0.2) },
        ]} />
      <RowR y={160} start={l(1, 0.6)} head={TXT`\angle ACD = 64^\circ + 2p`} />
      <RowR y={255} start={l(2, 0.7)} head={TXT`\angle ECD = \text{half of } 64^\circ`} tail={TXT`{}+ p`} strike={l(3, 0.55)} />
      <RowR y={350} start={l(3, 0.15)} head={TXT`\angle ECD = x`} tail={TXT`{}+ p`} strike={l(3, 0.55)} />
      <RowR y={445} start={l(3, 0.78)} head={TXT`x = \text{half of } 64^\circ`} />
      <Badge x={1600} y={690} value="32°" start={lineEnd(scene, 4)} />
      <Chip x={1180} y={655} start={lineEnd(scene, 4)} color={OK} size={56}>Choice B</Chip>
    </>
  );
};

// ---- Solution 2: test table ----
const COLS = [260, 600, 940, 1280, 1620];
const Cell: React.FC<{ c: number; y: number; start: number; v: string; color?: string; size?: number }> = ({ c, y, start, v, color = C.ink, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: COLS[c] - 150, width: 300, textAlign: 'center', top: y, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${0.8 + 0.2 * pop(f, start)})` }}>{v}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const heads = ['angle B', 'half of B', 'outside at C', 'half of that', 'x'];
  const rows: { y: number; vals: [string, number][] }[] = [
    { y: 270, vals: [['50°', l(0, 0.7)], ['25°', l(2, 0.2)], ['114°', l(1, 0.55)], ['57°', l(1, 0.92)], ['32°', l(3, 0.6)]] },
    { y: 390, vals: [['70°', l(4, 0.1)], ['35°', l(4, 0.38)], ['134°', l(4, 0.2)], ['67°', l(4, 0.58)], ['32°', l(4, 0.85)]] },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 150, width: 1740, height: 370, background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }} />
      {heads.map((h, i) => <div key={h} style={{ position: 'absolute', left: COLS[i] - 150, width: 300, top: 172, textAlign: 'center', fontSize: 48, fontWeight: 800, color: i === 4 ? OK : C.muted, opacity: ease(f, 4, 10) }}>{h}</div>)}
      {rows.map((r) => r.vals.map(([v, s], i) => <Cell key={`${r.y}${i}`} c={i} y={r.y} start={s} v={v} color={i === 4 ? OK : i === 0 ? VIO : C.ink} />))}
      <Eq x={160} y={570} start={l(1, 0.35)} end={l(4)} tex={TXT`64^\circ + 50^\circ = 114^\circ`} size={64} />
      <Eq x={160} y={680} start={l(2, 0.55)} end={l(3, 0.6)} tex={TXT`25^\circ + x = 57^\circ`} size={64} />
      <Eq x={160} y={680} start={l(3, 0.6)} end={l(4)} tex={TXT`x = 57^\circ - 25^\circ = ${col(OK, TXT`32^\circ`)}`} size={64} />
      <Eq x={160} y={570} start={l(4, 0.15)} end={l(5)} tex={TXT`64^\circ + 70^\circ = 134^\circ`} size={64} />
      <Eq x={160} y={680} start={l(4, 0.85)} end={l(5)} tex={TXT`x = 67^\circ - 35^\circ = ${col(OK, TXT`32^\circ`)}`} size={64} />
      <Card x={160} y={580} w={1600} start={l(5, 0.2)} end={l(6)} color={VIO}>The letter <span style={{ color: VIO }}>p</span> drops out, whatever angle B is. So x is always half of 64°.</Card>
      <Card x={160} y={580} w={1600} start={l(6, 0.1)} color={OK}><span style={{ color: OK }}>Tip:</span> when an angle seems to be missing, test a few numbers.</Card>
    </>
  );
};

// ---- traps ----
const TRAP_Y = [130, 300, 470, 640];
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const blk = (n: number, ch: string, val: string, start: number, row: string | null, rowStart = start + 14) => (
    <>
      <Chip x={1180} y={TRAP_Y[n]} start={start} color={RED} size={50}>Choice {ch} · {val}</Chip>
      {row && <Eq x={1200} y={TRAP_Y[n] + 78} start={rowStart} tex={row} size={56} />}
    </>
  );
  return (
    <>
      <Fig pts={MP} {...SOL} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} note={NOW} arcB={NOW} arcC={NOW} xText="x" xStart={NOW}
        hlC={[l(4, 0.7), l(5)]}
        dashC={[l(4, 0.2), l(5)]}
        wedges={[
          { v: 'A', a: 'B', b: 'C', r: 90, color: AMB, op: 0.55, start: l(0, 0.2), end: l(1) },
          { v: 'B', a: 'A', b: 'C', r: 110, color: RED, op: 0.4, start: l(2, 0.3), end: l(3) },
          { v: 'C', a: 'A', b: 'B', r: 110, color: RED, op: 0.4, start: l(2, 0.3), end: l(3) },
          { v: 'B', a: 'E', b: 'C', r: 130, color: RED, op: 0.5, start: l(4, 0.15), end: l(5) },
          { v: 'C', a: 'B', b: midDir(dirOf(MP.C, MP.A), dirOf(MP.C, MP.B)), r: 130, color: RED, op: 0.5, start: l(4, 0.15), end: l(5) },
          { v: 'C', a: 'E', b: 'D', r: 150, color: OK, op: 0.5, start: l(4, 0.7), end: l(5) },
        ]} />
      {blk(0, 'D', '64°', l(0, 0.1), TXT`= \angle A`, l(0, 0.55))}
      {blk(1, 'E', '116°', l(1, 0.05), TXT`180^\circ - 64^\circ = 116^\circ`, l(1, 0.4))}
      {blk(2, 'C', '58°', l(3, 0.05), TXT`116^\circ \div 2 = 58^\circ`, l(3, 0.5))}
      {blk(3, 'A', '26°', l(5, 0.05), TXT`90^\circ - 64^\circ = 26^\circ`, l(5, 0.55))}
    </>
  );
};

// ---- variant ----
const VF: FigP = { pts: VP, ox: 0, oy: -40, note: NOW, eR: { arc: 55, x: 98, q: 98, size: 50 }, cR: [40, 54], pR: [230, 250] };
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig {...VF} aLab="84°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} arcB={NOW} arcC={NOW} qE={l(1, 0.3)} />
      <Card x={1000} y={170} w={860} start={l(0, 0.1)} color={VIO}>Same picture, but <span style={{ color: VIO }}>∠A = 84°</span>.</Card>
      <Label x={1000} y={380} start={l(1, 0.1)} size={56} w={860}>What is ∠BEC this time?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...VF} aLab="84°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} arcB={NOW} arcC={NOW} qE={NOW} />
    <Label x={1000} y={160} start={0} size={56} w={860}>Same picture, ∠A = 84°. What is ∠BEC?</Label>
    <Countdown scene={scene} seconds={5} x={1420} y={650} tick={TICK} />
  </>
);
const VAns: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const p2 = l(4);
  return (
    <>
      <Fig {...VF} aLab="84°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} arcB={NOW} arcC={NOW} xText="x" xStart={NOW} pB={NOW} />
      <Eq x={1000} y={130} start={l(0, 0.4)} end={p2} tex={TXT`\angle ECD = x + p`} />
      <Eq x={1000} y={220} start={l(1, 0.3)} end={p2} tex={TXT`\angle ACD = 84^\circ + 2p`} />
      <Eq x={1000} y={310} start={l(1, 0.7)} end={p2} tex={TXT`\angle ECD = \text{half of } 84^\circ + p`} />
      <Eq x={1000} y={420} start={l(2, 0.35)} end={p2} tex={TXT`x = \text{half of } 84^\circ`} />
      <Badge x={1730} y={480} value="42°" start={lineEnd(scene, 3)} />
      <Eq x={1000} y={150} start={l(4, 0.15)} tex={TXT`\angle B = 40^\circ`} />
      <Eq x={1000} y={245} start={l(4, 0.45)} tex={TXT`\text{outside} = 84^\circ + 40^\circ = 124^\circ`} />
      <Eq x={1000} y={340} start={l(4, 0.8)} tex={TXT`\text{half} = 62^\circ`} />
      <Eq x={1000} y={435} start={l(5, 0.45)} tex={TXT`62^\circ - 20^\circ = 42^\circ`} color={OK} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig pts={MP} {...SOL} aLab="64°" bisB={NOW} bisC={NOW} dot={NOW} letters={NOW} note={NOW} arcB={NOW} arcC={NOW}
        tints={[
          { ks: ['A', 'B', 'C'], color: OK, op: 0.16, start: l(0, 0.1), end: l(0, 0.55) },
          { ks: ['B', 'C', 'E'], color: BLU, op: 0.22, start: l(0, 0.5), end: l(1) },
        ]} />
      <Card x={1180} y={170} w={680} start={l(0, 0.1)} end={l(1)} color={VIO}>Use the outside angle <span style={{ color: VIO }}>twice</span>: small triangle, then big one.</Card>
      <Card x={1180} y={170} w={680} start={l(1, 0.1)} color={OK}>
        <div style={{ color: OK, fontSize: 64, fontWeight: 900 }}>∠E = half of ∠A</div>
        <div style={{ fontSize: 42, fontWeight: 700, marginTop: 8 }}>inside bisector at B, outside bisector at C</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Draw one and test it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tool': Tool,
  'sol1-small': Small,
  'sol1-big': Big,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure with 64° at A and "?" at B, C and E. No p, no 32, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two Secret', <span key="u" style={{ color: RED }}>Corners?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-105px, -85px) scale(0.66)', transformOrigin: '0 0' }}>
        <Fig pts={MP} tk={1.6} sw={1.4} base={-20} cd={-20} bisB={-20} bisC={-20} dot={-20} letters={-20} aLab="64°" aStart={-20} qB={-20} qC={-20} qE={-20} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
