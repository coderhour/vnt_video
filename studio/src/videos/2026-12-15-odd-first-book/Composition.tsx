import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-15-odd-first-book';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const CHIMEF = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const INK = '#333333';
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const BLU = '#3c83f6';
const T = String.raw;
const LATE = 1e9;
const TRX = [160, 560, 960];
const rowX = (b: number) => 160 + 150 * (b - 1);
const numCol = (b: number) => (b % 2 === 1 ? PUR : INK);

// ---------- generic helpers ----------
const H: React.FC<{ t?: number; out?: number; children?: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 46, center, w, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.18, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; t: number; out?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, t, out, size = 46, color = INK, border, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 26px', fontSize: size, fontWeight: 800, color, lineHeight: 1.22, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>{children}</div>
  </H>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={Math.max(0, s)} durationInFrames={60} layout="none">
    <Audio src={CHIMEF} volume={0.3} />
  </Sequence>
);
const sm = (x: number) => interpolate(x, [0, 1], [0, 1], clamp) ** 2 * (3 - 2 * Math.min(1, Math.max(0, x)));
const sstep = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
void sm;

// ---------- book tile ----------
type TileP = { x: number; y: number; w: number; h: number; n?: number; border?: string; bw?: number; dashed?: boolean; glow?: string; op?: number; sc?: number; numColor?: string; fs?: number; bg?: string };
const Tile: React.FC<TileP> = ({ x, y, w, h, n, border = '#cfd4e4', bw = 4, dashed, glow, op = 1, sc = 1, numColor, fs = 56, bg = '#fff' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, background: dashed ? 'transparent' : bg, border: `${bw}px ${dashed ? 'dashed' : 'solid'} ${border}`, boxShadow: glow ? `0 0 0 6px ${glow}55, 0 0 28px ${glow}` : dashed ? undefined : '0 4px 12px rgba(30,40,80,0.10)', opacity: op, transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: numColor ?? (n ? numCol(n) : INK), lineHeight: 1 }}>
    {!dashed && <div style={{ position: 'absolute', left: 9, top: 9, bottom: 9, width: 6, borderRadius: 3, background: '#e6e9f3' }} />}
    {!dashed && n}
  </div>
);
const Bub: React.FC<{ cx: number; cy: number; label: string; sc?: number; op?: number; color?: string }> = ({ cx, cy, label, sc = 1, op = 1, color = BLU }) => (
  <div style={{ position: 'absolute', left: cx - 33, top: cy - 33, width: 66, height: 66, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, transform: `scale(${sc})`, opacity: op, boxShadow: '0 4px 12px rgba(30,40,80,0.25)', lineHeight: 1 }}>{label}</div>
);

// ---------- the hand-out engine ----------
const D = 26;
const HOLD = 18;
const FLY = 16;
const CH_Y = (idx: number) => 754 - 78 * idx;
const SLOTX = 1410;
type Mv = { b: number; pile: number; t: number; start?: boolean; fac?: number; slot?: number; plain?: boolean; red?: boolean; opts?: number[]; idx?: number; until?: number; appear?: number };
type Fx = { dy?: number; op?: number; border?: string; dashed?: boolean; glow?: string; bw?: number };
type ChipFx = { ring?: string; glow?: string; op?: number };
type Lab = { text: string; color?: string; sc?: number };
type Hover = { b: number; label: string; t: number; out: number };

const Hand: React.FC<{
  n?: number;
  moves: Mv[];
  labels: Lab[];
  rowFx?: (b: number, f: number) => Fx;
  chipFx?: (b: number, f: number) => ChipFx;
  trayHi?: (i: number, f: number) => string | undefined;
  hover?: Hover[];
  showRow?: boolean;
  slotY?: number;
  flash?: boolean;
}> = ({ n = 8, moves, labels, rowFx, chipFx, trayHi, hover = [], showRow = true, slotY = 440, flash = true }) => {
  const f = useCurrentFrame();
  const idxOf = moves.map((m, i) => m.idx ?? moves.filter((o) => o.idx !== undefined && o.pile === m.pile).length + moves.filter((o, j) => o.idx === undefined && o.pile === m.pile && (o.t < m.t || (o.t === m.t && j < i))).length);
  const flashFor = (i: number) => {
    let a = 0;
    if (!flash) return 0;
    moves.forEach((m) => {
      if (m.start || m.plain || m.fac === undefined) return;
      const opts = m.opts ?? moves.filter((o) => o.start && o.t < m.t).map((o) => o.pile);
      if (opts.includes(i)) a = Math.max(a, interpolate(f, [m.t - 18, m.t - 8, m.t + 4, m.t + 12], [0, 1, 1, 0], clamp));
    });
    return a;
  };
  return (
    <>
      {TRX.map((x, i) => {
        const fl = flashFor(i);
        const hi = trayHi?.(i, f);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 320, width: 360, height: 520, boxSizing: 'border-box', borderRadius: 28, background: hi ? `${hi}12` : 'rgba(255,255,255,0.7)', border: `${fl > 0.05 || hi ? 6 : 4}px ${fl > 0.05 ? 'dashed' : 'solid'} ${fl > 0.05 ? GRN : hi ?? '#d5d9e6'}`, boxShadow: fl > 0.05 ? `0 0 ${24 * fl}px ${GRN}` : undefined }} />
        );
      })}
      {labels.map((l, i) => (
        <div key={i} style={{ position: 'absolute', left: TRX[i], top: 270, width: 360, textAlign: 'center', fontSize: 52, fontWeight: 900, color: l.color ?? C.muted, transform: `scale(${l.sc ?? 1})`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{l.text}</div>
      ))}
      {showRow &&
        range(n).map((j) => {
          const b = j + 1;
          const m = moves.find((o) => o.b === b);
          if (m && f >= m.t) return <Tile key={`r${b}`} x={rowX(b)} y={110} w={110} h={130} dashed border="#c9cde0" op={0.7} />;
          const fx = rowFx?.(b, f) ?? {};
          return <Tile key={`r${b}`} x={rowX(b)} y={110 + (fx.dy ?? 0)} w={110} h={130} n={b} border={fx.border} bw={fx.bw} dashed={fx.dashed} glow={fx.glow} op={fx.op ?? 1} fs={64} />;
        })}
      {moves.map((m, i) => {
        if (f < m.t || (m.until !== undefined && f >= m.until)) return null;
        const idx = idxOf[i];
        const rx = rowX(m.b);
        const dy = rowFx?.(m.b, Math.max(0, m.t))?.dy ?? 0;
        const p = Math.min(1, Math.max(0, (f - m.t) / D));
        const a = sstep(p / 0.25);
        const bb = sstep((p - 0.25) / 0.45);
        const c = sstep((p - 0.7) / 0.3);
        const cx0 = rx + 55;
        const cxT = TRX[m.pile] + 180;
        const cx = cx0 + (cxT - cx0) * bb;
        const w = 110 + 190 * a;
        const h = 130 - 60 * a;
        const y0 = 110 + dy;
        const top = y0 + (236 - y0) * a + (CH_Y(idx) - 236) * c;
        const left = cx - w / 2;
        const fx = chipFx?.(m.b, f) ?? {};
        const starter = m.start && !m.plain;
        const border = m.red ? RED : starter ? GRN : fx.ring ?? '#cfd4e4';
        const sc = m.appear !== undefined ? pop(f, m.appear) : 1;
        // bubble
        let bubble: React.ReactNode = null;
        if (m.fac !== undefined) {
          const u = f - (m.t + D);
          const bx = left + w - 8;
          const by = top + 2;
          const popS = pop(f, m.t + 6);
          if (m.slot !== undefined) {
            const sx = SLOTX + 90 * m.slot + 38;
            const sy = slotY + 34;
            if (u < HOLD) bubble = <Bub cx={bx} cy={by} label={`×${m.fac}`} sc={popS} />;
            else if (u < HOLD + FLY) {
              const q = sstep((u - HOLD) / FLY);
              bubble = <Bub cx={bx + (sx - bx) * q} cy={by + (sy - by) * q} label={`×${m.fac}`} />;
            }
          } else if (u < HOLD + 10) bubble = <Bub cx={bx} cy={by} label={`×${m.fac}`} sc={popS} op={u < HOLD ? 1 : 1 - (u - HOLD) / 10} />;
        }
        return (
          <div key={`c${m.b}-${i}`} style={{ opacity: fx.op ?? 1 }}>
            <Tile x={left} y={top} w={w} h={h} n={m.b} border={border} bw={starter || m.red || fx.ring ? 6 : 4} glow={fx.glow} sc={sc} fs={64 - 14 * a} numColor={m.red ? RED : undefined} />
            {starter && a > 0.9 && (
              <div style={{ position: 'absolute', left: left + w - 118, top: top + 15, background: GRN, color: '#fff', borderRadius: 999, padding: '2px 14px', fontSize: 34, fontWeight: 900, lineHeight: 1.2, opacity: ease(f, m.t + D - 6, 8) }}>start</div>
            )}
            {bubble}
          </div>
        );
      })}
      {moves.map((m, i) => {
        if (m.fac === undefined || m.slot === undefined) return null;
        const land = m.t + D + HOLD + FLY;
        if (f < land) return null;
        const s = pop(f, land);
        return (
          <div key={`s${i}`} style={{ position: 'absolute', left: SLOTX + 90 * m.slot, top: slotY, width: 90, textAlign: 'center', fontSize: 58, fontWeight: 900, color: INK, transform: `scale(${0.6 + 0.4 * s})`, whiteSpace: 'nowrap' }}>
            {m.slot > 0 ? '×' : ''}
            {m.fac}
          </div>
        );
      })}
      {hover.map((hv, i) => {
        if (f < hv.t || f >= hv.out) return null;
        return <Bub key={`h${i}`} cx={rowX(hv.b) + 98} cy={112} label={hv.label} sc={pop(f, hv.t)} op={fadeTo(f, hv.out - 8, 0, 8)} />;
      })}
    </>
  );
};

const L3 = (a: string, b: string, c: string): Lab[] => [{ text: a }, { text: b }, { text: c }];
const PILES: Lab[] = L3('pile 1', 'pile 2', 'pile 3');
const KIDS: Lab[] = L3('kid 1', 'kid 2', 'kid 3');
const NAMES: Lab[] = [{ text: 'Ana', color: INK }, { text: 'Ben', color: INK }, { text: 'Cy', color: INK }];
const NAMES_P = (s: number): Lab[] => NAMES.map((l) => ({ ...l, sc: 1 + 0.18 * s }));
const pre = (b: number, pile: number, idx?: number, extra: Partial<Mv> = {}): Mv => ({ b, pile, t: -999, plain: true, idx, ...extra });

// the opening hand-out(s): Ana, Ben, Cy
const HANDS: number[][][] = [
  [[1, 2, 6], [3, 4, 8], [5, 7]],
  [[5, 7], [1, 2, 4, 8], [3, 6]],
  [[5, 6], [7, 8], [1, 2, 3, 4]],
];
const HAND0: Mv[] = HANDS[0].flatMap((set, pile) => set.map((b, idx) => pre(b, pile, idx)));

// ---------- panel helpers ----------
const CASES = [[1, 3, 5], [1, 3, 7], [1, 5, 7]];
const CaseRows: React.FC<{ y?: number; starts: number[]; totals: (number | null)[]; totalVals: number[]; active: number; activeFrom?: number }> = ({ y = 120, starts, totals, totalVals, active, activeFrom = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CASES.map((c, i) => {
        const p = ease(f, starts[i], 12);
        const act = active === i ? ease(f, activeFrom, 10) : 0;
        const tot = totals[i];
        return (
          <div key={i} style={{ position: 'absolute', left: 1400, top: y + 70 * i, width: 480, height: 62, opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 20, background: GRN, opacity: 0.16 * act }} />
            <div style={{ position: 'absolute', left: 14, top: 8, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', lineHeight: 1.3 }}>case {i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 4, fontSize: 52, fontWeight: 900, color: PUR, whiteSpace: 'nowrap', lineHeight: 1.3 }}>{c.join(', ')}</div>
            {tot !== null && f >= tot && <div style={{ position: 'absolute', left: 380, top: 4, fontSize: 52, fontWeight: 900, color: INK, whiteSpace: 'nowrap', lineHeight: 1.3, transform: `scale(${0.7 + 0.3 * pop(f, tot)})` }}>{totalVals[i]}</div>}
          </div>
        );
      })}
    </>
  );
};
const ProdPanel: React.FC<{ start: number; out?: number; label?: string; y?: number; hi?: [number, number][]; result?: { t: number; text: string } }> = ({ start, out, label = 'choices for each book', y = 360, hi = [], result }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={1410} y={y} t={start} out={out} color={C.muted} size={40}>{label}</Tag>
      {hi.map(([s, t0], i) => {
        const q = Math.max(0, 1 - Math.abs(f - (t0 + 10)) / 14);
        return q > 0 ? <div key={i} style={{ position: 'absolute', left: SLOTX + 90 * s + 6, top: y + 70, width: 78, height: 76, borderRadius: 18, background: GRN, opacity: 0.25 * q }} /> : null;
      })}
      {result && f >= result.t && (
        <div style={{ position: 'absolute', left: 1410, top: y + 160, fontSize: 80, fontWeight: 900, color: INK, whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * pop(f, result.t)})`, transformOrigin: 'left center' }}>{result.text}</div>
      )}
    </>
  );
};

const QTEXT = (marks: [number, number]) => (
  <>
    8 books, numbered 1 to 8, go to <b>Ana, Ben and Cy</b>. Every kid gets at least one book. <Mark on={marks[0]}>Each kid's lowest book must be odd.</Mark> <Mark on={marks[1]}>How many ways?</Mark>
  </>
);
const CH = ['84', '252', '504', '759', '1008'];
const ChoiceCol: React.FC<{ x: number; y: number; starts: number[]; size?: number; step?: number }> = ({ x, y, starts, size = 46, step = 58 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const p = ease(f, starts[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + step * i, width: 300, opacity: p, transform: `translateX(${(1 - p) * 20}px)`, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
            <span style={{ color: C.muted, marginRight: 18 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};

// ================= SCENES =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const s1 = k(1, 0.3);
  const s2 = k(1, 0.62);
  const h = f >= s2 ? 2 : f >= s1 ? 1 : 0;
  const moves: Mv[] = HANDS[h].flatMap((set, pile) => set.map((b, idx) => ({ b, pile, idx, t: -999, plain: true, appear: h === 0 ? undefined : h === 1 ? s1 : s2 })));
  const owner = HANDS[h].findIndex((set) => set.includes(1));
  const tx = TRX[owner];
  const aop = ease(f, 6, 10);
  return (
    <>
      <Hand moves={moves} labels={NAMES} showRow={false} flash={false} trayHi={(i) => (i === owner ? GRN : undefined)} chipFx={(b) => (b === 1 || b === 2 ? { glow: GRN, ring: GRN } : {})} />
      <Svg>
        <g opacity={aop}>
          <path d={`M ${tx + 36} 711 C ${tx - 22} 711 ${tx - 22} 789 ${tx + 32} 789`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
          <polygon points={`${tx + 40},789 ${tx + 20},775 ${tx + 20},803`} fill={GRN} />
        </g>
      </Svg>
      <Tag x={1400} y={150} t={k(0, 0.45)} color={PUR} size={96}>always?</Tag>
      <Tag x={1400} y={330} t={k(1, 0.05)} color={INK} size={60} w={480}>8 books<br />3 kids<br />one odd rule</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Hand moves={HAND0} labels={NAMES} showRow={false} flash={false} chipFx={(b, ff) => (ff >= k(3, 0.2) && (b === 1 || b === 3 || b === 5) ? { ring: PUR } : {})} />
      {[0, 1, 2].map((i) => (
        <Tag key={i} x={TRX[i] + 180} y={338} t={k(2, 0.15 + 0.12 * i)} color={OK} size={42} center>✓ ≥ 1 book</Tag>
      ))}
      {[0, 1, 2].map((i) => (
        <Tag key={i} x={TRX[i] + 180} y={392} t={k(3, 0.3 + 0.1 * i)} color={PUR} size={42} center>lowest: odd</Tag>
      ))}
      <Card x={1400} y={110} w={480} t={k(0, 0)} size={44}>{QTEXT([k(3, 0.2), k(3, 0.7)])}</Card>
      <ChoiceCol x={1440} y={565} step={54} starts={range(5).map((i) => k(4, 0.2 + 0.13 * i))} />
      <Tag x={1400} y={520} t={k(4, 0.12)} color={C.muted} size={36}>choices</Tag>
      {f < 0 && null}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const pulse = Math.max(0, 1 - Math.abs(f - k(0, 0.6)) / 16);
  return (
    <>
      <Hand moves={HAND0} labels={NAMES_P(pulse)} showRow={false} flash={false} chipFx={(b) => (b === 1 || b === 3 || b === 5 ? { ring: PUR } : {})} />
      <Card x={1400} y={120} w={480} t={k(0, 0.1)} out={k(1, 0)} size={44}>Ana, Ben and Cy are 3 different people</Card>
      <Tag x={1400} y={130} t={k(1, 0.05)} color={INK} size={46} w={480}>a kid's lowest book:</Tag>
      {[1, 3, 5, 7].map((b, i) => (
        <H key={b} t={k(1, 0.3 + 0.17 * i)}>
          <Tile x={1400 + 118 * i} y={250} w={100} h={110} n={b} border={PUR} bw={6} fs={64} />
        </H>
      ))}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Hand moves={HAND0} labels={NAMES} showRow={false} flash={false} />
    <Card x={1400} y={110} w={480} t={0} size={44}>
      <span style={{ color: C.muted }}>A</span> 84 &nbsp;<span style={{ color: C.muted }}>B</span> 252 &nbsp;<span style={{ color: C.muted }}>C</span> 504
      <br />
      <span style={{ color: C.muted }}>D</span> 759 &nbsp;<span style={{ color: C.muted }}>E</span> 1008
    </Card>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// -------- Solution 1 --------
const SolOrder: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const sweep = ease(f, k(0, 0.12), 100);
  const moves: Mv[] = [{ b: 1, pile: 0, t: k(1, 0.28), start: true }];
  const oddGlow = ease(f, k(2, 0.3), 12);
  return (
    <>
      <Hand
        moves={moves}
        labels={PILES}
        flash={false}
        rowFx={(b, ff) => {
          if (ff >= k(3, 0.45) && (b === 3 || b === 5 || b === 7)) return { border: GRN, dashed: false, bw: 6 };
          if (ff >= k(2, 0.3) && b % 2 === 1) return { glow: PUR };
          return {};
        }}
      />
      <Svg>
        {f < k(1, 0) && sweep > 0 && (
          <g opacity={fadeTo(f, k(0, 0.95), 0, 10)}>
            <line x1={150} y1={254} x2={150 + 1190 * sweep} y2={254} stroke={PUR} strokeWidth={7} strokeLinecap="round" />
            <polygon points={`${150 + 1190 * sweep + 26},254 ${150 + 1190 * sweep},236 ${150 + 1190 * sweep},272`} fill={PUR} />
          </g>
        )}
        {[2, 4, 6, 8].map((b) => (
          <text key={b} x={rowX(b) + 55} y={278} textAnchor="middle" fontSize={40} fontWeight={900} fill={RED} opacity={ease(f, k(2, 0.45), 10)}>
            ✗
          </text>
        ))}
      </Svg>
      <Card x={1400} y={120} w={480} t={k(1, 0.1)} out={k(2, 0)} size={44}>a pile's first book = a <span style={{ color: GRN }}>starter</span></Card>
      <Card x={1400} y={120} w={480} t={k(2, 0.1)} out={k(3, 0)} size={44}>starter = lowest book, so it must be <span style={{ color: PUR }}>odd</span></Card>
      <Card x={1400} y={120} w={480} t={k(3, 0.08)} out={k(4, 0)} size={44} border={GRN}>book 1: always a starter</Card>
      <Card x={1400} y={330} w={480} t={k(3, 0.5)} out={k(4, 0)} size={44}>pick 2 of 3, 5, 7</Card>
      <CaseRows starts={[k(4, 0.3), k(4, 0.5), k(4, 0.7)]} totals={[null, null, null]} totalVals={[0, 0, 0]} active={-1} />
      <Tag x={1410} y={350} t={k(4, 0.35)} color={C.muted} size={40}>3 cases</Tag>
      {oddGlow < 0 && null}
    </>
  );
};

const caseRowFx = (starters: number[], from: number) => (b: number, f: number): Fx => (f >= from && starters.includes(b) ? { border: GRN, bw: 6 } : {});

const Case1: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const moves: Mv[] = [
    { b: 1, pile: 0, t: k(0, 0.7), start: true },
    { b: 2, pile: 0, t: k(1, 0.55), fac: 1, slot: 0 },
    { b: 3, pile: 1, t: k(2, 0.1), start: true },
    { b: 4, pile: 0, t: k(2, 0.55), fac: 2, slot: 1 },
    { b: 5, pile: 2, t: k(3, 0.08), start: true },
    { b: 6, pile: 1, t: k(3, 0.38), fac: 3, slot: 2 },
    { b: 7, pile: 0, t: k(3, 0.6), fac: 3, slot: 3 },
    { b: 8, pile: 2, t: k(3, 0.8), fac: 3, slot: 4 },
  ];
  return (
    <>
      <Hand moves={moves} labels={PILES} rowFx={caseRowFx([1, 3, 5], k(0, 0.25))} />
      <CaseRows starts={[0, 0, 0]} totals={[k(4, 0.85), null, null]} totalVals={[54, 24, 6]} active={0} activeFrom={k(0, 0.1)} />
      <ProdPanel start={k(1, 0.3)} hi={[[0, k(4, 0.1)], [1, k(4, 0.3)], [2, k(4, 0.45)], [3, k(4, 0.6)], [4, k(4, 0.72)]]} result={{ t: k(4, 0.85), text: '= 54' }} />
      <Tag x={1410} y={640} t={k(1, 0.1)} out={k(2, 0)} color={RED} size={40} w={470}>2 is even: it can't start a pile</Tag>
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const moves: Mv[] = [
    { b: 1, pile: 0, t: k(0, 0.65), start: true },
    { b: 2, pile: 0, t: k(1, 0.1), fac: 1, slot: 0 },
    { b: 3, pile: 1, t: k(1, 0.3), start: true },
    { b: 4, pile: 0, t: k(1, 0.5), fac: 2, slot: 1 },
    { b: 5, pile: 1, t: k(1, 0.68), fac: 2, slot: 2 },
    { b: 6, pile: 0, t: k(1, 0.86), fac: 2, slot: 3 },
    { b: 7, pile: 2, t: k(2, 0.4), start: true },
    { b: 8, pile: 1, t: k(2, 0.7), fac: 3, slot: 4 },
  ];
  return (
    <>
      <Hand moves={moves} labels={PILES} rowFx={caseRowFx([1, 3, 7], k(0, 0.25))} />
      <CaseRows starts={[0, 0, 0]} totals={[0, k(3, 0.88), null]} totalVals={[54, 24, 6]} active={1} activeFrom={k(0, 0.1)} />
      <ProdPanel start={k(1, 0.05)} hi={[[0, k(3, 0.05)], [1, k(3, 0.22)], [2, k(3, 0.38)], [3, k(3, 0.52)], [4, k(3, 0.7)]]} result={{ t: k(3, 0.88), text: '= 24' }} />
      <Tag x={1410} y={640} t={k(1, 0.7)} out={k(2, 0.3)} color={C.muted} size={40} w={470}>5 is not a starter here</Tag>
    </>
  );
};

const Case3: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const moves: Mv[] = [
    { b: 1, pile: 0, t: k(0, 0.6), start: true },
    { b: 2, pile: 0, t: k(1, 0.12), fac: 1, slot: 0 },
    { b: 3, pile: 0, t: k(1, 0.38), fac: 1, slot: 1 },
    { b: 4, pile: 0, t: k(1, 0.62), fac: 1, slot: 2 },
    { b: 5, pile: 1, t: k(2, 0.1), start: true },
    { b: 6, pile: 0, t: k(2, 0.5), fac: 2, slot: 3 },
    { b: 7, pile: 2, t: k(3, 0.06), start: true },
    { b: 8, pile: 1, t: k(3, 0.36), fac: 3, slot: 4 },
  ];
  return (
    <>
      <Hand moves={moves} labels={PILES} rowFx={caseRowFx([1, 5, 7], k(0, 0.25))} />
      <CaseRows starts={[0, 0, 0]} totals={[0, 0, k(3, 0.9)]} totalVals={[54, 24, 6]} active={2} activeFrom={k(0, 0.1)} />
      <ProdPanel start={k(1, 0.1)} hi={[]} result={{ t: k(3, 0.9), text: '= 6' }} />
      <Tag x={1410} y={640} t={k(1, 0.45)} out={k(2, 0.1)} color={C.muted} size={40} w={470}>3 is not a starter here</Tag>
    </>
  );
};

const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const NM = ['Ana', 'Ben', 'Cy'];
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const moves: Mv[] = [
    { b: 1, pile: 0, t: -999, start: true, idx: 0 },
    { b: 2, pile: 0, t: -999, plain: true, idx: 1 },
    { b: 4, pile: 0, t: -999, plain: true, idx: 2 },
    { b: 7, pile: 0, t: -999, plain: true, idx: 3 },
    { b: 3, pile: 1, t: -999, start: true, idx: 0 },
    { b: 6, pile: 1, t: -999, plain: true, idx: 1 },
    { b: 5, pile: 2, t: -999, start: true, idx: 0 },
    { b: 8, pile: 2, t: -999, plain: true, idx: 1 },
  ];
  const c0 = k(1, 0.08);
  const per = 24;
  const named = f >= c0;
  const pi = Math.min(5, Math.floor((f - c0) / per));
  const perm = PERMS[Math.max(0, pi)];
  const labels: Lab[] = named ? range(3).map((i) => ({ text: NM[perm[i]], color: INK, sc: 1 + 0.12 * Math.max(0, 1 - ((f - c0) % per) / 8) })) : PILES;
  const hi2 = ease(f, k(3, 0.15), 10) * (1 - ease(f, k(3, 0.85), 10));
  return (
    <>
      <Hand moves={moves} labels={labels} flash={false} chipFx={(b, ff) => (b === 2 && ff >= k(3, 0.12) ? { glow: GRN, ring: GRN } : {})} rowFx={() => ({})} />
      <H t={k(0, 0.55)} out={k(3, 0)}>
        <Tx x={1400} y={120} tex={T`54+24+6=84`} size={52} />
        <div style={{ position: 'absolute', left: 1400, top: 200, fontSize: 40, fontWeight: 800, color: C.muted }}>ways to make the piles</div>
      </H>
      <H t={k(1, 0.6)} out={k(3, 0)}>
        <Tx x={1400} y={290} tex={T`3\times2\times1=6`} size={64} />
        <div style={{ position: 'absolute', left: 1400, top: 370, fontSize: 40, fontWeight: 800, color: C.muted }}>ways to name the piles</div>
      </H>
      <H t={k(2, 0.45)} out={k(3, 0)}>
        <Tx x={1400} y={440} tex={T`84\times6=504`} size={64} color={OK} />
        <div style={{ position: 'absolute', left: 1400, top: 520, fontSize: 40, fontWeight: 800, color: C.muted }}>ways in all</div>
      </H>
      <H t={k(2, 0.8)} out={k(3, 0)} />
      <div style={{ opacity: fadeTo(f, k(3, 0), 0, 10), position: 'absolute', inset: 0 }}>
        <Answer x={1640} y={730} value="C" start={k(2, 0.99)} chime={CHIMEF} />
      </div>
      <H t={k(3, 0.1)}>
        <div style={{ position: 'absolute', left: 1400, top: 150, width: 480, fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.2 }}>Book 2 had just one choice in every case:</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1400, top: 330 + 90 * i, display: 'flex', alignItems: 'center', gap: 20, fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, k(3, 0.2 + 0.1 * i), 10) }}>
            <span style={{ width: 150 }}>case {i + 1}</span>
            <div style={{ width: 66, height: 66, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, transform: `scale(${1 + 0.18 * hi2})`, boxShadow: `0 0 ${24 * hi2}px ${GRN}` }}>×1</div>
          </div>
        ))}
      </H>
      <Tag x={1400} y={640} t={k(3, 0.55)} color={GRN} size={46} w={480}>book 2 → pile 1, always</Tag>
    </>
  );
};

// -------- Solution 2 --------
const Odds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const lift = ease(f, k(0, 0.35), 16);
  const moves: Mv[] = [
    { b: 1, pile: 0, t: k(1, 0.12), plain: true },
    { b: 3, pile: 1, t: k(1, 0.38), plain: true },
    { b: 5, pile: 2, t: k(1, 0.62), plain: true },
    { b: 7, pile: 2, t: k(2, 0.25), plain: true },
    { b: 4, pile: 2, t: k(5, 0.2), plain: true, red: true },
  ];
  return (
    <>
      <Hand
        moves={moves}
        labels={KIDS}
        flash={false}
        rowFx={(b) => (b % 2 === 1 ? { glow: lift > 0.5 ? PUR : undefined } : { dy: 26 * lift, op: 1 - 0.65 * lift })}
      />
      <Card x={1400} y={130} w={480} t={k(0, 0.3)} out={k(1, 0)} size={46}>odd books first, then even</Card>
      <Card x={1400} y={130} w={480} t={k(1, 0.1)} out={k(2, 0)} size={46}>every kid has an odd book</Card>
      <Card x={1400} y={130} w={480} t={k(2, 0.1)} out={k(3, 0)} size={46}>4 odd books, 3 kids: <span style={{ color: PUR }}>one kid gets 2</span></Card>
      <Tag x={1410} y={130} t={k(3, 0.05)} out={k(4, 0)} color={C.muted} size={44}>6 pairs</Tag>
      {['1 & 3', '1 & 5', '1 & 7', '3 & 5', '3 & 7', '5 & 7'].map((p, i) => (
        <H key={p} t={k(3, 0.18 + 0.12 * i)} out={k(4, 0)}>
          <div style={{ position: 'absolute', left: 1400 + 245 * (i % 2), top: 205 + 90 * Math.floor(i / 2), width: 225, height: 72, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${PUR}`, background: '#fff', color: PUR, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
        </H>
      ))}
      <Card x={1400} y={130} w={480} t={k(4, 0.1)} size={44} border={GRN}>even book → a kid who already has a <span style={{ color: PUR }}>LOWER</span> odd book</Card>
      <Tag x={1400} y={560} t={k(5, 0.5)} color={RED} size={52} w={480}>lowest = 4 ✗</Tag>
      <Tag x={1400} y={640} t={k(5, 0.55)} color={RED} size={42} w={480}>4 is even</Tag>
    </>
  );
};

const TABLE: [string, number, number, number, number][] = [
  ['1 & 3', 1, 2, 3, 6],
  ['1 & 5', 2, 2, 3, 12],
  ['1 & 7', 2, 3, 3, 18],
  ['3 & 5', 2, 2, 3, 12],
  ['3 & 7', 2, 3, 3, 18],
  ['5 & 7', 2, 3, 3, 18],
];
const TCX = [300, 560, 780, 1000, 1230];
const Evens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const t8 = k(2, 0.62);
  const moves: Mv[] = [
    pre(1, 0, 0), pre(3, 0, 1), pre(5, 1, 0), pre(7, 2, 0),
    { b: 2, pile: 0, t: k(0, 0.3), plain: true, fac: 1, opts: [0] },
    { b: 4, pile: 0, t: k(1, 0.5), plain: true, fac: 1, slot: 0, opts: [0] },
    { b: 6, pile: 1, t: k(2, 0.3), plain: true, fac: 2, slot: 1, opts: [0, 1] },
    { b: 8, pile: 2, t: t8, plain: true, fac: 3, slot: 2, opts: [0, 1, 2] },
  ];
  const trayOp = fadeTo(f, k(3, 0), 0, 14);
  const arr = ease(f, k(0, 0.55), 12) * (1 - ease(f, t8 - 10, 8));
  const hl = (i: number) => (f >= k(4, 0.1 + 0.1 * i) ? 1 : 0) * (1 - ease(f, k(5, 0.6), 10));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: trayOp }}>
        <Svg>
          <g opacity={arr}>
            {[460, 860, 1260].map((x) => (
              <g key={x}>
                <line x1={1265} y1={248} x2={x} y2={284} stroke={PUR} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round" />
                <circle cx={x} cy={284} r={9} fill={PUR} />
              </g>
            ))}
          </g>
        </Svg>
        <Hand moves={moves} labels={KIDS} slotY={440} hover={[{ b: 8, label: '×3', t: k(0, 0.6), out: t8 }]} rowFx={(b) => (b === 8 ? { glow: f > k(0, 0.6) && f < t8 ? PUR : undefined } : {})} />
        <Tag x={1410} y={360} t={k(2, 0.15)} color={C.muted} size={40}>books 4, 6, 8</Tag>
        {f >= k(2, 0.9) && <div style={{ position: 'absolute', left: 1410, top: 600, fontSize: 80, fontWeight: 900, color: INK, transform: `scale(${0.7 + 0.3 * pop(f, k(2, 0.9))})`, transformOrigin: 'left center' }}>= 6</div>}
        <Tag x={1410} y={140} t={k(1, 0.15)} out={k(2, 0.15)} color={PUR} size={42} w={470}>only kid 1 has an odd book below 4</Tag>
        <Tag x={1410} y={140} t={k(2, 0.2)} out={k(3, 0)} color={PUR} size={42} w={470}>kid 1 or kid 2: 5 is below 6</Tag>
      </div>
      {/* table */}
      <H t={k(3, 0.05)} out={k(6, 0.05)}>
        {['pair', 'book 4', 'book 6', 'book 8', 'ways'].map((hd, i) => (
          <div key={hd} style={{ position: 'absolute', left: TCX[i] - 110, width: 220, top: 130, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>{hd}</div>
        ))}
      </H>
      {TABLE.map((r, i) => {
        const t0 = k(3, 0.12 + 0.12 * i);
        return (
          <H key={i} t={t0} out={k(6, 0.05)}>
            <div style={{ position: 'absolute', left: 170, top: 205 + 92 * i, width: 1200, height: 80, borderRadius: 20, background: hl(i) ? 'rgba(33,196,93,0.18)' : 'rgba(255,255,255,0.85)' }} />
            {[r[0], r[1], r[2], r[3], r[4]].map((v, j) => (
              <div key={j} style={{ position: 'absolute', left: TCX[j] - 110, width: 220, top: 211 + 92 * i, textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.2, color: j === 0 ? PUR : j === 4 ? OK : INK, whiteSpace: 'nowrap' }}>{v}</div>
            ))}
          </H>
        );
      })}
      <H t={k(4, 0.3)} out={k(6, 0.05)}>
        <Tx x={1420} y={250} tex={T`6+12+18`} size={60} />
      </H>
      <H t={k(4, 0.5)} out={k(6, 0.05)}>
        <Tx x={1420} y={330} tex={T`+12+18+18`} size={60} />
      </H>
      <H t={k(4, 0.78)} out={k(6, 0.05)}>
        <Tx x={1420} y={410} tex={T`=84`} size={72} />
      </H>
      <H t={k(5, 0.2)} out={k(6, 0.05)}>
        <Tx x={1420} y={560} tex={T`84\times6=504`} size={64} color={OK} />
        <div style={{ position: 'absolute', left: 1420, top: 640, fontSize: 44, fontWeight: 800, color: OK }}>same answer!</div>
      </H>
      <Card x={380} y={330} w={1160} t={k(6, 0.12)} size={62} border={PUR}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ color: PUR }}>odd</span> and even books play different roles
          <div style={{ marginTop: 14, color: GRN }}>→ sort by that first</div>
        </div>
      </Card>
    </>
  );
};

// -------- traps --------
const Pill: React.FC<{ x: number; y: number; label: string; val: string; color?: string }> = ({ x, y, label, val, color = RED }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
    {label} · {val}
  </div>
);
const Mini: React.FC<{ x: number; y: number; cells: (string | null)[]; s?: number }> = ({ x, y, cells, s = 64 }) => (
  <div style={{ position: 'absolute', left: x - (cells.length * (s + 12)) / 2, top: y, display: 'flex', gap: 12 }}>
    {cells.map((c, i) => (
      <div key={i} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: 14, border: `4px ${c === null ? 'dashed' : 'solid'} ${c === null ? RED : '#b9bfd4'}`, background: c === null ? 'transparent' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, color: INK }}>{c ?? ''}</div>
    ))}
  </div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const w = [k(0, 0), k(1, 0), k(3, 0), k(5, 0)];
  const e = [k(1, 0), k(3, 0), k(5, 0), LATE];
  return (
    <>
      {/* A */}
      <H t={w[0] + 4} out={e[0]}>
        <Pill x={900} y={130} label="A" val="84" />
        <Tx x={300} y={300} tex={T`84`} size={96} />
      </H>
      <H t={k(0, 0.3)} out={e[0]}>
        <div style={{ position: 'absolute', left: 480, top: 316, fontSize: 52, fontWeight: 800, color: C.muted }}>= piles, with no names</div>
      </H>
      <H t={k(0, 0.55)} out={e[0]}>
        <Tx x={300} y={480} tex={T`84\ \color{#ef4343}{\times 6}\ =\ \color{#21c45d}{504}`} size={96} />
        <div style={{ position: 'absolute', left: 1020, top: 700, fontSize: 52, fontWeight: 900, color: RED }}>names missing: ×6</div>
      </H>
      {/* B */}
      <H t={w[1] + 4} out={e[1]}>
        <Pill x={900} y={130} label="B" val="252" />
        <Tx x={300} y={300} tex={T`84\times 3=252`} size={96} />
      </H>
      <H t={k(2, 0.15)} out={e[1]}>
        <Mini x={420} y={520} cells={['1', '2', '4', '7']} />
        <Mini x={900} y={520} cells={['3', '6']} />
        <Mini x={1330} y={520} cells={['5', '8']} />
        <div style={{ position: 'absolute', left: 420 - 90, top: 450, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK }}>Ana ✓</div>
        <div style={{ position: 'absolute', left: 900 - 170, top: 450, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>Ben ⇄ Cy ?</div>
        <div style={{ position: 'absolute', left: 1330 - 170, top: 450, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }} />
        <div style={{ position: 'absolute', left: 300, top: 640, width: 1320, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED }}>only book 1's kid is named: the other two tags can swap, so ×2 is forgotten</div>
      </H>
      {/* D */}
      <H t={w[2] + 4} out={e[2]}>
        <Pill x={900} y={130} label="D" val="759" />
        <div style={{ position: 'absolute', left: 0, top: 300, width: 1920, fontSize: 84, fontWeight: 900, lineHeight: 1.2 }}>
          {[['504', 480], ['+', 610], ['252', 740], ['+', 870], ['3', 1010], ['=', 1110], ['759', 1250]].map(([s, x]) => (
            <div key={String(s) + x} style={{ position: 'absolute', left: Number(x), transform: 'translateX(-50%)', color: s === '759' ? RED : INK }}>{s}</div>
          ))}
        </div>
      </H>
      <H t={k(4, 0.15)} out={e[2]}>
        <Mini x={740} y={450} cells={['1–4', '5–8', null]} s={72} />
        <div style={{ position: 'absolute', left: 600, top: 540, width: 280, textAlign: 'center', fontSize: 44, fontWeight: 800, color: RED, lineHeight: 1.2 }}>one kid gets no book</div>
      </H>
      <H t={k(4, 0.4)} out={e[2]}>
        <Mini x={1010} y={450} cells={['1–8', null, null]} s={72} />
        <div style={{ position: 'absolute', left: 880, top: 540, width: 280, textAlign: 'center', fontSize: 44, fontWeight: 800, color: RED, lineHeight: 1.2 }}>one kid gets all 8</div>
      </H>
      {/* E */}
      <H t={w[3] + 4}>
        <Pill x={900} y={130} label="E" val="1008" />
        <Mini x={420} y={330} cells={['1', '2', null]} s={86} />
        <div style={{ position: 'absolute', left: 190, top: 440, width: 460, fontSize: 44, fontWeight: 800, color: RED, textAlign: 'center', lineHeight: 1.2 }}>book 2 joins pile 2, ahead of its starter</div>
      </H>
      {[T`54\to108`, T`24\to48`, T`6\to12`].map((tx, i) => (
        <H key={i} t={k(5, 0.3 + 0.18 * i)}>
          <Tx x={860} y={290 + 90 * i} tex={tx} size={68} />
        </H>
      ))}
      <H t={k(5, 0.78)}>
        <Tx x={760} y={600} tex={T`(108+48+12)\times6=1008`} size={68} color={RED} />
      </H>
      <H t={k(6, 0.3)}>
        <div style={{ position: 'absolute', left: 190, top: 560, width: 460, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED }}>lowest = 2 ✗</div>
        <div style={{ position: 'absolute', left: 190, top: 630, width: 460, textAlign: 'center', fontSize: 44, fontWeight: 800, color: RED }}>2 is even</div>
      </H>
      {f < 0 && null}
    </>
  );
};

// -------- variant --------
const VariantCard: React.FC<{ t: number }> = ({ t }) => (
  <Card x={1400} y={130} w={480} t={t} size={46}>7 books, numbered 1 to 7. Same rules. How many ways?</Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Hand n={7} moves={[]} labels={PILES} flash={false} />
      <VariantCard t={k(0, 0.15)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Hand n={7} moves={[]} labels={PILES} flash={false} />
    <VariantCard t={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={780} tick={TICK} />
  </>
);
const VROWS: { st: number[]; books: [number, number][]; total: number; y: number }[] = [
  { st: [1, 3, 5], books: [[2, 1], [4, 2], [6, 3], [7, 3]], total: 18, y: 190 },
  { st: [1, 3, 7], books: [[2, 1], [4, 2], [5, 2], [6, 2]], total: 8, y: 380 },
  { st: [1, 5, 7], books: [[2, 1], [3, 1], [4, 1], [6, 2]], total: 2, y: 570 },
];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const bt = [[k(1, 0.08), k(1, 0.55), k(1, 0.86)], [k(2, 0.08), k(2, 0.34), k(2, 0.42)], [k(2, 0.56), k(2, 0.8), k(2, 0.9)]];
  return (
    <>
      <Tag x={160} y={120} t={k(0, 0.1)} color={C.muted} size={44}>starters</Tag>
      {VROWS.map((r, ri) => (
        <H key={ri} t={k(0, 0.3 + 0.2 * ri)}>
          <div style={{ position: 'absolute', left: 160, top: r.y + 38, fontSize: 56, fontWeight: 900, color: PUR, whiteSpace: 'nowrap' }}>{r.st.join(', ')}</div>
        </H>
      ))}
      {VROWS.map((r, ri) =>
        r.books.map(([b, fc], j) => {
          const t0 = bt[ri][0] + Math.round(((bt[ri][1] - bt[ri][0]) * j) / 3);
          const p = pop(f, t0);
          if (f < t0) return null;
          return (
            <div key={`${ri}-${j}`} style={{ transform: `scale(${p})`, opacity: Math.min(1, p) }}>
              <Tile x={450 + 150 * j} y={r.y} w={120} h={80} n={b} fs={56} border={PUR} bw={4} />
              <Bub cx={450 + 150 * j + 60} cy={r.y + 120} label={`×${fc}`} />
            </div>
          );
        }),
      )}
      {VROWS.map((r, ri) =>
        f >= bt[ri][2] ? (
          <div key={ri} style={{ position: 'absolute', left: 1085, top: r.y + 20, fontSize: 80, fontWeight: 900, color: INK, transform: `scale(${0.7 + 0.3 * pop(f, bt[ri][2])})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
            = {r.total}
          </div>
        ) : null,
      )}
      <H t={k(3, 0.1)}>
        <Tx x={1400} y={200} tex={T`18+8+2=28`} size={52} />
      </H>
      <H t={k(3, 0.45)}>
        <Tx x={1400} y={320} tex={T`28\times6=168`} size={60} color={OK} />
      </H>
      <Answer x={1640} y={700} value="168" start={k(3, 0.99)} chime={CHIMEF} />
    </>
  );
};

// -------- recap --------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const steps: [string, string, string][] = [
    ['1', 'Go in order', PUR],
    ['2', 'Mark where each pile starts', GRN],
    ['3', 'Then add the names', BLU],
  ];
  return (
    <>
      {range(8).map((j) => (
        <div key={j} style={{ opacity: ease(f, k(0, 0.05 + 0.03 * j), 10) }}>
          <Tile x={420 + 130 * j} y={150} w={96} h={110} n={j + 1} fs={56} border={[1, 3, 5].includes(j + 1) && f >= k(0, 0.35) ? GRN : undefined} bw={f >= k(0, 0.35) && [1, 3, 5].includes(j + 1) ? 6 : 4} />
        </div>
      ))}
      {steps.map(([n, t, col], i) => {
        const p = ease(f, k(0, 0.15 + 0.22 * i), 14);
        return (
          <div key={n} style={{ position: 'absolute', left: 400, top: 320 + 150 * i, width: 1120, height: 120, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${col}`, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', opacity: p, transform: `translateY(${(1 - p) * 24}px)`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', fontSize: 60, fontWeight: 900 }}>
            <div style={{ width: 76, height: 76, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>{n}</div>
            {t}
          </div>
        );
      })}
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-order': SolOrder,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol1-case3': Case3,
  'sol1-names': Names,
  'sol2-odds': Odds,
  'sol2-evens': Evens,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8-book row with book 2 lifted and glowing under a "?", three trays tagged Ana / Ben / Cy
// with dashed arrows from book 2. No answer, no choices.
export const Thumb: React.FC = () => {
  const bx = (b: number) => 8 + 80 * (b - 1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span key="n"><span style={{ color: PUR }}>#2</span>?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560" style={{ fontFamily: 'inherit' }}>
        {range(8).map((j) => {
          const b = j + 1;
          const lift = b === 2;
          const y = lift ? 70 : 120;
          return (
            <g key={b}>
              {lift && <rect x={bx(b) - 10} y={y - 10} width={86} height={116} rx={20} fill={PUR} opacity={0.25} />}
              <rect x={bx(b)} y={y} width={66} height={96} rx={12} fill="#fff" stroke={lift ? PUR : '#cfd4e4'} strokeWidth={lift ? 7 : 4} />
              <text x={bx(b) + 33} y={y + 66} textAnchor="middle" fontSize={52} fontWeight={900} fill={b % 2 === 1 || lift ? PUR : INK}>
                {b}
              </text>
            </g>
          );
        })}
        <text x={bx(2) + 33} y={52} textAnchor="middle" fontSize={64} fontWeight={900} fill={PUR}>?</text>
        {[110, 330, 550].map((cx) => (
          <g key={cx}>
            <path d={`M ${bx(2) + 33} 170 Q ${(bx(2) + 33 + cx) / 2} 250 ${cx} 330`} stroke={PUR} strokeWidth={6} strokeDasharray="14 12" fill="none" strokeLinecap="round" />
            <polygon points={`${cx},346 ${cx - 14},322 ${cx + 14},322`} fill={PUR} />
          </g>
        ))}
        {['Ana', 'Ben', 'Cy'].map((nm, i) => {
          const cx = 110 + 220 * i;
          return (
            <g key={nm}>
              <rect x={cx - 100} y={350} width={200} height={170} rx={26} fill="#fff" stroke="#d5d9e6" strokeWidth={5} />
              <text x={cx} y={450} textAnchor="middle" fontSize={64} fontWeight={900} fill={INK}>{nm}</text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
