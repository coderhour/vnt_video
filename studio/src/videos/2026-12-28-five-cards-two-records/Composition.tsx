import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-five-cards-two-records';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const GOLD = '#f5b301';
const SLATE = '#94a3b8';
const VIO = '#7b61ff';
const RED = '#ef4343';
const OK = '#21c45d';
const INK = '#1e293b';
const BACK = '#3b4a7a';
const INF = 1e9;

// ---------- word timing (words.json) ----------
type WordMap = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as WordMap)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. Throws when the phrase is not spoken. */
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

// ---------- small pieces ----------
const starPts = (cx: number, cy: number, r: number) =>
  range(10).map((k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5; const rr = k % 2 ? r * 0.45 : r; return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`; }).join(' ');

const StarI: React.FC<{ s?: number; color?: string }> = ({ s = 44, color = GOLD }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <polygon points={starPts(0, 0, 46)} fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 60, color, center }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}><Tex tex={tex} size={size} color={color} /></div>
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end, border }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

// ---------- the playing cards ----------
type PC = { cx: number; cy: number; s?: number; n?: number; flip?: number; star?: number | null; purple?: boolean; op?: number; miss?: boolean; hl?: string };
/** A card 190 x 260 (times s). `flip` undefined = face down; a frame = it turns over then; -99 = face up from the start. */
const PCard: React.FC<PC> = ({ cx, cy, s = 1, n, flip, star = null, purple, op = 1, miss, hl }) => {
  const f = useCurrentFrame();
  const p = flip === undefined ? 0 : ease(f, flip, 14);
  const up = flip !== undefined && p >= 0.5 && n !== undefined;
  const sx = flip === undefined ? 1 : Math.max(0.03, Math.abs(1 - 2 * p));
  const w = 190 * s;
  const h = 260 * s;
  const rec = star !== null && f >= star;
  const border = hl ?? (up ? (rec ? GREEN : purple ? VIO : miss ? SLATE : '#cbd5e1') : '#fff');
  const r = Math.max(26, 46 * s);
  const sy = cy - h / 2 - r - 10;
  return (
    <g opacity={op}>
      <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22 * s} fill={up ? '#fff' : BACK} stroke={border} strokeWidth={Math.max(5, 9 * s)} />
        {!up && <rect x={-w / 2 + 14 * s} y={-h / 2 + 14 * s} width={w - 28 * s} height={h - 28 * s} rx={14 * s} fill="none" stroke="#8ea0d6" strokeWidth={Math.max(3, 4 * s)} strokeDasharray="10 8" />}
        {up && <text x={0} y={5 * s} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={120 * s} fill={purple ? VIO : INK}>{n}</text>}
      </g>
      {rec && (
        <g transform={`translate(${cx} ${sy}) scale(${pop(f, star as number)}) translate(${-cx} ${-sy})`}>
          <polygon points={starPts(cx, sy, r)} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** A star over a spot (not tied to a card). */
const BigStar: React.FC<{ cx: number; cy: number; start: number; r?: number; end?: number }> = ({ cx, cy, start, r = 36, end }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  return <g transform={`translate(${cx} ${cy}) scale(${pop(f, start)}) translate(${-cx} ${-cy})`}><polygon points={starPts(cx, cy, r)} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></g>;
};

const SpotNums: React.FC<{ n?: number; cx: (k: number) => number; y: number; start?: number; end?: number }> = ({ n = 5, cx, y, start = 0, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <>{range(n).map((k) => <text key={k} x={cx(k)} y={y} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted} opacity={o}>{k + 1}</text>)}</>;
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; up?: boolean }> = ({ x1, x2, y, start, end, color = VIO, up }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const d = up ? -1 : 1;
  return <path d={`M ${x1} ${y} L ${x1} ${y + 20 * d} L ${x2} ${y + 20 * d} L ${x2} ${y}`} opacity={o} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

// ---------- choices ----------
const QCH = ['\\dfrac{1}{5}', '\\dfrac{1}{3}', '\\dfrac{5}{12}', '\\dfrac{11}{24}', '\\dfrac{1}{2}'];

const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; read?: (i: number) => number; per?: number; cw?: number; h?: number }> = ({ x, y, start, read, per = 3, cw = 280, h = 180 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {QCH.map((c, i) => {
        const col = i % per;
        const row = Math.floor(i / per);
        const s = start(i);
        const hl = read !== undefined && f >= read(i) && f < read(i) + 40;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), position: 'absolute', left: x + col * (cw + 15), top: y + row * (h + 10), width: cw, height: h, background: C.card, borderRadius: 20, padding: '0 24px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, border: `5px solid ${hl ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: C.ink }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const SPX = (k: number) => 480 + 240 * k; // the big row: centres 480 ... 1440
const QO = [2, 1, 4, 5, 3];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = wf(scene, 0, 'one at a time');
  const flips = [one, one + 24, one + 48];
  const stars: (number | null)[] = [wf(scene, 0, 'every new'), null, wf(scene, 0, 'highest card'), null, null];
  const ex = wf(scene, 1, 'exactly');
  const pulse = 1 + 0.04 * Math.sin(Math.max(0, f - ex) / 5);
  return (
    <>
      <Stage>
        {[2, 1, 4].map((n, k) => <PCard key={k} cx={SPX(k)} cy={480} n={n} flip={flips[k]} star={stars[k]} miss={k === 1} />)}
        <PCard cx={SPX(3)} cy={480} />
        <PCard cx={SPX(4)} cy={480} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 745, transform: `translateX(-50%) scale(${pulse})`, whiteSpace: 'nowrap', opacity: ease(f, ex, 12), background: VIO, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 62, fontWeight: 900 }}>exactly 2 records?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const qx = (k: number) => 150 + k * 150;
  const cy = 640;
  const s = 0.62;
  const shuffle = wf(scene, 0, 'at random');
  const f1 = wf(scene, 1, 'no card');
  const aOp = ease(f, 6, 10) * (1 - ease(f, shuffle, 10));
  const bOp = ease(f, shuffle, 10);
  return (
    <>
      <Card x={80} y={122} w={1760} h={310} start={2} />
      <Words x={120} y={135} start={4} size={48} w={1680} weight={700}>Five cards, numbered 1 to 5, are drawn one at a time, none put back.</Words>
      <Words x={120} y={205} start={4} size={48} w={1680} weight={700}>A card is a record if it is larger than all cards drawn before it.</Words>
      <Words x={120} y={275} start={4} size={48} w={1680} weight={700}>The first card is always a record.</Words>
      <div style={{ position: 'absolute', left: 120, top: 345, fontSize: 52, fontWeight: 800, width: 1680, ...fadeUp(f, 4) }}>
        What is the probability that there are <Mark on={6}>exactly 2 records</Mark>?
      </div>
      <Stage>
        {QO.slice().sort().map((n, k) => <PCard key={`a${k}`} cx={qx(k)} cy={cy} s={s} n={n} flip={-99} op={aOp} />)}
        {QO.map((n, k) => (
          <PCard key={`b${k}`} cx={qx(k)} cy={cy} s={s} n={n} flip={f1 + 4 + k * 18} op={bOp}
            star={k === 0 ? wf(scene, 2, 'first card') : k === 2 ? wf(scene, 1, 'larger than') : k === 3 ? wf(scene, 1, 'every card') : null} />
        ))}
        <SpotNums cx={qx} y={cy + 79 + 56} start={shuffle} />
      </Stage>
      <ChoiceGrid x={860} y={462} start={() => 10} read={(i) => [wf(scene, 4, 'one over five'), wf(scene, 4, 'one over three'), wf(scene, 4, 'five over twelve'), wf(scene, 5, 'eleven over'), wf(scene, 5, 'one over two')][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [wf(scene, 0, 'gold star'), null, wf(scene, 0, 'the highest'), wf(scene, 0, 'so far'), null];
  const goal = wf(scene, 1, 'exactly two stars');
  return (
    <>
      <Stage>
        {QO.map((n, k) => <PCard key={k} cx={SPX(k)} cy={402} s={0.75} n={n} flip={-99} star={st[k]} />)}
        <SpotNums cx={SPX} y={553} />
      </Stage>
      <div style={{ position: 'absolute', left: 640, top: 575, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, st[0] as number, 12), fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16 }}>
        <StarI s={64} /> = highest so far
      </div>
      <EqSplit x={960} y={105} center size={72} parts={[['5 \\times 4 \\times 3 \\times 2 \\times 1', wf(scene, 1, 'there are')], ['= 120', wf(scene, 1, 'one hundred twenty')]]} />
      <div style={{ position: 'absolute', left: 1290, top: 570, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, goal, 12), background: VIO, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 56, fontWeight: 900 }}>
        goal: exactly 2 <StarI s={56} color="#fff" />
      </div>
      <ChoiceGrid x={370} y={672} start={() => 0} per={5} cw={224} h={160} />
    </>
  );
};

const makePause = (text: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      {withChoices && <ChoiceGrid x={80} y={462} start={() => 4} per={5} cw={224} h={170} />}
      <Stage>
        {range(5).map((k) => <PCard key={k} cx={300 + k * 185} cy={withChoices ? 745 : 620} s={withChoices ? 0.6 : 0.85} />)}
      </Stage>
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

// --- Solution 1 ---

const Sol1Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = 520;
  const appear = wf(scene, 0, 'the five', 1);
  const drop = wf(scene, 0, 'drawn');
  const p = ease(f, drop, 16);
  const fy = 150 + p * (cy - 150);
  const fs = 0.5 + 0.5 * p;
  const l1 = wf(scene, 1, 'no card');
  const l2 = at(scene, 2, 0);
  const star1 = wf(scene, 2, 'a star', 1);
  const mustMiss = wf(scene, 3, 'must miss');
  const xm = (SPX(1) + SPX(2)) / 2;
  return (
    <>
      <Stage>
        {range(5).map((k) => <PCard key={k} cx={SPX(k)} cy={cy} op={k === 4 ? 1 - 0.65 * ease(f, l1, 10) : 1} />)}
        <g opacity={ease(f, appear, 10)}>
          <PCard cx={SPX(3)} cy={fy} s={fs} n={5} flip={-99} purple star={wf(scene, 0, 'a star', 1)} />
        </g>
        <BigStar cx={SPX(0)} cy={cy - 130 - 56} r={46} start={star1} />
        <SpotNums cx={SPX} y={cy + 130 + 55} start={drop} />
        <Bracket x1={SPX(1) - 95} x2={SPX(2) + 95} y={cy + 130 + 75} start={wf(scene, 3, 'between')} color={RED} />
      </Stage>
      <Words x={960} y={150} start={l1} end={l2} size={56} w={1600} align="center" color={SLATE} weight={900}>no star after the 5</Words>
      <Words x={960} y={150} start={wf(scene, 2, 'two stars')} size={56} w={1600} align="center" color={OK} weight={900}>2 stars</Words>
      <Words x={xm} y={cy + 130 + 112} start={mustMiss} size={52} w={500} align="center" color={RED} weight={900}>must miss</Words>
    </>
  );
};

const OB = [3, 1, 2, 5, 4];
const Sol1Before: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = 480;
  const flips = [wf(scene, 0, 'three'), wf(scene, 0, 'one'), wf(scene, 0, 'two', 0, 6), wf(scene, 0, 'five'), wf(scene, 0, 'four', 0, 6)];
  const ring = wf(scene, 0, 'three', 0, 0, 1);
  const swapT = wf(scene, 2, 'and the one');
  const xs = (k: number) => (k === 0 ? SPX(0) + 240 * sw : k === 1 ? SPX(1) - 240 * sw : SPX(k));
  const l1 = at(scene, 1, 0);
  const l3 = at(scene, 3, 0);
  const sw = ease(f, swapT, 16) - ease(f, l3, 16); // back again, so the rule sits over an order that passes it
  const s1 = wf(scene, 1, "that's");
  const s4 = wf(scene, 1, 'two stars');
  const edge = (k: number) => (k === 0 ? (f >= s1 ? GREEN : f >= ring ? VIO : undefined) : k === 1 ? (f >= swapT + 8 && f < l3 + 8 ? GREEN : undefined) : k === 3 && f >= s4 ? GREEN : undefined);
  const missT = wf(scene, 1, 'both miss');
  const ruleT = wf(scene, 3, 'the biggest', 0);
  return (
    <>
      <Stage>
        {OB.map((n, k) => <PCard key={k} cx={xs(k)} cy={cy} n={n} flip={flips[k]} hl={edge(k)} miss={k !== 0 && k !== 3} />)}
        <SpotNums cx={SPX} y={665} start={flips[0]} />
        <Bracket x1={SPX(0) - 95} x2={SPX(2) + 95} y={690} start={wf(scene, 0, 'before')} end={l1} />
        <BigStar cx={SPX(0)} cy={cy - 186} r={46} start={s1} />
        <BigStar cx={SPX(3)} cy={cy - 186} r={46} start={s4} />
        <BigStar cx={SPX(1)} cy={cy - 186} r={46} start={wf(scene, 2, 'still')} end={l3} />
      </Stage>
      <Words x={SPX(1)} y={725} start={wf(scene, 0, 'biggest')} end={l1} size={48} w={1000} align="center" color={VIO} weight={900}>biggest before the 5</Words>
      <Words x={SPX(1)} y={700} start={missT} end={swapT} size={48} w={240} align="center" color={C.muted} weight={900}>miss</Words>
      <Words x={SPX(1)} y={700} start={l3 + 16} size={48} w={240} align="center" color={C.muted} weight={900}>miss</Words>
      <Words x={SPX(2)} y={700} start={missT} end={swapT} size={48} w={240} align="center" color={C.muted} weight={900}>miss</Words>
      <Words x={SPX(2)} y={700} start={l3 + 16} size={48} w={240} align="center" color={C.muted} weight={900}>miss</Words>
      <Words x={960} y={125} start={wf(scene, 1, 'two stars')} end={wf(scene, 2, 'now')} size={56} w={1600} align="center" color={OK} weight={900}>2 stars</Words>
      <Words x={960} y={125} start={wf(scene, 2, 'three stars')} end={l3} size={56} w={1600} align="center" color={RED} weight={900}>3 stars</Words>
      <Card x={260} y={124} w={1400} h={110} start={ruleT - 6} border={VIO} />
      <Words x={960} y={141} start={ruleT} size={56} w={1360} align="center" color={VIO} weight={900}>the biggest card before the 5 comes first</Words>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowY = (r: number) => 208 + r * 112;
  const x0 = 330;
  const base = wf(scene, 0, 'any of');
  const hdr = wf(scene, 0, 'then have');
  const share: [string, number][] = [
    ['none', wf(scene, 1, 'none')],
    ['all', wf(scene, 2, 'all')],
    ['1/2 of 24', wf(scene, 3, 'half')],
    ['1/3 of 24', wf(scene, 4, 'third')],
    ['1/4 of 24', wf(scene, 5, 'quarter')],
  ];
  const orders: [string, number][] = [
    ['0', wf(scene, 1, 'none')],
    ['24', wf(scene, 2, 'twenty four')],
    ['12', wf(scene, 3, 'twelve')],
    ['8', wf(scene, 4, 'eight')],
    ['6', wf(scene, 5, 'six')],
  ];
  return (
    <>
      <Stage>
        {range(5).map((r) => {
          const a = base + r * 7;
          const act = f >= at(scene, r + 1, 0) && f < at(scene, r + 2, 0);
          return (
            <g key={r} opacity={ease(f, a, 10)}>
              {act && <rect x={40} y={rowY(r) - 8} width={1820} height={106} rx={20} fill="none" stroke={VIO} strokeWidth={5} opacity={0.6} />}
              <text x={60} y={rowY(r) + 62} fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>spot {r + 1}</text>
              {range(5).map((j) => (
                <g key={j}>
                  <rect x={x0 + j * 100} y={rowY(r)} width={84} height={90} rx={14} fill={j === r ? VIO : j < r ? '#dbe2ee' : 'none'} stroke={j === r ? VIO : SLATE} strokeWidth={4} strokeDasharray={j > r ? '10 8' : undefined} />
                  {j === r && <text x={x0 + j * 100 + 42} y={rowY(r) + 47} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill="#fff">5</text>}
                </g>
              ))}
            </g>
          );
        })}
      </Stage>
      <EqSplit x={60} y={122} size={56} parts={[['4 \\times 3 \\times 2 \\times 1', wf(scene, 0, 'other four')], ['= 24', wf(scene, 0, 'twenty four')]]} lastColor={VIO} />
      <Words x={1230} y={128} start={hdr} size={48} w={560} align="center" color={C.muted}>share that works</Words>
      <Words x={1750} y={128} start={hdr} size={48} w={300} align="center" color={C.muted}>orders</Words>
      {range(5).map((r) => (
        <div key={r}>
          <Words x={1230} y={rowY(r) + 8} start={share[r][1]} size={56} w={500} align="center" color={r === 0 ? RED : INK} weight={900}>{share[r][0]}</Words>
          <Tx x={1750} y={rowY(r) - 2} center start={orders[r][1]} tex={orders[r][0]} size={64} color={r === 0 ? RED : OK} />
        </div>
      ))}
      <Words x={60} y={768} start={wf(scene, 3, 'bigger one')} size={48} w={1800} color={VIO} weight={800}>before the 5, the biggest card is equally likely to be in each spot</Words>
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chim = lineEnd(scene, 2);
  const ch = wf(scene, 2, 'choice', 1);
  const dv = wf(scene, 2, 'by ten');
  return (
    <>
      <EqSplit x={960} y={150} center size={92} parts={[['24', wf(scene, 0, 'twenty four')], ['{}+ 12', wf(scene, 0, 'twelve')], ['{}+ 8', wf(scene, 0, 'eight')], ['{}+ 6', wf(scene, 0, 'six')], ['{}= 50', wf(scene, 0, 'fifty')]]} lastColor={VIO} />
      <Tx x={140} y={400} start={wf(scene, 1, 'fifty')} tex={'P = \\dfrac{50}{120}'} size={84} />
      <Words x={565} y={440} start={dv} size={56} w={580} color={VIO} weight={900}>÷ 10 top and bottom</Words>
      <Tx x={1150} y={400} start={wf(scene, 2, 'five over twelve')} tex={'= \\dfrac{5}{12}'} size={84} color={OK} />
      {f >= ch - 4 && (
        <div style={{ position: 'absolute', left: 1460, top: 370, width: 400, height: 190, background: OK, borderRadius: 24, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, boxSizing: 'border-box', transform: `scale(${pop(f, ch - 4)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontSize: 56, fontWeight: 900 }}>
          <span style={{ opacity: 0.9, fontSize: 52 }}>C</span><Tex tex={'\\dfrac{5}{12}'} size={56} color="#fff" />
        </div>
      )}
      <Chime start={chim} />
    </>
  );
};

// --- Solution 2 ---

const GhostBox: React.FC<{ x: number; y: number; text: string; lit: boolean; start: number; litAt?: number }> = ({ x, y, text, lit, start, litAt }) => {
  const f = useCurrentFrame();
  const on = lit && (litAt === undefined || f >= litAt);
  return (
    <g opacity={ease(f, start, 10)}>
      <rect x={x} y={y} width={200} height={100} rx={18} fill={on ? 'rgba(12,194,129,0.25)' : 'none'} stroke={on ? GREEN : SLATE} strokeWidth={on ? 7 : 5} strokeDasharray={on ? undefined : '14 10'} />
      <text x={x + 100} y={y + 52} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={on ? GREEN : C.muted}>{text}</text>
    </g>
  );
};

const Sol2Ranks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = 420;
  const sx = (k: number) => 190 + k * 190;
  const s = 0.8;
  const l2 = at(scene, 2, 0);
  const cnt = wf(scene, 2, 'and so on');
  return (
    <>
      <Stage>
        <PCard cx={sx(0)} cy={cy} s={s} n={2} flip={wf(scene, 0, 'rank')} />
        <PCard cx={sx(1)} cy={cy} s={s} n={3} flip={wf(scene, 1, 'card')} />
        <PCard cx={sx(2)} cy={cy} s={s} n={1} flip={wf(scene, 2, 'third')} />
        <PCard cx={sx(3)} cy={cy} s={s} />
        <PCard cx={sx(4)} cy={cy} s={s} />
        {f < l2 && (
          <g>
            <GhostBox x={1230} y={380} text="lower" lit={false} start={wf(scene, 1, 'lower')} />
            <GhostBox x={1445} y={380} text="higher" lit start={wf(scene, 1, 'higher')} />
          </g>
        )}
        {f >= l2 && (
          <g>
            <GhostBox x={1230} y={380} text="lowest" lit start={wf(scene, 2, 'lowest')} litAt={wf(scene, 2, 'lowest')} />
            <GhostBox x={1445} y={380} text="middle" lit={false} start={wf(scene, 2, 'middle')} />
            <GhostBox x={1660} y={380} text="highest" lit={false} start={wf(scene, 2, 'highest')} />
          </g>
        )}
      </Stage>
      <Words x={sx(0) - 100} y={180} start={wf(scene, 0, 'rank') + 10} end={at(scene, 1, 0)} size={52} w={600} color={VIO} weight={900}>rank 1 of 1</Words>
      {[['first', at(scene, 1, 0)], ['higher', wf(scene, 1, 'higher')], ['lowest', wf(scene, 2, 'lowest')]].map(([t, s0], k) => (
        <Words key={t} x={sx(k)} y={235} start={s0 as number} size={48} w={190} align="center" color={GREEN} weight={900}>{t}</Words>
      ))}
      <Words x={1230} y={270} start={wf(scene, 1, 'two options')} end={l2} size={52} w={660} color={VIO} weight={900}>2 options</Words>
      <Words x={1230} y={270} start={wf(scene, 2, 'three options')} end={wf(scene, 3, 'the')} size={52} w={660} color={VIO} weight={900}>3 options</Words>
      {range(5).map((k) => (
        <Words key={k} x={sx(k)} y={570} start={cnt + k * 8} size={64} w={150} color={VIO} weight={900} align="center">{String(k + 1)}</Words>
      ))}
      <Words x={60} y={650} start={cnt} size={48} w={1000} color={C.muted}>options for each spot</Words>
      <EqSplit x={60} y={735} size={64} parts={[['1 \\times 2 \\times 3 \\times 4 \\times 5', wf(scene, 3, 'one times')], ['= 120', wf(scene, 3, 'one hundred twenty')]]} lastColor={OK} />
      <Words x={1110} y={290} start={wf(scene, 3, 'rebuild')} size={48} w={840} color={GREEN} weight={900}>each list of ranks ↔ one order</Words>
    </>
  );
};

const SP = (k: number) => 480 + k * 190;
const SpotHeader: React.FC<{ start: number; n?: number; y?: number }> = ({ start, n = 5, y = 285 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 60, top: y, fontSize: 48, fontWeight: 800, color: C.muted }}>spot</div>
      {range(n).map((k) => (
        <div key={k} style={{ position: 'absolute', left: SP(k) - 75, top: y - 10, width: 150, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{k + 1}</div>
      ))}
    </div>
  );
};
const CBox: React.FC<{ k: number; y: number; text: string; start: number; color?: string; strike?: number; glow?: number; h?: number; end?: number }> = ({ k, y, text, start, color = GOLD, strike, glow, h = 100, end }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const gl = glow !== undefined ? ease(f, glow, 10) : 0;
  const st = strike !== undefined ? ease(f, strike, 8) : 0;
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o, position: 'absolute', left: SP(k) - 75, top: y, width: 150, height: h, background: gl > 0.5 ? 'rgba(12,194,129,0.18)' : C.card, borderRadius: 20, border: `5px solid ${gl > 0.5 ? GREEN : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, boxSizing: 'border-box', color: st > 0.5 ? C.muted : C.ink }}>
      {text}
      {st > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: h / 2 - 3, height: 8, borderRadius: 4, background: RED, transform: `scaleX(${st})`, transformOrigin: 'left' }} />}
    </div>
  );
};
const SideLabel: React.FC<{ y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ y, start, end, color, children }) => (
  <Words x={60} y={y} start={start} end={end} size={48} w={345} color={color} weight={900}>{children}</Words>
);

const Sol2Stars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = ease(f, wf(scene, 2, 'pick'), 12);
  const t0 = wf(scene, 0, "that's");
  const missAt = [wf(scene, 1, 'missing'), wf(scene, 1, 'one way'), wf(scene, 1, 'two at spot'), wf(scene, 1, 'up to'), wf(scene, 1, 'four', 0, 0, 0)];
  return (
    <>
      <SpotHeader start={4} />
      <SideLabel y={395} start={wf(scene, 0, 'a new card')} color={GOLD}>ways to ★</SideLabel>
      {range(5).map((k) => <CBox key={k} k={k} y={370} text="1" start={t0 + k * 5} />)}
      <SideLabel y={525} start={wf(scene, 1, 'missing')} color={RED}>ways to miss</SideLabel>
      {range(5).map((k) => <CBox key={k} k={k} y={500} text={k === 0 ? '—' : String(k)} color={k === 0 ? C.line : SLATE} start={missAt[k]} />)}
      <Stage>
        <BigStar cx={SP(0)} cy={225} start={wf(scene, 2, 'always has')} r={42} />
        {br > 0 && (
          <g opacity={br} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${SP(1) - 75} 265 L ${SP(1) - 75} 235 L ${SP(4) + 75} 235 L ${SP(4) + 75} 265`} />
          </g>
        )}
      </Stage>
      <Words x={(SP(1) + SP(4)) / 2} y={150} start={wf(scene, 2, 'pick')} size={56} w={SP(4) - SP(1) + 150} color={VIO} weight={900} align="center">pick 1 more <StarI s={52} /></Words>
    </>
  );
};

const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const bo = 1 - ease(f, l3 - 10, 10);
  const l5 = wf(scene, 5, 'for exactly') - 6;
  const rowsOut = ease(f, l5, 10);
  const nums = [wf(scene, 3, 'one'), wf(scene, 3, 'two'), wf(scene, 3, 'three'), wf(scene, 3, 'four')];
  const res = [wf(scene, 3, 'twenty four'), wf(scene, 3, 'twelve'), wf(scene, 3, 'eight'), wf(scene, 3, 'six')];
  const eqs = ['2\\cdot 3\\cdot 4 = ', '1\\cdot 3\\cdot 4 = ', '1\\cdot 2\\cdot 4 = ', '1\\cdot 2\\cdot 3 = '];
  const vals = ['24', '12', '8', '6'];
  const star3 = wf(scene, 0, 'spot three');
  return (
    <>
      <div style={{ opacity: 1 - rowsOut }}>
        <div style={{ opacity: bo }}>
          <SpotHeader start={0} />
          <Stage>
            <BigStar cx={SP(0)} cy={225} start={wf(scene, 0, 'say')} r={42} />
            <BigStar cx={SP(2)} cy={225} start={star3} r={42} />
          </Stage>
          {[1, 3, 4].map((k) => <Words key={k} x={SP(k)} y={375} start={wf(scene, 0, 'miss')} end={l3 - 10} size={52} w={150} align="center" color={RED} weight={900}>miss</Words>)}
        </div>
        <div style={{ opacity: bo }}>
          <SideLabel y={525} start={at(scene, 1, 0)} color={RED}>ways to miss</SideLabel>
          {range(5).map((k) => (
            <CBox key={k} k={k} y={500} text={k === 0 ? '—' : String(k)} color={k === 0 ? C.line : SLATE} start={at(scene, 1, 0)}
              strike={k === 2 ? wf(scene, 1, 'one') : undefined} glow={k === 1 || k === 3 || k === 4 ? wf(scene, 1, 'one times') : undefined} />
          ))}
          <EqSplit x={1365} y={510} size={58} parts={[['1', wf(scene, 1, 'one')], ['{}\\times 3', wf(scene, 1, 'three')], ['{}\\times 4', wf(scene, 1, 'four')], ['{}= 12', wf(scene, 1, 'twelve')]]} lastColor={OK} end={l3 - 3} />
        </div>
        <Words x={SP(0) - 75} y={630} start={wf(scene, 2, 'list')} end={l3 - 10} size={52} w={1400} weight={900}>list the misses: 1 to 4</Words>
        <Words x={SP(0) - 75} y={697} start={wf(scene, 2, 'cross out')} end={l3 - 10} size={52} w={1400} color={RED} weight={900}>cross out the number at the star</Words>
        <Words x={SP(0) - 75} y={764} start={wf(scene, 2, 'multiply')} end={l3 - 10} size={52} w={1400} color={GREEN} weight={900}>multiply the rest</Words>
        {range(4).map((r) => (
          <EqSplit key={r} x={420} y={150 + r * 105} size={64} parts={[[`\\text{cross out } ${r + 1}{:}\\;`, nums[r]], [eqs[r] + vals[r], res[r]]]} lastColor={GREEN} />
        ))}
        <Tx x={420} y={600} start={wf(scene, 4, 'fifty')} tex={'24 + 12 + 8 + 6 = 50'} size={72} color={VIO} />
        <Words x={420} y={720} start={wf(scene, 4, 'same as')} size={56} w={1200} color={OK} weight={900}>✓ same as Solution 1</Words>
      </div>
      <Card x={140} y={200} w={760} h={420} start={wf(scene, 5, 'for exactly') - 6} border={VIO} />
      <Words x={180} y={225} start={wf(scene, 5, 'for exactly')} size={56} w={680} weight={900}>For exactly 2 records</Words>
      <Words x={180} y={400} start={wf(scene, 5, 'find the')} size={72} w={680} weight={900} color={VIO}>find the 5</Words>
      <Card x={1020} y={200} w={760} h={420} start={wf(scene, 5, 'rank on') - 6} border={GREEN} />
      <Words x={1060} y={225} start={wf(scene, 5, 'rank on')} size={56} w={680} weight={900}>Any number of records</Words>
      <Words x={1060} y={400} start={wf(scene, 5, 'works for')} size={72} w={680} weight={900} color={GREEN}>rank on arrival</Words>
    </>
  );
};

// --- traps ---

const TrapCard: React.FC<{ start: number; end?: number; letter: string; children: React.ReactNode; label: string }> = ({ start, end, letter, children, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: 150, width: 880, height: 600, background: C.card, border: `6px solid ${RED}`, borderRadius: 30, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ position: 'absolute', left: 30, top: 24, width: 96, height: 96, borderRadius: '50%', background: RED, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 20, right: 20, top: 150, textAlign: 'center', color: RED }}>{children}</div>
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 36, textAlign: 'center', fontSize: 58, fontWeight: 900, color: RED }}>{label}</div>
    </div>
  );
};

const Mini: React.FC<{ x: number; letter: string; frac: string; label: string; start: number }> = ({ x, letter, frac, label, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * 0.8;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 250, width: 280, height: 370, background: C.card, border: `5px solid ${RED}`, borderRadius: 26, opacity: o }}>
      <div style={{ position: 'absolute', left: 16, top: 14, width: 72, height: 72, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 95, textAlign: 'center', color: RED }}><Tex tex={frac} size={56} color={RED} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>{label}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0.02);
  const l5 = at(scene, 5, 0);
  const tx = (k: number) => 140 + k * 165;
  const cy = 400;
  const s = 0.55;
  const spotY = cy + 72 + 52;
  const dSpots = [wf(scene, 2, 'spots two'), wf(scene, 2, 'three'), wf(scene, 2, 'and four')];
  const counts = [wf(scene, 2, 'six'), wf(scene, 2, 'three', 0, 0, 1), wf(scene, 2, 'two', 0, 0, 1)];
  const fourSpot = f >= dSpots[2] ? 3 : f >= dSpots[1] ? 2 : 1;
  return (
    <>
      {/* left figures */}
      <Fade start={L(0)} end={at(scene, 1, 0)}>
        <Stage>
          {range(5).map((k) => (k === 0
            ? <PCard key={k} cx={tx(k)} cy={cy} s={s} n={5} flip={-99} purple star={wf(scene, 0, 'the five')} />
            : <PCard key={k} cx={tx(k)} cy={cy} s={s} />))}
          <SpotNums cx={tx} y={spotY} />
        </Stage>
      </Fade>
      <Fade start={L(1)} end={at(scene, 3, 0)}>
        <Stage>
          {range(4).map((k) => <PCard key={k} cx={tx(k)} cy={cy} s={s} />)}
          {f >= dSpots[0] && <PCard cx={tx(fourSpot)} cy={cy} s={s} n={4} flip={-99} purple star={dSpots[0]} />}
          <SpotNums n={4} cx={tx} y={spotY} />
        </Stage>
        {counts.map((c, i) => <Words key={i} x={tx(i + 1)} y={spotY + 20} start={c} size={64} w={120} align="center" color={VIO} weight={900}>{['6', '3', '2'][i]}</Words>)}
        <Tx x={60} y={spotY + 200} start={wf(scene, 2, 'six')} tex={'6 + 3 + 2'} size={64} color={VIO} />
        <Tx x={430} y={spotY + 200} start={wf(scene, 2, 'eleven')} tex={'= 11'} size={64} color={VIO} />
        <Words x={60} y={spotY + 105} start={counts[0]} size={48} w={800} color={VIO}>all, 1/2, then 1/3 of 6 orders</Words>
        <Words x={600} y={spotY + 210} start={wf(scene, 2, 'orders')} size={48} w={340} color={C.muted}>of 24 orders</Words>
      </Fade>
      <Fade start={L(3)} end={at(scene, 4, 0)}>
        <Stage>
          {range(5).map((k) => <PCard key={k} cx={tx(k)} cy={cy} s={s} star={k === 2 ? wf(scene, 3, 'third') : null} />)}
          <SpotNums cx={tx} y={spotY} />
        </Stage>
      </Fade>
      <Fade start={L(4)} end={l5}>
        <Stage>
          {range(5).map((k) => <PCard key={k} cx={tx(k)} cy={cy} s={s} star={k === 1 ? wf(scene, 4, 'second') : null} />)}
          <SpotNums cx={tx} y={spotY} />
        </Stage>
      </Fade>
      <Fade start={l5}>
        <Stage>
          {range(5).map((k) => (
            <g key={k}>
              <PCard cx={tx(k)} cy={cy} s={s} />
              <polygon points={starPts(tx(k), cy - 72 - 38, 28)} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="8 7" />
            </g>
          ))}
          <SpotNums cx={tx} y={spotY} />
        </Stage>
        <Words x={60} y={spotY + 120} start={wf(scene, 5, 'count')} size={56} w={760} color={VIO} weight={900}>count every star</Words>
      </Fade>
      {/* right cards */}
      <TrapCard start={L(0)} end={at(scene, 1, 0)} letter="A" label="the 5 first: 1 record"><Tex tex={'\\dfrac{24}{120} = \\dfrac{1}{5}'} size={84} color={RED} /></TrapCard>
      <TrapCard start={L(1)} end={at(scene, 3, 0)} letter="D" label="4 cards, not 5"><Tex tex={'\\dfrac{11}{24}'} size={84} color={RED} /></TrapCard>
      <TrapCard start={L(3)} end={at(scene, 4, 0)} letter="B" label="only the 3rd card"><Tex tex={'\\dfrac{1}{3}'} size={84} color={RED} /></TrapCard>
      <TrapCard start={L(4)} end={l5} letter="E" label="only the 2nd card"><Tex tex={'\\dfrac{1}{2}'} size={84} color={RED} /></TrapCard>
      <Mini x={960} letter="A" frac={'\\dfrac{1}{5}'} label="5 first" start={l5} />
      <Mini x={1260} letter="B" frac={'\\dfrac{1}{3}'} label="3rd card" start={l5} />
      <Mini x={1560} letter="E" frac={'\\dfrac{1}{2}'} label="2nd card" start={l5} />
    </>
  );
};

// --- variant ---

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = wf(scene, 0, 'five cards');
  return (
    <>
      <Card x={80} y={126} w={1760} h={224} start={2} />
      <Words x={120} y={145} start={wf(scene, 0, 'use the same')} size={48} w={1680} weight={700}>Same five cards, drawn at random, same rule for records.</Words>
      <div style={{ position: 'absolute', left: 120, top: 235, fontSize: 52, fontWeight: 800, width: 1680, ...fadeUp(f, wf(scene, 1, 'what is')) }}>
        What is the probability that there are <Mark on={wf(scene, 1, 'exactly')}>exactly 3 records</Mark>?
      </div>
      <Stage>
        {range(5).map((k) => <PCard key={k} cx={SPX(k)} cy={560} s={0.8} op={ease(f, w0 + k * 5, 10)} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 725, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 1, 'three'), 12), background: VIO, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 58, fontWeight: 900 }}>exactly 3 <StarI s={58} color="#fff" /> ?</div>
    </>
  );
};

const PAIRS: [number, number, string, string][] = [
  [1, 2, '3 \\cdot 4', '12'], [1, 3, '2 \\cdot 4', '8'], [1, 4, '2 \\cdot 3', '6'],
  [2, 3, '1 \\cdot 4', '4'], [2, 4, '1 \\cdot 3', '3'], [3, 4, '1 \\cdot 2', '2'],
];

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chim = lineEnd(scene, 3);
  const resT = [wf(scene, 2, 'twelve'), wf(scene, 2, 'eight'), wf(scene, 2, 'six'), wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'two')];
  const sixT = wf(scene, 1, 'six ways');
  return (
    <>
      <SpotHeader start={0} n={5} y={205} />
      <Stage><BigStar cx={SP(0)} cy={162} start={wf(scene, 0, 'a star')} r={32} /></Stage>
      <SideLabel y={300} start={wf(scene, 0, 'misses')} color={RED}>ways to miss</SideLabel>
      {range(5).map((k) => (
        <CBox key={k} k={k} y={282} text={k === 0 ? '—' : String(k)} color={k === 0 ? C.line : SLATE} start={k === 0 ? wf(scene, 0, 'misses') : wf(scene, 0, 'one to four') + (k - 1) * 4} h={90} />
      ))}
      <Words x={1580} y={292} start={wf(scene, 0, 'two more')} size={52} w={500} color={VIO} weight={900} align="center">2 more <StarI s={48} /></Words>
      {PAIRS.map(([a, b, prod, val], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const st = wf(scene, 1, 'cross out') + i * 4;
        return (
          <EqSplit key={i} x={140 + col * 860} y={400 + row * 82} size={60}
            parts={[[`\\text{cross out } ${a}, ${b}{:}\\;`, Math.min(st, sixT)], [`${prod} = ${val}`, resT[i]]]} lastColor={GREEN} />
        );
      })}
      <Tx x={140} y={705} start={wf(scene, 2, 'thirty five')} tex={'12 + 8 + 6 + 4 + 3 + 2 = 35'} size={64} color={VIO} />
      <Tx x={1250} y={668} start={wf(scene, 3, 'over one hundred')} tex={'\\dfrac{35}{120}'} size={64} />
      <Tx x={1410} y={668} start={wf(scene, 3, "that's seven")} tex={'= \\dfrac{7}{24}'} size={64} color={OK} />
      <Chime start={chim} />
    </>
  );
};

// --- recap ---

const RO = [3, 1, 5, 2, 4];
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = wf(scene, 0, 'top card');
  const after = wf(scene, 0, 'no record');
  return (
    <>
      <Stage>
        {RO.map((n, k) => (
          <PCard key={k} cx={SPX(k)} cy={460} n={n} flip={-99} op={k > 2 ? 1 - 0.65 * ease(f, after, 12) : 1}
            hl={k === 2 && f >= top ? VIO : undefined} star={k === 2 ? wf(scene, 0, 'always a record') : k === 0 ? wf(scene, 1, 'must do') : null} />
        ))}
        <Bracket x1={SPX(0) - 95} x2={SPX(1) + 95} y={650} start={wf(scene, 1, 'before')} />
      </Stage>
      <Words x={600} y={690} start={wf(scene, 1, 'must do')} size={52} w={600} color={VIO} weight={900} align="center">the biggest comes first</Words>
      <Words x={(SPX(3) + SPX(4)) / 2} y={650} start={after} size={52} w={600} color={C.muted} weight={900} align="center">no more stars</Words>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const RULE = <>Five cards, numbered 1 to 5, drawn at random.<br />A record is larger than every card before it.<br />The first card is always a record.<br /></>;
const PQ = <>{RULE}P(<span style={{ color: VIO }}>exactly 2 records</span>) = ?</>;
const PQ2 = <>{RULE}P(<span style={{ color: VIO }}>exactly 3 records</span>) = ?</>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PQ, true),
  'sol1-five': Sol1Five,
  'sol1-before': Sol1Before,
  'sol1-count': Sol1Count,
  'sol1-sum': Sol1Sum,
  'sol2-ranks': Sol2Ranks,
  'sol2-stars': Sol2Stars,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: makePause(PQ2, false),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: three cards up, two down, a star on the 3 and a "?" star over the 4. No answer.
export const Thumb: React.FC = () => {
  const bw = 104, bh = 156, pitch = 118, x0 = 8, cy = 380;
  const up = [3, 1, 4];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['New High', <span key="s" style={{ color: RED }}>Score?</span>]}>
      <svg viewBox="0 0 600 640" style={{ width: '100%', height: 640 }}>
        {range(5).map((k) => {
          const x = x0 + k * pitch;
          const isUp = k < 3;
          return (
            <g key={k}>
              <rect x={x} y={cy - bh / 2} width={bw} height={bh} rx={16} fill={isUp ? '#fff' : BACK} stroke={isUp ? (k === 1 ? '#cbd5e1' : GREEN) : '#fff'} strokeWidth={7} />
              {isUp ? <text x={x + bw / 2} y={cy + 4} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={84} fill={INK}>{up[k]}</text>
                : <rect x={x + 10} y={cy - bh / 2 + 10} width={bw - 20} height={bh - 20} rx={10} fill="none" stroke="#8ea0d6" strokeWidth={3} strokeDasharray="8 6" />}
              {k === 0 && <polygon points={starPts(x + bw / 2, cy - bh / 2 - 44, 40)} fill={GOLD} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />}
              {k === 2 && (
                <g>
                  <polygon points={starPts(x + bw / 2, cy - bh / 2 - 56, 62)} fill={VIO} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
                  <text x={x + bw / 2} y={cy - bh / 2 - 52} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill="#fff">?</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
