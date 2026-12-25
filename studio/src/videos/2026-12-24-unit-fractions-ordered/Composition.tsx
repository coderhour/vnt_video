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
import WORDS from './words.json';

export const SLUG = '2026-12-24-unit-fractions-ordered';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // hose A / x
const VIO = C.violet; // hose B / y
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const A_ = '{\\color{#0cc281}x}';
const B_ = '{\\color{#7b61ff}y}';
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


type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

/** Row of choice chips; `hi` lights one green at time `t`; `reds` outlines wrong chips from the given frames. */
const CHOICES = [5, 8, 9, 10, 18];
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
            <span style={{ color: on > 0.5 ? INK : C.muted, fontSize: Math.max(48, size * 0.7), marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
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


// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m1?: number; m2?: number; glow?: number; n?: string; tank?: boolean }> = ({ x, y, w, size = 50, m1 = 1e9, m2 = 1e9, glow = 1e9, n = '6', tank }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 14);
  const an = <span style={{ color: GRN }}>x</span>;
  const bn = <span style={{ color: VIO }}>y</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      {tank && <div>Two hoses fill a tank in 8 hours.</div>}
      <div>
        How many <Mark on={m2}>ordered pairs</Mark> of <Mark on={m1}>{tank ? 'whole numbers' : 'positive whole numbers'}</Mark> ({an}, {bn}) make
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, marginTop: 6 }}>
        <span style={{ background: `rgba(12,194,129,${0.2 * g})`, borderRadius: 14, padding: '0 10px' }}>
          <Tex tex={EQ(n)} size={64} />
        </span>
        <span>true?</span>
      </div>
    </div>
  );
};

// ---------- intro + question (same layout) ----------
const PoolSide: React.FC<{ tags?: number; chip?: number }> = ({ tags, chip }) => (
  <Stage>
    <g transform="translate(1095 195) scale(0.96)">
      <Pool id="iq" big tagSize={66} chip={chip === undefined ? undefined : { text: '6 hours', t: chip }} tagA={tags === undefined ? undefined : { text: '? h', t: tags }} tagB={tags === undefined ? undefined : { text: '? h', t: tags }} />
    </g>
  </Stage>
);
const Intro: SceneComponent = ({ scene }) => (
  <>
    <PoolSide tags={wf(scene, 0, 'how long')} chip={wf(scene, 0, 'six') } />
    <QCard x={70} y={170} w={1000} />
    <ChoiceRow x={70} y={690} size={56} start={() => -100} />
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const say = ['five', 'eight', 'nine', 'ten', 'eighteen'].map((w) => wf(scene, 3, w));
  return (
    <>
      <PoolSide tags={-100} chip={-100} />
      <QCard x={70} y={170} w={1000} m2={wf(scene, 1, 'ordered pairs')} m1={wf(scene, 1, 'positive whole')} glow={wf(scene, 2, 'make')} />
      <div style={{ position: 'absolute', left: 70, top: 690, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ background: C.card, border: '4px solid transparent', borderRadius: 22, padding: '11px 25px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * pulse(f, say[i], 20)})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 11 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- asked ----------
const FracChip: React.FC<{ x: number; y: number; name: string; col: string; tex: string; t: number }> = ({ x, y, name, col, tex, t }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, background: C.card, border: `5px solid ${col}`, borderRadius: 26, boxSizing: 'border-box', height: 176, padding: '0 34px' }}>
      <span style={{ fontSize: 60, fontWeight: 900, color: col }}>{name}:</span>
      <Tex tex={tex} size={56} />
    </div>
  </H>
);
const Tile: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <span style={{ border: `5px solid ${C.line}`, borderRadius: 20, padding: '4px 24px', fontSize: 60, fontWeight: 900 }}>
    (<span style={{ color: a === 'x' ? GRN : VIO }}>{a}</span>, <span style={{ color: b === 'x' ? GRN : VIO }}>{b}</span>)
  </span>
);
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <g transform="translate(100 170) scale(0.96)">
        <Pool id="a" big tagSize={52} chip={{ text: '6 hours', t: wf(scene, 2, 'six') }} pulseAt={wf(scene, 2, 'six')} tagA={{ text: 'x hours', t: wf(scene, 0, 'x hours') }} tagB={{ text: 'y hours', t: wf(scene, 0, 'y hours') }} />
      </g>
    </Stage>
    <Tag x={980} y={140} t={wf(scene, 1, 'in one hour')} size={52}>In 1 hour:</Tag>
    <FracChip name="A" x={980} y={210} col={GRN} tex={`\\dfrac{1}{${A_}}`} t={wf(scene, 1, 'one over x')} />
    <FracChip name="B" x={1330} y={210} col={VIO} tex={`\\dfrac{1}{${B_}}`} t={wf(scene, 1, 'one over y')} />
    <H t={wf(scene, 2, 'one over six')}>
      <Tx x={980} y={412} tex={EQ('6')} size={60} />
    </H>
    <Tag x={1400} y={462} t={wf(scene, 2, 'each hour')} size={48} color={C.muted}>each hour</Tag>
    <H t={wf(scene, 3, 'swapping')}>
      <div style={{ position: 'absolute', left: 940, top: 612, width: 900, height: 218, background: C.card, border: `6px solid ${OK}`, borderRadius: 28, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, fontSize: 70, fontWeight: 900 }}>
          <Tile a="x" b="y" />
          <span>⇄</span>
          <Tile a="y" b="x" />
        </div>
        <div style={{ fontSize: 52, fontWeight: 900, color: OK }}>2 different pairs</div>
      </div>
    </H>
    <ChoiceRow x={70} y={730} size={50} start={() => -100} />
  </>
);

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={190} w={1100} />
    <ChoiceRow x={90} y={690} size={56} start={() => -100} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={250} w={1150} n="8" tank />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- sol1-squeeze ----------
const NX = (n: number) => 160 + ((n - 1) * 1600) / 13;
const NY = 735;
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 1, 'more than six');
  const twelve = wf(scene, 3, 'so x is at most');
  const list = ['seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Stage>
        <line x1={120} y1={NY} x2={1800} y2={NY} stroke="#7b8190" strokeWidth={6} strokeLinecap="round" />
        <G t={six}>
          <rect x={NX(1) - 34} y={NY - 30} width={NX(6) - NX(1) + 34} height={60} rx={12} fill="#cfd4de" fillOpacity={0.75} />
        </G>
        <G t={twelve}>
          <rect x={NX(13) - 30} y={NY - 30} width={NX(14) - NX(13) + 64} height={60} rx={12} fill="#cfd4de" fillOpacity={0.75} />
        </G>
        {rng(14).map((i) => (
          <g key={i}>
            <line x1={NX(i + 1)} y1={NY - 14} x2={NX(i + 1)} y2={NY + 14} stroke="#7b8190" strokeWidth={5} />
            <Lbl x={NX(i + 1)} y={NY + 56} text={String(i + 1)} size={48} color={INK} />
          </g>
        ))}
        <G t={six}>
          <circle cx={NX(6)} cy={NY} r={15} fill="#fff" stroke={INK} strokeWidth={6} />
        </G>
        <G t={twelve}>
          <circle cx={NX(12)} cy={NY} r={15} fill={GRN} stroke={INK} strokeWidth={4} />
        </G>
        {list.map((t, i) => {
          const q = pop(f, t);
          return q > 0 ? (
            <g key={i} transform={`translate(${NX(7 + i)} ${NY - 75}) scale(${q})`}>
              <rect x={-42} y={-33} width={84} height={66} rx={20} fill={GRN} />
              <Lbl x={0} y={2} text={String(7 + i)} color="#fff" size={50} />
            </g>
          ) : null;
        })}
      </Stage>
      <H t={wf(scene, 0, 'where x')}>
        <Pill x={120} y={160} color={VIO} style={{ fontSize: 48 }}>
          first: x ≤ y, swap later
        </Pill>
      </H>
      <H t={wf(scene, 1, 'alone')}>
        <Tx x={120} y={270} tex={`\\dfrac{1}{${A_}}<\\dfrac{1}{6}`} size={60} />
      </H>
      <H t={six}>
        <Tx x={480} y={310} tex={`${A_}>6`} size={72} />
      </H>
      <H t={wf(scene, 2, 'faster')}>
        <Tx x={960} y={150} tex={`\\dfrac{1}{${A_}}\\ge\\dfrac{1}{${B_}}`} size={56} />
      </H>
      <Tag x={1340} y={200} t={wf(scene, 2, 'faster')} size={48} color={C.muted}>A: faster or tied</Tag>
      <H t={wf(scene, 2, 'half')}>
        <Tx x={960} y={310} tex={`\\dfrac{1}{${A_}}\\ge\\text{half of }\\dfrac{1}{6}`} size={56} />
      </H>
      <H t={wf(scene, 3, 'one over twelve')}>
        <Tx x={120} y={455} tex={`\\dfrac{1}{${A_}}\\ge\\dfrac{1}{12}\\;\\Rightarrow`} size={56} />
      </H>
      <H t={twelve}>
        <Tx x={560} y={485} tex={`${A_}\\le12`} size={72} />
      </H>
      <Tag x={1340} y={480} t={wf(scene, 4, 'only six')} size={52} color={GRN}>6 to test</Tag>
    </>
  );
};

// ---------- sol1-test ----------
const ROWS = [
  { a: '7', tex: '\\dfrac{7}{42}-\\dfrac{6}{42}', res: '=\\dfrac{1}{42}', cue: "that's one over", nth: 0, b: '42', say: 'so y is' },
  { a: '8', tex: '\\dfrac{4}{24}-\\dfrac{3}{24}', res: '=\\dfrac{1}{24}', cue: "one over twenty", nth: 0, b: '24', say: 'so y is' },
  { a: '9', tex: '\\dfrac{3}{18}-\\dfrac{2}{18}', res: '=\\dfrac{1}{18}', cue: "one over eighteen", nth: 0, b: '18', say: 'so y is' },
  { a: '10', tex: '\\dfrac{5}{30}-\\dfrac{3}{30}', res: '=\\dfrac{1}{15}', cue: "one over fifteen", nth: 0, b: '15', say: 'so y is' },
  { a: '11', tex: '\\dfrac{11}{66}-\\dfrac{6}{66}', res: '=\\dfrac{5}{66}', cue: "five over sixty", nth: 0, b: '', say: 'not one over' },
  { a: '12', tex: '\\dfrac{2}{12}-\\dfrac{1}{12}', res: '=\\dfrac{1}{12}', cue: "one over twelve", nth: 1, b: '12', say: 'so y is' },
];
const Mk: React.FC = () => (
  <svg width={64} height={64} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const PAIRS = ['(7,\\,42)', '(8,\\,24)', '(9,\\,18)', '(10,\\,15)', '(12,\\,12)'];
const FLIPS = ['(42,\\,7)', '(24,\\,8)', '(18,\\,9)', '(15,\\,10)', '(12,\\,12)'];
const PX = (i: number) => 150 + i * 330;
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = scene.lines[7].from;
  const count = wf(scene, 7, 'five pairs');
  const flip = wf(scene, 7, 'the other four');
  const nine = wf(scene, 9, 'nine pairs');
  const c = wf(scene, 9, 'choice c');
  return (
    <>
      <H t={wf(scene, 0, 'one over six')} out={sw}>
        <Tx x={90} y={140} tex={`\\dfrac{1}{${B_}}=\\dfrac{1}{6}-\\dfrac{1}{${A_}}`} size={56} />
      </H>
      {ROWS.map((r, i) => {
        const x = i < 3 ? 40 : 970;
        const w = 910;
        const y = 304 + (i % 3) * 184;
        const ok = r.a !== '11';
        const q = vis(f, wf(scene, i + 1, 'x is'), sw);
        if (q <= 0) return null;
        const res = ease(f, wf(scene, i + 1, r.say), 10);
        const val = ease(f, wf(scene, i + 1, r.cue, r.nth), 10);
        const mid = r.a === '10' ? ease(f, wf(scene, 4, 'two over thirty'), 10) : 0; // 2/30 first, then 1/15
        return (
          <div key={r.a} style={{ position: 'absolute', left: x, top: y, width: w, height: 172, boxSizing: 'border-box', background: ok ? C.card : `rgba(239,67,67,${0.1 * res})`, border: `5px solid ${res > 0.5 ? (ok ? OK : RED) : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 16, padding: '0 14px', opacity: q, whiteSpace: 'nowrap' }}>
            <Tex tex={`${A_}{=}${r.a}:`} size={56} />
            <Tex tex={r.tex} size={56} />
            <div style={{ position: 'relative' }}>
              <div style={{ opacity: val }}>
                <Tex tex={r.res} size={56} />
              </div>
              {mid * (1 - val) > 0 && (
                <div style={{ position: 'absolute', left: 0, top: 0, opacity: mid * (1 - val) }}>
                  <Tex tex="=\dfrac{2}{30}" size={56} />
                </div>
              )}
            </div>
            <div style={{ marginLeft: 'auto', opacity: res }}>
              {ok ? <div style={{ background: VIO, color: '#fff', borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>y = {r.b}</div> : <Mk />}
            </div>
          </div>
        );
      })}
      {PAIRS.map((p, i) => (
        <H key={p} t={sw + 8 + i * 3}>
          <Box x={PX(i)} y={290} w={290} h={100} tex={p} border={OK} fill="rgba(33,196,93,0.1)" />
        </H>
      ))}
      <Tag x={960} y={170} t={count} size={60} color={OK} center>
        5 pairs with x ≤ y
      </Tag>
      <Tag x={PX(4) + 145} y={420} t={wf(scene, 7, 'stays the same')} size={52} color={C.muted} center>
        same
      </Tag>
      {FLIPS.slice(0, 4).map((p, i) => (
        <H key={p} t={flip + i * 8}>
          <Tx x={PX(i) + 145} y={400} tex="\updownarrow" size={56} center />
          <Box x={PX(i)} y={480} w={290} h={100} tex={p} border={VIO} fill="rgba(123,97,255,0.1)" />
        </H>
      ))}
      <Tag x={960} y={620} t={wf(scene, 8, 'five')} out={nine} size={80} center>
        5 + 4
      </Tag>
      <Tag x={960} y={620} t={nine} size={80} color={OK} center>
        5 + 4 = 9 ordered pairs
      </Tag>
      <ChoiceRow x={90} y={730} size={48} start={() => sw + 8} hi={2} t={c} />
      <Chime at={wf(scene, 9, 'choice c') + 18} />
    </>
  );
};

// ---------- sol2-clear ----------
const CX = [400, 660, 920, 1180, 1440];
const Clear: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const terms = [
    { tex: `\\dfrac{1}{${A_}}`, res: `6${B_}`, work: `\\dfrac{6${A_}${B_}}{${A_}}=6${B_}`, tm: wf(scene, 1, 'six y') },
    { tex: `\\dfrac{1}{${B_}}`, res: `6${A_}`, work: `\\dfrac{6${A_}${B_}}{${B_}}=6${A_}`, tm: wf(scene, 1, 'six x') },
    { tex: '\\dfrac{1}{6}', res: `${A_}${B_}`, work: `\\dfrac{6${A_}${B_}}{6}=${A_}${B_}`, tm: wf(scene, 1, 'x times y') },
  ];
  const ti = [0, 2, 4];
  const eq = wf(scene, 0, 'multiply') - 10;
  const mul = wf(scene, 0, 'by six');
  return (
    <>
      <H t={eq}>
        <Tx x={CX[1]} y={225} tex="+" size={72} center />
        <Tx x={CX[3]} y={225} tex="=" size={72} center />
      </H>
      {terms.map((t, i) => {
        const m = ease(f, t.tm, 14);
        return (
          <div key={i}>
            <H t={eq}>
              <div style={{ opacity: 1 - m }}>
                <Tx x={CX[ti[i]]} y={180} tex={t.tex} size={70} center />
              </div>
              <div style={{ opacity: m }}>
                <Tx x={CX[ti[i]]} y={225} tex={t.res} size={80} center />
              </div>
            </H>
            <Tag x={CX[ti[i]]} y={385} t={mul + i * 8} out={t.tm} size={52} color="#c17900" center>
              × 6xy
            </Tag>
            <H t={t.tm}>
              <Tx x={CX[ti[i]]} y={480} tex={t.work} size={56} center />
            </H>
          </div>
        );
      })}
      <H t={wf(scene, 2, 'six x')}>
        <div style={{ position: 'absolute', left: 960, top: 680, transform: 'translateX(-50%)', border: `7px solid ${OK}`, borderRadius: 28, padding: '10px 50px', background: C.card }}>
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
        <Lbl x={RX + RW / 2} y={RY + RH + 38} text="x" color={GRN} size={60} />
        <Lbl x={RX - 56} y={RY + RH / 2} text="y" color={VIO} size={60} />
      </G>
      <G t={tt.bot}>
        <rect x={RX} y={RY + RH - U} width={RW} height={U} fill={BLU} fillOpacity={0.2} />
        <Lbl x={RX + RW / 2} y={RY + RH - U / 2} text={`${k}x`} size={52} />
        <Lbl x={RX + RW - 36} y={RY + RH - U / 2} text={k} color={BLU} size={52} />
      </G>
      <G t={tt.left}>
        <rect x={RX} y={RY} width={U} height={RH} fill={BLU} fillOpacity={0.2} />
        <Lbl x={RX + U / 2} y={RY + 190} text={`${k}y`} size={52} />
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
          <Lbl x={cx} y={RY + 44} text={`x − ${k}`} color="#c17900" size={54} />
          <Lbl x={RX + RW + 50} y={cy} text={`y − ${k}`} color="#c17900" size={54} rot={-90} />
        </G>
      </g>
    </g>
  );
};


// ---------- sol2-rect ----------
const DIVS = [1, 2, 3, 4, 6, 9, 12, 18, 36];
const DX = (i: number) => 200 + i * 190;
const Rect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = scene.lines[6].from;
  const whole = wf(scene, 4, 'whole');
  const fly = ease(f, whole, 22);
  const corner = wf(scene, 4, 'unshaded');
  const said = ['one', 'two', 'three', 'four', 'six', 'nine', 'twelve', 'eighteen', 'thirty six'].map((w) => wf(scene, 7, w));
  const joined = wf(scene, 7, 'nine numbers');
  return (
    <>
      <Stage>
        <RectFig k="6" kk="36" sq="6 × 6" tt={{ rect: wf(scene, 0, 'rectangle'), bot: wf(scene, 1, 'shade'), left: wf(scene, 2, 'shade'), ovl: wf(scene, 3, 'overlap'), corner, c36: wf(scene, 4, 'thirty six'), labs: wf(scene, 5, 'x minus six'), aha: wf(scene, 5, 'so x'), out }} />
      </Stage>
      <H t={wf(scene, 0, 'more than six')} out={out}>
        <Tx x={960} y={150} tex={`${A_}>6,\\;${B_}>6`} size={56} />
      </H>
      <H t={wf(scene, 1, 'x times y')} out={out}>
        <Tx x={960} y={232} tex={`\\text{area}=${A_}${B_}`} size={56} />
      </H>
      <H t={wf(scene, 3, 'six x plus')} out={out}>
        <Tx x={960} y={315} tex={`\\text{shaded}=6${A_}+6${B_}-36`} size={56} />
      </H>
      <H t={whole} out={out}>
        <div style={{ position: 'absolute', left: 960, top: 400, border: `6px solid ${OK}`, borderRadius: 22, padding: '4px 26px', background: C.card, transform: `scale(${0.9 + 0.1 * fly})` }}>
          <Tex tex={`6${A_}+6${B_}=${A_}${B_}`} size={56} />
        </div>
      </H>
      <H t={corner} out={out}>
        <Tx x={960} y={510} tex={`\\text{shaded}=${A_}${B_}-36`} size={56} />
      </H>
      <H t={wf(scene, 4, 'thirty six')} out={out}>
        <Tx x={960} y={590} tex={`\\text{unshaded}=36`} size={56} />
      </H>
      <H t={wf(scene, 5, 'equals')} out={out}>
        <div style={{ position: 'absolute', left: 960, top: 680, border: `7px solid ${AMB}`, borderRadius: 24, padding: '4px 34px', background: C.card }}>
          <Tex tex={`(${A_}-6)(${B_}-6)=36`} size={72} />
        </div>
      </H>
      <H t={out + 8}>
        <Tx x={960} y={160} tex={`(${A_}-6)(${B_}-6)=36`} size={80} center />
      </H>
      <H t={wf(scene, 6, 'divides')}>
        <Tx x={590} y={285} tex={`${A_}-6=\\text{a divisor of }36`} size={64} center />
      </H>
      <H t={wf(scene, 6, 'y minus six')}>
        <Tx x={1400} y={285} tex={`${B_}-6=\\text{its partner}`} size={64} center />
      </H>
      {DIVS.map((d, i) => (
        <H key={d} t={said[i]}>
          <Box x={DX(i) - 65} y={410} w={130} h={100} tex={String(d)} size={60} border={VIO} />
        </H>
      ))}
      <H t={joined}>
        <svg style={{ position: 'absolute', left: 0, top: 90 }} width={1920} height={990}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${DX(i)} 425 C ${DX(i)} ${700 - i * 60}, ${DX(8 - i)} ${700 - i * 60}, ${DX(8 - i)} 425`} stroke={BLU} strokeWidth={7} fill="none" />
          ))}
          <path d={`M${DX(4) - 30} 425 C ${DX(4) - 55} 500, ${DX(4) + 55} 500, ${DX(4) + 30} 425`} stroke={BLU} strokeWidth={7} fill="none" />
        </svg>
      </H>
      <Tag x={960} y={750} t={wf(scene, 7, 'nine pairs')} size={64} color={OK} center>
        9 divisors → 9 ordered pairs ✓
      </Tag>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const flips = wf(scene, 1, 'swapped');
  const forgot = wf(scene, 1, 'forgot');
  const same = wf(scene, 2, 'no new swap');
  const slot = f >= forgot && f < L(2);
  return (
    <>
      <ChoiceRow x={90} y={180} size={50} hi={2} t={-100} reds={{ 0: L(0), 1: L(1), 3: L(2), 4: L(3) }} />
      {PAIRS.map((p, i) => (
        <H key={p} t={i * 4}>
          <Box x={PX(i)} y={330} w={290} h={100} tex={i === 4 && slot ? '' : p} dashed={i === 4 && slot} border={i === 4 && slot ? RED : C.line} />
        </H>
      ))}
      {FLIPS.slice(0, 4).map((p, i) => (
        <H key={p} t={flips + i * 4}>
          <Box x={PX(i)} y={470} w={290} h={100} tex={p} fill="#f1f3f5" />
        </H>
      ))}
      <H t={wf(scene, 2, 'doubled')} out={L(3)}>
        <Box x={PX(4)} y={470} w={290} h={100} tex={FLIPS[4]} border={RED} fill="#e6e9ed" />
      </H>
      <Tag x={PX(4) + 145} y={580} t={same} out={L(3)} size={52} color={RED} center>
        = same!
      </Tag>
      <Tag x={PX(4) + 145} y={440} t={forgot} out={L(2)} size={52} color={RED} center>
        forgot
      </Tag>
      <Tag x={960} y={660} t={wf(scene, 0, 'never')} out={L(1)} size={64} color={RED} center>
        5 = never swapped, but order matters
      </Tag>
      <Tag x={960} y={660} t={forgot} out={L(2)} size={72} color={RED} center>
        4 × 2 = 8
      </Tag>
      <Tag x={960} y={660} t={wf(scene, 2, 'five pairs')} out={L(3)} size={72} color={RED} center>
        5 × 2 = 10
      </Tag>
      <Tag x={960} y={640} t={wf(scene, 3, 'doubled nine')} size={72} color={RED} center>
        9 × 2 = 18
      </Tag>
      <Tag x={960} y={750} t={wf(scene, 3, 'already')} size={56} color={OK} center>
        the 9 pairs already include every swap
      </Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <g transform="translate(1285 200) scale(0.72)">
        <Pool id="v" chip={{ text: '8 hours', t: wf(scene, 0, 'eight') }} tank big />
      </g>
    </Stage>
    <QCard x={90} y={170} w={1150} n="8" tank />
  </>
);

// ---------- variant-answer ----------
const VD = [1, 2, 4, 8, 16, 32, 64];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = wf(scene, 0, 'equals');
  const said = ['one', 'two', 'four', 'eight', 'sixteen', 'thirty two', 'sixty four'].map((w, i) => wf(scene, 1, w, i === 6 ? 1 : 0));
  const check = wf(scene, 3, 'four times');
  return (
    <>
      <Stage>
        <RectFig k="8" kk="64" sq="8 × 8" tt={{ rect: 0, bot: 6, left: 10, ovl: wf(scene, 0, 'corner'), corner: wf(scene, 0, 'corner') + 8, c36: eq, labs: wf(scene, 0, 'x minus'), aha: eq }} />
      </Stage>
      <H t={eq}>
        <Tx x={960} y={180} tex={`(${A_}-8)(${B_}-8)=64`} size={72} />
      </H>
      {VD.map((d, i) => {
        const on = f >= check && (d === 4 || d === 16);
        return (
          <H key={d} t={said[i]}>
            <Box x={965 + i * 130} y={330} w={116} h={96} tex={String(d)} size={56} border={on ? AMB : VIO} fill={on ? '#fde9c4' : C.card} />
          </H>
        );
      })}
      <Tag x={960} y={445} t={wf(scene, 2, 'seven pairs')} size={72} color={OK}>
        7 pairs
      </Tag>
      <Chime at={wf(scene, 2, 'seven pairs') + 16} />
      <H t={wf(scene, 3, 'add eight')}>
        <Tx x={960} y={568} tex="4+8,\;16+8" size={60} />
      </H>
      <H t={wf(scene, 3, 'twelve and')}>
        <Box x={1400} y={550} w={320} h={100} tex="(12,\,24)" size={60} border={OK} fill="rgba(33,196,93,0.1)" />
      </H>
      <H t={wf(scene, 3, 'two over')}>
        <Tx x={960} y={678} tex="\dfrac{2}{24}+\dfrac{1}{24}=\dfrac{3}{24}" size={60} />
      </H>
      <H t={wf(scene, 3, "that's one over")}>
        <Tx x={1440} y={678} tex="=\dfrac{1}{8}\;\checkmark" size={60} />
      </H>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={220} w={1680} size={56} t={wf(scene, 0, 'clear')} border={AMB}>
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
    <Card x={120} y={480} w={1680} size={56} t={wf(scene, 1, 'each number')} border={OK}>
      <div style={{ textAlign: 'center' }}>
        Each divisor of the area → one ordered pair (<span style={{ color: GRN }}>x</span>, <span style={{ color: VIO }}>y</span>)
      </div>
    </Card>
    <SignOff start={scene.lines[2].from + 4} text="Happy factoring!" />
  </>
);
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

// Thumbnail: the equation big with a swap arrow over x and y. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can you', <span key="p" style={{ color: VIO }}>find all?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', whiteSpace: 'nowrap' }}>
      <svg width={420} height={130} viewBox="0 0 420 130" style={{ transform: 'translateX(-164px)' }}>
        <path d="M30 120 C 90 -10, 330 -10, 390 120" stroke={AMB} strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d="M18 78 L30 120 L66 94 M354 94 L390 120 L402 78" stroke={AMB} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Tex tex={EQ('6')} size={130} />
    </div>
  </ThumbFrame>
);
