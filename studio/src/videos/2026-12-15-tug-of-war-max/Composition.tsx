import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-tug-of-war-max';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
type Pt = [number, number];
const RED = C.red;
const GRN = C.green;
const PRI = C.primary; // a
const VIO = C.violet; // b
const GREY = '#8a91a0';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DEG = Math.PI / 180;

// ---------- the circle panel: unit circle, 240 px per unit, origin (430, 400), y up ----------
const O: Pt = [430, 400];
const U = 240;
const PX = (a: number, b: number): Pt => [O[0] + U * a, O[1] - U * b];
const onC = (deg: number): Pt => [Math.cos(deg * DEG), Math.sin(deg * DEG)];
const GEN: Pt = [0.3, Math.sqrt(1 - 0.09)]; // a generic point on the circle (a = 0.3)
const GEN_DEG = Math.atan2(GEN[1], GEN[0]) / DEG;
const B_DEG = -45; // trap B: a = -b
const M: Pt = [(Math.sqrt(15) + Math.sqrt(3)) / 6, (Math.sqrt(3) - Math.sqrt(15)) / 6]; // the max (only after sol1[11])
const M_DEG = Math.atan2(M[1], M[0]) / DEG;
const NLY = 780; // number line y

const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const red = (s: string) => col(RED, s);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={color === '#fff' ? 'none' : C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Fade + slide-up wrapper for anything placed on the right of the stage. */
const Show: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out, w, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, out }) => (
  <Show x={x} y={y} start={start} out={out}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 40, children }) => (
  <Show x={x} y={y} start={start} out={out} style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900 }}>
    {children}
  </Show>
);

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, out, border, children }) => (
  <Show x={x} y={y} start={start} out={out} w={w} style={{ whiteSpace: 'normal', background: C.card, borderRadius: 28, border: border ? `7px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', padding: '22px 34px', boxSizing: 'border-box' }}>
    {children}
  </Show>
);

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; tex: string; color?: string; border?: string }> = ({ x, y, start, out, size = 62, tex, color = C.ink, border = GRN }) => (
  <Show x={x} y={y} start={start} out={out} style={{ border: `7px solid ${border}`, borderRadius: 22, padding: '6px 28px', background: C.card }}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

const Tick: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string }> = ({ x, y, start, out, size = 64, color = GRN }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the circle panel + tug-of-war number line ----------
type FigProps = {
  pt?: Pt; // (a, b), maths coords
  label?: { text: string; color: string; dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' } | null;
  pcol?: string;
  nl?: number; // number line opacity
  brk?: number; // bracket opacity
  ring?: number; // frames since the green pulse started (<0 = none)
  eq?: number; // opacity of the "a^2 + b^2 = 1" label
  drops?: number;
};

const Fig: React.FC<FigProps> = ({ pt = onC(GEN_DEG), label = null, pcol = C.amber, nl = 0, brk = 0, ring = -1, eq = 1, drops = 1 }) => {
  const [a, b] = pt;
  const Pp = PX(a, b);
  const pa = PX(a, 0);
  const pb = PX(0, b);
  const xa = O[0] + U * a;
  const xb = O[0] + U * b;
  const rp = ring >= 0 ? (ring % 45) / 45 : 0;
  return (
    <>
      <Stage>
        <line x1={PX(-1.15, 0)[0]} y1={O[1]} x2={PX(1.15, 0)[0]} y2={O[1]} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <line x1={O[0]} y1={PX(0, -1.1)[1]} x2={O[0]} y2={PX(0, 1.15)[1]} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        {[-1, 1].map((v) => (
          <g key={v}>
            <line x1={PX(v, 0)[0]} y1={O[1] - 10} x2={PX(v, 0)[0]} y2={O[1] + 10} stroke={C.ink} strokeWidth={5} />
            <line x1={O[0] - 10} y1={PX(0, v)[1]} x2={O[0] + 10} y2={PX(0, v)[1]} stroke={C.ink} strokeWidth={5} />
          </g>
        ))}
        <Lbl p={[PX(1, 0)[0], O[1] + 40]} text="1" color={GREY} size={44} weight={800} />
        <Lbl p={[PX(-1, 0)[0], O[1] + 40]} text="−1" color={GREY} size={44} weight={800} />
        <Lbl p={[O[0] - 40, PX(0, 1)[1] + 4]} text="1" color={GREY} size={44} weight={800} />
        <Lbl p={[O[0] - 52, PX(0, -1)[1] - 4]} text="−1" color={GREY} size={44} weight={800} />
        <Lbl p={[PX(1.15, 0)[0] + 6, O[1] - 38]} text="a" color={PRI} size={56} />
        <Lbl p={[O[0] - 36, PX(0, 1.15)[1]]} text="b" color={VIO} size={56} />
        <circle cx={O[0]} cy={O[1]} r={U} fill="none" stroke={C.blue} strokeWidth={7} />
        {ring >= 0 && <circle cx={Pp[0]} cy={Pp[1]} r={26 + 40 * rp} fill="none" stroke={GRN} strokeWidth={7} opacity={0.8 * (1 - rp)} />}
        {drops > 0 && (
          <>
            <line x1={Pp[0]} y1={Pp[1]} x2={pa[0]} y2={pa[1]} stroke={PRI} strokeWidth={4} strokeDasharray="10 9" opacity={0.8} />
            <line x1={Pp[0]} y1={Pp[1]} x2={pb[0]} y2={pb[1]} stroke={VIO} strokeWidth={4} strokeDasharray="10 9" opacity={0.8} />
            <circle cx={pa[0]} cy={pa[1]} r={11} fill={PRI} />
            <circle cx={pb[0]} cy={pb[1]} r={11} fill={VIO} />
          </>
        )}
        <circle cx={Pp[0]} cy={Pp[1]} r={22} fill={pcol} stroke={C.ink} strokeWidth={5} />
        {label && <Lbl p={[Pp[0] + label.dx, Pp[1] + label.dy]} text={label.text} color={label.color} size={52} anchor={label.anchor ?? 'start'} />}
        {/* tug-of-war number line */}
        {nl > 0 && (
          <g opacity={nl}>
            <line x1={NXY(-1.12)} y1={NLY} x2={NXY(1.12)} y2={NLY} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            {[-1, 0, 1].map((v) => (
              <g key={v}>
                <line x1={NXY(v)} y1={NLY - 12} x2={NXY(v)} y2={NLY + 12} stroke={C.ink} strokeWidth={5} />
                <Lbl p={[NXY(v), NLY + 44]} text={v === 0 ? '0' : v < 0 ? '−1' : '1'} color={GREY} size={40} weight={800} />
              </g>
            ))}
            {brk > 0 && (
              <g opacity={brk}>
                <path d={`M ${xb} ${NLY - 38} L ${xb} ${NLY - 56} L ${xa} ${NLY - 56} L ${xa} ${NLY - 38}`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
              </g>
            )}
            <circle cx={xb} cy={NLY} r={30} fill={VIO} />
            <circle cx={xa} cy={NLY} r={30} fill={PRI} />
            <Lbl p={[xb, NLY + 2]} text="b" color="#fff" size={44} />
            <Lbl p={[xa, NLY + 2]} text="a" color="#fff" size={44} />
          </g>
        )}
      </Stage>
      {eq > 0 && (
        <div style={{ position: 'absolute', left: 30, top: 120, opacity: eq }}>
          <Tex tex={T`a^2 + b^2 = 1`} size={52} />
        </div>
      )}
      {nl > 0 && brk > 0 && (
        <div style={{ position: 'absolute', left: (xa + xb) / 2, top: NLY - 92, transform: 'translate(-50%, -50%)', opacity: nl * brk, whiteSpace: 'nowrap' }}>
          <Tex tex={T`d = |a - b|`} size={50} />
        </div>
      )}
    </>
  );
};
const NXY = (v: number) => O[0] + U * v;

// ---------- the question card + choices ----------
const CHOICES = [T`2`, T`\dfrac{3\sqrt{2}}{2}`, T`\dfrac{5\sqrt{15}}{9}`, T`\sqrt{5}`, T`2\sqrt{2}`];

const QCard: React.FC<{ start: number; scene?: Scene; marks?: boolean }> = ({ start, scene, marks }) => {
  const m1 = scene ? at(scene, 0, 0.5) : -30;
  const m2 = scene ? at(scene, 0, 0.75) : -30;
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={1000} y={110} w={880} start={start}>
      <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.55 }}>
        Real numbers a and b satisfy
        <br />
        <Mk on={m1}><Tex tex={T`a^2 + b^2 = 1`} size={54} /></Mk>.
        <br />
        <Mk on={m2}>Largest</Mk> possible value of
        <br />
        <Mk on={m2 + 14}><Tex tex={T`|a - b| + |a^3 - b^3|`} size={54} /></Mk> ?
      </div>
    </Card>
  );
};

/** Choice chips in two rows; `hi(i)` = [from, to] highlight window, `start(i)` = frame it appears. */
const ChipRows: React.FC<{ y: number; start: (i: number) => number; hi?: (i: number) => [number, number] | null }> = ({ y, start, hi }) => {
  const f = useCurrentFrame();
  const chip = (i: number) => {
    const w = hi?.(i);
    const on = w ? ease(f, w[0], 6) * (1 - ease(f, w[1], 6)) : 0;
    return (
      <div key={i} style={{ opacity: ease(f, start(i), 10), transform: `scale(${1 + 0.07 * on})`, background: C.card, borderRadius: 18, border: `6px solid ${on > 0.5 ? VIO : 'transparent'}`, boxShadow: on > 0.5 ? `0 0 0 6px ${C.violetSoft}` : '0 4px 14px rgba(30,40,80,0.07)', padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
        <Tex tex={CHOICES[i]} size={58} />
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', gap: 22 }}>{[0, 1, 2].map(chip)}</div>
      <div style={{ display: 'flex', gap: 22 }}>{[3, 4].map(chip)}</div>
    </div>
  );
};

// =====================================================================================
// intro, question, asked, try1
// =====================================================================================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 1, 0.05), 80);
  const ang = lerp(GEN_DEG, B_DEG, t);
  const arrived = ease(f, at(scene, 1, 0.05) + 70, 10);
  return (
    <>
      <Fig pt={onC(ang)} nl={1} brk={1} label={arrived > 0 ? { text: 'a = −b ?', color: RED, dx: 40, dy: 54 } : null} />
      <Card x={1000} y={120} w={880} start={-30}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`|a - b| + |a^3 - b^3|`} size={60} />
        </div>
      </Card>
      <Card x={1000} y={330} w={880} start={at(scene, 0, 0.45)} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
          <Tex tex={T`\dfrac{3\sqrt{2}}{2}`} size={104} color={RED} />
        </div>
      </Card>
      <Cross x={1740} y={300} start={at(scene, 0, 0.7)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const win = (i: number): [number, number] | null => {
    if (i < 3) {
      const w: [number, number][] = [[0.02, 0.2], [0.2, 0.55], [0.55, 1]];
      return [at(scene, 3, w[i][0]), at(scene, 3, w[i][1])];
    }
    const w: [number, number][] = [[0, 0.42], [0.42, 1]];
    return [at(scene, 4, w[i - 3][0]), at(scene, 4, w[i - 3][1])];
  };
  return (
    <>
      <Fig pt={onC(B_DEG)} />
      <QCard start={-30} />
      <ChipRows y={500} start={(i) => at(scene, 2, 0.75 + i * 0.05)} hi={win} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig pt={onC(85 + 22 * Math.sin(f / 22))} />
      <QCard start={-30} scene={scene} marks />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-30} />
    <ChipRows y={500} start={() => -30} />
    <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
  </>
);

// =====================================================================================
// shrink to one letter
// =====================================================================================

const ShrinkFactor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nl = ease(f, at(scene, 5, 0.1), 12);
  const old = at(scene, 5, 0.0);
  return (
    <>
      <Fig pt={onC(GEN_DEG)} nl={nl} brk={nl} />
      <Eq y={120} start={at(scene, 1, 0.5)} out={old} tex={T`a^3 - b^3 = (a - b)(a^2 + ab + b^2)`} size={54} />
      <Eq y={215} start={at(scene, 2, 0.5)} out={old} tex={T`= (a - b)(1 + ab)`} size={54} />
      <Tag x={1500} y={225} color={VIO} start={at(scene, 2, 0.3)} out={old} size={36}>
        <Tex tex={T`a^2 + b^2 = 1`} size={48} color="#fff" />
      </Tag>
      <Eq y={340} start={at(scene, 3, 0.5)} out={old} tex={T`(a + b)^2 = a^2 + 2ab + b^2`} size={54} />
      <Eq y={425} start={at(scene, 3, 0.7)} out={old} tex={T`= 1 + 2ab \ge 0`} size={54} />
      <Eq y={550} start={at(scene, 4, 0.2)} tex={T`ab \ge -\dfrac{1}{2}`} size={56} />
      <Eq y={685} start={at(scene, 4, 0.6)} tex={T`1 + ab \ge \dfrac{1}{2}`} size={56} />
      <Tag x={1480} y={715} color={GRN} start={at(scene, 4, 0.75)} size={40}>
        positive ✓
      </Tag>
      <Boxed x={1000} y={130} start={at(scene, 5, 0.3)} size={58} border={VIO} tex={T`d = |a - b|`} />
      <Eq y={245} start={at(scene, 5, 0.65)} size={52} tex={T`\text{sum} = |a - b| + |a^3 - b^3|`} />
      <Eq y={335} start={at(scene, 6, 0.3)} size={56} tex={T`= d + d(1 + ab)`} />
      <Boxed x={1000} y={420} start={at(scene, 6, 0.7)} size={60} tex={T`= d(2 + ab)`} />
    </>
  );
};

const ShrinkD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, at(scene, 4, 0.1), 30);
  const old = at(scene, 3, 0.0);
  return (
    <>
      <Fig pt={onC(lerp(GEN_DEG, B_DEG, mv))} nl={1} brk={1} />
      <Eq y={110} start={at(scene, 0, 0.35)} out={old} tex={T`(a - b)^2 = a^2 - 2ab + b^2`} size={54} />
      <Eq y={190} start={at(scene, 0, 0.7)} out={old} tex={T`= 1 - 2ab`} size={54} />
      <Eq y={280} start={at(scene, 1, 0.2)} out={old} tex={T`d^2 = 1 - 2ab`} size={54} />
      <Eq y={365} start={at(scene, 1, 0.6)} out={old} tex={T`ab = \dfrac{1 - d^2}{2}`} size={54} />
      <Eq y={490} start={at(scene, 2, 0.15)} out={old} tex={T`2 + ab = 2 + \dfrac{1 - d^2}{2}`} size={54} />
      <Eq y={620} start={at(scene, 2, 0.6)} out={old} tex={T`= \dfrac{5 - d^2}{2}`} size={54} />
      <Boxed x={1000} y={105} start={at(scene, 3, 0.4)} size={60} tex={T`\text{sum} = \dfrac{d(5 - d^2)}{2}`} />
      <Tag x={1000} y={285} color={GRN} start={at(scene, 3, 0.85)} size={42}>
        one letter!
      </Tag>
      <Eq y={360} start={at(scene, 4, 0.1)} size={56} tex={T`ab \ge -\dfrac{1}{2}`} />
      <Eq y={500} start={at(scene, 4, 0.35)} size={56} tex={T`d^2 = 1 - 2ab \le 1 + 1 = 2`} />
      <Boxed x={1000} y={620} start={at(scene, 4, 0.7)} size={60} border={VIO} tex={T`d^2 \le 2`} />
    </>
  );
};

// =====================================================================================
// Solution 1
// =====================================================================================

const PINNED = T`\text{sum} = \dfrac{d(5 - d^2)}{2}`;

/** Three coloured blocks (widths animate) at (1000, y). */
const Blocks: React.FC<{ y: number; start: number; out?: number; grow: number; tex1: string }> = ({ y, start, out, grow, tex1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const w = [lerp(150, 250, grow), 270, 270];
  const colors = [VIO, PRI, PRI];
  const texs = [tex1, T`5 - d^2`, T`5 - d^2`];
  let x = 1000;
  return (
    <>
      {w.map((wi, i) => {
        const left = x;
        x += wi + 14;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: wi, height: 100, background: colors[i], borderRadius: 18, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={texs[i]} size={52} color="#fff" />
          </div>
        );
      })}
    </>
  );
};

const EqualBars: React.FC<{ y: number; start: number; out?: number; label: string }> = ({ y, start, out, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 284, top: y, width: 270, height: 170, background: i === 0 ? VIO : PRI, borderRadius: 18, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={label} size={56} color="#fff" />
        </div>
      ))}
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, at(scene, 5, 0.15), 22);
  const wob = at(scene, 4, 0.35);
  const wobble = f >= wob && f < wob + 40 ? Math.sin((f - wob) * 0.9) * 10 * (1 - (f - wob) / 40) : 0;
  const shake = f >= at(scene, 0, 0.3) && f < at(scene, 0, 0.9) ? Math.sin(f * 0.7) * 8 : 0;
  const slide = ease(f, at(scene, 9, 0), 14);
  const c9 = at(scene, 9, 0);
  const move = at(scene, 10, 0.0);
  const reveal = at(scene, 11, 0.12);
  const toM = ease(f, at(scene, 11, 0.7), 24);
  const pt = f >= at(scene, 11, 0.7) ? ([lerp(onC(B_DEG)[0], M[0], toM), lerp(onC(B_DEG)[1], M[1], toM)] as Pt) : onC(B_DEG);
  return (
    <>
      <Fig pt={pt} nl={1} brk={1} pcol={toM > 0.5 ? GRN : C.amber} ring={f >= at(scene, 11, 0.9) ? f - at(scene, 11, 0.9) : -1} />
      <Boxed x={1000} y={95} start={-30} size={50} tex={PINNED} />
      {/* [0] the tug of war */}
      <Show x={1000} y={300} start={at(scene, 0, 0.1)} out={at(scene, 1, 0.1)}>
        <div style={{ position: 'relative', width: 880, height: 150 }}>
          <svg width={880} height={150} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={190 + shake} y1={75} x2={690 + shake} y2={75} stroke="#a9754a" strokeWidth={14} strokeLinecap="round" />
            <circle cx={440 + shake} cy={75} r={20} fill={RED} stroke={C.ink} strokeWidth={5} />
          </svg>
          <div style={{ position: 'absolute', left: -shake, top: 22, background: VIO, color: '#fff', borderRadius: 24, padding: '8px 26px' }}>
            <Tex tex={T`d \uparrow`} size={60} color="#fff" />
          </div>
          <div style={{ position: 'absolute', right: shake, top: 22, background: RED, color: '#fff', borderRadius: 24, padding: '8px 26px' }}>
            <Tex tex={T`5 - d^2 \downarrow`} size={60} color="#fff" />
          </div>
        </div>
      </Show>
      <Eq y={270} start={at(scene, 1, 0.45)} out={at(scene, 7, 0)} tex={T`(\text{sum})^2 = \dfrac{d^2(5 - d^2)^2}{4}`} size={54} />
      <Blocks y={440} start={at(scene, 2, 0.4)} out={at(scene, 7, 0)} grow={grow} tex1={grow > 0.5 ? T`2d^2` : T`d^2`} />
      <Eq y={555} start={at(scene, 4, 0.2)} out={at(scene, 5, 0.25)} x={1000 + wobble} tex={T`\text{total} = ${red('10 - d^2')}`} size={56} />
      <Eq y={555} start={at(scene, 5, 0.5)} out={at(scene, 7, 0)} tex={T`\text{total} = ${col(GRN, '10')}`} size={56} />
      <Card x={1000} y={680} w={880} start={at(scene, 3, 0.35)} out={at(scene, 6, 0)} border={VIO}>
        <div style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>Fixed sum → the biggest product is when the parts are equal</div>
      </Card>
      <Card x={1000} y={680} w={880} start={at(scene, 6, 0.3)} out={at(scene, 7, 0)}>
        <div style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
          product × 2 → same best <Tex tex={T`d`} size={54} />
        </div>
      </Card>
      {/* [7]-[11] */}
      <EqualBars y={250} start={at(scene, 7, 0.3)} out={c9} label={T`\dfrac{10}{3}`} />
      <Eq y={460} start={at(scene, 7, 0.65)} out={c9} tex={T`2d^2 = 5 - d^2`} size={56} />
      <Eq y={lerp(520, 270, slide)} start={at(scene, 8, 0.2)} tex={T`d^2 = \dfrac{5}{3} \le 2`} size={56} />
      <Tick x={1470} y={lerp(530, 280, slide)} start={at(scene, 8, 0.7)} />
      <Eq y={440} start={at(scene, 9, 0.2)} tex={T`d = \dfrac{\sqrt{15}}{3}`} size={56} />
      <Eq y={440} x={1420} start={at(scene, 9, 0.6)} tex={T`5 - d^2 = \dfrac{10}{3}`} size={56} />
      <Eq y={590} start={move + 20} tex={T`\text{sum} = \dfrac{\sqrt{15}}{3} \cdot \dfrac{10}{3} \cdot \dfrac{1}{2}`} size={52} />
      <Boxed x={1000} y={740} start={reveal} size={56} tex={T`= \dfrac{5\sqrt{15}}{9}`} color={GRN} />
      <Show x={1480} y={770} start={at(scene, 11, 0.8)} style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 54, fontWeight: 900 }}>
        Choice C ✓
      </Show>
      <Chime start={at(scene, 11, 0.88)} />
    </>
  );
};

// =====================================================================================
// Solution 2 (perfect square): graph of (sum)^2 = x(5 - x)^2 / 4
// =====================================================================================

const GX = (x: number) => 200 + 280 * x;
const GY = (y: number) => 740 - 100 * y;
const hill = (x: number) => (x * (5 - x) ** 2) / 4;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, at(scene, 2, 0.1), 70);
  const n = 90;
  const pts: Pt[] = Array.from({ length: n + 1 }, (_, i) => [GX((2 * i) / n), GY(hill((2 * i) / n))] as Pt);
  const shown = pts.slice(0, Math.max(2, Math.round(draw * n) + 1));
  const dash = ease(f, at(scene, 2, 0.75), 14);
  const dot = ease(f, at(scene, 6, 0.6), 10);
  const idOut = at(scene, 8, 0);
  const expOut = at(scene, 5, 0);
  return (
    <>
      <Stage>
        {[1, 2, 3, 4, 5].map((v) => (
          <line key={v} x1={GX(0)} y1={GY(v)} x2={GX(2.1)} y2={GY(v)} stroke={C.line} strokeWidth={3} />
        ))}
        <line x1={GX(0)} y1={GY(0)} x2={GX(2.15)} y2={GY(0)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={GX(0)} y1={GY(0)} x2={GX(0)} y2={GY(5.2)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {[0, 1, 2].map((v) => (
          <g key={v}>
            <line x1={GX(v)} y1={GY(0) - 10} x2={GX(v)} y2={GY(0) + 10} stroke={C.ink} strokeWidth={5} />
            <Lbl p={[GX(v), GY(0) + 46]} text={String(v)} color={GREY} size={44} weight={800} />
          </g>
        ))}
        <line x1={GX(5 / 3)} y1={GY(0) - 10} x2={GX(5 / 3)} y2={GY(0) + 10} stroke={C.ink} strokeWidth={5} />
        <Lbl p={[GX(5 / 3) - 6, GY(0) + 46]} text="5/3" color={VIO} size={44} />
        {[1, 2, 3, 4, 5].map((v) => (
          <Lbl key={v} p={[GX(0) - 22, GY(v)]} text={String(v)} color={GREY} size={40} weight={800} anchor="end" />
        ))}
        <Lbl p={[GX(2.15) + 20, GY(0) - 32]} text="x" color={C.ink} size={52} />
        {draw > 0 && <polyline points={shown.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.blue} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
        {dash > 0 && <line x1={GX(5 / 3)} y1={GY(0)} x2={GX(5 / 3)} y2={lerp(GY(0), GY(5.2), dash)} stroke={VIO} strokeWidth={5} strokeDasharray="12 10" />}
        {dot > 0 && <circle cx={GX(5 / 3)} cy={GY(hill(5 / 3))} r={16 * dot} fill={GRN} stroke={C.ink} strokeWidth={4} />}
      </Stage>
      <div style={{ position: 'absolute', left: 250, top: 150, opacity: ease(f, at(scene, 2, 0.05), 10) }}>
        <Tex tex={T`(\text{sum})^2`} size={52} />
      </div>
      <Eq y={110} start={at(scene, 0, 0.45)} out={at(scene, 3, 0)} tex={T`x = d^2, \quad 0 \le x \le 2`} size={56} />
      <Eq y={200} start={at(scene, 1, 0.5)} out={at(scene, 3, 0)} tex={T`(\text{sum})^2 = \dfrac{x(5 - x)^2}{4}`} size={56} />
      {/* [3]-[7]: the identity */}
      <Eq y={110} start={at(scene, 3, 0.55)} out={idOut} tex={T`500 - 27x(5 - x)^2`} size={54} />
      <Eq y={190} start={at(scene, 4, 0.1)} out={idOut} tex={T`= (3x - 5)^2(20 - 3x)`} size={54} />
      <Eq y={275} x={1040} start={at(scene, 5, 0.25)} out={idOut} tex={T`\ge 0`} size={50} color={GRN} />
      <Eq y={275} x={1330} start={at(scene, 5, 0.6)} out={idOut} tex={T`> 0 \text{ since } x \le 2`} size={50} color={GRN} />
      <Show x={1000} y={340} start={at(scene, 4, 0.4)} out={expOut} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>
        Left side, expanded
      </Show>
      <Eq y={385} start={at(scene, 4, 0.5)} out={expOut} tex={T`500 - 675x + 270x^2 - 27x^3`} size={48} />
      <Tick x={1815} y={385} start={at(scene, 4, 0.9)} out={expOut} size={56} />
      <Show x={1000} y={470} start={at(scene, 4, 0.6)} out={expOut} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>
        Right side, expanded
      </Show>
      <Eq y={515} start={at(scene, 4, 0.7)} out={expOut} tex={T`(9x^2 - 30x + 25)(20 - 3x)`} size={48} />
      <Eq y={595} start={at(scene, 4, 0.8)} out={expOut} tex={T`= 500 - 675x + 270x^2 - 27x^3`} size={48} />
      <Tick x={1815} y={595} start={at(scene, 4, 0.95)} out={expOut} size={56} />
      <Eq y={380} start={at(scene, 6, 0.1)} out={idOut} tex={T`27x(5 - x)^2 \le 500`} size={56} />
      <Tag x={1000} y={470} color={VIO} start={at(scene, 6, 0.55)} out={at(scene, 7, 0.1)} size={40}>
        equal at x = 5/3
      </Tag>
      <Eq y={470} start={at(scene, 7, 0.1)} out={idOut} tex={T`\dfrac{x(5 - x)^2}{4} \le \dfrac{500}{108} = \dfrac{125}{27}`} size={54} />
      <Boxed x={1000} y={650} start={at(scene, 7, 0.55)} out={idOut} size={54} tex={T`\text{sum} \le \sqrt{\dfrac{125}{27}} = \dfrac{5\sqrt{15}}{9}`} color={GRN} />
      <Card x={1000} y={200} w={880} start={at(scene, 8, 0.15)} border={VIO}>
        <div style={{ fontSize: 54, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>When to pick this one?</div>
        <div style={{ fontSize: 48, fontWeight: 700, textAlign: 'center', lineHeight: 1.4, marginTop: 14 }}>
          You can guess the top <br />
          and want a proof
        </div>
      </Card>
    </>
  );
};

// =====================================================================================
// Traps: graph of the SUM itself, sum = sqrt(x)(5 - x)/2, x = d^2
// =====================================================================================

const TX = (x: number) => 1000 + 340 * x;
const TY = (y: number) => 420 - 100 * y;
const sumF = (x: number) => (Math.sqrt(x) * (5 - x)) / 2;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, 6, 50);
  const n = 90;
  const pts: Pt[] = Array.from({ length: n + 1 }, (_, i) => [TX((2 * i) / n), TY(sumF((2 * i) / n))] as Pt);
  const shown = pts.slice(0, Math.max(2, Math.round(draw * n) + 1));
  const arrow = ease(f, at(scene, 2, 0.1), 30);
  const arrowPts: Pt[] = Array.from({ length: 21 }, (_, i) => {
    const x = lerp(2, 5 / 3, i / 20);
    return [TX(x), TY(sumF(x))] as Pt;
  }).slice(0, Math.max(2, Math.round(arrow * 20) + 1));
  const aLast = arrowPts[arrowPts.length - 1];
  const aPrev = arrowPts[arrowPts.length - 2];
  const ang = Math.atan2(aLast[1] - aPrev[1], aLast[0] - aPrev[0]);
  const dB = ease(f, at(scene, 0, 0.3), 10);
  const dC = ease(f, at(scene, 2, 0.5), 10);
  const dA = ease(f, at(scene, 3, 0.1), 10);
  const lineE = ease(f, at(scene, 5, 0.1), 18);
  const lineD = ease(f, at(scene, 6, 0.1), 18);
  const toA = ease(f, at(scene, 3, 0.1), 24);
  const P1 = [lerp(onC(B_DEG)[0], 1, toA), lerp(onC(B_DEG)[1], 0, toA)] as Pt;
  const lab = f < at(scene, 3, 0.05) ? { text: 'a = −b', color: RED, dx: 40, dy: 54 } : toA >= 1 ? { text: '(1, 0)', color: RED, dx: 24, dy: -84 } : null;
  const Dot: React.FC<{ p: Pt; o: number; color: string; letter: string }> = ({ p, o, color, letter }) =>
    o <= 0 ? null : (
      <g opacity={o}>
        <circle cx={p[0]} cy={p[1]} r={22 * o} fill={color} stroke={C.bg} strokeWidth={3} />
        <Lbl p={[p[0], p[1] + 2]} text={letter} color="#fff" size={34} />
      </g>
    );
  const Bcard = at(scene, 3, 0);
  return (
    <>
      <Fig pt={P1} nl={1} brk={1} label={lab} pcol={RED} />
      <Stage>
        {[1, 2, 3].map((v) => (
          <line key={v} x1={TX(0)} y1={TY(v)} x2={TX(2.05)} y2={TY(v)} stroke={C.line} strokeWidth={3} />
        ))}
        <line x1={TX(0)} y1={TY(0)} x2={TX(2.1)} y2={TY(0)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={TX(0)} y1={TY(0)} x2={TX(0)} y2={TY(3.15)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {[0, 1, 2].map((v) => (
          <g key={v}>
            <line x1={TX(v)} y1={TY(0) - 9} x2={TX(v)} y2={TY(0) + 9} stroke={C.ink} strokeWidth={5} />
            <Lbl p={[TX(v), TY(0) + 40]} text={String(v)} color={GREY} size={40} weight={800} />
          </g>
        ))}
        {[1, 2, 3].map((v) => (
          <Lbl key={v} p={[TX(0) - 20, TY(v)]} text={String(v)} color={GREY} size={40} weight={800} anchor="end" />
        ))}
        <Lbl p={[TX(2.1) + 16, TY(0) - 4]} text="d²" color={C.ink} size={44} anchor="start" />
        {draw > 0 && <polyline points={shown.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.blue} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
        {arrow > 0 && (
          <>
            <polyline points={arrowPts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.amber} strokeWidth={13} strokeLinecap="round" />
            <polygon points="0,0 -26,-14 -26,14" fill={C.amber} transform={`translate(${aLast[0]} ${aLast[1]}) rotate(${(ang / DEG).toFixed(1)})`} />
          </>
        )}
        {lineE > 0 && <line x1={TX(0)} y1={TY(2 * Math.SQRT2)} x2={lerp(TX(0), TX(2), lineE)} y2={TY(2 * Math.SQRT2)} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />}
        {lineE > 0 && <Lbl p={[TX(2) + 32, TY(2 * Math.SQRT2)]} text="E ≈ 2.83" color={RED} size={36} anchor="start" o={lineE} />}
        {lineD > 0 && <line x1={TX(0)} y1={TY(Math.sqrt(5))} x2={lerp(TX(0), TX(2), lineD)} y2={TY(Math.sqrt(5))} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />}
        {lineD > 0 && <Lbl p={[TX(2) + 32, TY(Math.sqrt(5)) - 8]} text="D ≈ 2.24" color={RED} size={36} anchor="start" o={lineD} />}
        <Dot p={[TX(1), TY(2)]} o={dA} color={RED} letter="A" />
        <Dot p={[TX(2), TY(sumF(2))]} o={dB} color={RED} letter="B" />
        <Dot p={[TX(5 / 3), TY(sumF(5 / 3))]} o={dC} color={GRN} letter="C" />
        <Lbl p={[TX(2) + 38, TY(sumF(2)) + 44]} text="≈ 2.12" color={RED} size={40} anchor="start" o={dB} />
        <Lbl p={[TX(5 / 3) - 10, TY(sumF(5 / 3)) + 56]} text="≈ 2.15" color={GRN} size={40} o={dC} />
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 40, opacity: ease(f, 10, 10) }}>
        <Tex tex={T`\text{sum}`} size={52} />
      </div>
      <Tag x={1150} y={320} color={C.amber} start={at(scene, 2, 0.4)} size={40}>
        the top is in the middle
      </Tag>
      {/* B card */}
      <Eq y={485} start={at(scene, 1, 0.1)} out={Bcard} tex={T`d^2 = 2`} size={56} />
      <Tag x={1250} y={495} color={RED} start={at(scene, 1, 0.25)} out={Bcard} size={38}>
        biggest
      </Tag>
      <Eq y={565} start={at(scene, 1, 0.5)} out={Bcard} tex={T`ab = -\dfrac{1}{2} \Rightarrow 2 + ab = \dfrac{3}{2}`} size={52} />
      <Tag x={1720} y={585} color={RED} start={at(scene, 1, 0.75)} out={Bcard} size={34}>
        smallest
      </Tag>
      <Eq y={680} start={at(scene, 1, 0.85)} out={Bcard} tex={red(T`\sqrt{2} \cdot \dfrac{3}{2} = \dfrac{3\sqrt{2}}{2}`)} size={52} />
      {/* A card */}
      <Eq y={500} start={at(scene, 3, 0.25)} out={at(scene, 4, 0)} tex={T`a = 1, \quad b = 0`} size={56} />
      <Eq y={590} start={at(scene, 3, 0.55)} out={at(scene, 4, 0)} tex={T`|1 - 0| + |1 - 0| = 1 + 1 = 2`} size={56} />
      {/* E card */}
      <Eq y={500} start={at(scene, 4, 0.25)} out={at(scene, 6, 0)} tex={T`d + d \, \cancel{(a^2 + ab + b^2)} \, ${red('1')}`} size={56} />
      <Eq y={600} start={at(scene, 4, 0.7)} out={at(scene, 6, 0)} tex={T`= d + d = 2d \le 2\sqrt{2}`} size={56} />
      <Tag x={1000} y={720} color={RED} start={at(scene, 5, 0.5)} out={at(scene, 6, 0)} size={42}>
        never reached
      </Tag>
      <Tag x={1000} y={540} color={RED} start={at(scene, 6, 0.4)} size={42}>
        D is above our max
      </Tag>
    </>
  );
};

// =====================================================================================
// Variant
// =====================================================================================

const VCard: React.FC = () => (
  <Card x={1000} y={170} w={880} start={-30}>
    <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.6 }}>
      <Tex tex={T`a^2 + b^2 = 3`} size={56} />
      <br />
      Largest possible value of
      <br />
      <Tex tex={T`|a^3 - b^3|`} size={56} /> ?
    </div>
  </Card>
);

const YourTurn: React.FC<{ start: number }> = ({ start }) => (
  <Show x={160} y={330} start={start} style={{ background: VIO, color: '#fff', borderRadius: 40, padding: '30px 60px', fontSize: 92, fontWeight: 900 }}>
    Your turn!
  </Show>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <YourTurn start={at(scene, 0, 0.05)} />
    <VCard />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const old = at(scene, 3, 0);
  const slide = ease(f, old, 16);
  const w = [250, 270, 270];
  const bars = at(scene, 4, 0.05);
  let x = 1000;
  return (
    <>
      <Eq y={110} start={at(scene, 0, 0.3)} out={old} tex={T`d^2 = 3 - 2ab`} size={56} />
      <Eq y={195} start={at(scene, 0, 0.7)} out={old} tex={T`ab = \dfrac{3 - d^2}{2}`} size={56} />
      <Eq y={350} start={at(scene, 1, 0.1)} out={old} tex={T`a^2 + ab + b^2 = 3 + ab`} size={56} />
      <Eq y={445} start={at(scene, 1, 0.45)} out={old} tex={T`= 3 + \dfrac{3 - d^2}{2} = \dfrac{9 - d^2}{2}`} size={56} />
      <Boxed x={1000} y={lerp(640, 110, slide)} start={at(scene, 2, 0.35)} size={58} tex={T`\text{value} = \dfrac{d(9 - d^2)}{2}`} />
      {w.map((wi, i) => {
        const left = x;
        x += wi + 14;
        const o = ease(f, at(scene, 3, 0.2 + i * 0.1), 12);
        const eq = f >= bars;
        const texs = eq ? [T`6`, T`6`, T`6`] : [T`2d^2`, T`9 - d^2`, T`9 - d^2`];
        return (
          <div key={i} style={{ position: 'absolute', left, top: 300, width: wi, height: 100, background: i === 0 ? VIO : PRI, borderRadius: 18, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={texs[i]} size={56} color="#fff" />
          </div>
        );
      })}
      <Eq y={420} start={at(scene, 3, 0.6)} tex={T`\text{total} = 18`} size={56} />
      <Eq y={510} start={at(scene, 4, 0.35)} tex={T`2d^2 = 9 - d^2 \Rightarrow d^2 = 3`} size={56} />
      <Eq y={600} start={at(scene, 4, 0.7)} tex={T`d^2 \le 6 \;\checkmark`} size={56} color={GRN} />
      <Boxed x={1000} y={700} start={at(scene, 5, 0.25)} size={64} tex={T`\sqrt{3} \cdot \dfrac{6}{2} = 3\sqrt{3}`} color={GRN} />
      <Chime start={at(scene, 5, 0.9)} />
    </>
  );
};

// =====================================================================================
// Recap
// =====================================================================================

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={150} w={1600} start={at(scene, 0, 0.1)} border={PRI}>
      <div style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}>Shrink to one letter</div>
      <div style={{ textAlign: 'center', marginTop: 10 }}>
        <Tex tex={T`d = |a - b|`} size={64} />
      </div>
    </Card>
    <Card x={160} y={440} w={1600} start={at(scene, 1, 0.1)} border={VIO}>
      <div style={{ fontSize: 58, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>Fixed sum → make the parts equal,</div>
      <div style={{ fontSize: 58, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>then check it's allowed</div>
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'shrink-factor': ShrinkFactor,
  'shrink-d': ShrinkD,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the unit circle with the a = -b point. No answer, no choices.
export const Thumb: React.FC = () => {
  const c: Pt = [330, 330];
  const u = 215;
  const p: Pt = [c[0] + u * 0.7071, c[1] + u * 0.7071];
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[
        'Think It’s',
        <span key="h">
          <Tex tex={T`\dfrac{3\sqrt{2}}{2}`} size={100} color={RED} />
          <span style={{ color: RED }}>?</span>
        </span>,
      ]}
    >
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 22, padding: '4px 26px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\max\; |a - b| + |a^3 - b^3|`} size={50} />
        </div>
        <svg viewBox="0 0 660 600" style={{ width: '100%', height: 520 }}>
          <line x1={c[0] - u * 1.2} y1={c[1]} x2={c[0] + u * 1.2} y2={c[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={c[0]} y1={c[1] + u * 1.15} x2={c[0]} y2={c[1] - u * 1.2} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={c[0]} cy={c[1]} r={u} fill="none" stroke={C.blue} strokeWidth={11} />
          <line x1={p[0]} y1={p[1]} x2={p[0]} y2={c[1]} stroke={PRI} strokeWidth={6} strokeDasharray="14 10" />
          <line x1={p[0]} y1={p[1]} x2={c[0]} y2={p[1]} stroke={VIO} strokeWidth={6} strokeDasharray="14 10" />
          <circle cx={p[0]} cy={p[1]} r={30} fill={RED} stroke={C.ink} strokeWidth={7} />
          <Lbl p={[c[0] + u * 1.2, c[1] - 44]} text="a" color={PRI} size={64} anchor="end" />
          <Lbl p={[c[0] + 50, c[1] - u * 1.2 + 10]} text="b" color={VIO} size={64} />
          <Lbl p={[p[0] - 16, p[1] + 62]} text="a = −b" color={RED} size={64} anchor="middle" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
