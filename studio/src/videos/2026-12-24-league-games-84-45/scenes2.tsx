import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Abs, B7, CHIME, Checklist, FT, G4, Glyph, INK, L, Neigh, O5, OK, P3, RED, Rw, T, endOf, vis, type CRow } from './parts';

// ============================================================ sol1-threes
export const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = Array.from({ length: 10 }, (_, i) => 300 + i * 125);
  const y = 330;
  const w0 = L(scene, 0, 0.25);
  const k = Math.max(0, Math.min(8, Math.floor((f - w0) / 12)));
  const lineO = vis(f, 0, L(scene, 1, 0));
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const caseN1 = f >= t2 && f < t4;
  const caseN = f >= t4;
  return (
    <>
      <div style={{ opacity: lineO }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={xs[0]} y1={y} x2={xs[9]} y2={y} stroke={C.line} strokeWidth={8} />
          {f >= w0 && <rect x={xs[k] - 55} y={y - 62} width={125 + 110} height={124} rx={30} fill="none" stroke={INK} strokeWidth={7} strokeDasharray="14 10" />}
          {f >= L(scene, 0, 0.6) && <path d={`M${xs[0]} 420 V440 H${xs[3]} V420`} fill="none" stroke={P3} strokeWidth={7} strokeLinecap="round" />}
          {xs.map((x, i) => (
            <circle key={i} cx={x} cy={y} r={32} fill={i % 3 === 0 ? P3 : '#fff'} stroke={i % 3 === 0 ? P3 : INK} strokeWidth={6} />
          ))}
        </svg>
        <Abs x={(xs[0] + xs[3]) / 2 - 200} y={452} t={L(scene, 0, 0.6)} w={400} center size={52} color={P3}>3 steps apart</Abs>
        <Abs x={300} y={170} t={0} size={46} color={C.muted}><span style={{ color: P3 }}>●</span> purple = a multiple of 3</Abs>
      </div>
      {/* L1: the 9 can't be split */}
      <FT cx={1110} cy={235} n="9" c={P3} t={t1} end={L(scene, 1, 0.3)} s={110} />
      <FT cx={960} cy={235} n="3" c={P3} t={L(scene, 1, 0.3)} end={L(scene, 1, 0.62)} s={100} />
      <FT cx={1260} cy={235} n="3" c={P3} t={L(scene, 1, 0.3)} end={L(scene, 1, 0.62)} s={100} />
      <Abs x={120} y={210} t={L(scene, 1, 0.32)} end={L(scene, 1, 0.62)} size={52} color={RED}>3 here, 3 there? No!</Abs>
      <Glyph x={1110} y={235} ok={false} t={L(scene, 1, 0.34)} end={L(scene, 1, 0.62)} />
      <FT cx={960} cy={235} n="9" c={P3} t={L(scene, 1, 0.64)} end={L(scene, 1, 0.84)} s={110} />
      <FT cx={1260} cy={235} n="9" c={P3} t={L(scene, 1, 0.84)} end={t2} s={110} />
      <Rw x={560} y={640} tex={T`9 \mid n \quad \text{or} \quad 9 \mid n+1`} t={L(scene, 1, 0.66)} end={t2} size={60} />
      <Abs x={700} y={100} t={L(scene, 1, 0.66)} end={t2} size={46} color={P3}>all of the 9 on ONE of them</Abs>
      <Neigh
        t0={t1}
        hide0={f < t2}
        tiles={['n−1', 'n', 'n+1']}
        cols={caseN ? [undefined, P3, undefined] : caseN1 ? [undefined, undefined, P3] : []}
        notes={
          caseN1
            ? [{ text: 'no 3', color: RED, t: t2 + 14 }, { text: 'no 3', color: RED, t: t2 + 14 }, { text: 'multiple of 9', color: P3, t: t2 + 10 }]
            : caseN
              ? [undefined, { text: 'multiple of 9', color: P3, t: t4 + 8 }, undefined]
              : []
        }
        b84={f >= t3 ? { label: '84', t: t3 + 4, mark: f >= t4 ? { ok: true, t: L(scene, 4, 0.55) } : { ok: false, t: L(scene, 3, 0.5) } } : undefined}
        b45={f >= t4 ? { label: '45', t: L(scene, 4, 0.3), mark: { ok: true, t: L(scene, 4, 0.7) } } : undefined}
      />
      <Abs x={1430} y={200} t={L(scene, 3, 0.6)} end={t4} size={104} color={RED} style={{ fontWeight: 900, transform: 'rotate(-8deg)' }}>crash!</Abs>
      <Abs x={560} y={190} t={L(scene, 3, 0.1)} end={t4} size={46} color={RED}>the 84 rule needs a 3</Abs>
      <Checklist rows={[{ slot: 1, n: '9', c: P3, txt: '1 option', t: L(scene, 4, 0.55) }]} head={L(scene, 4, 0.5)} />
    </>
  );
};

// ============================================================ sol1-others
export const Others: SceneComponent = ({ scene }) => {
  const rows: CRow[] = [
    { slot: 0, n: '4', c: G4, txt: '2 options', t: L(scene, 1, 0.5) },
    { slot: 1, n: '9', c: P3, txt: '1 option', t: 0 },
    { slot: 2, n: '5', c: O5, txt: '2 options', t: L(scene, 3, 0.55) },
    { slot: 3, n: '7', c: B7, txt: '2 options', t: L(scene, 2, 0.5) },
  ];
  return (
    <>
      <Neigh
        tiles={['n−1', 'n', 'n+1']}
        b84={{ label: '84', t: 0 }}
        b45={{ label: '45', t: 0 }}
        
      />
      <Abs x={810} y={668} t={L(scene, 0, 0.2)} end={L(scene, 1, 0)} w={700} center size={48} color={G4}>only one of these is even</Abs>
      <Abs x={400} y={745} t={L(scene, 0, 0.5)} end={L(scene, 1, 0)} size={52} color={G4}>that one holds the whole 4</Abs>
      <Rw x={400} y={670} tex={T`n \div 4:\ \text{remainder } 0 \text{ or } 1`} t={L(scene, 1, 0.1)} end={L(scene, 2, 0)} size={56} />
      <Rw x={400} y={670} tex={T`n \div 7:\ \text{remainder } 0 \text{ or } 1`} t={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={56} />
      <Rw x={400} y={670} tex={T`n \div 5:\ \text{remainder } 0 \text{ or } 4`} t={L(scene, 3, 0.1)} size={56} />
      <Abs x={400} y={760} t={L(scene, 3, 0.35)} size={48} color={O5}>4 means n + 1 is a multiple of 5</Abs>
      <Checklist rows={rows} head={0} />
    </>
  );
};

// ============================================================ sol1-count
export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const dials: [number, string, string][] = [[4, '4', G4], [9, '9', P3], [5, '5', O5], [7, '7', B7]];
  const head = f >= t4 ? 0 : 1;
  const ans = L(scene, 4, 0.82);
  return (
    <>
      <div style={{ opacity: head }}>
        <Rw x={420} y={130} tex={T`4 \times 9 \times 5 \times 7`} t={L(scene, 0, 0.35)} end={t1} size={84} />
        <Rw x={420} y={130} tex={T`4 \times 9 \times 5 \times 7 = 1260`} t={t1} end={t4} size={84} />
      </div>
      {dials.map(([k, n, c], di) => {
        const cx = 360 + di * 400, o = vis(f, L(scene, 0, 0.1 + di * 0.15), t1);
        return (
          <div key={n} style={{ opacity: o }}>
            <FT cx={cx} cy={320} n={n} c={c} t={L(scene, 0, 0.1 + di * 0.15)} end={t1} s={80} />
            <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
              <circle cx={cx} cy={440} r={62} fill="none" stroke={C.line} strokeWidth={5} />
              {Array.from({ length: k }, (_, j) => {
                const a = -Math.PI / 2 + (2 * Math.PI * j) / k;
                return <circle key={j} cx={cx + 62 * Math.cos(a)} cy={440 + 62 * Math.sin(a)} r={11} fill={c} />;
              })}
            </svg>
            <Abs x={cx} y={525} t={L(scene, 0, 0.1 + di * 0.15)} end={t1} w={360} center size={44}>{k} remainders</Abs>
          </div>
        );
      })}
      {/* L1: equal bars */}
      {[['1260 mixes', 330, G4], ['1260 numbers', 430, B7]].map(([txt, yy, c]) => (
        <Abs key={txt as string} x={300} y={yy as number} t={L(scene, 1, 0.35)} end={t2} style={{ width: 1300, height: 76, boxSizing: 'border-box', borderRadius: 18, background: `${c}33`, border: `5px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>{txt}</Abs>
      ))}
      {/* L2: same mix, too far apart */}
      <Abs x={300} y={290} t={L(scene, 2, 0.05)} end={t3} size={50}>two numbers a and b, same four remainders</Abs>
      <Rw x={300} y={380} tex={T`b - a \text{ divisible by } 4, 9, 5, 7 \Rightarrow \text{by } 1260`} t={L(scene, 2, 0.4)} end={t3} size={56} />
      <Abs x={300} y={490} t={L(scene, 2, 0.7)} end={t3} size={50} color={RED}>too far apart to both fit in 1 to 1260</Abs>
      {/* L3: one-to-one */}
      <Abs x={160} y={290} t={t3 + 4} end={t4} size={44} color={C.muted}>mixes</Abs>
      <Abs x={160} y={450} t={t3 + 4} end={t4} size={44} color={C.muted}>numbers</Abs>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: vis(f, t3 + 4, t4) }} width={1920} height={1080}>
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} opacity={ease(f, t3 + 8 + i * 5, 8)}>
            <circle cx={420 + i * 130} cy={320} r={22} fill={G4} />
            <circle cx={420 + i * 130} cy={480} r={22} fill={B7} />
            <line x1={420 + i * 130} y1={346} x2={420 + i * 130} y2={452} stroke={INK} strokeWidth={5} markerEnd="" />
          </g>
        ))}
      </svg>
      <Abs x={420} y={540} t={L(scene, 3, 0.55)} end={t4} size={54} color={OK}>every mix exactly once</Abs>
      {/* L4: the count */}
      <Checklist
        rows={[
          { slot: 0, n: '4', c: G4, txt: '2 options', t: L(scene, 4, 0.05) },
          { slot: 1, n: '9', c: P3, txt: '1 option', t: L(scene, 4, 0.2) },
          { slot: 2, n: '5', c: O5, txt: '2 options', t: L(scene, 4, 0.34) },
          { slot: 3, n: '7', c: B7, txt: '2 options', t: L(scene, 4, 0.48) },
        ]}
        head={t4}
      />
      <Rw x={160} y={300} tex={T`2 \times 1 \times 2 \times 2`} t={L(scene, 4, 0.66)} end={L(scene, 4, 0.84)} size={92} />
      <Rw x={160} y={300} tex={T`2 \times 1 \times 2 \times 2 = 8`} t={L(scene, 4, 0.84)} size={92} />
      {f >= ans && <Abs x={160} y={500} t={ans} size={64} color="#fff" style={{ background: OK, borderRadius: 999, padding: '6px 34px', fontWeight: 900 }}>Choice B: 8</Abs>}
      <Answer x={1240} y={640} value="8" start={endOf(scene, 4)} chime={CHIME} />
    </>
  );
};
void [Glyph, endOf];
