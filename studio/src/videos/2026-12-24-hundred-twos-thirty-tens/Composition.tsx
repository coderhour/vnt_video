import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hundred-twos-thirty-tens';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet; // a, and the base 2
const BLU = '#2f6fe0'; // b, and the base 10
const ORG = '#dd6b00'; // c, and the base 3
const TEAL = '#0a9d69'; // the base 7
const RED = C.red;
const LIT = '255, 208, 74';

const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of word `skip` of a spoken phrase in line i (words.json); throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Lit = [number, number];
const litAt = (f: number, l?: Lit) => (l ? ease(f, l[0], 8) * (1 - ease(f, l[1], 8)) : 0);
/** A power whose base and exponent can light up on their own. */
const Pow: React.FC<{ name?: string; b: number; e: number; size: number; color: string; lb?: Lit; le?: Lit; eAt?: number }> = ({ name, b, e, size, color, lb, le, eAt = -INF }) => {
  const f = useCurrentFrame();
  const glow = (k: number): React.CSSProperties => ({ background: `rgba(${LIT}, ${0.75 * k})`, borderRadius: 12, padding: '0 6px', display: 'inline-block', lineHeight: 1.02 });
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', color }}>
      {name && <span style={{ marginRight: size * 0.2 }}><Tex tex={`${name} =`} size={size} /></span>}
      <span style={glow(litAt(f, lb))}><Tex tex={`${b}`} size={size} /></span>
      <span style={{ ...glow(litAt(f, le)), transform: `translateY(${-size * 0.42}px)`, marginLeft: -7, opacity: eAt < 0 ? 1 : ease(f, eAt, 8) }}><Tex tex={`${e}`} size={Math.max(42, size * 0.62)} /></span>
    </span>
  );
};

const Box: React.FC<{ x: number; y: number; start?: number; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -100, end = INF, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

type Part = [React.ReactNode, number];
/** Parts on one line, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 64, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.26, alignItems: 'center', color, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>; // straight cuts, so nothing blinks
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Tile: React.FC<{ v: number | string; color: string; w?: number; h?: number }> = ({ v, color, w = 58, h = 58 }) => (
  <div style={{ width: w, height: h, borderRadius: 12, background: color, color: '#fff', fontSize: Math.max(48, h * 0.62), fontWeight: 900, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{v}</div>
);

/** Many equal factors: a run of tiles (3 groups, an ellipsis, the last group) that gathers into groups; each group folds into its value. */
const Groups: React.FC<{ y: number; n: number; cols: number; v: number; tw: number; th: number; color: string; gather: number; fold: number; out: number; cx?: number; only?: boolean }> = ({ y, n, cols, v, tw, th, color, gather, fold, out, cx = 960, only = false }) => {
  const f = useCurrentFrame();
  const g = ease(f, gather, 24), k = ease(f, fold, 16), kv = ease(f, fold + 5, 12);
  const GAP = 8, PAD = 14, DOTS = 96;
  const gw = cols * tw + (cols - 1) * GAP, rows = Math.ceil(n / cols), gh = rows * th + (rows - 1) * GAP;
  const pitch = gw + GAP + g * (2 * PAD + 26 - GAP);
  const xs = only ? [0] : [0, pitch, 2 * pitch, 3 * pitch + DOTS];
  const total = xs[xs.length - 1] + gw, x0 = cx - total / 2;
  return (
    <>
      {xs.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + x - PAD, top: y, width: gw + 2 * PAD, height: gh + 2 * PAD, boxSizing: 'border-box' }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 20, border: `5px solid ${color}`, background: '#fff', opacity: g }} />
          <div style={{ position: 'absolute', left: PAD, top: PAD, width: gw, display: 'flex', flexWrap: 'wrap', gap: GAP, opacity: 1 - k, transform: `scale(${1 - 0.5 * k})` }}>
            {Array.from({ length: n }, (_, j) => <Tile key={j} v={v} color={color} w={tw} h={th} />)}
          </div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontSize: 72, fontWeight: 900, opacity: kv, transform: `scale(${0.6 + 0.4 * kv})` }}>{out}</div>
        </div>
      ))}
      {!only && <div style={{ position: 'absolute', left: x0 + 2 * pitch + gw + (pitch - gw + DOTS) / 2, top: y + PAD + gh / 2, transform: 'translate(-50%, -50%)', fontSize: 80, fontWeight: 900, lineHeight: 1, color }}>⋯</div>}
    </>
  );
};

// ---------- the question ----------
type P3 = { name?: string; b: number; e: number; color: string; word: string };
const Q: P3[] = [
  { name: 'a', b: 2, e: 100, color: VIO, word: '100 twos' },
  { name: 'b', b: 10, e: 30, color: BLU, word: '30 tens' },
  { name: 'c', b: 3, e: 60, color: ORG, word: '60 threes' },
];
const V3: P3[] = [
  { b: 2, e: 60, color: VIO, word: '' },
  { b: 3, e: 40, color: ORG, word: '' },
  { b: 7, e: 20, color: TEAL, word: '' },
];
const [A3, B3, C3] = Q;
const nc: Record<string, string> = { a: VIO, b: BLU, c: ORG };
const nm = (s: string, white = false) => s.replace(/[abc]/g, (m) => (white ? m : T`\textcolor{${nc[m]}}{${m}}`));

const QCard: React.FC<{ y?: number; start?: number; m?: number[] }> = ({ y = 130, start = -100, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const eq = (i: number) => (
    <span style={{ background: `rgba(${LIT}, ${0.6 * ease(f, m[i], 10)})`, borderRadius: 12, padding: '0 8px' }}><Tex tex={T`${nm(Q[i].name!)} = ${Q[i].b}^{${Q[i].e}}`} size={54} /></span>
  );
  return (
    <div style={{ position: 'absolute', left: 84, top: y, width: 1752, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.45, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      Let {eq(0)}, {eq(1)} and {eq(2)}. Which is true?
    </div>
  );
};

const CHS = ['a < c < b', 'b < a < c', 'b < c < a', 'c < a < b', 'c < b < a'];
const ANS = 4;
const ChoiceRow: React.FC<{ y: number; pulses?: number[]; greenAt?: number; bad?: { i: number; from: number; to: number; strike: number }[] }> = ({ y, pulses = [], greenAt = INF, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 84, top: y, display: 'flex', gap: 18 }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const green = i === ANS && f >= greenAt;
        const b = bad.find((t) => t.i === i);
        const on = b && f >= b.from && f < b.to;
        const st = b ? ease(f, b.strike, 12) : 0;
        const line = green ? OK : on ? RED : p > 0.01 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'relative', width: 336, height: 84, boxSizing: 'border-box', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.05 * p + (green ? 0.05 * Math.min(1, pop(f, greenAt)) : 0)})`, opacity: b && !on && st > 0 ? 0.5 : 1 }}>
            <span style={{ width: 56, height: 56, borderRadius: '50%', background: green ? '#fff' : on ? RED : C.line, color: green ? OK : on ? '#fff' : '#5d6473', fontSize: 48, lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[i]}</span>
            <Tex tex={nm(c, green)} size={44} />
            {green && <span style={{ position: 'absolute', right: -24, top: -34, width: 60, height: 60, borderRadius: '50%', background: '#fff', border: `5px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 48, lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>}
            {st > 0 && <div style={{ position: 'absolute', left: 86, width: 234 * st, top: 34, height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

/** The three products as factor tiles; in the question the power appears under each. */
const CX = [340, 960, 1580];
const FactorCards: React.FC<{ y: number; h: number; pulses?: number[]; eq?: number[]; w?: number; xs?: number[]; eqSize?: number }> = ({ y, h, pulses = [], eq = [INF, INF, INF], w = 560, xs = CX, eqSize = 76 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Q.map((q, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const tw = q.b === 10 ? 72 : 60;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', overflow: 'hidden', background: C.card, borderRadius: 28, border: `5px solid ${q.color}`, transform: `scale(${1 + 0.05 * p})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ marginTop: 26, display: 'flex', gap: w < 500 ? 6 : 10, justifyContent: 'center', alignItems: 'center' }}>
              {[0, 1, 2].map((j) => <Tile key={j} v={q.b} color={q.color} w={tw} h={64} />)}
              <span style={{ fontSize: 60, fontWeight: 900, lineHeight: 1, color: q.color }}>⋯</span>
              <Tile v={q.b} color={q.color} w={tw} h={64} />
            </div>
            <div style={{ marginTop: 14, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.25, color: q.color }}>{q.word}</div>
            <div style={{ marginTop: 14, textAlign: 'center', opacity: ease(f, eq[i], 10) }}><Pow {...q} size={eqSize} /></div>
          </div>
        );
      })}
    </>
  );
};
const Slots: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <Box x={960} y={y} center start={start}>
    <span style={{ fontSize: 56, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>smallest <span style={{ color: RED, fontWeight: 900, margin: '0 24px' }}>? &lt; ? &lt; ?</span> largest</span>
  </Box>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 0, 'a hundred'), wf(scene, 0, 'thirty tens'), wf(scene, 0, 'sixty threes')];
  return (
    <>
      {CX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 100, top: 180, width: 200, textAlign: 'center', fontSize: 190, fontWeight: 900, lineHeight: 1, color: Q[i].color, transform: `translateY(${-10 * Math.sin(f / 9 + i)}px)` }}>?</div>
      ))}
      <FactorCards y={410} h={232} pulses={t} />
      <Slots y={762} start={wf(scene, 0, 'can you')} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = [wf(scene, 1, 'two to the'), wf(scene, 1, 'ten to the'), wf(scene, 1, 'three to the')];
  const pulses = [wf(scene, 3, 'is it a c', 2), wf(scene, 3, 'b a c'), wf(scene, 3, 'b c a'), wf(scene, 4, 'c a b'), wf(scene, 4, 'c b a')];
  return (
    <>
      <QCard m={eq} />
      <ChoiceRow y={262} pulses={pulses} />
      <FactorCards y={410} h={232 + 98 * ease(f, 0, 12)} eq={eq} />
      <Slots y={762} start={-100} />
    </>
  );
};

/** The three powers on cards; bases and exponents light up on their words. */
const PowCards: React.FC<{ items: P3[]; y: number; h?: number; w?: number; xs?: number[]; size?: number; lb?: Lit; le?: Lit; show?: number[] }> = ({ items, y, h = 140, w = 460, xs = CX, size = 84, lb, le, show = [-100, -100, -100] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((q, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i] - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${q.color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          {f < show[i] ? <span style={{ fontSize: 90, fontWeight: 900, color: q.color }}>?</span> : <div style={{ opacity: ease(f, show[i], 8), paddingTop: size * 0.2 }}><Pow {...q} size={size} lb={lb} le={le} /></div>}
        </div>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const tb = wf(scene, 1, 'bases'), te = wf(scene, 1, 'exponents');
  return (
    <>
      <QCard />
      <ChoiceRow y={262} />
      <PowCards items={Q} y={390} lb={[tb, te - 4]} le={[te, wf(scene, 1, 'we need')]} />
      <Win to={L2}>
        <EqSplit x={960} y={585} center parts={[[<Pow key="p" b={2} e={100} size={76} color={VIO} />, wf(scene, 0, 'two to the')], [T`\textcolor{${VIO}}{= 2 \times 2 \times 2 \times \cdots \times 2}`, wf(scene, 0, 'means')]]} size={76} />
        <Chip x={1090} y={715} center start={wf(scene, 0, 'one hundred twos')} color={VIO} size={56}>100 twos multiplied</Chip>
      </Win>
      <Win from={L2}>
        <Chip x={530} y={590} center start={L2} color={C.ink} soft size={56}>different bases</Chip>
        <Chip x={1390} y={590} center start={te} color={C.ink} soft size={56}>different exponents</Chip>
        <Chip x={960} y={715} center start={wf(scene, 1, 'fair way')} color={VIO} size={56}>a fair way to compare?</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow y={262} />
    <FactorCards y={430} h={330} w={410} xs={[289, 717, 1145]} eq={[-100, -100, -100]} eqSize={72} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.94)', transformOrigin: '1620px 600px' }}><Countdown scene={scene} seconds={5} x={1620} y={604} tick={TICK} /></div>
  </>
);

// ---------- solution 1 ----------
/** Two powers with one exponent, stacked: first the exponents match, then the bases decide. */
const Versus: React.FC<{ top: P3; bot: P3; le: Lit; lb: Lit; y?: number }> = ({ top, bot, le, lb, y = 150 }) => (
  <>
    {[top, bot].map((q, i) => (
      <div key={i} style={{ position: 'absolute', left: 120, top: y + i * 190, width: 760, height: 165, boxSizing: 'border-box', background: C.card, border: `5px solid ${q.color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 12 }}>
        <Pow {...q} size={104} le={le} lb={lb} />
      </div>
    ))}
  </>
);
const c9: P3 = { name: 'c', b: 9, e: 30, color: ORG, word: '' };
const a1024: P3 = { name: 'a', b: 1024, e: 10, color: VIO, word: '' };
const b1000: P3 = { name: 'b', b: 1000, e: 10, color: BLU, word: '' };

const Pairs: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const t30 = wf(scene, 0, 'thirty'), t60 = wf(scene, 0, 'sixty');
  const fold = wf(scene, 2, 'is nine', 1);
  return (
    <>
      <Win to={L4}>
        {[B3, C3].map((q, i) => (
          <div key={i} style={{ position: 'absolute', left: [340, 1020][i], top: 140, width: 560, height: 150, boxSizing: 'border-box', background: C.card, border: `5px solid ${q.color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 18 }}>
            <Pow {...q} size={92} le={[[t30, t60][i], at(scene, 1, 0.45)]} />
          </div>
        ))}
        <Groups y={370} n={2} cols={2} v={3} tw={96} th={96} color={ORG} gather={wf(scene, 1, 'into pairs')} fold={fold} out={9} />
        <Box x={960} y={525} center end={wf(scene, 1, 'thirty pairs')}><span style={{ fontSize: 60, fontWeight: 900, color: ORG }}>60 threes</span></Box>
        <Chip x={960} y={525} center start={wf(scene, 1, 'thirty pairs')} end={wf(scene, 2, 'thirty copies')} color={ORG} size={56}>30 pairs</Chip>
        <Chip x={960} y={525} center start={wf(scene, 2, 'thirty copies')} color={ORG} size={56}>30 nines multiplied</Chip>
        <EqSplit x={330} y={690} parts={[[T`3 \times 3`, wf(scene, 2, 'three times')], [T`= \textcolor{${ORG}}{9}`, fold]]} size={84} />
        <Box x={1080} y={690} start={wf(scene, 2, 'nine to the')}><Pow {...c9} size={100} /></Box>
      </Win>
      <Win from={L4}>
        <Versus top={c9} bot={B3} le={[wf(scene, 3, 'same exponent'), wf(scene, 3, 'so just')]} lb={[wf(scene, 3, 'bases'), INF]} />
        <Chip x={1330} y={190} center start={wf(scene, 3, 'same exponent')} color={C.ink} soft size={56}>same exponent</Chip>
        <EqSplit x={1330} y={350} center parts={[[T`\textcolor{${ORG}}{9}`, wf(scene, 3, 'nine is')], [T`<`, wf(scene, 3, 'less than')], [T`\textcolor{${BLU}}{10}`, wf(scene, 3, 'ten')]]} size={110} />
        <EqSplit x={960} y={610} center parts={[[nm('c'), wf(scene, 4, 'c is')], [T`<`, wf(scene, 4, 'less than')], [nm('b'), wf(scene, 4, 'b')]]} size={150} />
      </Win>
    </>
  );
};

const Fact: React.FC<{ x: number; y: number; b: number; e: number; v: string; color: string; t1: number; t2: number; size?: number }> = ({ x, y, b, e, v, color, t1, t2, size = 72 }) => (
  <EqSplit x={x} y={y} parts={[[<Pow key="p" b={b} e={e} size={size} color={color} />, t1], [T`\textcolor{${color}}{= ${v}}`, t2]]} size={size} />
);

const Tens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const end = lineEnd(scene, 5);
  const cut = w(4, 'from smallest'); // holds 'a > b' on screen for 2 s
  const slide = ease(f, cut, 36);
  const t1024 = L(3) + 57; // words.json is 22 frames late here; read from the waveform
  const tc = w(5, 'c b a'); // the pair stays until 'c', so nothing blinks
  return (
    <>
      <Win to={L(3)}>
        <div style={{ position: 'absolute', left: 0, top: 130, width: 1920 }}>
          {[A3, B3].map((q, i) => (
            <div key={i} style={{ position: 'absolute', left: [120, 640][i], top: 0, width: 480, height: 130, boxSizing: 'border-box', background: C.card, border: `5px solid ${q.color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 14, transform: `scale(${1 + 0.05 * Math.sin(Math.PI * ease(f, w(0, ['a and b', 'and b'][i], i), 26))})` }}>
              <Pow {...q} size={80} />
            </div>
          ))}
        </div>
        <Chip x={1240} y={152} start={-100} color={OK} soft size={56}>so far: <Tex tex={nm('c < b')} size={54} /></Chip>
      </Win>
      {/* L1: one group of ten twos */}
      <Win to={L(1)}>
        <Groups only y={350} n={10} cols={5} v={2} tw={84} th={84} color={VIO} gather={-100} fold={w(0, 'make one', 1)} out={1024} />
        <Chip x={960} y={575} center start={w(0, 'ten twos')} color={VIO} soft size={56}>10 twos multiplied</Chip>
        <Box x={330} y={400} start={w(0, 'handy fact')}><span style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>handy fact</span></Box>
        <EqSplit x={960} y={700} center parts={[[<Pow key="p" b={2} e={10} size={92} color={VIO} />, w(0, 'ten twos')], [T`\textcolor{${VIO}}{= 1024}`, w(0, 'make one', 1)]]} size={92} />
      </Win>
      {/* L2, L3: ten groups each */}
      <Win from={L(1)} to={L(3)}>
        <Groups y={285} n={10} cols={5} v={2} tw={58} th={58} color={VIO} gather={w(1, 'ten groups')} fold={w(1, 'so a', 1)} out={1024} />
        <Chip x={120} y={460} start={w(1, 'ten groups')} color={VIO} size={52}>10 groups</Chip>
        <Box x={560} y={445} start={w(1, 'one thousand')}><Pow {...a1024} size={80} /></Box>
        <Fact x={1230} y={452} b={2} e={10} v="1024" color={VIO} t1={-100} t2={-100} />
        <Win from={L(2)}>
          <Groups y={600} n={3} cols={3} v={10} tw={90} th={78} color={BLU} gather={w(2, 'ten groups')} fold={w(2, 'so b', 1)} out={1000} />
          <Chip x={120} y={750} start={w(2, 'ten groups')} color={BLU} size={52}>10 groups</Chip>
          <Box x={560} y={735} start={w(2, 'one thousand', 0, 1)}><Pow {...b1000} size={80} /></Box>
          <Fact x={1230} y={742} b={10} e={3} v="1000" color={BLU} t1={w(2, 'three tens')} t2={w(2, 'one thousand')} />
        </Win>
      </Win>
      {/* L4: compare the bases */}
      <Win from={L(3)} to={cut}>
        <Versus top={a1024} bot={b1000} le={[w(3, 'same exponent'), t1024]} lb={[t1024, INF]} />
        <Chip x={1380} y={190} center start={w(3, 'same exponent')} color={C.ink} soft size={56}>same exponent</Chip>
        <EqSplit x={1380} y={350} center parts={[[T`\textcolor{${VIO}}{1024}`, t1024], [T`>`, w(3, 'more than')], [T`\textcolor{${BLU}}{1000}`, w(3, 'one thousand', 0, 1)]]} size={92} />
        <EqSplit x={960} y={620} center parts={[[nm('a > b'), w(3, 'greater than')], [T`\Rightarrow\ ${nm('b < a')}`, w(3, 'than b', 1)]]} size={110} />
      </Win>
      {/* L5, L6: the order */}
      <Win from={cut}>
        <Confetti x={960} y={380} start={end} seed={4} />
        <Win to={tc}>
          <Box x={960 - 480 + 250 * slide} y={210} center><Tex tex={nm('c < b')} size={110} /></Box>
          <Box x={960 + 480 - 250 * slide} y={210} center><Tex tex={nm('b < a')} size={110} /></Box>
          <Slots y={450} start={cut} />
        </Win>
        <Win from={tc}>
          <EqSplit x={960} y={210} center parts={[[nm('c'), tc - 10], [T`< ${nm('b')}`, w(5, 'c b a', 1)], [T`< ${nm('a')}`, w(5, 'c b a', 2)]]} size={170} />
          <Box x={960} y={450} center><span style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.2 }}>from smallest to largest</span></Box>
        </Win>
        <ChoiceRow y={620} greenAt={w(5, 'choice e', 1)} />
        <Chime start={end} />
      </Win>
    </>
  );
};

// ---------- one exponent for all three (solution 2 and the variant) ----------
type TR = P3 & { n: number; cols: number; val: number; pow: number; lit: number; group: number; tiles: number; value: number };
const RY = [130, 282, 434];
const Table: React.FC<{ rows: TR[]; count: number; litEnd: number; again?: number; lb?: Lit }> = ({ rows, count, litEnd, again = INF, lb }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: RY[i], width: 1680, height: 142, boxSizing: 'border-box', background: C.card, border: `5px solid ${r.color}`, borderRadius: 26 }}>
          <div style={{ position: 'absolute', left: 36, top: 22 }}><Pow {...r} size={74} le={f < again ? [r.lit, litEnd] : [again, INF]} /></div>
          <div style={{ position: 'absolute', left: 440, top: 34, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, r.group, 10) }}>{count} groups of</div>
          <div style={{ position: 'absolute', left: 820, top: 0, height: 132, width: 330, display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, width: r.cols * (r.b === 10 ? 78 : 58) + (r.cols - 1) * 6, opacity: ease(f, r.tiles, 10) }}>
              {Array.from({ length: r.n }, (_, j) => <Tile key={j} v={r.b} color={r.color} w={r.b === 10 ? 78 : 58} h={56} />)}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 1180, top: 22, display: 'flex', alignItems: 'center', gap: 16, color: r.color, opacity: ease(f, r.value, 10) }}>
            {/* '=' waits for the exponent: "2^60 … = 8" would be false */}
            <span style={{ opacity: ease(f, r.value + 24, 8) }}><Tex tex="=" size={74} /></span><Pow b={r.val} e={r.pow} size={74} color={r.color} lb={lb} eAt={r.value + 24} />
          </div>
        </div>
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const g = w(1, 'ten groups');
  const L2 = at(scene, 1);
  // late or bunched in words.json, so read from the waveform (brief.md): "thirty" L2+44, "one thousand twenty-four" L3+91, "one thousand" L3+251
  const lit = [L2 + 1, L2 + 44, w(1, 'sixty')];
  const row = (q: P3, i: number, n: number, cols: number, val: number, tiles: number, value: number): TR => ({ ...q, n, cols, val, pow: 10, lit: lit[i], group: g, tiles, value });
  return (
    <>
      <Table count={10} litEnd={g} again={w(5, 'exponents')} lb={[at(scene, 4), at(scene, 5)]} rows={[
        row(A3, 0, 10, 5, 1024, w(2, 'ten twos'), at(scene, 2) + 91),
        row(B3, 1, 3, 3, 1000, w(2, 'three tens'), at(scene, 2) + 251),
        row(C3, 2, 6, 3, 729, w(3, 'six threes'), w(3, 'seven hundred')),
      ]} />
      <Chip x={960} y={640} center start={w(0, 'same exponent')} end={at(scene, 3)} color={VIO} size={60}>same exponent for all three</Chip>
      <Win from={at(scene, 3)} to={at(scene, 5)}>
        <EqSplit x={960} y={735} center parts={[[<Pow key="p" b={3} e={6} size={76} color={ORG} />, w(3, 'three to the')], [T`\textcolor{${ORG}}{= 729}`, w(3, 'seven hundred')]]} size={76} />
      </Win>
      <EqSplit x={140} y={605} parts={[[T`\textcolor{${ORG}}{729}`, w(4, 'seven hundred')], [T`<`, w(4, 'less than')], [T`\textcolor{${BLU}}{1000}`, w(4, 'one thousand')], [T`<`, w(4, 'less than', 0, 1)], [T`\textcolor{${VIO}}{1024}`, w(4, 'one thousand', 0, 2)]]} size={80} />
      <EqSplit x={1180} y={600} parts={[[nm('c'), w(4, 'c b a')], [T`< ${nm('b')}`, w(4, 'c b a', 1)], [T`< ${nm('a')}`, w(4, 'c b a', 2)]]} size={92} />
      <Chip x={960} y={740} center start={at(scene, 5)} color={VIO} size={52}>A shared factor in the exponents? Use this way.</Chip>
    </>
  );
};

// ---------- traps ----------
const Panel: React.FC<{ x: number; start: number; dimAt?: number; ch: number; head: string; children: React.ReactNode }> = ({ x, start, dimAt = INF, ch, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 260, width: 866, height: 420, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: 1 - 0.45 * ease(f, dimAt, 10) }}>
      <div style={{ position: 'absolute', left: 28, top: 22, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
        <span style={{ width: 70, height: 70, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[ch]}</span>{head}
      </div>
      {children}
    </div>
  );
};
const three = (lb?: Lit, le?: Lit) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'space-evenly' }}>{Q.map((q) => <Pow key={q.b} b={q.b} e={q.e} color={q.color} size={92} lb={lb} le={le} />)}</div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const [, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const X1 = 84, X2 = 970;
  const both = w(2, 'the exponent', 1);
  const wrong = w(3, "it's a little");
  return (
    <>
      <ChoiceRow y={140} greenAt={-100} bad={[
        { i: 0, from: 0, to: L2, strike: w(0, 'what') },
        { i: 2, from: L2, to: L3, strike: w(1, 'what') },
        { i: 3, from: L4, to: L5, strike: wrong },
        { i: 1, from: L5, to: INF, strike: w(4, 'but c') },
      ]} />
      <Win to={L4}>
        <Panel x={X1} start={-100} ch={0} head="only the bases">
          {three([w(0, 'bases'), INF], [both, INF])}
          <EqSplit x={427} y={262} center parts={[[T`\textcolor{${VIO}}{2}`, w(0, 'two three')], [T`< \textcolor{${ORG}}{3}`, w(0, 'three ten')], [T`< \textcolor{${BLU}}{10}`, w(0, 'ten')]]} size={92} />
        </Panel>
        <Panel x={X2} start={L2} ch={2} head="only the exponents">
          {three([w(2, 'base'), INF], [w(1, 'exponents'), INF])}
          <EqSplit x={427} y={262} center parts={[[T`\textcolor{${BLU}}{30}`, w(1, 'thirty')], [T`< \textcolor{${ORG}}{60}`, w(1, 'sixty')], [T`< \textcolor{${VIO}}{100}`, L2 + 224]]} size={92} />
        </Panel>
        <Chip x={960} y={725} center start={L3} color={VIO} size={60}>The base and the exponent work together</Chip>
      </Win>
      <Win from={L4}>
        <Panel x={X1} start={-100} ch={3} head="swaps a and b">
          <Box x={427} y={190} center end={w(3, 'two to the')}><Tex tex={nm(CHS[3])} size={110} /></Box>
          <Fact x={40} y={125} b={2} e={10} v="1024" color={VIO} t1={w(3, 'two to the')} t2={w(3, 'two to the') + 14} size={92} />
          <EqSplit x={40} y={270} parts={[[T`1024 < 1000\,?`, w(3, 'less than')]]} size={92} />
          <div style={{ position: 'absolute', left: 34, top: 330, width: 600 * ease(f, wrong, 14), height: 10, borderRadius: 5, background: RED }} />
        </Panel>
        <Panel x={X2} start={L5} ch={1} head="puts c on top">
          <EqSplit x={40} y={125} parts={[[<Pow key="c" {...c9} size={80} />, w(4, 'nine to the')], [<span key="s" style={{ marginLeft: 20 }}><Pow {...B3} size={80} /></span>, w(4, 'ten to the')]]} size={80} />
          <EqSplit x={40} y={265} parts={[[T`9 < 10`, w(4, 'ten to the')], [T`\Rightarrow\ ${nm('c < b')}`, w(4, 'ten to the') + 16]]} size={92} />
          <Box x={427} y={190} center end={w(4, 'c is less')}><Tex tex={nm(CHS[1])} size={110} /></Box>
          <Box x={427} y={190} center start={w(4, 'c is less')} end={w(4, 'nine to the')}><Tex tex={nm('c < b')} size={110} /></Box>
        </Panel>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={960} y={140} center start={-100} color={C.primary} size={64}>Your turn!</Chip>
      <PowCards items={V3} y={300} h={260} w={520} size={140} show={[wf(scene, 1, 'two to the'), wf(scene, 1, 'three to the'), wf(scene, 1, 'seven to the')]} />
      <Slots y={660} start={-100} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={120} y={150} start={-100} color={C.primary} size={60}>Your turn!</Chip>
    <PowCards items={V3} y={340} h={230} w={400} xs={[284, 702, 1120]} size={112} />
    <div style={{ position: 'absolute', left: 84, top: 640, width: 1236, textAlign: 'center', fontSize: 56, fontWeight: 800 }}>smallest <span style={{ color: RED, fontWeight: 900, margin: '0 24px' }}>? &lt; ? &lt; ?</span> largest</div>
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const g = w(0, 'twenty groups');
  const lit = [w(0, 'sixty'), w(0, 'forty'), w(0, 'twenty')];
  const row = (i: number, n: number, val: number, tiles: number, value: number): TR => ({ ...V3[i], n, cols: n, val, pow: 20, lit: lit[i], group: g, tiles, value });
  const end = lineEnd(scene, 4);
  return (
    <>
      <Confetti x={960} y={600} start={end} seed={8} />
      <Table count={20} litEnd={g} lb={[at(scene, 3), at(scene, 4)]} rows={[
        row(0, 3, 8, w(1, 'three twos'), w(1, 'eight')),
        row(1, 2, 9, w(1, 'two threes'), w(1, 'nine')),
        row(2, 1, 7, w(2, 'single seven'), w(2, 'single seven', 1)),
      ]} />
      <Chip x={960} y={640} center start={g} end={at(scene, 3)} color={VIO} size={60}>20 groups each</Chip>
      <EqSplit x={960} y={590} center parts={[[T`\textcolor{${TEAL}}{7}`, w(3, 'seven')], [T`<`, w(3, 'less than')], [T`\textcolor{${VIO}}{8}`, w(3, 'eight')], [T`<`, w(3, 'less than', 0, 1)], [T`\textcolor{${ORG}}{9}`, w(3, 'nine')]]} size={84} />
      <EqSplit x={960} y={704} center color={OK} parts={[
        [<Pow key="7" b={7} e={20} size={100} color={OK} />, w(4, 'seven to the')],
        [T`<`, w(4, 'two to the')], [<Pow key="2" b={2} e={60} size={100} color={OK} />, w(4, 'two to the')],
        [T`<`, w(4, 'three to the')], [<Pow key="3" b={3} e={40} size={100} color={OK} />, w(4, 'three to the')],
      ]} size={100} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const te = wf(scene, 0, 'same exponent'), tb = wf(scene, 0, 'then just');
  return (
    <>
      <Win to={L2}>
        <Box x={960} y={150} center><span style={{ fontSize: 76, fontWeight: 900 }}>Comparing big powers</span></Box>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60 }}>
          <Pow {...c9} name={undefined} size={170} le={[te, INF]} lb={[tb, INF]} /><Tex tex="<" size={150} /><Pow {...B3} name={undefined} size={170} le={[te, INF]} lb={[tb, INF]} />
        </div>
        <Chip x={560} y={650} center start={te} color={C.ink} soft size={60}>1. same exponent</Chip>
        <Chip x={1380} y={650} center start={tb} color={VIO} size={60}>2. compare the bases</Chip>
      </Win>
      <Win from={L2}>
        <Box x={960} y={150} center><span style={{ fontSize: 76, fontWeight: 900 }}>Keep in mind</span></Box>
        <Groups only y={310} n={10} cols={5} v={2} tw={92} th={92} color={VIO} gather={-100} fold={INF - 100} out={1024} />
        <EqSplit x={960} y={575} center parts={[[<Pow key="p" b={2} e={10} size={110} color={VIO} />, wf(scene, 1, 'ten twos')], [T`\textcolor{${VIO}}{= 1024}`, wf(scene, 1, 'make')]]} size={110} />
        <Box x={960} y={750} center start={wf(scene, 1, 'just over')}><span style={{ fontSize: 60, fontWeight: 900 }}>just over 1000</span></Box>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy grouping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-pairs': Pairs, 'sol1-tens': Tens, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the three powers at equal size in one row; no order, no 1024, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Is', <span key="b" style={{ color: RED }}>Biggest?</span>]}>
    <div style={{ display: 'flex', gap: 14 }}>
      {Q.map((q) => (
        <div key={q.b} style={{ width: 206, height: 260, boxSizing: 'border-box', background: C.card, border: `6px solid ${q.color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 24 }}>
          <Pow b={q.b} e={q.e} size={84} color={q.color} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);
