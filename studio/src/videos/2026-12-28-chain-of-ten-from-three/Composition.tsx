import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-chain-of-ten-from-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- word timing (words.json) ----------
const WORDS_BY: Record<string, (string | number)[][]> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = WORDS_BY[`${s.id}:${i}`];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  return raw.flatMap(([w, f]): [string, number][] => String(w).split('-').map((p): [string, number] => [p, Number(f)]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (skip = word within the phrase, off = frames, nth = which occurrence). Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

// ---------- small helpers ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; align?: 'center' | 'baseline' }> = ({ x, y, parts, size = 60, color = C.ink, end = INF, align = 'baseline' }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: align, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Fd: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-block', opacity: ease(f, s, 10) }}>{children}</span>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; alt?: { tex: string; at: number } }> = ({ x, y, tex, start, size = 60, color = C.ink, out, alt }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const t = alt && f >= alt.at ? alt.tex : tex;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={t} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; color?: string; bg?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start, out, color = C.line, bg = C.card, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `5px solid ${color}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode }> = ({ x, y, start, color, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.85 + 0.15 * o})` }}>
      {children}
    </div>
  );
};

const HPill: React.FC<{ x: number; y: number; color: string; children: React.ReactNode }> = ({ x, y, color, children }) => (
  <Pill x={x} y={y} color={color} style={{ fontSize: 48 }}>{children}</Pill>
);

/** Neutral (not-yet-the-answer) result chip. */
const Chip: React.FC<{ x: number; y: number; start: number; tex: string; out?: number; size?: number }> = ({ x, y, start, tex, out, size = 56 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: o, background: C.card, border: `5px solid ${C.muted}`, borderRadius: 24, padding: '6px 26px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** Big round answer badge; chime plays at `start`. */
const Ans: React.FC<{ x: number; y: number; value: string; start: number; fs?: number; out?: number }> = ({ x, y, value, start, fs = 120, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && o > 0 && (
        <div style={{ position: 'absolute', left: x - 125, top: y - 125, width: 250, height: 250, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, opacity: o, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

/** A fraction whose numerator and denominator can each be a node. */
const Frac: React.FC<{ top: React.ReactNode; bottom: React.ReactNode; size: number }> = ({ top, bottom, size }) => (
  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', fontSize: size }}>
    <div style={{ padding: '0 14px 8px' }}>{top}</div>
    <div style={{ height: 5, alignSelf: 'stretch', background: C.ink, borderRadius: 3 }} />
    <div style={{ padding: '8px 14px 0' }}>{bottom}</div>
  </div>
);

/** top / bottom that each appear when spoken; `strike` turns both cancel-able factors into their struck forms. */
const FracN: React.FC<{ top: [string, string]; bot: [string, string]; ts: number; bs: number; strike?: number; size: number }> = ({ top, bot, ts, bs, strike = INF, size }) => {
  const f = useCurrentFrame();
  const k = f >= strike ? 1 : 0;
  return (
    <Frac
      size={size}
      top={<span style={{ opacity: ease(f, ts, 8) }}><Tex tex={top[k]} size={size} /></span>}
      bottom={<span style={{ opacity: ease(f, bs, 8) }}><Tex tex={bot[k]} size={size} /></span>}
    />
  );
};

const BoxL: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number }> = ({ x, y, w, h, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: o }} />;
};

const CHOICE_TEX = [T`\dfrac{1}{5}`, T`\dfrac{1}{3}`, T`\dfrac{\sqrt5}{5}`, T`\dfrac{\sqrt5}{3}`, T`\dfrac{\sqrt5}{2}`];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => number; glow?: { i: number; at: number }; out?: number; size?: number }> = ({ x, y, start, lit, glow, out, size = 50 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: fo }}>
      {CHOICE_TEX.map((t, i) => {
        const g = glow && glow.i === i ? ease(f, glow.at, 10) : 0;
        const l = lit ? ease(f, lit(i), 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 10, border: `5px solid ${g > 0 ? C.green : l > 0 ? C.violet : 'transparent'}`, boxShadow: g > 0 ? `0 0 ${40 * g}px rgba(33,196,93,0.7)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: l > 0 ? C.violet : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- Figure A: the calculator ----------
const CalcFig: React.FC<{ shows: { at: number; tex: string }[]; presses?: number[]; pulse?: [number, number]; scale?: number }> = ({ shows, presses = [], pulse, scale = 1 }) => {
  const f = useCurrentFrame();
  let tex = shows[0].tex;
  for (const s of shows) if (f >= s.at) tex = s.tex;
  let down = 0;
  for (const p of presses) down = Math.max(down, ease(f, p, 3) * (1 - ease(f, p + 4, 4)));
  const pl = pulse && f >= pulse[0] && f <= pulse[1] ? 0.5 + 0.5 * Math.sin(((f - pulse[0]) / 14) * Math.PI * 2) : 0;
  return (
    <div style={{ width: 480, height: 590, background: C.card, border: `6px solid ${C.line}`, borderRadius: 48, boxShadow: '0 18px 50px rgba(30,40,80,0.12)', boxSizing: 'border-box', position: 'relative', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <div style={{ position: 'absolute', left: 30, top: 30, width: 414, height: 170, borderRadius: 24, background: '#eaedf5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px', boxSizing: 'border-box' }}>
        <Tex tex={tex} size={80} />
      </div>
      <div style={{ position: 'absolute', left: 30, top: 250, width: 414, height: 290, borderRadius: 40, background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: `0 ${14 - 10 * down}px 0 #08966a, 0 0 ${60 * pl}px rgba(12,194,129,${0.8 * pl})`, transform: `translateY(${down * 10}px) scale(${1 + 0.04 * pl})` }}>
        <Tex tex="x^2-2" size={110} />
      </div>
    </div>
  );
};
const Calc: React.FC<{ x: number; y: number; shows: { at: number; tex: string }[]; presses?: number[]; pulse?: [number, number]; scale?: number }> = ({ x, y, scale = 1, ...p }) => (
  <div style={{ position: 'absolute', left: x, top: y }}>
    <CalcFig scale={scale} {...p} />
  </div>
);

// ---------- the question card ----------
type QT = { a1?: number; rule?: number; eq?: number; c?: number; root?: number; tail?: number };
type QM = { a1?: number; rule?: number; left?: number; c?: number; root?: number; tail?: number };
const QCard: React.FC<{ x: number; y: number; w: number; a1: string; n: number; tail?: string; start: number; t?: QT; marks?: QM; size?: number }> = ({ x, y, w, a1, n, tail, start, t = {}, marks = {}, size = 62 }) => {
  const f = useCurrentFrame();
  const left = `a_1a_2${n > 3 ? 'a_3' : ''}\\cdots a_{${n}}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 50px', boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 70, fontSize: size }}>
        <Fd s={t.a1 ?? start}><Mark on={marks.a1 ?? 99999}><Tex tex={`a_1=${a1}`} size={size} /></Mark></Fd>
        <Fd s={t.rule ?? start}><Mark on={marks.rule ?? 99999}><Tex tex="a_{n+1}=a_n^2-2" size={size} /></Mark></Fd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 28, whiteSpace: 'nowrap' }}>
        <Fd s={t.eq ?? start}><Mark on={marks.left ?? 99999}><Tex tex={left} size={size} /></Mark></Fd>
        <Fd s={t.eq ?? start}><Tex tex="=" size={size} /></Fd>
        <Fd s={t.c ?? start}><Mark on={marks.c ?? 99999}><Tex tex="c" size={size} /></Mark></Fd>
        <Fd s={t.root ?? start}><Mark on={marks.root ?? 99999}><Tex tex={`\\sqrt{a_{${n + 1}}^2-4}`} size={size} /></Mark></Fd>
      </div>
      {tail && (
        <div style={{ marginTop: 20 }}>
          <Fd s={t.tail ?? start}><Mark on={marks.tail ?? 99999}><Tex tex={tail} size={size} /></Mark></Fd>
        </div>
      )}
    </div>
  );
};

const QSmall: React.FC<{ scene: Scene; a1: string; n: number; tail: string; choices: boolean }> = ({ scene, a1, n, tail, choices }) => (
  <>
    <QCard x={140} y={140} w={1080} a1={a1} n={n} tail={tail} start={0} size={56} />
    {choices && <ChoiceRow x={140} y={600} start={() => 0} size={48} />}
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 1, 'ten');
  const pr = Array.from({ length: 10 }, (_, k) => t3 + k * 6);
  const n = pr.filter((p) => f >= p + 3).length;
  const num = wf(scene, 1, 'over');
  const k = ease(f, num, 30);
  return (
    <>
      <Calc x={140} y={170} pulse={[wf(scene, 0, 'square'), wf(scene, 0, 'two', 0, 20)]} presses={pr} shows={[{ at: 0, tex: '3' }, { at: pr[0] + 3, tex: T`\cdots` }]} />
      <div style={{ position: 'absolute', left: 700, top: 230, whiteSpace: 'nowrap', ...fadeUp(f, t3, 10) }}>
        <div style={{ color: C.muted, marginBottom: 2 }}><Tex tex="a_1" size={48} /></div>
        <Tex tex="3" size={80} />
      </div>
      <Tag x={700} y={440} start={pr[0]} color={C.primary}>{`presses: ${n}`}</Tag>
      <div style={{ position: 'absolute', left: 700, top: 650, width: 1120 * k, height: 60, borderRadius: 14, background: `repeating-linear-gradient(90deg, ${C.violet} 0 10px, ${C.violetSoft} 10px 22px)`, overflow: 'hidden' }} />
      <Tag x={1250} y={540} start={wf(scene, 1, 'four')} color={C.violet}>400+ digits</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard
      x={140} y={140} w={1560} a1="3" n={10} tail="c>0" size={72} start={-12}
      marks={{ a1: wf(scene, 1, 'three'), rule: wf(scene, 2, 'each', 0, 20), left: wf(scene, 3, 'multiply', 0, 10), root: wf(scene, 4, 'square'), c: wf(scene, 5, 'c'), tail: wf(scene, 5, 'positive') }}
    />
    <ChoiceRow
      x={140} y={650} size={56} start={() => -12}
      lit={(i) => (i < 3 ? wf(scene, 6, 'abc'[i]) : wf(scene, 7, 'de'[i - 3]))}
    />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.65 * ease(f, wf(scene, 1, 'giant'), 14);
  const s47 = wf(scene, 0, 'forty seven');
  return (
    <>
      <QCard x={140} y={128} w={1200} a1="3" n={10} tail="c>0" size={48} start={0} marks={{ c: wf(scene, 1, 'c') }} />
      <ChoiceRow x={140} y={470} size={48} start={() => 0} />
      <Calc x={1480} y={130} scale={0.7} shows={[{ at: 0, tex: '3' }, { at: wf(scene, 0, 'seven'), tex: '7' }, { at: s47, tex: '47' }]} presses={[wf(scene, 0, 'squared', 0, 6), wf(scene, 0, 'then', 0, 6)]} />
      <div style={{ opacity: dim }}>
        <EqSplit x={140} y={644} size={60} parts={[[T`3^2=`, wf(scene, 0, 'squared')], ['9', wf(scene, 0, 'nine')], [T`,\quad 9-2=`, wf(scene, 0, 'minus')], ['7', wf(scene, 0, 'seven')], [T`=a_2`, wf(scene, 0, 'seven', 0, 14)]]} />
        <EqSplit x={140} y={734} size={60} parts={[[T`7^2=`, wf(scene, 0, 'then')], ['49', wf(scene, 0, 'forty nine')], [T`,\quad 49-2=`, wf(scene, 0, 'minus', 0, 0, 1)], ['47', s47], [T`=a_3`, s47 + 14]]} />
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => <QSmall scene={scene} a1="3" n={10} tail="c>0" choices />;
const Try2: SceneComponent = ({ scene }) => <QSmall scene={scene} a1="5" n={8} tail={T`c=\,?`} choices={false} />;

const Sol1One: SceneComponent = ({ scene }) => {
  const strike = wf(scene, 4, 'cancel');
  return (
    <>
      <Eq x={140} y={230} size={64} start={0} out={wf(scene, 1, 'use')} color={C.muted} tex={T`a_1a_2a_3\cdots a_{10}=c\sqrt{a_{11}^2-4}`} />
      <Tag x={140} y={130} start={wf(scene, 0, 'smaller')} color={C.violet}>1 term</Tag>
      <EqSplit x={140} y={230} size={60} parts={[['3=', wf(scene, 1, 'three')], ['c', wf(scene, 1, 'c')], [T`\sqrt{a_2^2-4}`, wf(scene, 1, 'root')]]} />
      <EqSplit x={140} y={350} size={60} parts={[['a_2=', wf(scene, 2, 'second')], ['7', wf(scene, 2, 'seven')], [T`,\quad 7^2=`, wf(scene, 2, 'square')], ['49', wf(scene, 2, 'forty nine')]]} />
      <EqSplit x={140} y={470} size={60} parts={[['49-4=', wf(scene, 2, 'take')], ['45', wf(scene, 2, 'forty five')]]} />
      <EqSplit x={1000} y={350} size={60} parts={[['45=', wf(scene, 3, 'forty five')], ['9', wf(scene, 3, 'nine')], [T`{}\times5`, wf(scene, 3, 'times')]]} />
      <EqSplit x={1000} y={470} size={60} parts={[[T`\sqrt{45}=`, wf(scene, 3, 'root')], [T`3\sqrt5`, wf(scene, 3, 'three')]]} />
      <EqSplit
        x={140} y={600} size={60} align="center"
        parts={[
          ['c=', wf(scene, 4, 'c')],
          [<FracN key="f" size={60} top={['3', T`\cancel{3}`]} bot={[T`3\sqrt5`, T`\cancel{3}\sqrt5`]} ts={wf(scene, 4, 'three')} bs={wf(scene, 4, 'three', 0, 0, 1)} strike={strike} />, wf(scene, 4, 'three')],
          [T`=\dfrac{1}{\sqrt5}`, wf(scene, 4, 'one')],
        ]}
      />
      <Chip x={1000} y={640} tex={T`\text{1 term: }1/\sqrt5`} start={wf(scene, 4, 'root five', 1, 10, 1)} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = wf(scene, 4, "that's");
  const p2 = wf(scene, 5, 'top');
  const p1o = 1 - ease(f, p2, 12);
  const ansT = lineEnd(scene, 6);
  const w7 = wf(scene, 7, 'but');
  const out7 = ease(f, w7, 12);
  return (
    <>
      <Tag x={140} y={130} start={-12} color={C.violet} out={p2}>2 terms</Tag>
      <Tag x={140} y={130} start={wf(scene, 5, 'ten')} color={C.violet}>10 terms: best guess</Tag>
      <div style={{ opacity: p1o }}>
        <EqSplit x={140} y={240} size={60} parts={[[T`3\times7=`, wf(scene, 0, 'three')], ['21', wf(scene, 0, 'twenty one')]]} />
        <EqSplit x={140} y={360} size={60} parts={[['a_3=', wf(scene, 1, 'third')], ['47', wf(scene, 1, 'forty seven')], [T`,\quad 47^2=`, wf(scene, 1, 'square')], ['2209', wf(scene, 1, 'two thousand')]]} />
        <EqSplit x={140} y={480} size={60} parts={[['2209-4=', wf(scene, 2, 'take')], ['2205', wf(scene, 2, 'two thousand')]]} />
        <EqSplit x={140} y={600} size={60} parts={[['2205=', wf(scene, 2, 'two thousand')], [T`441\times5`, wf(scene, 2, 'four hundred')]]} />
        <EqSplit x={1000} y={240} size={60} parts={[[T`21^2=`, wf(scene, 3, 'twenty one')], ['441', wf(scene, 3, 'four hundred')]]} />
        <EqSplit x={1000} y={360} size={60} parts={[[T`\sqrt{2205}=`, wf(scene, 3, 'root')], [T`21\sqrt5`, wf(scene, 3, 'twenty one', 0, 0, 1)]]} />
        <EqSplit
          x={1000} y={490} size={60} align="center"
          parts={[
            [<FracN key="f" size={60} top={['21', T`\cancel{21}`]} bot={[T`21\sqrt5`, T`\cancel{21}\sqrt5`]} ts={wf(scene, 4, 'twenty one')} bs={wf(scene, 4, 'twenty one', 0, 0, 1)} strike={strike} />, wf(scene, 4, 'twenty one')],
            [T`=\dfrac{1}{\sqrt5}`, wf(scene, 4, 'one')],
          ]}
        />
        <Chip x={140} y={730} tex={T`\text{1 term: }1/\sqrt5`} start={0} size={56} />
        <Chip x={800} y={730} tex={T`\text{2 terms: }1/\sqrt5`} start={wf(scene, 4, 'one', 0, 8)} size={56} />
      </div>
      <EqSplit x={200} y={250} size={64} parts={[[T`\dfrac{1}{\sqrt5}`, p2 + 4], [T`\times\dfrac{\sqrt5}{\sqrt5}`, wf(scene, 5, 'times')]]} />
      <EqSplit x={200} y={470} size={64} parts={[[T`\sqrt5\times\sqrt5=5`, wf(scene, 5, 'five', 0, 16)]]} />
      <Text x={680} y={484} w={560} size={48} color={C.muted} style={fadeUp(f, wf(scene, 5, 'five', 0, 16))}>the bottom</Text>
      <ChoiceRow x={140} y={620} size={48} start={() => p2} glow={{ i: 2, at: ansT }} />
      <Ans x={1650} y={400} value="√5/5" fs={76} start={ansT} />
      {out7 > 0 && <div style={{ position: 'absolute', left: 100, top: 215, width: 1350, height: 345, background: C.bg, opacity: out7 }} />}
      <Card x={200} y={260} w={1150} h={260} color={C.violet} start={w7}>
        <div style={{ padding: '36px 40px', fontSize: 62, fontWeight: 900, lineHeight: 1.3 }}>
          A pattern <span style={{ color: C.red }}>≠</span> a proof
          <div style={{ fontSize: 48, fontWeight: 700, color: C.violet, marginTop: 10 }}>Let's see why it never changes →</div>
        </div>
      </Card>
    </>
  );
};

const Sol2Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chk = wf(scene, 5, 'minus', 0, 0, 1);
  return (
    <>
      <HPill x={140} y={130} color={C.violet}>difference of squares</HPill>
      <EqSplit x={160} y={235} size={64} parts={[['x^2-4', wf(scene, 0, 'number')], ['=x^2-2^2', wf(scene, 0, 'difference')], ['=(x-2)', wf(scene, 1, 'minus', 0, 0, 1)], ['(x+2)', wf(scene, 1, 'plus')]]} />
      <Text x={760} y={350} w={800} size={48} color={C.muted} style={fadeUp(f, wf(scene, 2, 'call'))}>
        any term: call it <Tex tex="a" size={52} />
      </Text>
      <EqSplit x={160} y={345} size={58} parts={[[T`a_{\text{next}}=`, wf(scene, 2, 'next')], ['a^2-2', wf(scene, 2, 'a squared')]]} />
      <EqSplit x={160} y={445} size={58} parts={[[T`a_{\text{next}}-2=`, wf(scene, 3, 'next')], [cl('#0cc281', 'a^2-4'), wf(scene, 3, 'a squared')]]} />
      <EqSplit x={160} y={545} size={58} parts={[[T`a_{\text{next}}+2=`, wf(scene, 4, 'next')], ['a^2', wf(scene, 4, 'just')]]} />
      <Eq x={160} y={650} size={58} tex={T`a_{\text{next}}^2-4=(a_{\text{next}}-2)(a_{\text{next}}+2)`} start={wf(scene, 5, 'the next')} />
      <EqSplit x={160} y={745} size={58} parts={[['=a^2\\,', wf(scene, 5, 'equals')], [`(${cl('#0cc281', 'a^2-4')})`, wf(scene, 5, 'a', 0, 0, 1)]]} />
      <BoxL x={130} y={635} w={1230} h={200} start={lineEnd(scene, 5)} />
      <EqSplit x={1020} y={470} size={56} parts={[[T`a=3:\;\;7^2-4=`, chk], [T`45=9\times5`, chk + 20]]} />
    </>
  );
};

const LADDER = [
  { y: 140, tex: 'a_{11}^2-4' },
  { y: 280, tex: 'a_{10}^2-4' },
  { y: 420, tex: 'a_{9}^2-4' },
  { y: 560, tex: '\\vdots' },
  { y: 700, tex: 'a_{1}^2-4' },
];
const CHIPS = [
  { tex: 'a_{10}^2', x: 900, from: 1 },
  { tex: 'a_{9}^2', x: 1110, from: 2 },
  { tex: '\\cdots', x: 1320, from: 3 },
  { tex: 'a_{1}^2', x: 1470, from: 4 },
];

const Sol2Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stepAt = [wf(scene, 0, 'chain'), wf(scene, 1, 'step'), wf(scene, 1, 'then'), wf(scene, 2, 'stepping'), wf(scene, 2, 'first')];
  const peelAt = [0, wf(scene, 1, 'squared'), wf(scene, 1, 'ninth', 0, 8), wf(scene, 2, 'stepping', 0, 12), wf(scene, 2, 'first', 0, 12)];
  let idx = 0;
  stepAt.forEach((s, i) => { if (f >= s) idx = i; });
  const fade = ease(f, wf(scene, 5, 'every'), 14);
  const ansT = wf(scene, 8, 'five', 0, 12);
  const w9 = wf(scene, 9, 'when', 0, 0, 1);
  const wipe = ease(f, w9, 12);
  const fin = wf(scene, 4, 'first');
  const fk = f >= wf(scene, 4, 'five') ? 3 : f >= wf(scene, 4, 'nine') ? 2 : f >= wf(scene, 4, 'that') ? 1 : 0;
  const lastF = [T`(a_1^2-4)`, T`(3^2-4)`, T`(9-4)`, cl('#0cc281', '5')][fk];
  return (
    <>
      <div style={{ opacity: 1 - 0.65 * fade }}>
        {LADDER.map((b, i) => {
          const on = i === idx;
          return (
            <div key={i} style={{ position: 'absolute', left: 300, top: b.y, width: 460, height: 100, borderRadius: 24, background: C.card, border: `6px solid ${on ? C.violet : C.line}`, boxShadow: on ? '0 0 30px rgba(123,97,255,0.45)' : '0 6px 20px rgba(30,40,80,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 6 + i * 6, 12), opacity: ease(f, 6 + i * 6, 12) }}>
              <span style={b.tex === '\\vdots' ? { transform: 'translateY(-12px)' } : undefined}><Tex tex={b.tex} size={b.tex === '\\vdots' ? 48 : 58} /></span>
            </div>
          );
        })}
        {[0, 1, 2, 3].map((i) => {
          const p = ease(f, stepAt[i + 1] - 4, 8);
          const y0 = LADDER[i].y + 100;
          return p <= 0 ? null : (
            <Stage key={i}>
              <path d={`M530 ${y0 + 6} L530 ${y0 + 34} M514 ${y0 + 20} L530 ${y0 + 36} L546 ${y0 + 20}`} stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />
            </Stage>
          );
        })}
      </div>
      <div style={{ opacity: 1 - fade }}>
        {CHIPS.map((c, i) => {
          const t = interpolate(f, [peelAt[c.from], peelAt[c.from] + 20], [0, 1], clamp);
          if (t <= 0) return null;
          const e = ease(f, peelAt[c.from], 20);
          const x0 = 680;
          const y0 = LADDER[c.from].y + 20;
          return (
            <div key={i} style={{ position: 'absolute', left: x0 + (c.x - x0) * e, top: y0 + (300 - 20 - y0) * e, opacity: Math.min(1, t * 3), background: c.tex === '\\cdots' ? 'transparent' : C.violet, color: c.tex === '\\cdots' ? C.violet : '#fff', borderRadius: 20, padding: '4px 22px', whiteSpace: 'nowrap' }}>
              <Tex tex={c.tex} size={58} />
            </div>
          );
        })}
        <EqSplit
          x={860} y={440} size={54}
          parts={[
            ['a_{11}^2-4=', wf(scene, 3, 'eleventh')],
            ['(a_1a_2\\cdots a_{10})^2', wf(scene, 3, 'all')],
            [<Tex key="l" tex={lastF} size={54} />, fin],
          ]}
        />
      </div>
      <EqSplit
        x={880} y={220} size={56}
        parts={[
          [T`\sqrt{a_{11}^2-4}=`, wf(scene, 5, 'big')],
          [T`(a_1a_2\cdots a_{10})`, wf(scene, 5, 'whole')],
          [T`\sqrt5`, wf(scene, 5, 'root', 0, 0, 1)],
        ]}
      />
      <Text x={1260} y={122} w={500} size={48} color={C.muted} style={fadeUp(f, wf(scene, 5, 'big'))}>big root</Text>
      <Tag x={880} y={112} start={wf(scene, 5, 'positive')} color={C.violet}>all terms &gt; 0</Tag>
      <EqSplit
        x={880} y={375} size={56} align="center"
        parts={[
          [T`a_1a_2\cdots a_{10}=`, wf(scene, 6, 'divide')],
          [
            <span key="c" style={{ position: 'relative', display: 'inline-block' }}>
              <Tex tex={T`\dfrac{1}{\sqrt5}`} size={56} color={f >= wf(scene, 6, 'c') ? C.green : C.ink} />
              <span style={{ position: 'absolute', left: '50%', top: -64, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, wf(scene, 6, 'c'), 10) }}>c</span>
            </span>,
            wf(scene, 6, 'one'),
          ],
          [T`\sqrt{a_{11}^2-4}`, wf(scene, 6, 'divide')],
        ]}
      />
      <Eq x={880} y={545} size={56} start={wf(scene, 7, 'tidy')} tex={T`\dfrac{1}{\sqrt5}\cdot\dfrac{\sqrt5}{\sqrt5}=\,?`} alt={{ tex: T`\dfrac{1}{\sqrt5}\cdot\dfrac{\sqrt5}{\sqrt5}=\dfrac{\sqrt5}{5}`, at: ansT }} />
      <Ans x={1700} y={690} value="√5/5" fs={76} start={ansT} />
      <div style={{ position: 'absolute', left: 880, top: 746, display: 'flex', gap: 20, opacity: ease(f, ansT + 6, 10) }}>
        <Pill x={0} y={0} color={C.green} style={{ position: 'relative', fontSize: 48 }}>1 term ✓</Pill>
        <Pill x={0} y={0} color={C.green} style={{ position: 'relative', fontSize: 48 }}>2 terms ✓</Pill>
      </div>
      {wipe > 0 && <div style={{ position: 'absolute', left: 860, top: 100, width: 1040, height: 820, background: C.bg, opacity: wipe }} />}
      <Card x={880} y={400} w={960} h={290} color={C.violet} start={w9 + 4}>
        <div style={{ padding: '30px 30px', fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
          Pick this when…
          <div style={{ fontSize: 48, fontWeight: 700, color: C.violet, marginTop: 10 }}>an expression factors into the step before</div>
        </div>
      </Card>
    </>
  );
};

const StrikeTex: React.FC<{ tex: string; start: number; size: number }> = ({ tex, start, size }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <Tex tex={tex} size={size} />
      <span style={{ position: 'absolute', left: -10, top: 'calc(50% - 4px)', width: `calc(${p * 100}% + ${p * 20}px)`, height: 8, borderRadius: 4, background: C.red, transform: 'rotate(-35deg)', transformOrigin: 'center' }} />
    </span>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; letter: string; children: React.ReactNode }> = ({ x, y, w, h, start, letter, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} color={C.red} bg="#fff6f6">
    <div style={{ position: 'absolute', left: 24, top: -26, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>Choice {letter}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const now = wf(scene, 4, 'now');
  const cardsO = 1 - ease(f, now, 12);
  return (
    <>
      <div style={{ opacity: cardsO }}>
        <TrapCard x={110} y={165} w={860} h={320} start={wf(scene, 0, 'choice')} letter="A">
          <div style={{ position: 'absolute', left: 36, top: 60, display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, wf(scene, 0, 'one'), 10) }}>
            <StrikeTex tex={T`\dfrac{1}{5}`} start={wf(scene, 0, 'forgets')} size={60} />
            <Fd s={wf(scene, 0, 'c squared')}><Tex tex="=c^2" size={60} /></Fd>
          </div>
          <Tag x={36} y={220} start={wf(scene, 0, 'forgets')} color={C.red}>no square root</Tag>
        </TrapCard>
        <TrapCard x={1000} y={165} w={870} h={320} start={wf(scene, 1, 'choice')} letter="B">
          <div style={{ position: 'absolute', left: 36, top: 60, display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, wf(scene, 1, 'one'), 10) }}>
            <StrikeTex tex={T`\dfrac{1}{3}`} start={wf(scene, 1, 'instead')} size={56} />
            <Fd s={wf(scene, 1, 'first')}><Tex tex={T`=\dfrac{1}{a_1}`} size={56} /></Fd>
          </div>
          <div style={{ position: 'absolute', left: 360, top: 96, opacity: ease(f, wf(scene, 1, 'root'), 10) }}>
            <Tex tex={T`\sqrt{a_1^2-4}=\sqrt5`} size={56} />
          </div>
          <Tag x={36} y={220} start={wf(scene, 1, 'root')} color={C.red}>the bottom should be √5</Tag>
        </TrapCard>
        <TrapCard x={110} y={525} w={860} h={318} start={wf(scene, 2, 'choice')} letter="D">
          <div style={{ position: 'absolute', left: 36, top: 60, display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, wf(scene, 2, 'root'), 10) }}>
            <StrikeTex tex={T`\dfrac{\sqrt5}{3}`} start={wf(scene, 2, 'not')} size={56} />
            <Fd s={wf(scene, 2, 'first')}><Tex tex={T`\;\;3=a_1`} size={56} /></Fd>
          </div>
          <Tag x={36} y={220} start={wf(scene, 2, 'not')} color={C.red}>the bottom should be 5</Tag>
        </TrapCard>
        <TrapCard x={1000} y={525} w={870} h={318} start={wf(scene, 3, 'choice')} letter="E">
          <div style={{ position: 'absolute', left: 36, top: 60, display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, wf(scene, 3, 'root'), 10) }}>
            <StrikeTex tex={T`\dfrac{\sqrt5}{2}`} start={wf(scene, 3, 'rule')} size={56} />
            <Fd s={wf(scene, 3, 'two', 0, 0, 1)}><Tex tex={T`\;\;a_{n+1}=a_n^2-${cl('#ef4343', '2')}`} size={56} /></Fd>
          </div>
          <Tag x={36} y={220} start={wf(scene, 3, 'rule')} color={C.red}>the bottom should be 5</Tag>
        </TrapCard>
      </div>
      <EqSplit x={160} y={250} size={60} parts={[[T`c\cdot3\sqrt5=3`, wf(scene, 4, 'need')]]} />
      <Text x={160} y={170} w={900} size={48} color={C.muted} style={fadeUp(f, wf(scene, 4, 'one term'))}>one term test: it must give 3</Text>
      <EqSplit x={160} y={410} size={60} parts={[[T`D:\;\dfrac{\sqrt5}{3}\cdot3\sqrt5=`, wf(scene, 4, 'but')], ['5', wf(scene, 4, 'five')], [<span key="x" style={{ color: C.red, fontSize: 64, fontWeight: 900 }}>✗</span>, wf(scene, 4, 'five', 0, 10)]]} />
      <EqSplit x={160} y={600} size={60} parts={[[T`E:\;\dfrac{\sqrt5}{2}\cdot3\sqrt5=`, wf(scene, 4, 'and', 0, 0, 1)], [T`\dfrac{15}{2}=7\dfrac{1}{2}`, wf(scene, 4, 'seven')], [<span key="x" style={{ color: C.red, fontSize: 64, fontWeight: 900 }}>✗</span>, wf(scene, 4, 'half', 0, 6)]]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Calc x={140} y={170} shows={[{ at: 0, tex: '5' }]} />
    <QCard
      x={720} y={190} w={1150} a1="5" n={8} size={56} start={wf(scene, 0, 'same')}
      t={{ a1: wf(scene, 0, 'five', 0, -10), rule: wf(scene, 0, 'square'), eq: wf(scene, 1, 'eight', 0, -10), c: wf(scene, 1, 'c'), root: wf(scene, 1, 'ninth', 0, -10) }}
      marks={{ a1: wf(scene, 0, 'five') }}
    />
    <Tag x={720} y={560} start={wf(scene, 0, 'same')} color={C.violet}>same button, new start</Tag>
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = wf(scene, 4, 'one term', 0, -4);
  const ansT = lineEnd(scene, 3);
  const mt = wf(scene, 4, 'matches');
  return (
    <>
      <EqSplit x={140} y={150} size={60} end={l4} parts={[['c=', wf(scene, 0, 'c')], [T`\dfrac{1}{\sqrt{a_1^2-4}}`, wf(scene, 0, 'one')]]} />
      <EqSplit x={140} y={360} size={60} end={l4} parts={[['5^2=', wf(scene, 1, 'five')], ['25', wf(scene, 1, 'twenty five')]]} />
      <EqSplit x={140} y={470} size={60} end={l4} parts={[['25-4=', wf(scene, 1, 'take')], ['21', wf(scene, 1, 'twenty one')]]} />
      <EqSplit x={140} y={590} size={60} end={l4} parts={[[T`c=\dfrac{1}{\sqrt{21}}`, wf(scene, 2, 'one')], [T`\times\dfrac{\sqrt{21}}{\sqrt{21}}`, wf(scene, 2, 'tidy')], [T`=\dfrac{\sqrt{21}}{21}`, ansT]]} />
      <Ans x={1600} y={480} value="√21/21" fs={58} start={ansT} />
      <EqSplit x={140} y={150} size={60} parts={[['a_2=', wf(scene, 4, 'second')], ['23', wf(scene, 4, 'twenty three')]]} />
      <EqSplit x={140} y={270} size={60} parts={[[T`23^2-4=529-4=`, wf(scene, 4, 'twenty three', 0, 24)], [T`525=25\times21`, wf(scene, 4, 'twenty three', 0, 34)]]} />
      <EqSplit x={140} y={390} size={60} parts={[[T`\sqrt{525}=`, wf(scene, 4, 'five', 0, -20)], [T`5\sqrt{21}`, wf(scene, 4, 'five', 0, -14)]]} />
      <EqSplit
        x={140} y={520} size={60} align="center"
        parts={[
          [<FracN key="f" size={60} top={['5', '5']} bot={[T`5\sqrt{21}`, T`5\sqrt{21}`]} ts={wf(scene, 4, 'five')} bs={wf(scene, 4, 'five', 0, 0, 1)} />, wf(scene, 4, 'five')],
          [T`=\dfrac{1}{\sqrt{21}}`, wf(scene, 4, 'it')],
        ]}
      />
      <div style={{ position: 'absolute', left: 640, top: 580, opacity: ease(f, mt, 10) }}>
        <svg width={72} height={72} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Eq x={300} y={200} size={72} tex={T`a_{\text{next}}^2-4=a^2\,(a^2-4)`} start={wf(scene, 0, 'factor')} />
    <BoxL x={270} y={172} w={890} h={160} start={wf(scene, 0, 'and')} />
    <EqSplit x={300} y={420} size={66} parts={[[T`a_{11}^2-4=(a_1\cdots a_{10})^2`, wf(scene, 1, 'then')], [cl('#0cc281', T`\,(a_1^2-4)`), wf(scene, 1, 'all')]]} />
    <BoxL x={270} y={392} w={1110} h={160} start={wf(scene, 1, 'down')} />
    <SignOff start={wf(scene, 2, 'keep')} text="Keep exploring!" />
    <Confetti x={960} y={380} start={wf(scene, 2, 'exploring')} seed={5} />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': Sol1One,
  'sol1-two': Sol1Two,
  'sol2-factor': Sol2Factor,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the calculator at 3, the problem, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Multiply All', <span key="t" style={{ color: C.red }}>Ten?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 10 }}>
        <CalcFig scale={0.6} shows={[{ at: 0, tex: '3' }]} />
      </div>
      <div style={{ position: 'absolute', left: 330, top: 0, width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', fontWeight: 900 }}>
        <Tex tex="3" size={56} />
        <span style={{ color: C.primary, fontSize: 48, lineHeight: 1 }}>↓</span>
        <Tex tex="7" size={56} />
        <span style={{ color: C.primary, fontSize: 48, lineHeight: 1 }}>↓</span>
        <Tex tex="47" size={56} />
        <span style={{ color: C.primary, fontSize: 48, lineHeight: 1 }}>⋯</span>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 450, width: 660, display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Tex tex={T`a_1a_2a_3\cdots a_{10}`} size={54} />
          <Tex tex={T`=c\sqrt{a_{11}^2-4}`} size={54} />
        </div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
