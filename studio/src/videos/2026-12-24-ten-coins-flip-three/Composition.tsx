import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Mark, Pill } from '../../lib/ui';
import {
  AnswerPill, BigCoin, Card, Coin, FadeSvg, GREY, L, mv, NEVER, ORANGE, PDot, pos, Ring, RX, SLUG, StartTable, Strip, TICK, Txt,
} from './parts';
import type { Badge, Chord, Flip, Mark as RMark, Tok } from './parts';

export { SLUG };

const RED = C.red, GRN = C.green, VIO = C.violet;
const Q = 'Ten coins sit in a circle, all heads up. A move flips three coins that are next to each other. What is the fewest moves needed to make all ten coins tails up?';

/** Pause scenes: countdown scaled to fit above the caption band. */
const SmallCountdown: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.72)', transformOrigin: '1440px 450px' }}>
    <Countdown scene={scene} seconds={5} x={1440} y={710} tick={TICK} />
  </div>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.1), b = L(scene, 0, 0.58), q = L(scene, 1, 0.02);
  return (
    <>
      <Ring dx={440} dy={-20} arcLife={70} tokFrom={NEVER}
        tokens={[{ k: 2, f: a, kind: 'used' }, { k: 2, f: b - 4, kind: 'none' }, { k: 4, f: b, kind: 'used' }, { k: 4, f: q, kind: 'none' }]}
        flips={[mv(a + 8, 2), mv(b + 8, 4)]}>
        <FadeSvg start={q}>
          <text x={520} y={470} textAnchor="middle" dominantBaseline="central" fontSize={220} fontWeight={900} fill={VIO}>?</text>
        </FadeSvg>
      </Ring>
      <Pill x={1400} y={400} color={C.primary} style={{ fontSize: 64, padding: '14px 40px', opacity: ease(useCurrentFrame(), q, 10) }}>Guess now!</Pill>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 1 - ease(f, 0, 26);
  const a = L(scene, 1, 0.15), b = L(scene, 1, 0.7);
  return (
    <>
      <Ring dx={440 * s} dy={-20 * s} tokFrom={NEVER} tokens={[{ k: 2, f: a, kind: 'used' }, { k: 2, f: b, kind: 'none' }]} flips={[mv(a + 8, 2), mv(b - 14, 2)]} arcLife={90} />
      <Txt y={110} start={0} size={48} weight={700}>
        Ten coins sit in a circle, all heads up. A move flips three coins that are next to each other. What is the{' '}
        <Mark on={L(scene, 2, 0.3)}>fewest moves</Mark> needed to make <Mark on={L(scene, 2, 0.6)}>all ten coins tails up</Mark>?
      </Txt>
      <Choices x={RX} y={620} start={(i) => [L(scene, 3, 0.1), L(scene, 3, 0.42), L(scene, 3, 0.74), L(scene, 4, 0.1), L(scene, 4, 0.5)][i]} items={['4', '5', '6', '8', '10']} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const t8 = L(scene, 1, 0.22), t8b = L(scene, 1, 0.6), l2 = L(scene, 2, 0);
  return (
    <>
      <Ring numFrom={l2} tokFrom={l2} tokens={[{ k: 8, f: t8, kind: 'used' }, { k: 8, f: l2, kind: 'none' }, { k: 3, f: L(scene, 2, 0.15), kind: 'used' }]} flips={[mv(t8 + 8, 8), mv(t8b, 8)]} arcLife={NEVER} />
      <BigCoin x={1130} y={290} flips={[L(scene, 0, 0.3), L(scene, 0, 0.62)]} end={l2} />
      <Txt x={1290} y={225} w={590} start={L(scene, 0, 0.66)} end={l2} size={52} color={C.ink}>2 flips = back to heads</Txt>
      <Card y={470} start={L(scene, 0, 0.78)} size={50} color={C.primary}>each coin: an <span style={{ color: VIO }}>ODD</span> number of flips</Card>
      <Card y={640} start={L(scene, 1, 0.4)} size={50} color={VIO}>each move: <span style={{ color: VIO }}>USE</span> once or <span style={{ color: C.muted }}>SKIP</span></Card>
      <Card y={130} start={L(scene, 2, 0.3)} size={52} color={ORANGE}>move 3 → coins 2, 3, 4</Card>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Ring numFrom={-99} />
    <Txt y={100} start={-99} size={38} weight={700}>{Q}</Txt>
    <Choices x={RX} y={360} start={() => -99} items={['4', '5', '6', '8', '10']} />
    <SmallCountdown scene={scene} />
  </>
);

// ============================================================ sol1-rule
const SolRule: SceneComponent = ({ scene }) => {
  const u1 = L(scene, 0, 0.3), u2 = L(scene, 0, 0.52), u3 = L(scene, 0, 0.74), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const step = (k: number) => L(scene, 3, 0.08 + (k - 4) * 0.1);
  const toks: Tok[] = [
    { k: 1, f: u1, kind: 'used' }, { k: 2, f: u2, kind: 'used' }, { k: 3, f: u3, kind: 'used' },
    { k: 1, f: l1, kind: 'ghost' }, { k: 2, f: l1, kind: 'ghost' }, { k: 3, f: l1, kind: 'ghost' },
    { k: 3, f: L(scene, 2, 0.55), kind: 'lock' },
  ];
  const marks: RMark[] = [{ coin: 2, c: ORANGE, from: L(scene, 0, 0.05), to: l2 }];
  for (let k = 4; k <= 10; k++) {
    toks.push({ k, f: step(k) + 6, kind: 'lock' }, { k, f: l4, kind: 'none' });
    marks.push({ coin: k - 1, c: ORANGE, from: step(k) - 4, to: step(k) + 20 });
  }
  const pat: ('used' | 'skip')[][] = [['used', 'skip', 'skip'], ['skip', 'used', 'skip'], ['skip', 'skip', 'used'], ['used', 'used', 'used']];
  return (
    <>
      <Ring dx={80} numFrom={-99} tokens={toks} marks={marks} arcLife={40} />
      <Card y={110} start={L(scene, 0, 0.1)} end={l1} size={50} color={ORANGE}>coin 2 is touched by moves 1, 2, 3</Card>
      <Txt y={110} start={l1} end={l2} size={44} weight={700} color={C.muted}>filled = use, hollow = skip</Txt>
      {pat.map((row, i) => {
        const s = L(scene, 1, 0.12 + i * 0.2);
        return (
          <div key={i}>
            {row.map((kd, j) => <PDot key={j} x={1060 + j * 100} y={250 + i * 110} k={j + 1} kind={kd} start={s} r={36} end={l2} />)}
            <Txt y={250 + i * 110 - 30} x={1390} w={400} start={s} end={l2} size={50} color={C.primary}>{i < 3 ? '1 flip' : '3 flips'}</Txt>
          </div>
        );
      })}
      <Card y={250} start={l2} end={l3} size={50} color={VIO}>moves 1 and 2: we decide</Card>
      <Card y={410} start={L(scene, 2, 0.45)} end={l3} size={50} color={ORANGE}>move 3: forced</Card>
      <Card y={110} start={l3} end={l4} size={50} color={C.primary}>each coin forces the next move</Card>
      {[4, 5, 6].map((k, i) => <Txt key={k} y={250 + i * 90} start={step(k)} end={l4} size={52} color={VIO}>coin {k - 1} → move {k}</Txt>)}
      <Txt y={520} start={step(8)} end={l4} size={52} color={VIO}>… and so on around</Txt>
      <StartTable start={(i) => L(scene, 4, 0.1 + i * 0.2)} resHead={false} />
    </>
  );
};

// ============================================================ sol1-starts
const SolStarts: SceneComponent = ({ scene }) => {
  const r2 = L(scene, 4, 0), r3 = L(scene, 6, 0);
  const toks: Tok[] = [];
  const flips: Flip[] = [];
  const add = (li: number, t: number, k: number, kind: 'used' | 'skip') => {
    const fr = L(scene, li, t);
    toks.push({ k, f: fr, kind });
    if (kind === 'used') flips.push(mv(fr + 6, k));
  };
  // start 1: use, skip, skip ...
  add(0, 0.3, 1, 'used'); add(0, 0.55, 2, 'skip'); add(0, 0.8, 3, 'skip');
  add(1, 0.5, 4, 'used'); add(1, 0.7, 5, 'skip'); add(1, 0.85, 6, 'skip');
  add(2, 0.2, 7, 'used'); add(2, 0.35, 8, 'skip'); add(2, 0.5, 9, 'skip'); add(2, 0.65, 10, 'used');
  // start 2: skip, use, skip ...
  const clear = (fr: number) => { for (let k = 1; k <= 10; k++) toks.push({ k, f: fr, kind: 'none' }); };
  clear(r2);
  [[0.1, 1, 0], [0.22, 2, 1], [0.33, 3, 0], [0.4, 4, 0], [0.5, 5, 1], [0.58, 6, 0], [0.65, 7, 0], [0.72, 8, 1], [0.8, 9, 0], [0.88, 10, 0]].forEach(([t, k, u]) => add(4, t, k, u ? 'used' : 'skip'));
  clear(r3);
  [[0.1, 1, 0], [0.2, 2, 0], [0.3, 3, 1], [0.4, 4, 0], [0.47, 5, 0], [0.55, 6, 1], [0.62, 7, 0], [0.7, 8, 0], [0.78, 9, 1], [0.88, 10, 0]].forEach(([t, k, u]) => add(6, t, k, u ? 'used' : 'skip'));
  const badges: Badge[] = [
    { coin: 2, text: '×1', c: GRN, from: L(scene, 0, 0.45), to: r2 },
    { coin: 3, text: '×0', c: RED, from: L(scene, 1, 0.15), to: L(scene, 1, 0.5) + 6 },
    { coin: 3, text: '×1', c: GRN, from: L(scene, 1, 0.5) + 12, to: r2 },
    { coin: 10, text: '×2', c: RED, from: L(scene, 3, 0.3), to: r2 },
    { coin: 1, text: '×2', c: RED, from: L(scene, 3, 0.3), to: r2 },
    { coin: 10, text: '×0', c: RED, from: L(scene, 5, 0.3), to: r3 },
    { coin: 1, text: '×0', c: RED, from: L(scene, 7, 0.3) },
  ];
  const marks: RMark[] = [10, 1].map((coin) => ({ coin, c: ORANGE, from: L(scene, 2, 0.7), to: r2 }));
  return (
    <>
      <Ring dx={80} numFrom={-99} tokens={toks} flips={flips} resets={[r2, r3]} badges={badges} marks={marks} arcLife={40} />
      <StartTable start={() => -99} active={[{ row: 0, from: -99, to: r2 }, { row: 1, from: r2, to: r3 }, { row: 2, from: r3 }]}
        res={[{ t: '✗ 10, 1: heads', c: RED, from: L(scene, 3, 0.6) }, { t: '✗ 10: heads', c: RED, from: L(scene, 5, 0.6) }, { t: '✗ 1: heads', c: RED, from: L(scene, 7, 0.6) }, null]} />
      <Strip tokens={toks} y={620} start={L(scene, 1, 0.05)} />
    </>
  );
};

// ============================================================ sol1-all
const SolAll: SceneComponent = ({ scene }) => {
  const toks: Tok[] = [], flips: Flip[] = [];
  const add = (fr: number, k: number, fl = fr + 6) => { toks.push({ k, f: fr, kind: 'used' }); flips.push(mv(fl, k)); };
  add(L(scene, 0, 0.1), 1); add(L(scene, 0, 0.3), 2); add(L(scene, 0, 0.72), 3);
  for (let k = 4; k <= 9; k++) add(L(scene, 1, 0.05 + (k - 4) * 0.14), k);
  add(L(scene, 1, 0.9), 10, L(scene, 2, 0.08)); // coins stay mixed until line 2: no all-tails before it
  const b2 = L(scene, 2, 0.3);
  const badges: Badge[] = [{ coin: 2, text: '×2', c: RED, from: L(scene, 0, 0.45), to: L(scene, 0, 0.78) }, { coin: 2, text: '×3', c: GRN, from: L(scene, 0, 0.85) }];
  for (let k = 1; k <= 10; k++) if (k !== 2) badges.push({ coin: k, text: '×3', c: GRN, from: b2 });
  return (
    <>
      <Ring dx={80} numFrom={-99} tokens={toks} flips={flips} badges={badges} arcLife={32} />
      <StartTable start={() => -99} active={[{ row: 3, from: -99 }]}
        res={[{ t: '✗ 10, 1: heads', c: RED, from: -99 }, { t: '✗ 10: heads', c: RED, from: -99 }, { t: '✗ 1: heads', c: RED, from: -99 }, { t: '✓ 10 moves', c: GRN, from: L(scene, 3, 0.6) }]} />
      <Strip tokens={toks} y={620} start={-99} />
      <AnswerPill x={1230} y={700} text="E  10" start={L(scene, 3, 0.8)} chimeAt={L(scene, 3, 1)} />
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0), l7 = L(scene, 7, 0);
  
  const toks: Tok[] = [];
  const chords: Chord[] = [];
  for (let k = 1; k <= 10; k++) {
    toks.push({ k, f: L(scene, 4, 0.05), kind: 'dot' });
    const s = L(scene, 4, 0.08 + 0.085 * (k - 1));
    chords.push({ a: k, b: ((k + 2) % 10) + 1, from: s, to: s + 14, op: 0.55 });
  }
  const jumps: [number, number, number, number][] = [[1, 4, 5, 0.28], [4, 7, 5, 0.48], [7, 10, 5, 0.68], [10, 3, 6, 0.1], [3, 6, 6, 0.3], [6, 9, 6, 0.42], [9, 2, 6, 0.54], [2, 5, 6, 0.66], [5, 8, 6, 0.78], [8, 1, 6, 0.9]];
  toks.push({ k: 1, f: L(scene, 5, 0.1), kind: 'orange' });
  for (const [a, b, li, t] of jumps) {
    chords.push({ a, b, from: L(scene, li, t) });
    if (b !== 1) toks.push({ k: b, f: L(scene, li, t + 0.04), kind: 'orange' });
  }
  const cx = (c: number) => 1290 + c * 100;
  const dim = (_k: number, f: number) => 1 - 0.65 * ease(f, l5, 12);
  return (
    <>
      <Ring dx={80} numFrom={-99} tokens={toks} chords={chords} dim={dim}
        marks={[{ coin: 2, c: VIO, from: L(scene, 0, 0.3), to: l4 }, { coin: 3, c: VIO, from: L(scene, 0, 0.5), to: l4 }]} />
      {/* panel: the two rows */}
      {[0, 1, 2].map((j) => <PDot key={'a' + j} x={cx(j)} y={210} k={j + 1} kind="plain" start={L(scene, 1, 0.15)} r={36} end={l4} />)}
      {[1, 2, 3].map((j) => <PDot key={'b' + j} x={cx(j)} y={340} k={j + 1} kind="plain" start={L(scene, 1, 0.55)} r={36} end={l4} />)}
      <Txt y={180} w={260} start={L(scene, 1, 0.15)} end={l4} size={50}>coin 2</Txt>
      <Txt y={310} w={260} start={L(scene, 1, 0.55)} end={l4} size={50}>coin 3</Txt>
      <SharedBox start={L(scene, 2, 0.1)} end={l4} />
      <PDot x={cx(0)} y={210} k={1} kind="orange" start={L(scene, 2, 0.45)} r={36} end={l4} />
      <PDot x={cx(3)} y={340} k={4} kind="orange" start={L(scene, 2, 0.55)} r={36} end={l4} />
      <Txt y={470} start={L(scene, 3, 0.1)} end={l4} size={64} color={ORANGE}>move 1 = move 4</Txt>
      <PDot x={1050} y={610} k={1} kind="used" start={L(scene, 3, 0.4)} r={36} end={l4} />
      <PDot x={1150} y={610} k={4} kind="used" start={L(scene, 3, 0.4)} r={36} end={l4} />
      <Txt y={582} x={1230} w={500} start={L(scene, 3, 0.4)} end={l4} size={50}>both used</Txt>
      <PDot x={1050} y={710} k={1} kind="skip" start={L(scene, 3, 0.7)} r={36} end={l4} />
      <PDot x={1150} y={710} k={4} kind="skip" start={L(scene, 3, 0.7)} r={36} end={l4} />
      <Txt y={682} x={1230} w={500} start={L(scene, 3, 0.7)} end={l4} size={50}>both skipped</Txt>
      <Card y={260} start={L(scene, 4, 0.15)} end={l5} size={50} color={ORANGE}>moves 3 apart always match</Card>
      <Txt y={130} start={L(scene, 5, 0.1)} end={l6} size={56} color={ORANGE}>jump by 3: 1 → 4 → 7 → 10</Txt>
      <Card y={130} start={L(scene, 6, 0.12)} end={l7} size={52} color={ORANGE}>10 + 3 = 13 → move 3</Card>
      <Txt y={130} start={L(scene, 7, 0.1)} size={60} color={ORANGE}>10 of 10 moves visited</Txt>
      <Card x={RX} w={420} y={300} start={L(scene, 7, 0.5)} size={52} color={VIO}>all used</Card>
      <Card x={1460} w={420} y={300} start={L(scene, 7, 0.55)} size={52} color={GREY}>all skipped</Card>
      <Txt y={290} x={1780} w={90} start={L(scene, 8, 0.1)} size={80} color={RED}>✗</Txt>
      <Txt y={290} x={1310} w={90} start={L(scene, 8, 0.45)} size={80} color={GRN}>✓</Txt>
      <Txt y={450} start={L(scene, 8, 0.55)} size={60} color={GRN}>all used = 10 moves</Txt>
      <Card y={580} start={L(scene, 9, 0.1)} size={50} color={GRN}>use it when a pattern wraps around a circle</Card>
    </>
  );
};
const SharedBox: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 1340, top: 150, width: 200, height: 250, borderRadius: 24, border: `6px dashed ${C.muted}`, opacity: o }} />
      <div style={{ position: 'absolute', left: 1340, top: 408, width: 200, textAlign: 'center', fontSize: 46, fontWeight: 800, color: C.muted, opacity: o }}>shared</div>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0), l4 = L(scene, 4, 0), l6 = L(scene, 6, 0), l7 = L(scene, 7, 0);
  const toks: Tok[] = [], flips: Flip[] = [];
  const add = (fr: number, k: number, kind: 'used' | 'skip', fl = fr + 6) => { toks.push({ k, f: fr, kind }); if (kind === 'used') flips.push(mv(fl, k)); };
  add(L(scene, 0, 0.25), 1, 'used'); add(L(scene, 0, 0.45), 4, 'used'); add(L(scene, 0, 0.65), 7, 'used'); add(L(scene, 0, 0.88), 10, 'used', L(scene, 1, 0.05));
  for (const fr of [l2, l6]) for (let k = 1; k <= 10; k++) toks.push({ k, f: fr, kind: 'none' });
  // D: skip 1, 2
  add(L(scene, 5, 0.08), 1, 'skip'); add(L(scene, 5, 0.14), 2, 'skip');
  for (let k = 3; k <= 10; k++) add(L(scene, 5, 0.2 + (k - 3) * 0.07), k, 'used');
  // C: skip 1, 2, 4, 5
  [[0.08, 1, 0], [0.15, 2, 0], [0.24, 3, 1], [0.32, 4, 0], [0.39, 5, 0], [0.47, 6, 1], [0.55, 7, 1], [0.63, 8, 1], [0.71, 9, 1], [0.79, 10, 1]].forEach(([t, k, u]) => add(L(scene, 6, t), k, u ? 'used' : 'skip'));
  const badges: Badge[] = [
    { coin: 10, text: '×2', c: RED, from: L(scene, 1, 0.35), to: l2 }, { coin: 1, text: '×2', c: RED, from: L(scene, 1, 0.35), to: l2 },
    { coin: 3, text: '×2', c: RED, from: L(scene, 5, 0.8), to: l6 }, { coin: 10, text: '×2', c: RED, from: L(scene, 5, 0.8), to: l6 },
    { coin: 6, text: '×2', c: RED, from: L(scene, 6, 0.88) }, { coin: 10, text: '×2', c: RED, from: L(scene, 6, 0.88) },
  ];
  const line = (y: number, s: number, e: number | undefined, c: string, t: React.ReactNode, size = 54) => <Txt y={y} start={s} end={e} size={size} color={c}>{t}</Txt>;
  return (
    <>
      <Ring numFrom={-99} tokens={toks} flips={flips} resets={[l2, l6]} badges={badges} arcLife={26} />
      <Card y={120} start={0} end={l2} size={54} color={RED}>A: 4 moves</Card>
      {line(240, L(scene, 0, 0.3), l2, C.ink, '3 × 3 = 9 coins')}
      {line(320, L(scene, 0, 0.72), l2, C.ink, '+ 1 more move')}
      {line(430, L(scene, 1, 0.3), l2, RED, 'coins 10 and 1: flipped twice')}
      {line(510, L(scene, 1, 0.5), l2, RED, 'both stay heads ✗')}
      <Card y={120} start={l2} end={l4} size={54} color={RED}>B: 5 moves</Card>
      {line(240, L(scene, 2, 0.3), l4, C.ink, '5 × 3 = 15 flips → odd')}
      {line(340, L(scene, 3, 0.08), l4, C.ink, 'odd + odd + … (10 of them)', 50)}
      {Array.from({ length: 10 }, (_, i) => <PDot key={i} x={1050 + i * 84} y={470} kind="plain" start={L(scene, 3, 0.2)} r={26} end={l4} />)}
      {Array.from({ length: 5 }, (_, i) => <Pair key={i} x={1012 + i * 168} start={L(scene, 3, 0.35 + i * 0.05)} end={l4} />)}
      {line(600, L(scene, 3, 0.7), l4, C.ink, <>= an <span style={{ color: VIO }}>EVEN</span> total</>, 56)}
      {line(690, L(scene, 3, 0.86), l4, RED, '15 is odd ✗', 56)}
      <Card y={120} start={L(scene, 4, 0.1)} size={50} color={RED}>
        <div>C: 6 moves · 6 × 3 = 18, even</div>
        <Late at={L(scene, 6, 0.9)}><div style={{ color: RED }}>coins 6, 10: ×2, heads</div></Late>
      </Card>
      <Card y={330} start={L(scene, 4, 0.35)} size={50} color={RED}>
        <div>D: 8 moves · 8 × 3 = 24, even</div>
        <Late at={L(scene, 5, 0.85)}><div style={{ color: RED }}>coins 3, 10: ×2, heads</div></Late>
      </Card>
      {line(560, L(scene, 4, 0.75), l7, ORANGE, 'both pass the even test, but…')}
      <Card y={560} start={l7} size={52} color={RED}>fewer than 10 moves → some coin stays heads</Card>
    </>
  );
};
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, at, 10), height: f >= at - 10 ? undefined : 0, overflow: 'hidden' }}>{children}</div>;
};
const Pair: React.FC<{ x: number; start: number; end: number }> = ({ x, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 428, width: 160, height: 84, borderRadius: 42, border: `5px solid ${C.primary}`, opacity: o }} />
      <div style={{ position: 'absolute', left: x, top: 518, width: 160, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.primary, opacity: o }}>even</div>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring n={12} numFrom={-99} coinsFrom={0} />
    <Txt y={130} start={0} size={52} weight={700}>Now 12 coins sit in a circle, all heads. A move still flips three neighbors. What is the fewest moves to make all 12 coins tails?</Txt>
    <Pill x={RX} y={600} color={C.violet} style={{ opacity: ease(useCurrentFrame(), L(scene, 1, 0.1), 10) }}>Your turn!</Pill>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Ring n={12} numFrom={-99} />
    <Txt y={100} start={-99} size={44} weight={700}>12 coins, all heads. A move flips three neighbors. Fewest moves to make all 12 tails?</Txt>
    <SmallCountdown scene={scene} />
  </>
);

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const loop = [1, 4, 7, 10];
  const toks: Tok[] = [], chords: Chord[] = [], flips: Flip[] = [];
  const l2 = L(scene, 2, 0);
  loop.forEach((k, i) => {
    toks.push({ k, f: L(scene, 0, 0.12 + i * 0.16), kind: 'orange' }, { k, f: L(scene, 2, 0.15), kind: 'used' });
    chords.push({ a: k, b: loop[(i + 1) % 4], from: L(scene, 0, 0.27 + i * 0.16 + (i === 3 ? 0.03 : 0)), to: L(scene, 2, 0.05) });
    flips.push(mv(L(scene, 3, 0.15 + i * 0.08), k, 12));
  });
  for (let k = 1; k <= 12; k++) if (!loop.includes(k)) toks.push({ k, f: L(scene, 1, 0.4 + (k % 4) * 0.08), kind: 'skip' });
  const badges: Badge[] = Array.from({ length: 12 }, (_, i) => ({ coin: i + 1, text: '×1', c: GRN, from: L(scene, 3, 0.62) }));
  const l4 = L(scene, 4, 0);
  return (
    <>
      <Ring n={12} numFrom={-99} tokens={toks} chords={chords} flips={flips} badges={badges} ext={0} />
      <Card y={130} start={L(scene, 0, 0.82)} end={l4} size={52} color={ORANGE}>10 + 3 = 13 → move 1</Card>
      <Card y={270} start={L(scene, 1, 0.1)} end={l4} size={52} color={ORANGE}>the loop has 4 moves</Card>
      <Card y={410} start={L(scene, 1, 0.55)} end={l4} size={52} color={GREY}>the other 8 moves: skip</Card>
      <Card y={550} start={L(scene, 2, 0.3)} end={l4} size={52} color={VIO}>moves 1, 4, 7, 10: no overlap</Card>
      <Txt y={160} start={L(scene, 4, 0.1)} size={64} color={C.ink}>3 moves × 3 = 9 &lt; 12</Txt>
      <AnswerPill x={RX + 80} y={330} text="4 moves" start={L(scene, 4, 0.85)} chimeAt={L(scene, 4, 1)} />
    </>
  );
};

// ============================================================ recap
const Mini: React.FC<{ x: number; y: number; n: number; seq: number[]; start: number; label: string }> = ({ x, y, n, seq, start, label }) => {
  const f = useCurrentFrame();
  const r = 105;
  const p = (k: number) => [r * Math.cos(((-90 + ((k - 1) * 360) / n) * Math.PI) / 180), r * Math.sin(((-90 + ((k - 1) * 360) / n) * Math.PI) / 180)];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, textAlign: 'center', opacity: ease(f, start, 12) }}>
      <svg width={260} height={260} viewBox="-130 -130 260 260" style={{ display: 'block', margin: '0 auto' }}>
        <polyline points={seq.map((k) => p(k).join(',')).join(' ')} fill="none" stroke={ORANGE} strokeWidth={8} strokeLinejoin="round" />
        {Array.from({ length: n }, (_, i) => <circle key={i} cx={p(i + 1)[0]} cy={p(i + 1)[1]} r={11} fill={VIO} />)}
      </svg>
      <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>{label}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={300} w={1500} y={110} start={L(scene, 0, 0.15)} size={56} color={VIO}>twice = nothing: use a move once, or skip it</Card>
    <Card x={300} w={1500} y={290} start={L(scene, 1, 0.15)} size={56} color={C.primary}>every coin odd → moves 3 apart match</Card>
    <Card x={300} w={1500} y={470} start={L(scene, 2, 0.1)} size={56} color={ORANGE} style={{ height: 350, display: 'flex', alignItems: 'center' }}>jump by 3</Card>
    <Mini x={980} y={490} n={10} seq={[1, 4, 7, 10, 3, 6, 9, 2, 5, 8, 1]} start={L(scene, 2, 0.4)} label="10 coins: star" />
    <Mini x={1380} y={490} n={12} seq={[1, 4, 7, 10, 1]} start={L(scene, 2, 0.55)} label="12 coins: square" />
    <SignOff start={L(scene, 3, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-rule': SolRule, 'sol1-starts': SolStarts, 'sol1-all': SolAll,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: ring of ten coins, one purple arc over coins 2, 3, 4 (now tails), the rest heads. No numbers, no answer. */
export const Thumb: React.FC = () => {
  const arc = (() => {
    const a = (k: number) => ((-90 + (k - 1) * 36) * Math.PI) / 180;
    const rad = 312, a1 = a(3) - (44 * Math.PI) / 180, a2 = a(3) + (44 * Math.PI) / 180;
    return `M ${520 + rad * Math.cos(a1)} ${470 + rad * Math.sin(a1)} A ${rad} ${rad} 0 0 1 ${520 + rad * Math.cos(a2)} ${470 + rad * Math.sin(a2)}`;
  })();
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Is <span style={{ color: RED }}>4</span></span>, <span key="b">Enough?</span>]}>
      <svg width={640} height={640} viewBox="180 130 680 680">
        <path d={arc} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" />
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = pos(i + 1, 10, 250);
          return <Coin key={i} x={x} y={y} r={58} tails={i >= 1 && i <= 3} />;
        })}
      </svg>
    </ThumbFrame>
  );
};
