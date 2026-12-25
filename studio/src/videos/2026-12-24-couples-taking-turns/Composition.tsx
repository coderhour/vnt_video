import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-24-couples-taking-turns';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const MAN = '#2f80ed';
const WOMAN = '#ff9f1c';
const RING = ['#8e44ad', '#00a7b5', '#8d6e63', '#e84393', '#5c6bc0'];
const RED = C.red;
const V = C.violet;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- geometry of a chair row ----------
const PITCH = (n: number) => (n === 8 ? 200 : 168);
const cx = (i: number, n = 8) => 960 + (i - (n - 1) / 2) * PITCH(n);
const TW = (n = 8) => PITCH(n) - 30;

const Chairs: React.FC<{ y: number; n?: number; h?: number; nums?: boolean; qs?: boolean }> = ({ y, n = 8, h = 150, nums = true, qs }) => {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: cx(i, n) - TW(n) / 2, top: y, width: TW(n), height: h, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: '#c9ceda' }}>{qs ? '?' : ''}</div>
          {nums && <div style={{ position: 'absolute', left: cx(i, n) - 40, top: y + h + 44, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{i + 1}</div>}
        </div>
      ))}
    </>
  );
};

/** A person: man = blue M, woman = orange W, ring colour = which couple (k < 0: nobody in particular). */
const Tok: React.FC<{ x: number; y: number; g?: 'M' | 'W' | '?'; k?: number; r?: number; start?: number; op?: number; glow?: boolean; red?: boolean }> = ({ x, y, g = '?', k = -1, r = 56, start = -100, op = 1, glow, red }) => {
  const f = useCurrentFrame();
  const s = start <= -100 ? 1 : pop(f, start);
  if (s <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: g === 'M' ? MAN : g === 'W' ? WOMAN : '#aab1c0', border: `${Math.round(r * 0.17)}px solid ${red ? RED : k >= 0 ? RING[k] : '#fff'}`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.85, fontWeight: 900, opacity: op, transform: `scale(${s * (glow ? 1.14 : 1)})`, boxShadow: glow ? `0 0 0 10px ${C.primarySoft}` : '0 3px 8px rgba(30,40,80,0.18)' }}>
      {g === '?' ? '' : g}
    </div>
  );
};

const Brk: React.FC<{ a: number; b: number; y: number; n?: number; start: number; out?: number; color?: string }> = ({ a, b, y, n = 8, start, out = NEVER, color = V }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * fadeTo(f, out, 0, 10);
  if (p <= 0) return null;
  const l = cx(a, n) - TW(n) / 2;
  return <div style={{ position: 'absolute', left: l, top: y, width: cx(b, n) + TW(n) / 2 - l, height: 20, boxSizing: 'border-box', border: `7px solid ${color}`, borderTop: 'none', borderRadius: '0 0 14px 14px', opacity: p, transform: `scaleX(${0.6 + 0.4 * p})` }} />;
};

const Bub: React.FC<{ x: number; y: number; v: string; start: number; out?: number; color?: string }> = ({ x, y, v, start, out = NEVER, color = V }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * fadeTo(f, out, 0, 10);
  if (s <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>{v}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; dx?: number; children: React.ReactNode }> = ({ x, y, start, out = NEVER, color = V, size = 44, dx = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(calc(-50% + ${dx}px)) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Big: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, out = NEVER, size = 88, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; flip?: boolean; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, out = NEVER, flip, color, size = 56, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, flip ? 22 : 14) * fadeTo(f, out, 0, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: color ? `5px solid ${color}` : '5px solid transparent', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', padding: '18px 36px', fontSize: size, fontWeight: 800, textAlign: 'center', opacity: p, transform: flip ? `perspective(900px) rotateX(${(1 - p) * 90}deg)` : `translateY(${(1 - p) * 20}px)` }}>{children}</div>
  );
};

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; m1?: number; m2?: number }> = ({ size = 54, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      Four couples sit in a row of 8 chairs. Each couple is one man and one woman. Each couple sits <span style={hl(ease(f, m1, 18))}>side by side</span>, and men and women <span style={hl(ease(f, m2, 18))}>alternate</span> along the row. How many seatings are possible?
    </div>
  );
};
const CH = ['24', '48', '96', '384', '1152'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => [number, number]; win?: number; size?: number; w?: number; gap?: number }> = ({ x, y, start, lit, win = NEVER, size = 60, w = 290, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const [a, b] = lit ? lit(i) : [NEVER, NEVER];
        const won = i === 1 && f >= win;
        const on = won || (f >= a && f < b);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: won ? 'rgba(33,196,93,0.18)' : on ? C.primarySoft : C.card, border: `5px solid ${won ? C.green : on ? C.primary : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {won && <span style={{ color: C.green, marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Row of tokens M W M W… (or W M…) for `n/2` couples, couple k in chairs 2k, 2k+1. */
const MW: React.FC<{ y: number; manFirst: boolean; n?: number; start?: (i: number) => number; flip?: [number, number]; pairs?: number[] }> = ({ y, manFirst, n = 8, start = () => -100, flip, pairs }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const k = Math.floor(i / 2);
        let first = manFirst;
        if (flip && f >= flip[0] && f < flip[1] && k === 2) first = !first;
        const g = (i % 2 === 0) === first ? 'M' : 'W';
        return <Tok key={i} x={cx(i, n)} y={y} g={g} k={pairs ? pairs[k] : k} start={start(i)} r={n === 8 ? 52 : 44} />;
      })}
    </>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Chairs y={400} />
      <Card x={310} y={150} w={620} start={t(0, 0.35)} flip color={V} size={60}>partners together</Card>
      <Card x={990} y={150} w={620} start={t(0, 0.65)} flip color={V} size={60}>take turns</Card>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const fr = [0.04, 0.26, 0.45, 0.66, 0.87, 1.2];
  return (
    <>
      <Card x={100} y={130} w={1720} start={0} size={54}>
        <div style={{ textAlign: 'left' }}><QP size={54} m1={t(2, 0.5)} m2={t(3, 0.0)} /></div>
      </Card>
      <Chips x={150} y={560} start={(i) => t(4, Math.max(0, fr[i] - 0.06))} lit={(i) => [t(4, fr[i]), t(4, Math.min(fr[i + 1], 0.98))]} />
    </>
  );
};

// ============================== asked ==============================
const Cross: React.FC<{ x: number; y: number; start: number; out: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * fadeTo(f, out, 0, 10);
  return (
    <svg style={{ position: 'absolute', left: x - 130, top: y - 90, opacity: p }} width={260} height={180} viewBox="0 0 260 180">
      <line x1={20} y1={20} x2={240} y2={160} stroke={RED} strokeWidth={14} strokeLinecap="round" />
      <line x1={240} y1={20} x2={20} y2={160} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const o0 = t(1, 0);
  const sw = ease(f, t(1, 0.4), 30); // couples swap places
  const xA = 700 + sw * 340;
  const xB = 1040 - sw * 340;
  return (
    <>
      <Tok x={500} y={290} g="M" start={t(0, 0.3)} op={fadeTo(f, o0, 0, 10)} />
      <Tok x={650} y={290} g="M" start={t(0, 0.33)} op={fadeTo(f, o0, 0, 10)} />
      <Cross x={575} y={290} start={t(0, 0.45)} out={o0} />
      <Tok x={1270} y={290} g="W" start={t(0, 0.5)} op={fadeTo(f, o0, 0, 10)} />
      <Tok x={1420} y={290} g="W" start={t(0, 0.53)} op={fadeTo(f, o0, 0, 10)} />
      <Cross x={1345} y={290} start={t(0, 0.7)} out={o0} />
      {f >= o0 && (
        <>
          <Tok x={xA} y={400} g="M" k={0} start={o0} />
          <Tok x={xA + 150} y={400} g="W" k={0} start={o0} />
          <Tok x={xB} y={400} g="M" k={1} start={o0 + 3} />
          <Tok x={xB + 150} y={400} g="W" k={1} start={o0 + 3} />
          <Tag x={960} y={600} start={t(1, 0.65)} color={C.primary} size={56}>new seating</Tag>
        </>
      )}
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={130} w={1130} start={0} size={50}><div style={{ textAlign: 'left' }}><QP size={50} /></div></Card>
    <Chips x={80} y={560} start={() => -100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-pairs ==============================
const Pairs: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const T = 330;
  const BY = T + 164;
  const x3 = cx(2);
  const arrow = ease(f, t(1, 0.1), 12) * fadeTo(f, t(1, 0.55), 0, 10);
  return (
    <>
      <Chairs y={T} />
      <Tok x={cx(0)} y={T + 75} start={t(0, 0.1)} />
      <Tok x={cx(1)} y={T + 75} start={t(0, 0.55)} />
      <Brk a={0} b={1} y={BY} start={t(0, 0.62)} />
      <Tok x={x3} y={T + 75} start={t(1, 0.08)} />
      {arrow > 0.01 && (
        <div style={{ position: 'absolute', left: x3 - 210, top: T - 120, opacity: arrow, display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>← full</div>
      )}
      <Tok x={cx(3)} y={T + 75} start={t(1, 0.5)} />
      <Brk a={2} b={3} y={BY} start={t(1, 0.6)} />
      {[4, 5, 6, 7].map((i, j) => <Tok key={i} x={cx(i)} y={T + 75} start={t(2, 0.08 + j * 0.1)} />)}
      <Brk a={4} b={5} y={BY} start={t(2, 0.3)} />
      <Brk a={6} b={7} y={BY} start={t(2, 0.6)} />
    </>
  );
};

// ============================== sol1-pattern ==============================
const Pattern: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const YA = 130, YB = 400, H = 130;
  const fl: [number, number] = [t(2, 0.1), t(2, 0.5)];
  const flash = f >= fl[0] + 8 && f < fl[1] ? 1 : 0;
  return (
    <>
      <Chairs y={YA} h={H} nums={false} />
      <Chairs y={YB} h={H} nums />
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <Brk a={2 * k} b={2 * k + 1} y={YA + H + 14} start={-100} />
          <Brk a={2 * k} b={2 * k + 1} y={YB + H + 14} start={-100} />
        </div>
      ))}
      <MW y={YA + 65} manFirst start={(i) => t(0, 0.08 + i * 0.09)} flip={fl} />
      <MW y={YB + 65} manFirst={false} start={(i) => t(1, 0.08 + i * 0.07)} />
      {flash > 0 && (
        <>
          <div style={{ position: 'absolute', left: cx(3) - 85, top: YA - 4, width: 370, height: H + 8, boxSizing: 'border-box', borderRadius: 30, border: `8px solid ${RED}` }} />
          <Tag x={(cx(3) + cx(4)) / 2} y={YA + H + 38} start={fl[0] + 8} out={fl[1]} color={RED} size={52}>two women touch</Tag>
        </>
      )}
      <Tag x={960} y={700} start={t(2, 0.8)} color={C.primary} size={60}>2 patterns</Tag>
    </>
  );
};

// ============================== sol1-order ==============================
const Order: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const T = 130;
  return (
    <>
      <Chairs y={T} h={110} />
      {[0, 1, 2, 3].map((k) => <Brk key={k} a={2 * k} b={2 * k + 1} y={T + 124} start={-100} />)}
      {[0, 1, 2, 3].map((k) => <Bub key={k} x={(cx(2 * k) + cx(2 * k + 1)) / 2} y={T + 270} v={String(4 - k)} start={t(0, 0.35 + k * 0.17)} />)}
      <div style={{ position: 'absolute', left: 380, top: 455 }}>
        <Row3 start={t(1, 0.35)} tex="4 \times 3 \times 2 \times 1 = 24" />
      </div>
      <div style={{ position: 'absolute', left: 380, top: 580 }}>
        <Row3 start={t(2, 0.3)} tex="2 \times 24 = \;?" x={160} />
      </div>
      <Chips x={80} y={725} start={() => -100} size={48} w={212} gap={12} win={t(3, 0.95)} />
      <Answer x={1560} y={600} value="48" start={t(3, 0.95)} chime={CHIME} />
    </>
  );
};
const Row3: React.FC<{ tex: string; start: number; x?: number }> = ({ tex, start, x = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ ...fadeUp(f, start), marginLeft: x, whiteSpace: 'nowrap' }}><Tex tex={tex} size={84} /></div>;
};

// ============================== sol2 ==============================
const Sol2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const T = 250;
  const PY = 670;
  // chair, gender, couple, frame seated (person i sits in chair i)
  const seat: [number, 'M' | 'W', number, number][] = [[0, 'M', 0, t(1, 0.45)], [1, 'W', 0, t(1, 0.85)], [2, 'M', 1, t(2, 0.7)], [3, 'W', 1, t(3, 0.2)], [4, 'M', 2, t(3, 0.55)], [5, 'W', 2, t(3, 0.7)], [6, 'M', 3, t(3, 0.82)], [7, 'W', 3, t(3, 0.98)]];
  // people bench: M1 W1 M2 W2 M3 W3 M4 W4
  const used = (i: number) => seat[i][3];
  const glow = (i: number) => {
    if (i % 2 === 0 && f >= t(2, 0.15) && f < t(2, 0.7)) return i >= 2; // 3 waiting men
    if (f >= t(1, 0.2) && f < t(1, 0.45)) return true;
    return f >= t(3, 0.4) && f < used(i) && (i === 4 || i === 6);
  };
  const benchOut = t(4, 0);
  return (
    <>
      <Chairs y={T} h={150} />
      {seat.map(([c, g, k, s]) => <Tok key={c} x={cx(c)} y={T + 75} g={g} k={k} start={s} />)}
      <Bub x={cx(0)} y={T - 72} v="8" start={t(1, 0.3)} />
      <Bub x={cx(1)} y={T - 72} v="1" start={t(1, 0.75)} />
      <Bub x={cx(2)} y={T - 72} v="3" start={t(2, 0.55)} />
      <Bub x={cx(3)} y={T - 72} v="1" start={t(3, 0.1)} />
      <Bub x={cx(4)} y={T - 72} v="2" start={t(3, 0.45)} />
      <Bub x={cx(5)} y={T - 72} v="1" start={t(3, 0.64)} />
      <Bub x={cx(6)} y={T - 72} v="1" start={t(3, 0.78)} />
      <Bub x={cx(7)} y={T - 72} v="1" start={t(3, 0.92)} />
      {Array.from({ length: 8 }, (_, i) => (
        <Tok key={i} x={cx(i)} y={PY} g={i % 2 === 0 ? 'M' : 'W'} k={Math.floor(i / 2)} r={48} start={t(0, 0.5 + i * 0.03)} op={Math.min(fadeTo(f, used(i), 0.22, 10), fadeTo(f, benchOut, 0, 10))} glow={glow(i)} />
      ))}
      <Big x={960} y={545} start={t(0, 0.5)} out={benchOut} size={48} color={C.muted}>people waiting</Big>
      <div style={{ position: 'absolute', left: 560, top: 540 }}>
        <Row3 start={t(4, 0.25)} tex="8 \times 3 \times 2 \times 1 = 48" />
      </div>
      <Card x={310} y={720} w={1300} start={t(5, 0.5)} color={C.primary} size={50}>Each chair you fill tells you who can come next.</Card>
    </>
  );
};

// ============================== traps ==============================
const TLine: React.FC<{ parts: [string, number, string?][]; y: number; start: number; out?: number; size?: number }> = ({ parts, y, start, out = NEVER, size = 92 }) => (
  <>
    {parts.map(([s, x, col], i) => <Big key={i} x={x} y={y} start={start} out={out} size={size} color={col ?? C.ink}>{s}</Big>)}
  </>
);
const bitsOk = (i: number) => i === 0 || i === 15;
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const slideB = ease(f, t(1, 0.1), 22);
  const topOut = t(4, 0) - 10;
  const sc = ease(f, t(3, 0.2), 20);
  return (
    <>
      {/* L1-L2: only one pattern */}
      <div style={{ opacity: fadeTo(f, topOut, 0, 10) }}>
        <Chairs y={130} h={120} nums={false} />
        <Chairs y={320} h={120} nums={false} />
        <MW y={190} manFirst start={(i) => t(0, 0.1 + i * 0.07)} />
        <div style={{ transform: `translateX(${(1 - slideB) * 1500}px)`, opacity: slideB }}><MW y={380} manFirst={false} /></div>
        <Big x={960} y={500} start={t(0, 0.6)} out={t(1, 0.5)} size={110} color={RED}>24</Big>
        <Tag x={960} y={660} start={t(0, 0.65)} out={t(1, 0.5)} color={RED} size={48}>only one pattern</Tag>
        <Big x={960} y={500} start={t(1, 0.6)} out={t(2, 0)} size={110} color={C.green}>24 × 2 = 48</Big>
        <Tag x={960} y={660} start={t(1, 0.6)} out={t(2, 0)} color={C.green} size={48}>2 patterns</Tag>
        {/* L3: 96 */}
        <TLine y={500} start={t(2, 0.35)} out={topOut} parts={[['× 2', 1080, RED]]} />
        <TLine y={500} start={t(2, 0.35)} out={t(3, 0.1)} parts={[['24', 450, RED], ['× 2', 720, RED], ['= 96', 1400, RED]]} />
        <TLine y={500} start={t(3, 0.1)} parts={[['24', 450, C.green], ['× 2', 720, C.green], ['= 48', 1400, C.green]]} />
        <Tag x={720} y={640} start={t(2, 0.5)} out={t(3, 0.2)} dx={0}>who starts</Tag>
        <Tag x={1080} y={640} start={t(2, 0.75)} out={t(3, 0.2)}>flip</Tag>
        {f >= t(3, 0.1) && <div style={{ position: 'absolute', left: 990, top: 560, width: 180 * ease(f, t(3, 0.1), 10), height: 10, background: RED, borderRadius: 5 }} />}
        <Tag x={900} y={640} start={t(3, 0.25)} out={topOut} color={C.primary} size={48}>same choice</Tag>
      </div>
      {/* L5-L6: 384 */}
      <Big x={1370} y={110} start={t(4, 0)} out={t(6, 0) - 10} size={92} color={RED}>384</Big>
      <Big x={960} y={420} start={t(4, 0.42)} out={t(5, 0)} size={92}>2 × 2 × 2 × 2 = 16</Big>
      <TLine y={110} start={t(4, 0.65)} out={t(6, 0) - 10} parts={[['16', 640, RED], ['× 24', 960, RED], ['=', 1230, RED]]} />
      <Tag x={960} y={250} start={t(4, 0.2)} out={t(6, 0) - 10} color={RED} size={48}>each couple faces either way</Tag>
      <Grid16 start={t(5, 0.08)} bad={t(5, 0.5)} out={t(6, 0) - 10} />
      {/* L7-L8: 1152 */}
      <Big x={960} y={90} start={t(6, 0)} out={t(7, 0.12)} size={92} color={RED}>1152</Big>
      <Split start={t(6, 0.1)} out={t(7, 0)} />
      <TLine y={480} start={t(7, 0.12)} parts={[['24', 480, RED], ['× 24', 790, RED], ['× 2', 1120, RED], ['= 1152', 1500, RED]]} />
      <Tag x={480} y={640} start={t(7, 0.3)} color={MAN} size={48}>men</Tag>
      <Tag x={790} y={640} start={t(7, 0.5)} color={WOMAN} size={48}>women</Tag>
      <Tag x={1120} y={640} start={t(7, 0.7)} size={48}>who starts</Tag>
      <div style={{ display: 'none' }}>{sc}</div>
    </>
  );
};
const Grid16: React.FC<{ start: number; bad: number; out: number }> = ({ start, bad, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  const red = ease(f, bad, 16);
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const x = 280 + col * 380, y = 350 + row * 92;
        const isBad = !bitsOk(i);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 340, height: 80, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${isBad ? `rgba(239,67,67,${red})` : C.line}`, background: isBad ? `rgba(239,67,67,${0.12 * red})` : C.card, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {Array.from({ length: 8 }, (_, j) => {
              const kc = Math.floor(j / 2);
              const bit = (i >> kc) & 1;
              const man = (j % 2 === 0) === (bit === 0);
              return <div key={j} style={{ width: 30, height: 30, borderRadius: '50%', background: man ? MAN : WOMAN }} />;
            })}
          </div>
        );
      })}
      <Tag x={960} y={740} start={bad} out={out} color={RED} size={50}>14 of 16 break the pattern</Tag>
    </>
  );
};
const Split: React.FC<{ start: number; out: number }> = ({ start, out }) => {
  const f = useCurrentFrame();
  const T = 240, H = 130;
  const o = ease(f, start, 12) * fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  const drift = ease(f, start + 40, 40);
  // start: couples side by side; end: still man, woman, man, woman... but partners apart
  const END = [0, 5, 2, 7, 4, 1, 6, 3]; // person (2k = man k, 2k+1 = woman k) index -> chair
  const brk = fadeTo(f, start + 30, 0, 12);
  const people = Array.from({ length: 8 }, (_, p) => ({ p, k: Math.floor(p / 2), g: (p % 2 === 0 ? 'M' : 'W') as 'M' | 'W' }));
  return (
    <div style={{ opacity: o }}>
      <Chairs y={T} h={H} nums={false} />
      {[0, 1, 2, 3].map((k) => <Brk key={k} a={2 * k} b={2 * k + 1} y={T + H + 14} start={-100} out={start + 30} color={RED} />)}
      {people.map(({ p, k, g }) => {
        const c = p + (END[p] - p) * drift;
        return <Tok key={p} x={cx(c)} y={T + 65} g={g} k={k} r={52} start={-100} />;
      })}
      <Tag x={960} y={T + H + 110} start={start + 20} color={RED} size={52} out={out}>partners split up</Tag>
      <div style={{ display: 'none' }}>{brk}</div>
    </div>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={310} y={130} w={620} start={t(1, 0.3)} flip color={V} size={56}>partners together</Card>
      <Card x={990} y={130} w={620} start={t(1, 0.5)} flip color={V} size={56}>take turns</Card>
      <Chairs y={330} n={10} />
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k}>
          <Tok x={cx(2 * k, 10) + 40} y={740} g="M" k={k} r={46} start={t(0, 0.35 + k * 0.1)} />
          <Tok x={cx(2 * k, 10) + 130} y={740} g="W" k={k} r={46} start={t(0, 0.4 + k * 0.1)} />
        </div>
      ))}
      <Tag x={960} y={600} start={t(0, 0.3)} color={C.primary} size={50}>5 couples, 10 chairs</Tag>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={170} w={800} start={0} flip color={V} size={56}>partners together</Card>
    <Card x={100} y={330} w={800} start={4} flip color={V} size={56}>take turns</Card>
    <Tag x={500} y={520} start={8} color={C.primary} size={56}>5 couples, 10 chairs</Tag>
    <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <MW y={190} manFirst n={10} start={(i) => t(0, 0.1 + i * 0.03)} />
      <MW y={330} manFirst={false} n={10} start={(i) => t(0, 0.4 + i * 0.03)} />
      <div style={{ position: 'absolute', left: 300, top: 470 }}><Row3 start={t(1, 0.45)} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" /></div>
      <div style={{ position: 'absolute', left: 300, top: 620 }}><Row3 start={t(2, 0.2)} tex="2 \times 120 = \;?" /></div>
      <Answer x={1600} y={720} value="240" start={t(3, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={260} y={160} w={1400} start={t(0, 0.35)} color={C.primary} size={60}>Fix the alternating pattern first</Card>
      <Card x={260} y={360} w={1400} start={t(1, 0.2)} color={V} size={60}>Then count the orders of the couples</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy walking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Pairs,
  'sol1-pattern': Pattern,
  'sol1-order': Order,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: two couples hover above an 8-chair row of empty "?" chairs. No filled row, no number. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Sits', <span key="b" style={{ color: C.red }}>Where?</span>]}>
    <svg width={700} height={680} viewBox="0 0 700 680">
      {[[120, 150, 0], [560, 230, 1]].map(([x, y, k]) => (
        <g key={k}>
          <circle cx={x} cy={y} r={62} fill={MAN} stroke={RING[k]} strokeWidth={13} />
          <text x={x} y={y + 24} textAnchor="middle" fontSize={70} fontWeight={900} fill="#fff">M</text>
          <circle cx={x + (k ? -150 : 150)} cy={y} r={62} fill={WOMAN} stroke={RING[k]} strokeWidth={13} />
          <text x={x + (k ? -150 : 150)} y={y + 24} textAnchor="middle" fontSize={70} fontWeight={900} fill="#fff">W</text>
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={6 + i * 85} y={430} width={74} height={120} rx={14} fill="#fff" stroke={C.line} strokeWidth={5} />
          <text x={43 + i * 85} y={512} textAnchor="middle" fontSize={64} fontWeight={900} fill="#c1c7d4">?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
