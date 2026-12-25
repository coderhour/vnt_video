import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ten-dancers-prime-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const RED = '#ef4343';
const VIO = '#7b61ff';
const NEU = '#c9ced6';
const SLATE = '#4b5878';
const INK = '#333333';
const YEL = '#ffd23f';
const ORG = '#f59e0b';

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- generic rows / pills ----------
type Part = { tex?: string; node?: React.ReactNode; start: number; out?: number; size?: number };
const Rw: React.FC<{ y: number; parts: Part[]; x?: number; w?: number; size?: number; gap?: number; out?: number; left?: boolean }> = ({ y, parts, x = 0, w = 1920, size = 60, gap = 28, out, left }) => {
  const f = useCurrentFrame();
  const ro = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (ro <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: left ? 'flex-start' : 'center', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: ro }}>
      {parts.map((p, i) => {
        const s = fadeUp(f, p.start);
        const o = (s.opacity as number) * (p.out === undefined ? 1 : 1 - ease(f, p.out, 10));
        return (
          <div key={i} style={{ ...s, opacity: o, display: 'flex', alignItems: 'center' }}>
            {p.tex !== undefined && <Tex tex={p.tex} size={p.size ?? size} />}
            {p.node}
          </div>
        );
      })}
    </div>
  );
};
const Eq: React.FC<{ y: number; tex: string; start: number; size?: number; x?: number; w?: number; out?: number }> = ({ y, tex, start, size = 60, x, w, out }) => (
  <Rw y={y} x={x} w={w} size={size} parts={[{ tex, start }]} out={out} />
);
const Tag: React.FC<{ color?: string; size?: number; children: React.ReactNode }> = ({ color = SLATE, size = 46, children }) => (
  <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);
const PillAt: React.FC<{ y: number; start: number; color?: string; out?: number; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, start, color = SLATE, out, size, x, w, children }) => (
  <Rw y={y} x={x} w={w} out={out} parts={[{ start, node: <Tag color={color} size={size}>{children}</Tag> }]} />
);
const Cross: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </svg>
);
const Tick: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Badge: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 72, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
);
const Abs: React.FC<{ x: number; y: number; op?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, op = 1, children, style }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>{children}</div>
  );

// ---------- dancers ----------
const colOf = (n: number) => (n % 2 === 1 ? GRN : VIO);
const DiscI: React.FC<{ n?: number | string; col?: string; s?: number; ring?: boolean; q?: boolean; glow?: string }> = ({ n, col, s = 1, ring, q, glow }) => {
  const sz = 100 * s;
  const bg = q ? '#fff' : col ?? (typeof n === 'number' ? colOf(n) : NEU);
  return (
    <div style={{ width: sz, height: sz, borderRadius: '50%', boxSizing: 'border-box', background: bg, color: bg === NEU || q ? INK : '#fff', fontFamily: NUNITO, fontWeight: 900, fontSize: 60 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', border: q ? `${6 * s}px dashed #9aa3b5` : ring ? `${8 * s}px solid ${INK}` : undefined, boxShadow: glow ? `0 0 0 ${10 * s}px ${glow}` : '0 6px 16px rgba(30,40,80,0.16)' }}>
      {q ? '?' : n}
    </div>
  );
};
const Disc: React.FC<{ n?: number | string; x: number; y: number; col?: string; s?: number; op?: number; ring?: boolean; q?: boolean; glow?: string; scale?: number }> = ({ x, y, op = 1, scale = 1, ...r }) => (
  <Abs x={x} y={y} op={op} style={{ transform: `translate(-50%,-50%) scale(${scale})` }}><DiscI {...r} /></Abs>
);
const Link: React.FC<{ x1: number; x2: number; y: number; col?: string; op?: number; broken?: boolean }> = ({ x1, x2, y, col = GRN, op = 1, broken }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: Math.min(x1, x2), top: y - 8, width: Math.abs(x2 - x1), height: 16, borderRadius: 8, background: broken ? 'transparent' : col, borderTop: broken ? `8px dashed ${col}` : undefined, opacity: op }} />
  );

const Q_HL = (p: number): React.CSSProperties => ({ background: `linear-gradient(rgba(12,194,129,0.4), rgba(12,194,129,0.4)) no-repeat left bottom / ${p * 100}% 14px`, borderRadius: 6, padding: '0 4px' });
const CARD: React.CSSProperties = { position: 'absolute', left: 100, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
const CHV = ['12', '18', '20', '24', '26'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number }> = ({ y, start, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 26 }}>
      {CHV.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- the grid ----------
const OD = [1, 3, 5, 7, 9];
const EV = [2, 4, 6, 8, 10];
const gx = (c: number) => 320 + 120 * c;
const gy = (r: number) => 290 + 120 * r;
const bad = (o: number, e: number) => o + e === 9 || o + e === 15;
type Pk = { o: number; e: number; at: number; out?: number };
type Ring = { boxes: Array<[number, number]>; from: number; to?: number; col?: string; pulse?: boolean };
const pk = (o: number, e: number, a: number, out?: number): Pk => ({ o, e, at: a, out });
/** Two twins a, b share evens x, y: a-x & b-y at t1, swap to a-y & b-x at t2 (cross-fade), gone at t3. */
const swapPk = (a: number, b: number, x: number, y: number, t1: number, t2: number, t3?: number): Pk[] => [
  pk(a, x, t1, t2), pk(b, y, t1, t2), pk(a, y, t2, t3), pk(b, x, t2, t3),
];
const rect = (os: number[], es: number[]): Array<[number, number]> => os.flatMap((o) => es.map((e) => [o, e] as [number, number]));
const pickP = (f: number, p: Pk) => ease(f, p.at, 8) * (p.out === undefined ? 1 : 1 - ease(f, p.out, 8));

const Grid: React.FC<{
  odds?: number[]; evens?: number[]; show?: number; discsAt?: number; hop?: number;
  sumAt?: (r: number, c: number) => number; crossAt?: (o: number, e: number) => number | undefined;
  picks?: Pk[]; rings?: Ring[]; ticks?: Array<{ e: number; at: number }>; op?: number;
}> = ({ odds = OD, evens = EV, show = -100, discsAt = -100, hop, sumAt = () => -100, crossAt = (o, e) => (bad(o, e) ? -100 : undefined), picks = [], rings = [], ticks = [], op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: op }}>
      {evens.map((e, c) => {
        const hp = hop === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hop - c * 4) / 18)));
        return <Disc key={e} n={e} x={gx(c)} y={170 - 36 * hp} s={0.84} op={ease(f, discsAt + c * 2, 10)} />;
      })}
      {odds.map((o, r) => <Disc key={o} n={o} x={190} y={gy(r)} s={0.84} op={ease(f, discsAt + r * 2, 10)} />)}
      {ticks.map((t) => <Abs key={t.e} x={gx(evens.indexOf(t.e)) + 36} y={140} op={ease(f, t.at, 8)}><Tick s={40} /></Abs>)}
      {odds.map((o, r) =>
        evens.map((e, c) => {
          const appear = ease(f, show + (r + c) * 3, 10);
          if (appear <= 0) return null;
          const cr = crossAt(o, e);
          const crP = cr === undefined ? 0 : ease(f, cr, 10);
          const so = ease(f, sumAt(r, c), 8);
          let dim = 0;
          let pp = 0;
          for (const p of picks) {
            const v = pickP(f, p);
            if (p.o === o && p.e === e) pp = Math.max(pp, v);
            else if (p.o === o || p.e === e) dim = Math.max(dim, v);
          }
          const rg = rings
            .filter((q) => q.boxes.some(([bo, be]) => bo === o && be === e))
            .map((q) => ease(f, q.from, 6) * (q.to === undefined ? 1 : 1 - ease(f, q.to, 6)) * (q.pulse === false ? 1 : 0.7 + 0.3 * Math.sin(f / 4)));
          return (
            <div key={`${o}-${e}`} style={{ position: 'absolute', left: gx(c) - 56, top: gy(r) - 56, width: 112, height: 112, opacity: appear * (1 - 0.65 * dim * (1 - pp)) }}>
              <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 20, background: crP > 0 ? `rgb(${255 - 25 * crP},${255 - 22 * crP},${255 - 17 * crP})` : '#fff', border: '5px solid #cfd5e1' }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: 20, background: YEL, opacity: pp }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: crP > 0.5 ? '#9aa3b5' : INK, opacity: so }}>{o + e}</div>
              {crP > 0 && (
                <svg width={112} height={112} style={{ position: 'absolute', inset: 0, opacity: crP }}>
                  <path d="M22 22 L90 90 M90 22 L22 90" stroke={RED} strokeWidth={10} strokeLinecap="round" />
                </svg>
              )}
              {rg.map((v, i) => v > 0 && <div key={i} style={{ position: 'absolute', inset: -9, boxSizing: 'border-box', borderRadius: 26, border: `9px solid ${rings.filter((q) => q.boxes.some(([bo, be]) => bo === o && be === e))[i].col ?? GRN}`, opacity: v }} />)}
            </div>
          );
        }),
      )}
    </div>
  );
};

// ---------- right panel helpers ----------
const PX = 1000;
const PW = 860;
const ways = (n: number | string) => `${n} ${Number(n) === 1 ? 'way' : 'ways'}`;
const Title: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => (
  <Rw y={100} x={PX} w={560} parts={[{ start, node: <Tag color={SLATE} size={52}>{children}</Tag> }]} />
);
const Twins: React.FC<{ start: number }> = ({ start }) => <Rw y={100} x={1540} w={380} parts={[{ start, node: <Tag color={VIO} size={40}>twins: 3 and 9</Tag> }]} />;
const Lbl: React.FC<{ y: number; label: string; s1: number; res?: string; s2?: number; out?: number }> = ({ y, label, s1, res, s2 = 0, out }) => (
  <Rw y={y} x={PX + 40} w={PW - 40} left out={out} gap={30} parts={[
    { start: s1, node: <div style={{ fontSize: 54, fontWeight: 900, color: INK, width: 290 }}>{label}</div> },
    { start: s2, node: <div style={{ fontSize: 54, fontWeight: 900, color: GRN, minWidth: 360 }}>{res ? `→ ${res}` : ''}</div> },
  ]} />
);
const PEq: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number }> = ({ y, tex, start, size = 68, out }) => (
  <Eq y={y} x={PX} w={PW} tex={tex} start={start} size={size} out={out} />
);

// ---------- scenes ----------
const TEN = range(10);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pos = (n: number) => ({ x: 480 + 240 * ((n - 1) % 5), y: n <= 5 ? 400 : 620 });
  return (
    <>
      {TEN.map((i) => <Disc key={i} n={i + 1} col={NEU} {...pos(i + 1)} op={ease(f, 3 + i * 3, 10)} />)}
      <Rw y={70} gap={20} parts={[
        { start: c(1, 0.1), node: <DiscI q /> },
        { start: c(1, 0.2), node: <div style={{ width: 120, height: 16, borderRadius: 8, background: GRN }} /> },
        { start: c(1, 0.1), node: <DiscI q /> },
      ]} />
      <PillAt y={215} start={c(1, 0.5)} color={GRN} size={56}>? + ? = prime</PillAt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...CARD, top: 125, fontSize: 48 }}>
        <div style={fadeUp(f, 4)}>The numbers 1 to 10 are split into 5 pairs, so that the 2 numbers in each pair add up to a <span style={Q_HL(ease(f, c(0, 0.75), 30))}>prime</span>.</div>
        <div style={{ ...fadeUp(f, 4), marginTop: 8 }}>In how many ways can this be done? The order of the pairs does not matter.</div>
      </div>
      {TEN.map((i) => <Disc key={i} n={i + 1} col={NEU} s={0.8} x={375 + 130 * i} y={570} />)}
      <ChoiceRow y={690} start={(i) => c(2, 0.15 + 0.15 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pos = (n: number) => ({ x: 480 + 240 * ((n - 1) % 5), y: n <= 5 ? 380 : 580 });
  const leave = ease(f, c(2, 0.1), 14);
  return (
    <>
      {TEN.map((i) => {
        const n = i + 1;
        const p = pos(n);
        const gone = n === 2 || n === 3 ? leave : 0;
        const glow = (n === 2 || n === 3) && f >= c(1, 0.2) && gone < 0.5 ? GRN : undefined;
        return <Disc key={n} n={n} col={NEU} x={p.x} y={p.y - 60 * gone} op={1 - gone} glow={glow} />;
      })}
      <Link x1={pos(2).x + 50} x2={pos(3).x - 50} y={pos(2).y} op={ease(f, c(1, 0.25), 10) * (1 - leave)} />
      <Rw y={90} gap={22} out={c(2, 0.05)} parts={[
        { tex: '2+3=5', start: c(1, 0.35) },
        { node: <Tick s={64} />, start: c(1, 0.5) },
        { node: <Tag color={GRN} size={52}>prime</Tag>, start: c(1, 0.55) },
      ]} />
      <PillAt y={90} start={c(2, 0.3)} color={SLATE} size={52}>1 way = 5 pairs, everybody dancing</PillAt>
      {range(5).map((k) => (
        <Abs key={k} x={360 + 300 * k} y={760} op={ease(f, c(2, 0.4) + k * 5, 10)}>
          <div style={{ width: 260, height: 140, boxSizing: 'border-box', border: '6px dashed #9aa3b5', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <DiscI q s={0.8} /><DiscI q s={0.8} />
          </div>
        </Abs>
      ))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...CARD, top: 115, fontSize: 44, ...fadeUp(f, 2) }}>
        The numbers 1 to 10 are split into 5 pairs, so that the 2 numbers in each pair add up to a prime. In how many ways can this be done? The order of the pairs does not matter.
      </div>
      <ChoiceRow y={340} start={() => 4} size={52} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.85)', transformOrigin: '960px 400px' }}>
        <Countdown scene={scene} seconds={5} x={960} y={740} tick={TICK} />
      </div>
    </>
  );
};

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19];
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, c(2, 0.62), 22);
  const col = f >= c(2, 0.6);
  const px = (n: number) => {
    const k = n - 1;
    const x0 = 330 + 140 * k;
    const tx = 480 + 240 * (n % 2 === 1 ? (n - 1) / 2 : n / 2 - 1);
    const ty = n % 2 === 1 ? 560 : 730;
    return { x: x0 + (tx - x0) * mv, y: 660 + (ty - 660) * mv };
  };
  return (
    <>
      {TEN.map((i) => {
        const n = i + 1;
        return <Disc key={n} n={n} col={col ? undefined : NEU} s={0.9} {...px(n)} ring={(n === 1 || n === 2) && f >= c(0, 0.2) && f < c(1, 0)} />;
      })}
      <Eq y={120} tex="1+2=3" start={c(0, 0.3)} size={110} out={c(1, 0)} />
      <PillAt y={300} start={c(0, 0.65)} color={SLATE} size={56} out={c(1, 0)}>smallest sum</PillAt>
      {PRIMES.map((p, k) => (
        <Rw key={p} y={150} x={200 + 190 * k} w={190} out={c(2, 0)} parts={[{ start: c(1, 0.05 + k * 0.03), node: <div style={{ fontSize: 80, fontWeight: 900, color: INK, opacity: p === 2 ? 1 - 0.65 * ease(f, c(1, 0.35), 10) : 1 }}>{p}</div> }]} />
      ))}
      <Rw y={280} x={95} w={400} out={c(2, 0)} parts={[{ start: c(1, 0.4), node: <Tag color={RED} size={44}>even, too small</Tag> }]} />
      <Rw y={280} x={390} w={1330} out={c(2, 0)} parts={[{ start: c(1, 0.65), node: <Tag color={GRN} size={50}>the rest are odd</Tag> }]} />
      <Rw y={90} gap={26} parts={[{ tex: '\\textcolor{#0cc281}{\\text{odd}}+\\textcolor{#0cc281}{\\text{odd}}=\\text{even}', start: c(2, 0.1) }, { node: <Cross s={60} />, start: c(2, 0.18) }]} />
      <Rw y={220} gap={26} parts={[{ tex: '\\textcolor{#7b61ff}{\\text{even}}+\\textcolor{#7b61ff}{\\text{even}}=\\text{even}', start: c(2, 0.35) }, { node: <Cross s={60} />, start: c(2, 0.43) }]} />
      <Rw y={350} gap={26} parts={[{ tex: '\\textcolor{#0cc281}{\\text{odd}}+\\textcolor{#7b61ff}{\\text{even}}=\\text{odd}', start: c(2, 0.6) }, { node: <Tick s={60} />, start: c(2, 0.68) }]} />
    </>
  );
};

const SumsGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const demo = [[1, 4], [3, 2], [5, 8], [7, 6], [9, 10]];
  const dOut = c(3, 0.93);
  return (
    <>
      <Grid
        discsAt={c(0, 0.1)} show={c(0, 0.35)}
        sumAt={(r, k) => c(1, 0.05) + (r + k) * 9}
        crossAt={(o, e) => (o + e === 9 ? c(2, 0.3) : o + e === 15 ? c(2, 0.65) : undefined)}
        picks={demo.map(([o, e], k) => pk(o, e, c(3, 0.4) + k * 12, dOut))}
      />
      <Rw y={190} x={PX} w={PW} gap={14} out={c(3, 0)} parts={[3, 5, 7, 9, 11].map((n) => ({ start: c(1, 0.35), node: <SumChip n={n} red={(n === 9) && f >= c(1, 0.7)} /> }))} />
      <Rw y={300} x={PX} w={PW} gap={14} out={c(3, 0)} parts={[13, 15, 17, 19].map((n) => ({ start: c(1, 0.4), node: <SumChip n={n} red={n === 15 && f >= c(1, 0.8)} /> }))} />
      <PEq y={450} tex={'\\textcolor{#ef4343}{9=3\\times3}'} start={c(1, 0.7)} out={c(3, 0)} />
      <PEq y={560} tex={'\\textcolor{#ef4343}{15=3\\times5}'} start={c(1, 0.8)} out={c(3, 0)} />
      <Rw y={260} x={PX} w={PW} parts={[{ start: c(3, 0.1), node: (
        <div style={{ background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: 56, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', whiteSpace: 'normal', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', width: 800 }}>
          One box in every row,<br />no column twice
        </div>) }]} />
    </>
  );
};
const SumChip: React.FC<{ n: number; red?: boolean }> = ({ n, red }) => (
  <div style={{ minWidth: 130, textAlign: 'center', background: red ? 'rgba(239,67,67,0.14)' : C.card, border: `6px solid ${red ? RED : '#cfd5e1'}`, borderRadius: 22, padding: '4px 10px', fontSize: 64, fontWeight: 900, color: red ? RED : INK }}>{n}</div>
);

const Plan: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const ev = EV;
  return (
    <>
      <Grid
        rings={[
          { boxes: rect([5], ev), from: c(0, 0.2), to: c(1, 0.05), col: GRN },
          { boxes: rect([7], ev), from: c(0, 0.2), to: c(0, 0.7), col: GRN },
          { boxes: rect([3, 9], [2, 4, 8, 10]), from: c(1, 0.2), col: VIO },
        ]}
        ticks={[2, 4, 8, 10].map((e) => ({ e, at: c(1, 0.4) }))}
      />
      <Rw y={500} x={PX} w={300} out={c(1, 0.05)} parts={[{ start: c(0, 0.25), node: <Tag color={GRN} size={46}>3 open</Tag> }]} />
      <Rw y={620} x={PX} w={300} out={c(0, 0.7)} parts={[{ start: c(0, 0.25), node: <Tag color={GRN} size={46}>3 open</Tag> }]} />
      <Rw y={380} x={PX} w={300} parts={[{ start: c(1, 0.3), node: <Tag color={VIO} size={46}>4 open</Tag> }]} />
      <Rw y={740} x={PX} w={300} parts={[{ start: c(1, 0.3), node: <Tag color={VIO} size={46}>4 open</Tag> }]} />
      <Twins start={c(1, 0.55)} />
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const end = c(5, 0);
  const picks: Pk[] = [
    pk(5, 2, c(0, 0.35)),
    pk(7, 4, c(1, 0.1), c(3, 0.03)),
    pk(1, 6, c(1, 0.6), c(3, 0.03)),
    ...swapPk(3, 9, 8, 10, c(2, 0.1), c(2, 0.5), c(3, 0.03)),
    pk(7, 10, c(3, 0.05), c(4, 0.03)),
    pk(1, 6, c(3, 0.3), c(4, 0.03)),
    ...swapPk(3, 9, 4, 8, c(3, 0.55), c(3, 0.78), c(4, 0.03)),
    pk(7, 6, c(4, 0.05), end),
    pk(1, 4, c(4, 0.3), c(4, 0.6)),
    ...swapPk(3, 9, 8, 10, c(4, 0.4), c(4, 0.52), c(4, 0.6)),
    pk(1, 10, c(4, 0.6), end),
    ...swapPk(3, 9, 4, 8, c(4, 0.68), c(4, 0.8), end),
  ];
  return (
    <>
      <Grid picks={picks} rings={[
        { boxes: [[7, 4], [7, 10], [7, 6]], from: c(0, 0.6), to: c(1, 0.05), col: ORG },
        { boxes: [[3, 6], [9, 6]], from: c(1, 0.3), to: c(1, 0.58), col: RED },
        { boxes: [[1, 8]], from: c(4, 0.12), to: c(4, 0.3), col: RED },
      ]} />
      <Title start={c(0, 0.05)}>Case 1: 5 with 2</Title>
      <Twins start={0} />
      <Lbl y={215} label="7 with 4" s1={c(0, 0.65)} res="2 ways" s2={c(2, 0.7)} />
      <Lbl y={305} label="7 with 10" s1={c(0, 0.72)} res="2 ways" s2={c(3, 0.88)} />
      <Lbl y={395} label="7 with 6" s1={c(0, 0.8)} res="2 × 2 = 4 ways" s2={c(4, 0.88)} />
      <PEq y={540} tex={'2+2+4=8\\text{ ways}'} start={c(5, 0.1)} size={80} />
    </>
  );
};

const Case6: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const picks: Pk[] = [
    pk(5, 6, c(0, 0.3)),
    pk(7, 4, c(1, 0.1), c(2, 0.5)),
    pk(1, 2, c(2, 0.05)),
    ...swapPk(3, 9, 8, 10, c(2, 0.15), c(2, 0.3), c(2, 0.5)),
    pk(7, 10, c(2, 0.5)),
    ...swapPk(3, 9, 4, 8, c(2, 0.55), c(2, 0.7)),
  ];
  return (
    <>
      <Grid picks={picks} rings={[
        { boxes: [[7, 4], [7, 10]], from: c(0, 0.6), to: c(1, 0.05), col: ORG },
        { boxes: [[1, 8]], from: c(1, 0.3), to: c(1, 0.5), col: RED },
        { boxes: [[1, 2], [1, 10]], from: c(1, 0.55), to: c(2, 0), col: GRN },
      ]} />
      <Title start={c(0, 0.05)}>Case 2: 5 with 6</Title>
      <Twins start={0} />
      <Lbl y={215} label="7 with 4" s1={c(0, 0.65)} res="2 × 2 = 4 ways" s2={c(2, 0.3)} />
      <Lbl y={305} label="7 with 10" s1={c(0, 0.72)} res="2 × 2 = 4 ways" s2={c(2, 0.62)} />
      <Rw y={410} x={PX} w={PW} size={50} out={c(2, 0)} parts={[{ start: c(1, 0.2), node: <div style={{ fontSize: 48, fontWeight: 800 }}>7 with 4: 2, 8, 10 are left</div> }]} />
      <PillAt y={490} x={PX} w={PW} start={c(1, 0.55)} color={GRN} size={50} out={c(2, 0)}>1 refuses 8: 2 choices</PillAt>
      <Rw y={570} x={PX} w={PW} out={c(2, 0)} parts={[{ start: c(1, 0.8), node: <div style={{ fontSize: 48, fontWeight: 800, color: SLATE, textAlign: 'center' }}>7 with 10: 2, 4, 8 are left<br />so 1 takes 2 or 4</div> }]} />
      <PEq y={500} tex={'4+4=8\\text{ ways}'} start={c(2, 0.8)} size={80} />
    </>
  );
};

const Case8: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const picks: Pk[] = [
    pk(5, 8, c(0, 0.3)),
    pk(7, 4, c(1, 0.05), c(1, 0.55)),
    pk(1, 6, c(1, 0.3), c(2, 0)),
    ...swapPk(3, 9, 2, 10, c(1, 0.38), c(1, 0.5), c(1, 0.55)),
    pk(7, 10, c(1, 0.55), c(2, 0)),
    ...swapPk(3, 9, 2, 4, c(1, 0.6), c(1, 0.76), c(2, 0)),
    pk(7, 6, c(2, 0.05)),
  ];
  return (
    <>
      <Grid picks={picks} rings={[
        { boxes: [[7, 4], [7, 10]], from: c(0, 0.55), to: c(1, 0), col: ORG },
        { boxes: [[3, 6], [9, 6]], from: c(1, 0.12), to: c(1, 0.3), col: RED },
        { boxes: rect([1, 3, 9], [2, 4, 10]), from: c(2, 0.3), col: GRN },
      ]} />
      <Title start={c(0, 0.05)}>Case 3: 5 with 8</Title>
      <Twins start={0} />
      <Lbl y={215} label="7 with 4" s1={c(0, 0.6)} res="2 ways" s2={c(1, 0.5)} />
      <Lbl y={305} label="7 with 10" s1={c(0, 0.68)} res="2 ways" s2={c(1, 0.8)} />
      <Lbl y={395} label="7 with 6" s1={c(2, 0.2)} res="6 ways" s2={c(3, 0.3)} />
      <PEq y={500} tex={'2+2=4\\text{ ways}'} start={c(1, 0.88)} size={64} />
      <PEq y={610} tex={'3\\times2\\times1=6\\text{ ways}'} start={c(3, 0.1)} size={64} />
      <PEq y={730} tex={'4+6=10\\text{ ways}'} start={c(3, 0.55)} size={72} />
    </>
  );
};

const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cards = [['5 with 2', '8'], ['5 with 6', '8'], ['5 with 8', '10']];
  return (
    <>
      {cards.map(([a, b], k) => (
        <Abs key={k} x={480 + 480 * k} y={290} op={ease(f, 4 + k * 8, 10)}>
          <div style={{ background: C.card, border: `6px solid ${GRN}`, borderRadius: 28, padding: '14px 34px', fontSize: 58, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.1)', textAlign: 'center' }}>
            {a}<div style={{ fontSize: 88, color: GRN, lineHeight: 1.1 }}>{b}</div>
          </div>
        </Abs>
      ))}
      <Rw y={450} size={120} gap={12} parts={[{ tex: '8+8+10', start: c(0, 0.05) }, { tex: '=26', start: c(0, 0.57) }]} />
      <Abs x={960} y={700} op={ease(f, c(0, 0.8), 10)}><Badge text="26 (E)" /></Abs>
      <Chime start={scene.frames - 40 > 0 ? c(0, 0.97) : 0} />
    </>
  );
};

const Columns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows: Array<[number, string, number]> = [[6, '3,\\ 9', c(1, 0.25)], [8, '1,\\ 7', c(1, 0.75)], [2, '7', c(2, 0.15)], [4, '5', c(2, 0.5)], [10, '5', c(2, 0.6)]];
  return (
    <>
      <Grid hop={c(0, 0.15)} rings={[
        { boxes: rect(OD, [6]), from: c(1, 0.1), to: c(1, 0.45), col: VIO },
        { boxes: rect(OD, [8]), from: c(1, 0.5), to: c(2, 0), col: VIO },
        { boxes: rect(OD, [2]), from: c(2, 0.1), to: c(2, 0.4), col: VIO },
        { boxes: rect(OD, [4, 10]), from: c(2, 0.45), col: VIO },
      ]} />
      <Rw y={108} x={PX} w={PW} parts={[{ start: c(0, 0.6), node: <Tag color={RED} size={56}>refuses</Tag> }]} />
      {rows.map(([n, tex, s], k) => (
        <Rw key={n} y={220 + 105 * k} x={PX} w={PW} gap={26} parts={[
          { start: s, node: <DiscI n={n} s={0.9} /> },
          { start: s, node: <Cross s={52} /> },
          { start: s + 3, tex, size: 64 },
          ...(n === 4 || n === 10 ? [{ start: c(2, 0.7), node: <Tag color={SLATE} size={44}>last</Tag> }] : []),
        ]} />
      ))}
    </>
  );
};

const Count2: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const end = c(5, 1);
  const P: Pk[] = [
    pk(5, 2, c(0, 0.15), c(2, 0)),
    pk(1, 6, c(1, 0.1), c(2, 0)), pk(3, 8, c(1, 0.2), c(2, 0)),
    ...swapPk(7, 9, 4, 10, c(1, 0.3), c(1, 0.6), c(2, 0)),
    pk(5, 6, c(2, 0.1), c(4, 0)), pk(3, 8, c(2, 0.4), c(4, 0)),
    pk(1, 2, c(3, 0.2), c(4, 0)),
    ...swapPk(7, 9, 4, 10, c(3, 0.4), c(3, 0.6), c(4, 0)),
    pk(5, 8, c(4, 0.05)), pk(7, 6, c(4, 0.25), c(5, 0.05)),
    pk(1, 6, c(5, 0.05), end), pk(3, 2, c(5, 0.3), end),
    ...swapPk(7, 9, 4, 10, c(5, 0.4), c(5, 0.55), end),
  ];
  const Blk: React.FC<{ y: number; start: number; label: string }> = ({ y, start, label }) => <PillAt y={y} x={PX} w={PW} start={start} size={46}>{label}</PillAt>;
  return (
    <>
      <Grid picks={P} rings={[
        { boxes: [[1, 6], [7, 6]], from: c(0, 0.45), to: c(0, 0.7), col: GRN },
        { boxes: [[3, 8], [9, 8]], from: c(0, 0.72), to: c(1, 0), col: GRN },
        { boxes: [[3, 8], [9, 8]], from: c(2, 0.2), to: c(2, 0.4), col: GRN },
        { boxes: [[7, 2]], from: c(2, 0.65), to: c(3, 0), col: RED },
        { boxes: [[1, 2], [9, 2]], from: c(3, 0.05), to: c(3, 0.2), col: GRN },
        { boxes: rect([1, 3, 9], [2, 4, 10]), from: c(4, 0.45), to: c(5, 0), col: GRN },
        { boxes: [[3, 2], [9, 2]], from: c(5, 0.15), to: c(5, 0.3), col: GRN },
      ]} />
      <Blk y={100} start={c(0, 0.1)} label="5 with 2" />
      <Rw y={180} x={PX} w={PW} size={64} gap={6} parts={[{ tex: '2', start: c(0, 0.55) }, { tex: '\\times2', start: c(0, 0.85) }, { tex: '\\times2', start: c(1, 0.5) }, { tex: '=8', start: c(1, 0.8) }]} />
      <Blk y={290} start={c(2, 0.1)} label="5 with 6" />
      <Rw y={370} x={PX} w={PW} size={64} gap={6} parts={[{ tex: '2', start: c(2, 0.3) }, { tex: '\\times2', start: c(3, 0.2) }, { tex: '\\times2', start: c(3, 0.55) }, { tex: '=8', start: c(3, 0.8) }]} />
      <Blk y={480} start={c(4, 0.05)} label="5 with 8" />
      <PEq y={560} tex={'3\\times2\\times1=6\\text{ ways}'} start={c(4, 0.7)} size={60} />
      <PEq y={650} tex={'2\\times2=4\\text{ ways}'} start={c(5, 0.7)} size={60} />
      <PEq y={750} tex="6+4=10" start={c(5, 0.88)} size={68} />
    </>
  );
};

const Total2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq y={150} tex="8+8+10=26" start={c(0, 0.2)} size={120} />
      <Abs x={1650} y={220} op={ease(f, c(0, 0.7), 10)}><Tick s={90} /></Abs>
      <PillAt y={420} start={c(1, 0.25)} color={GRN} size={52}>Grid + twins: when two rows match</PillAt>
      <PillAt y={560} start={c(1, 0.55)} color={VIO} size={52}>Pickiest first: when both sides are picky</PillAt>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cnt = [4, 4, 3, 3, 4];
  const Chip2: React.FC<{ a: number; b: number }> = ({ a, b }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: C.card, borderRadius: 24, padding: '10px 22px', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
      <DiscI n={a} s={0.8} /><div style={{ width: 40, height: 10, borderRadius: 5, background: GRN }} /><DiscI n={b} s={0.8} />
    </div>
  );
  return (
    <>
      {/* D */}
      <Eq y={160} tex={'8+8+\\textcolor{#ef4343}{8}=24'} start={c(0, 0.3)} size={110} out={c(1, 0)} />
      <Rw y={340} gap={30} out={c(1, 0)} parts={[{ start: c(0, 0.55), node: <Tag color={RED} size={52}>guess</Tag> }, { tex: '\\text{real value: }10', start: c(0, 0.7), size: 64 }]} />
      {/* C */}
      <Eq y={150} tex="26-6=20" start={c(1, 0.3)} size={110} out={c(2, 0)} />
      <Rw y={330} gap={40} out={c(2, 0)} parts={[{ start: c(1, 0.5), node: <Chip2 a={5} b={8} /> }, { start: c(1, 0.55), node: <Chip2 a={7} b={6} /> }]} />
      <Rw y={500} gap={30} out={c(2, 0)} parts={[{ start: c(1, 0.7), node: <div style={{ fontSize: 68, fontWeight: 900, color: INK, textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 8 }}>6 ways</div> }, { start: c(1, 0.8), node: <Tag color={RED} size={52}>missed</Tag> }]} />
      {/* B and A share the grid */}
      <Grid op={ease(f, c(2, 0), 10)} rings={[
        { boxes: rect([3, 9], [2, 4, 8, 10]), from: c(3, 0.1), col: VIO },
        { boxes: rect([1, 5, 7], EV), from: c(3, 0.6), col: ORG },
      ]} />
      {cnt.map((n, r) => (
        <Rw key={r} y={gy(r) - 36} x={870} w={110} parts={[{ start: c(2, 0.2 + r * 0.14), node: <div style={{ fontSize: 60, fontWeight: 900, color: GRN }}>{n}</div> }]} out={c(3, 0)} />
      ))}
      <Eq y={260} x={PX + 60} w={PW - 60} tex="4+4+3+3+4=18" start={c(2, 0.8)} size={68} out={c(3, 0)} />
      <PillAt y={400} x={PX + 60} w={PW - 60} start={c(2, 0.85)} color={SLATE} size={46} out={c(3, 0)}>good pairs, not full dances</PillAt>
      <Eq y={260} x={PX} w={PW} tex="4\times3=12" start={c(3, 0.3)} size={80} />
      <PillAt y={420} x={PX} w={PW} start={c(3, 0.4)} color={VIO} size={46}>twins 3 and 9</PillAt>
      <PillAt y={540} x={PX} w={PW} start={c(3, 0.6)} color={ORG} size={46}>rows 1, 5, 7: still to place</PillAt>
    </>
  );
};

const VCard: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ ...CARD, top: y, fontSize: 52, ...fadeUp(f, start) }}>Split the numbers 1 to 8 into 4 pairs, so that every pair adds up to a prime.</div>;
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard y={130} start={c(0, 0.05)} />
      {range(8).map((i) => <Disc key={i} n={i + 1} col={NEU} s={0.9} x={420 + 154 * i} y={560} op={ease(f, 6 + i * 3, 10)} />)}
      <PillAt y={350} start={c(1, 0.1)} color={GRN} size={72}>How many ways?</PillAt>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={120} start={2} />
    <PillAt y={300} start={4} color={GRN} size={60}>How many ways?</PillAt>
    <Countdown scene={scene} seconds={5} x={960} y={730} tick={TICK} />
  </>
);

const VO = [1, 3, 5, 7];
const VE = [2, 4, 6, 8];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fin = c(5, 0);
  const picks: Pk[] = [
    pk(7, 4, c(1, 0.1), c(3, 0.03)), pk(1, 2, c(1, 0.3), c(2, 0)), pk(3, 8, c(1, 0.5), c(2, 0)), pk(5, 6, c(1, 0.7), c(2, 0)),
    pk(1, 6, c(2, 0.1), c(3, 0.03)),
    ...swapPk(3, 5, 2, 8, c(2, 0.35), c(2, 0.65), c(3, 0.03)),
    pk(7, 6, c(3, 0.05), fin), pk(1, 2, c(3, 0.25), c(4, 0.03)), pk(5, 8, c(3, 0.5), c(4, 0.03)), pk(3, 4, c(3, 0.75), c(4, 0.03)),
    pk(1, 4, c(4, 0.1), fin),
    ...swapPk(3, 5, 2, 8, c(4, 0.35), c(4, 0.65), fin),
  ];
  return (
    <>
      <Grid odds={VO} evens={VE} picks={picks} rings={[
        { boxes: rect([7], VE), from: c(0, 0.15), col: GRN },
        { boxes: rect(VO, [8]), from: c(0, 0.5), to: c(0, 0.85), col: VIO },
      ]} op={1} />
      <PillAt y={105} x={PX} w={460} start={c(0, 0.3)} color={SLATE} size={44} out={c(5, 0)}>2 choices each</PillAt>
      <Lbl y={170} label="7 with 4" s1={c(0, 0.8)} out={c(5, 0)} />
      <Rw y={250} x={PX + 40} w={PW - 40} out={c(5, 0)} parts={[{ start: c(1, 0.85), node: <div style={{ fontSize: 54, fontWeight: 900, color: GRN }}>1 with 2 → 1 way</div> }]} left />
      <Rw y={320} x={PX + 40} w={PW - 40} out={c(5, 0)} parts={[{ start: c(2, 0.7), node: <div style={{ fontSize: 54, fontWeight: 900, color: GRN }}>1 with 6 → 2 ways</div> }]} left />
      <PEq y={390} tex="1+2=3" start={c(2, 0.85)} size={64} out={c(5, 0)} />
      <Lbl y={510} label="7 with 6" s1={c(3, 0.05)} out={c(5, 0)} />
      <Rw y={590} x={PX + 40} w={PW - 40} out={c(5, 0)} parts={[{ start: c(3, 0.9), node: <div style={{ fontSize: 54, fontWeight: 900, color: GRN }}>1 with 2 → 1 way</div> }]} left />
      <Rw y={660} x={PX + 40} w={PW - 40} out={c(5, 0)} parts={[{ start: c(4, 0.7), node: <div style={{ fontSize: 54, fontWeight: 900, color: GRN }}>1 with 4 → 2 ways</div> }]} left />
      <PEq y={730} tex="1+2=3" start={c(4, 0.85)} size={64} out={c(5, 0)} />
      <Rw y={340} x={PX} w={PW} size={84} gap={12} parts={[{ tex: '3+3', start: c(5, 0.1) }, { tex: '=6\\text{ ways}', start: c(5, 0.72) }]} />
      <Abs x={1430} y={540} op={ease(f, c(5, 0.8), 10)}><Badge text="6 ways" /></Abs>
      <Chime start={c(5, 0.98)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ox = (j: number) => 480 + 240 * j;
  const step = ease(f, c(1, 0.1), 14);
  const dim = 1 - 0.6 * step;
  const arrow = (x2: number, k: number) => (
    <svg key={x2} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, c(1, 0.4 + 0.12 * k), 10) }}>
      <defs><marker id={`ah${k}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={INK} /></marker></defs>
      <line x1={ox(2)} y1={365} x2={x2} y2={485} stroke={INK} strokeWidth={9} markerEnd={`url(#ah${k})`} />
    </svg>
  );
  return (
    <>
      {OD.map((n, j) => <Disc key={n} n={n} x={ox(j)} y={n === 5 ? 300 - 40 * step : 300} op={ease(f, 4 + j * 4, 10) * (n === 5 ? 1 : dim)} scale={n === 5 ? 1 + 0.2 * step : 1} ring={n === 5 && step > 0.5} />)}
      {EV.map((n, j) => <Disc key={n} n={n} x={ox(j)} y={560} op={ease(f, 10 + j * 4, 10) * ([2, 6, 8].includes(n) ? 1 : 1 - 0.55 * step)} />)}
      {[480, 960, 1200].map((x, k) => arrow(x, k))}
      <Eq y={690} tex={'\\textcolor{#0cc281}{\\text{odd}}+\\textcolor{#7b61ff}{\\text{even}}=\\text{odd}'} start={c(0, 0.45)} size={80} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-parity': Parity,
  'sol1-grid': SumsGrid,
  'sol1-plan': Plan,
  'sol1-case2': Case2,
  'sol1-case6': Case6,
  'sol1-case8': Case8,
  'sol1-total': Total1,
  'sol2-columns': Columns,
  'sol2-count': Count2,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Dance Partners?" + ten neutral numbered discs, 2-3 joined (= 5), 1-8 broken (= 9). No grid, no 26.
export const Thumb: React.FC = () => {
  const D = ({ n, x, y }: { n: number; x: number; y: number }) => (
    <g>
      <circle cx={x} cy={y} r={56} fill={NEU} />
      <text x={x} y={y + 34} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={n > 9 ? 76 : 96} fill={INK}>{n}</text>
    </g>
  );
  const X = (k: number) => 70 + 135 * k;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Dance</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Partners?</span>]}>
      <svg width={680} height={560} viewBox="0 0 680 560">
                <text x={(X(1) + X(2)) / 2} y={70} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={GRN}>= 5</text>
        <line x1={X(0) + 30} y1={205} x2={X(2) - 30} y2={395} stroke={RED} strokeWidth={14} strokeLinecap="round" strokeDasharray="22 18" />
        <text x={X(0) - 10} y={330} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={RED}>= 9</text>
        <line x1={X(1)} y1={150} x2={X(2)} y2={150} stroke={GRN} strokeWidth={20} strokeLinecap="round" />
        {range(5).map((k) => <D key={k} n={k + 1} x={X(k)} y={150} />)}
        {range(5).map((k) => <D key={k} n={k + 6} x={X(k)} y={450} />)}
      </svg>
    </ThumbFrame>
  );
};
