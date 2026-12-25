import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Chip, AMB, GRN, NEVER, RED, SUC, VIO, win } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-digits-make-five-list';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const BLU = C.blue;
export { NEVER };

/** Colour by number of digits: 1 green, 2 violet, 3 amber, 4 blue. */
export const lenColor = (v: string) => [GRN, GRN, VIO, AMB, BLU][v.length] ?? C.ink;

/** A theatre seat: dashed empty box with the seat number small and grey under it. v = the card on it (from t), q = "?" (from qt). */
export const Seat: React.FC<{
  x: number; y: number; n: number | string; w?: number; h?: number; fs?: number;
  v?: string; t?: number; q?: boolean; qt?: number; qEnd?: number; ring?: string; ringT?: number; ringEnd?: number;
  drop?: number; dropT?: number; color?: string; o?: number; hideNum?: boolean;
}> = ({ x, y, n, w = 150, h = 105, fs = 56, v, t = -30, q, qt = -30, qEnd, ring, ringT = NEVER, ringEnd, drop = 0, dropT = 0, color, o = 1, hideNum }) => {
  const f = useCurrentFrame();
  const vo = v ? ease(f, t, 10) : 0;
  const qo = q ? (qEnd === undefined ? ease(f, qt, 10) : win(f, qt, qEnd)) * (1 - vo) : 0;
  const rp = ring ? (ringEnd === undefined ? ease(f, ringT, 8) : win(f, ringT, ringEnd)) : 0;
  const col = color ?? (v ? lenColor(v) : C.muted);
  const dy = -drop * (1 - ease(f, dropT, 14));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
      <div style={{ position: 'relative', width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `4px dashed ${rp > 0.5 ? ring : C.line}`, background: rp > 0.5 ? `${ring}18` : 'transparent', boxShadow: rp > 0.5 ? `0 0 ${26 * rp}px ${ring}77` : undefined }}>
        {qo > 0 && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs * 1.15, fontWeight: 900, color: VIO, opacity: qo }}>?</div>}
        {vo > 0 && (
          <div style={{ position: 'absolute', left: -4, top: -4 + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${col}`, background: '#fff', boxShadow: `0 6px 16px ${col}33`, opacity: vo, transform: `translateY(${(1 - vo) * -14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{v}</div>
        )}
      </div>
      {!hideNum && <div style={{ textAlign: 'center', marginTop: 8, fontSize: 48, fontWeight: 800, color: C.ink }}>{n}</div>}
    </div>
  );
};

/** A loose number card (no seat), coloured by length. */
export const Card: React.FC<{ x: number; y: number; v: string; start: number; end?: number; w?: number; h?: number; fs?: number; color?: string }> = ({ x, y, v, start, end, w = 150, h = 90, fs = 52, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  const col = color ?? lenColor(v);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${col}`, background: '#fff', color: col, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 4px 12px ${col}2a` }}>{v}</div>
  );
};

export const Dots: React.FC<{ x: number; y: number; start?: number; size?: number }> = ({ x, y, start = -30, size = 64 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: C.muted, opacity: ease(f, start, 10), letterSpacing: 4 }}>…</div>;
};

/** Highlight sweep on text from frame `on`. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hlSum?: number; hlOrder?: number; hl30?: number; o?: number }> = ({ x, y, w, size, hlSum = NEVER, hlOrder = NEVER, hl30 = NEVER, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    The list 5, 14, 23, 32, 41, 50, 104, 113, … contains, <Hl on={hlOrder}>in increasing order</Hl>, every positive whole number whose <Hl on={hlSum}>digits add up to 5</Hl>. What is the <Hl on={hl30}>30th number</Hl> in the list?
  </div>
);

export const CHOICES = [1022, 1121, 1130, 1202, 1310];
export type CMark = { c: 'red' | 'green' | 'pulse'; a: number; b?: number };
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; marks?: Record<number, CMark>; show?: (i: number) => number; gap?: number }> = ({ x, y, size = 52, marks = {}, show = () => -30, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 10);
        const m = marks[i];
        const p = m ? (m.b === undefined ? ease(f, m.a, 8) : win(f, m.a, m.b)) : 0;
        const on = p > 0.5;
        const bg = on ? (m!.c === 'green' ? C.green : m!.c === 'red' ? 'rgba(239,67,67,0.12)' : '#e9ecf7') : C.card;
        const col = on ? (m!.c === 'green' ? C.green : m!.c === 'red' ? C.red : VIO) : C.line;
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${1 + 0.06 * p})`, background: bg, color: on && m!.c === 'green' ? '#fff' : C.ink, border: `5px solid ${col}`, borderRadius: 20, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on && m!.c === 'green' ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Pill with the answer and the chime (Answer's circle is too small for four digits). */
export const AnsPill: React.FC<{ x: number; y: number; value: string; start: number; w?: number }> = ({ x, y, value, start, w = 420 }) => (
  <>
    <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    <Chip x={x} w={w} y={y} start={start} color={SUC} solid size={96}>{value}</Chip>
  </>
);
export { AMB, GRN, RED, SUC, VIO };
