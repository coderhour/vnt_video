import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Text } from '../../lib/ui';

export const SLUG = '2026-12-25-peaks-in-a-number-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const AMB = C.amber;
const BLU = C.blue;
const NAVY = '#1e3a8a';
const NEVER = 1e9;
const PX = 860;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- the example board and kinds ----------
const B = [[6, 3, 14, 11], [4, 7, 8, 9], [1, 10, 13, 5], [15, 16, 12, 2]];
const PEAKS: [number, number][] = [[1, 1], [1, 3], [3, 3], [4, 2]];
const isPeak = (r: number, c: number) => PEAKS.some(([a, b]) => a === r && b === c);
type Kind = 'corner' | 'edge' | 'mid';
const kind = (r: number, c: number, n = 4): Kind => ((r === 1 || r === n) && (c === 1 || c === n) ? 'corner' : r > 1 && r < n && c > 1 && c < n ? 'mid' : 'edge');
const KC: Record<Kind, string> = { corner: PUR, edge: AMB, mid: GRN };
const CH: Record<Kind, string> = { corner: '\\dfrac13', edge: '\\dfrac14', mid: '\\dfrac15' };
const cl = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const NB4: [number, number][] = [[2, 3], [4, 3], [3, 2], [3, 4]];

// ---------- primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 980, size = 64, color = C.ink, s = 0, o, weight = 800, align = 'left', children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align={align} size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);
/** a line of maths, left edge x (or centred on x with align) */
const M: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; s?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({ x, y, tex, size = 64, color = C.ink, s = 0, o, w = 980, align = 'left' }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', color }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </A>
);
const Chip: React.FC<{ x: number; y: number; color: string; size?: number; s?: number; o?: number; w?: number; children: React.ReactNode }> = ({ x, y, color, size = 52, s = 0, o, w, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: 32, padding: '10px 32px', fontSize: size, fontWeight: 900, boxSizing: 'border-box', lineHeight: 1.2, whiteSpace: 'nowrap', textAlign: 'center' }}>{children}</div>
  </A>
);
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);
const Cross: React.FC<{ x: number; y: number; d?: number; s: number; o?: number }> = ({ x, y, d = 80, s, o }) => {
  const f = useCurrentFrame();
  const k = Math.min(pop(f, s), 1.1);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${k})` }}>
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </A>
  );
};
const Tick: React.FC<{ x: number; y: number; d?: number; s: number; o?: number }> = ({ x, y, d = 80, s, o }) => {
  const f = useCurrentFrame();
  const k = Math.min(pop(f, s), 1.1);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${k})` }}>
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </A>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number; color?: string; s: number; o?: number; dash?: boolean }> = ({ x, y, w, h, color = OK, s, o, dash }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `7px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 20, boxSizing: 'border-box' }} />
  </A>
);

// ---------- the grid ----------
type CS = {
  num?: number | string; numOp?: number; numCol?: string; numBold?: boolean;
  fill?: string; fillOp?: number; ring?: string; ringOp?: number; dim?: number;
  lab?: string; labS?: number; labO?: number;
  peak?: number; chip?: string; chipS?: number; chipCol?: string;
};
type GP = { n?: number; cell?: number; L?: number; T?: number; W?: number; H?: number; s?: number; blank?: boolean; spec?: (r: number, c: number, f: number) => CS };
const G4 = { n: 4, cell: 150, L: 140, T: 180 };
const ctr = (r: number, c: number, g: { cell: number; L: number; T: number } = G4) => [g.L + (c - 0.5) * g.cell, g.T + (r - 0.5) * g.cell] as const;
const Mountain: React.FC<{ x: number; y: number; k: number; d: number }> = ({ x, y, k, d }) => (
  <svg width={d} height={d} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, transformOrigin: 'center' }}>
    <circle cx={20} cy={20} r={20} fill="#fff" />
    <path d="M4 31 L16 10 L22 20 L26 14 L36 31 Z" fill={NAVY} />
    <path d="M16 10 L19.5 16 L16 15 L13 16 Z" fill="#fff" />
  </svg>
);
const Grid: React.FC<GP> = ({ n = 4, cell = 150, L = 140, T = 180, W = 1920, H = 1080, s = -30, spec = (): CS => ({}) }) => {
  const f = useCurrentFrame();
  const idx = Array.from({ length: n }, (_, i) => i + 1);
  const ns = cell >= 150 ? 60 : cell >= 100 ? 52 : 34;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: ease(f, s, 12) }}>
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
        {idx.map((r) => idx.map((c) => {
          const x = L + (c - 1) * cell;
          const y = T + (r - 1) * cell;
          const q = spec(r, c, f);
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width={cell} height={cell} fill="#fff" stroke="#c9cfdd" strokeWidth={3} />
              {q.fill && <rect x={x} y={y} width={cell} height={cell} fill={q.fill} fillOpacity={q.fillOp ?? 0.3} />}
              {q.num !== undefined && (
                <text x={x + cell / 2} y={y + cell / 2 + ns * 0.35} textAnchor="middle" fontSize={ns} fontWeight={q.numBold === false ? 600 : 900} fill={q.numCol ?? C.ink} opacity={q.numOp ?? 1}>{q.num}</text>
              )}
              {(q.dim ?? 0) > 0.01 && <rect x={x} y={y} width={cell} height={cell} fill="#e9ecf4" fillOpacity={0.82 * (q.dim ?? 0)} />}
              {q.ring && <rect x={x + 5} y={y + 5} width={cell - 10} height={cell - 10} rx={10} fill="none" stroke={q.ring} strokeWidth={8} opacity={q.ringOp ?? 1} />}
              {q.chip !== undefined && q.chipS !== undefined && (() => {
                const k = Math.min(pop(f, q.chipS), 1.1);
                const cx = x + cell - 28;
                const cy = y + cell - 26;
                return (
                  <g transform={`translate(${cx} ${cy}) scale(${k})`}>
                    <circle r={25} fill={q.chipCol ?? C.muted} />
                    <text y={16} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff">{q.chip}</text>
                  </g>
                );
              })()}
            </g>
          );
        }))}
      </svg>
      {idx.map((r) => idx.map((c) => {
        const q = spec(r, c, f);
        const x = L + (c - 1) * cell;
        const y = T + (r - 1) * cell;
        const out: React.ReactNode[] = [];
        if (q.lab !== undefined && q.labS !== undefined) {
          const o = ease(f, q.labS, 10) * (1 - ease(f, q.labO ?? NEVER, 8));
          if (o > 0.01) {
            out.push(
              <div key="l" style={{ position: 'absolute', left: x, top: y, width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
                <Tex tex={q.lab} size={cell >= 150 ? 56 : 52} color={C.ink} />
              </div>,
            );
          }
        }
        if (q.peak !== undefined && f >= q.peak) {
          const k = Math.min(pop(f, q.peak), 1.15);
          out.push(<Mountain key="m" x={x + cell - (cell >= 150 ? 62 : 46)} y={y + 4} k={k} d={cell >= 150 ? 58 : 42} />);
        }
        return <div key={`${r}-${c}`}>{out}</div>;
      }))}
    </div>
  );
};
type LK = { from: [number, number]; to: [number, number]; s: number; o?: number; col?: string; arrow?: boolean; dash?: boolean; g?: { cell: number; L: number; T: number } };
const Links: React.FC<{ links: LK[] }> = ({ links }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {links.map((l, k) => {
        const g = l.g ?? G4;
        const a = ease(f, l.s, 12) * (1 - ease(f, l.o ?? NEVER, 10));
        if (a < 0.01) return null;
        const [x1, y1] = ctr(l.from[0], l.from[1], g);
        const [x2, y2] = ctr(l.to[0], l.to[1], g);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const m = g.cell * 0.3;
        const ax = x1 + ux * m;
        const ay = y1 + uy * m;
        const col = l.col ?? BLU;
        return (
          <g key={k} opacity={a}>
            <line x1={ax} y1={ay} x2={x2 - ux * m} y2={y2 - uy * m} stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray={l.dash ? '16 14' : undefined} />
            {l.arrow && <polygon points={`${x2 - ux * m + ux * 12},${y2 - uy * m + uy * 12} ${x2 - ux * m - ux * 22 - uy * 18},${y2 - uy * m - uy * 22 + ux * 18} ${x2 - ux * m - ux * 22 + uy * 18},${y2 - uy * m - uy * 22 - ux * 18}`} fill={col} />}
          </g>
        );
      })}
    </svg>
  );
};
const win = (f: number, s: number, o = NEVER) => ease(f, s, 10) * (1 - ease(f, o, 10));
const Live: React.FC<{ children: (f: number) => React.ReactNode }> = ({ children }) => <>{children(useCurrentFrame())}</>;

// ---------- the prompt ----------
const CHS = ['\\dfrac{25}{9}', '\\dfrac{16}{5}', '\\dfrac{56}{15}', '\\dfrac{62}{15}', '\\dfrac{17}{3}'];
const QText: React.FC<{ size: number; hl1?: number; hl2?: number }> = ({ size, hl1 = NEVER, hl2 = NEVER }) => {
  const f = useCurrentFrame();
  const hl = (on: number) => ({ background: f >= on ? C.primarySoft : 'none', borderRadius: 8, fontWeight: f >= on ? 900 : 700 } as const);
  return (
    <div style={{ padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.38 }}>
      The numbers 1 to 16 are placed at random in a <span style={{ whiteSpace: 'nowrap' }}>4 × 4</span> grid, one in each square. A square is a peak if its number is larger than the number in every square that <span style={hl(hl1)}>shares a side</span> with it. What is the <span style={hl(hl2)}>expected number of peaks</span>?
    </div>
  );
};
const Chs: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; lit?: (i: number) => number }> = ({ x, y, w = 188, start, lit }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((c, i) => {
        const g = lit ? ease(f, lit(i), 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: x + i * (w + 12), top: y, width: w, height: 150, boxSizing: 'border-box', background: g > 0.01 ? OK : C.card, color: g > 0.01 ? '#fff' : C.ink, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0.01 ? '#fff' : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={g > 0.01 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = t(1, 0.5);
  return (
    <>
      <Grid spec={(r, c, f) => {
        const outer = kind(r, c) !== 'mid';
        const k = ease(f, g, 8) * (1 - ease(f, g + 36, 14));
        return { num: B[r - 1][c - 1], ring: outer ? BLU : undefined, ringOp: k, fill: outer ? BLU : undefined, fillOp: 0.22 * k };
      }} />
      <M x={1340} y={230} w={900} align="center" tex="\dfrac{16}{5}" size={170} color={C.ink} s={t(0, 0.52)} />
      <A s={t(0, 0.86)}>
        <div style={{ position: 'absolute', left: 1130, top: 440, width: 420, height: 16, background: RED, borderRadius: 8, transform: 'rotate(-14deg)' }} />
      </A>
      <Cross x={1600} y={250} d={110} s={t(0, 0.9)} />
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const ring = t(2, 0.1);
  return (
    <>
      <Grid spec={(r, c, f) => {
        const o = ease(f, t(1, 0.12 + 0.022 * ((r - 1) * 4 + c - 1)), 10);
        const o3 = r === 3 && c === 3;
        return { num: B[r - 1][c - 1], numOp: o, fill: o3 ? BLU : undefined, fillOp: 0.14 * ease(f, ring, 8), ring: o3 ? BLU : undefined, ringOp: ease(f, ring, 8) };
      }} />
      <Links links={NB4.map(([r, c]) => ({ from: [3, 3] as [number, number], to: [r, c] as [number, number], s: t(2, 0.4) }))} />
      <Card x={PX - 20} y={90} w={1040} h={430} s={-30}><QText size={46} hl1={t(2, 0.5)} hl2={t(3, 0.25)} /></Card>
      <Chs x={PX - 20} y={580} w={196} start={() => -30} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const nb2: [number, number][] = [[1, 2], [2, 1], [2, 3], [3, 2]];
  return (
    <>
      <Grid spec={(r, c, f) => {
        const o: CS = { num: B[r - 1][c - 1] };
        if (r === 2 && c === 2) { o.ring = BLU; o.ringOp = win(f, t(0, 0.1), t(1, 0)); o.fill = BLU; o.fillOp = 0.14 * win(f, t(0, 0.1), t(1, 0)); }
        if (r === 1 && c === 1) { o.ring = OK; o.ringOp = win(f, t(1, 0.1), t(2, 0)); o.fill = OK; o.fillOp = 0.14 * win(f, t(1, 0.1), t(2, 0)); }
        if (r === 4 && c === 1) { o.ring = RED; o.ringOp = win(f, t(2, 0.1), t(3, 0)); o.fill = RED; o.fillOp = 0.12 * win(f, t(2, 0.1), t(3, 0)); }
        if (isPeak(r, c)) o.peak = r === 1 && c === 1 ? t(1, 0.62) : r === 1 ? t(3, 0.2) : r === 3 ? t(3, 0.3) : t(3, 0.4);
        return o;
      }} />
      <Links links={[
        ...nb2.map(([r, c]) => ({ from: [2, 2] as [number, number], to: [r, c] as [number, number], s: t(0, 0.2), o: t(1, 0), arrow: true })),
        { from: [1, 1], to: [1, 2], s: t(1, 0.18), o: t(2, 0), arrow: true, col: OK },
        { from: [1, 1], to: [2, 1], s: t(1, 0.3), o: t(2, 0), arrow: true, col: OK },
        { from: [4, 1], to: [4, 2], s: t(2, 0.18), o: t(3, 0), arrow: true, col: RED },
      ]} />
      <Tx x={PX} y={150} size={60} s={t(0, 0.35)} o={t(1, 0)}>neighbors share a side</Tx>
      <Tx x={PX} y={260} size={60} s={t(0, 0.7)} o={t(1, 0)}>a peak beats <span style={{ color: BLU }}>ALL</span> of them</Tx>
      <M x={PX} y={200} tex="6>3" size={110} color={OK} s={t(1, 0.3)} o={t(2, 0)} />
      <M x={PX} y={360} tex="6>4" size={110} color={OK} s={t(1, 0.5)} o={t(2, 0)} />
      <M x={PX} y={270} tex="15<16" size={120} color={RED} s={t(2, 0.3)} o={t(3, 0)} />
      <Tx x={PX} y={440} size={56} color={RED} s={t(2, 0.5)} o={t(3, 0)}>not a peak</Tx>
      <Tx x={PX} y={130} size={120} s={t(3, 0.45)}><span style={{ color: NAVY }}>4 peaks</span></Tx>
      <Card x={PX} y={360} w={960} h={240} s={t(3, 0.68)} color={BLU}>
        <div style={{ padding: '30px 40px', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
          expected number =<br /><span style={{ color: BLU }}>average over all shuffles</span>
        </div>
      </Card>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1160} h={450} s={-30}><QText size={46} /></Card>
    <Chs x={100} y={640} w={224} start={() => -30} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ============================== sol1-corner ==============================
const LS: [number, number, number][] = [[12, 5, 9], [12, 9, 5], [5, 12, 9], [9, 12, 5], [5, 9, 12], [9, 5, 12]];
const LShape: React.FC<{ x: number; y: number; v: [number, number, number]; s: number; o?: number; big: number; col?: string; cell?: number}> = ({ x, y, v, s, o, big, col = PUR, cell = 72 }) => (
  <A s={s} o={o}>
    {[[0, 0], [0, 1], [1, 0]].map(([r, c], i) => (
      <div key={i} style={{ position: 'absolute', left: x + c * cell, top: y + r * cell, width: cell, height: cell, boxSizing: 'border-box', background: i === 0 ? `${col}22` : '#fff', border: `3px solid ${i === 0 ? col : '#c9cfdd'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cell >= 90 ? 56 : 48, fontWeight: v[i] === big ? 900 : 600, color: v[i] === big ? col : C.muted }}>
        {v[i]}
      </div>
    ))}
  </A>
);
const Corner: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Grid spec={(r, c, f) => {
        const o: CS = {};
        const k = r === 1 && c === 1;
        const nb = (r === 1 && c === 2) || (r === 2 && c === 1);
        if (!(r === 1 && c === 1)) o.dim = win(f, t(0, 0.45), t(1, 0.1)) + (nb ? 0 : win(f, t(1, 0.1))) * 0.9;
        if (k) { o.fill = PUR; o.fillOp = 0.3 * ease(f, t(1, 0.1), 10); }
        if (nb) { o.ring = PUR; o.ringOp = ease(f, t(1, 0.35), 10); }
        if (k) { o.lab = '\\dfrac13'; o.labS = t(5, 0.35); }
        return { ...o, num: B[r - 1][c - 1], numOp: 1 - ease(f, 4, 14) };
      }} />
      <Tx x={PX} y={130} size={64} s={t(1, 0.55)}><span style={{ color: PUR }}>3 squares compete</span></Tx>
      {[5, 9, 12].map((v, i) => (
        <Card key={v} x={PX + i * 150} y={270} w={120} h={120} s={t(2, 0.1 + i * 0.1)} o={t(3, 0)}>
          <div style={{ fontSize: 68, fontWeight: 900, textAlign: 'center', lineHeight: '108px' }}>{v}</div>
        </Card>
      ))}
      <Tx x={PX} y={440} size={58} s={t(2, 0.6)}>corner is a peak only with <span style={{ color: PUR, fontWeight: 900 }}>12</span></Tx>
      {LS.map((v, i) => (
        <LShape key={i} x={PX + i * 164} y={260} v={v} big={12} s={t(3, 0.08 + i * 0.1)} />
      ))}
      <Box x={PX - 12} y={248} w={328} h={172} s={t(4, 0.15)} />
      <Tx x={PX} y={540} size={64} s={t(4, 0.35)}>2 of 6 = 1 of 3</Tx>
      <A s={t(5, 0.25)}>
        <div style={{ position: 'absolute', left: PX, top: 650, display: 'flex', gap: 24, alignItems: 'center', background: PUR, borderRadius: 30, padding: '20px 36px', color: '#fff' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>corner:</span><Tex tex="\dfrac13" size={72} color="#fff" />
        </div>
      </A>
    </>
  );
};

// ============================== sol1-others ==============================
const Others: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const edgeNb: [number, number][] = [[1, 2], [1, 4], [2, 3]];
  return (
    <>
      <Grid spec={(r, c, f) => {
        const o: CS = {};
        if (r === 1 && c === 1) { o.fill = PUR; o.fillOp = 0.3; o.lab = '\\dfrac13'; o.labS = -30; }
        if (r === 1 && c === 3) { o.fill = AMB; o.fillOp = 0.35 * ease(f, t(0, 0.05), 10); o.lab = '\\dfrac14'; o.labS = t(1, 0.7); }
        if (edgeNb.some(([a, b]) => a === r && b === c) && !(r === 1 && c === 3)) { o.ring = AMB; o.ringOp = win(f, t(0, 0.35), t(2, 0)); }
        if (r === 3 && c === 3) { o.fill = GRN; o.fillOp = 0.35 * ease(f, t(2, 0.05), 10); o.lab = '\\dfrac15'; o.labS = t(2, 0.7); }
        if (NB4.some(([a, b]) => a === r && b === c)) { o.ring = GRN; o.ringOp = win(f, t(2, 0.3), t(3, 0)); }
        return o;
      }} />
      <Tx x={PX} y={120} size={56} color={AMB} s={t(0, 0.4)} o={t(3, 0)}>3 neighbors + itself = 4 squares</Tx>
      <A s={t(1, 0.65)} o={t(3, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 230, display: 'flex', gap: 24, alignItems: 'center', background: AMB, borderRadius: 30, padding: '20px 36px', color: '#fff' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>edge:</span><Tex tex="\dfrac14" size={72} color="#fff" />
        </div>
      </A>
      <Tx x={PX} y={440} size={56} color={GRN} s={t(2, 0.35)} o={t(3, 0)}>4 neighbors + itself = 5 squares</Tx>
      <A s={t(2, 0.65)} o={t(3, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 550, display: 'flex', gap: 24, alignItems: 'center', background: GRN, borderRadius: 30, padding: '20px 36px', color: '#fff' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>middle:</span><Tex tex="\dfrac15" size={72} color="#fff" />
        </div>
      </A>
      {/* table */}
      {[['neighbors', 1190], ['squares competing', 1460], ['chance', 1740]].map(([h, x], i) => (
        <Tx key={i} x={x as number} y={110} w={300} size={36} color={C.muted} align="center" s={t(3, 0.05)}>{h}</Tx>
      ))}
      {([['corner', PUR, '2', '3', '\\dfrac13'], ['edge', AMB, '3', '4', '\\dfrac14'], ['middle', GRN, '4', '5', '\\dfrac15']] as const).map(([nm, col, a, b, ch], i) => {
        const y = 230 + i * 190;
        const s = t(3, 0.1 + i * 0.22);
        return (
          <div key={nm}>
            <Chip x={PX - 10} y={y + 22} color={col} size={46} w={200} s={s}>{nm}</Chip>
            <Tx x={1190} y={y + 10} w={260} size={80} align="center" s={s + 8}>{a}</Tx>
            <Tx x={1460} y={y + 10} w={260} size={80} align="center" s={s + 14}>{b}</Tx>
            <M x={1740} y={y + 20} w={260} align="center" tex={ch} size={60} color={col} s={s + 20} />
          </div>
        );
      })}
    </>
  );
};

// ============================== sol1-count ==============================
const EDGE_PAIRS: [number, number][][] = [[[1, 2], [1, 3]], [[2, 4], [3, 4]], [[4, 2], [4, 3]], [[2, 1], [3, 1]]];
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const cs: [number, number][] = [[1, 1], [1, 4], [4, 1], [4, 4]];
  const ms: [number, number][] = [[2, 2], [2, 3], [3, 2], [3, 3]];
  const pairS = [0.25, 0.42, 0.58, 0.74];
  return (
    <>
      <Grid spec={(r, c, f) => {
        const o: CS = {};
        const ci = cs.findIndex(([a, b]) => a === r && b === c);
        const mi = ms.findIndex(([a, b]) => a === r && b === c);
        if (ci >= 0) { o.fill = PUR; o.fillOp = 0.4 * ease(f, t(0, 0.4 + ci * 0.05), 8); }
        if (mi >= 0) { o.fill = GRN; o.fillOp = 0.4 * ease(f, t(0, 0.7 + mi * 0.05), 8); }
        EDGE_PAIRS.forEach((p, k) => { if (p.some(([a, b]) => a === r && b === c)) { o.fill = AMB; o.fillOp = 0.45 * ease(f, t(1, pairS[k]), 8); } });
        return o;
      }} />
      <Chip x={PX} y={130} color={PUR} size={60} s={t(0, 0.42)}>4 corners</Chip>
      <Chip x={PX} y={260} color={GRN} size={60} s={t(0, 0.72)}>4 middle squares</Chip>
      <Chip x={PX} y={430} color={AMB} size={60} s={t(1, 0.15)}>edge squares</Chip>
      {[2, 4, 6, 8].map((v, k) => (
        <Tx key={v} x={PX + 480} y={400} w={200} size={110} color={AMB} s={t(1, pairS[k])} o={k < 3 ? t(1, pairS[k + 1]) : undefined}>{v}</Tx>
      ))}
      <Tick x={PX + 40} y={690} d={70} s={t(1, 0.88)} />
      <M x={PX + 100} y={655} tex="4 + 8 + 4 = 16" size={64} s={t(1, 0.88)} />
    </>
  );
};

// ============================== sol1-add ==============================
const Add: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Grid spec={(r, c, f) => {
        const p = isPeak(r, c);
        const o: CS = { num: B[r - 1][c - 1], peak: p ? -1 : undefined, chip: p ? '1' : '0', chipS: t(0, 0.35 + 0.012 * ((r - 1) * 4 + c)), chipCol: p ? OK : '#a8b0c2' };
        if (r === 1 && c === 1) { o.ring = PUR; o.ringOp = win(f, t(1, 0), t(2, 0)); }
        return o;
      }} />
      <Tx x={PX} y={120} size={50} color={C.muted} s={t(1, 0.1)} o={t(2, 0)}>this corner, on 3 shuffles</Tx>
      {['1', '0', '0'].map((v, i) => (
        <Card key={i} x={PX + i * 150} y={200} w={120} h={120} s={t(1, 0.25 + i * 0.1)} o={t(2, 0)} color={i === 0 ? OK : C.line}>
          <div style={{ fontSize: 68, fontWeight: 900, textAlign: 'center', lineHeight: '108px', color: i === 0 ? OK : C.muted }}>{v}</div>
        </Card>
      ))}
      <M x={PX} y={390} tex="\text{average}=\dfrac{1+0+0}{3}=\dfrac13" size={64} s={t(1, 0.62)} o={t(2, 0)} />
      <Tx x={PX} y={130} size={56} s={t(2, 0.05)} o={t(3, 0)}>number of peaks = total points</Tx>
      <M x={PX} y={230} tex="1+1+1+1=4" size={72} color={NAVY} s={t(2, 0.25)} o={t(3, 0)} />
      <Tx x={PX} y={400} size={56} s={t(2, 0.55)} o={t(3, 0)}>average number of peaks</Tx>
      <Tx x={PX} y={500} size={56} color={BLU} s={t(2, 0.7)} o={t(3, 0)}>= sum of the 16 averages</Tx>
      <Links links={[{ from: [4, 1], to: [4, 2], s: t(3, 0.1), col: RED }]} />
      <Tx x={PX} y={150} size={64} color={RED} s={t(3, 0.15)}>never both peaks</Tx>
      <Tick x={PX + 40} y={330} d={70} s={t(3, 0.6)} />
      <Tx x={PX + 100} y={296} size={60} s={t(3, 0.6)}>every peak = 1 point</Tx>
    </>
  );
};

// ============================== sol1-answer ==============================
const Answer1: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Grid spec={(r, c) => {
        const k = kind(r, c);
        return { fill: KC[k], fillOp: 0.38, lab: CH[k], labS: -30 };
      }} />
      <M x={PX} y={50} tex={`4\\times${cl(PUR, '\\dfrac13')}=\\dfrac43`} size={48} s={t(0, 0.55)} />
      <M x={PX} y={200} tex={`8\\times${cl(AMB, '\\dfrac14')}=2`} size={48} s={t(1, 0.55)} />
      <M x={PX} y={350} tex={`4\\times${cl(GRN, '\\dfrac15')}=\\dfrac45`} size={48} s={t(2, 0.55)} />
      <M x={PX} y={520} tex="\dfrac{20}{15}+\dfrac{30}{15}+\dfrac{12}{15}" size={48} s={t(3, 0.45)} />
      <M x={1290} y={500} tex="=\dfrac{62}{15}" size={68} color={OK} s={t(4, 0.59)} />
      <Chs x={PX - 20} y={700} w={196} start={() => -30} lit={(i) => (i === 3 ? t(4, 0.85) : NEVER)} />
      <Chime at={t(4, 0.93)} />
    </>
  );
};

// ============================== sol2-sixty ==============================
const Stack: React.FC<{ x: number; y: number; cell: number; s: number }> = ({ x, y, cell, s }) => (
  <>
    {[0, 1, 2].map((i) => <Grid key={i} cell={cell} L={x + i * 26} T={y + i * 26} s={s + i * 5} spec={() => ({})} />)}
  </>
);
const Sixty: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const rows: [string, string, string, string, number][] = [['corner', PUR, '20 \\times 4 = 80', '', 2], ['edge', AMB, '15 \\times 8 = 120', '', 3], ['middle', GRN, '12 \\times 4 = 48', '', 4]];
  return (
    <>
      <Stack x={120} y={150} cell={56} s={t(0, 0.35)} />
      <Tx x={120} y={440} w={420} size={64} s={t(0, 0.5)}>60 boards</Tx>
      <M x={120} y={540} tex={`60\\div3=${cl(PUR, '20')}`} size={56} s={t(1, 0.4)} />
      <M x={120} y={625} tex={`60\\div4=${cl(AMB, '15')}`} size={56} s={t(1, 0.58)} />
      <M x={120} y={710} tex={`60\\div5=${cl(GRN, '12')}`} size={56} s={t(1, 0.76)} />
      <Tx x={680} y={120} w={1160} size={52} color={C.muted} s={t(2, 0.0)}>on average, in 60 boards</Tx>
      {rows.map(([nm, col, tex, , li], i) => (
        <div key={nm}>
          <Chip x={680} y={250 + i * 165} color={col} size={48} w={220} s={t(li, 0.1)}>{nm}</Chip>
          <M x={950} y={236 + i * 165} tex={tex} size={72} color={col} s={t(li, 0.45)} />
        </div>
      ))}
    </>
  );
};

// ============================== sol2-answer ==============================
const Answer2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Stack x={100} y={150} cell={46} s={-30} />
      <M x={560} y={110} tex="80+120+48=248" size={64} s={t(0, 0.25)} />
      <M x={560} y={215} tex="\text{peaks on 60 boards}: \dfrac{248}{60}" size={56} s={t(0, 0.62)} />
      <M x={560} y={400} tex="\dfrac{248\div4}{60\div4}=\dfrac{62}{15}" size={72} color={OK} s={t(1, 0.2)} />
      <Tick x={1700} y={460} d={80} s={t(1, 0.75)} />
      <Chime at={t(1, 0.92)} />
      <Card x={560} y={590} w={560} h={240} s={t(2, 0.55)} color={C.line}>
        <div style={{ padding: '14px 24px' }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>fractions</div>
          <Tex tex="\dfrac13,\ \dfrac14,\ \dfrac15" size={60} />
        </div>
      </Card>
      <Card x={1170} y={590} w={560} h={240} s={t(2, 0.7)} color={C.line}>
        <div style={{ padding: '14px 24px' }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>whole numbers</div>
          <Tex tex="20,\ 15,\ 12" size={64} />
        </div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const TrapCard: React.FC<{ y: number; tex: string; green: string; s: number; gs: number; o: number; size?: number }> = ({ y, tex, green, s, gs, o, size = 48 }) => (
  <>
    <Card x={PX - 20} y={y} w={1000} h={230} s={s} o={o} color={RED}>
      <div style={{ padding: '24px 24px 0', whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} /></div>
    </Card>
    <Cross x={PX + 920} y={y + 40} d={60} s={s + 6} o={o} />
    <Tx x={PX} y={y + 165} size={38} color={OK} s={gs} o={o}>{green}</Tx>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const nb3: [number, number][] = [[1, 2], [1, 4], [2, 3]];
  return (
    <>
      <Grid spec={(r, c, f) => {
        const k = kind(r, c);
        const o: CS = {};
        if (f < t(5, 0)) {
          if (f < t(2, 0)) {
            o.lab = '\\dfrac15'; o.labS = t(0, 0.5);
            if (f >= t(1, 0.45)) { o.lab = CH[k]; o.labS = t(1, 0.5); o.fill = KC[k]; o.fillOp = 0.32 * ease(f, t(1, 0.45 + (k === 'edge' ? 0.15 : 0)), 8); if (k === 'mid') o.fillOp = 0.32 * ease(f, t(1, 0.45), 8); }
            if (f >= t(1, 0.45) && k === 'corner') { o.lab = '\\dfrac13'; }
          }
          const on3 = (r === 1 && c === 3) || nb3.some(([a, b]) => a === r && b === c);
          if (on3 && f >= t(2, 0) && f < t(3, 0)) { o.ring = AMB; o.ringOp = ease(f, t(2, 0.3), 10); o.fill = r === 1 && c === 3 ? AMB : undefined; o.fillOp = 0.35; }
          if (r === 1 && c === 1 && f >= t(3, 0) && f < t(5, 0)) { o.ring = PUR; o.ringOp = ease(f, t(3, 0.2), 10); o.fill = PUR; o.fillOp = 0.3; }
          if (f >= t(3, 0) && f < t(4, 0)) { if (r === 1 && c === 2 || r === 2 && c === 1) { o.ring = PUR; o.ringOp = ease(f, t(3, 0.3), 10); } }
          if (r === 2 && c === 2 && f >= t(4, 0.4) && f < t(5, 0)) { o.fill = RED; o.fillOp = 0.45 * (0.5 + 0.5 * Math.sin(f / 3)); o.ring = RED; }
          return o;
        }
        o.num = B[r - 1][c - 1];
        const on = r === 3 && c === 3;
        if (on) { o.ring = BLU; o.ringOp = ease(f, t(5, 0.1), 10); o.peak = t(5, 0.8); }
        if (NB4.some(([a, b]) => a === r && b === c)) { o.ring = OK; o.ringOp = ease(f, t(5, 0.3), 10); }
        return o;
      }} />
      <Links links={[{ from: [3, 3], to: [4, 2], s: t(5, 0.55), col: RED, dash: true }]} />
      <Cross x={ctr(3.5, 2.5)[0]} y={ctr(3.5, 2.5)[1]} d={60} s={t(5, 0.62)} />
      {NB4.map(([r, c], i) => (
        <Tick key={i} x={ctr(r, c)[0] + 46} y={ctr(r, c)[1] - 46} d={44} s={t(5, 0.32 + i * 0.05)} />
      ))}
      <Tx x={PX} y={150} w={980} size={64} s={t(5, 0.2)}>only squares that<br />share a side count</Tx>
      <TrapCard y={100} tex="16\times\dfrac15=\dfrac{16}{5}" green="corner 1/3 · edge 1/4 · middle 1/5" s={t(0, 0.1)} gs={t(1, 0.55)} o={t(2, 0.2)} />
      <TrapCard y={100} tex="4\times\dfrac13+8\times\dfrac15+4\times\dfrac15=\dfrac{56}{15}" green="edge: 3 neighbors + itself = 4 squares, 1/4" s={t(2, 0.2)} gs={t(2, 0.6)} o={t(3, 0.1)} size={48} />
      <TrapCard y={100} tex="4\times\dfrac12+8\times\dfrac13+4\times\dfrac14=\dfrac{17}{3}" green="2 neighbors + itself = 3" s={t(3, 0.1)} gs={t(3, 0.6)} o={t(4, 0.1)} size={48} />
      <TrapCard y={100} tex="4\times\dfrac14+8\times\dfrac16+4\times\dfrac19=\dfrac{25}{9}" green="a diagonal square is not a neighbor" s={t(4, 0.1)} gs={t(4, 0.8)} o={t(5, 0)} size={48} />
    </>
  );
};

// ============================== variant ==============================
const G3 = { n: 3, cell: 180, L: 150, T: 200 };
const VText: React.FC<{ size: number; hl?: number }> = ({ size, hl = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.38 }}>
      The numbers 1 to 9 are placed at random in a <span style={{ whiteSpace: 'nowrap' }}>3 × 3</span> grid, one in each square. A square is a valley if its number is <span style={{ background: f >= hl ? C.primarySoft : 'none', borderRadius: 8, fontWeight: 900 }}>smaller</span> than the number in every square that shares a side with it. What is the expected number of valleys?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Grid {...G3} />
      <Card x={800} y={110} w={1040} h={500} s={-30}><VText size={50} hl={t(1, 0.55)} /></Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1160} h={520} s={-30}><VText size={48} /></Card>
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const k3 = (r: number, c: number): Kind => ((r === 1 || r === 3) && (c === 1 || c === 3) ? 'corner' : r === 2 && c === 2 ? 'mid' : 'edge');
  const st = [t(1, 0.4), t(2, 0.4), t(3, 0.4)];
  const si = { corner: 0, edge: 1, mid: 2 };
  return (
    <>
      <Grid {...G3} spec={(r, c, f) => {
        const k = k3(r, c);
        return { fill: KC[k], fillOp: 0.38 * ease(f, st[si[k]] - 14, 10), lab: CH[k], labS: st[si[k]] };
      }} />
      <LShape x={PX} y={140} v={[5, 12, 9]} big={5} s={t(0, 0.35)} o={t(1, 0)} col={GRN} cell={110} />
      <M x={PX} y={400} tex="\text{chance}=\dfrac{1}{\text{squares competing}}" size={48} s={t(0, 0.65)} o={t(1, 0)} />
      <M x={PX} y={80} tex={`4\\times${cl(PUR, '\\dfrac13')}=\\dfrac43`} size={48} s={t(1, 0.55)} />
      <M x={PX} y={235} tex={`4\\times${cl(AMB, '\\dfrac14')}=1`} size={48} s={t(2, 0.55)} />
      <M x={PX} y={390} tex={`1\\times${cl(GRN, '\\dfrac15')}=\\dfrac15`} size={48} s={t(3, 0.55)} />
      <M x={PX} y={570} tex="\dfrac{20}{15}+\dfrac{15}{15}+\dfrac{3}{15}" size={56} color={NAVY} s={t(4, 0.2)} w={600} />
      <M x={PX + 590} y={570} tex="=\dfrac{38}{15}" size={56} color={NAVY} s={t(4, 0.81)} w={300} />
      <Tick x={PX + 880} y={640} d={80} s={t(4, 0.88)} />
      <Chime at={t(4, 0.95)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Grid spec={(r, c, f) => {
        const k = kind(r, c);
        const one = r === 1 && c === 1;
        const s = one ? t(0, 0.1) : t(0, 0.5 + 0.015 * ((r - 1) * 4 + c));
        return { fill: KC[k], fillOp: 0.38 * ease(f, s, 10), lab: CH[k], labS: s };
      }} />
      <M x={PX} y={170} tex="\dfrac13+\dfrac14+\dfrac14+\dfrac13+\cdots" size={64} s={t(0, 0.55)} />
      <Tx x={PX} y={360} size={50} s={t(0, 0.65)} o={t(1, 0)}>expected count = <span style={{ color: BLU }}>sum of the chances</span></Tx>
      <M x={PX} y={480} tex="\text{chance}=\dfrac{1}{\text{neighbors}+1}" size={72} color={NAVY} s={t(1, 0.3)} />
      <SignOff start={t(2, 0.62)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': Corner,
  'sol1-others': Others,
  'sol1-count': Count,
  'sol1-add': Add,
  'sol1-answer': Answer1,
  'sol2-sixty': Sixty,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Watch the', <span key="a" style={{ color: RED }}>edges</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Grid W={640} H={600} L={40} T={20} cell={140} s={-100} spec={(r, c) => {
        const p = isPeak(r, c);
        return { num: B[r - 1][c - 1], fill: p ? BLU : undefined, fillOp: 0.3, peak: p ? -100 : undefined };
      }} />
    </div>
  </ThumbFrame>
);
