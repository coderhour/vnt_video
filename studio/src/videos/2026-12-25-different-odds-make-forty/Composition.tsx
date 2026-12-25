import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, at as atLine, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-different-odds-make-forty';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // tiles
const GRN2 = '#5ad8ab';
const ORG = '#f59e0b'; // leftover / centre tile
const PUR = '#7b61ff';
const PUR2 = '#cfc6ff';
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const T = String.raw;
const col = (c: string, t: string) => T`{\color{${c}}${t}}`;

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
/** Fading group inside an <svg> (H is a div and can't go there). */
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return q <= 0 ? null : <g opacity={q}>{children}</g>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const TxH: React.FC<{ x: number; y: number; tex: string; t?: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, t = 0, out, size, color, center }) => (
  <H t={t} out={out}>
    <Tx x={x} y={y} tex={tex} size={size} color={color} center={center} />
  </H>
);
const Tag: React.FC<{ x: number; y: number; t?: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t = 0, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Pill: React.FC<{ x: number; y: number; t: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, t, color, size = 48, out, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- count pills, notes ----------
const CP: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 48, children }) => (
  <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '0 24px', fontSize: size, fontWeight: 900, display: 'inline-block', lineHeight: 1.3 }}>{children}</span>
);
/** Row of green count pills joined by plain operators / words. */
const CntRow: React.FC<{ x: number; y: number; t: number; out?: number; items: (number | string)[]; size?: number; center?: boolean }> = ({ x, y, t, out, items, size = 48, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {items.map((it, i) => (typeof it === 'number' ? <CP key={i} size={size}>{it}</CP> : <span key={i}>{it}</span>))}
    </div>
  </H>
);
const Note: React.FC<{ x: number; y: number; t: number; out?: number; w?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, w = 620, color = C.muted, size = 44, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.2 }}>{children}</div>
  </H>
);

// ---------- odd towers ----------
type TS = { t: number; vals: number[]; pur?: number[] };
const TowerG: React.FC<{ vals: number[]; pur?: number[]; x0: number; y0: number; unit?: number; bw?: number; step?: number; fs?: number }> = ({ vals, pur, x0, y0, unit = 22, bw = 90, step = 140, fs = 48 }) => (
  <g>
    {vals.map((v, i) => {
      const p = pur?.[i] ?? 0;
      const x = x0 + step * i;
      return (
        <g key={i}>
          {range(v).map((j) => (
            <rect key={j} x={x} y={y0 - (j + 1) * unit + 1} width={bw} height={unit - 2} rx={3} fill={j >= v - p ? PUR : GRN2} />
          ))}
          <text x={x + bw / 2} y={y0 - v * unit - 16} textAnchor="middle" fontSize={fs} fontWeight={900} fill={p ? PUR : INK}>
            {v}
          </text>
        </g>
      );
    })}
  </g>
);
/** Towers that jump between whole states (never tween through even heights). */
const Towers: React.FC<{ states: TS[]; x0?: number; y0?: number; out?: number }> = ({ states, x0 = 240, y0 = 800, out }) => {
  const f = useCurrentFrame();
  const s = [...states].reverse().find((q) => f >= q.t);
  if (!s) return null;
  const o = ease(f, states[0].t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return (
    <Sv>
      <g opacity={o}>
        <TowerG vals={s.vals} pur={s.pur} x0={x0} y0={y0} />
      </g>
    </Sv>
  );
};
const BASE = [1, 3, 5, 7];
const pushTop = (vals: number[], pur: number[], j: number) => ({
  vals: vals.map((v, i) => (i >= vals.length - j ? v + 2 : v)),
  pur: pur.map((p, i) => (i >= vals.length - j ? p + 2 : p)),
});

// ---------- case boxes (top right) ----------
type BoxVal = [number, number] | null;
const Boxes: React.FC<{ t?: number; n?: number; vals?: BoxVal[]; out?: number }> = ({ t = -20, n = 3, vals = [], out }) => {
  const f = useCurrentFrame();
  return (
    <H t={t} out={out}>
      {range(n).map((i) => {
        const v = vals[i];
        const has = v ? f >= v[1] : false;
        return (
          <div key={i} style={{ position: 'absolute', left: 1270 + i * 206, top: 112, width: 196, height: 134, boxSizing: 'border-box', borderRadius: 22, border: `4px ${has ? 'solid' : 'dashed'} ${has ? GRN : C.muted}`, background: C.card, textAlign: 'center' }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 6, whiteSpace: 'nowrap' }}>{2 + 2 * i} numbers</div>
            {v && <div style={{ ...fadeUp(f, v[1], 10), marginTop: 4 }}><CP size={48}>{v[0]}</CP></div>}
          </div>
        );
      })}
    </H>
  );
};

// ---------- tables ----------
const COLX = [110, 410, 730, 1100];
const THead: React.FC<{ out?: number }> = ({ out }) => (
  <H t={-20} out={out}>
    {['two smallest', 'other two add to', 'third number', 'sums'].map((s, i) => (
      <div key={i} style={{ position: 'absolute', left: COLX[i], top: 246, fontSize: 36, fontWeight: 800, color: C.muted }}>{s}</div>
    ))}
  </H>
);
const TRow: React.FC<{ k: number; t: number; a: string; b: string; c: string; n?: number; tn?: number; out?: number }> = ({ k, t, a, b, c, n, tn = t, out }) => {
  const y = 300 + k * 78;
  const cell = (x: number, s: string, color: string) => <div style={{ position: 'absolute', left: x, top: y, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{s}</div>;
  return (
    <>
      <H t={t} out={out}>
        {cell(COLX[0], a, PUR)}
        {cell(COLX[1], b, INK)}
        {cell(COLX[2], c, INK)}
      </H>
      {n !== undefined && (
        <H t={tn} out={out}>
          <div style={{ position: 'absolute', left: COLX[3], top: y + 2 }}><CP size={48}>{n}</CP></div>
        </H>
      )}
    </>
  );
};
/** Crossed-out side sum, right column. */
const Side: React.FC<{ y: number; t: number; tex: string; out?: number }> = ({ y, t, tex, out }) => (
  <>
    <TxH x={1320} y={y} tex={tex} t={t} out={out} size={52} color={RED} />
    <MkAt x={1250} y={y + 2} ok={false} t={t} out={out} size={50} />
  </>
);

// ---------- question card ----------
const QTEXT = 'In how many ways can 40 be written as a sum of different odd positive integers? The order of the terms does not matter, so 1 + 39 and 39 + 1 are the same.';
const QCard: React.FC<{ scene: Scene; marks?: boolean; choices?: boolean; variant?: boolean; shrink?: number }> = ({ scene, marks = true, choices = true, variant, shrink }) => {
  const f = useCurrentFrame();
  const at2 = (s: Scene, i: number, t: number) => (s.kind === 'pause' ? 0 : at(s, i, t));
  const m = (on: number, children: React.ReactNode) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  const sc = shrink === undefined ? 1 : 1 - 0.5 * ease(f, shrink, 16);
  const chipT = (i: number) => (i < 3 ? at2(scene, 2, 0.1 + i * 0.2) : at2(scene, 3, 0.1 + (i - 3) * 0.25));
  return (
    <>
      <div style={{ position: 'absolute', left: 140 - 30 * (1 - sc) * 2, top: 140 - 10 * (1 - sc) * 2, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 50px', fontSize: 50, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, -20, 10), transform: `scale(${sc})`, transformOrigin: '0 0' }}>
        {variant ? (
          <>How many ways can {m(at2(scene, 0, 0.5), 'different odd positive integers')} add up to 24? {m(at2(scene, 0, 0.8), "Order doesn't matter.")}</>
        ) : (
          <>
            In how many ways can 40 be written as a sum of {m(at2(scene, 0, 0.5), 'different odd positive integers')}? {m(at2(scene, 1, 0.3), 'The order of the terms does not matter')}, so <span style={{ whiteSpace: 'nowrap' }}>1 + 39</span> and <span style={{ whiteSpace: 'nowrap' }}>39 + 1</span> are the same.
          </>
        )}
      </div>
      {choices && (
        <div style={{ position: 'absolute', left: 0, top: 460, width: 1920, display: 'flex', justifyContent: 'center', gap: 22 }}>
          {[27, 36, 44, 46, 56].map((v, i) => (
            <div key={i} style={{ ...fadeUp(f, chipT(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Towers states={[{ t: -20, vals: BASE }]} x0={705} />
    <TxH x={960} y={150} tex={T`\square + \square + \cdots + \square = 40`} t={-20} size={100} center />
    <Tag x={960} y={290} t={-20} center size={60} color={PUR}>all odd, all different</Tag>
    <Tag x={900} y={420} t={at(scene, 1, 0.2)} center size={140} color={RED}>44?</Tag>
    <MkAt x={1130} y={455} ok={false} t={at(scene, 1, 0.55)} size={90} />
    <Tag x={1250} y={470} t={at(scene, 1, 0.6)} size={64} color={RED}>wrong</Tag>
  </>
);
const Question: SceneComponent = ({ scene }) => <QCard scene={scene} />;
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} choices={false} marks={false} shrink={at(scene, 0, 0.5)} />
    {['any number of terms', 'all odd', 'no repeats'].map((s, i) => (
      <Pill key={i} x={110} y={400 + i * 110} t={at(scene, 1, 0.1 + i * 0.28)} color={PUR} size={52}>{s}</Pill>
    ))}
    <TxH x={1010} y={200} tex={T`1 + 3 + 5 + 31 = 40`} t={at(scene, 2, 0.1)} size={64} />
    <MkAt x={940} y={206} ok t={at(scene, 2, 0.25)} size={54} />
    <TxH x={1010} y={350} tex={T`${col(RED, '5')} + ${col(RED, '5')} + 7 + 23 = 40`} t={at(scene, 2, 0.45)} size={64} />
    <MkAt x={940} y={356} ok={false} t={at(scene, 2, 0.7)} size={54} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.55)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1745} y={1300} tick={TICK} />
    </div>
  </>
);

const Strip: React.FC<{ x: number; y: number; n: number; t: number; out?: number; extra?: string; merge?: boolean }> = ({ x, y, n, t, out, extra = PUR, merge }) => (
  <H t={t} out={out}>
    {range(n).map((j) => (
      <div key={j} style={{ position: 'absolute', left: x + j * 68, top: y, width: 64, height: 64, borderRadius: 10, background: (merge ? j === 2 || j === 3 : j === n - 1) ? extra : GRN2 }} />
    ))}
  </H>
);
const Sol1Size: SceneComponent = ({ scene }) => {
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const evens = [2, 4, 6, 8];
  const f = useCurrentFrame();
  return (
    <>
      <Strip x={110} y={270} n={3} t={at(scene, 0, 0.05)} out={o1} />
      <Strip x={110} y={350} n={5} t={at(scene, 0, 0.12)} out={o1} />
      <TxH x={110 + 3 * 68 + 20} y={268} tex={'3'} t={at(scene, 0, 0.05)} out={o1} size={52} />
      <TxH x={110 + 5 * 68 + 20} y={348} tex={'5'} t={at(scene, 0, 0.12)} out={o1} size={52} />
      <Strip x={110} y={470} n={8} t={at(scene, 0, 0.55)} out={o1} merge />
      <TxH x={800} y={452} tex={T`3 + 5 = 8`} t={at(scene, 0, 0.7)} out={o1} size={72} />
      <Tag x={800} y={550} t={at(scene, 0, 0.8)} out={o1} size={56} color={PUR}>odd + odd = even</Tag>
      <Strip x={110} y={270} n={3} t={at(scene, 1, 0.05)} out={o2} />
      <Strip x={110} y={350} n={5} t={at(scene, 1, 0.05)} out={o2} />
      <Strip x={110} y={430} n={7} t={at(scene, 1, 0.15)} out={o2} extra={RED} />
      <TxH x={800} y={330} tex={T`3 + 5 + 7 = 15`} t={at(scene, 1, 0.45)} out={o2} size={72} />
      <Tag x={800} y={450} t={at(scene, 1, 0.65)} out={o2} size={52} color={RED}>one is left over: odd count → odd total</Tag>
      <Tag x={110} y={230} t={at(scene, 2, 0)} size={48} color={C.muted}>how many numbers?</Tag>
      <H t={at(scene, 2, 0.05)}>
        {range(8).map((i) => {
          const n = i + 1;
          const lit = n % 2 === 0;
          const k = evens.indexOf(n);
          const lt = at(scene, 2, 0.5 + k * 0.12);
          const on = lit && f >= lt;
          const dead = n === 8 && f >= at(scene, 3, 0.3);
          return (
            <div key={i} style={{ position: 'absolute', left: 220 + i * 180, top: 310, width: 110, height: 110, borderRadius: 24, background: dead ? RED : on ? GRN : '#e3e6ee', color: on || dead ? '#fff' : '#b0b5c4', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          );
        })}
      </H>
      <TxH x={110} y={500} tex={T`1+3+5+7+9+11+13+15 = 64 > 40`} t={at(scene, 3, 0.1)} size={66} />
      <MkAt x={1650} y={510} ok={false} t={at(scene, 3, 0.3)} size={60} />
      <Tag x={110} y={620} t={at(scene, 3, 0.45)} size={56} color={RED}>more than 8: bigger still</Tag>
      <Boxes t={at(scene, 3, 0.65)} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const odds = range(10).map((i) => 2 * i + 1);
  return (
    <>
      <TxH x={110} y={290} tex={T`1+39 \quad 3+37 \quad 5+35 \quad \cdots \quad 19+21`} t={at(scene, 0, 0.1)} size={64} />
      <H t={at(scene, 1, 0.1)}>
        {odds.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 150, top: 440, width: 112, height: 90, borderRadius: 999, border: `6px solid ${PUR}`, color: PUR, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        ))}
      </H>
      <Tag x={110} y={375} t={at(scene, 1, 0.1)} size={44} color={C.muted}>the smaller number →</Tag>
      <CntRow x={110} y={580} t={at(scene, 1, 0.55)} items={[10, 'sums']} size={60} />
      <Note x={110} y={700} t={at(scene, 1, 0.75)} w={900} size={46}>21 + 19 is a repeat</Note>
      <Boxes vals={[[10, at(scene, 1, 0.9)], null, null]} />
    </>
  );
};

const Sol1Four: SceneComponent = ({ scene }) => {
  const pairs = [[5, 31], [7, 29], [9, 27], [11, 25], [13, 23], [15, 21], [17, 19]];
  const sq = T`\square`;
  return (
    <>
      <TxH x={110} y={260} tex={T`${col(PUR, sq)} < ${col(PUR, sq)} < ${sq} < ${sq}`} t={at(scene, 0, 0.45)} out={at(scene, 1, 0)} size={84} />
      <TxH x={110} y={260} tex={T`${col(PUR, '1')} + ${col(PUR, '3')} + ${sq} + ${sq} = 40`} t={at(scene, 1, 0.05)} size={84} />
      <TxH x={110} y={380} tex={T`40 - 4 = 36`} t={at(scene, 1, 0.5)} size={72} />
      <Tag x={700} y={390} t={at(scene, 1, 0.7)} size={46} color={C.muted}>the other two add to 36</Tag>
      {pairs.map(([a, b], i) => (
        <TxH key={i} x={100 + i * 250} y={500} tex={`${a} + ${b}`} t={at(scene, 2, 0.12 + i * 0.1)} size={50} />
      ))}
      <CntRow x={110} y={620} t={at(scene, 2, 0.85)} items={[7, 'sums']} size={56} />
      <TxH x={800} y={640} tex={T`19 + 17`} t={at(scene, 3, 0.2)} size={64} color={RED} />
      <MkAt x={1060} y={646} ok={false} t={at(scene, 3, 0.4)} size={56} />
      <Tag x={800} y={730} t={at(scene, 3, 0.55)} size={46} color={C.muted}>17 &lt; 19: already listed</Tag>
      <Boxes vals={[[10, -20], null, null]} />
    </>
  );
};

const BX2: BoxVal[] = [[10, -20], null, null];
const Sol1Rows: SceneComponent = ({ scene }) => (
  <>
    <THead />
    <TRow k={0} t={-20} a="1, 3" b="36" c="5–17" n={7} />
    <TRow k={1} t={at(scene, 0, 0.08)} a="1, 5" b="34" c="7–15" n={5} tn={at(scene, 1, 0.1)} />
    <Side y={304 + 78} t={at(scene, 0, 0.4)} out={at(scene, 1, 0)} tex={T`17 + 17`} />
    <TRow k={2} t={at(scene, 1, 0.3)} a="1, 7" b="32" c="9–15" n={4} tn={at(scene, 1, 0.42)} />
    <TRow k={3} t={at(scene, 1, 0.52)} a="1, 9" b="30" c="11, 13" n={2} tn={at(scene, 1, 0.62)} />
    <TRow k={4} t={at(scene, 1, 0.72)} a="1, 11" b="28" c="13" n={1} tn={at(scene, 1, 0.82)} />
    <Side y={304 + 78 * 2} t={at(scene, 1, 0.36)} tex={T`17 + 15`} />
    <Side y={304 + 78 * 3} t={at(scene, 1, 0.58)} tex={T`15 + 15`} />
    <Side y={304 + 78 * 4} t={at(scene, 1, 0.78)} tex={T`15 + 13`} />
    <CntRow x={110} y={720} t={at(scene, 2, 0.3)} items={[7, '+', 5, '+', 4, '+', 2, '+', 1, '=', 19]} size={52} />
    <Note x={1250} y={700} t={at(scene, 2, 0.6)} size={42}>1, 13 leaves 26: 15 + 11, already listed</Note>
    <Boxes vals={BX2} />
  </>
);

const Sol1Rest: SceneComponent = ({ scene }) => {
  const o3 = at(scene, 3, 0);
  return (
    <>
      <THead out={o3} />
      <TRow k={0} out={o3} t={at(scene, 0, 0.1)} a="3, 5" b="32" c="7–15" n={5} tn={at(scene, 0, 0.2)} />
      <TRow k={1} out={o3} t={at(scene, 0, 0.3)} a="3, 7" b="30" c="9–13" n={3} tn={at(scene, 0, 0.4)} />
      <TRow k={2} out={o3} t={at(scene, 0, 0.5)} a="3, 9" b="28" c="11, 13" n={2} tn={at(scene, 0, 0.6)} />
      <CntRow x={1250} y={290} t={at(scene, 0, 0.8)} out={o3} items={[5, '+', 3, '+', 2, '=', 10]} size={48} />
      <Note x={1250} y={365} t={at(scene, 0, 0.88)} out={o3} size={42}>3, 11 leaves 26: 13 + 13 repeats</Note>
      <TRow k={3} out={o3} t={at(scene, 1, 0.1)} a="5, 7" b="28" c="9–13" n={3} tn={at(scene, 1, 0.2)} />
      <TRow k={4} out={o3} t={at(scene, 1, 0.35)} a="5, 9" b="26" c="11" n={1} tn={at(scene, 1, 0.45)} />
      <CntRow x={1250} y={470} t={at(scene, 1, 0.6)} out={o3} items={[3, '+', 1, '=', 4]} size={48} />
      <Note x={1250} y={545} t={at(scene, 1, 0.7)} out={o3} size={42}>5, 11 leaves 24: 13 + 11 repeats 11</Note>
      <TRow k={5} out={o3} t={at(scene, 2, 0.1)} a="7, 9" b="24" c="11" n={1} tn={at(scene, 2, 0.4)} />
      <TxH x={1250} y={650} tex={T`7 + 9 + 11 + 13 = 40`} t={at(scene, 2, 0.45)} out={o3} size={52} />
      <Note x={1250} y={730} t={at(scene, 2, 0.7)} out={o3} size={42}>7, 11 leaves 22: 13 + 9, already listed</Note>
      <TxH x={110} y={290} tex={T`9 + 11 + 13 + 15 = 48 > 40`} t={at(scene, 3, 0.1)} size={72} />
      <MkAt x={1190} y={298} ok={false} t={at(scene, 3, 0.3)} size={64} />
      <CntRow x={110} y={470} t={at(scene, 3, 0.55)} items={[19, '+', 10, '+', 4, '+', 1, '=', 34]} size={72} />
      <Boxes vals={[[10, -20], [34, at(scene, 3, 0.85)], null]} />
    </>
  );
};

const Sol1Six: SceneComponent = ({ scene }) => {
  const o3 = at(scene, 3, 0);
  const six = [1, 3, 5, 7, 9, 11];
  const st: TS[] = [
    { t: -20, vals: six },
    { t: at(scene, 1, 0.1), vals: [1, 3, 5, 7, 9, 15], pur: [0, 0, 0, 0, 0, 4] },
    { t: at(scene, 1, 0.45), vals: six },
    { t: at(scene, 1, 0.6), vals: [1, 3, 5, 7, 11, 13], pur: [0, 0, 0, 0, 2, 2] },
  ];
  return (
    <>
      <Towers states={st} out={o3} />
      <TxH x={1080} y={250} tex={T`1+3+5+7+9+11 = 36`} t={at(scene, 0, 0.3)} out={o3} size={50} />
      <Tag x={1080} y={330} t={at(scene, 0, 0.7)} out={o3} size={56} color={PUR}>+4</Tag>
      <TxH x={1080} y={420} tex={T`1+3+5+7+9+15`} t={at(scene, 1, 0.2)} out={o3} size={50} />
      <TxH x={1080} y={510} tex={T`1+3+5+7+11+13`} t={at(scene, 1, 0.75)} out={o3} size={50} />
      <TxH x={1080} y={600} tex={T`7 + 4 = 11`} t={at(scene, 2, 0.1)} out={o3} size={52} color={RED} />
      <Tag x={1380} y={606} t={at(scene, 2, 0.2)} out={o3} size={42} color={RED}>11 repeats</Tag>
      <TxH x={1080} y={680} tex={T`9 + 4 = 13`} t={at(scene, 2, 0.35)} out={o3} size={52} color={C.muted} />
      <Tag x={1380} y={686} t={at(scene, 2, 0.45)} out={o3} size={48} color={C.muted}>already listed</Tag>
      <CntRow x={1080} y={760} t={at(scene, 2, 0.8)} out={o3} items={[2, 'sums']} size={52} />
      <CntRow x={960} y={330} t={at(scene, 3, 0.1)} items={[10, '+', 34, '+', 2]} size={96} center />
      <CntRow x={960} y={470} t={at(scene, 3, 0.62)} items={['=', 46]} size={110} center />
      <H t={at(scene, 3, 0.85)}>
        <div style={{ position: 'absolute', left: 865, top: 640, background: GRN, color: '#fff', borderRadius: 18, padding: '12px 36px', fontSize: 60, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
          <span style={{ opacity: 0.8, fontSize: 40, marginRight: 14 }}>D</span>46
        </div>
      </H>
      <Chime at={at(scene, 3, 0.97)} />
      <Boxes vals={[[10, -20], [34, -20], [2, at(scene, 2, 0.8)]]} />
    </>
  );
};

// ---------- solution 2 ----------
const Bracket: React.FC<{ j: number; t: number; out: number }> = ({ j, t, out }) => {
  const x1 = 240 + 140 * (4 - j);
  const x2 = 240 + 140 * 3 + 90;
  return (
    <>
      <Sv>
        <G t={t} out={out}>
          <path d={`M${x1} 520 L${x1} 500 L${x2} 500 L${x2} 520`} stroke={PUR} strokeWidth={6} fill="none" strokeLinecap="round" />
        </G>
      </Sv>
      <Tag x={(x1 + x2) / 2} y={430} t={t} out={out} center size={52} color={PUR}>{j === 4 ? 'all 4' : `top ${j}`}</Tag>
    </>
  );
};
const Sol2Push: SceneComponent = ({ scene }) => {
  // L2: one push of the top 1, 2, 3, 4 towers in turn
  const win = (j: number) => [at(scene, 2, 0.05 + 0.23 * (j - 1)), at(scene, 2, 0.22 + 0.23 * (j - 1))];
  const demo: TS[] = [{ t: -20, vals: BASE, pur: [0, 0, 0, 0] }];
  [1, 2, 3, 4].forEach((j) => {
    const [a, b] = win(j);
    const p = pushTop(BASE, [0, 0, 0, 0], j);
    demo.push({ t: a, vals: p.vals, pur: p.pur }, { t: b, vals: BASE, pur: [0, 0, 0, 0] });
  });
  // L4: seven whole pushes: top 3 twice, top 2 once, top 1 four times
  const seq = [3, 3, 2, 1, 1, 1, 1];
  let cur = { vals: BASE, pur: [0, 0, 0, 0] };
  const climb: TS[] = [];
  seq.forEach((j, i) => {
    cur = pushTop(cur.vals, cur.pur, j);
    climb.push({ t: at(scene, 4, 0.04 + i * 0.065), vals: cur.vals, pur: cur.pur });
  });
  const f = useCurrentFrame();
  const states: TS[] = [...demo.filter((s) => s.t < at(scene, 4, 0)), ...climb];
  const o5 = at(scene, 5, 0);
  const cards = ['top 1: 1 step', 'top 2: 2 steps', 'top 3: 3 steps', 'all 4: 4 steps'];
  void f;
  return (
    <>
      <Towers states={states} />
      {[1, 2, 3, 4].map((j) => (
        <Bracket key={j} j={j} t={win(j)[0]} out={win(j)[1]} />
      ))}
      <TxH x={900} y={250} tex={T`1 + 3 + 5 + 7 = 16`} t={at(scene, 0, 0.5)} out={at(scene, 3, 0)} size={68} />
      <TxH x={900} y={360} tex={T`40 - 16 = 24`} t={at(scene, 1, 0.1)} out={at(scene, 2, 0)} size={68} />
      <TxH x={900} y={470} tex={T`24 \div 2 = 12`} t={at(scene, 1, 0.4)} out={at(scene, 2, 0)} size={68} />
      <CntRow x={900} y={590} t={at(scene, 1, 0.75)} out={at(scene, 2, 0)} items={[12, 'steps of 2']} size={56} />
      {cards.map((s, i) => (
        <Card key={i} x={900 + (i % 2) * 500} y={250 + Math.floor(i / 2) * 120} w={470} t={at(scene, 3, 0.1 + i * 0.12)} out={at(scene, 4, 0)} size={44} border={PUR}>{s}</Card>
      ))}
      <Tag x={900} y={530} t={at(scene, 3, 0.7)} out={at(scene, 4, 0)} size={56} color={PUR}>gaps stay or grow</Tag>
      {[
        ['2 → 6', '+4', '2 pushes of the top 3', 0.4],
        ['2 → 4', '+2', '1 push of the top 2', 0.5],
        ['2 → 10', '+8', '4 pushes of the top 1', 0.6],
      ].map(([g, d, s, tt], i) => (
        <Tag key={i} x={880} y={240 + i * 80} t={at(scene, 4, tt as number)} out={o5} size={48}>
          gap {g} <span style={{ color: PUR }}>({d})</span>: {s}
        </Tag>
      ))}
      <Tag x={880} y={480} t={at(scene, 4, 0.7)} out={o5} size={48}>smallest stays 1: 0 pushes of all 4</Tag>
      <CntRow x={900} y={200} t={at(scene, 5, 0.1)} items={[12, '=', 3, '+', 3, '+', 2]} size={50} />
      <CntRow x={900} y={290} t={at(scene, 5, 0.14)} items={['+', 1, '+', 1, '+', 1, '+', 1]} size={50} />
      <TxH x={1250} y={380} tex={T`\Updownarrow`} t={at(scene, 5, 0.4)} size={90} center />
      <TxH x={900} y={500} tex={T`1 + 7 + 11 + 21 = 40`} t={at(scene, 5, 0.55)} size={68} />
      <Pill x={900} y={640} t={at(scene, 5, 0.8)} color={PUR} size={56}>one sum ↔ one way</Pill>
    </>
  );
};

const GCell: React.FC<{ x: number; y: number; t: number; out?: number; children: React.ReactNode; pill?: boolean }> = ({ x, y, t, out, children, pill }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{pill ? <CP size={52}>{children}</CP> : children}</div>
  </H>
);
const GRow: React.FC<{ y: number; label: string; vals: number[]; t: (i: number) => number; out?: number; pill?: boolean }> = ({ y, label, vals, t, out, pill }) => (
  <>
    <Tag x={110} y={y + 6} t={t(0)} out={out} size={44} color={C.muted}>{label}</Tag>
    {vals.map((v, i) => (
      <GCell key={i} x={420 + i * 190} y={y} t={t(i)} out={out} pill={pill}>{v}</GCell>
    ))}
  </>
);
const Sol2Count: SceneComponent = ({ scene }) => {
  const o1 = at(scene, 1, 0);
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const o5 = at(scene, 5, 0);
  const blk = (L: number, head: string, ths: number[], left: number[], ways: number[], sum: (number | string)[], out: number, waysT = (i: number) => at(scene, L, 0.55 + i * 0.07), sumT = at(scene, L, 0.8)) => (
    <>
      <Tag x={110} y={225} t={at(scene, L, 0.05)} out={out} size={52} color={PUR}>{head}</Tag>
      <GRow y={310} label="3s used" vals={ths} t={(i) => at(scene, L, 0.1 + i * 0.07)} out={out} />
      <GRow y={400} label="left" vals={left} t={(i) => at(scene, L, 0.18 + i * 0.07)} out={out} />
      <GRow y={490} label="ways" vals={ways} t={waysT} out={out} pill />
      <CntRow x={110} y={590} t={sumT} out={out} items={sum} size={52} />
    </>
  );
  return (
    <>
      <Sv>
        {[1, 2, 3, 4].map((n) => (
          <g key={n}>
            <circle cx={1400 + n * 100} cy={170} r={42} fill={[GRN, PUR, '#f59e0b', '#2d9cdb'][n - 1]} />
            <text x={1400 + n * 100} y={187} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">{n}</text>
          </g>
        ))}
      </Sv>
      <GRow y={290} label="2s used" vals={range(7)} t={(i) => at(scene, 0, 0.15 + i * 0.07)} out={o1} />
      <GRow y={390} label="1s used" vals={[12, 10, 8, 6, 4, 2, 0]} t={(i) => at(scene, 0, 0.25 + i * 0.07)} out={o1} />
      <CntRow x={110} y={510} t={at(scene, 0, 0.9)} out={o1} items={[7, 'ways']} size={56} />
      {blk(1, 'no 4s: make 12', [0, 1, 2, 3, 4], [12, 9, 6, 3, 0], [7, 5, 4, 2, 1], [7, '+', 5, '+', 4, '+', 2, '+', 1, '=', 19], o3, (i) => at(scene, 2, 0.08 + i * 0.08), at(scene, 2, 0.75))}
      <Note x={110} y={690} t={at(scene, 2, 0.2)} out={o3} w={1100} size={48}>left 9: zero to four 2s → 5 ways</Note>
      {blk(3, 'one 4: left 8', [0, 1, 2], [8, 5, 2], [5, 3, 2], [5, '+', 3, '+', 2, '=', 10], o4)}
      {blk(4, 'two 4s: left 4', [0, 1], [4, 1], [3, 1], [3, '+', 1, '=', 4], o5)}
      <CntRow x={110} y={690} t={at(scene, 4, 0.75)} out={o5} items={['three 4s: left 0 →', 1, 'way']} size={52} />
      <CntRow x={960} y={300} t={at(scene, 5, 0.1)} out={at(scene, 6, 0)} items={[19, '+', 10, '+', 4, '+', 1, '=', 34]} size={76} center />
      <CntRow x={960} y={480} t={at(scene, 5, 0.6)} out={at(scene, 6, 0)} items={[10, '+', 34, '+', 2, '=', 46]} size={92} center />
      <Chime at={at(scene, 5, 0.97)} />
      <Card x={160} y={330} w={780} t={at(scene, 6, 0.1)} border={PUR} size={52} center>big total<br /><span style={{ color: PUR }}>→ pushes</span></Card>
      <Card x={980} y={330} w={780} t={at(scene, 6, 0.5)} border={GRN} size={52} center>small total<br /><span style={{ color: GRN }}>→ list</span></Card>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ t: number; out?: number; label: string; v: string }> = ({ t, out, label, v }) => (
  <Pill x={110} y={150} t={t} out={out} color={RED} size={54}>
    Choice {label}: {v}
  </Pill>
);
const Dash: React.FC<{ x: number; y: number; w: number; t: number; out: number; tex: string; size?: number }> = ({ x, y, w, t, out, tex, size = 56 }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 20, padding: '8px 24px', background: C.card, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const o = [at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0)];
  return (
    <>
      <TrapHead t={0} out={o[0]} label="C" v="44" />
      <TxH x={110} y={270} tex={T`46 - 2 = 44`} t={at(scene, 0, 0.3)} out={o[0]} size={80} />
      <Dash x={110} y={420} w={800} t={at(scene, 0, 0.55)} out={o[0]} tex={T`1+3+5+7+9+15`} />
      <Dash x={110} y={530} w={800} t={at(scene, 0, 0.7)} out={o[0]} tex={T`1+3+5+7+11+13`} />
      <CntRow x={980} y={470} t={at(scene, 0, 0.8)} out={o[0]} items={[2, 'sums left out']} size={52} />

      <TrapHead t={at(scene, 1, 0)} out={o[1]} label="B" v="36" />
      <TxH x={110} y={270} tex={T`46 - 10 = 36`} t={at(scene, 1, 0.3)} out={o[1]} size={80} />
      <Dash x={110} y={420} w={1250} t={at(scene, 1, 0.55)} out={o[1]} tex={T`1+39 \;\; 3+37 \;\; \cdots \;\; 19+21`} />
      <CntRow x={110} y={550} t={at(scene, 1, 0.75)} out={o[1]} items={[10, 'sums left out']} size={52} />

      <TrapHead t={at(scene, 2, 0)} out={o[2]} label="E" v="56" />
      <TxH x={110} y={270} tex={T`46 + 10 = 56`} t={at(scene, 2, 0.3)} out={o[2]} size={80} />
      <Card x={110} y={420} w={330} t={at(scene, 2, 0.5)} out={o[2]} border={PUR} size={56} center><Tex tex={T`1 + 39`} size={56} /></Card>
      <Card x={520} y={420} w={330} t={at(scene, 2, 0.65)} out={o[2]} border={PUR} size={56} center><Tex tex={T`39 + 1`} size={56} /></Card>
      <Tag x={930} y={440} t={at(scene, 2, 0.8)} out={o[2]} size={52} color={RED}>same sum, counted twice</Tag>

      <TrapHead t={at(scene, 3, 0)} label="A" v="27" />
      <TxH x={110} y={270} tex={T`46 - 19 = 27`} t={at(scene, 3, 0.3)} size={80} />
      {['1, 3', '1, 5', '1, 7', '1, 9', '1, 11'].map((s, i) => (
        <H key={i} t={at(scene, 3, 0.45 + i * 0.07)}>
          <div style={{ position: 'absolute', left: 110 + i * 230, top: 420, width: 200, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 20, textAlign: 'center', fontSize: 52, fontWeight: 900, padding: '8px 0', background: C.card }}>{s}</div>
          <div style={{ position: 'absolute', left: 110 + i * 230 + 70, top: 520 }}><CP size={48}>{[7, 5, 4, 2, 1][i]}</CP></div>
        </H>
      ))}
      <CntRow x={110} y={640} t={at(scene, 3, 0.85)} items={[7, '+', 5, '+', 4, '+', 2, '+', 1, '=', 19]} size={52} />
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} choices={false} variant />
    <Towers states={[{ t: -20, vals: BASE }]} x0={705} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} choices={false} variant />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.6)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1600} y={1160} tick={TICK} />
    </div>
  </>
);
const VariantA: SceneComponent = ({ scene }) => {
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const pairs = [[1, 23], [3, 21], [5, 19], [7, 17], [9, 15], [11, 13]];
  const VX = [110, 410, 780, 1380];
  const vrow = (k: number, t: number, tn: number, a: string, b: string, c: string, n: number, out?: number) => {
    const y = 330 + k * 100;
    const cell = (x: number, s: string, color: string) => <div style={{ position: 'absolute', left: x, top: y, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{s}</div>;
    return (
      <>
        <H t={t} out={out}>
          {cell(VX[0], a, PUR)}
          {cell(VX[1], b, INK)}
          {cell(VX[2], c, INK)}
        </H>
        <H t={tn} out={out}>
          <div style={{ position: 'absolute', left: VX[3], top: y + 2 }}><CP size={48}>{n}</CP></div>
        </H>
      </>
    );
  };
  return (
    <>
      <TxH x={110} y={260} tex={T`1+3+5+7+9+11 = 36 > 24`} t={at(scene, 0, 0.2)} out={o2} size={68} />
      <MkAt x={1320} y={266} ok={false} t={at(scene, 0, 0.45)} out={o2} size={58} />
      <Boxes n={2} vals={[[6, at(scene, 1, 0.9)], [5, at(scene, 3, 0.9)], null]} />
      {pairs.map(([a, b], i) => (
        <TxH key={i} x={110 + i * 290} y={430} tex={`${a} + ${b}`} t={at(scene, 1, 0.1 + i * 0.1)} out={o2} size={60} />
      ))}
      <CntRow x={110} y={560} t={at(scene, 1, 0.75)} out={o2} items={[6, 'sums']} size={56} />
      <H t={at(scene, 2, 0.05)} out={o3}>
        {['two smallest', 'other two add to', 'pairs', 'sums'].map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: VX[i], top: 270, fontSize: 36, fontWeight: 800, color: C.muted }}>{s}</div>
        ))}
      </H>
      {vrow(0, at(scene, 2, 0.1), at(scene, 2, 0.45), '1, 3', '20', '5+15, 7+13, 9+11', 3, o3)}
      {vrow(1, at(scene, 2, 0.5), at(scene, 2, 0.6), '1, 5', '18', '7+11', 1, o3)}
      <Note x={110} y={600} t={at(scene, 2, 0.8)} out={o3} w={1300} size={46}>1, 7 leaves 16: 9 + 7 repeats 7</Note>
      <H t={at(scene, 3, 0.05)} out={o4}>
        {['two smallest', 'other two add to', 'pairs', 'sums'].map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: VX[i], top: 270, fontSize: 36, fontWeight: 800, color: C.muted }}>{s}</div>
        ))}
      </H>
      {vrow(0, at(scene, 3, 0.05), at(scene, 3, 0.2), '3, 5', '16', '7+9', 1, o4)}
      <TxH x={110} y={470} tex={T`5+7+9+11 = 32 > 24`} t={at(scene, 3, 0.35)} out={o4} size={56} />
      <CntRow x={110} y={600} t={at(scene, 3, 0.65)} out={o4} items={[3, '+', 1, '+', 1, '=', 5]} size={56} />
      <CntRow x={960} y={400} t={at(scene, 4, 0.1)} out={99999} items={[6, '+', 5, '=', 11]} size={110} center />
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const o = at(scene, 1, 0);
  return (
    <>
      {[2, 4, 6].map((n, i) => (
        <Card key={n} x={110 + i * 560} y={250} w={500} t={at(scene, 0, 0.1 + i * 0.12)} out={o} border={GRN} size={56} center>{n} numbers</Card>
      ))}
      <Tag x={960} y={420} t={at(scene, 0, 0.6)} out={o} center size={64} color={PUR}>list each size</Tag>
      <Tag x={960} y={200} t={at(scene, 1, 0.1)} center size={60} color={PUR}>or push up in twos</Tag>
      <Towers states={[{ t: at(scene, 1, 0), vals: BASE }, { t: at(scene, 1, 0.5), vals: [1, 3, 7, 9], pur: [0, 0, 2, 2] }]} x0={705} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-size': Sol1Size,
  'sol1-two': Sol1Two,
  'sol1-four': Sol1Four,
  'sol1-rows': Sol1Rows,
  'sol1-rest': Sol1Rest,
  'sol1-six': Sol1Six,
  'sol2-push': Sol2Push,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: VariantQ,
  try2: Pause2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): towers 1, 7, 11, 21 to scale (one colour: the push idea stays out). No 46, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find', <span key="a">Them <span style={{ color: RED }}>All</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={538} height={470} style={{ display: 'block' }}>
        <TowerG vals={[1, 7, 11, 21]} x0={0} y0={470} unit={17} bw={112} step={142} fs={90} />
      </svg>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1 }}>= 40</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
