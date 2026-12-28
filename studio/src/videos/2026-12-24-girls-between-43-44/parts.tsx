import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-girls-between-43-44';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const VIO = C.violet;
export const GRN = C.primary; // girls (players in the variant)
export const GREY = '#c4c9d6'; // other students
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;

/** Scene-relative frame of a spoken phrase in line i (words.json; "forty-six" is one word, so "six" never matches it). */
export const cue = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};

// ---------- cards, tags ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, lineHeight: 1.3, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ kind: 'ok' | 'no' | 'but'; size?: number }> = ({ kind, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={kind === 'ok' ? OK : kind === 'no' ? RED : AMB} />
    {kind === 'ok' && <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'no' && <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    {kind === 'but' && <path d="M27 13 V31 M27 41 V41.1" stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
  </svg>
);

// ---------- people ----------
export const Person: React.FC<{ x: number; y: number; s?: number; color: string; o?: number; ball?: boolean }> = ({ x, y, s = 1, color, o = 1, ball }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-26} r={17} fill={color} />
    <path d="M-26 36 V14 Q-26 -4 -9 -4 H9 Q26 -4 26 14 V36 Z" fill={color} />
    {ball && (
      <g transform="translate(20 26)">
        <circle r={16} fill="#fff" stroke={C.ink} strokeWidth={3} />
        <path d="M0 -7 L6.7 -2.2 L4.1 5.7 L-4.1 5.7 L-6.7 -2.2 Z" fill={C.ink} />
        <path d="M0 -7 V-15 M6.7 -2.2 L14 -5 M4.1 5.7 L9 12 M-4.1 5.7 L-9 12 M-6.7 -2.2 L-14 -5" stroke={C.ink} strokeWidth={2.5} />
      </g>
    )}
  </g>
);

/** "Some class", never a count: 20 icons, 9 green, the right end fades out (verify.py: 20 is no choice and not nearest 16). */
const STRIP_GREEN = [0, 3, 4, 7, 8, 11, 13, 16, 18];
export const Strip: React.FC<{ x: number; y: number; s?: number; start: number; ball?: boolean }> = ({ x, y, s = 1, start, ball }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(20).map((i) => {
        const c = i % 10;
        const r = Math.floor(i / 10);
        const on = STRIP_GREEN.includes(i);
        return <Person key={i} x={x + (c * 118 + 40) * s} y={y + (r * 125 + 52) * s} s={s * 1.15 * pop(f, start + (c + r) * 2)} color={on ? GRN : GREY} ball={ball && on} o={c < 6 ? 1 : [0.8, 0.55, 0.3, 0.12][c - 6]} />;
      })}
    </Stage>
  );
};

export const QBadge: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 6));
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.72, fontWeight: 900, transform: `scale(${s})` }}>?</div>;
};

// ---------- number lines ----------
export type Dot = { v: number; c: string; at: number; label?: string; dx?: number };
export type Band = { lo: number; hi: number; at: number };
const DOT_R = 15;

/** Horizontal percent line lo..hi; the band has HOLLOW dots at both ends (strict window). */
export const HLine: React.FC<{ y: number; lo?: number; hi?: number; start: number; band: Band; dots?: Dot[] }> = ({ y, lo = 42, hi = 51, start, band, dots = [] }) => {
  const f = useCurrentFrame();
  const X = hx(lo, hi);
  const p = ease(f, start, 24);
  const bp = ease(f, band.at, 22);
  const mid = (band.lo + band.hi) / 2;
  const half = ((band.hi - band.lo) / 2) * bp;
  return (
    <>
      <Stage>
        {bp > 0 && <rect x={X(mid - half)} y={y - 45} width={X(mid + half) - X(mid - half)} height={72} rx={10} fill={C.violetSoft} stroke={VIO} strokeWidth={3} />}
        <line x1={X(lo)} y1={y} x2={X(lo) + (X(hi) - X(lo)) * p} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {range(hi - lo + 1).map((i) => (
          <line key={i} x1={X(lo + i)} y1={y - 16} x2={X(lo + i)} y2={y + 16} stroke={C.ink} strokeWidth={4} opacity={p} />
        ))}
        {[band.lo, band.hi].map((v) => (
          <circle key={v} cx={X(v)} cy={y} r={DOT_R * pop(f, band.at + 12)} fill={C.card} stroke={VIO} strokeWidth={6} opacity={ease(f, band.at + 12, 4)} />
        ))}
        {dots.map((d, i) => (
          <circle key={i} cx={X(d.v)} cy={y} r={DOT_R * pop(f, d.at)} fill={d.c} stroke="#fff" strokeWidth={3} opacity={ease(f, d.at, 4)} />
        ))}
      </Stage>
      {range(hi - lo + 1).map((i) => (
        <div key={i} style={{ position: 'absolute', left: X(lo + i), top: y + 26, transform: 'translateX(-50%)', opacity: p, whiteSpace: 'nowrap' }}>
          <Tex tex={`${lo + i}\\%`} size={48} color={lo + i === band.lo || lo + i === band.hi ? VIO : C.ink} />
        </div>
      ))}
      {dots.filter((d) => d.label).map((d, i) => (
        <TexAt key={i} x={X(d.v) + (d.dx ?? 0)} y={y - 118} tex={d.label!} start={d.at + 4} center size={48} color={d.c} />
      ))}
    </>
  );
};
/** x of a percent on HLine. */
export const hx = (lo = 42, hi = 51) => (v: number) => 210 + ((v - lo) / (hi - lo)) * 1500;

export const VX = 1560;
const VT = 165;
const VB = 810;
/** y of a percent on VLine. */
export const vy = (lo: number, hi: number) => (v: number) => VB - ((v - lo) / (hi - lo)) * (VB - VT);
/** Vertical percent line at x = VX, bottom = lo. */
export const VLine: React.FC<{ lo: number; hi: number; start: number; band: Band; dots: Dot[] }> = ({ lo, hi, start, band, dots }) => {
  const f = useCurrentFrame();
  const Y = vy(lo, hi);
  const p = ease(f, start, 24);
  const bp = ease(f, band.at, 22);
  return (
    <>
      <Stage>
        <rect x={VX - 34} y={Y(band.hi)} width={68} height={Y(band.lo) - Y(band.hi)} rx={10} fill={C.violetSoft} stroke={VIO} strokeWidth={3} opacity={bp} />
        <line x1={VX} y1={VB} x2={VX} y2={VB - (VB - VT) * p} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {range(hi - lo + 1).map((i) => (
          <line key={i} x1={VX - 16} y1={Y(lo + i)} x2={VX + 16} y2={Y(lo + i)} stroke={C.ink} strokeWidth={4} opacity={p} />
        ))}
        {[band.lo, band.hi].map((v) => (
          <circle key={v} cx={VX} cy={Y(v)} r={13} fill={C.card} stroke={VIO} strokeWidth={6} opacity={bp} />
        ))}
        {dots.map((d, i) => (
          <circle key={i} cx={VX} cy={Y(d.v)} r={DOT_R * pop(f, d.at)} fill={d.c} stroke="#fff" strokeWidth={3} opacity={ease(f, d.at, 4)} />
        ))}
      </Stage>
      {range(hi - lo + 1).map((i) => (
        <div key={i} style={{ position: 'absolute', left: VX - 44, top: Y(lo + i), transform: 'translate(-100%, -50%)', opacity: p, whiteSpace: 'nowrap' }}>
          <Tex tex={`${lo + i}\\%`} size={48} color={lo + i === band.lo || lo + i === band.hi ? VIO : C.ink} />
        </div>
      ))}
      {dots.filter((d) => d.label).map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: VX + 44, top: Y(d.v), transform: 'translateY(-50%)', opacity: ease(f, d.at + 4, 12), whiteSpace: 'nowrap' }}>
          <Tex tex={d.label!} size={48} color={d.c} />
        </div>
      ))}
    </>
  );
};

// ---------- table ----------
export type TRow = { cells: string[]; at: number[]; res: number; ok: boolean; h: number; flash?: [number, number] };
export const Table: React.FC<{ x: number; y: number; heads: string[]; widths: number[]; start: number; rows: TRow[]; o?: number }> = ({ x, y, heads, widths, start, rows, o = 1 }) => {
  const f = useCurrentFrame();
  const total = widths.reduce((a, b) => a + b, 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: total + 76, opacity: o }}>
      <div style={{ display: 'flex', opacity: ease(f, start, 14), borderBottom: `4px solid ${C.line}`, height: 66 }}>
        {heads.map((h, i) => (
          <div key={i} style={{ width: widths[i], fontSize: 48, lineHeight: '62px', fontWeight: 800, color: i === 0 ? GRN : C.muted, textAlign: 'center', whiteSpace: 'nowrap' }}>{h}</div>
        ))}
      </div>
      {rows.map((r, ri) => {
        const flash = r.flash ? ease(f, r.flash[0], 8) * (1 - ease(f, r.flash[1], 14)) : 0;
        const bg = flash > 0 ? `rgba(239,67,67,${0.2 * flash})` : r.ok ? `rgba(33,196,93,${0.14 * ease(f, r.res, 10)})` : undefined;
        return (
          <div key={ri} style={{ display: 'flex', alignItems: 'center', height: r.h, borderRadius: 14, background: bg }}>
            {r.cells.map((c, ci) => (
              <div key={ci} style={{ width: widths[ci], textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, r.at[ci], 10) }}>
                <Tex tex={c} size={42} color={ci === 0 ? GRN : ci === r.cells.length - 1 ? (r.ok ? OK : RED) : C.ink} />
              </div>
            ))}
            <div style={{ height: 54, marginLeft: 14, opacity: ease(f, r.res, 10) }}>
              <MarkIcon kind={r.ok ? 'ok' : 'no'} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const CHOICES = [7, 16, 23, 25, 100];
/** `said` = frame each choice is read out (violet ring while it is the last one read); `lit` = the answer, green from `litAt`. */
export const ChoiceRow: React.FC<{ x: number; y: number; start: number; said?: number[]; lit?: number; litAt?: number }> = ({ x, y, start, said, lit, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((v, i) => {
        const on = lit === i && f >= litAt;
        const ring = said && f >= said[i] && f < (said[i + 1] ?? said[i] + 30);
        return (
          <div key={i} style={{ background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: ring ? `0 0 0 6px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: on ? 'scale(1.08)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
