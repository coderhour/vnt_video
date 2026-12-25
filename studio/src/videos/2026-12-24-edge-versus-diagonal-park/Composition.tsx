import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-edge-versus-diagonal-park';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type M = (p: Pt) => Pt;
const DARK = '#333333';
const AVA = C.primary;
const BEN = C.violet;
const ERR = C.red;
const OX = 120; // park left edge (px)
const BOT = 740; // park bottom edge (px)
const PX = 1060; // right panel
/** maths coords (y up) -> pixels for an L x S park drawn W x H px. */
const mkp = (L: number, S: number, W: number, H: number): M => ([x, y]) => [OX + (x * W) / L, BOT - (y * H) / S];
const ID: M = (p) => p;
const MAIN = { L: 120, S: 90 };
const mainM = (h: number) => mkp(120, 90, 800, h);
const OFF = mainM(480);
const TRUE = mainM(600);

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const fade = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
const pulse = (f: number, t: number, d = 30) => {
  const x = (f - t) / d;
  return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x);
};

const G: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -20, b, children }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  return <g opacity={o}>{children}</g>;
};

// ---------- SVG pieces ----------
const Pg: React.FC<{ m: M; pts: Pt[]; color: string; fill?: string; fo?: number; w?: number }> = ({ m, pts, color, fill, fo = 0.2, w = 6 }) => {
  const d = 'M' + pts.map((q) => m(q).join(' ')).join('L') + 'Z';
  return (
    <g>
      {fill && <path d={d} fill={fill} fillOpacity={fo} />}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
};
const Sg: React.FC<{ m: M; a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ m, a, b, color = DARK, w = 6, dash, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const A = m(a);
  const B = m(b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};
const Dt: React.FC<{ m: M; p: Pt; color: string; r?: number; o?: number; hollow?: boolean }> = ({ m, p, color, r = 16, o = 1, hollow }) => {
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={hollow ? '#fff' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 5 : 3} opacity={o} />;
};
const RA: React.FC<{ m: M; v: Pt; q: Pt; r: Pt; s?: number }> = ({ m, v, q, r, s = 30 }) => {
  const V = m(v);
  const dir = (t: Pt) => {
    const T = m(t);
    const l = Math.hypot(T[0] - V[0], T[1] - V[1]);
    return [(T[0] - V[0]) / l, (T[1] - V[1]) / l];
  };
  const [a, b] = dir(q);
  const [c, d] = dir(r);
  const pts = [[V[0] + a * s, V[1] + b * s], [V[0] + (a + c) * s, V[1] + (b + d) * s], [V[0] + c * s, V[1] + d * s]];
  return <polyline points={pts.map((t) => t.join(',')).join(' ')} fill="none" stroke={DARK} strokeWidth={5} />;
};
const Ar: React.FC<{ a: Pt; b: Pt; color: string; dash?: string; w?: number }> = ({ a, b, color, dash, w = 9 }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 26;
  const hd = [b, [b[0] - h * Math.cos(ang - 0.5), b[1] - h * Math.sin(ang - 0.5)], [b[0] - h * Math.cos(ang + 0.5), b[1] - h * Math.sin(ang + 0.5)]];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0] - 14 * Math.cos(ang)} y2={b[1] - 14 * Math.sin(ang)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={hd.map((t) => t.join(',')).join(' ')} fill={color} />
    </g>
  );
};

// ---------- HTML labels ----------
const Lb: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; anchor?: 'c' | 'l' | 'r'; bg?: boolean; tex?: string; children?: React.ReactNode }> = ({ x, y, a = -20, b, size = 48, color = C.ink, anchor = 'c', bg, tex, children }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%)`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.1, ...(bg ? { background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '2px 12px' } : {}) }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};
const Rw: React.FC<{ x?: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string }> = ({ x = PX, y, a, b, tex, size = 58, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tg: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = BEN, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};
const Cd: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, a), opacity: o, ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; b?: number; tex: string; size?: number }> = ({ x, y, start, b, tex, size = 84 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < start) return null;
  const o = b === undefined ? 1 : 1 - ease(f, b, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, borderRadius: 40, padding: '12px 40px', transform: `scale(${pop(f, start, fps)})`, transformOrigin: '0 50%', opacity: o, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

// ---------- question card + choices ----------
const CHV = ['30', '60', '90', '120', '150'];
const Chips: React.FC<{ x: number; y: number; w: number; a: number; red?: Record<number, number>; tick?: number; tickAt?: number; size?: number }> = ({ x, y, w, a, red = {}, tick, tickAt = 0, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, a, 10), transform: `translateX(${(1 - ease(f, a, 14)) * 60}px)` }}>
      {CHV.map((t, i) => {
        const r = red[i] === undefined ? 0 : ease(f, red[i], 8);
        const k = tick === i ? ease(f, tickAt, 8) : 0;
        const col = r > 0.5 ? ERR : k > 0.5 ? C.green : 'transparent';
        return (
          <div key={i} style={{ background: r > 0.5 ? 'rgba(239,67,67,0.12)' : k > 0.5 ? 'rgba(33,196,93,0.16)' : C.card, borderRadius: 20, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', border: `5px solid ${col}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900, color: r > 0.5 ? ERR : k > 0.5 ? C.green : C.ink }}>
            <span style={{ color: r > 0.5 || k > 0.5 ? col : C.muted, fontSize: size * 0.75 }}>{'ABCDE'[i]}</span>
            {t}
            {k > 0.5 && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ y: number; a?: number }> = ({ y, a = -20 }) => (
  <Cd x={PX - 60} y={y} w={880} a={a} style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.3, padding: '14px 26px' }}>
    A park is a rectangle 120 m long and 90 m wide. Ava and Ben start at the same corner. Ava runs 150 m along the edge of the park, starting along a 120 m side. Ben runs 150 m in a straight line toward the opposite corner. How far apart are they now, in meters?
  </Cd>
);
const QX = PX - 60;

// ---------- the park ----------
const ScaleTag: React.FC<{ off: boolean; a?: number; x?: number; y?: number }> = ({ off, a = -20, x = OX + 700, y }) => (
  <Lb x={x} y={y ?? (off ? 232 : 110)} a={a} size={38} color={off ? C.muted : C.primary}>{off ? 'not to scale' : 'to scale'}</Lb>
);
const Park: React.FC<{ m: M; L?: number; S?: number; fill?: number }> = ({ m, L = 120, S = 90 }) => (
  <Pg m={m} pts={[[0, 0], [L, 0], [L, S], [0, S]]} color={DARK} fill={AVA} fo={0.1} w={7} />
);
/** Both runners at the start corner (Ava big ring, Ben small centre). */
const StartDots: React.FC<{ m: M; o?: number }> = ({ m, o = 1 }) => (
  <g opacity={o}>
    <Dt m={m} p={[0, 0]} color={AVA} r={22} />
    <Dt m={m} p={[0, 0]} color={BEN} r={12} />
  </g>
);
// pixel directions in the off-scale park
const OFF_F = OFF([120, 90]);
const OFF_S = OFF([0, 0]);
const diagDir = (): Pt => {
  const dx = OFF_F[0] - OFF_S[0];
  const dy = OFF_F[1] - OFF_S[1];
  const l = Math.hypot(dx, dy);
  return [dx / l, dy / l];
};
const dd = diagDir();
const AVA_END: Pt = [OFF_S[0] + 230, OFF_S[1] - 4];
const BEN_END: Pt = [OFF_S[0] + dd[0] * 250, OFF_S[1] + dd[1] * 250];
const Q: React.FC<{ p: Pt; a: number; b?: number; color: string }> = ({ p, a, b, color }) => (
  <Lb x={p[0] + 6} y={p[1] - 46} a={a} b={b} size={64} color={color}>?</Lb>
);

/** Off-scale figure shared by intro / question / asked / try1. */
const OffFig: React.FC<{ arrows?: boolean; dash?: boolean; arrA?: number; arrB?: number }> = ({ arrows = true, dash }) => (
  <>
    <Park m={OFF} />
    {arrows && <Ar a={[OFF_S[0] + 24, OFF_S[1] - 6]} b={AVA_END} color={AVA} dash={dash ? '18 12' : undefined} />}
    {arrows && <Ar a={[OFF_S[0] + dd[0] * 30, OFF_S[1] + dd[1] * 30]} b={BEN_END} color={BEN} dash={dash ? '18 12' : undefined} />}
    <StartDots m={OFF} />
  </>
);
const OffLabels: React.FC<{ a: number; sides?: boolean }> = ({ a }) => (
  <>
    <Lb x={OFF([60, 0])[0]} y={BOT + 46} a={a} size={50} bg>120 m</Lb>
    <Lb x={OFF([120, 45])[0] - 18} y={OFF([120, 45])[1]} anchor="r" a={a} size={50} bg>90 m</Lb>
  </>
);
const NameTags: React.FC<{ a: number; avaT?: string; benT?: string; big?: boolean }> = ({ a, avaT = 'Ava', benT = 'Ben' }) => (
  <>
    <Lb x={AVA_END[0] + 20} y={AVA_END[1] - 40} anchor="l" a={a} size={48} color={AVA}>{avaT}</Lb>
    <Lb x={BEN_END[0] + 24} y={BEN_END[1] - 6} anchor="l" a={a} size={48} color={BEN}>{benT}</Lb>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, at(scene, 0, 0.8), 16);
  return (
    <Bg>
      <Stage>
        <Park m={OFF} />
        <g opacity={ease(f, 12, 12) * o}>
          <Ar a={[OFF_S[0] + 24, OFF_S[1] - 6]} b={AVA_END} color={AVA} dash="18 12" />
          <Ar a={[OFF_S[0] + dd[0] * 30, OFF_S[1] + dd[1] * 30]} b={BEN_END} color={BEN} dash="18 12" />
        </g>
        <StartDots m={OFF} />
      </Stage>
      <ScaleTag off />
      <Lb x={AVA_END[0] + 34} y={AVA_END[1] - 6} a={30} b={at(scene, 0, 0.8)} size={64} color={AVA}>?</Lb>
      <Lb x={BEN_END[0] + 40} y={BEN_END[1] - 6} a={30} b={at(scene, 0, 0.8)} size={64} color={BEN}>?</Lb>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Stage>
        <OffFig arrows={false} />
        <G a={a(2, 0.35)}>
          <Ar a={[OFF_S[0] + 24, OFF_S[1] - 6]} b={AVA_END} color={AVA} />
        </G>
        <G a={a(3, 0.3)}>
          <Ar a={[OFF_S[0] + dd[0] * 30, OFF_S[1] + dd[1] * 30]} b={BEN_END} color={BEN} />
        </G>
      </Stage>
      <ScaleTag off />
      <QCard y={110} a={a(1, 0.1)} />
      <OffLabels a={a(1, 0.55)} />
      <Lb x={AVA_END[0] + 20} y={AVA_END[1] - 40} anchor="l" a={a(2, 0.4)} size={48} color={AVA}>Ava: 150 m</Lb>
      <Lb x={BEN_END[0] + 24} y={BEN_END[1] - 6} anchor="l" a={a(3, 0.35)} size={48} color={BEN}>Ben: 150 m</Lb>
      <Chips x={QX} y={440} w={880} a={a(4, 0.35)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Stage>
        <OffFig dash={false} />
        <Sg m={ID} a={[1200, 700]} b={[1500, 700]} color={DARK} w={7} dash="14 12" o={ease(useCurrentFrame(), a(1, 0.25), 10)} />
      </Stage>
      <ScaleTag off />
      <OffLabels a={-20} />
      <QCard y={110} a={-20} />
      <Chips x={QX} y={440} w={880} a={-20} />
      <Lb x={AVA_END[0] + 20} y={AVA_END[1] - 40} anchor="l" a={a(0, 0.15)} size={48} color={AVA}>Ava: 150 m, edge</Lb>
      <Lb x={BEN_END[0] + 24} y={BEN_END[1] - 6} anchor="l" a={a(0, 0.5)} size={48} color={BEN}>Ben: 150 m, straight</Lb>
      <Dots2 a={a(1, 0.2)} />
    </Bg>
  );
};
const Dots2: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 1160, top: 684, width: 32, height: 32, borderRadius: 16, background: AVA, opacity: o, border: '3px solid #fff' }} />
      <div style={{ position: 'absolute', left: 1510, top: 684, width: 32, height: 32, borderRadius: 16, background: BEN, opacity: o, border: '3px solid #fff' }} />
      <Lb x={1355} y={640} a={a} size={56} color={ERR}>?</Lb>
    </>
  );
};

// ---------- try1 ----------
const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `scale(${k})` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <OffFig dash={false} />
    </Stage>
    <ScaleTag off />
    <OffLabels a={-20} />
    <NameTags a={-20} avaT="Ava: 150 m" benT="Ben: 150 m" />
    <QCard y={110} a={-20} />
    <Chips x={QX} y={440} w={880} a={-20} />
    <PauseWrap scene={scene} x={QX + 440} y={690} k={0.55} />
  </Bg>
);

// ---------- true-scale figure ----------
const PS: Pt = [0, 0];
const PT_: Pt = [120, 0];
const PF: Pt = [120, 90];
const PA: Pt = [120, 30];
const TagS: React.FC<{ a?: number }> = ({ a }) => <ScaleTag off={false} a={a} />;
const SideLabels: React.FC<{ m: M; a?: number; bot?: boolean; right?: boolean; b?: number }> = ({ m, a = -20, bot = true, right = true, b }) => (
  <>
    {bot && <Lb x={m([60, 0])[0]} y={BOT + 46} a={a} b={b} size={50} bg>120 m</Lb>}
    {right && <Lb x={m([120, 45])[0] - 18} y={m([120, 45])[1]} anchor="r" a={a} b={b} size={50} bg>90 m</Lb>}
  </>
);

// ---------- sol1-ava ----------
const SolAva: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const h = 480 + 120 * ease(f, a(0, 0), 26);
  const m = mainM(h);
  const run = ease(f, a(0, 0.3), a(0, 0.92) - a(0, 0.3)); // 0..1 along the long side
  const climb = ease(f, a(1, 0.35), 45);
  const dx = 120 * run;
  const ava: Pt = climb > 0 ? [120, 30 * climb] : [dx, 0];
  const pulseV = pulse(f, a(2, 0.2), 40);
  return (
    <Bg>
      <Stage>
        <Park m={m} />
        <Sg m={m} a={PS} b={ava[1] > 0 ? PT_ : ava} color={AVA} w={10} />
        {climb > 0 && <Sg m={m} a={PT_} b={ava} color={AVA} w={10} />}
        <Dt m={m} p={PS} color={BEN} r={14} />
        <Dt m={m} p={ava} color={AVA} r={20 + 8 * pulseV} />
        <G a={a(2, 0.1)}>
          <circle cx={m(PA)[0]} cy={m(PA)[1]} r={34 + 8 * pulseV} fill="none" stroke={AVA} strokeWidth={6} />
        </G>
      </Stage>
      <ScaleTag off={f < a(0, 0.4)} a={-20} y={f < a(0, 0.4) ? 232 : 110} />
      <SideLabels m={m} bot={false} />
      <Lb x={m([60, 0])[0]} y={BOT + 46} size={52} color={AVA} a={a(0, 0.7)} bg>120 m</Lb>
      <Rw y={140} a={a(1, 0.1)} tex={'150 - 120 = 30'} size={72} />
      <Lb x={m(PA)[0] - 40} y={m(PA)[1]} anchor="r" size={56} color={AVA} a={a(2, 0.15)} bg>30 m</Lb>
      <Tg x={PX} y={290} a={a(2, 0.1)} color={AVA} size={48}>Ava's spot</Tg>
    </Bg>
  );
};

// ---------- sol1-ben ----------
const SolBen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = TRUE;
  const run = ease(f, a(5, 0.25), 45);
  const ben: Pt = [120 * run, 90 * run];
  const lit = fade(f, a(1, 0.3));
  return (
    <Bg>
      <Stage>
        <Park m={m} />
        <G a={a(1, 0.2)}>
          <Pg m={m} pts={[PS, PT_, PF]} color={BEN} fill={BEN} fo={0.14} w={6} />
          <RA m={m} v={PT_} q={PS} r={PF} />
        </G>
        <Sg m={m} a={PS} b={PF} color={BEN} w={10} dash="16 12" o={lit} p={run > 0 ? run : 1} />
        <Dt m={m} p={PA} color={AVA} r={14} o={0.55} />
        <Dt m={m} p={run > 0 ? ben : PS} color={BEN} r={18} />
      </Stage>
      <TagS />
      <SideLabels m={m} a={a(1, 0.3)} />
      <Lb x={m(PF)[0] + 10} y={m(PF)[1] - 46} a={a(0, 0.5)} b={a(5, 0.6)} size={64} color={BEN}>?</Lb>
      <Lb x={m([60, 45])[0] - 20} y={m([60, 45])[1] + 6} a={a(5, 0.6)} size={52} color={BEN} bg>150 m</Lb>
      <Rw y={130} a={a(2, 0.4)} tex={'\\text{side}^2 + \\text{side}^2 = \\text{slant}^2'} size={56} />
      <Rw y={240} a={a(3, 0.2)} tex={'120^2 = 14400'} />
      <Rw y={330} a={a(3, 0.55)} tex={'90^2 = 8100'} />
      <Rw y={440} a={a(4, 0.1)} tex={'14400 + 8100 = 22500'} />
      <Rw y={530} a={a(4, 0.6)} tex={'150 \\times 150 = 22500'} color={BEN} />
      <Tg x={PX} y={650} a={a(5, 0.6)} size={46}>Ben stops at the corner</Tg>
    </Bg>
  );
};

// ---------- sol1-gap ----------
const SolGap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = TRUE;
  const dim = 1 - 0.6 * ease(f, a(0, 0.1), 14);
  const sh = pulse(f, a(2, 0.2), 50);
  const br = m([120, 0])[0] + 30;
  return (
    <Bg>
      <Stage>
        <g opacity={dim}>
          <Park m={m} />
        </g>
        <Sg m={m} a={PT_} b={PF} color={DARK} w={10} />
        <G a={a(1, 0.2)}>
          <line x1={br} y1={m(PT_)[1]} x2={br} y2={m(PF)[1]} stroke={DARK} strokeWidth={6} />
        </G>
        <G a={a(2, 0.1)}>
          <Sg m={m} a={PA} b={PF} color={BEN} w={16 + 8 * sh} />
        </G>
        <Dt m={m} p={PA} color={AVA} r={20} />
        <Dt m={m} p={PF} color={BEN} r={18} />
      </Stage>
      <TagS />
      <Lb x={br + 14} y={715} anchor="l" a={a(1, 0.3)} size={50} color={DARK} bg>90 m</Lb>
      <Lb x={m(PA)[0] - 30} y={m(PA)[1]} anchor="r" a={-20} size={50} color={AVA} bg>30 m</Lb>
      <Lb x={m([120, 60])[0] - 30} y={m([120, 60])[1] + 4} anchor="r" a={a(2, 0.3)} b={a(3, 0.1)} size={72} color={BEN} bg>?</Lb>
      <Lb x={m([120, 60])[0] - 30} y={m([120, 60])[1] + 4} anchor="r" a={a(3, 0.1)} size={56} color={BEN} bg>60 m</Lb>
      <Rw y={150} a={a(1, 0.45)} tex={'90 - 30'} size={80} />
      <Badge x={PX} y={300} start={a(3, 0.05)} tex={'60\\text{ m}'} size={100} />
      <Chips x={PX} y={500} w={820} a={a(3, 0.05)} tick={1} tickAt={a(3, 0.85)} />
      <Chime at={a(3, 0.8)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = TRUE;
  const pl = pulse(f, a(3, 0.2), 50);
  return (
    <Bg>
      <Stage>
        <Park m={m} />
        <G a={a(1, 0.15)}>
          <path d={`M${m(PS).join(' ')}L${m(PT_).join(' ')}L${m(PF).join(' ')}`} fill="none" stroke={AVA} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
        </G>
        <G a={a(2, 0.35)}>
          <Sg m={m} a={PA} b={PF} color={BEN} w={14 + 8 * pl} />
          <Dt m={m} p={PA} color={AVA} r={20} />
        </G>
        <Dt m={m} p={PF} color={BEN} r={18} o={fade(f, a(0, 0.1))} />
        <Dt m={m} p={PS} color={AVA} r={14} />
      </Stage>
      <Tg x={m(PF)[0] - 280} y={m(PF)[1] - 66} a={a(0, 0.5)} color={C.green} size={40}>finish line</Tg>
      <Rw y={140} a={a(1, 0.45)} tex={'120 + 90 = 210'} />
      <Rw y={250} a={a(2, 0.3)} tex={'210 - 150 = '} />
      <Rw x={PX + 430} y={250} a={a(2, 0.75)} tex={'60'} color={BEN} size={64} />
      <Lb x={m(PA)[0] - 40} y={m([120, 60])[1]} anchor="r" a={a(3, 0.15)} size={50} color={BEN} bg>60 m = the gap</Lb>
      <Cd x={PX} y={420} w={800} a={a(4, 0.3)} color={C.primary} style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.3 }}>
        Edge path to a known spot: total trip minus distance run.
      </Cd>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = TRUE;
  const fl = pulse(f, a(1, 0.15), 50);
  const red: Record<number, number> = { 0: a(0, 0.1), 2: a(2, 0.1), 3: a(3, 0.1), 4: a(4, 0.1) };
  return (
    <Bg>
      <Stage>
        <Park m={m} />
        <G a={a(0, 0.25)} b={a(2, 0)}>
          <Sg m={m} a={PT_} b={PA} color={ERR} w={16} />
        </G>
        <G a={a(1, 0.1)} b={a(2, 0)}>
          <Sg m={m} a={PA} b={PF} color={BEN} w={12 + 10 * fl} />
        </G>
        <G a={a(2, 0.2)} b={a(3, 0)}>
          <Sg m={m} a={PT_} b={PF} color={ERR} w={16} />
          <Dt m={m} p={PT_} color={AVA} r={18} o={0.5} />
        </G>
        <G a={a(3, 0.2)} b={a(4, 0)}>
          <Sg m={m} a={PS} b={PT_} color={ERR} w={16} />
        </G>
        <Dt m={m} p={PA} color={AVA} r={18} />
        <Dt m={m} p={PF} color={BEN} r={18} />
      </Stage>
      <TagS />
      <Chips x={PX} y={150} w={820} a={-20} red={red} />
      <Tg x={PX} y={400} a={a(0, 0.3)} b={a(2, 0)} color={ERR} size={48}>30: Ava's climb</Tg>
      <Tg x={PX} y={400} a={a(2, 0.3)} b={a(3, 0)} color={ERR} size={48}>90: the whole short side</Tg>
      <Tg x={PX} y={400} a={a(3, 0.3)} b={a(4, 0)} color={ERR} size={48}>120: Ava ran it already</Tg>
      <Tg x={PX} y={400} a={a(4, 0.3)} color={ERR} size={48}>150: a path length</Tg>
    </Bg>
  );
};

// ---------- variant ----------
const VM = (h: number) => mkp(240, 100, 960, h);
const VOFF = VM(560);
const VS = VOFF([0, 0]);
const VF = VOFF([240, 100]);
const vd = (() => {
  const l = Math.hypot(VF[0] - VS[0], VF[1] - VS[1]);
  return [(VF[0] - VS[0]) / l, (VF[1] - VS[1]) / l];
})();
const VPX = 1170;
const VarScene: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Stage>
        <Pg m={VOFF} pts={[[0, 0], [240, 0], [240, 100], [0, 100]]} color={DARK} fill={AVA} fo={0.1} w={7} />
        <G a={a(2, 0.2)}>
          <Ar a={[VS[0] + 24, VS[1] - 6]} b={[VS[0] + 250, VS[1] - 6]} color={AVA} />
          <Ar a={[VS[0] + vd[0] * 30, VS[1] + vd[1] * 30]} b={[VS[0] + vd[0] * 260, VS[1] + vd[1] * 260]} color={BEN} />
        </G>
        <Dt m={VOFF} p={[0, 0]} color={AVA} r={22} />
        <Dt m={VOFF} p={[0, 0]} color={BEN} r={12} />
      </Stage>
      <ScaleTag off x={OX + 480} y={150} />
      <Lb x={VOFF([120, 0])[0]} y={BOT + 46} a={a(0, 0.5)} size={50} bg>240 m</Lb>
      <Lb x={VOFF([240, 50])[0] - 18} y={VOFF([240, 50])[1]} anchor="r" a={a(0, 0.75)} size={50} bg>100 m</Lb>
      <Lb x={VS[0] + 270} y={VS[1] - 44} anchor="l" a={a(1, 0.45)} size={48} color={AVA}>Ava: 260 m</Lb>
      <Lb x={VS[0] + vd[0] * 260 + 20} y={VS[1] + vd[1] * 260 + 6} anchor="l" a={a(1, 0.6)} size={48} color={BEN}>Ben: 260 m</Lb>
      <Cd x={VPX} y={150} w={700} a={a(0, 0.1)} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3 }}>
        A new park is 240 m long and 100 m wide. Each runner goes 260 m: Ava along the edge (long side first), Ben straight toward the opposite corner. How far apart do they stop?
      </Cd>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Pg m={VOFF} pts={[[0, 0], [240, 0], [240, 100], [0, 100]]} color={DARK} fill={AVA} fo={0.1} w={7} />
      <Ar a={[VS[0] + 24, VS[1] - 6]} b={[VS[0] + 250, VS[1] - 6]} color={AVA} />
      <Ar a={[VS[0] + vd[0] * 30, VS[1] + vd[1] * 30]} b={[VS[0] + vd[0] * 260, VS[1] + vd[1] * 260]} color={BEN} />
      <Dt m={VOFF} p={[0, 0]} color={AVA} r={22} />
      <Dt m={VOFF} p={[0, 0]} color={BEN} r={12} />
    </Stage>
    <ScaleTag off x={OX + 480} y={150} />
    <Lb x={VOFF([120, 0])[0]} y={BOT + 46} a={-20} size={50} bg>240 m</Lb>
    <Lb x={VOFF([240, 50])[0] - 18} y={VOFF([240, 50])[1]} anchor="r" a={-20} size={50} bg>100 m</Lb>
    <Lb x={VS[0] + 270} y={VS[1] - 44} anchor="l" a={-20} size={48} color={AVA}>Ava: 260 m</Lb>
    <Lb x={VS[0] + vd[0] * 260 + 20} y={VS[1] + vd[1] * 260 + 6} anchor="l" a={-20} size={48} color={BEN}>Ben: 260 m</Lb>
    <Cd x={VPX} y={110} w={700} a={-20} style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.3, padding: '12px 24px' }}>
      240 m by 100 m park. Each runner goes 260 m. How far apart do they stop?
    </Cd>
    <PauseWrap scene={scene} x={VPX + 350} y={560} k={0.9} />
  </Bg>
);

// ---------- variant-answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const VA: Pt = [240, 20];
  const VFp: Pt = [240, 100];
  const pl = pulse(f, a(4, 0.1), 50);
  const morph = ease(f, a(0, 0), 24);
  const mm = VM(560 - 160 * morph);
  return (
    <Bg>
      <Stage>
        <Pg m={mm} pts={[[0, 0], [240, 0], [240, 100], [0, 100]]} color={DARK} fill={AVA} fo={0.1} w={7} />
        <G a={a(0, 0.3)}>
          <Pg m={mm} pts={[[0, 0], [240, 0], [240, 100]]} color={BEN} fill={BEN} fo={0.12} w={5} />
        </G>
        <G a={a(1, 0.5)}>
          <Dt m={mm} p={VFp} color={BEN} r={18} />
        </G>
        <G a={a(3, 0.5)}>
          <Sg m={mm} a={[0, 0]} b={[240, 0]} color={AVA} w={10} />
          <Sg m={mm} a={[240, 0]} b={VA} color={AVA} w={10} />
          <Dt m={mm} p={VA} color={AVA} r={20} />
        </G>
        <G a={a(4, 0.1)}>
          <Sg m={mm} a={VA} b={VFp} color={BEN} w={14 + 8 * pl} />
        </G>
        <Dt m={mm} p={[0, 0]} color={AVA} r={14} />
      </Stage>
      <ScaleTag off={f < a(0, 0.3)} x={OX + 720} y={f < a(0, 0.3) ? 150 : 110} />
      <Lb x={mm([120, 0])[0]} y={BOT + 46} a={-20} size={48} bg>240 m</Lb>
      <Lb x={mm([240, 50])[0] - 18} y={mm([240, 50])[1]} anchor="r" a={-20} size={48} bg>100 m</Lb>
      <Rw x={VPX} y={120} a={a(0, 0.1)} tex={'240^2 = 57600'} />
      <Rw x={VPX} y={200} a={a(0, 0.55)} tex={'100^2 = 10000'} />
      <Rw x={VPX} y={290} a={a(1, 0.1)} tex={'57600 + 10000 = 67600'} size={52} />
      <Rw x={VPX} y={370} a={a(1, 0.5)} tex={'260^2 = 67600'} color={BEN} />
      <Rw x={VPX} y={470} a={a(2, 0.35)} tex={'240 + 100 = 340'} />
      <Rw x={VPX} y={560} a={a(3, 0.3)} tex={'340 - 260 = '} />
      <Badge x={VPX + 400} y={556} start={a(4, 0.1)} tex={'80\\text{ m}'} size={60} />
      <Chime at={a(4, 0.8)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = TRUE;
  const pl = pulse(f, a(1, 0.2), 50);
  return (
    <Bg>
      <Stage>
        <Park m={m} />
        <G a={a(0, 0.3)}>
          <Pg m={m} pts={[PS, PT_, PF]} color={BEN} fill={BEN} fo={0.12} w={5} />
          <Dt m={m} p={PA} color={AVA} r={20} />
          <Dt m={m} p={PF} color={BEN} r={18} />
        </G>
        <G a={a(1, 0.2)}>
          <Sg m={m} a={PA} b={PF} color={BEN} w={14 + 8 * pl} />
        </G>
      </Stage>
      <TagS />
      <Tg x={PX} y={200} a={a(0, 0.2)} color={AVA} size={50}>1. Find both spots</Tg>
      <Tg x={PX} y={330} a={a(0, 0.6)} color={BEN} size={50}>Right triangle: the diagonal</Tg>
      <Tg x={PX} y={460} a={a(1, 0.2)} color={C.primary} size={50}>2. Measure the piece between</Tg>
      <SignOff start={a(2, 0.1)} text="See you at the far corner!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ava': SolAva,
  'sol1-ben': SolBen,
  'sol1-gap': SolGap,
  sol2: Sol2,
  traps: Traps,
  variant: VarScene,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the off-scale park, both runners at the start corner, two arrows and a big "?" ----------
export const Thumb: React.FC = () => {
  const m = mkp(120, 90, 560, 336);
  const o = (p: Pt): Pt => [m(p)[0] - OX + 40, m(p)[1] - BOT + 480];
  const s = o([0, 0]);
  const f = o([120, 90]);
  const l = Math.hypot(f[0] - s[0], f[1] - s[1]);
  const d: Pt = [(f[0] - s[0]) / l, (f[1] - s[1]) / l];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who Stops', <span key="a" style={{ color: ERR }}>Where?</span>]}>
      <svg viewBox="0 0 640 600" style={{ width: '100%', height: '100%' }}>
        <Pg m={o} pts={[[0, 0], [120, 0], [120, 90], [0, 90]]} color={DARK} fill={AVA} fo={0.12} w={9} />
        <Ar a={[s[0] + 30, s[1] - 8]} b={[s[0] + 250, s[1] - 8]} color={AVA} w={13} />
        <Ar a={[s[0] + d[0] * 36, s[1] + d[1] * 36]} b={[s[0] + d[0] * 290, s[1] + d[1] * 290]} color={BEN} w={13} />
        <circle cx={s[0]} cy={s[1]} r={28} fill={AVA} stroke="#fff" strokeWidth={4} />
        <circle cx={s[0]} cy={s[1]} r={15} fill={BEN} />
        <text x={s[0] + 400} y={s[1] - 130} fill={ERR} fontSize={190} fontWeight={900} textAnchor="middle" fontFamily="inherit">?</text>
      </svg>
    </ThumbFrame>
  );
};
