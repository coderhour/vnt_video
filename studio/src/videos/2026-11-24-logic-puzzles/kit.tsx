import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GRN, INF, Mk, RED, VIO } from './parts';

export const PCOL = ['#7b61ff', '#3b82f6', '#f59e0b', '#0cc281']; // one colour per person within an example
export const KC = '#21c45d'; // knight
export const LC = '#ef4343'; // liar
export const GREY = '#9aa1b2';
export const CASE = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6'];

export type Ty = 'K' | 'L' | '?';
export type TagFr = [number, Ty][];
const typeAt = (f: number, tags: TagFr): [Ty, number] => {
  let t: Ty = '?';
  let at = -INF;
  for (const [fr, ty] of tags) if (f >= fr && fr >= at) { t = ty; at = fr; }
  return [t, at];
};
export const tyCol = (t: Ty) => (t === 'K' ? KC : t === 'L' ? LC : GREY);

/** round K / L / ? badge */
export const TypeDot: React.FC<{ t: Ty; size?: number; s?: number; crossed?: boolean }> = ({ t, size = 72, s = 1, crossed }) => (
  <div style={{ position: 'relative', flex: 'none', width: size, height: size, borderRadius: '50%', background: tyCol(t), color: '#fff', fontSize: size * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>
    {t}
    {crossed && (
      <svg width={size} height={size} viewBox="0 0 72 72" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M6 66 L66 6" stroke="#333" strokeWidth={8} strokeLinecap="round" />
      </svg>
    )}
  </div>
);

/** Name chip: coloured initial + name + type badge (K green, L red, ? grey). */
export const Person: React.FC<{
  x: number; y: number; name: string; i: number; tags?: TagFr; start?: number; w?: number; size?: number;
  ring?: [number, number, string]; flash?: number[]; dim?: number; dashed?: boolean; noTag?: boolean;
}> = ({ x, y, name, i, tags = [], start, w = 330, size = 52, ring, flash = [], dim, dashed, noTag }) => {
  const f = useCurrentFrame();
  const [t, at] = typeAt(f, tags);
  const vis = start === undefined ? 1 : ease(f, start, 10);
  if (vis <= 0) return null;
  const rg = ring && f >= ring[0] && f < ring[1] ? ring[2] : undefined;
  const fl = flash.reduce((m, s) => Math.max(m, f >= s && f < s + 36 ? Math.abs(Math.sin(((f - s) / 36) * Math.PI * 3)) : 0), 0);
  const d = dim === undefined ? 0 : ease(f, dim, 10);
  const border = fl > 0.2 ? RED : rg ?? (dashed ? VIO : 'transparent');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 96, boxSizing: 'border-box', opacity: vis * (1 - 0.6 * d), transform: `translateY(${(1 - vis) * 16}px)`, background: fl > 0.2 ? '#fde8e8' : '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 999, display: 'flex', alignItems: 'center', gap: 14, padding: '0 10px', boxShadow: rg ? `0 0 28px ${rg}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ flex: 'none', width: 66, height: 66, borderRadius: '50%', background: PCOL[i % 4], display: 'flex' }}>
        {/* no initial: K / L would read as a type, A–E as a choice */}
        <svg width={66} height={66} viewBox="0 0 66 66"><circle cx={33} cy={24} r={11} fill="#fff" /><path d="M14 54 A19 16 0 0 1 52 54 Z" fill="#fff" /></svg>
      </div>
      <div style={{ flex: 1, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{name}</div>
      {!noTag && <TypeDot t={t} size={66} s={at > -INF ? Math.min(1.15, pop(f, at)) : 1} />}
    </div>
  );
};

export type BSt = [number, 'g' | 'r' | 'n'][];
/** Speech bubble (tail points up to its chip). Border turns green (true) / red (false) at the frames in `st`. */
export const Bubble: React.FC<{ x: number; y: number; w: number; text: string; start?: number; st?: BSt; size?: number; tail?: number; side?: boolean; flash?: number[]; dim?: number; ok?: number; pulse?: [number, number] }> = ({ x, y, w, text, start, st = [], size = 48, tail = 60, side, flash = [], dim, ok, pulse }) => {
  const f = useCurrentFrame();
  const vis = start === undefined ? 1 : ease(f, start, 10);
  if (vis <= 0) return null;
  let s: 'g' | 'r' | 'n' = 'n';
  let sa = -INF;
  for (const [fr, v] of st) if (f >= fr && fr >= sa) { s = v; sa = fr; }
  const fl = flash.reduce((m, q) => Math.max(m, f >= q && f < q + 36 ? Math.abs(Math.sin(((f - q) / 36) * Math.PI * 3)) : 0), 0);
  const d = dim === undefined ? 0 : ease(f, dim, 10);
  const col = s === 'g' ? GRN : s === 'r' ? RED : '#c4c9d6';
  const bg = s === 'g' ? '#e8f8ee' : s === 'r' || fl > 0.2 ? '#fde8e8' : '#fff';
  const pl = pulse && f >= pulse[0] && f < pulse[1] ? 1 + 0.05 * Math.sin(((f - pulse[0]) / 14) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: vis * (1 - 0.6 * d), transform: `translateY(${(1 - vis) * 14}px) scale(${pl})` }}>
      <div style={{ position: 'absolute', left: side ? -14 : tail, top: side ? 30 : -14, width: 28, height: 28, background: bg, borderLeft: `6px solid ${fl > 0.2 ? RED : col}`, [side ? 'borderBottom' : 'borderTop']: `6px solid ${fl > 0.2 ? RED : col}`, transform: 'rotate(45deg)' }} />
      <div style={{ position: 'relative', background: bg, border: `6px solid ${fl > 0.2 ? RED : col}`, borderRadius: 26, padding: '8px 22px', fontSize: size, fontWeight: 800, lineHeight: 1.18, color: C.ink, boxShadow: pulse && pl > 1 ? `0 0 26px ${VIO}` : '0 4px 14px rgba(30,40,80,0.08)' }}>
        {text}
        {ok !== undefined && f >= ok && <div style={{ position: 'absolute', right: 30, top: -32 }}><Mk x={0} y={0} ok start={ok} size={56} /></div>}
      </div>
    </div>
  );
};

/** CONTRADICTION stamp: slams in (big to normal), tilted. */
export const Stamp: React.FC<{ x: number; y: number; start: number; text?: string; size?: number; rot?: number; out?: number }> = ({ x, y, start, text = 'CONTRADICTION', size = 56, rot = -7, out }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 7);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, opacity: p * o, whiteSpace: 'nowrap', color: RED, border: `6px solid ${RED}`, borderRadius: 16, padding: '0 8px', fontSize: size, fontWeight: 900, background: 'rgba(255,255,255,0.92)', zIndex: 6 }}>{text}</div>
  );
};

/** Dashed "Assume: ..." card */
export const AssumeCard: React.FC<{ x: number; y: number; w: number; h?: number; start: number; text: string; dim?: number; ok?: number; children?: React.ReactNode }> = ({ x, y, w, h = 120, start, text, dim, ok, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const d = dim === undefined ? 0 : ease(f, dim, 14);
  const good = ok !== undefined && f >= ok;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: p * (1 - 0.65 * d), transform: `translateY(${(1 - p) * 20 + d * 26}px)`, background: '#fff', border: `7px ${good ? 'solid' : 'dashed'} ${good ? GRN : VIO}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: good ? GRN : VIO, whiteSpace: 'nowrap' }}>
      {text}
      {children}
    </div>
  );
};

/** Choice chip with an optional note after it (red = explained wrong, green = right). */
export const Chc: React.FC<{ x: number; y: number; letter: string; label: string; start: number; w?: number; size?: number; right?: number; red?: number; note?: string; noteAt?: number; h?: number }> = ({ x, y, letter, label, start, w, size = 52, right, red, note, noteAt, h = 76 }) => {
  const f = useCurrentFrame();
  const r = right === undefined ? 0 : ease(f, right, 8);
  const rd = red === undefined ? 0 : ease(f, red, 8);
  const bg = r > 0.5 ? GRN : rd > 0.5 ? '#fde8e8' : C.card;
  const fg = r > 0.5 ? '#fff' : rd > 0.5 ? RED : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, color: fg, border: `5px solid ${rd > 0.5 ? RED : 'transparent'}`, borderRadius: 18, padding: '0 20px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.05 * Math.min(1, r)})` }}>
        <span style={{ opacity: 0.6, fontSize: size * 0.82, marginRight: 12 }}>{letter}</span>
        {label}
      </div>
      {note !== undefined && noteAt !== undefined && f >= noteAt && (
        <div style={{ fontSize: 52, fontWeight: 900, color: r > 0.5 ? GRN : RED, opacity: ease(f, noteAt, 8), transform: `translateX(${(1 - ease(f, noteAt, 10)) * -14}px)` }}>{note}</div>
      )}
    </div>
  );
};

/** possibility table: rows = people, columns K / L; cells get ✓ / ✗ stamped */
export type Cell = { r: number; c: 0 | 1; ok: boolean; at: number };
export const KLTable: React.FC<{ x: number; y: number; names: string[]; cells: Cell[]; start: number; hi?: [number, number, number] }> = ({ x, y, names, cells, start, hi }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const CW = 110;
  const RH = 92;
  const NW = 210;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: NW + 2 * CW + 24, height: RH * (names.length + 1) + 16, background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.10)' }} />
      {([['K', KC], ['L', LC]] as const).map(([t, col], c) => (
        <div key={t} style={{ position: 'absolute', left: 12 + NW + c * CW, top: 8, width: CW, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TypeDot t={t} size={68} />
          <span style={{ display: 'none' }}>{col}</span>
        </div>
      ))}
      {names.map((n, r) => {
        const h = hi && hi[0] === r && f >= hi[1] && f < hi[2];
        return (
          <div key={n}>
            <div style={{ position: 'absolute', left: 12, top: 8 + (r + 1) * RH, width: NW + 2 * CW, height: RH - 8, borderRadius: 18, background: h ? 'rgba(123,97,255,0.16)' : 'transparent' }} />
            <div style={{ position: 'absolute', left: 28, top: 8 + (r + 1) * RH, height: RH - 8, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900 }}>{n}</div>
            {[0, 1].map((c) => (
              <div key={c} style={{ position: 'absolute', left: 12 + NW + c * CW + (CW - 62) / 2, top: 8 + (r + 1) * RH + (RH - 8 - 62) / 2, width: 62, height: 62, boxSizing: 'border-box', border: '4px dashed #d3d7e2', borderRadius: 14 }} />
            ))}
          </div>
        );
      })}
      {cells.map((k, i) => (
        <Mk key={i} x={12 + NW + k.c * CW + (CW - 62) / 2} y={8 + (k.r + 1) * RH + (RH - 8 - 62) / 2} ok={k.ok} start={k.at} size={62} />
      ))}
    </div>
  );
};

/** four numbered steps, the current one highlighted: `cur` = [frame, step index 0..3] changes */
export const StepDots: React.FC<{ x: number; y: number; cur: [number, number][]; start: number; horizontal?: boolean }> = ({ x, y, cur, start, horizontal = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  let c = -1;
  for (const [fr, k] of cur) if (f >= fr) c = k;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: horizontal ? 'row' : 'column', gap: 16, opacity: p }}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', background: k === c ? VIO : '#fff', color: k === c ? '#fff' : GREY, border: `5px solid ${k === c ? VIO : '#d3d7e2'}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k === c ? 1.12 : 1})` }}>{k + 1}</div>
      ))}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, h, start = 0, size = 48, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 36px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...(start > 0 ? fadeUp(f, start, 12) : {}) }}>{children}</div>
  );
};

/** The four-person board of Example 3 (+ intro): chips and their bubbles. `pitch`/`w` shrink it for the pause card. */
export const P3 = [
  { n: 'Ava', q: 'Bob and Cora are the same type.' },
  { n: 'Bob', q: 'Dan is a liar.' },
  { n: 'Cora', q: 'Ava is a knight.' },
  { n: 'Dan', q: 'Exactly one of us four is a knight.' },
];
