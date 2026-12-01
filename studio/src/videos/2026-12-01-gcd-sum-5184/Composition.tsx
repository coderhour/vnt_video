import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-gcd-sum-5184';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const P2 = C.primary; // twos
const P3 = C.violet; // threes
const P5 = C.amber; // fives
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;

// ---------- Figure A: the 7 x 5 GCD grid ----------
const RL = [1, 2, 4, 8, 4, 2, 1]; // twos parts (rows)
const CL = [1, 3, 9, 3, 1]; // threes parts (columns)
const RS = [17, 34, 68, 136, 68, 34, 17]; // row sums
const GX = 260;
const GY = 220;
const CW = 120;
const CH = 80;
const cx = (j: number) => GX + j * CW;
const cy = (i: number) => GY + i * CH;


// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 56, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; label: React.ReactNode; size?: number; ring?: string; bg?: string; color?: string; o?: number; start?: number; s?: number }> = ({
  x, y, label, size = 52, ring = C.line, bg = C.card, color = C.ink, o = 1, start = 0, s = 1,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (0.8 + 0.2 * p)})`, opacity: o * p, background: bg, border: `5px solid ${ring}`, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label}
    </div>
  );
};

const Check: React.FC<{ size?: number; color?: string }> = ({ size = 54, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.red} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; o?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, o = 1, ring, children, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Pad: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 26, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>{children}</div>
);


// ---------- more helpers ----------
/** Renders its children only between frames [from, to); fades out over the last 10 frames. */
const Show: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = 1e9, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = to >= 1e9 ? 1 : Math.min(1, (to - f) / 10);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// round token with a number (a prime factor)
const Tok: React.FC<{ x: number; y: number; n: number; color: string; start?: number; d?: number; o?: number; ring?: string }> = ({ x, y, n, color, start = 0, d = 78, o = 1, ring }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * p, transform: `scale(${0.6 + 0.4 * p})`, boxShadow: ring ? `0 0 0 8px ${ring}` : '0 3px 8px rgba(30,40,80,0.15)' }}>
      {n}
    </div>
  );
};

const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ background: `linear-gradient(${soft(color, '66')}, ${soft(color, '66')})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 8px' }}>{children}</span>
  );
};

const CHOICES = ['39', '223', '374', '748', '1296'];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, lit, size = 60, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.5 ? C.violet : C.line}`, borderRadius: 22, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 14, opacity: 0.4 + 0.6 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{tx}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The bank question card; `hl` = frames at which each phrase is highlighted. */
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; hl?: number[] }> = ({ x, y, w, size = 54, start = 0, hl = [1e9, 1e9, 1e9, 1e9, 1e9] }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For each <Hl on={hl[0]}>ordered pair <Tex tex={T`(a, b)`} size={size} /></Hl> of positive integers with{' '}
      <Hl on={hl[1]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`ab = 5184`} size={size} /></span></Hl>, take <Hl on={hl[2]} color={C.violet}><Tex tex={T`\gcd(a, b)`} size={size} /></Hl>. What is the{' '}
      <Hl on={hl[2] + 10} color={C.violet}>sum</Hl> of all these GCDs?{' '}
      <Hl on={hl[3]} color={C.primary}>(Note <Tex tex={T`5184 = 2^6 \cdot 3^4`} size={size} />.)</Hl>
    </div>
  </Card>
);

// ---------- the grid ----------
type CellSt = { start: number | null; bg?: string; ring?: string; ringW?: number; s?: number; o?: number };
const GridFig: React.FC<{ cell: (i: number, j: number) => CellSt; lab?: number; labO?: number; rowRing?: number[]; colRing?: number[] }> = ({ cell, lab = 0, labO = 1, rowRing = [], colRing = [] }) => {
  const f = useCurrentFrame();
  const lp = ease(f, lab, 14);
  return (
    <>
      {range(7).flatMap((i) =>
        range(5).map((j) => {
          const st = cell(i, j);
          const p = st.start === null ? 0 : ease(f, st.start, 10);
          return (
            <div key={`${i}-${j}`} style={{ position: 'absolute', left: cx(j) + 3, top: cy(i) + 3, width: CW - 6, height: CH - 6, boxSizing: 'border-box', borderRadius: 14, background: st.bg ?? (p > 0 ? C.card : 'rgba(255,255,255,0.5)'), border: `${st.ringW ?? 3}px solid ${st.ring ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: (st.o ?? 1) * lp, transform: `scale(${st.s ?? 1})`, zIndex: st.s ? 2 : 0 }}>
              {p > 0 ? <span style={{ opacity: p }}>{RL[i] * CL[j]}</span> : null}
            </div>
          );
        }),
      )}
      {RL.map((v, i) => (
        <div key={`r${i}`} style={{ position: 'absolute', left: 130, top: cy(i) + 5, width: 120, height: CH - 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: P2, opacity: lp * labO, transform: `scale(${rowRing.includes(i) ? 1.25 : 1})` }}>
          {v}
        </div>
      ))}
      {CL.map((v, j) => (
        <div key={`c${j}`} style={{ position: 'absolute', left: cx(j), top: GY - 78, width: CW, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: P3, opacity: lp * labO, transform: `scale(${colRing.includes(j) ? 1.25 : 1})` }}>
          {v}
        </div>
      ))}
    </>
  );
};

const Btn: React.FC<{ x: number; y: number; label: string; color: string; start: number; lit?: number; dim?: number }> = ({ x, y, label, color, start, lit = 1e9, dim = 1e9 }) => {
  const f = useCurrentFrame();
  const L = ease(f, lit, 12);
  const D = ease(f, dim, 12);
  return (
    <Abs x={x} y={y} start={start} o={1 - 0.65 * D}>
      <div style={{ width: 390, textAlign: 'center', background: L > 0.5 ? color : C.card, color: L > 0.5 ? '#fff' : color, border: `7px solid ${color}`, borderRadius: 32, padding: '16px 10px', fontSize: 52, fontWeight: 900, transform: `scale(${1 + 0.08 * L})` }}>
        {label}
        {L > 0.5 ? ' ✓' : ''}
      </div>
    </Abs>
  );
};

// =====================================================================
// intro
// =====================================================================
const PAIRS: [number, number][] = [[1, 5184], [2, 2592], [48, 108], [64, 81], [72, 72], [81, 64], [4, 1296], [5184, 1]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const n = Math.round(35 * ease(f, 8, at(scene, 0, 0.95) - 8));
  const fo = 1 - ease(f, l2 + 4, 14);
  return (
    <>
      <QCard x={160} y={150} w={1600} start={l2 + 8} hl={[1e9, 1e9, 1e9, 1e9]} />
      <Abs x={960} y={100} w={900} align="center" start={0} o={fo} style={{ fontSize: 120, fontWeight: 900, color: C.violet }}>
        <Tex tex={T`ab = 5184`} size={120} color={C.violet} />
      </Abs>
      <Abs x={1560} y={125} start={8} o={fo} style={{ fontSize: 80, fontWeight: 900, color: C.green }}>
        ×{n}
      </Abs>
      {PAIRS.map(([a, b], k) => {
        const row = Math.floor(k / 4);
        const colI = k % 4;
        const s = 4 + k * 12;
        const x = 150 + colI * 420 + (row ? 40 : 0);
        const y = 300 + row * 190;
        const p = ease(f, s, 16);
        return (
          <div key={k} style={{ position: 'absolute', left: x + (1 - p) * 500, top: y, width: 380, textAlign: 'center', background: C.card, border: `5px solid ${C.line}`, borderRadius: 24, padding: '10px 0 12px', opacity: p * fo, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <div style={{ fontSize: 56, fontWeight: 900 }}>
              ({a}, {b})
            </div>
            <div style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>gcd = ?</div>
          </div>
        );
      })}
      <Btn x={440} y={690} label="UNDER 500" color={C.violet} start={l2 + 4} />
      <Btn x={1060} y={690} label="OVER 500" color={C.green} start={l2 + 12} />
      <Abs x={910} y={690} w={100} start={l2 + 8} style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>
        ?
      </Abs>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={150} w={1600} start={at(scene, 0, 0.3)} hl={[at(scene, 1, 0.6), at(scene, 2, 0.5), at(scene, 3, 0.45), at(scene, 4, 0.2)]} />
    <ChoiceRow x={300} y={600} size={64} lit={(i) => (i < 3 ? at(scene, 5, 0.1 + i * 0.3) : at(scene, 6, 0.05 + (i - 3) * 0.4))} />
  </>
);

// =====================================================================
// asked
// =====================================================================
const D12 = [1, 2, 3, 4, 6, 12];
const D18 = [1, 2, 3, 6, 9, 18];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const l2 = at(scene, 1, 0);
  const l3 = at(scene, 2, 0);
  const common = ease(f, l1 + 90, 12);
  const big = ease(f, l1 + 130, 12);
  const row = (ds: number[], y: number, other: number[], s: number, label: string) => (
    <>
      <Txt x={110} y={y - 34} size={56} weight={900} start={s}>{label}</Txt>
      {ds.map((d, k) => {
        const isC = other.includes(d);
        const isB = d === 6;
        return (
          <div key={k} style={{ position: 'absolute', left: 330 + k * 150, top: y - 40, minWidth: 110, textAlign: 'center', padding: '4px 20px', borderRadius: 999, background: isC && common > 0.5 ? soft(C.green, '33') : C.card, border: `5px solid ${isB && big > 0.5 ? C.green : isC && common > 0.5 ? C.green : C.line}`, fontSize: 56, fontWeight: 900, opacity: ease(f, s + 6 + k * 5, 8) * (isC && common > 0.5 ? 1 : 0.85), transform: `scale(${isB ? 1 + 0.18 * big : 1})` }}>
            {d}
          </div>
        );
      })}
    </>
  );
  const sw = ease(f, l2 + 20, 14);
  return (
    <>
      {row(D12, 175, D18, l1 + 4, '12:')}
      {row(D18, 280, D12, l1 + 40, '18:')}
      <TexA x={1280} y={175} tex={T`\gcd(12, 18) = 6`} size={64} color={C.green} start={l1 + 130} />
      <Card x={160} y={410} w={640} start={l2} style={{ textAlign: 'center' }}>
        <Tex tex={T`(64,\ 81)`} size={68} />
      </Card>
      <Txt x={960} y={425} w={140} align="center" size={90} weight={900} color={C.violet} start={l2 + 14} style={{ transform: `scale(${0.8 + 0.2 * sw})` }}>⇄</Txt>
      <Card x={1120} y={410} w={640} start={l2 + 26} style={{ textAlign: 'center' }}>
        <Tex tex={T`(81,\ 64)`} size={68} />
      </Card>
      <Txt x={960} y={578} w={800} align="center" size={52} weight={900} color={C.violet} start={l2 + 50}>2 different pairs</Txt>
      <Card x={300} y={680} w={1320} start={l3} ring={C.violet} style={{ textAlign: 'center', padding: '16px 36px' }}>
        <Pad gap={30} style={{ justifyContent: 'center' }}>
          <span style={{ fontSize: 46, fontWeight: 900 }}>Goal: add the GCD of every pair, without a long list</span>
        </Pad>
      </Card>
    </>
  );
};

// =====================================================================
// pause 1
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={140} w={1300} size={48} start={0} hl={[1e9, 1e9, 1e9, 1e9]} />
    <div style={{ position: 'absolute', left: 80, top: 540 }}>
      <ChoiceRow x={0} y={0} size={52} gap={16} lit={() => 0} />
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
  </>
);

// =====================================================================
// sol1-split
// =====================================================================
const Bin: React.FC<{ x: number; y: number; w: number; label: string; n: number; color: string; start: number; d?: number }> = ({ x, y, w, label, n, color, start, d = 66 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ opacity: p }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: d + 22, borderRadius: 24, border: `5px solid ${C.line}`, background: C.card }} />
      <div style={{ position: 'absolute', left: x - 70, top: y + 4, fontSize: 56, fontWeight: 900 }}>{label}</div>
      {range(n).map((k) => (
        <div key={k} style={{ position: 'absolute', left: x + 14 + k * (d + 8), top: y + 11, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {color === P2 ? 2 : 3}
        </div>
      ))}
    </div>
  );
};

const stepK = (f: number, s: number, dur: number, max: number) => Math.max(0, Math.min(max, Math.floor(((f - s) / dur) * (max + 1))));

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = l(4);
  const k2 = stepK(f, l(1, 0.12), l(1, 0.8) - l(1, 0.12), 6);
  const k3 = stepK(f, l(2, 0.12), l(2, 0.8) - l(2, 0.12), 4);
  const e = (v: number) => ease(f, v, 12);
  return (
    <>
      <Show to={A}>
        <TexA x={960} y={125} w={1000} align="center" tex={T`5184 = 2^6 \times 3^4`} size={72} start={l(0, 0.05)} />
        {range(6).map((k) => <Tok key={`t2${k}`} x={500 + k * 90} y={225} n={2} color={P2} start={l(0, 0.3) + k * 6} d={76} />)}
        {range(4).map((k) => <Tok key={`t3${k}`} x={1060 + k * 90} y={225} n={3} color={P3} start={l(0, 0.55) + k * 6} d={76} />)}
        <Bin x={350} y={345} w={580} label="a" n={k2} color={P2} start={l(1, 0.02)} />
        <Bin x={1090} y={345} w={580} label="b" n={6 - k2} color={P2} start={l(1, 0.02)} />
        <Txt x={960} y={440} w={1400} align="center" size={50} start={l(1, 0.7)}>
          a takes 0 to 6 twos: <span style={{ color: P2 }}>7 choices</span>
        </Txt>
        <Bin x={350} y={525} w={580} label="a" n={k3} color={P3} start={l(2, 0.02)} />
        <Bin x={1090} y={525} w={580} label="b" n={4 - k3} color={P3} start={l(2, 0.02)} />
        <Txt x={960} y={620} w={1400} align="center" size={50} start={l(2, 0.7)}>
          a takes 0 to 4 threes: <span style={{ color: P3 }}>5 choices</span>
        </Txt>
        <TexA x={960} y={715} w={1000} align="center" tex={T`${col(P2, '7')} \times ${col(P3, '5')} = 35 \text{ pairs}`} size={76} start={l(3, 0.15)} />
      </Show>
      <Show from={A}>
        <Txt x={170} y={135} size={56} weight={900} start={l(4, 0.1)}>a = 48</Txt>
        <Txt x={560} y={135} size={56} weight={900} start={l(4, 0.4)}>b = 108</Txt>
        <TexA x={1010} y={137} tex={T`48 \times 108 = 5184`} size={58} start={l(4, 0.7)} />
        {/* 48 */}
        <Txt x={120} y={315} size={56} weight={900} start={l(5, 0.05)}>48</Txt>
        {range(4).map((k) => <Tok key={`a2${k}`} x={290 + k * 92} y={300} n={2} color={P2} start={l(5, 0.1) + k * 6} o={e(l(6, 0.1)) > 0.5 && k >= 2 ? 0.25 : 1} ring={e(l(6, 0.1)) > 0.5 && k < 2 ? C.amber : undefined} />)}
        <Tok x={290 + 4 * 92 + 30} y={300} n={3} color={P3} start={l(5, 0.2) + 24} o={1} ring={e(l(6, 0.4)) > 0.5 ? C.amber : undefined} />
        <TexA x={1000} y={302} tex={T`= 2^4 \times 3`} size={60} start={l(5, 0.45)} />
        {/* 108 */}
        <Txt x={100} y={435} size={56} weight={900} start={l(5, 0.5)}>108</Txt>
        {range(2).map((k) => <Tok key={`b2${k}`} x={290 + k * 92} y={420} n={2} color={P2} start={l(5, 0.55) + k * 6} ring={e(l(6, 0.1)) > 0.5 ? C.amber : undefined} />)}
        {range(3).map((k) => <Tok key={`b3${k}`} x={290 + 4 * 92 + 30 + k * 92} y={420} n={3} color={P3} start={l(5, 0.6) + k * 6} o={e(l(6, 0.4)) > 0.5 && k >= 1 ? 0.25 : 1} ring={e(l(6, 0.4)) > 0.5 && k < 1 ? C.amber : undefined} />)}
        <TexA x={1000} y={422} tex={T`= 2^2 \times 3^3`} size={60} start={l(5, 0.85)} />
        <TexA x={290} y={550} tex={T`\gcd = ${col(P2, '2^2')} \times ${col(P3, '3')} = 12`} size={70} start={l(6, 0.55)} />
        <Card x={290} y={690} w={1340} start={l(7, 0.45)} ring={C.violet} style={{ padding: '14px 36px', textAlign: 'center' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>
            GCD = <span style={{ color: P2 }}>twos part</span> × <span style={{ color: P3 }}>threes part</span>
          </span>
        </Card>
      </Show>
    </>
  );
};

// =====================================================================
// sol1-parts
// =====================================================================
const TCOL = [190, 410, 630, 850];
const Sol1Parts: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const rowStart = (k: number) => (k === 0 ? l(0, 0.6) : k <= 3 ? l(1, 0.1 + (k - 1) * 0.3) : l(2, 0.05 + (k - 4) * 0.2));
  const heads = ["a's twos", "b's twos", 'smaller', 'twos part'];
  return (
    <>
      {heads.map((h, c) => (
        <Txt key={c} x={TCOL[c]} y={125} w={220} align="center" size={44} weight={800} color={c === 3 ? P2 : C.muted} start={2}>{h}</Txt>
      ))}
      {range(7).map((k) => {
        const m = Math.min(k, 6 - k);
        const y = 190 + k * 76;
        const s = rowStart(k);
        const vals = [k, 6 - k, m, 2 ** m];
        return vals.map((v, c) => (
          <Txt key={`${k}-${c}`} x={TCOL[c]} y={y} w={220} align="center" size={58} weight={900} color={c === 3 ? P2 : C.ink} start={s + c * 3}>{v}</Txt>
        ));
      })}
      <Show from={l(2, 0.72)}>
        <Txt x={1060} y={190} size={50} weight={800} color={P2} start={l(2, 0.72)}>the twos parts</Txt>
        {RL.map((v, i) => (
          <Abs key={i} x={1030 + i * 118} y={275} w={100} align="center" start={l(2, 0.74) + i * 5}>
            <div style={{ background: soft(P2, '22'), border: `5px solid ${P2}`, borderRadius: 22, fontSize: 60, fontWeight: 900, color: P2, padding: '6px 0' }}>{v}</div>
          </Abs>
        ))}
      </Show>
      <Show from={l(3)}>
        <Txt x={1060} y={420} size={50} weight={800} color={P3} start={l(3, 0.05)}>the threes parts</Txt>
        {range(5).map((j) => (
          <Txt key={j} x={1030 + j * 118} y={620} w={100} align="center" size={40} weight={700} color={C.muted} start={l(3, 0.15) + j * 8}>{j}</Txt>
        ))}
        {CL.map((v, j) => (
          <Abs key={j} x={1030 + j * 118} y={505} w={100} align="center" start={l(3, 0.15) + j * 8}>
            <div style={{ background: soft(P3, '22'), border: `5px solid ${P3}`, borderRadius: 22, fontSize: 60, fontWeight: 900, color: P3, padding: '6px 0' }}>{v}</div>
          </Abs>
        ))}
        <Txt x={1030} y={670} size={42} weight={700} color={C.muted} start={l(3, 0.3)}>a takes 0, 1, 2, 3, 4 threes</Txt>
      </Show>
    </>
  );
};

// =====================================================================
// sol1-grid
// =====================================================================
const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fillStart = (i: number, j: number) => l(1, 0.1 + (i * 5 + j) * 0.022);
  const e = (a: number, b: number) => f >= a && f < b;
  const sumStart = (i: number) => (i === 0 ? l(3, 0.8) : i === 1 ? l(4, 0.4) : i === 2 ? l(4, 0.62) : i === 3 ? l(4, 0.82) : i === 4 ? l(5, 0.15) : i === 5 ? l(5, 0.45) : l(5, 0.75));
  const cell = (i: number, j: number): CellSt => {
    const st: CellSt = { start: fillStart(i, j) };
    if (e(l(2), l(3))) {
      if (i === 4 && j === 1) return { ...st, bg: soft(C.amber, '55'), ring: C.amber, ringW: 7, s: 1.08 };
      if (i === 4) return { ...st, bg: soft(P2, '2a') };
      if (j === 1) return { ...st, bg: soft(P3, '2a') };
      return { ...st, o: 0.55 };
    }
    const cur = f >= l(3) && f < l(4) ? 0 : f >= l(4) && f < l(5) ? [1, 2, 3] : f >= l(5) && f < l(6) ? [4, 5, 6] : [];
    if (Array.isArray(cur) ? cur.includes(i) : cur === i) return { ...st, bg: soft(P2, '2a') };
    return st;
  };
  const rowRing = e(l(2), l(3)) ? [4] : [];
  const colRing = e(l(2), l(3)) ? [1] : [];
  return (
    <>
      <GridFig cell={cell} lab={l(0, 0.1)} rowRing={rowRing} colRing={colRing} />
      {RS.map((v, i) => (
        <Txt key={i} x={955} y={cy(i) + 12} w={130} align="center" size={50} weight={900} color={C.ink} start={sumStart(i)}>{v}</Txt>
      ))}
      <Show from={l(1)} to={l(2)}>
        <TexA x={1060} y={230} tex={T`${col(P2, '1')} \times ${col(P3, '1')} = 1`} size={62} start={l(1, 0.3)} />
        <TexA x={1060} y={330} tex={T`${col(P2, '1')} \times ${col(P3, '3')} = 3`} size={62} start={l(1, 0.55)} />
      </Show>
      <Show from={l(2)} to={l(3)}>
        <Txt x={1060} y={210} size={54} weight={900} color={C.amber} start={l(2, 0.3)}>a = 48, b = 108</Txt>
        <TexA x={1060} y={300} tex={T`${col(P2, '4')} \times ${col(P3, '3')} = 12`} size={76} start={l(2, 0.6)} />
      </Show>
      <Show from={l(3)} to={l(4)}>
        <TexA x={1060} y={250} tex={T`1+3+9+3+1 = 17`} size={64} start={l(3, 0.5)} />
      </Show>
      <Show from={l(4)} to={l(5)}>
        <TexA x={1060} y={220} tex={T`2 \times 17 = 34`} size={62} start={l(4, 0.3)} />
        <TexA x={1060} y={320} tex={T`4 \times 17 = 68`} size={62} start={l(4, 0.55)} />
        <TexA x={1060} y={420} tex={T`8 \times 17 = 136`} size={62} start={l(4, 0.78)} />
      </Show>
      <Show from={l(5)} to={l(6)}>
        <TexA x={1060} y={260} tex={T`68 \to 34 \to 17`} size={68} start={l(5, 0.2)} />
        <Txt x={1060} y={370} size={48} weight={800} color={C.muted} start={l(5, 0.3)}>the rows mirror going down</Txt>
      </Show>
      <Show from={l(6)}>
        <TexA x={1060} y={170} tex={T`17 + 34 + 68 + 136`} size={56} start={l(6, 0.2)} />
        <TexA x={1060} y={250} tex={T`+\ 68 + 34 + 17`} size={56} start={l(6, 0.3)} />
        <TexA x={1060} y={340} tex={T`= 374`} size={86} color={C.green} start={l(6, 0.76)} />
        <Answer x={1640} y={560} start={l(6, 0.93)} />
      </Show>
      <Show from={l(7)}>
        <TexA x={1060} y={590} tex={T`374 < 500`} size={72} start={l(7, 0.2)} />
      </Show>
      {f >= l(7) && (
        <>
          <Btn x={1040} y={700} label="UNDER 500" color={C.green} start={l(7, 0.1)} lit={l(7, 0.35)} />
          <Btn x={1460} y={700} label="OVER 500" color={C.muted} start={l(7, 0.1)} dim={l(7, 0.35)} />
        </>
      )}
    </>
  );
};

const Answer: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          C
        </div>
      )}
    </>
  );
};

// =====================================================================
// sol2
// =====================================================================
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const LIT: [number, number, number][] = [[2, 1, 0.1], [1, 2, 0.35], [3, 3, 0.6]];
  const allLit = f >= l(4, 0.8) && f < l(6);
  const cell = (i: number, j: number): CellSt => {
    const st: CellSt = { start: 0, o: 0.5 };
    if (f >= l(4) && f < l(6)) {
      if (allLit) return { start: 0, bg: soft(P2, '22'), ring: P2, o: 1 };
      const hit = LIT.find(([a, b, t]) => a === i && b === j && f >= l(4, t));
      if (hit) return { start: 0, bg: soft(C.amber, '55'), ring: C.amber, ringW: 6, o: 1, s: 1.06 };
    }
    return st;
  };
  const flash = f >= l(4) && f < l(5) ? LIT.filter(([, , t]) => f >= l(4, t)) : [];
  const lastHit = flash.length ? flash[flash.length - 1] : null;
  return (
    <>
      <GridFig cell={cell} lab={0} rowRing={lastHit ? [lastHit[0]] : []} colRing={lastHit ? [lastHit[1]] : []} />
      <Show to={l(1, 0.1)}>
        {RL.map((v, i) => (
          <TexA key={i} x={872} y={cy(i) + 14} tex={T`17 \times ${col(P2, String(v))}`} size={50} start={l(0, 0.2 + i * 0.09)} />
        ))}
      </Show>
      <Show from={l(1)} to={l(3)}>
        <TexA x={1040} y={200} tex={T`17 \times (${col(P2, '1+2+4+8+4+2+1')})`} size={48} start={l(1, 0.35)} />
      </Show>
      <Show from={l(2)} to={l(3)}>
        <TexA x={1040} y={300} tex={T`= 17 \times 22`} size={64} start={l(2, 0.3)} />
        <TexA x={1100} y={385} tex={T`\uparrow`} size={64} color={P3} start={l(2, 0.55)} />
        <TexA x={1040} y={460} tex={T`${col(P3, '1+3+9+3+1')} = 17`} size={64} start={l(2, 0.6)} />
      </Show>
      <Show from={l(3)} to={l(6)}>
        <TexA x={1040} y={170} tex={T`(${col(P2, '1+2+4+8+4+2+1')})`} size={52} start={l(3, 0.15)} />
        <TexA x={1040} y={260} tex={T`\times (${col(P3, '1+3+9+3+1')})`} size={52} start={l(3, 0.4)} />
        <Txt x={1040} y={350} size={46} weight={900} start={l(3, 0.65)}>
          <span style={{ color: P2 }}>twos sum</span> × <span style={{ color: P3 }}>threes sum</span>
        </Txt>
      </Show>
      <Show from={l(4)} to={l(5)}>
        <TexA x={1040} y={440} tex={T`${col(P2, '4')} \times ${col(P3, '3')} = 12`} size={56} start={l(4, 0.1)} />
        <TexA x={1040} y={520} tex={T`${col(P2, '2')} \times ${col(P3, '9')} = 18`} size={56} start={l(4, 0.35)} />
        <TexA x={1040} y={600} tex={T`${col(P2, '8')} \times ${col(P3, '3')} = 24`} size={56} start={l(4, 0.6)} />
        <TexA x={1040} y={700} tex={T`7 \times 5 = 35 \text{ boxes}`} size={56} color={P2} start={l(4, 0.82)} />
      </Show>
      <Show from={l(5)} to={l(6)}>
        <TexA x={1040} y={490} tex={T`22 \times 17 = 374`} size={80} color={C.green} start={l(5, 0.3)} />
      </Show>
      <Show from={l(6)}>
        <Card x={1100} y={190} w={780} start={l(6, 0.1)} ring={P2} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'normal' }}>grid</div>
          <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>see every box</div>
        </Card>
        <Card x={1100} y={420} w={780} start={l(6, 0.5)} ring={P3} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'normal' }}>two sums</div>
          <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>fast, for 3 or more primes</div>
        </Card>
      </Show>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; h: number; letter: string; start: number; children: React.ReactNode }> = ({ x, y, h, letter, start, children }) => (
  <Card x={x} y={y} w={840} h={h} start={start} ring={C.red} style={{ padding: '18px 24px 18px 118px' }}>
    <div style={{ position: 'absolute', left: 24, top: 22, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, l(1, 0.1), 10);
  const bar = ease(f, l(7, 0.3), 24);
  const o = (i: number, t: number) => ({ opacity: ease(f, l(i, t), 12) });
  return (
    <>
      <Abs x={960} y={20} w={400} align="center" start={4} style={{ fontSize: 46, fontWeight: 900, color: C.green }}>
        C = 374 ✓
      </Abs>
      <TrapCard x={60} y={130} h={340} letter="A" start={l(0, 0.05)}>
        <div style={{ position: 'relative' }}>
          <Tex tex={strike > 0.5 ? T`${col(C.red, '\\cancel{22 + 17 = 39}')}` : T`22 + 17 = 39`} size={64} />
        </div>
        <div style={{ ...o(0, 0.5), fontSize: 44, fontWeight: 900, color: C.red, marginTop: 4 }}>added instead of multiplied</div>
        <div style={{ ...o(1, 0.3), marginTop: 6 }}>
          <Tex tex={T`22 \times 17 = ${col(C.green, '374')}`} size={60} />
        </div>
      </TrapCard>
      <TrapCard x={1020} y={130} h={340} letter="B" start={l(2, 0.05)}>
        <div style={{ ...o(2, 0.3), fontSize: 44, fontWeight: 900, color: C.red }}>each pair counted once</div>
        <div style={{ ...o(3, 0.05), marginTop: 4 }}>
          <Tex tex={T`(374 - 72) \div 2 = 151`} size={52} />
        </div>
        <div style={{ ...o(3, 0.45), marginTop: 2 }}>
          <Tex tex={T`151 + 72 = 223`} size={52} />
        </div>
        <div style={{ ...o(3, 0.6), fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 4 }}>(72, 72) has no partner</div>
      </TrapCard>
      <TrapCard x={60} y={500} h={320} letter="D" start={l(4, 0.05)}>
        <Tex tex={T`2 \times 374 = 748`} size={64} />
        <div style={{ ...o(5, 0.1), fontSize: 40, fontWeight: 900, color: C.red, marginTop: 8 }}>every ordered pair counted twice</div>
        <div style={{ ...o(5, 0.5), fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 6 }}>our grid: each box = 1 pair</div>
      </TrapCard>
      <TrapCard x={1020} y={500} h={320} letter="E" start={l(6, 0.05)}>
        <Pad gap={24}>
          <Tex tex={T`1296`} size={64} />
          <span style={{ ...o(6, 0.6), fontSize: 44, fontWeight: 900, color: C.red }}>too big</span>
        </Pad>
        <div style={{ ...o(7, 0.15), marginTop: 2 }}>
          <Tex tex={T`7 \times 136 = 952`} size={52} />
          <br />
          <Tex tex={T`952 < 1000 < 1296`} size={52} />
        </div>
        <div style={{ display: 'flex', width: 600, height: 20, borderRadius: 10, overflow: 'hidden', background: soft(C.red, '44'), marginTop: 10 }}>
          <div style={{ width: `${bar * (952 / 1296) * 100}%`, background: C.green }} />
        </div>
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} ring={C.violet} style={{ padding: '24px 44px' }}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
      Now <Tex tex={T`ab = 900 = 2^2 \times 3^2 \times 5^2`} size={size} />.
      <br />
      Add up <Tex tex={T`\gcd(a, b)`} size={size} /> over every ordered pair <Tex tex={T`(a, b)`} size={size} />.
    </div>
  </Card>
);
const VariantScene: SceneComponent = ({ scene }) => <VCard x={200} y={250} w={1520} size={58} start={at(scene, 0, 0.1)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1200} size={48} start={0} />
    <Countdown scene={scene} seconds={5} x={1580} y={540} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const colsX = [360, 960, 1560];
  return (
    <>
      <TexA x={960} y={110} w={1400} align="center" tex={T`900 = ${col(P2, '2^2')} \times ${col(P3, '3^2')} \times ${col(P5, '5^2')}`} size={72} start={l(0, 0.02)} />
      <Txt x={colsX[0]} y={230} w={560} align="center" size={50} color={P2} start={l(0, 0.3)}>twos</Txt>
      <TexA x={colsX[0]} y={300} w={560} align="center" tex={T`${col(P2, '1+2+1 = 4')}`} size={64} start={l(0, 0.6)} />
      <Txt x={colsX[1]} y={230} w={560} align="center" size={50} color={P3} start={l(1, 0.05)}>threes</Txt>
      <TexA x={colsX[1]} y={300} w={560} align="center" tex={T`${col(P3, '1+3+1 = 5')}`} size={64} start={l(1, 0.15)} />
      <Txt x={colsX[2]} y={230} w={560} align="center" size={50} color={P5} start={l(1, 0.5)}>fives</Txt>
      <TexA x={colsX[2]} y={300} w={560} align="center" tex={T`${col(P5, '1+5+1 = 7')}`} size={64} start={l(1, 0.6)} />
      <TexA x={760} y={500} w={800} align="center" tex={T`${col(P2, '4')} \times ${col(P3, '5')} \times ${col(P5, '7')}`} size={100} start={l(2, 0.1)} />
      <TexA x={1180} y={500} w={500} align="center" tex={T`= 140`} size={100} color={C.green} start={l(2, 0.8)} />
      <Chime start={l(2, 0.93)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Txt x={960} y={90} w={1200} align="center" size={64} weight={900} start={l(0, 0.1)}>The big idea</Txt>
      <Card x={260} y={210} w={1400} start={l(1, 0.1)} ring={C.violet} style={{ padding: '26px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
          <div style={{ position: 'relative', width: 200, height: 170, flex: 'none' }}>
            {range(7).flatMap((i) =>
              range(5).map((j) => (
                <div key={`${i}-${j}`} style={{ position: 'absolute', left: j * 40, top: i * 24, width: 34, height: 19, borderRadius: 5, background: soft(i % 2 ? P3 : P2, '77') }} />
              )),
            )}
          </div>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'normal' }}>
            <span>ab is fixed:</span>
            <br />
            <span style={{ color: C.violet }}>the GCD splits prime by prime</span>
          </div>
        </div>
      </Card>
      <TexA x={960} y={470} w={1500} align="center" tex={T`${col(P2, '(\\text{twos sum})')} \times ${col(P3, '(\\text{threes sum})')} \times \cdots`} size={64} start={l(2, 0.15)} />
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Sol1Split,
  'sol1-parts': Sol1Parts,
  'sol1-grid': Sol1Grid,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Over 500?", ab = 5184 above the empty 7x5 grid (green row labels, purple column labels). No total, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span style={{ color: C.red }}>500?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, width: 660, top: 0, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.violet, lineHeight: 1 }}>ab = 5184</div>
      {CL.map((v, j) => (
        <div key={j} style={{ position: 'absolute', left: 92 + j * 112, top: 128, width: 112, textAlign: 'center', fontSize: 58, fontWeight: 900, color: P3 }}>{v}</div>
      ))}
      {RL.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 190 + i * 62, width: 84, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: P2 }}>{v}</div>
      ))}
      {range(7).flatMap((i) =>
        range(5).map((j) => (
          <div key={`${i}-${j}`} style={{ position: 'absolute', left: 92 + j * 112 + 3, top: 190 + i * 62 + 3, width: 106, height: 56, borderRadius: 12, border: `4px solid ${C.line}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: soft(C.ink, '55') }}>
            ?
          </div>
        )),
      )}
    </div>
  </ThumbFrame>
);

export type { Scene };
