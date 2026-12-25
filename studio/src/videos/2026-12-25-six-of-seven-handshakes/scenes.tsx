import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { AnsChip, Badge, Card, Chips, GREEN, GREY, L, Mini, PARTY, RED, Ring, Slots, TICK, TexRow, Tx, VIO, people, seq, stat, type EdgeSpec } from './parts';

const Q7 = 'Seven people meet, and some pairs shake hands once. Six of them shook 1, 2, 2, 3, 4 and 5 hands. How many different values are possible for the number of hands the seventh person shook?';
const Q6 = 'Six people meet, and some pairs shake hands once. Five of them shook 1, 2, 3, 4 and 5 hands. How many different values are possible for the sixth person\u2019s count?';
const F: React.FC<React.ComponentProps<typeof Ring>> = (props) => <Ring scale={0.9} tx={50} ty={14} {...props} />;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const known = ['E', 'D', 'C', 'L', 'N', 'A'];
  const o: Record<string, object> = Object.fromEntries(known.map((id, k) => [id, { hit: [L(scene, 0, 0.1 + 0.14 * k)] }]));
  const fl = L(scene, 1, 0.06);
  o.Z = { lab: [...range(7).map((k) => [fl + k * 6, String(k)] as [number, string]), [fl + 42, '?'] as [number, string]], ring: L(scene, 1, 0.72) };
  return (
    <>
      <F people={people(7, o)} />
      <Tx x={1000} y={330} w={860} size={84} weight={900} start={L(scene, 0, 0.1)}>Six counts known</Tx>
      <Tx x={1000} y={450} w={860} size={84} weight={900} color={VIO} start={L(scene, 0, 0.6)}>One missing</Tx>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const ids = ['A', 'L', 'N', 'C', 'D', 'E'];
  const t = [0.2, 0.34, 0.44, 0.58, 0.72, 0.86];
  const o = Object.fromEntries(ids.map((id, k) => [id, { hit: [L(scene, 1, t[k])] }]));
  return (
    <>
      <Ring people={people(7, o)} scale={0.75} ty={110} />
      <Card x={900} y={130} w={940} start={0}>
        <div style={{ fontSize: 46, lineHeight: 1.4, fontWeight: 600 }}>
          <Mark on={L(scene, 0, 0.1)}>Seven people meet, and some pairs shake hands once.</Mark> Six of them shook <Mark on={L(scene, 1, 0.3)}>1, 2, 2, 3, 4 and 5</Mark> hands.{' '}
          <Mark on={L(scene, 2, 0.1)}>How many different values</Mark> are possible for the number of hands <Mark on={L(scene, 2, 0.75)}>the seventh person</Mark> shook?
        </div>
      </Card>
      <Chips x={900} y={700} lit={[0.22, 0.4, 0.58, 0.76, 0.93].map((t2) => L(scene, 3, t2))} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const nt: Record<string, number> = { A: 0.22, L: 0.4, N: 0.48, C: 0.6, D: 0.73, E: 0.88 };
  const o: Record<string, object> = Object.fromEntries(Object.entries(nt).map(([id, t]) => [id, { nameAt: L(scene, 0, t) }]));
  o.Z = { nameAt: L(scene, 1, 0.05) };
  return (
    <>
      <F people={people(7, o)} />
      <Tx x={1040} y={300} w={820} size={60} weight={800} start={L(scene, 1, 0.1)}>
        How many <Mark on={L(scene, 1, 0.5)}>different counts</Mark> can <span style={{ color: VIO }}>Zoe</span> have?
      </Tx>
    </>
  );
};

// ============================================================ try1 / try2
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Ring people={people(7)} scale={0.62} tx={-84} ty={63} />
    <Card x={520} y={140} w={680} start={0}>
      <div style={{ fontSize: 36, lineHeight: 1.35, fontWeight: 600 }}>{Q7}</div>
    </Card>
    <Chips x={520} y={500} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Ring people={people(6)} scale={0.62} tx={-104} ty={63} />
    <Card x={520} y={140} w={680} start={0}>
      <div style={{ fontSize: 38, lineHeight: 1.35, fontWeight: 600 }}>{Q6}</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-even
export const Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [[260, 360], [620, 360], [260, 640], [620, 640]];
  const E: [number, number, number][] = [[0, 1, L(scene, 0, 0.3)], [2, 3, L(scene, 2, 0.2)], [0, 2, L(scene, 2, 0.55)]];
  const deg = (i: number) => E.filter((e) => (e[0] === i || e[1] === i) && f >= e[2]).length;
  const fly = L(scene, 1, 0.1), land = L(scene, 1, 0.5);
  const total = (f >= land ? 2 : 0) + 2 * E.slice(1).filter((e) => f >= e[2]).length;
  const show = (i: number) => i < 2 || f >= L(scene, 2, 0.05);
  const mv = (i: number) => {
    const p = ease(f, fly, land - fly);
    return { x: P[i][0] + (1340 + 100 * i - P[i][0]) * p, y: P[i][1] - 90 + (420 - (P[i][1] - 90)) * p };
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {E.map((e, k) => f >= e[2] && <line key={k} x1={P[e[0]][0]} y1={P[e[0]][1]} x2={P[e[1]][0]} y2={P[e[1]][1]} stroke={GREEN} strokeWidth={6} strokeLinecap="round" />)}
        {P.map((p, i) => show(i) && (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={54} fill="#eef0f6" stroke="#c6ccd8" strokeWidth={5} />
            <text x={p[0]} y={p[1] + 4} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{deg(i)}</text>
          </g>
        ))}
      </svg>
      <Tx x={1000} y={200} w={760} size={52} color={C.muted} start={L(scene, 0, 0.5)}>Each person counts their own handshakes</Tx>
      <Card x={1000} y={360} w={560} start={land}>
        <div style={{ fontSize: 60, fontWeight: 900 }}>total: <span style={{ color: VIO }}>{total}</span></div>
      </Card>
      {f >= fly && f < land + 14 && [0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: mv(i).x - 40, top: mv(i).y - 30, fontSize: 56, fontWeight: 900, color: GREEN, opacity: 1 - ease(f, land, 14) }}>+1</div>
      ))}
      <TexRow x={1000} y={560} tex={'\\text{total} = 2 \\times (\\text{handshakes})'} size={52} start={L(scene, 2, 0.8)} />
      <Tx x={1000} y={650} w={760} size={60} color={GREEN} start={L(scene, 2, 0.88)}>always even</Tx>
    </>
  );
};

// ============================================================ sol1-sum
export const Sum: SceneComponent = ({ scene }) => {
  const o = Object.fromEntries(['A', 'L', 'N', 'C', 'D', 'E'].map((id) => [id, { hit: [L(scene, 2, 0.3)] }]));
  const bx = (i: number) => 1090 + i * 110;
  return (
    <>
      <F people={people(7, o, true)} />
      <TexRow x={1040} y={150} tex={'1 + 2 + 2 + 3 + 4 + 5 = 17'} size={48} start={L(scene, 0, 0.4)} />
      <Tx x={1745} y={160} w={110} size={36} color="#fff" start={L(scene, 0, 0.75)} style={{ background: VIO, borderRadius: 999, textAlign: 'center', padding: '4px 0' }}>odd</Tx>
      <TexRow x={1040} y={245} tex={'17 + \\text{Zoe} = \\text{even}'} size={56} start={L(scene, 1, 0.1)} />
      <TexRow x={1040} y={335} tex={'\\text{odd} + \\text{odd} = \\text{even}'} size={56} start={L(scene, 1, 0.4)} />
      <Tx x={1040} y={425} w={700} size={58} color={GREEN} start={L(scene, 1, 0.7)}>Zoe is odd</Tx>
      {range(7).map((i) => (
        <Badge key={i} x={bx(i)} y={590} r={42} v={String(i)} start={L(scene, 2, 0.1 + 0.08 * i)} dim={i % 2 === 0 ? L(scene, 3, 0.1) : undefined} strike={i % 2 === 0 ? L(scene, 3, 0.25) : undefined} />
      ))}
      <Tx x={1040} y={780} w={700} size={44} color={C.muted} start={L(scene, 2, 0.5)}>6 other people</Tx>
      {[1, 3, 5].map((v, k) => (
        <Tx key={v} x={bx(v) - 85} y={650} w={170} align="left" size={32} weight={700} color={C.muted} start={L(scene, 4, 0.3 + 0.15 * k)} style={{ border: '4px dashed #b8bdc9', borderRadius: 16, height: 74, textAlign: 'center', paddingTop: 14, boxSizing: 'border-box', background: '#fff' }}>drawing?</Tx>
      ))}
    </>
  );
};

// ============================================================ party scenes
const Rows: React.FC<{ rows: [string, number][]; y?: number; end?: number }> = ({ rows, y = 450, end }) => (
  <>
    {rows.map(([t, s], i) => <Tx key={t} x={1110} y={y + i * 80} w={400} size={52} start={s} end={end} color={t.startsWith('Zoe') ? VIO : C.ink}>{t}</Tx>)}
  </>
);

export const One: SceneComponent = ({ scene }) => {
  const edges = [...seq(scene, 1, PARTY[1].slice(0, 5)), ...seq(scene, 2, ['DC', 'DL', 'DN'], 0.15, 0.7), ...seq(scene, 3, ['CZ'], 0.1)];
  const z = L(scene, 0, 0.35);
  return (
    <>
      <F people={people(7, { Z: { lab: [[z, '1']], hit: [z] }, E: { hit: [L(scene, 0, 0.75)] } }, true)} edges={edges} dots />
      <Slots done={{ 1: L(scene, 3, 0.85) }} />
      <Rows rows={[['Emma 5', L(scene, 0, 0.75)], ['Dana 4', L(scene, 2, 0.05)], ['Cody 3', L(scene, 3, 0.05)]]} />
      <Tx x={1110} y={740} w={700} size={42} color={C.muted} start={L(scene, 0, 0.2)}>● = one handshake</Tx>
    </>
  );
};

export const Three: SceneComponent = ({ scene }) => {
  const h = L(scene, 2, 0.05);
  const edges = [...seq(scene, 0, PARTY[3].slice(0, 5)), ...seq(scene, 1, ['DC', 'DL', 'DN'], 0.15, 0.7), ...seq(scene, 2, ['ZC', 'ZA'], 0.45, 0.72)];
  return (
    <>
      <F people={people(7, { Z: { lab: [[0, '3']], hit: [h] }, C: { hit: [h] }, A: { hit: [h] } }, true)} edges={edges} dots />
      <Slots done={{ 1: 0, 3: L(scene, 2, 0.9) }} />
      <Rows rows={[['Emma 5', L(scene, 0, 0.1)], ['Dana 4', L(scene, 1, 0.05)], ['Zoe 3', L(scene, 2, 0.1)]]} />
    </>
  );
};

export const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0.04);
  const edges = [...seq(scene, 0, PARTY[5].slice(0, 5)), ...seq(scene, 1, ['ZD', 'ZC', 'ZA', 'ZL'], 0.1, 0.8), ...seq(scene, 2, ['DC', 'DN'], 0.2, 0.7)];
  const out = 1 - ease(f, t3, 12);
  return (
    <>
      <F people={people(7, { Z: { lab: [[0, '5']] } }, true)} edges={edges} dots opacity={out} />
      <div style={{ position: 'absolute', inset: 0, opacity: out }}>
        <Slots done={{ 1: 0, 3: 0, 5: L(scene, 2, 0.9) }} />
      </div>
      <Rows rows={[['Emma 5', L(scene, 0, 0.1)], ['Zoe 5', L(scene, 1, 0.05)], ['Dana 4', L(scene, 2, 0.05)]]} end={t3} />
      {[1, 3, 5].map((k, i) => (
        <div key={k} style={{ opacity: ease(f, t3 + 6, 14) }}>
          <Mini k={k} bx={130 + 600 * i} by={150} s={0.7} />
          <Tx x={359 + 600 * i} y={625} w={458} align="center" size={52} color={VIO} start={t3 + 10}>Zoe {k} <span style={{ color: GREEN }}>✓</span></Tx>
        </div>
      ))}
      <AnsChip x={960} y={760} text="3 values · C" start={L(scene, 3, 0.9)} chime={L(scene, 3, 1)} />
    </>
  );
};

// ============================================================ sol2-swap
export const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const minis = 1 - ease(f, t1, 10);
  const r1 = L(scene, 2, 0.12), e1 = r1 + 12;
  const r2 = L(scene, 4, 0.35), e2 = r2 + 12;
  const zv = f >= L(scene, 4, 0.6) ? '1' : f >= L(scene, 3, 0.3) ? '3' : '5';
  const edges: EdgeSpec[] = [
    ...stat(['ED', 'EC', 'EL', 'EN', 'ZC', 'DC', 'DN']),
    { a: 'E', b: 'Z', s: 0, hit: [L(scene, 4, 0.05), r2], rs: r2, e: e2 },
    { a: 'Z', b: 'A', s: 0, hit: [L(scene, 4, 0.05), r2], rs: r2, e: e2 },
    { a: 'Z', b: 'D', s: 0, hit: [L(scene, 1, 0.35), r1], rs: r1, e: e1 },
    { a: 'Z', b: 'L', s: 0, hit: [L(scene, 1, 0.35), r1], rs: r1, e: e1 },
    { a: 'D', b: 'L', s: e1, dash: [L(scene, 1, 0.45), e1], g: L(scene, 3, 0) },
    { a: 'E', b: 'A', s: e2, dash: [L(scene, 4, 0.1), e2], g: scene.frames },
  ];
  const k = (i: number) => 130 + 600 * i;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: minis }}>
        {[1, 3, 5].map((v, i) => (
          <div key={v} style={{ opacity: v === 5 ? 1 : 1 - 0.75 * ease(f, L(scene, 0, 0.55), 12) }}>
            <Mini k={v} bx={k(i)} by={150} s={0.7} />
            <Tx x={k(i) + 229} y={625} w={458} align="center" size={52} color={VIO} start={0}>Zoe {v}</Tx>
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1].map((j) => {
            const o = ease(f, L(scene, 0, 0.7 + 0.12 * j), 12);
            const d = j === 0 ? 'M 1322 330 L 1198 330' : 'M 1500 700 Q 1030 830 600 700';
            const head = j === 0 ? 'M 1226 304 L 1198 330 L 1226 356' : 'M 626 740 L 600 700 L 646 690';
            const [qx, qy] = j === 0 ? [1260, 305] : [1030, 742];
            return (
              <g key={j} opacity={o} stroke={C.amber} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} /><path d={head} />
                <text x={qx} y={qy} fontSize={64} fontWeight={900} fill={C.amber} stroke="none" textAnchor="middle">?</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ opacity: 1 - minis }}>
        <F people={people(7, { Z: { lab: [[L(scene, 3, 0.3), '3'], [L(scene, 4, 0.6), '1']], n: '5' } }, true)} edges={edges} />
      </div>
      <Tx x={1100} y={190} w={300} size={52} color={VIO} start={t1 + 10}>Zoe&rsquo;s count</Tx>
      <Badge x={1560} y={225} r={60} v={zv} start={t1 + 10} />
      {([['\\text{Dana } 4 - 1 + 1 = 4', 0.1], ['\\text{Bella } 2 - 1 + 1 = 2', 0.38], ['\\text{Zoe } 5 - 2 = 3', 0.65]] as [string, number][]).map(([tx, t], i) => (
        <TexRow key={tx} x={1060} y={340 + 90 * i} tex={tx} size={52} start={L(scene, 3, t)} end={L(scene, 4, 0.05)} />
      ))}
      {([['\\text{Emma } 5 - 1 + 1 = 5', 0.5], ['\\text{Abby } 1 - 1 + 1 = 1', 0.62], ['\\text{Zoe } 3 - 2 = 1', 0.74]] as [string, number][]).map(([tx, t], i) => (
        <TexRow key={tx} x={1060} y={340 + 90 * i} tex={tx} size={52} start={L(scene, 4, t)} />
      ))}
    </>
  );
};

// ============================================================ sol2-why
export const Why: SceneComponent = ({ scene }) => (
  <>
    {[5, 3, 1].map((v, i) => <Badge key={v} x={440 + i * 520} y={250} r={70} v={String(v)} start={L(scene, 0, 0.1 + 0.2 * i)} />)}
    {[0, 1].map((i) => <Tx key={i} x={440 + i * 520 + 260} y={215} w={340} align="center" size={60} color={RED} start={L(scene, 0, 0.3 + 0.2 * i)}>&rarr; &minus;2</Tx>)}
    <Tx x={960} y={350} w={1100} align="center" size={50} start={L(scene, 0, 0.6)}>everyone else: same count</Tx>
    {[0, 2, 4, 6].map((v, i) => <Badge key={v} x={960 + (i - 1.5) * 170} y={500} r={42} v={String(v)} start={L(scene, 1, 0.1 + 0.08 * i)} strike={L(scene, 1, 0.3 + 0.08 * i)} />)}
    <TexRow x={960} y={570} align="center" tex={'17 + \\text{even} = \\text{odd} \\;\\times'} size={54} color={RED} start={L(scene, 1, 0.5)} />
    <Card x={360} y={680} w={1200} start={L(scene, 2, 0.4)} color={GREEN}>
      <div style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>One drawing already? Swap to find more.</div>
    </Card>
  </>
);

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  // lines: 0-1 E, 2 D, 3-4 B, 5 A
  const st = { 4: L(scene, 1, 0.93), 3: L(scene, 2, 0.93), 1: L(scene, 4, 0.93), 0: L(scene, 5, 0.93) };
  const bx = (i: number) => 535 + i * 170;
  return (
    <>
      <Chips x={605} y={140} green={0} strike={st} />
      {/* E */}
      {range(6).map((i) => <Badge key={i} x={bx(i)} y={340} r={42} v={String(i + 1)} start={L(scene, 0, 0.05 + 0.04 * i)} end={L(scene, 2, 0)} />)}
      {[1, 3, 5].map((i, k) => (
        <div key={i}>
          <TexRow x={bx(i)} y={405} align="center" tex={`17 + ${i + 1} = ${19 + 2 * k}`} size={44} start={L(scene, 1, 0.1 + 0.25 * k)} end={L(scene, 2, 0)} />
          <Tx x={bx(i)} y={480} w={200} align="center" size={46} color={RED} start={L(scene, 1, 0.2 + 0.25 * k)} end={L(scene, 2, 0)}>odd &#10007;</Tx>
        </div>
      ))}
      {/* D */}
      <Tx x={960} y={310} w={1200} align="center" size={60} color={RED} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)}>0, 2, 4, 6 &rarr; 4 numbers</Tx>
      <Tx x={960} y={420} w={1200} align="center" size={60} color={GREEN} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)}>odd: 1, 3, 5</Tx>
      {/* B */}
      {[1, 3, 5].map((v, i) => (
        <Badge key={v} x={420 + i * 150} y={380} r={46} v={String(v)} start={L(scene, 3, 0.1 + 0.1 * i)} end={L(scene, 5, 0)} strike={v === 5 ? L(scene, 3, 0.4) : undefined} un={v === 5 ? L(scene, 4, 0.3) : undefined} tick={v === 5 ? L(scene, 4, 0.45) : undefined} />
      ))}
      <Tx x={830} y={355} w={430} size={48} start={L(scene, 3, 0.5)} end={L(scene, 5, 0)}>Emma 5, Zoe 5?</Tx>
      <BCard scene={scene} />
      {/* A */}
      {[1, 3, 5].map((v, i) => (
        <Badge key={v} x={810 + i * 150} y={380} r={46} v={String(v)} start={L(scene, 5, 0.05 + 0.05 * i)} box={L(scene, 5, i === 0 ? 0.2 : 0.55 + 0.2 * (i - 1))} boxColor={i === 0 ? GREEN : VIO} />
      ))}
      <Tx x={960} y={490} w={1200} align="center" size={50} start={L(scene, 5, 0.3)}>1 is only the smallest odd count</Tx>
    </>
  );
};

const BCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = L(scene, 4, 0.05), e = L(scene, 5, 0);
  const o = ease(f, s, 12) * (1 - ease(f, e, 8));
  return (
    <div style={{ opacity: o }}>
      <Mini k={5} bx={1300} by={260} s={0.5} />
      <Tx x={1463} y={590} w={470} align="center" size={44} color={GREEN} start={s + 6}>Emma 5, Zoe 5 &#10003;</Tx>
    </div>
  );
};

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene }) => {
  const ids = ['C', 'D', 'E', 'N', 'A'];
  const o: Record<string, object> = {};
  ['Z', 'A', 'E', 'N', 'D', 'C'].forEach((id, k) => (o[id] = { at: L(scene, 0, 0.08 + 0.1 * k), nameAt: L(scene, 0, 0.08 + 0.1 * k) }));
  ids.forEach((id, k) => (o[id] = { ...o[id], hit: [L(scene, 1, 0.08 + 0.17 * k)] }));
  o.Z = { ...o.Z, hit: [L(scene, 2, 0.15)] };
  return (
    <>
      <F people={people(6, o)} />
      <Card x={1020} y={160} w={820} start={0}>
        <div style={{ fontSize: 46, lineHeight: 1.4, fontWeight: 600 }}>{Q6}</div>
      </Card>
    </>
  );
};

export const VariantA: SceneComponent = ({ scene }) => {
  const gl = (a: number): [number, number] => [L(scene, 3, a), L(scene, 3, a + 0.16)];
  const edges: EdgeSpec[] = [...seq(scene, 1, ['ED', 'EC', 'EN', 'EA', 'EZ']), ...seq(scene, 2, ['DZ', 'DC', 'DN'], 0.3, 0.75), ...seq(scene, 3, ['CZ'], 0.1)];
  edges.forEach((e) => { const k = (e.a + e.b); if (k === 'EZ') e.hit = gl(0.3); if (k === 'DZ') e.hit = gl(0.5); if (k === 'CZ') e.hit = gl(0.7); });
  return (
    <>
      <F people={people(6, { A: { bar: L(scene, 2, 0.08) }, Z: { lab: [[L(scene, 3, 0.88), '3']] } }, true)} edges={edges} dots />
      <TexRow x={1040} y={150} tex={'1 + 2 + 3 + 4 + 5 = 15'} size={48} start={L(scene, 0, 0.15)} />
      <Tx x={1700} y={160} w={110} size={36} color="#fff" start={L(scene, 0, 0.45)} style={{ background: VIO, borderRadius: 999, textAlign: 'center', padding: '4px 0' }}>odd</Tx>
      {[1, 3, 5].map((v, i) => (
        <Badge key={v} x={1100 + i * 200} y={330} r={50} v={String(v)} start={L(scene, 0, 0.7 + 0.05 * i)} dim={v !== 3 ? L(scene, 4, 0.1) : undefined} strike={v !== 3 ? L(scene, 4, 0.2) : undefined} />
      ))}
      <Tx x={1040} y={440} w={500} size={40} color={RED} start={L(scene, 2, 0.08)} end={L(scene, 3, 0)}>Abby: finished</Tx>
      <AnsChip x={1300} y={505} text="1 value" start={L(scene, 4, 0.88)} chime={L(scene, 4, 0.99)} />
      <Tx x={1040} y={600} w={800} size={54} start={L(scene, 5, 0.15)}>odd or even: <span style={{ color: VIO }}>1, 3, 5</span></Tx>
      <Tx x={1040} y={690} w={800} size={54} start={L(scene, 5, 0.55)}>drawing: only <span style={{ color: GREEN }}>3</span></Tx>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const es = L(scene, 0, 0.1);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= es && <line x1={400} y1={420} x2={800} y2={420} stroke={GREEN} strokeWidth={6} strokeLinecap="round" />}
        {[400, 800].map((x) => (
          <g key={x}><circle cx={x} cy={420} r={54} fill="#eef0f6" stroke="#c6ccd8" strokeWidth={5} />
            <text x={x} y={424} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{f >= es ? 1 : 0}</text></g>
        ))}
      </svg>
      {[400, 800].map((x) => <Tx key={x} x={x} y={290} w={120} align="center" size={60} color={GREEN} start={L(scene, 0, 0.3)}>+1</Tx>)}
      <Tx x={600} y={560} w={800} align="center" size={64} color={VIO} start={L(scene, 0, 0.7)}>total = even</Tx>
      <Card x={1000} y={220} w={820} start={L(scene, 1, 0.1)}><div style={{ fontSize: 50, fontWeight: 800 }}>1. Odd or even: cut the list</div></Card>
      <Card x={1000} y={420} w={820} start={L(scene, 1, 0.55)}><div style={{ fontSize: 50, fontWeight: 800 }}>2. Draw: check what&rsquo;s left</div></Card>
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
