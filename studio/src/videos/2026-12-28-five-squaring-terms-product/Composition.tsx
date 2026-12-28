import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-five-squaring-terms-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const RED = C.red;
const GRN = C.primary;
const BAR = '#5b6b8c';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length && !found; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, color = C.line, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `5px solid ${color}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...s }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.85 + 0.15 * o})` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, opacity: o, fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

/** Round answer badge; chime plays at `start`. */
const Ans: React.FC<{ x: number; y: number; value: string; start: number; fs?: number }> = ({ x, y, value, start, fs = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 125, top: y - 125, width: 250, height: 250, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const TickBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <svg width={110} height={110} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

const BoxL: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

// ---------- the choices ----------
const CHOICES = [
  T`\dfrac23\left(2^{16}-2^{-16}\right)`,
  T`\dfrac25\left(2^{32}-2^{-32}\right)`,
  T`\dfrac23\left(2^{32}-2^{-32}\right)`,
  T`2^{32}-2^{-32}`,
  T`\dfrac23\left(2^{64}-2^{-64}\right)`,
];
const ChoiceGrid: React.FC<{ x: number; y: number; cols: number; size: number; start: (i: number) => number; pulses?: { i: number; at: number }[]; all?: number; allEnd?: number }> = ({ x, y, cols, size, start, pulses = [], all, allEnd = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: `repeat(${cols}, auto)`, gap: 14, justifyContent: 'start' }}>
      {CHOICES.map((t, i) => {
        const p = pulses.find((q) => q.i === i);
        const g = Math.max(p ? ease(f, p.at, 8) * (1 - ease(f, p.at + 50, 10)) : 0, all === undefined ? 0 : ease(f, all, 10) * (1 - ease(f, allEnd, 8)));
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '4px 24px', display: 'flex', alignItems: 'center', gap: 14, border: `5px solid ${g > 0 ? VIO : 'transparent'}`, boxShadow: g > 0 ? `0 0 ${40 * g}px rgba(123,97,255,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the calculator ----------
const CalcFig: React.FC<{ shows: { at: number; tex: string }[]; pulse?: [number, number]; scale?: number }> = ({ shows, pulse, scale = 1 }) => {
  const f = useCurrentFrame();
  let tex = shows[0].tex;
  for (const s of shows) if (f >= s.at) tex = s.tex;
  const pl = pulse && f >= pulse[0] && f <= pulse[1] ? 0.5 + 0.5 * Math.sin(((f - pulse[0]) / 14) * Math.PI * 2) : 0;
  return (
    <div style={{ width: 480, height: 590, background: C.card, border: `6px solid ${C.line}`, borderRadius: 48, boxShadow: '0 18px 50px rgba(30,40,80,0.12)', boxSizing: 'border-box', position: 'relative', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <div style={{ position: 'absolute', left: 30, top: 30, width: 414, height: 170, borderRadius: 24, background: '#eaedf5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px', boxSizing: 'border-box' }}>
        <Tex tex={tex} size={54} />
      </div>
      <div style={{ position: 'absolute', left: 30, top: 250, width: 414, height: 290, borderRadius: 40, background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: `0 14px 0 #08966a, 0 0 ${60 * pl}px rgba(12,194,129,${0.8 * pl})`, transform: `scale(${1 + 0.04 * pl})` }}>
        <Tex tex="x^2-2" size={110} />
      </div>
    </div>
  );
};
const Calc: React.FC<{ x: number; y: number; shows: { at: number; tex: string }[]; pulse?: [number, number] }> = ({ x, y, ...p }) => (
  <div style={{ position: 'absolute', left: x, top: y }}><CalcFig {...p} /></div>
);

// ---------- the question card ----------
const PAD = { display: 'inline-block', padding: '10px 6px', whiteSpace: 'nowrap' } as const;
const QCard: React.FC<{ x: number; y: number; w: number; a1: string; prod: string; start: number; marks?: { a1?: number; rule?: number; prod?: number }; size?: number; row?: boolean }> = ({ x, y, w, a1, prod, start, marks = {}, size = 62, row = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '20px 44px', boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(row ? { display: 'flex', alignItems: 'center', gap: 40 } : {}), ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: row ? 40 : 70, fontSize: size }}>
        <Mark on={marks.a1 ?? 99999}><span style={PAD}><Tex tex={`a_1=${a1}`} size={size} /></span></Mark>
        <Mark on={marks.rule ?? 99999}><span style={PAD}><Tex tex="a_{n+1}=a_n^2-2" size={size} /></span></Mark>
      </div>
      <div style={{ display: 'flex', marginTop: row ? 0 : 10, fontSize: size }}>
        <Mark on={marks.prod ?? 99999}><span style={PAD}><Tex tex={`${prod}=\\,?`} size={size} /></span></Mark>
      </div>
    </div>
  );
};

// ---------- carriages ----------
const CARS: [string, string][] = [
  ['2', T`{}+\dfrac12`], ['4', T`{}+\dfrac14`], ['16', T`{}+\dfrac{1}{16}`], ['256', T`{}+\dfrac{1}{256}`], ['65536', T`{}+\dfrac{1}{65536}`],
];
const CAR_W = [190, 190, 260, 340, 490];
const VCARS: [string, string][] = [
  ['5', T`{}+\dfrac15`], ['25', T`{}+\dfrac{1}{25}`], ['625', T`{}+\dfrac{1}{625}`], ['390625', T`{}+\dfrac{1}{390625}`],
];
const VCAR_W = [190, 260, 340, 530];
const xs = (x0: number, w: number[], gap: number) => w.map((_, i) => x0 + w.slice(0, i).reduce((a, b) => a + b + gap, 0));

/** A green carriage; `fold` swallows it into x = `toX`; `dimAt` greys the small part. */
const Car: React.FC<{ x: number; y: number; w: number; big: string; small: string; start: number; fold?: number; toX?: number; toY?: number; dimAt?: number; h?: number }> = ({ x, y, w, big, small, start, fold = INF, toX = 0, toY, dimAt = INF, h = 166 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, fold + 6, 10));
  if (o <= 0) return null;
  const k = ease(f, fold, 16);
  const d = ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.primarySoft, border: `5px solid ${GRN}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', lineHeight: 1, opacity: o, transform: `translate(${(toX - x) * k}px, ${((toY ?? y) - y) * k}px) scale(${1 - 0.4 * k})` }}>
      <Tex tex={big} size={56} />
      <span style={{ opacity: 1 - 0.7 * d }}><Tex tex={small} size={56} color={d > 0.5 ? C.muted : C.ink} /></span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const five = t(1, 'five over two');
  const qs = t(1, 'first five numbers');
  return (
    <>
      <Calc x={140} y={170} pulse={[t(0, 'square'), t(0, 'subtract', 0, 40)]} shows={[{ at: 0, tex: T`\,` }, { at: five, tex: T`\dfrac52` }]} />
      <QCard x={680} y={170} w={1180} row size={50} a1={T`\dfrac52`} prod={T`a_1a_2a_3a_4a_5`} start={five} marks={{ a1: five + 6, prod: qs }} />
      <ChoiceGrid x={680} y={390} cols={2} size={48} start={(i) => t(1, 'what do') + i * 4} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  return (
    <>
      <QCard x={140} y={130} w={1500} a1={T`\dfrac52`} prod={T`a_1a_2a_3a_4a_5`} size={62} start={-100}
        marks={{ a1: t(1, 'five over two'), rule: t(2, 'squared'), prod: t(3, 'multiply') }} />
      <ChoiceGrid x={140} y={490} cols={3} size={54} start={() => -100}
        all={t(4, 'minus')} allEnd={t(5, 'choice a') - 8}
        pulses={[{ i: 0, at: t(5, 'choice a') }, { i: 1, at: t(5, 'choice b') }, { i: 2, at: t(6, 'choice c') }, { i: 3, at: t(6, 'choice d') }, { i: 4, at: t(7, 'choice e') }]} />
      <Tag x={1250} y={690} start={t(4, 'minus')} color={VIO}>power − 1/power</Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const f = useCurrentFrame();
  const TX = [140, 480, 820, 1160, 1500];
  const arrows = [t(2, 'four more'), t(2, 'more presses'), t(2, 'presses'), t(2, 'presses', 0, 12)];
  return (
    <>
      <EqSplit x={140} y={125} size={60} parts={[[T`\left(\dfrac52\right)^2=`, t(0, 'five over two')], [T`\dfrac{25}{4}`, t(0, 'twenty five over four')]]} />
      <EqSplit x={700} y={135} size={60} parts={[[T`\dfrac{25}{4}-2`, t(1, 'take away two')], [T`=\dfrac{25}{4}-\dfrac84`, t(1, 'eight over four')], [T`=\dfrac{17}{4}=a_2`, t(1, 'seventeen over four')]]} />
      {[0, 1, 2, 3, 4].map((i) => {
        const s = i === 0 ? t(2, 'the start') : arrows[i - 1];
        return (
          <div key={i} style={{ position: 'absolute', left: TX[i], top: 335, opacity: ease(f, s, 8) }}>
            <div style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}><Tex tex={`a_${i + 1}`} size={48} color={C.muted} /></div>
            <div style={{ marginTop: 10, height: 180, display: 'flex', alignItems: 'center' }}><Tex tex={[T`\dfrac52`, T`\dfrac{17}{4}`, '?', '?', '?'][i]} size={68} /></div>
          </div>
        );
      })}
      <Stage>
        {[0, 1, 2, 3].map((i) => {
          const p = ease(f, arrows[i], 10);
          const a = TX[i] + 150;
          const b = TX[i] + 300;
          return p <= 0 ? null : (
            <g key={i} opacity={p}>
              <line x1={a} y1={510} x2={a + (b - a) * p} y2={510} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
              <path d={`M${b - 20} 494 L${b} 510 L${b - 20} 526`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </Stage>
      <Tag x={1000} y={625} start={t(2, 'multiply all five')} color={VIO}>multiply all 5</Tag>
      <EqSplit x={140} y={650} size={60} parts={[[T`2^{-16}`, t(3, 'two to the minus sixteen')], [T`=\dfrac{1}{2^{16}}`, t(3, 'one over two to the sixteenth')]]} />
    </>
  );
};

const QSmall: React.FC<{ scene: Scene; a1: string; prod: string; choices: boolean }> = ({ scene, a1, prod, choices }) => (
  <>
    <QCard x={140} y={135} w={1200} row a1={a1} prod={prod} start={0} size={50} />
    {choices && <ChoiceGrid x={140} y={350} cols={2} size={50} start={() => 0} />}
    <Countdown scene={scene} seconds={5} x={1620} y={380} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <QSmall scene={scene} a1={T`\dfrac52`} prod={T`a_1a_2a_3a_4a_5`} choices />;
const Try2: SceneComponent = ({ scene }) => <QSmall scene={scene} a1={T`\dfrac{26}{5}`} prod={T`a_1a_2a_3a_4`} choices={false} />;

// the squaring box: 200 px per unit, side 2 + 1/2 = 500 px
const BX = 240;
const BY = 200;
const Piece: React.FC<{ x: number; y: number; w: number; h: number; fill?: number; color: string; cut: number; lift?: number }> = ({ x, y, w, h, fill = INF, color, cut, lift = INF }) => {
  const f = useCurrentFrame();
  const l = ease(f, lift, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${C.ink}`, borderColor: `rgba(33,43,80,${0.75 * ease(f, cut, 10)})`, opacity: 1 - l, transform: `translate(${60 * l}px, ${-50 * l}px)` }}>
      <div style={{ position: 'absolute', inset: 0, background: color, opacity: ease(f, fill, 12) }} />
    </div>
  );
};
const BoxLabel: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, children }) => (
  <Say x={x} y={y} start={start} end={end} size={size} color={color} center>{children}</Say>
);

const Split: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const f = useCurrentFrame();
  const gone = scene.lines[4].from + 8;
  const plus = t(0, 'plus one over two');
  const lift = t(3, 'takes away');
  const lad = [320, 500, 680];
  return (
    <>
      <Win to={gone}>
        <div style={{ position: 'absolute', left: BX, top: BY, width: 500, height: 500, boxSizing: 'border-box', border: `6px solid ${C.ink}`, borderRadius: 6, opacity: ease(f, t(0, 'five over two'), 10) * (1 - ease(f, plus, 10)) }} />
        <Piece x={BX} y={BY} w={400} h={400} color={C.primarySoft} cut={plus} fill={t(1, 'two times two')} />
        <Piece x={BX + 400} y={BY} w={100} h={400} color="#ffe9a8" cut={plus} fill={t(2, 'other two pieces')} lift={lift} />
        <Piece x={BX} y={BY + 400} w={400} h={100} color="#ffe9a8" cut={plus} fill={t(2, 'other two pieces')} lift={lift} />
        <Piece x={BX + 400} y={BY + 400} w={100} h={100} color="#d9ccff" cut={plus} fill={t(1, 'one over two')} />
        <BoxLabel x={BX + 200} y={BY - 76} start={t(0, 'is two')}>2</BoxLabel>
        <BoxLabel x={BX + 450} y={BY - 76} start={plus}>1/2</BoxLabel>
        <BoxLabel x={BX - 60} y={BY + 170} start={t(0, 'is two')}>2</BoxLabel>
        <BoxLabel x={BX - 60} y={BY + 425} start={plus}>1/2</BoxLabel>
        <BoxLabel x={BX + 200} y={BY + 140} start={t(1, 'is four')} size={130}>4</BoxLabel>
        <BoxLabel x={BX + 450} y={BY + 160} start={t(2, "that's one")} size={72} end={lift}>1</BoxLabel>
        <BoxLabel x={BX + 200} y={BY + 410} start={t(2, 'and one')} size={72} end={lift}>1</BoxLabel>
        <Stage>
          <path d={`M${BX + 450} ${BY + 450} L${BX + 540} ${BY + 540}`} stroke={C.muted} strokeWidth={5} fill="none" opacity={ease(f, t(1, 'one over four'), 10)} />
        </Stage>
        <BoxLabel x={BX + 590} y={BY + 540} start={t(1, 'one over four')} size={56} color={VIO}>1/4</BoxLabel>
        <Say x={BX + 520} y={BY + 190} start={lift} end={gone} size={90} color={RED}>− 2</Say>
        <EqSplit x={940} y={160} size={60} parts={[[T`\dfrac52=`, t(0, 'five over two')], ['2', t(0, 'is two')], [T`{}+\dfrac12`, plus]]} />
        <EqSplit x={940} y={330} size={60} parts={[[T`2\times2=`, t(1, 'two times two')], ['4', t(1, 'is four', 1)]]} />
        <EqSplit x={1280} y={330} size={56} parts={[[T`\dfrac12\times\dfrac12=`, t(1, 'one over two')], [T`\dfrac14`, t(1, 'one over four')]]} />
        <EqSplit x={940} y={500} size={60} parts={[[T`2\times\dfrac12`, t(2, 'two times one')], ['=1', t(2, "that's one")]]} />
        <EqSplit x={1420} y={500} size={60} parts={[['1+1', t(2, 'and one')], ['=2', t(2, 'so two')]]} />
        <EqSplit x={940} y={670} size={60} parts={[[T`4+\dfrac14=\dfrac{17}{4}=a_2`, t(3, 'four plus one over four')]]} />
        <TickBadge x={1530} y={675} start={t(3, 'left')} />
      </Win>
      <EqSplit x={140} y={130} size={60} parts={[[T`x\cdot\dfrac1x`, t(4, 'number times')], ['=1', t(4, 'is one')]]} />
      <Say x={560} y={170} start={t(4, 'is one')} color={VIO}>strips: always 1 + 1, and − 2 removes them</Say>
      <Win from={gone}>
        <EqSplit x={140} y={lad[0]} size={56} parts={[[T`a_1=\dfrac52=2+\dfrac12`, gone + 6]]} />
        <EqSplit x={140} y={lad[1]} size={56} parts={[[T`a_2=\dfrac{17}{4}=4+\dfrac14`, gone + 12]]} />
        <EqSplit x={140} y={lad[2]} size={56} parts={[['a_3=', t(5, 'third term')], ['16', t(5, 'sixteen')], [T`{}+\dfrac{1}{16}`, t(5, 'plus')]]} />
        <EqSplit x={1000} y={lad[0]} size={56} parts={[['a_4=', t(6, 'fourth')], ['256', t(6, 'two hundred')], [T`{}+\dfrac{1}{256}`, t(6, 'plus')]]} />
        <EqSplit x={1000} y={lad[1]} size={56} parts={[['a_5=', t(7, 'fifth')], ['65536', t(7, 'sixty five thousand')], [T`{}+\dfrac{1}{65536}`, t(7, 'plus')]]} />
      </Win>
    </>
  );
};

const Chain: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const f = useCurrentFrame();
  const X = xs(140, CAR_W, 20);
  const HELP = [T`2-\dfrac12`, T`4-\dfrac14`, T`16-\dfrac{1}{16}`, T`256-\dfrac{1}{256}`, T`65536-\dfrac{1}{65536}`, T`2^{16}-2^{-16}`, T`2^{32}-2^{-32}`];
  const cues = [t(0, 'two minus one over two'), t(1, 'four minus'), t(2, 'sixteen minus'), t(3, 'two hundred'), t(4, 'sixty five thousand'), t(5, 'two to the'), t(5, 'thirty two')];
  let h = 0;
  cues.forEach((c, i) => { if (f >= c) h = i; });
  const folds = [t(1, 'difference'), t(2, 'together'), t(3, 'fold in'), t(4, 'fold in'), t(5, 'fold in')];
  const r1 = t(5, 'two to the');
  return (
    <>
      <Say x={650} y={220} start={t(0, 'helper')} end={cues[1] - 4} color={VIO}>← helper</Say>
      <Say x={650} y={220} start={cues[1] + 4} color={VIO}>← folded so far</Say>
      <div style={{ position: 'absolute', left: 140, top: 170, width: 480, height: 166, boxSizing: 'border-box', background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, cues[0], 10) }}>
        <Tex tex={HELP[h]} size={56} />
      </div>
      {CARS.map(([big, small], i) => (
        <Car key={i} x={X[i]} y={362} w={CAR_W[i]} big={big} small={small} start={0} fold={folds[i]} toX={260} toY={170} />
      ))}
      <Tag x={1320} y={150} start={t(0, 'multiply')} color={VIO}>extra × (2 − 1/2)</Tag>
      <EqSplit x={140} y={560} size={56} end={t(2, 'and')} parts={[[T`\left(2-\dfrac12\right)\left(2+\dfrac12\right)`, t(1, 'minus times plus')], [T`=2^2-\left(\dfrac12\right)^2`, t(1, 'difference of squares')], [T`=4-\dfrac14`, t(1, 'four minus')]]} />
      <EqSplit x={140} y={560} size={56} end={at(scene, 3, 0)} parts={[[T`\left(4-\dfrac14\right)\left(4+\dfrac14\right)`, t(2, 'together')], [T`=16-\dfrac{1}{16}`, t(2, 'sixteen minus')]]} />
      <EqSplit x={140} y={560} size={56} end={at(scene, 4, 0)} parts={[[T`\left(16-\dfrac{1}{16}\right)\left(16+\dfrac{1}{16}\right)`, t(3, 'fold in')], [T`=256-\dfrac{1}{256}`, t(3, 'two hundred')]]} />
      <EqSplit x={140} y={560} size={56} end={r1} parts={[[T`\left(256-\dfrac{1}{256}\right)\left(256+\dfrac{1}{256}\right)`, t(4, 'fold in')], [T`=65536-\dfrac{1}{65536}`, t(4, 'sixty five thousand')]]} />
      <EqSplit x={140} y={560} size={56} parts={[[T`65536=2^{16}`, r1]]} />
      <EqSplit x={140} y={690} size={56} parts={[[T`\left(2^{16}-2^{-16}\right)\left(2^{16}+2^{-16}\right)`, t(5, 'fold in')], [T`=2^{32}-2^{-32}`, t(5, 'thirty two')]]} />
    </>
  );
};

const Undo: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const f = useCurrentFrame();
  const c = t(2, 'choice c');
  const done = t(2, 'two over three');
  return (
    <>
      <Tag x={1320} y={150} start={0} end={done} color={VIO}>extra × (2 − 1/2)</Tag>
      <EqSplit x={140} y={135} size={56} parts={[[T`2-\dfrac12`, t(0, 'two minus one over two')], [T`=\dfrac32`, t(0, 'three over two')]]} />
      <EqSplit x={140} y={300} size={56} parts={[[T`\left(2-\dfrac12\right)\times a_1a_2a_3a_4a_5=2^{32}-2^{-32}`, t(0, 'extra')]]} />
      <EqSplit x={140} y={490} size={56} parts={[[T`\div\dfrac32`, t(1, 'dividing by')], [T`=\times\dfrac23`, t(1, 'two over three')]]} />
      <EqSplit x={140} y={665} size={56} parts={[[T`a_1a_2a_3a_4a_5=\dfrac23`, done], [T`\left(2^{32}-2^{-32}\right)`, t(2, 'two to the thirty second')]]} />
      <div style={{ position: 'absolute', left: 1080, top: 655, display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 18, padding: '8px 24px', border: `5px solid ${C.green}`, boxShadow: '0 0 36px rgba(33,196,93,0.7)', opacity: ease(f, c, 10), whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>C</span>
        <Tex tex={CHOICES[2]} size={50} />
      </div>
      <Ans x={1720} y={500} value="C" start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: the bars (600 px = 2^31) ----------
const BARX = 400;
const BarRow: React.FC<{ y: number; w: number; color: string; letter: string; start: number; label?: string; labelAt?: number; inside?: boolean; cross?: number; br?: boolean }> = ({ y, w, color, letter, start, label, labelAt = start, inside = false, cross = INF, br = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const dim = 1 - 0.6 * ease(f, cross, 10);
  const bw = Math.max(4, w * ease(f, start, 20));
  return (
    <div style={{ opacity: o * dim }}>
      <div style={{ position: 'absolute', left: 240, top: y, width: 150, textAlign: 'right', fontSize: 52, fontWeight: 900, color: C.muted, lineHeight: '48px' }}>{letter}</div>
      <div style={{ position: 'absolute', left: BARX, top: y, width: bw, height: 48, background: color, borderRadius: 8, overflow: 'hidden', color: '#fff', fontSize: 48, fontWeight: 800, lineHeight: '48px', paddingLeft: inside ? 24 : 0, boxSizing: 'border-box', whiteSpace: 'nowrap' }}>
        {inside && label && <span style={{ opacity: ease(f, labelAt, 10) }}>{label}</span>}
        {br && <><div style={{ position: 'absolute', left: bw - 120, top: -10, width: 16, height: 80, background: C.bg, transform: 'skewX(-25deg)' }} /><div style={{ position: 'absolute', left: bw - 80, top: -10, width: 16, height: 80, background: C.bg, transform: 'skewX(-25deg)' }} /></>}
      </div>
      {!inside && label && <div style={{ position: 'absolute', left: BARX + w + 22, top: y, fontSize: 48, fontWeight: 800, lineHeight: '48px', color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 10) }}>{label}</div>}
      {cross < INF && <div style={{ position: 'absolute', left: 150, top: y, fontSize: 60, lineHeight: '48px', fontWeight: 900, color: RED, opacity: ease(f, cross, 10) }}>✗</div>}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const f = useCurrentFrame();
  const X = xs(140, CAR_W, 20);
  const ex = sq(scene, 1, 'one two four eight sixteen', 'exponents are');
  const top = t(2, 'make two', 1);
  const eqOut = t(6, 'so we want');
  const end8 = lineEnd(scene, 8);
  const Y = { ref: 470, A: 530, B: 590, C: 650, D: 710, E: 770 };
  const EXP = [T`2^{1}`, T`2^{2}`, T`2^{4}`, T`2^{8}`, T`2^{16}`];
  return (
    <>
      <Win to={top}>
        {CARS.map(([big, small], i) => (
          <Car key={i} x={X[i]} y={170} w={CAR_W[i]} big={big} small={small} start={0} dimAt={t(0, 'big part')} />
        ))}
        {EXP.map((e, i) => (
          <div key={i} style={{ position: 'absolute', left: X[i] + CAR_W[i] / 2, top: 350, transform: 'translateX(-50%)', opacity: ease(f, ex[i], 8) }}>
            <Tex tex={e} size={64} color={VIO} />
          </div>
        ))}
        <EqSplit x={140} y={490} size={64} parts={[['1+2+4+8+16', t(1, 'they add')], ['=31', t(1, 'thirty one')]]} />
      </Win>
      <Win from={top}>
        <BarRow y={Y.ref} w={600} color={VIO} letter="2³¹" start={top} />
        <Say x={1030} y={Y.ref - 11} start={t(2, 'pushes')} end={t(4, 'how much')} color={VIO}>→ a bit more</Say>
        <BarRow y={Y.A} w={4} color={BAR} letter="A" start={t(3, 'choice a')} label="far below" labelAt={t(3, 'far below')} cross={t(3, 'both are')} />
        <BarRow y={Y.B} w={480} color={BAR} letter="B" start={t(3, 'choice b')} label="2/5 × 2 = 4/5" labelAt={t(3, 'four over five')} inside cross={t(3, 'both are')} />
        <EqSplit x={140} y={250} size={60} end={t(4, 'how much')} parts={[[T`2^{32}=2\times2^{31}`, t(3, 'choice b')]]} />
        <EqSplit x={140} y={130} size={56} end={eqOut} parts={[[T`\dfrac52=2\times\dfrac54`, t(4, 'two times')]]} />
        <EqSplit x={780} y={130} size={56} end={eqOut} parts={[[T`\dfrac{17}{4}=4\times\dfrac{17}{16}`, t(5, 'four times')]]} />
        <EqSplit x={140} y={300} size={56} end={eqOut} parts={[[T`\dfrac54\times\dfrac{17}{16}=\dfrac{85}{64}`, t(5, 'together')], [T`\approx1\dfrac13`, t(5, 'one and a third')]]} />
        <EqSplit x={1000} y={300} size={56} end={eqOut} parts={[[T`a_3=16\times\dfrac{257}{256}`, t(6, 'other three')], ['\\approx16', t(6, 'barely')]]} />
        <Win from={eqOut}>
          <div style={{ position: 'absolute', left: BARX + 800 - 3, top: 440, height: 400, borderLeft: `6px dashed ${C.green}` }} />
          <EqSplit x={BARX + 800} y={150} center size={60} parts={[[T`\approx1\dfrac13\cdot2^{31}`, eqOut + 4]]} />
        </Win>
        <BarRow y={Y.D} w={1200} color={BAR} letter="D" start={t(7, 'choice d')} label="≈ 2 × 2³¹" inside cross={t(7, 'both are')} />
        <BarRow y={Y.E} w={1360} color={BAR} letter="E" start={t(7, 'choice e')} label="far off screen" labelAt={t(7, 'gigantic')} inside br cross={t(7, 'both are')} />
        <BarRow y={Y.C} w={800} color={C.green} letter="C" start={t(8, 'choice c')} label="2/3 × 2 = 4/3" labelAt={t(8, 'four over three')} />
        <TickBadge x={1720} y={Y.C - 25} start={end8} />
      </Win>
      <Win from={t(9, 'pick this')}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.bg }} />
        <Card x={360} y={300} w={1200} h={260} color={VIO} start={t(9, 'pick this') + 4}>
          <div style={{ padding: '40px 50px', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
            Pick this when…
            <div style={{ fontSize: 50, fontWeight: 800, color: VIO, marginTop: 14 }}>the choices are far apart in size</div>
          </div>
        </Card>
      </Win>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; start: number; letter: string; children: React.ReactNode }> = ({ x, y, w, start, letter, children }) => (
  <Card x={x} y={y} w={w} h={312} start={start} color={RED} bg="#fff6f6">
    <div style={{ position: 'absolute', left: 24, top: -26, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>Choice {letter}</div>
    {children}
  </Card>
);
const AtX: React.FC<{ x: number; y: number; start?: number; children: React.ReactNode }> = ({ x, y, start = 0, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}>{children}</div>;
};
const strike = (s: string) => T`{\color{#ef4343}\cancel{${s}}}`;

const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const out = t(4, 'two over three');
  return (
    <>
      <Win to={out}>
        <TrapCard x={110} y={150} w={860} start={t(0, 'choice a')} letter="A">
          <AtX x={36} y={50} start={t(0, 'choice a')}><Tex tex={strike(CHOICES[0])} size={52} /></AtX>
          <AtX x={36} y={202} start={t(0, 'four terms')}><Tex tex={T`a_1a_2a_3a_4`} size={56} /></AtX>
          <Tag x={400} y={202} start={t(0, 'four terms')} color={RED}>only 4 terms</Tag>
        </TrapCard>
        <TrapCard x={990} y={150} w={880} start={t(1, 'choice e')} letter="E">
          <AtX x={36} y={50} start={t(1, 'choice e')}><Tex tex={strike(CHOICES[4])} size={52} /></AtX>
          <AtX x={36} y={202} start={t(1, 'six terms')}><Tex tex={T`a_1a_2a_3a_4a_5{\color{#ef4343}a_6}`} size={56} /></AtX>
          <Tag x={480} y={202} start={t(1, 'six terms')} color={RED}>6 terms</Tag>
        </TrapCard>
        <TrapCard x={110} y={512} w={860} start={t(2, 'choice d')} letter="D">
          <AtX x={36} y={75} start={t(2, 'choice d')}><Tex tex={strike(CHOICES[3])} size={52} /></AtX>
          <Tag x={36} y={202} start={t(2, 'forgot')} color={RED}>extra × 3/2 still on</Tag>
        </TrapCard>
        <TrapCard x={990} y={512} w={880} start={t(3, 'choice b')} letter="B">
          <AtX x={36} y={50} start={t(3, 'choice b')}><Tex tex={strike(CHOICES[1])} size={52} /></AtX>
          <AtX x={510} y={50} start={t(3, 'five over two')}><Tex tex={strike(T`\div\dfrac52`)} size={52} /></AtX>
            <Tag x={36} y={202} start={t(3, 'first term')} color={RED}>÷ first term, not helper</Tag>
          <AtX x={690} y={50} start={t(3, 'the helper')}><Tex tex={T`\div\dfrac32`} size={52} color={C.green} /></AtX>
        </TrapCard>
      </Win>
      <EqSplit x={960} y={380} center size={64} parts={[[T`\dfrac23\left(4-\dfrac14\right)`, out], [T`=\dfrac23\times\dfrac{15}{4}`, t(4, 'fifteen over four')], [T`=\dfrac52=a_1`, t(4, 'five over two')]]} />
      <TickBadge x={1560} y={410} start={t(4, 'yes')} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const s = t(0, 'twenty six over five');
  return (
    <>
      <Calc x={140} y={170} shows={[{ at: 0, tex: T`\,` }, { at: s, tex: T`\dfrac{26}{5}` }]} />
      <QCard x={720} y={190} w={1120} a1={T`\dfrac{26}{5}`} prod={T`a_1a_2a_3a_4`} start={s - 4} marks={{ a1: s, prod: t(1, 'first four') }} size={58} />
      <Tag x={720} y={560} start={t(0, 'same button')} color={VIO}>same button, new start</Tag>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  const f = useCurrentFrame();
  const X = xs(140, VCAR_W, 20);
  const e = sq(scene, 2, 'two four eight sixteen');
  const l4 = t(4, 'five over twenty four');
  return (
    <>
      <EqSplit x={140} y={125} size={56} parts={[[T`\dfrac{26}{5}`, t(0, 'twenty six')], [T`=5+\dfrac15`, t(0, 'is five')]]} />
      <EqSplit x={900} y={125} size={56} parts={[[T`\text{helper}=`, t(0, 'the helper')], [T`5-\dfrac15`, t(0, 'five minus one over five')], [T`=\dfrac{24}{5}`, t(1, 'twenty four over five')]]} />
      {VCARS.map(([big, small], i) => (
        <Car key={i} x={X[i]} y={290} w={VCAR_W[i]} h={166} big={big} small={small} start={t(1, 'fold in') + i * 6} />
      ))}
      <EqSplit x={140} y={475} size={60} parts={[[T`\text{power }2`, e[0]], [T`\to4`, e[1]], [T`\to8`, e[2]], [T`\to16`, e[3]]]} />
      <EqSplit x={140} y={600} size={58} parts={[[T`\left(5-\dfrac15\right)a_1a_2a_3a_4=`, t(2, 'we get')], [T`5^{16}-5^{-16}`, t(2, 'five to the')]]} />
      <EqSplit x={1180} y={605} size={60} end={l4} parts={[[T`\div`, t(3, 'divide')], [T`\dfrac{24}{5}`, t(3, 'twenty four')], [T`=\,?`, t(3, 'the answer')]]} />
      <div style={{ position: 'absolute', left: 1150, top: 595, opacity: ease(f, l4, 10), background: C.card, border: `5px solid ${C.green}`, borderRadius: 24, padding: '8px 30px', boxShadow: '0 0 36px rgba(33,196,93,0.6)', whiteSpace: 'nowrap' }}>
        <Tex tex={T`\dfrac{5}{24}\left(5^{16}-5^{-16}\right)`} size={64} />
      </div>
      <Sequence from={lineEnd(scene, 4)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, k = 0, o = 0) => wf(scene, i, p, k, o);
  return (
    <>
      <EqSplit x={300} y={160} size={66} parts={[[T`\left(x+\dfrac1x\right)^2`, t(0, 'square a number')], ['{}-2', t(0, 'take away two')], [T`=x^2+\dfrac{1}{x^2}`, t(0, 'the same shape')]]} />
      <BoxL x={270} y={135} w={1010} h={260} start={t(0, 'the same shape')} />
      <EqSplit x={300} y={425} size={62} parts={[[T`\left(x-\dfrac1x\right)\left(x+\dfrac1x\right)`, t(1, 'multiply by')], [T`=x^2-\dfrac{1}{x^2}`, t(1, 'let the chain')]]} />
      <EqSplit x={300} y={630} size={62} parts={[[T`\div\left(x-\dfrac1x\right)`, t(1, 'divide that helper')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-chain': Chain,
  'sol1-undo': Undo,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the calculator and the tape, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Square. Minus 2.', <span style={{ color: C.red }}>Repeat.</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 10 }}>
        <CalcFig scale={0.6} shows={[{ at: 0, tex: T`\dfrac52` }]} />
      </div>
      <div style={{ position: 'absolute', left: 330, top: 0, width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', fontWeight: 900 }}>
        {[T`\dfrac52`, T`\dfrac{17}{4}`, '?', '?', '?'].map((x, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {i > 0 && <span style={{ color: C.primary, fontSize: 30, lineHeight: 1, margin: '2px 0' }}>↓</span>}
            <Tex tex={x} size={36} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 560, width: 660, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={T`a_1a_2a_3a_4a_5=\,?`} size={58} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
