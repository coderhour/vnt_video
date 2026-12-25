import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-every-third-stop-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: 900, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** One equation / phrase: pieces fade in on their own frames. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: Math.max(50, size), fontWeight: 900, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, color: i === parts.length - 1 && lastColor ? lastColor : color }}>{t}</span>
      ))}
    </div>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A stop on the number line: appears at `start`, may light up (`lit`) or get crossed out (`cross`). Blank text = empty tile. */
const TW = 150, TH = 100;
const Tile: React.FC<{ x: number; y: number; start: number; lit?: number; cross?: number; end?: number; q?: number; children?: React.ReactNode }> = ({ x, y, start, lit = INF, cross = INF, end = INF, q = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const isLit = f >= lit;
  const isX = f >= cross;
  const p = pop(f, start);
  const lp = isLit ? Math.min(1.12, pop(f, lit)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', transform: `scale(${p * lp})`, opacity: ease(f, start, 6) * (isX ? 0.45 : 1) * (1 - ease(f, end - 7, 7)),
      background: isLit ? OK : '#fff', color: isLit ? '#fff' : isX ? MET : C.ink, border: `5px solid ${isLit ? OK : isX ? MET : VIO}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.10)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {f >= q ? '?' : children}
      {isX && <div style={{ position: 'absolute', left: 14, right: 14, top: TH / 2 - 5, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-12deg)', opacity: ease(f, cross, 6) }} />}
    </div>
  );
};

/** A jump arc between x1 and x2 (tile centres) at height y, with a label above. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = VIO, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = x2 - x1;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x1, top: y - 60, width: w, height: 60, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={w} height={60} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M 4 56 Q ${w / 2} -30 ${w - 4} 56`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -58, textAlign: 'center', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) }}>{children}</div>
    </div>
  );
};

const Wall: React.FC<{ x: number; y: number; start: number; end?: number; label: string }> = ({ x, y, start, end = INF, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 5, top: y, width: 10, height: 140 * ease(f, start, 10), borderRadius: 5, background: RED }} />
      <Label x={x} y={y + 145} start={start + 4} size={52} color={RED}>{label}</Label>
    </>
  );
};

// ---------- question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; sz?: number; start?: number; m1?: number; m2?: number; m3?: number; v?: boolean }> = ({ y = 150, sz = 50, start = 0, m1 = INF, m2 = INF, m3 = INF, v = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      What is the sum of all terms of the sequence {mk(m1, '7, 11, 15, 19, …')} that are {mk(m2, 'less than 500')} and are {mk(m3, 'multiples of 3')}?
    </div>
  );
};
const CHOICES = ['10200', '10455', '10710', '10965', '20910'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; greenAt?: number }> = ({ x, y, size, starts = [0, 0, 0, 0, 0], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 8), background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: a long ribbon, a few "?" ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shift = f * 3;
  const qs = [4, 5, 8, 10].map((k, i) => ({ k, t: at(scene, 0, 0.35 + i * 0.12) }));
  return (
    <>
      {[0, 1].map((r) => (
        <div key={r} style={{ position: 'absolute', left: -shift - (r ? 85 : 0), top: 280 + r * 190, width: 2720, display: 'flex', gap: 20 }}>
          {range(16).map((k) => {
            const q = qs.find((o) => o.k === k + r * 1);
            const on = !!q && f >= q.t;
            return (
              <div key={k} style={{ flex: '0 0 150px', height: 100, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${on ? VIO : '#c9cfe0'}`, background: on ? '#fff' : '#f1f3f9', color: VIO, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on ? '?' : ''}</div>
            );
          })}
        </div>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [100, 330, 560, 790];
  const tx = [7, 11, 15, 19];
  return (
    <>
      <QCard start={0} m1={L(1, 0.4)} m2={L(2, 0.3)} m3={L(2, 0.6)} />
      {tx.map((n, i) => <Tile key={n} x={xs[i]} y={400} start={L(1, 0.5 + i * 0.1)}>{n}</Tile>)}
      <Label x={1010} y={410} start={L(1, 0.9)} size={64} center={false}>…</Label>
      <Chip x={100} y={560} start={L(2, 0.3)} color={VIO} soft size={52}>less than 500</Chip>
      <Chip x={620} y={560} start={L(2, 0.6)} color={VIO} soft size={52}>multiple of 3</Chip>
      <Chip x={1200} y={560} start={L(2, 0.9)} color={GRN} size={52}>sum = ?</Chip>
      <ChoiceRow x={100} y={700} size={52} starts={[L(3, 0.25), L(3, 0.75), L(4, 0.25), L(4, 0.75), L(5, 0.25)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [100, 400, 700, 1000, 1300];
  const tx = [7, 11, 15, 19, 23];
  return (
    <>
      {tx.map((n, i) => <Tile key={n} x={xs[i]} y={300} start={0}>{n}</Tile>)}
      {[0, 1, 2, 3].map((i) => <Hop key={i} x1={xs[i] + 75} x2={xs[i + 1] + 75} y={290} start={L(0, 0.25 + i * 0.17)}>+4</Hop>)}
      <Chip x={100} y={560} start={L(1, 0.3)} color={VIO} soft size={56}>under 500</Chip>
      <Chip x={620} y={560} start={L(1, 0.65)} color={GRN} soft size={56}>divided by 3, nothing left over</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} sz={48} m1={0} m2={0} m3={0} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: find the new list ----------
const SX = (k: number) => 80 + k * 190;
const Find: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const row = [7, 11, 15, 19, 23, 27];
  const st = [L(0, 0.2), L(0, 0.45), L(0, 0.72), L(1, 0.25), L(1, 0.5), L(1, 0.75)];
  const cr = [st[0] + 8, st[1] + 8, INF, st[3] + 8, st[4] + 8, INF];
  const lt = [INF, INF, st[2] + 8, INF, INF, st[5] + 8];
  return (
    <>
      <div style={{ opacity: 1 - ease(useCurrentFrame(), L(2, 0), 8) }}>
        {row.map((n, i) => <Tile key={n} x={SX(i)} y={200} start={st[i]} cross={cr[i]} lit={lt[i]} end={L(2, 0)}>{n}</Tile>)}
      </div>
      {/* L2: from a lit stop */}
      <Tile x={80} y={200} start={L(2, 0)} lit={0} end={L(3, 0)}>15</Tile>
      <Chip x={330} y={210} start={L(2, 0.25)} end={L(3, 0)} color={RED} soft size={56}>+4 ✗</Chip>
      <Chip x={640} y={210} start={L(2, 0.5)} end={L(3, 0)} color={RED} soft size={56}>+8 ✗</Chip>
      <Chip x={950} y={210} start={L(2, 0.75)} end={L(3, 0)} color={OK} size={56}>+12 ✓</Chip>
      {/* L3: the new list */}
      {[15, 27, 39].map((n, i) => <Tile key={n} x={280 + i * 380} y={420} start={L(3, 0.45 + i * 0.12)} lit={0}>{n}</Tile>)}
      {[0, 1].map((i) => <Hop key={i} x1={355 + i * 380} x2={735 + i * 380} y={410} start={L(3, 0.7 + i * 0.1)} color={OK}>+12</Hop>)}
      <Label x={1550} y={430} start={L(3, 0.8)} size={64} center={false}>…</Label>
    </>
  );
};

// ---------- solution 1: how many ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const N = 41, X0 = 130, DX = 41;
  const gate = L(2, 0);
  const dotT = (k: number) => L(2, 0.3 + (k / 40) * 0.35);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, gate, 8) }}>
        <Eq x={100} y={170} parts={[['500 − 15 = 485', L(0, 0.2)]]} end={gate} />
        <Eq x={100} y={290} parts={[['40 · 12 = 480', L(0, 0.6)]]} end={gate} />
        <Eq x={100} y={470} parts={[['15 + 480 = 495', L(1, 0.2)]]} lastColor={OK} end={gate} />
        <Label x={880} y={470} start={L(1, 0.5)} size={64} color={OK} center={false}>✓</Label>
        <Tile x={1000} y={450} start={L(1, 0.2)} lit={L(1, 0.5)} end={gate}>495</Tile>
        <Wall x={1230} y={420} start={L(1, 0.55)} end={gate} label="500" />
        <Tile x={1290} y={450} start={L(1, 0.6)} cross={L(1, 0.85)} end={gate}>507</Tile>
      </div>
      {/* the fence: 40 jumps, 41 stops */}
      {range(40).map((k) => (
        <Hop key={`h${k}`} x1={X0 + k * DX} x2={X0 + (k + 1) * DX} y={500} start={dotT(k)} color={VIO}>{''}</Hop>
      ))}
      {range(N).map((k) => {
        const s = k === 0 ? L(2, 0.25) : dotT(k - 1);
        return f < s ? null : <div key={k} style={{ position: 'absolute', left: X0 + k * DX - 13, top: 500, width: 26, height: 26, borderRadius: 13, background: OK, transform: `scale(${pop(f, s)})` }} />;
      })}
      <Label x={X0 + 20 * DX} y={340} start={L(2, 0.0)} size={64} color={VIO}>40 jumps</Label>
      <Label x={X0 + 20 * DX} y={580} start={L(2, 0.7)} size={64} color={OK}>41 terms</Label>
    </>
  );
};

// ---------- solution 1: the sum ----------
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const big = L(3, 0.15);
  return (
    <>
      {/* L0: balance beam, first and last, middle marked */}
      <div style={{ opacity: 1 - ease(f, L(1, 0), 8) }}>
        <div style={{ position: 'absolute', left: 300, top: 330, width: 1320, height: 14, borderRadius: 7, background: C.ink, opacity: ease(f, L(0, 0.2), 8) }} />
        <div style={{ position: 'absolute', left: 900, top: 346, width: 0, height: 0, borderLeft: '60px solid transparent', borderRight: '60px solid transparent', borderBottom: `100px solid ${VIO}`, opacity: ease(f, L(0, 0.55), 8) }} />
        <Tile x={225} y={215} start={L(0, 0.3)} lit={0}>15</Tile>
        <Tile x={1545} y={215} start={L(0, 0.4)} lit={0}>495</Tile>
        <Label x={960} y={470} start={L(0, 0.6)} size={64} color={VIO}>average</Label>
      </div>
      {/* L1 */}
      <Eq x={100} y={200} parts={[['15 + 495 = 510', L(1, 0.2)]]} />
      <Eq x={100} y={330} parts={[['510 ÷ 2 = 255', L(1, 0.65)]]} lastColor={VIO} />
      {/* L2 */}
      <Eq x={100} y={500} parts={[['41 · 255', L(2, 0.45)]]} end={big} />
      <Chip x={700} y={510} start={L(2, 0.55)} end={big} color={VIO} soft size={52}>count · average</Chip>
      {/* L3 */}
      <Label x={700} y={470} start={big} size={150} color={OK}>10455</Label>
      <ChoiceRow x={100} y={720} size={52} starts={[0, 0, 0, 0, 0]} greenAt={L(3, 0.4)} />
      <Confetti x={700} y={540} start={L(3, 0.85)} seed={5} />
      <Chime start={L(3, 0.85)} />
    </>
  );
};

// ---------- solution 2: pair up the ends ----------
const PX0 = 150, PDX = 40.5, PY = 520;
const px = (k: number) => PX0 + k * PDX;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pairT = (i: number) => (i === 0 ? L(0, 0.35) : i === 1 ? L(1, 0.3) : L(3, 0.1 + (i / 20) * 0.5));
  const arc = (i: number) => {
    const a = px(i), b = px(40 - i), h = Math.min(290, (b - a) * 0.4);
    return { a, b, h };
  };
  const mid = L(3, 0.3);
  return (
    <>
      <svg width={1920} height={900} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(20).map((i) => {
          const { a, b, h } = arc(i);
          const t = pairT(i);
          if (f < t) return null;
          const p = ease(f, t, 14);
          const len = (b - a) * 1.6;
          const dim = i >= 2 && f < L(3, 0) ? 0 : 1;
          const col = i === 0 || i === 1 ? VIO : GRN;
          return <path key={i} d={`M ${a} ${PY} C ${a} ${PY - h * 1.33} ${b} ${PY - h * 1.33} ${b} ${PY}`} fill="none" stroke={col} strokeWidth={i < 2 ? 8 : 4} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={dim} />;
        })}
      </svg>
      {range(41).map((k) => {
        const lit = k === 0 || k === 40 ? L(0, 0.2) : k === 1 || k === 39 ? L(1, 0.2) : INF;
        const isMid = k === 20;
        const on = f >= lit || (isMid && f >= mid);
        return <div key={k} style={{ position: 'absolute', left: px(k) - (on ? 14 : 10), top: PY - (on ? 14 : 10), width: on ? 28 : 20, height: on ? 28 : 20, borderRadius: 14, background: isMid && f >= mid ? RED : on ? VIO : '#c9cfe0' }} />;
      })}
      <Label x={px(0)} y={PY + 30} start={L(0, 0.2)} size={52} color={VIO}>15</Label>
      <Label x={px(40)} y={PY + 30} start={L(0, 0.3)} size={52} color={VIO}>495</Label>
      <Label x={px(1) + 40} y={PY + 100} start={L(1, 0.2)} size={52} color={VIO}>27</Label>
      <Label x={px(39) - 40} y={PY + 100} start={L(1, 0.3)} size={52} color={VIO}>483</Label>
      <Label x={960} y={110} start={L(0, 0.6)} end={L(2, 0)} size={72} color={VIO}>510</Label>
      {/* L2: +12 / -12 */}
      <Chip x={px(0) - 20} y={PY - 140} start={L(2, 0.25)} end={L(3, 0)} color={OK} soft size={52}>+12 →</Chip>
      <Chip x={px(40) - 230} y={PY - 140} start={L(2, 0.5)} end={L(3, 0)} color={RED} soft size={52}>← −12</Chip>
      {/* L3 */}
      <Label x={960} y={120} start={L(3, 0.1)} size={64} color={GRN}>20 pairs</Label>
      <Label x={px(20)} y={PY + 30} start={mid} size={52} color={RED}>alone</Label>
      {/* L4 */}
      <Eq x={100} y={710} parts={[['20 · 510 = 10200', L(4, 0.1)]]} size={56} end={L(5, 0)} />
      <Eq x={900} y={710} parts={[['510 ÷ 2 = 255', L(4, 0.55)]]} size={56} end={L(5, 0)} lastColor={RED} />
      {/* L5 */}
      <Eq x={100} y={710} parts={[['10200 + 255 = 10455', L(5, 0.15)]]} size={72} lastColor={OK} />
      <Chip x={1120} y={720} start={L(5, 0.6)} color={GRN} soft size={52}>round numbers? pair up</Chip>
    </>
  );
};

// ---------- traps ----------
const Fence: React.FC<{ x: number; y: number; n: number; start: number; bad?: number[]; skip?: number }> = ({ x, y, n, start, bad = [], skip = -1 }) => {
  const f = useCurrentFrame();
  const DX = 17;
  return (
    <>
      {range(n).map((k) => {
        const s = start + k * 0.5;
        if (f < s) return null;
        const b = bad.includes(k), sk = k === skip;
        return <div key={k} style={{ position: 'absolute', left: x + k * DX, top: y, width: 12, height: 40, borderRadius: 6, background: b || sk ? RED : OK, opacity: sk ? 0.35 : 1 }} />;
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cw = 890, ch = 345;
  const P = [[60, 118], [970, 118], [60, 478], [970, 478]];
  const starts = [0, L(1, 0), L(2, 0), L(3, 0)];
  const dimOf = (i: number) => (i < 3 && f >= starts[i + 1] - 4 ? 0.38 : 1);
  const hdr = (i: number, v: string) => <Chip x={P[i][0] + 24} y={P[i][1] + 18} start={starts[i]} color={RED} soft size={56}>{'ACDE'[i]}  {v}</Chip>;
  const [ax, ay] = P[0], [bx, by] = P[1], [dx, dy] = P[2], [ex, ey] = P[3];
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Panel key={i} x={P[i][0]} y={P[i][1]} w={cw} h={ch} start={starts[i]} dim={dimOf(i)} />)}
      {hdr(0, '10200')}
      <Fence x={ax + 40} y={ay + 130} n={41} start={L(0, 0.35) } skip={0} />
      <Label x={ax + 40} y={ay + 185} start={L(0, 0.55)} center={false} size={48} color={RED}>40 terms: first one missed</Label>
      <Eq x={ax + 40} y={ay + 250} parts={[['40 · 255 = 10200', L(0, 0.2)]]} size={54} />
      {hdr(1, '10710')}
      <Fence x={bx + 40} y={by + 130} n={42} start={L(1, 0.25)} bad={[41]} />
      <Label x={bx + 40} y={by + 185} start={L(1, 0.45)} center={false} size={48} color={RED}>42 terms: one too many</Label>
      <Eq x={bx + 40} y={by + 250} parts={[['42 · 255 = 10710', L(1, 0.3)]]} size={54} />
      {hdr(2, '10965')}
      <Fence x={dx + 40} y={dy + 130} n={43} start={L(2, 0.25)} bad={[41, 42]} />
      <Label x={dx + 40} y={dy + 185} start={L(2, 0.45)} center={false} size={48} color={RED}>43 terms: two too many</Label>
      <Eq x={dx + 40} y={dy + 250} parts={[['43 · 255 = 10965', L(2, 0.3)]]} size={54} />
      {hdr(3, '20910')}
      <Eq x={ex + 40} y={ey + 120} parts={[['41 · 510 = 20910', L(3, 0.25)]]} size={54} />
      <Chip x={ex + 40} y={ey + 230} start={L(3, 0.6)} color={RED} soft size={52}>no ÷ 2</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [100, 400, 700, 1000];
  return (
    <>
      <Chip x={100} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
      {[8, 13, 18, 23].map((n, i) => <Tile key={n} x={xs[i]} y={380} start={L(0, 0.3 + i * 0.13)}>{n}</Tile>)}
      <Label x={1230} y={390} start={L(0, 0.75)} size={64} center={false}>…</Label>
      {[0, 1, 2].map((i) => <Hop key={i} x1={xs[i] + 75} x2={xs[i + 1] + 75} y={370} start={L(0, 0.55 + i * 0.1)}>+5</Hop>)}
      <Chip x={100} y={570} start={L(1, 0.3)} color={VIO} soft size={56}>less than 200</Chip>
      <Chip x={700} y={570} start={L(1, 0.55)} color={VIO} soft size={56}>multiple of 4</Chip>
      <Chip x={1300} y={570} start={L(1, 0.85)} color={GRN} size={56}>sum = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    {[8, 13, 18, 23].map((n, i) => <Tile key={n} x={100 + i * 300} y={330} start={0}>{n}</Tile>)}
    <Chip x={100} y={570} start={0} color={VIO} soft size={56}>less than 200</Chip>
    <Chip x={700} y={570} start={0} color={VIO} soft size={56}>multiple of 4</Chip>
    <Label x={1230} y={340} start={0} size={64} center={false}>…</Label>
    <Chip x={100} y={700} start={0} color={GRN} size={56}>sum = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = L(2, 0);
  const t0 = [L(0, 0.15), L(0, 0.4), L(0, 0.6), L(0, 0.75), L(0, 0.9)];
  const big = L(5, 0.1);
  return (
    <>
      {[8, 13, 18, 23, 28].map((n, i) => (
        <Tile key={n} x={SX(i)} y={280} start={t0[i]} end={g} lit={i === 0 || i === 4 ? t0[i] + 8 : INF} cross={i > 0 && i < 4 ? t0[i] + 8 : INF}>{n}</Tile>
      ))}
      {[0, 1, 2, 3].map((i) => <Hop key={i} x1={SX(i) + 75} x2={SX(i + 1) + 75} y={270} start={L(1, 0.15 + i * 0.15)} end={g} color={VIO}>+5</Hop>)}
      <Chip x={100} y={460} start={L(1, 0.7)} end={g} color={OK} size={64}>+20</Chip>
      {/* L2: the new list */}
      {[8, 28].map((n, i) => <Tile key={n} x={100 + i * 250} y={230} start={g + 4} lit={0}>{n}</Tile>)}
      <Label x={640} y={240} start={L(2, 0.2)} size={64} center={false}>…</Label>
      <Tile x={760} y={230} start={L(2, 0.25)} lit={0}>188</Tile>
      <Eq x={100} y={520} parts={[['8 + 9 · 20 = 188', L(2, 0.3)]]} end={L(3, 0)} />
      <Chip x={480} y={380} start={L(2, 0.45)} color={VIO} soft size={56}>9 jumps</Chip>
      <Wall x={990} y={200} start={L(2, 0.75)} label="200" />
      <Tile x={1050} y={230} start={L(2, 0.8)} cross={L(2, 0.9)}>208</Tile>
      {/* L3-5 */}
      <Chip x={100} y={380} start={L(3, 0.1)} color={GRN} size={56}>10 terms</Chip>
      <Eq x={100} y={520} parts={[['8 + 188 = 196', L(3, 0.4)]]} />
      <Eq x={100} y={630} parts={[['196 ÷ 2 = 98', L(3, 0.75)]]} lastColor={VIO} />
      <Eq x={100} y={740} parts={[['10 · 98', L(4, 0.1)]]} end={big} />
      <Label x={1300} y={560} start={big} size={150} color={OK}>980</Label>
      <Confetti x={1300} y={600} start={L(5, 0.85)} seed={9} />
      <Chime start={L(5, 0.85)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, L(2, 0), 8) }}>
        <Chip x={100} y={230} start={L(0, 0.15)} color={VIO} soft size={56}>under the limit</Chip>
        <Chip x={100} y={350} start={L(0, 0.3)} color={VIO} soft size={56}>passes the multiple test</Chip>
        {[0, 1, 2].map((i) => <Tile key={i} x={900 + i * 300} y={270} start={L(0, 0.55 + i * 0.1)} lit={0}>{[15, 27, 39][i]}</Tile>)}
        {[0, 1].map((i) => <Hop key={i} x1={975 + i * 300} x2={1275 + i * 300} y={260} start={L(0, 0.75 + i * 0.1)} color={OK}>+12</Hop>)}
        <Eq x={100} y={560} parts={[['(jumps + 1) · average', L(1, 0.25)]]} size={80} lastColor={GRN} />
      </div>
      <SignOff start={L(2, 0.1)} text="Keep stepping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-find': Find,
  'sol1-count': Count,
  'sol1-sum': Sum,
  sol2: Pairs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four stops under "less than 500", a "?" over each. No lit tile, no step, no sum.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which Ones', <span key="m" style={{ color: RED }}>Count?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 90, top: 10, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 999, padding: '4px 34px', fontSize: 56, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>less than 500</div>
      {[7, 11, 15, 19].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 30 + (i % 2) * 320, top: 140 + Math.floor(i / 2) * 230, width: 280, height: 190, boxSizing: 'border-box', borderRadius: 40, border: `8px solid ${VIO}`, background: '#fff', boxShadow: '0 6px 18px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.ink }}>
          {n}
          <div style={{ position: 'absolute', right: -16, top: -30, width: 80, height: 80, borderRadius: 40, background: RED, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
