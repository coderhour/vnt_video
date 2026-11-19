import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-18-circles-in-semicircle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GRAY = '#d9d9d9';
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

/** Frame (scene-relative) of the nth occurrence of `word` in line i, from the WAV word timing; falls back to fraction `fb` of the line. */
const W = (scene: Scene, i: number, word: string, nth = 0, fb = 0.5): number => {
  const list = ((WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:${i}`] ?? []).filter((w) => w[0] === word.toLowerCase());
  const hit = list[nth];
  return hit ? scene.lines[i].from + hit[1] : at(scene, i, fb);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const endOf = (scene: Scene, i: number): number => {
  const list = (WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:${i}`] ?? [];
  const last = list[list.length - 1];
  return last ? scene.lines[i].from + last[1] + 16 : at(scene, i, 0.85);
};

// ---------------------------------------------------------------- geometry (math coords, y up; semicircle radius 8, O = origin)
type Geo = { u: number; ox: number; oy: number };
const G0: Geo = { u: 55, ox: 560, oy: 740 };
const mkS = (g: Geo) => ([x, y]: Pt): Pt => [g.ox + g.u * x, g.oy - g.u * y];
const S0 = mkS(G0);
const X = 4 * Math.SQRT2; // P = (X, 2)
const PTS = (S: (p: Pt) => Pt) => ({
  O: S([0, 0]), M: S([0, 4]), Top: S([0, 8]), A: S([-8, 0]), B: S([8, 0]),
  P: S([X, 2]), Pl: S([-X, 2]), F: S([X, 0]), Fl: S([-X, 0]), G: S([0, 2]),
  T: S([(X * 4) / 3, 8 / 3]), K: S([(X * 2) / 3, 8 / 3]), Tl: S([-(X * 4) / 3, 8 / 3]), Kl: S([-(X * 2) / 3, 8 / 3]),
});
const P0 = PTS(S0);

type CK = 'mid' | 'sR' | 'sL';
const CIRC: Record<CK, { c: Pt; r: number }> = { mid: { c: [0, 4], r: 4 }, sR: { c: [X, 2], r: 2 }, sL: { c: [-X, 2], r: 2 } };
type CS = { o?: number; glow?: number; gc?: string; fill?: string };
const circPath = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;

/** The bank figure: semicircle shaded gray, three white circles. */
const Fig: React.FC<{ g?: Geo; gray?: number; st?: Partial<Record<CK, CS>>; semi?: CS; grayGlow?: number }> = ({ g = G0, gray = 1, st = {}, semi = {}, grayGlow = 0 }) => {
  const S = mkS(g);
  const A = S([-8, 0]);
  const B = S([8, 0]);
  const R = 8 * g.u;
  const arc = `M ${A[0]} ${A[1]} A ${R} ${R} 0 0 1 ${B[0]} ${B[1]} Z`;
  const ids: CK[] = ['mid', 'sR', 'sL'];
  const pos = (id: CK) => { const [x, y] = S(CIRC[id].c); return { x, y, r: CIRC[id].r * g.u }; };
  const evenodd = [arc, ...ids.map((id) => { const p = pos(id); return circPath(p.x, p.y, p.r); })].join(' ');
  return (
    <g>
      <path d={arc} fill={GRAY} fillOpacity={gray} />
      {ids.map((id) => { const p = pos(id); return <circle key={id} cx={p.x} cy={p.y} r={p.r} fill={st[id]?.fill ?? '#fff'} />; })}
      {grayGlow > 0 && <path d={evenodd} fillRule="evenodd" fill={GRN} fillOpacity={0.4 * grayGlow} />}
      {(semi.glow ?? 0) > 0 && <path d={arc} fill="none" stroke={semi.gc ?? GRN} strokeWidth={16} opacity={semi.glow} strokeLinejoin="round" />}
      <path d={arc} fill="none" stroke={INK} strokeWidth={4} opacity={semi.o ?? 1} strokeLinejoin="round" />
      {ids.map((id) => {
        const p = pos(id);
        const s = st[id] ?? {};
        return (
          <g key={id}>
            {(s.glow ?? 0) > 0 && <circle cx={p.x} cy={p.y} r={p.r} fill="none" stroke={s.gc ?? GRN} strokeWidth={16} opacity={s.glow} />}
            <circle cx={p.x} cy={p.y} r={p.r} fill="none" stroke={INK} strokeWidth={4} opacity={s.o ?? 1} />
          </g>
        );
      })}
    </g>
  );
};

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------------------------------------------------------------- figure pieces (screen coords)
const Seg: React.FC<{ a: Pt; b: Pt; color: string; start?: number; w?: number; dash?: string; o?: number; end?: number; dur?: number }> = ({ a, b, color, start = 0, w = 8, dash, o = 1, end, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vis = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vis <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vis} />;
};

const Dot: React.FC<{ p: Pt; start: number; color?: string; r?: number; end?: number }> = ({ p, start, color = INK, r = 14, end }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  return s > 0.01 ? <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} /> : null;
};

/** Label with a white pill behind it so it reads over outlines. */
const Lbl: React.FC<{ p: Pt; text: string; start: number; end?: number; color?: string; size?: number; bg?: string; glow?: number }> = ({ p, text, start, end, color = INK, size = 52, bg = 'rgba(255,255,255,0.94)', glow = 0 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  return (
    <g opacity={o}>
      <rect x={p[0] - w / 2} y={p[1] - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill={bg} stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Right-angle square at p; (dx, dy) = screen directions of the two legs (e.g. -1,-1 = left and up). */
const RightAngle: React.FC<{ p: Pt; start: number; dx: number; dy: number; s?: number; end?: number }> = ({ p, start, dx, dy, s = 30, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  return <path d={`M ${p[0] + dx * s} ${p[1]} L ${p[0] + dx * s} ${p[1] + dy * s} L ${p[0]} ${p[1] + dy * s}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

const Tri: React.FC<{ pts: Pt[]; color: string; start: number; end?: number; a?: number }> = ({ pts, color, start, end, a = 0.17 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} />;
};

/** Dimension line under the diameter with its label. */
const Dim: React.FC<{ S: (p: Pt) => Pt; text: string; start?: number; size?: number; end?: number }> = ({ S, text, start = 0, size = 50, end }) => {
  const f = useCurrentFrame();
  const a = S([-8, -1.15]);
  const b = S([8, -1.15]);
  const c = S([0, -1.15]);
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 8));
  return (
    <>
      <g opacity={o} stroke="#9aa0ad" strokeWidth={3} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <line x1={a[0]} y1={a[1] - 14} x2={a[0]} y2={a[1] + 14} />
        <line x1={b[0]} y1={b[1] - 14} x2={b[0]} y2={b[1] + 14} />
      </g>
      <Lbl p={c} text={text} start={start} end={end} size={size} />
    </>
  );
};

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end, size = 50, color = C.ink, weight = 800, w = 820, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; boxColor?: string; edge?: string }> = ({
  x, y, start, end, tex, size = 56, color = C.ink, box, boxColor = '#fff', edge,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: boxColor, borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Rounded chip with text or maths. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, bg = '#fff', color = INK, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', background: bg, color, borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

/** Answer badge (pill) with the chime; confetti is drawn before it by the caller. */
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 10));
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, background: GRN, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', display: 'flex', alignItems: 'center', gap: 18 }}>
          {children}
        </div>
      )}
    </>
  );
};

const Burst: React.FC<{ x: number; y: number; start: number; seed: number }> = ({ x, y, start, seed }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 60) return null;
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const colors = [C.primary, C.violet, C.blue, C.amber, C.red];
  return (
    <Stage>
      {range(34).map((i) => {
        const ang = rand() * Math.PI * 2;
        const v = 5 + rand() * 9;
        const px = x + Math.cos(ang) * v * t;
        const py = y + Math.sin(ang) * v * t * 0.8 + 0.3 * t * t;
        return <rect key={i} x={px} y={py} width={16} height={9} rx={3} fill={colors[i % colors.length]} opacity={1 - t / 60} transform={`rotate(${t * 9 + i * 40} ${px} ${py})`} />;
      })}
    </Stage>
  );
};

const CHOICES = ['8\\pi', '12\\pi', '14\\pi', '16\\pi', '40\\pi'];
const ChoiceChips: React.FC<{ x: number; y: number; w: number; start: number; size?: number; pulse?: number }> = ({ x, y, w, start, size = 44, pulse = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: C.card, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.07)${pulse > 0 ? `, 0 0 0 ${5 * pulse}px ${C.primarySoft}` : ''}`, display: 'flex', alignItems: 'center' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

const Q_SENT = [
  'A semicircle has diameter 16. Inside it are three circles.',
  'The middle circle touches the diameter at its center and touches the arc.',
  'Two equal small circles each touch the diameter, the arc and the middle circle.',
  'What is the area of the shaded region?',
];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; hi?: number[] }> = ({ x, y, w, size, hi = [0, 0, 0, 0] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      {Q_SENT.map((t, i) => (
        <span key={i} style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${hi[i] * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>{t}</span>
      )).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, ' ', el] : [el]), [])}
    </div>
  );
};

/** Reveal-and-forget highlight: 1 while line i is the current one. */
const cur = (f: number, scene: Scene, i: number) => F(f, at(scene, i, 0.0), 8) * (1 - F(f, i + 1 < scene.lines.length ? at(scene, i + 1, 0) : scene.frames, 8));

// ---------------------------------------------------------------- overlay: both triangles on the figure
type Labels = { r: string; op: string; mg: string; mp: string };
const SYM: Labels = { r: 'r', op: '8 − r', mg: '4 − r', mp: '4 + r' };
const Overlay: React.FC<{ g?: Geo; start: number; labels?: Labels; labels2?: Labels; swapAt?: number; end?: number; names?: boolean; across?: boolean; amb?: number }> = ({ g = G0, start, labels = SYM, labels2, swapAt = 0, end, names = true, across = true, amb = 0 }) => {
  const S = mkS(g);
  const p = PTS(S);
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  const sw = labels2 ? F(f, swapAt, 10) : 0;
  const lab = (pt: Pt, a: string, b: string | undefined, color: string, key: string) => (
    <g key={key}>
      {a !== '' && <Lbl p={pt} text={a} start={start} end={labels2 ? swapAt : end} color={color} size={46} />}
      {labels2 && b && <Lbl p={pt} text={b} start={swapAt} end={end} color={color} size={46} />}
    </g>
  );
  void sw;
  if (o <= 0) return null;
  return (
    <>
      <Tri pts={[p.O, p.F, p.P]} color={VIO} start={start} end={end} />
      <Tri pts={[p.M, p.G, p.P]} color={GRN} start={start} end={end} />
      <g opacity={o}>
        <polyline points={[p.O, p.F, p.P, p.O].map((q) => q.join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={[p.M, p.G, p.P, p.M].map((q) => q.join(',')).join(' ')} fill="none" stroke={GRN_D} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
        {amb > 0 && (
          <>
            <line x1={p.O[0]} y1={p.O[1]} x2={p.F[0]} y2={p.F[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={amb} />
            <line x1={p.G[0]} y1={p.G[1]} x2={p.P[0]} y2={p.P[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={amb} />
          </>
        )}
        {[p.O, p.M, p.P].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={13} fill={INK} stroke="#fff" strokeWidth={3} />)}
      </g>
      <RightAngle p={p.F} start={start} dx={-1} dy={-1} s={g.u * 0.5} end={end} />
      <RightAngle p={p.G} start={start} dx={1} dy={-1} s={g.u * 0.5} end={end} />
      {names && (
        <>
          <Lbl p={S([-0.8, 0.55])} text="O" start={start} end={end} size={48} />
          <Lbl p={S([-0.85, 4])} text="M" start={start} end={end} size={48} />
          <Lbl p={S([X, 3.0])} text="P" start={start} end={end} size={48} />
        </>
      )}
      {lab(S([X + 0.75, 1]), labels.r, labels2?.r, GRN_D, 'r')}
      {lab(S([2.83, 1.0]), labels.op, labels2?.op, VIO, 'op')}
      {lab(S([-1.95, 3]), labels.mg, labels2?.mg, GRN_D, 'mg')}
      {lab(S([2.1, 4.5]), labels.mp, labels2?.mp, GRN_D, 'mp')}
      {across && (
        <>
          <Lbl p={S([1.15, 0])} text="?" start={start} end={end} color={VIO} size={48} glow={amb} />
          <Lbl p={S([1.15, 2])} text="?" start={start} end={end} color={GRN_D} size={48} glow={amb} />
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------- scenes
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const on = F(f, 14, 10);
  return (
    <>
      <Stage>
        <Fig st={{ mid: { glow: on * (0.3 + 0.7 * pulse) } }} semi={{ glow: on * (0.5 - 0.3 * pulse), gc: VIO }} />
      </Stage>
      <Tx x={1060} y={300} start={at(scene, 0, 0.1)} size={70} weight={900} w={800}>
        <span style={{ color: GRN_D }}>Middle circle</span> = half the <span style={{ color: VIO }}>semicircle</span>?!
      </Tx>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = (i: number) => F(f, at(scene, i, 0.1), 6) * (1 - F(f, at(scene, i, 0.92), 8));
  const hi = [0, 1, 2, 3].map((i) => cur(f, scene, i));
  const wob = 8 * Math.sin(f / 3);
  const touch = (pt: Pt, o: number, key: string) => (
    <g key={key} opacity={o}>
      <circle cx={pt[0]} cy={pt[1]} r={26 + wob} fill="none" stroke={GRN} strokeWidth={7} />
      <circle cx={pt[0]} cy={pt[1]} r={13} fill={GRN} />
    </g>
  );
  return (
    <>
      <Stage>
        <Fig />
        {[P0.O, P0.Top].map((q, i) => touch(q, fl(1), `a${i}`))}
        {[P0.F, P0.T, P0.K, P0.Fl, P0.Tl, P0.Kl].map((q, i) => touch(q, fl(2), `b${i}`))}
      </Stage>
      <QCard x={1040} y={130} w={840} size={42} hi={hi} />
      <ChoiceChips x={1040} y={610} w={840} start={0} pulse={cur(f, scene, 3)} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8) * (1 - F(f, a + 40, 10));
  return (
    <>
      <Stage>
        <Fig st={{ mid: { glow: g(at(scene, 0, 0.42)), gc: GRN }, sR: { glow: g(at(scene, 0, 0.5)), gc: GRN }, sL: { glow: g(at(scene, 0, 0.58)), gc: GRN } }} grayGlow={F(f, at(scene, 0, 0.12), 12) * (1 - F(f, at(scene, 0, 0.4), 12)) * 0.6} />
      </Stage>
      <Tx x={1040} y={220} start={at(scene, 0, 0.1)} size={60} weight={900} w={840}>
        <span style={{ background: GRAY, borderRadius: 12, padding: '0 14px' }}>shaded</span> =<br />semicircle − 3 circles
      </Tx>
      <Chip x={1040} y={470} start={at(scene, 0, 0.72)} size={54}>small radius = <span style={{ color: GRN_D }}>?</span></Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => {
  const g: Geo = { u: 34, ox: 330, oy: 650 };
  return (
    <>
      <Stage>
        <Fig g={g} />
      </Stage>
      <QCard x={60} y={120} w={1800} size={44} />
      <ChoiceChips x={660} y={400} w={640} start={0} size={42} />
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

// ---------------------------------------------------------------- the middle circle
export const Middle: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const S = S0;
  const p = P0;
  const left: Pt = S([-0.9, 4.0]);
  return (
    <>
      <Stage>
        <Fig st={{ mid: { glow: F(f, L(4, 0.55), 10) * (1 - F(f, L(4, 0.95), 10)) * 0.8 } }} />
        <Dim S={S} text="16" start={0} />
        {/* L0: radius O to the arc */}
        <Seg a={p.O} b={p.B} color={GRN_D} w={9} start={L(0, 0.55)} end={L(2, 0)} />
        <Lbl p={S([3, 0])} text="8" start={L(0, 0.7)} end={L(2, 0)} color={GRN_D} />
        {/* L1: O, dashed vertical */}
        <Seg a={p.O} b={p.Top} color="#8a91a0" w={5} dash="12 10" start={L(1, 0.5)} end={L(2, 0.0)} />
        <Dot p={p.O} start={L(1, 0.35)} />
        <Lbl p={S([-0.8, 0.55])} text="O" start={L(1, 0.35)} size={48} />
        {/* L2: the middle circle's diameter */}
        <Seg a={p.O} b={p.Top} color={GRN_D} w={9} start={L(2, 0.38)} />
        <Dot p={p.Top} start={L(2, 0.38)} />
        <Lbl p={S([0.9, 6.0])} text="8" start={L(2, 0.5)} color={GRN_D} end={L(3, 0)} />
        <Seg a={p.M} b={S([4, 4])} color={INK} w={7} start={L(2, 0.85)} end={L(3, 0.0)} />
        <Lbl p={S([2, 4.7])} text="4" start={L(2, 0.88)} end={L(3, 0.0)} />
        {/* L3: M */}
        <Dot p={p.M} start={L(3, 0.2)} />
        <Lbl p={left} text="M" start={L(3, 0.2)} size={48} />
        <Lbl p={S([0.9, 2.0])} text="4" start={L(3, 0.28)} color={GRN_D} />
      </Stage>
      <Eq x={1060} y={150} start={L(0, 0.35)} end={L(4, 0)} tex="16 \div 2 = 8" />
      <Eq x={1060} y={260} start={L(2, 0.8)} end={L(4, 0)} tex="8 \div 2 = 4" />
      <Eq x={1060} y={370} start={L(3, 0.5)} end={L(4, 0)} tex={`\\pi \\cdot 4^2 = ${cl(GRN_D, '16\\pi')}`} />
      <Eq x={1060} y={170} start={L(4, 0.22)} tex="\pi \cdot 8^2 = 64\pi" />
      <Eq x={1060} y={290} start={L(4, 0.45)} tex="\dfrac12 \times 64\pi = 32\pi" />
      <Chip x={1060} y={470} start={L(4, 0.82)} bg={C.card} size={52}>
        <Tex tex={`${cl(GRN_D, '16\\pi')} \\times 2 = 32\\pi`} size={52} /> <span style={{ color: C.green }}>exactly double</span>
      </Chip>
    </>
  );
};

// ---------------------------------------------------------------- solution 1: the two triangles
export const Centers: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const S = S0;
  const p = P0;
  const same = F(f, L(5, 0.35), 8) * (0.6 + 0.4 * Math.sin(f / 4));
  return (
    <>
      <Stage>
        <Fig st={{ sL: { o: 0.3 }, sR: { glow: F(f, L(0, 0.3), 10) * 0.55, gc: GRN } }} />
        <Dim S={S} text="16" start={0} />
        <Dot p={p.O} start={0} />
        <Dot p={p.M} start={0} />
        <Lbl p={S([-0.8, 0.55])} text="O" start={0} size={48} />
        <Lbl p={S([-0.85, 4])} text="M" start={0} size={48} />
        {/* L0: P and r */}
        <Dot p={p.P} start={L(0, 0.42)} />
        <Lbl p={S([X, 3.0])} text="P" start={L(0, 0.42)} size={48} />
        <Seg a={p.F} b={p.P} color={GRN_D} w={9} start={L(0, 0.55)} />
        <Dot p={p.F} start={L(0, 0.55)} r={11} />
        <Lbl p={S([X + 0.75, 1])} text="r" start={L(0, 0.7)} color={GRN_D} size={48} />
        {/* L1: O -> P -> T (inside touch) */}
        <Seg a={p.O} b={p.P} color={VIO} w={8} start={L(1, 0.2)} />
        <Seg a={p.P} b={p.T} color={VIO} w={6} dash="10 9" start={L(1, 0.35)} />
        <Dot p={p.T} start={L(1, 0.38)} color={VIO} r={12} />
        <Lbl p={S([2.83, 1.0])} text="8 − r" start={L(1, 0.62)} color={VIO} size={46} />
        <Lbl p={S([6.6, 2.33])} text="r" start={L(1, 0.5)} color={VIO} size={44} end={L(2, 0)} />
        {/* L2: M -> K -> P (outside touch) */}
        <Seg a={p.M} b={p.P} color={GRN_D} w={8} start={L(2, 0.12)} />
        <Dot p={p.K} start={L(2, 0.3)} color={GRN_D} r={12} />
        <Lbl p={S([1.89, 3.33])} text="4" start={L(2, 0.5)} color={GRN_D} size={44} end={L(5, 0.0)} />
        <Lbl p={S([4.71, 2.33])} text="r" start={L(2, 0.58)} color={GRN_D} size={44} end={L(5, 0.0)} />
        {/* L3: triangle one */}
        <Tri pts={[p.O, p.F, p.P]} color={VIO} start={L(3, 0.2)} />
        <Seg a={p.O} b={p.F} color={VIO} w={9} start={L(3, 0.22)} />
        <RightAngle p={p.F} start={L(3, 0.45)} dx={-1} dy={-1} s={26} />
        <Lbl p={S([1.15, 0])} text="?" start={L(3, 0.5)} color={VIO} size={48} glow={same} />
        {/* L4: triangle two */}
        <Tri pts={[p.M, p.G, p.P]} color={GRN} start={L(4, 0.45)} />
        <Seg a={p.M} b={p.G} color={GRN_D} w={9} start={L(4, 0.32)} />
        <Seg a={p.G} b={p.P} color={GRN_D} w={9} start={L(4, 0.46)} />
        <RightAngle p={p.G} start={L(4, 0.62)} dx={1} dy={-1} s={26} />
        <Lbl p={S([-1.95, 3])} text="4 − r" start={L(4, 0.55)} color={GRN_D} size={46} />
        <Lbl p={S([1.15, 2])} text="?" start={L(4, 0.72)} color={GRN_D} size={48} glow={same} />
        {/* L5: slanted M-P */}
        <Lbl p={S([2.1, 4.5])} text="4 + r" start={L(5, 0.05)} color={GRN_D} size={46} />
      </Stage>
      <Tx x={1060} y={150} start={L(1, 0.55)} size={50} weight={800}>inside touch:<br /><span style={{ color: VIO }}>big − small</span></Tx>
      <Tx x={1060} y={290} start={L(2, 0.55)} size={50} weight={800}>outside touch:<br /><span style={{ color: GRN_D }}>radius + radius</span></Tx>
      <Chip x={1060} y={440} start={L(3, 0.25)} bg={VIO} color="#fff" size={46}>triangle one</Chip>
      <Chip x={1060} y={535} start={L(4, 0.3)} bg={GRN_D} color="#fff" size={46}>triangle two</Chip>
      <Tx x={1060} y={640} start={L(4, 0.6)} size={44} weight={800}>M is 4 high, P is r high</Tx>
      <Chip x={1060} y={715} start={L(5, 0.4)} bg={AMB} color="#fff" size={46}>same across</Chip>
    </>
  );
};

// ---------------------------------------------------------------- guess and check
export const Guess: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const c1 = 1040;
  const c2 = 1470;
  const num: Labels = { r: '2', op: '6', mg: '2', mp: '6' };
  const dn = F(f, L(5, 0.12), 12);
  const r1End = L(3, 0.0);
  return (
    <>
      <Stage>
        <Fig st={{ sL: { o: 0.3 } }} />
        <Dim S={S0} text="16" start={0} />
      </Stage>
      <Stage>
        <Overlay start={0} labels={SYM} labels2={num} swapAt={L(4, 0.1)} />
      </Stage>
      <Eq x={1040} y={135} start={L(0, 0.3)} tex={`\\text{across}^2 = \\text{slanted}^2 - \\text{short side}^2`} size={46} />
      <Chip x={1040} y={215} start={L(0, 0.78)} bg={C.card} size={40}>guess and check</Chip>
      <Tx x={c1} y={290} start={L(1, 0.05)} size={44} weight={900} color={VIO} w={420}>triangle one</Tx>
      <Tx x={c2} y={290} start={L(1, 0.05)} size={44} weight={900} color={GRN_D} w={420}>triangle two</Tx>
      {/* r = 1 */}
      <Tx x={c1 - 8} y={345} start={L(1, 0.1)} end={r1End} size={50} weight={900}>r = 1</Tx>
      <Eq x={c1} y={415} start={L(1, 0.3)} end={r1End} tex="8 - 1 = 7" size={50} color={VIO} />
      <Eq x={c1} y={490} start={L(1, 0.72)} end={r1End} tex="7^2 - 1^2 = 48" size={50} color={VIO} />
      <Eq x={c2} y={415} start={L(2, 0.2)} end={r1End} tex="4 + 1 = 5" size={50} color={GRN_D} />
      <Eq x={c2} y={490} start={L(2, 0.32)} end={r1End} tex="4 - 1 = 3" size={50} color={GRN_D} />
      <Eq x={c2} y={565} start={L(2, 0.58)} end={r1End} tex="5^2 - 3^2 = 16" size={50} color={GRN_D} />
      <Stage>
        <g opacity={F(f, L(2, 0.82), 10) * (1 - F(f, r1End, 10))}>
          <XMark at={[1425, 520]} size={64} opacity={1} />
        </g>
      </Stage>
      {/* r = 2 */}
      <Tx x={c1 - 8} y={345} start={L(3, 0.05)} size={50} weight={900}>r = 2</Tx>
      <Eq x={c1} y={415} start={L(3, 0.3)} tex="8 - 2 = 6" size={50} color={VIO} />
      <Eq x={c1} y={490} start={L(3, 0.62)} tex="6^2 - 2^2 = 32" size={50} color={VIO} />
      <Eq x={c2} y={415} start={L(4, 0.1)} tex="4 + 2 = 6" size={50} color={GRN_D} />
      <Eq x={c2} y={490} start={L(4, 0.2)} tex="4 - 2 = 2" size={50} color={GRN_D} />
      <Eq x={c2} y={565} start={L(4, 0.38)} tex="6^2 - 2^2 = 32" size={50} color={GRN_D} />
      <Chip x={1355} y={574} start={L(4, 0.5)} bg={C.green} color="#fff" size={36}>✓</Chip>
      <Eq x={c1} y={660} start={L(4, 0.82)} tex="r = 2" size={64} color={C.green} box edge={C.green} end={L(5, 0)} />
      <Tx x={c1} y={660} start={L(5, 0.12)} size={44} weight={800} color={VIO} w={420}>
        <div style={{ opacity: dn }}>across shrinks ↓</div>
      </Tx>
      <Tx x={c2} y={660} start={L(5, 0.12)} size={44} weight={800} color={GRN_D} w={420}>
        <div style={{ opacity: dn }}>across grows ↑</div>
      </Tx>
      <Tx x={c1} y={735} start={L(5, 0.4)} size={44} weight={800} w={820}>only one r works</Tx>
    </>
  );
};

// ---------------------------------------------------------------- areas
export const Areas: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sm = F(f, L(0, 0.05), 10) * (1 - F(f, L(1, 0), 10));
  const pu = 0.5 + 0.5 * Math.sin(f / 4);
  const chime = endOf(scene, 1);
  return (
    <>
      <Burst x={1250} y={640} start={chime} seed={11} />
      <Stage>
        <Fig st={{ sR: { glow: sm * 0.8 }, sL: { glow: sm * 0.8 } }} grayGlow={F(f, L(1, 0.55), 10) * (0.25 + 0.35 * pu)} />
        <Dim S={S0} text="16" start={0} />
      </Stage>
      <Eq x={1060} y={150} start={L(0, 0.15)} tex="\pi \cdot 2^2 = 4\pi" />
      <Eq x={1060} y={270} start={W(scene, 0, 'two', 1, 0.62)} tex="\times 2 = 8\pi" />
      <Eq x={1060} y={430} start={L(1, 0.05)} tex={`32\\pi - 16\\pi - 8\\pi = ${cl(C.green, '8\\pi')}`} />
      <Badge x={1060} y={580} start={chime}><Tex tex="8\pi" size={76} color="#fff" /> · Choice A</Badge>
    </>
  );
};

// ---------------------------------------------------------------- solution 2: algebra
const TriMini: React.FC<{ a: Pt; b: Pt; c: Pt; color: string; start: number }> = ({ a, b, c, color, start }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <polygon points={[a, b, c].map((q) => q.join(',')).join(' ')} fill={color} fillOpacity={0.17} stroke={color} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};

export const Algebra: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const x = 1000;
  const e4 = L(4, 0.0);
  const strike = F(f, L(1, 0.4), 10);
  return (
    <>
      <Stage>
        {/* triangle one: across, up, slanted */}
        <TriMini a={[170, 340]} b={[560, 340]} c={[560, 200]} color={VIO} start={L(0, 0.05)} />
        <RightAngle p={[560, 340]} start={L(0, 0.2)} dx={-1} dy={-1} />
        <Lbl p={[365, 392]} text="?" start={L(0, 0.2)} color={VIO} size={46} />
        <Lbl p={[618, 270]} text="r" start={L(0, 0.2)} color={VIO} size={46} />
        <Lbl p={[330, 232]} text="8 − r" start={L(0, 0.1)} color={VIO} size={46} />
        {/* triangle two: down, across, slanted */}
        <TriMini a={[170, 520]} b={[170, 650]} c={[560, 650]} color={GRN_D} start={L(2, 0.05)} />
        <RightAngle p={[170, 650]} start={L(2, 0.2)} dx={1} dy={-1} />
        <Lbl p={[365, 702]} text="?" start={L(2, 0.2)} color={GRN_D} size={46} />
        <Lbl p={[108, 585]} text="4 − r" start={L(3, 0.1)} color={GRN_D} size={46} />
        <Lbl p={[420, 540]} text="4 + r" start={L(2, 0.1)} color={GRN_D} size={46} />
      </Stage>
      <Eq x={x} y={135} start={L(0, 0.4)} end={e4} tex={`(8 - r)^2 = 64 - 16r + r^2`} size={52} color={VIO} />
      <div style={{ position: 'absolute', left: x, top: 222, opacity: F(f, L(1, 0.12), 14) * (1 - F(f, e4, 10)) }}>
        <Tex tex={`64 - 16r ${strike > 0.5 ? '\\;\\cancel{+ r^2}\\;\\cancel{- r^2}' : '\\;+ r^2 \\;- r^2'}`} size={52} color={VIO} />
      </div>
      <Eq x={x} y={312} start={W(scene, 1, 'sixteen', 0, 0.78)} end={e4} tex={`\\text{across}^2 = 64 - 16r`} size={52} color={VIO} box edge={VIO} />
      <Eq x={x} y={440} start={L(2, 0.4)} end={e4} tex={`(4 + r)^2 = 16 + 8r + r^2`} size={52} color={GRN_D} />
      <Eq x={x} y={525} start={L(3, 0.15)} end={e4} tex={`(4 - r)^2 = 16 - 8r + r^2`} size={52} color={GRN_D} />
      <Eq x={x} y={610} start={W(scene, 3, 'sixteen', 2, 0.8)} end={e4} tex={`\\text{across}^2 = 16r`} size={52} color={GRN_D} box edge={GRN_D} />
      <Eq x={x} y={300} start={L(4, 0.1)} tex={`${cl(VIO, '64 - 16r')} = ${cl(GRN_D, '16r')}`} size={60} />
      <Eq x={x} y={410} start={W(scene, 4, 'sixty', 1, 0.5)} tex="64 = 32r" size={60} />
      <Eq x={x} y={520} start={W(scene, 4, 'two', 0, 0.82)} tex="r = 2" size={72} color={C.green} box edge={C.green} />
      <Chip x={x} y={700} start={L(5, 0.3)} bg={C.card} size={44}>works even if r isn't whole</Chip>
    </>
  );
};

// ---------------------------------------------------------------- traps
const GT: Geo = { u: 38, ox: 400, oy: 470 };
const ST = mkS(GT);
const PT_ = PTS(ST);

const TrapHead: React.FC<{ y: number; start: number; end?: number; letter: string; val: string }> = ({ y, start, end, letter, val }) => (
  <Chip x={820} y={y} start={start} end={end} bg={RED} color="#fff" size={54}>
    Choice {letter} <Tex tex={val} size={56} color="#fff" />
  </Chip>
);

export const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fl = (a: number, b: number) => F(f, a, 8) * (1 - F(f, b, 10)) * (0.55 + 0.45 * Math.sin(f / 3));
  const ghost = F(f, L(3, 0.5), 16);
  const A = ST([-8, 0]);
  const B = ST([8, 0]);
  const R = 8 * GT.u;
  const Dg = ST([X, 2]);
  return (
    <>
      <Stage>
        <Fig g={GT} st={{ sL: { glow: fl(L(0, 0.35), L(1, 0.0)) + fl(L(2, 0.45), L(3, 0)), gc: RED }, sR: { glow: fl(L(2, 0.45), L(3, 0)), gc: RED } }} />
        {ghost > 0 && <path d={`M ${A[0]} ${A[1]} A ${R} ${R} 0 0 0 ${B[0]} ${B[1]}`} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="14 12" opacity={ghost} />}
        <Seg a={ST([X - 2, 2])} b={ST([X + 2, 2])} color={RED} w={8} start={W(scene, 1, 'two', 0, 0.3)} end={L(2, 0)} />
        <Lbl p={Dg} text="2" start={W(scene, 1, 'two', 0, 0.3) + 4} end={L(2, 0)} color={RED} size={44} />
        <g opacity={F(f, L(0, 0.75), 10) * (1 - F(f, L(1, 0), 8))}><XMark at={[1780, 190]} size={60} opacity={1} /></g>
      </Stage>
      {/* B */}
      <TrapHead y={150} start={L(0, 0.05)} end={L(1, 0)} letter="B" val="12\pi" />
      <Eq x={820} y={270} start={W(scene, 0, 'thirty', 0, 0.45)} end={L(1, 0)} tex="32\pi - 16\pi - 4\pi = 12\pi" />
      {/* C */}
      <TrapHead y={150} start={L(1, 0.05)} end={L(2, 0)} letter="C" val="14\pi" />
      <Tx x={820} y={270} start={W(scene, 1, 'two', 0, 0.3)} end={L(2, 0)} size={52} weight={800}>2 used as the <span style={{ color: RED }}>diameter</span></Tx>
      <Tx x={820} y={360} start={W(scene, 1, 'one', 0, 0.55)} end={L(2, 0)} size={52} weight={800}>radius = 1</Tx>
      <Eq x={820} y={440} start={W(scene, 1, 'pi', 1, 0.7)} end={L(2, 0)} tex="\pi \cdot 1^2 = \pi" />
      <Eq x={820} y={540} start={W(scene, 1, 'thirty', 0, 0.8)} end={L(2, 0)} tex="32\pi - 16\pi - 2\pi = 14\pi" />
      {/* D */}
      <TrapHead y={150} start={L(2, 0.05)} end={L(3, 0)} letter="D" val="16\pi" />
      <Eq x={820} y={270} start={W(scene, 2, 'thirty', 0, 0.55)} end={L(3, 0)} tex="32\pi - 16\pi = 16\pi" />
      {/* E */}
      <TrapHead y={150} start={L(3, 0.05)} letter="E" val="40\pi" />
      <Tx x={820} y={270} start={W(scene, 3, 'whole', 0, 0.45)} size={52} weight={800}>the <span style={{ color: RED }}>WHOLE</span> circle</Tx>
      <Eq x={820} y={360} start={W(scene, 3, 'sixty', 0, 0.55)} tex="64\pi - 16\pi - 8\pi = 40\pi" />
      <Stage>
        {[[1, 0.92, 2], [2, 0.7, 3], [3, 0.75, 99]].map(([i, t, e], k) => (
          <g key={k} opacity={F(f, L(i, t), 10) * (e === 99 ? 1 : 1 - F(f, L(e, 0), 8))}><XMark at={[1780, 190]} size={60} opacity={1} /></g>
        ))}
      </Stage>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = F(f, at(scene, 0, 0.55), 8) * (1 - F(f, at(scene, 0, 0.8), 10));
  return (
    <>
      <Stage>
        <Fig grayGlow={pulse * 0.5} />
      </Stage>
      <Tx x={1060} y={250} start={at(scene, 0, 0.15)} size={74} weight={900} w={800}>Diameter <span style={{ color: VIO }}>24</span>.</Tx>
      <Tx x={1060} y={380} start={at(scene, 0, 0.55)} size={74} weight={900} w={800}>Shaded area = <span style={{ color: GRN_D }}>?</span></Tx>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const g: Geo = { u: 34, ox: 330, oy: 650 };
  return (
    <>
      <Stage>
        <Fig g={g} />
      </Stage>
      <Tx x={60} y={150} start={0} size={64} weight={900} w={1800}>Diameter <span style={{ color: VIO }}>24</span>. Shaded area = <span style={{ color: GRN_D }}>?</span></Tx>
      <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
    </>
  );
};

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const S = S0;
  const e3 = L(3, 0.0);
  const x = 1040;
  const chime = endOf(scene, 6);
  const v1: Labels = { r: 'r', op: '12 − r', mg: '6 − r', mp: '6 + r' };
  const v2: Labels = { r: '3', op: '9', mg: '3', mp: '9' };
  const amb = 0;
  return (
    <>
      <Burst x={1250} y={680} start={chime} seed={23} />
      <Stage>
        <Fig />
        <Dim S={S} text="24" start={0} />
        <Seg a={P0.O} b={P0.B} color={GRN_D} w={9} start={L(0, 0.3)} end={L(1, 0.0)} />
        <Lbl p={S([3, 0])} text="12" start={L(0, 0.45)} end={L(1, 0.0)} />
        <Seg a={P0.M} b={S([4, 4])} color={INK} w={7} start={L(0, 0.72)} end={L(1, 0.0)} />
        <Lbl p={S([2, 4.7])} text="6" start={L(0, 0.78)} end={L(1, 0.0)} />
        <Overlay start={L(1, 0.05)} end={e3} labels={v1} labels2={v2} swapAt={L(2, 0.3)} across={false} amb={amb} />
      </Stage>
      <Eq x={x} y={140} start={L(0, 0.3)} end={e3} tex="24 \div 2 = 12" />
      <Eq x={x} y={235} start={L(0, 0.72)} end={e3} tex="12 \div 2 = 6" />
      <Chip x={x} y={350} start={L(2, 0.05)} end={e3} bg={C.card} size={44}>everything grew by half</Chip>
      <Eq x={x} y={440} start={W(scene, 2, 'nine', 0, 0.55)} end={e3} tex="9^2 - 3^2 = 72" color={VIO} />
      <Eq x={x} y={535} start={W(scene, 2, 'nine', 0, 0.55) + 8} end={e3} tex="9^2 - 3^2 = 72" color={GRN_D} />
      <Eq x={x + 400} y={470} start={L(2, 0.82)} end={e3} tex="r = 3" size={60} color={C.green} box edge={C.green} />
      <Eq x={x} y={140} start={L(3, 0.25)} tex="\dfrac12 \times \pi \cdot 12^2 = 72\pi" end={L(7, 0)} />
      <Eq x={x} y={285} start={L(4, 0.2)} tex="\pi \cdot 6^2 = 36\pi" end={L(7, 0)} />
      <Eq x={x} y={385} start={L(5, 0.15)} tex="\pi \cdot 3^2 = 9\pi" end={L(7, 0)} />
      <Eq x={x} y={480} start={W(scene, 5, 'two', 1, 0.6)} tex="\times 2 = 18\pi" end={L(7, 0)} />
      <Eq x={x} y={580} start={L(6, 0.05)} tex={`72\\pi - 36\\pi - 18\\pi = ${cl(C.green, '18\\pi')}`} />
      <Badge x={x} y={690} start={chime}><Tex tex="18\pi" size={76} color="#fff" /></Badge>
      <Chip x={x} y={150} start={L(7, 0.25)} bg={C.card} size={44}><Tex tex="18\pi" size={46} /> = two small circles</Chip>
      <Chip x={x} y={260} start={W(scene, 7, 'eight', 0, 0.6)} bg={C.card} size={44}><Tex tex="8\pi" size={46} /> = two small circles</Chip>
    </>
  );
};

// ---------------------------------------------------------------- recap
const MiniCircle: React.FC<{ c: Pt; r: number; color: string; start: number }> = ({ c, r, color, start }) => {
  const f = useCurrentFrame();
  return <circle cx={c[0]} cy={c[1]} r={r} fill="#fff" stroke={color} strokeWidth={6} opacity={F(f, start, 12)} />;
};

export const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fadeFig = 1;
  return (
    <>
      <Stage>
        <g opacity={fadeFig}>
          <Fig gray={0.5} />
          <Overlay start={L(0, 0.25)} labels={{ r: '', op: '', mg: '', mp: '' }} names={false} across={false} />
        </g>
      </Stage>
      <Tx x={1060} y={170} start={L(0, 0.3)} size={56} weight={900} w={800}>Circles touch → join the <span style={{ color: VIO }}>centers</span> → <span style={{ color: GRN_D }}>right triangles</span></Tx>
      <SignOff start={L(1, 0.1)} text="Invent your own version!" />
    </>
  );
};

// ---------------------------------------------------------------- registration
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  middle: Middle,
  centers: Centers,
  guess: Guess,
  areas: Areas,
  algebra: Algebra,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bank figure, middle circle outlined green, no dimension bar. No r, no areas, no answer.
const GTh: Geo = { u: 50, ox: 0, oy: 0 };
export const Thumb: React.FC = () => {
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Half the</span>, <span key="b" style={{ fontSize: 76, color: VIO, whiteSpace: 'nowrap' }}>semicircle?!</span>]}>
      <svg viewBox="-420 -440 840 560" style={{ width: '100%', height: '100%' }}>
        <Fig g={GTh} st={{ mid: { glow: 0.55, gc: GRN } }} />
      </svg>
    </ThumbFrame>
  );
};
void (null as unknown as Scene);
