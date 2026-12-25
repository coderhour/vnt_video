import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-domino-on-shaded-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // standing domino
const VIO = C.violet; // lying domino
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const SHADE = '#d9d9d9';

/** Frame near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => at(s, i, 0.88);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 84, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(-50%, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, strike = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, textDecoration: strike ? 'line-through' : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; left?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, left = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${left ? '0' : '-50%'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the domino board ----------
/** 2 rows x n columns, top-left (x, y), cell c. `shade` = [col, col] of the shaded top-row pair; `pulses` = frames the shading pulses. */
const Board: React.FC<{ x: number; y: number; c: number; n: number; shade?: [number, number]; pulses?: number[]; start?: number; end?: number }> = ({ x, y, c, n, shade, pulses = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = Math.max(0, ...pulses.map((s) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)))));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: n * c, height: 2 * c, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 2 * n }, (_, i) => {
        const col = i % n, row = Math.floor(i / n);
        const sh = !!shade && row === 0 && (col === shade[0] || col === shade[1]);
        return <div key={i} style={{ position: 'absolute', left: col * c, top: row * c, width: c, height: c, boxSizing: 'border-box', border: '2px solid #333', background: sh ? SHADE : '#f3f4f8', boxShadow: sh && p > 0.02 ? `inset 0 0 0 ${Math.round(8 * p)}px ${AMB}` : 'none' }} />;
      })}
    </div>
  );
};

type Tone = 'n' | 'red' | 'ghost';
/** A domino on a board whose top-left is (x, y): V = standing (col, 2 rows), H = lying (row, cols col..col+1). `shaded` = the grey-outlined one. */
const Dom: React.FC<{ k: 'V' | 'H'; x: number; y: number; c: number; col: number; row?: number; start: number; end?: number; moves?: [number, number][]; tone?: Tone; redWin?: [number, number]; drop?: boolean; shaded?: boolean; glow?: number }> = ({
  k, x, y, c, col, row = 0, start, end = INF, moves, tone = 'n', redWin, drop = true, shaded = false, glow = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 12);
  let cc = col;
  if (moves) { cc = moves[0][1]; for (let i = 1; i < moves.length; i++) cc += (moves[i][1] - cc) * ease(f, moves[i][0], 16); }
  const red = tone === 'red' || (!!redWin && f >= redWin[0] && f < redWin[1]);
  const fill = red ? RED : k === 'V' ? GRN : VIO;
  const inset = 6;
  const w = (k === 'V' ? c : 2 * c) - 2 * inset, h = (k === 'V' ? 2 * c : c) - 2 * inset;
  return (
    <div style={{ position: 'absolute', left: x + cc * c + inset, top: y + row * c + inset + (drop ? (1 - e) * -60 : 0), width: w, height: h, boxSizing: 'border-box', borderRadius: Math.max(6, c * 0.16), background: fill,
      border: shaded ? `${Math.max(4, c * 0.05)}px solid #9aa0ab` : 'none', opacity: e * (1 - ease(f, end - 7, 7)) * (tone === 'ghost' ? 0.3 : 1),
      boxShadow: glow > 0 ? `0 0 ${14 + 16 * glow}px ${VIO}` : '0 3px 8px rgba(30,40,80,0.18)' }} />
  );
};

/** One cell (row, col) lit with a pulsing border. */
const Glow: React.FC<{ x: number; y: number; c: number; row: number; col: number; start: number; end?: number; color?: string }> = ({ x, y, c, row, col, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = 0.55 + 0.45 * Math.sin((f - start) / 5);
  return <div style={{ position: 'absolute', left: x + col * c + 4, top: y + row * c + 4, width: c - 8, height: c - 8, boxSizing: 'border-box', borderRadius: 14, border: `${Math.max(5, c * 0.06)}px solid ${color}`, background: `${color}33`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * p }} />;
};

/** A dashed outline around a block of cols [c0, c1] (both rows). */
const Block: React.FC<{ x: number; y: number; c: number; c0: number; c1: number; start: number; end?: number; color?: string }> = ({ x, y, c, c0, c1, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x + c0 * c - 4, top: y - 4, width: (c1 - c0 + 1) * c + 8, height: 2 * c + 8, boxSizing: 'border-box', border: `6px dashed ${color}`, borderRadius: 18, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

/** The stacked pair under the shaded one, in the 2 x 6 board (cols 2 and 3). */
const Mid: React.FC<{ x: number; y: number; c: number; start: number; drop?: boolean; col?: number; end?: number }> = ({ x, y, c, start, drop = true, col = 2, end = INF }) => (
  <Dom k="H" x={x} y={y} c={c} col={col} row={1} start={start} drop={drop} end={end} />
);

// ---------- question card and choices ----------
const CH = [2, 3, 4, 5, 8];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; mark?: number }> = ({ x = 60, y = 150, w, sz, mark = INF }) => {
  const f = useCurrentFrame();
  const shaded = <>the shaded pair of squares</>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      The 2 × 6 board shown is covered with 1 × 2 dominoes, with no gaps or overlaps. In how many coverings is {mark >= INF ? shaded : <Mark on={mark}>{shaded}</Mark>} covered by one domino?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const PadLock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 30, top: y - 36, width: 60, height: 72, transform: `scale(${pop(f, start)})` }}>
      <div style={{ position: 'absolute', left: 10, top: 0, width: 40, height: 40, boxSizing: 'border-box', border: '8px solid #fff', borderBottom: 'none', borderRadius: '20px 20px 0 0' }} />
      <div style={{ position: 'absolute', left: 0, top: 30, width: 60, height: 42, background: '#fff', borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.25)' }}>
        <div style={{ position: 'absolute', left: 25, top: 10, width: 10, height: 20, background: VIO, borderRadius: 5 }} />
      </div>
    </div>
  );
};

// ---------- shared geometry ----------
const BX = 570, BY = 150, BC = 130; // main 2x6 board (y 150 to 410)
const SH: [number, number] = [2, 3];
const MainBoard: React.FC<{ pulses?: number[]; domStart?: number; drop?: boolean }> = ({ pulses, domStart = -30, drop = false }) => (
  <>
    <Board x={BX} y={BY} c={BC} n={6} shade={SH} pulses={pulses} start={-10} />
    <Dom k="H" x={BX} y={BY} c={BC} col={2} row={0} start={domStart} drop={drop} shaded />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board x={BX} y={250} c={BC} n={6} shade={SH} start={-10} />
    <Dom k="H" x={BX} y={250} c={BC} col={2} row={0} start={at(scene, 0, 0.35)} shaded />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 4, 0.1 + 0.17 * k));
  return (
    <>
      <QCard y={140} w={1800} sz={48} mark={at(scene, 3, 0.35)} />
      <Board x={660} y={400} c={100} n={6} shade={SH} pulses={[at(scene, 2, 0.45), at(scene, 3, 0.35)]} start={-10} />
      <Dom k="H" x={660} y={400} c={100} col={2} row={0} start={at(scene, 3, 0.6)} drop={false} shaded />
      <ChoiceRow x={540} y={690} size={60} pulses={pulses} start={6} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const lit = Array.from({ length: 12 }, (_, i) => ({ row: Math.floor(i / 6), col: i % 6 })).filter((p) => !(p.row === 0 && SH.includes(p.col)));
  return (
    <>
      <MainBoard />
      <PadLock x={BX + 3 * BC} y={BY + BC / 2} start={at(scene, 0, 0.5)} />
      {lit.map((p, i) => <Glow key={i} x={BX} y={BY} c={BC} row={p.row} col={p.col} start={L2 + 6} />)}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} y={140} />
    <ChoiceRow x={60} y={470} size={52} />
    <Board x={140} y={620} c={64} n={6} shade={SH} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: under the shaded domino ----------
const Under: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  // ghost standing domino bounces off (line 2)
  const t = f - at(scene, 1, 0.3);
  const gy = t < 0 ? -90 : t < 10 ? -90 + 9 * t : t < 22 ? -(t - 10) * 7 : -90;
  const gOp = t < 0 ? 0 : t < 6 ? t / 6 : t < 22 ? 1 : Math.max(0, 1 - (t - 22) / 10);
  return (
    <>
      <MainBoard />
      <Glow x={BX} y={BY} c={BC} row={1} col={2} start={at(scene, 0, 0.55)} end={L2 + 20} />
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: BX + 2 * BC + 6, top: BY + 6 + gy, width: BC - 12, height: 2 * BC - 12, borderRadius: 20, background: RED, opacity: gOp * 0.75 }} />
        <Dom k="H" x={BX} y={BY} c={BC} col={1} row={1} start={at(scene, 1, 0.62)} end={at(scene, 1, 0.8)} tone="ghost" />
        <Dom k="H" x={BX} y={BY} c={BC} col={2} row={1} start={at(scene, 1, 0.8)} tone="ghost" />
      </Win>
      {/* the lying domino: left of the shaded column (lines 3-4), then right under it (line 5) */}
      <Dom k="H" x={BX} y={BY} c={BC} col={1} row={1} start={L3} moves={[[0, 1], [L5, 2]]} redWin={[L4, L5]} drop={false} />
      <Win from={L3} to={L5}>
        <Glow x={BX} y={BY} c={BC} row={0} col={0} start={L3 + 10} />
        <Glow x={BX} y={BY} c={BC} row={1} col={0} start={L3 + 10} />
        <Glow x={BX} y={BY} c={BC} row={0} col={1} start={L3 + 10} />
        <Chip x={BX + 1.5 * BC} y={BY + 2 * BC + 60} start={at(scene, 2, 0.5)} color={AMB} size={56}>3 squares</Chip>
      </Win>
      <Chip x={960} y={600} start={L4 + 8} end={L5} color={RED} size={64}>3 is odd</Chip>
      <Win from={L5 + 18}>
        <Block x={BX} y={BY} c={BC} c0={2} c1={3} start={L5 + 18} color={VIO} />
      </Win>
      <Chip x={960} y={600} start={L5 + 20} color={VIO} soft size={60}>a stacked pair</Chip>
    </>
  );
};

// ---------- solution 1: two blocks ----------
const Sides: SceneComponent = ({ scene }) => {
  const [L2, L3] = [1, 2].map((i) => at(scene, i));
  const ly = BY + 2 * BC + 30;
  const lx = BX + BC, rx = BX + 5 * BC;
  const stage = (col: number, a: number, b: number, c2: number) => (
    <>
      <Dom k="V" x={BX} y={BY} c={BC} col={col} start={a} end={b} drop={false} />
      <Dom k="V" x={BX} y={BY} c={BC} col={col + 1} start={a + 6} end={b} drop={false} />
      <Dom k="H" x={BX} y={BY} c={BC} col={col} row={0} start={b} end={c2} drop={false} />
      <Dom k="H" x={BX} y={BY} c={BC} col={col} row={1} start={b + 6} end={c2} drop={false} />
    </>
  );
  return (
    <>
      <MainBoard />
      <Mid x={BX} y={BY} c={BC} start={-30} drop={false} />
      <Block x={BX} y={BY} c={BC} c0={0} c1={1} start={at(scene, 0, 0.4)} />
      <Block x={BX} y={BY} c={BC} c0={4} c1={5} start={at(scene, 0, 0.55)} />
      {stage(0, at(scene, 1, 0.25), at(scene, 1, 0.5), INF)}
      {/* line 3: the right block, a few ways, then the left keeps whichever it had */}
      {stage(4, at(scene, 2, 0.12), at(scene, 2, 0.32), L3 + 9999)}
      <Label x={lx} y={ly} start={at(scene, 1, 0.8)} size={90} weight={900} color={VIO}>2</Label>
      <Label x={rx} y={ly} start={at(scene, 2, 0.4)} size={90} weight={900} color={VIO}>2</Label>
      <Label x={BX + 3 * BC} y={ly} start={at(scene, 2, 0.75)} size={90} weight={900}>×</Label>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <MainBoard />
      <Mid x={BX} y={BY} c={BC} start={-30} drop={false} />
      <Block x={BX} y={BY} c={BC} c0={0} c1={1} start={-20} />
      <Block x={BX} y={BY} c={BC} c0={4} c1={5} start={-20} />
      <Label x={BX + BC} y={BY + 2 * BC + 20} start={-20} size={80} weight={900} color={VIO}>2</Label>
      <Label x={BX + 5 * BC} y={BY + 2 * BC + 20} start={-20} size={80} weight={900} color={VIO}>2</Label>
      <Eq x={960} y={520} start={at(scene, 0, 0.3)} end={L2 + 4} tex={T`2 \times 2 = ?`} size={110} />
      <Eq x={960} y={520} start={L2 + 4} tex={T`2 \times 2 = 4`} size={110} color={OK} />
      <Chip x={960} y={700} start={end} color={OK} size={64}>Choice C ✓</Chip>
      <Confetti x={1560} y={560} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the list ----------
const MX = [220, 1060], MY = [190, 440], MC = 64;
const MINI: { l: 'V' | 'H'; r: 'V' | 'H' }[] = [{ l: 'V', r: 'V' }, { l: 'V', r: 'H' }, { l: 'H', r: 'V' }, { l: 'H', r: 'H' }];
const side = (x: number, y: number, c: number, kind: 'V' | 'H', col: number, start: number) =>
  kind === 'V' ? (
    <>
      <Dom k="V" x={x} y={y} c={c} col={col} start={start} />
      <Dom k="V" x={x} y={y} c={c} col={col + 1} start={start + 5} />
    </>
  ) : (
    <>
      <Dom k="H" x={x} y={y} c={c} col={col} row={0} start={start} />
      <Dom k="H" x={x} y={y} c={c} col={col} row={1} start={start + 5} />
    </>
  );
const Sol2: SceneComponent = ({ scene }) => (
  <>
    {MINI.map((m, k) => {
      const x = MX[k % 2], y = MY[Math.floor(k / 2)];
      const s = at(scene, k + 1, 0.55);
      return (
        <div key={k}>
          <Board x={x} y={y} c={MC} n={6} shade={SH} start={-10} />
          <Dom k="H" x={x} y={y} c={MC} col={2} row={0} start={-30} drop={false} shaded />
          <Mid x={x} y={y} c={MC} start={at(scene, 0, 0.55) + k * 3} />
          {side(x, y, MC, m.l, 0, s)}
          {side(x, y, MC, m.r, 4, s + 8)}
          <Label x={x + 6 * MC + 90} y={y + 30} start={s + 14} size={80} weight={900} color={OK}>{k + 1}</Label>
        </div>
      );
    })}
    <Chip x={520} y={700} start={at(scene, 5, 0.25)} color={VIO} soft size={52}>few cases: list them</Chip>
    <Chip x={1360} y={700} start={at(scene, 5, 0.6)} color={GRN} size={52}>bigger board: multiply</Chip>
  </>
);

// ---------- traps ----------
const TCW = 900, TCH = 340;
const TrapCard: React.FC<{ x: number; y: number; start: number; next: number; head: string; text: string; children?: React.ReactNode }> = ({ x, y, start, next, head, text, children }) => {
  const f = useCurrentFrame();
  return (
    <Win from={start} dim={f >= next ? 0.4 : 1}>
      <Card x={x} y={y} w={TCW} h={TCH} start={start - 1} color={RED} />
      <Chip x={x + 24 + 100} y={y + 18} start={start} color={RED} size={56}>{head}</Chip>
      <Label x={x + 28} y={y + 108} left start={start + 6} size={48} weight={700}>{text}</Label>
      {children}
    </Win>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const X1 = 50, X2 = 970, Y1 = 130, Y2 = 490, S = 44;
  const tx = (x: number, y: number) => ({ x, y });
  void tx;
  // card A: one side only
  const ax = X1 + 30, ay = Y1 + 190;
  // card B: mirror pair
  const bx = X2 + 30, by = Y1 + 200, bc = 40;
  // card D
  const dx = X1 + 30, dy = Y2 + 180;
  return (
    <>
      <TrapCard x={X1} y={Y1} start={A(0)} next={A(1)} head="A · 2" text="one side only">
        <Board x={ax} y={ay} c={S} n={6} shade={SH} start={A(0, 0.4)} />
        <Dom k="H" x={ax} y={ay} c={S} col={2} row={0} start={A(0, 0.4)} drop={false} shaded />
        <Mid x={ax} y={ay} c={S} start={A(0, 0.4)} drop={false} />
        {side(ax, ay, S, 'V', 0, A(0, 0.55))}
        <Label x={ax + 5 * S} y={ay + 10} start={A(0, 0.7)} size={48} weight={900} color={RED}>?</Label>
        <Chip x={X1 + 700} y={Y1 + 200} start={A(0, 0.7)} color={AMB} size={48}>forgot a side</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={A(1)} next={A(3)} head="B · 3" text="mirror images counted as one">
        <Board x={bx} y={by} c={bc} n={6} shade={SH} start={A(1, 0.4)} />
        <Dom k="H" x={bx} y={by} c={bc} col={2} row={0} start={A(1, 0.4)} drop={false} shaded />
        <Mid x={bx} y={by} c={bc} start={A(1, 0.4)} drop={false} />
        {side(bx, by, bc, 'V', 0, A(1, 0.5))}{side(bx, by, bc, 'H', 4, A(1, 0.5) + 8)}
        <Board x={bx + 360} y={by} c={bc} n={6} shade={SH} start={A(1, 0.5)} />
        <Dom k="H" x={bx + 360} y={by} c={bc} col={2} row={0} start={A(1, 0.5)} drop={false} shaded />
        <Mid x={bx + 360} y={by} c={bc} start={A(1, 0.5)} drop={false} />
        {side(bx + 360, by, bc, 'H', 0, A(1, 0.6))}{side(bx + 360, by, bc, 'V', 4, A(1, 0.6) + 8)}
        <Win from={A(1, 0.6)}><div style={{ position: 'absolute', left: bx + 306, top: by - 20, width: 0, height: 2 * bc + 40, borderLeft: `5px dashed ${MET}` }} /></Win>
        <Chip x={X2 + 665} y={Y1 + 22} start={A(2, 0.3)} color={OK} size={48}>two coverings</Chip>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={A(3)} next={A(5)} head="D · 5" text="a 2 × 4 board has five">
        <Board x={dx} y={dy} c={S} n={4} start={A(3, 0.5)} />
        <Win from={A(3, 0.5)} to={A(4, 0.2)}>
          <Block x={dx} y={dy} c={S} c0={0} c1={1} start={A(3, 0.55)} />
          <Block x={dx} y={dy} c={S} c0={2} c1={3} start={A(3, 0.65)} />
        </Win>
        <Dom k="V" x={dx} y={dy} c={S} col={0} start={A(4, 0.1)} />
        <Dom k="H" x={dx} y={dy} c={S} col={1} row={0} start={A(4, 0.2)} />
        <Dom k="H" x={dx} y={dy} c={S} col={1} row={1} start={A(4, 0.2) + 5} />
        <Dom k="V" x={dx} y={dy} c={S} col={3} start={A(4, 0.3)} />
        <Label x={dx + 4.5 * S + 10} y={dy + 14} left start={A(4, 0.35)} size={48} color={AMB} weight={900}>across the join</Label>
        <Chip x={X1 + 630} y={Y2 + 250} start={A(4, 0.7)} color={RED} size={48}>middle in the way</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={A(5)} next={INF} head="E · 8" text="the middle given two ways too">
        <Eq x={X2 + 250} y={Y2 + 190} start={A(5, 0.2)} tex={T`2 \times 2 \times 2`} size={80} color={C.ink} />
        <Chip x={X2 + 660} y={Y2 + 205} start={A(5, 0.7)} color={OK} size={48}>middle: 1 way</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VX = 540, VY = 330, VC = 120, VSH: [number, number] = [3, 4];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={240} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={960} y={160} start={at(scene, 0, 0.3)} size={100} weight={900} color={VIO}>2 × 7</Label>
    <Board x={VX} y={VY} c={VC} n={7} shade={VSH} start={4} pulses={[at(scene, 0, 0.55), at(scene, 1, 0.3)]} />
    <Dom k="H" x={VX} y={VY} c={VC} col={3} row={0} start={at(scene, 0, 0.6)} shaded />
    <Label x={960} y={640} start={at(scene, 1, 0)} size={52} weight={800}>In how many coverings is the shaded pair covered by one domino?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={240} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={640} y={170} start={0} size={100} weight={900} color={VIO}>2 × 7</Label>
    <Board x={100} y={380} c={72} n={7} shade={VSH} />
    <Dom k="H" x={100} y={380} c={72} col={3} row={0} start={-30} drop={false} shaded />
    <Label x={100} y={580} left start={0} size={52}>In how many coverings is the shaded pair</Label>
    <Label x={100} y={650} left start={0} size={52}>covered by one domino?</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={460} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const WX = 575, WY = 150, WC = 110; // 2 x 7 board, y 150 to 370
const VarAnswer: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6, L7, L8] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const end = lineEnd(scene, 7);
  const ly = WY + 2 * WC + 24;
  const stand = (col: number, a: number, b: number) => <Dom k="V" x={WX} y={WY} c={WC} col={col} start={a} end={b} drop={false} />;
  const lie = (col: number, a: number, b: number) => (
    <>
      <Dom k="H" x={WX} y={WY} c={WC} col={col} row={0} start={a} end={b} drop={false} />
      <Dom k="H" x={WX} y={WY} c={WC} col={col} row={1} start={a + 6} end={b} drop={false} />
    </>
  );
  return (
    <>
      <Board x={WX} y={WY} c={WC} n={7} shade={VSH} start={-10} />
      <Dom k="H" x={WX} y={WY} c={WC} col={3} row={0} start={-30} drop={false} shaded />
      <Glow x={WX} y={WY} c={WC} row={1} col={4} start={at(scene, 0, 0.5)} end={L2 + 10} />
      {/* its domino: right (line 2, red leftovers), then under the shaded one (line 3) */}
      <Dom k="H" x={WX} y={WY} c={WC} col={4} row={1} start={L2 + 6} moves={[[0, 4], [L3 + 10, 3]]} redWin={[L2 + 6, L3]} drop={false} />
      <Win from={L2 + 10} to={L3}>
        <Glow x={WX} y={WY} c={WC} row={0} col={5} start={L2 + 20} color={RED} />
        <Glow x={WX} y={WY} c={WC} row={0} col={6} start={L2 + 20} color={RED} />
        <Glow x={WX} y={WY} c={WC} row={1} col={6} start={L2 + 20} color={RED} />
      </Win>
      <Chip x={WX + 6 * WC} y={ly + 4} start={at(scene, 1, 0.55)} end={L3} color={RED} size={52}>3 left over</Chip>
      <Block x={WX} y={WY} c={WC} c0={3} c1={4} start={L3 + 26} end={L4} color={VIO} />
      {/* line 4: the two blocks */}
      <Block x={WX} y={WY} c={WC} c0={5} c1={6} start={L4 + 4} />
      <Block x={WX} y={WY} c={WC} c0={0} c1={2} start={at(scene, 3, 0.5)} />
      <Label x={WX + 6 * WC} y={ly} start={at(scene, 3, 0.4)} size={80} weight={900} color={VIO}>2</Label>
      {/* line 5: starts with a standing domino */}
      {stand(0, L5 + 6, L6)}
      <Win from={L5 + 20} to={L6}>
        {stand(1, L5 + 20, at(scene, 4, 0.55))}{stand(2, L5 + 26, at(scene, 4, 0.55))}
        {lie(1, at(scene, 4, 0.55), L6 + 99999)}
      </Win>
      <Label x={WX + 2 * WC} y={ly} start={at(scene, 4, 0.8)} end={L6} size={80} weight={900} color={VIO}>2</Label>
      {/* line 6: a lying pair, then one standing */}
      {lie(0, L6 + 6, INF)}
      {stand(2, at(scene, 5, 0.45), INF)}
      <Label x={WX + 1.5 * WC} y={ly} start={at(scene, 5, 0.75)} size={80} weight={900} color={VIO}>3</Label>
      <Eq x={960} y={560} start={at(scene, 5, 0.6)} tex={T`2 + 1 = 3`} size={84} />
      <Eq x={960} y={690} start={L7 + 4} end={L8 + 4} tex={T`3 \times 2 = ?`} size={96} />
      <Eq x={960} y={690} start={L8 + 4} tex={T`3 \times 2 = 6`} size={96} color={OK} />
      <Confetti x={1620} y={620} start={end} seed={7} />
      <Badge x={1620} y={620} value="6" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const x = 660, y = 400, c = 100;
  return (
    <>
      <Card x={160} y={140} w={1600} h={620} start={0} color={VIO} end={L2 + 400} />
      <Label x={960} y={170} start={at(scene, 0, 0.05)} end={L2 + 400} size={56} weight={900}>Place the piece you know.</Label>
      <Label x={960} y={250} start={at(scene, 0, 0.3)} end={L2 + 400} size={56} weight={900} color={GRN}>See what it forces.</Label>
      <Label x={960} y={330} start={at(scene, 0, 0.6)} end={L2 + 400} size={56} weight={900} color={VIO}>Count each part, then multiply.</Label>
      <Board x={x} y={y + 120} c={c} n={6} shade={SH} start={at(scene, 0, 0.1)} end={L2 + 400} />
      <Dom k="H" x={x} y={y + 120} c={c} col={2} row={0} start={at(scene, 0, 0.12)} end={L2 + 400} shaded />
      <Mid x={x} y={y + 120} c={c} start={at(scene, 0, 0.35)} end={L2 + 400} />
      {side(x, y + 120, c, 'V', 0, at(scene, 0, 0.65))}
      {side(x, y + 120, c, 'H', 4, at(scene, 0, 0.72))}
      <SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-under': Under,
  'sol1-sides': Sides,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 2x6 board with one domino on the shaded pair. No answer, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Goes', 'Around', <span key="u" style={{ color: RED }}>It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 300 }}>
      <Board x={0} y={60} c={110} n={6} shade={SH} start={-30} />
      <Dom k="H" x={0} y={60} c={110} col={2} row={0} start={-30} drop={false} shaded />
    </div>
  </ThumbFrame>
);

export type { Scene };
