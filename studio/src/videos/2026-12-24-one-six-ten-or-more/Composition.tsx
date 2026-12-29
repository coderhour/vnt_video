import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-six-ten-or-more';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GOLD = '#ffd34d';
const GOLDD = '#8a6500';
const SILV = '#d3d9e2';
const SILVD = '#5d6879';
const FAIL = '#ef4343';
const DARKRED = '#c62828';
const OKG = '#0cc281';
const DKG = '#0a8c5e';
const VIO = '#7b61ff';
const DKV = '#5b3fe0';
const HI = '#fff0a8';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    let ok = false;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; ok = true; break; }
    }
    if (!ok) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

// ---------- dice ----------
const PIPS: Record<number, number[][]> = {
  0: [],
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
/** v = 0 draws a blank face, with `q` ("?") on it when given. */
const Die: React.FC<{ v: number; size?: number; x?: number; y?: number; bg?: string; ring?: string; q?: boolean; style?: React.CSSProperties }> = ({ v, size = 170, x, y, bg = '#fff', ring, q = false, style }) => {
  const pad = size * 0.2;
  const cell = (size - pad * 2) / 2;
  const pr = size * 0.085;
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, width: size, height: size, flexShrink: 0, background: bg, borderRadius: size * 0.2, border: `4px solid ${ring ?? '#333'}`, boxSizing: 'border-box', boxShadow: '0 5px 14px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
      {PIPS[v].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: pad + a * cell - pr - 4, top: pad + b * cell - pr - 4, width: pr * 2, height: pr * 2, borderRadius: '50%', background: '#333' }} />
      ))}
      {v === 0 && q && <span style={{ fontSize: size * 0.55, fontWeight: 900, color: '#555' }}>?</span>}
    </div>
  );
};

// ---------- small UI ----------
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Lb: React.FC<{ x: number; y: number; at: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, at: a, end = INF, size = 50, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, a, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, a, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; at: number; end?: number; bg?: string; color?: string; border?: string; size?: number; w?: number; h?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, at: a, end = INF, bg = VIO, color = '#fff', border, size = 50, w, h = 72, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.06, pop(f, a))})`, transformOrigin: '50% 50%', opacity: ease(f, a, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxSizing: 'border-box', background: bg, color, border: border ? `5px solid ${border}` : 'none', borderRadius: 999, padding: '0 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const CH_TEX = [T`\dfrac{5}{36}`, T`\dfrac{1}{3}`, T`\dfrac{5}{11}`, T`\dfrac{1}{2}`, T`\dfrac{6}{11}`];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; h?: number; gap?: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, w = 338, h = 162, gap = 17.5, start, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  const cur = hl !== undefined && f >= hlAt ? hl : -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH_TEX.map((c, i) => {
        const on = cur === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.06)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- roll chips (gold, silver) ----------
const RC: React.FC<{ x: number; y: number; g: number; s: number; at: number; light?: number; dim?: number; dashed?: boolean; style?: React.CSSProperties }> = ({ x, y, g, s, at: a, light = INF, dim = INF, dashed = false, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const lit = ease(f, light, 8);
  const dm = ease(f, dim, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, padding: 8, background: lit > 0.5 ? 'rgba(12,194,129,0.18)' : '#fff', border: `${lit > 0.5 ? 6 : 4}px ${dashed ? 'dashed' : 'solid'} ${lit > 0.5 ? OKG : dashed ? '#9aa3ad' : C.line}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.10)', transform: `scale(${(0.8 + 0.2 * Math.min(1, pop(f, a))) * (1 + 0.02 * lit)})`, opacity: ease(f, a, 6) * (1 - 0.7 * dm), ...style }}>
      <div style={{ width: 68, height: 68, borderRadius: 14, background: GOLD, color: '#4a3500', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{g}</div>
      <div style={{ width: 68, height: 68, borderRadius: 14, background: SILV, color: '#2f3744', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s}</div>
    </div>
  );
};
const RX0 = 410;
const RDX = 180;
const rx = (i: number) => RX0 + i * RDX;

// ---------- 6 x 6 grid of sums (gold = row, silver = column) ----------
type CellSt = { bg: string; op: number };
type Ring = { r: number; c: number; at: number; red?: number; out?: number };
const GX = 250;
const GY = 190;
const CELL = 92;
const Grid: React.FC<{ start: number; rowAt: number; colAt: number; st: (r: number, c: number, f: number) => CellSt; rings?: Ring[] }> = ({ start, rowAt, colAt, st, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(6).map((i) => (
        <div key={`h${i}`}>
          <div style={{ position: 'absolute', left: GX + i * CELL, top: GY - 66, width: CELL, textAlign: 'center', fontSize: 52, fontWeight: 900, color: SILVD, opacity: ease(f, colAt, 8) }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: GX - 70, top: GY + i * CELL + 14, width: 56, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GOLDD, opacity: ease(f, rowAt, 8) }}>{i + 1}</div>
        </div>
      ))}
      {range(36).map((n) => {
        const r = Math.floor(n / 6) + 1;
        const c = (n % 6) + 1;
        const q = st(r, c, f);
        return (
          <div key={n} style={{ position: 'absolute', left: GX + (c - 1) * CELL + 3, top: GY + (r - 1) * CELL + 3, width: CELL - 6, height: CELL - 6, borderRadius: 14, background: q.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: C.ink, boxSizing: 'border-box', border: '2px solid #dfe3ee', opacity: ease(f, start + n * 0.8, 8) }}>
            <span style={{ opacity: q.op }}>{r + c}</span>
          </div>
        );
      })}
      {rings.map((g, i) => {
        const o = ease(f, g.at, 8) * (1 - ease(f, g.out ?? INF, 10));
        if (o <= 0) return null;
        const col = g.red !== undefined && f >= g.red ? FAIL : VIO;
        return <div key={i} style={{ position: 'absolute', left: GX + (g.c - 1) * CELL - 1, top: GY + (g.r - 1) * CELL - 1, width: CELL + 2, height: CELL + 2, border: `8px solid ${col}`, background: `${col}33`, borderRadius: 18, boxSizing: 'border-box', opacity: o }} />;
      })}
    </>
  );
};
const GridLegend: React.FC<{ rowAt: number; colAt: number }> = ({ rowAt, colAt }) => (
  <>
    <Chip x={GX - 70} y={GY + 6 * CELL + 14} at={rowAt} bg={GOLD} color="#4a3500" size={48} h={66}>gold = row</Chip>
    <Chip x={GX + 330} y={GY + 6 * CELL + 14} at={colAt} bg={SILV} color="#2f3744" size={48} h={66}>silver = column</Chip>
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t6 = wf(s, 0, 'a six', 1);
  return (
    <>
      <Die v={6} size={240} x={600} y={290} style={fadeUp(f, t6)} />
      <Die v={0} size={240} x={1080} y={290} style={{ ...fadeUp(f, t6 + 4), transform: `rotate(${f * 9}deg)` }} />
      <Chip x={960} y={600} at={wf(s, 0, 'be big', 1)} bg={VIO} size={60} h={96} center>Big total?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const P: React.FC<{ line: number; children: React.ReactNode }> = ({ line, children }) => {
    const on = f >= L(line, 0) && f < L(line + 1, 0);
    return <div style={{ ...fadeUp(f, 6 + line * 3), background: on ? HI : 'transparent', borderRadius: 14, padding: '0 14px', margin: '0 -14px' }}>{children}</div>;
  };
  const six = f >= wf(s, 1, 'a six', 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, height: 390, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '36px 50px', fontSize: 52, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, 4, 10) }}>
        <div style={{ width: 1400 }}>
          <P line={1}>Two fair six-sided dice are rolled, and <Mark on={wf(s, 1, 'at least one')}>at least one</Mark> of them shows a 6.</P>
          <div style={{ height: 22 }} />
          <P line={2}>What is the probability that the sum is <Mark on={wf(s, 2, 'at least ten')}>at least 10</Mark>?</P>
        </div>
      </div>
      <Die v={six ? 6 : 0} q size={110} x={1640} y={160} style={fadeUp(f, wf(s, 1, 'dice'))} />
      <Die v={0} q size={110} x={1640} y={290} style={fadeUp(f, wf(s, 1, 'dice', 0, 4))} />
      <ChoiceRow x={80} y={560} start={(i) => 12 + i * 3} />
      <Chip x={960} y={760} at={L(0, 0.35)} end={L(1, 0)} bg={C.violetSoft} color={DKV} border={VIO} size={56} h={90} center>Hi, I'm Vantee!</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const gold = wf(s, 2, 'gold');
  const silv = wf(s, 2, 'silver');
  const pairs: [number, number, number][] = [[6, 0, wf(s, 0, 'one die')], [0, 6, wf(s, 0, 'or', 0)], [6, 6, wf(s, 0, 'both')]];
  const cx = [420, 960, 1500];
  return (
    <>
      <Text x={960} y={125} w={1700} size={52} weight={800} align="center" style={fadeUp(f, 4)}>Two dice. At least one shows a 6. Sum at least 10?</Text>
      {pairs.map(([a, b, t], k) => (
        <div key={k}>
          <Die v={a} q size={130} x={cx[k] - 150} y={225} bg={f >= gold ? GOLD : '#fff'} style={fadeUp(f, t)} />
          <Die v={b} q size={130} x={cx[k] + 20} y={225} bg={f >= silv ? SILV : '#fff'} style={fadeUp(f, t)} />
        </div>
      ))}
      <Lb x={cx[0] - 85} y={375} at={gold} size={50} color={GOLDD} weight={900} center>gold</Lb>
      <Lb x={cx[0] + 85} y={375} at={silv} size={50} color={SILVD} weight={900} center>silver</Lb>
      <Lb x={560} y={530} at={wf(s, 1, 'sum of')} size={52}>sum:</Lb>
      {sq(s, 1, 'ten eleven twelve', 'sum of').map((t, i) => (
        <Chip key={i} x={760 + i * 220} y={525} at={t} bg={VIO} size={56} w={190}>{10 + i}</Chip>
      ))}
      <ChoiceRow x={80} y={676} start={() => 6} />
    </>
  );
};

const makePause = (prompt: string[], showChoices: boolean, face: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 90} w={800} size={54} weight={800} style={{ whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>{p}</Text>
      ))}
      <Die v={face} size={150} x={880} y={190} bg={GOLD} style={fadeUp(f, 14)} />
      <Die v={0} q size={150} x={1060} y={190} bg={SILV} style={fadeUp(f, 18)} />
      {showChoices && <ChoiceRow x={80} y={676} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1560} y={410} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const R1 = 300;
const R2 = 450;
const Sol1World: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const a = wf(s, 1, 'anything');
  const b = wf(s, 1, 'one to six', 2);
  const goldRow = range(6).map((i) => a + ((b - a) * i) / 5);
  const silvRow = sq(s, 2, 'one two three four five', 'can be');
  const world = wf(s, 4, 'whole world');
  const gh = wf(s, 3, 'gold six');
  const bounce = wf(s, 3, 'already');
  const bp = ease(f, bounce, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 180, width: 1780, height: 470, borderRadius: 34, border: `6px ${f >= world ? 'solid' : 'dashed'} ${f >= world ? OKG : '#b3bac6'}`, boxSizing: 'border-box', opacity: ease(f, 8, 10) }} />
      <Lb x={130} y={195} at={wf(s, 0, 'list')} size={50} color={C.muted}>rolls with a 6</Lb>
      <Chip x={110} y={R1 + 10} w={270} at={wf(s, 1, 'gold die')} bg={GOLD} color="#4a3500" size={52}>gold 6</Chip>
      {goldRow.map((t, i) => <RC key={i} x={rx(i)} y={R1} g={6} s={i + 1} at={Math.round(t)} light={i === 5 ? wf(s, 3, 'six and six') : INF} />)}
      <Chip x={1530} y={R1 + 10} at={sq(s, 1, 'six', "that's")[0]} bg={C.violetSoft} color={DKV} border={VIO} size={50}>6 rolls</Chip>
      <Chip x={110} y={R2 + 10} w={270} at={wf(s, 2, 'silver')} bg={SILV} color="#2f3744" size={52}>silver 6</Chip>
      {silvRow.map((t, i) => <RC key={i} x={rx(i)} y={R2} g={i + 1} s={6} at={t} />)}
      {f >= gh && f < bounce + 18 && (
        <>
          <RC x={rx(5) + bp * 70} y={R2 - bp * 50} g={6} s={6} at={gh} dashed style={{ opacity: ease(f, gh, 8) * (1 - bp), transform: `rotate(${bp * 18}deg)` }} />
          <div style={{ position: 'absolute', left: rx(5) + 50, top: R2 + 4, fontSize: 72, fontWeight: 900, color: FAIL, opacity: ease(f, bounce, 6) * (1 - bp) }}>✗</div>
        </>
      )}
      <Chip x={1530} y={R2 + 10} at={sq(s, 3, 'five', "that's")[0]} bg={C.violetSoft} color={DKV} border={VIO} size={50}>5 new</Chip>
      <EqSplit x={120} y={690} size={72} parts={[['6 + 5', wf(s, 4, 'six plus')], [T`= 11 \text{ rolls}`, wf(s, 4, 'eleven')]]} />
      <Lb x={1130} y={705} at={world} size={56} color={DKG} weight={900}>our whole world</Lb>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const g = sq(s, 1, 'four five six', 'can be');
  const sv = sq(s, 2, 'four five', 'can be');
  const d1 = wf(s, 1, 'gold six');
  const d2 = wf(s, 2, 'silver six');
  const reveal = wf(s, 4, 'five');
  const C1 = 262;
  const C2 = 384;
  return (
    <>
      <EqSplit x={140} y={125} parts={[[T`6\,+`, wf(s, 0, 'gives six', 1)], ['4 = 10', wf(s, 0, 'least four', 1)]]} />
      <EqSplit x={1000} y={125} parts={[[T`\text{other die} \geq`, wf(s, 0, 'at least')], ['4', wf(s, 0, 'least four', 1)]]} color={DKG} />
      <Chip x={110} y={C1 + 10} w={270} at={6} bg={GOLD} color="#4a3500" size={52}>gold 6</Chip>
      {range(6).map((i) => <RC key={i} x={rx(i)} y={C1} g={6} s={i + 1} at={6 + i * 2} dim={i < 3 ? d1 : INF} light={i >= 3 ? g[i - 3] : INF} />)}
      <Chip x={1530} y={C1 + 10} at={wf(s, 1, 'three')} bg={OKG} size={50}>3 good</Chip>
      <Chip x={110} y={C2 + 10} w={270} at={6} bg={SILV} color="#2f3744" size={52}>silver 6</Chip>
      {range(5).map((i) => <RC key={i} x={rx(i)} y={C2} g={i + 1} s={6} at={18 + i * 2} dim={i < 3 ? d2 : INF} light={i >= 3 ? sv[i - 3] : INF} />)}
      <Chip x={1420} y={C2 + 10} at={wf(s, 2, 'two more')} bg={OKG} size={50}>2 more</Chip>
      <EqSplit x={120} y={535} size={68} parts={[['3 + 2', wf(s, 3, 'three plus')], ['= 5', wf(s, 3, 'five')], [T`\text{good rolls}`, wf(s, 3, 'good rolls')]]} />
      <EqSplit x={1130} y={512} size={64} lastColor={C.green} parts={[['P =', wf(s, 3, 'probability')], [T`\dfrac{5}{11}`, reveal]]} />
      <ChoiceRow x={80} y={692} start={() => L(4, 0)} hl={2} hlAt={wf(s, 5, 'choice c', 1)} />
      <Chime at={reveal + 6} />
    </>
  );
};

// ---------- solution 2 ----------
const PX = 1060;
const Sol2: SceneComponent = ({ scene: s }) => {
  const cross = wf(s, 1, 'cross out');
  const rowG = wf(s, 2, 'last row');
  const colG = wf(s, 2, 'last column');
  const st = (r: number, c: number, f: number): CellSt => {
    const dead = r <= 5 && c <= 5 && f >= cross + (r + c) * 3;
    const glow = (r === 6 && f >= rowG) || (c === 6 && f >= colG);
    return { bg: dead ? 'linear-gradient(to top right, transparent 48%, #a9b0bf 48.5%, #a9b0bf 51.5%, transparent 52%), #dcdfe8' : glow ? 'rgba(12,194,129,0.28)' : '#fff', op: dead ? 0.45 : 1 };
  };
  const f = useCurrentFrame();
  const s10 = [wf(s, 3, 'four and six'), wf(s, 3, 'five and five'), wf(s, 3, 'six and four')];
  const s11 = [wf(s, 4, 'five and six'), wf(s, 4, 'six and five')];
  const s12 = wf(s, 4, 'six and six');
  const five = wf(s, 5, 'five and five');
  const rings: Ring[] = [
    { r: 4, c: 6, at: s10[0] }, { r: 5, c: 5, at: s10[1], red: five, out: wf(s, 5, 'so five') }, { r: 6, c: 4, at: s10[2] },
    { r: 5, c: 6, at: s11[0] }, { r: 6, c: 5, at: s11[1] }, { r: 6, c: 6, at: s12 },
  ];
  const six = wf(s, 4, 'six squares');
  return (
    <>
      <Grid start={wf(s, 0, 'second way')} rowAt={wf(s, 0, 'gold picks')} colAt={wf(s, 0, 'silver the')} st={st} rings={rings} />
      <GridLegend rowAt={wf(s, 0, 'gold picks')} colAt={wf(s, 0, 'silver the')} />
      <div style={{ position: 'absolute', left: GX - 4, top: GY - 4, width: 5 * CELL + 8, height: 5 * CELL + 8, border: `7px dashed ${FAIL}`, borderRadius: 20, boxSizing: 'border-box', opacity: ease(f, cross + 30, 10) * (1 - ease(f, wf(s, 2, 'thirty six'), 12)) }} />
      <EqSplit x={PX} y={240} size={64} parts={[[T`5 \times 5`, wf(s, 1, 'five rows')], ['= 25', wf(s, 1, 'twenty five')]]} color={DARKRED} />
      <EqSplit x={PX} y={330} size={64} parts={[['36 - 25', wf(s, 2, 'thirty six')], ['= 11', wf(s, 2, 'eleven')]]} lastColor={DKG} />
      <Chip x={PX} y={450} w={250} at={wf(s, 3, 'sum ten')} size={50}>sum 10</Chip>
      <Chip x={PX} y={540} w={250} at={wf(s, 4, 'sum eleven')} size={50}>sum 11</Chip>
      <Chip x={PX} y={630} w={250} at={wf(s, 4, 'sum twelve')} size={50}>sum 12</Chip>
      <Chip x={PX} y={730} at={six} end={wf(s, 5, 'crossed')} bg={DKV} size={54}>6 squares</Chip>
      <EqSplit x={PX} y={715} size={64} lastColor={C.green} parts={[[T`5 \text{ squares}`, wf(s, 5, 'so five', 1)], [T`\text{out of } 11`, wf(s, 5, 'eleven')]]} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; letter: string; tex: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, letter, tex, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 30, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', ...fadeUp(f, a, 12) }}>
      <div style={{ position: 'absolute', left: 28, top: 0, display: 'flex', alignItems: 'center', gap: 20, height: h }}>
        <span style={{ width: 66, height: 66, borderRadius: 18, background: C.line, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{letter}</span>
        <span style={{ position: 'relative', display: 'inline-block', padding: '0 14px', color: C.muted }}>
          <Tex tex={tex} size={56} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 8, background: FAIL, borderRadius: 4, transform: `rotate(-14deg) scaleX(${ease(f, a + 10, 10)})` }} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 8, background: FAIL, borderRadius: 4, transform: `rotate(14deg) scaleX(${ease(f, a + 14, 10)})` }} />
        </span>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const dN = sq(s, 3, 'four five six', 'needs');
  const five = wf(s, 2, 'five and five');
  return (
    <>
      <TrapCard x={60} y={125} w={900} h={345} at={L(0, 0.02)} letter="A" tex={T`\dfrac{5}{36}`}>
        <Chip x={270} y={45} at={wf(s, 0, 'good rolls')} bg={OKG} size={48} h={62}>5 good rolls ✓</Chip>
        <Lb x={270} y={140} at={wf(s, 0, 'all thirty')} color={FAIL} size={50}>÷ all 36 ✗</Lb>
        <Lb x={270} y={230} at={wf(s, 1, 'twenty five')} color={C.ink} size={48}>25 rolls can't happen</Lb>
      </TrapCard>
      <TrapCard x={980} y={125} w={880} h={345} at={L(2, 0.02)} letter="E" tex={T`\dfrac{6}{11}`}>
        <Die v={5} size={110} x={270} y={50} bg={GOLD} style={fadeUp(f, five)} />
        <Die v={5} size={110} x={400} y={50} bg={SILV} style={fadeUp(f, five)} />
        <Lb x={270} y={215} at={wf(s, 2, 'is ten', 1)} color={DKG} size={50}>sum 10 ✓</Lb>
        <Lb x={580} y={215} at={wf(s, 2, 'no six')} color={FAIL} size={50}>no 6 ✗</Lb>
      </TrapCard>
      <TrapCard x={60} y={485} w={900} h={350} at={L(3, 0.02)} letter="D" tex={T`\dfrac{1}{2}`}>
        <Die v={6} size={90} x={270} y={40} bg={GOLD} style={fadeUp(f, wf(s, 3, 'die is six', 2))} />
        <Lb x={385} y={55} at={wf(s, 3, 'other')} color={C.ink} size={50}>other die:</Lb>
        {['4,', '5,', '6'].map((t, i) => <Lb key={i} x={650 + i * 70} y={51} at={dN[i]} color={DKV} size={56} weight={900}>{t}</Lb>)}
        <Lb x={270} y={150} at={wf(s, 4, 'three out')} color={DARKRED} size={52} weight={900}>3 out of 6</Lb>
        <Lb x={270} y={235} at={wf(s, 4, 'either one', 0)} color={C.ink} size={48}>either die could be the 6</Lb>
      </TrapCard>
      <TrapCard x={980} y={485} w={880} h={350} at={L(5, 0.02)} letter="B" tex={T`\dfrac{1}{3}`}>
        <EqSplit x={270} y={70} size={60} color={DARKRED} parts={[[T`1/3 \text{ of } 11`, wf(s, 5, 'eleven')], ['< 4', wf(s, 5, 'less than')]]} />
        <Chip x={270} y={200} at={wf(s, 5, 'five good')} bg={OKG} size={50} h={66}>5 good rolls ✓</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const one = wf(s, 0, 'a one', 1);
  return (
    <>
      <Die v={f >= one ? 1 : 0} q size={200} x={740} y={190} bg={GOLD} style={fadeUp(f, wf(s, 0, 'two fair dice'))} />
      <Die v={0} q size={200} x={980} y={190} bg={SILV} style={fadeUp(f, wf(s, 0, 'two fair dice', 0, 5))} />
      <Text x={960} y={470} w={1600} size={56} weight={800} align="center" style={fadeUp(f, wf(s, 0, 'at least one'))}>
        <Mark on={wf(s, 0, 'at least one')}>At least one</Mark> die shows a 1.
      </Text>
      <EqSplit x={960} y={580} size={72} center parts={[[T`P(\text{sum}`, wf(s, 1, 'the sum')], [T`\leq 5) = {} ?`, wf(s, 1, 'most five', 1)]]} />
    </>
  );
};

const VariantA: SceneComponent = ({ scene: s }) => {
  const reg = (r: number, c: number) => r === 1 || c === 1;
  const rowR = wf(s, 0, 'gold one');
  const colR = wf(s, 0, 'silver one');
  const dimAt = wf(s, 0, 'eleven');
  const goodRow = sq(s, 2, 'one two three four', 'silver is');
  const goodCol = sq(s, 2, 'two three four', 'gold is');
  const goodAt = (r: number, c: number) => (r === 1 ? goodRow[c - 1] : c === 1 && r >= 2 && r <= 4 ? goodCol[r - 2] : INF);
  const st = (r: number, c: number, f: number): CellSt => {
    const inR = reg(r, c) && f >= (r === 1 ? rowR : colR);
    const good = r + c <= 5 && reg(r, c) && f >= goodAt(r, c);
    return { bg: good ? 'rgba(12,194,129,0.4)' : inR ? 'rgba(123,97,255,0.2)' : '#fff', op: !reg(r, c) && f >= dimAt ? 0.25 : 1 };
  };
  const seven = wf(s, 4, 'seven');
  return (
    <>
      <Grid start={4} rowAt={0} colAt={0} st={st} />
      <GridLegend rowAt={0} colAt={0} />
      <EqSplit x={PX} y={210} size={64} parts={[['6', wf(s, 0, 'six rolls')], [T`+\,5`, wf(s, 0, 'plus five')], ['= 11', wf(s, 0, 'eleven')]]} />
      <EqSplit x={PX} y={300} size={64} parts={[[T`1\,+`, wf(s, 1, 'at most', 0)], ['4 = 5', wf(s, 1, 'at most four', 2)]]} />
      <EqSplit x={PX} y={390} size={60} color={DKG} parts={[[T`\text{other die} \leq`, wf(s, 1, 'other die')], ['4', wf(s, 1, 'at most four', 2)]]} />
      <EqSplit x={PX} y={500} size={68} parts={[['4 + 3', wf(s, 3, 'four plus')], ['= 7', wf(s, 3, 'seven')], [T`\text{good rolls}`, wf(s, 3, 'good rolls')]]} />
      <EqSplit x={PX} y={640} size={88} lastColor={C.green} parts={[['P =', seven], [T`\dfrac{7}{11}`, seven]]} />
      <Chime at={seven + 6} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const keep = wf(s, 0, 'keep only');
  const tgt = wf(s, 1, 'target');
  const CS = 66;
  const RXX = 250;
  const RY = 240;
  return (
    <>
      <Text x={250} y={130} w={1400} size={64} weight={900} color={VIO} style={fadeUp(f, 6)}>Told something? Shrink the world first.</Text>
      {range(36).map((n) => {
        const r = Math.floor(n / 6) + 1;
        const c = (n % 6) + 1;
        const six = r === 6 || c === 6;
        const hit = six && r + c >= 10;
        const lit = hit && f >= tgt;
        return <div key={n} style={{ position: 'absolute', left: RXX + (c - 1) * CS + 3, top: RY + (r - 1) * CS + 3, width: CS - 6, height: CS - 6, borderRadius: 12, background: lit ? OKG : '#8d94d6', opacity: ease(f, 4 + n * 0.5, 8) * (six ? 1 : 1 - ease(f, keep + (r + c) * 2, 14)) }} />;
      })}
      <Lb x={780} y={300} at={wf(s, 0, 'told')} end={keep} size={60} color={C.ink} weight={900}>all 36 rolls</Lb>
      <Lb x={780} y={300} at={keep} size={60} color={DKG} weight={900}>only the 11 with a 6</Lb>
      <Lb x={780} y={420} at={tgt} size={60} color={DKV} weight={900}>5 of them reach 10</Lb>
      <SignOff start={wf(s, 1, 'happy rolling')} text="Happy rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['Two fair dice are rolled.', 'At least one shows a 6.', 'Sum at least 10?'], true, 6),
  'sol1-world': Sol1World,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: makePause(['Two fair dice are rolled.', 'At least one shows a 1.', 'Sum at most 5?'], false, 1),
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a gold die showing 6 next to a silver die with a question mark. Never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Big', <span key="t" style={{ color: C.red }}>Total?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Die v={6} size={250} x={30} y={150} bg={GOLD} />
      <Die v={0} q size={250} x={350} y={150} bg={SILV} />
    </div>
  </ThumbFrame>
);

export type { Scene };
