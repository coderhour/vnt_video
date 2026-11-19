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

export const SLUG = '2026-11-16-unit-fractions-sixth';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // hose A / a
const VIO = C.violet; // hose B / b
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const A_ = '{\\color{#0cc281}a}';
const B_ = '{\\color{#7b61ff}b}';
const EQ = (n: string) => `\\dfrac{1}{${A_}}+\\dfrac{1}{${B_}}=\\dfrac{1}{${n}}`;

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
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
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
/** opacity: in at tin, out at tout. */
const vis = (f: number, tin: number, tout?: number) => ease(f, tin, 12) * (tout === undefined ? 1 : fadeTo(f, tout, 0, 10));

/** Row of choice chips; `hi` lights one green at time `t`; `reds` outlines wrong chips from the given frames. */
const CHOICES = [4, 5, 8, 9, 10];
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; tex: string; size?: number; border?: string; fill?: string; dashed?: boolean; op?: number; dy?: number; scale?: number }> = ({ x, y, w, h, tex, size = 56, border = C.line, fill = C.card, dashed, op = 1, dy = 0, scale = 1 }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, boxSizing: 'border-box', background: dashed ? 'transparent' : fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `scale(${scale})`, boxShadow: dashed ? undefined : '0 4px 14px rgba(30,40,80,0.07)' }}>
      {tex && <Tex tex={tex} size={size} color={INK} />}
    </div>
  );

// ---------- Figure H: the hoses and the pool (820 x 560 local box) ----------
type PT = { text: string; t: number };
const Pool: React.FC<{ id: string; chip?: PT; tagA?: PT; tagB?: PT; tank?: boolean; pulseAt?: number; tagSize?: number; big?: boolean }> = ({ id, chip, tagA, tagB, tank, pulseAt, tagSize = 42, big }) => {
  const f = useCurrentFrame();
  const lvl = 90 + 50 * (0.5 + 0.5 * Math.sin(f / 40));
  const top = 540 - lvl;
  const off = -f * 2.4;
  const chipS = chip ? pop(f, chip.t) * (1 + (pulseAt === undefined ? 0 : 0.12 * pulse(f, pulseAt))) : 0;
  const tag = (p: PT | undefined, x: number, anchor: 'start' | 'end', col: string) => (p && ease(f, p.t, 10) > 0 ? <text x={x} y={40} fill={col} fontFamily={NUNITO} fontWeight={900} fontSize={tagSize} textAnchor={anchor} dominantBaseline="central" opacity={ease(f, p.t, 10)}>{p.text}</text> : null);
  return (
    <g>
      <clipPath id={`pc-${id}`}>
        <rect x={100} y={290} width={620} height={250} rx={34} />
      </clipPath>
      <rect x={100} y={290} width={620} height={250} rx={34} fill="#fff" />
      <g clipPath={`url(#pc-${id})`}>
        <rect x={100} y={top} width={620} height={lvl + 10} fill="#bfe3ff" />
        <rect x={100} y={top} width={620} height={8} fill="#8fcaf7" />
      </g>
      <rect x={100} y={290} width={620} height={250} rx={34} fill="none" stroke="#7b8190" strokeWidth={8} />
      {[-14, 0, 14].map((d) => (
        <g key={d}>
          <line x1={250 + d} y1={262} x2={250 + d} y2={top} stroke={GRN} strokeOpacity={0.55} strokeWidth={6} strokeDasharray="10 16" strokeDashoffset={off} strokeLinecap="round" />
          <line x1={570 + d} y1={262} x2={570 + d} y2={top} stroke={VIO} strokeOpacity={0.55} strokeWidth={6} strokeDasharray="10 16" strokeDashoffset={off} strokeLinecap="round" />
        </g>
      ))}
      <path d="M70 60 C 70 170, 190 150, 250 236" fill="none" stroke={GRN} strokeWidth={30} strokeLinecap="round" />
      <path d="M750 60 C 750 170, 630 150, 570 236" fill="none" stroke={VIO} strokeWidth={30} strokeLinecap="round" />
      <rect x={232} y={226} width={36} height={30} rx={8} fill={GRN} />
      <rect x={552} y={226} width={36} height={30} rx={8} fill={VIO} />
      <circle cx={70} cy={60} r={42} fill={GRN} />
      <circle cx={750} cy={60} r={42} fill={VIO} />
      <Lbl x={70} y={62} text="A" color="#fff" size={50} />
      <Lbl x={750} y={62} text="B" color="#fff" size={50} />
      {tag(tagA, 124, 'start', GRN)}
      {tag(tagB, 696, 'end', VIO)}
      {tank && <Lbl x={410} y={346} text="tank" color={C.muted} size={big ? 70 : 46} />}
      {chip && chipS > 0 && (
        <g transform={`translate(410 150) scale(${chipS})`}>
          <rect x={big ? -170 : -120} y={big ? -55 : -40} width={big ? 340 : 240} height={big ? 110 : 80} rx={big ? 55 : 40} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Lbl x={0} y={2} text={chip.text} color={INK} size={big ? 70 : 46} />
        </g>
      )}
    </g>
  );
};

// ---------- question card (intro question, pause card) ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m1?: number; m2?: number; glow?: number; n?: string; tank?: boolean }> = ({ x, y, w, size = 46, m1 = -100, m2 = -100, glow = -100, n = '6', tank }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 14);
  const an = <span style={{ color: GRN }}>a</span>;
  const bn = <span style={{ color: VIO }}>b</span>;
  const eq = (
    <span style={{ background: `rgba(12,194,129,${0.18 * g})`, borderRadius: 14, padding: '0 10px' }}>
      <Tex tex={EQ(n)} size={64} />
    </span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      {tank && <div>Two hoses fill a tank together in 4 hours.</div>}
      <div>
        How many pairs {tank ? 'of whole numbers ' : <>of <Mark on={m1}>positive whole numbers</Mark> </>}
        {an} and {bn}, with <Mark on={m2}>{an} ≤ {bn}</Mark>, make
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, marginTop: 6 }}>
        {eq}
        <span>true?</span>
      </div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Stage>
      <g transform="translate(550 190) scale(1.05)">
        <Pool id="i" chip={{ text: '6 hours', t: s(0, 0.34) }} tagA={{ text: 'A: 7 h', t: s(0, 0.62) }} tagB={{ text: 'B: 42 h', t: s(0, 0.85) }} />
      </g>
    </Stage>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g transform="translate(1400 170) scale(0.5)">
          <Pool id="q" />
        </g>
      </Stage>
      <H t={0}>
        <QCard x={90} y={170} w={1230} m1={s(1, 0.3)} m2={s(1, 0.75)} glow={s(2, 0.1)} />
      </H>
      <ChoiceRow x={90} y={640} size={52} start={(i) => s(3, i * 0.17)} />
    </>
  );
};

// ---------- asked ----------
const Pie: React.FC<{ col: string }> = ({ col }) => (
  <svg width={76} height={76} viewBox="-38 -38 76 76">
    <circle r={34} fill="#fff" stroke={col} strokeWidth={5} />
    <path d="M0 0 L0 -34 A34 34 0 0 1 29.4 -17 Z" fill={col} />
  </svg>
);
const FracChip: React.FC<{ x: number; y: number; col: string; tex: string; t: number }> = ({ x, y, col, tex, t }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, background: C.card, border: `5px solid ${col}`, borderRadius: 26, padding: '10px 30px 10px 22px' }}>
      <Pie col={col} />
      <Tex tex={tex} size={54} />
    </div>
  </H>
);
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g transform="translate(110 170) scale(0.9)">
          <Pool id="a" chip={{ text: '6 hours', t: s(2, 0.15) }} pulseAt={s(2, 0.15)} tagA={{ text: 'A: a hours', t: s(0, 0.55) }} tagB={{ text: 'B: b hours', t: s(0, 0.8) }} />
        </g>
      </Stage>
      <Tag x={960} y={160} t={s(1, 0.05)} size={46}>In 1 hour:</Tag>
      <FracChip x={960} y={225} col={GRN} tex={`\\dfrac{1}{${A_}}`} t={s(1, 0.3)} />
      <FracChip x={1290} y={225} col={VIO} tex={`\\dfrac{1}{${B_}}`} t={s(1, 0.65)} />
      <H t={s(2, 0.2)}>
        <Tx x={960} y={420} tex={EQ('6')} size={58} />
      </H>
      <Tag x={1500} y={470} t={s(2, 0.6)} size={46} color={C.muted}>each hour</Tag>
      <Card x={960} y={610} w={880} size={44} t={s(3, 0.3)} border={OK}>
        <div>
          Count the pairs (<span style={{ color: GRN }}>a</span>, <span style={{ color: VIO }}>b</span>), <span style={{ color: GRN }}>a</span> ≤ <span style={{ color: VIO }}>b</span>
        </div>
        <Tex tex={`(${A_},\\,${B_})=(${B_},\\,${A_})\\;\\to\\;\\text{counts once}`} size={44} />
      </Card>
      <ChoiceRow x={90} y={745} size={44} start={() => 0} />
    </>
  );
};

// ---------- pause cards ----------
const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? <QCard x={90} y={170} w={1150} n="4" tank /> : <QCard x={90} y={170} w={1150} />}
    {!variant && <ChoiceRow x={90} y={650} size={50} />}
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- sol1-squeeze ----------
const NX = (n: number) => 160 + ((n - 1) * 1600) / 13;
const NY = 735;
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <line x1={120} y1={NY} x2={1800} y2={NY} stroke="#7b8190" strokeWidth={6} strokeLinecap="round" />
        <G t={s(1, 0.7)}>
          <rect x={NX(1) - 34} y={NY - 30} width={NX(6) - NX(1) + 34} height={60} rx={12} fill="#cfd4de" fillOpacity={0.75} />
        </G>
        <G t={s(3, 0.8)}>
          <rect x={NX(13) - 30} y={NY - 30} width={NX(14) - NX(13) + 64} height={60} rx={12} fill="#cfd4de" fillOpacity={0.75} />
        </G>
        {rng(14).map((i) => (
          <g key={i}>
            <line x1={NX(i + 1)} y1={NY - 14} x2={NX(i + 1)} y2={NY + 14} stroke="#7b8190" strokeWidth={5} />
            <Lbl x={NX(i + 1)} y={NY + 56} text={String(i + 1)} size={48} color={INK} />
          </g>
        ))}
        <G t={s(1, 0.7)}>
          <circle cx={NX(6)} cy={NY} r={15} fill="#fff" stroke={INK} strokeWidth={6} />
        </G>
        <G t={s(3, 0.8)}>
          <circle cx={NX(12)} cy={NY} r={15} fill={GRN} stroke={INK} strokeWidth={4} />
        </G>
        {rng(6).map((i) => {
          const n = 7 + i;
          const q = pop(f, s(4, 0.2 + i * 0.1));
          return q > 0 ? (
            <g key={n} transform={`translate(${NX(n)} ${NY - 80}) scale(${q})`}>
              <rect x={-40} y={-33} width={80} height={66} rx={20} fill={GRN} />
              <Lbl x={0} y={2} text={String(n)} color="#fff" size={48} />
            </g>
          ) : null;
        })}
      </Stage>
      <H t={s(0, 0.1)}>
        <Pill x={120} y={160} color={VIO} style={{ fontSize: 40 }}>
          squeeze a into a small range
        </Pill>
      </H>
      <H t={s(1, 0.1)}>
        <Tx x={120} y={240} tex={`\\dfrac{1}{${A_}}<\\dfrac{1}{6}`} size={48} />
      </H>
      <Tag x={470} y={270} t={s(1, 0.3)} size={36} w={420} color={C.muted}>hose A alone is slower than both together</Tag>
      <H t={s(1, 0.65)}>
        <Tx x={120} y={380} tex={`${A_}>6`} size={64} />
      </H>
      <H t={s(2, 0.05)}>
        <Tx x={1000} y={165} tex={`\\dfrac{1}{${A_}}\\ge\\dfrac{1}{${B_}}`} size={48} />
      </H>
      <Tag x={1000} y={290} t={s(2, 0.3)} size={36} color={C.muted}>A is faster, or they tie</Tag>
      <H t={s(2, 0.6)}>
        <Tx x={1000} y={340} tex={`\\dfrac{1}{${A_}}\\ge\\text{half of }\\dfrac{1}{6}`} size={48} />
      </H>
      <H t={s(3, 0.15)}>
        <Tx x={1000} y={465} tex={`\\text{half of }\\dfrac{1}{6}=\\dfrac{1}{12}`} size={48} />
      </H>
      <H t={s(3, 0.75)}>
        <Tx x={120} y={470} tex={`${A_}\\le12`} size={64} />
      </H>
      <Tag x={1580} y={635} t={s(4, 0.7)} size={46} color={GRN}>6 to test</Tag>
    </>
  );
};

// ---------- sol1-test ----------
const ROWS = [
  { a: '7', tex: '\\dfrac{7}{42}-\\dfrac{6}{42}=\\dfrac{1}{42}', b: '42' },
  { a: '8', tex: '\\dfrac{4}{24}-\\dfrac{3}{24}=\\dfrac{1}{24}', b: '24' },
  { a: '9', tex: '\\dfrac{3}{18}-\\dfrac{2}{18}=\\dfrac{1}{18}', b: '18' },
  { a: '10', tex: '\\dfrac{5}{30}-\\dfrac{3}{30}=\\dfrac{2}{30}=\\dfrac{1}{15}', b: '15' },
  { a: '11', tex: '\\dfrac{11}{66}-\\dfrac{6}{66}=\\dfrac{5}{66}', b: '' },
  { a: '12', tex: '\\dfrac{2}{12}-\\dfrac{1}{12}=\\dfrac{1}{12}', b: '12' },
];
const Mk: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width={54} height={54} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, s(7, 0.1), 30);
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={90} y={165} tex={`\\dfrac{1}{${B_}}=\\dfrac{1}{6}-\\dfrac{1}{${A_}}`} size={48} />
      </H>
      {ROWS.map((r, i) => {
        const x = i < 3 ? 50 : 900;
        const w = i < 3 ? 830 : 970;
        const y = 300 + (i % 3) * 145;
        const ok = r.a !== '11';
        const q = ease(f, s(i + 1, 0.12), 12);
        if (q <= 0) return null;
        const sc = ok ? 1 + 0.04 * pl : 1;
        return (
          <div key={r.a} style={{ position: 'absolute', left: x, top: y, width: w, height: 130, boxSizing: 'border-box', background: ok ? 'rgba(33,196,93,0.1)' : 'rgba(239,67,67,0.1)', border: `5px solid ${ok ? OK : RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', opacity: q, transform: `translateY(${(1 - q) * 16}px) scale(${sc})` }}>
            <Tex tex={`${A_}=${r.a}:`} size={40} />
            <div style={{ width: 4, height: 74, borderRadius: 2, background: C.line, margin: '0 14px 0 8px' }} />
            <Tex tex={r.tex} size={40} />
            {ok ? (
              <div style={{ marginLeft: 'auto', background: VIO, color: '#fff', borderRadius: 18, padding: '4px 18px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>b = {r.b}</div>
            ) : (
              <>
                <div style={{ fontSize: 36, fontWeight: 800, color: RED, width: 250, lineHeight: 1.15 }}>not 1 over a whole number</div>
                <div style={{ marginLeft: 'auto' }}>
                  <Mk ok={false} />
                </div>
              </>
            )}
          </div>
        );
      })}
      <Tag x={1250} y={190} t={s(7, 0.35)} size={58} color={OK}>5 pairs</Tag>
      <ChoiceRow x={90} y={745} size={42} start={() => s(7, 0.5)} hi={1} t={s(7, 0.85)} />
      <Chime at={s(7, 0.85)} />
    </>
  );
};

// ---------- sol2-clear ----------
const CX = [400, 660, 920, 1180, 1440];
const Clear: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const terms = [
    { tex: `\\dfrac{1}{${A_}}`, res: `6${B_}`, work: `\\dfrac{6${A_}${B_}}{${A_}}=6${B_}`, tm: s(2, 0.05) },
    { tex: `\\dfrac{1}{${B_}}`, res: `6${A_}`, work: `\\dfrac{6${A_}${B_}}{${B_}}=6${A_}`, tm: s(2, 0.35) },
    { tex: '\\dfrac{1}{6}', res: `${A_}${B_}`, work: `\\dfrac{6${A_}${B_}}{6}=${A_}${B_}`, tm: s(2, 0.65) },
  ];
  const ti = [0, 2, 4];
  return (
    <>
      <H t={s(0, 0.2)}>
        <Tx x={CX[1]} y={225} tex="+" size={72} center />
        <Tx x={CX[3]} y={225} tex="=" size={72} center />
      </H>
      {terms.map((t, i) => {
        const m = ease(f, t.tm, 14);
        return (
          <div key={i}>
            <H t={s(0, 0.2)}>
              <div style={{ opacity: 1 - m }}>
                <Tx x={CX[ti[i]]} y={180} tex={t.tex} size={70} center />
              </div>
              <div style={{ opacity: m }}>
                <Tx x={CX[ti[i]]} y={225} tex={t.res} size={80} center />
              </div>
            </H>
            <Tag x={CX[ti[i]]} y={385} t={s(1, 0.2 + i * 0.25)} size={44} color={AMB} center>
              × 6 × a × b
            </Tag>
            <H t={t.tm}>
              <Tx x={CX[ti[i]]} y={470} tex={t.work} size={44} center />
            </H>
          </div>
        );
      })}
      <H t={s(3, 0.35)}>
        <div style={{ position: 'absolute', left: 960, top: 650, transform: 'translateX(-50%)', border: `7px solid ${OK}`, borderRadius: 28, padding: '10px 50px', background: C.card }}>
          <Tex tex={`6${A_}+6${B_}=${A_}${B_}`} size={84} />
        </div>
      </H>
    </>
  );
};

// ---------- Figure R: the rectangle ----------
const RX = 260;
const RY = 140;
const RW = 600;
const RH = 640;
const U = 150;
type RT = { rect: number; bot: number; left: number; ovl: number; corner: number; c36: number; labs: number; aha: number; out?: number };
const RectFig: React.FC<{ k: string; kk: string; sq: string; tt: RT }> = ({ k, kk, sq, tt }) => {
  const f = useCurrentFrame();
  const o = tt.out === undefined ? 1 : fadeTo(f, tt.out, 0, 12);
  const pu = 1 + 0.05 * pulse(f, tt.aha, 24);
  const cx = RX + U + (RW - U) / 2;
  const cy = RY + (RH - U) / 2;
  return (
    <g opacity={o}>
      <G t={tt.rect}>
        <rect x={RX} y={RY} width={RW} height={RH} fill="#fff" stroke={INK} strokeWidth={7} />
        <Lbl x={RX + RW / 2} y={RY + RH + 38} text="a" color={GRN} size={60} />
        <Lbl x={RX - 56} y={RY + RH / 2} text="b" color={VIO} size={60} />
      </G>
      <G t={tt.bot}>
        <rect x={RX} y={RY + RH - U} width={RW} height={U} fill={BLU} fillOpacity={0.2} />
        <Lbl x={RX + RW / 2} y={RY + RH - U / 2} text={`${k}a`} size={52} />
        <Lbl x={RX + RW - 36} y={RY + RH - U / 2} text={k} color={BLU} size={52} />
      </G>
      <G t={tt.left}>
        <rect x={RX} y={RY} width={U} height={RH} fill={BLU} fillOpacity={0.2} />
        <Lbl x={RX + U / 2} y={RY + 190} text={`${k}b`} size={52} />
        <Lbl x={RX + U / 2} y={RY + 36} text={k} color={BLU} size={52} />
      </G>
      <G t={tt.ovl}>
        <rect x={RX} y={RY + RH - U} width={U} height={U} fill={BLU} fillOpacity={0.22} stroke={BLU} strokeWidth={4} />
        <Lbl x={RX + U / 2} y={RY + RH - U / 2} text={sq} size={48} />
      </G>
      <g transform={`translate(${cx} ${cy}) scale(${pu}) translate(${-cx} ${-cy})`}>
        <G t={tt.corner}>
          <rect x={RX + U} y={RY} width={RW - U} height={RH - U} fill={AMB} fillOpacity={0.2} stroke={AMB} strokeWidth={9} />
        </G>
        <G t={tt.c36}>
          <Lbl x={cx} y={cy} text={kk} color="#c17900" size={130} />
        </G>
        <G t={tt.labs}>
          <Lbl x={cx} y={RY + 44} text={`a − ${k}`} color="#c17900" size={54} />
          <Lbl x={RX + RW + 50} y={cy} text={`b − ${k}`} color="#c17900" size={54} rot={-90} />
        </G>
      </g>
    </g>
  );
};

// ---------- sol2-rect ----------
const Rect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(6, 0.0);
  const fly = ease(f, s(4, 0.05), 22);
  const fo = (t: number) => ({ t, out });
  const pairs = ['(7,\\,42)', '(8,\\,24)', '(9,\\,18)', '(10,\\,15)', '(12,\\,12)'];
  const prods = ['1\\times36', '2\\times18', '3\\times12', '4\\times9', '6\\times6'];
  return (
    <>
      <Stage>
        <RectFig k="6" kk="36" sq="6 × 6" tt={{ rect: s(0, 0.45), bot: s(1, 0.4), left: s(2, 0.3), ovl: s(3, 0.35), corner: s(4, 0.45), c36: s(4, 0.8), labs: s(5, 0.1), aha: s(5, 0.45), out }} />
      </Stage>
      <H {...fo(s(0, 0.2))}>
        <Tx x={960} y={160} tex={`${A_}>6,\\;${B_}>6`} size={56} />
      </H>
      <H {...fo(s(1, 0.3))}>
        <Tx x={960} y={228} tex={`\\text{area}=${A_}${B_}`} size={54} />
      </H>
      <H {...fo(s(3, 0.5))}>
        <Tx x={960} y={303} tex={`\\text{shaded}=6${A_}+6${B_}-36`} size={54} />
      </H>
      <H {...fo(s(4, 0.05))}>
        <div style={{ position: 'absolute', left: 960 - (1 - fly) * 360, top: 385 + (1 - fly) * 250, border: `6px solid ${OK}`, borderRadius: 22, padding: '4px 26px', background: C.card }}>
          <Tex tex={`6${A_}+6${B_}=${A_}${B_}`} size={56} />
        </div>
      </H>
      <H {...fo(s(4, 0.3))}>
        <Tx x={960} y={490} tex={`\\text{shaded}=${A_}${B_}-36`} size={54} />
      </H>
      <H {...fo(s(4, 0.6))}>
        <Tx x={960} y={572} tex={`\\text{unshaded}=${A_}${B_}-(${A_}${B_}-36)=36`} size={48} />
      </H>
      <H {...fo(s(5, 0.55))}>
        <div style={{ position: 'absolute', left: 960, top: 665, border: `7px solid ${AMB}`, borderRadius: 24, padding: '4px 34px', background: C.card }}>
          <Tex tex={`(${A_}-6)(${B_}-6)=36`} size={72} />
        </div>
      </H>
      <H t={s(6, 0.25)}>
        <Tx x={960} y={185} tex="36=\text{small}\times\text{big}" size={84} center />
      </H>
      {prods.map((p, i) => (
        <H key={p} t={s(7, i * 0.2)}>
          <Box x={150 + i * 340} y={330} w={300} h={100} tex={p} size={58} border={BLU} />
        </H>
      ))}
      {pairs.map((p, i) => (
        <H key={p} t={s(8, 0.1 + i * 0.13)}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M${300 + i * 340} 440 L${300 + i * 340} 520 M${284 + i * 340} 502 L${300 + i * 340} 522 L${316 + i * 340} 502`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Tx x={324 + i * 340} y={455} tex="+6" size={54} />
          <Box x={150 + i * 340} y={540} w={300} h={100} tex={p} size={58} border={OK} fill="rgba(33,196,93,0.1)" />
        </H>
      ))}
      <Tag x={960} y={690} t={s(8, 0.8)} size={64} color={OK} center>
        5 pairs again!
      </Tag>
    </>
  );
};

// ---------- traps ----------
const PAIRS = ['(7,\\,42)', '(8,\\,24)', '(9,\\,18)', '(10,\\,15)', '(12,\\,12)'];
const FLIPS = ['(42,\\,7)', '(24,\\,8)', '(18,\\,9)', '(15,\\,10)', '(12,\\,12)'];
const DIVS = [1, 2, 3, 4, 6, 9, 12, 18, 36];
const PX = (i: number) => 150 + i * 330;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const y1 = 330;
  const y2 = 450;
  // fifth pair state
  const slot = f >= s(3, 0) && f < s(4, 0);
  const crossed = f >= s(4, 0) && f < s(4, 0.55);
  const back = f >= s(4, 0.55);
  const strike = ease(f, s(4, 0.1), 12);
  return (
    <>
      <ChoiceRow x={90} y={185} size={46} reds={{ 3: s(0, 0), 4: s(2, 0), 2: s(3, 0), 0: s(4, 0) }} hi={back || f >= s(4, 0.7) ? 1 : undefined} t={s(4, 0.75)} />
      {PAIRS.slice(0, 4).map((p, i) => (
        <H key={p} t={s(0, 0.05 + i * 0.05)}>
          <Box x={PX(i)} y={y1} w={290} h={96} tex={p} border={i === 0 && f < s(1, 0) ? AMB : C.line} />
        </H>
      ))}
      <H t={s(0, 0.1)}>
        <Box x={PX(4)} y={y1} w={290} h={96} tex={slot ? '' : PAIRS[4]} dashed={slot} border={slot ? RED : crossed ? RED : back ? OK : C.line} fill={back ? 'rgba(33,196,93,0.12)' : C.card} />
      </H>
      {crossed && (
        <div style={{ position: 'absolute', left: PX(4) + 20, top: y1 + 43, width: 250 * strike, height: 10, borderRadius: 5, background: RED }} />
      )}
      {FLIPS.slice(0, 4).map((p, i) => (
        <H key={p} t={s(0, 0.45 + i * 0.1)} out={s(4, 0)}>
          <Box x={PX(i)} y={y2} w={290} h={96} tex={p} border={i === 0 && f < s(1, 0) ? AMB : C.line} fill="#f1f3f5" />
        </H>
      ))}
      <H t={s(2, 0.3)} out={s(3, 0)}>
        <Box x={PX(4)} y={y2} w={290} h={96} tex={FLIPS[4]} border={RED} fill="#e6e9ed" />
      </H>
      <Tag x={PX(4) + 145} y={y2 + 104} t={s(2, 0.45)} out={s(3, 0)} size={46} color={RED} center>
        = same!
      </Tag>
      <Tag x={PX(4) + 145} y={y1 + 104} t={s(3, 0.3)} out={s(4, 0)} size={46} color={RED} center>
        forgot
      </Tag>
      <Tag x={PX(4) + 145 - 100} y={y1 + 104} t={s(4, 0.65)} size={44} color={OK} center>
        a ≤ b allows a = b
      </Tag>
      {DIVS.map((d, i) => (
        <H key={d} t={s(1, 0.2 + i * 0.07)} out={s(2, 0)}>
          <Box x={230 + i * 140} y={620} w={116} h={90} tex={String(d)} size={54} border={VIO} />
        </H>
      ))}
      <Tag x={1530} y={625} t={s(1, 0.75)} out={s(2, 0)} size={64} color={RED}>
        = 9
      </Tag>
      <H t={s(2, 0.55)} out={s(3, 0)}>
        <Tx x={960} y={620} tex="5\times2=10" size={72} color={RED} center />
      </H>
      <H t={s(3, 0.55)} out={s(4, 0)}>
        <Tx x={960} y={620} tex="4\times2=8" size={72} color={RED} center />
      </H>
      <Card x={300} y={620} w={1320} size={50} t={s(4, 0.8)} border={OK}>
        <div style={{ textAlign: 'center' }}>
          equal pairs count <span style={{ color: OK }}>✓</span>, flipped pairs don't <span style={{ color: RED }}>✗</span>
        </div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g transform="translate(1290 190) scale(0.65)">
          <Pool id="v" chip={{ text: '4 hours', t: s(0, 0.2) }} tank big />
        </g>
      </Stage>
      <H t={0}>
        <QCard x={90} y={170} w={1150} n="4" tank />
      </H>
    </>
  );
};

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const chips = ['1\\times16', '2\\times8', '4\\times4'];
  const prs = ['(5,\\,20)', '(6,\\,12)', '(8,\\,8)'];
  void f;
  return (
    <>
      <Stage>
        <RectFig k="4" kk="16" sq="4 × 4" tt={{ rect: 0, bot: s(0, 0.05), left: s(0, 0.1), ovl: s(0, 0.2), corner: s(0, 0.3), c36: s(0, 0.45), labs: s(0, 0.5), aha: s(0, 0.55) }} />
      </Stage>
      <H t={s(0, 0.5)}>
        <Tx x={960} y={190} tex={`(${A_}-4)(${B_}-4)=16`} size={72} />
      </H>
      {chips.map((p, i) => (
        <H key={p} t={s(1, 0.2 + i * 0.28)} out={s(3, 0)}>
          <Box x={960 + i * 300} y={330} w={270} h={100} tex={p} size={56} border={BLU} />
        </H>
      ))}
      {prs.map((p, i) => (
        <H key={p} t={s(2, 0.2 + i * 0.18)} out={s(3, 0)}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M${1095 + i * 300} 440 L${1095 + i * 300} 510 M${1079 + i * 300} 492 L${1095 + i * 300} 512 L${1111 + i * 300} 492`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Tx x={1119 + i * 300} y={445} tex="+4" size={52} />
          <Box x={960 + i * 300} y={525} w={270} h={100} tex={p} size={56} border={OK} fill="rgba(33,196,93,0.1)" />
        </H>
      ))}
      <Tag x={960} y={660} t={s(2, 0.8)} out={s(3, 0)} size={64} color={OK}>
        3 pairs
      </Tag>
      <Chime at={s(2, 0.88)} />
      <H t={s(3, 0.3)}>
        <Tx x={960} y={330} tex="\dfrac{2}{12}+\dfrac{1}{12}=\dfrac{3}{12}=\dfrac{1}{4}" size={60} />
      </H>
      <Tag x={960} y={560} t={s(3, 0.5)} size={46} color={C.muted}>
        <span style={{ color: GRN }}>a</span> = 6, <span style={{ color: VIO }}>b</span> = 12
      </Tag>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={190} w={1680} size={56} t={s(0, 0.2)} border={AMB}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <svg width={110} height={110} viewBox="0 0 110 110">
            <rect x={6} y={6} width={98} height={98} fill="#fff" stroke={INK} strokeWidth={5} />
            <rect x={6} y={74} width={98} height={30} fill={BLU} fillOpacity={0.25} />
            <rect x={6} y={6} width={30} height={98} fill={BLU} fillOpacity={0.25} />
            <rect x={36} y={6} width={68} height={68} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={5} />
          </svg>
          <div>Clear the fractions → find the corner rectangle</div>
        </div>
      </Card>
      <Card x={120} y={405} w={1680} size={56} t={s(1, 0.3)} border={VIO}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Tex tex={`\\dfrac{1}{${A_}}+\\dfrac{1}{${B_}}=\\dfrac{1}{n}\\;\\Rightarrow\\;(${A_}-n)(${B_}-n)=n\\times n`} size={68} />
        </div>
      </Card>
      <Card x={120} y={662} w={1680} size={52} t={s(2, 0.3)} border={OK}>
        Each factor pair of n × n (smaller first) → one pair (<span style={{ color: GRN }}>a</span>, <span style={{ color: VIO }}>b</span>)
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="Happy factoring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-squeeze': Squeeze,
  'sol1-test': Test,
  'sol2-clear': Clear,
  'sol2-rect': Rect,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation big with the two-hoses pool and "? hours" tags. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="p" style={{ color: VIO }}>pairs?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', whiteSpace: 'nowrap' }}>
      <Tex tex={EQ('6')} size={104} />
      <svg viewBox="0 0 820 560" style={{ width: 460, height: 314, marginTop: 22 }}>
        <Pool id="t" tagSize={64} tagA={{ text: '? hours', t: -100 }} tagB={{ text: '? hours', t: -100 }} />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
