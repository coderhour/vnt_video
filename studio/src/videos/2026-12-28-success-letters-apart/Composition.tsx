import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  Arrow, Badge, Block, Bracket, Card, ChoiceChip, Chime, ERR, EqRev, EqSeq, Fade, GRN, type Key, LT, MarkIcon, SLUG, Say, Stamp, Strike, TICK, Tag, VIO, posAt,
} from './parts';
import WORDS from './words.json';

export { SLUG };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i. Throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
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

// ---------- layout ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const WORD = 'SUCCESS';
const VWORD = 'TATTOO';
const VP: [string, string] = ['O', 'T'];
const CH = ['72', '84', '96', '108', '120'];
const AMBER = '#f59f0a';
const SZ = 120;
const YT = 430; // tile row top
const c7 = (i: number) => 960 + (i - 3) * 160; // centre of tile i in a 7-tile row
const FOUR = [705, 875, 1045, 1215]; // U C C E, 50 px gap slots between
const SLOTS = [620, 790, 960, 1130, 1300];
const BLK = { cc: 790, u: 1020, e: 1190 }; // [CC] U E (block centre, tile centres)
const BLKG = [645, 935, 1105, 1275];

type LTP = React.ComponentProps<typeof LT>;
/** Tile by its centre. */
const TC: React.FC<Omit<LTP, 'x' | 'y'> & { c: number; y: number }> = ({ c, y, size = SZ, ...r }) => <LT {...r} x={c - size / 2} y={y} size={size} />;
const Abs: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>);
const pulse = (f: number, t: number) => ease(f, t, 6) * (1 - ease(f, t + 8, 14));

/** Filled circle with a letter, hollow dashed circle, or a numbered pick. */
const Dot: React.FC<{ c: number; y?: number; ch?: string; color?: string; o?: number; hollow?: boolean; size?: number }> = ({ c, y = 240, ch, color = VIO, o = 1, hollow, size = 90 }) =>
  o < 0.01 ? null : (
    <div style={{ position: 'absolute', left: c - size / 2, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', opacity: o, background: hollow ? 'transparent' : color, border: hollow ? `7px dashed ${C.muted}` : 'none', color: hollow ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
      {ch}
    </div>
  );

const Ok: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; color?: string; children: React.ReactNode }> = ({ x, y, start, end, ok = true, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color, opacity: o }}>
      <MarkIcon ok={ok} size={54} start={start} />
      {children}
    </div>
  );
};

/** One gap row: arrows over the gaps (appear at ts[k]) and, optionally, a circle above each (kind: 'S' filled, 'h' hollow, '' none). */
const GapArrows: React.FC<{ xs: number[]; ts: number[]; end?: number; tint?: boolean }> = ({ xs, ts, end, tint }) => {
  const f = useCurrentFrame();
  const e = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <>
      {xs.map((x, k) => (
        <Arrow key={k} x={x} y={335} color={tint && (k === 0 || k === xs.length - 1) ? AMBER : VIO} o={ease(f, ts[k], 8) * e} />
      ))}
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1 = 1e9, m2 = 1e9 }) => (
  <Card x={x} y={y} w={w} start={-14} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    How many arrangements of the letters in SUCCESS have <Mark on={m1}>no two S&apos;s next to each other</Mark> and <Mark on={m2}>the two C&apos;s not next to each other</Mark>?
  </Card>
);
const QCardB: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <Card x={x} y={y} w={w} start={-14} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    How many arrangements of the letters in TATTOO have no two T&apos;s next to each other and the two O&apos;s not next to each other?
  </Card>
);

/** Choice chips, centred on x. */
const Choices: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses }) => {
  const f = useCurrentFrame();
  const o = ease(f, -10, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: o }}>
      {CH.map((c, i) => {
        const p = pulses ? pulse(f, pulses[i]) : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: p > 0.02 ? `4px solid rgba(12,194,129,${p})` : '4px solid transparent', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Shuffle: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg width={240} height={130} viewBox="0 0 240 130" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <path d="M24 56 C 70 0, 160 0, 204 46" stroke={VIO} strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M208 18 L212 62 L170 52 Z" fill={VIO} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
    <path d="M216 76 C 170 130, 80 130, 36 84" stroke={GRN} strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M32 112 L28 68 L70 78 Z" fill={GRN} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTouch = wf(scene, 0, 'touch');
  const tMore = wf(scene, 0, 'more than');
  const tFew = wf(scene, 0, 'fewer');
  const br = ease(f, tTouch, 12);
  return (
    <Bg>
      <Shuffle x={840} y={170} o={ease(f, wf(scene, 0, 'shuffle'), 10)} />
      {[...WORD].map((ch, i) => <TC key={i} ch={ch} c={c7(i)} y={330} />)}
      <Bracket x0={c7(2) - 60} x1={c7(3) + 60} y={330 + SZ + 24} o={br} />
      <Bracket x0={c7(5) - 60} x1={c7(6) + 60} y={330 + SZ + 24} o={br} />
      <Tag x={620} y={640} center start={tMore} size={52}>more than 100?</Tag>
      <Tag x={1300} y={640} center color={GRN} start={tFew} size={52}>fewer?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSeven = wf(scene, 0, 'seven');
  const pu = [0, 1, 2, 3, 4].map((i) => wf(scene, 2, 'here') + 8 * i);
  return (
    <Bg>
      <QCard x={120} y={150} w={1680} size={54} m1={wf(scene, 1, 'no two')} m2={wf(scene, 1, 'and the two')} />
      {[...WORD].map((ch, i) => <TC key={i} ch={ch} c={960 + (i - 3) * 118} y={400} size={100} o={ease(f, tSeven + 2 * i, 10)} />)}
      <Say x={960} y={520} center start={tSeven} size={50} color={C.muted}>7 letters</Say>
      <Choices x={960} y={640} size={56} pulses={pu} />
    </Bg>
  );
};

// ---------- asked ----------
const SLOT_OF = [0, 5, 3, 4, 6, 1, 2]; // S U C C E S S -> pile slot (S S S | C C | U | E)
const GRP = [0, 0, 0, 1, 1, 2, 3];
const pileC = (slot: number) => 960 - 518 + 55 + slot * 118 + GRP[slot] * 70;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 500, AS = 110;
  const t1 = wf(scene, 1, 'letter'), t2 = at(scene, 2, 0);
  const wc = (i: number) => 960 + (i - 3) * 140;
  const labs: [number, number, number][] = [[0, 2, wf(scene, 1, 'three')], [3, 4, wf(scene, 1, 'twice')], [5, 5, wf(scene, 1, 'one')], [6, 6, wf(scene, 1, 'one', 0, 0, 1)]];
  const ln = ['×3', '×2', '×1', '×1'];
  const bO = (k: number) => ease(f, wf(scene, 2, 'touch', 0, 0, k), 10);
  return (
    <Bg>
      <QCard x={120} y={140} w={1680} size={48} />
      <Choices x={960} y={330} size={48} />
      {[...WORD].map((ch, i) => {
        const p = posAt(f, [[0, wc(i), Y], [t1, wc(i), Y], [t1 + 24, pileC(SLOT_OF[i]), Y], [t2, pileC(SLOT_OF[i]), Y], [t2 + 22, wc(i), Y]]);
        return <TC key={i} ch={ch} c={p.x} y={p.y} size={AS} />;
      })}
      {labs.map(([a, b, t], g) => (
        <Say key={g} x={(pileC(a) + pileC(b)) / 2} y={Y + AS + 14} center start={t} end={t2} size={56} color={g === 0 ? VIO : g === 1 ? GRN : C.muted}>{ln[g]}</Say>
      ))}
      <Bracket x0={wc(2) - AS / 2} x1={wc(3) + AS / 2} y={Y + AS + 16} o={bO(0)} />
      <Bracket x0={wc(5) - AS / 2} x1={wc(6) + AS / 2} y={Y + AS + 16} o={bO(1)} />
      <MarkIcon ok={false} size={78} x={wc(6) + AS / 2 + 40} y={Y + 16} start={wf(scene, 2, 'fails')} />
      <Say x={wc(6) + AS / 2 + 140} y={Y + 24} start={wf(scene, 2, 'fails')} size={58} color={ERR}>fails</Say>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={170} w={1060} size={48} />
      <Choices x={650} y={470} size={48} />
      {[...WORD].map((ch, i) => <TC key={i} ch={ch} c={190 + i * 120} y={620} size={110} o={ease(f, 4, 10)} />)}
      <Countdown scene={scene} seconds={5} x={1560} y={570} tick={TICK} />
    </Bg>
  );
};

// ---------- sol1-line ----------
const ASIDE = [200, 330, 460];
const S1L: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSet = wf(scene, 0, 'set'), tLine = wf(scene, 0, 'line up');
  const tSwap = wf(scene, 1, 'match');
  const t3 = at(scene, 3, 0);
  const tDrop = t3 + 4;
  const g = (k: number) => pulse(f, k);
  const gl0 = [0, 1, 2, 3].map((j) => wf(scene, 0, 'u c c e', j));
  // S0 U1 C2 C3 E4 S5 S6 in the word row
  const sIdx = [0, 5, 6];
  const final7 = [c7(0), c7(1), c7(2), c7(3), c7(4), c7(5), c7(6)]; // S U C S C E S
  const sFinal = [final7[0], final7[3], final7[6]];
  const tBetween = wf(scene, 3, 'tile');
  const glow = ease(f, tBetween, 12);
  const uceFinal = [c7(1), c7(2), c7(4), c7(5)];
  return (
    <Bg>
      {sIdx.map((si, k) => {
        const p = posAt(f, [
          [0, c7(si), YT], [tSet, c7(si), YT], [tSet + 30, ASIDE[k], 190, 40],
          [tDrop + 10 + 18 * k, ASIDE[k], 190], [tDrop + 36 + 18 * k, sFinal[k], YT, 90],
        ]);
        return <TC key={`s${si}`} ch="S" c={p.x} y={p.y} />;
      })}
      {['U', 'C', 'C', 'E'].map((ch, j) => {
        const wi = [1, 2, 3, 4][j];
        const sw = j === 1 ? 2 : j === 2 ? 1 : j; // C tiles trade places
        const k: Key[] = [[0, c7(wi), YT], [tLine, c7(wi), YT], [tLine + 26, FOUR[j], YT]];
        if (j === 1 || j === 2) k.push([tSwap, FOUR[j], YT], [tSwap + 26, FOUR[sw], YT, j === 1 ? 46 : -46]);
        k.push([tDrop, FOUR[j === 1 || j === 2 ? sw : j], YT], [tDrop + 24, uceFinal[j], YT]);
        const p = posAt(f, k);
        const gg = Math.max(g(gl0[j]), glow * 0.7);
        return <TC key={j} ch={ch} c={p.x} y={p.y} glow={gg} />;
      })}
      {/* L1: 4 x 3 x 2 x 1 = 24, then halve */}
      <EqSeq x={110} y={580} size={64} segs={[
        { tex: '4', a: wf(scene, 1, 'four') }, { tex: '\\times3', a: wf(scene, 1, 'three') }, { tex: '\\times2', a: wf(scene, 1, 'two') },
        { tex: '\\times1', a: wf(scene, 1, 'one') }, { tex: '=24', a: wf(scene, 1, 'twenty four') },
        { tex: '\\qquad\\dfrac{24}{2}', a: wf(scene, 1, 'halve') }, { tex: '=12', a: wf(scene, 1, 'twelve') }]} />
      <Say x={110} y={705} start={wf(scene, 1, 'twenty four')} size={48} color={C.muted}>if the C&apos;s were different</Say>
      <Ok x={1350} y={YT + 30} start={tSwap + 20} end={at(scene, 2, 0)}>same word</Ok>
      {/* L2: five gaps */}
      <GapArrows xs={SLOTS} ts={[0, 1, 2, 3, 4].map((k) => wf(scene, 2, 'five') + 6 * k)} end={t3} tint />
      <Tag x={960} y={225} center start={wf(scene, 2, 'gaps')} end={t3} size={52}>5 gaps</Tag>
      <EqSeq x={1250} y={620} size={64} end={t3} segs={[
        { tex: '1', a: wf(scene, 2, 'one') }, { tex: '+3', a: wf(scene, 2, 'three') }, { tex: '+1=5', a: wf(scene, 2, 'between') }]} />
    </Bg>
  );
};

// ---------- sol1-gaps ----------
const S1G: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = at(scene, 3, 0);
  const filled = [0, 2, 4], empty = [1, 3];
  const tf = [wf(scene, 1, 'three'), wf(scene, 1, 'three', 0, 10), wf(scene, 1, 'three', 0, 20)];
  const te = [wf(scene, 1, 'two'), wf(scene, 1, 'two', 0, 12)];
  const tp = wf(scene, 2, 'pair');
  const tc = wf(scene, 2, 'counted');
  const pick = (c: number, n: number, a: number) => <Dot key={`${c}-${n}`} c={c} y={720} ch={String(n)} color={C.muted} size={84} o={ease(f, a, 8) * (1 - ease(f, t3, 8))} />;
  return (
    <Bg>
      {[0, 1, 2, 3].map((j) => <TC key={j} ch={'UCCE'[j]} c={FOUR[j]} y={YT} />)}
      <GapArrows xs={SLOTS} ts={[-10, -10, -10, -10, -10]} />
      <Tag x={960} y={150} center start={wf(scene, 0, 'three')} end={at(scene, 1, 0)} size={52}>fill 3 of 5</Tag>
      {filled.map((k, n) => <Dot key={k} c={SLOTS[k]} ch="S" o={ease(f, tf[n], 8)} />)}
      {empty.map((k, n) => <Dot key={k} c={SLOTS[k]} hollow ch={f >= tp + 6 * n && f < t3 ? String(k + 1) : undefined} o={ease(f, te[n], 8)} />)}
      <Tag x={430} y={242} center start={wf(scene, 1, 'fill')} size={52}>fill 3</Tag>
      <Tag x={1600} y={242} center color={C.muted} start={wf(scene, 1, 'empty')} size={52}>leave 2 empty</Tag>
      <EqSeq x={110} y={573} size={64} end={t3} segs={[
        { tex: '5', a: wf(scene, 2, 'five') }, { tex: '\\times4', a: wf(scene, 2, 'four') }, { tex: '=20', a: wf(scene, 2, 'twenty') },
        { tex: '\\qquad\\qquad\\dfrac{20}{2}', a: wf(scene, 2, 'so') }, { tex: '=10', a: wf(scene, 2, 'ten') }]} />
      {pick(170, 2, tp)}{pick(280, 4, tp + 6)}
      <Say x={375} y={724} center start={tc} end={t3} size={56} color={C.muted}>=</Say>
      {pick(470, 4, tc + 6)}{pick(580, 2, tc + 12)}
      <EqSeq x={110} y={610} size={80} segs={[
        { tex: '12', a: wf(scene, 3, 'twelve') }, { tex: '\\times10', a: wf(scene, 3, 'ten') }, { tex: '=120', a: wf(scene, 3, 'one hundred twenty') }]} />
      <Ok x={110} y={760} start={wf(scene, 3, 'every')}>S&apos;s apart</Ok>
    </Bg>
  );
};

// ---------- sol1-fix ----------
const S1F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = at(scene, 5, 0);
  const tBr = wf(scene, 0, 'still');
  const tGlue = wf(scene, 1, 'into');
  const tBlock = wf(scene, 1, 'block');
  const tLeave = wf(scene, 1, 'leaves');
  const tMove = tLeave + 20;
  const gG = ease(f, tBlock, 10);
  // U0 S1 C2 C3 S4 E5 S6
  const tilesK = (i: number): Key[] => {
    const c0 = c7(i);
    if (i === 0) return [[0, c0, YT], [tMove, c0, YT], [tMove + 34, BLK.u, YT, 150]];
    if (i === 2) return [[0, c0, YT], [tGlue, c0, YT], [tGlue + 18, 860, YT], [tMove, 860, YT], [tMove + 30, BLK.cc - 60, YT]];
    if (i === 3) return [[0, c0, YT], [tGlue, c0, YT], [tGlue + 18, 980, YT], [tMove, 980, YT], [tMove + 30, BLK.cc + 60, YT]];
    if (i === 5) return [[0, c0, YT], [tMove, c0, YT], [tMove + 30, BLK.e, YT]];
    return [[0, c0, YT], [tLeave, c0, YT], [tLeave + 20, c0, YT - 130]];
  };
  const bx = posAt(f, tilesK(2)).x - 60;
  const pu = [wf(scene, 1, 'cc'), wf(scene, 1, 'u'), wf(scene, 1, 'e')];
  const emp = [wf(scene, 3, 'one'), wf(scene, 3, 'stays') + 14, wf(scene, 3, 'stays') + 24, wf(scene, 3, 'stays') + 34];
  const e = f < emp[1] ? 3 : f < emp[2] ? 2 : f < emp[3] ? 1 : 0;
  const tF = [wf(scene, 3, 'fill'), wf(scene, 3, 'fill', 0, 7), wf(scene, 3, 'fill', 0, 14)];
  const ta = wf(scene, 3, 'four');
  return (
    <Bg>
      <Fade a={-1} b={t5}>
        {[...'USCCSES'].map((ch, i) => {
          const p = posAt(f, tilesK(i));
          const isS = ch === 'S';
          const o = isS ? 1 - ease(f, tLeave, 16) : 1;
          const gg = i === 0 ? pulse(f, pu[1]) : i === 5 ? pulse(f, pu[2]) : i === 2 || i === 3 ? pulse(f, pu[0]) : 0;
          return <TC key={i} ch={ch} c={p.x} y={p.y} o={o} glow={gg} />;
        })}
        <Block ch="C" x={bx} y={YT} size={SZ} g={gG} tiles={false} />
        <Bracket x0={c7(2) - 60} x1={c7(3) + 60} y={YT + SZ + 24} o={ease(f, tBr, 10) * (1 - ease(f, tGlue, 8))} />
        <Tag x={960} y={250} center start={wf(scene, 1, 'pieces')} end={at(scene, 2, 0)} size={52}>3 pieces</Tag>
        <EqSeq x={110} y={600} size={72} segs={[
          { tex: '3', a: wf(scene, 2, 'three') }, { tex: '\\times2', a: wf(scene, 2, 'two') }, { tex: '\\times1', a: wf(scene, 2, 'one') }, { tex: '=6', a: wf(scene, 2, 'six') }]} />
        <GapArrows xs={BLKG} ts={[0, 1, 2, 3].map((k) => wf(scene, 3, 'four') + 5 * k)} end={at(scene, 4, 0)} />
        {[0, 1, 2, 3].map((k) => {
          const hollowNow = k === e && f >= emp[0];
          const shown = (k < 3 ? ease(f, tF[k], 8) : ease(f, emp[0], 8)) * (1 - ease(f, at(scene, 4, 0), 8));
          return <Dot key={k} c={BLKG[k]} ch={hollowNow ? undefined : 'S'} hollow={hollowNow} o={shown} />;
        })}
        <Tag x={960} y={125} center start={wf(scene, 3, 'four ways')} end={at(scene, 4, 0)} size={52}>4 ways</Tag>
        <EqSeq x={110} y={700} size={72} segs={[
          { tex: '6', a: wf(scene, 4, 'six') }, { tex: '\\times4', a: wf(scene, 4, 'four') }, { tex: '=24', a: wf(scene, 4, 'twenty four') }]} />
        <Tag x={620} y={715} color={ERR} start={wf(scene, 4, 'touch')} size={52}>C&apos;s touch</Tag>
        <Bracket x0={BLK.cc - 120} x1={BLK.cc + 120} y={YT + SZ + 24} o={ease(f, wf(scene, 4, 'touch'), 10) * (1 - ease(f, t5, 8))} />
      </Fade>
      <Fade a={t5 - 4}>
        <EqSeq x={582} y={290} size={104} segs={[
          { tex: '120', a: at(scene, 5, 0) }, { tex: '-', a: wf(scene, 5, 'minus') }, { tex: '24', a: wf(scene, 5, 'twenty four') },
          { tex: '=', a: wf(scene, 5, 'is') }, { tex: '96', a: wf(scene, 5, 'ninety six'), color: C.green }]} />
        <Badge x={960} y={620} start={wf(scene, 5, 'choice')} text="C · 96" />
      </Fade>
      <Fade a={at(scene, 6, 0) - 4}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <Tag x={620} y={300} center start={at(scene, 6, 0)} size={52}>more than 100?</Tag>
        <Tag x={1300} y={300} center color={GRN} start={at(scene, 6, 0)} size={52}>fewer?</Tag>
        <MarkIcon ok size={70} x={1460} y={298} start={wf(scene, 6, 'fewer')} />
        <EqSeq x={730} y={470} size={104} segs={[
          { tex: '96', a: wf(scene, 6, 'fewer') }, { tex: '<', a: wf(scene, 6, 'than') }, { tex: '100', a: wf(scene, 6, 'one hundred') }]} />
      </Fade>
      <Confetti x={960} y={560} start={wf(scene, 5, 'choice')} seed={5} />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- sol2-split ----------
const S2S: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0);
  const tTiles = wf(scene, 2, 'like');
  const cu = ['C', 'U', 'C', 'E'];
  return (
    <Bg>
      {/* L0: U C C E, 12 orders */}
      <Fade a={-1} b={t1}>
        {[...'UCCE'].map((ch, j) => <TC key={j} ch={ch} c={FOUR[j]} y={YT} o={ease(f, 4 + 6 * j, 10)} glow={pulse(f, wf(scene, 0, 'u c c e', j))} />)}
        <Tag x={960} y={290} center start={wf(scene, 0, 'twelve')} size={52}>12 orders</Tag>
      </Fade>
      <Fade a={t1 - 4} b={t2}>
        <Tag x={960} y={150} center start={t1} size={52}>12 orders</Tag>
        <Card x={140} y={260} w={780} start={wf(scene, 1, 'found')} color={ERR} style={{ height: 330 }} />
        <Say x={190} y={290} start={wf(scene, 1, 'with')} size={56} color={ERR}>C&apos;s together</Say>
        <Say x={190} y={370} start={wf(scene, 1, 'six')} size={170} weight={900} color={C.ink}>6</Say>
        <Card x={1000} y={260} w={780} start={wf(scene, 1, 'so')} color={C.green} style={{ height: 330 }} />
        <Say x={1050} y={290} start={wf(scene, 1, 'other')} size={56} color={C.green}>C&apos;s apart</Say>
        <Say x={1050} y={370} start={wf(scene, 1, 'six', 0, 0, 1)} size={170} weight={900} color={C.ink}>6</Say>
        {[...'UCCE'].map((ch, j) => <LT key={`t${j}`} ch={ch} x={430 + 112 * j} y={430} size={100} o={ease(f, wf(scene, 1, 'together') + 3 * j, 10)} />)}
        {[...'CUCE'].map((ch, j) => <LT key={`a${j}`} ch={ch} x={1290 + 112 * j} y={430} size={100} o={ease(f, wf(scene, 1, 'apart') + 3 * j, 10)} />)}
      </Fade>
      <Fade a={t2 - 4} b={t3}>
        {cu.map((ch, j) => <TC key={j} ch={ch} c={FOUR[j]} y={YT} o={ease(f, tTiles + 8 * j, 10)} glow={pulse(f, wf(scene, 2, 'c u c e', j))} />)}
        <GapArrows xs={SLOTS} ts={[0, 1, 2, 3, 4].map((k) => wf(scene, 2, 'five') + 5 * k)} tint />
        <EqRev x={110} y={600} size={72} start={wf(scene, 2, 'ten') - 12} revAt={wf(scene, 2, 'ten')} pre="\dfrac{5\times4}{2}=" post="10" />
        <Tag x={1000} y={640} start={wf(scene, 2, 'ways')} size={52}>10 ways</Tag>
      </Fade>
      <Fade a={t3 - 4}>
        <EqSeq x={625} y={380} size={110} segs={[
          { tex: '6', a: at(scene, 3, 0) }, { tex: '\\times10', a: wf(scene, 3, 'ten') }, { tex: '=60', a: wf(scene, 3, 'sixty'), color: C.green }]} />
        <Tag x={960} y={600} center color={C.green} start={wf(scene, 3, 'good')} size={52}>good ones</Tag>
      </Fade>
    </Bg>
  );
};

// ---------- sol2-rescue ----------
const R5 = (i: number) => 960 + (i - 2) * 160; // U C S C E
const S2R: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0), t4 = at(scene, 4, 0), t5 = at(scene, 5, 0);
  const tDrop = wf(scene, 0, 'drop');
  const tS = wf(scene, 0, 'drop', 0, 14);
  const ks = (j: number): Key[] => {
    const to = [R5(0), R5(1), R5(3), R5(4)][j];
    return [[0, FOUR[j], YT], [tDrop, FOUR[j], YT], [tDrop + 24, to, YT]];
  };
  const sp = posAt(f, [[0, R5(2), 190], [tDrop, R5(2), 190], [tS + 16, R5(2), YT]]);
  const brR = ease(f, wf(scene, 0, 'touch'), 10) * (1 - ease(f, tS + 6, 8));
  const brG = ease(f, tS + 14, 10);
  const lockT = wf(scene, 1, 'choice');
  const gaps = [R5(0) - 80, R5(1) - 80, R5(3) + 80, R5(4) + 80];
  const gT = [0, 1, 2, 3].map((k) => wf(scene, 1, 'four', 0, 0, 0) + 5 * k);
  return (
    <Bg>
      <Fade a={-1} b={t3}>
        {[...'UCCE'].map((ch, j) => {
          const p = posAt(f, ks(j));
          return <TC key={j} ch={ch} c={p.x} y={p.y} o={ease(f, 2 + 4 * j, 10)} glow={pulse(f, wf(scene, 0, 'u c c e', j))} />;
        })}
        <TC ch="S" c={sp.x} y={sp.y} o={ease(f, tDrop, 8)} />
        <Bracket x0={FOUR[1] - 60} x1={FOUR[2] + 60} y={YT + SZ + 24} o={brR} />
        <Bracket x0={R5(1) - 60} x1={R5(3) + 60} y={YT + SZ + 24} o={brG} color={C.green} />
        <Tag x={960} y={150} center color={C.green} start={tS + 18} end={t1} size={52}>S in the middle</Tag>
        <Fade a={t1 - 2} b={t2}>
          <Tag x={960} y={150} center start={wf(scene, 1, 'other two')} size={52}>2 S tiles left</Tag>
          <svg width={56} height={56} viewBox="0 0 40 40" style={{ position: 'absolute', left: R5(2) - 28, top: 340 }}>
            <path d="M11 18 V13 a9 9 0 0 1 18 0 V18" stroke={ERR} strokeWidth={5} fill="none" />
            <rect x={6} y={17} width={28} height={20} rx={5} fill={ERR} opacity={ease(f, lockT, 10)} />
            <circle cx={20} cy={27} r={3} fill="#fff" opacity={ease(f, lockT, 10)} />
          </svg>
        </Fade>
        {gaps.map((x, k) => <Arrow key={k} x={x} y={335} color={VIO} o={ease(f, gT[k], 8) * (1 - ease(f, t2, 8))} />)}
        <EqSeq x={110} y={630} size={64} segs={[
          { tex: '4', a: wf(scene, 2, 'four') }, { tex: '\\times3', a: wf(scene, 2, 'three') }, { tex: '=12', a: wf(scene, 2, 'twelve') },
          { tex: '\\qquad\\dfrac{12}{2}', a: wf(scene, 2, 'halve') }, { tex: '=6', a: wf(scene, 2, 'six') }]} />
      </Fade>
      <Fade a={t3 - 4} b={t5}>
        <EqSeq x={658} y={330} size={110} end={t4} segs={[
          { tex: '6', a: at(scene, 3, 0) }, { tex: '\\times6', a: wf(scene, 3, 'six', 0, 0, 1) }, { tex: '=36', a: wf(scene, 3, 'thirty six'), color: C.green }]} />
        <Tag x={960} y={560} center color={C.green} start={wf(scene, 3, 'good')} end={t4} size={52}>more good ones</Tag>
        <EqSeq x={593} y={330} size={110} segs={[
          { tex: '60', a: t4 }, { tex: '+36', a: wf(scene, 4, 'thirty six') }, { tex: '=', a: wf(scene, 4, 'is') }, { tex: '96', a: wf(scene, 4, 'ninety six'), color: C.green }]} />
        <Ok x={620} y={560} start={wf(scene, 4, 'again')}>same as Solution 1</Ok>
      </Fade>
      <Fade a={t5 - 4}>
        <Say x={960} y={260} center start={t5} size={64}>When to pick this one?</Say>
        <Tag x={560} y={420} center color={C.green} start={wf(scene, 5, 'build')} size={52}>build the good ones</Tag>
        <Say x={960} y={415} center start={wf(scene, 5, 'than')} size={56} color={C.muted}>or</Say>
        <Tag x={1370} y={420} center color={ERR} start={wf(scene, 5, 'take')} size={52}>take away the bad ones</Tag>
      </Fade>
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- traps ----------
const CW = 860, CHH = 340;
const E0 = { x: 100, y: 135 }, A0 = { x: 1020, y: 135 }, D0 = { x: 100, y: 495 }, B0 = { x: 1020, y: 495 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const word = (x: number, y: number, size: number, pitch: number, o: (i: number) => number, ring?: (i: number) => string | undefined, glow?: (i: number) => number, str = 'USCCSES') =>
    [...str].map((ch, i) => <LT key={i} ch={ch} x={x + i * pitch} y={y} size={size} o={o(i)} ring={ring?.(i)} glow={glow?.(i)} />);
  const tE = w(0, 'keeps'), tA = w(2, 'each');
  return (
    <Bg>
      {/* E */}
      <Card x={E0.x} y={E0.y} w={CW} start={at(scene, 0, 0)} color={ERR} style={{ height: CHH }} />
      <ChoiceChip x={E0.x + 24} y={E0.y + 24} letter="E" value="120" start={w(0, 'one hundred twenty')} size={56} />
      {word(E0.x + 48, E0.y + 124, 88, 112, (i) => ease(f, tE + 2 * i, 10))}
      <Bracket x0={E0.x + 48 + 2 * 112} x1={E0.x + 48 + 3 * 112 + 88} y={E0.y + 218} o={ease(f, w(0, 'forgets'), 10)} />
      <Ok x={E0.x + 40} y={E0.y + 254} start={w(0, 'apart')}>S&apos;s apart</Ok>
      <Ok x={E0.x + 450} y={E0.y + 254} ok={false} start={w(0, 'c tiles')}>C&apos;s apart</Ok>
      <Strike color={C.ink} x={E0.x + 20} y={E0.y + 68} w={204} start={w(0, 'c tiles', 0, 8)} />
      {/* A */}
      <Card x={A0.x} y={A0.y} w={CW} start={at(scene, 1, 0)} color={ERR} style={{ height: CHH }} />
      <ChoiceChip x={A0.x + 24} y={A0.y + 24} letter="A" value="72" start={w(1, 'seventy two')} size={56} />
      <EqSeq x={A0.x + 250} y={A0.y + 30} size={56} segs={[
        { tex: '120', a: w(1, 'took') }, { tex: '-24', a: w(1, 'twenty four') }, { tex: '-24', a: w(1, 'twice') }, { tex: '=72', a: w(1, 'twice', 0, 8) }]} />
      <div style={{ position: 'absolute', left: A0.x + 40, top: A0.y + 126, width: 780, height: 196, boxSizing: 'border-box', borderRadius: 28, background: '#f1f3f9', border: `5px solid ${C.line}`, opacity: ease(f, tA, 10) }} />
      <Say x={A0.x + 70} y={A0.y + 130} start={w(2, 'one hundred twenty')} size={56} color={C.muted}>the 120</Say>
      <Say x={A0.x + 470} y={A0.y + 134} start={w(2, 'only')} size={50} color={ERR}>only once</Say>
      {word(A0.x + 70, A0.y + 218, 88, 108, (i) => ease(f, w(2, 'bad') + 2 * i, 10) * 1, (i) => (i === 2 || i === 3 ? ERR : undefined))}
      <Strike color={C.ink} x={A0.x + 20} y={A0.y + 68} w={178} start={w(2, 'take')} />
      {/* D */}
      <Card x={D0.x} y={D0.y} w={CW} start={at(scene, 3, 0)} color={ERR} style={{ height: CHH }} />
      <ChoiceChip x={D0.x + 24} y={D0.y + 24} letter="D" value="108" start={w(3, 'one hundred eight')} size={56} />
      <EqSeq x={D0.x + 300} y={D0.y + 30} size={56} segs={[{ tex: '6\\div2', a: w(3, 'halved') }, { tex: '=3', a: w(3, 'three') }]} />
      <EqSeq x={D0.x + 28} y={D0.y + 120} size={56} segs={[
        { tex: '3\\times4', a: w(4, 'take') }, { tex: '=12', a: w(4, 'twelve') }]} />
      <EqSeq x={D0.x + 372} y={D0.y + 120} size={56} segs={[{ tex: '120-12=108', a: w(4, 'twelve', 0, 14), color: VIO }]} />
      <Block ch="C" x={D0.x + 60} y={D0.y + 226} size={88} o={ease(f, w(4, 'cc'), 10)} g={ease(f, w(4, 'cc', 0, 14), 10)} />
      <Say x={D0.x + 330} y={D0.y + 212} start={w(4, 'one piece')} size={50} color={VIO}>one piece</Say>
      <Say x={D0.x + 330} y={D0.y + 262} start={w(4, 'no twin')} size={50} color={C.muted}>no twin to swap</Say>
      <Strike color={C.ink} x={D0.x + 20} y={D0.y + 68} w={212} start={w(4, 'swap')} />
      {/* B */}
      <Card x={B0.x} y={B0.y} w={CW} start={at(scene, 5, 0)} color={ERR} style={{ height: CHH }} />
      <ChoiceChip x={B0.x + 24} y={B0.y + 24} letter="B" value="84" start={w(5, 'eighty four')} size={56} />
      <EqSeq x={B0.x + 250} y={B0.y + 30} size={56} segs={[
        { tex: '120', a: w(5, 'took') }, { tex: '-36', a: w(5, 'thirty six') }, { tex: '=84', a: w(5, 'thirty six', 0, 14) }]} />
      {word(B0.x + 50, B0.y + 130, 88, 108, (i) => ease(f, w(6, 'an') + 2 * i, 10), (i) => (i === 3 ? C.green : undefined), (i) => (i === 3 ? ease(f, w(6, 'between'), 12) : 0), 'SUCSCES')}
      <Ok x={B0.x + 40} y={B0.y + 250} start={w(6, 'both')}>both rules</Ok>
      <Strike color={C.ink} x={B0.x + 20} y={B0.y + 68} w={178} start={w(6, 'good')} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCardB x={120} y={170} w={1680} size={54} />
      {[...VWORD].map((ch, i) => <TC key={i} ch={ch} pair={VP} c={960 + (i - 2.5) * 150} y={470} o={ease(f, 10 + 3 * i, 10)} />)}
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCardB x={120} y={170} w={1060} size={48} />
      {[...VWORD].map((ch, i) => <TC key={i} ch={ch} pair={VP} c={200 + i * 130} y={560} size={110} o={ease(f, 4, 10)} />)}
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VGRP = [0, 0, 0, 1, 1, 2];
const vpile = (slot: number) => 505 + 60 + slot * 130 + VGRP[slot] * 70;
const VSLOT = [0, 5, 1, 2, 3, 4]; // T A T T O O -> slot
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0), t4 = at(scene, 4, 0), t5 = at(scene, 5, 0);
  const wc = (i: number) => 960 + (i - 2.5) * 150;
  const tg = wf(scene, 0, 'letter');
  const tAs = wf(scene, 1, 'aside');
  const tLine = wf(scene, 1, 'line up');
  const R1 = [820, 960, 1100]; // A O O in the stack
  const G3 = [790, 960, 1130]; // A O O with gaps
  const tm = t2 + 2;
  const tGlue = wf(scene, 3, 'glue');
  const t2o = wf(scene, 3, 'two');
  const tFill = wf(scene, 4, 'fill');
  // rowB: A [OO] ; rowA: [OO] A
  const bA = 840, bO1 = 1010, bO2 = 1130;
  const aO1 = 840, aO2 = 960, aA = 1130;
  const yA = 330, yB = 540;
  const kT = (i: number): Key[] => {
    const slot = vpile(VSLOT[i]);
    return [[0, wc(i), YT + 20], [tg, wc(i), YT + 20], [tg + 22, slot, YT + 20]];
  };
  const asideT = [ASIDE[0], ASIDE[1], ASIDE[2]];
  const tIdx = [0, 2, 3];
  const sw = (a: Key[], more: Key[]): Key[] => [...a, ...more];
  const emp = [wf(scene, 2, 'one'), wf(scene, 2, 'four', 0, 0, 1) - 30, wf(scene, 2, 'four', 0, 0, 1) - 20, wf(scene, 2, 'four', 0, 0, 1) - 10];
  const e = f < emp[1] ? 3 : f < emp[2] ? 2 : f < emp[3] ? 1 : 0;
  const tF = [wf(scene, 2, 'fill'), wf(scene, 2, 'fill', 0, 7), wf(scene, 2, 'fill', 0, 14)];
  const VR = (ch: string) => ({ ch, pair: VP });
  const ca = [610, 750, 890, 1030, 1170, 1310];
  const gX = [745, 1045, 1225];
  const gX2 = [745, 925, 1225];
  const dropO = (k: number) => ease(f, tFill + 4 * k, 8);
  const oldO = 1 - ease(f, tFill - 8, 6);
  return (
    <Bg>
      <Fade a={-1} b={t5}>
        {/* the three T tiles and A O O */}
        {tIdx.map((i, k) => {
          const p = posAt(f, sw(kT(i), [[tAs, vpile(VSLOT[i]), YT + 20], [tAs + 24, asideT[k], 190, 40]]));
          return <TC key={`t${i}`} {...VR('T')} c={p.x} y={p.y} o={1 - ease(f, tFill, 10)} />;
        })}
        {[1, 4, 5].map((i, k) => {
          const ch = 'AOO'[k];
          const slot = vpile(VSLOT[i]);
          const keys: Key[] = sw(kT(i), [[tLine, slot, YT + 20], [tLine + 26, R1[k], 300, 30],
            [t2, R1[k], 300], [t2 + 24, G3[k], YT],
            [tGlue, G3[k], YT], [tGlue + 22, [bA, bO1, bO2][k], YT],
            [t2o, [bA, bO1, bO2][k], YT], [t2o + 24, [bA, bO1, bO2][k], yB]]);
          const p = posAt(f, keys);
          return <TC key={`a${i}`} {...VR(ch)} c={p.x} y={p.y} o={oldO} />;
        })}
        {/* L0 */}
        <Tag x={960} y={290} center start={wf(scene, 0, 'six')} end={t1} size={52}>6 tiles</Tag>
        {[0, 3, 5].map((s0, g) => (
          <Say key={g} x={g === 0 ? vpile(1) : g === 1 ? (vpile(3) + vpile(4)) / 2 : vpile(5)} y={YT + 160} center start={[wf(scene, 0, 'three'), wf(scene, 0, 'twice'), wf(scene, 0, 'one')][g]} end={t1} size={56} color={g === 0 ? VIO : g === 1 ? GRN : C.muted}>{['×3', '×2', '×1'][g]}</Say>
        ))}
        {/* L1: the other two orders, 3 orders */}
        {[{ w3: 'OAO', y: 440 }, { w3: 'OOA', y: 580 }].map(({ w3, y }, n) => (
          <Abs key={w3} o={ease(f, wf(scene, 1, n === 0 ? 'middle' : 'last'), 10) * (1 - ease(f, t2, 8))}>
            {[...w3].map((ch, k) => <TC key={k} {...VR(ch)} c={R1[k]} y={y} />)}
          </Abs>
        ))}
        <Tag x={1450} y={440} center start={wf(scene, 1, 'three orders')} end={t2} size={52}>3 orders</Tag>
        {/* L2: 4 ways */}
        <GapArrows xs={[705, 875, 1045, 1215]} ts={[0, 1, 2, 3].map((k) => wf(scene, 2, 'four') + 5 * k)} end={t3} />
        {[0, 1, 2, 3].map((k) => {
          const hollowNow = k === e && f >= emp[0];
          const shown = (k < 3 ? ease(f, tF[k], 8) : ease(f, emp[0], 8)) * (1 - ease(f, t3, 8));
          return <Dot key={k} c={[705, 875, 1045, 1215][k]} ch={hollowNow ? undefined : 'T'} hollow={hollowNow} o={shown} />;
        })}
        <Tag x={960} y={125} center start={wf(scene, 2, 'four ways')} end={t3} size={52}>4 ways</Tag>
        <EqSeq x={110} y={450} size={64} segs={[
          { tex: '3', a: wf(scene, 3, 'three') }, { tex: '\\times4', a: wf(scene, 3, 'four') }, { tex: '=12', a: wf(scene, 3, 'twelve') }]} />
        {/* L3: glued OO, two orders */}
        <Block ch="O" pair={VP} x={bO1 - 60} y={posAt(f, [[t2o, 0, YT], [t2o + 24, 0, yB]]).y} size={SZ} o={oldO} g={ease(f, tGlue + 20, 10)} tiles={false} />
        <Abs o={ease(f, t2o + 6, 10) * oldO}>
          <TC {...VR('O')} c={aO1} y={yA} />
          <TC {...VR('O')} c={aO2} y={yA} />
          <TC {...VR('A')} c={aA} y={yA} />
          <Block ch="O" pair={VP} x={aO1 - 60} y={yA} size={SZ} g={1} tiles={false} />
        </Abs>
        <Tag x={1500} y={440} center start={wf(scene, 3, 'two')} end={tFill} size={52}>2 orders</Tag>
        {/* L4: three gaps each, T tiles fill them, OO bad */}
        <Fade a={t4} b={tFill}>
          {gX.map((x, k) => <Arrow key={`a${k}`} x={x} y={yA - 80} color={VIO} o={ease(f, wf(scene, 4, 'three') + 5 * k, 8)} />)}
          {gX2.map((x, k) => <Arrow key={`b${k}`} x={x} y={yB - 70} color={VIO} o={ease(f, wf(scene, 4, 'three') + 5 * k, 8)} />)}
        </Fade>
        <Abs o={ease(f, tFill - 2, 6)}>
          {/* final 6-tile rows replace the block rows; T tiles drop in */}
          {[...'TOOTAT'].map((ch, k) => <TC key={`r${k}`} {...VR(ch)} c={ca[k]} y={yA} o={ch === 'T' ? dropO([0, 3, 5].indexOf(k)) : 1} />)}
          {[...'TATOOT'].map((ch, k) => <TC key={`q${k}`} {...VR(ch)} c={ca[k]} y={yB} o={ch === 'T' ? dropO([0, 2, 5].indexOf(k)) : 1} />)}
          <Bracket x0={ca[1] - 60} x1={ca[2] + 60} y={yA + SZ + 14} o={ease(f, wf(scene, 4, 'bad'), 10)} />
          <Bracket x0={ca[3] - 60} x1={ca[4] + 60} y={yB + SZ + 14} o={ease(f, wf(scene, 4, 'bad'), 10)} />
        </Abs>
        <EqSeq x={110} y={560} size={64} segs={[{ tex: '2\\times1', a: wf(scene, 4, 'one way') }, { tex: '=2', a: wf(scene, 4, 'two', 0, 0, 1) }]} />
      </Fade>
      <Fade a={t5 - 4}>
        <EqSeq x={640} y={290} size={110} segs={[
          { tex: '12', a: at(scene, 5, 0) }, { tex: '-2', a: wf(scene, 5, 'minus') }, { tex: '=', a: wf(scene, 5, 'is') }, { tex: '10', a: wf(scene, 5, 'ten'), color: C.green }]} />
        <Badge x={960} y={620} start={wf(scene, 5, 'ten')} text="10" />
      </Fade>
      <Confetti x={960} y={600} start={wf(scene, 5, 'ten') + 6} seed={9} />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const tD = wf(scene, 0, 'drop');
  const tGl = wf(scene, 1, 'glue');
  const tAway = wf(scene, 1, 'take');
  const sFinal = [c7(0), c7(3), c7(6)];
  const uce = [c7(1), c7(2), c7(4), c7(5)];
  const lift = ease(f, tAway, 22);
  return (
    <Bg>
      {[0, 1, 2].map((k) => {
        const p = posAt(f, [[0, 600 + 140 * k, 190], [tD + 16 * k, 600 + 140 * k, 190], [tD + 16 * k + 26, sFinal[k], YT, 90]]);
        const o = ease(f, wf(scene, 0, 'letters'), 10) * (1 - ease(f, tGl - 14, 14));
        return <TC key={`s${k}`} ch="S" c={p.x} y={p.y} o={o} />;
      })}
      {['U', 'C', 'C', 'E'].map((ch, j) => {
        const keys: Key[] = [[0, FOUR[j], YT], [wf(scene, 0, 'line up'), FOUR[j], YT], [tD, FOUR[j], YT], [tD + 24, uce[j], YT],
          [tGl, uce[j], YT], [tGl + 34, [BLK.u, BLK.cc - 60, BLK.cc + 60, BLK.e][j], YT, j === 0 ? 150 : 0]];
        const p = posAt(f, keys);
        return <TC key={j} ch={ch} c={p.x} y={p.y} o={ease(f, 4 + 3 * j, 10) * (1 - 0.65 * lift)} />;
      })}
      <Abs o={(1 - 0.65 * lift) * ease(f, tGl + 30, 8)}>
        <Block ch="C" x={BLK.cc - 120} y={YT} size={SZ} g={ease(f, wf(scene, 1, 'pair'), 10)} tiles={false} />
      </Abs>
      <Stamp x={560} y={YT + SZ / 2} sign="-" start={tAway} size={96} />
      <Say x={960} y={640} center start={wf(scene, 0, 'drop')} end={l1} size={56} color={VIO}>others first, then drop the rest in the gaps</Say>
      <Say x={960} y={640} center start={wf(scene, 1, 'glue')} size={56} color={GRN}>glue the other pair, take those away once</Say>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-line': S1L,
  'sol1-gaps': S1G,
  'sol1-fix': S1F,
  'sol2-split': S2S,
  'sol2-rescue': S2R,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;
export type { Scene };

// ---------- thumbnail: SUCCESS tiles, red brackets under the touching pairs ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">No</span>, <span key="b">Touching</span>, <span key="c" style={{ color: ERR }}>Allowed!</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {[...WORD].map((ch, i) => {
        const solid = ch === 'C' || ch === 'S';
        return (
          <g key={i}>
            <rect x={6 + i * 95} y={200} width={86} height={116} rx={18} fill={ch === 'C' ? GRN : ch === 'S' ? VIO : '#fff'} stroke={solid ? 'none' : '#c4cad6'} strokeWidth={4} />
            <text x={49 + i * 95} y={285} textAnchor="middle" fontSize={76} fontWeight={900} fill={solid ? '#fff' : C.ink}>{ch}</text>
          </g>
        );
      })}
      {[[2, 3], [5, 6]].map(([a, b], k) => (
        <path key={k} d={`M ${12 + a * 95} 346 V 366 H ${86 + b * 95} V 346`} stroke={ERR} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
    </svg>
  </ThumbFrame>
);
