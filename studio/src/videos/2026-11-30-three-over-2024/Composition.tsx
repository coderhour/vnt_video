import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-11-30-three-over-2024';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // m
const VIO = C.violet; // n
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const M_ = '{\\color{#0cc281}m}';
const N_ = '{\\color{#7b61ff}n}';
const EQ2024 = `\\dfrac{1}{${M_}}+\\dfrac{1}{${N_}}=\\dfrac{3}{2024}`;
const EQ20 = `\\dfrac{1}{${M_}}+\\dfrac{1}{${N_}}=\\dfrac{3}{20}`;

// ---------- helpers ----------
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ x, y, text, color = INK, size = 52, anchor = 'middle', rot }) => (
  <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
    {text}
  </text>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; out?: number; size?: number }> = ({ x, y, ok, t, out, size }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);

/** Row of choice chips; `hi` lights one green at time `t`; `reds` outlines wrong chips from the given frames. */
const CHOICES = [16, 31, 32, 63, 64];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number; reds?: Record<number, number> }> = ({ x, y, size = 50, start = () => 0, hi, t = 0, reds = {} }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        const rd = reds[i] !== undefined ? ease(f, reds[i], 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : rd > 0 ? `rgba(239,67,67,${0.1 * rd})` : C.card, border: on > 0 ? `4px solid ${OK}` : rd > 0 ? `4px solid ${RED}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; tex: string; size?: number; border?: string; fill?: string; op?: number }> = ({ x, y, w, h, tex, size = 56, border = C.line, fill = C.card, op = 1 }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px solid ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: op, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {tex && <Tex tex={tex} size={size} color={INK} />}
    </div>
  );

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; ord?: number; glow?: number; num?: string }> = ({ x, y, w, size = 46, ord = 1e6, glow = -100, num = '2024' }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div>
        How many <Mark on={ord}>ordered</Mark> pairs (<span style={{ color: GRN }}>m</span>, <span style={{ color: VIO }}>n</span>) of positive integers satisfy
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
        <span style={{ background: `rgba(12,194,129,${0.18 * g})`, borderRadius: 14, padding: '0 14px' }}>
          <Tex tex={num === '2024' ? EQ2024 : EQ20} size={72} />
        </span>
      </div>
    </div>
  );
};

// ---------- intro ----------
const SQ = '{\\color{#0cc281}\\square}';
const SQ2 = '{\\color{#7b61ff}\\square}';
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pu = 1 + 0.05 * pulse(f, s(0, 0.55), 30);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 170, transform: `translateX(-50%) scale(${pu})`, whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <Tex tex={`\\dfrac{3}{2024}=\\dfrac{1}{${SQ}}+\\dfrac{1}{${SQ2}}`} size={128} />
      </div>
      <H t={s(1, 0.12)}>
        <Pill x={330} y={660} color={GRN} style={{ fontSize: 66, padding: '16px 52px' }}>
          more than 30?
        </Pill>
        <Pill x={1130} y={660} color={VIO} style={{ fontSize: 66, padding: '16px 52px' }}>
          fewer?
        </Pill>
      </H>
      <Tag x={960} y={790} t={s(1, 0.55)} size={56} color={C.muted} center>
        guess now!
      </Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={140} y={190} w={1640} glow={s(2, 0.1)} />
      </H>
      <ChoiceRow x={140} y={600} size={60} start={(i) => s(3, i * 0.17)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const chip = (x: number, tex: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: 520, background: C.card, border: `5px solid ${AMB}`, borderRadius: 26, padding: '14px 40px' }}>
        <Tex tex={tex} size={72} />
      </div>
    </H>
  );
  return (
    <>
      <H t={0}>
        <QCard x={140} y={170} w={1640} ord={s(0, 0.1)} />
      </H>
      {chip(420, `(${M_},\\,${N_})`, s(0, 0.35))}
      {chip(1060, `(${N_},\\,${M_})`, s(0, 0.55))}
      <H t={s(0, 0.5)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M770 538 L1030 538 M1004 514 L1030 538 L1004 562" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M1030 590 L770 590 M796 566 L770 590 L796 614" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
      <Tag x={960} y={690} t={s(0, 0.75)} size={54} color={AMB} center>
        swap = a new pair
      </Tag>
    </>
  );
};

// ---------- pause cards ----------
const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard x={90} y={170} w={1240} size={42} ord={-100} num={variant ? '20' : '2024'} />
    {!variant && <ChoiceRow x={90} y={650} size={50} />}
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// compact reminder equation at the top of solution scenes
const Mini: React.FC<{ num?: string; t?: number }> = ({ num = '2024', t = 0 }) => (
  <H t={t}>
    <Tx x={960} y={150} tex={num === '2024' ? EQ2024 : EQ20} size={56} center />
  </H>
);

// ---------- sol1-limit ----------
const Limit: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Mini />
      <H t={s(0, 0.3)}>
        <Tx x={960} y={310} tex="\dfrac{3}{2024}<\dfrac{1}{674}" size={110} center />
      </H>
      <H t={s(1, 0.2)}>
        <Tx x={960} y={620} tex={`${M_}\\ge675,\\;${N_}\\ge675`} size={90} color={OK} center />
      </H>
      <Tag x={960} y={760} t={s(1, 0.6)} size={46} color={C.muted} center>
        any smaller, and one fraction alone is too big
      </Tag>
    </>
  );
};

// ---------- sol1-clear ----------
const CB = (col: string, t: string) => `\\colorbox{${col}}{$${t}$}`;
const Clear: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const lg = '#d3f5e7';
  const lv = '#e5dfff';
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={960} y={170} tex={`${CB(lg, `\\dfrac{1}{${M_}}`)}+${CB(lv, `\\dfrac{1}{${N_}}`)}=\\dfrac{3}{2024}`} size={84} center />
      </H>
      <Tag x={1480} y={180} t={s(0, 0.55)} size={50} color={AMB}>
        × 2024 × m × n
      </Tag>
      <H t={s(1, 0.1)}>
        <Tx x={960} y={490} tex={`${CB(lg, `2024${N_}`)}+${CB(lv, `2024${M_}`)}=3${M_}${N_}`} size={84} center />
      </H>
      <H t={s(2, 0.1)}>
        <Tx x={960} y={680} tex={`3${M_}\\cdot3${N_}=2024\\cdot3${M_}+2024\\cdot3${N_}`} size={78} center />
      </H>
      <Tag x={1620} y={600} t={s(2, 0.08)} size={50} color={AMB}>
        × 3
      </Tag>
    </>
  );
};

// ---------- sol1-rect ----------
// area-true schematic: outer 750 x 500; strips 300 thick; corner 300 x 300; unshaded 450 x 200 (same area as the corner)
const X0 = 160;
const X1 = 910;
const Y0 = 180;
const Y1 = 680;
const XS = 460; // left strip right edge
const YS = 380; // bottom strip top edge
const RectFig: React.FC<{ tt: { rect: number; bot: number; left: number; ovl: number; cap: number; glow: number; labs: number; out?: number } }> = ({ tt }) => {
  const f = useCurrentFrame();
  const o = tt.out === undefined ? 1 : fadeTo(f, tt.out, 0, 12);
  const pu = 1 + 0.04 * pulse(f, tt.glow, 24);
  return (
    <g opacity={o}>
      <G t={tt.rect}>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#fff" stroke={INK} strokeWidth={7} />
        <Lbl x={(X0 + X1) / 2} y={Y1 + 44} text="3m" color={GRN} size={56} />
        <Lbl x={X0 - 56} y={(Y0 + Y1) / 2} text="3n" color={VIO} size={56} rot={-90} />
      </G>
      <G t={tt.bot}>
        <rect x={X0} y={YS} width={X1 - X0} height={Y1 - YS} fill={GRN} fillOpacity={0.3} />
        <Lbl x={(XS + X1) / 2} y={(YS + Y1) / 2 + 60} text="2024" size={52} />
      </G>
      <G t={tt.left}>
        <rect x={X0} y={Y0} width={XS - X0} height={Y1 - Y0} fill={VIO} fillOpacity={0.3} />
        <Lbl x={(X0 + XS) / 2} y={Y0 + 70} text="2024" size={52} />
      </G>
      <G t={tt.ovl}>
        <rect x={X0} y={YS} width={XS - X0} height={Y1 - YS} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={5} />
      </G>
      <G t={tt.cap}>
        <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2 - 24} text="counted" size={46} />
        <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2 + 28} text="twice" size={46} />
      </G>
      <g transform={`translate(${(XS + X1) / 2} ${(Y0 + YS) / 2}) scale(${pu}) translate(${-(XS + X1) / 2} ${-(Y0 + YS) / 2})`}>
        <G t={tt.glow}>
          <rect x={XS} y={Y0} width={X1 - XS} height={YS - Y0} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={9} />
        </G>
      </g>
      <G t={tt.labs}>
        <Lbl x={(XS + X1) / 2} y={Y0 - 38} text="3m − 2024" color={GRN} size={50} />
        <Lbl x={X1 + 50} y={(Y0 + YS) / 2} text="3n − 2024" color={VIO} size={50} rot={-90} />
      </G>
    </g>
  );
};
const Rect: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pc = pulse(f, s(4, 0.3), 30);
  return (
    <>
      <Stage>
        <RectFig tt={{ rect: s(0, 0.45), bot: s(1, 0.4), left: s(2, 0.4), ovl: s(3, 0.35), cap: s(3, 0.55), glow: s(4, 0.3), labs: s(5, 0.1) }} />
        <G t={s(4, 0.3)}>
          <Lbl x={(XS + X1) / 2} y={(Y0 + YS) / 2} text="same as the corner" size={40} color="#b57600" />
        </G>
        <G t={s(5, 0.4)}>
          <rect x={X0 + 6} y={YS + 6} width={XS - X0 - 12} height={Y1 - YS - 12} fill="#fdf0d5" />
          <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2} text="2024²" size={64} />
        </G>
        {pc > 0 && <rect x={X0} y={YS} width={XS - X0} height={Y1 - YS} fill="none" stroke={AMB} strokeWidth={5 + 9 * pc} />}
      </Stage>
      <Tag x={535} y={775} t={s(0, 0.5)} size={38} color={C.muted} center>
        not to scale
      </Tag>
      <H t={s(0, 0.55)}>
        <Tx x={1040} y={200} tex={`\\text{area}=3${M_}\\cdot3${N_}`} size={64} />
      </H>
      <H t={s(1, 0.6)}>
        <Tx x={1040} y={320} tex={`\\text{bottom strip}=2024\\cdot3${M_}`} size={56} color={GRN} />
      </H>
      <H t={s(2, 0.6)}>
        <Tx x={1040} y={420} tex={`\\text{left strip}=2024\\cdot3${N_}`} size={56} color={VIO} />
      </H>
      <H t={s(3, 0.1)}>
        <Tx x={1040} y={540} tex={`2024\\cdot3${M_}+2024\\cdot3${N_}`} size={56} />
        <Tx x={1040} y={620} tex={`=3${M_}\\cdot3${N_}`} size={56} />
      </H>
      <H t={s(5, 0.5)}>
        <div style={{ position: 'absolute', left: 1020, top: 715, border: `7px solid ${AMB}`, borderRadius: 24, padding: '4px 26px', background: C.card, whiteSpace: 'nowrap' }}>
          <Tex tex={`(3${M_}-2024)(3${N_}-2024)`} size={56} />
          <div><Tex tex="=2024^2" size={56} /></div>
        </div>
      </H>
    </>
  );
};

// ---------- sol1-remainder ----------
const Remainder: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const cut = s(4, 0);
  const eqk = `(3${M_}-2024)(3${N_}-2024)=2024^2`;
  return (
    <>
      <H t={0}>
        <Tx x={960} y={150} tex={eqk} size={64} center />
      </H>
      <Tag x={1560} y={165} t={s(0, 0.6)} out={s(1, 0)} size={44} color={AMB}>
        every pair?
      </Tag>
      {/* try 1 */}
      <H t={s(1, 0.1)} out={cut}>
        <Tx x={110} y={260} tex="1\times2024^2" size={64} />
        <Tx x={650} y={260} tex={`3${M_}=2025`} size={64} />
        <Tx x={1100} y={260} tex={`${M_}=675`} size={64} />
      </H>
      <H t={s(2, 0.15)} out={cut}>
        <Tx x={650} y={370} tex={`${N_}=2024\\times675`} size={64} />
      </H>
      <MkAt x={1220} y={375} ok t={s(2, 0.7)} out={cut} size={64} />
      {/* try 2 */}
      <H t={s(3, 0.1)} out={cut}>
        <Tx x={110} y={500} tex="2\times\text{partner}" size={64} />
        <Tx x={650} y={500} tex={`3${M_}=2026`} size={64} />
      </H>
      <Tag x={1110} y={512} t={s(3, 0.55)} out={cut} size={46} color={RED} w={600}>
        not a multiple of 3
      </Tag>
      <MkAt x={1740} y={510} ok={false} t={s(3, 0.7)} out={cut} size={64} />
      {/* why */}
      <H t={s(4, 0.15)}>
        <Tx x={960} y={250} tex="2024=3\times675-1" size={76} center />
      </H>
      <H t={s(5, 0.15)}>
        <Tx x={960} y={370} tex={`3${M_}-2024=3(${M_}-675)+1`} size={76} center />
      </H>
      <H t={s(5, 0.6)}>
        <div style={{ position: 'absolute', left: 960, top: 480, transform: 'translateX(-50%)', background: OK, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 46, fontWeight: 900 }}>remainder 1</div>
      </H>
      <H t={s(6, 0.1)}>
        <div style={{ position: 'absolute', left: 150, top: 556, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900 }}>
          <Box x={0} y={0} w={0} h={0} tex="" op={0} />
          <div style={{ border: `5px solid ${GRN}`, borderRadius: 22, padding: '8px 26px', background: C.card, textAlign: 'center' }}>
            factor
            <div style={{ fontSize: 48, color: OK }}>remainder 1</div>
          </div>
          <Tex tex="\times" size={64} />
          <div style={{ border: `5px solid ${VIO}`, borderRadius: 22, padding: '8px 26px', background: C.card, textAlign: 'center' }}>
            partner
            <div style={{ fontSize: 48, color: OK }}>remainder 1</div>
          </div>
          <Tex tex="=" size={64} />
          <div style={{ border: `5px solid ${AMB}`, borderRadius: 22, padding: '8px 26px', background: C.card, textAlign: 'center' }}>
            <Tex tex="2024^2" size={56} />
            <div style={{ fontSize: 48, color: OK }}>remainder 1</div>
          </div>
        </div>
      </H>
      <Card x={380} y={742} w={1160} size={48} t={s(7, 0.2)} border={OK} center>
        good factor <span style={{ color: OK }}>=</span> one ordered pair
      </Card>
    </>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cut = s(4, 0);
  const GX = 150;
  const GY = 390;
  const CS = 112;
  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push({ r, c });
  const chipsT = [s(5, 0.1), s(5, 0.17), s(5, 0.24), s(5, 0.31), s(5, 0.38), s(5, 0.45), s(5, 0.52)];
  const q7 = ease(f, s(7, 0.45), 8);
  return (
    <>
      <H t={s(0, 0.2)}>
        <Tx x={960} y={160} tex="2024^2=2^6\times11^2\times23^2" size={80} center />
      </H>
      {[
        { p: '2', x: 100, t: s(1, 0.3) },
        { p: '11', x: 710, t: s(1, 0.55) },
        { p: '23', x: 1320, t: s(1, 0.8) },
      ].map((c) => (
        <H key={c.p} t={c.t} out={cut}>
          <Box x={c.x} y={290} w={500} h={110} tex={`${c.p}\\to\\text{remainder }2`} size={46} border={VIO} />
        </H>
      ))}
      <H t={s(2, 0.3)} out={cut}>
        <Tx x={960} y={470} tex="2\times2=4\to\text{remainder }1" size={70} center />
      </H>
      <Card x={160} y={620} w={1600} size={50} t={s(3, 0.3)} out={cut} border={OK} center>
        remainder 1 <span style={{ color: OK }}>⇔</span> an <b>EVEN</b> number of these primes (with repeats)
      </Card>
      {/* 3x3 grid for 11 and 23 */}
      <H t={s(4, 0.1)}>
        <Tx x={GX + (3 * CS) / 2} y={GY - 85} tex="11\text{ and }23" size={50} center />
      </H>
      {cells.map(({ r, c }, i) => {
        const even = (r + c) % 2 === 0;
        const q = ease(f, s(4, 0.2 + i * 0.05), 10);
        return q > 0 ? <div key={i} style={{ position: 'absolute', left: GX + c * CS, top: GY + r * CS, width: CS - 8, height: CS - 8, borderRadius: 18, background: even ? 'rgba(33,196,93,0.55)' : 'rgba(123,97,255,0.35)', border: `4px solid ${even ? OK : VIO}`, opacity: q }} /> : null;
      })}
      <Tag x={GX + 3 * CS + 30} y={GY + 40} t={s(4, 0.75)} size={56} color={OK}>
        5 even
      </Tag>
      <Tag x={GX + 3 * CS + 30} y={GY + 130} t={s(4, 0.85)} size={56} color={VIO}>
        4 odd
      </Tag>
      {/* chips for the power of 2 */}
      <H t={s(5, 0.0)}>
        <Tx x={1380} y={GY - 85} tex="\text{power of }2" size={54} center />
      </H>
      {rng(7).map((i) => {
        const even = i % 2 === 0;
        const q = pop(f, chipsT[i]);
        return q > 0 ? (
          <div key={i} style={{ position: 'absolute', left: 930 + i * 130, top: GY + 20, width: 112, height: 112, borderRadius: 22, background: even ? 'rgba(33,196,93,0.55)' : 'rgba(123,97,255,0.35)', border: `4px solid ${even ? OK : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${q})` }}>
            {i}
          </div>
        ) : null;
      })}
      <Tag x={950} y={GY + 140} t={s(5, 0.7)} size={52} color={OK}>
        4 even
      </Tag>
      <Tag x={1330} y={GY + 140} t={s(5, 0.8)} size={52} color={VIO}>
        3 odd
      </Tag>
      {/* products */}
      <H t={s(6, 0.1)}>
        <Tx x={940} y={625} tex="\text{even with even: }4\times5=20" size={58} color={OK} />
      </H>
      <H t={s(6, 0.5)}>
        <Tx x={940} y={700} tex="\text{odd with odd: }3\times4=12" size={58} color={VIO} />
      </H>
      <H t={s(7, 0.05)}>
        <Tx x={1000} y={775} tex={q7 > 0 ? '20+12=32' : '20+12='} size={92} color={OK} />
      </H>
      <ChoiceRow x={100} y={775} size={44} start={() => s(7, 0.3)} hi={2} t={s(7, 0.55)} />
      <Chime at={s(7, 0.92)} />
    </>
  );
};

// ---------- sol2 ----------
const ROWC = [0, 2, 4, 6, 8]; // placeholder
void ROWC;
const D2 = () => {
  const pairs: { b: number; c: number }[] = [];
  // 5 even (b+c even) first, then 4 odd
  for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) if ((b + c) % 2 === 0) pairs.push({ b, c });
  for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) if ((b + c) % 2 === 1) pairs.push({ b, c });
  return pairs;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rows = D2();
  const CW = 104;
  const CH = 60;
  const GX = 130;
  const GY = 270;
  const colFrom = (a: number) => s(0, 0.1 + a * 0.08);
  const colorAt = s(2, 0.15); // colours appear
  const colorAt6 = s(4, 0.25);
  const pairX = (k: number) => GX + k * 2 * CW;
  return (
    <>
      <H t={s(0, 0.05)}>
        <Tx x={GX + (7 * CW) / 2} y={118} tex="\text{power of }2" size={46} center />
      </H>
      {rng(7).map((a) => {
        const q = ease(f, colFrom(a), 10);
        return q > 0 ? (
          <div key={a} style={{ position: 'absolute', left: GX + a * CW, top: GY - 55, width: CW - 8, textAlign: 'center', fontSize: 48, fontWeight: 900, opacity: q, color: a === 6 ? AMB : INK }}>
            {a}
          </div>
        ) : null;
      })}
      {rows.map((r, ri) =>
        rng(7).map((a) => {
          const q = ease(f, colFrom(a) + ri * 1.5, 10);
          const good = (a + r.b + r.c) % 2 === 0;
          const col = a === 6 ? ease(f, colorAt6, 12) : ease(f, colorAt, 12);
          const hi6 = a === 6 ? pulse(f, s(5, 0.1), 30) : 0;
          if (q <= 0) return null;
          return (
            <div key={`${ri}-${a}`} style={{ position: 'absolute', left: GX + a * CW, top: GY + ri * CH, width: CW - 8, height: CH - 8, borderRadius: 12, boxSizing: 'border-box', opacity: q, background: col > 0 ? (good ? `rgba(33,196,93,${0.55 * col})` : `rgba(138,145,160,${0.18 * col})`) : '#fff', border: `3px solid ${col > 0 ? (good ? OK : C.line) : C.line}`, transform: `scale(${1 + 0.1 * hi6 * (good ? 1 : 0)})` }} />
          );
        }),
      )}
      {/* brackets over columns 0-1, 2-3, 4-5 */}
      {[0, 1, 2].map((k) => (
        <H key={k} t={s(1, 0.55 + k * 0.1)}>
          <div style={{ position: 'absolute', left: pairX(k) + 4, top: GY - 76, width: 2 * CW - 16, height: 14, borderRadius: 7, background: [GRN, VIO, AMB][k] }} />
        </H>
      ))}
      {/* a pair flips: highlight first row, columns 0 and 1 */}
      <H t={s(2, 0.45)} out={s(3, 0)}>
        <div style={{ position: 'absolute', left: GX - 8, top: GY - 8, width: 2 * CW + 8, height: CH + 8, border: `6px solid ${INK}`, borderRadius: 16, boxSizing: 'border-box' }} />
      </H>
      {/* column 6 highlight */}
      <H t={s(4, 0.1)}>
        <div style={{ position: 'absolute', left: GX + 6 * CW - 8, top: GY - 64, width: CW + 8, height: 9 * CH + 70, border: `7px solid ${AMB}`, borderRadius: 18, boxSizing: 'border-box' }} />
      </H>
      {/* right panel */}
      <H t={s(0, 0.45)}>
        <Tx x={1010} y={200} tex="7\times3\times3=63" size={72} />
      </H>
      <H t={s(3, 0.25)}>
        <Tx x={1010} y={330} tex="6\times9=54" size={72} />
      </H>
      <H t={s(3, 0.65)}>
        <Tx x={1010} y={430} tex="54\div2=27" size={72} color={OK} />
      </H>
      <H t={s(5, 0.35)}>
        <Tx x={1010} y={525} tex="27+5=32" size={84} color={OK} />
      </H>
      <H t={s(5, 0.6)}>
        <div style={{ position: 'absolute', left: 1010, top: 630, display: 'flex', alignItems: 'center', gap: 18 }}>
          <Pill x={0} y={0} color={GRN} style={{ position: 'relative', fontSize: 50, padding: '10px 36px' }}>
            more than 30?
          </Pill>
          <Mk ok size={64} />
        </div>
      </H>
      <Card x={1010} y={730} w={810} size={42} t={s(6, 0.35)} border={VIO}>
        long casework → pair things up
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const big = (tex: string, t: number, out: number, y = 330) => (
    <H t={t} out={out}>
      <Tx x={960} y={y} tex={tex} size={96} color={RED} center />
    </H>
  );
  return (
    <>
      <ChoiceRow x={140} y={170} size={50} reds={{ 0: s(0, 0), 1: s(2, 0), 3: s(4, 0), 4: s(5, 0) }} hi={2} t={s(6, 0.5)} />
      {/* A */}
      {big('32\\div2=16', s(0, 0.25), s(2, 0))}
      <Tag x={960} y={470} t={s(0, 0.5)} out={s(1, 0)} size={54} color={RED} center>
        unordered: order ignored
      </Tag>
      <H t={s(1, 0.25)} out={s(2, 0)}>
        <Tx x={960} y={455} tex={`${M_}=${N_}\\Rightarrow3${M_}-2024=2024`} size={68} center />
      </H>
      <H t={s(1, 0.4)} out={s(2, 0)}>
        <Tx x={960} y={575} tex="\text{factor}=\text{partner}=2024" size={60} color={AMB} center />
      </H>
      <H t={s(1, 0.75)} out={s(2, 0)}>
        <Tx x={960} y={690} tex="2024:\ \text{remainder }2" size={64} color={RED} center />
      </H>
      <MkAt x={1380} y={695} ok={false} t={s(1, 0.7)} out={s(2, 0)} size={60} />
      {/* B */}
      {big('32-1=31', s(2, 0.25), s(4, 0))}
      <H t={s(2, 0.55)} out={s(4, 0)}>
        <Tx x={960} y={470} tex={`${M_}>1\\,000\\,000,\\;${N_}=675`} size={68} center />
      </H>
      <Tag x={960} y={600} t={s(2, 0.8)} out={s(4, 0)} size={46} color={C.muted} center>
        the giant pair
      </Tag>
      <Card x={440} y={690} w={1040} size={46} t={s(3, 0.2)} out={s(4, 0)} border={OK} center>
        still a positive integer, so it counts <span style={{ color: OK }}>✓</span>
      </Card>
      {/* D */}
      {big('7\\times3\\times3=63', s(4, 0.25), s(5, 0))}
      <Tag x={960} y={470} t={s(4, 0.5)} out={s(5, 0)} size={54} color={RED} center>
        every divisor, never checking that m is whole
      </Tag>
      {/* E */}
      {big('32\\times2=64', s(5, 0.25), s(6, 0))}
      <Tag x={960} y={470} t={s(5, 0.5)} out={s(6, 0)} size={54} color={RED} center>
        doubling for order
      </Tag>
      <Card x={340} y={440} w={1240} size={54} t={s(6, 0.15)} border={OK} center>
        each good factor = one <b>ordered</b> pair
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={140} y={230} w={1640} num="20" glow={s(1, 0.1)} />
      </H>
    </>
  );
};

// ---------- variant-answer ----------
const Minis: React.FC<{ n: number; even: number; t: number; out?: number; x: number; y: number }> = ({ n, even, t, out, x, y }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {rng(n).map((i) => (
        <div key={i} style={{ width: 44, height: 44, borderRadius: 10, background: i < even ? 'rgba(33,196,93,0.55)' : 'rgba(123,97,255,0.35)', border: `3px solid ${i < even ? OK : VIO}` }} />
      ))}
    </div>
  </H>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const cut = s(5, 0);
  return (
    <>
      <H t={s(0, 0.2)} out={cut}>
        <Tx x={150} y={160} tex="\dfrac{1}{6}>\dfrac{3}{20}" size={84} />
      </H>
      <H t={s(0, 0.6)} out={cut}>
        <Tx x={650} y={205} tex={`\\Rightarrow\\;${M_},${N_}\\ge7`} size={78} color={OK} />
      </H>
      <H t={s(1, 0.2)} out={cut}>
        <Tx x={960} y={390} tex={`(3${M_}-20)(3${N_}-20)=400`} size={78} center />
      </H>
      <Tag x={960} y={600} t={s(1, 0.75)} out={cut} size={52} color={OK} center>
        both factors positive
      </Tag>
      <H t={s(2, 0.2)} out={cut}>
        <Tx x={960} y={500} tex="20:\ \text{remainder }2\ \Rightarrow\ \text{factors: remainder }1" size={52} center />
      </H>
      <H t={s(3, 0.15)} out={cut}>
        <Tx x={120} y={600} tex="400=2^4\times5^2" size={64} />
      </H>
      <H t={s(3, 0.6)} out={cut}>
        <Tx x={820} y={605} tex="5:\ \text{remainder }2" size={56} />
      </H>
      <H t={s(4, 0.1)} out={cut}>
        <Tx x={120} y={710} tex="3\times2=6" size={64} color={OK} />
      </H>
      <H t={s(4, 0.4)} out={cut}>
        <Tx x={600} y={710} tex="2\times1=2" size={64} color={VIO} />
      </H>
      <H t={s(4, 0.6)} out={cut}>
        <Tx x={1050} y={710} tex="6+2=" size={64} />
      </H>
      <H t={s(4, 0.92)} out={cut}>
        <Tx x={1310} y={690} tex="8" size={96} color={OK} />
      </H>
      <Minis n={5} even={3} t={s(4, 0.1)} out={cut} x={1340} y={615} />
      <Chime at={s(4, 0.975)} />
      {/* check */}
      <H t={s(5, 0.25)}>
        <Tx x={960} y={320} tex="\dfrac{1}{7}+\dfrac{1}{140}=\dfrac{21}{140}=\dfrac{3}{20}" size={96} center />
      </H>
      <MkAt x={1630} y={345} ok t={s(5, 0.8)} size={80} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={190} w={1680} size={56} t={s(0, 0.1)} border={GRN}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ color: GRN }}>1</span>
          <span>Clear the fractions</span>
        </div>
      </Card>
      <Card x={120} y={400} w={1680} size={56} t={s(0, 0.4)} border={AMB}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ color: AMB }}>2</span>
          <span>Rectangle trick:</span>
          <Tex tex={`(3${M_}-2024)(3${N_}-2024)=2024^2`} size={56} />
        </div>
      </Card>
      <Card x={120} y={610} w={1680} size={56} t={s(0, 0.7)} border={VIO}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ color: VIO }}>3</span>
          <span>Remainders pick the pairs</span>
        </div>
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-limit': Limit,
  'sol1-clear': Clear,
  'sol1-rect': Rect,
  'sol1-remainder': Remainder,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation big plus a small area-true schematic rectangle. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="p" style={{ color: VIO }}>30 Ways?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', whiteSpace: 'nowrap' }}>
      <Tex tex={`\\dfrac{3}{2024}=\\dfrac{1}{${M_}}+\\dfrac{1}{${N_}}`} size={96} />
      <svg viewBox="100 120 900 640" style={{ width: 430, height: 306, marginTop: 20 }}>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#fff" stroke={INK} strokeWidth={10} />
        <rect x={X0} y={YS} width={X1 - X0} height={Y1 - YS} fill={GRN} fillOpacity={0.35} />
        <rect x={X0} y={Y0} width={XS - X0} height={Y1 - Y0} fill={VIO} fillOpacity={0.35} />
        <rect x={X0} y={YS} width={XS - X0} height={Y1 - YS} fill={AMB} fillOpacity={0.5} stroke={AMB} strokeWidth={8} />
        <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2} text="2024²" size={84} />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
