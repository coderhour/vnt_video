import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-halving-lines-meet-outside';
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

const WS = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i (words.json; "sixty-eight" is one word). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const ln = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + Math.min(s.lines[i].frames - 4, ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const fade = (f: number, s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 8, 8));

type Part = { t: string; s?: number; c?: string; k?: number }; // KaTeX, start, colour, frame of the strike
/** `move` = [new y, frame]. One KaTeX row; each part appears when it is said, and equal parts can be crossed out. `right` aligns the row's end instead of its start. */
const Row: React.FC<{ x?: number; right?: number; y: number; parts: Part[]; start?: number; end?: number; size?: number; move?: [number, number] }> = ({ x, right, y, move, parts, start = parts[0].s ?? 0, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, right, top: move ? y + (move[0] - y) * ease(f, move[1], 16) : y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 16, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, p.s ?? start, 10), transform: `translateY(${(1 - ease(f, p.s ?? start, 12)) * 14}px)` }}>
          <Tex tex={p.t} size={size} color={p.c ?? C.ink} />
          {p.k !== undefined && <span style={{ position: 'absolute', left: '50%', marginLeft: -36, top: '50%', width: 72, height: 6, borderRadius: 3, background: RED, transform: `rotate(-50deg) scaleX(${ease(f, p.k, 12)})` }} />}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; strike?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 50, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      <span style={{ position: 'absolute', left: 18, right: 18, top: '50%', height: 5, marginTop: -2, borderRadius: 4, background: '#7d1414', transform: `scaleX(${ease(f, strike, 14)})`, transformOrigin: '0 50%' }} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: 800, color, opacity: fade(f, start, end) }}>{children}</div>;
};

const Card: React.FC<{ y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ y, start, end = INF, color = C.line, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: RW, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '18px 32px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>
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
      <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
    </>
  );
};

// right-hand column
const RX = 1080;
const RW = 790;
const nb = (t: string) => <span style={{ whiteSpace: 'nowrap' }}>{t}</span>;

const CHOICES = ['22', '34', '56', '68', '112'];
const ChoiceRow: React.FC<{ y: number; size: number; active?: number[]; start?: number }> = ({ y, size, active, start = NOW }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: RW, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const on = active && f >= active[i] && f < (active[i + 1] ?? active[i] + 40);
        return (
          <div key={i} style={{ background: on ? C.violetSoft : '#fff', border: `4px solid ${on ? VIO : C.line}`, borderRadius: 18, padding: '6px 12px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the triangle figure (OFF scale on purpose, coordinates from verify.py) ----------
type K = 'A' | 'B' | 'C' | 'F' | 'E' | 'G';
type V = [number, number];
type Pts = Record<K, V>;
const MP: Pts = { A: [449, 322], B: [140, 780], C: [580, 780], F: [840, 780], E: [874, 390], G: [522, 577] };
const VP: Pts = { A: [431, 499], B: [140, 780], C: [580, 780], F: [840, 780], E: [721, 545], G: [0, 0] }; // G is never drawn here

const dirOf = (p: V, q: V) => Math.atan2(q[1] - p[1], q[0] - p[0]);
const norm = (d: number) => { while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; };
const pol = (c: V, a: number, r: number): V => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const arcD = (c: V, a: number, b: number, r: number) => {
  const p1 = pol(c, a, r), p2 = pol(c, b, r);
  return `M${p1[0]},${p1[1]} A${r},${r} 0 0 ${norm(b - a) > 0 ? 1 : 0} ${p2[0]},${p2[1]}`;
};
/** Equal mark on one half: from side `a`, stopping 14 px short of the halving line `m`, so two halves never join into one arc. */
const halfD = (c: V, a: number, m: number, r: number) => arcD(c, a, m - (Math.sign(norm(m - a)) * 14) / r, r);
const sectorD = (c: V, a: number, b: number, r: number) => `${arcD(c, a, b, r).replace('M', `M${c[0]},${c[1]} L`)} Z`;
const midDir = (a: number, b: number) => a + norm(b - a) / 2;

type Wedge = { v: K; a: K | number; b: K | number; r: number; color: string; op?: number; start: number; end?: number };
type Tint = { ks: K[]; color: string; op?: number; start: number; end?: number };
type FigP = {
  pts?: Pts; k?: number; ox?: number; oy?: number; tk?: number; sw?: number;
  cf?: number; bisB?: number; bisC?: number; dot?: number; arcB?: number; arcC?: number; // frames where each piece appears
  aText?: string; aStart?: number; aSwap?: [string, number]; aR?: number;
  xText?: string; xStart?: number; xColor?: string; eR?: { arc: number; x: number; size: number };
  qB?: number; qC?: number; qEnd?: number; pB?: number; pEnd?: number; pR?: number; twoP?: number; gAt?: number; pxC?: number; cR?: number[];
  note?: boolean; notePulse?: number; wedges?: Wedge[]; tints?: Tint[]; hlC?: [number, number]; dashC?: [number, number];
};

const Fig: React.FC<FigP> = ({
  pts = MP, k = 1.15, ox = -40, oy = -147, tk = 1, sw = 1,
  cf = NOW, bisB = NOW, bisC = NOW, dot = NOW, arcB = NOW, arcC = NOW,
  aText, aStart = NOW, aSwap, aR = 128, xText, xStart = NOW, xColor = OK, eR = { arc: 115, x: 172, size: 68 },
  qB = INF, qC = INF, qEnd = INF, pB = INF, pEnd = INF, pR = 155, twoP = INF, gAt = INF, pxC = INF, cR = [58, 74],
  note = true, notePulse = INF, wedges = [], tints = [], hlC, dashC,
}) => {
  const f = useCurrentFrame();
  const P = (key: K): V => [ox + k * pts[key][0], oy + k * pts[key][1]];
  const A = P('A'), B = P('B'), Cc = P('C'), F = P('F'), E = P('E'), G = P('G');
  const dir = (key: K | number, v: V) => (typeof key === 'number' ? key : dirOf(v, P(key)));
  const show = (s: number, e = INF) => f >= s && f < e;
  const seg = (a: V, b: V, start: number, color: string, w: number) => {
    const d = ease(f, start, 18);
    return d > 0 && <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * d} y2={a[1] + (b[1] - a[1]) * d} stroke={color} strokeWidth={w * sw} strokeLinecap="round" />;
  };
  const aA = [dirOf(A, B), dirOf(A, Cc)];
  const aB = dirOf(B, A), mB = dirOf(B, E), cB = dirOf(B, Cc);
  const aC = dirOf(Cc, A), mC = dirOf(Cc, E), fC = dirOf(Cc, F), bC = dirOf(Cc, B);
  const eB = dirOf(E, B), eC = dirOf(E, Cc);
  const txt = (p: V, t: string, size: number, color: string, start = NOW, end = INF) =>
    show(start, end) && (
      <text x={p[0]} y={p[1]} fontSize={size * tk} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={fade(f, start, end)} style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 8 * sw }}>{t}</text>
    );
  const ask = (p: V, start: number) => show(start, qEnd) && (
    <g opacity={fade(f, start, qEnd)}>
      <circle cx={p[0]} cy={p[1]} r={36} fill="#fff" stroke={AMB} strokeWidth={6} />
      <text x={p[0]} y={p[1] + 2} fontSize={54} fontWeight={900} fill={AMB} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );
  const np = 1 + 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - notePulse) / 26)));
  const arcs = (start: number, ds: string[]) => show(start) && <g stroke={VIO} strokeWidth={6 * sw} fill="none" opacity={ease(f, start, 12)}>{ds.map((d) => <path key={d} d={d} />)}</g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {tints.map((t, i) => show(t.start, t.end) && (
          <polygon key={i} points={t.ks.map((q) => P(q).join(',')).join(' ')} fill={t.color} opacity={(t.op ?? 0.2) * fade(f, t.start, t.end ?? INF)} />
        ))}
        {wedges.map((w, i) => {
          const v = P(w.v);
          return show(w.start, w.end) && <path key={i} d={sectorD(v, dir(w.a, v), dir(w.b, v), w.r * k)} fill={w.color} opacity={(w.op ?? 0.45) * fade(f, w.start, w.end ?? INF)} />;
        })}
        {seg(Cc, F, cf, '#9aa3b5', 5)}
        <path d={`M${A} L${B} L${Cc} Z`} fill="none" stroke={EDGE} strokeWidth={8 * sw} strokeLinejoin="round" />
        {seg(B, E, bisB, VIO, 8)}
        {seg(Cc, E, bisC, VIO, 8)}
        {hlC && show(...hlC) && <line x1={Cc[0]} y1={Cc[1]} x2={E[0]} y2={E[1]} stroke={OK} strokeWidth={14 * sw} strokeLinecap="round" opacity={fade(f, ...hlC)} />}
        {dashC && show(...dashC) && (() => {
          const q = pol(Cc, midDir(aC, bC), 300 * k);
          return <line x1={Cc[0]} y1={Cc[1]} x2={q[0]} y2={q[1]} stroke={RED} strokeWidth={8 * sw} strokeDasharray="16 12" strokeLinecap="round" opacity={fade(f, ...dashC)} />;
        })()}
        {arcs(arcB, [halfD(B, aB, mB, 92 * k), halfD(B, cB, mB, 92 * k)])}
        {arcs(arcC, cR.flatMap((r) => [halfD(Cc, aC, mC, r * k), halfD(Cc, fC, mC, r * k)]))}
        {arcs(twoP, [arcD(B, aB, cB, 245 * k)])}
        {show(xStart) && xText && <path d={arcD(E, eB, eC, eR.arc * k)} stroke={xColor} strokeWidth={7 * sw} fill="none" opacity={ease(f, xStart, 12)} />}
        {show(aStart) && aText && <path d={arcD(A, aA[0], aA[1], 52 * k)} stroke={C.ink} strokeWidth={6 * sw} fill="none" opacity={ease(f, aStart, 12)} />}
        {show(dot) && <circle cx={E[0]} cy={E[1]} r={13 * sw} fill={VIO} opacity={ease(f, dot, 8)} />}
        {show(gAt) && <circle cx={G[0]} cy={G[1]} r={12} fill={AMB} opacity={ease(f, gAt, 8)} />}
        {txt(pol(G, midDir(dirOf(G, A), dirOf(G, E)), 50 * k), 'G', 54, C.ink, gAt)}
        {txt(pol(B, midDir(aB, mB), pR * k), 'p', 58, VIO, pB, pEnd)}
        {txt(pol(B, midDir(mB, cB), pR * k), 'p', 58, VIO, pB, pEnd)}
        {txt(pol(B, mB - 0.2, 292 * k), '2p', 58, VIO, twoP)}
        {txt(pol(Cc, midDir(aC, mC), 150 * k), 'p + x', 50, VIO, pxC)}
        {txt(pol(Cc, midDir(mC, fC), 150 * k), 'p + x', 50, VIO, pxC)}
        {aText && txt(pol(A, midDir(aA[0], aA[1]), aR * k), aText, 50, C.ink, aStart, aSwap?.[1])}
        {aSwap && txt(pol(A, midDir(aA[0], aA[1]), aR * k), aSwap[0], 50, OK, aSwap[1] - 8)}
        {xText && txt(pol(E, midDir(eB, eC), eR.x * k), xText, eR.size, xColor, xStart)}
        {ask(pol(B, mB, 150 * k), qB)}
        {ask(pol(Cc, midDir(aC, bC), 110 * k), qC)}
        {txt([A[0], A[1] - 38 * k], 'A', 54, C.ink)}
        {txt([B[0] - 40 * k, B[1]], 'B', 54, C.ink)}
        {txt([Cc[0], Cc[1] + 42 * k], 'C', 54, C.ink)}
        {txt([F[0], F[1] + 42 * k], 'F', 54, C.ink, cf)}
        {txt([E[0] + 20 + 30 * k, E[1]], 'E', 54, C.ink, dot)}
      </svg>
      {note && <div style={{ position: 'absolute', left: 70, top: 122, fontSize: 48, fontWeight: 800, color: C.muted, fontStyle: 'italic', transform: `scale(${np})`, transformOrigin: '0 50%' }}>Not to scale</div>}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string) => wf(scene, 0, p);
  return <Fig k={1.3} ox={301} oy={-264} cf={INF} arcB={INF} arcC={INF} note={false} bisB={w('shoot')} bisC={w('shoot') + 8} dot={w('meet')} xText="?" xStart={w('guess')} />;
};

const Prompt: React.FC = () => (
  <div style={{ position: 'absolute', left: RX, top: 120, width: RW, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 32px', fontSize: 54, fontWeight: 700, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    In triangle ABC, {nb('∠A = 68°.')} Side BC is extended to F. The line that cuts {nb('∠ABC')} in half and the line that cuts {nb('∠ACF')} in half meet at E. What is the value of {nb('x?')}
  </div>
);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      <Fig cf={w(2, 'extended')} aText="68°" aStart={w(1, 'sixty-eight')} bisB={w(3, 'cuts')} bisC={w(3, 'cuts', 1)} dot={w(3, 'meet')} arcB={INF} arcC={INF} xText="x" xStart={w(4, 'x')}
        wedges={[
          { v: 'A', a: 'B', b: 'C', r: 52, color: AMB, op: 0.6, start: w(1, 'angle'), end: ln(scene, 2) },
          { v: 'C', a: 'A', b: 'F', r: 110, color: AMB, op: 0.45, start: w(2, 'outside'), end: ln(scene, 3) },
          { v: 'B', a: 'A', b: 'C', r: 110, color: AMB, op: 0.45, start: w(3, 'angle'), end: w(3, 'another') },
          { v: 'C', a: 'A', b: 'F', r: 110, color: AMB, op: 0.45, start: w(3, 'angle', 1), end: w(3, 'they') },
          { v: 'E', a: 'B', b: 'C', r: 115, color: OK, op: 0.35, start: w(4, 'x') },
        ]} />
      <div style={fadeUp(f, 4, 10)}><Prompt /></div>
      <ChoiceRow y={640} size={48} start={4} active={[w(5, 'twenty-two'), w(5, 'thirty-four'), w(5, 'fifty-six'), w(5, 'sixty-eight'), w(5, 'one')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      <Fig aText="68°" xText="x" qB={w(0, 'angle b')} qC={w(0, 'angle c')} qEnd={w(1, 'halves')} arcB={w(1, 'two at b')} arcC={w(1, 'two at c')} notePulse={w(1, "isn't")}
        wedges={[{ v: 'A', a: 'B', b: 'C', r: 52, color: AMB, op: 0.6, start: w(0, 'angle a'), end: ln(scene, 1) }]} />
      <Prompt />
      <ChoiceRow y={640} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig aText="68°" xText="x" />
    <Label x={RX} y={120} start={NOW} size={50} w={RW}>∠A = 68°. The purple lines cut ∠ABC and ∠ACF in half. {nb('What is x?')}</Label>
    <ChoiceRow y={330} size={48} />
    <Countdown scene={scene} seconds={5} x={1475} y={655} tick={TICK} label={<span />} />
  </>
);

// ---- Solution 1 ----
// The tool's triangle sits exactly on Fig's (k 1.15, ox -40, oy -147), so the change to the main figure shows no second triangle.
const at = (key: K): V => [-40 + 1.15 * MP[key][0], -147 + 1.15 * MP[key][1]];
const T1 = at('B'), T2 = at('C'), T3 = at('A'), TF = at('F');
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const alpha = dirOf(T1, T3); // negative (up)
  const o3 = dirOf(T2, T3);
  const s = ease(f, w(0, 'added'), 40);
  const cut = ln(scene, 3);
  const o = w(1, 'outside'), n = w(1, 'neighbor');
  const far = w(0, 'two far');
  const gc: V = [lerp(T1[0], T2[0], s), lerp(T1[1], T2[1], s)];
  const pc: V = [lerp(T3[0], T2[0], s), lerp(T3[1], T2[1], s)];
  const word = (t: string, c: string, start: number, box = false) => (
    <span style={{ color: c, opacity: ease(f, start, 8), borderRadius: 14, padding: '0 8px', margin: box ? '0 8px' : 0, outline: `5px solid rgba(245,159,10,${box ? ease(f, w(2, 'in both'), 10) : 0})` }}>{t}</span>
  );
  const row = (y: number, start: number, kids: React.ReactNode, size = 54) => f >= start && <div style={{ position: 'absolute', left: RX, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, fontSize: size, fontWeight: 900, opacity: ease(f, start, 8) }}>{kids}</div>;
  return (
    <>
      <div style={{ opacity: 1 - ease(f, cut + 4, 12) }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={sectorD(T2, 0, o3, 120)} fill={BLU} opacity={0.22 * ease(f, w(0, 'outside'), 10)} />
          <path d={sectorD(T2, Math.PI, o3, 80)} fill={AMB} opacity={0.7 * ease(f, n, 12)} />
          <path d={sectorD(gc, 0, alpha, 90)} fill={OK} opacity={0.8 * ease(f, far, 10)} />
          <path d={sectorD(pc, lerp(dirOf(T3, T2), o3, s), lerp(dirOf(T3, T1), alpha, s), 90)} fill={VIO} opacity={0.8 * ease(f, far, 10)} />
          <path d={`M${T1} L${T2} L${T3} Z`} fill="none" stroke={EDGE} strokeWidth={8} strokeLinejoin="round" />
          <line x1={T2[0]} y1={T2[1]} x2={TF[0]} y2={TF[1]} stroke="#9aa3b5" strokeWidth={5} strokeLinecap="round" />
          <path d={arcD(T2, 0, o3, 135)} stroke={BLU} strokeWidth={8} fill="none" opacity={ease(f, w(0, 'outside'), 10)} />
        </svg>
        <Label x={RX} y={135} start={w(0, 'tool')}>Tool: outside angles</Label>
        {f < ln(scene, 1) + 8 && (
          <div style={{ position: 'absolute', left: RX, top: 230, fontSize: 60, fontWeight: 900, lineHeight: 1.35, opacity: 1 - ease(f, ln(scene, 1), 8) }}>
            {word('outside angle', BLU, w(0, 'outside'))}<br />{word('= far angle', OK, far)}{word('+ far angle', VIO, far)}
          </div>
        )}
        {row(230, o, <>{word('outside', BLU, o)}+ {word('neighbor', AMB, n, true)}{word('= 180°', C.ink, w(1, 'one'))}</>)}
        {row(340, w(1, 'all'), <>{word('far', OK, 0)}+{word('far', VIO, 0)}+ {word('neighbor', AMB, 0, true)}= 180°</>)}
        {row(500, w(2, "what's"), <>{word('outside', BLU, 0)}={word('far', OK, 0)}+{word('far', VIO, 0)}</>, 68)}
      </div>
      <div style={{ opacity: ease(f, cut - 4, 12) }}>
        <Fig aText="68°" pB={w(3, 'p')} qB={cut} qEnd={w(3, 'p') + 8} />
        <Label x={RX} y={300} start={w(3, 'each')} size={60} color={VIO}>each half of ∠B <span style={{ opacity: ease(f, w(3, 'p'), 8) }}>= p</span></Label>
      </div>
    </>
  );
};

const Small: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      <Fig aText="68°" pB={NOW} xText="x"
        tints={[{ ks: ['B', 'C', 'E'], color: BLU, op: 0.2, start: w(0, 'triangle') }]}
        wedges={[
          { v: 'B', a: 'E', b: 'C', r: 100, color: VIO, op: 0.4, start: w(0, 'p') },
          { v: 'E', a: 'B', b: 'C', r: 115, color: OK, op: 0.4, start: w(0, 'x') },
          { v: 'C', a: 'E', b: 'F', r: 130, color: BLU, op: 0.4, start: w(1, 'angle e c f') },
        ]} />
      <Label x={RX} y={180} start={w(0, 'triangle')} size={54} color={BLU}>Small triangle BCE</Label>
      <Row x={RX} y={270} parts={[{ t: TXT`\text{far angles: }`, s: w(0, 'its') }, { t: 'p', c: VIO, s: w(0, 'p') }, { t: TXT`\text{and}`, s: w(0, 'and', 0) }, { t: 'x', c: OK, s: w(0, 'x') }]} />
      <Row x={RX} y={440} size={72} parts={[{ t: TXT`\angle ECF =`, s: w(1, 'angle e c f', 1) }, { t: 'p', c: VIO, s: w(1, 'p') }, { t: '+', s: w(1, 'plus') }, { t: 'x', c: OK, s: w(1, 'x') }]} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const cancel = w(3, 'so');
  const up = w(2, 'that');
  const r2 = w(2, 'angle');
  return (
    <>
      <Fig aText="68°" pB={NOW} xText="x" twoP={w(0, 'two p')}
        tints={[{ ks: ['A', 'B', 'C'], color: OK, op: 0.16, start: w(0, 'big'), end: ln(scene, 2) }]}
        hlC={[w(2, 'line'), w(2, 'half', 1)]}
        wedges={[
          { v: 'A', a: 'B', b: 'C', r: 52, color: AMB, op: 0.6, start: w(0, 'sixty-eight'), end: ln(scene, 2) },
          { v: 'C', a: 'A', b: 'F', r: 130, color: AMB, op: 0.45, start: w(1, 'outside'), end: w(2, 'angle') },
          { v: 'C', a: 'E', b: 'F', r: 130, color: BLU, op: 0.4, start: w(2, 'angle') },
        ]} />
      <Row right={60} y={315} move={[115, up]} parts={[{ t: TXT`\angle ACF =`, s: w(1, 'angle') }, { t: TXT`68^\circ`, s: w(1, 'sixty-eight') }, { t: '+', s: w(1, 'plus') }, { t: '2p', c: VIO, s: w(1, 'two') }]} />
      <Row x={RX} y={440} size={72} start={NOW} end={up + 6} parts={[{ t: TXT`\angle ECF =`, s: NOW }, { t: 'p', c: VIO, s: NOW }, { t: '+', s: NOW }, { t: 'x', c: OK, s: NOW }]} />
      <Label x={RX} y={130} start={w(0, 'big')} end={up + 6} size={54} color={C.primary}>Big triangle ABC</Label>
      <Row x={RX} y={215} end={up + 6} parts={[{ t: TXT`\text{far angles: }`, s: w(0, 'its') }, { t: TXT`68^\circ`, s: w(0, 'sixty-eight') }, { t: TXT`\text{and}`, s: w(0, 'and') }, { t: '2p', c: VIO, s: w(0, 'two p') }]} />
      <Row right={60} y={225} parts={[{ t: TXT`\angle ECF =`, s: r2 }, { t: TXT`\dfrac{68^\circ}{2}`, s: w(2, 'half', 1) }, { t: '+', s: w(2, 'plus') }, { t: 'p', c: VIO, s: w(2, 'p'), k: cancel }]} />
      <Row right={60} y={410} parts={[{ t: TXT`\angle ECF =`, s: ln(scene, 3) }, { t: 'x', c: OK, s: w(3, 'x') }, { t: '+', s: w(3, 'plus') }, { t: 'p', c: VIO, s: w(3, 'p'), k: cancel }]} />
      <Row x={RX + 20} y={580} size={72} parts={[{ t: 'x =', c: OK, s: w(3, 'exactly') }, { t: TXT`\dfrac{68^\circ}{2}`, s: w(3, 'half') }]} />
      <Chip x={1440} y={505} start={lineEnd(scene, 4)} color={OK} size={56}>Choice B</Chip>
      <Badge x={1565} y={715} value="34°" start={lineEnd(scene, 4)} />
    </>
  );
};

// ---- Solution 2: the bow tie ----
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const work = w(4, 'in triangle a b g');
  const last = ln(scene, 7);
  const away = w(6, 'take');
  return (
    <>
      <Fig aText="68°" pB={NOW} xText="x" gAt={w(0, 'crossing')} pxC={w(5, 'p')}
        tints={[
          { ks: ['A', 'B', 'G'], color: C.primary, op: 0.24, start: w(1, 'triangle a') },
          { ks: ['E', 'C', 'G'], color: VIO, op: 0.2, start: w(1, 'triangle e') },
        ]}
        wedges={[
          { v: 'G', a: 'A', b: 'B', r: 48, color: AMB, op: 0.85, start: w(2, 'angles') },
          { v: 'G', a: 'E', b: 'C', r: 48, color: AMB, op: 0.85, start: w(2, 'angles') },
          { v: 'C', a: 'A', b: 'E', r: 130, color: BLU, op: 0.35, start: w(4, 'angle a c e') },
          { v: 'C', a: 'E', b: 'F', r: 130, color: BLU, op: 0.35, start: w(5, 'angle e c f') },
        ]} />
      <Card y={150} start={w(0, 'line')} end={work + 5} color={AMB}>BE crosses AC at <span style={{ color: AMB }}>G</span>.</Card>
      <Label x={RX} y={292} start={w(1, 'triangle a')} end={work + 5} size={56} color={C.primary}>triangle ABG</Label>
      <Label x={RX + 380} y={292} start={w(1, 'triangle e')} end={work + 5} size={56} color={VIO}>triangle ECG</Label>
      <Label x={RX} y={384} start={w(2, 'equal')} end={work + 5} size={56} color="#b87400">same angle at G</Label>
      <Label x={RX} y={476} start={w(3, 'one')} end={work + 5} size={56}>each adds to 180°</Label>
      <Card y={580} start={w(3, 'other')} end={work + 5} color={OK}>So the other two angles have the same sum.</Card>

      <Row x={RX} y={125} end={last} parts={[{ t: TXT`\triangle ABG:`, s: work, c: '#0a9c68' }, { t: TXT`68^\circ`, s: w(4, 'sixty-eight') }, { t: '+', s: w(4, 'plus') }, { t: 'p', c: VIO, s: w(4, 'p') }]} />
      <Row x={RX} y={220} end={last} parts={[{ t: TXT`\triangle ECG:`, s: w(4, 'triangle e'), c: VIO }, { t: 'x', c: OK, s: w(4, 'x') }, { t: '+', s: w(4, 'plus', 1) }, { t: TXT`\angle ACE`, c: BLU, s: w(4, 'angle') }]} />
      <Row x={RX} y={340} end={last} parts={[{ t: TXT`\angle ACE = \angle ECF`, c: BLU, s: w(5, 'matches') }, { t: '=', s: w(5, 'p') }, { t: 'p', c: VIO, s: w(5, 'p') }, { t: '+', s: w(5, 'plus') }, { t: 'x', c: OK, s: w(5, 'x') }]} />
      <Row x={RX} y={475} size={64} end={last} parts={[{ t: TXT`68^\circ`, s: w(6, 'sixty-eight') }, { t: '+', s: w(6, 'plus') }, { t: 'p', c: VIO, s: w(6, 'p'), k: away }, { t: '=', s: w(6, 'equals') }, { t: 'x', c: OK, s: w(6, 'x') }, { t: '+', s: w(6, 'plus', 1) }, { t: 'p', c: VIO, s: w(6, 'p', 1), k: away }, { t: '+', s: w(6, 'plus', 2) }, { t: 'x', c: OK, s: w(6, 'x', 1) }]} />
      <Row x={RX} y={580} size={64} end={last} parts={[{ t: '2x', c: OK, s: w(6, 'two x') }, { t: '=', s: w(6, 'is') }, { t: TXT`68^\circ`, s: w(6, 'sixty-eight', 1) }]} />
      <Row x={RX} y={685} size={72} parts={[{ t: 'x =', c: OK, s: w(6, 'x', 3) }, { t: TXT`34^\circ`, c: OK, s: w(6, 'thirty-four') }]} />
      <Card y={170} start={last - 8} color={VIO}>
        Two lines cross?<br />Look for a <span style={{ color: VIO }}>bow tie</span>.
        <svg width={420} height={220} viewBox="-210 -110 420 220" style={{ display: 'block', margin: '14px auto 4px' }}>
          <path d="M0,0 L-180,-90 L-180,90 Z" fill={C.primary} opacity={0.45} /><path d="M0,0 L180,-90 L180,90 Z" fill={VIO} opacity={0.45} />
          <path d="M-180,-90 L180,90 M-180,90 L180,-90 M-180,-90 V90 M180,-90 V90" stroke={EDGE} strokeWidth={8} strokeLinecap="round" />
        </svg>
      </Card>
    </>
  );
};

// ---- traps ----
const TRAP_Y = [120, 295, 470, 645];
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L = [0, 1, 2, 3, 4].map((i) => ln(scene, i));
  const d = w(0, 'choice');
  const inC = midDir(dirOf(MP.C, MP.A), dirOf(MP.C, MP.B));
  const chip = (n: number, t: string, start: number, strike: number) => <Chip x={RX} y={TRAP_Y[n]} start={start} strike={strike} color={RED}>{t}</Chip>;
  const RY = (n: number) => TRAP_Y[n] + 80;
  return (
    <>
      <Fig aText="68°" xText="x"
        hlC={[w(3, 'line'), L[4]]} dashC={[w(3, 'inside'), L[4]]}
        wedges={[
          { v: 'A', a: 'B', b: 'C', r: 52, color: RED, op: 0.5, start: d, end: L[1] + 8 },
          { v: 'E', a: 'B', b: 'C', r: 115, color: OK, op: 0.45, start: w(0, 'angle at e'), end: L[1] + 8 },
          { v: 'B', a: 'A', b: 'C', r: 110, color: RED, op: 0.35, start: L[1], end: L[2] + 8 },
          { v: 'C', a: 'A', b: 'B', r: 110, color: RED, op: 0.35, start: L[1], end: L[2] + 8 },
          { v: 'B', a: 'E', b: 'C', r: 110, color: RED, op: 0.5, start: L[2], end: L[4] + 8 },
          { v: 'C', a: 'B', b: inC, r: 110, color: RED, op: 0.5, start: L[2], end: L[4] + 8 },
          { v: 'C', a: 'A', b: 'F', r: 130, color: OK, op: 0.4, start: w(3, 'outside'), end: L[4] + 8 },
          { v: 'A', a: 'B', b: 'C', r: 52, color: RED, op: 0.5, start: L[4] },
        ]} />
      {chip(0, 'Choice D · 68', d, w(0, 'only'))}
      <Row x={RX} y={RY(0)} size={56} parts={[{ t: TXT`68^\circ = \angle A,`, s: w(0, 'is') }, { t: TXT`\text{but } x \text{ is half}`, s: w(0, 'half') }]} />
      {chip(1, 'Choice E · 112', L[1], w(1, 'angles'))}
      <Row x={RX} y={RY(1)} size={56} parts={[{ t: TXT`180^\circ - 68^\circ`, s: w(1, 'one', 1) }, { t: TXT`= \angle B + \angle C`, s: w(1, 'angles') }]} />
      {chip(2, 'Choice C · 56', L[2], w(3, 'but'))}
      <Row x={RX} y={RY(2)} size={56} parts={[{ t: TXT`112^\circ \div 2 = 56^\circ`, s: w(2, 'cut') }, { t: TXT`\text{(inside)}`, c: RED, s: w(3, 'inside') }]} />
      {chip(3, 'Choice A · 22', L[4], w(4, 'no'))}
      <Row x={RX} y={RY(3)} size={56} parts={[{ t: TXT`90^\circ - 68^\circ = 22^\circ`, s: w(4, 'took') }, { t: TXT`\text{no } 90^\circ !`, c: RED, s: w(4, 'no') }]} />
    </>
  );
};

// ---- variant: angle E is known, angle A is not ----
const VF: FigP = { pts: VP, k: 1.3, ox: -62, oy: -274, cR: [40, 54], pR: 185, aText: '?', aR: 88, eR: { arc: 62, x: 122, size: 50 } };
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      <Fig {...VF} aStart={w(1, 'angle')} xText="27°" xStart={w(0, 'twenty-seven')} />
      <Card y={170} start={NOW} color={VIO}>The purple lines cut {nb('∠ABC')} and {nb('∠ACF')} in half again.</Card>
      <Row x={RX} y={400} size={76} parts={[{ t: TXT`\angle E =`, s: w(0, 'angle') }, { t: TXT`27^\circ`, c: OK, s: w(0, 'twenty-seven') }]} />
      <Row x={RX} y={520} size={76} parts={[{ t: TXT`\angle A =\ ?`, s: w(1, 'how') }]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...VF} xText="27°" />
    <Label x={RX} y={130} start={NOW} size={52} w={RW}>The purple lines cut {nb('∠ABC')} and {nb('∠ACF')} in half. {nb('∠E = 27°.')} {nb('How big is ∠A?')}</Label>
    <Countdown scene={scene} seconds={5} x={1475} y={640} tick={TICK} />
  </>
);
const VAns: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const cancel = w(2, 'so');
  const done = lineEnd(scene, 3);
  return (
    <>
      <Fig {...VF} xText="27°" pB={w(0, 'p')} aSwap={['54°', done]}
        tints={[
          { ks: ['B', 'C', 'E'], color: BLU, op: 0.2, start: w(0, 'small'), end: ln(scene, 1) },
          { ks: ['A', 'B', 'C'], color: C.primary, op: 0.2, start: w(2, 'big'), end: ln(scene, 3) },
        ]}
        wedges={[
          { v: 'C', a: 'E', b: 'F', r: 90, color: BLU, op: 0.4, start: w(0, 'angle'), end: ln(scene, 1) + 8 },
          { v: 'C', a: 'A', b: 'F', r: 90, color: AMB, op: 0.45, start: ln(scene, 1), end: ln(scene, 3) },
        ]} />
      <Row x={RX} y={130} parts={[{ t: TXT`\angle ECF =`, s: w(0, 'angle') }, { t: 'p', c: VIO, s: w(0, 'p') }, { t: '+', s: w(0, 'plus') }, { t: TXT`27^\circ`, c: OK, s: w(0, 'twenty-seven') }]} />
      <Row x={RX} y={240} parts={[{ t: TXT`\angle ACF =`, s: w(1, 'angle') }, { t: '2p', c: VIO, s: w(1, 'two p'), k: cancel }, { t: '+', s: w(1, 'plus') }, { t: TXT`2 \times 27^\circ`, c: OK, s: w(1, 'two', 1) }]} />
      <Row x={RX} y={335} parts={[{ t: TXT`\angle ACF =`, s: w(2, 'angle') }, { t: '2p', c: VIO, s: w(2, 'two p'), k: cancel }, { t: '+', s: w(2, 'plus') }, { t: TXT`\angle A`, s: w(2, 'angle', 1) }]} />
      <Row x={RX} y={465} size={68} parts={[{ t: TXT`\angle A =`, s: w(2, 'angle', 2) }, { t: TXT`2 \times 27^\circ`, c: OK, s: w(2, 'two', 1) }]} />
      <Badge x={1735} y={680} value="54°" start={done} />
      <Row x={RX} y={650} parts={[{ t: TXT`54^\circ \div 2`, s: w(4, 'half') }, { t: TXT`= 27^\circ`, c: OK, s: w(4, 'twenty-seven') }, { t: TXT`\checkmark`, c: OK, s: w(4, 'yes') }]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const only = w(1, 'only');
  return (
    <>
      <Fig aText="68°" pB={NOW} pEnd={w(1, 'drops') + 14} xText="x"
        tints={[
          { ks: ['B', 'C', 'E'], color: BLU, op: 0.24, start: w(0, 'small'), end: w(0, 'big', 1) + 8 },
          { ks: ['A', 'B', 'C'], color: C.primary, op: 0.24, start: w(0, 'big', 1), end: ln(scene, 1) },
        ]}
        wedges={[{ v: 'A', a: 'B', b: 'C', r: 52, color: AMB, op: 0.7, start: only }]} />
      <Card y={150} start={NOW} color={VIO}>
        Outside angle rule, twice:<br />
        <span style={{ color: BLU }}>small triangle BCE</span><br /><span style={{ color: C.primary }}>big triangle ABC</span>
      </Card>
      <Card y={450} start={w(1, 'unknown')} color={OK}><span style={{ color: VIO }}>p</span> drops out.<br />Only ∠A is left.</Card>
      <SignOff start={w(2, 'catch') - 6} text="Catch you next time!" />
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

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure with 68° at A and "?" at E. No G, no p, no 34, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Wide', <span key="u" style={{ color: RED }}>at E?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig k={0.76} ox={-60} oy={-125} sw={1.2} note={false} aText="68°" aR={150} arcB={INF} arcC={INF} xText="?" xColor={RED} eR={{ arc: 120, x: 255, size: 76 }} />
    </div>
  </ThumbFrame>
);
