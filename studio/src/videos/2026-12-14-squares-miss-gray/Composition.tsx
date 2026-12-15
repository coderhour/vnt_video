import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-squares-miss-gray';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GRY = '#9aa3ad';
const LINE = '#333333';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Swap: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode }> = ({ at: s, a, b }) => {
  const f = useCurrentFrame();
  return <>{f >= s ? b : a}</>;
};

const SK: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '52%', width: `${p * 100}%`, minWidth: p > 0 ? 8 : 0, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />
    </span>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid ----------
type G = { x: number; y: number; cell: number; R: number; C: number; gr: number; gc: number };
const mkG = (x: number, y: number, cell: number, R = 4, Cc = 5, gr = 2, gc = 3): G => ({ x, y, cell, R, C: Cc, gr, gc });
const GX = (g: G, c: number) => g.x + (c - 1) * g.cell; // left edge of column c
const GY = (g: G, r: number) => g.y + (r - 1) * g.cell; // top edge of row r
const GA = mkG(140, 200, 110); // question / asked
const GS = mkG(140, 290, 110); // solution scenes

const Board: React.FC<{ g: G; labels?: number; hiRow?: number; hiCol?: number; halo?: number; children?: React.ReactNode }> = ({ g, labels = INF, hiRow = INF, hiCol = INF, halo = INF, children }) => {
  const f = useCurrentFrame();
  const lp = ease(f, labels, 10);
  const cells: React.ReactNode[] = [];
  for (let r = 1; r <= g.R; r++) {
    for (let c = 1; c <= g.C; c++) {
      cells.push(<rect key={`${r}-${c}`} x={GX(g, c)} y={GY(g, r)} width={g.cell} height={g.cell} fill={r === g.gr && c === g.gc ? GRY : '#fff'} stroke={LINE} strokeWidth={4} />);
    }
  }
  const fs = Math.max(48, Math.round(g.cell * 0.44));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {cells}
      {lp > 0 && Array.from({ length: g.R }, (_, i) => (
        <text key={`r${i}`} x={g.x - 42} y={GY(g, i + 1) + g.cell / 2} fontSize={fs} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={f >= hiRow && i + 1 === g.gr ? AMB : C.muted} opacity={lp}>{i + 1}</text>
      ))}
      {lp > 0 && Array.from({ length: g.C }, (_, i) => (
        <text key={`c${i}`} x={GX(g, i + 1) + g.cell / 2} y={g.y - 32} fontSize={fs} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={f >= hiCol && i + 1 === g.gc ? AMB : C.muted} opacity={lp}>{i + 1}</text>
      ))}
      {f >= halo && (
        <rect x={GX(g, g.gc) - 6} y={GY(g, g.gr) - 6} width={g.cell + 12} height={g.cell + 12} rx={14} fill="none" stroke={AMB} strokeWidth={9} opacity={ease(f, halo, 10) * (0.7 + 0.3 * Math.sin(f / 5))} />
      )}
      {children}
    </svg>
  );
};

/** One square outline (k × k, top-left at row r, column c). */
const Sq: React.FC<{ g: G; r: number; c: number; k: number; color: string; start?: number; end?: number; dashed?: boolean; fill?: boolean }> = ({ g, r, c, k, color, start = 0, end = INF, dashed = false, fill = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 6) * (1 - ease(f, end - 6, 6));
  return (
    <rect x={GX(g, c)} y={GY(g, r)} width={k * g.cell} height={k * g.cell} rx={8} fill={fill ? color : 'none'} fillOpacity={0.1} stroke={color} strokeWidth={8} strokeLinejoin="round" strokeDasharray={dashed ? '20 14' : undefined} opacity={o} />
  );
};

type Spot = { r: number; c: number; at: number; dashed?: boolean };
/** One live outline that snaps from spot to spot (grid points only), leaving a faint dot at each visited top-left corner. */
const Hops: React.FC<{ g: G; k: number; spots: Spot[]; color?: string; end?: number; landRed?: number }> = ({ g, k, spots, color = VIO, end = INF, landRed }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let cur = -1;
  spots.forEach((s, i) => { if (f >= s.at) cur = i; });
  if (cur < 0) return null;
  const s = spots[cur];
  const col = landRed !== undefined && f - s.at >= landRed ? RED : color;
  const gcol = landRed !== undefined ? RED : color;
  const o = 1 - ease(f, end - 6, 6);
  return (
    <g opacity={o}>
      {spots.slice(0, cur).map((p, i) => (
        <circle key={i} cx={GX(g, p.c)} cy={GY(g, p.r)} r={12} fill={gcol} opacity={0.3} />
      ))}
      <rect x={GX(g, s.c)} y={GY(g, s.r)} width={k * g.cell} height={k * g.cell} rx={8} fill={col} fillOpacity={0.08} stroke={col} strokeWidth={8} strokeLinejoin="round" strokeDasharray={s.dashed ? '20 14' : undefined} />
    </g>
  );
};
const walk = (k: number, g: G, start: number, step: number): Spot[] => {
  const out: Spot[] = [];
  for (let r = 1; r <= g.R - k + 1; r++) for (let c = 1; c <= g.C - k + 1; c++) out.push({ r, c, at: start + out.length * step });
  return out;
};
const at3 = (list: [number, number, number][]): Spot[] => list.map(([r, c, a]) => ({ r, c, at: a }));

const CellFill: React.FC<{ g: G; cells: [number, number][]; starts: number[]; color: string; opacity?: number; end?: number }> = ({ g, cells, starts, color, opacity = 0.35, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {cells.map(([r, c], i) => (f < starts[i] || f >= end ? null : (
        <rect key={i} x={GX(g, c) + 4} y={GY(g, r) + 4} width={g.cell - 8} height={g.cell - 8} rx={6} fill={color} opacity={opacity * ease(f, starts[i], 8) * (1 - ease(f, end - 6, 6))} />
      )))}
    </g>
  );
};

/** ×n counter under the grid. Shows at most `cap` until `revealAt`. */
const Cnt: React.FC<{ x: number; y: number; spots: Spot[]; color?: string; cap?: number; revealAt?: number; end?: number }> = ({ x, y, spots, color = VIO, cap, revealAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let n = spots.filter((s) => f >= s.at).length;
  if (cap !== undefined && f < revealAt) n = Math.min(n, cap);
  if (n === 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 60, fontWeight: 900, color, opacity: 1 - ease(f, end - 6, 6) }}>×{n}</div>;
};

// ---------- the tally table ----------
type Col = 'size' | 'all' | 'cover' | 'miss';
const TX = 1010;
const TW: Record<Col, number> = { size: 200, all: 170, cover: 210, miss: 170 };
const VALS: Record<'all' | 'cover' | 'miss', string[]> = {
  all: ['20', '12', '6', '2', '40'],
  cover: ['1', '4', '6', '2', '13'],
  miss: ['19', '8', '0', '0', '27'],
};
const CCOL: Record<'all' | 'cover' | 'miss', string> = { all: C.ink, cover: RED, miss: OK };
const RN = ['1×1', '2×2', '3×3', '4×4', 'total'];
const Table: React.FC<{ cols: Col[]; hdr: number; rows: number; cells: Record<string, number>; hl?: [Col, number] }> = ({ cols, hdr, rows, cells, hl }) => {
  const f = useCurrentFrame();
  const xs: Record<string, number> = {};
  let acc = 0;
  cols.forEach((c) => { xs[c] = acc; acc += TW[c]; });
  const W = acc;
  return (
    <>
      <div style={{ position: 'absolute', left: TX - 24, top: 176, width: W + 48, height: 540, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, hdr, 10) }} />
      {cols.map((c) => (
        <div key={c} style={{ position: 'absolute', left: TX + xs[c], top: 186, width: TW[c], height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: c === 'size' ? C.muted : c === 'all' ? C.ink : c === 'cover' ? RED : OK, opacity: ease(f, hdr, 10) }}>{c}</div>
      ))}
      {hl && f >= hl[1] && (
        <div style={{ position: 'absolute', left: TX + xs[hl[0]] + 6, top: 184, width: TW[hl[0]] - 12, height: 76, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 20, opacity: ease(f, hl[1], 8) }} />
      )}
      <div style={{ position: 'absolute', left: TX - 4, top: 264, width: W + 8, height: 4, background: C.line, opacity: ease(f, hdr, 10) }} />
      <div style={{ position: 'absolute', left: TX - 4, top: 270 + 4 * 84 - 2, width: W + 8, height: 4, background: C.line, opacity: ease(f, rows, 10) }} />
      {RN.map((rn, i) => (
        <div key={rn}>
          <div style={{ position: 'absolute', left: TX, top: 270 + i * 84, width: TW.size, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: i === 4 ? C.ink : VIO, opacity: ease(f, rows + i * 6, 8) }}>{rn}</div>
          {cols.filter((c) => c !== 'size').map((c) => {
            const s = cells[`${c}:${i}`];
            if (s === undefined || f < s) return null;
            return (
              <div key={c} style={{ position: 'absolute', left: TX + xs[c], top: 270 + i * 84, width: TW[c], height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: CCOL[c as 'all' | 'cover' | 'miss'], opacity: ease(f, s, 6), transform: `scale(${Math.min(1.15, pop(f, s))})` }}>
                {VALS[c as 'all' | 'cover' | 'miss'][i]}
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};
const ALLDONE: Record<string, number> = { 'all:0': 0, 'all:1': 0, 'all:2': 0, 'all:3': 0, 'all:4': 0 };

// ---------- question card and the choices ----------
const CH = ['13', '26', '27', '28', '40'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; text?: boolean }> = ({ x = 760, y = 160, w, sz = 48, m1 = INF, m2 = INF, text = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {text ? (
        <>How many squares of any size do {mk(m1, 'not contain')} the shaded square?</>
      ) : (
        <>
          The figure is a grid of unit squares with {mk(m1, <>4 rows and 5 columns</>)}, and one square is shaded. How many squares of any size {mk(m2, <>do not contain the shaded square</>)}?
        </>
      )}
    </div>
  );
};
const Choices: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; center?: boolean }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, center = false }) => {
  const f = useCurrentFrame();
  const row = (
    <div style={{ display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
  return center ? <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center' }}>{row}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{row}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(660, 170, 120);
  const t0 = wf(scene, 0, 'four');
  const st = [t0, t0 + 22, t0 + 44, t0 + 66];
  const outs: [number, number, number][] = [[4, 1, 1], [3, 4, 2], [1, 1, 3], [1, 2, 4]];
  return (
    <>
      <Board g={g}>
        {outs.map(([r, c, k], i) => (
          <Sq key={i} g={g} r={r} c={c} k={k} color={VIO} start={st[i]} end={i < 3 ? st[i + 1] : INF} />
        ))}
      </Board>
      <div style={{ position: 'absolute', left: 0, top: 104, width: 1920, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, wf(scene, 0, "remy's"), 10) }}>Remy's grid</div>
      <Chip x={960} y={690} center start={wf(scene, 0, 'miss')} color={VIO} size={56}>miss the gray?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 30);
  const g = mkG(660 + (140 - 660) * k, 170 + (200 - 170) * k, 120 + (110 - 120) * k);
  const pulses = [wf(scene, 3, 'thirteen'), wf(scene, 3, 'twenty-six'), wf(scene, 3, 'twenty-seven'), wf(scene, 3, 'twenty-eight'), wf(scene, 3, 'forty')];
  return (
    <>
      <Board g={g} />
      <QCard w={1100} m1={wf(scene, 1, 'four rows and five columns')} m2={wf(scene, 2, 'do not contain')} />
      <Choices x={760} y={500} start={6} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'middle');
  const redAt = wf(scene, 2, 'not inside');
  const greenAt = wf(scene, 2, 'touching');
  return (
    <>
      <Board g={GA} labels={wf(scene, 0, 'second')} halo={t1}>
        <Sq g={GA} r={1} c={2} k={2} color={RED} start={redAt} end={greenAt} />
        <Sq g={GA} r={2} c={4} k={2} color={OK} start={greenAt} />
      </Board>
      <QCard w={1100} />
      <Choices x={760} y={500} />
      <Chip x={760} y={600} start={t1} color={AMB} soft size={48}>row 2 · column 3</Chip>
      {/* L2: the sizes legend */}
      {f >= wf(scene, 1, 'one', 0, 0, 0) && (
        <>
          <div style={{ position: 'absolute', left: 760, top: 702, width: 44, height: 44, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 6, opacity: ease(f, wf(scene, 1, 'one'), 8) }} />
          <Label x={820} y={692} center={false} start={wf(scene, 1, 'one')} size={48} color={VIO}>1×1</Label>
          <div style={{ position: 'absolute', left: 960, top: 680, width: 88, height: 88, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 8, opacity: ease(f, wf(scene, 1, 'two'), 8) }} />
          <Label x={1066} y={692} center={false} start={wf(scene, 1, 'two')} size={48} color={VIO}>2×2</Label>
          <Label x={1220} y={684} center={false} start={wf(scene, 1, 'bigger')} size={56} color={VIO}>…</Label>
          <Label x={1290} y={692} center={false} start={wf(scene, 1, 'bigger')} size={48} color={C.muted}>any size</Label>
        </>
      )}
      <Chip x={760} y={770} start={wf(scene, 2, 'not inside')} end={greenAt} color={RED} size={48}>✗ contains gray</Chip>
      <Chip x={760} y={770} start={greenAt} color={OK} size={48}>✓ counts: only touches</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = mkG(60, 230, 80);
  return (
    <>
      <Board g={g} />
      <QCard x={500} y={160} w={860} />
      <Choices x={500} y={590} />
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1: all squares ----------
const TQ = 715; // equation row under the table
const SolAll: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const rowT = wf(scene, 1, 'four');
  const rowCells: [number, number][] = [];
  const rowStarts: number[] = [];
  for (let r = 1; r <= 4; r++) for (let c = 1; c <= 5; c++) { rowCells.push([r, c]); rowStarts.push(rowT + (r - 1) * 14); }
  const s2 = walk(2, GS, wf(scene, 2, 'around'), 14);
  const s3 = walk(3, GS, wf(scene, 3, 'two'), 16);
  const s4: Spot[] = [{ r: 1, c: 1, at: wf(scene, 4, 'one') }, { r: 1, c: 2, at: wf(scene, 4, 'two') }];
  const cells = {
    'all:0': wf(scene, 1, 'twenty'),
    'all:1': wf(scene, 2, 'twelve'),
    'all:2': wf(scene, 3, 'six'),
    'all:3': wf(scene, 4, 'two', 0, 0, 1),
    'all:4': wf(scene, 5, 'forty'),
  };
  return (
    <>
      <Board g={GS}>
        <CellFill g={GS} cells={rowCells} starts={rowStarts} color={VIO} end={L(2)} />
        <Hops g={GS} k={2} spots={s2} end={L(3)} />
        <Hops g={GS} k={3} spots={s3} end={L(4)} />
        <Hops g={GS} k={4} spots={s4} end={L(5)} />
      </Board>
      <Table cols={['size', 'all', 'cover', 'miss']} hdr={wf(scene, 0, 'count')} rows={wf(scene, 0, 'one size')} cells={cells} />
      <Cnt x={140} y={745} spots={s2} cap={11} revealAt={wf(scene, 2, 'twelve')} end={L(3)} />
      <Cnt x={140} y={745} spots={s3} cap={5} revealAt={wf(scene, 3, 'six')} end={L(4)} />
      <Cnt x={140} y={745} spots={s4} cap={1} revealAt={wf(scene, 4, 'two', 0, 0, 1)} end={L(5)} />
      <EqSplit x={TX} y={TQ} end={L(2)} parts={[[T`4 \times`, wf(scene, 1, 'four')], [T`5 =`, wf(scene, 1, 'five')], [T`20`, wf(scene, 1, 'twenty')]]} />
      <EqSplit x={TX} y={TQ} end={L(3)} parts={[[T`3 \times`, wf(scene, 2, 'three')], [T`4 =`, wf(scene, 2, 'four')], [T`12`, wf(scene, 2, 'twelve')]]} />
      <EqSplit x={TX} y={TQ} end={L(4)} parts={[[T`2 \times`, wf(scene, 3, 'two')], [T`3 =`, wf(scene, 3, 'three', 0, 0, 1)], [T`6`, wf(scene, 3, 'six')]]} />
      <EqSplit x={TX} y={TQ} end={L(5)} parts={[[T`1 \times`, wf(scene, 4, 'one')], [T`2 =`, wf(scene, 4, 'two')], [T`2`, wf(scene, 4, 'two', 0, 0, 1)]]} />
      <EqSplit x={TX} y={TQ} parts={[[T`20 +`, wf(scene, 5, 'twenty')], [T`12 +`, wf(scene, 5, 'twelve')], [T`6 +`, wf(scene, 5, 'six')], [T`2 =`, wf(scene, 5, 'two')], [T`\boxed{40}`, wf(scene, 5, 'forty')]]} />
    </>
  );
};

// ---------- solution 1: the covers ----------
const SolCovers: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const h2 = at3([[1, 2, wf(scene, 1, 'four corners')], [1, 3, wf(scene, 1, 'four corners', 0, 23)], [2, 2, wf(scene, 1, 'four corners', 0, 46)], [2, 3, wf(scene, 1, 'four corners', 0, 69)]]);
  const top = wf(scene, 2, 'top');
  const mid = wf(scene, 2, 'middle');
  const bot = wf(scene, 2, 'bottom');
  const h3a: Spot[] = [{ r: 2, c: 2, at: top }, { r: 1, c: 2, at: mid }, { r: 0, c: 2, at: bot, dashed: true }];
  const h3b: Spot[] = [{ r: 2, c: 2, at: wf(scene, 3, 'top') }, { r: 1, c: 2, at: wf(scene, 3, 'middle') }, { r: 0, c: 2, at: wf(scene, 3, 'bottom'), dashed: true }];
  const h3c: Spot[] = [{ r: 1, c: 3, at: wf(scene, 4, 'left') }, { r: 1, c: 2, at: wf(scene, 4, 'middle') }, { r: 1, c: 1, at: wf(scene, 4, 'right') }];
  const h4: Spot[] = [{ r: 1, c: 1, at: wf(scene, 5, 'four by four') }, { r: 1, c: 2, at: wf(scene, 5, 'cover') }];
  const cells = {
    ...ALLDONE,
    'cover:0': wf(scene, 0, 'only one', 1, 4),
    'cover:1': wf(scene, 1, 'four squares'),
    'cover:2': wf(scene, 4, 'six'),
    'cover:3': wf(scene, 5, 'two'),
    'cover:4': wf(scene, 5, 'thirteen'),
  };
  const redCol = (s: Spot[]) => s;
  return (
    <>
      <Board g={GS}>
        <Sq g={GS} r={2} c={3} k={1} color={RED} start={wf(scene, 0, 'only one')} end={L(1)} />
        <Hops g={GS} k={2} spots={redCol(h2)} color={RED} end={L(2)} />
        <Hops g={GS} k={3} spots={h3a} color={RED} end={L(3)} />
        <Hops g={GS} k={3} spots={h3b} color={RED} end={L(4)} />
        <Hops g={GS} k={3} spots={h3c} color={RED} end={L(5)} />
        <Hops g={GS} k={4} spots={h4.slice(0, 1)} color={RED} end={h4[1].at} />
        <Sq g={GS} r={1} c={1} k={4} color={RED} start={h4[1].at} />
        <Sq g={GS} r={1} c={2} k={4} color={RED} start={h4[1].at} dashed />
      </Board>
      <Table cols={['size', 'all', 'cover', 'miss']} hdr={0} rows={0} cells={cells} />
      <Chip x={715} y={420} start={wf(scene, 3, 'two ways')} end={L(5)} color={VIO} soft size={48}>2 ways</Chip>
      <Chip x={715} y={500} start={wf(scene, 4, 'three')} end={L(5)} color={VIO} soft size={48}>3 ways</Chip>
      <Chip x={300} y={130} center start={wf(scene, 3, 'above')} end={L(4)} color={RED} size={48}>✗ off the grid</Chip>
      <EqSplit x={TX} y={TQ} end={L(5)} parts={[[T`2 \times`, wf(scene, 4, 'two', 0, 0, 0)], [T`3 =`, wf(scene, 4, 'three', 0, 0, 1)], [T`6`, wf(scene, 4, 'six')]]} />
      <EqSplit x={TX} y={TQ} parts={[[T`1 +`, wf(scene, 5, 'one')], [T`4 +`, wf(scene, 5, 'four', 0, 0, 1)], [T`6 +`, wf(scene, 5, 'six')], [T`2 =`, wf(scene, 5, 'two')], [T`\boxed{13}`, wf(scene, 5, 'thirteen')]]} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const L2 = at(scene, 1);
  const SZ = 120;
  return (
    <>
      <EqSplit x={520} y={250} size={SZ} parts={[
        [T`40`, wf(scene, 0, 'forty', 0, 0, 1)],
        [T`-\,13 =`, wf(scene, 0, 'thirteen')],
        [<Swap key="s" at={L2} a={<Tex tex={T`\square`} size={SZ} color={C.muted} />} b={<Tex tex={T`27`} size={SZ} color={OK} />} />, wf(scene, 0, 'leaves')],
      ]} />
      <Choices x={0} y={560} size={60} center start={0} greenAt={end} />
      <Confetti x={1560} y={300} start={end} seed={14} />
      <Badge x={1560} y={300} value="27" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const nonGray: [number, number][] = [];
  for (let r = 1; r <= 4; r++) for (let c = 1; c <= 5; c++) if (!(r === 2 && c === 3)) nonGray.push([r, c]);
  const t2 = wf(scene, 1, 'every');
  const b1 = at3([[3, 1, wf(scene, 2, 'four') + 4], [3, 2, wf(scene, 2, 'four') + 18], [3, 3, wf(scene, 2, 'four') + 32], [3, 4, wf(scene, 2, 'four') + 46]]);
  const f4 = wf(scene, 2, 'four', 0, 0, 1);
  const b2 = at3([[1, 1, f4 + 3], [2, 1, f4 + 18], [1, 4, f4 + 34], [2, 4, f4 + 50]]);
  const tries = at3([[1, 1, wf(scene, 3, 'three')], [2, 1, wf(scene, 3, 'three', 0, 18)], [2, 3, wf(scene, 3, 'three', 0, 36)]]);
  const w5 = wf(scene, 4, 'every');
  const sp3 = at3([[1, 1, w5], [1, 2, w5 + 9], [1, 3, w5 + 18], [2, 1, w5 + 27], [2, 2, w5 + 36], [2, 3, w5 + 45]]);
  const rowAt = wf(scene, 4, 'row');
  const colAt = wf(scene, 4, 'column');
  const bandEnd = wf(scene, 4, 'so');
  const sp4 = at3([[1, 1, wf(scene, 4, 'both')], [1, 2, wf(scene, 4, 'both', 0, 22)]]);
  const cells = {
    'miss:0': wf(scene, 1, 'nineteen'),
    'miss:1': wf(scene, 3, 'eight'),
    'miss:2': wf(scene, 5, 'zero'),
    'miss:3': wf(scene, 5, 'zero', 0, 0, 1),
    'miss:4': wf(scene, 5, 'twenty-seven'),
  };
  const f = useCurrentFrame();
  return (
    <>
      <Win to={L(6)}>
        <Board g={GS} labels={0} hiRow={rowAt} hiCol={colAt}>
          <CellFill g={GS} cells={nonGray} starts={nonGray.map((_, i) => t2 + i * 2)} color={OK} opacity={0.4} end={L(2)} />
          <Hops g={GS} k={2} spots={b1} color={OK} end={b2[0].at} />
          <Hops g={GS} k={2} spots={b2} color={OK} end={wf(scene, 3, 'now')} />
          <Hops g={GS} k={3} spots={tries} color={VIO} end={L(4)} />
          <Hops g={GS} k={3} spots={sp3} color={VIO} landRed={4} end={wf(scene, 4, 'both') - 20} />
          {f >= rowAt && f < bandEnd && <rect x={GS.x} y={GY(GS, 2)} width={5 * GS.cell} height={GS.cell} fill={AMB} opacity={0.28 * ease(f, rowAt, 8) * (1 - ease(f, bandEnd - 6, 6))} />}
          {f >= colAt && f < bandEnd && <rect x={GX(GS, 3)} y={GS.y} width={GS.cell} height={4 * GS.cell} fill={AMB} opacity={0.28 * ease(f, colAt, 8) * (1 - ease(f, bandEnd - 6, 6))} />}
          <Hops g={GS} k={4} spots={sp4} color={RED} end={L(5)} />
        </Board>
        <Table cols={['size', 'miss']} hdr={0} rows={0} cells={cells} hl={['miss', wf(scene, 0, 'miss')]} />
        <Label x={140} y={760} center={false} start={L(4)} end={L(5)} size={48} color={VIO} weight={900}>3 of 4 rows always include row 2</Label>
        <Cnt x={140} y={745} spots={b1} color={OK} end={b2[0].at} />
        <Cnt x={140} y={745} spots={b2} color={OK} end={wf(scene, 3, 'now')} />
        <EqSplit x={TX} y={TQ} end={L(2)} parts={[[T`20 -`, wf(scene, 1, 'twenty')], [T`1 =`, wf(scene, 1, 'one', 0, 0, 1)], [T`19`, wf(scene, 1, 'nineteen')]]} />
        <EqSplit x={TX} y={TQ} end={L(4)} parts={[[T`4 +`, wf(scene, 2, 'four')], [T`4 =`, f4], [T`8`, wf(scene, 3, 'eight')]]} />
        <EqSplit x={TX} y={TQ} parts={[[T`19 +`, wf(scene, 5, 'nineteen')], [T`8 +`, wf(scene, 5, 'eight')], [T`0 +`, wf(scene, 5, 'zero')], [T`0 =`, wf(scene, 5, 'zero', 0, 0, 1)], [T`\boxed{27}`, wf(scene, 5, 'twenty-seven')]]} />
      </Win>
      <Card x={300} y={230} w={1320} h={400} start={L(6)} color={VIO} />
      <Label x={960} y={290} start={wf(scene, 6, 'when')} size={68} weight={900}>When to use it</Label>
      <Label x={960} y={410} start={wf(scene, 6, 'when', 0, 0, 1)} size={60} weight={900} color={VIO}>big squares can't escape</Label>
      <Label x={960} y={500} start={wf(scene, 6, 'marked')} size={60} weight={900} color={VIO}>the marked spot</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const gm = mkG(1150, 330, 70);
  const arrowP = ease(f, wf(scene, 0, 'asks'), 12);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('13', wf(scene, 0, 'thirteen'), L1)}
      {hdr('40', wf(scene, 1, 'forty'), L2)}
      {hdr('28', wf(scene, 2, 'twenty-eight'), L4)}
      {hdr('26', wf(scene, 4, 'twenty-six'), INF)}
      {/* 13 */}
      <Label x={150} y={330} center={false} start={wf(scene, 0, 'counts')} end={L1} size={54}>13 = the covers (they DO contain gray)</Label>
      <Label x={150} y={530} center={false} start={wf(scene, 0, 'question')} end={L1} size={54} color={GRN}>asked: squares that do NOT contain gray</Label>
      {f >= wf(scene, 0, 'asks') && f < L1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g stroke={RED} strokeWidth={9} fill={RED} opacity={arrowP}>
            <line x1={300} y1={410} x2={300} y2={410 + 80 * arrowP} />
            <polygon points={`300,${410 + 80 * arrowP + 28} 276,${410 + 80 * arrowP - 6} 324,${410 + 80 * arrowP - 6}`} />
          </g>
        </svg>
      )}
      {/* 40 */}
      <Label x={150} y={330} center={false} start={wf(scene, 1, 'counts')} end={L2} size={54}>40 = every square</Label>
      <Chip x={150} y={470} start={wf(scene, 1, 'takes')} end={L2} color={RED} soft dashed size={54}>− covers ?</Chip>
      <Label x={640} y={480} center={false} start={wf(scene, 1, 'cover')} end={L2} size={50} color={RED}>never taken away</Label>
      {/* 28 */}
      <EqSplit x={150} y={330} end={L4} size={80} parts={[
        [<span key="a">40 −</span>, wf(scene, 2, 'forty')],
        [<SK key="b" start={L3}>12</SK>, wf(scene, 2, 'twelve')],
        [<span key="c">= 28</span>, wf(scene, 2, 'twelve', 0, 12)],
      ]} />
      <Label x={150} y={470} center={false} start={wf(scene, 2, 'forgot')} end={L4} size={50} color={RED}>forgot the gray square itself</Label>
      <Win from={L3} to={L4}>
        <Board g={gm}>
          <Sq g={gm} r={2} c={3} k={1} color={RED} start={wf(scene, 3, 'gray')} />
        </Board>
        <Chip x={1325} y={640} center start={wf(scene, 3, 'square')} color={RED} size={50}>a square too</Chip>
      </Win>
      {/* 26 */}
      <EqSplit x={150} y={330} size={80} parts={[
        [<span key="a">40 −</span>, wf(scene, 4, 'forty')],
        [<span key="b">13 −</span>, wf(scene, 4, 'thirteen')],
        [<SK key="c" start={L5}>1</SK>, wf(scene, 4, 'one')],
        [<span key="d">= 26</span>, wf(scene, 4, 'one', 0, 12)],
      ]} />
      <Label x={150} y={470} center={false} start={wf(scene, 4, 'twice')} size={50} color={RED}>gray taken away twice</Label>
      <div style={{ position: 'absolute', left: 150, top: 580, width: 560, height: 150, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', opacity: ease(f, wf(scene, 5, 'thirteen'), 10) }}>
        <div style={{ width: 76, height: 76, background: GRY, border: `5px solid ${RED}`, borderRadius: 8, boxSizing: 'border-box' }} />
        <span style={{ fontSize: 56, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>13 covers</span>
      </div>
      <Chip x={770} y={600} start={wf(scene, 5, 'once')} color={OK} size={52}>counted once</Chip>
    </>
  );
};

// ---------- variant ----------
const GV = mkG(160, 250, 120, 4, 4, 2, 2);
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Board g={GV} labels={wf(scene, 0, 'row')} halo={wf(scene, 0, 'column')} />
      <Chip x={760} y={250} start={wf(scene, 0, 'four')} color={GRN} size={56}>4 × 4 grid</Chip>
      <Chip x={760} y={370} start={wf(scene, 0, 'row')} color={AMB} soft size={56}>row 2 · column 2</Chip>
      <QCard x={760} y={500} w={1100} sz={52} text m1={wf(scene, 1, 'do not')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = mkG(100, 280, 100, 4, 4, 2, 2);
  return (
    <>
      <Board g={g} />
      <QCard x={600} y={230} w={780} text />
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </>
  );
};

const GV2 = mkG(140, 250, 110, 4, 4, 2, 2);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const RX = 720;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const h2 = at3([[1, 1, w(1, 'four', 0, 2)], [1, 2, w(1, 'four', 0, 28)], [2, 1, w(1, 'four', 0, 46)], [2, 2, w(1, 'four', 0, 68)]]);
  const h3 = at3([[1, 1, w(2, 'three', 0, 4)], [1, 2, w(2, 'three', 0, 21)], [2, 1, w(2, 'three', 0, 38)], [2, 2, w(2, 'three', 0, 55)]]);
  const rows: [string, number][] = [
    ['1×1 → 1', w(1, 'one')],
    ['2×2 → 4', w(1, 'four')],
    ['3×3 → 4', w(2, 'four')],
    ['4×4 → 1', w(3, 'one')],
  ];
  return (
    <>
      <Board g={GV2}>
        <Sq g={GV2} r={2} c={2} k={1} color={RED} start={w(1, 'one')} end={h2[0].at} />
        <Hops g={GV2} k={2} spots={h2} color={RED} end={L(2)} />
        <Hops g={GV2} k={3} spots={h3} color={RED} end={w(2, 'big')} />
        <Hops g={GV2} k={4} spots={[{ r: 1, c: 1, at: w(2, 'big', 0, 6) }]} color={RED} end={L(3)} />
      </Board>
      {/* L1 */}
      <Label x={RX} y={230} center={false} start={0} end={L(1)} size={52} color={C.muted}>all squares</Label>
      <EqSplit x={RX} y={310} size={72} end={L(1)} parts={[[T`16 +`, w(0, 'sixteen')], [T`9 +`, w(0, 'nine')], [T`4 +`, w(0, 'four')], [T`1 =`, w(0, 'one')], [T`30`, w(0, 'thirty')]]} lastColor={GRN} />
      {/* L2-L4 */}
      <Label x={RX} y={230} center={false} start={L(1)} end={L(4)} size={52} color={C.muted}>covers</Label>
      {rows.map(([t, s], i) => (
        <Label key={i} x={RX} y={310 + i * 80} center={false} start={s} end={L(4)} size={56} color={RED} weight={900}>{t}</Label>
      ))}
      <EqSplit x={RX} y={650} size={64} end={L(4)} parts={[[T`1 +`, w(3, 'one')], [T`4 +`, w(3, 'four')], [T`4 +`, w(3, 'four', 0, 0, 1)], [T`1 =`, w(3, 'one', 0, 0, 1)], [T`10`, w(3, 'ten')]]} lastColor={RED} />
      <Label x={RX} y={780} center={false} start={L(2)} end={L(3)} size={48} color={C.muted}>any 3 rows include row 2</Label>
      {/* L5-L6 */}
      <EqSplit x={RX} y={330} size={96} parts={[
        [T`30`, w(4, 'thirty')],
        [T`-`, w(4, 'minus')],
        [T`10 =`, w(4, 'ten')],
        [<Swap key="s" at={L(5)} a={<Tex tex={T`\square`} size={96} color={C.muted} />} b={<Tex tex={T`20`} size={96} color={OK} />} />, w(4, 'leaves')],
      ]} />
      <Confetti x={1620} y={360} start={end} seed={21} />
      <Badge x={1620} y={360} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const MiniSq: React.FC<{ x: number; y: number; gcol: number; grow: number; start: number }> = ({ x, y, gcol, grow, start }) => {
  const f = useCurrentFrame();
  const cell = 100;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1, pop(f, start))})`, transformOrigin: '50% 50%' }} width={2 * cell + 8} height={2 * cell + 8}>
      {[0, 1].flatMap((r) => [0, 1].map((c) => (
        <rect key={`${r}${c}`} x={4 + c * cell} y={4 + r * cell} width={cell} height={cell} fill={r === grow && c === gcol ? GRY : '#fff'} stroke={LINE} strokeWidth={4} />
      )))}
      <rect x={4} y={4} width={2 * cell} height={2 * cell} rx={8} fill="none" stroke={RED} strokeWidth={8} />
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const gm = mkG(785, 440, 70);
  const t2 = wf(scene, 1, 'sit');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'all')} end={L2} size={74} weight={900} color={GRN}>count all the squares</Label>
      <Label x={960} y={290} start={wf(scene, 0, 'take')} end={L2} size={74} weight={900} color={RED}>− the ones that cover it</Label>
      <Win from={wf(scene, 0, 'marked')} to={L2}>
        <Board g={gm}>
          <Sq g={gm} r={2} c={3} k={1} color={RED} start={wf(scene, 0, 'marked')} />
        </Board>
      </Win>
      <Label x={960} y={220} start={wf(scene, 1, 'ask')} end={L3} size={68} weight={900}>where can the marked square sit?</Label>
      {[0, 1, 2, 3].map((i) => (
        <MiniSq key={i} x={300 + i * 330} y={400} gcol={i % 2} grow={Math.floor(i / 2)} start={t2 + i * 8} />
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Race a friend to the count. Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-covers': SolCovers,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 4×5 grid, the gray cell and ONE green 2×2 that misses it. No numbers, no answer.
export const Thumb: React.FC = () => {
  const cell = 120;
  const ox = 30, oy = 20;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Ones', <span key="u" style={{ color: RED }}>Escape?</span>]}>
      <svg width={660} height={520} style={{ overflow: 'visible' }}>
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => (
          <rect key={`${r}${c}`} x={ox + c * cell} y={oy + r * cell} width={cell} height={cell} fill={r === 1 && c === 2 ? GRY : '#fff'} stroke={LINE} strokeWidth={6} />
        )))}
        <rect x={ox} y={oy + 2 * cell} width={2 * cell} height={2 * cell} rx={10} fill={GRN} fillOpacity={0.14} stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
