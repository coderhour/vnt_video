import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-factor-x4-plus-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // case 1: (x^2+a)(x^2+b)
const GRN = C.primary; // c = 6
const BLU = C.blue; // c = -6
const AMB = C.amber; // k, repeats
const RED = C.red; // traps
const OK = C.green; // answer
const MUT = C.muted;
const cl = (hex: string, s: string) => T`{\textcolor{${hex}}{${s}}}`;
const KB = T`\textcolor{${AMB}}{\boxed{\textcolor{#333333}{k}}}`; // the unknown k always sits in an amber box
const POLY = T`x^4+${KB}x^2+36`;
const fmt = (n: number) => (n < 0 ? `−${-n}` : `${n}`);

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place (same spot, no fade) at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const CHH = 72; // chip height
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; pad?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 44, pad = 26, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: CHH, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: `0 ${pad}px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, boxShadow: dashed ? 'none' : '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string; fs?: number }> = ({ x, y, value, start, r = 110, color = OK, fs }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

/** Amber ring around a chip centred at (cx, cy). */
const Ring: React.FC<{ cx: number; cy: number; start: number; w?: number; h?: number }> = ({ cx, cy, start, w = 172, h = 104 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', border: `8px solid ${AMB}`, borderRadius: 999, transform: `scale(${pop(f, start)})`, boxShadow: `0 0 24px ${AMB}88` }} />
  );
};

/** A struck-out chip: a washed-out cover and a red slash. */
const Strike: React.FC<{ cx: number; cy: number; start: number; w?: number; h?: number }> = ({ cx, cy, start, w = 150, h = 84 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 999, background: `rgba(246,247,251,${0.72 * p})` }} />
      <Ov>
        <line x1={cx - w / 2 + 8} y1={cy + h / 2 - 6} x2={cx - w / 2 + 8 + (w - 16) * p} y2={cy + h / 2 - 6 - (h - 12) * p} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </Ov>
    </>
  );
};

/** Counter that steps one by one: shows how many `starts` have passed. Never tweens. */
const Count: React.FC<{ x: number; y: number; starts: number[]; color: string; label?: string; size?: number }> = ({ x, y, starts, color, label = 'values', size = 54 }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (n === 0) return null;
  const last = Math.max(...starts.filter((s) => f >= s));
  const b = 1 + 0.12 * Math.max(0, 1 - (f - last) / 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${b})`, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color }}>
      <span style={{ background: color, color: '#fff', borderRadius: 18, padding: '0 22px', minWidth: 70, textAlign: 'center' }}>{n}</span>
      {label}
    </div>
  );
};

/** A row of value chips (soft style, family colour) with optional small labels underneath. */
const ChipRow: React.FC<{ vals: number[]; cx: number; dx: number; y: number; starts: number[]; color: string; size?: number; labels?: string[]; labelColor?: string }> = ({ vals, cx, dx, y, starts, color, size = 48, labels, labelColor = MUT }) => {
  const x0 = cx - ((vals.length - 1) * dx) / 2;
  return (
    <>
      {vals.map((v, i) => (
        <Chip key={i} x={x0 + i * dx} y={y} start={starts[i]} color={color} size={size} pad={16} soft center>{fmt(v)}</Chip>
      ))}
      {labels && vals.map((v, i) => (
        <Label key={`l${i}`} x={x0 + i * dx} y={y + CHH + 6} start={starts[i]} size={44} color={labelColor} weight={700} center>{labels[i]}</Label>
      ))}
    </>
  );
};
/** Evenly spaced start frames in [a, b). */
const spread = (a: number, b: number, n: number) => range(n).map((i) => Math.round(a + ((b - a) * i) / n));

// ---------- lists (same numbers as verify.py) ----------
const L1 = [37, 20, 15, 13, 12, -37, -20, -15, -13, -12];
const L2 = [11, 8, 3, -4, -13, -24, -37, -52, -69, -88];
const L3 = [-13, -16, -21, -28, -37, -48, -61, -76, -93];
const VL1 = [5, 4, -4, -5];
const VL2 = [3, 0, -5, -12, -21];
const VL3 = [-5, -8, -13, -20, -29];
const CH = ['10', '17', '18', '25', '29'];

const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; size?: number }> = ({ x, y, show, lit = -1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = i === lit; // reading highlight: the same neutral violet for every choice
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: on ? C.violetSoft : C.card, border: `4px solid ${on ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, fontSize: size * 0.75, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const RANGE = T`-100\le ${KB}\le 100`;
const Bracket: React.FC<{ start: number; color: string; size?: number; w?: number }> = ({ start, color, size = 70, w = 200 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...fadeUp(f, start, 14), width: w, height: 130, boxSizing: 'border-box', border: `6px dashed ${color}`, background: '#fff', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={T`(\;?\;)`} size={size} color={color} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const stamp = ease(f, S(0, 0.55), 10);
  const x0 = 560;
  return (
    <>
      <E x={960} y={130} tex={POLY} start={0} size={110} center />
      {L1.map((v, i) => (
        <Chip key={i} x={x0 + (i % 5) * 200} y={360 + Math.floor(i / 5) * 110} start={8 + i * 2} color={VIO} size={48} soft center>{fmt(v)}</Chip>
      ))}
      <div style={{ position: 'absolute', left: 1560, top: 340, opacity: ease(f, 14, 10), transform: `scale(${0.9 + 0.1 * pop(f, 14)})` }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 100, fontWeight: 900 }}>10?</div>
      </div>
      {stamp > 0.01 && (
        <div style={{ position: 'absolute', left: 1640, top: 480, transform: `translateX(-50%) rotate(-6deg) scale(${1.4 - 0.4 * stamp})`, opacity: stamp, border: `8px solid ${RED}`, color: RED, borderRadius: 24, padding: '4px 30px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', background: '#fff' }}>✗ not 10</div>
      )}
      <div style={{ position: 'absolute', left: 960, top: 640, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 34 }}>
        <Bracket start={S(1, 0.1)} color={VIO} />
        <Bracket start={S(1, 0.25)} color={GRN} />
      </div>
      <Label x={960} y={790} start={S(1, 0.45)} size={44} color={MUT} center>hiding where you'd never look</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const hc = ease(f, S(3, 0.2), 16);
  const rd = (i: number) => S(5, [0.03, 0.21, 0.4, 0.58, 0.78][i]);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= rd(i) && f < (i < 4 ? rd(i + 1) : INF))[0] ?? -1;
  const polyHl = ease(f, S(2, 0.1), 16);
  const mk = ease(f, S(4, 0.15), 18);
  const hlStyle = (p: number, col: string): React.CSSProperties => ({ backgroundImage: `linear-gradient(${col}, ${col})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' });
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 135, width: 1720, fontSize: 46, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4, 12) }}>
        For how many integers <Tex tex={KB} size={50} /> with{' '}
        <span style={hlStyle(hc, C.violetSoft)}><Tex tex={RANGE} size={50} /></span> can
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 270, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, 8, 12) }}>
        <span style={hlStyle(polyHl, C.primarySoft)}><Tex tex={POLY} size={84} /></span>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 400, width: 1720, fontSize: 46, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 12, 12) }}>
        be written as a product of two{' '}
        <span style={hlStyle(mk, C.primarySoft)}>non-constant polynomials with integer coefficients</span>?
      </div>
      <ChoiceRow x={150} y={640} show={(i) => S(5, 0.01) + i * 3} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={960} y={150} tex={T`${POLY}=`} start={4} size={84} center />
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 34 }}>
        <Bracket start={S(0, 0.25)} color={VIO} />
        <Bracket start={S(0, 0.35)} color={GRN} />
      </div>
      <Label x={960} y={470} start={S(0, 0.5)} size={50} color={RED} center>neither piece is just a number</Label>
      <Chip x={960} y={600} start={S(0, 0.7)} color={AMB} size={54} soft center>count every k that splits</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; intro: React.ReactNode; poly: string; range: string; choices?: boolean }> = ({ scene, intro, poly, range: rg, choices }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1160, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 100, top: 135, width: 1080, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>{intro}</div>
    <E x={100} y={260} tex={poly} start={-30} size={76} />
    <E x={100} y={400} tex={rg} start={-30} size={60} />
    <div style={{ position: 'absolute', left: 100, top: 510, width: 1040, fontSize: 40, fontWeight: 700, lineHeight: 1.3, color: MUT }}>a product of two non-constant polynomials with integer coefficients?</div>
    {choices && <ChoiceRow x={100} y={700} show={() => -30} size={48} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} poly={POLY} range={RANGE} choices intro={<>For how many integers <Tex tex={KB} size={46} /> can this be factored?</>} />
);

// ---------- solution 1: shapes ----------
const Bar: React.FC<{ x: number; y: number; start: number; cut0: number; cut1?: number; mv?: number }> = ({ x, y, start, cut0, cut1 = cut0, mv = INF }) => {
  const f = useCurrentFrame();
  const cut = cut0 + (cut1 - cut0) * ease(f, mv, 30);
  const W = 130, H = 86;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <svg width={4 * W + 8} height={H + 8} viewBox={`-4 -4 ${4 * W + 8} ${H + 8}`}>
        <rect x={0} y={0} width={cut * W} height={H} fill="#7e8aa8" rx={14} />
        <rect x={cut * W} y={0} width={(4 - cut) * W} height={H} fill="#c9d0e2" rx={14} />
        {range(5).map((i) => <line key={i} x1={i * W} y1={0} x2={i * W} y2={H} stroke="#fff" strokeWidth={5} />)}
        <rect x={0} y={0} width={4 * W} height={H} fill="none" stroke={C.ink} strokeWidth={4} rx={14} />
      </svg>
    </div>
  );
};

const Sol1Shapes: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const NX = (v: number) => 1200 + v * 200; // number line (0 at 1200)
  return (
    <>
      <E x={960} y={115} tex={POLY} start={4} size={64} center />
      <Label x={960} y={290} start={S(0, 0.3)} end={S(1, 0.1)} size={52} color={MUT} center>two pieces, total degree 4</Label>
      <Bar x={110} y={225} start={S(1, 0.12)} cut0={1} cut1={2} mv={S(3, 0.2)} />
      <E x={680} y={215} stages={[[S(1, 0.12), T`1+3`], [S(3, 0.2), T`2+2`]]} size={64} />
      <Bar x={110} y={345} start={S(1, 0.5)} cut0={2} />
      <E x={680} y={335} tex={T`2+2`} start={S(1, 0.5)} size={64} />
      {/* mirrored roots */}
      <Win from={S(2, 0)}>
        <Ov>
          <line x1={900} y1={560} x2={1860} y2={560} stroke={MUT} strokeWidth={5} />
          <line x1={NX(0)} y1={540} x2={NX(0)} y2={580} stroke={MUT} strokeWidth={5} />
        </Ov>
        <Label x={NX(0)} y={590} start={S(2, 0.1)} size={44} color={MUT} center>0</Label>
        <Chip x={NX(1.3)} y={524} start={S(2, 0.3)} color={OK} size={44} center>r</Chip>
        <Chip x={NX(-1.3)} y={524} start={S(2, 0.55)} color={OK} size={44} center>−r</Chip>
        <Arrow x1={NX(1.05)} y1={480} x2={NX(-1.05)} y2={480} start={S(2, 0.55)} color={OK} />
        <Label x={380} y={470} start={S(2, 0.4)} size={44} color={C.ink} w={470} center={false}>only x⁴, x², 36 appear: even powers</Label>
      </Win>
      <E x={900} y={330} tex={T`(x-r)(x+r)=x^2-r^2`} start={S(3, 0.1)} size={64} />
      <Chip x={1100} y={700} start={S(3, 0.55)} color={VIO} size={46} center>1 + 3 becomes 2 + 2</Chip>
    </>
  );
};

// ---------- solution 1: match ----------
const HL = '#dfe5f3';
const hl = (s: string) => T`\colorbox{${HL}}{$${s}$}`;
const Sol1Match: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const row = (c1: string, c2: string, c3: string) => T`=x^4+${c1}x^3+(c+d+pq)x^2+${c2}x+${c3}`;
  const exp = (a: boolean, b: boolean, c: boolean) => row(a ? hl('(p+q)') : '(p+q)', b ? hl('(pd+qc)') : '(pd+qc)', c ? T`\boxed{cd}` : 'cd');
  const g = ease(f, S(4, 0.1), 14);
  return (
    <>
      <E x={110} y={120} tex={T`(x^2+px+c)(x^2+qx+d)`} start={S(0, 0.1)} size={64} />
      <E x={110} y={232} stages={[[S(0, 0.6), exp(false, false, false)], [S(1, 0.25), exp(false, false, true)], [S(2, 0.1), exp(true, false, false)], [S(3, 0.1), exp(false, true, false)], [S(4, 0), exp(false, false, false)]]} size={50} />
      <E x={110} y={338} tex={T`cd=36`} start={S(1, 0.55)} size={58} />
      <E x={110} y={430} tex={T`p+q=0\;\Rightarrow\;q=-p`} start={S(2, 0.4)} size={58} />
      <E x={110} y={520} stages={[[S(3, 0.4), T`pd+qc=pd-pc`]]} size={58} />
      <E x={110} y={610} tex={T`\phantom{pd+qc}=p(d-c)=0`} start={S(3, 0.65)} size={58} />
      <div style={{ position: 'absolute', left: 340, top: 715, opacity: g, transform: `scale(${0.9 + 0.1 * g})`, border: `7px solid ${VIO}`, background: C.violetSoft, borderRadius: 26, padding: '4px 40px' }}>
        <Tex tex={T`p=0`} size={60} color={VIO} />
      </div>
      <Label x={800} y={738} start={S(4, 0.2)} size={46} color={MUT}>or</Label>
      <div style={{ position: 'absolute', left: 900, top: 715, opacity: ease(f, S(4, 0.3), 14), border: '7px solid transparent', background: `linear-gradient(#fff,#fff) padding-box, linear-gradient(90deg, ${GRN}, ${BLU}) border-box`, borderRadius: 26, padding: '4px 40px' }}>
        <Tex tex={T`c=d`} size={60} />
      </div>
    </>
  );
};

// ---------- solution 1: case 1 pairs ----------
const PAIRS: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const ps = [S(2, 0.08), S(2, 0.38), S(2, 0.66), S(3, 0.15), S(3, 0.55)];
  const ns = spread(S(4, 0.1), S(4, 0.42), 5);
  const starts = [...ps, ...ns];
  return (
    <>
      <E x={110} y={110} tex={T`(x^2+a)(x^2+b)=x^4+(a+b)x^2+ab`} start={S(0, 0.15)} size={56} />
      <E x={110} y={208} tex={T`ab=36`} start={S(1, 0.15)} size={58} />
      <E x={560} y={208} tex={T`${KB}=a+b`} start={S(1, 0.3)} size={58} />
      {PAIRS.map(([a, b], i) => (
        <E key={`p${i}`} x={110} y={330 + i * 86} tex={T`${a}\cdot${b}\;\to\;${cl(VIO, String(a + b))}`} start={ps[i]} size={52} />
      ))}
      {PAIRS.map(([a, b], i) => (
        <E key={`n${i}`} x={680} y={330 + i * 86} tex={T`(-${a})(-${b})\;\to\;${cl(VIO, `-${a + b}`)}`} start={ns[i]} size={52} />
      ))}
      <Count x={1520} y={330} starts={starts} color={VIO} />
      <Chip x={1520} y={480} start={S(4, 0.6)} color={RED} size={44} soft center>the tempting 10</Chip>
      <Chip x={1520} y={600} start={S(4, 0.82)} color={AMB} size={50} center>not done!</Chip>
    </>
  );
};

// ---------- solution 1: c = 6 ----------
const Sol1Plus6: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = spread(S(3, 0.12), S(3, 0.9), 10);
  const ghost = ease(f, S(4, 0.15), 14);
  return (
    <>
      <E x={960} y={112} stages={[[S(0, 0.1), T`c^2=36\;\Rightarrow\;c=6\ \text{or}\ c=-6`], [S(0, 0.55), T`c^2=36\;\Rightarrow\;${cl(GRN, 'c=6')}\ \text{or}\ ${cl(BLU, 'c=-6')}`]]} size={58} center />
      <Win from={S(1, 0.1)} to={S(3, 0)}>
        <E x={960} y={230} tex={T`(x^2+px+6)(x^2-px+6)`} start={S(1, 0.1)} size={64} center />
        <E x={960} y={345} stages={[
          [S(2, 0.05), T`=x^4+px^3-px^3+(12-p^2)x^2+6px-6px+36`],
          [S(2, 0.3), T`=x^4+\cancel{px^3}\,\cancel{-px^3}+(12-p^2)x^2+\cancel{6px}\,\cancel{-6px}+36`],
          [S(2, 0.55), T`=x^4+(12-p^2)x^2+36`],
        ]} size={52} center />
        <E x={960} y={470} tex={T`(x^2+x+6)(x^2-x+6)=x^4+11x^2+36`} start={S(2, 0.68)} size={54} center />
        <Chip x={960} y={600} start={S(2, 0.8)} color={GRN} size={56} soft center><Tex tex={T`p=1:\;${KB}=11`} size={56} color={GRN} /></Chip>
      </Win>
      <Win from={S(3, 0)}>
        <E x={960} y={225} tex={T`${KB}=12-p^2`} start={S(3, 0.0)} size={58} center />
        <ChipRow vals={L2} cx={960} dx={170} y={360} starts={st} color={GRN} size={48} labels={range(10).map((i) => `p=${i + 1}`)} labelColor={GRN} />
        <Count x={960} y={530} starts={st} color={GRN} />
        <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', opacity: ghost, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <div style={{ border: `5px dashed ${RED}`, color: RED, borderRadius: 999, height: CHH, display: 'flex', alignItems: 'center', padding: '0 26px', fontSize: 44, fontWeight: 900, background: '#fff' }}>p=11 → −109 ✗</div>
          <span style={{ fontSize: 44, fontWeight: 800, color: RED }}>below −100</span>
        </div>
      </Win>
    </>
  );
};

// ---------- solution 1: c = -6 ----------
const Sol1Minus6: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const st = spread(S(1, 0.2), S(1, 0.85), 9);
  const f = useCurrentFrame();
  return (
    <>
      <E x={960} y={112} tex={T`c=-6\!:\;(x^2+px-6)(x^2-px-6)`} start={S(0, 0.1)} size={62} center />
      <E x={960} y={235} tex={T`${KB}=-12-p^2`} start={S(0, 0.55)} size={62} center color={BLU} />
      <ChipRow vals={L3} cx={960} dx={190} y={400} starts={st} color={BLU} size={48} labels={range(9).map((i) => `p=${i + 1}`)} labelColor={BLU} />
      <Count x={960} y={575} starts={st} color={BLU} />
      <div style={{ position: 'absolute', left: 960, top: 710, transform: 'translateX(-50%)', opacity: 0.5 * ease(f, S(1, 0.9), 14), fontSize: 44, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>p=10 → −112 ✗</div>
    </>
  );
};

// ---------- solution 1: repeats ----------
const RY = [140, 270, 400];
const RX0 = 355, RDX = 150;
const Sol1Repeats: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const lists = [L1, L2, L3];
  const cols = [VIO, GRN, BLU];
  const names = ['case 1', 'c = 6', 'c = −6'];
  const pos = (r: number, v: number) => ({ cx: RX0 + lists[r].indexOf(v) * RDX, cy: RY[r] + CHH / 2 });
  const ringAt = (v: number, t0: number) => [0, 1, 2].map((r) => <Ring key={`${v}${r}`} {...pos(r, v)} start={S(1, t0 + r * 0.07)} />);
  return (
    <>
      {lists.map((l, r) => (
        <div key={r}>
          <Label x={50} y={RY[r] + 10} start={2 + r * 4} size={40} color={cols[r]} weight={900}>{names[r]}</Label>
          {l.map((v, i) => (
            <Chip key={i} x={RX0 + i * RDX} y={RY[r]} start={4 + r * 4 + i} color={cols[r]} size={48} pad={14} soft center>{fmt(v)}</Chip>
          ))}
        </div>
      ))}
      <E x={110} y={540} stages={[[S(0, 0.5), T`${cl(VIO, '10')}+${cl(GRN, '10')}+${cl(BLU, '9')}=29`], [S(3, 0.0), T`29-4`], [S(3, 0.62), T`29-4=25`]]} size={84} />
      {ringAt(-13, 0.12)}
      {ringAt(-37, 0.6)}
      {[[1, -13], [2, -13], [1, -37], [2, -37]].map(([r, v], i) => (
        <Strike key={i} {...pos(r, v)} start={S(2, 0.25 + i * 0.12)} />
      ))}
      <Label x={110} y={690} start={S(2, 0.2)} end={S(3, 0)} size={46} color={C.ink}>3 copies each: keep one, remove two</Label>
      <Badge x={1580} y={710} value="D 25" start={S(3, 0.8)} r={135} fs={80} />
      <Chime start={S(3, 0.93)} />
    </>
  );
};

// ---------- solution 1: why ----------
const Sol1Why: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fam = (c: string, y: number, t: number, name: string, tex: string) => (
    <div key={y}>
      <Chip x={50} y={y} start={S(1, t)} color={c} size={40} center={false}>{name}</Chip>
      <E x={270} y={y - 4} tex={tex} start={S(1, t)} size={46} color={C.ink} />
    </div>
  );
  return (
    <>
      <E x={960} y={115} tex={T`${KB}=-13:\quad x^4-13x^2+36=(x-2)(x+2)(x-3)(x+3)`} start={S(0, 0.1)} size={54} center />
      {[T`(x-2)`, T`(x+2)`, T`(x-3)`, T`(x+3)`].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 330 + i * 330, top: 240, ...fadeUp(f, S(0, 0.3 + i * 0.12), 12), border: `5px solid ${MUT}`, background: '#fff', borderRadius: 22, padding: '8px 36px' }}>
          <Tex tex={t} size={64} />
        </div>
      ))}
      {fam(VIO, 440, 0.05, 'case 1', T`(x-2)(x+2)\cdot(x-3)(x+3)=${cl(VIO, T`(x^2-4)(x^2-9)`)}`)}
      {fam(GRN, 560, 0.35, 'c = 6', T`(x-2)(x-3)\cdot(x+2)(x+3)=${cl(GRN, T`(x^2-5x+6)(x^2+5x+6)`)}`)}
      {fam(BLU, 680, 0.65, 'c = −6', T`(x-2)(x+3)\cdot(x+2)(x-3)=${cl(BLU, T`(x^2+x-6)(x^2-x-6)`)}`)}
    </>
  );
};

// ---------- solution 2 ----------
const BG = '#f6f7fb';
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const hid = (s: string) => cl(BG, s);
  const arr = (shown: boolean) => {
    const v = (s: string) => (shown ? s : hid(s));
    return T`\begin{array}{r|r|r|r}
      \text{ours}= & x^4 & +${KB}x^2 & +36 \\
      ${v(T`(x^2+6)^2=`)} & ${v(T`x^4`)} & ${v(T`+12x^2`)} & ${v(T`+36`)}
    \end{array}`;
  };
  return (
    <>
      <Win from={0} to={S(1, 0) + 6}>
        <E x={960} y={130} stages={[[4, arr(false)], [S(0, 0.45), arr(true)]]} size={70} center />
      </Win>
      <E x={960} y={130} tex={T`x^4+${KB}x^2+36=(x^2+6)^2-(12-${KB})x^2`} start={S(1, 0.15)} size={62} center />
      <E x={960} y={260} tex={T`12-${KB}=p^2`} start={S(2, 0.1)} size={66} center color={GRN} />
      <Chip x={960} y={390} start={S(2, 0.5)} color={VIO} size={52} soft center><Tex tex={T`A^2-B^2=(A-B)(A+B)`} size={52} color={VIO} /></Chip>
      <E x={960} y={540} tex={T`(\underbrace{x^2+6}_{A}-\underbrace{px}_{B})(\underbrace{x^2+6}_{A}+\underbrace{px}_{B})`} start={S(3, 0.1)} size={64} center />
    </>
  );
};

// ---------- solution 2: count ----------
const Tile: React.FC<{ cx: number; y: number; start: number; color: string; v: number; grey?: boolean; tick?: boolean }> = ({ cx, y, start, color, v, grey = false, tick = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  const col = grey ? '#b8bfce' : color;
  return (
    <div style={{ position: 'absolute', left: cx - 70, top: y, width: 140, height: 84, transform: `scale(${p})`, boxSizing: 'border-box', border: `5px solid ${col}`, background: grey ? '#eef0f5' : '#fff', color: col, borderRadius: 18, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, textDecoration: grey ? 'line-through' : 'none' }}>
      {v}{!grey && tick && <span style={{ fontSize: 34 }}>✓</span>}
    </div>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const sq1 = range(11).map((i) => (i + 1) ** 2);
  const sq2 = range(10).map((i) => (i + 1) ** 2);
  const a1 = spread(S(0, 0.38), S(0, 0.95), 11);
  const a2 = spread(S(1, 0.6), S(1, 0.97), 10);
  return (
    <>
      <Win from={0} to={S(2, 0) + 6}>
        <E x={960} y={105} tex={T`12-${KB}\le 112`} start={S(0, 0.15)} size={54} center />
        {sq1.map((v, i) => <Tile key={i} cx={125 + i * 167} y={190} start={a1[i]} color={GRN} v={v} grey={i === 10} />)}
        <Count x={960} y={292} starts={a1.slice(0, 10)} color={GRN} />
        <E x={960} y={405} tex={T`x^4+${KB}x^2+36=(x^2-6)^2-(-12-${KB})x^2`} start={S(1, 0.08)} size={50} center />
        <E x={960} y={490} tex={T`-12-${KB}\le 88`} start={S(1, 0.42)} size={54} center color={BLU} />
        {sq2.map((v, i) => <Tile key={i} cx={125 + i * 167} y={585} start={a2[i]} color={BLU} v={v} grey={i === 9} />)}
        <Count x={960} y={690} starts={a2.slice(0, 9)} color={BLU} />
      </Win>
      <Win from={S(2, 0)} to={S(3, 0) + 6}>
        <E x={960} y={300} tex={T`${cl(VIO, '10')}+${cl(GRN, '10')}+${cl(BLU, '9')}-4=25`} start={S(2, 0.3)} size={88} center />
        <Label x={960} y={470} start={S(2, 0.5)} size={46} color={MUT} center>factor pairs, plus-6 family, minus-6 family, minus repeats</Label>
      </Win>
      <Win from={S(3, 0)}>
        <Box x={260} y={170} w={1400} h={480} start={S(3, 0.05)} color={VIO} width={7}>
          <div style={{ padding: '30px 50px', textAlign: 'center' }}>
            <div style={{ fontSize: 56, fontWeight: 900, color: VIO }}>Pick this one when</div>
            <div style={{ fontSize: 52, fontWeight: 800, marginTop: 10 }}>first and last terms are perfect squares</div>
            <div style={{ marginTop: 22 }}><Tex tex={T`x^4=(x^2)^2\qquad 36=6^2`} size={68} /></div>
            <div style={{ marginTop: 22 }}><Tex tex={T`(x^2\pm 6)^2-\square\cdot x^2`} size={68} color={VIO} /></div>
          </div>
        </Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; head: string; tex: string; note?: string }> = ({ x, y, w, h, start, head, tex, note }) => {
  const f = useCurrentFrame();
  return (
    <Box x={x} y={y} w={w} h={h} start={start} color={RED} width={6}>
      <div style={{ opacity: ease(f, start, 10), padding: '14px 26px', whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: RED }}>{head}</div>
        <div style={{ marginTop: 6 }}><Tex tex={tex} size={56} /></div>
        {note && <div style={{ fontSize: 38, fontWeight: 700, color: MUT, marginTop: 2 }}>{note}</div>}
      </div>
    </Box>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={60} y={115} w={540} h={230} start={S(0, 0.1)} head="A · 10" tex={cl(VIO, '10')} note="case 1 only" />
      <TrapCard x={650} y={115} w={600} h={230} start={S(1, 0.1)} head="C · 18" tex={T`${cl(VIO, '10')}+${cl(GRN, '8')}`} note="8 new (repeats removed)" />
      <TrapCard x={1300} y={115} w={560} h={230} start={S(1, 0.45)} head="B · 17" tex={T`${cl(VIO, '10')}+${cl(BLU, '7')}`} note="7 new" />
      <TrapCard x={60} y={395} w={900} h={250} start={S(2, 0.1)} head="E · 29" tex={T`${cl(VIO, '10')}+${cl(GRN, '10')}+${cl(BLU, '9')}=29`} note="repeats kept" />
      <Box x={1010} y={395} w={850} h={450} start={S(3, 0.05)} color={RED} width={6}>
        <div style={{ padding: '18px 34px', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: RED }}>no real roots ≠ can't factor</div>
          <div style={{ marginTop: 10 }}><Tex tex={T`${KB}=11`} size={56} /></div>
          <div style={{ marginTop: 4 }}><Tex tex={T`x^4+11x^2+36>0`} size={56} /></div>
          <div style={{ fontSize: 40, fontWeight: 700, color: MUT, marginTop: 4 }}>for every x, yet it still factors:</div>
          <div style={{ marginTop: 6 }}><Tex tex={T`=(x^2+x+6)(x^2-x+6)`} size={56} color={GRN} /></div>
        </div>
      </Box>
    </>
  );
};

// ---------- variant ----------
const VPOLY = T`x^4+${KB}x^2+4`;
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={960} y={150} tex={VPOLY} start={S(0, 0.15)} size={110} center />
      <Label x={960} y={340} start={S(1, 0.05)} size={52} color={MUT} center>for how many integers k</Label>
      <E x={960} y={430} tex={T`-30\le ${KB}\le 30`} start={S(1, 0.15)} size={80} center />
      <Label x={960} y={600} start={S(1, 0.55)} size={56} center>can it be factored?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} poly={VPOLY} range={T`-30\le ${KB}\le 30`} intro={<>For how many integers <Tex tex={KB} size={46} /> can this be factored?</>} />
);

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const ys = [130, 330, 530];
  const a = spread(S(0, 0.1), S(0, 0.85), 4);
  const b = spread(S(1, 0.35), S(1, 0.92), 5);
  const c = spread(S(2, 0.4), S(2, 0.92), 5);
  const X0 = 800, DX = 190;
  const pos = (r: number, i: number) => ({ cx: X0 + i * DX, cy: ys[r] + CHH / 2 });
  return (
    <>
      <E x={60} y={ys[0] + 4} tex={T`ab=4:\ 1\cdot4,\ 2\cdot2`} start={S(0, 0.0)} size={48} />
      <ChipRow vals={VL1} cx={X0 + 1.5 * DX} dx={DX} y={ys[0]} starts={a} color={VIO} size={48} />
      <Count x={1750} y={ys[0] + 8} starts={a} color={VIO} label="" />
      <E x={60} y={ys[1] + 4} tex={T`c=2:\ ${KB}=4-p^2`} start={S(1, 0.05)} size={48} color={GRN} />
      <ChipRow vals={VL2} cx={X0 + 2 * DX} dx={DX} y={ys[1]} starts={b} color={GRN} size={48} labels={range(5).map((i) => `p=${i + 1}`)} labelColor={GRN} />
      <Count x={1750} y={ys[1] + 8} starts={b} color={GRN} label="" />
      <Label x={1700} y={ys[1] + CHH + 70} start={S(1, 0.9)} size={40} color={RED} weight={800} center>p=6 → −32 ✗</Label>
      <E x={60} y={ys[2] + 4} tex={T`c=-2:\ ${KB}=-4-p^2`} start={S(2, 0.05)} size={48} color={BLU} />
      <ChipRow vals={VL3} cx={X0 + 2 * DX} dx={DX} y={ys[2]} starts={c} color={BLU} size={48} labels={range(5).map((i) => `p=${i + 1}`)} labelColor={BLU} />
      <Count x={1750} y={ys[2] + 8} starts={c} color={BLU} label="" />
      <E x={110} y={720} stages={[[S(3, 0.1), T`${cl(VIO, '4')}+${cl(GRN, '5')}+${cl(BLU, '5')}=14`], [S(3, 0.55), T`14-2`], [S(3, 0.75), T`14-2=12`]]} size={76} />
      <Ring {...pos(0, 3 - 0)} start={S(3, 0.3)} />
      <Ring {...pos(1, 2)} start={S(3, 0.36)} />
      <Ring {...pos(2, 0)} start={S(3, 0.42)} />
      <Badge x={1300} y={765} value="12" start={S(3, 0.8)} r={85} />
      <Chime start={S(3, 0.93)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const card = (y: number, start: number, color: string, tex: string, text: string) => (
    <Box x={110} y={y} w={1700} h={190} start={start} color={color} width={7} fill="#fff">
      <div style={{ padding: '14px 40px', opacity: ease(f, start, 10) }}>
        <div style={{ fontSize: 44, fontWeight: 800, color }}>{text}</div>
        <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={tex} size={60} /></div>
      </div>
    </Box>
  );
  return (
    <>
      {card(120, S(0, 0.15), VIO, T`ab=\text{constant}\;\Rightarrow\;${KB}=a+b`, 'Start with factor pairs')}
      {card(340, S(1, 0.1), GRN, T`(x^2+px+c)(x^2-px+c),\;${KB}=2c-p^2`, 'If the constant is a square, c²')}
      {card(560, S(2, 0.1), AMB, T`c\ \text{and}\ -c,\ \text{then cross out repeats}`, 'Then clean up')}
      {f >= 0 && <SignOff start={S(3, 0.1)} text="Keep exploring!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-shapes': Sol1Shapes,
  'sol1-match': Sol1Match,
  'sol1-pairs': Sol1Pairs,
  'sol1-plus6': Sol1Plus6,
  'sol1-minus6': Sol1Minus6,
  'sol1-repeats': Sol1Repeats,
  'sol1-why': Sol1Why,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the polynomial with k in an amber box and two empty bracket tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="h" style={{ color: RED }}>Hidden</span>, 'Splits?']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={POLY} size={78} /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Tex tex="=" size={80} />
        <div style={{ border: `7px solid ${VIO}`, background: C.violetSoft, borderRadius: 26, padding: '6px 30px' }}><Tex tex={T`(\,?\,)`} size={90} color={VIO} /></div>
        <div style={{ border: `7px solid ${GRN}`, background: C.primarySoft, borderRadius: 26, padding: '6px 30px' }}><Tex tex={T`(\,?\,)`} size={90} color={GRN} /></div>
      </div>
    </div>
  </ThumbFrame>
);
