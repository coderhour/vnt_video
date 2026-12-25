import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-double-and-triple-clues';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const VIO = C.violet, GRN = C.primary, RED = C.red, OK = C.green, ORG = C.amber;
const COL = [GRN, VIO, ORG];

/** Group of absolutely placed things visible from `from` until `to` (frames in the scene). */
export const Show: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

export const Lab: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 44, color = C.ink, w = 700, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.2, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

export const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string }> = ({ x, y, start, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};

/** A white tile with a number/expression; `mark` draws a red cross or a green tick from `markAt`. */
export const Tile: React.FC<{ x: number; y: number; w: number; h?: number; start: number; text: React.ReactNode; color?: string; size?: number; mark?: 'x' | 'ok'; markAt?: number; glowAt?: number; fill?: string }> = ({ x, y, w, h = 100, start, text, color = C.ink, size = 60, mark, markAt = NEVER, glowAt = NEVER, fill }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const m = mark ? ease(f, markAt, 10) : 0;
  const g = ease(f, glowAt, 14);
  const bc = m > 0 ? (mark === 'x' ? RED : OK) : g > 0 ? OK : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, background: fill ?? (g > 0 ? 'rgba(33,196,93,0.14)' : C.card), border: `6px solid ${bc}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: m > 0 && mark === 'x' ? RED : C.ink, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
      {text}
      {m > 0 && mark === 'x' && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6, opacity: m }}>
          <path d={`M ${w * 0.12} ${h * 0.18} L ${w * 0.88} ${h * 0.82} M ${w * 0.88} ${h * 0.18} L ${w * 0.12} ${h * 0.82}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
      {m > 0 && mark === 'ok' && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', right: -22, top: -26, opacity: m }}>
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

export const ClueCards: React.FC<{
  texts?: string[]; flips?: [number, number]; flipTexts?: [string, string]; pulse?: [number, number, number];
  marks?: [number, 'ok' | 'x', number][]; col?: boolean; show?: [number, number, number]; hide?: number;
}> = ({ texts = ['N ÷ 3 leaves 2', '2N ÷ 5 leaves 1', '3N ÷ 7 leaves 2'], flips = [NEVER, NEVER], flipTexts = ['N ÷ 5 leaves 3', 'N ÷ 7 leaves 3'], pulse = [NEVER, NEVER, NEVER], marks = [], col = false, show = [0, 0, 0], hide = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {texts.map((t, i) => {
        const o = ease(f, show[i], 12) * (1 - ease(f, hide, 10));
        if (o <= 0) return null;
        const fl = i > 0 && f >= flips[i - 1];
        const b = pulse[i] < NEVER ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 22))) : 0;
        const fb = i > 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flips[i - 1]) / 16))) : 0;
        const x = col ? 60 : 60 + i * 610, y = col ? 150 + i * 170 : 122, w = col ? 660 : 580, h = col ? 130 : 76;
        const mk = marks.find((m) => m[0] === i);
        const mo = mk ? ease(f, mk[2], 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `scale(${1 + 0.1 * Math.max(b, fb)})`, background: C.card, border: `6px solid ${fl ? OK : COL[i]}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: col ? 56 : 50, fontWeight: 900, color: fl ? OK : COL[i], whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.09)' }}>
            {fl ? flipTexts[i - 1] : t}
            {mk && mo > 0 && (
              <svg width={60} height={60} viewBox="0 0 54 54" style={{ position: 'absolute', right: -6, top: -22, opacity: mo }}>
                <circle cx={27} cy={27} r={27} fill={mk[1] === 'ok' ? OK : RED} />
                <path d={mk[1] === 'ok' ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

type Row = { label: string; vals: string[]; at: (i: number) => number; color?: string };
/** Rows of cells appearing one by one; `hl` outlines one column. */
export const Tbl: React.FC<{ x: number; y: number; rows: Row[]; cw?: number; rh?: number; lw?: number; size?: number; hl?: { col: number; at: number }; hide?: number }> = ({ x, y, rows, cw = 120, rh = 110, lw = 400, size = 60, hl, hide = NEVER }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, hide, 10);
  if (fade <= 0) return null;
  const h = hl ? ease(f, hl.at, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fade }}>
      {rows.map((r, ri) => {
        const lo = ease(f, r.at(0), 12);
        return (
          <div key={ri}>
            <div style={{ position: 'absolute', left: x, top: y + ri * rh, width: lw, height: rh - 14, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, color: r.color ?? C.muted, opacity: lo }}>{r.label}</div>
            {r.vals.map((v, i) => {
              const o = ease(f, r.at(i), 12);
              return (
                <div key={i} style={{ position: 'absolute', left: x + lw + i * cw, top: y + ri * rh, width: cw - 12, height: rh - 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: r.color ?? C.ink, background: C.card, border: `4px solid ${C.line}`, borderRadius: 18, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>{v}</div>
              );
            })}
          </div>
        );
      })}
      {hl && h > 0 && <div style={{ position: 'absolute', left: x + lw + hl.col * cw - 8, top: y - 10, width: cw + 4, height: rows.length * rh + 6, boxSizing: 'border-box', border: `8px solid ${VIO}`, borderRadius: 24, background: 'rgba(123,97,255,0.10)', opacity: h }} />}
    </div>
  );
};
