import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-front-back-same-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // front pair
const VIO = C.violet; // back pair
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const GSOFT = 'rgba(12, 194, 129, 0.13)';
const VSOFT = 'rgba(123, 97, 255, 0.14)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame where the nth spoken occurrence of a word starts in line i (word timing from words.json). */
const wd = (s: Scene, i: number, tok: string, nth = 0) => {
  let seen = 0;
  for (const [w, t] of WS(s, i)) if (w === tok && seen++ === nth) return s.lines[i].from + t;
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of the next `n` spoken words after the first occurrence of `after`. */
const seqAfter = (s: Scene, i: number, after: string, n: number) => {
  const ws = WS(s, i);
  const k = ws.findIndex(([w]) => w === after);
  if (k < 0) throw new Error(`"${after}" not in line ${i} of ${s.id}`);
  return ws.slice(k + 1, k + 1 + n).map(([, t]) => s.lines[i].from + t);
};
/** Answer chimes go near the end of the line, never over the spoken number. */
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const c01 = (v: number) => Math.min(1, Math.max(0, v));

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. Layout is reserved, so nothing jumps. */
const RowR: React.FC<{ x: number; y: number; items: Part[]; size?: number; center?: boolean; gap?: number; end?: number; color?: string; lastColor?: string }> = ({
  x, y, items, size = 60, center = false, gap = 22, end = INF, color = C.ink, lastColor,
}) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: i === items.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === items.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A two-digit pair card ("13"). */
const PCard: React.FC<{ x: number; y: number; text: string; start: number; end?: number; color: string; w?: number; h?: number; ghost?: boolean; strikeAt?: number; hot?: boolean }> = ({
  x, y, text, start, end = INF, color, w = 190, h = 84, ghost = false, strikeAt = INF, hot = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (ghost ? 0.7 : 1),
      background: hot ? 'rgba(245,159,10,0.16)' : '#fff', border: `6px solid ${hot ? AMB : ghost ? '#c9cedb' : color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: ghost ? MET : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {text}
      {f >= strikeAt && (
        <>
          <div style={{ position: 'absolute', left: -8, top: h / 2 - 5, width: (w + 16) * ease(f, strikeAt, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />
        </>
      )}
    </div>
  );
};

/** Count badge (round). */
const Num: React.FC<{ x: number; y: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ x, y, start, color, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

// ---------- the split ticket ----------
const TW = 130, TH = 150, TG = 10, CP = 16;
type Chips = [string, number][];
const Ticket: React.FC<{
  cx: number; y: number; s?: number; digits: string[]; show?: number[]; swap?: { at: number; digits: string[] };
  fchips?: Chips; bchips?: Chips; eq?: number; labels?: boolean; title?: string; red?: boolean; start?: number; end?: number;
  check?: number; xmark?: number; hot?: [number, number][]; still?: boolean;
}> = ({ cx, y, s = 1, digits, show, swap, fchips = [], bchips = [], eq, labels = false, title, red = false, start = 0, end = INF, check, xmark, hot = [], still = false }) => {
  const f0 = useCurrentFrame();
  const f = still ? 1e6 : f0;
  if (f < start || f >= end) return null;
  const cardW = (2 * TW + TG + 2 * CP) * s, cardH = (TH + 2 * CP) * s, gap = 120 * s;
  const total = 2 * cardW + gap;
  const x0 = cx - total / 2;
  const lab = Math.max(48, 44 * s), chipSz = Math.max(48, 50 * s);
  const col = (side: number) => (red ? RED : side === 0 ? GRN : VIO);
  const fade = still ? 1 : ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const pick = (a: Chips) => a.reduce<[string, number] | null>((r, c) => (f >= c[1] ? c : r), null);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
      {title && <div style={{ position: 'absolute', left: cx, top: y - lab * 1.6, transform: 'translateX(-50%)', fontSize: lab, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{title}</div>}
      {[0, 1].map((side) => {
        const left = x0 + side * (cardW + gap);
        const chip = pick(side ? bchips : fchips);
        return (
          <div key={side}>
            <div style={{ position: 'absolute', left, top: y, width: cardW, height: cardH, boxSizing: 'border-box', borderRadius: 26 * s, background: side ? VSOFT : GSOFT, border: `${Math.max(4, 5 * s)}px solid ${col(side)}` }} />
            {labels && <div style={{ position: 'absolute', left, top: y - lab * 1.3, width: cardW, textAlign: 'center', fontSize: lab, fontWeight: 900, color: col(side) }}>{side ? 'back' : 'front'}</div>}
            {[0, 1].map((j) => {
              const i = side * 2 + j;
              const sa = swap ? swap.at + 4 * i : INF;
              const fl = c01((f - sa) / 16);
              const sx = swap ? Math.abs(Math.cos(Math.PI * fl)) : 1;
              const d = swap && fl >= 0.5 ? swap.digits[i] : digits[i];
              const vis = (show ? f >= show[i] : true) || (swap !== undefined && f >= sa);
              const h = hot.find(([k, t]) => k === i && f >= t);
              const popv = show && !swap && digits[i] !== '' ? Math.min(1.08, pop(f, show[i])) : 1;
              return (
                <div key={j} style={{ position: 'absolute', left: left + (CP + j * (TW + TG)) * s, top: y + CP * s, width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 20 * s, background: '#fff', border: `${Math.max(4, 5 * s)}px solid ${h ? AMB : col(side)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 * s, fontWeight: 900, color: C.ink, transform: `scaleX(${sx}) scale(${popv})` }}>
                  {vis ? d : ''}
                  {xmark !== undefined && i === 0 && f >= xmark && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150 * s, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.1, pop(f, xmark))})` }}>✗</div>
                  )}
                </div>
              );
            })}
            {chip && (
              <div style={{ position: 'absolute', left: left + cardW / 2, top: y + cardH + 16, transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, chip[1]))})`, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${col(side)}`, borderRadius: 999, padding: '2px 22px', fontSize: chipSz, fontWeight: 900, color: C.ink, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{chip[0]}</div>
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: cx - 2, top: y - 10, height: cardH + 20, borderLeft: `${Math.max(3, 4 * s)}px dashed ${MET}` }} />
      {eq !== undefined && f >= eq && (
        <div style={{ position: 'absolute', left: cx, top: y + cardH / 2, transform: `translate(-50%, -50%) scale(${Math.min(1.15, pop(f, eq))})`, background: C.bg, padding: '0 6px', fontSize: Math.max(64, 100 * s), fontWeight: 900, color: OK, lineHeight: 1 }}>=</div>
      )}
      {check !== undefined && f >= check && (
        <div style={{ position: 'absolute', left: x0 + total - 40 * Math.max(s, 0.8), top: y - 40 * Math.max(s, 0.8), width: 84 * Math.max(s, 0.8), height: 84 * Math.max(s, 0.8), borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 * Math.max(s, 0.8), fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, check))})` }}>✓</div>
      )}
    </div>
  );
};

// ---------- question card and the five choices ----------
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}33, ${color}33)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700, color: p > 0.5 ? color : C.ink }}>{children}</span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 6) }}>
      How many four-digit numbers have <Hl on={m1} color={GRN}>first two digits</Hl> that add up to the same number as the <Hl on={m2} color={VIO}>last two digits</Hl>, like <Hl on={m3} color={AMB}>2745</Hl>?
    </div>
  );
};
const CHOICES = ['285', '330', '570', '600', '615'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 6) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * c01((f - pulses[i]) / 26));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- bars (hills) ----------
const Bars: React.FC<{ x0: number; colW: number; barW: number; base: number; unit: number; counts: number[]; at: number[]; colors: string[]; labels: [string, number][][]; end?: number; lab?: number }> = ({
  x0, colW, barW, base, unit, counts, at: ats, colors, labels, end = INF, lab = 56,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {counts.map((n, k) => {
        if (f < ats[k]) return null;
        const h = n * unit * ease(f, ats[k], 10);
        const l = labels[k].reduce<[string, number] | null>((r, c) => (f >= c[1] ? c : r), null);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x0 + k * colW, top: base - h, width: barW, height: h, borderRadius: '10px 10px 0 0', background: colors[k] }} />
            {l && (
              <div style={{ position: 'absolute', left: x0 + k * colW + barW / 2, top: base - n * unit - lab * 1.45, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, l[1]))})`, whiteSpace: 'nowrap', fontWeight: 900, color: C.ink }}>
                <Tex tex={l[0]} size={lab} />
              </div>
            )}
          </div>
        );
      })}
      {f >= Math.min(...ats) && <div style={{ position: 'absolute', left: x0 - 20, top: base, width: counts.length * colW + 20, height: 6, background: MET, borderRadius: 3 }} />}
    </div>
  );
};

// ---------- sum-by-sum table (one half) ----------
type Row = { t: number; tAt: number; a: number; b: number; cAt: number; p: number; pAt: number; pc?: string };
const RH = 58, TY = 190;
const CX = [0, 190, 510];
const Half: React.FC<{ x: number; rows: Row[]; headAt: number; total?: [number, number, number, string]; end?: number }> = ({ x, rows, headAt, total, end = INF }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  const bottom = TY + rows.length * RH;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ opacity: ease(f, headAt, 10) }}>
        {[['target', 0, 190], ['front × back', 190, 320], ['numbers', 510, 220]].map(([t, o, w]) => (
          <div key={t as string} style={{ position: 'absolute', left: x + (o as number), top: 132, width: w as number, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
        <div style={{ position: 'absolute', left: x, top: TY - 6, width: 730, height: 4, background: C.line }} />
      </div>
      {rows.map((r, i) => (
        <div key={i}>
          {f >= r.tAt && <div style={{ position: 'absolute', left: x + CX[0], top: TY + i * RH, width: 190, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: `${RH}px`, opacity: ease(f, r.tAt, 8) }}>{r.t}</div>}
          {f >= r.cAt && (
            <div style={{ position: 'absolute', left: x + CX[1], top: TY + i * RH, width: 320, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: `${RH}px`, whiteSpace: 'nowrap', opacity: ease(f, r.cAt, 8), transform: `translateY(${(1 - ease(f, r.cAt, 8)) * 8}px)` }}>
              <span style={{ color: GRN }}>{r.a}</span> × <span style={{ color: VIO }}>{r.b}</span>
            </div>
          )}
          {f >= r.pAt && <div style={{ position: 'absolute', left: x + CX[2], top: TY + i * RH, width: 220, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: `${RH}px`, color: r.pc ?? C.ink, opacity: ease(f, r.pAt, 8), transform: `translateY(${(1 - ease(f, r.pAt, 8)) * 8}px)` }}>{r.p}</div>}
        </div>
      ))}
      {total && f >= total[0] && (
        <>
          <div style={{ position: 'absolute', left: x + CX[2] + 10, top: bottom + 8, width: 200 * ease(f, total[0], 12), height: 16, boxSizing: 'border-box', borderLeft: `5px solid ${MET}`, borderRight: `5px solid ${MET}`, borderBottom: `5px solid ${MET}`, borderRadius: '0 0 10px 10px' }} />
          {f >= total[1] && (
            <div style={{ position: 'absolute', left: x + CX[2], top: bottom + 30, width: 220, textAlign: 'center', fontSize: 68, fontWeight: 900, color: total[3], transform: `scale(${Math.min(1.1, pop(f, total[1]))})` }}>{total[2]}</div>
          )}
        </>
      )}
    </div>
  );
};
const LP = [2, 6, 12, 20, 30, 42, 56, 72, 90];
const RP = [81, 64, 49, 36, 25, 16, 9, 4, 1];
const leftRowsStatic = (): Row[] => range(9).map((i) => ({ t: i + 1, tAt: 0, a: i + 1, b: i + 2, cAt: 0, p: LP[i], pAt: 0 }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (t: string, n = 0) => wd(scene, 0, t, n);
  const swapAt = w('backwards');
  return (
    <>
      <Ticket cx={960} y={340} s={1.35} title="Wilma's ticket" digits={['2', '7', '4', '5']} show={[w('two'), w('seven'), w('four'), w('five')]}
        swap={{ at: swapAt, digits: ['5', '4', '7', '2'] }}
        fchips={[['2 + 7', w('seven') + 6], ['5 + 4', swapAt + 14]]} bchips={[['4 + 5', w('five') + 6], ['7 + 2', swapAt + 18]]} eq={w('five') + 16} start={-10} />
      <Chip x={960} y={725} center start={w('still')} color={OK} size={60}>Still works!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L4 = at(scene, 3);
  const pulses = [L4, L4 + 80, L4 + 131, L4 + 173, L4 + 206];
  return (
    <>
      <QCard w={1800} sz={50} y={140} m1={w(1, 'first')} m2={w(1, 'last')} m3={w(2, 'twenty-seven')} />
      <ChoiceRow x={60} y={360} size={54} pulses={pulses} />
      <Ticket cx={960} y={540} s={0.8} digits={['2', '7', '4', '5']} show={[w(2, 'twenty-seven'), w(2, 'twenty-seven') + 8, w(2, 'forty-five'), w(2, 'forty-five') + 8]}
        fchips={[['2 + 7 = 9', w(2, 'nine')]]} bchips={[['4 + 5 = 9', w(2, 'nine', 1)]]} eq={w(2, 'nine', 1) + 8} start={w(2, 'twenty-seven') - 6} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const pillF = <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '2px 26px' }}>front sum</span>;
  const pillB = <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px' }}>back sum</span>;
  const tile0 = (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 84, height: 96, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderRadius: 16, background: '#fff', fontSize: 64, fontWeight: 900, verticalAlign: 'middle' }}>
      0
      <span style={{ position: 'absolute', right: -34, top: -40, fontSize: 64, color: RED }}>✗</span>
    </span>
  );
  return (
    <>
      <RowR x={100} y={160} size={58} items={[[pillF, w(0, 'front')], ['=', w(0, 'same')], [pillB, w(0, 'back')]]} />
      <RowR x={100} y={300} size={58} items={[[<span key="t">front pair can't start with</span>, w(1, 'front')], [tile0, w(1, 'zero')]]}
        color={C.ink} />
      <RowR x={100} y={470} size={58} items={[[<span key="b">back pair <b style={{ color: OK }}>can</b> start with 0</span>, w(2, 'back')]]} />
      <Ticket cx={1380} y={520} s={0.85} labels digits={['3', '2', '0', '5']} show={[w(2, 'thirty-two'), w(2, 'thirty-two') + 8, w(2, 'oh'), w(2, 'oh') + 8]}
        fchips={[['3 + 2 = 5', w(2, 'five', 1)]]} bchips={[['0 + 5 = 5', w(2, 'five', 2)]]} eq={w(2, 'five', 2) + 6} check={w(2, 'five', 2) + 12} start={at(scene, 2) + 4} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-idea ----------
const Idea: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const X0 = 200, X1 = 1720;
  const px = (v: number) => X0 + ((v - 1) / 17) * (X1 - X0);
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const lineP = ease(f, L2 + 11, 24);
  const pill = (t: string, c: string, soft = false) => <span style={{ background: soft ? '#fff' : c, color: soft ? c : '#fff', border: `4px solid ${c}`, borderRadius: 999, padding: '2px 28px' }}>{t}</span>;
  return (
    <>
      <RowR x={960} y={300} center size={64} gap={26} items={[[pill('front sum', GRN), w(0, 'shared')], ['→', w(0, 'target')], [pill('target', AMB), w(0, 'target')], ['←', w(0, 'target')], [pill('back sum', VIO), w(0, 'sum')]]} end={L2 - 6} />
      {/* L2: number line of targets */}
      <Win from={L2 - 2}>
        <div style={{ position: 'absolute', left: X0, top: 546, width: (X1 - X0) * lineP, height: 8, borderRadius: 4, background: MET }} />
        {range(18).map((k) => (
          <div key={k} style={{ position: 'absolute', left: px(k + 1) - 2, top: 536, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(k + 1) - X0 <= (X1 - X0) * lineP + 2 ? 1 : 0 }} />
        ))}
        <Label x={960} y={640} start={w(1, 'target')} size={48} color={C.muted}>target (the shared sum)</Label>
        {[[1, w(1, 'one'), GRN], [18, w(1, 'eighteen'), VIO]].map(([v, s, c]) => (
          <div key={v as number}>
            <div style={{ position: 'absolute', left: px(v as number) - 20, top: 530, width: 40, height: 40, borderRadius: '50%', background: c as string, transform: `scale(${Math.min(1.1, pop(f, s as number))})`, opacity: f >= (s as number) ? 1 : 0 }} />
            <div style={{ position: 'absolute', left: px(v as number) - 60, top: 576, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: c as string, opacity: ease(f, s as number, 8) }}>{v}</div>
          </div>
        ))}
        <Ticket cx={380} y={300} s={0.7} digits={['1', '0', '0', '1']} show={[w(1, 'ten'), w(1, 'ten') + 6, w(1, 'oh'), w(1, 'one', 1)]} eq={w(1, 'one', 1) + 8} start={w(1, 'ten') - 4} />
        <Chip x={1620} y={400} center start={w(1, 'nine')} color={VIO} soft size={56}>9 + 9</Chip>
      </Win>
      <RowR x={960} y={720} center size={56} gap={22} items={[[<span key="n">numbers for a target</span>, w(2, 'target')], ['=', w(2, 'count')], [<span key="f" style={{ color: GRN }}>front pairs</span>, w(2, 'front')], ['×', w(2, 'multiply')], [<span key="b" style={{ color: VIO }}>back pairs</span>, w(2, 'back')]]} />
    </>
  );
};

// ---------- sol1-four ----------
const FC = 420, BC = 1500;
const SY = (k: number) => 250 + k * 92;
const Four: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const front = [['13', w(0, 'three')], ['22', w(0, 'two', 1)], ['31', w(0, 'one', 1)], ['40', w(0, 'zero')]] as [string, number][];
  const b0 = w(1, 'also');
  return (
    <>
      <Chip x={FC} y={150} center start={w(0, 'front')} color={GRN} size={56}>front</Chip>
      <Chip x={BC} y={150} center start={w(1, 'back')} color={VIO} size={56}>back</Chip>
      {front.map(([t, s], k) => <PCard key={t} x={FC - 95} y={SY(k)} text={t} start={s} color={GRN} />)}
      {front.map(([t], k) => <PCard key={`b${t}`} x={BC - 95} y={SY(k)} text={t} start={b0 + k * 4} color={VIO} />)}
      <PCard x={FC - 95} y={SY(4)} text="04" start={w(1, 'zero')} color={GRN} ghost strikeAt={w(1, 'zero') + 8} />
      <PCard x={BC - 95} y={SY(4)} text="04" start={w(1, 'zero')} color={VIO} hot />
      <Num x={FC} y={770} start={w(0, 'four', 2)} color={GRN}>4</Num>
      <Num x={BC} y={770} start={w(1, 'five')} color={VIO}>5</Num>
      <RowR x={960} y={470} center size={80} items={[[T`4 \times 5 =`, w(1, 'four', 1)], [T`20`, w(1, 'twenty')]]} lastColor={OK} />
      <RowR x={960} y={250} center size={56} items={[[<span key="t">targets 1 to</span>, w(2, 'one')], ['9', w(2, 'nine')]]} gap={14} />
      <RowR x={960} y={340} center size={64} items={[[<span key="r"><span style={{ color: VIO }}>back</span> = <span style={{ color: GRN }}>front</span> + 1</span>, w(2, 'one', 1)]]} />
    </>
  );
};

// ---------- sol1-small ----------
const Small: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const t0 = w(0, 'one'), t1 = w(0, 'nine');
  const cAt = [w(0, 'one', 1), w(0, 'two', 1), 147, 151, 155, 159, 163, 167, w(0, 'nine', 1)];
  const pT = ['two', 'six', 'twelve', 'twenty', 'thirty', 'forty-two', 'fifty-six', 'seventy-two', 'ninety'].map((t) => w(1, t));
  const rows: Row[] = range(9).map((i) => ({ t: i + 1, tAt: t0 + Math.round((i * (t1 - t0)) / 8), a: i + 1, b: i + 2, cAt: cAt[i], p: LP[i], pAt: pT[i] }));
  return <Half x={60} rows={rows} headAt={w(0, 'targets')} total={[w(2, 'together'), w(2, 'three'), '330', OK]} />;
};

// ---------- sol1-fifteen ----------
const Fifteen: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L3 = at(scene, 2);
  const demoEnd = L3 + 28;
  const rows: Row[] = range(9).map((i) => {
    const v = 9 - i;
    const cAt = i === 0 ? w(2, 'nine') : i === 1 ? w(2, 'eight') : i === 2 ? w(2, 'seven') : i === 8 ? w(2, 'one', 0) : L3 + 196 + (i - 3) * 5;
    return { t: 10 + i, tAt: demoEnd + i * 3, a: v, b: v, cAt, p: v * v, pAt: INF };
  });
  const run = [['69', w(0, 'nine')], ['78', w(0, 'up')], ['87', w(0, 'to', 1)], ['96', w(0, 'six', 1)]] as [string, number][];
  const RX = 1000;
  return (
    <>
      <Half x={60} rows={leftRowsStatic()} headAt={0} total={[0, 0, '330', OK]} />
      <Win from={0} to={demoEnd}>
        <Chip x={RX} y={150} start={w(0, 'eighteen')} end={w(0, 'fifteen')} color={AMB} soft size={52}>targets 10 to 18</Chip>
        <Chip x={RX} y={150} start={w(0, 'fifteen')} color={AMB} size={52}>target 15</Chip>
        {run.map(([t, s], k) => <PCard key={t} x={RX + k * 212} y={270} text={t} start={s} color={AMB} />)}
        <Label x={RX + 3 * 106 + 95} y={365} start={w(1, 'pairs')} size={52}>4 pairs</Label>
        <Label x={835} y={462} center={false} start={w(1, 'front')} size={48} color={GRN}>front</Label>
        <Label x={835} y={562} center={false} start={w(1, 'back')} size={48} color={VIO}>back</Label>
        {run.map(([t], k) => <PCard key={`f${t}`} x={RX + k * 212} y={450} text={t} start={w(1, 'front') + k * 3} color={GRN} />)}
        {run.map(([t], k) => <PCard key={`b${t}`} x={RX + k * 212} y={550} text={t} start={w(1, 'back') + k * 3} color={VIO} />)}
        <RowR x={RX} y={668} size={76} items={[[T`4 \times 4 =`, w(1, 'four', 1)], [T`16`, w(1, 'sixteen')]]} lastColor={OK} />
      </Win>
      <Half x={1010} rows={rows} headAt={demoEnd} />
    </>
  );
};

// ---------- sol1-big ----------
const Big: SceneComponent = ({ scene }) => {
  const w = (t: string, n = 0) => wd(scene, 0, t, n);
  const spoken = [w('eighty-one'), w('sixty-four'), w('forty-nine')];
  const pAt = range(9).map((i) => (i < 3 ? spoken[i] : i === 8 ? w('one') : w('down') + (i - 3) * 3));
  const rows: Row[] = range(9).map((i) => {
    const v = 9 - i;
    const said = i < 3 || i === 8;
    return { t: 10 + i, tAt: 0, a: v, b: v, cAt: 0, p: RP[i], pAt: pAt[i], pc: said ? C.ink : MET };
  });
  return (
    <>
      <Half x={60} rows={leftRowsStatic()} headAt={0} total={[0, 0, '330', OK]} />
      <Half x={1010} rows={rows} headAt={0} total={[w('those'), w('two'), '285', OK]} />
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = endOf(scene, 1);
  const sp = (s: number): React.CSSProperties => ({ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` });
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 270, display: 'flex', gap: 34, fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', alignItems: 'center' }}>
        <span style={sp(0)}>330</span>
        <span style={sp(wd(scene, 0, 'plus'))}>+</span>
        <span style={sp(wd(scene, 0, 'two'))}>285</span>
        <span style={sp(wd(scene, 0, 'makes'))}>=</span>
        <span style={{ ...sp(wd(scene, 0, 'makes')), color: f >= L2 ? OK : C.ink }}>{f >= L2 ? '615' : '?'}</span>
      </div>
      <ChoiceRow x={140} y={560} size={56} greenAt={end} />
      <Confetti x={1560} y={400} start={end} seed={5} />
      <Badge x={1560} y={400} value="615" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2-zero ----------
const HX = 200, HC = 84, HB = 690, HU = 36;
const HILL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const HCOL = HILL.map((_, k) => (k < 9 ? GRN : k === 9 ? AMB : VIO));
const Zero: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const bAt = range(19).map((k) => (k === 0 ? w(2, 'zero') : k === 9 ? w(2, 'nine') : k === 18 ? w(2, 'eighteen') : k < 9 ? w(2, 'pair') + ((k - 1) * (w(2, 'target', 1) - w(2, 'pair') - 4)) / 8 : w(2, 'ten') + ((k - 10) * (w(2, 'eighteen') - w(2, 'ten') - 6)) / 7));
  const sqAt = range(19).map((k) => {
    if (k === 0) return w(3, 'one');
    if (k === 1) return w(3, 'two');
    if (k <= 8) return w(3, 'up') - 4 + (k - 2) * 2;
    if (k === 9) return w(3, 'ten');
    if (k === 10) return w(3, 'nine');
    if (k === 18) return w(3, 'one', 1);
    return w(3, 'back') + (k - 11) * 4;
  });
  const sq = (k: number) => (k <= 9 ? (k + 1) : 19 - k) ** 2;
  const labels: [string, number][][] = range(19).map((k) => {
    const l: [string, number][] = [];
    if (k === 0) l.push(['1', w(2, 'one')]);
    if (k === 9) l.push(['10', w(2, 'ten')]);
    if (k === 18) l.push(['1', w(2, 'one', 1)]);
    const r = k <= 9 ? k + 1 : 19 - k;
    l.push([`${r}^2`, sqAt[k]]);
    return l;
  });
  const bx = (k: number) => HX + k * HC;
  const f = useCurrentFrame();
  const bracket = (a: number, b: number, s: number, text: string, delay: number) => (
    <>
      <div style={{ position: 'absolute', left: bx(a) - 6, top: HB + 14, width: (bx(b) + 60 - bx(a) + 12) * ease(f, s, 14), height: 18, boxSizing: 'border-box', borderLeft: `5px solid ${MET}`, borderRight: `5px solid ${MET}`, borderBottom: `5px solid ${MET}`, borderRadius: '0 0 12px 12px' }} />
      <Label x={(bx(a) + bx(b) + 60) / 2} y={HB + 40} start={delay} size={64} weight={900} color={OK}>{text}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={L3 - 4}>
        <Label x={960} y={190} start={w(0, 'for')} size={56} color={C.muted}>front pair can't start with 0</Label>
        <Strike x={600} y={226} w={720} start={w(0, 'start')} />
        <Ticket cx={960} y={520} s={0.9} labels digits={['0', '', '', '']} show={[w(0, 'zero'), INF, INF, INF]} />
        <RowR x={960} y={290} center size={58} gap={24} items={[[<span key="f" style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '2px 26px' }}>front count</span>, w(1, 'front')], ['×', w(1, 'back') - 4], [<span key="b" style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px' }}>back count</span>, w(1, 'back')], ['=', w(1, 'multiplied')], [<span key="c" style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '2px 26px' }}>count²</span>, w(1, 'itself')]]} end={L3 - 4} />
        <Label x={960} y={375} start={w(1, 'same')} end={L3 - 4} size={48} color={C.muted}>same list, same rule</Label>
      </Win>
      <Bars x0={HX} colW={HC} barW={60} base={HB} unit={HU} counts={HILL} at={bAt} colors={HCOL} labels={labels} />
      {[[0, w(2, 'zero')], [9, w(2, 'nine')], [18, w(2, 'eighteen')]].map(([k, s]) => (
        <Label key={k} x={bx(k) + 30} y={HB + 12} start={s} end={L5 - 2} size={52}>{k}</Label>
      ))}
      <Label x={960} y={140} start={w(2, 'with')} end={L5} size={52} color={C.muted}>any digits: pairs for each target</Label>
      <Win from={L5} to={INF}>
        {bracket(0, 9, L5 + 8, '385', w(4, 'three'))}
        {bracket(10, 18, w(4, 'down') - 6, '285', w(4, 'two'))}
        <RowR x={960} y={118} center size={76} items={[['385', w(4, 'together')], ['+', w(4, 'together') + 4], ['285', w(4, 'together') + 8], ['=', w(4, 'together') + 12], ['670', w(4, 'six')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- sol2-fakes ----------
const Fakes: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L4 = at(scene, 3);
  const LX = 980;
  return (
    <>
      <Win from={0} to={L4}>
        <Label x={450} y={190} start={w(0, 'fakes')} size={60} color={RED} weight={900}>fake</Label>
        <Ticket cx={450} y={290} s={0.8} red digits={['0', '3', '1', '2']} show={[w(0, 'zero'), w(0, 'three'), w(0, 'one'), w(0, 'two')]}
          fchips={[['0 + 3', w(0, 'sum')], ['0 + 3 = 3', w(0, 'digit')]]} hot={[[1, w(0, 'second')]]} />
        <Label x={LX} y={185} center={false} start={w(1, 'second')} size={52} color={C.muted}>second digit → back pairs</Label>
        <RowR x={LX} y={265} size={64} items={[['0', w(1, 'zero')], ['→', w(1, 'zero') + 4], ['1', w(1, 'one')]]} />
        <RowR x={LX} y={345} size={64} items={[['1', w(1, 'one', 1)], ['→', w(1, 'one', 1) + 4], ['2', w(1, 'two')]]} />
        <RowR x={LX} y={425} size={64} items={[['…', w(1, 'up')]]} />
        <RowR x={LX} y={505} size={64} items={[['9', w(1, 'nine')], ['→', w(1, 'nine') + 4], ['10', w(1, 'ten')]]} />
      </Win>
      <RowR x={140} y={630} size={64} items={[[T`1 + 2 + \dots + 10 =`, w(2, 'one')], [T`55`, w(2, 'fifty-five')]]} lastColor={OK} />
      <RowR x={140} y={730} size={64} items={[['670', w(2, 'six')], ['-', w(2, 'minus')], ['55', w(2, 'fifty-five', 1)], ['=', w(2, 'fifty-five', 1) + 12], ['615', w(2, 'six', 1)]]} lastColor={OK} />
      <Win from={L4}>
        <Label x={960} y={190} start={w(3, 'when')} size={64} weight={900}>When to pick it</Label>
        <RowR x={960} y={300} center size={56} gap={28} items={[
          [<span key="a" style={{ border: `4px solid ${GRN}`, borderRadius: 999, padding: '2px 24px', background: '#fff' }}>two parts</span>, w(3, 'two')],
          [<span key="b" style={{ border: `4px solid ${VIO}`, borderRadius: 999, padding: '2px 24px', background: '#fff' }}>one rule</span>, w(3, 'one', 1)],
          [<span key="c" style={{ border: `4px solid ${RED}`, borderRadius: 999, padding: '2px 24px', background: '#fff' }}>one edge case</span>, w(3, 'edge')]]} />
        <Label x={960} y={420} start={w(3, 'except')} size={60} weight={900} color={OK}>count freely, then remove</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const aT = w(0, 'only'), bT = w(1, 'only'), cT = w(2, 'if'), dT = w(4, 'just');
  const chip = (x: number, y: number, s: number, t: string, strike: number) => (
    <>
      <Chip x={x} y={y} start={s} color={RED} soft size={56}>{t}</Chip>
      <Strike x={x - 6} y={y + 40} w={250} start={strike} />
    </>
  );
  const bothAt = w(1, 'both');
  const blockEnd = L3 + 46;
  const blk = (x: number, lit: 'red' | 'green' | 'none', label: string, labelAt: number) => {
    const c = lit === 'red' ? RED : lit === 'green' ? OK : '#c9cedb';
    return (
      <div style={{ position: 'absolute', left: x, top: 180, width: 540, height: 250, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${c}`, background: lit === 'red' ? 'rgba(239,67,67,0.10)' : lit === 'green' ? 'rgba(33,196,93,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: lit === 'none' ? MET : C.ink, opacity: ease(f, labelAt, 10) }}>
        <span>{label}</span>
      </div>
    );
  };
  const cards = [['13', 0], ['22', 1], ['31', 2], ['40', 3]] as [string, number][];
  return (
    <>
      {chip(100, 170, w(0, 'two'), 'A 285', aT)}
      {chip(100, 280, w(1, 'three') , 'B 330', bT)}
      {chip(100, 390, w(2, 'five'), 'C 570', cT)}
      {chip(100, 500, w(4, 'six'), 'D 600', dT)}
      <Win from={0} to={blockEnd}>
        {blk(640, f < w(1, 'one') ? 'none' : f < bothAt ? 'red' : 'green', 'targets 1 to 9', w(1, 'one'))}
        {blk(1240, f < w(0, 'ten') ? 'none' : f < w(1, 'one') ? 'red' : f < bothAt ? 'none' : 'green', 'targets 10 to 18', w(0, 'ten'))}
        <Label x={1210} y={470} start={bothAt} size={60} weight={900} color={OK}>Both halves matter!</Label>
      </Win>
      <Win from={L3 + 100} to={L5}>
        <Label x={760} y={200} center={false} start={w(2, 'back')} size={52} color={VIO}>back pair, target 4</Label>
        {cards.map(([t, k]) => <PCard key={t} x={760 + (k + 1) * 215} y={280} text={t} start={w(2, 'pair') + k * 3} color={VIO} />)}
        <PCard x={760} y={280} text="04" start={w(2, 'start')} color={VIO} ghost strikeAt={w(2, 'zero')} />
      </Win>
      <Chip x={1040} y={380} start={w(3, 'square')} color={AMB} soft size={52}>count²</Chip>
      <RowR x={760} y={470} size={84} items={[[T`285 \times 2 =`, w(3, 'two')], [T`570`, w(3, 'five')]]} lastColor={RED} />
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 760, top: 716, width: 1040 * ease(f, L5 + 4, 14), height: 8, borderRadius: 4, background: MET }} />
        {[[600, 1057, w(4, 'six'), RED], [615, 1503, w(4, 'fifteen'), OK]].map(([v, x, s, c]) => (
          <div key={v as number}>
            <div style={{ position: 'absolute', left: (x as number) - 18, top: 702, width: 36, height: 36, borderRadius: '50%', background: c as string, transform: `scale(${Math.min(1.1, pop(f, s as number))})`, opacity: f >= (s as number) ? 1 : 0 }} />
            <div style={{ position: 'absolute', left: (x as number) - 80, top: 750, width: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, color: c as string, opacity: ease(f, v === 600 ? (s as number) : w(4, 'real'), 8) }}>{v}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1057, top: 660, width: (1503 - 1057) * ease(f, w(4, 'fifteen'), 12), height: 18, boxSizing: 'border-box', borderLeft: `5px solid ${MET}`, borderRight: `5px solid ${MET}`, borderTop: `5px solid ${MET}`, borderRadius: '10px 10px 0 0' }} />
        <Label x={1280} y={590} start={w(4, 'fifteen')} size={60} weight={900} color={AMB}>15 short</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const DIG = ['0', '1', '2', '3', '4'];
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const dAt = [w(0, 'zero'), w(0, 'one'), w(0, 'two'), w(0, 'three'), w(0, 'four')];
  return (
    <>
      <Chip x={960} y={160} center start={w(0, 'same')} color={GRN} size={56}>Same rule</Chip>
      <Label x={960} y={265} start={w(0, 'every')} size={52} color={C.muted}>every digit must be</Label>
      <RowR x={960} y={350} center size={96} gap={20} items={DIG.map((d, i) => [<span key={d} style={{ display: 'inline-flex', width: 104, height: 104, borderRadius: 24, background: '#fff', border: `5px solid ${AMB}`, alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{d}</span>, dAt[i]] as Part)} />
      <Ticket cx={960} y={540} s={0.9} labels digits={['', '', '', '']} fchips={[['sum', w(1, 'front')]]} bchips={[['sum', w(1, 'back')]]} eq={w(1, 'same')} start={w(0, 'rule')} />
      <Chip x={1500} y={610} center start={w(1, 'how')} color={VIO} size={56}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={160} start={0} color={GRN} size={52}>Same rule</Chip>
    <RowR x={100} y={270} size={96} gap={20} items={DIG.map((d) => [<span key={d} style={{ display: 'inline-flex', width: 104, height: 104, borderRadius: 24, background: '#fff', border: `5px solid ${AMB}`, alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{d}</span>, 0] as Part)} />
    <Ticket cx={580} y={500} s={0.9} labels digits={['', '', '', '']} fchips={[['sum', 0]]} bchips={[['sum', 0]]} eq={0} />
    <Chip x={1130} y={560} center start={0} color={VIO} size={52}>How many?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VX = 140, VC = 96, VB = 640, VU = 60;
const VCOUNT = [1, 2, 3, 4, 5, 4, 3, 2, 1];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L4 = at(scene, 3);
  const end = endOf(scene, 3);
  const climb = seqAfter(scene, 0, 'climb', 5);
  const fall = w(0, 'fall');
  const bAt = range(9).map((k) => (k < 5 ? climb[k] : fall + (k - 5) * 6));
  const squares = seqAfter(scene, 1, 'them', 9);
  const labels: [string, number][][] = range(9).map((k) => [[String(VCOUNT[k]), bAt[k]], [String(VCOUNT[k] ** 2), squares[k]]]);
  const RX = 1060;
  return (
    <>
      <Label x={VX + 4.5 * VC} y={170} start={w(0, 'digits')} size={52} color={C.muted}>digits 0 to 4</Label>
      <Bars x0={VX} colW={VC} barW={70} base={VB} unit={VU} counts={VCOUNT} at={bAt} colors={VCOUNT.map((_, k) => (k < 4 ? GRN : k === 4 ? AMB : VIO))} labels={labels} />
      <RowR x={RX} y={260} size={72} items={[[T`1 + 4 + \dots + 1 =`, w(1, 'that\'s')], [T`85`, w(1, 'eighty-five')]]} lastColor={OK} />
      <RowR x={RX} y={400} size={64} items={[[T`1 + 2 + 3 + 4 + 5 =`, w(2, 'one')], [T`15`, w(2, 'fifteen')]]} lastColor={OK} />
      <RowR x={RX} y={520} size={72} items={[['85', w(2, 'eighty-five')], ['-', w(2, 'minus')], ['15', w(2, 'fifteen', 1)], ['= ?', w(2, 'makes')]]} end={L4} />
      <RowR x={RX} y={520} size={72} items={[['85', L4], ['-', L4], ['15', L4], ['=', L4], ['70', L4 + 2]]} lastColor={OK} />
      <Confetti x={1560} y={720} start={end} seed={9} />
      <Badge x={1560} y={720} value="70" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L2 = at(scene, 1);
  const box = (t: string, c: string) => <span style={{ background: '#fff', border: `5px solid ${c}`, color: c, borderRadius: 28, padding: '6px 40px', display: 'inline-block' }}>{t}</span>;
  return (
    <>
      <Win from={0} to={L2 + 40}>
        <RowR x={960} y={250} center size={68} items={[[box('Group by the shared sum', GRN), w(0, 'group')]]} />
        <Label x={960} y={380} start={w(0, 'multiply')} size={60} color={C.muted}>↓</Label>
        <RowR x={960} y={440} center size={68} items={[[box('Multiply the front and back counts', VIO), w(0, 'multiply')]]} />
        <Label x={960} y={570} start={w(0, 'then')} size={60} color={C.muted}>↓</Label>
        <RowR x={960} y={630} center size={68} items={[[box('Add across the sums', AMB), w(0, 'then')]]} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun counting, friends!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': Idea,
  'sol1-four': Four,
  'sol1-small': Small,
  'sol1-fifteen': Fifteen,
  'sol1-big': Big,
  'sol1-total': Total,
  'sol2-zero': Zero,
  'sol2-fakes': Fakes,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the split ticket 2 7 | 4 5 with the two sums matching. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Front =', <span key="u" style={{ color: RED }}>Back?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Ticket still cx={330} y={150} s={0.88} digits={['2', '7', '4', '5']} fchips={[['2 + 7 = 9', 0]]} bchips={[['4 + 5 = 9', 0]]} eq={0} />
    </div>
  </ThumbFrame>
);

export type { Scene };
