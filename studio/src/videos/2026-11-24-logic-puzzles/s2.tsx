import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Bubble, Chc, PCOL, Person, QCard, Stamp } from './kit';
import { Chime, GRN, RED, Say, TICK, Thud, VIO, Win, lineEnd, wf } from './parts';

// ================================================================= EXAMPLE 1
const CL1 = ['Kim is older than Lou.', 'Max is younger than Lou.', 'Nia is older than Kim.', 'Ola is younger than Max.'];
const CH1 = ['Kim', 'Lou', 'Max', 'Nia', 'Ola'];
const CPOS = [[80, 500], [600, 500], [80, 590], [600, 590], [80, 680]];
const LY = (row: number) => 200 + row * 105;

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const clueAt = [w(0, 'kim is older'), w(0, 'max is younger'), w(1, 'nia is older'), w(1, 'ola is younger')];
  const tLou = w(3, 'lou', 0, 10);
  const tKim = w(3, 'kim goes');
  const tMax = w(3, 'max goes');
  const tNia = w(4, 'nia goes');
  const tOla = w(4, 'ola goes');
  const tQ = Math.min(w(1, 'who is the third oldest'), 225); // question on screen by frame 240
  const shift = 1 - ease(f, tNia, 14);
  const final: Record<string, number> = { Nia: 0, Kim: 1, Lou: 2, Max: 3, Ola: 4 };
  const place: Record<string, number> = { Kim: tKim, Lou: tLou, Max: tMax, Nia: tNia, Ola: tOla };
  const rankAt: Record<string, number> = { Nia: w(5, 'nia'), Kim: w(5, 'kim'), Lou: w(5, 'lou'), Max: w(5, 'max'), Ola: w(5, 'ola') };
  const tIsLou = w(5, 'is lou');
  const hi = f >= w(3, 'lou') && f < tKim ? 1 : 0;
  const noteAt = [w(6, 'is second', 1), w(6, 'is first', 1), w(6, 'max'), w(6, 'ola')];
  return (
    <>
      <QCard x={80} y={120} w={1000} start={1}>
        {CL1.map((c, i) => (
          <div key={i} style={{ opacity: ease(f, clueAt[i], 10), transform: `translateX(${(1 - ease(f, clueAt[i], 10)) * -20}px)`, borderRadius: 12, background: i < 2 && hi ? 'rgba(33,196,93,0.22)' : 'transparent', padding: '0 10px', marginLeft: -10 }}>{c}</div>
        ))}
        <div style={{ opacity: ease(f, tQ, 10), color: VIO, fontWeight: 900 }}>Who is the third oldest?</div>
      </QCard>
      {['A', 'B', 'C', 'D', 'E'].map((l, i) => (
        <Chc key={l} x={CPOS[i][0]} y={CPOS[i][1]} letter={l} label={CH1[i]} w={300} start={Math.min(tQ, 200)}
          right={i === 1 ? lineEnd(scene, 5) : undefined}
          red={[0, 3, 2, 4].includes(i) ? noteAt[[0, 3, 2, 4].indexOf(i)] : undefined}
          note={['2nd', undefined, '4th', '1st', '5th'][i]} noteAt={i === 1 ? undefined : noteAt[[0, 3, 2, 4].indexOf(i)]} />
      ))}
      {/* the ladder, oldest at the top */}
      <Win from={w(2, 'our table')}>
        <div style={{ position: 'absolute', left: 1228, top: 195, width: 8, height: 520, background: '#d3d7e2', borderRadius: 4 }} />
        <Say x={1300} y={125} w={560} start={w(2, 'oldest')} size={52} color={C.muted} weight={900}>oldest</Say>
        <Say x={1300} y={745} w={560} start={w(2, 'youngest')} size={52} color={C.muted} weight={900}>youngest</Say>
      </Win>
      {CH1.map((n, k) => {
        const i = CH1.indexOf(n);
        const row = final[n] - (n === 'Nia' || n === 'Ola' ? 0 : shift);
        return (
          <Person key={n} x={1300} y={LY(row)} w={330} name={n} i={i} noTag start={place[n]} ring={n === 'Lou' ? [tIsLou, 1e9, GRN] : undefined} />
        );
      })}
      {['Nia', 'Kim', 'Lou', 'Max', 'Ola'].map((n, r) => {
        const o = ease(f, rankAt[n], 8);
        return o > 0 ? (
          <div key={n} style={{ position: 'absolute', left: 1640, top: LY(r) + 8, width: 80, height: 80, borderRadius: '50%', background: n === 'Lou' && f >= tIsLou ? GRN : '#fff', color: n === 'Lou' && f >= tIsLou ? '#fff' : C.ink, border: `5px solid ${n === 'Lou' && f >= tIsLou ? GRN : '#d3d7e2'}`, boxSizing: 'border-box', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${Math.min(1.15, pop(f, rankAt[n]))})` }}>{r + 1}</div>
        ) : null;
      })}
      <Chime at={lineEnd(scene, 5)} />
      <Confetti x={1400} y={300} start={lineEnd(scene, 5)} seed={5} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const PR = ['Amy', 'Ben', 'Cal', 'Dee'];
const PQ = ['I finished second.', 'Dee finished first.', 'Ben finished last.', 'Amy finished ahead of Cal.'];
export const CH2 = ['Amy, Dee, Ben, Cal', 'Dee, Amy, Ben, Cal', 'Dee, Amy, Cal, Ben', 'Dee, Ben, Amy, Cal', 'Dee, Cal, Amy, Ben'];
const C2 = [[50, 674], [660, 674], [1270, 674], [50, 752], [660, 752]];
const PY = (k: number) => 218 + k * 110;

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const L = (i: number, t = 0) => at(scene, i, t);
  const nameAt = [w(0, 'amy'), w(0, 'ben'), w(0, 'cal'), w(0, 'dee')];
  const bAt = [w(1, 'amy says', 1), w(1, 'ben says', 1), w(2, 'cal says', 1), w(2, 'dee says', 1)];
  const sg = [w(0, 'contest'), w(3, 'exactly one'), Math.min(w(3, 'finishing'), 200)];
  const o = (s: number) => ease(f, s, 10);
  return (
    <>
      <QCard x={80} y={115} w={1760} start={1}>
        <span style={{ opacity: o(sg[0]) }}>A race, no ties. </span>
        <span style={{ opacity: o(sg[2]), color: VIO }}>Finishing order?</span>
      </QCard>
      {PR.map((n, k) => (
        <div key={n}>
          <Person x={50} y={PY(k)} w={250} name={n} i={k} noTag start={nameAt[k]} />
          <Bubble x={330} y={PY(k) + 4} w={780} side text={PQ[k]} start={bAt[k]} />
        </div>
      ))}
      {CH2.map((c, i) => (
        <Chc key={i} x={C2[i][0]} y={C2[i][1]} letter={'ABCDE'[i]} label={c} w={590} h={70} size={50} start={L(1, 0)} />
      ))}
      <div style={{ position: 'absolute', left: 1180, top: 320, width: 640, boxSizing: 'border-box', background: '#fff', border: `7px solid ${RED}`, borderRadius: 30, padding: '16px 30px', fontSize: 64, fontWeight: 900, lineHeight: 1.2, color: RED, textAlign: 'center', ...fadeUp(f, sg[1], 12) }}>Exactly one of them is lying</div>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={115} w={1170}>
      A race, no ties. <span style={{ color: RED }}>Exactly one is lying.</span> <span style={{ color: VIO }}>Order?</span>
    </QCard>
    {PR.map((n, k) => (
      <div key={n}>
        <Person x={50} y={PY(k)} w={250} name={n} i={k} noTag />
        <Bubble x={330} y={PY(k) + 4} w={780} side text={PQ[k]} />
      </div>
    ))}
    {CH2.map((c, i) => (
      <Chc key={i} x={C2[i][0]} y={C2[i][1]} letter={'ABCDE'[i]} label={c} w={590} h={70} size={50} start={0} />
    ))}
    <Countdown scene={scene} seconds={5} x={1560} y={425} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve: one lane per "who is the liar"
type Pl = { n: number; slot: number; at: number }; // person index, slot 0..3
type Ghost = { a: number; b: number; text: string; from: number; to: number };
const LX = (i: number) => 40 + i * 465;
const SY = (s: number) => 224 + s * 68;

const Lane: React.FC<{ i: number; start: number; places: Pl[]; ghosts?: Ghost[]; bubble: [number, 'g' | 'r'][]; stamp?: number; works?: number; dim?: number; end?: number }> = ({ i, start, places, ghosts = [], bubble, stamp, works, dim, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const d = dim === undefined ? 0 : ease(f, dim, 14);
  const e = end === undefined ? 0 : ease(f, end, 14);
  const good = works !== undefined && f >= works;
  const x = LX(i);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p * (1 - 0.55 * d) * (1 - 0.75 * e), pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x, top: 130, width: 440, height: 608, boxSizing: 'border-box', background: C.card, border: `7px solid ${good ? GRN : 'transparent'}`, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.10)' }} />
      <div style={{ position: 'absolute', left: x + 20, top: 142, width: 400, textAlign: 'center', fontSize: 50, fontWeight: 900, color: '#fff' }}>
        <div style={{ background: PCOL[i], borderRadius: 999, padding: '2px 0' }}>Liar = {PR[i]}</div>
      </div>
      {[0, 1, 2, 3].map((s) => (
        <div key={s} style={{ position: 'absolute', left: x + 20, top: SY(s), width: 400, height: 62, boxSizing: 'border-box', border: '4px dashed #d3d7e2', borderRadius: 18, display: 'flex', alignItems: 'center', paddingLeft: 16, fontSize: 48, fontWeight: 900, color: '#b9bfcc' }}>{s + 1}</div>
      ))}
      {ghosts.map((g, k) => (f >= g.from && f < g.to ? (
        <div key={k} style={{ position: 'absolute', left: x + 84, top: SY(g.a), width: 336, height: (g.b - g.a) * 68 + 62, boxSizing: 'border-box', background: C.card, border: `4px dashed ${VIO}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, g.from, 8), lineHeight: 1.1, whiteSpace: 'pre' }}>{g.text}</div>
      ) : null))}
      {places.map((q, k) => (f >= q.at ? (
        <div key={k} style={{ position: 'absolute', left: x + 84, top: SY(q.slot), width: 336, height: 62, boxSizing: 'border-box', background: PCOL[q.n], color: '#fff', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, q.at, 6), transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, q.at))})` }}>{PR[q.n]}</div>
      ) : null))}
      <Bubble x={x + 10} y={508} w={420} tail={30} text={PQ[i]} st={bubble} start={start} />
      {stamp !== undefined && <Stamp x={x + 220} y={696} start={stamp} size={48} rot={-3} />}
      {works !== undefined && f >= works && (
        <div style={{ position: 'absolute', left: x + 20, top: 650, width: 400, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRN, transform: `scale(${Math.min(1.1, pop(f, works))})` }}>It works!</div>
      )}
    </div>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  // person indices: 0 Amy, 1 Ben, 2 Cal, 3 Dee
  const s0 = w(2, 'contradiction');
  const s1 = w(4, 'contradiction');
  const s3 = w(8, 'contradiction');
  const tOnly = w(9, 'only case three');
  const tAns = lineEnd(scene, 9);
  return (
    <>
      <Lane i={0} start={at(scene, 0, 0.03)} dim={s0 + 25} end={tOnly}
        places={[{ n: 3, slot: 0, at: w(1, 'dee is first', 2) }, { n: 1, slot: 3, at: w(1, 'ben is last', 2) }, { n: 0, slot: 1, at: w(2, 'amy') }, { n: 2, slot: 2, at: w(2, 'cal') }]}
        ghosts={[{ a: 1, b: 2, text: 'Amy ahead\nof Cal', from: w(1, 'amy is ahead'), to: w(2, 'amy') }]}
        bubble={[[w(2, 'amy is second', 2), 'g']]} stamp={s0} />
      <Lane i={1} start={at(scene, 0, 0.03) + 6} dim={s1 + 25} end={tOnly}
        places={[{ n: 0, slot: 1, at: w(3, 'amy is second', 2) }, { n: 1, slot: 3, at: w(3, 'ben is last', 2) }, { n: 2, slot: 2, at: w(3, 'cal is third', 2) }, { n: 3, slot: 0, at: w(3, 'dee is first', 2) }]}
        bubble={[[w(4, "ben's clue true", 2), 'g']]} stamp={s1} />
      <Lane i={2} start={at(scene, 0, 0.03) + 12}
        places={[{ n: 3, slot: 0, at: w(5, 'dee is first', 2) }, { n: 0, slot: 1, at: w(5, 'amy is second', 2) }, { n: 1, slot: 2, at: w(6, 'ben is third', 2) }, { n: 2, slot: 3, at: w(6, 'cal is last', 2) }]}
        ghosts={[{ a: 2, b: 3, text: 'Ben not last', from: w(5, 'ben is not last'), to: w(6, 'ben is third') }]}
        bubble={[[w(6, 'is false', 1), 'r']]} works={w(6, 'it works')} />
      <Lane i={3} start={at(scene, 0, 0.03) + 18} dim={s3 + 25} end={tOnly}
        places={[{ n: 3, slot: 0, at: w(7, 'dee first', 1) }, { n: 0, slot: 1, at: w(7, 'amy second', 1) }, { n: 1, slot: 3, at: w(7, 'ben last', 1) }, { n: 2, slot: 2, at: w(7, 'cal third', 1) }]}
        bubble={[[w(8, 'told the truth', 2), 'g']]} stamp={s3} />
      <Win from={w(9, 'the answer')}>
        <Chc x={560} y={750} letter="B" label="Dee, Amy, Ben, Cal" w={600} h={72} size={52} start={w(9, 'the answer')} right={tAns} />
      </Win>
      {[s0, s1, s3].map((s) => <Thud key={s} at={s} />)}
      <Chime at={tAns} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const tC = w(0, 'trap');
  const tA = w(1, 'three');
  const tD = w(1, 'd and e');
  const notes: [number, number | undefined, string | undefined, number | undefined][] = [
    [0, tA, '3 false', tA], [1, undefined, '1 false', 0], [2, tC, '0 false', w(0, 'nobody')], [3, tD, '2 false', tD], [4, tD, '2 false', tD],
  ];
  return (
    <>
      {CH2.map((c, i) => (
        <Chc key={i} x={110} y={150 + i * 130} letter={'ABCDE'[i]} label={c} w={640} h={80} size={52} start={0} right={i === 1 ? 0 : undefined} red={notes[i][1]} note={notes[i][2]} noteAt={notes[i][3]} />
      ))}
      <QCard x={1060} y={150} w={810}>
        {PR.map((n, k) => (
          <div key={n} style={{ whiteSpace: 'nowrap', lineHeight: 1.7 }}><span style={{ color: PCOL[k], fontWeight: 900 }}>{n}:</span> {PQ[k]}</div>
        ))}
      </QCard>
    </>
  );
};
