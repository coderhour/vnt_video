import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-six-of-seven-handshakes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = at;
export const GREY = '#5b6470';
export const GREEN = '#0cc281';
export const VIO = C.violet;
export const RED = C.red;
const R = 54;

// ---------------------------------------------------------------- the party ring
const P7: Record<string, [number, number]> = { Z: [560, 210], A: [779, 315], L: [833, 552], E: [681, 742], N: [439, 742], D: [287, 552], C: [341, 315] };
const P6: Record<string, [number, number]> = { Z: [560, 210], A: [802, 350], E: [802, 630], N: [560, 770], D: [318, 630], C: [318, 350] };
const INFO: Record<string, [string, string]> = { Z: ['Zoe', '?'], A: ['Abby', '1'], L: ['Bella', '2'], E: ['Emma', '5'], N: ['Ben', '2'], D: ['Dana', '4'], C: ['Cody', '3'] };

export type Person = {
  id: string; x: number; y: number; name: string; n: string; need?: number;
  at?: number; nameAt?: number; hit?: number[]; lab?: Array<[number, string]>; ring?: number; bar?: number;
};
export type EdgeSpec = { a: string; b: string; s?: number; g?: number; rs?: number; e?: number; dash?: [number, number]; hit?: [number, number] };

/** The ring of 7 (or 6) people. `names`: show every name from frame 0; override per person with `over`. */
export const people = (kind: 7 | 6, over: Record<string, Partial<Person>> = {}, names = false): Person[] =>
  Object.entries(kind === 7 ? P7 : P6).map(([id, [x, y]]) => ({
    id, x, y, name: INFO[id][0], n: INFO[id][1], ...(names ? { nameAt: 0 } : {}), ...over[id],
  }));

const sameSet = (e: EdgeSpec, p: string) => e.a === p || e.b === p;

export const Ring: React.FC<{
  people: Person[]; edges?: EdgeSpec[]; dots?: boolean; scale?: number; tx?: number; ty?: number; opacity?: number; view?: string; w?: number; h?: number; abs?: boolean;
}> = ({ people: ps, edges = [], dots, scale = 1, tx = 0, ty = 0, opacity = 1, view, w = 1920, h = 1080, abs = true }) => {
  const f = useCurrentFrame();
  const by = Object.fromEntries(ps.map((p) => [p.id, p]));
  const cx = 560, cy = ps.length === 7 ? 480 : 490;
  const live = (e: EdgeSpec) => (e.s ?? Infinity) <= f && (e.rs === undefined || f < e.rs) && f < (e.e ?? 1e9);
  return (
    <svg width={w} height={h} viewBox={view ?? `0 0 ${w} ${h}`} style={{ position: abs ? 'absolute' : 'static', left: 0, top: 0, opacity }}>
      <g transform={`translate(${tx} ${ty}) scale(${scale})`}>
        {edges.map((e, i) => {
          const A = by[e.a], B = by[e.b];
          const dashed = e.dash && f >= e.dash[0] && f < e.dash[1];
          const red = e.rs !== undefined && f >= e.rs && f < (e.e ?? 1e9);
          const vis = (e.s ?? Infinity) <= f && f < (e.e ?? 1e9);
          if (!dashed && !vis) return null;
          const hit = e.hit && f >= e.hit[0] && f < e.hit[1];
          const col = red ? RED : dashed ? '#aab1be' : e.g !== undefined && f < e.g ? GREEN : GREY;
          const op = dashed ? 1 : Math.min(1, (f - (e.s ?? 0) + 1) / 4);
          return (
            <g key={i} opacity={op}>
              {hit && <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C.amber} strokeWidth={16} strokeLinecap="round" opacity={0.55} />}
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={col} strokeWidth={red ? 9 : 6} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} />
            </g>
          );
        })}
        {ps.map((p) => {
          const lab = [...(p.lab ?? [])].reverse().find(([t]) => t <= f)?.[1] ?? p.n;
          const num = /^\d+$/.test(lab) ? Number(lab) : undefined;
          const need = p.need ?? (p.id === 'Z' ? num : Number(p.n));
          const deg = edges.filter((e) => sameSet(e, p.id) && live(e) && !e.dash).length;
          const done = !!dots && need !== undefined && deg === need;
          const z = p.id === 'Z';
          const vis = p.at === undefined || f >= p.at;
          if (!vis) return null;
          const sc = p.at ? pop(f, p.at) : 1;
          const bump = Math.max(0, ...(p.hit ?? []).map((t) => Math.max(0, 1 - Math.abs(f - t - 9) / 11)));
          const rg = p.ring !== undefined && f >= p.ring ? Math.max(0, 1 - ((f - p.ring) % 30) / 30) * Math.min(1, (f - p.ring + 4) / 4) : 0;
          const ux = (p.x - cx) / Math.hypot(p.x - cx, p.y - cy), uy = (p.y - cy) / Math.hypot(p.x - cx, p.y - cy);
          const off = dots ? 84 : 48;
          const showName = p.nameAt !== undefined && f >= p.nameAt;
          return (
            <g key={p.id}>
              <g transform={`translate(${p.x} ${p.y}) scale(${sc * (1 + 0.16 * bump)})`}>
                {bump > 0 && <circle r={R + 16 * bump} fill="none" stroke={VIO} strokeWidth={10} opacity={bump} />}
                {rg > 0 && p.ring !== undefined && f < p.ring + 60 && <circle r={R + 6 + 26 * (1 - rg)} fill="none" stroke={RED} strokeWidth={10} opacity={rg} />}
                <circle r={R} fill={z ? VIO : done ? GREEN : '#eef0f6'} stroke={z ? (done ? GREEN : VIO) : done ? GREEN : '#c6ccd8'} strokeWidth={z && done ? 9 : 5} />
                <text y={4} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={z || done ? '#fff' : C.ink}>{lab}</text>
              </g>
              {dots && need !== undefined && Array.from({ length: need }, (_, k) => {
                const o = (k - (need - 1) / 2) * 25;
                const dx = p.x + ux * (R + 22) - uy * o, dy = p.y + uy * (R + 22) + ux * o;
                return <circle key={k} cx={dx} cy={dy} r={9} fill={k < deg ? GREEN : '#fff'} stroke={k < deg ? GREEN : '#9aa2b1'} strokeWidth={3} />;
              })}
              {p.bar !== undefined && f >= p.bar && (
                <rect x={p.x - 34} y={p.y + R + 14} width={68} height={14} rx={7} fill={RED} opacity={ease(f, p.bar, 6)} />
              )}
              {showName && p.id === 'Z' && (
                <text x={p.x + R + 14} y={p.y + 12} fontSize={36} fontWeight={800} textAnchor="start" fill={VIO} opacity={ease(f, p.nameAt!, 8)}>{p.name}</text>
              )}
              {showName && p.id !== 'Z' && (
                <text x={p.x + ux * (R + off) + ux * 44} y={p.y + uy * (R + off) + 10} fontSize={36} fontWeight={800} textAnchor="middle" fill={z ? VIO : GREY} opacity={ease(f, p.nameAt!, 8)}>{p.name}</text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** edges of one line, landing one after another on the words. `g` = the next line (they turn dark then). */
export const seq = (scene: Scene, line: number, pairs: string[], a = 0.1, b = 0.85): EdgeSpec[] =>
  pairs.map((p, k) => ({ a: p[0], b: p[1], s: at(scene, line, pairs.length > 1 ? a + ((b - a) * k) / (pairs.length - 1) : a), g: at(scene, line + 1, 0) }));

/** all edges of a party at once (grey): used for the mini drawings. */
export const PARTY: Record<number, string[]> = {
  1: ['ED', 'EC', 'EL', 'EN', 'EA', 'DC', 'DL', 'DN', 'CZ'],
  3: ['ED', 'EC', 'EL', 'EN', 'EZ', 'DC', 'DL', 'DN', 'ZC', 'ZA'],
  5: ['ED', 'EC', 'EL', 'EN', 'EZ', 'ZD', 'ZC', 'ZA', 'ZL', 'DC', 'DN'],
};
export const stat = (pairs: string[]): EdgeSpec[] => pairs.map((p) => ({ a: p[0], b: p[1], s: 0 }));

/** a finished party, drawn small or large at box top-left (bx, by); native ring spans x 233-887, y 156-796. */
export const Mini: React.FC<{ k: number; bx: number; by: number; s: number; opacity?: number }> = ({ k, bx, by, s, opacity = 1 }) => (
  <Ring people={people(7, { Z: { n: String(k) } })} edges={stat(PARTY[k])} scale={s} tx={bx - 233 * s} ty={by - 156 * s} opacity={opacity} />
);

// ---------------------------------------------------------------- panel pieces
export const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; weight?: number; color?: string; align?: 'left' | 'center'; start: number; end?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w = 820, size = 48, weight = 800, color = C.ink, align = 'left', start, end, style, children,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number; align?: 'left' | 'center' }> = ({ x, y, tex, size = 56, color = C.ink, start, end, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: align === 'center' ? 'translateX(-50%)' : undefined, opacity: ease(f, start, 14) * o }}>
      <div style={{ transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}><Tex tex={tex} size={size} color={color} /></div>
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, padding: '22px 30px', boxShadow: '0 8px 28px rgba(30,40,80,0.09)', border: color ? `5px solid ${color}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxSizing: 'border-box' }}>
      {children}
    </div>
  );
};

/** Round purple badge (a candidate count for Zoe), centred at (x, y). */
export const Badge: React.FC<{ x: number; y: number; v: string; r?: number; start?: number; end?: number; dim?: number; strike?: number; un?: number; color?: string; box?: number; boxColor?: string; tick?: number }> = ({ x, y, v, r = 46, start = 0, end, dim, strike, un, color = VIO, box, boxColor = GREEN, tick }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8)) * (dim === undefined ? 1 : 1 - 0.65 * ease(f, dim, 10));
  const sp = (strike === undefined ? 0 : ease(f, strike, 10)) * (un === undefined ? 1 : 1 - ease(f, un, 10));
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `scale(${0.6 + 0.4 * ease(f, start, 10)})` }}>
      {box !== undefined && f >= box && <div style={{ position: 'absolute', left: -14, top: -14, right: -14, bottom: -14, borderRadius: '50%', border: `7px solid ${boxColor}`, opacity: ease(f, box, 8) }} />}
      <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: color, color: '#fff', fontSize: r * 1.2, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
      {sp > 0 && <div style={{ position: 'absolute', left: -8, right: -8, top: r - 4, height: 8, background: RED, borderRadius: 4, transform: `rotate(-24deg) scaleX(${sp})` }} />}
      {tick !== undefined && f >= tick && <div style={{ position: 'absolute', right: -10, top: -14, width: 44, height: 44, borderRadius: '50%', background: GREEN, color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tick, 8) }}>✓</div>}
    </div>
  );
};

/** The five choices, neutral until told otherwise. `lit` = frames at which chip i flashes; `green` = chip C turns green; `strike[i]` = frame. */
export const Chips: React.FC<{ x: number; y: number; lit?: number[]; green?: number; strike?: Record<number, number> }> = ({ x, y, lit = [], green, strike = {} }) => {
  const f = useCurrentFrame();
  const vals = ['1', '2', '3', '4', '6'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const l = lit[i] !== undefined && f >= lit[i] && f < lit[i] + 24;
        const g = i === 2 && green !== undefined && f >= green;
        const st = strike[i] !== undefined && f >= strike[i];
        return (
          <div key={i} style={{ position: 'relative', background: g ? GREEN : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${l ? VIO : g ? GREEN : 'transparent'}`, opacity: st ? 0.5 : 1 }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
            {st && <div style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 7, marginTop: -3, background: RED, borderRadius: 4 }} />}
          </div>
        );
      })}
    </div>
  );
};

/** "3 values · C" chip with confetti and a chime that ends on `start`. */
export const AnsChip: React.FC<{ x: number; y: number; text: string; start: number; chime?: number }> = ({ x, y, text, start, chime }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={chime ?? start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={x} y={y} start={start} seed={7} />
      {s > 0 && <div style={{ position: 'absolute', left: x, top: y - 55, transform: `translateX(-50%) scale(${s})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '14px 52px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>{text}</div>}
    </>
  );
};

/** The three drawing slots (Zoe 1 / 3 / 5): a dashed box that gets a mini drawing and a tick when its party works. */
export const Slots: React.FC<{ done: Partial<Record<number, number>>; y?: number }> = ({ done, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 3, 5].map((k, i) => {
        const bx = 1090 + i * 260, d = done[k];
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: bx, top: y, width: 230, height: 220, borderRadius: 22, border: `5px dashed ${d !== undefined && f >= d ? GREEN : '#b8bdc9'}`, background: '#fff' }} />
            {d !== undefined && <Mini k={k} bx={bx + 17} by={y + 14} s={0.3} opacity={ease(f, d, 10)} />}
            <Tx x={bx + 115} y={y + 228} w={230} align="center" size={44} start={0} color={VIO}>Zoe {k}{d !== undefined && f >= d ? <span style={{ color: GREEN }}> ✓</span> : ''}</Tx>
          </div>
        );
      })}
    </>
  );
};
