import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-six-fourth-no-common-factor';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // 2s
const VIO = C.violet; // 3s
const ORG = '#f59e0b'; // 5s
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: 'translateX(-50%)', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; pulse?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, soft = false, pulse = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = pulse ? 1 + 0.04 * Math.sin((f - start) / 5) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start) * k})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 52, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={size + 8} height={size + 8} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- boxes and chips ----------
const BX = [560, 960, 1360];
const BTOP = 380, BBOT = 700, BW = 260;
const BoxFrame: React.FC<{ start: number; labels?: boolean; ring?: number[]; ringAt?: number }> = ({ start, labels = true, ring = [], ringAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      {BX.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - BW / 2, top: BTOP, width: BW, height: BBOT - BTOP, boxSizing: 'border-box', border: `6px solid ${ring.includes(i) && f >= ringAt ? RED : '#b8bfd0'}`, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
          <div style={{ position: 'absolute', left: x - 60, top: BBOT + 6, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: labels ? 1 : 0 }}>{'abc'[i]}</div>
        </div>
      ))}
    </div>
  );
};

const CS = 70; // chip diameter
/** Slot of chip k (of n) in box b, for a colour row group (0 = green, 1 = purple, 2 = orange). */
const slot = (b: number, k: number, n: number, grp: number, solo = false): [number, number] => {
  const base = solo ? 480 : [425, 580, 580][grp];
  if (n === 1) return [BX[b], base + (solo ? 0 : 0)];
  return [BX[b] + (k % 2 ? 40 : -40), base + Math.floor(k / 2) * 75];
};
const tray = (grp: number, i: number): [number, number] => [(grp === 0 ? 620 : 1060) + i * 80, 330];
const colOf = (g: number) => [GRN, VIO, ORG][g];
const digOf = (g: number) => ['2', '3', '5'][g];

type Key = [number, number, number]; // frame, x, y
const Piece: React.FC<{ grp: number; path: Key[]; appear: number; fade?: [number, number]; size?: number; dashed?: boolean; bob?: boolean }> = ({ grp, path, appear, fade, size = CS, dashed = false, bob = false }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  let x = path[0][1], y = path[0][2];
  path.forEach(([t, px, py], i) => {
    if (i === 0) return;
    const e = ease(f, t, 16);
    const [, ox, oy] = path[i - 1];
    if (f >= t) { x = ox + (px - ox) * e; y = oy + (py - oy) * e; }
  });
  const moving = path.some(([t], i) => i > 0 && f >= t && f < t + 16);
  if (bob && !moving && path.length === 1) y += 6 * Math.sin((f + x) / 9);
  const o = (fade ? 1 - (1 - fade[1]) * ease(f, fade[0], 10) : 1);
  const c = colOf(grp);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: dashed ? '#fff' : c, border: dashed ? `5px dashed ${c}` : 'none', color: dashed ? c : '#fff', fontSize: Math.round(size * 0.69), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, appear))})`, opacity: o * ease(f, appear, 6), boxShadow: dashed ? 'none' : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {digOf(grp)}
    </div>
  );
};

/** Tuple of counts written above the boxes: sequence of [frame, counts]. */
const TupleRow: React.FC<{ y: number; seq: [number, number[]][]; color: string; size?: number; red?: [number, number][] }> = ({ y, seq, color, size = 76 }) => {
  const f = useCurrentFrame();
  let k = -1;
  seq.forEach(([t], i) => { if (f >= t) k = i; });
  if (k < 0) return null;
  const [t0, v] = seq[k];
  return (
    <div style={{ opacity: ease(f, t0, 8) }}>
      {v.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: BX[i] - 70, top: y, width: 140, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{n}</div>
      ))}
      <div style={{ position: 'absolute', left: BX[0] - 170, top: y - 4, fontSize: size + 8, fontWeight: 300, color: MET }}>(</div>
      <div style={{ position: 'absolute', left: BX[2] + 130, top: y - 4, fontSize: size + 8, fontWeight: 300, color: MET }}>)</div>
    </div>
  );
};

/** Chips for a distribution, dropped from the tray (or already in place), as Pieces. */
const dropChips = (grp: number, counts: number[], start: number, prefix: string, from?: 'tray') => {
  const out: React.ReactNode[] = [];
  let i = 0;
  counts.forEach((n, b) => {
    for (let k = 0; k < n; k++) {
      const [sx, sy] = slot(b, k, n, grp);
      const [tx, ty] = tray(grp, i);
      out.push(<Piece key={`${prefix}${grp}${b}${k}`} grp={grp} appear={start} path={from ? [[start, tx, ty], [start + 2 + i * 3, sx, sy]] : [[start, sx, sy]]} />);
      i++;
    }
  });
  return out;
};

// mini triple of cells
const MW = 62, MG = 6;
const Mini: React.FC<{ x: number; y: number; v: number[]; start: number; color?: string; grey?: boolean; ring?: boolean; strike?: boolean; size?: number }> = ({ x, y, v, start, color = GRN, grey = false, ring = false, strike = false, size = MW }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = 3 * size + 2 * MG;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size + 4, opacity: ease(f, start, 6) * (grey ? 0.5 : 1), transform: `scale(${0.85 + 0.15 * Math.min(1, pop(f, start))})` }}>
      {ring && <div style={{ position: 'absolute', left: -12, top: -12, width: w + 24, height: size + 28, border: `6px solid ${RED}`, borderRadius: 22, boxSizing: 'border-box' }} />}
      {v.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: i * (size + MG), top: 0, width: size, height: size, borderRadius: 14, background: n ? (grey ? MET : color) : NEU, color: n ? '#fff' : MET, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      ))}
      {strike && <div style={{ position: 'absolute', left: -8, top: size / 2 - 3, width: w + 16, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};
const miniW = 3 * MW + 2 * MG;

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const QTEXT = (sz: number, on0 = INF, on1 = INF) => (
  <>
    How many <Mark on={on0}>ordered</Mark> triples <Tex tex="(a, b, c)" size={sz} /> of positive integers satisfy <Tex tex="abc = 6^4" size={sz} /> and <Mark on={on1}><Tex tex="\gcd(a, b, c) = 1" size={sz} /></Mark>?
  </>
);
const CHOICES: [string, string][] = [['A', '81'], ['B', '144'], ['C', '196'], ['D', '216'], ['E', '225']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number; good?: number; goodAt?: number }> = ({ cx, y, size, pulses = [], start = 0, good = -1, goodAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const g = i === good && f >= goodAt;
        const gp = g ? 1 + 0.08 * Math.sin(Math.min(1, (f - goodAt) / 20) * Math.PI) : 1;
        return (
          <div key={l} style={{ background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: g ? '#fff' : VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Eq x={960} y={95} tex={T`a \times b \times c = 6^4`} start={2} size={92} />
      <Win from={L1}>
        <Pillx x={330} y={270} start={at(scene, 1, 0.35)} color={GRN} size={52} pulse>MOST?</Pillx>
        <Pillx x={1620} y={270} start={at(scene, 1, 0.45)} color={VIO} size={52} pulse>ONLY A FEW?</Pillx>
      </Win>
      <BoxFrame start={6} />
      {[0, 1, 2, 3].map((i) => <Piece key={`g${i}`} grp={0} appear={8 + i * 3} path={[[0, tray(0, i)[0], 330]]} bob />)}
      {[0, 1, 2, 3].map((i) => <Piece key={`p${i}`} grp={1} appear={14 + i * 3} path={[[0, tray(1, i)[0], 330]]} bob />)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.05, 0.4, 0.75].map((t) => at(scene, 3, t)).concat([0.05, 0.5].map((t) => at(scene, 4, t)));
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={58} start={0}>{QTEXT(58, at(scene, 1, 0.4), at(scene, 2, 0.3))}</QCard>
      <ChoiceRow cx={960} y={520} size={80} start={at(scene, 3, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={540} y={250} tex={T`(16,\ 81,\ 1)`} start={at(scene, 0, 0.3)} size={92} />
        <Eq x={960} y={250} tex={T`\neq`} start={at(scene, 0, 0.6)} size={100} color={RED} />
        <Eq x={1380} y={250} tex={T`(81,\ 16,\ 1)`} start={at(scene, 0, 0.7)} size={92} />
        <Label x={960} y={450} start={at(scene, 0, 0.8)} size={64} color={VIO} weight={900}>ordered: both count</Label>
      </Win>
      <Win from={L1}>
        <Eq x={960} y={230} tex={T`\gcd(a, b, c) = 1`} start={at(scene, 1, 0.1)} size={104} />
        <Label x={960} y={430} start={at(scene, 1, 0.45)} size={64} color={GRN} weight={900} w={1500}>no number bigger than 1 divides all three</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48}>{QTEXT(48)}</QCard>
    <ChoiceRow cx={680} y={520} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: primes ----------
const RuleCard: React.FC<{ x: number; y: number; w: number; sz: number; start: number }> = ({ x, y, w, sz, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '16px 28px', textAlign: 'center', fontSize: sz, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, start, 10), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>At least one number gets <span style={{ color: GRN, fontWeight: 900 }}>no 2s</span></div>
      <div>…and <span style={{ color: VIO, fontWeight: 900 }}>no 3s</span></div>
    </div>
  );
};

const SolPrimes: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const gTray = [0, 1, 2, 3].map((i) => tray(0, i));
  const d2: number[] = [3, 1, 0], d3: number[] = [2, 1, 1];
  // destination of green chip i for a distribution
  const dest = (counts: number[]) => {
    const r: [number, number][] = [];
    counts.forEach((n, b) => { for (let k = 0; k < n; k++) r.push(slot(b, k, n, 0)); });
    return r;
  };
  const D2 = dest(d2), D3 = dest(d3);
  return (
    <>
      <Eq x={960} y={118} tex={T`6^4 = (2 \times 3)^4 = 2^4 \times 3^4`} start={at(scene, 0, 0.2)} size={80} />
      <Win from={L1} to={L4}>
        <BoxFrame start={L1} />
        {gTray.map(([tx, ty], i) => (
          <Piece key={`g${i}`} grp={0} appear={at(scene, 1, 0.45 + 0.04 * i)}
            path={[[0, tx, ty], [L2 + 4 + i * 3, D2[i][0], D2[i][1]], [L3 + 4 + i * 3, D3[i][0], D3[i][1]]]} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Piece key={`p${i}`} grp={1} appear={at(scene, 1, 0.6 + 0.04 * i)} path={[[0, tray(1, i)[0], 330], [L2 + 2, 1560 + i * 80, 330]]} fade={[L2 + 2, 0.15]} />
        ))}
        <Win from={L2} to={L3}>
          <TupleRow y={295} color={GRN} seq={[[L2 + 20, [3, 1, 0]]]} size={68} />
          <Label x={BX[2]} y={232} start={at(scene, 2, 0.6)} size={48} color={C.muted}>maybe none</Label>
        </Win>
        <Win from={L3}>
          <TupleRow y={295} color={GRN} seq={[[L3 + 22, [2, 1, 1]]]} size={68} />
          <Pillx x={960} y={215} start={at(scene, 3, 0.5)} color={RED} size={48}>2 divides all three!</Pillx>
          <Cross x={1530} y={560} start={at(scene, 3, 0.7)} size={110} />
        </Win>
      </Win>
      <Win from={L4}>
        <RuleCard x={260} y={270} w={1400} sz={76} start={L4} />
      </Win>
    </>
  );
};

// ---------- solution 1: list ----------
const LX = 60, MX = 440;
const ROWS = [255, 375, 515, 630];
const SolList: SceneComponent = ({ scene }) => {
  const mx = (k: number) => MX + k * (miniW + 24);
  const badge = (x: number, y: number, n: number, s: number) => (
    <Pillx x={x} y={y} start={s} color={OK} size={52}>{`×${n}`}</Pillx>
  );
  const lab = (y: number, t: string, s: number, color = GRN) => (
    <Label x={LX + 150} y={y + 4} start={s} size={60} color={color} weight={900}>{t}</Label>
  );
  const A = [[4, 0, 0], [0, 4, 0], [0, 0, 4]];
  const B = [[3, 1, 0], [3, 0, 1], [1, 3, 0], [0, 3, 1], [1, 0, 3], [0, 1, 3]];
  const Cc = [[2, 2, 0], [2, 0, 2], [0, 2, 2]];
  const L = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Label x={560} y={150} start={L(0, 0.2)} size={52} color={C.ink} weight={900}>Share 4 twos: someone gets none</Label>
      <RuleCard x={1200} y={95} w={680} sz={38} start={0} />
      {lab(ROWS[0], '(4,0,0)', L(1, 0.1))}
      {A.map((v, k) => <Mini key={k} x={mx(k)} y={ROWS[0]} v={v} start={L(1, 0.25 + 0.2 * k)} />)}
      {badge(mx(3) + 75, ROWS[0], 3, L(1, 0.85))}
      {lab(ROWS[1], '(3,1,0)', L(2, 0.05))}
      {B.map((v, k) => <Mini key={k} x={mx(k) - (k >= 0 ? 0 : 0)} y={ROWS[1]} v={v} start={L(2, 0.3 + 0.1 * k)} />)}
      <Label x={LX + 150} y={ROWS[1] + 74} start={L(2, 0.5)} size={40} color={C.ink}>3 × 2 = 6</Label>
      {badge(mx(6) + 55, ROWS[1], 6, L(2, 0.92))}
      {lab(ROWS[2], '(2,2,0)', L(3, 0.05))}
      {Cc.map((v, k) => <Mini key={k} x={mx(k)} y={ROWS[2]} v={v} start={L(3, 0.25 + 0.2 * k)} />)}
      {badge(mx(3) + 75, ROWS[2], 3, L(3, 0.8))}
      <Label x={LX + 150} y={ROWS[3] + 4} start={L(4, 0.05)} size={60} color={MET} weight={900}>(2,1,1)</Label>
      <Mini x={mx(0)} y={ROWS[3]} v={[2, 1, 1]} start={L(4, 0.05)} grey strike />
      <Cross x={mx(0) + miniW + 70} y={ROWS[3] + 33} start={L(4, 0.1)} size={80} />
      <Label x={mx(2) + 230} y={ROWS[3] + 2} start={L(4, 0.15)} size={52} color={RED} weight={900}>every number gets a 2</Label>
      <Label x={960} y={ROWS[3] + 80} start={L(4, 0.55)} size={44} color={C.muted} weight={700}>all the ways to split 4: 4+0+0 · 3+1+0 · 2+2+0 · 2+1+1</Label>
      <Eq x={960} y={745} tex={T`3 + 6 + 3 = 12`} start={L(5, 0.15)} size={72} color={OK} />
    </>
  );
};

// ---------- solution 1: multiply ----------
const SolMul: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(2), L3 = L(3), L4 = L(4);
  const gridDots: React.ReactNode[] = [];
  for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) {
    gridDots.push(<GridDot key={`${r}-${c}`} x={780 + c * 33 + 16} y={300 + r * 33 + 16} start={L(1, 0.1 + 0.6 * (r / 12))} />);
  }
  return (
    <>
      <Win from={0} to={L2}>
        <Pillx x={500} y={160} start={L(0, 0.2)} color={GRN} size={64}>2s: 12 ways</Pillx>
        <Pillx x={1420} y={160} start={L(0, 0.5)} color={VIO} size={64}>3s: 12 ways</Pillx>
        <Win from={L(1)}>
          <div style={{ position: 'absolute', left: 770, top: 290, width: 12 * 33 + 20, height: 12 * 33 + 20, border: `5px solid ${C.line}`, borderRadius: 14, boxSizing: 'border-box' }} />
          {gridDots}
          <Label x={620} y={470} start={L(1, 0.2)} size={52} color={GRN} weight={900} w={260}>12 splits of 2s</Label>
          <Label x={1300} y={470} start={L(1, 0.3)} size={52} color={VIO} weight={900} w={260}>12 splits of 3s</Label>
          <Label x={960} y={740} start={L(1, 0.5)} size={60} weight={900}>any goes with any</Label>
        </Win>
      </Win>
      <Win from={L2} to={L3}>
        <BoxFrame start={L2} labels={false} />
        <TupleRow y={185} color={GRN} seq={[[L(2, 0.1), [4, 0, 0]]]} size={64} />
        <TupleRow y={265} color={VIO} seq={[[L(2, 0.2), [0, 3, 1]]]} size={64} />
        {[0, 1, 2].map((b) => <div key={b} />)}
        <Eq x={BX[0]} y={470} tex={T`2^4 = 16`} start={L(2, 0.45)} size={60} color={GRN} />
        <Eq x={BX[1]} y={470} tex={T`3^3 = 27`} start={L(2, 0.55)} size={60} color={VIO} />
        <Eq x={BX[2]} y={470} tex={T`3^1 = 3`} start={L(2, 0.65)} size={60} color={VIO} />
        <Eq x={780} y={740} tex={T`16 \times 27 \times 3 = 1296 = 6^4`} start={L(2, 0.75)} size={60} />
        <Tick x={1570} y={745} start={L(2, 0.9)} size={46}>gcd = 1</Tick>
      </Win>
      <Win from={L3}>
        <Eq x={800} y={330} tex={T`12 \times 12 =`} start={L3 + 2} size={150} />
        <Win from={L4}>
          <Eq x={1450} y={330} tex={T`144`} start={L(4, 0.1)} size={170} color={OK} />
          <Confetti x={1450} y={400} start={L(4, 0.1)} seed={5} />
        </Win>
        <ChoiceRow cx={960} y={640} size={64} start={L(4, 0.2)} good={1} goodAt={L(4, 0.3)} />
        <Chime at={lineEnd(scene, 4)} />
      </Win>
    </>
  );
};
const GridDot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: '50%', background: `linear-gradient(135deg, ${GRN} 50%, ${VIO} 50%)`, opacity: ease(f, start, 5) }} />;
};

// ---------- solution 2 ----------
const RX = 160, RY0 = 190, RS = 620; // rectangle
const CR = 156, CD = 215, CY = RY0 + RS / 2;
const C1 = RX + RS / 2 - CD / 2, C2 = RX + RS / 2 + CD / 2;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const L3 = L(3), L9 = L(9), L11 = L(11), L12 = L(12);
  const circ = (cx: number, color: string, start: number, fill: string) => {
    const e = ease(f, start, 14);
    return f >= start ? <div style={{ position: 'absolute', left: cx - CR, top: CY - CR, width: 2 * CR, height: 2 * CR, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${color}`, background: fill, opacity: e, transform: `scale(${0.8 + 0.2 * e})` }} /> : null;
  };
  const flash = f >= L(7) && f < L(8) + 40 ? 0.5 + 0.5 * Math.sin((f - L(7)) / 3) : f >= L(8) + 40 ? 0.4 : 0;
  const barW = 1400;
  return (
    <>
      <Win from={0} to={L3}>
        <Label x={960} y={150} start={L(0, 0.2)} size={68} weight={900}>All triples − bad triples</Label>
        <Win from={L(1)}>
          {[[2, 1, 1], [1, 2, 1], [1, 1, 2]].map((v, k) => <Mini key={k} x={960 - miniW / 2 + (k - 1) * (miniW + 80)} y={290} v={v} start={L(1, 0.3 + 0.2 * k)} />)}
          <Label x={960} y={400} start={L(1, 0.75)} size={56} color={GRN} weight={900}>3 arrangements</Label>
        </Win>
        <Win from={L(2)}>
          <Eq x={600} y={520} tex={T`12 + 3 = 15`} start={L(2, 0.15)} size={96} color={GRN} />
          <Label x={600} y={640} start={L(2, 0.2)} size={52} color={GRN} weight={900}>ways for the 2s</Label>
          <Pillx x={1400} y={540} start={L(2, 0.6)} color={VIO} size={68}>3s: 15 ways</Pillx>
        </Win>
      </Win>
      <Win from={L3} to={L11}>
        <div style={{ position: 'absolute', left: RX, top: RY0, width: RS, height: RS, boxSizing: 'border-box', border: `8px solid ${C.ink}`, borderRadius: 24, background: '#fff', opacity: ease(f, L3, 10) }} />
        <Label x={RX + RS / 2} y={RY0 + 18} start={L3 + 6} size={52} weight={900}>all 225 triples</Label>
        {circ(C1, GRN, L(4, 0.35), 'rgba(12,194,129,0.14)')}
        {circ(C2, VIO, L(6, 0.15), 'rgba(123,97,255,0.14)')}
        {f >= L(7) && f < L9 && <div style={{ position: 'absolute', left: (C1 + C2) / 2 - (2 * CR - CD) / 2, top: CY - 110, width: 2 * CR - CD, height: 220, borderRadius: '50%', background: RED, opacity: 0.55 * flash }} />}
        <Win from={L3} to={L9}>
          <Eq x={1380} y={175} tex={T`15 \times 15 = 225`} start={L(3, 0.3)} size={80} />
        </Win>
        <Win from={L(4)} to={L9}>
          <Label x={1380} y={285} start={L(4, 0.2)} size={48} color={GRN} weight={900}>2 divides all three</Label>
          <Eq x={1380} y={345} tex={T`(2,1,1):\ 3 \times 15 = 45`} start={L(5, 0.3)} size={60} color={GRN} />
        </Win>
        <Win from={L(6)} to={L9}>
          <Label x={1380} y={455} start={L(6, 0.15)} size={48} color={VIO} weight={900}>3 divides all three</Label>
          <Eq x={1380} y={515} tex={T`15 \times 3 = 45`} start={L(6, 0.5)} size={60} color={VIO} />
        </Win>
        <Win from={L(7)} to={L(8)}>
          <Label x={1380} y={640} start={L(7, 0.2)} size={56} color={RED} weight={900}>thrown out twice!</Label>
        </Win>
        <Win from={L(8)} to={L9}>
          <Label x={1380} y={625} start={L(8, 0.1)} size={48} color={RED} weight={900}>6 divides all three</Label>
          <Eq x={1380} y={690} tex={T`3 \times 3 = 9,\ +9`} start={L(8, 0.4)} size={60} color={RED} />
        </Win>
        <Win from={L9}>
          <Eq x={1380} y={290} tex={T`225 - 45 - 45 = 135`} start={L9 + 4} size={80} />
          <Eq x={1380} y={470} tex={T`135 + 9 = 144`} start={L(10, 0.2)} size={80} color={OK} />
          <Tick x={1380} y={640} start={L(10, 0.6)} size={60}>It matches!</Tick>
        </Win>
      </Win>
      <Win from={L11} to={L12}>
        <div style={{ position: 'absolute', left: 960 - barW / 2, top: 360, width: barW, height: 120, borderRadius: 30, background: NEU, overflow: 'hidden' }}>
          <div style={{ width: barW * (144 / 225) * ease(f, L(11, 0.15), 30), height: '100%', background: OK }} />
        </div>
        <div style={{ position: 'absolute', left: 960 - 3, top: 330, width: 6, height: 180, background: C.ink, opacity: ease(f, L(11, 0.4), 8) }} />
        <Label x={960} y={285} start={L(11, 0.4)} size={44} color={C.muted}>halfway</Label>
        <Eq x={960} y={540} tex={T`144 \text{ of } 225`} start={L(11, 0.3)} size={100} />
        <Pillx x={960} y={700} start={L(11, 0.75)} color={OK} size={80}>most!</Pillx>
      </Win>
      <Win from={L12}>
        <Card x={260} y={270} w={1400} h={300} start={L12} color={GRN} />
        <Label x={960} y={320} start={L12 + 8} size={64} weight={900} w={1250}>Pick this when the bad cases are easier to count than the good ones.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; head: string; children: React.ReactNode }> = ({ from, to = INF, head, children }) => (
  <Win from={from} to={to}>
    <Card x={160} y={165} w={1600} h={640} start={from} color={RED} />
    <Pillx x={500} y={190} start={from + 4} color={RED} size={64}>{head}</Pillx>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard from={0} to={L(1)} head="Choice E · 225">
        <Eq x={960} y={340} tex={T`15 \times 15 = 225`} start={L(0, 0.2)} size={110} />
        <Label x={960} y={520} start={L(0, 0.55)} size={60} color={RED} weight={900}>counts every triple, ignores gcd = 1</Label>
      </TrapCard>
      <TrapCard from={L(1)} to={L(3)} head="Choice D · 216">
        <Eq x={960} y={320} tex={T`225 - 9 = 216`} start={L(1, 0.2)} size={110} />
        <Label x={960} y={470} start={L(1, 0.55)} size={52} color={RED} weight={900}>only removes: 6 divides all three</Label>
        <Pillx x={620} y={600} start={L(2, 0.35)} color={GRN} soft size={46}>missed: 2 divides all: 45</Pillx>
        <Pillx x={1330} y={600} start={L(2, 0.55)} color={VIO} soft size={46}>missed: 3 divides all: 45</Pillx>
      </TrapCard>
      <TrapCard from={L(3)} to={L(5)} head="Choice C · 196">
        <Eq x={960} y={290} tex={T`14 \times 14 = 196`} start={L(3, 0.2)} size={104} />
        <Eq x={960} y={420} tex={T`14 = 15 - 1`} start={L(3, 0.6)} size={84} />
        <Win from={L(4)}>
          <Mini x={960 - miniW / 2 - (miniW + 80)} y={590} v={[2, 1, 1]} start={L(4, 0.2)} strike />
          <Mini x={960 - miniW / 2} y={590} v={[1, 2, 1]} start={L(4, 0.35)} ring />
          <Mini x={960 - miniW / 2 + (miniW + 80)} y={590} v={[1, 1, 2]} start={L(4, 0.45)} ring />
          <Label x={960} y={690} start={L(4, 0.6)} size={44} color={RED} weight={900}>only one crossed out, two still count as bad</Label>
        </Win>
      </TrapCard>
      <TrapCard from={L(5)} head="Choice A · 81">
        <Eq x={960} y={290} tex={T`9 \times 9 = 81`} start={L(5, 0.2)} size={110} />
        <Eq x={960} y={430} tex={T`9 = 12 - 3`} start={L(5, 0.45)} size={90} />
        {[[4, 0, 0], [0, 4, 0], [0, 0, 4]].map((v, k) => <Mini key={k} x={960 - miniW / 2 + (k - 1) * (miniW + 80)} y={590} v={v} start={L(5, 0.6 + 0.08 * k)} strike />)}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <QCard x={60} y={170} w={w} sz={sz}>
    How many ordered triples of positive integers have <Tex tex="abc = 400" size={sz} /> and <Tex tex="\gcd(a, b, c) = 1" size={sz} />?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={64} />
    <Eq x={960} y={470} tex={T`abc = 400,\quad \gcd(a, b, c) = 1`} start={at(scene, 0, 0.5)} size={100} />
    <Label x={960} y={640} start={at(scene, 1, 0.4)} size={64} color={VIO} weight={900}>How many ordered triples?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L3 = L(3), L4 = L(4);
  return (
    <>
      <Eq x={960} y={122} tex={T`400 = 2^4 \times 5^2`} start={L(0, 0.2)} size={80} />
      <Win from={L(1)} to={L4}>
        <Pillx x={960} y={225} start={L(1, 0.2)} color={GRN} size={52}>2s: 12 ways</Pillx>
      </Win>
      <Win from={L(2)} to={L3}>
        <Mini x={BX[0] - miniW / 2 + 60} y={350} v={[2, 0, 0]} start={L(2, 0.15)} color={ORG} />
        <Pillx x={BX[0] + 360} y={346} start={L(2, 0.3)} color={OK} size={52}>×3</Pillx>
        <Mini x={BX[2] - miniW / 2 - 60} y={350} v={[1, 1, 0]} start={L(2, 0.5)} color={ORG} />
        <Pillx x={BX[2] + 300} y={346} start={L(2, 0.65)} color={OK} size={52}>×3</Pillx>
        <Eq x={960} y={480} tex={T`3 + 3 = 6`} start={L(2, 0.8)} size={100} color={ORG} />
        <Label x={960} y={640} start={L(2, 0.85)} size={56} color={ORG} weight={900}>5s: 6 ways</Label>
      </Win>
      <Win from={L3} to={L4}>
        <BoxFrame start={L3} ring={[2]} ringAt={L(3, 0.5)} />
        <Piece grp={2} appear={L3 + 6} path={[[0, BX[0], 520]]} />
        <Piece grp={2} appear={L3 + 12} path={[[0, BX[1], 520]]} />
        <Piece grp={2} appear={L(3, 0.45)} path={[[0, BX[2], 520]]} dashed />
        <Cross x={BX[2]} y={620} start={L(3, 0.55)} size={90} />
        <Label x={960} y={312} start={L(3, 0.3)} size={48} color={RED} weight={900}>all three need a 5? That is three 5s, and there are only 2</Label>
      </Win>
      <Win from={L4}>
        <Eq x={800} y={330} tex={T`12 \times 6 =`} start={L4 + 2} size={150} />
        <Win from={L(5)}>
          <Eq x={1380} y={330} tex={T`72`} start={L(5, 0.1)} size={170} color={OK} />
          <Confetti x={1380} y={400} start={L(5, 0.1)} seed={9} />
        </Win>
        <Chime at={lineEnd(scene, 5)} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1), L2 = L(2), L3 = L(3);
  return (
    <>
      <Win from={0} to={L2}>
        <Win from={0} to={L1}>
          <Label x={960} y={190} start={L(0, 0.1)} size={60} weight={900} w={1700}>Share each prime's power, one prime at a time</Label>
        </Win>
        <Win from={L1}>
          <Label x={960} y={190} start={L1 + 4} size={60} weight={900} w={1700}>gcd 1: each prime skips at least one number</Label>
          <Pillx x={BX[2]} y={300} start={L(1, 0.4)} color={GRN} size={44} soft>no 2s here</Pillx>
          <Pillx x={BX[1]} y={300} start={L(1, 0.6)} color={VIO} size={44} soft>no 3s here</Pillx>
        </Win>
        <BoxFrame start={L(0, 0.15)} />
        {dropChips(0, [3, 1, 0], L(0, 0.3), 'r')}
        {dropChips(1, [1, 0, 3], L(0, 0.5), 'r')}
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Pillx x={560} y={280} start={L(2, 0.15)} color={GRN} size={72}>2s: 12 ways</Pillx>
        <Eq x={960} y={290} tex={T`\times`} start={L(2, 0.3)} size={110} />
        <Pillx x={1360} y={280} start={L(2, 0.45)} color={VIO} size={72}>3s: 12 ways</Pillx>
        <Label x={960} y={470} start={L(2, 0.6)} size={64} weight={900}>multiply the counts across the primes</Label>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-primes': SolPrimes,
  'sol1-list': SolList,
  'sol1-multiply': SolMul,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- thumbnail ----------
const TC: React.FC<{ x: number; y: number; g: number; s?: number; rot?: number }> = ({ x, y, g, s = 62, rot = 0 }) => (
  <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: colOf(g), color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg)`, boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>{digOf(g)}</div>
);
export const Thumb: React.FC = () => {
  const bx = [110, 330, 550];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>225?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: 330, top: -4, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontWeight: 900 }}>
          <Tex tex="abc = 6^4" size={104} />
        </div>
        {[[230, 190, 0, 8], [430, 170, 1, -10]].map(([x, y, g, r], i) => <TC key={i} x={x} y={y} g={g} rot={r} />)}
        {bx.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x - 92, top: 250, width: 184, height: 240, boxSizing: 'border-box', border: '6px solid #b8bfd0', borderRadius: 24, background: '#fff' }} />
        ))}
        {[[bx[0] - 34, 300, 0], [bx[0] + 34, 300, 0], [bx[0], 380, 1], [bx[1], 340, 0], [bx[2] - 34, 340, 1], [bx[2] + 34, 340, 1]].map(([x, y, g], i) => <TC key={i} x={x} y={y} g={g} s={58} />)}
        {bx.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 30, top: 492, width: 60, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{'abc'[i]}</div>)}
        <div style={{ position: 'absolute', left: 330, top: 548, transform: 'translateX(-50%)', background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>gcd = 1</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
