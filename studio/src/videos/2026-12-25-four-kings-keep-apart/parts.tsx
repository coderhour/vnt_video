import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-four-kings-keep-apart';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e6;

export const KING = '#7b61ff';
export const RED = '#ef4343';
export const T_RED = 'rgba(239,67,67,0.15)';
export const T_RED2 = 'rgba(239,67,67,0.32)';
export const T_GREEN = 'rgba(12,194,129,0.30)';
export const T_VIO = 'rgba(123,97,255,0.20)';
export const T_GREY = 'rgba(138,145,160,0.28)';
export const T_BLUE = 'rgba(60,131,246,0.16)';

export type Cell = [number, number];
export type G = { rows: number; cols: number; cell: number; left: number; top: number };
export const G4: G = { rows: 4, cols: 4, cell: 150, left: 170, top: 190 };
export const G26: G = { rows: 2, cols: 6, cell: 120, left: 150, top: 330 };
export const px = (g: G, c: number) => g.left + g.cell * (c - 0.5);
export const py = (g: G, r: number) => g.top + g.cell * (r - 0.5);
export const cells = (rs: number[], cs: number[]): Cell[] => rs.flatMap((r) => cs.map((c) => [r, c] as Cell));
export const ROWS = (...rs: number[]) => cells(rs, [1, 2, 3, 4]);
export const COLS = (...cs: number[]) => cells([1, 2, 3, 4], cs);

/** Fade a group of absolutely placed children in at a and out at b. */
export const W: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 10)) * 12}px)`, pointerEvents: 'none' }}>{children}</div>;
};

export const Lbl: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.ink, align = 'center', weight = 800, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.15 }}>{children}</div>
);

/** A rounded tag chip. */
export const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = C.violet, size = 48, children }) => (
  <W a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </W>
);

/** Equation: `left` in TeX, then `right` (the result) appearing at t1. */
export const Sum: React.FC<{ x: number; y: number; left: string; right?: string; t0: number; t1?: number; size?: number; w?: number; end?: number }> = ({ x, y, left, right, t0, t1 = t0, size = 64, w = 900, end = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <W a={t0} b={end}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'left', whiteSpace: 'nowrap' }}>
        <Tex tex={left} size={size} />
        {right !== undefined && <span style={{ fontSize: size * 1.12, fontWeight: 900, color: C.green, marginLeft: 16, opacity: ease(f, t1, 10) }}>{right}</span>}
      </div>
    </W>
  );
};

export const Chime: React.FC<{ t: number }> = ({ t }) => (
  <Sequence from={Math.round(t)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 44, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.09)' }}>{children}</div>
);

/** King token: purple disc, white crown drawn as a path. Centre (x, y), radius r. */
export const KingTok: React.FC<{ x: number; y: number; r: number; scale?: number; opacity?: number; ring?: boolean; ghost?: boolean }> = ({ x, y, r, scale = 1, opacity = 1, ring, ghost }) => (
  <g transform={`translate(${x} ${y}) scale(${(r / 50) * scale})`} opacity={opacity}>
    {ghost ? <circle r={50} fill="rgba(138,145,160,0.14)" stroke="#8a91a0" strokeWidth={6} strokeDasharray="14 10" /> : <circle r={50} fill={KING} stroke="#fff" strokeWidth={4} />}
    <path d="M-26 17 L-32 -17 L-15 -2 L0 -26 L15 -2 L32 -17 L26 17 Z" fill={ghost ? '#8a91a0' : '#fff'} />
    <rect x={-26} y={21} width={52} height={9} rx={4} fill={ghost ? '#8a91a0' : '#fff'} />
    {ring && <circle r={62} fill="none" stroke={RED} strokeWidth={9} />}
  </g>
);

export type KingSpec = { steps: [number, number, number][]; out?: number };
export type Tint = { cells: Cell[]; color: string; t: number; end?: number };
export type Mark = { x: number; y: number; t: number; end?: number };
export type Clash = { a: Cell; b: Cell; t: number; end?: number };
export type Ring = { x: number; y: number; t: number; end?: number; q?: boolean };
export type Box = { x: number; y: number; w: number; h: number; t: number; end?: number; color?: string };

export const k = (r: number, c: number, t: number, out?: number): KingSpec => ({ steps: [[r, c, t]], out });
/** Hop a king through squares; each entry [r, c, frame the hop starts]. */
export const hop = (...steps: [number, number, number][]): KingSpec => ({ steps });

const win = (f: number, t: number, end = NEVER) => ease(f, t, 8) * (1 - ease(f, end, 8));

export type BoardProps = {
  g?: G;
  kings?: KingSpec[];
  ghosts?: { r: number; c: number; t: number; end?: number }[];
  tints?: Tint[];
  marks?: Mark[];
  clashes?: Clash[];
  rings?: Ring[];
  boxes?: Box[];
  /** thick middle lines: draw start frame; `v` / `h` = boundaries after column / row k */
  cut?: { t: number; v?: number[]; h?: number[]; instant?: boolean };
  lab?: number;
  dim?: { r0: number; r1: number; t: number; end?: number };
  zoom?: { t0: number; t1: number; cx: number; cy: number; s: number };
  rot?: { t0: number; t1: number; deg: number };
  pulse?: [number, number];
  center?: { t: number; end?: number };
};

export const Board: React.FC<BoardProps> = ({ g = G4, kings = [], ghosts = [], tints = [], marks = [], clashes = [], rings = [], boxes = [], cut, lab, dim, zoom, rot, pulse, center }) => {
  const f = useCurrentFrame();
  const R = g.cell * 0.36;
  const W_ = g.cols * g.cell, H_ = g.rows * g.cell;
  const mx = g.left + W_ / 2, my = g.top + H_ / 2;
  const sc = zoom ? 1 + (zoom.s - 1) * ease(f, zoom.t0, zoom.t1 - zoom.t0) : 1;
  const rd = rot ? rot.deg * ease(f, rot.t0, rot.t1 - rot.t0) : 0;
  const pos = (kg: KingSpec) => {
    let i = 0;
    kg.steps.forEach((s, j) => { if (f >= s[2]) i = j; });
    const [r, c, t] = kg.steps[i];
    if (i === 0) return { x: px(g, c), y: py(g, r), t, lift: 0 };
    const [pr, pc] = kg.steps[i - 1];
    const p = ease(f, t, 11);
    return { x: px(g, pc) + (px(g, c) - px(g, pc)) * p, y: py(g, pr) + (py(g, r) - py(g, pr)) * p, t: kg.steps[0][2], lift: Math.sin(Math.PI * p) * g.cell * 0.28 };
  };
  const mid = (a: Cell, b: Cell) => ({ x: (px(g, a[1]) + px(g, b[1])) / 2, y: (py(g, a[0]) + py(g, b[0])) / 2 });
  const dot = (x: number, y: number, o: number, key: string) => (
    <circle key={key} cx={x} cy={y} r={15} fill={RED} stroke="#fff" strokeWidth={4} opacity={o} />
  );
  const grp = `translate(${zoom ? zoom.cx : 0} ${zoom ? zoom.cy : 0}) scale(${sc}) translate(${zoom ? -zoom.cx : 0} ${zoom ? -zoom.cy : 0})`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }} fontFamily={NUNITO}>
      <g transform={grp}>
        <g transform={`rotate(${rd} ${mx} ${my})`}>
          {Array.from({ length: g.rows * g.cols }, (_, i) => {
            const r = Math.floor(i / g.cols) + 1, c = (i % g.cols) + 1;
            return <rect key={i} x={g.left + (c - 1) * g.cell + 2} y={g.top + (r - 1) * g.cell + 2} width={g.cell - 4} height={g.cell - 4} rx={8} fill={(r + c) % 2 ? '#f3ecdc' : '#dfe6ee'} />;
          })}
          {tints.map((tn, i) => tn.cells.map(([r, c]) => (
            <rect key={`${i}-${r}-${c}`} x={g.left + (c - 1) * g.cell + 2} y={g.top + (r - 1) * g.cell + 2} width={g.cell - 4} height={g.cell - 4} rx={8} fill={tn.color} opacity={win(f, tn.t, tn.end)} />
          )))}
          {dim && (
            <rect x={g.left} y={g.top + (dim.r0 - 1) * g.cell} width={W_} height={(dim.r1 - dim.r0 + 1) * g.cell} fill="#f6f7fb" opacity={0.72 * win(f, dim.t, dim.end)} />
          )}
          {cut && (
            <g stroke="#333333" strokeWidth={8} strokeLinecap="round" opacity={cut.instant ? 1 : 1}>
              {(cut.v ?? [2]).map((v) => <line key={`v${v}`} x1={g.left + v * g.cell} y1={g.top} x2={g.left + v * g.cell} y2={g.top + H_ * (cut.instant ? 1 : ease(f, cut.t, 18))} />)}
              {(cut.h ?? (g.rows === 4 ? [2] : [])).map((h) => <line key={`h${h}`} x1={g.left} y1={g.top + h * g.cell} x2={g.left + W_ * (cut.instant ? 1 : ease(f, cut.t, 18))} y2={g.top + h * g.cell} />)}
            </g>
          )}
          {boxes.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={14} fill="none" stroke={b.color ?? KING} strokeWidth={9} opacity={win(f, b.t, b.end)} />)}
          {rings.map((rg, i) => (
            <g key={i} opacity={win(f, rg.t, rg.end)}>
              <circle cx={rg.x} cy={rg.y} r={R} fill="rgba(138,145,160,0.10)" stroke="#8a91a0" strokeWidth={7} strokeDasharray="14 11" />
              {rg.q && <text x={rg.x} y={rg.y + 2} fontSize={R * 1.1} fontWeight={900} fill="#8a91a0" textAnchor="middle" dominantBaseline="central">?</text>}
            </g>
          ))}
          {ghosts.map((gh, i) => <KingTok key={i} x={px(g, gh.c)} y={py(g, gh.r)} r={R} ghost opacity={win(f, gh.t, gh.end)} />)}
          {kings.map((kg, i) => {
            const p = pos(kg);
            const a = ease(f, p.t, 8) * (1 - (kg.out === undefined ? 0 : ease(f, kg.out, 8)));
            if (a <= 0) return null;
            const pl = pulse ? 1 + 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[0]) / (pulse[1] - pulse[0])))) : 1;
            return <KingTok key={i} x={p.x} y={p.y - p.lift} r={R} scale={(0.6 + 0.4 * ease(f, p.t, 8)) * pl} opacity={a} />;
          })}
          {clashes.map((cl, i) => {
            const o = win(f, cl.t, cl.end), m = mid(cl.a, cl.b);
            return (
              <g key={i} opacity={o}>
                {[cl.a, cl.b].map(([r, c]) => <circle key={`${r}${c}`} cx={px(g, c)} cy={py(g, r)} r={R * 1.25} fill="none" stroke={RED} strokeWidth={9} />)}
                {dot(m.x, m.y, 1, 'd')}
              </g>
            );
          })}
          {marks.map((m, i) => dot(m.x, m.y, win(f, m.t, m.end), `m${i}`))}
          {center && (
            <circle cx={mx} cy={my} r={20 + 12 * Math.abs(Math.sin((f - center.t) / 8))} fill="rgba(123,97,255,0.25)" stroke={KING} strokeWidth={8} opacity={win(f, center.t, center.end)} />
          )}
          {lab !== undefined && (
            <g opacity={ease(f, lab, 10)} fill={C.muted} fontSize={44} fontWeight={800} textAnchor="middle" dominantBaseline="central">
              {Array.from({ length: g.cols }, (_, i) => <text key={`c${i}`} x={px(g, i + 1)} y={g.top - 30}>{i + 1}</text>)}
              {Array.from({ length: g.rows }, (_, i) => <text key={`r${i}`} x={g.left - 35} y={py(g, i + 1)}>{i + 1}</text>)}
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

/** Tiny board for cards: kings at squares, optional red clash (a, b). */
export const Mini: React.FC<{ x: number; y: number; cell?: number; kings: Cell[]; clash?: [Cell, Cell] }> = ({ x, y, cell = 46, kings, clash }) => (
  <svg width={4 * cell} height={4 * cell} style={{ position: 'absolute', left: x, top: y }}>
    {Array.from({ length: 16 }, (_, i) => {
      const r = Math.floor(i / 4), c = i % 4;
      return <rect key={i} x={c * cell + 1} y={r * cell + 1} width={cell - 2} height={cell - 2} rx={4} fill={(r + c) % 2 ? '#dfe6ee' : '#f3ecdc'} />;
    })}
    <line x1={2 * cell} y1={0} x2={2 * cell} y2={4 * cell} stroke="#333" strokeWidth={4} />
    <line x1={0} y1={2 * cell} x2={4 * cell} y2={2 * cell} stroke="#333" strokeWidth={4} />
    {kings.map(([r, c], i) => <KingTok key={i} x={(c - 0.5) * cell} y={(r - 0.5) * cell} r={cell * 0.36} />)}
    {clash && <circle cx={((clash[0][1] + clash[1][1]) / 2 - 0.5) * cell} cy={((clash[0][0] + clash[1][0]) / 2 - 0.5) * cell} r={9} fill={RED} stroke="#fff" strokeWidth={3} />}
  </svg>
);

export type TCell = [string, number, string?, number?, string?, number?];
export type TRow = { a?: TCell; b?: TCell; c?: TCell };
/** The case table: case | top rows | top ways × bottom ways | total. */
export const CaseTable: React.FC<{ x?: number; y?: number; t: number; rows: TRow[]; act?: number }> = ({ x = 900, y = 190, t, rows, act }) => {
  const f = useCurrentFrame();
  const widths = [100, 240, 380, 200];
  const show = (c?: TCell, color = C.ink) => {
    if (!c) return null;
    const text = c[4] !== undefined && c[5] !== undefined && f >= c[5] ? c[4] : c[2] !== undefined && c[3] !== undefined && f >= c[3] ? c[2] : c[0];
    const o = f >= (c[3] ?? NEVER) ? ease(f, c[3] ?? 0, 8) : ease(f, c[1], 8);
    return <span style={{ opacity: Math.max(o, 0), color }}>{text}</span>;
  };
  const o = ease(f, t, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', background: C.card, borderRadius: 22, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', padding: '10px 14px' }}>
      <div style={{ display: 'flex', fontSize: 38, fontWeight: 800, color: C.muted, height: 56, alignItems: 'center' }}>
        {['case', 'top rows', 'ways', 'total'].map((h, i) => <div key={h} style={{ width: widths[i], textAlign: 'center' }}>{h}</div>)}
      </div>
      {rows.map((rw, i) => (
        <div key={i} style={{ display: 'flex', height: 72, alignItems: 'center', fontSize: 52, fontWeight: 800, borderRadius: 14, background: act === i ? 'rgba(123,97,255,0.14)' : 'transparent' }}>
          <div style={{ width: widths[0], textAlign: 'center', color: C.violet }}>{i + 1}</div>
          <div style={{ width: widths[1], textAlign: 'center' }}>{['1, 1', '2, 2', '1, 2', '2, 1'][i]}</div>
          <div style={{ width: widths[2], textAlign: 'center' }}>{show(rw.b)}</div>
          <div style={{ width: widths[3], textAlign: 'center', color: C.green, fontSize: 58, fontWeight: 900 }}>{show(rw.c, C.green)}</div>
        </div>
      ))}
    </div>
  );
};
