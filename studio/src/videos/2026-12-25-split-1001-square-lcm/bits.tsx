import { useCurrentFrame } from 'remotion';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, MUT, OK, RED } from './kit';

export const P7 = '#0cc281';
export const P11 = '#f59e0b';
export const P13 = '#7b61ff';
export const PCOL: Record<string, string> = { '7': P7, '11': P11, '13': P13, '3': P7, '5': P11, '17': P13 };
export const CELL = '#cfe0f5';
export const EDGE = '#4a5f80';

const win = (f: number, start: number, end?: number) => F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));

/** A row of unit cells; segs = [count, label?] pieces. With `split` the pieces drift apart from that frame. */
export const Cells: React.FC<{ x: number; y: number; cw: number; segs: [number, string?][]; start: number; end?: number; h?: number; split?: number; color?: string; tag?: string }> = ({ x: px, y: py, cw, segs, start, end, h = 90, split, color = CELL, tag }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const sp = split === undefined ? 0 : F(f, split, 14);
  let off = 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {segs.map(([n, lab], si) => {
        const left = px + off * cw + si * 22 * sp;
        off += n;
        return (
          <div key={si}>
            <div style={{ position: 'absolute', left, top: py, width: n * cw, height: h, background: `repeating-linear-gradient(90deg, ${color} 0, ${color} ${cw - 2}px, ${EDGE}66 ${cw - 2}px, ${EDGE}66 ${cw}px)`, border: `4px solid ${EDGE}`, borderRadius: 8, boxSizing: 'border-box' }} />
            {lab && <div style={{ position: 'absolute', left: left - 40, top: py + h + 4, width: n * cw + 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: split === undefined ? 1 : sp }}>{lab}</div>}
          </div>
        );
      })}
      {tag && <div style={{ position: 'absolute', left: px, top: py + h + 74, whiteSpace: 'nowrap' }}><Tex tex={tag} size={50} color={MUT} /></div>}
    </div>
  );
};

/** Tile of n cells above a bar of `room` cells: drops in at `start`; cells past `room` are red. */
export const Tile: React.FC<{ x: number; y: number; cw: number; n: number; room: number; start: number; end?: number; label?: string }> = ({ x: px, y: py, cw, n, room, start, end, label }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const drop = (1 - F(f, start, 16)) * -70;
  return (
    <div style={{ position: 'absolute', left: px, top: py + drop, opacity: o, height: 46, display: 'flex' }}>
      {n > room ? (
        <>
          <div style={{ width: room * cw, background: '#fbbf24', border: `4px solid ${EDGE}`, borderRadius: '10px 0 0 10px', boxSizing: 'border-box' }} />
          <div style={{ width: (n - room) * cw, background: RED, border: `4px solid ${RED}`, borderRadius: '0 10px 10px 0', boxSizing: 'border-box' }} />
        </>
      ) : (
        <div style={{ width: n * cw, background: '#fbbf24', border: `4px solid ${EDGE}`, borderRadius: 10, boxSizing: 'border-box' }} />
      )}
      {label && <div style={{ position: 'absolute', left: n * cw + 14, top: -8, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>{label}</div>}
    </div>
  );
};

/** Prime chip. */
export const PChip: React.FC<{ x: number; y: number; p: string; start: number; end?: number; size?: number; color?: string }> = ({ x: px, y: py, p, start, end, size = 96, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, minWidth: size, height: size, padding: '0 20px', boxSizing: 'border-box', borderRadius: size / 2, background: color ?? PCOL[p] ?? C.ink, color: '#fff', fontSize: size * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>{p}</div>
  );
};

const TickIc: React.FC = () => (
  <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Dashed partner slot; filled from `fill`, red flash from `bad`. */
export const Slot: React.FC<{ x: number; y: number; start: number; end?: number; fill?: number; bad?: number; label?: string; w?: number; fillText?: string }> = ({ x: px, y: py, start, end, fill, bad, label = 'partner?', w = 190, fillText }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const fl = fill === undefined ? 0 : F(f, fill, 10);
  const bd = bad === undefined ? 0 : F(f, bad, 8);
  const c = bd > 0 ? RED : fl > 0 ? OK : MUT;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: 100, borderRadius: 24, border: `6px dashed ${c}`, background: fl > 0 ? '#e7f9ee' : bd > 0 ? '#fdecec' : 'transparent', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 40, fontWeight: 800, color: c, opacity: o, boxShadow: bd > 0 ? `0 0 0 ${8 * bd}px rgba(239,67,67,0.25)` : undefined, whiteSpace: 'nowrap' }}>
      {fl > 0 ? (<><TickIc />{fillText && <span style={{ color: C.ink, fontSize: 48 }}>{fillText}</span>}</>) : label}
    </div>
  );
};

/** Divisor ladder; strikes[i] = frame number i is struck out. */
export const Ladder: React.FC<{ x: number; start: number; end?: number; vals: string[]; strikes: (number | undefined)[]; hi?: number; hiFrom?: number; hiColor?: string; top?: number; step?: number; size?: number; sums?: string[] }> = ({ x: px, start, end, vals, strikes, hi, hiFrom = 0, hiColor = '#fbbf24', top = 200, step = 70, size = 52, sums }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: 0, opacity: o }}>
      {vals.map((v, i) => {
        const sk = strikes[i] === undefined ? 0 : F(f, strikes[i] as number, 10);
        const h = hi === i ? F(f, hiFrom, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: top + i * step, width: 150, height: step - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: sk > 0 ? MUT : C.ink, background: h > 0 ? hiColor : 'transparent', borderRadius: 16 }}>
            {v}
            {sk > 0 && <div style={{ position: 'absolute', left: 8, top: (step - 8) / 2 - 3, width: 134 * sk, height: 7, background: RED, borderRadius: 4 }} />}
            {sums && <div style={{ position: 'absolute', left: 164, fontSize: 40, fontWeight: 800, color: MUT, whiteSpace: 'nowrap' }}>{sums[i]}</div>}
          </div>
        );
      })}
    </div>
  );
};

const wOf = (t: string, pitch: number) => (t === '×' || t === '=' || t === '+' ? pitch * 0.6 : pitch);

/** A row of tokens on a fixed pitch, with arcs below joining pairs of token indices. */
export const Factors: React.FC<{ x: number; y: number; toks: string[]; pitch?: number; size?: number; start: number; end?: number; arcs?: { a: number; b: number; start: number; color?: string }[]; colors?: (string | undefined)[] }> = ({ x: px, y: py, toks, pitch = 90, size = 64, start, end, arcs = [], colors = [] }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const cx = (k: number) => toks.slice(0, k).reduce((s, t) => s + wOf(t, pitch), 0) + wOf(toks[k], pitch) / 2;
  return (
    <div style={{ position: 'absolute', left: px, top: py, opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        {toks.map((t, i) => (
          <div key={i} style={{ width: wOf(t, pitch), textAlign: 'center', fontSize: size, fontWeight: 900, color: colors[i] ?? C.ink }}>{t}</div>
        ))}
      </div>
      <svg width={toks.length * pitch} height={90} style={{ position: 'absolute', left: 0, top: size * 1.2, overflow: 'visible' }}>
        {arcs.map((a, i) => {
          const x1 = cx(a.a), x2 = cx(a.b);
          const p = F(f, a.start, 14);
          const len = 600;
          return <path key={i} d={`M${x1} 0 Q${(x1 + x2) / 2} 64 ${x2} 0`} stroke={a.color ?? OK} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={p > 0 ? 1 : 0} />;
        })}
      </svg>
    </div>
  );
};
