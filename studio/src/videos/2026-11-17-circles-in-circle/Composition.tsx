import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-circles-in-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const GRAY = '#d9d9d9';
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const win = (f: number, a: number, b?: number) => F(f, a, 10) * (b === undefined ? 1 : 1 - F(f, b, 8));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------------------------------------------------------------- geometry (math coords, y up; big radius 6)
type Geo = { u: number; ox: number; oy: number };
const G0: Geo = { u: 55, ox: 560, oy: 450 };
const mkS = (g: Geo) => ([x, y]: Pt): Pt => [g.ox + g.u * x, g.oy - g.u * y];
const S0 = mkS(G0);
const O = S0([0, 0]);
const M1 = S0([-3, 0]);
const M2 = S0([3, 0]);
const STp = S0([0, 4]);
const SBp = S0([0, -4]);
const Tp = S0([0, 6]);
const Pp = S0([1.2, 2.4]);
const Pq = S0([-1.2, 2.4]);

type CId = 'big' | 'mL' | 'mR' | 'sT' | 'sB';
const CIRC: Record<CId, { c: Pt; r: number }> = {
  big: { c: [0, 0], r: 6 },
  mL: { c: [-3, 0], r: 3 },
  mR: { c: [3, 0], r: 3 },
  sT: { c: [0, 4], r: 2 },
  sB: { c: [0, -4], r: 2 },
};
const INNER: CId[] = ['mL', 'mR', 'sT', 'sB'];
type CS = { o?: number; glow?: number; gc?: string; fill?: string };

const circPath = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;

/** The bank figure: big circle shaded gray, two middle and two small circles white. */
const Fig: React.FC<{ g?: Geo; gray?: number; st?: Partial<Record<CId, CS>>; grayGlow?: number }> = ({ g = G0, gray = 1, st = {}, grayGlow = 0 }) => {
  const S = mkS(g);
  const pos = (id: CId) => {
    const [x, y] = S(CIRC[id].c);
    return { x, y, r: CIRC[id].r * g.u };
  };
  const b = pos('big');
  const evenodd = [circPath(b.x, b.y, b.r), ...INNER.map((id) => { const p = pos(id); return circPath(p.x, p.y, p.r); })].join(' ');
  const ids: CId[] = ['big', ...INNER];
  return (
    <g>
      <circle cx={b.x} cy={b.y} r={b.r} fill={GRAY} fillOpacity={gray} />
      {INNER.map((id) => { const p = pos(id); return <circle key={id} cx={p.x} cy={p.y} r={p.r} fill={st[id]?.fill ?? '#fff'} />; })}
      {grayGlow > 0 && <path d={evenodd} fillRule="evenodd" fill={GRN} fillOpacity={0.4 * grayGlow} />}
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
const Seg: React.FC<{ a: Pt; b: Pt; color: string; start?: number; w?: number; dash?: string; o?: number; end?: number }> = ({ a, b, color, start = 0, w = 8, dash, o = 1, end }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 14);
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
const Lbl: React.FC<{ p: Pt; text: string; start: number; end?: number; color?: string; size?: number; bg?: string }> = ({ p, text, start, end, color = INK, size = 52, bg = 'rgba(255,255,255,0.92)' }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const w = text.length * size * 0.52 + 30;
  return (
    <g opacity={o}>
      <rect x={p[0] - w / 2} y={p[1] - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill={bg} />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const RightAngle: React.FC<{ p: Pt; start: number; s?: number; end?: number }> = ({ p, start, s = 28, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  return <path d={`M ${p[0] + s} ${p[1]} L ${p[0] + s} ${p[1] - s} L ${p[0]} ${p[1] - s}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end, size = 50, color = C.ink, weight = 800, w = 860, align = 'left', children,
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

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; boxColor?: string }> = ({
  x, y, start, end, tex, size = 56, color = C.ink, box, boxColor = '#fff',
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: boxColor, borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }) }}>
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
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', background: bg, color, borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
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
        <div style={{ position: 'absolute', left: x, top: y, background: GRN, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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

const CHOICES = ['8\\pi', '10\\pi', '12\\pi', '14\\pi', '18\\pi'];
const ChoiceChips: React.FC<{ x: number; y: number; w: number; start: number; size?: number; win?: number; winAt?: number }> = ({ x, y, w, start, size = 44, win: wi, winAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const w2 = wi === i ? F(f, winAt, 10) : 0;
        const dim = wi !== undefined && wi !== i ? F(f, winAt, 10) * 0.55 : 0;
        const on = wi === i && w2 > 0.5;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), opacity: F(f, start + i * 5, 10) * (1 - dim), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; starts: number[] }> = ({ x, y, w, size, starts }) => {
  const f = useCurrentFrame();
  const s = (i: number) => ({ opacity: F(f, starts[i], 12), transition: 'none' } as React.CSSProperties);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, starts[0] - 2) }}>
      <span style={s(0)}>A circle with radius 6 holds two circles with radius 3 along a diameter.</span>{' '}
      <span style={s(1)}>Two more equal circles each touch the big circle and both circles with radius 3.</span>{' '}
      <span style={s(2)}>What is the area of the gray region?</span>
    </div>
  );
};

/** Small pill tag in the figure. */
const Tag: React.FC<{ p: Pt; text: string; start: number; end?: number; bg?: string; color?: string; size?: number }> = ({ p, text, start, end, bg = '#fff', color = INK, size = 48 }) => (
  <Lbl p={p} text={text} start={start} end={end} bg={bg} color={color} size={size} />
);

// ---------------------------------------------------------------- scenes
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const on = F(f, 12, 10);
  return (
    <>
      <Stage>
        <Fig st={{ mR: { glow: on * (0.35 + 0.65 * pulse), gc: VIO } }} />
        <Lbl p={S0([3, 0])} text="radius 3" start={20} color={VIO} size={50} />
      </Stage>
      <Tx x={1000} y={300} start={at(scene, 0, 0.12)} size={62} weight={900} w={860}>
        Gray part or one radius-3 circle: which is <span style={{ color: GRN_D }}>bigger</span>?
      </Tx>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = F(f, at(scene, 0, 0.35), 10);
  const fl = F(f, at(scene, 1, 0.1), 6) * (1 - F(f, at(scene, 1, 0.9), 8));
  const six: Pt = S0([-5.196, -3]);
  return (
    <>
      <Stage>
        <Fig />
        <Seg a={S0([-6, 0])} b={S0([6, 0])} color="#999" w={3} dash="10 9" start={at(scene, 0, 0.15)} />
        <Seg a={O} b={six} color={INK} w={6} start={at(scene, 0, 0.3)} />
        <Seg a={M2} b={S0([6, 0])} color={INK} w={6} start={at(scene, 0, 0.55)} />
        <Lbl p={S0([-2.9, -2.1])} text="6" start={at(scene, 0, 0.4)} />
        <Lbl p={S0([4.5, 0.65])} text="3" start={at(scene, 0, 0.62)} />
        {[Tp, Pp, Pq].map((p, i) => (
          <g key={i} opacity={fl}>
            <circle cx={p[0]} cy={p[1]} r={34 + 8 * Math.sin(f / 3)} fill="none" stroke={GRN} strokeWidth={7} />
            <circle cx={p[0]} cy={p[1]} r={13} fill={GRN} />
          </g>
        ))}
      </Stage>
      <div style={{ opacity: lab * 0 }} />
      <QCard x={1000} y={130} w={880} size={46} starts={[at(scene, 0, 0.05), at(scene, 0, 0.05), at(scene, 0, 0.05)]} />
      <ChoiceChips x={1000} y={640} w={880} start={at(scene, 0, 0.3)} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const a = at(scene, 0, 0.3);
  const bigP: Pt = [160, 215];
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig />
        <Lbl p={M1} text="middle" start={at(scene, 0, 0.38)} size={48} />
        <Lbl p={M2} text="middle" start={at(scene, 0, 0.52)} size={48} />
        <Lbl p={STp} text="small" start={at(scene, 0, 0.64)} size={48} />
        <Lbl p={SBp} text="small" start={at(scene, 0, 0.72)} size={48} />
        <Seg a={[225, 240]} b={S0([-5.0, 3.1])} color={INK} w={4} start={a} />
        <Lbl p={bigP} text="big" start={a} size={52} />
      </Stage>
      <div style={{ opacity: F(f, 0, 1) * 0 }} />
      <Chip x={1000} y={170} start={at(scene, 1, 0.1)}>big radius 6 <span style={{ color: C.green }}>✓</span></Chip>
      <Chip x={1000} y={290} start={at(scene, 1, 0.3)}>middle radius 3 <span style={{ color: C.green }}>✓</span></Chip>
      <Chip x={1000} y={410} start={at(scene, 1, 0.5)}>small radius <span style={{ color: GRN_D }}>?</span></Chip>
      <Tx x={1000} y={560} start={at(scene, 1, 0.78)} size={56} weight={900} color={VIO}>Goal: find the small radius first</Tx>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => {
  const g: Geo = { u: 34, ox: 300, oy: 638 };
  const S = mkS(g);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Lbl p={S([-2.9, -2.1])} text="6" start={0} size={48} />
        <Lbl p={S([4.5, 0.75])} text="3" start={0} size={48} />
        <Seg a={S([0, 0])} b={S([-5.196, -3])} color={INK} w={5} />
        <Seg a={S([3, 0])} b={S([6, 0])} color={INK} w={5} />
      </Stage>
      <QCard x={60} y={120} w={1800} size={44} starts={[0, 0, 0]} />
      <ChoiceChips x={520} y={400} w={880} start={6} size={42} />
      <Countdown scene={scene} seconds={5} x={1660} y={620} tick={TICK} />
    </>
  );
};

// ---------------------------------------------------------------- solution 1: centers
const FOCUS: Partial<Record<CId, CS>> = { mL: { o: 0.35 }, sB: { o: 0.35 } };

export const Centers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig gray={0.5} st={FOCUS} />
        <Seg a={O} b={M1} color={VIO} w={8} start={L(1, 0.35)} />
        <Seg a={O} b={M2} color={VIO} w={8} start={L(1, 0.2)} />
        <Dot p={O} start={L(1, 0.1)} /> <Dot p={M1} start={L(1, 0.3)} /> <Dot p={M2} start={L(1, 0.15)} />
        <Lbl p={S0([1.5, -0.65])} text="3" start={L(1, 0.3)} />
        <Lbl p={S0([-1.5, -0.65])} text="3" start={L(1, 0.5)} />
        <Seg a={O} b={Tp} color="#777" w={4} dash="10 9" start={L(2, 0.35)} />
        <Dot p={STp} start={L(2, 0.2)} color={GRN} />
        {/* L3: r, top, bracket 6 */}
        <Seg a={STp} b={Tp} color={GRN} w={10} start={L(3, 0.35)} />
        <Dot p={Tp} start={L(3, 0.3)} color={GRN} />
        <Lbl p={[525, 172]} text="r" start={L(3, 0.45)} color={GRN_D} />
        <Tag p={[760, 148]} text="top" start={L(3, 0.2)} size={48} />
        <Seg a={[935, 120]} b={[935, 450]} color={INK} w={6} start={L(3, 0.6)} />
        <Seg a={[915, 120]} b={[955, 120]} color={INK} w={6} start={L(3, 0.6)} />
        <Seg a={[915, 450]} b={[955, 450]} color={INK} w={6} start={L(3, 0.6)} />
        <Lbl p={[990, 285]} text="6" start={L(3, 0.7)} />
        {/* L4: 6 - r */}
        <Seg a={O} b={STp} color={GRN_D} w={10} start={L(4, 0.3)} />
        <Lbl p={[470, 345]} text="6 − r" start={L(4, 0.4)} color={GRN_D} />
        {/* L5: centers touch */}
        <Seg a={M2} b={STp} color={VIO} w={8} start={L(5, 0.1)} />
        <Lbl p={[690, 385]} text="3" start={L(5, 0.3)} />
        <Lbl p={[606, 262]} text="r" start={L(5, 0.4)} color={GRN_D} />
        <Dot p={Pp} start={L(5, 0.3)} color={GRN} r={12} />
      </Stage>
      <Tx x={1060} y={150} start={L(0, 0.3)} size={56} weight={900} w={800}>Touching circles → connect the <span style={{ color: VIO }}>centers</span></Tx>
      <Tx x={1060} y={340} start={L(2, 0.5)} size={50} weight={800} w={800} color={C.muted}>midway → right above big center</Tx>
      <Eq x={1060} y={500} start={L(5, 0.5)} tex={`${cl(C.ink, '3')} + ${cl(GRN_D, 'r')}`} size={72} box />
      <Tx x={1060} y={620} start={L(5, 0.7)} size={50} weight={800} w={800}>radius + radius</Tx>
      <div style={{ opacity: F(f, 0, 1) * 0 }} />
    </>
  );
};

// ---------------------------------------------------------------- solution 1: pythagoras
export const Pythagoras: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tri = `M ${O[0]} ${O[1]} L ${M2[0]} ${M2[1]} L ${STp[0]} ${STp[1]} Z`;
  const rEq2 = F(f, L(5, 0.3), 10);
  const X = 1000;
  const strikeRow = `${cl(RED, '\\cancel{9}')} + 36 - 12r + ${cl(RED, '\\cancel{r^2}')} = ${cl(RED, '\\cancel{9}')} + 6r + ${cl(RED, '\\cancel{r^2}')}`;
  return (
    <>
      <Stage>
        <Fig gray={0.5} st={FOCUS} />
        <path d={tri} fill={VIO} fillOpacity={0.2 * F(f, L(0, 0.15), 14)} />
        <Seg a={O} b={M2} color={VIO} w={8} /> <Seg a={M2} b={STp} color={VIO} w={8} /> <Seg a={O} b={STp} color={GRN_D} w={8} />
        <Seg a={STp} b={Tp} color={GRN} w={8} />
        <Dot p={O} start={0} /> <Dot p={M2} start={0} /> <Dot p={STp} start={0} color={GRN} />
        <RightAngle p={O} start={L(0, 0.2)} />
        <Lbl p={S0([1.5, -0.65])} text="3" start={L(0, 0.4)} />
        <Lbl p={[470, 345]} text="6 − r" start={L(0, 0.55)} color={GRN_D} />
        <Lbl p={[706, 296]} text="3 + r" start={L(0, 0.7)} />
        <Lbl p={[505, 172]} text="r" start={0} color={GRN_D} end={L(5, 0.3)} />
        <Lbl p={[460, 172]} text="r = 2" start={L(5, 0.35)} color={GRN_D} />
      </Stage>
      {/* rows */}
      <Eq x={X} y={140} start={L(1, 0.3)} tex={`3^2 + (6 - r)^2 = (3 + r)^2`} size={60} />
      <Eq x={X + 50} y={226} start={L(2, 0.1)} tex={`(6 - r)(6 - r)`} size={48} color={C.muted} end={L(3, 0.1)} />
      <Eq x={X + 50} y={226} start={L(3, 0.1)} tex={`(3 + r)(3 + r)`} size={48} color={C.muted} />
      <Eq x={X} y={310} start={L(2, 0.4)} end={L(3, 0.45)} tex={`9 + 36 - 12r + r^2 = (3 + r)^2`} size={48} />
      <Eq x={X} y={310} start={L(3, 0.45)} end={L(4, 0.1)} tex={`9 + 36 - 12r + r^2 = 9 + 6r + r^2`} size={48} />
      <Eq x={X} y={310} start={L(4, 0.1)} tex={strikeRow} size={48} />
      <Eq x={X} y={440} start={L(4, 0.6)} tex={`36 - 12r = 6r`} size={60} />
      <Eq x={X} y={560} start={L(5, 0.15)} tex={`36 = 18r`} size={60} />
      <Eq x={X} y={690} start={L(5, 0.6)} tex={`r = 2`} size={72} color={GRN_D} box boxColor="rgba(12,194,129,0.14)" />
      <div style={{ opacity: rEq2 * 0 }} />
    </>
  );
};

// ---------------------------------------------------------------- solution 1: areas
export const Areas: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g = (a: number, b?: number) => win(f, a, b);
  const pulse = 0.55 + 0.45 * Math.sin(f / 5);
  const cmp = F(f, L(4, 0), 12);
  const ans = L(3, 0.9);
  const end4 = L(4, 0);
  return (
    <>
      <Stage>
        <Fig
          grayGlow={win(f, L(3, 0.3), L(4, 0.1)) * pulse}
          st={{
            big: { glow: g(L(0, 0.15), L(1, 0)) },
            mL: { glow: Math.max(g(L(1, 0.15), L(2, 0)), 0.9 * cmp * 0) },
            mR: { glow: Math.max(g(L(1, 0.15), L(2, 0)), g(L(4, 0.2)) * (0.5 + 0.5 * pulse)), gc: f > L(4, 0) ? VIO : GRN },
            sT: { glow: g(L(2, 0.15), L(3, 0)) },
            sB: { glow: g(L(2, 0.15), L(3, 0)) },
          }}
        />
      </Stage>
      <Eq x={1000} y={150} start={L(0, 0.4)} end={end4} tex={`\\pi \\cdot 6^2 = 36\\pi`} size={60} />
      <Eq x={1000} y={270} start={L(1, 0.45)} end={end4} tex={`\\pi \\cdot 3^2 = 9\\pi \\quad \\times 2 = 18\\pi`} size={60} />
      <Eq x={1000} y={390} start={L(2, 0.45)} end={end4} tex={`\\pi \\cdot 2^2 = 4\\pi \\quad \\times 2 = 8\\pi`} size={60} />
      <Eq x={1000} y={510} start={L(3, 0.25)} end={end4} tex={`36\\pi - 18\\pi - 8\\pi = 10\\pi`} size={62} color={GRN_D} box />
      <Burst x={1300} y={700} start={ans} seed={7} />
      <Badge x={1000} y={660} start={ans} end={end4}>10π · Choice B</Badge>
      {/* L4: hook payoff */}
      <Chip x={1000} y={260} start={L(4, 0.15)} bg={GRAY} size={80}>10π</Chip>
      <Tx x={1280} y={268} start={L(4, 0.3)} size={80} weight={900} w={100}>&gt;</Tx>
      <Chip x={1400} y={260} start={L(4, 0.4)} bg="#fff" size={80}>9π</Chip>
      <Tx x={1000} y={430} start={L(4, 0.6)} size={70} weight={900} color={GRN_D}>bigger by π</Tx>
      <Tx x={1000} y={540} start={L(4, 0.7)} size={46} weight={700} color={C.muted}>gray part vs one middle circle</Tx>
    </>
  );
};

// ---------------------------------------------------------------- solution 2: famous triangle
export const Famous: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const u = 70;
  const A: Pt = [250, 740];
  const B: Pt = [250 + 3 * u, 740];
  const up1: Pt = [250, 740 - 5 * u];
  const up2: Pt = [250, 740 - 4 * u];
  const S2 = F(f, L(3, 0), 6);
  const Sx: Pt = lerp(up1, up2, S2 > 0 ? 1 : 0);
  const showSides = F(f, L(1, 0.1), 10);
  const midH = lerp(Sx, B, 0.5);
  const letters = F(f, L(1, 0.2), 10) * (1 - F(f, L(2, 0.25), 8)) + F(f, L(4, 0), 10);
  const nums1 = F(f, L(2, 0.25), 10) * (1 - F(f, L(3, 0.1), 8));
  const nums2 = F(f, L(3, 0.1), 10) * (1 - F(f, L(4, 0), 8));
  const nrm: Pt = [0.8, -0.6];
  const tri = `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Sx[0]} ${Sx[1]} Z`;
  const slant: Pt = [midH[0] + nrm[0] * 85, midH[1] + nrm[1] * 85];
  const up: Pt = [A[0] - 105, (A[1] + Sx[1]) / 2];
  const base: Pt = [(A[0] + B[0]) / 2, A[1] + 52];
  const Lb = ({ p, t, o, c = INK }: { p: Pt; t: string; o: number; c?: string }) => (o <= 0 ? null : <g opacity={o}><Lbl p={p} text={t} start={0} color={c} size={52} /></g>);
  return (
    <>
      <Stage>
        <path d={tri} fill={VIO} fillOpacity={0.18} />
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={Sx[0]} y2={Sx[1]} stroke={GRN_D} strokeWidth={8} strokeLinecap="round" />
        <line x1={B[0]} y1={B[1]} x2={Sx[0]} y2={Sx[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <RightAngle p={A} start={0} s={30} />
        <g opacity={showSides}>
          <Lb p={base} t="3" o={Math.max(letters, nums1, nums2) > 0 ? 1 : 0} />
          <Lb p={up} t="6 − r" o={letters} c={GRN_D} />
          <Lb p={[up[0] + 30, up[1]]} t="5" o={nums1} c={GRN_D} />
          <Lb p={[up[0] + 30, up[1]]} t="4" o={nums2} c={GRN_D} />
          <Lb p={slant} t="3 + r" o={letters} />
          <Lb p={slant} t="4" o={nums1} />
          <Lb p={slant} t="5" o={nums2} />
        </g>
      </Stage>
      <Tx x={1000} y={140} start={L(0, 0.3)} end={L(4, 0)} size={60} weight={900} w={860}>no multiplying out</Tx>
      <Chip x={1000} y={240} start={L(1, 0.65)} end={L(4, 0)} bg={VIO} color="#fff" size={50}>try whole numbers</Chip>
      <Eq x={1000} y={340} start={L(2, 0.35)} end={L(4, 0)} tex={`r = 1 \\;\\to\\; 3,\\ 5,\\ 4`} size={58} />
      <Tx x={1590} y={336} start={L(2, 0.65)} end={L(4, 0)} size={64} weight={900} color={RED} w={120}>✗</Tx>
      <Tx x={1000} y={420} start={L(2, 0.75)} end={L(4, 0)} size={46} weight={800} color={RED}>slanted side must be longest</Tx>
      <Eq x={1000} y={520} start={L(3, 0.2)} end={L(4, 0)} tex={`r = 2 \\;\\to\\; 3,\\ 4,\\ 5`} size={58} color={GRN_D} />
      <Tx x={1590} y={516} start={L(3, 0.3)} end={L(4, 0)} size={64} weight={900} color={C.green} w={120}>✓</Tx>
      <Eq x={1000} y={610} start={L(3, 0.5)} end={L(4, 0)} tex={`3^2 + 4^2 = 25 = 5^2`} size={58} />
      <Chip x={1000} y={720} start={L(3, 0.75)} end={L(4, 0)} bg={GRN} color="#fff" size={46}>famous 3-4-5 right triangle</Chip>
      <Tx x={1000} y={200} start={L(4, 0.25)} size={56} weight={900} w={860}>up side <span style={{ color: GRN_D }}>6 − r</span> <span style={{ color: RED }}>↓ shrinks</span></Tx>
      <Tx x={1000} y={330} start={L(4, 0.45)} size={56} weight={900} w={860}>slanted side <span style={{ color: VIO }}>3 + r</span> <span style={{ color: C.green }}>↑ grows</span></Tx>
      <Tx x={1000} y={490} start={L(4, 0.7)} size={56} weight={900} w={860} color={C.muted}>only one r works</Tx>
    </>
  );
};

// ---------------------------------------------------------------- half
export const Half: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bc: Pt = [300, 360];
  const bR = 170;
  const mc: Pt = [690, 360];
  const mR = 85;
  const bx = 100;
  const bw = 800;
  const unit = bw / 36;
  const by = 640;
  const seg = (a: number, b: number) => [bx + a * unit, (b - a) * unit];
  const [h0, hw] = seg(0, 18);
  const [r0, rw] = seg(10, 18);
  const [g0, gw] = seg(0, 10);
  void h0; void hw;
  const barO = F(f, L(1, 0.1), 12);
  const dim = 1 - 0.65 * F(f, L(1, 0), 12);
  return (
    <>
      <Stage>
        <g opacity={dim}>
          <circle cx={bc[0]} cy={bc[1]} r={bR} fill={GRAY} stroke={INK} strokeWidth={4} />
          <circle cx={mc[0]} cy={mc[1]} r={mR} fill="#fff" stroke={INK} strokeWidth={4} />
          <Seg a={bc} b={[bc[0] + bR, bc[1]]} color={INK} w={5} start={L(0, 0.3)} />
          <Seg a={mc} b={[mc[0] + mR, mc[1]]} color={INK} w={5} start={L(0, 0.4)} />
          <Lbl p={[bc[0] + bR / 2, bc[1] - 38]} text="6" start={L(0, 0.35)} />
          <Lbl p={[mc[0] + mR / 2, mc[1] - 38]} text="3" start={L(0, 0.45)} />
        </g>
        <g opacity={barO}>
          <rect x={bx} y={by} width={bw} height={64} rx={14} fill="#fff" stroke={INK} strokeWidth={4} />
          <rect x={bx + 2} y={by + 2} width={gw - 2} height={60} rx={12} fill={GRAY} opacity={F(f, L(1, 0.6), 10)} />
          <rect x={r0} y={by + 2} width={rw} height={60} fill={RED} opacity={0.75 * F(f, L(1, 0.45), 10)} />
          <Lbl p={[bx + bw * 0.25, by - 40]} text="18π" start={L(1, 0.2)} />
          <Lbl p={[bx + bw * 0.75, by + 32]} text="middle circles 18π" start={L(1, 0.3)} size={40} />
          <Lbl p={[r0 + rw / 2, by + 112]} text="8π" start={L(1, 0.5)} color={RED} />
          <Lbl p={[g0 + gw / 2, by + 112]} text="10π" start={L(1, 0.7)} color={GRN_D} />
        </g>
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.25)} size={56} weight={900} w={860}>radius 3 = half of 6</Tx>
      <Eq x={1000} y={240} start={L(0, 0.55)} tex={`\\dfrac12 \\times \\dfrac12 = \\dfrac14`} size={72} />
      <Tx x={1440} y={278} start={L(0, 0.7)} size={52} weight={800} w={560}>of the area</Tx>
      <Eq x={1000} y={455} start={L(1, 0.15)} tex={`\\dfrac12 \\times 36\\pi = 18\\pi`} size={60} />
      <Eq x={1000} y={625} start={L(1, 0.5)} tex={`18\\pi - 8\\pi = 10\\pi`} size={60} color={GRN_D} />
      <Tx x={1600} y={625} start={L(1, 0.85)} size={64} weight={900} color={C.green} w={100}>✓</Tx>
      <Tx x={1000} y={705} start={L(2, 0.5)} size={38} weight={900} color={VIO} w={900}>Famous triangle? Try small whole numbers.</Tx>
    </>
  );
};

// ---------------------------------------------------------------- traps
export const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const flash = (a: number, b: number) => win(f, a, b) * (0.55 + 0.45 * Math.sin(f / 3));
  const trace = F(f, L(1, 0.25), 70);
  const circ = 2 * Math.PI * 6 * G0.u;
  const num = F(f, L(5, 0.35), 8);
  const X = 1000;
  const card = (a: number, b: number | undefined, letter: string, val: string) => (
    <Chip x={X} y={150} start={a} end={b} bg={RED} color="#fff" size={58}>{letter} · {val} ✗</Chip>
  );
  const eAll = L(5, 0);
  return (
    <>
      <Stage>
        <Fig
          st={{
            sT: { glow: Math.max(flash(L(0, 0.2), L(1, 0)), flash(L(4, 0.3), L(5, 0))), gc: RED },
            sB: { glow: Math.max(flash(L(0, 0.2), L(1, 0)), flash(L(3, 0.4), L(5, 0)), 0), gc: RED },
          }}
        />
        <circle cx={O[0]} cy={O[1]} r={6 * G0.u} fill="none" stroke={RED} strokeWidth={14} strokeDasharray={`${circ * trace} ${circ}`} transform={`rotate(-90 ${O[0]} ${O[1]})`} opacity={win(f, L(1, 0.2), L(2, 0))} />
        <Lbl p={SBp} text="missing" start={L(3, 0.5)} end={L(4, 0)} color={RED} size={48} />
        {([M1, M2, STp, SBp] as Pt[]).map((p, i) => (
          <g key={i} opacity={num}>
            <circle cx={p[0]} cy={p[1]} r={38} fill={INK} />
            <text x={p[0]} y={p[1]} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          </g>
        ))}
      </Stage>
      {card(L(0, 0.1), L(1, 0), 'A', '8π')}
      <Eq x={X} y={280} start={L(0, 0.4)} end={L(1, 0)} tex={`4\\pi + 4\\pi = 8\\pi`} size={62} />
      <Tx x={X} y={400} start={L(0, 0.7)} end={L(1, 0)} size={54} weight={900} color={RED}>white, not gray</Tx>
      {card(L(1, 0.1), L(2, 0), 'C', '12π')}
      <Eq x={X} y={280} start={L(1, 0.35)} end={L(2, 0)} tex={`2 \\times \\pi \\times 6 = 12\\pi`} size={62} />
      <Tx x={X} y={400} start={L(1, 0.65)} end={L(2, 0)} size={54} weight={900} color={RED}>distance around, not area</Tx>
      {card(L(2, 0.1), L(4, 0), 'D', '14π')}
      <Tx x={X} y={280} start={L(2, 0.4)} end={L(4, 0)} size={54} weight={900} w={900}>only <span style={{ color: RED }}>ONE</span> small circle off</Tx>
      <Eq x={X} y={420} start={L(3, 0.3)} end={L(4, 0)} tex={`36\\pi - 18\\pi - 4\\pi = 14\\pi`} size={60} />
      {card(L(4, 0.1), eAll, 'E', '18π')}
      <Eq x={X} y={280} start={L(4, 0.4)} end={eAll} tex={`36\\pi - 18\\pi = 18\\pi`} size={62} />
      <Tx x={X} y={400} start={L(4, 0.7)} end={eAll} size={54} weight={900} color={RED}>no small circles taken away</Tx>
      <Chip x={X} y={200} start={L(5, 0.3)} bg={VIO} color="#fff" size={54}>Count every white circle: 4</Chip>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const six: Pt = S0([-5.196, -3]);
  return (
    <>
      <Stage>
        <Fig />
        <Seg a={O} b={six} color={INK} w={6} start={L(0, 0.4)} />
        <Lbl p={S0([-2.9, -2.1])} text="12" start={L(0, 0.5)} />
        <Seg a={M2} b={S0([6, 0])} color={INK} w={6} start={L(1, 0.15)} />
        <Lbl p={S0([4.5, 0.65])} text="6" start={L(1, 0.25)} />
      </Stage>
      <Chip x={1000} y={200} start={L(0, 0.3)} bg="#fff" size={62}>Big radius 12</Chip>
      <Chip x={1000} y={340} start={L(1, 0.1)} bg="#fff" size={62}>Middle radius 6</Chip>
      <Chip x={1000} y={520} start={L(1, 0.55)} bg={VIO} color="#fff" size={66}>Gray area = ?</Chip>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const six: Pt = S0([-5.196, -3]);
  return (
    <>
      <Stage>
        <Fig />
        <Seg a={O} b={six} color={INK} w={6} />
        <Lbl p={S0([-2.9, -2.1])} text="12" start={0} />
        <Seg a={M2} b={S0([6, 0])} color={INK} w={6} />
        <Lbl p={S0([4.5, 0.65])} text="6" start={0} />
      </Stage>
      <Tx x={1440} y={120} start={4} size={56} weight={800} w={820} align="center">Gray area = ?</Tx>
      <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
    </>
  );
};

// ---------------------------------------------------------------- variant answer
export const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g = (a: number, b?: number) => win(f, a, b);
  const pulse = 0.55 + 0.45 * Math.sin(f / 5);
  const tri = `M ${O[0]} ${O[1]} L ${M2[0]} ${M2[1]} L ${STp[0]} ${STp[1]} Z`;
  const ans = L(5, 0.92);
  const X = 1000;
  const e3 = L(3, 0);
  const e6 = L(6, 0);
  return (
    <>
      <Stage>
        <Fig
          gray={0.55}
          grayGlow={win(f, L(5, 0.3)) * pulse}
          st={{
            big: { glow: g(L(3, 0.1), L(4, 0)) },
            mL: { glow: g(L(3, 0.5), L(4, 0)), o: 1 }, mR: { glow: g(L(3, 0.5), L(4, 0)) },
            sT: { glow: g(L(4, 0.1), L(5, 0)) }, sB: { glow: g(L(4, 0.1), L(5, 0)) },
          }}
        />
        <path d={tri} fill={VIO} fillOpacity={0.2 * F(f, L(0, 0.15), 14) * (1 - F(f, e3, 10))} />
        <g opacity={1 - F(f, e3, 10)}>
          <Seg a={O} b={M2} color={VIO} w={8} start={L(0, 0.1)} /> <Seg a={M2} b={STp} color={VIO} w={8} start={L(0, 0.2)} /> <Seg a={O} b={STp} color={GRN_D} w={8} start={L(0, 0.3)} />
          <RightAngle p={O} start={L(0, 0.2)} />
          <Lbl p={S0([1.5, -0.65])} text="6" start={L(0, 0.4)} end={e3} />
          <Lbl p={[440, 345]} text="12 − r" start={L(0, 0.55)} end={L(1, 0.15)} color={GRN_D} />
          <Lbl p={[706, 296]} text="6 + r" start={L(0, 0.7)} end={L(1, 0.15)} />
          <Lbl p={[490, 345]} text="8" start={L(1, 0.3)} end={e3} color={GRN_D} />
          <Lbl p={[706, 296]} text="10" start={L(1, 0.3)} end={e3} />
        </g>
      </Stage>
      <Eq x={X} y={160} start={L(1, 0.2)} end={e3} tex={`r = 4 \\;\\to\\; 6,\\ 8,\\ 10`} size={62} />
      <Tx x={1620} y={156} start={L(1, 0.5)} end={e3} size={64} weight={900} color={C.green} w={100}>✓</Tx>
      <Eq x={X} y={290} start={L(1, 0.6)} end={e3} tex={`6^2 + 8^2 = 100 = 10^2`} size={58} />
      <Chip x={X} y={430} start={L(2, 0.25)} end={e3} bg={GRN} color="#fff" size={50}>3-4-5 × 2</Chip>
      <Eq x={X} y={560} start={L(2, 0.6)} end={e3} tex={`r = 4`} size={72} color={GRN_D} box boxColor="rgba(12,194,129,0.14)" />
      <Eq x={X} y={160} start={L(3, 0.2)} end={e6} tex={`\\pi \\cdot 12^2 = 144\\pi`} size={58} />
      <Eq x={X} y={268} start={L(3, 0.6)} end={e6} tex={`\\dfrac12 \\times 144\\pi = 72\\pi`} size={58} />
      <Eq x={X} y={440} start={L(4, 0.2)} end={e6} tex={`\\pi \\cdot 4^2 = 16\\pi \\quad \\times 2 = 32\\pi`} size={56} />
      <Eq x={X} y={560} start={L(5, 0.3)} end={e6} tex={`144\\pi - 72\\pi - 32\\pi = 40\\pi`} size={56} color={GRN_D} box />
      <Burst x={1200} y={740} start={ans} seed={11} />
      <Badge x={X} y={700} start={ans}>40π</Badge>
      <Eq x={X} y={180} start={L(6, 0.25)} tex={`2 \\times 2 = 4`} size={64} />
      <Eq x={X} y={320} start={L(6, 0.6)} tex={`4 \\times 10\\pi = 40\\pi`} size={64} color={GRN_D} />
      <Tx x={1500} y={326} start={L(6, 0.8)} size={64} weight={900} color={C.green} w={100}>✓</Tx>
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
  const fadeFig = 1 - 0.55 * F(f, L(1, 0), 12);
  return (
    <>
      <Stage>
        <g opacity={fadeFig}>
          <Fig gray={0.5} />
          {([[O, M1], [O, M2], [O, STp], [O, SBp], [M1, STp], [M2, STp], [M1, SBp], [M2, SBp]] as [Pt, Pt][]).map(([a, b], i) => (
            <Seg key={i} a={a} b={b} color={VIO} w={7} start={L(0, 0.2 + i * 0.05)} />
          ))}
          {([O, M1, M2, STp, SBp] as Pt[]).map((p, i) => <Dot key={i} p={p} start={L(0, 0.15 + i * 0.05)} />)}
        </g>
        {/* outside touching */}
        <MiniCircle c={[1160, 240]} r={70} color={INK} start={L(1, 0.15)} />
        <MiniCircle c={[1300, 240]} r={70} color={INK} start={L(1, 0.2)} />
        <Seg a={[1160, 240]} b={[1300, 240]} color={VIO} w={8} start={L(1, 0.3)} />
        <Dot p={[1160, 240]} start={L(1, 0.3)} r={11} /> <Dot p={[1300, 240]} start={L(1, 0.3)} r={11} />
        {/* inside touching */}
        <MiniCircle c={[1230, 590]} r={110} color={INK} start={L(1, 0.55)} />
        <MiniCircle c={[1270, 590]} r={70} color={INK} start={L(1, 0.6)} />
        <Seg a={[1230, 590]} b={[1270, 590]} color={VIO} w={8} start={L(1, 0.7)} />
        <Dot p={[1230, 590]} start={L(1, 0.7)} r={11} /> <Dot p={[1270, 590]} start={L(1, 0.7)} r={11} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.3)} end={L(1, 0)} size={58} weight={900} w={860}>Circles touch → connect the <span style={{ color: VIO }}>centers</span></Tx>
      <Tx x={1000} y={330} start={L(1, 0.3)} size={50} weight={800} w={860}>outside: center to center<br />= radius + radius</Tx>
      <Tx x={1000} y={690} start={L(1, 0.75)} size={50} weight={800} w={860}>inside: center to center<br />= big radius − small radius</Tx>
      <SignOff start={L(2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

// ---------------------------------------------------------------- registration
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  centers: Centers,
  pythagoras: Pythagoras,
  areas: Areas,
  famous: Famous,
  half: Half,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bank figure, gray shaded, labels 6 and 3 only. No r, no answer, no choices.
const GT: Geo = { u: 60, ox: 0, oy: 0 };
export const Thumb: React.FC = () => {
  const S = mkS(GT);
  const a = S([0, 0]);
  const six = S([-5.196, -3]);
  const m = S([6, 0]);
  const m0 = S([3, 0]);
  const lab = (p: Pt, t: string) => (
    <g>
      <rect x={p[0] - 38} y={p[1] - 40} width={76} height={80} rx={30} fill="#fff" />
      <text x={p[0]} y={p[1]} fill={INK} fontFamily={NUNITO} fontWeight={900} fontSize={70} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Find the</span>, <span key="b" style={{ color: VIO }}>gray area!</span>]}>
      <svg viewBox="-390 -390 780 780" style={{ width: '100%', height: '100%' }}>
        <Fig g={GT} />
        <line x1={a[0]} y1={a[1]} x2={six[0]} y2={six[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={m0[0]} y1={m0[1]} x2={m[0]} y2={m[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {lab(S([-2.9, -2.1]), '6')}
        {lab(S([4.5, 0.7]), '3')}
      </svg>
    </ThumbFrame>
  );
};
void (null as unknown as Scene);
