import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Text } from '../../lib/ui';

export const SLUG = '2026-12-25-three-squares-one-color';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const AMB = C.amber;
const BLU = C.blue;
const LIGHT = '#f3ecdc';
const DARK = '#8a9bb0';
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const lt = (r: number, c: number) => (r + c) % 2 === 0;
const team = (r: number) => (r % 2 === 1 ? PUR : GRN);
const has = (a: number[], v: number) => a.includes(v);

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
const Chip: React.FC<{ x: number; y: number; color: string; size?: number; s?: number; o?: number; w?: number; children: React.ReactNode }> = ({ x, y, color, size = 52, s = 0, o, w, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: 32, padding: '10px 32px', fontSize: size, fontWeight: 900, boxSizing: 'border-box', lineHeight: 1.2 }}>{children}</div>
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
const Tick: React.FC<{ x: number; y: number; d?: number; s: number }> = ({ x, y, d = 80, s }) => {
  const f = useCurrentFrame();
  const k = Math.min(pop(f, s), 1.1);
  return (
    <A s={s}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${k})` }}>
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </A>
  );
};
const Rv: React.FC<{ s: number; color?: string; children: React.ReactNode }> = ({ s, color = OK, children }) => {
  const f = useCurrentFrame();
  return <span style={{ color, opacity: ease(f, s, 10) }}>{children}</span>;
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

// ---------- the board ----------
type KF = [number, number, number]; // frame, row, column
type Tok = { kf: KF[]; s?: number; o?: number; label?: string; col?: string; lines?: [number, number?] };
type Tn = { col: string; op: number; hatch?: boolean };
type Band = { kind: 'r' | 'c'; i: number; col: string; s: number; o?: number };
type BP = {
  n?: number; cell?: number; L?: number; T?: number; W?: number; H?: number; s?: number;
  nums?: number; numCol?: number;
  rp?: (r: number, f: number) => number; cp?: (c: number, f: number) => number;
  tint?: (r: number, c: number, f: number) => Tn | undefined;
  glow?: (r: number, c: number, f: number) => string | undefined;
  dim?: (r: number, c: number, f: number) => number;
  toks?: Tok[]; bands?: Band[]; lines?: { kind: 'r' | 'c'; i: number; s: number; o?: number }[];
};
const tokPos = (t: Tok, f: number): [number, number] => {
  let cur: [number, number] = [t.kf[0][1], t.kf[0][2]];
  for (let i = 1; i < t.kf.length; i++) {
    const k = t.kf[i];
    if (f >= k[0]) {
      const a = ease(f, k[0], 14);
      const p = t.kf[i - 1];
      cur = [p[1] + (k[1] - p[1]) * a, p[2] + (k[2] - p[2]) * a];
    }
  }
  return cur;
};
const tokTarget = (t: Tok, f: number): [number, number] => {
  let r = t.kf[0][1];
  let c = t.kf[0][2];
  for (const k of t.kf) if (f >= k[0]) { r = k[1]; c = k[2]; }
  return [r, c];
};
const Board: React.FC<BP> = ({ n = 8, cell = 80, L = 150, T = 180, W = 1920, H = 1080, s = -30, nums, numCol, rp = (r) => r, cp = (c) => c, tint, glow, dim, toks = [], bands = [], lines = [] }) => {
  const f = useCurrentFrame();
  const X = (c: number) => L + cell * (cp(c, f) - 0.5);
  const Y = (r: number) => T + cell * (rp(r, f) - 0.5);
  const idx = Array.from({ length: n }, (_, i) => i + 1);
  const ln = [...lines.map((l) => ({ kind: l.kind, i: l.i, a: ease(f, l.s, 10) * (1 - ease(f, l.o ?? NEVER, 10)) }))];
  for (const t of toks) {
    if (!t.lines) continue;
    const [r, c] = tokTarget(t, f);
    const a = ease(f, t.lines[0], 10) * (1 - ease(f, t.lines[1] ?? NEVER, 10)) * (1 - ease(f, t.o ?? NEVER, 8));
    ln.push({ kind: 'r', i: r, a }, { kind: 'c', i: c, a });
  }
  const closed = (r: number, c: number) => ln.reduce((m, l) => Math.max(m, l.a * ((l.kind === 'r' && l.i === r) || (l.kind === 'c' && l.i === c) ? 1 : 0)), 0);
  const fade = ease(f, s, 12);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: fade }}>
      <defs>
        {[PUR, GRN].map((c) => (
          <pattern key={c} id={`h${c.slice(1)}`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={14} height={14} fill={c} fillOpacity={0.12} />
            <rect width={6} height={14} fill={c} fillOpacity={0.75} />
          </pattern>
        ))}
      </defs>
      {nums !== undefined && idx.map((i) => {
        const col = numCol !== undefined && f >= numCol ? (i % 2 ? PUR : GRN) : C.ink;
        return (
          <g key={i} opacity={ease(f, nums, 14)} fontWeight={900} fontSize={48} fill={col} textAnchor="middle">
            <text x={X(i)} y={T - 22}>{i}</text>
            <text x={L - 36} y={Y(i) + 17}>{i}</text>
          </g>
        );
      })}
      {idx.map((r) => idx.map((c) => {
        const x = X(c) - cell / 2;
        const y = Y(r) - cell / 2;
        const tn = tint?.(r, c, f);
        const g = glow?.(r, c, f);
        const dm = dim?.(r, c, f) ?? 0;
        const cl = closed(r, c);
        return (
          <g key={`${r}-${c}`}>
            <rect x={x} y={y} width={cell} height={cell} fill={lt(r, c) ? LIGHT : DARK} stroke="#fff" strokeWidth={2} />
            {tn && <rect x={x} y={y} width={cell} height={cell} fill={tn.hatch ? `url(#h${tn.col.slice(1)})` : tn.col} fillOpacity={tn.hatch ? tn.op * 2 : tn.op} />}
            {tn && !tn.hatch && tn.op > 0.2 && <circle cx={x + cell / 2} cy={y + cell / 2} r={cell * 0.09} fill={tn.col} />}
            {dm > 0.01 && <rect x={x} y={y} width={cell} height={cell} fill="#475569" fillOpacity={0.6 * dm} />}
            {cl > 0.01 && <rect x={x} y={y} width={cell} height={cell} fill="#64748b" fillOpacity={0.25 * cl} />}
            {g && <rect x={x + 4} y={y + 4} width={cell - 8} height={cell - 8} rx={8} fill={g} fillOpacity={0.3 + 0.12 * Math.sin(f / 5)} stroke={g} strokeWidth={6} />}
          </g>
        );
      }))}
      {bands.map((b, k) => {
        const a = ease(f, b.s, 12) * (1 - ease(f, b.o ?? NEVER, 10));
        const p = b.kind === 'r' ? Y(b.i) : X(b.i);
        return b.kind === 'r'
          ? <rect key={k} x={L} y={p - cell / 2} width={n * cell} height={cell} fill={b.col} fillOpacity={0.38 * a} />
          : <rect key={k} x={p - cell / 2} y={T} width={cell} height={n * cell} fill={b.col} fillOpacity={0.38 * a} />;
      })}
      {ln.map((l, k) => l.a > 0.01 && (l.kind === 'r'
        ? <line key={k} x1={L - 6} x2={L + n * cell + 6} y1={Y(l.i)} y2={Y(l.i)} stroke={RED} strokeWidth={5} opacity={0.85 * l.a} />
        : <line key={k} y1={T - 6} y2={T + n * cell + 6} x1={X(l.i)} x2={X(l.i)} stroke={RED} strokeWidth={5} opacity={0.85 * l.a} />))}
      {toks.map((t, k) => {
        const [r, c] = tokPos(t, f);
        const a = ease(f, t.s ?? -30, 10) * (1 - ease(f, t.o ?? NEVER, 10));
        if (a < 0.01) return null;
        // tokens follow the shuffle: interpolate the displayed position of the (fractional) square
        const cx = L + cell * (cpFrac(cp, c, f) - 0.5);
        const cy = T + cell * (cpFrac(rp, r, f) - 0.5);
        const lift = t.o !== undefined ? ease(f, t.o, 10) * 60 : 0;
        return (
          <g key={k} opacity={a} transform={`translate(0,${-lift})`}>
            <circle cx={cx} cy={cy} r={cell * 0.34} fill={t.col ?? PUR} stroke="#fff" strokeWidth={5} />
            {t.label && <text x={cx} y={cy + cell * 0.14} textAnchor="middle" fontSize={cell * 0.4} fontWeight={900} fill="#fff">{t.label}</text>}
          </g>
        );
      })}
    </svg>
  );
};
/** displayed position of a fractional index: linear between the neighbours' positions */
const cpFrac = (p: (i: number, f: number) => number, v: number, f: number) => {
  const lo = Math.floor(v);
  const hi = Math.ceil(v);
  if (lo === hi) return p(lo, f);
  return p(lo, f) + (p(hi, f) - p(lo, f)) * (v - lo);
};

// shuffle: odd rows / columns to the front, in order
const FIN = (i: number) => (i % 2 === 1 ? (i + 1) / 2 : 4 + i / 2);
const shuf = (s: number, d = 36) => (i: number, f: number) => i + (FIN(i) - i) * ease(f, s, d);
const SH = (i: number) => FIN(i);

// helpers for the standard 8×8 board
const px = (c: number) => 150 + 80 * (c - 0.5);
const py = (r: number) => 180 + 80 * (r - 0.5);
const O8 = [1, 3, 5, 7];
const E8 = [2, 4, 6, 8];
const teamTint = (s: number | ((f: number) => number), only?: 'O' | 'E') => (r: number, c: number, f: number): Tn | undefined => {
  if (!lt(r, c)) return undefined;
  const isO = r % 2 === 1;
  if (only && (only === 'O') !== isO) return undefined;
  const st = typeof s === 'number' ? s : s(f);
  return { col: team(r), op: 0.45 * ease(f, st, 14) };
};
const darkTint = (s: number) => (r: number, c: number, f: number): Tn | undefined => (lt(r, c) ? undefined : { col: team(r), op: 0.4 * ease(f, s, 14), hatch: true });
const glowSet = (rows: number[], cols: number[], col: string, s: number, o = NEVER) => (r: number, c: number, f: number) => (has(rows, r) && has(cols, c) && f >= s && f < o ? col : undefined);
const or3 = (...fs: ((r: number, c: number, f: number) => string | undefined)[]) => (r: number, c: number, f: number) => { for (const g of fs) { const v = g(r, c, f); if (v) return v; } return undefined; };

const TK3 = (s = -30, extra: Partial<Tok> = {}): Tok[] => [
  { kf: [[0, 3, 5]], s, label: '1', ...extra },
  { kf: [[0, 8, 2]], s, label: '2', ...extra },
  { kf: [[0, 5, 7]], s, label: '3', ...extra },
];
const PX = 880;
const PC = 1370;

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Board toks={TK3()} />
      <Tx x={PC} y={300} w={900} size={280} align="center" s={t(0, 0.65)} color={AMB}>½ ?</Tx>
      <Cross x={PC + 250} y={330} d={200} s={t(1, 0.1)} />
    </>
  );
};

// ============================== question ==============================
const CHS = ['1248', '2496', '4992', '9408', '18816'];
const QText: React.FC<{ size: number; qs?: number; hl?: number }> = ({ size, qs = 0, hl = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ padding: '26px 38px', fontSize: size, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, qs, 10) }}>
      Three squares of an 8 × 8 chessboard are chosen so that <span style={{ background: f >= hl ? C.primarySoft : 'none', borderRadius: 8, fontWeight: f >= hl ? 900 : 700 }}>no two are in the same row or the same column</span>. All three are the <b>same color</b>. How many such choices are there?
    </div>
  );
};
const Chs: React.FC<{ x: number; y: number; w: number; size: number; start: (i: number) => number; cols?: number; gap?: number }> = ({ x, y, w, size, start, cols = 5, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: x + (i % cols) * (w + gap), top: y + Math.floor(i / cols) * (size * 1.9), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '8px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lines = TK3().map((k) => ({ ...k, lines: [t(0, 0.62)] as [number] }));
  return (
    <>
      <Board toks={lines.map((k) => ({ ...k, s: -30 }))} />
      <Card x={PX} y={90} w={980} h={440} s={-30}><QText size={50} hl={t(0, 0.6)} /></Card>
      <Chs x={PX} y={600} w={310} size={56} start={(i) => t(2, 0.1 + i * 0.1)} cols={3} gap={25} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 3, 5], [t(2, 0.3), 8, 2], [t(2, 0.68), 5, 7]], label: '1' },
    { kf: [[0, 8, 2], [t(2, 0.3), 5, 7], [t(2, 0.68), 3, 5]], label: '2' },
    { kf: [[0, 5, 7], [t(1, 0.3), 5, 6], [t(1, 0.6), 5, 7], [t(2, 0.3), 3, 5], [t(2, 0.68), 8, 2]], label: '3' },
  ];
  return (
    <>
      <Board toks={toks} />
      <Chip x={PX} y={150} color={PUR} size={48} s={t(0, 0.1)}>3 different rows, 3 different columns</Chip>
      <Chip x={PX} y={330} color={BLU} size={54} s={t(1, 0.05)}>all light OR all dark</Chip>
      <Chip x={PX} y={510} color={GRN} size={54} s={t(2, 0.05)}>order doesn't matter</Chip>
      <Cross x={px(6) + 30} y={py(5) - 30} d={64} s={t(1, 0.35)} o={t(1, 0.62)} />
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Board cell={36} L={100} T={540} />
    <Card x={100} y={130} w={1150} h={380} s={-30}><QText size={48} /></Card>
    <Chs x={440} y={560} w={225} size={52} start={() => 0} cols={3} gap={16} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================== sol1-teams ==============================
const Teams: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [{ kf: [[0, 1, 1], [t(1, 0.35), 1, 2], [t(1, 0.68), 2, 2]], s: t(1, 0.05) }];
  const sw = (i: number) => t(4, 0.05 + i * 0.04);
  const bands: Band[] = [
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((r, i) => ({ kind: 'r' as const, i: r, col: team(r), s: sw(i) })),
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((c, i) => ({ kind: 'c' as const, i: c, col: team(c), s: sw(i) + 60 })),
  ];
  return (
    <>
      <Board nums={t(0, 0.3)} numCol={t(1, 0)} toks={toks} tint={(r, c, ff) => teamTint(t(2, 0.1), 'O')(r, c, ff) ?? teamTint(t(3, 0.1), 'E')(r, c, ff)} bands={bands} />
      <Tx x={px(1.5)} y={py(1.5) - 16} w={200} size={48} color={AMB} align="center" s={t(1, 0.4)} o={t(1, 0.52)}>flip</Tx>
      <Tx x={px(2) + 90} y={py(2) - 16} w={200} size={48} color={AMB} align="center" s={t(1, 0.7)} o={t(1, 0.85)}>flip</Tx>
      <Chip x={PX} y={150} color={PUR} size={50} s={t(1, 0.82)}>(1, 1): odd, odd</Chip>
      <Chip x={PX} y={250} color={GRN} size={50} s={t(1, 0.9)}>(2, 2): even, even</Chip>
      <Tx x={PX} y={400} size={72} color={PUR} s={t(2, 0.5)} o={t(3, 0.4)}>4 × 4 = 16</Tx>
      <Tx x={PX} y={500} size={50} color={PUR} s={t(2, 0.55)} o={t(3, 0.4)}>Team Odd: odd row, odd column</Tx>
      <Tx x={PX} y={400} size={72} color={GRN} s={t(3, 0.5)}>16</Tx>
      <Tx x={PX} y={500} size={50} color={GRN} s={t(3, 0.55)}>Team Even: even row, even column</Tx>
      <Chip x={PX} y={700} color={C.ink} size={56} s={t(4, 0.6)}>never share a row or a column</Chip>
    </>
  );
};

// ============================== sol1-first ==============================
const First: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [{ kf: [[0, 3, 5]], s: t(0, 0.5), lines: [t(1, 0.2)] }];
  return (
    <>
      <Board nums={-30} numCol={-30} toks={toks} tint={teamTint(-30)} glow={or3(glowSet([1, 5, 7], [1, 3, 7], PUR, t(1, 0.45), t(2, 0.0)), glowSet(E8, E8, GRN, t(2, 0.1)))} />
      <Tx x={PX} y={110} size={64} s={-30}>1st pick: 64</Tx>
      <Tx x={PX} y={300} size={72} color={PUR} s={t(1, 0.7)} o={t(2, 0.05)}>3 × 3 = 9</Tx>
      <Tx x={PX} y={300} size={72} color={GRN} s={t(2, 0.35)}>16</Tx>
      <Tx x={PX} y={420} size={50} color={C.muted} s={t(2, 0.6)}>no red line crosses a green square</Tx>
    </>
  );
};

// ============================== sol1-same ==============================
const Same: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 3, 5]], lines: [-30] },
    { kf: [[0, 7, 1]], s: t(0, 0.2), lines: [t(0, 0.35)] },
  ];
  return (
    <>
      <Board nums={-30} numCol={-30} toks={toks} tint={teamTint(-30)} glow={or3(glowSet([1, 5], [3, 7], PUR, t(0, 0.6), t(1, 0.0)), glowSet(E8, E8, GRN, t(1, 0.15)))} />
      <Card x={PX} y={90} w={980} h={100} s={-30}><div style={{ padding: '14px 36px', fontSize: 56, fontWeight: 900 }}>2nd pick: <span style={{ color: PUR }}>same team</span></div></Card>
      <Tx x={PX} y={240} size={68} s={t(0, 0.08)}>9 ways</Tx>
      <Tx x={PX} y={350} size={72} color={PUR} s={t(0, 0.7)}>2 × 2 = 4</Tx>
      <Tx x={PX} y={460} size={72} color={GRN} s={t(1, 0.3)}>16 stay open</Tx>
      <Tx x={PX} y={570} size={72} s={t(1, 0.6)}>4 + 16 = 20</Tx>
      <Tx x={PX} y={720} size={76} s={t(2, 0.2)}>9 × 20 = <span style={{ color: OK }}>180</span></Tx>
    </>
  );
};

// ============================== sol1-other ==============================
const Other: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 3, 5]], lines: [-30] },
    { kf: [[0, 7, 1]], s: -30, o: t(0, 0.05), lines: [-30] },
    { kf: [[0, 6, 2]], s: t(0, 0.3), lines: [t(0, 0.45)], col: GRN },
  ];
  return (
    <>
      <Board nums={-30} numCol={-30} toks={toks} tint={teamTint(-30)} glow={or3(glowSet([1, 5, 7], [1, 3, 7], PUR, t(1, 0.1)), glowSet([2, 4, 8], [4, 6, 8], GRN, t(1, 0.1)))} />
      <Card x={PX} y={90} w={980} h={100} s={t(0, 0.02)}><div style={{ padding: '14px 36px', fontSize: 56, fontWeight: 900 }}>2nd pick: <span style={{ color: GRN }}>other team</span></div></Card>
      <Tx x={PX} y={240} size={68} s={t(0, 0.4)}>16 ways</Tx>
      <Tx x={PX} y={350} size={72} s={t(1, 0.2)}><span style={{ color: PUR }}>9</span> + <span style={{ color: GRN }}>9</span> = 18</Tx>
      <Tx x={PX} y={460} size={72} s={t(1, 0.62)}>16 × 18 = <span style={{ color: OK }}>288</span></Tx>
      <Box x={PX - 20} y={600} w={780} h={120} s={t(2, 0.5)} />
      <Tx x={PX + 10} y={620} size={76} s={t(2, 0.3)}>180 + 288 = 468</Tx>
    </>
  );
};

// ============================== sol1-every ==============================
const Every: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 3, 5]], o: t(0, 0.3), lines: [-30] },
    { kf: [[0, 4, 6]], s: t(0, 0.3), o: t(1, 0), lines: [t(0, 0.3)], col: GRN },
    { kf: [[0, 2, 3]], s: t(2, 0.6), lines: [t(2, 0.6)], col: GRN },
  ];
  return (
    <>
      <Board
        nums={-30} numCol={-30} toks={toks}
        tint={(r, c, f) => {
          const a = 1 - ease(f, t(1, 0.1), 12);
          if (a > 0.01 && lt(r, c)) return { col: team(r), op: 0.45 * a };
          return darkTint(t(1, 0.3))(r, c, f);
        }}
        glow={(r, c, f) => {
          if (f >= t(0, 0.5) && f < t(1, 0.1)) return glowSet([2, 6, 8], [2, 4, 8], GRN, 0)(r, c, f) ?? glowSet(O8, O8, PUR, 0)(r, c, f);
          if (f >= t(2, 0) && f < t(2, 0.6) && !lt(r, c)) return r % 2 === 0 ? GRN : PUR;
          if (f >= t(2, 0.6) && !lt(r, c)) {
            if (r % 2 === 0 && c % 2 === 1 && r !== 2 && c !== 3) return GRN;
            if (r % 2 === 1 && c % 2 === 0) return PUR;
          }
          return undefined;
        }}
      />
      <Tx x={PX} y={120} size={64} s={t(0, 0.4)} o={t(1, 0.0)}><span style={{ color: GRN }}>9</span> and <span style={{ color: PUR }}>16</span>, colors swapped</Tx>
      <Chip x={PX} y={250} color={C.ink} size={52} s={t(0, 0.7)} o={t(1, 0.0)}>468 again</Chip>
      <Chip x={PX} y={130} color={PUR} size={50} s={t(1, 0.5)}>odd row, even column</Chip>
      <Chip x={PX} y={230} color={GRN} size={50} s={t(1, 0.62)}>even row, odd column</Chip>
      <Tx x={PX} y={360} size={72} s={t(2, 0.15)} o={t(3, 0.0)}><span style={{ color: PUR }}>16</span> and <span style={{ color: GRN }}>16</span></Tx>
      <Chip x={PX} y={470} color={C.ink} size={52} s={t(2, 0.6)}>468 again</Chip>
      <Tx x={PX} y={640} size={76} s={t(3, 0.3)}>64 × 468 = 29952</Tx>
      <Chip x={PX} y={760} color={AMB} size={50} s={t(3, 0.7)}>picks in order</Chip>
    </>
  );
};

// ============================== sol1-answer ==============================
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const DOT = [AMB, BLU, GRN];
const Answer1: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const toks: Tok[] = [
    { kf: [[0, 3, 5]], label: '1', col: AMB },
    { kf: [[0, 7, 1]], label: '2', col: BLU },
    { kf: [[0, 6, 2]], label: '3', col: GRN },
  ];
  const k = pop(f, t(1, 0.45));
  return (
    <>
      <Board toks={toks} />
      {ORD.map((o, i) => (
        <A key={i} s={t(0, 0.25 + i * 0.1)} o={t(1, 0)}>
          <div style={{ position: 'absolute', left: PX + (i % 3) * 330, top: 170 + Math.floor(i / 3) * 170, width: 300, height: 140, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
            {o.map((d, j) => <div key={j} style={{ width: 72, height: 72, borderRadius: '50%', background: DOT[d], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d + 1}</div>)}
          </div>
        </A>
      ))}
      <Tx x={PX} y={540} size={76} s={t(0, 0.8)} o={t(1, 0)}>3 × 2 × 1 = 6</Tx>
      <Tx x={PX} y={300} size={80} s={t(1, 0.05)}>29952 ÷ 6 = <Rv s={t(1, 0.3)}>4992</Rv></Tx>
      {k > 0 && <div style={{ position: 'absolute', left: PX, top: 470, background: OK, color: '#fff', fontSize: 96, fontWeight: 900, borderRadius: 60, padding: '10px 50px', transform: `scale(${k})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>Answer: 4992 (C)</div>}
      <Chime at={t(1, 0.88)} />
    </>
  );
};

// ============================== sol2-shuffle ==============================
const Shuffle: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const rs = t(0, 0.3);
  const cs = t(0, 0.62);
  const rp = shuf(rs);
  const cp = shuf(cs);
  const toks = TK3().map((k) => ({ ...k, lines: [t(1, 0.1)] as [number] }));
  return (
    <>
      <Board nums={-30} numCol={-30} rp={rp} cp={cp} toks={toks} />
      <Box x={150 - 6} y={180 - 6} w={332} h={332} color={PUR} s={t(2, 0.3)} />
      <Box x={470 - 6} y={500 - 6} w={332} h={332} color={GRN} s={t(2, 0.4)} />
      <Tx x={PX} y={200} size={64} s={t(1, 0.2)}>still 3 rows, 3 columns</Tx>
      <Tx x={PX} y={340} size={64} color={PUR} s={t(2, 0.4)}>two solid 4 × 4 blocks</Tx>
      <Tx x={PX} y={460} size={56} color={C.muted} s={t(2, 0.55)}>they meet only at a corner</Tx>
    </>
  );
};

// ============================== shared shuffled board ==============================
const Shuf2: React.FC<BP & { quiet?: boolean; blocks?: number }> = ({ blocks = 0, ...p }) => (
  <>
    <Board nums={-30} numCol={-30} rp={(r) => SH(r)} cp={(c) => SH(c)} {...p} />
    <Box x={150 - 6} y={180 - 6} w={332} h={332} color={PUR} s={-30} />
    <Box x={470 - 6} y={500 - 6} w={332} h={332} color={GRN} s={-30} />
    {blocks > 0 && <>
      <Box x={470 - 6} y={180 - 6} w={332} h={332} color={C.muted} s={blocks} dash />
      <Box x={150 - 6} y={500 - 6} w={332} h={332} color={C.muted} s={blocks} dash />
    </>}
  </>
);

// ============================== sol2-three ==============================
const Three: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const toks: Tok[] = [
    { kf: [[0, 1, 3]], s: t(1, 0.5), label: '1' },
    { kf: [[0, 3, 7]], s: t(1, 0.5), label: '2' },
    { kf: [[0, 7, 1]], s: t(1, 0.5), label: '3' },
  ];
  return (
    <>
      <Shuf2
        toks={toks}
        glow={or3(glowSet([1, 3, 7], O8, PUR, t(0, 0.45), t(1, 0)), glowSet([1, 3, 7], [1, 3, 7], PUR, t(1, 0.1)))}
        dim={(r, c, ff) => (r === 5 && lt(r, c) && r % 2 === 1 && ff >= t(0, 0.5) && ff < t(1, 0) ? 0.5 : 0)}
      />
      <Tx x={PX} y={110} size={54} color={PUR} s={t(0, 0.05)}>top block: rows 1, 3, 5, 7</Tx>
      <Tx x={PX} y={190} size={54} color={GRN} s={t(0, 0.08)}>bottom block: rows 2, 4, 6, 8</Tx>
      <Tx x={PX} y={320} size={68} s={t(0, 0.5)}>rows: 4 ways</Tx>
      <Tx x={PX} y={430} size={68} s={t(1, 0.15)}>columns: 4 ways</Tx>
      <Tx x={PX} y={540} size={68} s={t(1, 0.6)}>3 × 2 × 1 = 6 ways</Tx>
      <Tx x={PX} y={700} size={80} s={t(2, 0.25)}>4 × 4 × 6 = <span style={{ color: OK }}>96</span></Tx>
    </>
  );
};

// ============================== sol2-two ==============================
const Two: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 1, 5], [t(1, 0.75), 1, 3]], s: t(1, 0.1), label: '1' },
    { kf: [[0, 5, 3], [t(1, 0.75), 5, 5]], s: t(1, 0.1), label: '2' },
    { kf: [[0, 4, 6]], s: t(2, 0.5), label: '3', col: GRN },
  ];
  return (
    <>
      <Shuf2
        toks={toks}
        glow={or3(glowSet([1, 5], [3, 5], PUR, t(0, 0.4), t(2, 0.0)), glowSet(E8, E8, GRN, t(2, 0.15)))}
      />
      <Tx x={PX} y={150} size={60} s={t(0, 0.45)}>rows: (4 × 3) ÷ 2 = 6</Tx>
      <Tx x={PX} y={260} size={60} s={t(0, 0.6)}>columns: (4 × 3) ÷ 2 = 6</Tx>
      <Tx x={PX} y={400} size={72} s={t(1, 0.4)}>6 × 6 × 2 = <span style={{ color: PUR }}>72</span></Tx>
      <Tx x={PX} y={530} size={66} color={GRN} s={t(2, 0.2)}>16 for the last one</Tx>
      <Tx x={PX} y={660} size={80} s={t(2, 0.55)}>72 × 16 = <span style={{ color: OK }}>1152</span></Tx>
    </>
  );
};

// ============================== sol2-total ==============================
const Total: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 1, 3], [t(1, 0.3), 1, 5]], s: -30, label: '1' },
    { kf: [[0, 3, 7]], s: -30, o: t(1, 0.3), label: '2' },
    { kf: [[0, 4, 2]], s: t(1, 0.3), label: '2', col: GRN },
    { kf: [[0, 7, 1]], s: -30, o: t(1, 0.3), label: '3' },
    { kf: [[0, 8, 6]], s: t(1, 0.3), label: '3', col: GRN },
  ];
  return (
    <>
      <Shuf2 toks={toks} blocks={t(2, 0.1)} glow={(r, c, f) => (f >= t(2, 0.1) && !lt(r, c) ? BLU : undefined)} />
      <Tx x={PX} y={100} size={76} s={t(0, 0.3)}>96 + 1152 = 1248</Tx>
      <Chip x={PX} y={205} color={PUR} size={50} s={t(0, 0.6)}>top block has more</Chip>
      <Tx x={PX} y={315} size={76} s={t(1, 0.45)}>1248 × 2 = 2496</Tx>
      <Chip x={PX} y={420} color={BLU} size={50} s={t(1, 0.7)}>all light</Chip>
      <Tx x={PX} y={535} size={80} s={t(2, 0.3)}>2496 × 2 = <Rv s={t(2, 0.65)}>4992</Rv></Tx>
      <Tick x={PX + 780} y={575} s={t(2, 0.75)} />
      <Chime at={t(2, 0.85)} />
      <Chip x={PX} y={670} color={C.ink} size={46} s={t(3, 0.1)}>one pick at a time: quick</Chip>
      <Chip x={PX} y={755} color={GRN} size={46} s={t(3, 0.5)}>shuffle: see every case</Chip>
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const mixed: Tok[] = [
    { kf: [[0, 3, 5]], s: t(0, 0.4), label: '1' },
    { kf: [[0, 8, 2]], s: t(0, 0.4), label: '2' },
    { kf: [[0, 5, 6]], s: t(0, 0.4), o: t(3, 0), label: '3', col: RED },
    { kf: [[0, 5, 7]], s: t(3, 0.05), label: '3' },
  ];
  const RX = 700;
  const coins = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
  return (
    <>
      <Board cell={50} L={150} T={250} toks={mixed} dim={(r, c, ff) => (!lt(r, c) ? 0.8 * ease(ff, t(3, 0.2), 14) * (1 - ease(ff, t(4, 0), 8)) : 0)} />
      {/* E */}
      <Tx x={RX} y={150} size={72} s={t(0, 0.35)} o={t(1, 0)}>64 × 49 × 36 ÷ 6 = 18816</Tx>
      <Tx x={RX} y={270} w={1100} size={52} color={C.muted} s={t(0, 0.5)} o={t(1, 0)}>each pick closes a row and a column:</Tx>
      <Tx x={RX} y={340} w={1100} size={60} s={t(0, 0.55)} o={t(1, 0)}>8 × 8, 7 × 7, 6 × 6</Tx>
      <Chip x={RX} y={470} color={RED} size={52} s={t(0, 0.65)} o={t(1, 0)}>mixed colors</Chip>
      {/* D */}
      <Tx x={RX} y={150} size={80} s={t(1, 0.4)} o={t(3, 0)}>18816 <span style={{ color: RED }}>÷ 2</span> = 9408</Tx>
      <Cross x={RX + 800} y={190} d={64} s={t(1, 0.7)} o={t(2, 0)} />
      {coins.map((cn, i) => {
        const ok = i === 0 || i === 7;
        return (
          <A key={cn} s={t(2, 0.15 + i * 0.05)} o={t(3, 0)}>
            <div style={{ position: 'absolute', left: RX + (i % 4) * 250, top: 280 + Math.floor(i / 4) * 110, width: 220, height: 90, borderRadius: 20, background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : C.line}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cn}</div>
          </A>
        );
      })}
      <Tx x={RX} y={520} size={64} color={OK} s={t(2, 0.55)} o={t(3, 0)}>2 of 8</Tx>
      <Tx x={RX} y={620} w={1150} size={60} s={t(2, 0.75)} o={t(3, 0)}>4992 of 18816: about 0.27</Tx>
      <Tx x={RX} y={710} w={1150} size={44} color={C.muted} s={t(2, 0.8)} o={t(3, 0)}>coins: about the same idea, not the same numbers</Tx>
      {/* B */}
      <Tx x={RX} y={200} size={76} s={t(3, 0.3)} o={t(4, 0)}>2496</Tx>
      <Chip x={RX} y={330} color={BLU} size={52} s={t(3, 0.4)} o={t(4, 0)}>light only</Chip>
      {/* A */}
      <Tx x={RX} y={150} size={76} s={t(4, 0.3)}>96 + 1152 = 1248</Tx>
      <Box x={RX} y={290} w={580} h={110} color={RED} s={t(4, 0.55)} dash />
      <Tx x={RX + 20} y={310} w={550} size={46} color={RED} s={t(4, 0.55)}>bottom block has more</Tx>
      <Box x={RX + 620} y={290} w={300} h={110} color={RED} s={t(4, 0.75)} dash />
      <Tx x={RX + 640} y={310} w={260} size={50} color={RED} s={t(4, 0.75)}>dark</Tx>
    </>
  );
};

// ============================== variant ==============================
const B6 = { n: 6, cell: 100, L: 150, T: 180 };
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Board {...B6} />
      <Chip x={PX} y={170} color={PUR} size={72} s={t(0, 0.4)}>6 × 6</Chip>
      <Chip x={PX} y={310} color={BLU} size={60} s={t(0, 0.65)}>same color</Chip>
      <Chip x={PX} y={470} color={GRN} size={54} s={t(1, 0.2)} w={900}>no shared row, no shared column</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Board {...B6} />
    <Chip x={PX} y={170} color={PUR} size={64} s={-30}>6 × 6</Chip>
    <Chip x={PX} y={290} color={BLU} size={54} s={-30}>same color</Chip>
    <Chip x={PX} y={410} color={GRN} size={50} s={-30} w={440}>no shared row or column</Chip>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== var-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const toks: Tok[] = [
    { kf: [[0, 1, 3]], s: t(0, 0.6), lines: [t(0, 0.7)] },
    { kf: [[0, 5, 1]], s: t(1, 0.2), o: t(2, 0.15), lines: [t(1, 0.3)] },
    { kf: [[0, 4, 2]], s: t(2, 0.15), lines: [t(2, 0.2)], col: GRN },
  ];
  return (
    <>
      <Board
        {...B6} nums={t(0, 0.1)} numCol={t(0, 0.1)} toks={toks}
        tint={teamTint(t(0, 0.2))}
        glow={(r, c, f) => {
          if (f >= t(0, 0.8) && f < t(1, 0.3)) return has(O8, r) && has(O8, c) && r < 7 && c < 7 && r !== 1 && c !== 3 ? PUR : undefined;
          if (f >= t(1, 0.4) && f < t(2, 0.1)) {
            if (r === 3 && c === 5) return PUR;
            if (has([2, 4, 6], r) && has([2, 4, 6], c)) return GRN;
          }
          if (f >= t(2, 0.3) && f < t(3, 0)) {
            if (has([3, 5], r) && has([1, 5], c)) return PUR;
            if (has([2, 6], r) && has([4, 6], c)) return GRN;
          }
          return undefined;
        }}
      />
      <Tx x={PX} y={110} size={64} s={t(0, 0.05)}>1st pick: 36</Tx>
      <Tx x={PX} y={210} size={64} color={C.muted} s={t(0, 0.35)}>each team: 3 × 3 = 9</Tx>
      <Tx x={PX} y={330} size={64} s={t(1, 0.2)} o={t(2, 0)}>same team: 4 ways</Tx>
      <Tx x={PX} y={430} size={64} s={t(1, 0.6)} o={t(2, 0)}>1 + 9 = 10</Tx>
      <Tx x={PX} y={530} size={72} s={t(1, 0.82)} o={t(2, 0)}>4 × 10 = <span style={{ color: PUR }}>40</span></Tx>
      <Tx x={PX} y={330} size={64} s={t(2, 0.15)} o={t(3, 0)}>other team: 9 options</Tx>
      <Tx x={PX} y={430} size={64} s={t(2, 0.5)} o={t(3, 0)}>4 + 4 = 8</Tx>
      <Tx x={PX} y={530} size={72} s={t(2, 0.75)} o={t(3, 0)}>9 × 8 = <span style={{ color: GRN }}>72</span></Tx>
      <Tx x={PX} y={330} size={72} s={t(3, 0.1)} o={t(4, 0)}>40 + 72 = 112</Tx>
      <Tx x={PX} y={450} size={72} s={t(3, 0.55)} o={t(4, 0)}>36 × 112 = 4032</Tx>
      <Tx x={PX} y={330} size={80} s={t(4, 0.1)}>4032 ÷ 6 = <Rv s={t(4, 0.6)}>672</Rv></Tx>
      <Tick x={PX + 700} y={370} s={t(4, 0.7)} />
      <Chime at={t(4, 0.88)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Board cell={56} L={110} T={260} tint={teamTint(-30)} />
      <Board cell={56} L={680} T={260} rp={(r) => SH(r)} cp={(c) => SH(c)} />
      <Box x={680 - 5} y={260 - 5} w={234} h={234} color={PUR} s={-30} />
      <Box x={680 + 224 - 5} y={260 + 224 - 5} w={234} h={234} color={GRN} s={-30} />
      <Tx x={1210} y={330} w={650} size={64} s={t(0, 0.4)}>one color =</Tx>
      <Tx x={1210} y={420} w={650} size={64} color={PUR} s={t(0, 0.5)}>two teams</Tx>
      <SignOff start={t(1, 0.1)} text="Try it without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-teams': Teams,
  'sol1-first': First,
  'sol1-same': Same,
  'sol1-other': Other,
  'sol1-every': Every,
  'sol1-answer': Answer1,
  'sol2-shuffle': Shuffle,
  'sol2-three': Three,
  'sol2-two': Two,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Half the', <span key="a" style={{ color: RED }}>Picks?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Board W={640} H={600} L={40} T={20} cell={70} s={-100} toks={[
        { kf: [[0, 3, 5]], lines: [-100] },
        { kf: [[0, 8, 2]], lines: [-100] },
        { kf: [[0, 5, 7]], lines: [-100] },
      ]} />
    </div>
  </ThumbFrame>
);
