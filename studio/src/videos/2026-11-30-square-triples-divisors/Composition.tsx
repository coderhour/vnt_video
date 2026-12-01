import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-square-triples-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const EDGE = '#cfd4e2';
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; mk?: 'ok' | 'bad'; mkAt?: number; op?: number }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false, mk, mkAt, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mkAt ?? start + 10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 24, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op }}>
      <Tex tex={tex} size={size} color={color} />
      {mk && <span style={{ opacity: ease(f, m, 6), transform: `scale(${Math.min(1.1, pop(f, m))})` }}><Mk ok={mk === 'ok'} /></span>}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

/** The full question in one card (asked / pause scenes). */
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {mk(m3, 'Sum')} of all positive integers <Tex tex="n" size={sz} /> {mk(m2, <><Tex tex={T`\le 1000`} size={sz} /></>)} with {mk(m1, <Tex tex={T`d(n^2) = 3 \cdot d(n)`} size={sz} />)}, where <Tex tex="d(m)" size={sz} /> counts the positive divisors of <Tex tex="m" size={sz} />.
    </div>
  );
};

const CHOICES = ['1652', '1733', '2228', '2277', '2552'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

/** A table row card: left label + maths; `lit` pops it green, `grey` dims it. */
const RowCard: React.FC<{ x: number; y: number; w: number; h: number; tex: string; start: number; litAt?: number; greyAt?: number; okAt?: number; size?: number }> = ({ x, y, w, h, tex, start, litAt = INF, greyAt = INF, okAt = INF, size = 54 }) => {
  const f = useCurrentFrame();
  const lit = ease(f, litAt, 8);
  const ok = ease(f, okAt, 10);
  const grey = ease(f, greyAt, 10) * (1 - ok);
  const k = pop(f, okAt) > 0 && f >= okAt ? Math.min(1.12, pop(f, okAt)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: ok > 0.01 ? 'rgba(33,196,93,0.22)' : lit > 0.01 ? 'rgba(12,194,129,0.14)' : '#fff', border: `5px solid ${ok > 0.01 ? OK : lit > 0.01 ? GRN : EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10) * (1 - 0.65 * grey), transform: `translateX(${(1 - ease(f, start, 12)) * -30}px) scale(${k})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', lineHeight: 1 }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const FRACS = [T`\dfrac{3}{2}`, T`\dfrac{5}{3}`, T`\dfrac{7}{4}`, T`\dfrac{9}{5}`];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const b = at(s, 0, 0.42);
  const pulse = 1 + 0.05 * Math.sin(f / 5) * ease(f, b + 14, 10);
  return (
    <>
      <Eq x={960} y={150} start={0} center size={104} tex={T`144 \;\to\; 144^2 = 20736`} />
      <Eq x={960} y={330} start={at(s, 0, 0.2)} center size={78} tex={T`144 = 2^4 \cdot 3^2`} />
      <Chip x={540} y={520} start={at(s, 0, 0.62)} color={GRN} size={64} center>d = 15</Chip>
      <Chip x={1380} y={520} start={at(s, 0, 0.9)} color={VIO} size={64} center>d = 45</Chip>
      <div style={{ position: 'absolute', left: 720, top: 505, fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, at(s, 0, 0.9), 8) }}>→</div>
      {f >= b && (
        <div style={{ position: 'absolute', left: 1020, top: 498, transform: `translateX(-50%) scale(${pop(f, b) * pulse})`, background: AMB, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 78, fontWeight: 900, boxShadow: '0 10px 28px rgba(245,159,10,0.4)' }}>×3</div>
      )}
      <Chip x={960} y={680} start={at(s, 1, 0.3)} color={C.ink} size={70} center soft>n = ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sz = 52;
  const c2 = at(s, 1, 0.0);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
        For each positive integer <Tex tex="m" size={sz} />, let <Tex tex="d(m)" size={sz} /> be the number of positive divisors of <Tex tex="m" size={sz} />.
      </div>
      <div style={{ position: 'absolute', left: 60, top: 365, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, c2, 8) }}>
        What is the sum of all positive integers <Tex tex="n" size={sz} /> <Tex tex={T`\le 1000`} size={sz} /> for which <Tex tex={T`d(n^2) = 3 \cdot d(n)`} size={sz} />?
      </div>
      <ChoiceRow x={150} y={650} start={at(s, 1, 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <QCard w={1800} sz={50} m1={at(s, 0, 0.2)} m2={at(s, 1, 0.08)} m3={at(s, 1, 0.5)} />
    <Eq x={960} y={470} start={at(s, 0, 0.3)} center size={96} tex={T`d(n^2) = 3 \cdot d(n)`} />
    <Chip x={560} y={680} start={at(s, 1, 0.1)} color={VIO} size={60} center>all n ≤ 1000</Chip>
    <Chip x={1330} y={680} start={at(s, 1, 0.55)} color={GRN} size={60} center>add them up</Chip>
  </>
);

const Try: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={60} y={170} w={1000} sz={44} />
    <Countdown scene={s} seconds={5} x={1460} y={540} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 170, width: 1130, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.45 }}>
      How many <Tex tex="n" size={50} /> <Tex tex={T`\le 100`} size={50} /> have <Tex tex={T`d(n^3) = 5 \cdot d(n)`} size={50} />?
    </div>
    <Countdown scene={s} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L4 = at(s, 4, 0);
  const pw = (i: number) => at(s, 2, 0.3 + i * 0.17);
  const pt = (i: number) => at(s, 3, 0.1 + i * 0.12);
  return (
    <>
      <Label x={960} y={170} start={0} end={at(s, 1, 0)} size={64}>Count divisors with the prime factorization</Label>
      <Win from={at(s, 1, 0)} to={L4}>
        <Eq x={960} y={150} start={at(s, 1, 0.05)} center size={96} tex={T`72 = 2^3 \times 3^2`} />
      </Win>
      <Win from={at(s, 2, 0)} to={L4}>
        {[0, 1, 2, 3].map((i) => (
          <Chip key={i} x={300 + i * 210} y={340} start={pw(i)} color={GRN} size={64} soft center>
            <Tex tex={`2^{${i}}`} size={64} />
          </Chip>
        ))}
        <Label x={1500} y={345} start={at(s, 2, 0.8)} size={60} color={GRN}>4 options</Label>
        {[0, 1, 2].map((i) => (
          <Chip key={i} x={300 + i * 210} y={500} start={pt(i)} color={VIO} size={64} soft center>
            <Tex tex={`3^{${i}}`} size={64} />
          </Chip>
        ))}
        <Label x={1500} y={505} start={at(s, 3, 0.4)} size={60} color={VIO}>3 options</Label>
        <Eq x={960} y={680} start={at(s, 3, 0.65)} center size={96} color={OK} tex={T`4 \times 3 = 12 \text{ divisors}`} />
      </Win>
      <Win from={L4}>
        <Label x={960} y={190} start={L4} size={56} color={C.muted}>Each prime's exponent e gives</Label>
        <Eq x={960} y={290} start={at(s, 4, 0.25)} center size={130} tex={T`e \;\to\; e ${gc('+1')}`} />
        <Label x={960} y={460} start={at(s, 4, 0.5)} size={56}>choices for that prime</Label>
        <Eq x={960} y={560} start={at(s, 5, 0.1)} center size={96} tex={T`n^2: \; e \to 2e \;\Rightarrow\; ${gc('2e+1')}`} />
      </Win>
    </>
  );
};

const SolTable: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const X0 = 100, Y0 = 240, RH = 130;
  const cols = [170, 360, 570, 810];
  const heads = ['e', 'e+1', '2e+1', 'factor'];
  const data = [[1, 2, 3, FRACS[0]], [2, 3, 5, FRACS[1]], [3, 4, 7, FRACS[2]], [4, 5, 9, FRACS[3]]];
  const vals = [1.5, 5 / 3, 1.75, 1.8];
  const rowT = (r: number) => (r === 0 ? at(s, 1, 0.05) : at(s, 2, 0.02 + (r - 1) * 0.33)); // row start
  const ceil = at(s, 3, 0.05);
  return (
    <>
      <Eq x={80} y={108} start={0} size={50} tex={T`\text{growth factor} = \dfrac{2e+1}{e+1}`} />
      {heads.map((h, i) => (
        <Label key={i} x={X0 + cols[i]} y={Y0} start={at(s, 0, 0.55)} size={56} color={C.muted}>{h}</Label>
      ))}
      {data.map((row, r) => {
        const t0 = rowT(r), dt = r === 0 ? 150 : 90;
        return (
          <div key={r}>
            {[0, 1, 2, 3].map((c) => {
              const st = t0 + c * (r === 0 ? 40 : 22);
              const o = ease(f, st, 8);
              return (
                <div key={c} style={{ position: 'absolute', left: X0 + cols[c] - 70, top: Y0 + 66 + r * RH, width: 150, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
                  {c < 3 ? <Tex tex={String(row[c])} size={60} color={c === 2 ? VIO : C.ink} /> : <Tex tex={(row[3] as string).replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, '$1/$2')} size={60} color={GRN} />}
                </div>
              );
            })}
            {/* bar for the factor, growing from x = 1000 */}
            <div style={{ position: 'absolute', left: 1000, top: Y0 + 66 + r * RH + 34, height: 54, width: 420 * vals[r] * ease(f, t0 + 3 * (r === 0 ? 40 : 22), 18), borderRadius: 12, background: GRN, opacity: 0.85 }} />
            {dt > 0 && null}
          </div>
        );
      })}
      {/* ceiling at 2 */}
      {f >= ceil && (
        <>
          <div style={{ position: 'absolute', left: 1838, top: Y0 + 30, height: 4 * RH + 36, borderLeft: `7px dashed ${RED}`, opacity: ease(f, ceil, 10) }} />
          <Label x={1838} y={Y0 - 22} start={ceil} size={60} color={RED}>2</Label>
          <Eq x={1190} y={135} start={at(s, 3, 0.5)} size={60} color={RED} tex={T`2e+1 < 2e+2`} />
        </>
      )}
    </>
  );
};

const SolPrimes: SceneComponent = ({ scene: s }) => (
  <>
    <Label x={960} y={150} start={0} size={60} color={C.muted}>We need the total factor to be exactly 3</Label>
    <Eq x={120} y={250} start={at(s, 0, 0.08)} size={58} mk="bad" mkAt={at(s, 0, 0.5)} tex={T`\text{1 prime: factor} < 2`} />
    <Eq x={120} y={365} start={at(s, 0, 0.55)} size={58} mk="bad" mkAt={at(s, 0, 0.85)} tex={T`n = 1:\; d(1) = 1`} />
    <Eq x={120} y={490} start={at(s, 1, 0.1)} size={58} mk="bad" mkAt={at(s, 1, 0.85)} tex={T`\text{3 primes: } \ge \left(\dfrac{3}{2}\right)^3 = \dfrac{27}{8} > 3`} />
    <Eq x={120} y={700} start={at(s, 2, 0.1)} size={78} color={OK} mk="ok" mkAt={at(s, 2, 0.5)} tex={T`\text{exactly 2 primes}`} />
  </>
);

const SolPair: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L2 = at(s, 2, 0), L3 = at(s, 3, 0);
  const cl = at(s, 3, 0.55);
  const flash = f >= cl ? Math.sin(Math.PI * Math.min(1, (f - cl) / 24)) : 0;
  const aha = at(s, 4, 0.4);
  return (
    <>
      {[0, 1, 2, 3].map((r) => (
        <RowCard key={r} x={70} y={160 + r * 156} w={470} h={150} size={48} start={at(s, 0, 0.1 + r * 0.1)} tex={T`e=${r + 1}:\;\; ${FRACS[r]}`}
          litAt={r < 2 ? at(s, 2, 0.45) : INF} greyAt={r >= 2 ? at(s, 2, 0.75) : INF} okAt={r === 3 ? aha : INF} />
      ))}
      {f >= L3 && (
        <div style={{ position: 'absolute', left: 70, top: 790, width: 470, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED, background: flash > 0.05 ? 'rgba(239,67,67,0.18)' : '#fff', opacity: ease(f, L3, 10), transform: `scale(${1 + 0.1 * flash})` }}>
          ceiling: 2
        </div>
      )}
      <Eq x={640} y={150} start={at(s, 0, 0.3)} size={60} tex={T`\text{factor} \times \text{factor} = 3`} />
      <Eq x={640} y={245} start={at(s, 1, 0.2)} size={60} tex={T`A \times A \le A \times B = 3`} />
      <Win from={L2 - 2} to={L3}>
        <Eq x={640} y={345} start={at(s, 2, 0.2)} size={48} mk="ok" mkAt={at(s, 2, 0.4)} tex={T`\left(\dfrac{3}{2}\right)^2 = \dfrac{9}{4} \le 3`} />
        <Eq x={640} y={495} start={at(s, 2, 0.35)} size={48} mk="ok" mkAt={at(s, 2, 0.55)} tex={T`\left(\dfrac{5}{3}\right)^2 = \dfrac{25}{9} \le 3`} />
        <Eq x={640} y={645} start={at(s, 2, 0.6)} size={48} mk="bad" mkAt={at(s, 2, 0.85)} tex={T`\left(\dfrac{7}{4}\right)^2 = \dfrac{49}{16} > 3`} />
      </Win>
      <Eq x={640} y={360} start={at(s, 3, 0.05)} size={60} mk="bad" mkAt={at(s, 3, 0.6)} tex={T`3 \div \dfrac{3}{2} = 2`} />
      <Eq x={640} y={515} start={at(s, 4, 0.1)} size={60} mk="ok" mkAt={aha + 10} tex={T`3 \div \dfrac{5}{3} = \dfrac{9}{5}`} />
      <Eq x={1100} y={690} start={at(s, 5, 0.35)} center size={90} color={OK} tex={T`n = p^4 \times q^2`} />
    </>
  );
};

const SolList: SceneComponent = ({ scene: s }) => {
  const L4 = at(s, 4, 0);
  const qs = [3, 5, 7, 11];
  const X = [200, 640, 1080, 1520];
  const end = at(s, 5, 0.95);
  return (
    <>
      <Win to={L4}>
        <Eq x={80} y={150} start={at(s, 0, 0.05)} size={58} tex={T`2^4 = 16:\;\; 16 \cdot q^2 \le 1000 \Rightarrow q^2 \le 62`} />
        {qs.map((q, i) => (
          <Chip key={q} x={X[i]} y={270} start={at(s, 0, 0.5 + i * 0.12)} color={q === 11 ? RED : GRN} size={58} soft>
            <Tex tex={`${q}^2 = ${q * q}`} size={56} color={q === 11 ? RED : C.ink} />
          </Chip>
        ))}
        <Strike x={1530} y={298} w={330} start={at(s, 0, 0.88)} />
        {[3, 5, 7].map((q, i) => (
          <Chip key={q} x={X[i] - 20} y={390} start={at(s, 1, 0.45 + i * 0.14)} color={GRN} size={56}>
            <Tex tex={T`16 \cdot ${q * q} = ${16 * q * q}`} size={54} color="#fff" />
          </Chip>
        ))}
        <Eq x={80} y={520} start={at(s, 2, 0.05)} size={58} tex={T`3^4 = 81:`} />
        <Chip x={420} y={522} start={at(s, 2, 0.28)} color={GRN} size={54}><Tex tex={T`81 \cdot 4 = 324`} size={54} color="#fff" /></Chip>
        <Chip x={940} y={522} start={at(s, 2, 0.55)} color={RED} size={54}><Tex tex={T`81 \cdot 25 = 2025`} size={54} color="#fff" /></Chip>
        <Eq x={80} y={650} start={at(s, 3, 0.05)} size={58} tex={T`5^4 = 625:`} />
        <Chip x={470} y={652} start={at(s, 3, 0.45)} color={RED} size={54}><Tex tex={T`625 \cdot 4 = 2500`} size={54} color="#fff" /></Chip>
      </Win>
      <Win from={L4}>
        <Eq x={960} y={250} start={at(s, 4, 0.1)} center size={108} tex={T`144 + 324 + 400 + 784`} />
        <Eq x={960} y={460} start={at(s, 5, 0.25)} center size={130} color={OK} tex={T`= 1652`} />
        <Confetti x={960} y={520} start={end} seed={7} />
      </Win>
      <Answer x={1600} y={560} value="A" start={end} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => (
  <>
    <Eq x={80} y={150} start={at(s, 0, 0.35)} size={54} tex={T`n = p^a \cdot q^b`} />
    <Eq x={80} y={250} start={at(s, 1, 0.3)} size={52} tex={T`(2a+1)(2b+1) = 3(a+1)(b+1)`} />
    <Eq x={80} y={350} start={at(s, 2, 0.1)} size={52} tex={T`4ab + 2a + 2b + 1 = 3ab + 3a + 3b + 3`} />
    <Eq x={80} y={450} start={at(s, 3, 0.4)} size={52} tex={T`ab - a - b = 2`} />
    <Eq x={80} y={550} start={at(s, 4, 0.15)} size={52} tex={T`ab - a - b + 1 = 3`} />
    <Eq x={80} y={650} start={at(s, 4, 0.55)} size={56} color={VIO} tex={T`(a-1)(b-1) = 3`} />
    <Eq x={1230} y={290} start={at(s, 5, 0.1)} size={50} tex={T`a-1 \ge 0,\;\; b-1 \ge 0`} />
    <Eq x={1230} y={380} start={at(s, 5, 0.55)} size={50} color={VIO} tex={T`\{a-1,\, b-1\} = \{1, 3\}`} />
    <Eq x={1230} y={480} start={at(s, 6, 0.2)} size={60} color={OK} mk="ok" mkAt={at(s, 6, 0.6)} tex={T`a, b = 2, 4`} />
    <Eq x={1230} y={575} start={at(s, 6, 0.5)} size={54} tex={T`n = p^4 q^2`} />
    <Label x={1530} y={690} start={at(s, 7, 0.4)} size={46} color={GRN} w={560}>Factoring finds every pair at once</Label>
  </>
);

type TrapRow = [string, number];
const Trap: React.FC<{ x: number; y: number; head: string; start: number; rows: TrapRow[]; end?: number }> = ({ x, y, head, start, rows, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 360, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26, padding: '12px 30px', opacity: ease(f, start, 10) * (1 - ease(f, end, 10)), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {rows.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 10}px)`, whiteSpace: 'nowrap', lineHeight: 1.15, paddingTop: 4, display: 'flex', alignItems: 'center', gap: 22 }}>
          {i === 0 && <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, opacity: 1 }}>{head}</div>}
          <Tex tex={tex} size={48} />
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L7 = at(s, 7, 0);
  return (
    <>
      <Label x={960} y={380} start={at(s, 0, 0.3)} end={at(s, 1, 0)} size={66}>wrong choice = 1652 + one extra number</Label>
      <Trap x={70} y={125} head="B  1733" start={at(s, 1, 0.05)} end={L7} rows={[[T`1652 + 81 = 1733`, at(s, 1, 0.1)], [T`81 = 3^4`, at(s, 1, 0.3)], [T`d: 5 \to 9,\;\; \dfrac{9}{5} \ne 3`, at(s, 1, 0.6)]]} />
      <Trap x={990} y={125} head="D  2277" start={at(s, 2, 0.05)} end={L7} rows={[[T`1652 + 625 = 2277`, at(s, 2, 0.1)], [T`625 = 5^4`, at(s, 2, 0.3)], [T`d: 5 \to 9,\;\; \dfrac{9}{5} \ne 3`, at(s, 2, 0.6)]]} />
      <Trap x={70} y={490} head="C  2228" start={at(s, 3, 0.05)} end={L7} rows={[[T`1652 + 576 = 2228`, at(s, 3, 0.1)], [T`576 = 2^6 \cdot 3^2`, at(s, 3, 0.45)], [T`d: 7 \cdot 3 = 21 \to 13 \cdot 5 = 65`, at(s, 4, 0.1)], [T`3 \times 21 = ${gc(63)} \ne ${rc(65)}`, at(s, 4, 0.55)]]} />
      <Trap x={990} y={490} head="E  2552" start={at(s, 5, 0.05)} end={L7} rows={[[T`1652 + 900 = 2552`, at(s, 5, 0.1)], [T`900 = 2^2 \cdot 3^2 \cdot 5^2`, at(s, 5, 0.45)], [T`d: 27 \to 125`, at(s, 6, 0.1)], [T`3 \times 27 = 81 \ne 125`, at(s, 6, 0.5)]]} />
      {f >= L7 && (
        <div style={{ position: 'absolute', left: 360, top: 330, width: 1200, height: 280, boxSizing: 'border-box', background: '#eceef3', border: `5px solid ${C.muted}`, borderRadius: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: ease(f, L7, 12), transform: `scale(${0.92 + 0.08 * ease(f, L7, 12)})`, boxShadow: '0 10px 30px rgba(30,40,80,0.15)' }}>
          <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>Don't forget the flipped pair</div>
          <Tex tex={T`3^4 \times 2^2 = 324`} size={88} />
        </div>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Label x={960} y={200} start={0} size={64} color={C.muted}>Same idea, new numbers</Label>
    <div style={{ position: 'absolute', left: 160, top: 340, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '30px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 66, fontWeight: 700, lineHeight: 1.5, textAlign: 'center', ...fadeUp(useCurrentFrame(), 6, 10) }}>
      How many <Tex tex="n" size={66} /> <Tex tex={T`\le 100`} size={66} /> have <Tex tex={T`d(n^3) = 5 \cdot d(n)`} size={66} />?
    </div>
  </>
);

const VarSol: SceneComponent = ({ scene: s }) => {
  const L1 = at(s, 1, 0), L2 = at(s, 2, 0), L3 = at(s, 3, 0), L4 = at(s, 4, 0);
  const V = [T`2`, T`\dfrac{7}{3}`, T`\dfrac{5}{2}`, T`\dfrac{13}{5}`];
  const end = at(s, 5, 0.95);
  return (
    <>
      <Win to={L4}><Eq x={640} y={150} start={0} size={60} tex={T`\text{factor} = \dfrac{3e+1}{e+1}`} /></Win>
      {[0, 1, 2, 3].map((r) => (
        <RowCard key={r} x={70} y={150 + r * 156} w={470} h={150} size={48} start={at(s, 0, 0.35 + r * 0.14)} tex={T`e=${r + 1}:\;\; ${V[r]}`}
          greyAt={r === 1 || r === 3 ? at(s, 3, 0.1) : INF} litAt={r === 0 ? at(s, 2, 0.75) : INF} okAt={r === 2 ? at(s, 3, 0.45) : INF} />
      ))}
      <Win from={L1 - 2} to={L2}>
        <Eq x={640} y={330} start={at(s, 1, 0.1)} size={58} mk="bad" mkAt={at(s, 1, 0.4)} tex={T`\text{1 prime: factor} < 3`} />
        <Eq x={640} y={450} start={at(s, 1, 0.5)} size={58} mk="bad" mkAt={at(s, 1, 0.85)} tex={T`\text{3 primes: } \ge 2^3 = 8 > 5`} />
      </Win>
      <Win from={L2 - 2} to={L3}>
        <Eq x={640} y={330} start={at(s, 2, 0.1)} size={58} mk="bad" mkAt={at(s, 2, 0.5)} tex={T`\left(\dfrac{7}{3}\right)^2 = \dfrac{49}{9} > 5`} />
        <Eq x={640} y={530} start={at(s, 2, 0.7)} size={64} color={OK} tex={T`\text{smaller factor} = 2`} />
      </Win>
      <Win from={L3 - 2} to={L4}>
        <Eq x={640} y={330} start={at(s, 3, 0.1)} size={64} tex={T`5 \div 2 = \dfrac{5}{2}`} />
        <Eq x={640} y={500} start={at(s, 3, 0.6)} size={80} color={OK} tex={T`n = q^3 \times p`} />
      </Win>
      <Win from={L4 - 2}>
        {[[3, 24], [5, 40], [7, 56], [11, 88]].map(([p, v], i) => (
          <Chip key={p} x={i % 2 === 0 ? 650 : 1050} y={200 + Math.floor(i / 2) * 105} start={at(s, 4, 0.3 + i * 0.13)} color={GRN} size={52}>
            <Tex tex={T`8 \cdot ${p} = ${v}`} size={52} color="#fff" />
          </Chip>
        ))}
        <Chip x={650} y={420} start={at(s, 4, 0.85)} color={RED} size={48}><Tex tex={T`8 \cdot 13 = 104`} size={48} color="#fff" /></Chip>
        <Chip x={650} y={540} start={at(s, 5, 0.15)} color={GRN} size={52}><Tex tex={T`27 \cdot 2 = 54`} size={52} color="#fff" /></Chip>
        <Label x={1500} y={760} start={end} size={54} color={OK}>5 numbers</Label>
        <Confetti x={1500} y={600} start={end} seed={11} />
      </Win>
      <Answer x={1500} y={600} value="5" start={end} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Label x={960} y={170} start={at(s, 0, 0.05)} size={64} color={C.muted}>n to a power</Label>
    <Eq x={960} y={260} start={at(s, 0, 0.3)} center size={84} tex={T`n^2:\; \dfrac{2e+1}{e+1} \qquad n^3:\; \dfrac{3e+1}{e+1}`} />
    <Label x={960} y={590} start={at(s, 0, 0.6)} size={66} color={GRN}>each prime × its growth factor</Label>
    <Label x={960} y={720} start={at(s, 1, 0.1)} size={60}>1. count the primes  2. match the factors</Label>
    <SignOff start={at(s, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try,
  'sol1-count': SolCount, 'sol1-table': SolTable, 'sol1-primes': SolPrimes, 'sol1-pair': SolPair, 'sol1-list': SolList,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'var-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): n → n², 15 divisors, a "×3?" badge, 45 divisors. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Square It,', <span key="t"><span style={{ color: GRN }}>Triple</span> It?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <Tex tex={T`n \to n^2`} size={104} />
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 62, fontWeight: 900 }}>15 divisors</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>↓</div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '0 30px', fontSize: 78, fontWeight: 900 }}>×3?</div>
      </div>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 62, fontWeight: 900 }}>45 divisors</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
