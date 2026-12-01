import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-no-mono-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = '#ef4343';
const BLUE = '#3b82f6';
const GREY = '#c8cdd3';
const VIO = C.violet;

// ---------- figure model: five points, ten segments ----------
const KEYS = ['AB', 'AC', 'AD', 'AE', 'BC', 'BD', 'BE', 'CD', 'CE', 'DE'];
const SIDES = ['AB', 'BC', 'CD', 'DE', 'AE']; // pentagon
const STAR = ['AC', 'CE', 'BE', 'BD', 'AD']; // star
const GOOD: Record<string, Spec> = { ...Object.fromEntries(SIDES.map((k) => [k, { c: RED }])), ...Object.fromEntries(STAR.map((k) => [k, { c: BLUE }])) };

type Spec = { c?: string; p?: number; o?: number; w?: number; dash?: boolean };

export const pts = (cx: number, cy: number, r: number): Record<string, Pt> =>
  Object.fromEntries(range(5).map((i) => {
    const a = ((-90 + 72 * i) * Math.PI) / 180;
    return ['ABCDE'[i], [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt];
  }));

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const bump = (f: number, a: number, len = 14) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / len)));

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Ring: React.FC<{ p: Pt; color?: string; o: number; r?: number }> = ({ p, color = C.amber, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + 6 * o} fill="none" stroke={color} strokeWidth={8} opacity={o} />;

const Tri: React.FC<{ P: Record<string, Pt>; k: string; c: string; o: number; outline?: number }> = ({ P, k, c, o, outline = 0 }) =>
  o <= 0 ? null : (
    <polygon points={[...k].map((n) => P[n].join(',')).join(' ')} fill={c} fillOpacity={0.27 * o} stroke={c} strokeOpacity={outline * o} strokeWidth={8} strokeLinejoin="round" />
  );

const centroid = (P: Record<string, Pt>, k: string): Pt => {
  const q = [...k].map((n) => P[n]);
  return [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
};

/** The five-point figure. All ten segments grey (grey = progress 0..1 or a per-segment function); `segs` colours any of them. */
const Pent: React.FC<{
  cx: number;
  cy: number;
  r: number;
  segs?: Record<string, Spec>;
  grey?: number | ((k: string, i: number) => number);
  tris?: { k: string; c: string; o: number; outline?: number }[];
  labels?: number;
  lblSize?: number;
  lblD?: number;
  dotR?: number;
  glow?: Record<string, number>;
  hot?: string;
  children?: React.ReactNode;
}> = ({ cx, cy, r, segs = {}, grey = 1, tris = [], labels = 1, lblSize = 48, lblD = 50, dotR = 14, glow = {}, hot, children }) => {
  const P = pts(cx, cy, r);
  const sw = r < 120 ? 0.7 : 1;
  return (
    <g>
      {tris.map((t, i) => <Tri key={i} P={P} {...t} />)}
      {KEYS.map((k, i) => {
        const g = typeof grey === 'number' ? grey : grey(k, i);
        if (g <= 0) return null;
        const a = P[k[0]];
        const b = P[k[1]];
        return <line key={`g${k}`} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * Math.min(1, g)} y2={a[1] + (b[1] - a[1]) * Math.min(1, g)} stroke={GREY} strokeWidth={5 * sw} strokeLinecap="round" />;
      })}
      {KEYS.map((k) => {
        const s = segs[k];
        if (!s || !s.c) return null;
        const p = s.p ?? 1;
        if (p <= 0) return null;
        const a = P[k[0]];
        const b = P[k[1]];
        return (
          <line key={`c${k}`} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * Math.min(1, p)} y2={a[1] + (b[1] - a[1]) * Math.min(1, p)} stroke={s.c} strokeWidth={(s.w ?? 8) * sw} strokeLinecap="round" opacity={s.o ?? 1} strokeDasharray={s.dash ? `${14 * sw} ${12 * sw}` : undefined} />
        );
      })}
      {children}
      {[...'ABCDE'].map((n) => {
        const p = P[n];
        const dx = p[0] - cx;
        const dy = p[1] - cy;
        const d = Math.hypot(dx, dy);
        return (
          <g key={n}>
            <circle cx={p[0]} cy={p[1]} r={dotR} fill={C.ink} />
            {glow[n] ? <Ring p={p} o={glow[n]} r={dotR + 16} /> : null}
            <Lbl p={[p[0] + (dx / d) * lblD, p[1] + (dy / d) * lblD]} text={n} o={labels} size={lblSize} color={hot === n ? C.primary : C.ink} />
          </g>
        );
      })}
    </g>
  );
};

/** Arc with an arrow head; a1 > a0 = clockwise on screen. Angles in degrees (0 = right, 90 = down). */
const ArcArrow: React.FC<{ cx: number; cy: number; R: number; a0: number; a1: number; color: string; o?: number; w?: number }> = ({ cx, cy, R, a0, a1, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const s = Math.sign(a1 - a0);
  const p0: Pt = [cx + R * Math.cos(rad(a0)), cy + R * Math.sin(rad(a0))];
  const p1: Pt = [cx + R * Math.cos(rad(a1)), cy + R * Math.sin(rad(a1))];
  const tx = s * -Math.sin(rad(a1));
  const ty = s * Math.cos(rad(a1));
  const hl = 20;
  const head = (k: number): Pt => [p1[0] - hl * (tx * Math.cos(k) - ty * Math.sin(k)), p1[1] - hl * (tx * Math.sin(k) + ty * Math.cos(k))];
  const h1 = head(0.5);
  const h2 = head(-0.5);
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${p0.join(' ')} A ${R} ${R} 0 0 ${s > 0 ? 1 : 0} ${p1.join(' ')}`} />
      <path d={`M ${h1.join(' ')} L ${p1.join(' ')} L ${h2.join(' ')}`} />
    </g>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; size?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, size = 40, w, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: w ? 'normal' : 'nowrap', textAlign: 'center', lineHeight: 1.2, ...style }}>
    {children}
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = C.line, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Cross: React.FC<{ x: number; y: number; o: number; size?: number }> = ({ x, y, o, size = 60 }) => <Stage><XMark at={[x, y]} size={size} opacity={o} /></Stage>;

const ChoiceRow: React.FC<{ x: number; y: number; o?: number; active?: (i: number) => number }> = ({ x, y, o = 1, active = () => 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: o }}>
    {['10', '12', '24', '30', '60'].map((c, i) => {
      const a = active(i);
      return (
        <div key={i} style={{ background: a > 0.05 ? C.violetSoft : C.card, border: `4px solid ${a > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.16 * a})` }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);

// ============================================================ intro
const hexPts = (cx: number, cy: number, r: number): Pt[] => range(6).map((i) => [cx + r * Math.cos(((-90 + 60 * i) * Math.PI) / 180), cy + r * Math.sin(((-90 + 60 * i) * Math.PI) / 180)]);
const HEX_PAIRS: [number, number][] = range(6).flatMap((i) => range(6).filter((j) => j > i).map((j): [number, number] => [i, j]));
const HEX_COL: boolean[] = (() => { const r = mulberry32(11); return HEX_PAIRS.map(() => r() < 0.5); })();
const hexCol = (i: number, j: number) => HEX_COL[HEX_PAIRS.findIndex((p) => p[0] === i && p[1] === j)];
const MONO = (() => {
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) if (hexCol(i, j) === hexCol(i, k) && hexCol(i, j) === hexCol(j, k)) return [i, j, k];
  throw new Error('no mono triangle');
})();

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = hexPts(500, 470, 230);
  const L1 = at(scene, 0, 0);
  const dt = (scene.lines[0].frames * 0.45) / 15;
  const flash = at(scene, 0, 0.72);
  const fl = ease(f, flash, 8);
  const pul = 0.75 + 0.25 * Math.sin((f - flash) / 4);
  const P5 = at(scene, 1, 0.05);
  const pc = pts(1420, 470, 230);
  void pc;
  const segs: Record<string, Spec> = {};
  KEYS.forEach((k) => {
    const idx = SIDES.includes(k) ? SIDES.indexOf(k) : 5 + STAR.indexOf(k);
    segs[k] = { c: SIDES.includes(k) ? RED : BLUE, p: ease(f, P5 + idx * 6, 10) };
  });
  const inMono = (i: number, j: number) => MONO.includes(i) && MONO.includes(j);
  return (
    <>
      <Stage>
        {HEX_PAIRS.map(([i, j], n) => {
          const o = ease(f, L1 + n * dt, 8);
          const m = inMono(i, j);
          return <line key={n} x1={H[i][0]} y1={H[i][1]} x2={H[j][0]} y2={H[j][1]} stroke={hexCol(i, j) ? RED : BLUE} strokeWidth={m && fl > 0 ? 10 : 6} strokeLinecap="round" opacity={o * (m ? 1 : 1 - 0.55 * fl)} />;
        })}
        {fl > 0 && <polygon points={MONO.map((i) => H[i].join(',')).join(' ')} fill={hexCol(MONO[0], MONO[1]) ? RED : BLUE} fillOpacity={0.32 * fl * pul} stroke={hexCol(MONO[0], MONO[1]) ? RED : BLUE} strokeWidth={10} />}
        {H.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={C.ink} />)}
        <Pent cx={1420} cy={470} r={230} segs={segs} labels={0} />
      </Stage>
      <Tag x={410} y={725} color={C.ink}>6 points</Tag>
      <Tag x={1340} y={725} color={C.ink}>5 points</Tag>
      <Text x={500} y={795} w={500} size={46} weight={900} color={RED} align="center" style={fadeUp(f, flash + 6)}>always!</Text>
      <Text x={1420} y={795} w={720} size={44} weight={900} color={C.primary} align="center" style={fadeUp(f, at(scene, 1, 0.55))}>no one-color triangle</Text>
      <Tag x={1420 - 150} y={125} color={VIO} size={60} style={fadeUp(f, at(scene, 1, 0.3))}>How many?</Tag>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grey = (k: string, i: number) => ease(f, at(scene, 1, 0.1) + i * 9, 10);
  const segs: Record<string, Spec> = {};
  let n = 0;
  KEYS.forEach((k, i) => {
    const t = at(scene, 2, 0.12) + i * 11;
    if (f >= t && f < t + 9) segs[k] = { c: VIO, w: 13 };
    if (f >= t) n = i + 1;
  });
  const m2 = at(scene, 1, 0.3);
  const m3 = at(scene, 2, 0.1);
  const m4 = at(scene, 3, 0.15);
  const cardIn = ease(f, 6, 18);
  const offs = [0.12, 0.3, 0.5, 0.68, 0.86];
  return (
    <>
      <Stage>
        <Pent cx={560} cy={430} r={195} grey={grey} segs={segs} />
      </Stage>
      <Card x={980} y={140} w={880} h={430} style={{ opacity: cardIn, transform: `translateX(${(1 - cardIn) * 80}px)`, padding: '30px 38px', fontSize: 48, fontWeight: 600, lineHeight: 1.4 }}>
        <Mark on={m3}>Each of the 10 segments</Mark> that join <Mark on={m2}>5 points (every two points are joined)</Mark> <Mark on={m3}>is colored red or blue</Mark>. How many colorings have <Mark on={m4}>no triangle whose three sides are all the same color</Mark>?
      </Card>
      <Text x={560} y={690} w={600} size={56} weight={900} color={VIO} align="center" style={{ opacity: ease(f, at(scene, 2, 0.1), 8) }}>
        {n} segments
      </Text>
      <ChoiceRow x={980} y={600} o={ease(f, at(scene, 4, 0), 10)} active={(i) => bump(f, at(scene, 4, offs[i]), 22)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pts(560, 430, 195);
  const t1 = ease(f, at(scene, 0, 0.45), 12);
  const tr = pts(1130, 540, 90);
  void tr;
  return (
    <>
      <Stage>
        <Pent cx={560} cy={430} r={195} segs={GOOD} tris={[{ k: 'ACD', c: VIO, o: t1, outline: 1 }]} />
        <polygon points={`1130,455 1085,535 1175,535`} fill={RED} fillOpacity={0.25 * ease(f, at(scene, 1, 0.4), 10)} stroke={RED} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, at(scene, 1, 0.4), 10)} />
        <XMark at={[1290, 505]} size={64} opacity={ease(f, at(scene, 1, 0.6), 8)} />
        {void P}
      </Stage>
      <Text x={1000} y={170} w={860} size={56} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.3))}>triangle = any 3 points</Text>
      <Check x={1000} y={300} start={at(scene, 1, 0.1)}>A C D uses both colors</Check>
      <Text x={1340} y={470} w={520} size={42} weight={800} color={RED} style={fadeUp(f, at(scene, 1, 0.6))}>all red: not allowed</Text>
      <div style={{ position: 'absolute', left: 1000, top: 660, display: 'flex', alignItems: 'center', gap: 36, ...fadeUp(f, at(scene, 2, 0.05)) }}>
        <Tex tex="2^{10} = 1024" size={80} />
        <span style={{ fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, at(scene, 2, 0.6), 10) }}>which survive?</span>
      </div>
    </>
  );
};

// ============================================================ pause cards
const makePause = (withChoices: boolean, prompt: string, segs: Record<string, Spec>, lock = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Pent cx={430} cy={510} r={175} segs={segs} />
      </Stage>
      <Text x={80} y={130} w={1000} size={50} weight={800} style={fadeUp(f, 6)}>{prompt}</Text>
      {withChoices && <ChoiceRow x={80} y={760} o={ease(f, 12, 10)} />}
      {lock && <Tag x={80} y={790} color={RED} size={44} style={fadeUp(f, 14)}>A B must be red</Tag>}
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-point
const CX = 570;
const CY = 450;
const R1 = 230;
const Rule: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1060, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
};

const SolPoint: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pts(CX, CY, R1);
  const segs: Record<string, Spec> = {};
  const tris: { k: string; c: string; o: number; outline?: number }[] = [];
  const glow: Record<string, number> = {};
  // L1
  const l1 = at(scene, 0, 0.2);
  if (f < at(scene, 5, 0)) glow.A = pulse(f, l1, at(scene, 1, 0.1)) + (f >= at(scene, 1, 0.1) ? 0.001 : 0);
  // L2: four segments from A, one by one
  const l2 = at(scene, 1, 0);
  ['AB', 'AC', 'AD', 'AE'].forEach((k, i) => {
    const t = at(scene, 1, 0.2 + 0.2 * i);
    if (f >= t && f < at(scene, 2, 0)) segs[k] = { c: VIO, w: 8 + 6 * (1 - ease(f, t + 8, 12)) };
  });
  void l2;
  // L3: AB AC AD red
  ['AB', 'AC', 'AD'].forEach((k, i) => {
    const t = at(scene, 2, 0.55 + 0.14 * i);
    if (f >= t) segs[k] = { c: RED, p: ease(f, t, 8) };
  });
  // L4
  const dashOn = ease(f, at(scene, 3, 0.18), 10);
  const bcT = at(scene, 3, 0.45);
  const bcOff = at(scene, 3, 0.96);
  const phase4 = f >= at(scene, 3, 0) && f < at(scene, 4, 0);
  if (phase4) {
    ['BC', 'BD', 'CD'].forEach((k) => (segs[k] = { c: VIO, dash: true, w: 6, o: dashOn }));
    if (f >= bcT && f < bcOff) {
      segs.BC = { c: RED, w: 10 };
      tris.push({ k: 'ABC', c: RED, o: ease(f, bcT, 8), outline: 1 });
    }
  }
  // L5
  const phase5 = f >= at(scene, 4, 0) && f < at(scene, 5, 0);
  if (phase5) {
    ['BC', 'BD', 'CD'].forEach((k, i) => {
      const t = at(scene, 4, 0.42 + 0.1 * i);
      segs[k] = f >= t ? { c: BLUE, p: ease(f, t, 8) } : { c: VIO, dash: true, w: 6, o: 0.5 };
    });
    tris.push({ k: 'BCD', c: BLUE, o: ease(f, at(scene, 4, 0.62), 8), outline: 1 });
  }
  // L6: back to grey (the red three go too)
  if (f >= at(scene, 5, 0) && f < at(scene, 6, 0)) {
    ['AB', 'AC', 'AD'].forEach((k) => delete segs[k]);
  }
  if (f >= at(scene, 3, 0) && f < at(scene, 5, 0)) {
    ['AB', 'AC', 'AD'].forEach((k) => (segs[k] = { c: RED }));
    delete segs.AE;
  }
  // L7
  if (f >= at(scene, 6, 0)) {
    glow.A = pulse(f, at(scene, 6, 0.05), at(scene, 6, 0.3));
    segs.AB = { c: RED, p: ease(f, at(scene, 6, 0.1), 8) };
    segs.AC = { c: RED, p: ease(f, at(scene, 6, 0.2), 8) };
    segs.AD = { c: BLUE, p: ease(f, at(scene, 6, 0.4), 8) };
    segs.AE = { c: BLUE, p: ease(f, at(scene, 6, 0.5), 8) };
  }
  const redX = phase4 && f >= bcT && f < bcOff ? ease(f, bcT + 6, 8) : 0;
  const blueX = phase5 ? ease(f, at(scene, 4, 0.7), 8) : 0;
  const cA = centroid(P, 'ABC');
  const cB = centroid(P, 'BCD');
  const chip = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 8));
  return (
    <>
      <Stage>
        <Pent cx={CX} cy={CY} r={R1} segs={segs} tris={tris} glow={glow} hot={f < at(scene, 1, 0) ? 'A' : undefined} />
        <XMark at={cA} size={70} opacity={redX} />
        <XMark at={cB} size={70} opacity={blueX} />
      </Stage>
      <Tag x={1060} y={170} color={VIO} style={{ opacity: chip(at(scene, 1, 0.15), at(scene, 2, 0)) }}>4 segments at A</Tag>
      <Tag x={1060} y={170} color={RED} style={{ opacity: chip(at(scene, 2, 0.1), at(scene, 3, 0)) }}>3 red?</Tag>
      <Tag x={1060} y={170} color={RED} style={{ opacity: chip(bcT + 6, at(scene, 4, 0)) }}>red triangle!</Tag>
      <Tag x={1060} y={170} color={BLUE} style={{ opacity: chip(at(scene, 4, 0.65), at(scene, 5, 0)) }}>blue triangle!</Tag>
      <Rule y={170} start={at(scene, 5, 0.25)}>
        no point has 3 <span style={{ color: RED }}>red</span>
      </Rule>
      <Rule y={270} start={at(scene, 5, 0.65)}>
        no point has 3 <span style={{ color: BLUE }}>blue</span>
      </Rule>
      <Text x={1060} y={420} w={820} size={46} weight={900} style={fadeUp(f, at(scene, 6, 0.6))}>
        4 = <span style={{ color: RED }}>2 red</span> + <span style={{ color: BLUE }}>2 blue</span> at EVERY point
      </Text>
    </>
  );
};

// ============================================================ sol1-loop
const SolLoop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pts(CX, CY, R1);
  const segs: Record<string, Spec> = {};
  const order = ['AB', 'BC', 'CD', 'DE', 'AE'];
  const t0 = at(scene, 1, 0.08);
  const dt = scene.lines[1].frames * 0.16;
  let walker: Pt | null = null;
  const path = ['A', 'B', 'C', 'D', 'E', 'A'];
  order.forEach((k, i) => {
    const p = clamp.extrapolateLeft ? Math.max(0, Math.min(1, (f - (t0 + i * dt)) / dt)) : 0;
    if (p > 0) segs[k] = { c: RED, p };
    if (p > 0 && p < 1) {
      const a = P[path[i]];
      const b = P[path[i + 1]];
      walker = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
    }
  });
  const star = at(scene, 5, 0.12);
  STAR.forEach((k, i) => (segs[k] = { c: BLUE, p: Math.max(0, Math.min(1, (f - (star + i * 18)) / 22)) }));
  const badge = (n: string, i: number) => {
    const p = P[n];
    const o = ease(f, at(scene, 0, 0.1 + 0.12 * i), 10);
    const dx = CX - p[0];
    const dy = CY - p[1];
    const d = Math.hypot(dx, dy);
    return (
      <div key={n} style={{ position: 'absolute', left: p[0] + (dx / d) * 80 - 60, top: p[1] + (dy / d) * 80 - 24, width: 120, textAlign: 'center', background: RED, color: '#fff', borderRadius: 999, fontSize: 36, fontWeight: 900, padding: '4px 0', opacity: o * (1 - ease(f, at(scene, 4, 0), 10)) }}>
        2 red
      </div>
    );
  };
  const right = ease(f, at(scene, 2, 0.05), 10) * (1 - ease(f, at(scene, 4, 0), 10));
  const xs3 = ease(f, at(scene, 2, 0.6), 8);
  const m4 = pts(1170, 640, 100);
  const four: Record<string, Spec> = { AB: { c: RED }, BC: { c: RED }, CD: { c: RED }, AD: { c: RED } };
  const tries = ease(f, at(scene, 3, 0.45), 10);
  const hotE = ease(f, at(scene, 3, 0.7), 8);
  const l5 = ease(f, at(scene, 4, 0.2), 10) * (1 - ease(f, at(scene, 5, 0), 8));
  const l6 = ease(f, at(scene, 5, 0.6), 10);
  return (
    <>
      <Stage>
        <Pent cx={CX} cy={CY} r={R1} segs={segs} />
        {walker && <circle cx={(walker as Pt)[0]} cy={(walker as Pt)[1]} r={19} fill={RED} stroke="#fff" strokeWidth={6} />}
        <g opacity={right}>
          <polygon points="1180,245 1090,400 1270,400" fill={RED} fillOpacity={0.2} stroke={RED} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, at(scene, 2, 0.3), 10)} />
          {[[1180, 245], [1090, 400], [1270, 400]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={12} fill={C.ink} />)}
          <XMark at={[1390, 330]} size={62} opacity={xs3} />
        </g>
        <g opacity={ease(f, at(scene, 3, 0.05), 10) * (1 - ease(f, at(scene, 4, 0), 10))}>
          <Pent cx={1170} cy={640} r={100} segs={{ ...four, BE: { c: RED, dash: true, o: tries, w: 7 }, CE: { c: RED, dash: true, o: tries, w: 7 } }} lblSize={48} lblD={46} dotR={11} glow={{ B: hotE, C: hotE }} />
          <XMark at={[1400, 650]} size={62} opacity={ease(f, at(scene, 3, 0.8), 8)} />
        </g>
        {void m4}
      </Stage>
      {['A', 'B', 'C', 'D', 'E'].map(badge)}
      <Text x={1440} y={290} w={430} size={42} weight={900} color={RED} style={{ opacity: xs3 * (1 - ease(f, at(scene, 4, 0), 10)) }}>red triangle</Text>
      <Text x={1440} y={590} w={450} size={36} weight={800} color={RED} style={{ opacity: ease(f, at(scene, 3, 0.75), 10) * (1 - ease(f, at(scene, 4, 0), 10)) }}>B and C already have 2</Text>
      <Tag x={1110} y={190} color={C.ink} size={36} style={{ opacity: right, left: 1480, top: 400 }}>3 points</Tag>
      <Tag x={1480} y={490} color={C.ink} size={36} style={{ opacity: ease(f, at(scene, 3, 0.05), 10) * (1 - ease(f, at(scene, 4, 0), 10)) }}>4 points + 5th</Tag>
      <Text x={CX} y={760} w={700} size={50} weight={900} color={RED} align="center" style={{ opacity: l5 }}>red loop = pentagon</Text>
      <Text x={CX} y={760} w={700} size={50} weight={900} color={BLUE} align="center" style={{ opacity: l6 }}>blue = star, no triangle</Text>
      <div style={{ position: 'absolute', left: 1060, top: 400, display: 'flex', alignItems: 'center', gap: 24, fontSize: 56, fontWeight: 900, ...fadeUp(f, at(scene, 6, 0.3)) }}>
        <span style={{ color: RED }}>red loop</span>
        <Tex tex="\rightleftarrows" size={64} />
        <span style={{ color: C.primary }}>good coloring</span>
      </div>
    </>
  );
};

// ============================================================ sol1-count
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 450;
  const PY = 550;
  const PR = 150;
  const L = 'ABCDE';
  const order = ['AB', 'BC', 'CD', 'DE', 'AE'];
  const segs: Record<string, Spec> = {};
  order.forEach((k, i) => (segs[k] = { c: RED, p: Math.max(0, Math.min(1, (f - (at(scene, 0, 0.3) + i * 20)) / 20)) }));
  const fac = ['5', '\\times 4', '\\times 3', '\\times 2', '\\times 1'];
  const shown = fac.filter((_, i) => f >= at(scene, 1, 0.12 + 0.13 * i)).join(' ');
  const eq = f >= at(scene, 1, 0.8) ? `${shown} = 120` : shown;
  const rot = ['ABCDE', 'BCDEA', 'CDEAB', 'DEABC', 'EABCD'];
  const fade5 = 1 - ease(f, at(scene, 4, 0.05), 10);
  const fr = ease(f, at(scene, 4, 0.2), 12);
  return (
    <>
      <Stage>
        {range(5).map((i) => (
          <rect key={i} x={110 + i * 135} y={170} width={115} height={120} rx={20} fill={C.card} stroke={f >= at(scene, 0, 0.1 + 0.14 * i) ? VIO : C.line} strokeWidth={6} />
        ))}
        <Pent cx={PX} cy={PY} r={PR} segs={segs} lblD={46} />
        <ArcArrow cx={PX} cy={PY} R={PR + 80} a0={160} a1={20} color={VIO} o={ease(f, at(scene, 3, 0.35), 10) * fade5} />
      </Stage>
      {range(5).map((i) => {
        const t = at(scene, 0, 0.1 + 0.14 * i);
        return (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 135, top: 170, width: 115, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: VIO, opacity: ease(f, t, 8), transform: `scale(${0.6 + 0.4 * ease(f, t, 8)})` }}>
            {L[i]}
          </div>
        );
      })}
      {eq && <div style={{ position: 'absolute', left: 980, top: 180, whiteSpace: 'nowrap' }}><Tex tex={eq} size={62} /></div>}
      <div style={{ position: 'absolute', left: 1000, top: 300, opacity: ease(f, at(scene, 2, 0.35), 10) * fade5 }}>
        {rot.map((s, i) => (
          <div key={s} style={{ fontSize: 46, fontWeight: 800, letterSpacing: 6, lineHeight: 1.22, opacity: ease(f, at(scene, 2, 0.3 + 0.08 * i), 8) }}>{s}</div>
        ))}
      </div>
      <Text x={1380} y={370} w={400} size={96} weight={900} color={VIO} style={{ opacity: ease(f, at(scene, 2, 0.75), 10) * fade5 }}>÷ 5</Text>
      <Text x={1000} y={620} w={600} size={56} weight={900} style={{ opacity: ease(f, at(scene, 3, 0.4), 10) * fade5 }}>ABCDE = AEDCB</Text>
      <Text x={1500} y={610} w={300} size={80} weight={900} color={VIO} style={{ opacity: ease(f, at(scene, 3, 0.8), 10) * fade5 }}>÷ 2</Text>
      <div style={{ position: 'absolute', left: 1000, top: 330, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', opacity: fr, transform: `translateY(${(1 - fr) * 20}px)` }}>
        <Tex tex="\dfrac{120}{5 \times 2}" size={110} />
        {f >= at(scene, 5, 0.25) && <Tex tex="= 12" size={110} color={C.green} />}
      </div>
      <Check x={1000} y={680} start={at(scene, 5, 0.5)}>Choice B</Check>
      <Answer x={1720} y={700} value="12" start={at(scene, 5, 0.9)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pts(CX, CY, R1);
  const segs: Record<string, Spec> = {};
  const dashOn = ease(f, at(scene, 1, 0.15), 10) * (1 - ease(f, at(scene, 2, 0.5), 8));
  ['AB', 'AC', 'AD', 'AE'].forEach((k, i) => {
    if (dashOn > 0) segs[k] = { c: VIO, dash: true, o: dashOn, p: ease(f, at(scene, 1, 0.1 + 0.12 * i), 10), w: 7 };
  });
  const red = at(scene, 2, 0.55);
  ['AB', 'AC'].forEach((k, i) => {
    if (f >= red + i * 10) segs[k] = { c: RED, p: ease(f, red + i * 10, 8) };
  });
  const glow: Record<string, number> = {};
  if (f < at(scene, 1, 0)) glow.A = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.9)) + 0.001;
  const gde = pulse(f, at(scene, 3, 0.15), at(scene, 4, 0.1));
  glow.D = gde;
  glow.E = gde;
  const br = ease(f, at(scene, 3, 0.4), 14) * (1 - ease(f, at(scene, 4, 0.4), 10));
  const m1 = pts(1260, 430, 105);
  const m2 = pts(1640, 430, 105);
  const mini = (cx: number, order: string) => {
    const s: Record<string, Spec> = {};
    for (let i = 0; i < 5; i++) {
      const a = order[i];
      const b = order[(i + 1) % 5];
      s[[a, b].sort().join('')] = { c: RED, w: 8 };
    }
    KEYS.forEach((k) => { if (!s[k]) s[k] = { c: BLUE, o: 0.3, w: 5 }; });
    return s;
  };
  const mo = ease(f, at(scene, 4, 0.12), 12);
  const mo2 = ease(f, at(scene, 4, 0.4), 12);
  void m1; void m2;
  return (
    <>
      <Stage>
        <Pent cx={CX} cy={CY} r={R1} segs={segs} glow={glow} hot={f < at(scene, 1, 0) ? 'A' : undefined}>
          <path d={`M ${P.B[0] + 10} ${P.B[1] + 30} Q ${CX - 330} ${CY + 40} ${P.C[0] + 6} ${P.C[1] - 36}`} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="10 14" strokeLinecap="round" opacity={br} />
        </Pent>
        <g opacity={mo}><Pent cx={1260} cy={450} r={100} segs={mini(1260, 'ABDEC')} grey={0} labels={1} lblD={46} dotR={11} lblSize={48} /></g>
        <g opacity={mo2}><Pent cx={1640} cy={450} r={100} segs={mini(1640, 'ABEDC')} grey={0} labels={1} lblD={46} dotR={11} lblSize={48} /></g>
      </Stage>
      <Tag x={1060} y={170} color={VIO} style={{ opacity: ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 2, 0.4), 8)) }}>pick 2 of 4</Tag>
      <div style={{ position: 'absolute', left: 1000, top: 150, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, at(scene, 2, 0.4)) }}>
        <Tex tex="\binom{4}{2} = 6" size={78} />
        <span style={{ fontSize: 40, fontWeight: 800, color: VIO, width: 380, lineHeight: 1.15 }}>A's partners: 6 ways</span>
      </div>
      <Text x={CX} y={760} w={660} size={44} weight={900} color={VIO} align="center" style={{ opacity: br }}>D and E go between B and C</Text>
      <Text x={1260} y={612} w={260} size={40} weight={900} color={RED} align="center" style={{ opacity: mo }}>A B D E C</Text>
      <Text x={1640} y={612} w={260} size={40} weight={900} color={RED} align="center" style={{ opacity: mo2 }}>A B E D C</Text>
      <Tag x={1380} y={665} color={VIO} style={fadeUp(f, at(scene, 4, 0.75))}>2 ways</Tag>
      <div style={{ position: 'absolute', left: 1000, top: 740, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 5, 0.25)) }}>
        <Tex tex="6 \times 2 = 12" size={70} color={C.green} />
        <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Card x={1490} y={725} w={380} h={105} border={C.primary} style={{ ...fadeUp(f, at(scene, 6, 0.3)), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900, textAlign: 'center', lineHeight: 1.15, padding: '0 14px', boxSizing: 'border-box', zIndex: 2 }}>No repeats to divide out</Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = 560;
  const cards = [
    { x: 60, y: 130, h: 300 },
    { x: 680, y: 130, h: 300 },
    { x: 1300, y: 130, h: 300 },
    { x: 1300, y: 460, h: 340 },
    { x: 60, y: 460, h: 300 },
  ];
  const st = (i: number) => fadeUp(f, at(scene, i, 0.05));
  const redLoop: Record<string, Spec> = Object.fromEntries(SIDES.map((k) => [k, { c: RED, w: 7 }]));
  const [c1, c2, c3, c4, c5] = cards;
  return (
    <>
      <Card {...c1} w={W} border={RED} style={st(0)} />
      <Card {...c2} w={W} border={RED} style={st(1)} />
      <Card {...c3} w={W} border={RED} style={st(2)} />
      <Card {...c4} w={W} border={RED} style={st(3)} />
      <Card {...c5} w={W} border={RED} style={st(4)} />
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.15), 12)}>
          <Pent cx={c1.x + 150} cy={c1.y + 200} r={58} segs={redLoop} labels={0} dotR={8} grey={0} />
          <ArcArrow cx={c1.x + 150} cy={c1.y + 200} R={96} a0={200} a1={340} color={VIO} w={7} />
          <ArcArrow cx={c1.x + 150} cy={c1.y + 200} R={96} a0={160} a1={20} color={C.primary} w={7} />
        </g>
        <g opacity={ease(f, at(scene, 3, 0.2), 12)}>
          <Pent cx={c4.x + 120} cy={c4.y + 170} r={62} segs={GOOD} labels={0} dotR={8} grey={0} />
          <Pent cx={c4.x + 440} cy={c4.y + 170} r={62} segs={Object.fromEntries(KEYS.map((k) => [k, { c: SIDES.includes(k) ? BLUE : RED, w: 7 }]))} labels={0} dotR={8} grey={0} />
        </g>
        <g opacity={ease(f, at(scene, 4, 0.2), 12)}>
          <Pent cx={c5.x + 130} cy={c5.y + 165} r={62} labels={0} dotR={8} />
        </g>
      </Stage>
      {/* 1 */}
      <div style={{ position: 'absolute', left: c1.x + 28, top: c1.y + 18, ...st(0) }}><Tex tex="24 = 120 \div 5" size={62} /></div>
      <Tag x={c1.x + 270} y={c1.y + 150} color={RED} size={34} w={250} style={{ opacity: ease(f, at(scene, 0, 0.55), 10) }}>same loop twice</Tag>
      {/* 2 */}
      <div style={{ position: 'absolute', left: c2.x + 28, top: c2.y + 18, ...st(1) }}><Tex tex="60 = 120 \div 2" size={62} /></div>
      <div style={{ position: 'absolute', left: c2.x + 28, top: c2.y + 110, width: 510, fontSize: 36, fontWeight: 800, letterSpacing: 3, lineHeight: 1.4, opacity: ease(f, at(scene, 1, 0.45), 10) }}>
        ABCDE &nbsp;BCDEA &nbsp;CDEAB<br />DEABC &nbsp;EABCD
      </div>
      <Tag x={c2.x + 28} y={c2.y + 225} color={RED} size={34} style={{ opacity: ease(f, at(scene, 1, 0.65), 10) }}>same loop, new start</Tag>
      {/* 3 */}
      <div style={{ position: 'absolute', left: c3.x + 28, top: c3.y + 18, ...st(2) }}><Tex tex="30 = 60 \div 2" size={62} /></div>
      <div style={{ position: 'absolute', left: c3.x + 28, top: c3.y + 120, opacity: ease(f, at(scene, 2, 0.5), 10) }}><Tex tex="\text{red} \rightleftarrows \text{blue}" size={56} /></div>
      <Tag x={c3.x + 28} y={c3.y + 225} color={RED} size={34} style={{ opacity: ease(f, at(scene, 2, 0.7), 10) }}>halved for swapping colors</Tag>
      {/* 4 */}
      <Text x={c4.x + 280} y={c4.y + 110} w={130} size={36} weight={900} color={VIO} align="center" style={{ opacity: ease(f, at(scene, 3, 0.45), 10) }}>swap</Text>
      <div style={{ position: 'absolute', left: c4.x + 250, top: c4.y + 150, opacity: ease(f, at(scene, 3, 0.45), 10) }}><Tex tex="\rightleftarrows" size={56} /></div>
      <Tag x={c4.x + 28} y={c4.y + 268} color={RED} size={34} style={{ opacity: ease(f, at(scene, 3, 0.7), 10) }}>different coloring</Tag>
      {/* 5 */}
      <div style={{ position: 'absolute', left: c5.x + 28, top: c5.y + 20, fontSize: 40, fontWeight: 900, ...st(4) }}>10 = segments = triangles</div>
      <div style={{ position: 'absolute', left: c5.x + 290, top: c5.y + 110, opacity: ease(f, at(scene, 4, 0.5), 10) }}><Tex tex="\binom{5}{3} = 10" size={56} /></div>
      <Tag x={c5.x + 28} y={c5.y + 225} color={RED} size={34} style={{ opacity: ease(f, at(scene, 4, 0.7), 10) }}>not a count of colorings</Tag>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pts(CX, CY, R1);
  const t = at(scene, 1, 0.12);
  const mid: Pt = [(P.A[0] + P.B[0]) / 2, (P.A[1] + P.B[1]) / 2];
  const lk = ease(f, t + 8, 10);
  return (
    <>
      <Stage>
        <Pent cx={CX} cy={CY} r={R1} segs={{ AB: { c: RED, p: ease(f, t, 10), w: 10 } }} />
        {lk > 0 && (
          <g opacity={lk} transform={`translate(${mid[0] + 40} ${mid[1] - 46})`}>
            <rect x={-26} y={-6} width={52} height={42} rx={8} fill={C.ink} />
            <path d="M -15 -6 V -20 A 15 15 0 0 1 15 -20 V -6" fill="none" stroke={C.ink} strokeWidth={8} />
            <circle cx={0} cy={14} r={6} fill="#fff" />
          </g>
        )}
      </Stage>
      <Tag x={1060} y={190} color={C.primary} size={44} style={fadeUp(f, at(scene, 0, 0.5))}>no one-color triangle</Tag>
      <Tag x={1060} y={320} color={RED} size={44} style={fadeUp(f, t + 8)}>A B must be red</Tag>
      <Text x={1060} y={450} w={800} size={60} weight={900} color={VIO} style={fadeUp(f, at(scene, 1, 0.55))}>How many colorings now?</Text>
    </>
  );
};

// ============================================================ variant-answer
const Slot: React.FC<{ x: number; y: number; label?: string; o: number }> = ({ x, y, label, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 120, borderRadius: 20, background: C.card, border: `6px solid ${label ? RED : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: RED, opacity: o }}>
    {label ?? ''}
  </div>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slots = ['A', 'B', '', '', '', 'A'];
  const sx = (i: number) => 1010 + i * 140;
  const left = 1 - ease(f, at(scene, 4, 0.02), 10);
  const hov = ['C', 'D', 'E'];
  const flip = ease(f, at(scene, 4, 0.55), 12);
  const swapped: Record<string, Spec> = Object.fromEntries(KEYS.map((k) => [k, { c: SIDES.includes(k) ? BLUE : RED, w: 7 }]));
  const ab = (c: string): Record<string, Spec> => ({ AB: { c, w: 12 } });
  return (
    <>
      <Stage>
        <Pent cx={CX} cy={CY} r={R1} segs={{ AB: { c: RED, w: 10 } }} />
        <g opacity={ease(f, at(scene, 4, 0.05), 12)}>
          <Pent cx={1250} cy={340} r={100} segs={{ ...GOOD, ...Object.fromEntries(KEYS.map((k) => [k, { c: GOOD[k].c, w: 7 }])) }} labels={0} dotR={10} grey={0} />
          <Pent cx={1640} cy={340} r={100} segs={{ ...swapped, ...(flip > 0.5 ? ab(BLUE) : {}) }} labels={0} dotR={10} grey={0} />
        </g>
      </Stage>
      <Tag x={1010} y={150} color={RED} size={42} style={{ opacity: left * ease(f, at(scene, 0, 0.3), 10) }}>good coloring = red loop</Tag>
      <Text x={1010} y={250} w={840} size={50} weight={900} style={{ opacity: left * ease(f, at(scene, 0, 0.6), 10) }}>the loop uses A B</Text>
      {slots.map((s, i) => <Slot key={i} x={sx(i)} y={400} label={s || undefined} o={left * ease(f, at(scene, 1, 0.1 + 0.05 * i), 10)} />)}
      {hov.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: sx(2 + i), top: 320 + 10 * Math.sin((f + i * 9) / 7), width: 110, textAlign: 'center', fontSize: 60, fontWeight: 900, color: VIO, opacity: left * ease(f, at(scene, 1, 0.55), 10) }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 1010, top: 560, opacity: left * ease(f, at(scene, 2, 0.3), 10) }}><Tex tex="3 \times 2 \times 1" size={80} /></div>
      {f >= at(scene, 3, 0.05) && <div style={{ position: 'absolute', left: 1450, top: 560, opacity: left }}><Tex tex="= 6" size={80} color={C.green} /></div>}
      <Answer x={1700} y={700} value="6" start={at(scene, 3, 0.7)} chime={CHIME} />
      <Text x={1250} y={470} w={260} size={36} weight={900} color={RED} align="center" style={{ opacity: ease(f, at(scene, 4, 0.1), 10) }}>A B red</Text>
      <Text x={1640} y={470} w={260} size={36} weight={900} color={BLUE} align="center" style={{ opacity: flip }}>A B blue</Text>
      <div style={{ position: 'absolute', left: 1385, top: 300, opacity: ease(f, at(scene, 4, 0.3), 10) }}><Tex tex="\rightleftarrows" size={60} /></div>
      <div style={{ position: 'absolute', left: 1010, top: 620, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 5, 0.45)) }}>
        <Tex tex="12 \div 2 = 6" size={76} color={C.green} />
        <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={90} y={140} w={830} h={640} border={C.primary} style={fadeUp(f, at(scene, 0, 0.1))} />
      <Card x={1000} y={140} w={830} h={640} border={C.primary} style={fadeUp(f, at(scene, 1, 0.05))} />
      <Stage>
        <Pent cx={505} cy={560} r={125} segs={Object.fromEntries(['AB', 'AC', 'AD', 'AE'].map((k) => [k, { c: VIO, w: 9 }]))} grey={ease(f, at(scene, 0, 0.4), 12)} lblD={48} />
        <g opacity={ease(f, at(scene, 1, 0.3), 14)}>
          <Pent cx={1415} cy={560} r={125} segs={GOOD} grey={0} lblD={48} />
        </g>
      </Stage>
      <Text x={505} y={170} w={750} size={52} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.15))}>Avoid a pattern? Zoom in on one point first.</Text>
      <Text x={1415} y={170} w={750} size={50} weight={900} align="center" style={fadeUp(f, at(scene, 1, 0.1))}>
        <span style={{ color: RED }}>2 red</span> + <span style={{ color: BLUE }}>2 blue</span> at every point → count the loops
      </Text>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(true, 'How many colorings have no one-color triangle?', {}),
  'sol1-point': SolPoint,
  'sol1-loop': SolLoop,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(false, 'Segment A B must be red. How many colorings now?', { AB: { c: RED, w: 10 } }, true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the unfinished puzzle (two star segments left grey with "?"), no answer.
export const Thumb: React.FC = () => {
  const P = pts(340, 340, 235);
  const segs: Record<string, Spec> = {};
  KEYS.forEach((k) => {
    if (k === 'AC' || k === 'BD') {
      segs[k] = { c: '#aab1bb', w: 12, dash: true };
      return;
    }
    segs[k] = { c: SIDES.includes(k) ? RED : BLUE, w: 14 };
  });
  const mid = (k: string): Pt => [(P[k[0]][0] + P[k[1]][0]) / 2, (P[k[0]][1] + P[k[1]][1]) / 2];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: C.red }}>Escape?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Pent cx={340} cy={340} r={235} segs={segs} labels={0} dotR={20} grey={1} />
        {void mid}
        <Lbl p={mid('AC')} text="?" size={96} color={C.ink} />
        <Lbl p={mid('BD')} text="?" size={96} color={C.ink} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
