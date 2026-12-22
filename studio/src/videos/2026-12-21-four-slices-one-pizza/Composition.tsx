import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-21-four-slices-one-pizza';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const CH = ['12', '13', '14', '15', '16'];
const T = String.raw;
const GREEN_D = '#0f7a37';
const SL = [C.violet, C.blue, C.amber, C.primary]; // slice colours: a, b, c, d
const REPLACE_AT = 1e9;

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; out?: number; weight?: number; strike?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 44, w, out, weight = 900, strike, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const st = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
      {st > 0 && <div style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `${st * 108}%`, background: C.red, borderRadius: 4 }} />}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 22, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `5px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Whole group visible from `from` (default: always) until `to` (fades out). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = REPLACE_AT, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * fadeTo(f, to, 0, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

// ---------- the pizza (true-size wedges, clockwise from the top) ----------

type Slice = { v: number; col?: string; tex?: string; start?: number; dash?: boolean; red?: boolean; out?: boolean };

const pt = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];

const Pizza: React.FC<{ cx?: number; cy?: number; r?: number; slices: Slice[]; from?: number; to?: number; ls?: number; lo?: number }> = ({
  cx = 470, cy = 470, r = 230, slices, from = -100, to = REPLACE_AT, ls = 48, lo = 86,
}) => {
  const f = useCurrentFrame();
  let acc = 0;
  const parts = slices.map((s) => {
    const a0 = acc * 2 * Math.PI;
    acc += s.v;
    return { s, a0, a1: acc * 2 * Math.PI };
  });
  const win = ease(f, from, 10) * fadeTo(f, to, 0, 10);
  if (win <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: win }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={5} />
        {parts.map(({ s, a0, a1 }, i) => {
          const st = s.start ?? from;
          const o = ease(f, st, 12);
          if (o <= 0) return null;
          const full = s.v >= 0.9999;
          const [x0, y0] = pt(cx, cy, r, a0);
          const [x1, y1] = pt(cx, cy, r, a1);
          const big = a1 - a0 > Math.PI ? 1 : 0;
          const d = full ? '' : `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x1} ${y1} Z`;
          const fill = s.dash ? (s.red ? 'rgba(239,67,67,0.10)' : 'rgba(138,145,160,0.10)') : s.col ?? C.violet;
          const stroke = s.dash ? (s.red ? C.red : C.muted) : '#fff';
          const common = { fill, stroke, strokeWidth: s.dash ? 6 : 5, strokeDasharray: s.dash ? '16 12' : undefined, opacity: o, strokeLinejoin: 'round' as const };
          return full ? <circle key={i} cx={cx} cy={cy} r={r} {...common} /> : <path key={i} d={d} {...common} />;
        })}
        {parts.map(({ s, a0, a1 }, i) => {
          if (!s.tex || !s.out || (s.start ?? from) > f) return null;
          const m = (a0 + a1) / 2;
          const [x0, y0] = pt(cx, cy, r, m);
          const [x1, y1] = pt(cx, cy, r + lo - 46, m);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={s.dash ? C.red : C.muted} strokeWidth={4} opacity={ease(f, (s.start ?? from) + 8, 10)} />;
        })}
      </svg>
      {parts.map(({ s, a0, a1 }, i) => {
        if (!s.tex) return null;
        const st = (s.start ?? from) + 6;
        const o = ease(f, st, 10);
        if (o <= 0) return null;
        const m = (a0 + a1) / 2;
        const out = s.out || s.v * 360 < 38;
        const R = out ? r + lo : s.v > 0.5 ? r * 0.5 : s.v < 0.2 ? r * 0.74 : r * 0.64;
        const [x, y] = s.v >= 0.9999 ? [cx, cy] : pt(cx, cy, R, m);
        const col = s.dash ? (s.red ? C.red : C.muted) : '#fff';
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', color: out ? (s.dash ? C.red : C.ink) : col, fontWeight: 900 }}>
            <Tex tex={s.tex} size={ls} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; eqSize: number; start: number }> = ({ x, y, w, size, eqSize, start }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Positive integers <Tex tex={T`a\le b\le c\le d`} size={t} /> (repeats allowed) satisfy
      <div style={{ textAlign: 'center', margin: '6px 0 4px' }}><Tex tex={T`\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=1`} size={eqSize} /></div>
      How many quadruples <Tex tex="(a,b,c,d)" size={t} /> are there?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: (i: number) => number; gap?: number }> = ({ x, y, size, start, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const VariantCard: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number; eqSize?: number }> = ({ start, x = 100, y = 170, w = 1700, size = 54, eqSize = 76 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${C.violet}`, ...fadeUp(f, start) }}>
      Now three slices, with <Tex tex={T`a\le b\le c`} size={t} />:
      <div style={{ textAlign: 'center', margin: '6px 0 4px' }}><Tex tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac34`} size={eqSize} /></div>
      How many triples <Tex tex="(a,b,c)" size={t} /> work?
    </div>
  );
};

// ---------- a test row: c = n, leftover, check or cross, the quadruple ----------

const TestRow: React.FC<{ x: number; y: number; label: string; tex: string; ok: boolean; quad?: string; start: number; mark?: number; size?: number; compact?: boolean }> = ({
  x, y, label, tex, ok, quad, start, mark, size = 50, compact = false,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', height: 100, ...s }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: C.muted, width: compact ? 120 : 150 }}>{label}</span>
        <Tex tex={tex} size={size} />
      </div>
      {mark !== undefined && <Mk kind={ok ? 'ok' : 'no'} x={x + (compact ? 560 : 690)} y={y + 50} start={mark} size={58} />}
      {ok && quad && <Tag x={x + (compact ? 620 : 740)} y={y + 28} start={mark ?? start} size={50} color={GREEN_D}>{quad}</Tag>}
    </>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pizza
      slices={[
        { v: 1 / 2, col: SL[0], tex: T`\dfrac{1}{?}`, start: -100 },
        { v: 1 / 3, col: SL[1], tex: T`\dfrac{1}{?}`, start: -100 },
        { v: 1 / 7, col: SL[2], tex: T`\dfrac{1}{?}`, start: -100 },
        { v: 1 / 42, col: SL[3], tex: T`\dfrac{1}{?}`, start: -100 },
      ]}
    />
    <Eq x={900} y={250} start={at(scene, 0, 0.5)} size={84} tex={T`\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=1`} />
    <Tag x={900} y={520} start={at(scene, 1, 0.1)} size={92} color={C.violet}>How many ways?</Tag>
  </>
);

// ---------- Scenes: question / name / try ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={150} w={1700} size={50} eqSize={72} start={at(scene, 0, 0)} />
    <ChoiceRow x={110} y={640} size={60} start={(i) => at(scene, 2, 0.28 + i * 0.12)} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={150} w={1700} size={50} eqSize={72} start={-100} />
    <ChoiceRow x={110} y={640} size={60} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={130} w={1330} size={40} eqSize={60} start={-100} />
    <ChoiceRow x={60} y={560} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Win to={at(scene, 1, 0)}>
      <Tag x={110} y={190} start={at(scene, 0, 0.15)} size={58} color={C.violet}>every set of four unit fractions</Tag>
      <Eq x={110} y={310} start={at(scene, 0, 0.35)} size={76} tex={T`\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=1`} />
      <Tag x={110} y={520} start={at(scene, 0, 0.6)} size={54}>each set listed once, in order:</Tag>
      <Eq x={110} y={610} start={at(scene, 0, 0.75)} size={64} tex={T`a\le b\le c\le d`} />
    </Win>
    <Pizza
      from={at(scene, 1, 0)}
      slices={[
        { v: 1 / 2, col: SL[0], tex: T`\dfrac12` },
        { v: 1 / 4, col: SL[1], tex: T`\dfrac14`, start: at(scene, 1, 0.45) },
        { v: 1 / 8, col: SL[2], tex: T`\dfrac18`, start: at(scene, 1, 0.65) },
        { v: 1 / 8, col: SL[3], tex: T`\dfrac18`, start: at(scene, 1, 0.8) },
      ]}
    />
    <Eq x={900} y={250} start={at(scene, 1, 0.5)} size={70} tex={T`\dfrac12+\dfrac14+\dfrac18+\dfrac18=1`} />
    <Tag x={900} y={470} start={at(scene, 1, 0.85)} size={72} color={GREEN_D}>(2, 4, 8, 8)</Tag>
  </>
);

// ---------- Scene: bound-a ----------

const BoundA: SceneComponent = ({ scene }) => {
  const g = 0.235; // each slice just under a quarter; the rest is the red gap
  return (
    <>
      <Win to={at(scene, 1, 0)}>
        <Pizza slices={[{ v: 1 / 2, col: SL[0], tex: T`\dfrac1a` }, { v: 1 / 2, dash: true, tex: T`\dfrac{1}{?}` }]} from={-100} />
      </Win>
      <Win to={at(scene, 3, 0)}>
        <Pizza
          from={at(scene, 1, 0)}
          slices={[
            { v: g, col: SL[0], start: at(scene, 1, 0.15) },
            { v: g, col: SL[1], start: at(scene, 1, 0.3) },
            { v: g, col: SL[2], start: at(scene, 1, 0.45) },
            { v: g, col: SL[3], start: at(scene, 1, 0.6) },
            { v: 1 - 4 * g, dash: true, red: true, tex: 'gap', start: at(scene, 1, 0.8), out: true },
          ]}
        />
      </Win>
      <Win from={at(scene, 3, 0)}>
        <Pizza slices={[{ v: 1, col: SL[0], tex: T`\dfrac11` }]} from={at(scene, 3, 0)} />
      </Win>
      <Eq x={900} y={150} start={at(scene, 0, 0.2)} size={56} tex={T`a\le b\le c\le d`} />
      <Eq x={900} y={240} start={at(scene, 0, 0.55)} size={60} tex={T`\dfrac1a\ge\dfrac1b\ge\dfrac1c\ge\dfrac1d`} />
      <Tag x={900} y={420} start={at(scene, 1, 0.5)} size={44} w={900} color={C.red} out={at(scene, 2, 0)}>four slices, each under a quarter: a gap is left</Tag>
      <Eq x={900} y={430} start={at(scene, 2, 0.25)} size={64} color={GREEN_D} tex={T`\dfrac1a\ge\dfrac14\;\Rightarrow\;a\le4`} />
      <Eq x={900} y={590} start={at(scene, 3, 0.15)} size={56} tex={T`a=1:\;\dfrac11=1`} />
      <Mk kind="no" x={1500} y={650} start={at(scene, 3, 0.4)} size={76} />
      <Eq x={900} y={740} start={at(scene, 3, 0.6)} size={60} color={GREEN_D} tex={T`a=2,\,3,\,4`} />
    </>
  );
};

// ---------- Scene: a2-bound ----------

const A2Bound: SceneComponent = ({ scene }) => (
  <>
    <Pizza
      slices={[
        { v: 1 / 2, col: SL[0], tex: T`\dfrac12`, start: -100 },
        { v: 1 / 6, col: SL[1], tex: T`\dfrac16`, start: at(scene, 1, 0.1) },
        { v: 1 / 6, col: SL[2], tex: T`\dfrac16`, start: at(scene, 1, 0.25) },
        { v: 1 / 6, col: SL[3], tex: T`\dfrac16`, start: at(scene, 1, 0.4) },
      ]}
    />
    <Eq x={900} y={150} start={at(scene, 0, 0.3)} size={60} tex={T`a=2:\;\dfrac1b+\dfrac1c+\dfrac1d=\dfrac12`} />
    <Eq x={900} y={320} start={at(scene, 1, 0.45)} size={60} tex={T`\dfrac1b\ge\dfrac12\div3=\dfrac16`} />
    <Eq x={900} y={490} start={at(scene, 2, 0.2)} size={60} tex={T`\dfrac16\le\dfrac1b<\dfrac12`} />
    <Eq x={900} y={670} start={at(scene, 2, 0.6)} size={64} color={GREEN_D} tex={T`b=3,\,4,\,5,\,6`} />
  </>
);

// ---------- Scene: b3 ----------

const B3: SceneComponent = ({ scene }) => {
  const X = 820;
  const rows: [number, string, boolean, string][] = [
    [7, T`\dfrac16-\dfrac17=\dfrac1{42}`, true, '(2,3,7,42)'],
    [8, T`\dfrac16-\dfrac18=\dfrac1{24}`, true, '(2,3,8,24)'],
    [9, T`\dfrac16-\dfrac19=\dfrac1{18}`, true, '(2,3,9,18)'],
    [10, T`\dfrac16-\dfrac1{10}=\dfrac1{15}`, true, '(2,3,10,15)'],
    [11, T`\dfrac16-\dfrac1{11}=\dfrac5{66}`, false, ''],
    [12, T`\dfrac16-\dfrac1{12}=\dfrac1{12}`, true, '(2,3,12,12)'],
  ];
  const st: [number, number][] = [[2, 0.45], [2, 0.8], [3, 0.3], [3, 0.55], [4, 0.1], [3, 0.85]];
  const mk: [number, number][] = [[2, 0.6], [2, 0.92], [3, 0.42], [3, 0.67], [4, 0.5], [3, 0.95]];
  return (
    <>
      <Pizza
        to={at(scene, 2, 0)}
        slices={[
          { v: 1 / 2, col: SL[0], tex: T`\dfrac12` },
          { v: 1 / 3, col: SL[1], tex: T`\dfrac13`, start: at(scene, 0, 0.3) },
          { v: 1 / 6, dash: true, tex: T`\dfrac16`, start: at(scene, 0, 0.6) },
        ]}
      />
      <Win to={at(scene, 2, 0)}>
        <Eq x={X} y={170} start={at(scene, 0, 0.5)} size={64} tex={T`\dfrac12-\dfrac13=\dfrac16`} />
        <Tag x={X} y={320} start={at(scene, 0, 0.8)} size={44} color={C.muted}>left for two slices</Tag>
        <Eq x={X} y={420} start={at(scene, 1, 0.3)} size={64} tex={T`\dfrac1{12}\le\dfrac1c<\dfrac16`} />
      </Win>
      <Tag x={110} y={715} start={at(scene, 2, 0.1)} size={40} color={C.muted}>c = 7, 8, …, 12: test each one</Tag>
      {rows.map(([c, tex, ok, quad], i) => (
        <TestRow key={c} compact x={i < 3 ? 40 : 990} y={200 + (i % 3) * 165} label={`c = ${c}`} tex={tex} ok={ok} quad={quad} start={at(scene, st[i][0], st[i][1])} mark={at(scene, mk[i][0], mk[i][1] === 0 ? 0.97 : mk[i][1])} size={48} />
      ))}
      <Tag x={110} y={775} start={at(scene, 4, 0.7)} size={46} color={GREEN_D}>b = 3 gives 5 quadruples</Tag>
    </>
  );
};

// ---------- Scene: b456 ----------

const B456: SceneComponent = ({ scene }) => {
  const X = 830;
  const s3 = at(scene, 3, 0);
  const s5 = at(scene, 5, 0);
  const s6 = at(scene, 6, 0);
  return (
    <>
      {/* b = 4 */}
      <Pizza to={s3} slices={[{ v: 1 / 2, col: SL[0], tex: T`\dfrac12` }, { v: 1 / 4, col: SL[1], tex: T`\dfrac14` }, { v: 1 / 4, dash: true, tex: T`\dfrac14` }]} />
      <Win to={s3}>
        <Tag x={X} y={150} start={at(scene, 0, 0.3)} size={50} color={SL[1]}>b = 4</Tag>
        <Eq x={X + 200} y={140} start={at(scene, 0, 0.45)} size={62} tex={T`4<c\le8`} />
        {[
          [5, T`\dfrac14-\dfrac15=\dfrac1{20}`, true, '(2,4,5,20)', 1, 0.2, 0.4],
          [6, T`\dfrac14-\dfrac16=\dfrac1{12}`, true, '(2,4,6,12)', 1, 0.45, 0.65],
          [7, T`\dfrac14-\dfrac17=\dfrac3{28}`, false, '', 2, 0.1, 0.35],
          [8, T`\dfrac14-\dfrac18=\dfrac18`, true, '(2,4,8,8)', 1, 0.7, 0.9],
        ].map(([c, tex, ok, quad, li, t1, t2], i) => (
          <TestRow key={c as number} x={X} y={235 + i * 150} label={`c = ${c}`} tex={tex as string} ok={ok as boolean} quad={quad as string} start={at(scene, li as number, t1 as number)} mark={at(scene, li as number, t2 as number)} size={48} />
        ))}
      </Win>
      {/* b = 5 */}
      <Pizza from={s3} to={s5} slices={[{ v: 1 / 2, col: SL[0], tex: T`\dfrac12` }, { v: 1 / 5, col: SL[1], tex: T`\dfrac15` }, { v: 3 / 10, dash: true, tex: T`\dfrac3{10}` }]} />
      <Win from={s3} to={s5}>
        <Tag x={X} y={150} start={at(scene, 3, 0.25)} size={50} color={SL[1]}>b = 5</Tag>
        <Eq x={X} y={210} start={at(scene, 3, 0.3)} size={60} tex={T`\dfrac12-\dfrac15=\dfrac3{10}`} />
        <Eq x={X} y={370} start={at(scene, 3, 0.6)} size={60} tex={T`\dfrac1c\ge\dfrac3{20}\;\Rightarrow\;c\le6`} />
        <TestRow x={X} y={540} label="c = 5" tex={T`\dfrac3{10}-\dfrac15=\dfrac1{10}`} ok quad="(2,5,5,10)" start={at(scene, 4, 0.1)} mark={at(scene, 4, 0.35)} />
        <TestRow x={X} y={690} label="c = 6" tex={T`\dfrac3{10}-\dfrac16=\dfrac2{15}`} ok={false} start={at(scene, 4, 0.55)} mark={at(scene, 4, 0.8)} />
      </Win>
      {/* b = 6 */}
      <Pizza from={s5} to={s6} slices={[{ v: 1 / 2, col: SL[0], tex: T`\dfrac12` }, { v: 1 / 6, col: SL[1], tex: T`\dfrac16` }, { v: 1 / 3, dash: true, tex: T`\dfrac13` }]} />
      <Win from={s5} to={s6}>
        <Tag x={X} y={150} start={at(scene, 5, 0.1)} size={50} color={SL[1]}>b = 6</Tag>
        <Eq x={X} y={210} start={at(scene, 5, 0.2)} size={60} tex={T`\dfrac12-\dfrac16=\dfrac13`} />
        <Eq x={X} y={380} start={at(scene, 5, 0.45)} size={60} tex={T`c\ge6,\;\dfrac1c\ge\dfrac16\;\Rightarrow\;c=6`} />
        <Tag x={X} y={570} start={at(scene, 5, 0.75)} size={60} color={GREEN_D}>(2, 6, 6, 6)</Tag>
      </Win>
      {/* tally */}
      <Win from={s6}>
        {[
          ['b = 3', '5'], ['b = 4', '3'], ['b = 5', '1'], ['b = 6', '1'],
        ].map(([b, n], i) => (
          <Box key={b} x={160 + i * 330} y={180} w={290} h={190} start={at(scene, 6, 0.1 + i * 0.12)} border={SL[1]} radius={26}>
            <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
              <div style={{ fontSize: 44, color: C.muted }}>{b}</div>
              <div style={{ fontSize: 92, color: GREEN_D }}>{n}</div>
            </div>
          </Box>
        ))}
        <Eq x={160} y={460} start={at(scene, 6, 0.65)} size={96} color={GREEN_D} tex={T`5+3+1+1=10`} />
        <Tag x={160} y={640} start={at(scene, 6, 0.85)} size={50}>quadruples starting with a = 2</Tag>
      </Win>
    </>
  );
};

// ---------- Scene: a3-a4 ----------

const A3A4: SceneComponent = ({ scene }) => {
  const X = 830;
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const s4 = at(scene, 4, 0);
  const third = { v: 1 / 3, col: SL[0], tex: T`\dfrac13` };
  return (
    <>
      <Pizza to={s1} slices={[third, { v: 2 / 3, dash: true, tex: T`\dfrac23` }]} />
      <Win to={s1}>
        <Tag x={X} y={150} start={at(scene, 0, 0.2)} size={50} color={SL[0]}>a = 3</Tag>
        <Eq x={X} y={210} start={at(scene, 0, 0.3)} size={60} tex={T`1-\dfrac13=\dfrac23`} />
        <Eq x={X} y={370} start={at(scene, 0, 0.6)} size={60} tex={T`\dfrac1b\ge\dfrac23\div3=\dfrac29`} />
      </Win>
      <Pizza from={s1} to={s3} slices={[third, { v: 1 / 3, col: SL[1], tex: T`\dfrac13` }, { v: 1 / 3, dash: true, tex: T`\dfrac13` }]} />
      <Win from={s1} to={s2}>
        <Tag x={X} y={150} start={at(scene, 1, 0.15)} size={50} color={SL[1]}>b = 3 or 4</Tag>
        <Eq x={X} y={210} start={at(scene, 1, 0.2)} size={60} tex={T`\dfrac29\le\dfrac1b\;\Rightarrow\;b\le4`} />
        <Eq x={X} y={380} start={at(scene, 1, 0.55)} size={60} tex={T`b=3:\;\dfrac23-\dfrac13=\dfrac13`} />
      </Win>
      <Win from={s2} to={s3}>
        <Tag x={X} y={150} start={at(scene, 2, 0.05)} size={50} color={SL[1]}>b = 3, leftover 1/3</Tag>
        <Eq x={X} y={235} start={at(scene, 2, 0.03)} size={52} tex={T`\dfrac16\le\dfrac1c<\dfrac13\Rightarrow c=4,5,6`} />
        <TestRow x={X} y={390} label="c = 4" tex={T`\dfrac13-\dfrac14=\dfrac1{12}`} ok quad="(3,3,4,12)" start={at(scene, 2, 0.1)} mark={at(scene, 2, 0.3)} />
        <TestRow x={X} y={540} label="c = 5" tex={T`\dfrac13-\dfrac15=\dfrac2{15}`} ok={false} start={at(scene, 2, 0.62)} mark={at(scene, 2, 0.85)} />
        <TestRow x={X} y={690} label="c = 6" tex={T`\dfrac13-\dfrac16=\dfrac16`} ok quad="(3,3,6,6)" start={at(scene, 2, 0.4)} mark={at(scene, 2, 0.55)} />
      </Win>
      <Pizza from={s3} to={s4} slices={[third, { v: 1 / 4, col: SL[1], tex: T`\dfrac14` }, { v: 5 / 12, dash: true, tex: T`\dfrac5{12}` }]} />
      <Win from={s3} to={s4}>
        <Tag x={X} y={150} start={at(scene, 3, 0.1)} size={50} color={SL[1]}>b = 4</Tag>
        <Eq x={X} y={210} start={at(scene, 3, 0.1)} size={56} tex={T`\dfrac23-\dfrac14=\dfrac5{12}`} />
        <Eq x={X} y={360} start={at(scene, 3, 0.4)} size={56} tex={T`4\le c,\;\dfrac1c\ge\dfrac5{24}\;\Rightarrow\;c=4`} />
        <TestRow x={X} y={540} label="c = 4" tex={T`\dfrac5{12}-\dfrac14=\dfrac16`} ok quad="(3,4,4,6)" start={at(scene, 3, 0.7)} mark={at(scene, 3, 0.9)} />
      </Win>
      <Pizza
        from={s4}
        slices={[0, 1, 2, 3].map((i) => ({ v: 1 / 4, col: SL[i], tex: T`\dfrac14`, start: at(scene, 4, 0.1 + i * 0.1) }))}
      />
      <Win from={s4}>
        <Tag x={X} y={150} start={at(scene, 4, 0.2)} size={50} color={SL[0]}>a = 4</Tag>
        <Tag x={X} y={240} start={at(scene, 4, 0.3)} size={46} w={950}>no slice is bigger than a quarter</Tag>
        <Tag x={X} y={400} start={at(scene, 4, 0.7)} size={72} color={GREEN_D}>(4, 4, 4, 4)</Tag>
      </Win>
    </>
  );
};

// ---------- Scene: total ----------

const QUADS = ['2,3,7,42', '2,3,8,24', '2,3,9,18', '2,3,10,15', '2,3,12,12', '2,4,5,20', '2,4,6,12', '2,4,8,8', '2,5,5,10', '2,6,6,6', '3,3,4,12', '3,3,6,6', '3,4,4,6', '4,4,4,4'];

const Total: SceneComponent = ({ scene }) => (
  <>
    {QUADS.map((q, i) => {
      const col = i < 10 ? SL[0] : i < 13 ? SL[1] : SL[2];
      return (
        <Box key={q} x={60 + (i % 7) * 265} y={150 + Math.floor(i / 7) * 100} w={255} h={80} start={at(scene, 0, 0.02 + i * 0.025)} border={col} radius={18}>
          <span style={{ fontSize: 46, fontWeight: 900 }}>{q}</span>
        </Box>
      );
    })}
    {[['a = 2', '10', 0.3], ['a = 3', '3', 0.42], ['a = 4', '1', 0.54]].map(([l, n, t], i) => (
      <Box key={l as string} x={170 + i * 330} y={380} w={290} h={150} start={at(scene, 0, t as number)} border={SL[i]} radius={26}>
        <div style={{ textAlign: 'center', lineHeight: 1.05 }}>
          <div style={{ fontSize: 40, color: C.muted }}>{l}</div>
          <div style={{ fontSize: 80, color: GREEN_D }}>{n}</div>
        </div>
      </Box>
    ))}
    <Eq x={170} y={590} start={at(scene, 0, 0.62)} size={100} tex={T`10+3+1`} />
    <Eq x={800} y={590} start={at(scene, 0, 0.92)} size={100} color={GREEN_D} tex={T`=14`} />
    <Answer x={1560} y={600} value="C" start={at(scene, 0, 1.0)} chime={CHIME} />
  </>
);

// ---------- Scene: trick ----------

const Trick: SceneComponent = ({ scene }) => (
  <>
    <Eq x={110} y={150} start={at(scene, 0, 0.3)} size={64} tex={T`\dfrac1c+\dfrac1d=\dfrac16`} />
    <Tag x={760} y={190} start={at(scene, 0, 0.7)} size={44} color={C.muted}>the last two slices</Tag>
    <Eq x={110} y={310} start={at(scene, 1, 0.5)} size={68} tex={T`6d+6c=cd`} />
    <Tag x={760} y={325} start={at(scene, 1, 0.3)} size={44} color={C.muted}>× 6cd</Tag>
    <Eq x={110} y={420} start={at(scene, 2, 0.1)} size={68} tex={T`cd-6c-6d=0`} />
    <Eq x={110} y={530} start={at(scene, 2, 0.5)} size={68} tex={T`cd-6c-6d+36=36`} />
    <Box x={110} y={650} w={900} h={130} start={at(scene, 3, 0.35)} border={C.green} radius={26}>
      <Tex tex={T`(c-6)(d-6)=36`} size={78} color={GREEN_D} />
    </Box>
  </>
);

// ---------- Scene: trick-pairs ----------

const TrickPairs: SceneComponent = ({ scene }) => {
  const P: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];
  const Q: [number, number][] = [[7, 42], [8, 24], [9, 18], [10, 15], [12, 12]];
  return (
    <>
      <Tag x={110} y={120} start={at(scene, 0, 0.1)} size={40} color={C.muted}>(c−6)(d−6) = 36</Tag>
      {P.map(([p, q], i) => (
        <div key={i}>
          <Tag x={110} y={180 + i * 92} start={at(scene, 0, 0.2 + i * 0.14)} size={52}>{`${p} × ${q}`}</Tag>
          <Tag x={430} y={180 + i * 92} start={at(scene, 1, 0.1 + i * 0.14)} size={52} color={C.primary}>+6 →</Tag>
          <Tag x={640} y={180 + i * 92} start={at(scene, 1, 0.1 + i * 0.14)} size={52} color={GREEN_D}>{`(${Q[i][0]}, ${Q[i][1]})`}</Tag>
        </div>
      ))}
      <Tag x={110} y={660} start={at(scene, 2, 0.1)} size={44} color={GREEN_D} w={780}>the same five as the table, no testing</Tag>
      <Win from={at(scene, 2, 0.25)}>
        <Eq x={930} y={140} start={at(scene, 2, 0.3)} size={48} tex={T`\dfrac1c+\dfrac1d=\dfrac14\;\to\;(c-4)(d-4)=16`} />
        <Tag x={930} y={260} start={at(scene, 2, 0.7)} size={46} color={GREEN_D}>(5, 20)   (6, 12)   (8, 8)</Tag>
      </Win>
      <Win from={at(scene, 3, 0.1)}>
        <Tag x={930} y={340} start={at(scene, 3, 0.1)} size={44} color={C.muted}>a = 2, b = 6:</Tag>
        <Eq x={930} y={400} start={at(scene, 3, 0.15)} size={48} tex={T`\dfrac1c+\dfrac1d=\dfrac13\;\to\;(c-3)(d-3)=9`} />
        <Tag x={930} y={535} start={at(scene, 3, 0.4)} size={46} color={C.red} strike={at(scene, 3, 0.7)}>(4, 12)</Tag>
        <Tag x={1110} y={538} start={at(scene, 3, 0.7)} size={44} color={C.red}>c = 4 &lt; b = 6</Tag>
        <Tag x={1560} y={535} start={at(scene, 3, 0.85)} size={46} color={GREEN_D}>(6, 6)</Tag>
      </Win>
      <Win from={at(scene, 4, 0.1)}>
        <Eq x={930} y={650} start={at(scene, 4, 0.15)} size={48} tex={T`\dfrac1c+\dfrac1d=\dfrac3{10}`} />
        <Tag x={1400} y={700} start={at(scene, 4, 0.5)} size={46} color={C.amber}>test by hand</Tag>
      </Win>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const cards: { letter: string; v: string; tex: string; note: string; l: number; y: number }[] = [
    { letter: 'B', v: '13', tex: T`14-1=13`, note: 'missed (4, 4, 4, 4)', l: 0, y: 140 },
    { letter: 'A', v: '12', tex: T`14-2=12`, note: 'missed (2,5,5,10) and (3,4,4,6)', l: 1, y: 310 },
    { letter: 'D', v: '15', tex: T`14+1=15`, note: '(2,6,4,12) is (2,4,6,12) again', l: 3, y: 480 },
    { letter: 'E', v: '16', tex: T`14+2=16`, note: '(4,4,3,6) is (3,4,4,6) again', l: 4, y: 650 },
  ];
  return (
    <>
      {cards.map((c) => (
        <Box key={c.letter} x={110} y={c.y} w={1700} h={150} start={at(scene, c.l, 0.35)} border={C.red} bg="#fff5f5" radius={28}>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '0 36px', gap: 28, boxSizing: 'border-box' }}>
            <span style={{ fontSize: 56, color: C.red, width: 190 }}>{c.letter}: {c.v}</span>
            <Tex tex={c.tex} size={58} />
            <span style={{ fontSize: 50, color: C.ink, marginLeft: 20 }}>{c.note}</span>
          </div>
        </Box>
      ))}
    </>
  );
};

// ---------- Scenes: variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={at(scene, 0, 0.05)} />
    <Eq x={600} y={660} start={at(scene, 1, 0.1)} size={80} tex={T`a\le b\le c`} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} x={60} y={150} w={1330} size={42} eqSize={64} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene }) => {
  const rowY = [285, 430, 575];
  return (
    <>
      <Eq x={110} y={140} start={at(scene, 0, 0.15)} size={52} tex={T`\dfrac1a\ge\dfrac13\cdot\dfrac34=\dfrac14\;\Rightarrow\;a\le4`} />
      <Tag x={1250} y={170} start={at(scene, 0, 0.6)} size={46} color={C.red}>a = 1 is too big</Tag>
      <Eq x={110} y={rowY[0]} start={at(scene, 1, 0.1)} size={52} tex={T`a=2:\;\dfrac34-\dfrac12=\dfrac14`} />
      {['(2,5,20)', '(2,6,12)', '(2,8,8)'].map((q, i) => (
        <Box key={q} x={870 + i * 330} y={rowY[0] + 8} w={300} h={90} start={at(scene, 1, 0.45 + i * 0.15)} border={SL[0]} radius={20}>
          <span style={{ fontSize: 42, fontWeight: 900 }}>{q}</span>
        </Box>
      ))}
      <Eq x={110} y={rowY[1]} start={at(scene, 2, 0.1)} size={52} tex={T`a=3:\;\dfrac34-\dfrac13=\dfrac5{12}`} />
      {['(3,3,12)', '(3,4,6)'].map((q, i) => (
        <Box key={q} x={870 + i * 330} y={rowY[1] + 8} w={300} h={90} start={at(scene, 2, 0.5 + i * 0.2)} border={SL[1]} radius={20}>
          <span style={{ fontSize: 42, fontWeight: 900 }}>{q}</span>
        </Box>
      ))}
      <Eq x={110} y={rowY[2]} start={at(scene, 3, 0.1)} size={52} tex={T`a=4:\;\dfrac34-\dfrac14=\dfrac12`} />
      <Box x={870} y={rowY[2] + 8} w={300} h={90} start={at(scene, 3, 0.5)} border={SL[2]} radius={20}>
        <span style={{ fontSize: 42, fontWeight: 900 }}>(4,4,4)</span>
      </Box>
      <Eq x={110} y={745} start={at(scene, 4, 0.2)} size={72} tex={T`3+2+1`} color={GREEN_D} />
      <Eq x={560} y={745} start={at(scene, 4, 0.8)} size={72} tex={T`=6`} color={GREEN_D} />
      <Answer x={1560} y={740} value="6" start={at(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={110} y={160} start={at(scene, 0, 0.2)} size={72} color={GREEN_D}>smallest number = biggest slice</Tag>
      <Pizza cx={430} cy={560} r={160} ls={48} slices={[{ v: 1 / 2, col: SL[0], tex: T`\dfrac12` }, { v: 1 / 4, col: SL[1], tex: T`\dfrac14`, start: at(scene, 0, 0.5) }, { v: 1 / 4, col: SL[2], tex: T`\dfrac14`, start: at(scene, 0, 0.7) }]} />
      <Box x={880} y={330} w={900} h={340} start={at(scene, 1, 0.1)} border={C.primary} radius={32}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '0 40px' }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: C.primary }}>Pin down the smallest</div>
          <div style={{ fontSize: 46, opacity: ease(f, at(scene, 1, 0.4), 10) }}>Then the next one, case by case</div>
          <div style={{ fontSize: 46, opacity: ease(f, at(scene, 1, 0.7), 10) }}>Count each set once</div>
        </div>
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'bound-a': BoundA,
  'a2-bound': A2Bound,
  b3: B3,
  b456: B456,
  'a3-a4': A3A4,
  total: Total,
  trick: Trick,
  'trick-pairs': TrickPairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-21-four-slices-one-pizza-thumb`): the true-size 1/2, 1/3, 1/7, 1/42 pizza and the equation. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="n" style={{ color: C.red }}>13?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
      <Pizza
        cx={330} cy={315} r={155} ls={52} lo={64}
        slices={[
          { v: 1 / 2, col: SL[0], tex: T`\dfrac{1}{?}` },
          { v: 1 / 3, col: SL[1], tex: T`\dfrac{1}{?}` },
          { v: 1 / 7, col: SL[2], tex: T`\dfrac{1}{?}`, out: true },
          { v: 1 / 42, col: SL[3], tex: T`\dfrac{1}{?}` },
        ]}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 505, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={T`\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=1`} size={52} />
      </div>
    </div>
  </ThumbFrame>
);
