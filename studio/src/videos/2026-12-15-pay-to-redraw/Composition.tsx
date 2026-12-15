import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-pay-to-redraw';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const GOLD = '#f5b72e';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (exact tokens, space separated) in line i. nth = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const Vv = vc('V');
const Txt = (t: string, size = 52, color: string = C.ink) => <span style={{ fontSize: size, fontWeight: 800, color }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, pad = '6px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Pill: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - 65, width: 460, height: 130, borderRadius: 65, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the $1 coin ----------
const Coin: React.FC<{ x: number; y: number; d?: number; start: number; end?: number; slash?: boolean }> = ({ x, y, d = 84, start, end = INF, slash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: `radial-gradient(circle at 35% 30%, #ffe08a, ${GOLD})`, border: '5px solid #d9951a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#8a5a00', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 10px rgba(30,40,80,0.18)' }}>
      $1
      {slash && <div style={{ position: 'absolute', left: -6, top: d / 2 - 5, width: d + 12, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-30deg)' }} />}
    </div>
  );
};

// ---------- the card row (ten upright cards, 130x180 at scale 1) ----------
type Cut = { t: number; at: number; keepAt?: Record<number, number> };
const CardRow: React.FC<{ cx: number; y: number; s: number; cuts?: Cut[]; hot?: [number, number][]; sweepAt?: number; opacity?: number; start?: number; end?: number }> = ({
  cx, y, s, cuts = [], hot = [], sweepAt, opacity = 1, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const w = 130 * s, h = 180 * s, gap = 24 * s, pitch = w + gap;
  const x0 = cx - (10 * pitch - gap) / 2;
  const tpos = (t: number) => x0 + (t - 1) * pitch - gap / 2;
  // cutoff line position (eased between cuts)
  let lineX: number | null = null;
  let prevT: number | null = null;
  for (const c of cuts) {
    if (f < c.at) break;
    const a = prevT === null ? tpos(c.t) : tpos(prevT);
    lineX = a + (tpos(c.t) - a) * (prevT === null ? 1 : ease(f, c.at, 16));
    prevT = c.t;
  }
  const lineO = cuts.length && f >= cuts[0].at ? ease(f, cuts[0].at, 8) : 0;
  const state = (v: number) => {
    let dim = 0, keep = 0;
    for (let j = 0; j < cuts.length; j++) {
      const c = cuts[j];
      if (f < c.at) break;
      const d = v < c.t ? 1 : 0, k = v >= c.t ? 1 : 0;
      const kAt = c.keepAt?.[v] ?? c.at;
      const nextDone = j + 1 < cuts.length && f >= cuts[j + 1].at;
      if (nextDone) { dim = d; keep = k; continue; }
      dim = dim + (d - dim) * ease(f, c.at, 10);
      keep = keep + (k - keep) * ease(f, kAt, 10);
    }
    return { dim, keep };
  };
  const gapX = (cardX(cx, s, 4) + cardX(cx, s, 5)) / 2;
  const swing = sweepAt !== undefined ? Math.min(f - sweepAt, 96) : 0;
  const sweepX = sweepAt !== undefined && f >= sweepAt ? cx + 470 * Math.sin(swing / 22) + (gapX - (cx + 470 * Math.sin(96 / 22))) * ease(f, sweepAt + 96, 20) : null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: opacity * ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 10 }, (_, i) => {
        const v = i + 1;
        const { dim, keep } = state(v);
        const hotAt = hot.find(([hv]) => hv === v);
        const hp = hotAt ? ease(f, hotAt[1], 8) : 0;
        return (
          <div key={v} style={{ position: 'absolute', left: x0 + i * pitch, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20 * s, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(64 * s, 48), fontWeight: 900, color: C.ink,
            opacity: 1 - 0.65 * dim, border: `${Math.max(4, 6 * s)}px solid ${hp > 0 ? AMB : keep > 0.05 ? OK : '#d5d9e6'}`, boxShadow: hp > 0 ? `0 0 ${24 * hp}px ${AMB}` : keep > 0.05 ? `0 0 ${14 * keep}px rgba(33,196,93,0.55)` : '0 4px 12px rgba(30,40,80,0.10)' }}>
            {v}
          </div>
        );
      })}
      {lineX !== null && (
        <div style={{ position: 'absolute', left: lineX - 3, top: y - 18, width: 6, height: h + 36, opacity: lineO, background: `repeating-linear-gradient(${VIO} 0 14px, transparent 14px 24px)` }} />
      )}
      {sweepX !== null && (
        <div style={{ position: 'absolute', left: sweepX - 3, top: y - 18, width: 6, height: h + 36, opacity: ease(f, sweepAt!, 10), background: `repeating-linear-gradient(${VIO} 0 14px, transparent 14px 24px)` }} />
      )}
    </div>
  );
};
const cardX = (cx: number, s: number, v: number) => {
  const w = 130 * s, gap = 24 * s, pitch = w + gap;
  return cx - (10 * pitch - gap) / 2 + (v - 1) * pitch + w / 2;
};

// ---------- ten-draws strip of mini cards ----------
const MW = 72, MG = 12;
const Mini: React.FC<{ x0: number; y: number; start: number; end?: number; keepFrom?: number; keepAt?: number; coinAt?: number[]; coinsEnd?: number; keepLabel?: [string, number]; coinLabel?: [string, number] }> = ({
  x0, y, start, end = INF, keepFrom = 99, keepAt = INF, coinAt = [], coinsEnd = INF, keepLabel, coinLabel,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const px = (v: number) => x0 + (v - 1) * (MW + MG);
  const k0 = px(keepFrom);
  const lastX = px(10) + MW;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: 10 }, (_, i) => {
        const v = i + 1;
        const keep = v >= keepFrom && f >= keepAt;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: px(v), top: y, width: MW, height: 96, boxSizing: 'border-box', borderRadius: 14, background: keep ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${keep ? OK : '#d5d9e6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{v}</div>
            {v < keepFrom && coinAt[v - 1] !== undefined && <Coin x={px(v) + MW / 2} y={y + 96 + 54} d={MW} start={coinAt[v - 1]} end={coinsEnd} />}
          </div>
        );
      })}
      {keepLabel && <Label x={(k0 + lastX) / 2} y={y + 200} center size={48} color={OK} start={keepLabel[1]}>{keepLabel[0]}</Label>}
      {coinLabel && <Label x={(x0 + k0 - MG) / 2} y={y + 200} center size={48} color={AMB} start={coinLabel[1]}>{coinLabel[0]}</Label>}
    </div>
  );
};

// ---------- question card and choices ----------
const PROMPT = 'A box holds 10 cards numbered 1 to 10. You draw a card at random. You may keep it and win that many dollars, or pay 1 dollar, put the card back and draw again. You may redraw as many times as you like. If you play to make your expected net gain as large as possible, what is that expected net gain, in dollars?';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A box holds {mk(g(0), '10 cards numbered 1 to 10')}. You draw a card at random. You may {mk(g(1), 'keep it and win that many dollars')}, or {mk(g(2), 'pay 1 dollar')}, {mk(g(3), 'put the card back')} and draw again. You may redraw {mk(g(4), 'as many times as you like')}. If you play to make your {mk(g(5), 'expected net gain')} as large as possible, what is that expected net gain, in dollars?
    </div>
  );
};
const CH = ['\\dfrac{11}{2}', '\\dfrac{20}{3}', '\\dfrac{41}{6}', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; maxW?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, maxW }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', width: maxW, gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span style={{ fontSize: 48 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a six-sided die ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]],
};
const Die: React.FC<{ x: number; y: number; size: number; v: number; start: number; dim?: number; ring?: string; green?: number }> = ({ x, y, size, v, start, dim = 0, ring, green = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pr = size * 0.11, step = size * 0.27, o = size / 2 - step;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: '#fff', border: `6px solid ${ring ?? (green > 0.05 ? OK : '#d5d9e6')}`, opacity: ease(f, start, 8) * (1 - 0.65 * dim), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: green > 0.05 ? `0 0 ${14 * green}px rgba(33,196,93,0.55)` : '0 4px 12px rgba(30,40,80,0.10)' }}>
      {PIPS[v].map(([r, c], i) => (
        <div key={i} style={{ position: 'absolute', left: size / 2 - 6 + (c - 1) * step - pr, top: size / 2 - 6 + (r - 1) * step - pr, width: 2 * pr, height: 2 * pr, borderRadius: '50%', background: C.ink }} />
      ))}
      <span style={{ display: 'none' }}>{o}</span>
    </div>
  );
};
const Dice: React.FC<{ x: number; y: number; size: number; gap: number; start: number; cutAt?: number; cut?: number; ringAt?: [number, number]; starts?: number[]; end?: number }> = ({ x, y, size, gap, start, cutAt = INF, cut = 3, ringAt, starts, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {[1, 2, 3, 4, 5, 6].map((v) => (
        <Die key={v} x={x + (v - 1) * (size + gap)} y={y} size={size} v={v} start={starts ? starts[v - 1] : start}
          dim={v < cut ? ease(f, cutAt, 10) : 0} green={v >= cut ? ease(f, cutAt, 10) : 0}
          ring={ringAt && v === ringAt[0] && f >= ringAt[1] ? AMB : undefined} />
      ))}
    </div>
  );
};

// ---------- cutoff table ----------
const TX = 920;
const COLS = [160, 200, 220, 150, 220];
const HEAD = ['cutoff', 'keepers', 'avg kept', 'paid', 'net'];
const TALL = [5, 7, 8];
const RH = (t: number) => (TALL.includes(t) ? 136 : t === 6 ? 64 : 36);
const TY0 = 96;
const rowY = (t: number) => {
  let y = TY0 + 50;
  for (let k = 1; k < t; k++) y += RH(k) + 2;
  return y;
};
type Cell = [string, number] | undefined;
type TRow = { lab?: number; keepers?: Cell; avg?: Cell; paid?: Cell; net?: Cell; bar?: number; glow?: number };
const Table: React.FC<{ start: number; end?: number; rows: Record<number, TRow> }> = ({ start, end = INF, rows }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const colX = (c: number) => TX + COLS.slice(0, c).reduce((a, b) => a + b, 0);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {HEAD.map((h, c) => (
        <div key={h} style={{ position: 'absolute', left: colX(c), top: TY0, width: COLS[c], height: 46, textAlign: 'center', fontSize: 48, lineHeight: '46px', fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>{h}</div>
      ))}
      {Object.entries(rows).map(([ts, r]) => {
        const t = Number(ts);
        const shown = r.lab ?? r.bar ?? INF;
        if (f < shown) return null;
        const gl = r.glow !== undefined ? ease(f, r.glow, 12) : 0;
        return <div key={`bg${t}`} style={{ position: 'absolute', left: TX - 6, top: rowY(t), width: 950 + 12, height: RH(t), boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `4px solid ${gl > 0.05 ? OK : '#e3e6ee'}`, opacity: ease(f, shown, 8), boxShadow: gl > 0.05 ? `0 0 ${18 * gl}px rgba(33,196,93,0.6)` : 'none' }} />;
      })}
      {Object.entries(rows).map(([ts, r]) => {
        const t = Number(ts);
        const shown = r.lab ?? r.bar ?? INF;
        if (f < shown) return null;
        const cells: Cell[] = [r.lab !== undefined ? [String(t), r.lab] : undefined, r.keepers, r.avg, r.paid, r.net];
        const gl = r.glow !== undefined ? ease(f, r.glow, 12) : 0;
        return (
          <div key={t}>
            {cells.map((cell, c) => {
              if (!cell || f < cell[1]) return null;
              const isNet = c === 4 && gl > 0.05;
              return (
                <div key={c} style={{ position: 'absolute', left: colX(c), top: rowY(t), width: COLS[c], height: RH(t), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, lineHeight: 1, fontWeight: 900, opacity: ease(f, cell[1], 8), color: isNet ? OK : c === 0 ? VIO : C.ink }}>
                  {/^[0-9]+$/.test(cell[0]) ? cell[0] : <span style={{ display: 'inline-block', transform: 'translateY(2px)' }}><Tex tex={cell[0]} size={52} color={isNet ? OK : C.ink} /></span>}
                </div>
              );
            })}
            {r.bar !== undefined && f >= r.bar && (
              <>
                <div style={{ position: 'absolute', left: colX(0), top: rowY(t), width: COLS[0], height: RH(t), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, lineHeight: 1, fontWeight: 900, color: VIO }}>{t}</div>
                <div style={{ position: 'absolute', left: colX(4) + 30, top: rowY(t) + 6, width: 150 * ease(f, r.bar, 14), height: RH(t) - 12, borderRadius: 12, background: '#c5cbd9' }} />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

// =============================== scenes ===============================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const coinAt = wf(scene, 0, 'pay');
  const againAt = wf(scene, 0, 'again');
  return (
    <>
      <Label x={960} y={190} center size={64} color={VIO} start={wf(scene, 0, "gunner's")}>Gunner's booth</Label>
      <CardRow cx={960} y={330} s={1} />
      <Coin x={780} y={640} d={150} start={coinAt} />
      <Label x={900} y={600} size={64} start={wf(scene, 0, 'draw')} color={C.ink}>draw again</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, againAt, 10) }} width={1920} height={1080}>
        <path d="M 1290 640 C 1400 640 1400 560 1290 560 L 1180 560" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 0" opacity={0} />
        <path d="M 1250 640 C 1400 700 1450 540 1250 520" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <polygon points="1244,500 1226,528 1266,536" fill={VIO} />
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 5, 'eleven'), wf(scene, 5, 'twenty'), wf(scene, 5, 'forty-one'), wf(scene, 5, 'seven'), wf(scene, 5, 'eight')];
  const m = [wf(scene, 1, 'box'), wf(scene, 2, 'keep'), wf(scene, 2, 'pay'), wf(scene, 3, 'back'), wf(scene, 3, 'as', 1), wf(scene, 4, 'expected')];
  return (
    <>
      <CardRow cx={960} y={330 - 205 * k} s={1 - 0.5 * k} />
      <QCard y={250} w={1800} sz={50} m={m} />
      <ChoiceRow x={60} y={680} size={56} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={125} />
    <ChoiceRow x={60} y={500} size={52} />
    <Chip x={60} y={660} start={wf(scene, 0, 'net')} color={GRN} soft size={52}>net gain = card kept − dollars paid</Chip>
    <Chip x={60} y={755} start={wf(scene, 0, 'expected')} color={VIO} soft size={52}>expected = long-run average per game</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={125} />
    <ChoiceRow x={60} y={640} size={52} maxW={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const fresh = wf(scene, 0, 'fresh');
  return (
    <>
      <CardRow cx={960} y={150} s={0.8} sweepAt={wf(scene, 1, 'cutoff')} />
      {/* L1 */}
      <Win from={0} to={L2}>
        <Coin x={330} y={560} d={130} start={wf(scene, 0, 'each')} />
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, fresh, 12) }} width={1920} height={1080}>
          <path d="M 330 490 C 330 400 420 340 520 320" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          <polygon points="540,312 508,296 506,336" fill={VIO} />
        </svg>
        <Label x={420} y={430} size={56} color={VIO} start={fresh}>fresh start</Label>
        <EqSplit x={560} y={560} size={64} parts={[[Txt('same', 60), wf(scene, 0, 'same')], [Txt('10 cards every draw', 60), wf(scene, 0, 'ten')], [Txt('→ same plan', 60, GRN), wf(scene, 0, 'one')]]} />
      </Win>
      {/* L2 */}
      <Label x={560} y={410} center size={52} color={MET} start={wf(scene, 1, 'big')}>small cards</Label>
      <Label x={1380} y={410} center size={52} color={GRN} start={wf(scene, 1, 'big')}>big cards</Label>
      <Label x={960} y={340} center size={52} color={VIO} start={wf(scene, 1, 'cutoff')}>cutoff</Label>
      <EqSplit x={160} y={560} size={64} parts={[[Txt('keep: at or above the cutoff', 60, OK), wf(scene, 1, 'keep')]]} />
      <EqSplit x={160} y={670} size={64} parts={[[Txt('redraw: below it', 60, RED), wf(scene, 1, 'redraw')]]} />
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const keepAt: Record<number, number> = { 6: wf(scene, 0, 'six', 1), 7: wf(scene, 0, 'seven'), 8: wf(scene, 0, 'eight'), 9: wf(scene, 0, 'nine'), 10: wf(scene, 0, 'ten') };
  const cuts: Cut[] = [{ t: 6, at: wf(scene, 0, 'six'), keepAt }];
  const x6 = cardX(960, 0.7, 6) - 45, x10 = cardX(960, 0.7, 10) + 45;
  const f = useCurrentFrame();
  const coins = [1, 2, 3, 4, 5].map((v) => wf(scene, 3, 'redraws') + (v - 1) * 7);
  return (
    <>
      <CardRow cx={960} y={130} s={0.7} cuts={cuts} />
      {/* L2 bracket */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 1, 'five'), 10) }} width={1920} height={1080}>
        <path d={`M ${x6} 270 L ${x6} 290 L ${x10} 290 L ${x10} 270`} fill="none" stroke={OK} strokeWidth={7} strokeLinecap="round" />
      </svg>
      <Label x={(x6 + x10) / 2} y={300} center size={52} color={OK} start={wf(scene, 1, 'five')}>5 keepers, each equally likely</Label>
      <Win from={0} to={L5}>
        <EqSplit x={100} y={380} size={60} parts={[[T`6 + 7 + 8 + 9 + 10 =`, wf(scene, 1, 'add')], [T`40`, wf(scene, 1, 'forty')]]} />
        <EqSplit x={100} y={470} size={60} parts={[[T`40 \div 5 =`, wf(scene, 1, 'average')], [T`8`, wf(scene, 1, 'eight', 0, 2)]]} lastColor={GRN} />
        <Mini x0={60 + 100} y={570} start={wf(scene, 2, 'picture')} keepFrom={6} keepAt={wf(scene, 3, 'keepers')} coinAt={coins} keepLabel={['ends a game', wf(scene, 3, 'end')]} coinLabel={['paid redraw', wf(scene, 3, 'redraws')]} />
      </Win>
      {/* L5 */}
      <EqSplit x={100} y={400} size={64} parts={[[T`\$5 \div 5\text{ games} =`, wf(scene, 4, 'dollars')], [T`\$1\text{ per game}`, wf(scene, 4, 'one')]]} />
      {/* L6 */}
      <EqSplit x={100} y={560} size={72} parts={[[T`8 - 1 =`, wf(scene, 5, 'eight')], [T`7`, wf(scene, 5, 'seven')]]} lastColor={GRN} />
      <Label x={560} y={576} size={52} color={MET} start={wf(scene, 5, 'seven')}>cutoff 6</Label>
      <span style={{ display: 'none' }}>{L3}</span>
    </>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L4 = at(scene, 3);
  const c7 = wf(scene, 1, 'seven');
  const cuts: Cut[] = [{ t: 6, at: 0 }, { t: 7, at: c7 }, { t: 8, at: wf(scene, 4, 'eight') }, { t: 5, at: wf(scene, 4, 'five') }];
  const glow = wf(scene, 6, 'seven');
  const kA = wf(scene, 2, 'keepers');
  const coinFrom = wf(scene, 2, 'six');
  const coins = [1, 2, 3, 4, 5, 6].map((v) => coinFrom + (v - 1) * 3);
  const rows: Record<number, TRow> = {
    6: { lab: wf(scene, 0, 'table'), keepers: ['5', wf(scene, 0, 'table')], avg: ['8', wf(scene, 0, 'table')], paid: ['1', wf(scene, 0, 'table')], net: ['7', wf(scene, 0, 'table')], glow },
    7: { lab: c7, keepers: ['4', wf(scene, 1, 'four')], avg: [T`8\dfrac{1}{2}`, wf(scene, 1, 'half')], paid: [T`1\dfrac{1}{2}`, wf(scene, 3, 'half')], net: ['7', wf(scene, 3, 'seven')], glow },
    8: { lab: wf(scene, 4, 'eight'), net: [T`\dfrac{20}{3}`, wf(scene, 4, 'three')] },
    5: { lab: wf(scene, 4, 'five'), net: [T`\dfrac{41}{6}`, wf(scene, 4, 'six')] },
    ...Object.fromEntries([1, 2, 3, 4, 9, 10].map((t, i) => [t, { bar: L6 + i * 5 }])),
  };
  const yMid = (rowY(6) + RH(6) + rowY(7)) / 2;
  return (
    <>
      <CardRow cx={439} y={120} s={0.5} cuts={cuts} />
      <Table start={wf(scene, 0, 'table')} rows={rows} />
      <Chip x={840} y={yMid - 36} center start={wf(scene, 3, 'tie')} color={AMB} soft size={52}>tie!</Chip>
      {/* L3, L4 */}
      <Win from={wf(scene, 2, 'ten')} to={L5}>
        <Mini x0={60} y={270} start={0} keepFrom={7} keepAt={wf(scene, 2, 'four')} coinAt={coins} keepLabel={['end games', wf(scene, 2, 'end')]} coinLabel={['paid redraws', wf(scene, 2, 'paid')]} />
      </Win>
      <EqSplit x={60} y={570} size={60} end={L5} parts={[[T`\$6 \div 4\text{ games} =`, wf(scene, 3, 'six')], [T`1\dfrac{1}{2}`, wf(scene, 3, 'half')]]} />
      <EqSplit x={60} y={680} size={60} end={L5} parts={[[T`8\dfrac{1}{2} - 1\dfrac{1}{2} =`, wf(scene, 3, 'net')], [T`7`, wf(scene, 3, 'seven')]]} lastColor={GRN} />
      {/* L6 */}
      <Chip x={60} y={330} start={wf(scene, 5, 'lower')} color={MET} soft size={52}>every other cutoff: lower</Chip>
      <ChoiceRow x={60} y={430} size={52} maxW={700} start={L7} greenAt={wf(scene, 6, 'd')} />
      {/* L7 */}
      <Pill x={400} y={770} text="7 dollars" start={wf(scene, 6, 'd')} />
      <Confetti x={700} y={770} start={lineEnd(scene, 6)} seed={11} />
      <Chime start={lineEnd(scene, 6)} />
      <span style={{ display: 'none' }}>{[L7, f, L4, kA]}</span>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6), L8 = at(scene, 7);
  const f = useCurrentFrame();
  const cuts: Cut[] = [{ t: 6, at: wf(scene, 3, 'six') }];
  const tagAt = wf(scene, 3, 'average');
  const six = [1, 2, 3, 4, 5].map((v) => tagAt + v * 3);
  return (
    <>
      <CardRow cx={960} y={125} s={0.9} cuts={cuts} hot={[[6, wf(scene, 7, 'six')]]} />
      <Chip x={960} y={400} center start={wf(scene, 0, 'great')} end={at(scene, 1)} color={VIO} soft size={56}>too many cutoffs? → one equation</Chip>
      {/* L2, L3 */}
      <Win from={at(scene, 1)} to={L4}>
        <EqSplit x={100} y={410} size={64} parts={[[T`${Vv} =`, wf(scene, 1, 'v')], [Txt('best expected net gain', 56), wf(scene, 1, 'v', 0, 4)]]} />
        <Chip x={1030} y={410} start={wf(scene, 1, 'redraw')} color={VIO} soft size={50}>redraw</Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 1, 'back'), 12) }} width={1920} height={1080}>
          <path d="M 1260 440 L 1470 440" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          <polygon points="1490,440 1462,424 1462,456" fill={VIO} />
        </svg>
        <Chip x={1500} y={410} start={wf(scene, 1, 'start')} color={GRN} size={50}>START</Chip>
        <Coin x={1380} y={540} d={96} start={wf(scene, 1, 'one')} />
        <Label x={1445} y={510} size={52} color={RED} start={wf(scene, 1, 'one')}>−$1</Label>
        <EqSplit x={100} y={560} size={64} parts={[[Txt('redraw is worth', 56), wf(scene, 2, 'redraw')], [T`${Vv} - 1`, wf(scene, 2, 'v')]]} />
        <EqSplit x={100} y={680} size={64} parts={[[Txt('keep a card if it beats', 54), wf(scene, 2, 'keep')], [T`${Vv} - 1`, wf(scene, 2, 'that')], [Txt('(a tie: either way)', 50, MET), wf(scene, 2, 'tie')]]} />
      </Win>
      {/* L4 tags under the cards */}
      <Chip x={(cardX(960, 0.9, 1) + cardX(960, 0.9, 5)) / 2} y={305} center start={six[0]} color={VIO} soft size={48}><Tex tex={T`\text{each worth } ${Vv} - 1`} size={52} /></Chip>
      {[6, 7, 8, 9, 10].map((v, i) => (
        <Chip key={v} x={cardX(960, 0.9, v)} y={305} center start={tagAt + 18 + i * 3} color={OK} soft size={48}>{v}</Chip>
      ))}
      <Label x={960} y={420} center size={52} start={wf(scene, 3, 'average')} end={L7}>average of all 10 worths = <span style={{ color: VIO, fontStyle: 'italic' }}>V</span></Label>
      {/* L5-L7 */}
      <Win from={L5} to={L8}>
        <EqSplit x={100} y={520} size={64} parts={[[T`10${Vv} =`, wf(scene, 4, 'ten')], [T`40`, wf(scene, 4, 'forty')], [T`+ 5(${Vv} - 1)`, wf(scene, 4, 'plus')]]} />
        <EqSplit x={100} y={625} size={64} parts={[[T`10${Vv} =`, wf(scene, 5, 'equals')], [T`35`, wf(scene, 5, 'thirty-five')], [T`+ 5${Vv}`, wf(scene, 5, 'plus')]]} />
        <EqSplit x={100} y={730} size={64} parts={[[T`5${Vv} =`, wf(scene, 5, 'five', 1)], [T`35`, wf(scene, 5, 'thirty-five', 1)]]} />
        <EqSplit x={1090} y={520} size={72} parts={[[T`${Vv} =`, wf(scene, 6, 'v')], [T`7`, wf(scene, 6, 'seven')]]} />
        <EqSplit x={1090} y={625} size={72} parts={[[T`${Vv} - 1 =`, wf(scene, 6, 'v', 1)], [T`6`, wf(scene, 6, 'six')]]} />
        <Chip x={1090} y={730} start={wf(scene, 6, 'cutoff')} color={GRN} size={52}>✓ = cutoff</Chip>
      </Win>
      {/* L8 */}
      <Chip x={620} y={460} center start={wf(scene, 7, 'six')} color={OK} soft size={52}>keep: 6</Chip>
      <Label x={960} y={450} center size={96} weight={900} color={MET} start={wf(scene, 7, 'either')}>=</Label>
      <Chip x={1330} y={460} center start={wf(scene, 7, 'six')} color={VIO} soft size={52}><Tex tex={T`\text{redraw: }${Vv} - 1 = 6`} size={56} /></Chip>
      <Chip x={960} y={640} center start={wf(scene, 7, 'tied')} color={AMB} size={56}>why cutoff 7 tied</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const f = useCurrentFrame();
  const hdr = (letter: string, tex: string, s: number, e: number) => (
    <Chip x={150} y={175} start={s} end={e} color={RED} size={56} pad="14px 40px">
      <span>{letter}</span>
      <Tex tex={tex} size={60} color="#fff" />
    </Chip>
  );
  return (
    <>
      <Card x={100} y={150} w={1720} h={690} start={0} />
      {hdr('A', T`\dfrac{11}{2}`, wf(scene, 0, 'a'), L1)}
      {hdr('B', T`\dfrac{20}{3}`, wf(scene, 1, 'b'), L2)}
      {hdr('C', T`\dfrac{41}{6}`, wf(scene, 2, 'c'), L3)}
      {hdr('E', '8', wf(scene, 3, 'e'), INF)}
      {/* A */}
      <EqSplit x={150} y={380} end={L1} parts={[[T`\text{average of } 1 \text{ to } 10 =`, wf(scene, 0, 'average')], [T`\dfrac{11}{2}`, wf(scene, 0, 'ten')]]} />
      <Chip x={150} y={600} start={wf(scene, 0, 'never')} end={L1} color={RED} size={56}>never redraw</Chip>
      {/* B */}
      <CardRow cx={960} y={300} s={0.6} cuts={[{ t: 8, at: wf(scene, 1, 'keeps') }]} start={wf(scene, 1, 'keeps')} end={L2} />
      <EqSplit x={150} y={430} end={L2} parts={[[Txt('keep 8 or more', 58), wf(scene, 1, 'only')], [T`\to \dfrac{20}{3}`, wf(scene, 1, 'twenty')]]} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Coin key={i} x={190 + i * 100} y={765} d={88} start={wf(scene, 1, 'too') + i * 4} end={L2} />
      ))}
      <Label x={150} y={625} size={56} color={RED} start={wf(scene, 1, 'pay')} end={L2}>too many $1 redraws</Label>
      {/* C */}
      <CardRow cx={960} y={300} s={0.6} cuts={[{ t: 5, at: wf(scene, 2, 'keeps') }]} start={wf(scene, 2, 'keeps')} end={L3} />
      <EqSplit x={150} y={460} end={L3} parts={[[Txt('keep 5 and up', 58), wf(scene, 2, 'fives')], [T`\to \dfrac{41}{6}`, wf(scene, 2, 'forty-one')]]} />
      <Strike x={140} y={540} w={370} start={wf(scene, 2, 'more')} end={L3} />
      <EqSplit x={150} y={620} end={L3} parts={[[Txt('a redraw is worth 6', 56), wf(scene, 2, 'redraw')]]} />
      <EqSplit x={150} y={720} end={L3} parts={[[T`5 < 6`, wf(scene, 2, 'more')]]} />
      {/* E */}
      <CardRow cx={960} y={300} s={0.6} cuts={[{ t: 6, at: wf(scene, 3, 'cutoff') }]} start={wf(scene, 3, 'uses')} />
      <EqSplit x={150} y={460} parts={[[T`\text{average of } 6 \text{ to } 10 = 8`, wf(scene, 3, 'six')]]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Coin key={i} x={190 + i * 100} y={640} d={88} start={wf(scene, 3, 'redraw')} />
      ))}
      <Strike x={150} y={640} w={500} start={wf(scene, 3, 'payments')} />
      <Label x={720} y={625} size={56} color={RED} start={wf(scene, 3, 'forgets')}>forgot the payments</Label>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={170} center start={wf(scene, 0, "gunner")} color={VIO} size={60}>Gunner's booth</Chip>
    <Dice x={435} y={320} size={150} gap={30} start={0} starts={[1, 2, 3, 4, 5, 6].map((v) => wf(scene, 0, 'swaps') + v * 6)} />
    <Label x={960} y={520} center size={56} start={wf(scene, 0, 'win')}>roll it, win the number on top</Label>
    <Coin x={560} y={680} d={110} start={wf(scene, 1, 'pay')} />
    <Label x={650} y={650} size={56} start={wf(scene, 1, 'roll')}>→ roll again</Label>
    <Label x={1060} y={650} size={56} color={VIO} start={wf(scene, 1, 'best')}>best expected net gain?</Label>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Gunner's six-sided die: roll it and win the number on top, or pay 1 dollar and roll again, as often as you like. What is your best expected net gain?
    </div>
    <Dice x={100} y={560} size={120} gap={24} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Dice x={580} y={125} size={110} gap={20} start={0} cutAt={wf(scene, 0, 'three')} cut={3} ringAt={[3, wf(scene, 5, 'ties')]} />
      <Label x={1370} y={150} size={52} color={VIO} start={wf(scene, 0, 'three')}>cutoff 3</Label>
      <Chip x={cardLeft(3)} y={250} center start={wf(scene, 5, 'ties')} color={AMB} soft size={48}>tie</Chip>
      <EqSplit x={100} y={340} size={64} parts={[[Txt('reroll is worth', 56), wf(scene, 0, 'reroll')], [T`${Vv} - 1`, wf(scene, 0, 'v', 1)]]} />
      <EqSplit x={100} y={440} size={64} parts={[[T`3 + 4 + 5 + 6 =`, wf(scene, 1, 'add')], [T`18`, wf(scene, 1, 'eighteen')]]} />
      <EqSplit x={100} y={540} size={64} parts={[[T`6${Vv} =`, wf(scene, 1, 'equals')], [T`18`, wf(scene, 1, 'eighteen', 1)], [T`+ 2(${Vv} - 1)`, wf(scene, 1, 'plus')]]} />
      <EqSplit x={100} y={640} size={64} parts={[[T`6${Vv} =`, wf(scene, 2, 'equals')], [T`16`, wf(scene, 2, 'sixteen')], [T`+ 2${Vv}`, wf(scene, 2, 'plus')]]} />
      <EqSplit x={100} y={740} size={64} parts={[[T`4${Vv} =`, wf(scene, 2, 'four')], [T`16`, wf(scene, 2, 'sixteen', 1)]]} />
      <EqSplit x={1100} y={430} size={76} parts={[[T`${Vv} =`, wf(scene, 4, 'four')], [T`4`, wf(scene, 4, 'four')]]} />
      <Pill x={1480} y={350} text="4 dollars" start={wf(scene, 4, 'four')} />
      <Confetti x={1730} y={350} start={end} seed={13} />
      <Chime start={end} />
      <EqSplit x={1100} y={540} size={68} parts={[[T`${Vv} - 1 =`, wf(scene, 5, 'v')], [T`3`, wf(scene, 5, 'three')]]} />
      <Chip x={1100} y={645} start={wf(scene, 5, 'cutoff')} color={GRN} size={52}>✓ = cutoff</Chip>
      <Label x={1100} y={745} size={50} color={MET} start={wf(scene, 5, 'keeping')}>cutoff 4 works too</Label>
      <span style={{ display: 'none' }}>{L4}</span>
    </>
  );
};
const cardLeft = (v: number) => 580 + (v - 1) * 130 + 55;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={260} center size={74} weight={900} start={wf(scene, 0, 'fresh')} end={L2 + 400}>A fresh start is always worth the same.</Label>
      <Label x={960} y={400} center size={64} weight={800} color={GRN} start={wf(scene, 0, 'keep')} end={L2 + 400}>Keep what beats it, then solve for it.</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun at the fair!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-six': Six,
  'sol1-table': TableScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a fan of card backs and a $1 coin with an "again?" arrow. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What’s', 'Your Best', <span key="m" style={{ color: RED }}>Move?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {[-36, -18, 0, 18, 36].map((a, i) => (
        <div key={i} style={{ position: 'absolute', left: 215, top: 40, width: 190, height: 270, borderRadius: 26, background: `linear-gradient(135deg, ${VIO}, #5a43d6)`, border: '8px solid #fff', boxShadow: '0 8px 22px rgba(30,40,80,0.25)', transform: `rotate(${a}deg)`, transformOrigin: '50% 100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.55)', fontSize: 110, fontWeight: 900 }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 60, top: 360, width: 230, height: 230, borderRadius: '50%', boxSizing: 'border-box', background: `radial-gradient(circle at 35% 30%, #ffe08a, ${GOLD})`, border: '12px solid #d9951a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: '#8a5a00', boxShadow: '0 10px 24px rgba(30,40,80,0.25)' }}>$1</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={600}>
        <path d="M 320 430 C 440 330 560 400 540 520" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <polygon points="540,548 510,510 566,506" fill={RED} />
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 520, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap', transform: 'rotate(-4deg)' }}>again?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
