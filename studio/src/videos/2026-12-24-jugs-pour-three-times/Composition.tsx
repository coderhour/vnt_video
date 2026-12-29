import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-jugs-pour-three-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green, RED = C.red, INK = C.ink;
const OR = '#ff9d42', ORB = '#e06d00', ORT = '#c85f00';
const BL = '#a9d8ff', BLB = '#5fb0ee', BLT = '#1f74bd';
const COL = { A: C.violet, B: '#0aa56b' };
const SHADOW = '0 6px 24px rgba(30,40,80,0.08)';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = words into the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, { skip = 0, off = 0, nth = 0 } = {}) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};

// ---------- small blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from - 1, 8) }}>{children}</div>;
};
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, size = 52, color = INK, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
type Part = [React.ReactNode, number, string?];
/** A stacked fraction in the text's own font and colour. */
const Fr: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 0.98, fontWeight: 900 }}>
    <span>{a}</span><span style={{ alignSelf: 'stretch', height: 6, borderRadius: 3, background: 'currentColor', margin: '3px -5px' }} /><span>{b}</span>
  </span>
);
/** One row; each part fades in when it is spoken. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 52, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), fontSize: size, fontWeight: 800, lineHeight: 1.2 }}>
      {parts.map(([t, s, c = INK], i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, color: c, opacity: ease(f, s, 8) }}>{t}</span>
      ))}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- jugs ----------
type Jug = 'A' | 'B';
/** An open glass jug (outline only) with its handle on the outer side. */
const Glass: React.FC<{ j: Jug; x: number; y: number; w: number; h: number }> = ({ j, x, y, w, h }) => (
  <>
    <div style={{ position: 'absolute', left: j === 'A' ? x - 34 : x + w - 8, top: y + h * 0.22, width: 42, height: h * 0.42, boxSizing: 'border-box', border: `8px solid ${COL[j]}`, borderRadius: j === 'A' ? '26px 0 0 26px' : '0 26px 26px 0' }} />
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `8px solid ${COL[j]}`, borderTop: 'none', borderRadius: '8px 8px 34px 34px', background: '#fff' }} />
  </>
);
const JugName: React.FC<{ j: Jug; x: number; y: number }> = ({ j, x, y }) => (
  <div style={{ position: 'absolute', left: x - 120, top: y, zIndex: 7, width: 240, height: 64, borderRadius: 32, background: COL[j], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>JUG {j}</div>
);

// The puzzle figure before a pause: the two starting jugs and the three pours. Levels never change. 888 x 460.
export const FILL_MAIN = [0.72, 0.72]; // share of the jug's height; verify.py: never nearest the answer
export const FILL_VAR = [0.9, 0.45];
const FW = 250, FH = 300, FGAP = 300, FX = { A: 44, B: 44 + FW + FGAP };
type FigT = { a?: number; b?: number; p?: [number, number, number] };
const Figure: React.FC<{ x: number; y: number; s?: number; v?: boolean; t?: FigT; plain?: boolean }> = ({ x, y, s = 1, v = false, t = {}, plain = false }) => {
  const f = useCurrentFrame();
  const p = t.p ?? [-99, -99, -99];
  const fill = v ? FILL_VAR : FILL_MAIN;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 888, height: 460, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      {(['A', 'B'] as Jug[]).map((j, i) => (
        <div key={j}>
          <JugName j={j} x={FX[j] + FW / 2} y={0} />
          <Glass j={j} x={FX[j]} y={78} w={FW} h={FH} />
          <div style={{ position: 'absolute', left: FX[j] + 8, top: 78 + FH - 8 - FH * fill[i], width: FW - 16, height: FH * fill[i], background: i ? OR : BL, borderTop: `7px solid ${i ? ORB : BLB}`, boxSizing: 'border-box', borderRadius: '0 0 26px 26px' }} />
          <Label x={FX[j] + FW / 2} y={78 + FH + 12} size={50} color={i ? ORT : BLT} start={i ? t.b : t.a}>{plain ? '' : v ? `${[8, 4][i]} cups ` : '6 cups '}{i ? 'juice' : 'water'}</Label>
        </div>
      ))}
      {p.map((st, i) => {
        if (f < st) return null;
        const back = i === 1, c = back ? COL.B : COL.A;
        const x0 = FX.A + FW + 22, x1 = FX.B - 22, yy = 160 + i * 104;
        const g = ease(f, st, 14), a = back ? x1 : x0, z = a + (back ? x0 - x1 : x1 - x0) * g, d = back ? 1 : -1;
        return (
          <div key={i} style={{ opacity: ease(f, st, 5) }}>
            <div style={{ position: 'absolute', left: x0, width: x1 - x0, top: yy - 70, height: 58, display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: c, whiteSpace: 'nowrap' }}>
              <span style={{ width: 58, height: 58, borderRadius: 29, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
              {!plain && <span>{v ? 4 : 2} cups</span>}
            </div>
            <svg width={888} height={460} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={a} y1={yy} x2={z + d * 16} y2={yy} stroke={c} strokeWidth={10} strokeLinecap="round" />
              <polygon points={`${z},${yy} ${z + d * 28},${yy - 18} ${z + d * 28},${yy + 18}`} fill={c} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

// ---------- block model: every pour is exactly the top row (4 blocks) ----------
type Col = 'o' | 'b';
type Loc = [Jug, number];
type Blk = { id: string; c: Col; locs: Loc[] }; // locs after: start, pour 1, stir, pour 2, stir, pour 3
/** Builds the six states. `mixB` / `mixA` = columns of the FEWER colour per row (blue in B, orange in A) once stirred. */
const model = (a: number, b: number, mixB: number[][], mixA: number[][]): Blk[] => {
  const blks: Blk[] = [
    ...Array.from({ length: a }, (_, i): Blk => ({ id: `w${i}`, c: 'b', locs: [['A', i]] })),
    ...Array.from({ length: b }, (_, i): Blk => ({ id: `j${i}`, c: 'o', locs: [['B', i]] })),
  ];
  const last = (k: Blk) => k.locs[k.locs.length - 1];
  const pour = (from: Jug, to: Jug) => {
    const n = blks.filter((k) => last(k)[0] === from).length, m = blks.length - n;
    blks.forEach((k) => { const [j, s] = last(k); k.locs.push(j === from && s >= n - 4 ? [to, m + s - (n - 4)] : [j, s]); });
  };
  const stir = (jug: Jug, rows: number[][], few: Col) => {
    const mine = blks.filter((k) => last(k)[0] === jug);
    if (mine.length !== rows.length * 4) throw new Error('stir pattern does not fit the jug');
    const want = mine.map((_, s): Col => (rows[Math.floor(s / 4)].includes(s % 4) ? few : few === 'o' ? 'b' : 'o'));
    const free = want.map((c, s) => ({ c, s })).filter(({ c, s }) => mine.find((k) => last(k)[1] === s)!.c !== c);
    const next = new Map<Blk, Loc>();
    mine.forEach((k) => {
      if (want[last(k)[1]] === k.c) return;
      const i = free.findIndex((q) => q.c === k.c);
      if (i < 0) throw new Error('stir pattern has the wrong colour count');
      next.set(k, [jug, free.splice(i, 1)[0].s]);
    });
    blks.forEach((k) => k.locs.push(next.get(k) ?? last(k)));
  };
  pour('A', 'B'); stir('B', mixB, 'b'); pour('B', 'A'); stir('A', mixA, 'o'); pour('A', 'B');
  return blks;
};
const MAIN = model(12, 12, [[1], [3], [0], [2]], [[2], [0], [3]]); // 1 block = 1 scoop
const VAR = model(8, 4, [[1, 3], [0, 2]], [[1], [3]]); // 1 block = 1 cup
const colorsAt = (m: Blk[], stage: number, j: Jug): Col[] =>
  m.filter((k) => k.locs[stage][0] === j).sort((p, q) => p.locs[stage][1] - q.locs[stage][1]).map((k) => k.c);

const P = 88, JW = 4 * P + 44, HEAD = 34, JH = HEAD + 4 * P + 22, JY = 215;
const JX = { A: 74, B: 566 };
const JC = { A: JX.A + JW / 2, B: JX.B + JW / 2 };
const slotXY = (j: Jug, s: number): [number, number] => [JX[j] + 22 + (s % 4) * P + 4, JY + HEAD + (3 - Math.floor(s / 4)) * P + 4];
const Block: React.FC<{ x: number; y: number; c: Col; op?: number; z?: number }> = ({ x, y, c, op = 1, z = 2 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: P - 8, height: P - 8, boxSizing: 'border-box', borderRadius: 14, background: c === 'o' ? OR : BL, border: `5px solid ${c === 'o' ? ORB : BLB}`, opacity: op, zIndex: z }} />
);
/** Start frames of each step: pours can send juice (o) and water (b) at different words. */
type Steps = { p1?: number; s1?: number; p2o?: number; p2b?: number; s2?: number; p3o?: number; p3b?: number };
const PAST = -999;
const S1: Steps = { p1: PAST, s1: PAST }, S2: Steps = { ...S1, p2o: PAST, p2b: PAST };

const Jugs: React.FC<{ m: Blk[]; t: Steps; blocksAt?: { A: number; B: number }; ring?: [Jug, number, number, number][]; strips?: [Jug, number, number, number][] }> = ({ m, t, blocksAt, ring = [], strips = [] }) => {
  const f = useCurrentFrame();
  const swirl = ([['B', t.s1], ['A', t.s2]] as [Jug, number | undefined][]).filter(([, s]) => s !== undefined && f >= s && f < s + 30);
  return (
    <div style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
      {(['A', 'B'] as Jug[]).map((j) => (
        <div key={j}>
          <JugName j={j} x={JC[j]} y={134} />
          <Glass j={j} x={JX[j]} y={JY} w={JW} h={JH} />
          {blocksAt && f < blocksAt[j] + 14 && (
            <div style={{ position: 'absolute', left: JX[j] + 8, top: JY + HEAD + P, width: JW - 16, height: 3 * P + 14, background: j === 'A' ? BL : OR, borderRadius: '0 0 26px 26px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: INK, opacity: 1 - ease(f, blocksAt[j], 14) }}>6 cups {j === 'A' ? 'water' : 'juice'}</div>
          )}
        </div>
      ))}
      {m.map((k) => {
        const st = [t.p1, t.s1, k.c === 'o' ? t.p2o : t.p2b, t.s2, k.c === 'o' ? t.p3o : t.p3b];
        let [x, y] = slotXY(...k.locs[0]);
        let moving = false;
        for (let i = 0; i < 5; i++) {
          const s = st[i];
          if (s === undefined || f < s) break;
          const p = ease(f, s, i % 2 ? 26 : 34);
          const [ax, ay] = slotXY(...k.locs[i]), [zx, zy] = slotXY(...k.locs[i + 1]);
          const hop = k.locs[i][0] !== k.locs[i + 1][0];
          x = ax + (zx - ax) * p;
          y = ay + (zy - ay) * p - (hop ? Math.sin(Math.PI * p) * ((ay + zy) / 2 - 125) : 0);
          moving = p < 1 && (ax !== zx || ay !== zy);
        }
        return <Block key={k.id} x={x} y={y} c={k.c} z={moving ? 6 : 2} op={blocksAt ? ease(f, blocksAt[k.locs[0][0]], 14) : 1} />;
      })}
      {strips.map(([j, n, a, b], i) => f >= a && f < b && Array.from({ length: n - 1 }, (_, r) => (
        <div key={`${i}-${r}`} style={{ position: 'absolute', left: JX[j] - 12, top: JY + HEAD + (3 - r) * P - 3, width: (JW + 24) * ease(f, a, 14), height: 6, background: INK, borderRadius: 3, zIndex: 4 }} />
      )))}
      {ring.map(([j, r, a, b], i) => f >= a && f < b && (
        <div key={i} style={{ position: 'absolute', left: JX[j] + 12, top: JY + HEAD + (3 - r) * P - 8, width: 4 * P + 20, height: P + 16, boxSizing: 'border-box', border: `8px solid ${RED}`, borderRadius: 22, opacity: ease(f, a, 8), zIndex: 5 }} />
      ))}
      {swirl.map(([j, s]) => (
        <svg key={j} width={200} height={200} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: JC[j] - 100, top: JY + 130, zIndex: 8, opacity: ease(f, s!, 5) * (1 - ease(f, s! + 24, 6)), transform: `rotate(${(f - s!) * 14}deg)` }}>
          <path d="M0 -70 A70 70 0 1 1 -70 0" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M-96 0 L-44 0 L-70 -36 Z" fill={INK} />
        </svg>
      ))}
    </div>
  );
};
const Mini: React.FC<{ c: Col }> = ({ c }) => <span style={{ display: 'inline-block', width: 48, height: 48, boxSizing: 'border-box', borderRadius: 11, background: c === 'o' ? OR : BL, border: `4px solid ${c === 'o' ? ORB : BLB}` }} />;
const Legend: React.FC<{ y?: number; start?: number; text: string }> = ({ y = 640, start = -99, text }) => (
  <Label x={522} y={y} start={start} size={48}><span style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Mini c="o" /><Mini c="b" />{text}</span></Label>
);

// ---------- tracking table ----------
type Cell = [string, number] | null;
type TRow = { label: string; s: number; cells: [Cell, Cell, Cell, Cell] };
const TX = 1040, CX = (c: number) => TX + 210 + c * 153, RY = (r: number) => 268 + r * 84;
const Table: React.FC<{ rows: TRow[]; unit: string; start?: number }> = ({ rows, unit, start = -99 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <>
      {(['A', 'B'] as Jug[]).map((j, i) => <div key={j} style={{ position: 'absolute', left: CX(i * 2) + 5, top: 134, width: 296, height: 64, borderRadius: 32, background: COL[j], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>JUG {j}</div>)}
      {[unit, 'juice', 'water', 'juice', 'water'].map((h, c) => <div key={c} style={{ position: 'absolute', left: c ? CX(c - 1) : TX, top: 202, width: c ? 153 : 200, textAlign: 'center', fontSize: 48, fontWeight: 800, color: c === 0 ? C.muted : c % 2 ? ORT : BLT, opacity: o }}>{h}</div>)}
      {rows.map((r, i) => f >= r.s && (
        <div key={i} style={{ opacity: ease(f, r.s, 8) }}>
          <div style={{ position: 'absolute', left: TX, top: RY(i), width: 825, height: 76, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
          <div style={{ position: 'absolute', left: TX + 22, top: RY(i), height: 76, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{r.label}</div>
          {!r.cells[0] && <div style={{ position: 'absolute', left: CX(0), top: RY(i), width: 306, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>not needed</div>}
          {r.cells.map((c, k) => c && f >= c[1] && <div key={k} style={{ position: 'absolute', left: CX(k), top: RY(i), width: 153, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: k % 2 ? BLT : ORT, opacity: ease(f, c[1], 6) }}>{c[0]}</div>)}
        </div>
      ))}
    </>
  );
};
const cells = (v: [number, number, number, number], s = -99): TRow['cells'] => v.map((n): Cell => [String(n), s]) as TRow['cells'];

// ---------- question ----------
const VAL = [<Fr key="1" a="1" b="2" />, <Fr a="9" b="16" />, <Fr key="5" a="5" b="8" />, <Fr a="2" b="3" />, <Fr a="3" b="4" />];
const Choices: React.FC<{ x: number; y: number; pulses?: number[]; bad?: number; good?: boolean }> = ({ x, y, pulses = [], bad = -1, good = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * interpolate(f, [pulses[i], pulses[i] + 28], [0, 1], clamp));
        const g = good && i === 2, r = i === bad;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 204, top: y, width: 186, height: 134, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 52, fontWeight: 900, background: g ? OK : r ? RED : C.card, color: g || r ? '#fff' : INK, border: `5px solid ${p > 0.01 ? C.violet : 'transparent'}`, boxShadow: SHADOW, transform: `scale(${1 + 0.07 * p})` }}>
            <span style={{ color: g || r ? '#fff' : C.violet }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </>
  );
};
const PROMPT = [
  'Jug A has 6 cups of water and Jug B has 6 cups of juice.', 'Pour 2 cups from Jug A into Jug B and stir.', 'Then pour 2 cups from Jug B into Jug A and stir.',
  'Then pour 2 cups from Jug A into Jug B again.', 'What fraction of the drink in Jug B is juice?',
];
const Board: React.FC<{ on?: number[]; t?: FigT; pulses?: number[] }> = ({ on = [], t, pulses }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 126, width: 930, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 34px', boxShadow: SHADOW, fontSize: 48, fontWeight: 700, lineHeight: 1.25 }}>
        {PROMPT.map((l, i) => <span key={i}><span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${on[i] === undefined ? 0 : ease(f, on[i], 24) * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>{l}</span> </span>)}
      </div>
      <Figure x={1000} y={150} t={t} />
      <Choices x={50} y={680} pulses={pulses} />
    </>
  );
};
const Goal: React.FC<{ top: number; bottom: number; q: number }> = ({ top, bottom, q }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1210, top: 670, display: 'flex', alignItems: 'center', gap: 30, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ color: ORT, opacity: ease(f, top, 8) }}>juice in jug B</div>
        <div style={{ height: 7, background: INK, borderRadius: 4, opacity: ease(f, bottom, 8) }} />
        <div style={{ opacity: ease(f, bottom, 8) }}>all drink in jug B</div>
      </div>
      <div style={{ opacity: ease(f, q, 8), color: C.violet, fontSize: 64 }}>= ?</div>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'what');
  return <Figure x={294} y={150} s={1.5} plain t={{ b: wf(scene, 0, 'juice'), p: [t, t + 9, t + 18] }} />;
};
const Question: SceneComponent = ({ scene }) => {
  const g = wf(scene, 5, 'fraction');
  return (
    <>
      <Board on={[wf(scene, 1, 'jug a'), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)]}
        t={{ a: wf(scene, 1, 'six'), b: wf(scene, 1, 'six', { nth: 1 }), p: [at(scene, 2), at(scene, 3), at(scene, 4)] }}
        pulses={['one half', 'nine', 'five', 'two', 'three'].map((w) => wf(scene, 6, w))} />
      <Goal top={g} bottom={wf(scene, 5, 'drink')} q={wf(scene, 5, 'is juice')} />
    </>
  );
};
/** A scoop of evenly mixed drink (a pattern, no ratio to read off). */
const Scoop: React.FC<{ x: number; start: number; end: number }> = ({ x, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={180} height={110} viewBox="0 0 180 110" style={{ position: 'absolute', left: x, top: 722, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <defs><pattern id={`mx${x}`} width={24} height={24} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={24} height={24} fill={OR} /><rect width={12} height={24} fill={BL} /></pattern></defs>
      <line x1={110} y1={26} x2={172} y2={14} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d="M8 24 H118 Q118 96 63 96 Q8 96 8 24 Z" fill={`url(#mx${x})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const swap = wf(scene, 1, 'the juice') - 6;
  return (
    <>
      <Board />
      <Label x={1110} y={656} center={false} start={wf(scene, 0, 'stirred')} end={swap} size={50}>stirred = mixed evenly</Label>
      <Scoop x={1190} start={wf(scene, 0, 'mixed')} end={swap} />
      <Label x={1420} y={738} start={wf(scene, 0, 'is the same')} end={swap} size={72}>=</Label>
      <Scoop x={1480} start={wf(scene, 0, 'every')} end={swap} />
      <Goal top={swap + 6} bottom={wf(scene, 1, 'over')} q={wf(scene, 1, 'drink')} />
    </>
  );
};
const PauseCard: React.FC<{ scene: Scene; v?: boolean }> = ({ scene, v }) => (
  <>
    <Figure x={40} y={150} v={v} />
    <div style={{ position: 'absolute', left: 950, top: 170, width: 460, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px', boxShadow: SHADOW, fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
      Stir after pours 1 and 2.
      <div style={{ marginTop: 22 }}>What fraction of the drink in Jug B is juice?</div>
    </div>
    {!v && <Choices x={50} y={680} />}
    <Countdown scene={scene} seconds={5} x={1650} y={v ? 480 : 460} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} v />;

// ---------- solution 1 ----------
const R0: TRow = { label: 'Start', s: -99, cells: cells([0, 12, 12, 0]) };
const R1: TRow = { label: 'Pour 1', s: -99, cells: cells([0, 8, 12, 4]) };
const R2: TRow = { label: 'Pour 2', s: -99, cells: cells([3, 9, 9, 3]) };
const Pour1: SceneComponent = ({ scene }) => {
  const aN = wf(scene, 1, 'twelve', { nth: 1 }), bN = wf(scene, 1, 'twelve', { nth: 2 });
  const go = wf(scene, 2, 'first'), k = wf(scene, 1, 'jug a has');
  return (
    <>
      <Jugs m={MAIN} t={{ p1: go }} blocksAt={{ A: aN, B: bN }} ring={[['A', 2, wf(scene, 2, 'moves'), go]]} />
      <Legend start={wf(scene, 0, 'scoop')} text="1 block = 1 scoop" />
      <Eq x={1450} y={330} center end={k} size={76} parts={[['1 scoop', wf(scene, 0, 'scoop')], [<>= <Fr a="1" b="2" /></>, wf(scene, 0, 'half')], ['cup', wf(scene, 0, 'half')]]} />
      <Table unit="scoops" start={k} rows={[
        { label: 'Start', s: k, cells: [['0', aN], ['12', aN], ['12', bN], ['0', bN]] },
        { label: 'Pour 1', s: at(scene, 3), cells: [['0', wf(scene, 3, 'eight')], ['8', wf(scene, 3, 'eight')], ['12', wf(scene, 3, 'twelve')], ['4', wf(scene, 3, 'four')]] },
      ]} />
      <Eq x={522} y={730} center end={at(scene, 2)} parts={[['6 cups', wf(scene, 1, 'six')], ['= 12 scoops', wf(scene, 1, 'twelve')]]} />
      <Eq x={522} y={730} center end={at(scene, 3)} parts={[['2 cups', wf(scene, 2, 'two')], ['= 4 scoops', wf(scene, 2, 'four')]]} />
      <Label x={JC.B} y={730} start={wf(scene, 3, 'sixteen')}>16 in all</Label>
    </>
  );
};
const Pour2: SceneComponent = ({ scene }) => {
  const o = wf(scene, 1, 'three'), b = wf(scene, 1, 'one scoop');
  return (
    <>
      <Jugs m={MAIN} t={{ p1: PAST, s1: 2, p2o: o, p2b: b }} strips={[['B', 4, wf(scene, 0, 'sixteen'), o - 4]]} ring={[['B', 3, wf(scene, 0, 'four'), o - 4]]} />
      <Legend text="1 block = 1 scoop" />
      <Table unit="scoops" rows={[R0, R1, { label: 'Pour 2', s: at(scene, 2), cells: [['3', wf(scene, 2, 'three', { nth: 1 })], ['9', wf(scene, 2, 'nine', { nth: 1 })], ['9', wf(scene, 2, 'nine')], ['3', wf(scene, 2, 'three')]] }]} />
      <Eq x={522} y={712} center parts={[['4 scoops', wf(scene, 0, 'four')], ['of 16', wf(scene, 0, 'sixteen')], [<>= <Fr a="1" b="4" /></>, wf(scene, 0, 'one fourth')], ['of jug B', wf(scene, 0, 'one fourth')]]} />
      <Eq x={TX + 60} y={528} parts={[[<Fr a="1" b="4" />, wf(scene, 1, 'one fourth')], ['of 12 juice', wf(scene, 1, 'its juice'), ORT], ['= 3 scoops', o, ORT]]} />
      <Eq x={TX + 60} y={670} parts={[[<Fr a="1" b="4" />, wf(scene, 1, 'one fourth', { nth: 1 })], ['of 4 water', wf(scene, 1, 'its water'), BLT], ['= 1 scoop', b, BLT]]} />
    </>
  );
};
const Pour3: SceneComponent = ({ scene }) => {
  const o = wf(scene, 1, 'one scoop'), b = wf(scene, 1, 'three'), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const nine = wf(scene, 2, 'nine'), ten = wf(scene, 2, 'ten'), six = wf(scene, 2, 'sixteen'), third = wf(scene, 0, 'one third');
  return (
    <>
      <Confetti x={1735} y={740} start={L4} seed={4} />
      <Jugs m={MAIN} t={{ ...S2, s2: 2, p3o: o, p3b: b }} strips={[['A', 3, wf(scene, 0, 'twelve'), o - 4]]} ring={[['A', 2, wf(scene, 0, 'four'), o - 4]]} />
      <Legend text="1 block = 1 scoop" />
      <Table unit="scoops" rows={[R0, R1, R2, { label: 'Pour 3', s: nine, cells: [null, null, ['10', ten], ['6', six]] }]} />
      <Eq x={522} y={712} center end={nine} parts={[['4 scoops of 12', wf(scene, 0, 'four')], [<>= <Fr a="1" b="3" /></>, third], ['of jug A', third]]} />
      <Eq x={TX + 60} y={528} end={nine} parts={[[<Fr a="1" b="3" />, wf(scene, 1, 'one third')], ['of 3 juice', wf(scene, 1, 'its juice'), ORT], ['= 1 scoop', o, ORT]]} />
      <Eq x={TX + 60} y={670} end={nine} parts={[[<Fr a="1" b="3" />, wf(scene, 1, 'one third', { nth: 1 })], ['of 9 water', wf(scene, 1, 'its water'), BLT], ['= 3 scoops', b, BLT]]} />
      <Eq x={TX + 60} y={690} end={L3} parts={[['9', nine, ORT], ['+ 1', wf(scene, 2, 'plus one'), ORT], ['= 10 juice scoops', ten, ORT]]} />
      <Label x={JC.B} y={730} start={six}>16 in all</Label>
      <Eq x={TX + 20} y={650} size={62} parts={[[<Fr a="10" b="16" />, L3], ['=', wf(scene, 3, 'divide the top', { skip: 2 })], [<Fr a="10 ÷ 2" b="16 ÷ 2" />, wf(scene, 3, 'divide the top', { skip: 2 })], ['=', wf(scene, 3, 'fraction')], [<Fr a="5" b="8" />, L4, OK]]} />
      <Badge x={1735} y={740} start={L4}>C</Badge>
      <Chime start={L4 + 50} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wf(scene, 0, 'never'), six = wf(scene, 0, 'six'), L5 = at(scene, 5), qu = wf(scene, 1, "that's one fourth", { skip: 1 });
  const X = TX + 10;
  const chg = wf(scene, 2, "doesn't"), ans = wf(scene, 4, 'five eighths');
  return (
    <>
      <Jugs m={MAIN} t={{ p1: n, s1: n + 34, p2o: n + 64, p2b: n + 64, s2: n + 100, p3o: at(scene, 2), p3b: at(scene, 2) }} ring={[['A', 2, at(scene, 2) - 12, at(scene, 2)]]} />
      <div style={{ position: 'absolute', left: JX.A, top: 640, width: JX.B + JW - JX.A, height: 26, boxSizing: 'border-box', border: `8px solid ${ORB}`, borderTop: 'none', borderRadius: '0 0 18px 18px', opacity: ease(f, six, 10) }} />
      <Label x={522} y={676} start={six} color={ORT} size={56}>6 cups of juice in all</Label>
      <Legend y={760} text="2 blocks = 1 cup" />
      <Label x={1450} y={270} start={n - 18} end={wf(scene, 1, 'jug a') - 4} size={64} color={ORT}>Juice never disappears.</Label>
      <Label x={1450} y={390} start={wf(scene, 0, 'there')} end={wf(scene, 1, 'jug a') - 4} size={56}>It only changes jugs.</Label>
      <Win to={L5}>
        <Eq x={X} y={130} parts={[['Jug A:', wf(scene, 1, 'jug a')], ['3', wf(scene, 1, 'three'), ORT], ['of 12', wf(scene, 1, 'twelve')], [<>= <Fr a="1" b="4" /></>, qu], ['juice', qu]]} />
        <Eq x={X} y={258} parts={[['Pour out:', at(scene, 2)], [<>still <Fr a="1" b="4" /> juice</>, chg]]} />
        <Eq x={X} y={388} parts={[['Jug A:', wf(scene, 3, 'jug a')], ['6', wf(scene, 3, 'six')], ['− 2', wf(scene, 3, 'minus')], ['= 4 cups', wf(scene, 3, 'four')]]} />
        <Eq x={X} y={462} parts={[[<Fr a="1" b="4" />, wf(scene, 3, 'one fourth')], ['of 4 cups', wf(scene, 3, 'of that')], ['= 1 cup juice', wf(scene, 3, 'one cup'), ORT]]} />
      </Win>
      <Eq x={X} y={612} parts={[['Jug B:', at(scene, 4)], ['6 − 1', at(scene, 4)], ['= 5 cups juice', wf(scene, 4, 'five'), ORT]]} />
      <Eq x={X} y={692} parts={[['5 of 8 cups', wf(scene, 4, 'eight')], [<>= <Fr a="5" b="8" /></>, ans, OK]]} />
      <Win from={L5}>
        <div style={{ position: 'absolute', left: TX, top: 140, width: 820, height: 440, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, boxShadow: SHADOW }} />
        <Label x={TX + 410} y={180} color={C.violet} size={60}>When to pick this way</Label>
        <Label x={TX + 410} y={310} start={wf(scene, 5, 'one jug')} size={54}>One jug is easier</Label>
        <Label x={TX + 410} y={440} start={wf(scene, 5, 'then subtract')} size={54}>Then: total − easy jug</Label>
      </Win>
      <Chime start={ans + 30} />
    </>
  );
};

// ---------- traps ----------
const TJug: React.FC<{ j: Jug; col: Col[]; dimFrom?: number; lit?: [number, number]; note: string }> = ({ j, col, dimFrom = 99, lit, note }) => {
  const f = useCurrentFrame();
  const x = 200, y = 296;
  return (
    <>
      <Glass j={j} x={x} y={y} w={JW} h={JH} />
      {col.map((c, s) => {
        const on = lit && lit[0] === s ? ease(f, lit[1], 8) : 0;
        const bx = x + 26 + (s % 4) * P, by = y + HEAD + (3 - Math.floor(s / 4)) * P + 4;
        return (
          <div key={s}>
            <Block x={bx} y={by} c={c} op={s >= dimFrom ? 0.22 + 0.78 * on : 1} />
            {on > 0.01 && <div style={{ position: 'absolute', left: bx - 10, top: by - 10, width: P + 12, height: P + 12, boxSizing: 'border-box', border: `8px solid ${RED}`, borderRadius: 22, opacity: on, zIndex: 5 }} />}
          </div>
        );
      })}
      <Label x={x + JW / 2} y={y + JH + 22} size={48}>{note}</Label>
    </>
  );
};
const Idea: React.FC<{ strike: number; children: React.ReactNode }> = ({ strike, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 720, top: 320, height: 130, display: 'flex', alignItems: 'center', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', color: RED }}>
      <span style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16 }}>{children}
        <span style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc((100% + 16px) * ${ease(f, strike, 14)})`, background: RED, borderRadius: 4 }} />
      </span>
    </div>
  );
};
const FINAL_B = colorsAt(MAIN, 5, 'B');
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // each trap holds a moment into the next line, so its last number stays up 2 s; picture and chip switch together
  const tB = wf(scene, 1, 'nine'), tD = at(scene, 3), tE = at(scene, 4) + 12;
  const bad = f < tB ? 0 : f < tD ? 1 : f < tE ? 3 : 4;
  const X = 720;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 282, width: 1720, height: 548, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: SHADOW }} />
      <Choices x={459} y={130} bad={bad} good />
      {bad === 0 && <>
        <TJug j="A" col={'obobboboobob'.split('') as Col[]} note="1 block = 1 cup" />
        <Idea strike={wf(scene, 0, 'together')}>Everything in one jug?</Idea>
        <Eq x={X} y={510} parts={[['6 cups juice', wf(scene, 0, 'six'), ORT], ['of 12 cups', wf(scene, 0, 'out of')]]} />
        <Label x={X} y={630} center={false} start={wf(scene, 0, 'mixed')}>But the jugs stay apart.</Label>
      </>}
      {bad === 1 && <>
        <TJug j="B" col={FINAL_B} dimFrom={12} lit={[12 + FINAL_B.slice(12).indexOf('o'), wf(scene, 2, 'juice scoop')]} note="1 block = 1 scoop" />
        <Idea strike={wf(scene, 2, 'misses')}>Only the 9 left in B?</Idea>
        <Eq x={X} y={510} parts={[['9 juice scoops', wf(scene, 1, 'nine juice'), ORT], ['of 16', wf(scene, 1, 'scoops left')]]} />
        <Label x={X} y={630} center={false} start={wf(scene, 2, 'juice scoop')}>Pour 3 brings 1 more.</Label>
      </>}
      {bad === 3 && <>
        <TJug j="B" col={FINAL_B} note="2 blocks = 1 cup" />
        <Idea strike={wf(scene, 3, 'but')}><Fr a="2" b="3" /> of 8 cups is juice?</Idea>
        <Eq x={X} y={480} parts={[['That needs', wf(scene, 3, 'need')], [<>5 <Fr a="1" b="3" /></>, wf(scene, 3, 'more')], ['cups of juice.', wf(scene, 3, 'more')]]} />
        <Label x={X} y={650} center={false} start={wf(scene, 3, 'but')}>Only 5 cups are juice.</Label>
      </>}
      {bad === 4 && <>
        <TJug j="B" col={colorsAt(MAIN, 1, 'B')} note="2 blocks = 1 cup" />
        <Idea strike={wf(scene, 4, 'stopped after')}>Stop after pour 1?</Idea>
        <Label x={X} y={510} center={false} start={wf(scene, 4, 'stopped after')}>Two more pours to go!</Label>
        <Eq x={X} y={630} parts={[['6 cups juice', wf(scene, 4, 'six'), ORT], ['of 8 cups', wf(scene, 4, 'out of')]]} />
      </>}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p: [number, number, number] = [at(scene, 1), wf(scene, 1, 'then'), wf(scene, 2, 'then')];
  const line = (s: number, t: React.ReactNode, c = INK) => <div style={{ color: c, ...fadeUp(f, s, 10) }}>{t}</div>;
  return (
    <>
      <Figure x={50} y={220} v t={{ a: wf(scene, 0, 'eight'), b: wf(scene, 0, 'four'), p }} />
      <div style={{ position: 'absolute', left: 990, top: 140, width: 870, height: 640, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 44px', boxShadow: SHADOW, fontSize: 52, fontWeight: 800, lineHeight: 1.25, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ color: C.violet, fontSize: 60, fontWeight: 900 }}>Your turn: bigger pours!</div>
        {line(wf(scene, 0, 'jug a'), 'Jug A: 8 cups of water', BLT)}
        {line(wf(scene, 0, 'jug b'), 'Jug B: 4 cups of juice', ORT)}
        {line(p[0], '1. Pour 4 cups A to B, stir')}
        {line(p[1], '2. Pour 4 cups B to A, stir')}
        {line(p[2], '3. Pour 4 cups A to B')}
        {line(wf(scene, 2, 'what'), 'What fraction of jug B is juice?', C.violet)}
      </div>
    </>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const s1 = wf(scene, 0, 'four water', { off: 24 }), o2 = wf(scene, 1, 'two juice'), b2 = wf(scene, 1, 'two water');
  const s2 = at(scene, 3) - 24, o3 = wf(scene, 3, 'one juice'), b3 = wf(scene, 3, 'three water'), L5 = at(scene, 5);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, { nth });
  return (
    <>
      <Confetti x={1735} y={740} start={L5} seed={9} />
      <Jugs m={VAR} t={{ p1: w(0, 'first'), s1, p2o: o2, p2b: b2, s2, p3o: o3, p3b: b3 }}
        ring={[['B', 1, at(scene, 1), o2 - 4], ['A', 1, at(scene, 3) + 3, o3 - 4]]} />
      <Legend text="1 block = 1 cup" />
      <Table unit="cups" rows={[
        { label: 'Start', s: -99, cells: cells([0, 8, 4, 0]) },
        { label: 'Pour 1', s: w(0, 'jug b'), cells: [['0', w(0, 'four', 2)], ['4', w(0, 'four', 2)], ['4', w(0, 'four')], ['4', w(0, 'four', 1)]] },
        { label: 'Pour 2', s: w(1, 'jug b', 1), cells: [['2', w(2, 'two')], ['6', w(2, 'six')], ['2', w(1, 'two of')], ['2', w(1, 'each')]] },
        { label: 'Pour 3', s: w(4, 'jug b'), cells: [null, null, ['3', w(4, 'three')], ['5', w(4, 'eight')]] },
      ]} />
      <Eq x={TX + 60} y={640} end={at(scene, 2)} parts={[[<Fr a="1" b="2" />, at(scene, 1)], ['of jug B:', at(scene, 1)], ['2 juice', o2, ORT], ['+ 2 water', b2, BLT]]} />
      <Label x={JC.A} y={730} start={w(2, 'eight')} end={o3}>8 in all</Label>
      <Eq x={TX + 60} y={640} end={w(4, 'two')} parts={[[<Fr a="1" b="2" />, at(scene, 3)], ['of jug A:', at(scene, 3)], ['1 juice', o3, ORT], ['+ 3 water', b3, BLT]]} />
      <Eq x={TX + 60} y={640} parts={[['2', w(4, 'two'), ORT], ['+ 1', w(4, 'plus one'), ORT], ['= 3 cups juice', w(4, 'three'), ORT]]} />
      <Label x={JC.B} y={730} start={w(4, 'eight')}>8 in all</Label>
      <Eq x={TX + 60} y={718} parts={[['Jug B:', w(4, 'fraction')], [<Fr a="3" b="8" />, L5, OK], ['juice', L5]]} />
      <Badge x={1735} y={740} start={L5}><span style={{ fontSize: 90 }}>3/8</span></Badge>
      <Chime start={L5 + 60} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const go = wf(scene, 0, 'pour');
  return (
    <>
      <Jugs m={MAIN} t={{ ...S1, p2o: go, p2b: go }} strips={[['B', 4, -99, go]]} ring={[['B', 3, wf(scene, 0, 'when'), go]]} />
      <Label x={1450} y={190} size={68} color={C.violet}>The big idea</Label>
      <Label x={1450} y={330} start={wf(scene, 0, 'part')} size={58}>part of the jug goes</Label>
      <Label x={1450} y={435} start={wf(scene, 0, 'that same')} size={58} color={C.violet}>so</Label>
      <Label x={1450} y={540} start={wf(scene, 0, 'same part')} size={58} color={ORT}>the same part of its juice</Label>
      <Label x={1450} y={615} start={wf(scene, 0, 'same part')} size={58} color={ORT}>goes too</Label>
      <SignOff start={at(scene, 1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause1, 'sol1-pour1': Pour1, 'sol1-pour2': Pour2, 'sol1-pour3': Pour3,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the two starting jugs and the three pours, no amounts, no mixed colours.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Mixed', <span key="l" style={{ color: RED }}>up?</span>]}>
    <div style={{ position: 'relative', width: 666, height: 345 }}><Figure x={0} y={0} s={0.75} plain /></div>
  </ThumbFrame>
);
