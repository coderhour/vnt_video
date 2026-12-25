import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-fibonacci-fractions-forever';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const BEF = C.violet; // the number before
export const THIS = C.amber; // this one (the top)
export const AFT = C.primary; // the number after
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
/** Fibonacci fraction top/(a·b) in the three colours. */
export const fr = (t: string, a: string, b: string) => `\\dfrac{${col(THIS, t)}}{${col(BEF, a)}\\cdot ${col(AFT, b)}}`;
export const F1 = fr('2', '1', '3'), F2 = fr('3', '2', '5'), F3 = fr('5', '3', '8');
export const SUM3 = `${F1}+${F2}+${F3}+\\cdots`;
export const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34];

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start', gap: 12 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths centred on (cx, cy) in a box w×h, so figures can be placed exactly. */
export const Cell: React.FC<{ cx: number; cy: number; w: number; h?: number; start: number; end?: number; tex: string; size?: number; color?: string; dim?: number }> = ({ cx, cy, w, h = 120, start, end, tex, size = 72, color = C.ink, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * dim;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Fibonacci tiles; each pops at show(i); `marks` = border colour per tile index. */
export const TW = 112;
export const Tiles: React.FC<{ x: number; y: number; vals?: number[]; show: (i: number) => number; marks?: Record<number, string>; dots?: boolean; fade?: number }> = ({ x, y, vals = FIB, show, marks = {}, dots = true, fade = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: fade }}>
      {vals.map((v, i) => {
        const p = ease(f, show(i), 10);
        const m = marks[i];
        return (
          <div key={i} style={{ width: 100, height: 100, boxSizing: 'border-box', borderRadius: 18, background: m ? m + '22' : '#fff', border: `6px solid ${m ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{v}</div>
        );
      })}
      {dots && <div style={{ width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, show(vals.length - 1) + 6, 10) }}>…</div>}
    </div>
  );
};
export const winMarks = (c: number): Record<number, string> => ({ [c - 1]: BEF, [c]: THIS, [c + 1]: AFT });
export const tileX = (x: number, i: number) => x + i * TW + 50;

const CH = ['\\dfrac{1}{2}', '\\dfrac{5}{4}', '\\dfrac{3}{2}', '\\dfrac{5}{3}', '\\dfrac{5}{2}'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * lit) * o, transform: `scale(${1 + 0.05 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const G: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return <span style={{ background: `rgba(245,159,10,${0.28 * o})`, borderRadius: 12, padding: '2px 8px' }}>{children}</span>;
};
/** The full question card; ruleRow puts the adding rule on its own row (narrow card); g = frames [F1=F2=1, rule, fractions 1, fractions 2, end]. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; sumSize?: number; ruleRow?: boolean; g?: number[] }> = ({ x, y, w, size = 46, sumSize = 60, ruleRow, g = [NEVER, NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div style={{ whiteSpace: 'nowrap' }}>
      The Fibonacci numbers are <G a={g[0]} b={g[1]}><Tex tex="F_1=F_2=1" size={size + 4} /></G> and{ruleRow ? <br /> : ' '}
      <G a={g[1]} b={g[2]}><Tex tex={'F_{n+1}=F_n+F_{n-1}\\text{ for }n\\ge2'} size={size + 4} /></G>.
    </div>
    <div>What is</div>
    <div style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
      <Tex tex={'\\displaystyle\\sum_{n=3}^{\\infty}\\dfrac{F_n}{F_{n-1}F_{n+1}}='} size={sumSize} />{' '}
      <G a={g[2]} b={g[3]}><Tex tex={'\\dfrac{2}{1\\cdot3}+\\dfrac{3}{2\\cdot5}'} size={sumSize} /></G>
      <G a={g[3]} b={g[4]}><Tex tex={'+\\dfrac{5}{3\\cdot8}+\\cdots'} size={sumSize} /></G>
      <Tex tex="?" size={sumSize} />
    </div>
  </div>
);

// ---------------------------------------------------------------- money bar
export const BX = (d: number) => 200 + 760 * d;
export const BY = 470; // axis y (bottom of the blocks)
const STARTS = [0, 0.667, 0.967, 1.175, 1.298];
const ENDS = [0.667, 0.967, 1.175, 1.298, 1.376];
const BC = ['#7b61ff', '#3c83f6', '#0cc281', '#f59f0a', '#7b61ff'];
export const Blocks: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <>
      {STARTS.map((s, i) => {
        const p = ease(f, at[i], 14);
        return <rect key={i} x={BX(s)} y={BY - 60} width={(BX(ENDS[i]) - BX(s)) * p} height={60} fill={BC[i]} stroke="#fff" strokeWidth={3} />;
      })}
    </>
  );
};
const TICKS: [number, string, number][] = [[0.5, CH[0], 0], [1.25, CH[1], 1], [1.5, CH[2], 2], [1.667, CH[3], 3]];
export const Bar: React.FC<{ blockAt: number[]; grayAt?: number; cross53?: number; cross52?: number; glow32?: number; win?: number }> = ({ blockAt, grayAt = NEVER, cross53 = NEVER, cross52 = NEVER, glow32 = NEVER, win: w = NEVER }) => {
  const f = useCurrentFrame();
  const gray = ease(f, grayAt, 10);
  const x53 = ease(f, cross53, 10);
  const x52 = ease(f, cross52, 10);
  const gl = ease(f, glow32, 10);
  const wo = ease(f, w, 14);
  return (
    <>
      <Svg>
        <rect x={BX(1.3755)} y={360} width={(BX(1.576) - BX(1.3755)) * wo} height={BY - 360} fill="rgba(245,159,10,0.22)" stroke={C.amber} strokeWidth={3} opacity={wo} />
        <line x1={BX(0)} y1={BY} x2={BX(2)} y2={BY} stroke={C.ink} strokeWidth={5} />
        {[0, 1, 2].map((d) => <line key={d} x1={BX(d)} y1={BY} x2={BX(d)} y2={BY + 16} stroke={C.ink} strokeWidth={5} />)}
        <Blocks at={blockAt} />
        {TICKS.map(([d, , k]) => {
          const g = k < 2 ? gray : 0;
          const c = k === 2 && gl > 0 ? C.green : g > 0 ? C.muted : C.violet;
          return <line key={d} x1={BX(d)} y1={360} x2={BX(d)} y2={BY - 60} stroke={c} strokeWidth={k === 2 && gl > 0 ? 8 : 4} strokeDasharray="8 6" />;
        })}
        {gray > 0 && [0, 1].map((k) => <line key={k} x1={BX(TICKS[k][0]) - 40} y1={215} x2={BX(TICKS[k][0]) + 40} y2={315} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={gray} />)}
        {x53 > 0 && <line x1={BX(1.667) - 40} y1={215} x2={BX(1.667) + 40} y2={315} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={x53} />}
      </Svg>
      {[0, 1, 2].map((d) => <Cell key={d} cx={BX(d)} cy={BY + 60} w={140} h={60} start={0} tex={d === 0 ? '\\$0' : `\\$${d}`} size={44} color={C.muted} />)}
      {TICKS.map(([d, t, k]) => (
        <Cell key={d} cx={BX(d)} cy={265} w={120} h={110} start={0} tex={t} size={56} color={k === 2 && gl > 0 ? C.green : k < 2 && gray > 0 ? C.muted : C.violet} />
      ))}
      <Cell cx={BX(2) + 70} cy={265} w={160} h={110} start={0} tex={'\\dfrac{5}{2}\\to'} size={48} color={C.violet} dim={1 - 0.5 * x52} />
      {x52 > 0 && <div style={{ position: 'absolute', left: BX(2) - 20, top: 261, width: 170, height: 8, background: C.red, transform: 'rotate(35deg)', opacity: x52, borderRadius: 4 }} />}
    </>
  );
};

// ---------------------------------------------------------------- rows (split and cancel)
export type RowData = { lhs: string; plus: string; minus: string };
const RX = { lhs: 400, plus: 880, minus: 1250 };
export const RY = (r: number) => 215 + 160 * r;
export const Rows: React.FC<{
  rows: RowData[];
  at: number[];
  pairs: { r: number; at: number; tint: string }[];
  glowAt?: number;
  glowMinusAt?: number;
  notes?: { r: number; text: string; at: number; end?: number }[];
  dotsAt: number;
  cutAt?: number;
  emptyAt?: number;
  dimMinusAt?: number;
  fade?: number;
}> = ({ rows, at, pairs, glowAt = NEVER, glowMinusAt = NEVER, notes = [], dotsAt, cutAt = NEVER, emptyAt = NEVER, dimMinusAt = NEVER, fade = 1 }) => {
  const f = useCurrentFrame();
  const gl = ease(f, glowAt, 10);
  const gm = ease(f, glowMinusAt, 10);
  const dm = 1 - 0.45 * ease(f, dimMinusAt, 14);
  const em = ease(f, emptyAt, 12);
  const cut = ease(f, cutAt, 12);
  const last = rows.length - 1;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
      <Svg>
        {em > 0 && [RX.plus, RX.minus].map((x) => <rect key={x} x={x - 95} y={20} width={190} height={100} rx={16} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" opacity={em} />)}
        {gl > 0 && [0, 1].map((r) => <rect key={r} x={RX.plus - 95} y={RY(r) - 70} width={190} height={140} rx={20} fill="rgba(33,196,93,0.18)" stroke={C.green} strokeWidth={5} opacity={gl} />)}
        {pairs.map((p, i) => {
          const o = ease(f, p.at, 12);
          if (o <= 0) return null;
          const y1 = RY(p.r), y2 = RY(p.r + 2);
          return (
            <g key={i} opacity={o}>
              <rect x={RX.minus - 105} y={y1 - 66} width={210} height={132} rx={18} fill={p.tint} />
              <rect x={RX.plus - 90} y={y2 - 66} width={180} height={132} rx={18} fill={p.tint} />
              <path d={`M ${RX.minus - 105} ${y1} Q ${(RX.minus + RX.plus) / 2 - 20} ${(y1 + y2) / 2} ${RX.plus + 90} ${y2}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.6} />
              <line x1={RX.minus - 60} y1={y1 + 42} x2={RX.minus + 60} y2={y1 - 42} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
              <line x1={RX.plus - 55} y1={y2 + 42} x2={RX.plus + 55} y2={y2 - 42} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
            </g>
          );
        })}
        {gm > 0 && [last - 1, last].map((r) => <rect key={r} x={RX.minus - 105} y={RY(r) - 70} width={210} height={140} rx={20} fill="rgba(239,67,67,0.12)" stroke={C.red} strokeWidth={5} opacity={gm * dm} />)}
        {cut > 0 && <line x1={150} y1={RY(last) + 80} x2={1400} y2={RY(last) + 80} stroke={C.ink} strokeWidth={6} strokeDasharray="18 10" opacity={cut} />}
      </Svg>
      {rows.map((rw, r) => {
        return (
          <div key={r}>
            <Cell cx={RX.lhs} cy={RY(r)} w={560} h={150} start={at[r]} tex={rw.lhs} size={54} />
            <Cell cx={RX.plus} cy={RY(r)} w={200} h={150} start={at[r]} tex={rw.plus} size={54} />
            <Cell cx={RX.minus} cy={RY(r)} w={280} h={150} start={at[r]} tex={rw.minus} size={54} dim={(r >= last - 1 && !pairs.some((p) => p.r === r) ? 0.75 : 1) * (r >= last - 1 ? dm : 1)} />
          </div>
        );
      })}
      {notes.map((n, i) => <Lbl key={i} x={1400} y={RY(n.r) - 24} start={n.at} end={n.end} size={44} color={C.muted}>{n.text}</Lbl>)}
      <Lbl x={RX.plus - 30} y={RY(last) + 78} start={dotsAt} size={60} color={C.muted}>⋮</Lbl>
      {em > 0 && <Lbl x={1375} y={40} start={emptyAt} size={38} color={C.muted}>no rows here</Lbl>}
    </div>
  );
};
export const useF = useCurrentFrame;
void fadeUp;
