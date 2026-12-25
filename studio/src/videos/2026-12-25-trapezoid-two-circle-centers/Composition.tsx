import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-trapezoid-two-circle-centers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // inner circle + its center
const PUR = C.violet; // outer circle + its center
const INK = C.ink;
const ORG = '#f97316'; // test spot, equal marks
const BLU = C.blue;
const AMB = C.amber;
const OK = C.green;
const RED = C.red;
const GREY = '#9aa1b0';

// ---------- geometry (brief.md; maths plane, y up, origin = middle of the long base) ----------
type View = { ox: number; oy: number; s: number };
type Trap = { p: number; q: number; H: number; yi: number; ri: number; yo: number; ro: number };
const MAIN: View = { ox: 480, oy: 360, s: 34 };
const ZOOM: View = { ox: 490, oy: 640, s: 48 };
const VAR: View = { ox: 480, oy: 520, s: 10 };
const T1: Trap = { p: 1, q: 9, H: 6, yi: 3, ri: 3, yo: -11 / 3, ro: Math.sqrt(850 / 9) };
const T2: Trap = { p: 8, q: 32, H: 32, yi: 16, ri: 16, yo: 1, ro: Math.sqrt(1025) };
const PX = (v: View) => (x: number, y: number): Pt => [v.ox + v.s * x, v.oy - v.s * y];

const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const unit = (p: Pt): Pt => { const l = Math.hypot(p[0], p[1]); return [p[0] / l, p[1] / l]; };
const perp = (p: Pt): Pt => [-p[1], p[0]];
const pt = (p: Pt) => `${p[0]} ${p[1]}`;

// ---------- SVG pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number; w?: number }> = ({ p, tex, color = INK, size = 52, o = 1, w = 420 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - w / 2} y={p[1] - 70} width={w} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );
const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.54 + 44;
  const h = size * 1.15 + 16;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};
const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = INK, o = 1, r = 12 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);
const Ring: React.FC<{ p: Pt; t: number; color: string; r0?: number }> = ({ p, t, color, r0 = 20 }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={r0 + 40 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; o?: number }> = ({ a, b, n = 1, color = INK, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b), d = unit(sub(b, a)), nn = perp(d);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c0 = add(m, [d[0] * (i - (n - 1) / 2) * 16, d[1] * (i - (n - 1) / 2) * 16]);
        return <Seg key={i} a={add(c0, [nn[0] * 17, nn[1] * 17])} b={sub(c0, [nn[0] * 17, nn[1] * 17])} color={color} w={7} />;
      })}
    </g>
  );
};
const Chev: React.FC<{ p: Pt; color?: string; o?: number }> = ({ p, color = INK, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${p[0] - 12} ${p[1] - 14} L ${p[0] + 4} ${p[1]} L ${p[0] - 12} ${p[1] + 14} M ${p[0] - 2} ${p[1] - 14} L ${p[0] + 14} ${p[1]} L ${p[0] - 2} ${p[1] + 14}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
/** Square corner mark at v; legs run toward a and b. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; L?: number; color?: string; o?: number; w?: number }> = ({ v, a, b, L = 40, color = RED, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, v)), d2 = unit(sub(b, v));
  const p1 = add(v, [d1[0] * L, d1[1] * L]), p3 = add(v, [d2[0] * L, d2[1] * L]), p2 = add(p1, [d2[0] * L, d2[1] * L]);
  return <path d={`M ${pt(p1)} L ${pt(p2)} L ${pt(p3)}`} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={o} />;
};
const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number; stroke?: string; sw?: number }> = ({ pts, fill, o = 1, stroke, sw = 7 }) =>
  o <= 0 ? null : <path d={`M ${pts.map(pt).join(' L ')} Z`} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeLinejoin="round" />;
/** "]" bracket whose arms point left, from y1 to y2 at x. */
const Bracket: React.FC<{ x: number; y1: number; y2: number; color: string; o?: number }> = ({ x, y1, y2, color, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${x - 22} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x - 22} ${y2}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** The trapezoid with its two circles. ci / co = draw progress of the inner / outer circle; ciOp fades the inner one. */
type FigProps = {
  v: View; t: Trap; ci?: number; co?: number; ciOp?: number; coOp?: number; fold?: number; foldGlow?: number;
  gi?: number; go?: number; cdot?: number[]; cring?: number[]; dotI?: number; dotO?: number; dr?: number; foldTo?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ v, t, ci = 1, co = 1, ciOp = 1, coOp = 1, fold = 0, foldGlow = 0, gi = 0, go = 0, cdot = [0, 0, 0, 0], cring = [0, 0, 0, 0], dotI = 0, dotO = 0, dr = 12, foldTo, children }) => {
  const p = PX(v);
  const tl = p(-t.p, t.H), tr = p(t.p, t.H), br = p(t.q, 0), bl = p(-t.q, 0);
  const cI = p(0, t.yi), cO = p(0, t.yo);
  const rI = t.ri * v.s, rO = t.ro * v.s;
  const circ = (c: Pt, r: number, prog: number, color: string, w: number, op: number, fillA = 0) =>
    prog <= 0 ? null : (
      <g opacity={op}>
        {fillA > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill={color} opacity={fillA * Math.min(1, prog * 1.5)} />}
        <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
      </g>
    );
  const foldY1 = t.H + 0.7, foldY2 = foldTo ?? t.yo - t.ro - 0.4;
  return (
    <g>
      {gi > 0 && <circle cx={cI[0]} cy={cI[1]} r={rI} fill="none" stroke={GRN} strokeWidth={28} opacity={0.35 * gi} />}
      {go > 0 && <circle cx={cO[0]} cy={cO[1]} r={rO} fill="none" stroke={PUR} strokeWidth={28} opacity={0.35 * go} />}
      {circ(cI, rI, ci, GRN, 7, ciOp, 0.13)}
      {circ(cO, rO, co, PUR, 8, coOp)}
      <path d={`M ${pt(tl)} L ${pt(tr)} L ${pt(br)} L ${pt(bl)} Z`} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {foldGlow > 0 && <Seg a={p(0, foldY1)} b={p(0, foldY2)} color={ORG} w={26} o={0.35 * foldGlow} />}
      <Seg a={p(0, foldY1)} b={p(0, foldY2)} color={GREY} w={5} o={fold} dash="14 11" />
      {children}
      {[tl, tr, br, bl].map((c, i) => <Dot key={i} p={c} color={PUR} o={cdot[i]} r={dr} />)}
      {[tl, tr, br, bl].map((c, i) => <Ring key={`r${i}`} p={c} t={cring[i]} color={PUR} />)}
      <Dot p={cI} color={GRN} o={dotI} r={dr} />
      <Dot p={cO} color={PUR} o={dotO} r={dr} />
    </g>
  );
};

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1010, size = 54, color = INK, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1010, y, w = 870, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const T = (s: string, size = 44, color?: string) => <Tex tex={s} size={size} color={color} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 78 : 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const CHT = ['\\dfrac{2}{3}', '3', '\\dfrac{11}{3}', '\\dfrac{20}{3}', '9'];
const Chs: React.FC<{ x?: number; y: number; start: (i: number) => number; hi?: number; hs?: number; bad?: number; bs?: number; size?: number; w?: number }> = ({ x = 1010, y, start, hi, hs = 0, bad, bs = 0, size = 50, w = 870 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHT.map((c, i) => {
        const on = i === hi ? ease(f, hs, 10) : 0;
        const no = i === bad ? ease(f, bs, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : INK, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, border: no > 0 ? `5px solid ${RED}` : '5px solid transparent' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.64 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : INK} />
            {no > 0 && <span style={{ color: RED, fontSize: size * 0.9, opacity: no }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};
const BoxRow: React.FC<{ y: number; start: number; done?: number; children: React.ReactNode }> = ({ y, start, done, children }) => {
  const f = useCurrentFrame();
  const d = done === undefined ? 0 : ease(f, done, 8);
  return (
    <div style={{ position: 'absolute', left: 1010, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, ...fadeUp(f, start) }}>
      <svg width={58} height={58} viewBox="0 0 58 58">
        <rect x={4} y={4} width={50} height={50} rx={12} fill={d > 0 ? GRN : C.card} stroke={d > 0 ? GRN : GREY} strokeWidth={5} />
        {d > 0 && <path d="M14 30 L25 41 L44 17" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={d} />}
      </svg>
      {children}
    </div>
  );
};
const Cross: React.FC<{ s?: number }> = ({ s = 52 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const CHK = '✓';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g1 = win(f, c(1, 0.05), c(1, 0.45)) * (0.7 + 0.3 * Math.sin(f / 3));
  const g2 = win(f, c(1, 0.5), c(1, 0.9)) * (0.7 + 0.3 * Math.sin(f / 3));
  const bump = pop(f, c(0, 0.25));
  return (
    <>
      <div style={{ position: 'absolute', left: 1180, top: 250, transform: `scale(${bump})`, transformOrigin: '0 50%', opacity: Math.min(1, bump) }}>
        <Tex tex={'\\dfrac{2}{3}'} size={170} color={RED} />
      </div>
      <div style={{ position: 'absolute', left: 1480, top: 270, opacity: ease(f, c(0, 0.75), 8), transform: `scale(${0.6 + 0.4 * ease(f, c(0, 0.75), 8)})` }}><Cross s={150} /></div>
      <Chip x={1180} y={715} start={c(0, 0.8)} color={RED} size={56}>wrong!</Chip>
      <Stage>
        <Fig v={MAIN} t={T1} gi={g1} go={g2} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = PX(MAIN);
  const tl = p(-1, 6), tr = p(1, 6), br = p(9, 0), bl = p(-9, 0);
  const pr = (k: number) => lin(f, c(3, 0.45 + 0.07 * k), c(3, 0.7 + 0.07 * k));
  return (
    <>
      <Card y={96} start={4} size={39} w={870}>
        An isosceles trapezoid has bases of lengths <Mark on={c(2, 0.15)}>{T('2', 39)}</Mark> and <Mark on={c(2, 0.55)}>{T('18', 39)}</Mark>, and a circle can be drawn inside it touching all four sides. What is the <Mark on={c(4, 0.1)}>distance between the center</Mark> of that circle and the center of the circle that passes through all four corners of the trapezoid?
      </Card>
      <Chs y={480} start={(i) => 14 + i * 5} />
      <Card y={640} w={870} start={c(4, 0.15)} border={ORG} size={46}>
        <span style={{ opacity: 0.55 + 0.45 * Math.sin(f / 5) ** 2 }}>distance between the centers = <span style={{ color: ORG }}>?</span></span>
      </Card>
      <Stage>
        <Fig v={MAIN} t={T1} ci={ease(f, c(3, 0.05), 40)} co={ease(f, c(3, 0.4), 50)} cdot={[0, 1, 2, 3].map((k) => ease(f, c(3, 0.45 + 0.07 * k), 6))} cring={[0, 1, 2, 3].map(pr)}>
          <Ticks a={tr} b={br} color={ORG} o={ease(f, c(1, 0.3), 8)} />
          <Ticks a={tl} b={bl} color={ORG} o={ease(f, c(1, 0.3), 8)} />
          <Chev p={p(0.5, 6)} o={ease(f, c(1, 0.6), 8)} />
          <Chev p={p(-4.5, 0)} o={ease(f, c(1, 0.6), 8)} />
          <Lbl p={add(p(0, 6), [0, -62])} text="2" size={56} color={INK} o={ease(f, c(2, 0.15), 8)} />
          <Lbl p={add(p(4.5, 0), [0, 52])} text="18" size={56} color={INK} o={ease(f, c(2, 0.55), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g1 = win(f, c(0, 0.2), c(0, 0.5)) * (0.7 + 0.3 * Math.sin(f / 3));
  const g2 = win(f, c(0, 0.5), c(0, 0.8)) * (0.7 + 0.3 * Math.sin(f / 3));
  return (
    <>
      <Chip x={1010} y={130} start={c(0, 0.2)} color={GRN} size={50}>inner circle</Chip>
      <Chip x={1010} y={240} start={c(0, 0.5)} color={PUR} size={50}>outer circle</Chip>
      <Card y={370} w={620} start={c(0, 0.78)} border={ORG} size={52}>gap = <span style={{ color: ORG }}>?</span></Card>
      <BoxRow y={560} start={c(1, 0.1)}>inner center</BoxRow>
      <BoxRow y={660} start={c(1, 0.4)}>outer center</BoxRow>
      <Stage>
        <Fig v={MAIN} t={T1} gi={g1} go={g2} />
      </Stage>
    </>
  );
};

const PauseBody: React.FC<{ scene: Scene; t: Trap; v: View; text: React.ReactNode; choices?: boolean }> = ({ scene, t, v, text, choices }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 1010, top: 92, width: 870, fontSize: 44, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>{text}</div>
      {choices && <Chs y={168} start={(i) => 10 + i * 5} size={50} />}
      <Countdown scene={scene} seconds={5} x={1445} y={choices ? 588 : 540} tick={TICK} />
      <Stage>
        <Fig v={v} t={t} />
      </Stage>
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <PauseBody scene={scene} t={T1} v={MAIN} choices text={<>Bases {T('2', 44)} and {T('18', 44)}. Gap between centers?</>} />
);

const Leg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN), z = PX(ZOOM);
  const oa = 1 - ease(f, c(2, 0) - 8, 8);
  const ob = ease(f, c(2, 0) - 4, 8);
  const flip = lin(f, c(0, 0.25), c(0, 0.85));
  const sx = Math.cos(Math.PI * flip);
  const half = [m(0, 6), m(-1, 6), m(-9, 0), m(0, 0)];
  const flip2 = lin(f, c(1, 0.05), c(1, 0.6));
  const sx2 = Math.cos(Math.PI * flip2);
  const rI = T1.ri * MAIN.s, rO = T1.ro * MAIN.s;
  const arc = (top: Pt, bot: Pt, r: number) => `M ${pt(top)} A ${r} ${r} 0 0 0 ${pt(bot)}`;
  const flipT = (k: number) => `translate(${MAIN.ox} 0) scale(${k} 1) translate(${-MAIN.ox} 0)`;
  // zoom points
  const zt = z(1, 6), zb = z(9, 0), zt0 = z(0, 6), zb0 = z(0, 0), tp = z(9 / 5, 27 / 5);
  const out: Pt = [0.6, -0.8];
  const lab = (a: Pt, b: Pt, d = 46): Pt => add(mid(a, b), [out[0] * d, out[1] * d]);
  return (
    <>
      <Eq y={150} tex={'1 + 9 = 10'} start={c(4, 0.5)} size={64} />
      <Stage>
        <g opacity={oa}>
          <Fig v={MAIN} t={T1} fold={ease(f, c(0, 0.05), 20)} foldGlow={win(f, c(1, 0.6), c(1, 0.98)) * (0.7 + 0.3 * Math.sin(f / 3))}>
            {flip > 0 && flip < 1 && <Poly pts={half} fill="rgba(123,97,255,0.25)" stroke={PUR} sw={5} o={0.8} />}
            {flip > 0 && <g transform={flipT(sx)}><Poly pts={half} fill="rgba(123,97,255,0.22)" stroke={PUR} sw={5} o={ease(f, c(0, 0.2), 6) * (1 - ease(f, c(0, 0.97), 6))} /></g>}
            {flip2 > 0 && (
              <g transform={flipT(sx2)} opacity={ease(f, c(1, 0.02), 6) * (1 - ease(f, c(1, 0.62), 6))}>
                <path d={arc(m(0, 6), m(0, 0), rI)} fill="none" stroke={GRN} strokeWidth={9} />
                <path d={arc(m(0, T1.yo + T1.ro), m(0, T1.yo - T1.ro), rO)} fill="none" stroke={PUR} strokeWidth={9} />
              </g>
            )}
          </Fig>
        </g>
        <g opacity={ob}>
          <Fig v={ZOOM} t={T1} co={0} fold={1} foldTo={-0.2}>
            <Seg a={zt0} b={zt} color={ORG} w={14} o={ease(f, c(2, 0.15), 8)} />
            <Seg a={zb0} b={zb} color={BLU} w={14} o={ease(f, c(2, 0.55), 8)} />
            <Lbl p={add(z(0.5, 6), [0, -52])} text="1" size={56} color={ORG} o={ease(f, c(2, 0.2), 8)} />
            <Lbl p={add(z(4.5, 0), [0, 56])} text="9" size={56} color={BLU} o={ease(f, c(2, 0.6), 8)} />
            {[zt0, zb0, tp].map((q, i) => <Dot key={i} p={q} color={INK} r={9} o={ease(f, c(3, 0.05), 6)} />)}
            <Ticks a={zt0} b={zt} n={1} color={ORG} o={ease(f, c(3, 0.15), 8)} />
            <Ticks a={zt} b={tp} n={1} color={ORG} o={ease(f, c(3, 0.3), 8)} />
            <Ticks a={zb0} b={zb} n={2} color={BLU} o={ease(f, c(3, 0.55), 8)} />
            <Ticks a={tp} b={zb} n={2} color={BLU} o={ease(f, c(3, 0.7), 8)} />
            <Ring p={zt} t={lin(f, c(3, 0.1), c(3, 0.35))} color={ORG} />
            <Ring p={zb} t={lin(f, c(3, 0.5), c(3, 0.75))} color={BLU} />
            <Lbl p={lab(zt, tp)} text="1" size={56} color={ORG} o={ease(f, c(4, 0.1), 8)} />
            <Lbl p={lab(tp, zb)} text="9" size={56} color={BLU} o={ease(f, c(4, 0.1), 8)} />
          </Fig>
        </g>
      </Stage>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const z = PX(ZOOM);
  const a = z(1, 6), b = z(1, 0), d = z(9, 0);
  const slide = lin(f, c(2, 0.15), c(2, 0.6));
  const x = 1 - slide;
  const fade1 = 1 - ease(f, c(2, 0.15), 6);
  return (
    <>
      <Eq y={130} tex={'10^2 - 8^2 = 36'} start={c(1, 0.12)} size={58} />
      <Eq y={235} tex={'\\text{height} = 6'} start={c(1, 0.5)} size={60} color={ORG} />
      <BoxRow y={420} start={c(0, 0.9)} done={c(3, 0.75)}>inner center<span style={{ color: GRN, marginLeft: -22, opacity: ease(f, c(3, 0.35), 8) }}>: 3 above</span></BoxRow>
      <Stage>
        <Fig v={ZOOM} t={T1} co={0} fold={1} foldTo={-0.2} dotI={ease(f, c(3, 0.5), 6)}>
          <Poly pts={[a, b, d]} fill="rgba(60,131,246,0.16)" o={ease(f, c(0, 0.35), 10) * fade1} />
          <Seg a={a} b={b} color={BLU} w={9} dash="14 10" o={ease(f, c(0, 0.2), 10) * fade1} />
          <RightMark v={b} a={a} b={d} L={40} color={RED} o={ease(f, c(0, 0.5), 8) * fade1} />
          <TexL p={add(z(5, 0), [0, 86])} tex={'9 - 1 = 8'} size={56} color={BLU} o={ease(f, c(0, 0.65), 8)} w={460} />
          <Lbl p={z(1.75, 3)} text="6" size={56} color={ORG} o={ease(f, c(1, 0.5), 8) * fade1} />
          <Seg a={z(x, 6)} b={z(x, 0)} color={ORG} w={13} o={ease(f, c(2, 0.05), 6)} />
          <Lbl p={z(-0.8, 4.5)} text="6" size={56} color={ORG} o={ease(f, c(2, 0.6), 8)} />
          <Seg a={z(0, 0)} b={z(0, 3)} color={GRN} w={14} o={ease(f, c(3, 0.2), 8)} />
          <Lbl p={z(0.8, 1.5)} text="3" size={56} color={GRN} o={ease(f, c(3, 0.3), 8)} />
          <Ring p={z(0, 3)} t={lin(f, c(3, 0.5), c(3, 0.8))} color={GRN} />
        </Fig>
      </Stage>
    </>
  );
};

const Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN);
  const tr = m(1, 6), br = m(9, 0);
  const ty = interpolate(f, [c(3, 0.1), c(3, 0.28), c(3, 0.46), c(3, 0.6), c(4, 0.28)], [0, 1, 0, 0, -11 / 3], clamp);
  const tp = m(0, ty);
  const purple = ease(f, c(4, 0.28), 6);
  const dotColor = purple > 0.5 ? PUR : ORG;
  const pulse = (k: number) => lin(f, c(0, 0.25 + 0.1 * k), c(0, 0.6 + 0.1 * k));
  const legs = ease(f, c(2, 0.15), 8) * (1 - ease(f, c(3, 0.0), 6));
  const flash = win(f, c(4, 0.35), c(4, 0.9));
  return (
    <>
      <Card y={110} start={c(0, 0.4)} size={46}>Same distance to <b>every</b> corner</Card>
      <Eq y={230} tex={'\\sqrt{1^2 + 6^2} = \\sqrt{37} \\approx 6.1'} start={c(2, 0.65)} size={54} color={ORG} />
      <Eq y={335} tex={'6.1 < 9'} start={c(3, 0.05)} size={60} color={RED} />
      <Chip x={1010} y={440} start={c(3, 0.12)} color={RED} size={48}>top corner: too close</Chip>
      <Stage>
        <Fig v={MAIN} t={T1} ciOp={0.18} cdot={[1, 1, 1, 1]} cring={[0, 1, 2, 3].map(pulse)} go={win(f, c(0, 0.3), c(0, 0.9)) * 0.7}>
          {/* test spot */}
          <Seg a={m(0, ty)} b={br} color={dotColor} w={10} o={ease(f, c(1, 0.3), 8)} />
          <Seg a={m(0, ty)} b={tr} color={dotColor} w={10} o={ease(f, c(2, 0.15), 8)} />
          <Lbl p={add(m(4.5, 0), [0, 52])} text="9" size={56} color={ORG} o={ease(f, c(1, 0.4), 8) * (1 - ease(f, c(3, 0), 6))} />
          <Seg a={m(0, 0)} b={m(0, 6)} color={ORG} w={7} dash="10 8" o={legs} />
          <Seg a={m(0, 6)} b={tr} color={ORG} w={7} dash="10 8" o={legs} />
          <Lbl p={m(-1, 3)} text="6" size={52} color={ORG} o={ease(f, c(2, 0.35), 8) * (1 - ease(f, c(3, 0), 6))} />
          <Lbl p={add(m(0.5, 6), [42, 60])} text="1" size={52} color={ORG} o={ease(f, c(2, 0.35), 8) * (1 - ease(f, c(3, 0), 6))} />
          <Ticks a={tp} b={tr} n={2} color={PUR} o={flash} />
          <Ticks a={tp} b={br} n={2} color={PUR} o={flash} />
          <Dot p={tp} color={dotColor} r={15} o={ease(f, c(1, 0.12), 6)} />
          <Tag p={[330, 440]} text="test spot" bg={ORG} size={42} o={ease(f, c(1, 0.12), 8) * (1 - ease(f, c(3, 0.0), 8))} />
          <Tag p={[480, 660]} text="outer center: below!" bg={PUR} size={40} o={ease(f, c(4, 0.45), 8)} />
          <Ring p={m(0, -11 / 3)} t={lin(f, c(4, 0.3), c(4, 0.65))} color={PUR} r0={24} />
        </Fig>
      </Stage>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN);
  const yo = -11 / 3;
  const tl = m(1, 6), br = m(9, 0), O = m(0, yo);
  const o0 = ease(f, c(0, 0.3), 10), o1 = ease(f, c(1, 0.3), 10);
  const done = ease(f, c(6, 0.2), 10);
  const strike = ease(f, c(4, 0.15), 14);
  return (
    <>
      <Eq y={110} tex={`${col(BLU, '9^2 + d^2')} = ${col(AMB, '1^2 + (6 + d)^2')}`} start={c(2, 0.5)} size={56} />
      <div style={{ position: 'absolute', left: 1010, top: 200, whiteSpace: 'nowrap', ...fadeUp(f, c(3, 0.55)) }}>
        <Tex tex={'81 + d^2 = 1 + 36 + 12d + d^2'} size={54} />
        <div style={{ position: 'absolute', left: 140, top: 44, height: 7, width: 80 * strike, background: RED, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 712, top: 44, height: 7, width: 76 * strike, background: RED, borderRadius: 4 }} />
      </div>
      <Eq y={305} tex={'81 = 37 + 12d'} start={c(4, 0.6)} size={58} />
      <Eq y={410} tex={'12d = 44'} start={c(5, 0.2)} size={58} />
      <Eq y={500} tex={'d = \\dfrac{11}{3}'} start={c(5, 0.6)} size={58} color={PUR} />
      <Eq y={690} tex={'\\dfrac{9}{3} + \\dfrac{11}{3}'} start={c(7, 0.2)} size={62} color={OK} />
      <Eq y={690} tex={'\\phantom{\\dfrac{9}{3} + \\dfrac{11}{3}} = \\dfrac{20}{3}'} start={c(7, 0.6)} size={62} color={OK} />
      <Badge x={1760} y={760} value="D" start={c(7, 0.93)} />
      <Chime start={c(7, 0.93)} />
      <Stage>
        <Fig v={MAIN} t={T1} ciOp={0.15 + 0.85 * done} cdot={[1, 1, 1, 1]} dotO={1} dotI={done}>
          <Poly pts={[O, m(0, 0), br]} fill="rgba(60,131,246,0.16)" o={o0 * (1 - 0.85 * done)} />
          <Poly pts={[O, m(0, 6), tl]} fill="rgba(245,159,10,0.2)" o={o1 * (1 - 0.85 * done)} />
          <Seg a={O} b={br} color={BLU} w={9} o={o0 * (1 - done)} />
          <Seg a={O} b={tl} color={AMB} w={9} o={o1 * (1 - done)} />
          <Seg a={m(0, 0)} b={O} color={PUR} w={12} o={o0 * (1 - done)} />
          <Seg a={m(0, 0)} b={m(0, 6)} color={AMB} w={12} o={o1 * (1 - done)} />
          <Lbl p={m(-1, yo / 2)} text="d" size={56} color={PUR} o={o0 * (1 - done)} />
          <Lbl p={add(m(4.5, 0), [0, -44])} text="9" size={56} color={BLU} o={o0 * (1 - done)} />
          <Lbl p={m(-1, 3)} text="6" size={56} color={AMB} o={o1 * (1 - done)} />
          <Lbl p={add(m(0.5, 6), [42, 60])} text="1" size={52} color={AMB} o={o1 * (1 - done)} />
          <Lbl p={m(-1, 1.5)} text="3" size={56} color={GRN} o={done} />
          <Seg a={m(0, 0)} b={m(0, 3)} color={GRN} w={12} o={done} />
          <Seg a={m(0, 0)} b={O} color={PUR} w={12} o={done} />
          <Lbl p={m(-2.15, yo / 2)} text="11/3" size={50} color={PUR} o={done} />
          <Bracket x={m(1.0, 0)[0]} y1={m(0, 3)[1]} y2={m(0, yo)[1]} color={OK} o={ease(f, c(7, 0.2), 10)} />
          <Lbl p={m(3.2, -1.3)} text="20/3" size={52} color={OK} o={ease(f, c(7, 0.6), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Level: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN);
  const s = m(5, 3), t = m(1, 6), b = m(9, 0);
  return (
    <>
      <Eq y={150} tex={'\\dfrac{1 + 9}{2} = 5'} start={c(1, 0.5)} size={64} />
      <Chip x={1010} y={330} start={c(2, 0.5)} color={OK} size={52}>level!</Chip>
      <Stage>
        <Fig v={MAIN} t={T1} dotI={1} dotO={1} cdot={[1, 1, 1, 1]} fold={1}>
          <Ticks a={t} b={s} color={ORG} o={ease(f, c(0, 0.5), 8)} />
          <Ticks a={s} b={b} color={ORG} o={ease(f, c(0, 0.5), 8)} />
          <Dot p={s} color={ORG} r={14} o={ease(f, c(0, 0.3), 6)} />
          <Seg a={m(0, 6)} b={m(1, 6)} color={ORG} w={10} o={ease(f, c(1, 0.15), 8)} />
          <Lbl p={add(m(0.5, 6), [0, 44])} text="1" size={52} color={ORG} o={ease(f, c(1, 0.2), 8)} />
          <Seg a={m(0, 0)} b={m(9, 0)} color={BLU} w={10} o={ease(f, c(1, 0.3), 8)} />
          <Lbl p={add(m(4.5, 0), [0, 52])} text="9" size={56} color={BLU} o={ease(f, c(1, 0.35), 8)} />
          <Seg a={m(0, 3)} b={s} color={OK} w={11} o={ease(f, c(2, 0.3), 10)} />
          <Lbl p={add(m(2.5, 3), [0, -48])} text="5" size={56} color={OK} o={ease(f, c(2, 0.4), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

/** Panel diagram for the quarter turn: origin (ox, oy) in stage px, side (w across, h down) in units of k px. The labels ab / bc follow the legs. */
const Turn: React.FC<{ ox: number; oy: number; w: number; h: number; k: number; p: number; shrink?: number; ab: string; bc: string; o: number }> = ({ ox, oy, w, h, k, p, shrink = 1, ab, bc, o }) => {
  const ang = (Math.PI / 2) * p;
  const R = (x: number, y: number): Pt => [ox + shrink * (x * Math.cos(ang) - y * Math.sin(ang)), oy + shrink * (x * Math.sin(ang) + y * Math.cos(ang))];
  const A = R(0, 0), B = R(w * k, 0), Cc = R(w * k, h * k);
  const G: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const out = (a: Pt, b: Pt, dx = 46): Pt => { const m = mid(a, b), u = unit(sub(m, G)); return [m[0] + u[0] * dx, m[1] + u[1] * 40]; };
  return (
    <g opacity={o}>
      <Poly pts={[A, B, Cc]} fill="rgba(123,97,255,0.12)" />
      <Seg a={A} b={B} color={BLU} w={8} />
      <Seg a={B} b={Cc} color={AMB} w={8} />
      <Seg a={A} b={Cc} color={PUR} w={12} />
      <circle cx={Cc[0]} cy={Cc[1]} r={10} fill={PUR} />
      <Lbl p={out(A, B, ab.length > 2 ? 80 : 46)} text={ab} color={BLU} size={50} />
      <Lbl p={out(B, Cc)} text={bc} color={AMB} size={50} />
    </g>
  );
};

const TurnScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN);
  const O = m(0, -11 / 3), s = m(5, 3);
  const q = lin(f, c(2, 0.42), c(2, 0.68));
  const k = 26;
  const shr = 1 - (1 / 6) * ease(f, c(3, 0.15), 24);
  const landing = ease(f, c(4, 0.55), 14);
  const dia = ease(f, c(2, 0.02), 8);
  return (
    <>
      <Chip x={1010} y={110} start={c(2, 0.02)} color={AMB} size={44}>the slanted side</Chip>
      <Chip x={1480} y={110} start={c(3, 0.1)} color={PUR} size={50} out={c(4, 0.9)}>{T('\\dfrac{5}{6}', 54, '#fff')}</Chip>
      <Eq y={560} tex={'\\dfrac{5}{6} \\times 8 = \\dfrac{40}{6} = \\dfrac{20}{3}'} start={c(4, 0.15)} size={58} color={OK} />
      <Chip x={1010} y={740} start={c(5, 0.25)} color={ORG} size={42}>only need the gap? → middle of a side</Chip>
      <Chime start={c(4, 0.93)} />
      <Stage>
        <Turn ox={1330} oy={230} w={8} h={6} k={k} p={q} shrink={shr} ab={f >= c(4, 0.35) ? '20/3' : '8'} bc={f >= c(3, 0.55) ? '5' : '6'} o={dia} />
        <Fig v={MAIN} t={T1} dotI={1} dotO={1} cdot={[1, 1, 1, 1]} fold={1}>
          <Seg a={O} b={m(-1, 6)} color={PUR} w={8} o={ease(f, c(0, 0.3), 8)} />
          <Seg a={O} b={m(1, 6)} color={PUR} w={8} o={ease(f, c(0, 0.3), 8)} />
          <Seg a={O} b={m(9, 0)} color={PUR} w={8} o={ease(f, c(0, 0.3), 8)} />
          <Ticks a={O} b={m(1, 6)} n={2} color={PUR} o={ease(f, c(0, 0.4), 8)} />
          <Ticks a={O} b={m(9, 0)} n={2} color={PUR} o={ease(f, c(0, 0.4), 8)} />
          <Dot p={s} color={ORG} r={14} o={1} />
          <Seg a={s} b={O} color={ORG} w={9} o={ease(f, c(1, 0.2), 10)} />
          <RightMark v={s} a={m(1, 6)} b={O} L={38} color={RED} o={ease(f, c(1, 0.55), 8)} />
          <Poly pts={[m(0, 3), s, O]} fill="rgba(33,196,93,0.18)" o={landing} />
          <Seg a={m(0, 3)} b={s} color={OK} w={10} o={landing} />
          <Seg a={m(0, 3)} b={O} color={OK} w={12} o={landing} />
          <Lbl p={m(-2.35, -1.2)} text="20/3" size={52} color={OK} o={landing} />
          <Lbl p={m(-0.6, 3.3)} text={CHK} size={52} color={OK} o={ease(f, c(4, 0.8), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; tex: string; start: number; out?: number; color?: string }> = ({ letter, tex, start, out, color = RED }) => (
  <Card y={110} w={480} start={start} out={out} border={color} size={50}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <span style={{ color, fontSize: 56, fontWeight: 900 }}>{letter}</span>
      <Tex tex={tex} size={70} />
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN);
  const blink = (a: number, b: number) => win(f, a, b) * (0.5 + 0.5 * Math.sin(f / 3) ** 2);
  return (
    <>
      <TrapCard letter="A" tex={'\\dfrac{2}{3}'} start={c(0, 0.1)} out={c(2, 0)} />
      <Eq y={340} tex={`\\dfrac{11}{3} - 3 = \\dfrac{2}{3}`} start={c(1, 0.15)} out={c(2, 0)} size={58} color={RED} />
      <div style={{ position: 'absolute', left: 1600, top: 360, opacity: ease(f, c(1, 0.4), 8) * (1 - ease(f, c(2, 0), 10)) }}><Cross s={70} /></div>
      <Eq y={510} tex={`\\dfrac{11}{3} + 3 = \\dfrac{20}{3}`} start={c(1, 0.62)} out={c(2, 0)} size={58} color={OK} />
      <div style={{ position: 'absolute', left: 1600, top: 520, fontSize: 70, fontWeight: 900, color: OK, opacity: ease(f, c(1, 0.85), 8) * (1 - ease(f, c(2, 0), 10)) }}>{CHK}</div>
      <TrapCard letter="B" tex={'3'} start={c(2, 0.1)} out={c(3, 0)} />
      <TrapCard letter="C" tex={'\\dfrac{11}{3}'} start={c(3, 0.1)} out={c(4, 0)} />
      <TrapCard letter="E" tex={'9'} start={c(4, 0.1)} />
      <Eq y={290} tex={'18 \\div 2 = 9'} start={c(4, 0.4)} size={60} color={RED} />
      <Stage>
        <Fig v={MAIN} t={T1} dotI={1} dotO={1} cdot={[1, 1, 1, 1]}>
          <Dot p={m(0, 11 / 3)} color={RED} r={14} o={ease(f, c(0, 0.5), 8) * (1 - ease(f, c(1, 0.62), 8)) * 0.9} />
          <circle cx={m(0, 11 / 3)[0]} cy={m(0, 11 / 3)[1]} r={26} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="8 7" opacity={ease(f, c(0, 0.5), 8) * (1 - ease(f, c(1, 0.62), 8))} />
          <Seg a={m(0, 3)} b={m(0, 0)} color={RED} w={14} o={win(f, c(2, 0.3), c(3, 0))} />
          <Seg a={m(0, 0)} b={m(0, -11 / 3)} color={RED} w={14} o={win(f, c(3, 0.3), c(4, 0))} />
          <Seg a={m(0, 3)} b={m(0, 0)} color={GRN} w={14} o={blink(c(3, 0.55), c(4, 0))} />
          <Seg a={m(0, 0)} b={m(9, 0)} color={RED} w={14} o={win(f, c(4, 0.35))} />
          <Lbl p={m(-1, 1.5)} text="3" size={52} color={RED} o={win(f, c(2, 0.4), c(3, 0))} />
          <Lbl p={m(-2.15, -11 / 6)} text="11/3" size={50} color={RED} o={win(f, c(3, 0.4), c(4, 0))} />
          <Lbl p={m(-1, 1.5)} text="3" size={52} color={GRN} o={blink(c(3, 0.55), c(4, 0))} />
          <Lbl p={add(m(4.5, 0), [0, -46])} text="9" size={56} color={RED} o={win(f, c(4, 0.45))} />
        </Fig>
      </Stage>
    </>
  );
};

const VarCard: React.FC<{ c: (i: number, t?: number) => number; mk?: boolean }> = ({ c, mk }) => (
  <>
    An isosceles trapezoid has bases {mk ? <Mark on={c(0, 0.45)}>{T('16', 42)}</Mark> : T('16', 42)} and {mk ? <Mark on={c(0, 0.65)}>{T('64', 42)}</Mark> : T('64', 42)}. One circle touches all four sides. Another passes through all four corners. How far apart are their centers?
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = PX(VAR);
  return (
    <>
      <Card y={110} start={4} size={42}><VarCard c={c} mk /></Card>
      <Card y={560} w={420} start={c(2, 0.3)} border={ORG} size={72}><span style={{ color: ORG }}>?</span></Card>
      <Stage>
        <Fig v={VAR} t={T2} ci={ease(f, c(1, 0.05), 40)} co={ease(f, c(1, 0.4), 50)} cdot={[0, 1, 2, 3].map(() => ease(f, c(1, 0.5), 8))} dr={7}>
          <Ticks a={p(8, 32)} b={p(32, 0)} color={ORG} o={ease(f, c(0, 0.75), 8)} />
          <Ticks a={p(-8, 32)} b={p(-32, 0)} color={ORG} o={ease(f, c(0, 0.75), 8)} />
          <Lbl p={add(p(0, 32), [0, -62])} text="16" size={56} o={ease(f, c(0, 0.45), 8)} />
          <Lbl p={add(p(16, 0), [0, 52])} text="64" size={56} o={ease(f, c(0, 0.65), 8)} />
        </Fig>
      </Stage>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <PauseBody scene={scene} t={T2} v={VAR} text={<>Bases {T('16', 44)} and {T('64', 44)}. How far apart are the centers?</>} />
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = PX(VAR);
  const q = lin(f, c(3, 0.25), c(3, 0.6));
  const inset = ease(f, c(4, 0.45), 10);
  // inset: base line at y 560, scale 60 px per unit, fold at x 1400
  const IB = 520, IS = 60, IX = 1400;
  return (
    <>
      <Eq y={110} tex={'8 + 32 = 40'} start={c(0, 0.6)} size={56} out={c(3, 0)} />
      <Eq y={200} tex={'32 - 8 = 24'} start={c(1, 0.15)} size={56} out={c(3, 0)} />
      <Eq y={290} tex={'40^2 - 24^2 = 1024 = 32^2'} start={c(1, 0.5)} size={52} out={c(3, 0)} />
      <Eq y={380} tex={'\\text{height} = 32'} start={c(1, 0.8)} size={56} color={ORG} out={c(3, 0)} />
      <Eq y={480} tex={'\\dfrac{8 + 32}{2} = 20'} start={c(2, 0.1)} size={56} out={c(3, 0)} />
      <Chip x={1010} y={640} start={c(2, 0.6)} color={OK} size={48} out={c(3, 0)}>level!</Chip>
      <Eq y={480} tex={'\\dfrac{20}{32} = \\dfrac{5}{8}'} start={c(3, 0.5)} size={58} out={c(4, 0)} />
      <Eq y={650} tex={'\\dfrac{5}{8} \\times 24 = 15'} start={c(3, 0.8)} size={58} out={c(4, 0)} color={OK} />
      <Eq y={110} tex={'32 \\div 2 = 16'} start={c(4, 0.3)} size={58} />
      <Eq y={210} tex={'16 - 15 = 1'} start={c(4, 0.65)} size={58} color={OK} />
      <Badge x={1740} y={190} value="15" start={c(4, 0.8)} />
      <Chime start={c(4, 0.95)} />
      <Card y={715} w={560} start={c(5, 0.4)} border={RED} size={54}>16 + 1 = 17 <span style={{ color: RED }}>✗</span></Card>
      <Stage>
        <Fig v={VAR} t={T2} dotI={ease(f, c(2, 0.3), 6)} dotO={ease(f, c(4, 0.3), 6)} cdot={[1, 1, 1, 1]} dr={7}>
          <Lbl p={add(p(4, 32), [0, -52])} text="8" size={56} color={ORG} o={ease(f, c(0, 0.2), 8)} />
          <Seg a={p(0, 32)} b={p(8, 32)} color={ORG} w={9} o={ease(f, c(0, 0.15), 8)} />
          <Lbl p={add(p(16, 0), [0, 52])} text="32" size={56} color={BLU} o={ease(f, c(0, 0.45), 8)} />
          <Seg a={p(0, 0)} b={p(32, 0)} color={BLU} w={9} o={ease(f, c(0, 0.4), 8)} />
          <Lbl p={add(mid(p(8, 32), p(32, 0)), [60, -45])} text="40" size={52} color={INK} o={ease(f, c(0, 0.7), 8)} />
          <Seg a={p(8, 32)} b={p(8, 0)} color={AMB} w={8} dash="10 8" o={ease(f, c(1, 0.45), 8)} />
          <Lbl p={p(10.8, 6)} text="32" size={50} color={AMB} o={ease(f, c(1, 0.85), 8)} />
          <Lbl p={add(p(20, 0), [0, 48])} text="24" size={50} color={BLU} o={ease(f, c(1, 0.2), 8) * 0.0} />
          <Seg a={p(0, 16)} b={p(20, 16)} color={OK} w={9} o={ease(f, c(2, 0.3), 8)} />
          <Dot p={p(20, 16)} color={ORG} r={8} o={ease(f, c(2, 0.2), 6)} />
          <Lbl p={add(p(10, 16), [0, -46])} text="20" size={50} color={OK} o={ease(f, c(2, 0.35), 8)} />
          <Seg a={p(0, 16)} b={p(0, 1)} color={OK} w={11} o={ease(f, c(4, 0.15), 14)} />
          <Lbl p={p(-5, 8)} text="15" size={52} color={OK} o={ease(f, c(4, 0.2), 8)} />
        </Fig>
        {/* quarter turn of the side (24 across, 32 down -> 32 across, 24 down) */}
        <Turn ox={1530} oy={120} w={24} h={32} k={11} p={q} ab="24" bc="32" o={ease(f, c(3, 0.0), 8) * (1 - ease(f, c(4, 0), 8))} />
        {/* inset at the long base */}
        <g opacity={inset}>
          <rect x={1060} y={320} width={780} height={370} rx={26} fill={C.card} stroke={C.line} strokeWidth={5} />
          <Seg a={[1090, IB]} b={[1810, IB]} color={INK} w={9} />
          <Seg a={[IX, 340]} b={[IX, 670]} color={GREY} w={5} dash="14 11" />
          <Dot p={[IX, IB - IS]} color={PUR} r={14} />
          <Seg a={[IX + 60, IB]} b={[IX + 60, IB - IS]} color={PUR} w={7} />
          <Lbl p={[IX + 160, IB - IS / 2]} text="1 above" size={42} color={PUR} />
          <Lbl p={[1160, IB + 40]} text="long base" size={38} color={INK} />
          <circle cx={IX} cy={IB + IS} r={14} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="8 7" opacity={ease(f, c(5, 0.4), 8)} />
          <Lbl p={[IX + 235, IB + IS + 6]} text="as if it were below" size={38} color={RED} o={ease(f, c(5, 0.5), 8)} />
        </g>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = PX(MAIN);
  const O = m(0, -11 / 3);
  const g = win(f, c(0, 0.3), c(0, 0.95));
  return (
    <>
      <Eq y={150} tex={'\\dfrac{20}{3}'} start={c(0, 0.5)} size={120} color={OK} />
      <Stage>
        <Fig v={MAIN} t={T1} dotI={1} dotO={1} cdot={[1, 1, 1, 1]} fold={1} foldGlow={g}>
          <Seg a={m(0, 3)} b={O} color={OK} w={14} o={ease(f, c(0, 0.3), 12)} />
          <Seg a={O} b={m(-1, 6)} color={PUR} w={8} o={ease(f, c(1, 0.2), 10)} />
          <Seg a={O} b={m(1, 6)} color={PUR} w={8} o={ease(f, c(1, 0.2), 10)} />
          <Seg a={O} b={m(9, 0)} color={PUR} w={8} o={ease(f, c(1, 0.2), 10)} />
          <Seg a={O} b={m(-9, 0)} color={PUR} w={8} o={ease(f, c(1, 0.2), 10)} />
          {[m(-1, 6), m(1, 6), m(9, 0), m(-9, 0)].map((q, i) => <Ticks key={i} a={O} b={q} n={2} color={PUR} o={ease(f, c(1, 0.5), 8)} />)}
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-leg': Leg,
  'sol1-height': Height,
  'sol1-where': Where,
  'sol1-solve': Solve,
  'sol2-level': Level,
  'sol2-turn': TurnScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Same Middle?", the trapezoid with both circles and four corner dots. No centers, fold or numbers.
export const Thumb: React.FC = () => {
  const v: View = { ox: 0, oy: 0, s: 30 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', <span key="m" style={{ color: RED }}>Middle?</span>]}>
      <svg viewBox="-330 -215 660 640" style={{ width: '100%', height: '100%' }}>
        <Fig v={v} t={T1} cdot={[1, 1, 1, 1]} dr={13} />
      </svg>
    </ThumbFrame>
  );
};
