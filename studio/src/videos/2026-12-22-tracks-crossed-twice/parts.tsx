import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { FB, GRN, MUTED, RED, VIO, pulse } from './kit';
import { AMB } from './lat';

export const HX = 980; // right panel x

/** Inline step-arrow glyph (HTML): R = right, U = up. */
export const Glyph: React.FC<{ ch: 'R' | 'U'; size?: number }> = ({ ch, size = 56 }) => {
  const d = ch === 'R' ? 'M6 20 H50 M38 8 L50 20 L38 32' : 'M28 36 V4 M16 16 L28 4 L40 16';
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 56 40" style={{ verticalAlign: 'middle', margin: '0 6px' }}>
      <path d={d} stroke={ch === 'R' ? GRN : VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const CH = ['1430', '2002', '2288', '2574', '3003'];
/** Answer choices; `marks[i]` = frame choice i is read (amber ring until the next one); A turns green at `okAt`. */
export const Choices: React.FC<{ x: number; y: number; start?: number; size?: number; wrapW?: number; okAt?: number; marks?: number[]; markEnd?: number }> = ({ x, y, start = -20, size = 44, wrapW, okAt, marks = [], markEnd = 99999 }) => {
  const f = useCurrentFrame();
  const g = okAt !== undefined ? ease(f, okAt, 10) : 0;
  let active = -1;
  marks.forEach((m, i) => {
    if (f >= m) active = i;
  });
  if (f >= markEnd) active = -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrapW, display: 'flex', flexWrap: wrapW ? 'wrap' : undefined, gap: 16, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const win = i === 0 && g > 0;
        const on = i === active;
        return (
          <div key={i} style={{ background: win ? C.green : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: on ? `0 0 0 6px ${AMB}` : '0 4px 14px rgba(30,40,80,0.07)', transform: win ? `scale(${1 + 0.1 * g})` : on ? 'scale(1.06)' : undefined }}>
            <span style={{ color: win ? '#fff' : MUTED, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The question card with sweep highlights at frames `m`. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: number[] }> = ({ x, y, w, size = 34, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => <Mark on={m[i] ?? -9999}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -30) }}>
      A path goes {M(0, 'from (0, 0) to (7, 7)')}. {M(1, 'It takes 14 steps of length 1, and each step goes right or up')}. {M(2, "List the path's points that are not on the line y = x, in order")}. {M(3, 'A switch is where a point below the line is followed by a point above it, or the reverse')}. {M(4, 'How many paths have at least 2 switches?')}
    </div>
  );
};

export const CAT = [1, 1, 2, 5, 14, 42, 132, 429];
/** The Catalan list C0..Cn; cell i pops at starts[i]; `hl` = pulsing amber cells. */
export const CatStrip: React.FC<{ x: number; y: number; starts: number[]; n?: number; hl?: { i: number; at: number; end?: number }[]; cw?: number; fs?: number; end?: number; color?: string }> = ({ x, y, starts, n = 8, hl = [], cw = 100, fs = 50, end, color = VIO }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {CAT.slice(0, n).map((v, i) => {
        const s = pop(f, starts[i] ?? 9999);
        const h = hl.filter((q) => q.i === i).reduce((a, q) => Math.max(a, ease(f, q.at, 8) * (q.end !== undefined ? 1 - ease(f, q.end, 10) : 1)), 0);
        return (
          <div key={i} style={{ width: cw, textAlign: 'center', opacity: Math.min(1, s * 2), transform: `scale(${s})` }}>
            <div style={{ padding: '2px 0', borderRadius: 22, background: '#fff', border: `5px solid ${h > 0.05 ? AMB : color}`, color, fontSize: fs, fontWeight: 900, transform: `scale(${1 + 0.1 * h})`, boxShadow: h > 0 ? `0 0 0 ${6 * h}px rgba(245,159,10,0.35)` : undefined }}>{v}</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: MUTED, marginTop: 0, lineHeight: 1.1 }}>C{i}</div>
          </div>
        );
      })}
    </div>
  );
};

export const TrapCard: React.FC<{ y: number; start: number; end?: number; letter: string; title: string; sub: string }> = ({ y, start, end, letter, title, sub }) => (
  <FB x={HX} y={y} start={start} end={end}>
    <div style={{ width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '14px 30px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>{sub}</div>
      </div>
    </div>
  </FB>
);

export { pulse };
