import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-three-speeds-average-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN_D = '#0f7a37';
const COL = [C.blue, C.violet, C.amber]; // slowest a, middle b, fastest c
const NEVER = 1e9;
const X0 = 260;
const PW = 1400 / 3;
const CHOICES = ['4', '6', '9', '10', '22'];

// ---------- helpers ----------

const bump = (f: number, s: number, d = 16) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; h?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, h,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...(h ? { height: h, display: 'flex', alignItems: 'center' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 44, w, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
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

/** Whole group visible from `from` until `to` (fades out). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = NEVER, children }) => {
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

/** Highlighter sweep over a phrase (weight stays fixed so the text never reflows). */
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

/** Red cross over a region (a crossed-out expression). */
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y }}>
      <line x1={8} y1={8} x2={8 + (w - 16) * p} y2={8 + (h - 16) * p} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
      <line x1={w - 8} y1={8} x2={w - 8 - (w - 16) * p} y2={8 + (h - 16) * p} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

// ---------- the road: three equal parts, speed chips above ----------

const Road: React.FC<{
  y: number; chips: string[]; chips2?: string[]; swapAt?: number; from?: number; pulse?: number[]; under?: string; underAt?: number; unit?: boolean;
}> = ({ y, chips, chips2, swapAt = NEVER, from = -100, pulse = [], under, underAt = -100, unit = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12);
  if (o <= 0) return null;
  const list = chips2 && f >= swapAt ? chips2 : chips;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(3).map((i) => {
        const cx = X0 + PW * i + PW / 2;
        const sc = 1 + 0.2 * bump(f, pulse[i] ?? -999);
        const txt = list[i];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: X0 + PW * i, top: y, width: PW, height: 56, background: COL[i], opacity: 0.9, borderRadius: i === 0 ? '28px 0 0 28px' : i === 2 ? '0 28px 28px 0' : 0, borderRight: i < 2 ? '6px solid #fff' : undefined, boxSizing: 'border-box' }} />
            {i > 0 && <div style={{ position: 'absolute', left: X0 + PW * i - 3, top: y - 24, width: 6, height: 24, background: C.ink, borderRadius: 3 }} />}
            <div style={{ position: 'absolute', left: cx, top: y - 96, transform: `translateX(-50%) scale(${sc})`, background: C.card, border: `5px solid ${COL[i]}`, borderRadius: 22, padding: '2px 22px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              {txt}
              {unit && /^\d/.test(txt) && <span style={{ fontSize: 32, color: C.muted, marginLeft: 8 }}>km/h</span>}
            </div>
            {under && (
              <div style={{ position: 'absolute', left: cx, top: y + 64, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, opacity: ease(f, underAt, 10), whiteSpace: 'nowrap' }}>{under}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the clock bar (x 260 +, `ppm` pixels per minute) ----------

const Clock: React.FC<{ y: number; ppm: number; max: number; from?: number; labels: number[]; h?: number; flagAt?: number }> = ({ y, ppm, max, from = -100, labels, h = 80, flagAt }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 26);
  if (p <= 0) return null;
  const full = max * ppm;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: X0, top: y, width: full * p, height: h, background: '#fff', border: `4px solid ${C.line}`, boxSizing: 'border-box', borderRadius: 14, overflow: 'hidden' }}>
        {range(max + 1).map((m) => m > 0 && m < max && <div key={m} style={{ position: 'absolute', left: m * ppm - 2, bottom: 0, width: 3, height: m % 5 === 0 ? 24 : 12, background: C.line }} />)}
      </div>
      {labels.map((m) => (
        <div key={m} style={{ position: 'absolute', left: X0 + m * ppm, top: y + h + 6, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, opacity: p >= m / max ? 1 : 0 }}>{m}</div>
      ))}
      {flagAt !== undefined && flagAt >= 0 && (
        <div style={{ position: 'absolute', left: X0 + flagAt * ppm - 3, top: y - 30, width: 6, height: h + 60, background: C.red, opacity: 0.9, borderRadius: 3 }} />
      )}
    </div>
  );
};

/** A block of time on the clock bar: starts at minute `x`, `w` minutes long. */
const Blk: React.FC<{ y: number; ppm: number; x: number; w: number; color: string; start: number; label?: React.ReactNode; h?: number; dashed?: boolean; out?: number; opacity?: number }> = ({
  y, ppm, x, w, color, start, label, h = 80, dashed, out, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (p <= 0 || w <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: X0 + x * ppm, top: y, width: w * ppm, height: h, boxSizing: 'border-box', borderRadius: 12, background: dashed ? 'transparent' : color, border: dashed ? `5px dashed ${color}` : '4px solid #fff', opacity: p * opacity, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, overflow: 'hidden' }}>
      {label}
    </div>
  );
};

const lerp = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * ease(f, a, b - a);

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: number[] }> = ({ x, y, w, size, start, marks = [] }) => {
  const f = useCurrentFrame();
  const m = (i: number) => marks[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Mia bikes a route made of <Hl on={m(0)}>three parts of equal length</Hl>. Each part has a constant <Hl on={m(1)}>whole number</Hl> speed.{' '}
      <Hl on={m(2)}>All three are different</Hl>, and <Hl on={m(3)}>none is more than 30 km/h</Hl>. Her average speed for the whole route is <Hl on={m(4)}>exactly 12 km/h</Hl>.{' '}
      <Hl on={m(5)}>How many different sets of three speeds</Hl> are possible?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: (i: number) => number; gap?: number; hi?: number; hiAt?: number }> = ({ x, y, size, start, gap = 22, hi, hiAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? 'rgba(33,196,93,0.18)' : C.card, border: `3px solid ${on ? C.green : C.line}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: number[] }> = ({ x, y, w, size, start, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${C.violet}`, ...fadeUp(f, start) }}>
      Same route, new numbers: the average speed is exactly <Hl on={marks[0] ?? NEVER} color="rgba(245,159,10,0.3)">6 km/h</Hl>, and no speed is more than <Hl on={marks[1] ?? NEVER} color="rgba(245,159,10,0.3)">15 km/h</Hl>.
      Still three equal parts and three different whole number speeds. How many sets are possible?
    </div>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b1 = f >= at(scene, 0, 0.7);
  const b2 = f >= at(scene, 0, 0.86);
  return (
    <>
      <Road y={400} chips={['10', '12', '14']} pulse={[at(scene, 0, 0.3), at(scene, 0, 0.42), at(scene, 0, 0.54)]} />
      <Box x={330} y={590} w={560} h={140} start={-100} border={b1 ? C.violet : C.line}>
        <span style={{ fontSize: 62 }}>exactly 12?</span>
      </Box>
      <Box x={1030} y={590} w={560} h={140} start={-100} border={b2 ? C.violet : C.line}>
        <span style={{ fontSize: 62 }}>less than 12?</span>
      </Box>
      <Tag x={960 - 40} y={560} start={at(scene, 1, 0)} size={150} color={C.violet} w={80}>?</Tag>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <Road y={235} chips={['?', '?', '?']} unit={false} />
    <QuestionCard x={100} y={330} w={1720} size={46} start={-100} marks={[at(scene, 0, 0.45), at(scene, 1, 0.25), at(scene, 1, 0.45), at(scene, 1, 0.7), at(scene, 2, 0.55), at(scene, 3, 0.2)]} />
    <ChoiceRow x={110} y={700} size={56} start={(i) => at(scene, 4, 0.1 + i * 0.16)} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={60} y={140} w={1330} size={38} start={-100} />
    <ChoiceRow x={60} y={580} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 1, 0.15);
  const t1 = at(scene, 1, 0.55);
  const order = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const sh = f < t0 ? 0 : f < t1 ? 1 : 2;
  const chipX = (i: number) => 480 + order[sh].indexOf(i) * 240;
  const labs = ['a', 'b', 'c'];
  return (
    <>
      <Eq x={170} y={150} start={at(scene, 0, 0.1)} size={66} tex={T`\text{average speed}=\dfrac{\text{total distance}}{\text{total time}}`} />
      <Eq x={420} y={400} start={at(scene, 0, 0.6)} size={72} tex={T`\dfrac{a+b+c}{3}`} />
      <Cross x={415} y={385} w={365} h={210} start={at(scene, 0, 0.75)} />
      <Tag x={810} y={440} start={at(scene, 0, 0.8)} size={52} color={C.red}>not this one</Tag>
      {labs.map((l, i) => (
        <div key={l} style={{ position: 'absolute', left: chipX(i), top: 640, width: 190, height: 110, borderRadius: 24, background: COL[i], color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0), 10), transition: 'none' }}>{l}</div>
      ))}
      <Tag x={1250} y={660} start={at(scene, 1, 0.65)} size={56} color={GREEN_D}>same set</Tag>
    </>
  );
};

// ---------- Scene: sol1-minutes ----------

const Sol1Minutes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ppm = 87.5;
  const BY = 655;
  const BH = 130;
  const over = ease(f, at(scene, 5, 0.1), 10);
  return (
    <>
      <Road y={220} chips={['?', '?', '?']} chips2={['10', '12', '14']} swapAt={at(scene, 4, 0)} unit={false} under="1 km" underAt={at(scene, 1, 0.3)} />
      <Eq x={420} y={365} start={at(scene, 0, 0.1)} size={64} tex={T`\dfrac{\text{distance}\times2}{\text{time}\times2}`} out={at(scene, 0, 0.6)} />
      <Eq x={420} y={365} start={at(scene, 0, 0.6)} size={64} tex={T`\dfrac{\text{distance}\,\cancel{\times2}}{\text{time}\,\cancel{\times2}}`} out={at(scene, 2, 0)} />
      <Eq x={260} y={365} start={at(scene, 2, 0.12)} size={60} tex={T`3\text{ km}\div12\text{ km/h}=\dfrac14\text{ h}=15\text{ min}`} out={at(scene, 3, 0)} />
      <Eq x={260} y={510} start={at(scene, 3, 0.1)} size={56} tex={T`\dfrac{60}{10}=6\text{ min}`} out={at(scene, 4, 0)} />
      <Eq x={260} y={365} start={at(scene, 3, 0.55)} size={56} tex={T`v\text{ km/h}\;\Rightarrow\;\dfrac{60}{v}\text{ min}`} out={at(scene, 4, 0)} />
      <Eq x={260} y={365} start={at(scene, 4, 0.3)} size={56} tex={T`\dfrac{60}{10}=6,\;\dfrac{60}{12}=5,\;\dfrac{60}{14}=4\dfrac27`} />
      <Eq x={260} y={515} start={at(scene, 5, 0.12)} size={52} color={C.red} tex={T`6+5+4\dfrac27=15\dfrac27>15`} />
      <Check x={1330} y={385} start={at(scene, 5, 0.7)}>Average under 12</Check>
      <Clock y={BY} ppm={ppm} max={15} from={at(scene, 2, 0.45)} labels={[0, 5, 10, 15]} h={BH} />
      <Win from={at(scene, 4, 0.05)}>
        <div style={{ position: 'absolute', left: X0 + 15 * ppm, top: BY, width: ppm, height: BH, border: `4px dashed ${C.line}`, boxSizing: 'border-box', borderRadius: 10 }} />
      </Win>
      <Blk y={BY} ppm={ppm} x={0} w={6} h={BH} color={COL[0]} start={at(scene, 4, 0.3)} label={<Tex tex="6" size={52} color="#fff" />} />
      <Blk y={BY} ppm={ppm} x={6} w={5} h={BH} color={COL[1]} start={at(scene, 4, 0.52)} label={<Tex tex="5" size={52} color="#fff" />} />
      <Blk y={BY} ppm={ppm} x={11} w={30 / 7} h={BH} color={COL[2]} start={at(scene, 4, 0.74)} label={<Tex tex={T`4\,2/7`} size={48} color="#fff" />} />
      {over > 0 && (
        <>
          <div style={{ position: 'absolute', left: X0 + 15 * ppm, top: BY, width: (2 / 7) * ppm, height: BH, background: C.red, opacity: 0.55 + 0.45 * bump(f, at(scene, 5, 0.1), 20), borderRadius: '0 10px 10px 0' }} />
          <div style={{ position: 'absolute', left: X0 + 15 * ppm - 3, top: BY - 34, width: 6, height: BH + 70, background: C.red, borderRadius: 3, opacity: over }} />
          <Tag x={X0 + 15 * ppm - 90} y={BY - 90} start={at(scene, 5, 0.1)} size={50} color={C.red}>over 15!</Tag>
        </>
      )}
    </>
  );
};

// ---------- Scene: sol1-bounds ----------

const Sol1Bounds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ppm = 1400 / 15;
  const BY = 700;
  // unknown blocks (not real sizes): 6.2 / 5 / 3.8, then the tail pair 2.2 + 2.4 at line 3
  const t3 = at(scene, 3, 0.1);
  const w2 = lerp(f, t3, t3 + 25, 5, 2.2);
  const w3 = lerp(f, t3, t3 + 25, 3.8, 2.4);
  const w1 = 15 - w2 - w3;
  const out4 = at(scene, 4, 0);
  const q = <Tex tex="?" size={52} color="#fff" />;
  return (
    <>
      <Eq x={260} y={125} start={at(scene, 0, 0.1)} size={54} tex={T`\textcolor{#3c83f6}{\dfrac{60}{a}}+\textcolor{#7b61ff}{\dfrac{60}{b}}+\textcolor{#f59f0a}{\dfrac{60}{c}}=15\qquad a<b<c`} out={out4} />
      <Eq x={260} y={276} start={at(scene, 1, 0.45)} size={46} tex={T`\dfrac{60}{a}>5\;\Rightarrow\;a<12`} out={out4} />
      <Eq x={1050} y={276} start={at(scene, 2, 0.35)} size={46} tex={T`\dfrac{60}{30}=2\text{ min}\;\Rightarrow\;\text{each part}\ge2`} out={out4} />
      <Eq x={260} y={430} start={at(scene, 3, 0.45)} size={46} tex={T`\dfrac{60}{b}+\dfrac{60}{c}>4\;\Rightarrow\;\dfrac{60}{a}<11`} out={out4} />
      <Clock y={BY} ppm={ppm} max={15} from={at(scene, 0, 0.1)} labels={[0, 5, 10, 15]} h={70} />
      <Blk y={BY} ppm={ppm} x={0} w={w1} h={70} color={COL[0]} start={at(scene, 0, 0.35)} label={f >= t3 + 20 ? <Tex tex="<11" size={52} color="#fff" /> : q} />
      <Blk y={BY} ppm={ppm} x={w1} w={w2} h={70} color={COL[1]} start={at(scene, 0, 0.5)} label={q} />
      <Blk y={BY} ppm={ppm} x={w1 + w2} w={w3} h={70} color={COL[2]} start={at(scene, 0, 0.65)} label={q} />
      <Tag x={1300} y={BY - 190} start={at(scene, 0, 0.7)} size={42} color={C.muted}>NOT the real sizes</Tag>
      <Win from={at(scene, 1, 0.1)} to={at(scene, 3, 0)}>
        {[5, 10].map((m) => <div key={m} style={{ position: 'absolute', left: X0 + m * ppm - 2, top: BY - 36, width: 4, height: 142, background: C.ink, opacity: 0.5 }} />)}
      </Win>
      <Win from={at(scene, 3, 0.2)} to={out4}>
        <Tag x={X0 + w1 * ppm + 90} y={BY - 76} start={at(scene, 3, 0.25)} size={46} color={C.red}>{'> 4 min'}</Tag>
      </Win>
      <Win from={out4}>
        <Eq x={260} y={150} start={at(scene, 4, 0.05)} size={56} color={C.red} tex={T`\dfrac{60}{5}=12\text{ min: too long}`} />
        {range(12).map((i) => {
          const n = i + 1;
          const lit = n >= 6 && n <= 11;
          return (
            <div key={n} style={{ position: 'absolute', left: 260 + i * 116, top: 340, width: 100, height: 100, borderRadius: 20, background: lit ? COL[0] : '#eceef3', color: lit ? '#fff' : '#b5bac6', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 4, 0.25 + 0.04 * i), 8), border: n === 5 || n === 12 ? `4px dashed ${C.red}` : undefined, boxSizing: 'border-box', transform: lit ? `scale(${1 + 0.1 * bump(f, at(scene, 4, 0.55), 24)})` : undefined }}>
              {n}
            </div>
          );
        })}
        <Tag x={260} y={470} start={at(scene, 4, 0.7)} size={54} color={COL[0]}>{'a = 6, 7, 8, 9, 10, 11'}</Tag>
      </Win>
    </>
  );
};

// ---------- Scene: sol1-six ----------

const Sol1Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ppm = 1400 / 15;
  const BY = 650;
  const BH = 120;
  const t4 = at(scene, 4, 0.08);
  const vw = lerp(f, t4, t4 + 24, 3, 20 / 7);
  const aw = 5 - vw;
  const chipX = (i: number) => 260 + i * 150;
  const failAt = at(scene, 4, 0.7);
  return (
    <>
      <Eq x={260} y={125} start={at(scene, 0, 0.15)} size={50} tex={T`\dfrac{60}{6}=10\;\Rightarrow\;15-10=5\text{ min left}`} />
      <Eq x={260} y={262} start={at(scene, 2, 0.35)} size={50} tex={T`2\dfrac12<\dfrac{60}{b}\le3\;\Rightarrow\;20\le b<24`} out={at(scene, 3, 0)} />
      <Eq x={260} y={262} start={at(scene, 3, 0.1)} size={50} tex={T`\dfrac{60}{20}=3,\;\;\dfrac{60}{2}=30`} out={at(scene, 4, 0)} />
      <Eq x={260} y={262} start={at(scene, 4, 0.1)} size={50} tex={T`\dfrac{60}{21}=\dfrac{20}{7},\;\dfrac{15}{7}\text{ left}\;\Rightarrow\;c=28`} />
      {[20, 21, 22, 23].map((b, i) => (
        <Box key={b} x={chipX(i)} y={420} w={130} h={80} start={at(scene, 2, 0.6 + i * 0.1)} border={b === 20 && f >= at(scene, 3, 0.2) ? C.green : b === 21 && f >= at(scene, 4, 0.3) ? C.green : b >= 22 && f >= failAt ? C.red : COL[1]}>
          <span style={{ fontSize: 54, color: b >= 22 && f >= failAt ? C.muted : C.ink }}>{b}</span>
        </Box>
      ))}
      <Eq x={260} y={510} start={at(scene, 4, 0.62)} size={50} color={C.red} tex={T`22\to26\dfrac25,\;\;23\to25\dfrac1{11}`} />
      <Mk kind="no" x={chipX(2) + 118} y={425} start={at(scene, 4, 0.72)} size={44} />
      <Mk kind="no" x={chipX(3) + 118} y={425} start={at(scene, 4, 0.82)} size={44} />
      <Box x={1430} y={130} w={420} h={96} start={at(scene, 3, 0.8)} border={C.green}>
        <Tex tex="(6,20,30)" size={52} />
      </Box>
      <Box x={1430} y={250} w={420} h={96} start={at(scene, 4, 0.45)} border={C.green}>
        <Tex tex="(6,21,28)" size={52} />
      </Box>
      <Clock y={BY} ppm={ppm} max={15} labels={[0, 5, 10, 15]} h={BH} />
      <Blk y={BY} ppm={ppm} x={0} w={10} h={BH} color={COL[0]} start={at(scene, 0, 0.3)} label={<Tex tex="10" size={52} color="#fff" />} />
      <Win from={at(scene, 0, 0.5)} to={at(scene, 1, 0.1)}>
        <Tag x={X0 + 10 * ppm + 20} y={BY - 62} start={at(scene, 0, 0.6)} size={46} color={C.muted}>5 left</Tag>
      </Win>
      <Win from={at(scene, 1, 0.1)} to={at(scene, 3, 0.1)}>
        <div style={{ position: 'absolute', left: X0 + 12.5 * ppm - 2, top: BY - 24, width: 4, height: BH + 48, background: C.ink, opacity: 0.55 }} />
        <Tag x={X0 + 10.1 * ppm} y={BY - 76} start={at(scene, 1, 0.12)} size={42} color={C.ink}>{'cut at 2½'}</Tag>
        <Tag x={X0 + 12.75 * ppm} y={BY - 76} start={at(scene, 1, 0.3)} size={42} color={C.red}>{'leave ≥ 2'}</Tag>
      </Win>
      <Blk y={BY} ppm={ppm} x={10} w={vw} h={BH} color={COL[1]} start={at(scene, 3, 0.2)} label={<Tex tex={f < t4 ? '3' : T`20/7`} size={48} color="#fff" />} />
      <Blk y={BY} ppm={ppm} x={10 + vw} w={aw} h={BH} color={COL[2]} start={at(scene, 3, 0.4)} label={<Tex tex={f < t4 ? '2' : T`15/7`} size={48} color="#fff" />} />
    </>
  );
};

// ---------- Scene: sol1-rest ----------

type RestRow = { a: number; left: string; tests: [number, string, boolean?][]; set?: string };
const REST: RestRow[] = [
  { a: 7, left: T`6\,3/7`, set: '(7,14,28)', tests: [[14, '28', true], [15, T`24\tfrac{12}{17}`], [16, T`22\tfrac25`], [17, T`20\tfrac{16}{23}`], [18, T`19\tfrac5{13}`]] },
  { a: 8, left: T`7\,1/2`, set: '(8,12,24)', tests: [[11, T`29\tfrac13`], [12, '24', true], [13, T`20\tfrac45`], [14, T`18\tfrac23`], [15, T`17\tfrac17`]] },
  { a: 9, left: T`8\,1/3`, set: '(9,12,18)', tests: [[10, T`25\tfrac57`], [11, T`20\tfrac{16}{19}`], [12, '18', true], [13, T`16\tfrac4{29}`], [14, T`14\tfrac{14}{17}`]] },
  { a: 10, left: '9', set: '(10,12,15)', tests: [[11, T`16\tfrac{12}{13}`], [12, '15', true], [13, T`13\tfrac{13}{19}`]] },
  { a: 11, left: T`9\,6/11`, tests: [[12, T`13\tfrac15`]] },
];
const WIN = [
  T`3\,3/14<60/b\le4\,3/7`,
  T`3\,3/4<60/b\le5\,1/2`,
  T`4\,1/6<60/b\le6\,1/3`,
  T`4\,1/2<60/b,\;b>10`,
  T`4\,8/11<60/b,\;b>11`,
];
const SIX = ['(6,20,30)', '(6,21,28)', '(7,14,28)', '(8,12,24)', '(9,12,18)', '(10,12,15)'];

const Sol1Rest: SceneComponent = ({ scene }) => {
  const rowY = (i: number) => 222 + i * 118;
  return (
    <>
      <Win to={at(scene, 5, 0)}>
        <Tag x={260} y={112} start={-100} size={36} w={700} color={C.muted}>{"b: more than half of what's left, but leave at least 2"}</Tag>
        {WIN.map((w, i) => (
          <Win key={i} from={i === 0 ? -100 : at(scene, i, 0.05)} to={i < 4 ? at(scene, i + 1, 0.05) : NEVER}>
            <Eq x={1000} y={105} start={i === 0 ? at(scene, 0, 0.55) : at(scene, i, 0.1)} size={44} tex={w} />
          </Win>
        ))}
        {REST.map((r, i) => (
          <div key={r.a}>
            <Box x={260} y={rowY(i)} w={175} h={100} start={at(scene, i, 0.05)} border={COL[0]}>
              <span style={{ fontSize: 52 }}>a = {r.a}</span>
            </Box>
            <Eq x={445} y={rowY(i)} h={100} start={at(scene, i, 0.12)} size={44} tex={r.left} />
            {r.tests.map(([b, c, ok], j) => {
              const st = at(scene, i, 0.3 + j * 0.1);
              return (
                <Box key={b} x={640 + j * 150} y={rowY(i)} w={140} h={100} start={st} bg={ok ? 'rgba(33,196,93,0.16)' : C.card} border={ok ? C.green : C.line} radius={18}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, lineHeight: 1, whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: 48, fontWeight: 900, color: COL[1] }}>{b}</span>
                    <span style={{ fontSize: ok ? 44 : 48, fontWeight: 900, color: ok ? GREEN_D : C.red }}>{ok ? c : '✗'}</span>
                  </div>
                </Box>
              );
            })}
            {r.set && (
              <Box x={1450} y={rowY(i)} w={400} h={96} start={at(scene, i, 0.3 + r.tests.findIndex((t) => t[2]) * 0.1 + 0.2)} border={C.green}>
                <Tex tex={r.set} size={50} />
              </Box>
            )}
          </div>
        ))}
              </Win>
      <Win from={at(scene, 5, 0.05)}>
        {SIX.slice(0, 2).map((s, i) => (
          <Box key={s} x={260 + i * 390} y={150} w={360} h={96} start={at(scene, 5, 0.1 + i * 0.05)} border={COL[0]}>
            <Tex tex={s} size={50} />
          </Box>
        ))}
        <Tag x={1060} y={165} start={at(scene, 5, 0.18)} size={48} color={COL[0]}>2 with a = 6</Tag>
        {SIX.slice(2).map((s, i) => (
          <Box key={s} x={260 + i * 390} y={300} w={360} h={96} start={at(scene, 5, 0.25 + i * 0.06)} border={C.violet}>
            <Tex tex={s} size={50} />
          </Box>
        ))}
        <Tag x={260} y={415} start={at(scene, 5, 0.32)} size={48} color={C.violet}>4 more</Tag>
        <Eq x={260} y={520} start={at(scene, 5, 0.45)} size={84} color={GREEN_D} tex="2+4" />
        <Eq x={560} y={520} start={at(scene, 5, 0.95)} size={84} color={GREEN_D} tex="=6" />
        <Box x={880} y={520} w={230} h={100} start={at(scene, 5, 0.95)} border={C.green} bg="rgba(33,196,93,0.18)">
          <span style={{ fontSize: 56 }}><span style={{ color: C.muted, fontSize: 40, marginRight: 10 }}>B</span>6</span>
        </Box>
        <Answer x={1560} y={610} value="6" start={at(scene, 5, 1)} chime={CHIME} />
      </Win>
    </>
  );
};

// ---------- Scene: sol2-primes ----------

const Tile: React.FC<{ x: number; y: number; w: number; h: number; n: number; size?: number; gray?: number; cross?: boolean; ring?: number }> = ({ x, y, w, h, n, size = 52, gray = NEVER, cross, ring = NEVER }) => {
  const f = useCurrentFrame();
  const g = f >= gray;
  const r = f >= ring && !g;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: g ? '#eceef3' : C.card, border: `4px solid ${r ? C.red : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: g ? '#b5bac6' : C.ink, boxShadow: g ? undefined : '0 3px 10px rgba(30,40,80,0.06)' }}>
      {n}
      {g && cross && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -4, top: -4 }}>
          <line x1={14} y1={h - 18} x2={w - 14} y2={18} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={ease(f, gray, 8)} />
        </svg>
      )}
    </div>
  );
};

const Sol2Primes: SceneComponent = ({ scene }) => {
  const crossOrder = [13, 26, 17, 19, 23, 29, 16, 25, 27];
  const grayAt = (n: number): { g: number; cross: boolean } => {
    if (n <= 4) return { g: at(scene, 0, 0.5) + n * 5, cross: false };
    if (n === 11 || n === 22) return { g: at(scene, 2, 0.5 + (n === 22 ? 0.12 : 0)), cross: true };
    const k = crossOrder.indexOf(n);
    if (k >= 0) return { g: at(scene, 3, 0.06 + k * 0.09), cross: true };
    return { g: NEVER, cross: false };
  };
  return (
    <>
      <Eq x={260} y={122} start={at(scene, 0, 0.1)} size={48} tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac14\text{ (in hours)}`} />
      {range(30).map((i) => {
        const n = i + 1;
        const { g, cross } = grayAt(n);
        return <Tile key={n} n={n} x={X0 + (i % 10) * 140} y={265 + Math.floor(i / 10) * 106} w={120} h={92} gray={g} cross={cross} ring={n === 11 || n === 22 ? at(scene, 1, 0.3) : NEVER} />;
      })}
      <Eq x={260} y={610} start={at(scene, 0, 0.55)} size={48} tex={T`\text{speed 1 to 4: }\dfrac1v\ge\dfrac14\text{, too big}`} out={at(scene, 1, 0)} />
      <Eq x={260} y={600} start={at(scene, 1, 0.3)} size={58} tex={T`\dfrac1{\textcolor{#ef4343}{\boxed{11}}}+\dfrac1{\textcolor{#ef4343}{\boxed{22}}}=\dfrac3{22}`} out={at(scene, 2, 0.35)} />
      <Eq x={260} y={610} start={at(scene, 2, 0.35)} size={58} tex={T`\dfrac14\text{ has no 11 on the bottom}`} out={at(scene, 3, 0)} />
      <Eq x={260} y={600} start={at(scene, 3, 0.05)} size={50} tex={T`\dfrac1{13}+\dfrac1{26}=\dfrac3{26}`} />
      <Tag x={260} y={745} start={at(scene, 3, 0.62)} size={46} color={C.red}>16, 25, 27: only one speed with that bottom</Tag>
    </>
  );
};

// ---------- Scene: sol2-families ----------

const STRIP = [5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30];

const Sol2Families: SceneComponent = ({ scene }) => {
  const grays: Record<number, number> = {};
  [5, 10, 15, 20, 30].forEach((n) => (grays[n] = at(scene, 1, 0.85)));
  [7, 14, 21, 28].forEach((n) => (grays[n] = at(scene, 2, 0.85)));
  [8, 24].forEach((n) => (grays[n] = at(scene, 3, 0.85)));
  const cells = (tops: string[], denom: number, vs: number[], l: number, step: number, y: number) =>
    vs.map((v, i) => (
      <Eq key={v} x={260 + i * step} y={y} start={at(scene, l, 0.1 + i * 0.1)} size={48} tex={`\\dfrac1{${v}}=\\dfrac{${tops[i]}}{${denom}}`} />
    ));
  const ok = (x: number, y: number, start: number, tex: string) => (
    <>
      <Mk kind="ok" x={x} y={y + 36} start={start + 4} size={48} />
      <Eq x={x + 50} y={y} start={start} size={48} tex={tex} />
    </>
  );
  return (
    <>
      {STRIP.map((n, i) => (
        <Tile key={n} n={n} x={260 + i * 100} y={125} w={90} h={80} size={48} gray={grays[n] ?? NEVER} />
      ))}
      {/* fives */}
      <Win to={at(scene, 2, 0)}>
        {cells(['12', '6', '4', '3', '2'], 60, [5, 10, 15, 20, 30], 0, 290, 235)}
        <Eq x={260} y={375} start={at(scene, 1, 0.02)} size={54} tex={T`\text{target: }\dfrac14=\dfrac{15}{60}`} />
        {ok(260, 515, at(scene, 1, 0.3), T`6+4=10,\;\text{left }\tfrac5{60}=\tfrac1{12}\Rightarrow(10,12,15)`)}
        {ok(260, 590, at(scene, 1, 0.5), T`3+2=5,\;\text{left }\tfrac{10}{60}=\tfrac16\Rightarrow(6,20,30)`)}
        <Eq x={310} y={700} start={at(scene, 1, 0.7)} size={44} color={C.red} tex={T`12+3=15\text{: nothing left}`} />
        <Eq x={1000} y={700} start={at(scene, 1, 0.8)} size={44} color={C.red} tex={T`12+6+2=20\text{: too much}`} />
      </Win>
      {/* sevens */}
      <Win from={at(scene, 2, 0)} to={at(scene, 3, 0)}>
        {cells(['12', '6', '4', '3'], 84, [7, 14, 21, 28], 2, 330, 235)}
        <Eq x={260} y={375} start={at(scene, 2, 0.2)} size={54} tex={T`\text{target: }\dfrac14=\dfrac{21}{84}`} />
        {ok(260, 515, at(scene, 2, 0.4), T`4+3=7,\;\text{left }\tfrac{14}{84}=\tfrac16\Rightarrow(6,21,28)`)}
        {ok(260, 590, at(scene, 2, 0.65), T`12+6+3=21\Rightarrow(7,14,28)`)}
      </Win>
      {/* eight and twenty-four */}
      <Win from={at(scene, 3, 0)} to={at(scene, 4, 0)}>
        <Tag x={260} y={240} start={at(scene, 3, 0.1)} size={50} color={C.ink}>only 8 and 24 have an 8 on the bottom</Tag>
        <Eq x={260} y={330} start={at(scene, 3, 0.35)} size={58} tex={T`\dfrac18+\dfrac1{24}=\dfrac4{24}=\dfrac16`} />
        <Eq x={260} y={490} start={at(scene, 3, 0.65)} size={58} tex={T`\dfrac14-\dfrac16=\dfrac1{12}\Rightarrow(8,12,24)`} />
        <Mk kind="ok" x={1600} y={540} start={at(scene, 3, 0.8)} size={56} />
      </Win>
      {/* nine, twelve, eighteen */}
      <Win from={at(scene, 4, 0)} to={at(scene, 5, 0)}>
        {cells(['6', '4', '3', '2'], 36, [6, 9, 12, 18], 4, 330, 235)}
        <Eq x={260} y={375} start={at(scene, 4, 0.2)} size={54} tex={T`\text{target: }\dfrac14=\dfrac9{36}`} />
        {ok(260, 515, at(scene, 4, 0.38), T`4+3+2=9\Rightarrow(9,12,18)`)}
        <Eq x={260} y={640} start={at(scene, 4, 0.8)} size={80} color={GREEN_D} tex={T`2+2+1+1=6`} />
        <Box x={1130} y={650} w={230} h={100} start={at(scene, 4, 0.9)} border={C.green} bg="rgba(33,196,93,0.18)">
          <span style={{ fontSize: 56 }}><span style={{ color: C.muted, fontSize: 40, marginRight: 10 }}>B</span>6</span>
        </Box>
        <Answer x={1620} y={640} value="6" start={at(scene, 4, 1)} chime={CHIME} />
      </Win>
      {/* tip */}
      <Win from={at(scene, 5, 0)}>
        <Box x={260} y={290} w={1400} h={300} start={at(scene, 5, 0.15)} border={C.violet} radius={32}>
          <div style={{ textAlign: 'center', padding: '0 30px', lineHeight: 1.3 }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>Bottoms with a limit</div>
            <div style={{ fontSize: 56, fontWeight: 800, marginTop: 14 }}>few partners for each prime</div>
          </div>
        </Box>
      </Win>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const Lab: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span style={{ fontSize: 56, color: C.red, width: 200, flexShrink: 0, fontWeight: 900 }}>{children}</span>
  );
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 28, width: '100%', padding: '0 36px', boxSizing: 'border-box' };
  const chip = (n: string, lit: boolean) => (
    <div key={n + lit} style={{ width: 96, height: 76, borderRadius: 16, background: lit ? COL[0] : '#eceef3', color: lit ? '#fff' : '#b5bac6', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: lit ? undefined : `4px dashed ${C.line}`, boxSizing: 'border-box' }}>{n}</div>
  );
  return (
    <>
      <Box x={110} y={130} w={1700} h={120} start={at(scene, 0, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>E: 22</Lab>
          <Tex tex="(5,21,420)" size={54} />
          <span style={{ fontSize: 46 }}>no limit: 420 km/h counts too</span>
        </div>
      </Box>
      <Box x={110} y={262} w={1700} h={250} start={at(scene, 1, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={{ ...row, alignItems: 'flex-start', paddingTop: 22, flexDirection: 'row' }}>
          <Lab>C: 9</Lab>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              <Tex tex="6+3=9" size={50} />
              <Tex tex="(6,24,24)\;\;(8,16,16)\;\;(10,10,20)" size={46} />
            </div>
            <div style={{ opacity: ease(useCurrentFrame(), at(scene, 1, 0.6), 10) }}>
              <Tex tex={T`\dfrac18+\dfrac1{16}+\dfrac1{16}=\dfrac14`} size={46} color={C.red} />
            </div>
          </div>
        </div>
      </Box>
      <Box x={110} y={528} w={1700} h={120} start={at(scene, 2, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>D: 10</Lab>
          <Tex tex="9+1=10" size={52} />
          <Tex tex="(12,12,12)" size={52} color={C.red} />
          <span style={{ fontSize: 46 }}>speeds must all differ</span>
        </div>
      </Box>
      <Box x={110} y={664} w={1700} h={140} start={at(scene, 3, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>A: 4</Lab>
          <div style={{ display: 'flex', gap: 14 }}>{['6', '6', '7', '8'].map((n) => chip(n, true))}{['9', '10'].map((n) => chip(n, false))}</div>
          <span style={{ fontSize: 40, whiteSpace: 'nowrap' }}>stopped after 8: 9, 10 never tested</span>
        </div>
      </Box>
    </>
  );
};

// ---------- Scenes: variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Road y={235} chips={['?', '?', '?']} unit={false} />
    <VariantCard x={100} y={330} w={1720} size={48} start={at(scene, 0, 0)} marks={[at(scene, 0, 0.55), at(scene, 0, 0.85)]} />
    <Tag x={260} y={650} start={at(scene, 1, 0.55)} size={80} color={C.violet}>How many sets?</Tag>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={60} y={150} w={1330} size={40} start={-100} marks={[-100, -100]} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene }) => {
  const ppm = 1400 / 30;
  const BY = 130;
  const rowY = [400, 530, 660];
  const testCell = (x: number, y: number, tex: string, ok: boolean, st: number, key: string) => (
    <div key={key}>
      <Eq x={x} y={y} h={110} start={st} size={46} tex={tex} color={ok ? GREEN_D : C.red} />
      <Mk kind={ok ? 'ok' : 'no'} x={x - 34} y={y + 55} start={st + 6} size={44} />
    </div>
  );
  return (
    <>
      <Win to={at(scene, 2, 0)}>
        <Clock y={BY} ppm={ppm} max={30} from={at(scene, 0, 0.3)} labels={[0, 10, 20, 30]} h={60} />
      </Win>
      <Win from={at(scene, 1, 0.2)} to={at(scene, 2, 0)}>
        {[10, 22].map((m) => <div key={m} style={{ position: 'absolute', left: X0 + m * ppm - 2, top: BY - 24, width: 4, height: 110, background: C.red, opacity: 0.7 }} />)}
      </Win>
      <Win to={at(scene, 2, 0)}>
        <Eq x={260} y={265} start={at(scene, 0, 0.1)} size={54} tex={T`3\text{ km}\div6\text{ km/h}=30\text{ min}`} />
        <Eq x={1300} y={265} start={at(scene, 0, 0.6)} size={54} tex={T`\dfrac{60}{15}=4\text{ min}`} />
      </Win>
      <Eq x={260} y={365} start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} size={50} tex={T`10<\dfrac{60}{a}<30-8=22\;\Rightarrow\;a=3,4,5`} />
      {/* a = 3 */}
      <Eq x={260} y={rowY[0]} h={110} start={at(scene, 2, 0.08)} size={44} tex={T`a=3:\;\text{left }10,\;5<\dfrac{60}{b}\le6`} />
      {testCell(1040, rowY[0], T`10\to15`, true, at(scene, 2, 0.45), 'a3')}
      {testCell(1380, rowY[0], T`11\to13\dfrac15`, false, at(scene, 2, 0.7), 'a3b')}
      {/* a = 4 */}
      <Eq x={260} y={rowY[1]} h={110} start={at(scene, 3, 0.08)} size={44} tex={T`a=4:\;\text{left }15,\;7\dfrac12<\dfrac{60}{b}\le11`} />
      {testCell(1040, rowY[1], T`6\to12`, true, at(scene, 3, 0.45), 'a4')}
      {testCell(1380, rowY[1], T`7\to9\dfrac13`, false, at(scene, 3, 0.7), 'a4b')}
      {/* a = 5 */}
      <Eq x={260} y={rowY[2]} h={110} start={at(scene, 4, 0.08)} size={44} tex={T`a=5:\;9<\tfrac{60}b,\;b>5\Rightarrow b=6`} />
      {testCell(1040, rowY[2], T`6\to7\dfrac12`, false, at(scene, 4, 0.35), 'a5')}
      <Eq x={1300} y={rowY[2]} h={110} start={at(scene, 4, 0.6)} size={46} color={GREEN_D} tex={T`(3,10,15),\;(4,6,12)`} />
      <Answer x={1730} y={290} value="2" start={at(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ppm = 1400 / 15;
  const tj = at(scene, 0, 0.35);
  const gap = 1 - ease(f, tj, 24);
  const ws = [6.2, 5, 3.8];
  const xs = [0, 6.2, 11.2];
  const labs = [T`\dfrac{60}{a}`, T`\dfrac{60}{b}`, T`\dfrac{60}{c}`];
  return (
    <>
      <Win to={at(scene, 1, 0)}>
        {range(3).map((i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: X0 + xs[i] * ppm + (i - 1) * 40 * gap + (ws[i] * ppm) / 2, top: 150 + 190 * (1 - gap) * 0 + 0, transform: 'translateX(-50%)', background: COL[i], color: '#fff', borderRadius: 22, width: 130, height: 90, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 0, 0.05 + i * 0.07), 10) }}>{'abc'[i]}</div>
            <div style={{ position: 'absolute', left: X0 + xs[i] * ppm + (i - 1) * 40 * gap, top: 290, width: ws[i] * ppm, height: 140, boxSizing: 'border-box', borderRadius: 12, background: COL[i], border: '4px solid #fff', opacity: ease(f, at(scene, 0, 0.2 + i * 0.07), 12), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900 }}>
              <Tex tex={labs[i]} size={50} color="#fff" />
            </div>
          </div>
        ))}
        <Tag x={260} y={500} start={at(scene, 0, 0.55)} size={58} color={GREEN_D}>add the times: 15 minutes</Tag>
        <Eq x={1140} y={500} start={at(scene, 0, 0.6)} size={66} tex={T`\dfrac{a+b+c}{3}`} />
        <Cross x={1125} y={485} w={265} h={195} start={at(scene, 0, 0.75)} />
      </Win>
      <Win from={at(scene, 1, 0)} to={at(scene, 2, 0)}>
        {range(8).map((i) => {
          const n = i + 5;
          const lit = n >= 6 && n <= 11;
          return (
            <div key={n} style={{ position: 'absolute', left: 330 + i * 170, top: 260, width: 140, height: 120, borderRadius: 24, background: lit ? COL[0] : '#eceef3', color: lit ? '#fff' : '#b5bac6', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0.05 + 0.03 * i), 8) }}>{n}</div>
          );
        })}
        <Tag x={470} y={400} start={at(scene, 1, 0.45)} size={52} color={COL[0]}>{'< 11 min'}</Tag>
        <Tag x={1330} y={400} start={at(scene, 1, 0.6)} size={52} color={COL[0]}>{'> 5 min'}</Tag>
        <Tag x={330} y={540} start={at(scene, 1, 0.75)} size={56} color={C.ink}>the slowest speed is boxed in</Tag>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-minutes': Sol1Minutes,
  'sol1-bounds': Sol1Bounds,
  'sol1-six': Sol1Six,
  'sol1-rest': Sol1Rest,
  'sol2-primes': Sol2Primes,
  'sol2-families': Sol2Families,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- Thumb: two equal roads, 10 | 12 | 14 against 12 | 12 | 12, neither bike ahead. No answer. ----------

const Bike: React.FC<{ size?: number }> = ({ size = 80 }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 150 100">
    <g fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={28} cy={68} r={24} />
      <circle cx={122} cy={68} r={24} />
      <path d="M28 68 L62 68 L84 34 L112 34 M62 68 L48 34 L84 34 M112 34 L122 68 M40 30 L56 30" />
    </g>
  </svg>
);

const ThumbRoad: React.FC<{ y: number; chips: string[] }> = ({ y, chips }) => (
  <>
    <div style={{ position: 'absolute', left: 30, top: y - 215 }}><Bike size={70} /></div>
    {chips.map((c, i) => (
      <div key={i} style={{ position: 'absolute', left: 30 + i * 200, top: y - 112, width: 200, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.card, border: `5px solid ${COL[i]}`, borderRadius: 22, padding: '0 20px', fontSize: 80, fontWeight: 900, lineHeight: 1.2 }}>{c}</div>
      </div>
    ))}
    {chips.map((c, i) => (
      <div key={'p' + i} style={{ position: 'absolute', left: 30 + i * 200, top: y, width: 200, height: 52, background: COL[i], opacity: 0.9, borderRadius: i === 0 ? '26px 0 0 26px' : i === 2 ? '0 26px 26px 0' : 0, borderRight: i < 2 ? '6px solid #fff' : undefined, boxSizing: 'border-box' }} />
    ))}
  </>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Same or', <span key="s" style={{ color: C.red }}>Slower?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
      <ThumbRoad y={232} chips={['10', '12', '14']} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 292, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
      <ThumbRoad y={560} chips={['12', '12', '12']} />
    </div>
  </ThumbFrame>
);
