import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at as L, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { A, amber, B, CHIME, K, Lb, Mk, T, win } from './parts';

// ------------------------------------------------------------- the k board
type Row = { k: number; eq: string; a?: string; b?: string; note?: string; ok: boolean };
const ROWS: Row[] = [
  { k: 3, eq: 'a^{1} = 9', a: '9', b: '3\\times 9 = 27', ok: true },
  { k: 4, eq: 'a^{2} = 16', a: '4', b: '4\\times 4 = 16', ok: true },
  { k: 5, eq: 'a^{3} = 25', note: '2^{3}=8<25<27=3^{3}', ok: false },
  { k: 6, eq: 'a^{4} = 36', note: '2^{4}=16<36<81=3^{4}', ok: false },
  { k: 7, eq: 'a^{5} = 49', note: '2^{5}=32<49<243=3^{5}', ok: false },
  { k: 8, eq: 'a^{6} = 64 = 2^{6}', a: '2', b: '8\\times 2 = 16', ok: true },
  { k: 9, eq: 'a^{7} = 81', note: '2^{7}=128>81', ok: false },
];
const PAIRS: Record<number, [number, number, number]> = { 3: [9, 27, 0], 4: [4, 16, 1], 8: [2, 16, 2] };
export type Tm = { row: number; eq: number; res: number; mark: number; fly: number };
const ry = (k: number) => 280 + 82 * (k - 3);
const TRAY_X = 1710;
const trayY = (i: number) => 290 + 90 * i;

const Fly: React.FC<{ k: number; t: Tm }> = ({ k, t }) => {
  const f = useCurrentFrame();
  const [a, b, slot] = PAIRS[k];
  const p = ease(f, t.fly, 22);
  if (f < t.fly) return null;
  const x = 1230 + (TRAY_X - 1230) * p, y = ry(k) - 30 + (trayY(slot) - (ry(k) - 30)) * p;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y, width: 300, textAlign: 'center', background: '#fff', border: `5px solid ${C.primary}`, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={`(${a},\\ ${b})`} size={56} />
    </div>
  );
};

export const Board: React.FC<{ tm: (k: number) => Tm | null; dim?: number }> = ({ tm, dim = 1 }) => {
  const f = useCurrentFrame();
  const colX = [200, 560, 900, 1230];
  return (
    <>
      <div style={{ opacity: dim }}>
        {['k', 'a^{k-2} = k^{2}', 'a', 'b = ka'].map((h, i) => (
          <T key={i} x={colX[i]} y={160} s={-30} tex={h.replace(/a/g, A).replace(/b/g, B).replace(/k/g, K)} size={50} w={500} />
        ))}
        {ROWS.map((r) => {
          const t = tm(r.k);
          if (!t) return null;
          const o = win(f, t.row);
          if (o <= 0) return null;
          const big = r.k === 8 ? ease(f, t.res, 10) : 0;
          const bg = r.ok && f >= t.mark ? 'rgba(33,196,93,0.14)' : '#fff';
          const y = ry(r.k);
          const c = (x: number, tex: string, s: number, w = 460) => <T x={x} y={y - 36} s={s} tex={tex} size={52} w={w} />;
          return (
            <div key={r.k}>
              <div style={{ position: 'absolute', left: 80, top: y - 38, width: 1420, height: 76, borderRadius: 22, background: bg, opacity: o, boxShadow: big ? `0 0 ${30 * big}px ${C.amber}` : '0 3px 12px rgba(30,40,80,0.06)', border: big ? `4px solid ${C.amber}` : undefined }} />
              {c(colX[0], K.replace('k', `${r.k}`), t.row)}
              {c(colX[1], r.eq.replace(/a/g, A), t.eq)}
              {r.a && c(colX[2], r.a, t.res)}
              {r.b && c(colX[3], r.b.replace(/(\d+)(?= =)/, '$1'), t.res + 10, 400)}
              {r.note && c(1065, r.note, t.res, 700)}
              <Mk x={1440} y={y - 28} ok={r.ok} s={t.mark} size={56} />
            </div>
          );
        })}
      </div>
      <div style={{ opacity: dim }}>
        <Lb x={TRAY_X} y={165} w={340} align="center" size={44} color={C.violet} s={-30}>pairs found</Lb>
        <div style={{ position: 'absolute', left: 1540, top: 230, width: 340, height: 330, borderRadius: 24, border: `5px dashed ${C.violet}`, boxSizing: 'border-box' }} />
        {[3, 4, 8].map((k) => {
          const t = tm(k);
          return t ? <Fly key={k} k={k} t={t} /> : null;
        })}
      </div>
    </>
  );
};

const done: Tm = { row: -99, eq: -99, res: -99, mark: -99, fly: -99 };

export const SolTest: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const T3: Record<number, Tm> = {
    3: { row: l(0, 0.02), eq: l(0, 0.1), res: l(0, 0.35), mark: l(0, 0.8), fly: l(0, 0.85) },
    4: { row: l(1, 0.02), eq: l(1, 0.1), res: l(1, 0.45), mark: l(1, 0.85), fly: l(1, 0.88) },
    5: { row: l(2, 0.05), eq: l(2, 0.1), res: l(2, 0.45), mark: l(2, 0.9), fly: 1e9 },
    6: { row: l(3, 0.02), eq: l(3, 0.05), res: l(3, 0.2), mark: l(3, 0.42), fly: 1e9 },
    7: { row: l(3, 0.5), eq: l(3, 0.53), res: l(3, 0.7), mark: l(3, 0.92), fly: 1e9 },
    8: { row: l(4, 0.05), eq: l(4, 0.1), res: l(4, 0.5), mark: l(4, 0.85), fly: l(4, 0.88) },
  };
  return <Board tm={(k) => T3[k] ?? null} />;
};

export const SolStop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const dim = 1 - ease(f, l(1, 0), 14);
  const tm = (k: number): Tm | null => (k < 9 ? done : { row: l(0, 0.02), eq: l(0, 0.05), res: l(0, 0.45), mark: l(0, 0.85), fly: 1e9 });
  const groups = [9, 10, 11];
  const bar = (v: number) => v * 1.3;
  return (
    <>
      <Board tm={tm} dim={dim} />
      <T x={770} y={100} s={l(1, 0.05)} tex={`2^{${K}-2}\\ \\text{vs}\\ ${K}^{2}`} size={64} />
      {groups.map((k, i) => {
        const y = 230 + 150 * i;
        const s = l(1, 0.2 + 0.18 * i);
        const p = ease(f, s, 18);
        return (
          <div key={k}>
            <T x={250} y={y + 20} s={s} tex={`${K} = ${k}`} size={56} w={300} />
            <div style={{ position: 'absolute', left: 420, top: y, width: bar(2 ** (k - 2)) * p, height: 52, background: C.violet, borderRadius: 14 }} />
            <div style={{ position: 'absolute', left: 420, top: y + 62, width: bar(k * k) * p, height: 52, background: C.amber, borderRadius: 14 }} />
            <div style={{ position: 'absolute', left: 420 + bar(2 ** (k - 2)) + 20, top: y - 6, opacity: win(f, s + 14) }}><Tex tex={`2^{${k - 2}} = ${2 ** (k - 2)}`} size={48} color={C.violet} /></div>
            <Lb x={420 + bar(k * k) + 20} y={y + 64} w={300} size={44} color={C.amber} s={s + 14}>{`${k}² = ${k * k}`}</Lb>
          </div>
        );
      })}
      <Lb x={900} y={690} w={1700} align="center" size={48} color={C.violet} s={l(1, 0.6)}>a = 2 is the smallest a, and it is already too big</Lb>
      <svg style={{ position: 'absolute', left: 1500, top: 230, opacity: win(f, l(1, 0.75)), transform: `scale(${0.8 + 0.2 * ease(f, l(1, 0.75), 12)})` }} width={300} height={300} viewBox="-150 -150 300 300">
        <polygon points={range(8).map((i) => `${130 * Math.cos(Math.PI / 8 + (i * Math.PI) / 4)},${130 * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)}`).join(' ')} fill={C.red} />
        <text y={20} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff">STOP</text>
      </svg>
    </>
  );
};

// ------------------------------------------------------------- sum
export const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e0 = l(1, 0);
  const sums = [`9+27 = 36`, `4+16 = 20`, `2+16 = 18`];
  return (
    <>
      <T x={960} y={120} s={l(0, 0.05)} e={e0} tex={`9^{27} = (3^{2})^{27} = 3^{54}`} size={68} />
      <T x={960} y={225} s={l(0, 0.3)} e={e0} tex={`27^{18} = (3^{3})^{18} = 3^{54}`} size={68} />
      <T x={960} y={315} s={l(0, 0.5)} e={e0} tex={`18 = 2\\times 9`} size={52} color={C.muted} />
      <T x={900} y={425} s={l(0, 0.7)} e={e0} tex={`4^{16} = 16^{8} = 2^{32}`} size={56} w={1200} />
      {f < e0 && <Mk x={1500} y={430} ok s={l(0, 0.75)} size={50} />}
      <T x={900} y={525} s={l(0, 0.85)} e={e0} tex={`2^{16} = 16^{4}`} size={56} w={1200} />
      {f < e0 && <Mk x={1500} y={530} ok s={l(0, 0.9)} size={50} />}
      {sums.map((s, i) => <T key={i} x={960} y={150 + 110 * i} s={l(1, 0.12 + 0.2 * i)} tex={s} size={84} />)}
      <T x={960} y={520} s={l(1, 0.75)} tex={`36+20+18 = \\boxed{74}`} size={110} pop />
      <Lb x={1620} y={540} w={200} size={110} color={C.green} s={l(1, 0.75)} weight={900}>E</Lb>
      <Confetti x={960} y={600} start={l(1, 0.8)} seed={7} />
      <Sequence from={l(1, 0.93)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};
