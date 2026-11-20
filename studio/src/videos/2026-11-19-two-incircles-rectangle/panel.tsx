import { useCurrentFrame } from 'remotion';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, GRN } from './kit';

const SEGS_Q: [string, number][] = [
  ['A 16 by 12 rectangle is cut along a diagonal into two right triangles.', 0],
  [' ', -1],
  ['In each triangle, a circle is drawn touching all three sides, as shown.', 1],
  [' ', -1],
  ['How far apart are the two points where the circles touch the diagonal?', 2],
];

/** The question card (always the same text; `hi[k]` 0..1 highlights part k). */
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hi?: number[]; start?: number; end?: number }> = ({ x, y, w, size, hi = [0, 0, 0], start = -30, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, start, 8) * o }}>
      {SEGS_Q.map(([t, k], i) => (
        <span key={i} style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(k >= 0 ? hi[k] : 0) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>{t}</span>
      ))}
    </div>
  );
};

const CH = ['0', '2', '4', '6', '8'];
/** Answer choices; `glow[i]` 0..1 lights chip i (green when `green`). */
export const Choices5: React.FC<{ x: number; y: number; size?: number; glow?: number[]; green?: number; start?: number; end?: number }> = ({ x, y, size = 46, glow = [0, 0, 0, 0, 0], green = -1, start = -30, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: o * F(f, start, 8) }}>
      {CH.map((c, i) => {
        const isG = green === i;
        const gl = glow[i] ?? 0;
        return (
          <div key={i} style={{ background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: gl > 0 && !isG ? `0 0 0 ${6 * gl}px ${C.amber}, 0 4px 14px rgba(30,40,80,0.1)` : isG ? `0 0 0 6px ${GRN}, 0 8px 24px rgba(33,196,93,0.4)` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * gl})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Red trap header: letter badge + value. */
export const TrapHead: React.FC<{ x: number; y: number; letter: string; val: string; start: number; end?: number; note?: string }> = ({ x, y, letter, val, start, end, note }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: o, transform: `translateY(${(1 - F(f, start, 12)) * 20}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ background: '#fff', borderRadius: 22, padding: '4px 30px', border: `4px solid ${C.red}` }}>
        <Tex tex={val} size={60} />
      </div>
      {note && <div style={{ fontSize: 42, fontWeight: 800, color: C.red }}>{note}</div>}
    </div>
  );
};
