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

export const SLUG = '2026-12-28-count-n-square-plus-one-divides';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const CHOICES = [0, 1, 2, 3, 4];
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

// ---------- shared pieces ----------
const AMBT = (t: string) => `{\\color{#f59f0a}${t}}`;
const DIV = '(n^3+2025)\\div(n^2+1)';
const OFF = 1e6;

/** The question card. m = [positive integers, how many, divisible by] marker frames. */
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; m?: [number, number, number] }> = ({ x, y, w, size = 52, texSize = 84, m = [OFF, OFF, OFF] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <div>
      For <Mark on={m[1]}>how many</Mark> <Mark on={m[0]}>positive integers <i>n</i></Mark> is
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 6, whiteSpace: 'nowrap' }}>
      <Tex tex="n^3+2025" size={texSize} />
      <Mark on={m[2]}>divisible by</Mark>
      <Tex tex="n^2+1\,?" size={texSize} />
    </div>
  </div>
);

const KeyBox: React.FC<{ t: number }> = ({ t }) => (
  <H t={t}>
    <Box x={80} y={120} w={800} h={104} tex="n^2+1\mid 2025-n" size={68} border={GRN} />
  </H>
);

/** "found" tray, top right: chips appear at the given frames, in order. */
const Tray: React.FC<{ items: [string, number][] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: 124, height: 92, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>found:</div>
      {items.map(([txt, t], i) => {
        const p = pop(f, t);
        return p <= 0 ? null : (
          <div key={i} style={{ transform: `scale(${p})`, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}`, borderRadius: 18, padding: '4px 22px', fontSize: 54, fontWeight: 900, color: INK }}>{txt}</div>
        );
      })}
    </div>
  );
};

const Dash: React.FC<{ w?: number; h?: number }> = ({ w = 110, h = 84 }) => (
  <div style={{ width: w, height: h, border: `5px dashed ${RED}`, borderRadius: 16, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)' }} />
);

/** A number chip in a trap card; `strike` = frame at which a red line crosses it, `dim` = greyed out. */
const NChip: React.FC<{ txt: string; dim?: boolean; strike?: number }> = ({ txt, dim, strike = OFF }) => {
  const f = useCurrentFrame();
  const k = ease(f, strike, 10);
  return (
    <div style={{ position: 'relative', background: dim ? 'rgba(138,145,160,0.15)' : 'rgba(33,196,93,0.18)', border: `4px solid ${dim ? C.line : OK}`, borderRadius: 18, padding: '4px 22px', fontSize: 54, fontWeight: 900, color: dim ? C.muted : INK, opacity: 1 - 0.35 * k }}>
      {txt}
      {k > 0 && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: RED, opacity: k }} />}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pu = 1 + 0.07 * pulse(f, wf(scene, 0, 'thousand'), 40);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 160, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <Tex tex={DIV} size={124} />
      </div>
      <H t={wf(scene, 0, 'biggest')}>
        <div style={{ position: 'absolute', left: 960, top: 470, transform: 'translateX(-50%)', fontSize: 70, fontWeight: 900, color: INK }}>n = ?</div>
      </H>
      <H t={wf(scene, 0, 'under')}>
        <div style={{ position: 'absolute', left: 407, top: 640, transform: `scale(${pu})` }}><Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 70, padding: '16px 52px' }}>under 50</Pill></div>
        <Tag x={960} y={658} t={0} size={80} color={C.muted} center>?</Tag>
      </H>
      <H t={wf(scene, 0, 'over')}>
        <div style={{ position: 'absolute', left: 1108, top: 640, transform: `scale(${pu})` }}><Pill x={0} y={0} color={GRN} style={{ position: 'relative', fontSize: 70, padding: '16px 52px' }}>over 2000</Pill></div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const mPos = wf(scene, 0, 'positive');
  const mMany = wf(scene, 1, 'many', 0, -6);
  const mDiv = wf(scene, 1, 'divisible');
  return (
    <>
      <H t={0}>
        <QCard x={120} y={160} w={1680} m={[mPos, mMany, mDiv]} />
      </H>
      <ChoiceRow x={120} y={560} size={64} start={(i) => 4 + i * 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={130} w={1680} size={48} texSize={66} m={[0, 0, 0]} />
    <ChoiceRow x={120} y={376} size={50} />
    <Tag x={960} y={500} t={wf(scene, 0, 'divisible')} size={60} color={AMB} center>
      divisible = goes in evenly
    </Tag>
    <H t={wf(scene, 0, 'remainder')}>
      <Tx x={960} y={578} tex="\text{remainder}=0" size={84} center color={AMB} />
    </H>
    <H t={wf(scene, 1, 'every')}>
      <Pill x={521} y={704} color={GRN} style={{ fontSize: 64, padding: '14px 50px' }}>find EVERY n, then count</Pill>
    </H>
  </>
);

// ---------- pause cards ----------
const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <>
        <div style={{ position: 'absolute', left: 80, top: 250, background: C.card, borderRadius: 32, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex="(n^3+38)\div(n^2+1)" size={96} />
        </div>
        <Tag x={80} y={500} t={0} size={52} color={C.muted}>How many positive n give a whole number?</Tag>
      </>
    ) : (
      <>
        <QCard x={70} y={170} w={1250} size={48} texSize={66} m={[0, 0, 0]} />
        <ChoiceRow x={70} y={560} size={50} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- sol1-idea ----------
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBar = wf(scene, 1, 'twenty');
  const tTake = wf(scene, 1, 'take');
  const tFour = wf(scene, 1, 'four');
  const tThree = wf(scene, 1, 'three', 0, 0, 1);
  const U = 58, GAP = 14, X0 = 960 - (23 * U + 4 * GAP) / 2;
  const grp = (k: number) => Math.floor(k / 5);
  return (
    <>
      <Tag x={960} y={160} t={wf(scene, 0, 'taking')} size={58} color={INK} center>
        take away copies of the divisor: the remainder stays
      </Tag>
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        {rng(23).map((k) => {
          const g = grp(k);
          const tOn = k < 20 ? tTake + Math.round(((tThree - tTake) * 0.7 * g) / 4) : tThree;
          const on = ease(f, Math.max(tOn, tBar), 10);
          const col = k < 20 ? GRN : AMB;
          return (
            <div key={k} style={{ position: 'absolute', left: X0 + k * U + g * GAP, top: 400, width: U - 6, height: 90, borderRadius: 12, boxSizing: 'border-box', background: on > 0 ? col : '#d9dde8', opacity: 0.55 + 0.45 * on, border: `3px solid ${on > 0 ? col : '#c8cddb'}` }} />
          );
        })}
      </div>
      <H t={tFour + 30}>
        <Tx x={960} y={560} tex={`23=4\\cdot5+${AMBT('3')}`} size={110} center />
      </H>
      <Tag x={960} y={720} t={tThree + 10} size={56} color={AMB} center>
        remainder 3
      </Tag>
    </>
  );
};

// ---------- sol1-subtract ----------
const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRes = wf(scene, 3, 'n');
  const done = f >= wf(scene, 2, 'cubed');
  const res = f >= tRes;
  return (
    <>
      <H t={wf(scene, 0, 'so')}>
        <Tx x={140} y={260} tex="n^3+2025" size={88} />
        <Tag x={720} y={282} t={wf(scene, 0, 'copies')} size={52} color={AMB}>how many copies of n² + 1?</Tag>
      </H>
      <H t={wf(scene, 1, 'times')}>
        <Tx x={140} y={390} tex="n(n^2+1)=n^3+n" size={88} />
      </H>
      <H t={wf(scene, 2, 'take')}>
        <div style={{ position: 'absolute', left: 140, top: 520, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <Tex tex={done ? '(\\cancel{n^3}+2025)-(\\cancel{n^3}+n)' : '(n^3+2025)-(n^3+n)'} size={88} />
          {res && <Tex tex={`=\\,${AMBT('2025-n')}`} size={88} />}
        </div>
      </H>
      {res && (
        <Tag x={1340} y={650} t={tRes} size={52} color={AMB}>
          the leftover
        </Tag>
      )}
      <KeyBox t={wf(scene, 4, 'divide')} />
      <Tag x={920} y={145} t={wf(scene, 4, 'divide')} size={50} color={C.muted}>the bar | means “divides”</Tag>
    </>
  );
};

// ---------- sol1-zero ----------
const Zero: SceneComponent = ({ scene }) => (
  <>
    <KeyBox t={0} />
    <Tray items={[['2025', wf(scene, 1, 'works')]]} />
    <H t={wf(scene, 0, 'zero')}>
      <Tx x={960} y={320} tex="2025-n=0" size={96} center />
    </H>
    <Tag x={960} y={250} t={wf(scene, 0, 'leftover')} size={50} color={C.muted} center>leftover = 0?</Tag>
    <H t={wf(scene, 1, 'two')}>
      <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
        <Tex tex="n=2025" size={110} color={OK} />
        <Mk ok size={80} />
      </div>
    </H>
    <H t={wf(scene, 2, 'exactly')}>
      <Tx x={960} y={640} tex="2025^3+2025=2025\cdot(2025^2+1)" size={80} center />
    </H>
  </>
);

// ---------- sol1-bound ----------
const AX = { y: 470, x0: 120, x1: 1840, t0: 160, t44: 480, t45: 600, t2025: 1300 };
const Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = wf(scene, 1, 'if'), l2 = wf(scene, 2, 'its'), l3 = wf(scene, 3, 'so');
  const l5 = wf(scene, 5, 'forty'), l6 = wf(scene, 6, 'so');
  const tRed = wf(scene, 1, 'bigger'), tCross = wf(scene, 2, 'fails');
  const tSeg = wf(scene, 6, 'most');
  const tCirc = wf(scene, 4, 'forty');
  const seg = ease(f, tSeg, 18);
  return (
    <>
      <KeyBox t={0} />
      <Tray items={[['2025', 0]]} />
      {/* top row, one idea per line */}
      <H t={wf(scene, 0, 'nonzero')} out={l1}>
        <Tx x={960} y={250} tex="\text{nonzero multiple of }d\;\Rightarrow\;\text{size}\ge d" size={68} center />
      </H>
      <H t={tRed} out={l2}>
        <Tx x={960} y={250} tex="n>2025:\;\;2025-n<0" size={80} center color={RED} />
      </H>
      <H t={l2} out={l3}>
        <div style={{ position: 'absolute', left: 960, top: 250, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="n-2025<n^2+1" size={80} color={RED} />
          {f >= tCross && <Mk ok={false} size={70} />}
        </div>
      </H>
      <H t={l3} out={l6}>
        <Tx x={960} y={250} tex="n^2+1\le2025-n" size={92} center />
      </H>
      <H t={tSeg}>
        <Tx x={960} y={250} tex="n\le44" size={110} center color={OK} />
      </H>
      {/* number line, not to scale */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={AX.x0} y1={AX.y} x2={AX.x1} y2={AX.y} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M880 440 L900 500 M905 440 L925 500" stroke={INK} strokeWidth={6} fill="none" />
        {[[AX.t0, '0'], [AX.t44, '44'], [AX.t45, '45'], [AX.t2025, '2025']].map(([x, l]) => (
          <g key={l as string}>
            <line x1={x as number} y1={AX.y - 22} x2={x as number} y2={AX.y + 22} stroke={INK} strokeWidth={7} />
            <Lbl x={x as number} y={AX.y + 62} text={l as string} size={50} />
          </g>
        ))}
        {f >= tRed && <g opacity={ease(f, tRed, 12)}>
          <rect x={AX.t2025} y={AX.y - 36} width={AX.x1 - AX.t2025} height={72} fill={RED} fillOpacity={0.28} />
          <Lbl x={(AX.t2025 + AX.x1) / 2} y={AX.y - 80} text="n > 2025" size={52} color={RED} />
        </g>}
        {f >= tCross && <g opacity={ease(f, tCross, 12)}>
          <path d={`M${AX.t2025 + 90} ${AX.y - 28} L${AX.x1 - 90} ${AX.y + 28} M${AX.x1 - 90} ${AX.y - 28} L${AX.t2025 + 90} ${AX.y + 28}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </g>}
        {seg > 0 && <g opacity={seg}>
          <rect x={AX.t0 + 26} y={AX.y - 20} width={(AX.t44 - AX.t0 - 26) * seg} height={40} rx={20} fill={OK} fillOpacity={0.85} />
          <Lbl x={(AX.t0 + AX.t44) / 2} y={AX.y - 80} text="1 to 44" size={52} color={OK} />
        </g>}
        {f >= tCirc && <g opacity={ease(f, tCirc, 12)}>
          <circle cx={AX.t45} cy={AX.y} r={30} fill="none" stroke={AMB} strokeWidth={8} />
        </g>}
      </svg>
      <Tag x={960} y={540} t={0} size={48} color={C.muted} center>(not to scale)</Tag>
      {/* lower rows */}
      <H t={wf(scene, 4, 'two')} out={l5}>
        <Tx x={960} y={620} tex="45^2=2025" size={84} center color={AMB} />
      </H>
      <H t={wf(scene, 4, 'so')} out={l5}>
        <div style={{ position: 'absolute', left: 960, top: 730, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="n=45:\;\;2026>1980" size={84} color={RED} />
          <Mk ok={false} size={70} />
        </div>
      </H>
      <H t={wf(scene, 5, 'one')} out={l6}>
        <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="n=44:\;\;1937\le1981" size={88} color={OK} />
          <Mk ok size={70} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-scan ----------
const CELL = { w: 112, h: 98, x0: 100, y0: 250 };
const BAD = (k: number) => [2, 3, 7, 8].includes(k % 10);
const REST = rng(44).map((i) => i + 1).filter((k) => !BAD(k));
const Scan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHint = wf(scene, 0, 'two');
  const tStrike = wf(scene, 1, 'cross');
  const tSweep = wf(scene, 2, 'only') - 30;
  const tSweepEnd = wf(scene, 2, 'only') + 10;
  const tGreen = wf(scene, 2, 'numbers', 0, 8);
  const t1 = wf(scene, 3, 'twelve', 0, 8), t20 = wf(scene, 4, 'five', 0, 8, 1);
  return (
    <>
      <KeyBox t={0} />
      <Tray items={[['2025', 0], ['1', t1], ['20', t20]]} />
      {rng(44).map((i) => {
        const k = i + 1;
        const r = Math.floor(i / 11), c = i % 11;
        const bad = BAD(k);
        const hint = bad ? ease(f, tHint, 12) : 0;
        const strike = bad ? ease(f, tStrike + 2 * (i % 12), 10) : 0;
        let bg = C.card, border = C.line, op = 1;
        if (bad) {
          bg = hint > 0 ? `rgba(245,159,10,${0.25 * hint})` : C.card;
          border = hint > 0 ? AMB : C.line;
          op = 1 - 0.65 * strike;
        } else {
          const idx = REST.indexOf(k);
          const sw = ease(f, tSweep + ((tSweepEnd - tSweep) * idx) / REST.length, 8);
          if (k === 1 || k === 20) {
            const g = ease(f, tGreen, 10);
            bg = `rgba(33,196,93,${0.4 * g})`; border = g > 0.2 ? OK : C.line;
          } else {
            op = 1 - 0.55 * sw;
            bg = `rgba(138,145,160,${0.15 * sw})`;
          }
        }
        return (
          <div key={k} style={{ position: 'absolute', left: CELL.x0 + c * CELL.w, top: CELL.y0 + r * CELL.h, width: CELL.w - 10, height: CELL.h - 10, boxSizing: 'border-box', background: bg, border: `4px solid ${border}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: INK, opacity: op }}>
            {k}
            {strike > 0 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={CELL.w - 18} height={CELL.h - 18}><path d={`M10 ${CELL.h - 28} L${CELL.w - 28} 10`} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={strike} /></svg>}
          </div>
        );
      })}
      <H t={wf(scene, 0, 'n', 0, 0, 1)}>
        <Tx x={1390} y={260} tex="5\mid n^2+1" size={64} color={AMB} />
      </H>
      <H t={wf(scene, 1, 'minus')}>
        <Tx x={1390} y={380} tex="5\nmid 2025-n" size={64} color={RED} />
      </H>
      <H t={wf(scene, 3, 'two')}>
        <div style={{ position: 'absolute', left: 100, top: 670, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n=1:\;\;2024\div2=1012" size={64} />
          <Mk ok size={56} />
        </div>
      </H>
      <H t={wf(scene, 4, 'two')}>
        <div style={{ position: 'absolute', left: 100, top: 760, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n=20:\;\;2005\div401=5" size={64} />
          <Mk ok size={56} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const tCount = wf(scene, 1, 'count');
  const chip = (txt: string, x: number, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: 206, transform: 'translateX(-50%)', background: 'rgba(33,196,93,0.18)', border: `5px solid ${OK}`, borderRadius: 26, padding: '8px 44px', fontSize: 110, fontWeight: 900 }}>{txt}</div>
    </H>
  );
  const ord = (txt: string, x: number, t: number) => (
    <Tag x={x} y={386} t={t} size={56} color={OK} center>{txt}</Tag>
  );
  return (
    <>
      <Tag x={960} y={128} t={0} size={50} color={C.muted} center>every n that works</Tag>
      {chip('1', 574, wf(scene, 0, 'one'))}
      {chip('20', 861, wf(scene, 0, 'twenty', 0, 8))}
      {chip('2025', 1247, wf(scene, 0, 'two'))}
      {ord('1st', 574, tCount + 2)}
      {ord('2nd', 861, tCount + 8)}
      {ord('3rd', 1247, tCount + 14)}
      <Tag x={960} y={480} t={wf(scene, 1, 'three')} size={96} color={INK} center>3 values of n</Tag>
      <H t={wf(scene, 1, 'choice')}>
        <div style={{ position: 'absolute', left: 960, top: 650, transform: 'translateX(-50%)', background: OK, color: '#fff', borderRadius: 999, padding: '10px 70px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>D · 3</div>
      </H>
      <Chime at={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const out = at(scene, 6, 0);
  const NN = '{\\color{#7b61ff}n^2}';
  const tNote = wf(scene, 5, 'finish');
  return (
    <>
      <H t={0} out={wf(scene, 1, 'so')}>
        <Tx x={960} y={300} tex={DIV} size={100} center />
        <Tag x={960} y={480} t={wf(scene, 0, 'leftover')} size={64} color={AMB} center>leftover = ?</Tag>
      </H>
      <Tag x={80} y={140} t={wf(scene, 1, 'divide')} out={out} size={48} color={C.muted}>dividing by n² + 1</Tag>
      <Tag x={1400} y={140} t={wf(scene, 5, 'two')} out={out} size={52} color={VIO}>2 moves</Tag>
      <H t={wf(scene, 1, 'so')} out={out}>
        <Tx x={960} y={215} tex="n^2+1\;\to\;\text{remainder }0" size={84} center />
      </H>
      <H t={wf(scene, 2, 'n')} out={Math.min(out, wf(scene, 2, 'minus'))}>
        <Tx x={960} y={345} tex={NN} size={92} center />
      </H>
      <H t={wf(scene, 2, 'minus')} out={out}>
        <Tx x={960} y={345} tex={`${NN}\\;\\to\\;${AMBT('-1')}`} size={92} center />
      </H>
      <H t={wf(scene, 3, 'n')} out={Math.min(out, wf(scene, 3, 'minus'))}>
        <Tx x={960} y={475} tex="n^3=n\cdot n^2" size={80} center />
      </H>
      <H t={wf(scene, 3, 'minus')} out={out}>
        <Tx x={960} y={475} tex={`n^3=n\\cdot n^2\\;\\to\\;n\\cdot(-1)=${AMBT('-n')}`} size={80} center />
      </H>
      <H t={wf(scene, 4, 'two', 0, 0, 1)} out={out}>
        <Box x={330} y={620} w={1260} h={124} tex={`n^3+2025\\;\\to\\;${AMBT('2025-n')}`} size={76} border={GRN} />
      </H>
      <Tag x={960} y={770} t={tNote} out={out} size={52} color={C.muted} center>then n ≤ 44, or leftover 0</Tag>
      <Card x={260} y={330} w={1400} size={74} t={wf(scene, 6, 'divisor')} border={VIO} center>
        short divisor, high power <span style={{ color: VIO }}>→ swap</span>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const T: React.FC<{ x: number; y: number; t: number; head: string; children: React.ReactNode }> = ({ x, y, t, head, children }) => (
    <Card x={x} y={y} w={880} t={t} border={RED} size={56}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, minHeight: 94 }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: RED, whiteSpace: 'nowrap', textDecoration: 'line-through' }}>{head}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>{children}</div>
      </div>
    </Card>
  );
  const tZero = wf(scene, 4, 'zero');
  return (
    <>
      <T x={60} y={128} t={wf(scene, 0, 'zero')} head="A 0">
        <Tex tex="2025-n" size={60} />
        <span style={{ fontSize: 48 }}>nothing works?</span>
      </T>
      <T x={980} y={128} t={wf(scene, 1, 'one')} head="B 1">
        <NChip txt="1" dim />
        <NChip txt="20" dim />
        <NChip txt="2025" />
      </T>
      <T x={60} y={286} t={wf(scene, 2, 'two')} head="C 2">
        <NChip txt="1" />
        <NChip txt="20" />
        <Dash w={150} h={76} />
      </T>
      <Card x={980} y={286} w={880} size={48} t={wf(scene, 4, 'positive')} border={VIO}>
        how many <Mark on={wf(scene, 4, 'positive')}>positive</Mark> <i>n</i>?
      </Card>
      <Card x={60} y={444} w={1800} t={wf(scene, 3, 'four')} border={RED} size={56}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, minHeight: 94 }}>
          <div style={{ fontSize: 76, fontWeight: 900, color: RED, whiteSpace: 'nowrap', textDecoration: 'line-through' }}>E 4</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
            <NChip txt="0" strike={tZero} />
            <NChip txt="1" />
            <NChip txt="20" />
            <NChip txt="2025" />
          </div>
        </div>
      </Card>
      <H t={wf(scene, 3, 'one')}>
        <Tx x={100} y={605} tex="0^3+2025=2025\quad 0^2+1=1\quad 2025\div1=2025" size={58} />
      </H>
      <Card x={60} y={705} w={1800} t={wf(scene, 5, 'so')} border={OK} size={50}>
        <div style={{ whiteSpace: 'nowrap' }}>zero leftover counts · <span style={{ color: OK }}>n must be positive</span></div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 960, top: 230, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <Tex tex="(n^3+38)\div(n^2+1)" size={124} />
    </div>
    <Tag x={960} y={530} t={wf(scene, 0, 'how')} size={64} color={VIO} center>How many positive n give a whole number?</Tag>
  </>
);

// ---------- variant-solve ----------
const VSolve: SceneComponent = ({ scene }) => {
  const tVals = wf(scene, 5, 'two');
  const row = (y: number, tex: string, ok: boolean, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: 1230, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={60} color={ok ? OK : RED} />
        <Mk ok={ok} size={52} />
      </div>
    </H>
  );
  return (
    <>
      <H t={wf(scene, 0, 'now')}>
        <Box x={80} y={120} w={620} h={100} tex="n^2+1\mid 38-n" size={64} border={GRN} />
      </H>
      <H t={wf(scene, 1, 'thirty')}>
        <div style={{ position: 'absolute', left: 100, top: 250, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n=38" size={84} color={OK} />
          <Mk ok size={60} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>zero leftover</span>
        </div>
      </H>
      <H t={wf(scene, 2, 'at')}>
        <Tx x={100} y={370} tex="n^2+1\le38-n" size={68} />
      </H>
      <H t={wf(scene, 2, 'five')}>
        <Tx x={100} y={460} tex="n\le5" size={72} color={OK} />
      </H>
      <H t={wf(scene, 2, 'five', 0, 25)}>
        <Tx x={100} y={550} tex="n=6:\;37>32" size={60} color={RED} />
      </H>
      {row(250, 'n=1:\\;2\\nmid37', false, wf(scene, 3, 'no', 0, 0, 0))}
      {row(370, 'n=2:\\;5\\nmid36', false, wf(scene, 3, 'no', 0, 0, 1))}
      {row(490, 'n=3:\\;10\\nmid35', false, wf(scene, 3, 'no', 0, 0, 2))}
      {row(610, 'n=4:\\;17\\mid34', true, wf(scene, 4, 'yes'))}
      {row(730, 'n=5:\\;26\\nmid33', false, wf(scene, 4, 'no'))}
      <H t={wf(scene, 5, 'four')}>
        <Tx x={100} y={650} tex="n=4,\;38" size={84} color={OK} />
      </H>
      <H t={tVals}>
        <Tag x={100} y={760} t={0} size={84} color={INK}>2 values</Tag>
      </H>
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = ease(f, wf(scene, 0, 'biggest'), 14);
  const out = at(scene, 1, 0);
  return (
    <>
      <H t={0} out={out}>
        <Tx x={960} y={150} tex={DIV} size={96} center />
        <div style={{ position: 'absolute', left: 407, top: 380, background: VIO, color: '#fff', borderRadius: 999, padding: '16px 52px', fontSize: 70, fontWeight: 900, opacity: 1 - 0.55 * lit }}>under 50</div>
        <div style={{ position: 'absolute', left: 1108, top: 380, background: OK, color: '#fff', borderRadius: 999, padding: '16px 52px', fontSize: 70, fontWeight: 900, transform: `scale(${1 + 0.1 * lit})`, boxShadow: `0 0 ${50 * lit}px rgba(33,196,93,0.7)` }}>over 2000</div>
      </H>
      <H t={wf(scene, 0, 'two')} out={out}>
        <Tx x={960} y={560} tex="n=2025" size={150} center color={OK} />
      </H>
      <Card x={210} y={200} w={1500} size={62} t={wf(scene, 1, 'take')} border={GRN}>
        take out copies of the divisor → <span style={{ color: AMB }}>leftover</span>
      </Card>
      <Card x={210} y={420} w={1500} size={62} t={wf(scene, 2, 'nonzero')} border={VIO}>
        nonzero leftover ≥ divisor · <span style={{ color: OK }}>zero leftover counts</span>
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-idea': Idea,
  'sol1-subtract': Subtract,
  'sol1-zero': Zero,
  'sol1-bound': Bound,
  'sol1-scan': Scan,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the division card, "n = ?" tag. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Catch Them', <span key="g" style={{ color: RED }}>All</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
      <Tex tex="(n^3+2025)" size={104} />
      <Tex tex="\div\,(n^2+1)" size={104} />
      <div style={{ marginTop: 16, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 84, fontWeight: 900 }}>n = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
