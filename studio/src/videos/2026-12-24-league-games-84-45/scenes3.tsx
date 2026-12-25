import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Abs, B7, CHIME, Card, Checklist, FT, G4, Glyph, Hl, INK, L, Neigh, O5, OK, P3, RED, Rw, Split, T, TICK, Chime, endOf, vis } from './parts';

// ============================================================ sol2-families
const Chip: React.FC<{ x: number; y: number; txt: string; t: number; color?: string }> = ({ x, y, txt, t, color = INK }) => (
  <Abs x={x} y={y} t={t} w={150} center style={{ height: 90, boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 20, background: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{txt}</Abs>
);
const Jump: React.FC<{ x1: number; x2: number; y: number; t: number; color?: string }> = ({ x1, x2, y, t, color = INK }) => {
  const f = useCurrentFrame();
  const o = vis(f, t);
  if (o <= 0) return null;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M${x1 + 75} ${y - 6} Q${(x1 + x2) / 2} ${y - 90} ${x2 - 75} ${y - 6}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Abs x={(x1 + x2) / 2} y={y - 100} t={t} w={160} center size={44} color={color}>+45</Abs>
    </>
  );
};

export const Families: SceneComponent = ({ scene }) => {
  const xs = [330, 600, 870, 1140];
  return (
    <>
      <Abs x={330} y={130} t={L(scene, 0, 0.25)} size={64}>Make a list</Abs>
      <Abs x={330} y={215} t={L(scene, 1, 0.1)} size={50}>n is a multiple of <span style={{ color: P3 }}>9</span></Abs>
      <Abs x={330} y={280} t={L(scene, 1, 0.55)} size={50}>and <span style={{ color: O5 }}>5</span> divides n or n + 1</Abs>
      <Abs x={1330} y={420} t={L(scene, 2, 0.05)} size={46} color={O5}>family 1: 5 divides n</Abs>
      {['45', '90', '135'].map((s, i) => <Chip key={s} x={xs[i]} y={440} txt={s} t={L(scene, 2, 0.15 + i * 0.2)} color={O5} />)}
      <Abs x={xs[3]} y={450} t={L(scene, 2, 0.8)} w={150} center size={60}>…</Abs>
      {[0, 1].map((i) => <Jump key={i} x1={xs[i]} x2={xs[i + 1]} y={440} t={L(scene, 2, 0.35 + i * 0.2)} color={O5} />)}
      <Abs x={1330} y={620} t={L(scene, 3, 0.05)} size={46} color={O5}>family 2: 5 divides n + 1</Abs>
      {['9', '54', '99'].map((s, i) => <Chip key={s} x={xs[i]} y={640} txt={s} t={L(scene, 3, 0.15 + i * 0.2)} color={P3} />)}
      <Abs x={xs[3]} y={650} t={L(scene, 3, 0.8)} w={150} center size={60}>…</Abs>
      {['9 + 1 = 10', '54 + 1 = 55', '99 + 1 = 100'].map((s, i) => <Abs key={s} x={xs[i]} y={745} t={L(scene, 3, 0.3 + i * 0.2)} w={270} center size={38} color={O5}>{s}</Abs>)}
      {[0, 1].map((i) => <Jump key={i} x1={xs[i]} x2={xs[i + 1]} y={640} t={L(scene, 4, 0.2 + i * 0.2)} color={P3} />)}
      <Abs x={1330} y={690} t={L(scene, 4, 0.1)} size={50} color={P3}>start at 9</Abs>
    </>
  );
};

// ============================================================ sol2-filter
const M4 = (n: number) => n % 4 === 0 || (n - 1) % 4 === 0;
const M7 = (n: number) => n % 7 === 0 || (n - 1) % 7 === 0;
const W1 = [225, 540, 945, 1260];
const W2 = [189, 504, 729, 1044];
const SORTED = [189, 225, 504, 540, 729, 945, 1044, 1260];

export const Filter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.3), t2 = L(scene, 2, 0.45), t3 = L(scene, 3, 0.05), t3b = L(scene, 3, 0.4), t3c = L(scene, 3, 0.65), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0);
  const second = f >= t3;
  const grid1 = Array.from({ length: 28 }, (_, i) => 45 * (i + 1));
  const grid2 = Array.from({ length: 28 }, (_, i) => 45 * i + 9);
  const nums = second ? grid2 : grid1;
  const o = vis(f, 0, t5);
  const wl = (n: number) => W1.concat(W2).indexOf(n);
  const wChips = f >= t4 ? SORTED : W1.concat(W2);
  const win = (n: number) => (second ? W2 : W1).includes(n);
  return (
    <>
      <div style={{ opacity: o }}>
        {nums.map((n, i) => {
          const r = Math.floor(i / 7), c = i % 7;
          const x = 120 + c * 150, y = 140 + r * 90;
          const k4 = f >= (second ? t3b : t1) && !M4(n);
          const k7 = f >= (second ? t3b : t2) && !M7(n);
          const dim = k4 || k7;
          const w = win(n) && f >= (second ? t3c : t2);
          return (
            <div key={`${second}${n}`} style={{ position: 'absolute', left: x, top: y, width: 144, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${w ? OK : C.line}`, background: w ? '#e3f8ea' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: dim ? 0.14 : 1, color: INK }}>
              {n}{w && <span style={{ color: OK, position: 'absolute', right: 6, top: 0, fontSize: 28 }}>✓</span>}
            </div>
          );
        })}
        <Abs x={1230} y={150} t={L(scene, 0, 0.1)} size={46} color={C.muted}>{second ? 'family 2: 45m + 9' : 'family 1: 45m'}</Abs>
        <Abs x={1230} y={215} t={L(scene, 0, 0.5)} size={46}>1260 ÷ 45 = 28 each</Abs>
        <Abs x={1230} y={300} t={t1} size={48} color={G4}>4 test{second ? '' : ': 14 left'}</Abs>
        <Abs x={1230} y={365} t={L(scene, 2, 0.1)} size={48} color={B7}>7 test{second ? '' : ': 4 left'}</Abs>
        {f >= t4 && <Rw x={1230} y={440} tex={T`4 + 4 = 8`} t={t4 + 4} size={80} />}
        {wChips.map((n, i) => {
          const tt = f >= t4 ? t4 + 12 + i * 3 : wl(n) < 4 ? t2 + 14 + wl(n) * 8 : t3c + 8 + (wl(n) - 4) * 8;
          return <Abs key={`${f >= t4}${n}`} x={220 + i * 215} y={580} t={tt} w={200} center style={{ height: 84, boxSizing: 'border-box', border: `5px solid ${OK}`, borderRadius: 20, background: '#e3f8ea', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{n}</Abs>;
        })}
        <Abs x={120} y={522} t={t2 + 10} size={40} color={C.muted}>winners</Abs>
        <Rw x={120} y={700} tex={T`189:\ 188 = 4 \cdot 47,\ \ 189 = 9 \cdot 21 = 7 \cdot 27,\ \ 190 = 5 \cdot 38`} t={L(scene, 4, 0.35)} size={52} />
      </div>
      <Chime start={endOf(scene, 4)} />
      <Abs x={960} y={260} t={t5} end={L(scene, 6, 0)} w={1400} center size={64} color={INK} style={{ border: `6px solid ${G4}`, borderRadius: 26, padding: '16px 30px', background: '#fff' }}>Need the numbers? → Solution 2</Abs>
      <Abs x={960} y={420} t={L(scene, 6, 0.1)} w={1400} center size={64} color={INK} style={{ border: `6px solid ${P3}`, borderRadius: 26, padding: '16px 30px', background: '#fff' }}>Just a count? → Solution 1</Abs>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ letter: string; val: string; tex: string; why: React.ReactNode; t: number; end?: number }> = ({ letter, val, tex, why, t, end }) => (
  <>
    <Abs x={110} y={150} t={t} end={end} size={60} color={RED} style={{ border: `6px solid ${RED}`, borderRadius: 999, padding: '2px 26px', background: '#fff', fontWeight: 900 }}>{letter} {val}</Abs>
    <Rw x={500} y={150} tex={tex} t={t + 6} end={end} size={64} />
    <Abs x={500} y={235} t={t + 12} end={end} size={46} color={RED}>{why}</Abs>
  </>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => L(scene, i, 0);
  const idx = [0, 1, 2, 3, 4, 5, 6].filter((i) => f >= s(i)).pop() ?? 0;
  const tiles = idx <= 1 ? ['223', '224', '225'] : idx <= 3 ? ['83', '84', '85'] : idx === 4 ? ['224', '225', '226'] : idx === 5 ? ['n−1', 'n', 'n+1'] : ['35', '36', '37'];
  const n = (i: number, d = 0.3) => L(scene, i, d);
  const notes = [
    [undefined, undefined, undefined],
    [{ text: 'no 3', color: RED, t: n(1) }, { text: 'no 3', color: RED, t: n(1) }, { text: '225 = 9 × 25', color: P3, t: n(1, 0.5) }],
    [undefined, undefined, undefined],
    [{ text: '', t: 0 }, { text: '84 = 3 × 28: one 3', color: RED, t: n(3, 0.1) }, undefined],
    [{ text: '224 = 4 × 56', color: G4, t: n(4, 0.35) }, { text: 'it works!', color: OK, t: n(4, 0.6) }, undefined],
    [undefined, undefined, undefined],
    [{ text: '5 × 7', color: O5, t: n(6, 0.2) }, undefined, undefined],
  ][idx] as never;
  const bm = (ok: boolean, t: number) => ({ ok, t });
  const b84 = idx <= 1 ? { label: '84', t: n(1, 0.1), mark: bm(false, n(1, 0.6)) } : idx <= 3 ? { label: '84', t: n(3, 0.05), mark: bm(true, n(3, 0.4)) } : idx === 4 ? { label: '84', t: n(4, 0.2), mark: bm(true, n(4, 0.5)) } : idx === 6 ? { label: '84', t: n(6, 0.4), mark: bm(true, n(6, 0.7)) } : undefined;
  const b45 = idx <= 1 ? { label: '45', t: n(1, 0.1), mark: bm(true, n(1, 0.7)) } : idx <= 3 ? { label: '45', t: n(3, 0.05), mark: bm(false, n(3, 0.7)) } : idx === 4 ? { label: '45', t: n(4, 0.2), mark: bm(true, n(4, 0.5)) } : idx === 6 ? { label: '45', t: n(6, 0.4), mark: bm(false, n(6, 0.85)) } : undefined;
  return (
    <>
      {idx <= 1 && <Trap letter="D" val="16" tex={T`2 \times 2 \times 2 \times 2 = 16`} why="n + 1 may hold the 9: forgot the 3 in 84" t={s(0)} end={s(2)} />}
      {idx >= 2 && idx <= 3 && <Trap letter="E" val="24" tex={T`2 \times 3 \times 2 \times 2 = 24`} why={<>“3 is enough”: <span style={{ color: P3 }}>n ÷ 9 leaves 0, 3 or 6: 3 options</span></>} t={s(2)} end={s(4)} />}
      {idx === 4 && <Trap letter="A" val="4" tex={T`1 \times 1 \times 2 \times 2 = 4`} why="“4 must divide n”: misses 225" t={s(4)} end={s(5)} />}
      {idx >= 5 && <Trap letter="C" val="12" tex={T`2 \times 1 \times 3 \times 2 = 12`} why={<>“5 may divide n − 1”: <span style={{ color: O5 }}>n ÷ 5 leaves 0, 1 or 4: 3 options</span></>} t={s(5)} />}
      {idx >= 1 && <Neigh t0={idx === 1 ? s(1) : idx === 3 ? s(3) : idx === 4 ? s(4) : idx === 6 ? s(6) : 0} tiles={tiles} notes={notes} b84={b84} b45={b45} cols={idx === 1 ? [undefined, undefined, P3] : idx === 4 ? [undefined, OK, undefined] : idx === 6 ? [O5, undefined, undefined] : []} />}
      <Rw x={470} y={745} tex={T`84 \times 85 = 7140`} t={n(3, 0.55)} end={s(4)} size={56} />
      <Rw x={470} y={745} tex={T`36 \times 37 = 1332`} t={n(6, 0.55)} size={56} />
      <Rw x={470} y={745} tex={T`36 \times 35 = 1260 = 84 \times 15`} t={n(6, 0.4)} end={n(6, 0.55)} size={56} />
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const k = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={60} /></span>;
  return (
    <Card x={110} y={230} w={1700} size={60}>
      For how many integers {k('n')} with <Hl on={L(scene, 0, 0.5)}>{k(T`1 \le n \le 180`)}</Hl> is <Hl on={L(scene, 1, 0.2)}>{k(T`n(n-1)`)} divisible by {k('36')}</Hl> and <Hl on={L(scene, 1, 0.65)}>{k(T`n(n+1)`)} divisible by {k('15')}</Hl>?
    </Card>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const k = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={40} /></span>;
  return (
    <>
      <Card x={110} y={150} w={1150} size={40}>
        For how many integers {k('n')} with {k(T`1 \le n \le 180`)} is {k(T`n(n-1)`)} divisible by {k('36')} and {k(T`n(n+1)`)} divisible by {k('15')}?
      </Card>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const o0 = 1 - ease(f, t1 - 4, 8);
  const o1 = f >= t3 ? 1 - ease(f, t3 - 2, 8) : 1;
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Split scene={scene} lbig="36" rbig="15" lparts={[['4', G4], ['9', P3]]} rparts={[['3', P3], ['5', O5]]} lTex={T`n(n-1)`} rTex={T`n(n+1)`} lNeed="needs both" rNeed="needs both" tBig={L(scene, 0, 0.1)} tL={L(scene, 0, 0.3)} tR={L(scene, 0, 0.55)} tLink={L(scene, 0, 0.8)} />
      </div>
      <div style={{ opacity: o1 }}>
        <Neigh t0={t1} tiles={['n−1', 'n', 'n+1']} cols={f >= t2 ? [undefined, P3, undefined] : [P3, undefined, undefined]}
          notes={f >= t2 ? [undefined, { text: 'multiple of 9', color: P3, t: t2 + 8 }, undefined] : [{ text: 'multiple of 9', color: P3, t: t1 + 10 }, { text: 'no 3', color: RED, t: L(scene, 1, 0.3) }, { text: 'no 3', color: RED, t: L(scene, 1, 0.3) }]}
          b84={{ label: '36', t: t1 + 4 }} b45={{ label: '15', t: t1 + 6, mark: f >= t2 ? undefined : { ok: false, t: L(scene, 1, 0.65) } }} />
        <Abs x={1430} y={200} t={L(scene, 1, 0.7)} end={t2} size={96} color={RED} style={{ fontWeight: 900, transform: 'rotate(-8deg)' }}>crash!</Abs>
        <Checklist rows={[
          { slot: 0, n: '9', c: P3, txt: '1 option', t: L(scene, 2, 0.15) },
          { slot: 1, n: '4', c: G4, txt: '2 options', t: L(scene, 2, 0.45) },
          { slot: 2, n: '5', c: O5, txt: '2 options', t: L(scene, 2, 0.75) },
        ]} head={t2} />
      </div>
      <Rw x={160} y={150} tex={T`2 \times 1 \times 2`} t={t3 + 8} end={L(scene, 3, 0.33)} size={92} />
      <Rw x={160} y={150} tex={T`2 \times 1 \times 2 = 4`} t={L(scene, 3, 0.33)} size={92} />
      <Answer x={1000} y={210} value="4" start={endOf(scene, 3)} chime={CHIME} />
      {[9, 45, 144, 180].map((n, i) => <Abs key={n} x={270 + i * 250} y={400} t={L(scene, 3, 0.5 + i * 0.07)} w={220} center style={{ height: 90, boxSizing: 'border-box', border: `5px solid ${OK}`, borderRadius: 20, background: '#e3f8ea', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{n}</Abs>)}
      <Rw x={160} y={560} tex={T`9 \times 8 = 72 = 36 \times 2`} t={L(scene, 3, 0.7)} size={56} />
      <Rw x={160} y={650} tex={T`9 \times 10 = 90 = 15 \times 6`} t={L(scene, 3, 0.8)} size={56} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const o0 = 1 - ease(f, t1 - 4, 8);
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Split scene={scene} lbig="84" rbig="45" lparts={[['4', G4], ['3', P3], ['7', B7]]} rparts={[['9', P3], ['5', O5]]} lTex={T`n(n-1)`} rTex={T`n(n+1)`} lNeed="needs all three" rNeed="needs both" tBig={0} tL={L(scene, 0, 0.1)} tR={L(scene, 0, 0.3)} tLink={L(scene, 0, 0.6)} />
      </div>
      <Neigh t0={t1} tiles={['n−1', 'n', 'n+1']} cols={[undefined, P3, undefined]} notes={[undefined, { text: 'threes: 1 option', color: P3, t: L(scene, 1, 0.4) }, undefined]} b84={{ label: '84', t: t1 + 4 }} b45={{ label: '45', t: t1 + 6 }} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void [Glyph, O5, B7, FT, Checklist];
