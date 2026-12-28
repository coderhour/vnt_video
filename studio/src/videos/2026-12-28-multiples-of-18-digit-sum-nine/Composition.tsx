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

export const SLUG = '2026-12-28-multiples-of-18-digit-sum-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
// hyphenated words ("forty-five", "four-digit") become two entries at the same frame
const WSC: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WSC[key]) WSC[key] = ((WORDS as unknown as Words)[key] ?? []).flatMap(([w, f]) => w.split('-').filter(Boolean).map((p) => [p, f] as [string, number]));
  return WSC[key];
};

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;




// ---------- the box strip: n boxes (140 px), the last one green ----------
const BW = 140, BG = 20;
type BTag = { i: number; text: string; at: number; end?: number; color?: string };
type BoxProps = {
  cx: number; y: number; n?: number; scale?: number; start?: number; end?: number;
  vals?: string[]; valAt?: number[]; grey?: number; glow?: number;
  over?: [number, string, number, number, string?][]; tags?: BTag[];
};
const boxCx = (cx: number, sc: number, n: number, i: number) => cx - ((n * BW + (n - 1) * BG) * sc) / 2 + i * (BW + BG) * sc + (BW * sc) / 2;
const Boxes: React.FC<BoxProps> = ({ cx, y, n = 6, scale = 1, start = -99, end = INF, vals = [], valAt = [], grey = INF, glow = INF, over = [], tags = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const left0 = cx - ((n * BW + (n - 1) * BG) * scale) / 2;
  const sz = BW * scale;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const ov = over.find(([k, , a, b]) => k === i && f >= a && f < b);
        const shown = ov ? ov[1] : valAt[i] !== undefined && f >= valAt[i] ? vals[i] ?? '' : '';
        const last = i === n - 1;
        const unknown = shown === '?';
        const gr = !ov && f >= grey && i < n - 2;
        const gl = last && f >= glow ? 8 + 10 * Math.sin(f / 6) : 0;
        const col = ov && ov[4] ? ov[4] : gr ? MET : unknown ? VIO : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: left0 + i * (BW + BG) * scale, top: y, width: sz, height: sz, boxSizing: 'border-box', borderRadius: 22 * scale, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 96 * scale, fontWeight: 900, fontStyle: unknown ? 'italic' : 'normal', color: col,
            background: last ? C.primarySoft : unknown ? VT : shown === '' ? '#fff' : gr ? '#f4f5f9' : NEU,
            border: `${Math.max(3, 6 * scale)}px ${shown === '' ? 'dashed' : 'solid'} ${last ? GRN : unknown ? VIO : '#cfd4e2'}`,
            boxShadow: last ? `0 0 ${gl}px ${GRN}` : 'none' }}>
            {shown}
          </div>
        );
      })}
      {tags.map((tg, k) => {
        if (f < tg.at || f >= (tg.end ?? INF)) return null;
        const p = ease(f, tg.at, 8) * (1 - ease(f, (tg.end ?? INF) - 7, 7));
        return <div key={k} style={{ position: 'absolute', left: boxCx(cx, scale, n, tg.i), top: y + sz + 8, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: tg.color ?? GRN, opacity: p }}>{tg.text}</div>;
      })}
    </div>
  );
};

const NumCard: React.FC<{ x: number; y: number; w?: number; h?: number; text: string; start: number; tag?: string; tagAt?: number; size?: number; color?: string }> = ({ x, y, w = 300, h = 170, text, start, tag, tagAt = start, size = 110, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: text === '?' ? VT : '#fff', border: `6px solid ${text === '?' ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size, fontWeight: 900, fontStyle: text === '?' ? 'italic' : 'normal', color: text === '?' ? VIO : color, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>{text}</div>
      {tag && f >= tagAt && <div style={{ position: 'absolute', left: x, top: y + h + 14, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 900, opacity: ease(f, tagAt, 8) }}>{tag}</div>}
    </>
  );
};

// ---------- question card and the lettered choice chips ----------
// like ui.tsx Mark but with a constant font weight, so the card never re-wraps when a phrase lights up
const HL: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <HL on={on}>{children}</HL>;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; appear?: number; n?: number; lim?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, appear = -99, n = 18, lim = '1,000,000' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, appear, 10) }}>
      How many positive integers {mk(m1, `less than ${lim}`)} have {mk(m2, 'digit sum 9')} and are {mk(m3, `divisible by ${n}`)}?
    </div>
  );
};
const CHOICES = ['715', '1001', '1176', '1206', '1211'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; appear?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, appear = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, appear, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- dots and dividers ----------
const Divider: React.FC<{ x: number; y: number; start: number; end?: number; h?: number; drop?: number }> = ({ x, y, start, end = INF, h = 104, drop = 200 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 9, top: y - h / 2 - (1 - Math.min(1, pop(f, start))) * drop, width: 18, height: h, borderRadius: 9, background: VIO, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(123,97,255,0.4)' }} />;
};

// ---------- running-total table (rows = digits 1..5, columns = totals 0..9) ----------
const RV = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 3, 6, 10, 15, 21, 28, 36, 45, 55], [1, 4, 10, 20, 35, 56, 84, 120, 165, 220], [1, 5, 15, 35, 70, 126, 210, 330, 495, 715], [1, 6, 21, 56, 126, 252, 462, 792, 1287, 2002]];
const RX = 380, RCW = 140;
const rcx = (c: number) => RX + c * RCW + RCW / 2;
type RTProps = { rows: number[]; hy: number; hh?: number; rh?: number; hdr: number; cellAt: (r: number, c: number) => number; glow?: [number, number, number, number][]; target?: [number, number, number]; rowHdr?: boolean; end?: number };
const RunTable: React.FC<RTProps> = ({ rows, hy, hh = 90, rh = 100, hdr, cellAt, glow = [], target, rowHdr = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < hdr || f >= end) return null;
  const ry = (k: number) => hy + hh + k * rh;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, hdr, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 120, top: hy, width: 260, height: hh, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>total</div>
      {Array.from({ length: 10 }, (_, c) => (
        <div key={c} style={{ position: 'absolute', left: RX + c * RCW, top: hy, width: RCW, height: hh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO }}>{c}</div>
      ))}
      {rows.map((r, k) => (
        <div key={r}>
          {rowHdr && <div style={{ position: 'absolute', left: 120, top: ry(k), width: 260, height: rh, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{r} {r === 1 ? 'digit' : 'digits'}</div>}
          {Array.from({ length: 10 }, (_, c) => {
            const a = cellAt(r, c);
            const gl = glow.some(([gr, gc, ga, gb]) => gr === r && gc === c && f >= ga && f < gb);
            const shown = f >= a;
            const p = ease(f, a, 8);
            return (
              <div key={c} style={{ position: 'absolute', left: RX + c * RCW + 4, top: ry(k) + 4, width: RCW - 8, height: rh - 8, boxSizing: 'border-box', borderRadius: 16, background: gl ? 'rgba(245,159,10,0.18)' : '#fff', border: `4px solid ${gl ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: String(RV[r - 1][c]).length > 3 ? 48 : 52, fontWeight: 900, color: gl ? C.ink : r === 5 && c === 9 ? OK : C.ink }}>
                {shown && <span style={{ opacity: p, transform: `scale(${gl && RV[r - 1][c] < 1000 ? 1.12 : 1})`, display: 'inline-block' }}>{RV[r - 1][c]}</span>}
              </div>
            );
          })}
        </div>
      ))}
      {target && f >= target[2] && rows.includes(target[0]) && (
        <div style={{ position: 'absolute', left: RX + target[1] * RCW - 2, top: ry(rows.indexOf(target[0])) - 2, width: RCW + 4, height: rh + 4, boxSizing: 'border-box', borderRadius: 18, border: `7px solid ${VIO}`, opacity: ease(f, target[2], 10) }} />
      )}
    </div>
  );
};
const spread = (a: number, b: number, k: number, n: number) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1));

// ---------- case table: last digit | other five add to (or spots) | ways ----------
type CCell = { at: number; node: React.ReactNode; pulse?: number };
type CRow = { at: number; c2?: CCell; c3?: CCell; hl?: [number, number][] };
const CWD = [300, 520, 280];
const CaseT: React.FC<{ x?: number; hy: number; y0: number; rh: number; heads: [string, string, string]; hdr: number; rows: CRow[]; end?: number }> = ({ x = 100, hy, y0, rh, heads, hdr, rows, end = INF }) => {
  const f = useCurrentFrame();
  const W = CWD[0] + CWD[1] + CWD[2];
  const ctr = [x + CWD[0] / 2, x + CWD[0] + CWD[1] / 2, x + CWD[0] + CWD[1] + CWD[2] / 2];
  const cell = (c: CCell | undefined, k: number, col: number) => {
    if (!c || f < c.at) return null;
    const pl = c.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - c.pulse) / 22)));
    return <div key={col} style={{ position: 'absolute', left: ctr[col], top: y0 + k * rh, height: rh - 12, transform: `translateX(-50%) scale(${1 + 0.2 * pl}) translateY(${(1 - ease(f, c.at, 10)) * 14}px)`, opacity: ease(f, c.at, 8), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{c.node}</div>;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {heads.map((t, i) => <div key={i} style={{ position: 'absolute', left: ctr[i], top: hy, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, hdr, 10) }}>{t}</div>)}
      {rows.map((r, k) => {
        if (f < r.at) return null;
        const h = (r.hl ?? []).some(([a, b]) => f >= a && f < b);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: y0 + k * rh, width: W, height: rh - 12, boxSizing: 'border-box', borderRadius: 20, background: h ? 'rgba(245,159,10,0.12)' : '#fff', border: `4px solid ${h ? AMB : C.line}`, opacity: ease(f, r.at, 8) }} />
            <div style={{ position: 'absolute', left: ctr[0], top: y0 + k * rh, height: rh - 12, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, r.at, 8) }}>{k * 2}</div>
            {cell(r.c2, k, 1)}
            {cell(r.c3, k, 2)}
          </div>
        );
      })}
    </div>
  );
};
const CNT = (v: string | number, color = OK) => <span style={{ fontSize: 64, fontWeight: 900, color }}>{v}</span>;
const CNTV = (v: string | number) => <span style={{ fontSize: 64, fontWeight: 900, color: OK }}>{v} <span style={{ fontSize: 56 }}>✓</span></span>;
const GREY = (v: string | number) => <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>{v}</span>;

const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; text: string }> = ({ from, to, start, dur = 26, text }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const k = ease(f, start, dur);
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * k, top: from[1] + (to[1] - from[1]) * k, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>{text}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  return (
    <>
      <NumCard x={420} y={280} text="18" start={w('eighteen')} tag="sum = 9" tagAt={w('works')} />
      <NumCard x={800} y={280} text="108" start={w('one hundred eight')} tag="sum = 9" tagAt={w('one hundred eight') + 14} />
      <NumCard x={1180} y={280} text="?" start={w('how many')} />
      <NumCard x={1560} y={280} text="?" start={w('how many') + 10} />
      <Chip x={960} y={600} center start={w('below a million')} color={VIO} size={64}>below 1,000,000</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const sg = (WORDS as unknown as Record<string, number[][]>)['question:3:segs'];
  const L3 = at(scene, 3);
  const pulses = sg.slice(1, 6).map(([a]) => L3 + a);
  return (
    <>
      <QCard y={150} w={1800} sz={50} m1={wf(scene, 1, 'less than')} m2={wf(scene, 2, 'digit sum')} m3={wf(scene, 2, 'divisible by')} />
      <ChoiceRow x={60} y={380} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={322} size={48} />
      <NumCard x={260} y={450} w={360} h={190} text="108" start={w(0, 'one hundred eight')} size={120} />
      <Eq x={560} y={460} start={w(0, 'one plus')} tex={T`1 + 0 + 8 = 9`} size={88} />
      <Label x={560} y={572} center={false} start={w(0, 'digit sum nine')} size={52} color={VIO}>digit sum 9</Label>
      <Eq x={560} y={640} start={w(1, 'six')} tex={T`108 = 6 \times 18`} size={80} />
      <Label x={560} y={740} center={false} start={w(1, 'nothing')} size={52} color={GRN}>nothing left over</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={440} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const dg = sq(scene, 3, 'zero two four six eight', 'even');
  return (
    <>
      <Eq x={960} y={190} center start={w(0, 'eighteen is')} tex={T`18 = 2 \times 9`} size={100} />
      <Label x={960} y={330} start={w(0, 'no factor')} size={52} color={C.muted}>2 and 9 share no factor bigger than 1</Label>
      <Chip x={540} y={450} center start={w(1, 'both two', 1)} end={w(3, 'even')} color={VIO} soft size={56}>divisible by 2</Chip>
      <Chip x={1380} y={450} center start={w(1, 'and nine', 1)} end={w(2, 'divisible by nine')} color={GRN} soft size={56}>divisible by 9</Chip>
      <Chip x={1380} y={450} center start={w(2, 'divisible by nine')} color={GRN} size={56}>divisible by 9 ✓</Chip>
      <Label x={1380} y={560} start={w(2, 'digit sum')} size={52} weight={800} color={GRN}>digit sum 9</Label>
      <Chip x={540} y={450} center start={w(3, 'even')} color={VIO} size={56}>last digit: even</Chip>
      {[0, 2, 4, 6, 8].map((d, i) => <Chip key={d} x={275 + i * 110} y={600} start={dg[i]} color={GRN} size={64}>{d}</Chip>)}
    </>
  );
};

// ---------- solution 1: fix the last digit ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const k = ease(f, L2, 24);
  const cx = 960 + (1515 - 960) * k, y = 190 + (170 - 190) * k, sc = 1 + (0.6 - 1) * k;
  const fill = w(0, 'fill');
  const vAt = [fill, fill + 7, fill + 14, fill + 21, w(1, 'one'), w(1, 'eight')];
  const z = w(2, 'is zero', 1), t2 = w(2, "it's two"), f4 = w(3, 'four'), f6 = w(3, 'six'), f8 = w(3, 'eight');
  const rows: CRow[] = [
    { at: z, c2: { at: w(2, 'add to nine', 2), node: GREY(9) }, hl: [[z, t2]] },
    { at: t2, c2: { at: w(2, 'add to seven', 2), node: GREY(7) }, hl: [[t2, L3]] },
    { at: f4, c2: { at: w(3, 'leaves five', 1), node: GREY(5) }, hl: [[f4, f6]] },
    { at: f6, c2: { at: w(3, 'leaves three', 1), node: GREY(3) }, hl: [[f6, f8]] },
    { at: f8, c2: { at: w(3, 'just one', 1), node: GREY(1) }, hl: [[f8, INF]] },
  ];
  return (
    <>
      <Boxes cx={cx} y={y} scale={sc} start={w(0, 'six boxes')} vals={['0', '0', '0', '0', '1', '8']} valAt={vAt} grey={w(1, 'every')} glow={w(0, 'six boxes')}
        over={[0, 1, 2, 3, 4].map((i): [number, string, number, number] => [i, '?', L2, INF]).concat([[5, '0', z, t2], [5, '2', t2, f4], [5, '4', f4, f6], [5, '6', f6, f8], [5, '8', f8, INF]]).map((o) => (o[1] === '?' ? o : [...o, GRN]) as [number, string, number, number, string?])}
        tags={[{ i: 2, text: 'other five', at: w(2, 'other five'), color: C.ink }, { i: 5, text: 'last digit', at: w(2, 'last digit') }]} />
      <Label x={1470} y={225} center={false} start={w(1, 'eight')} end={L2} size={80} weight={900} color={OK}>= 18</Label>
      <CaseT hy={165} y0={245} rh={88} heads={['last digit', 'other five add to', 'ways']} hdr={w(2, 'last digit')} rows={rows} />
    </>
  );
};

// ---------- solution 1: the running-total table ----------
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L = (i: number) => at(scene, i);
  const t: number[][] = Array.from({ length: 6 }, () => Array(10).fill(INF));
  const e1 = w(1, 'every'), e1b = w(1, 'one way');
  for (let c = 0; c < 10; c++) t[1][c] = spread(e1, e1b, c, 10);
  t[2][3] = w(3, 'four ways');
  const [a1, a2, a3] = sq(scene, 5, 'one two three', 'row');
  [a1, a2, a3].forEach((v, c) => { t[2][c] = v; });
  for (let c = 4; c < 9; c++) t[2][c] = spread(w(5, 'so on'), w(5, 'up to') , c - 4, 5);
  t[2][9] = w(5, 'ten');
  const b = sq(scene, 6, 'one three six ten', 'goes');
  b.forEach((v, c) => { t[3][c] = v; });
  for (let c = 4; c < 9; c++) t[3][c] = spread(b[3] + 8, w(6, 'up to') + 4, c - 4, 5);
  t[3][9] = w(6, 'fifty five');
  for (let c = 0; c < 9; c++) t[4][c] = spread(w(7, 'same way'), w(7, 'end at'), c, 9);
  t[4][9] = w(7, 'two hundred twenty');
  for (let c = 0; c < 9; c++) t[5][c] = spread(w(7, 'and five') + 4, w(7, 'seven hundred') - 4, c, 9);
  t[5][9] = w(7, 'seven hundred fifteen');
  const newD = sq(scene, 2, 'zero one two three', 'be');
  const oldD = sq(scene, 3, 'three two one zero', 'leaves');
  const cx = (c: number) => rcx(c);
  const cellAt = (r: number, c: number) => t[r]?.[c] ?? INF;
  const sweep = ease(f, w(4, 'from'), w(4, 'column') - w(4, 'from') + 10);
  return (
    <>
      <RunTable rows={[1, 2, 3, 4, 5]} hy={180} hdr={0} cellAt={cellAt} target={[5, 9, w(0, 'nine')]}
        glow={[
          [1, 3, w(1, 'total of three'), L(2)],
          [1, 0, w(3, 'one way'), L(4) + 40], [1, 1, w(3, 'one way'), L(4) + 40], [1, 2, w(3, 'one way'), L(4) + 40], [1, 3, w(3, 'one way'), L(4) + 40],
          [2, 3, w(4, 'column'), L(5)], [4, 9, t[4][9], t[4][9] + 40], [5, 9, t[5][9], INF],
        ]} />
      {/* L2-L3: new and old digit chips on a panel over the still empty rows 3 to 5 */}
      <Card x={100} y={476} w={1700} h={300} start={newD[0] - 10} end={L(4)} color={VIO} />
      <Label x={140} y={518} center={false} start={newD[0]} end={L(4)} size={52} weight={800} color={VIO}>new digit</Label>
      <Label x={140} y={648} center={false} start={oldD[0]} end={L(4)} size={52} weight={800} color={GRN}>old digit</Label>
      {[0, 1, 2, 3].map((c) => <Chip key={`n${c}`} x={cx(c)} center y={510} start={newD[c]} end={L(4)} color={VIO} size={52}>{c}</Chip>)}
      {[0, 1, 2, 3].map((c) => <Chip key={`o${c}`} x={cx(c)} center y={640} start={oldD[c]} end={L(4)} color={GRN} size={52}>{3 - c}</Chip>)}
      <Label x={1010} y={582} center={false} start={oldD[3]} end={L(4)} size={56} weight={800} color={C.muted}>each pair adds to 3</Label>
      {/* L4: bracket sweeps row 1 up to column 3, then the 4 below lights up */}
      {f >= w(4, 'from') && f < L(5) && (
        <>
          <div style={{ position: 'absolute', left: RX, top: 270, width: 560 * sweep, height: 100, boxSizing: 'border-box', borderRadius: 18, border: `7px solid ${VIO}`, background: VT, opacity: 1 - ease(f, L(5) - 8, 8) }} />
        </>
      )}
    </>
  );
};

// ---------- solution 1: read the five-digit row ----------
const Read: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const cols = [9, 7, 5, 3, 1];
  const vals = ['715', '330', '126', '35', '5'];
  const tm = [w(0, 'nine gives', 0), w(0, 'seven gives', 0), w(1, 'five gives'), w(1, 'three gives'), w(1, 'one gives')];
  const rowY = (k: number) => 445 + k * 76;
  const x0 = 100;
  const wy = x0 + CWD[0] + CWD[1] + CWD[2] / 2;
  return (
    <>
      <RunTable rows={[5]} hy={180} hdr={0} cellAt={() => 0} glow={cols.map((c, k): [number, number, number, number] => [5, c, tm[k], INF])} />
      <CaseT hy={372} y0={435} rh={76} heads={['last digit', 'other five add to', 'ways']} hdr={0}
        rows={[0, 1, 2, 3, 4].map((k): CRow => ({ at: 0, c2: { at: 0, node: GREY(cols[k]) }, c3: { at: tm[k] + 26, node: CNT(vals[k]), pulse: tm[k] + 26 } }))} />
      {cols.map((c, k) => <Fly key={k} from={[rcx(c), 320]} to={[wy, rowY(k) + 26]} start={tm[k] + 2} text={vals[k]} />)}
    </>
  );
};

// ---------- solution 1: add them up ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const ts = [w(0, 'seven hundred fifteen'), w(0, 'three hundred thirty'), w(0, 'one hundred twenty six'), w(0, 'thirty five'), w(0, 'and five', 1)];
  const nums = ['715', '330', '126', '35', '5'];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        {nums.map((n, i) => {
          const p = ease(f, ts[i], 8);
          const pl = 1 + 0.15 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ts[i]) / 20)));
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start' }}>
              {i > 0 && <div style={{ width: 70, textAlign: 'center', fontSize: 90, fontWeight: 800, color: C.muted, opacity: p }}>+</div>}
              <div style={{ width: 230, textAlign: 'center', opacity: p, transform: `scale(${pl})` }}>
                <div style={{ fontSize: 100, fontWeight: 900, color: OK, lineHeight: 1.1 }}>{n}</div>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>ends in {i * 2}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Label x={960} y={420} start={L1 + 20} end={L2} size={120} weight={900} color={C.muted}>= ?</Label>
      <Label x={960} y={400} start={L2} size={150} weight={900} color={OK}>= 1211</Label>
      <ChoiceRow x={60} y={680} size={56} greenAt={L2 + 3} />
      <Confetti x={960} y={470} start={L2 + 4} seed={5} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: dots and dividers ----------
const SX = (s: number) => 250 + 110 * s;
const YR = 400;
const ARR0 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const ARR1 = [0, 1, 3, 5, 6, 7, 9, 10, 12], DV1 = [2, 4, 8, 11];
const ARR2 = [0, 1, 2, 5, 6, 8, 9, 10, 12], DV2 = [3, 4, 7, 11];
const Sol2Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L3 = at(scene, 3);
  const tDiv = w(1, 'dividers'), tSlide = w(2, 'side by side');
  const e1 = ease(f, tDiv + 14, 18), e2 = ease(f, tSlide, 20);
  const dotT = (j: number) => w(0, 'picture') + 10 + j * 5;
  const dotSlot = (j: number) => ARR0[j] + (ARR1[j] - ARR0[j]) * e1 + (ARR2[j] - ARR1[j]) * e2;
  const divSlot = (k: number) => DV1[k] + (DV2[k] - DV1[k]) * e2;
  const slots = w(3, 'thirteen spots');
  return (
    <>
      <Chip x={100} y={165} start={w(0, 'each case')} color={GRN} soft size={56}>last digit 0</Chip>
      {/* 13 spots */}
      {Array.from({ length: 13 }, (_, s) => {
        if (f < slots) return null;
        const hold = DV2.includes(s) && f >= w(3, 'four of those');
        return <div key={s} style={{ position: 'absolute', left: SX(s) - 48, top: YR - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 16, background: hold ? VT : NEU, border: `5px solid ${hold ? VIO : '#cfd4e2'}`, opacity: ease(f, slots, 10), zIndex: 0 }} />;
      })}
      {ARR0.map((_, j) => {
        if (f < dotT(j)) return null;
        return <div key={j} style={{ position: 'absolute', left: SX(dotSlot(j)) - 30, top: YR - 30, width: 60, height: 60, borderRadius: '50%', background: BLU, transform: `scale(${Math.min(1, pop(f, dotT(j)))})`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }} />;
      })}
      {[0, 1, 2, 3].map((k) => <Divider key={k} x={SX(divSlot(k))} y={YR} start={tDiv + k * 6} />)}
      <Eq x={960} y={640} center start={w(1, 'five digits')} end={tSlide + 24} tex={T`2 + 1 + 3 + 2 + 1 = 9`} size={76} />
      <Eq x={960} y={640} center start={tSlide + 40} end={L3} tex={T`3 + 0 + 2 + 3 + 1 = 9`} size={76} />
      <Label x={SX(3.5)} y={272} start={w(2, 'empty group')} end={L3} size={52} weight={800} color={VIO}>empty group = 0</Label>
      <EqSplit x={960} y={640} center parts={[[T`9`, w(3, 'nine')], [T`{}+ 4`, w(3, 'four dividers')], [T`{}= 13`, w(3, 'thirteen')]]} size={84} lastColor={OK} />
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L = (i: number) => at(scene, i);
  const pk = [w(0, 'thirteen'), w(0, 'twelve'), w(0, 'eleven'), w(0, 'ten')];
  const picks = [3, 4, 7, 11];
  const sp = sq(scene, 2, 'eleven nine seven five', 'other');
  const c = [w(3, 'three hundred thirty'), w(3, 'one hundred twenty six'), w(3, 'thirty five'), w(3, 'and five', 1)];
  const rows: CRow[] = [
    { at: L(2), c2: { at: L(2), node: GREY(13) }, c3: { at: w(2, 'seven hundred fifteen') + 10, node: CNTV(715), pulse: w(2, 'again') }, hl: [[w(2, 'again'), sp[0]]] },
    { at: sp[0] - 6, c2: { at: sp[0], node: GREY(11) }, c3: { at: c[0], node: CNTV(330), pulse: c[0] } },
    { at: sp[1] - 6, c2: { at: sp[1], node: GREY(9) }, c3: { at: c[1], node: CNTV(126), pulse: c[1] } },
    { at: sp[2] - 6, c2: { at: sp[2], node: GREY(7) }, c3: { at: c[2], node: CNTV(35), pulse: c[2] } },
    { at: sp[3] - 6, c2: { at: sp[3], node: GREY(5) }, c3: { at: c[3], node: CNTV(5), pulse: c[3] } },
  ];
  return (
    <>
      <Win from={0} to={L(2)}>
        <EqSplit x={100} y={190} parts={[[T`13`, pk[0]], [T`{}\times 12`, pk[1]], [T`{}\times 11`, pk[2]], [T`{}\times 10`, pk[3]], [T`{}\div 24`, w(1, 'divide')]]} size={84} />
        {Array.from({ length: 13 }, (_, s) => {
          const k = picks.indexOf(s);
          const on = k >= 0 && f >= pk[k];
          return <div key={s} style={{ position: 'absolute', left: SX(s) - 40, top: 560, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 16, background: on ? VT : NEU, border: `5px solid ${on ? VIO : '#cfd4e2'}` }} />;
        })}
        {[0, 1, 2, 3].map((k) => <Divider key={k} x={1360 + k * 80} y={340} start={w(1, 'dividers') + k * 5} end={L(2)} />)}
        <Label x={1440} y={430} start={w(1, 'look alike')} end={L(2)} size={52} weight={800} color={VIO}>look alike</Label>
        <Eq x={100} y={700} start={w(1, 'twenty four')} tex={T`4 \times 3 \times 2 \times 1 = 24`} size={64} />
      </Win>
      <CaseT hy={165} y0={250} rh={88} heads={['last digit', 'spots', 'ways']} hdr={L(2)} rows={rows} />
      <Chip x={100} y={715} start={w(4, 'at most')} end={L(5)} color={GRN} soft size={56}>at most 9 dots</Chip>
      <Chip x={700} y={715} start={w(4, 'no digit')} end={L(5)} color={VIO} soft size={56}>no digit past 9</Chip>
      <Chip x={100} y={715} start={w(5, 'lots')} color={VIO} soft size={56}>lots of digits: a long table</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; color?: string }> = ({ start, end, color }) => <Card x={60} y={150} w={1800} h={660} start={start} end={end} color={color} />;
const Head: React.FC<{ letter: string; v: string; start: number; end: number; strikeAt?: number; color?: string }> = ({ letter, v, start, end, strikeAt, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 100, top: 180, width: 330, height: 88, borderRadius: 999, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {letter} · {v}
      {strikeAt !== undefined && <Strike x={30} y={42} w={270} start={strikeAt} />}
    </div>
  );
};
const DigitTile: React.FC<{ x: number; y: number; d: string; start: number; end: number; lit?: boolean; flash?: number; bad?: number; w?: number }> = ({ x, y, d, start, end, lit = false, flash, bad, w = 260 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fl = flash === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 30)));
  const on = lit || fl > 0.05;
  const rd = bad !== undefined && f >= bad;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', borderRadius: 24, background: rd ? '#fde8e8' : on ? C.primarySoft : NEU, border: `6px solid ${rd ? RED : on ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: rd ? RED : C.ink, opacity: ease(f, start, 8), transform: `scale(${1 + 0.1 * fl})` }}>
      {d}{rd && <span style={{ position: 'absolute', right: 12, top: -8, fontSize: 64, color: RED }}>✗</span>}
    </div>
  );
};
const BARS = [715, 495, 330, 210, 126, 70, 35, 15, 5, 1];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const aT = sq(scene, 0, 'two four six eight', 'but');
  const counts = ['715', '330', '126', '35', '5'];
  const tile = (i: number) => 140 + i * 340;
  const lineTiles = (from: number, to: number, bad: number, badAt: number, skipAt: number, skipText: string, eq: string, eqAt: number) => (
    <>
      {[0, 2, 4, 6, 8].map((d, i) => (
        <div key={d}>
          <DigitTile x={tile(i)} y={330} d={String(d)} start={from} end={to} bad={i === bad ? badAt : undefined} />
          <Label x={tile(i) + 130} y={500} start={from + 6} end={to} size={72} weight={900} color={i === bad && f >= badAt ? RED : OK}>{counts[i]}</Label>
        </div>
      ))}
      <Label x={tile(bad) + 130} y={590} start={skipAt} end={to} size={56} weight={900} color={RED}>{skipText}</Label>
      <Eq x={140} y={680} start={eqAt} end={to} tex={eq} size={76} />
    </>
  );
  const rowsAt = (r: number, c: number) => (r === 5 ? L[3] + 4 : r === 6 && c === 9 ? w(3, 'two thousand two') : INF);
  const bw = 100, bx = (i: number) => 260 + i * 150;
  const bT = (i: number) => w(5, 'smaller') + i * 7;
  return (
    <>
      {/* A: 715 */}
      <TrapCard start={0} end={L[1]} />
      <Head letter="A" v="715" start={0} end={L[1]} strikeAt={L[1] - 36} />
      <Label x={140} y={296} center={false} start={w(0, 'zero case')} end={L[1]} size={52} weight={800} color={C.muted}>last digit</Label>
      {[0, 2, 4, 6, 8].map((d, i) => (
        <div key={d}>
          <DigitTile x={tile(i)} y={375} d={String(d)} start={w(0, 'zero case')} end={L[1]} lit={i === 0} flash={i === 0 ? undefined : aT[i - 1]} />
          {i === 0 && <Label x={tile(0) + 130} y={550} start={w(0, 'zero case')} end={L[1]} size={80} weight={900} color={OK}>715</Label>}
          {i > 0 && <Label x={tile(i) + 130} y={562} start={aT[i - 1] + 4} end={L[1]} size={52} weight={900} color={RED}>forgotten</Label>}
        </div>
      ))}
      {/* C: 1176 */}
      <TrapCard start={L[1]} end={L[2]} />
      <Head letter="C" v="1176" start={L[1]} end={L[2]} strikeAt={L[2] - 36} />
      {lineTiles(L[1], L[2], 3, w(1, 'digit six', 2), w(1, 'skips'), '35 skipped', T`1211 - 35 = 1176`, w(1, 'skips'))}
      {/* D: 1206 */}
      <TrapCard start={L[2]} end={L[3]} />
      <Head letter="D" v="1206" start={L[2]} end={L[3]} strikeAt={L[3] - 36} />
      {lineTiles(L[2], L[3], 4, w(2, 'digit eight', 2), w(2, 'skips'), '5 skipped', T`1211 - 5 = 1206`, w(2, 'skips'))}
      <Chip x={1050} y={685} start={w(2, 'eighteen')} end={L[3]} color={RED} soft size={52}>18 ends in 8: lost</Chip>
      {/* B: 1001 */}
      <TrapCard start={L[3]} end={L[5]} />
      <Head letter="B" v="1001" start={L[3]} end={L[5]} strikeAt={L[5] - 36} />
      <Win from={L[3]} to={L[5]}>
        <RunTable rows={[5, 6]} hy={290} hh={80} rh={100} hdr={L[3]} cellAt={rowsAt} glow={[[6, 9, w(3, 'two thousand two'), L[5]]]} />
      </Win>
      <Label x={380} y={600} center={false} start={w(4, 'every number')} end={L[5]} size={52} weight={800} color={C.muted}>all of them, even or odd</Label>
      <Eq x={380} y={665} start={w(4, 'half')} end={L[5]} tex={T`2002 \div 2 = 1001`} size={80} />
      {/* the evens win */}
      <TrapCard start={L[5]} end={scene.frames} color={OK} />
      <Head letter="E" v="1211" start={L[6]} end={scene.frames} color={OK} />
      {BARS.map((v, i) => {
        if (f < bT(i)) return null;
        const h = v * 0.5 * ease(f, bT(i), 16);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: bx(i), top: 722 - h, width: bw, height: h, borderRadius: '12px 12px 0 0', background: i % 2 === 0 ? OK : '#c3c8d6' }} />
            <div style={{ position: 'absolute', left: bx(i), top: 726, width: bw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: i % 2 === 0 ? OK : C.muted, opacity: ease(f, bT(i), 8) }}>{i}</div>
          </div>
        );
      })}
      <Label x={1200} y={490} start={bT(9)} size={52} weight={800} color={C.muted}>ways for each last digit</Label>
      <Label x={1200} y={235} start={w(6, 'one thousand two hundred eleven')} size={96} weight={900} color={OK}>1211 even</Label>
      <Label x={1200} y={355} start={w(6, 'only')} size={96} weight={900} color={C.muted}>791 odd</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Boxes n={5} cx={960} y={170} start={wf(scene, 0, 'your turn')} vals={[]} valAt={[]} />
    <Chip x={960} y={350} center start={wf(scene, 0, 'one hundred thousand')} color={VIO} size={64}>below 100,000</Chip>
    <QCard y={500} w={1800} sz={52} lim="100,000" n={45} appear={at(scene, 1)} m1={at(scene, 1) + 12} m2={wf(scene, 1, 'digit sum')} m3={wf(scene, 1, 'divisible by')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} lim="100,000" n={45} />
    <Boxes n={5} cx={700} y={440} scale={0.8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const z5 = sq(scene, 1, 'zero five', 'must be');
  const t220 = w(3, 'two hundred twenty'), t35 = w(3, 'thirty five');
  const cellAt = (r: number, c: number) => (r !== 4 ? INF : c === 9 ? t220 : c === 4 ? t35 : L2 + 10 + c * 3);
  const bs = { cx: 640, y: 400, sc: 0.8 };
  return (
    <>
      <Eq x={100} y={165} start={w(0, 'forty five')} tex={T`45 = 5 \times 9`} size={84} />
      <Chip x={720} y={185} start={w(0, 'digit sum')} end={w(0, 'covers')} color={GRN} soft size={56}>digit sum 9</Chip>
      <Chip x={720} y={185} start={w(0, 'covers')} color={GRN} size={56}>digit sum 9 covers the 9 ✓</Chip>
      <Boxes n={5} cx={bs.cx} y={bs.y} scale={bs.sc} start={w(1, 'divisible')} glow={w(1, 'last digit')}
        tags={[{ i: 2, text: '4 digits', at: w(2, 'four digit'), color: VIO }]} />
      <Chip x={boxCx(bs.cx, bs.sc, 5, 4) - 100} y={bs.y + 130} start={z5[0]} color={GRN} size={56}>0</Chip>
      <Chip x={boxCx(bs.cx, bs.sc, 5, 4) + 10} y={bs.y + 130} start={z5[1]} color={GRN} size={56}>5</Chip>
      <RunTable rows={[4]} hy={650} hh={70} rh={90} hdr={L2} cellAt={cellAt}
        glow={[[4, 9, w(3, 'nine'), INF], [4, 4, w(3, 'leaves four', 1), INF]]} />
      <Label x={1060} y={330} center={false} start={t220} size={52}>last digit 0: <span style={{ color: OK }}>220 ways</span></Label>
      <Label x={1060} y={410} center={false} start={t35} size={52}>last digit 5: <span style={{ color: OK }}>35 ways</span></Label>
      <Eq x={1060} y={505} start={w(4, 'two hundred')} end={L5} tex={T`220 + 35 = {}\,?`} size={84} />
      <Eq x={1060} y={505} start={L5} tex={T`220 + 35 = 255`} size={84} color={OK} />
      <Confetti x={1350} y={560} start={L5 + 6} seed={12} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const tr = w(1, 'running'); // the boxes stay until the two methods are named
  return (
    <>
      <Win from={0} to={tr}>
        <Label x={960} y={190} start={w(0, 'digit sum nine')} size={72} weight={900} color={GRN}>digit sum 9 means divisible by 9 for free</Label>
        <Boxes cx={960} y={340} start={w(0, 'big idea')} vals={[]} valAt={[]} glow={w(0, 'only the last')} tags={[{ i: 5, text: 'check this one', at: w(0, 'only the last') }]} />
      </Win>
      <Win from={tr} to={INF}>
        <Card x={100} y={190} w={800} h={430} start={w(1, 'running')} color={VIO} />
        <Label x={500} y={215} start={w(1, 'running')} size={60} weight={900} color={VIO}>running totals</Label>
        <Eq x={500} y={360} center start={w(1, 'running')} tex={T`1,\ 3,\ 6,\ 10,\ 15`} size={72} />
        <Card x={1020} y={190} w={800} h={430} start={w(1, 'dots')} color={GRN} />
        <Label x={1420} y={215} start={w(1, 'dots')} size={60} weight={900} color={GRN}>dots and dividers</Label>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ opacity: ease(f, w(1, 'dots'), 8), position: 'absolute', left: 1070 + i * 110 + (i > 1 ? 50 : 0) + (i > 3 ? 50 : 0), top: 395, width: 50, height: 50, borderRadius: '50%', background: BLU }} />)}
        <Divider x={1285} y={420} start={w(1, 'dividers')} h={110} drop={60} />
        <Divider x={1555} y={420} start={w(1, 'dividers') + 6} h={110} drop={60} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-split': Split,
  'sol1-table': Table,
  'sol1-read': Read,
  'sol1-total': Total,
  'sol2-dots': Sol2Dots,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): number cards with the same digit sum and a "?" card. No answer, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['All Below', <span key="m">a <span style={{ color: RED }}>Million</span></span>]}>
    <div style={{ display: 'grid', gridTemplateColumns: '300px 300px', gap: '24px 30px' }}>
      {['18', '108', '1008', '?'].map((n) => (
        <div key={n} style={{ textAlign: 'center' }}>
          <div style={{ height: 170, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, fontStyle: n === '?' ? 'italic' : 'normal', color: n === '?' ? VIO : C.ink, background: n === '?' ? VT : '#fff', border: `7px solid ${n === '?' ? VIO : '#cfd4e2'}`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{n}</div>
          <div style={{ display: 'inline-block', marginTop: 8, background: VIO, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900 }}>sum = 9</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
