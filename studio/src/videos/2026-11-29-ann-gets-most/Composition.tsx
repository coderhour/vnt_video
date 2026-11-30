import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-ann-gets-most';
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
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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
/** Value of the last [frame, value] pair at or before f (null before the first). */
const seq = <V,>(f: number, pairs: [number, V][]): V | null => {
  let v: V | null = null;
  for (const [t, x] of pairs) if (f >= t) v = x;
  return v;
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain 0.78x text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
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

/** Small round "=" (a tie) or ">" badge, inline. */
const EqBadge: React.FC<{ sym?: string; color?: string; size?: number }> = ({ sym = '=', color = AMB, size = 56 }) => (
  <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: color, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.85, fontWeight: 900, lineHeight: 1 }}>{sym}</span>
);

// ---------- kids and candies ----------
const NAMES = ['Ann', 'Ben', 'Cy', 'Dee'];
const HAIR = ['#f59f0a', '#7b4a2a', '#2b2b2b', '#ef4343'];
const CW = 300, CH = 270, CG = 30;
const ROW_W = 4 * CW + 3 * CG;
const CANDY = ['#f97316', '#ef4343', '#f59f0a', '#ec4899', '#facc15'];

const Face: React.FC<{ i: number }> = ({ i }) => (
  <svg width={86} height={86} viewBox="0 0 86 86">
    <circle cx={43} cy={46} r={32} fill="#ffd8a8" />
    <path d="M11 44 A32 32 0 0 1 75 44 Q60 28 43 30 Q26 28 11 44 Z" fill={HAIR[i]} />
    <circle cx={32} cy={50} r={4} fill="#333" />
    <circle cx={54} cy={50} r={4} fill="#333" />
    <path d="M32 62 Q43 71 54 62" stroke="#333" strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);
const Crown: React.FC = () => (
  <svg width={78} height={52} viewBox="0 0 78 52">
    <path d="M6 46 L2 10 L24 26 L39 4 L54 26 L76 10 L72 46 Z" fill={AMB} stroke="#d98200" strokeWidth={3} strokeLinejoin="round" />
    <circle cx={39} cy={34} r={5} fill="#fff" />
  </svg>
);

type KidVal = string | number | null;
/** The four kid cards. `vals` = what each card shows (null = empty plate). */
const KidRow: React.FC<{
  cx: number; y: number; scale?: number; start?: number; end?: number; vals?: KidVal[]; eq?: [number, number][]; ring?: { i: number; at: number; label: string } | null;
  raiseAnn?: number; crownAt?: number; qAt?: number; dy?: number;
}> = ({ cx, y, scale = 1, start = 0, end = INF, vals = [null, null, null, null], eq = [], ring = null, raiseAnn = 0, crownAt = INF, qAt = INF, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cp = f >= crownAt ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, (f - crownAt) / 24)) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - (ROW_W * scale) / 2, top: y + dy, width: ROW_W, height: CH + 80, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {NAMES.map((n, i) => {
        const v = vals[i];
        const ann = i === 0;
        const lift = ann ? -raiseAnn : 0;
        const rg = ring && ring.i === i && f >= ring.at;
        return (
          <div key={n} style={{ position: 'absolute', left: i * (CW + CG), top: 60 + lift, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 34, background: ann ? 'rgba(12,194,129,0.10)' : '#fff', border: `7px solid ${ann ? GRN : '#cfd4e2'}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {ann && (
              <div style={{ position: 'absolute', top: -46, left: CW / 2 - 39 - 7, transform: `scale(${cp})`, transformOrigin: '50% 100%' }}><Crown /></div>
            )}
            {ann && f >= qAt && (
              <div style={{ position: 'absolute', top: -140, left: 0, width: CW - 14, textAlign: 'center', fontSize: 100, fontWeight: 900, color: VIO, opacity: ease(f, qAt, 10), transform: `scale(${0.8 + 0.2 * ease(f, qAt, 12)})` }}>?</div>
            )}
            {scale >= 0.8 && <div style={{ marginTop: 14 }}><Face i={i} /></div>}
            <div style={{ fontSize: scale < 0.8 ? Math.round(50 / scale) : 56, fontWeight: 900, lineHeight: 1.1, marginTop: scale < 0.8 ? 14 : 0 }}>{n}</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {v === null ? (
                <div style={{ width: 72, height: 72, borderRadius: '50%', border: '5px dashed #c5cad8' }} />
              ) : (
                <div style={{ fontSize: 100, fontWeight: 900, color: ann ? GRN : C.ink, lineHeight: 1, transform: `scale(${0.85 + 0.15 * Math.min(1, ease(f, start, 6) + 1)})` }}>{v}</div>
              )}
            </div>
            {rg && <div style={{ position: 'absolute', inset: -14, borderRadius: 42, border: `7px dashed ${VIO}` }} />}
          </div>
        );
      })}
      {ring && f >= ring.at && (
        <div style={{ position: 'absolute', left: ring.i * (CW + CG) - 20, top: CH + 76, width: CW + 40, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>{ring.label}</div>
      )}
      {eq.map(([i, s]) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: i * (CW + CG) + CW + CG / 2 - 38, top: 60 + CH / 2 - 38, transform: `scale(${pop(f, s)})` }}><EqBadge size={76} /></div>
      ))}
    </div>
  );
};

const PILE_ROWS: Record<number, number[]> = { 10: [4, 3, 2, 1], 8: [3, 3, 2] };
/** One pile of n candies (a triangle), centred on (cx, cy). */
const Pile: React.FC<{ cx: number; cy: number; n: number; scale?: number; start?: number; end?: number }> = ({ cx, cy, n, scale = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const D = 58, DX = 66, DY = 54;
  const rows = PILE_ROWS[n];
  const dots: { x: number; y: number }[] = [];
  rows.forEach((cnt, r) => {
    for (let k = 0; k < cnt; k++) dots.push({ x: (k - (cnt - 1) / 2) * DX, y: -r * DY });
  });
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {dots.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: d.x - D / 2, top: d.y - D / 2, width: D, height: D, borderRadius: '50%', background: CANDY[i % CANDY.length], border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>
          <div style={{ position: 'absolute', left: 10, top: 8, width: 14, height: 14, borderRadius: '50%', background: 'rgba(255,255,255,0.6)' }} />
        </div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>The four kids share 8 identical candies. A kid may get none. In how many ways can they share the candies so that Ann gets more than each of the other three?</>
      ) : (
        <>{mk(m1, 'Ann, Ben, Cy and Dee')} share {mk(m2, '10 identical candies')}. {mk(m3, 'A kid may get none.')} In how many ways can they share the candies so that {mk(m4, 'Ann gets more than each of the other three')}?</>
      )}
    </div>
  );
};
const CHOICES = ['48', '63', '66', '72', '286'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the case table ----------
type Way = [number, number, 'g' | 'n'];
type TRow = { a: number; aAt?: number; left?: [number, number]; ways?: Way[]; hl?: [number, number]; hot?: number };
const RH = 62;
const Table: React.FC<{ x: number; y: number; rows: TRow[]; headAt?: number; leftHeadAt?: number; three?: boolean; end?: number }> = ({ x, y, rows, headAt = 0, leftHeadAt = INF, three = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  const CA = 250, CL = three ? 170 : 0, CWY = 190;
  const wx = x + CA + CL;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: CA, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>Ann gets</div>
      {three && f >= leftHeadAt && <div style={{ position: 'absolute', left: x + CA, top: y, width: CL, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, leftHeadAt, 8) }}>left</div>}
      <div style={{ position: 'absolute', left: wx, top: y, width: CWY, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>ways</div>
      <div style={{ position: 'absolute', left: x, top: y + 62, width: CA + CL + CWY, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, k) => {
        const ry = y + 74 + k * RH;
        const aa = r.aAt ?? -1;
        const w = r.ways ? seq(f, r.ways.map(([v, t, c]) => [t, [v, c, t] as [number, 'g' | 'n', number]] as [number, [number, 'g' | 'n', number]])) : null;
        const hl = r.hl && f >= r.hl[0] && f < r.hl[1];
        const hot = r.hot !== undefined && f >= r.hot && f < r.hot + 36 ? Math.sin(Math.PI * (f - r.hot) / 36) : 0;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: ry, width: CA + CL + CWY, height: RH - 6, borderRadius: 16, background: hl ? 'rgba(245,159,10,0.20)' : '#fff', border: `3px solid ${hl ? AMB : C.line}`, opacity: ease(f, aa, 8) }} />
            <div style={{ position: 'absolute', left: x, top: ry, width: CA, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, aa, 8), transform: `scale(${aa < 0 ? 1 : pop(f, aa)})` }}>{r.a}</div>
            {three && r.left && f >= r.left[1] && (
              <div style={{ position: 'absolute', left: x + CA, top: ry, width: CL, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, r.left[1])})` }}>
                <div style={{ background: 'rgba(123,97,255,0.16)', color: VIO, borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{r.left[0]}</div>
              </div>
            )}
            {w && (
              <div style={{ position: 'absolute', left: wx, top: ry, width: CWY, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, w[2])})` }}>
                <div style={{ background: w[1] === 'g' ? OK : '#d5d9e4', color: w[1] === 'g' ? '#fff' : '#555', borderRadius: 999, padding: '0 28px', fontSize: 50, fontWeight: 900, lineHeight: 1.1, minWidth: 90, textAlign: 'center' }}>{w[0]}</div>
              </div>
            )}
            {hot > 0 && <div style={{ position: 'absolute', left: wx + 14, top: ry - 4, width: CWY - 28, height: RH + 2, borderRadius: 999, border: `6px solid ${AMB}`, opacity: hot }} />}
          </div>
        );
      })}
    </div>
  );
};

/** "ways to share what's left" strip: left 0..6 over 1 3 6 10 15 21 28. */
const LOOK = [1, 3, 6, 10, 15, 21, 28];
const Lookup: React.FC<{ x: number; y: number; leftAt?: number[]; waysAt?: number[]; hot?: [number, number][]; start?: number; end?: number }> = ({
  x, y, leftAt = [0, 0, 0, 0, 0, 0, 0], waysAt = [0, 0, 0, 0, 0, 0, 0], hot = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const CELL = 120;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: -20, top: -10, width: 160 + CELL * 7 + 40, height: 132, borderRadius: 24, background: '#fff', border: `3px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, fontSize: 48, fontWeight: 900, color: VIO }}>left</div>
      <div style={{ position: 'absolute', left: 0, top: 62, fontSize: 48, fontWeight: 900, color: C.ink }}>ways</div>
      {LOOK.map((v, k) => {
        const h = hot.find(([i, t]) => i === k && f >= t && f < t + 40);
        const hp = h ? Math.sin(Math.PI * (f - h[1]) / 40) : 0;
        return (
          <div key={k}>
            {hp > 0 && <div style={{ position: 'absolute', left: 150 + k * CELL + 4, top: -6, width: CELL - 8, height: 130, borderRadius: 18, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.16)', opacity: hp }} />}
            <div style={{ position: 'absolute', left: 150 + k * CELL, top: 0, width: CELL, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, leftAt[k], 8) }}>{k}</div>
            <div style={{ position: 'absolute', left: 150 + k * CELL, top: 62, width: CELL, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, opacity: ease(f, waysAt[k], 8), transform: `scale(${waysAt[k] > 0 ? 0.8 + 0.2 * pop(f, waysAt[k]) : 1})` }}>{v}</div>
          </div>
        );
      })}
    </div>
  );
};
const LK_X = 800, LK_Y = 722;

// ---------- number chips (patterns) ----------
const DR = 36;
const PatRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number }> = ({ x, y, digits, starts, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 12), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)),
            background: d === 0 ? '#9aa2b4' : color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Pile cx={960} cy={380} n={10} />
      <Chip x={1300} y={250} start={wf(scene, 0, 'pile')} color={AMB} soft size={56}>10 candies</Chip>
      <Chip x={1340} y={410} start={wf(scene, 0, 'four')} color={VIO} soft size={56}>4 kids</Chip>
      <KidRow cx={960} y={470} crownAt={wf(scene, 0, 'ann')} qAt={wf(scene, 0, 'ann')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'forty-eight'), wf(scene, 3, 'sixty-three'), wf(scene, 3, 'sixty-six'), wf(scene, 3, 'seventy-two'), wf(scene, 3, 'two hundred')];
  return (
    <>
      <KidRow cx={960} y={470 - 360 * k} scale={1 - 0.45 * k} />
      <Pile cx={1700} cy={230} n={10} scale={0.55} start={20} />
      <QCard y={290} w={1800} sz={50} m1={wf(scene, 1, 'ann ben cy')} m2={wf(scene, 1, 'ten identical')} m3={wf(scene, 2, 'kids may get none')} m4={wf(scene, 2, 'ann gets more')} />
      <ChoiceRow x={120} y={620} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={120} />
    <ChoiceRow x={60} y={400} size={48} />
    <Label x={100} y={490} center={false} size={48} color={C.muted} start={wf(scene, 0, 'the candies')}>What we know</Label>
    <Chip x={100} y={550} start={wf(scene, 0, 'identical')} color={GRN} soft size={50}>Identical candies: only the AMOUNTS matter</Chip>
    <Chip x={100} y={652} start={wf(scene, 1, 'ben')} color={VIO} soft size={56}>Ann &gt; Ben</Chip>
    <Chip x={490} y={652} start={wf(scene, 1, 'cy')} color={VIO} soft size={56}>Ann &gt; Cy</Chip>
    <Chip x={880} y={652} start={wf(scene, 1, 'dee')} color={VIO} soft size={56}>Ann &gt; Dee</Chip>
    <Chip x={100} y={754} start={wf(scene, 1, 'tie')} color={AMB} soft size={50}><EqBadge size={50} /> a tie with Ann doesn&apos;t count</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const FULL_A = [4, 5, 6, 7, 8, 9, 10];
const rowsA = (over: Record<number, Partial<TRow>> = {}, aAts: number[] | null = null): TRow[] =>
  FULL_A.map((a, k) => ({ a, aAt: aAts ? aAts[k] : -1, ...(over[a] ?? {}) }));
const KID_Y = 105, KID_S = 0.55;

const SolAnn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const th = wf(scene, 1, 'only three', 1);
  const two = wf(scene, 1, 'two or fewer');
  const vals: KidVal[] = f < L3 ? [f >= th ? 3 : null, f >= two ? 2 : null, f >= two ? 2 : null, f >= two ? 2 : null] : [null, null, null, null];
  const s = sq(scene, 1, 'three plus two plus two plus two', 'fewer');
  const aAts = sq(scene, 2, 'four five six seven eight nine ten', 'amount is');
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={vals} />
      <Table x={80} y={290} rows={rowsA({}, aAts)} headAt={wf(scene, 0, 'each amount', 1)} />
      <EqSplit x={780} y={340} size={66} end={L3} parts={[[T`3`, s[0]], [T`+ 2`, s[2]], [T`+ 2`, s[4]], [T`+ 2`, s[6]], [T`=`, wf(scene, 1, 'is just')], [T`9`, wf(scene, 1, 'just nine', 1)]]} />
      <Chip x={780} y={450} start={wf(scene, 1, 'just nine', 1, 4)} end={L3} color={RED} soft size={54}>9 &lt; 10, not enough</Chip>
      <Label x={780} y={560} center={false} size={54} color={C.ink} start={wf(scene, 2, 'than three', 1)}>fewer than 3: even worse</Label>
    </>
  );
};

const SolShare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const b = sq(scene, 0, 'zero one two three', 'ben takes');
  const r = sq(scene, 1, 'three two one ten', 'four ways then');
  const benVal = f < L3 ? seq(f, [[b[0], 0], [b[1], 1], [b[2], 2], [b[3], 3], [at(scene, 1), 3], [wf(scene, 1, 'ben takes zero', 2), 0], [r[0], 1], [r[1], 2], [r[2], 3]] as [number, number][]) : null;
  const lz = wf(scene, 2, 'zero left'), l6 = wf(scene, 2, 'up to six', 2);
  const ways = sq(scene, 2, 'one three six ten fifteen twenty-one twenty-eight', 'to six');
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={[null, benVal, null, null]} />
      <Table x={80} y={290} rows={rowsA()} />
      <Label x={780} y={282} center={false} size={52} color={VIO} start={wf(scene, 0, 'share the rest')} end={L3}>Ben, Cy, Dee share what&apos;s left</Label>
      <Chip x={780} y={352} start={wf(scene, 0, 'three are left')} end={L3} color={VIO} size={52}>3 left</Chip>
      <EqSplit x={780} y={430} size={62} end={L3} parts={[[W('Ben 0 →'), wf(scene, 1, 'ben takes zero', 2)], [W('Cy & Dee split 3:'), wf(scene, 1, 'split the three', 2)], [W('4 ways'), wf(scene, 1, 'four ways')]]} />
      <EqSplit x={780} y={505} size={62} end={L3} parts={[[W('Ben 1: 3'), r[0]]]} />
      <EqSplit x={780} y={580} size={62} end={L3} parts={[[W('Ben 2: 2'), r[1]]]} />
      <EqSplit x={780} y={655} size={62} end={L3} parts={[[W('Ben 3: 1'), r[2]]]} />
      <EqSplit x={780} y={735} size={64} end={L3} parts={[[T`4 + 3 + 2 + 1 =`, r[2] + 10], [T`10`, r[3]]]} lastColor={OK} />
      <Label x={LK_X} y={655} center={false} size={48} color={VIO} start={ways[4]} end={ways[5]}>5 + 4 + 3 + 2 + 1 = 15</Label>
      <Label x={LK_X} y={655} center={false} size={48} color={VIO} start={ways[5]} end={ways[6]}>6 + 5 + … + 1 = 21</Label>
      <Label x={LK_X} y={655} center={false} size={48} color={VIO} start={ways[6]}>7 + 6 + … + 1 = 28</Label>
      <Lookup x={LK_X} y={LK_Y} start={L3} leftAt={[0, 1, 2, 3, 4, 5, 6].map((k) => Math.round(lz + ((l6 - lz) * k) / 6))} waysAt={ways} />
    </>
  );
};

const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = sq(scene, 0, 'ten nine eight seven', 'gets');
  const l = sq(scene, 0, 'zero one two three', 'then');
  const w = sq(scene, 1, 'one three six ten', "that's");
  const row = (k: number): Partial<TRow> => ({ hl: [a[k], INF], left: [k, l[k]], ways: [[LOOK[k], w[k], 'g']] });
  const over: Record<number, Partial<TRow>> = { 10: row(0), 9: row(1), 8: row(2), 7: row(3) };
  over[10].hot = w[0]; over[9].hot = w[1]; over[8].hot = w[2]; over[7].hot = w[3];
  const sixHl = wf(scene, 2, 'gets six', 1);
  over[6] = { hl: [sixHl, INF], left: [4, wf(scene, 2, 'four are left')], ways: [[15, wf(scene, 2, 'fifteen'), 'g']] };
  const ann = seq(f, [[a[0], 10], [a[1], 9], [a[2], 8], [a[3], 7], [sixHl, 6]] as [number, number][]);
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={[ann, null, null, null]} />
      <Table x={80} y={290} rows={rowsA(over)} leftHeadAt={l[0]} />
      <Lookup x={LK_X} y={LK_Y} hot={[[0, w[0]], [1, w[1]], [2, w[2]], [3, w[3]]]} leftAt={[0, 0, 0, 0, 0, 0, 0]} waysAt={[0, 0, 0, 0, 0, 0, 0]} />
      <Chip x={780} y={350} start={wf(scene, 2, 'nobody')} color={AMB} soft size={54} end={INF}>nobody reaches 6</Chip>
    </>
  );
};

const SolFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done: Record<number, Partial<TRow>> = {
    10: { left: [0, -1], ways: [[1, -1, 'g']] }, 9: { left: [1, -1], ways: [[3, -1, 'g']] }, 8: { left: [2, -1], ways: [[6, -1, 'g']] },
    7: { left: [3, -1], ways: [[10, -1, 'g']] }, 6: { left: [4, -1], ways: [[15, -1, 'g']] },
  };
  const t21 = wf(scene, 0, 'twenty-one'), t18 = wf(scene, 1, 'eighteen');
  done[5] = { hl: [wf(scene, 0, 'gets five'), INF], left: [5, wf(scene, 0, 'are left')], ways: [[21, t21, 'n'], [18, t18, 'g']] };
  const all5 = wf(scene, 0, 'take all five', 2);
  const tie = wf(scene, 0, 'tie ann');
  const vals: KidVal[] = f >= all5 ? [5, 5, 0, 0] : [f >= wf(scene, 0, 'gets five') ? 5 : null, null, null, null];
  const names = sq(scene, 1, 'ben cy dee', "that's");
  const P = [[W('Ben'), '5, 0, 0'], [W('Cy'), '0, 5, 0'], [W('Dee'), '0, 0, 5']] as const;
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={vals} eq={[[0, tie]]} />
      <Table x={80} y={290} rows={rowsA(done)} leftHeadAt={-1} />
      <Lookup x={LK_X} y={LK_Y} />
      {P.map(([n, t], i) => (
        <Win key={i} from={names[i]}>
          <div style={{ position: 'absolute', left: 770 + i * 370, top: 330, width: 330, height: 230, boxSizing: 'border-box', background: '#fff', border: `5px solid ${AMB}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 900 }}>
            <div style={{ fontSize: 52 }}>{n}</div>
            <div style={{ fontSize: 60, color: VIO }}>({t})</div>
            <div style={{ position: 'absolute', right: -22, top: -26 }}><EqBadge size={56} /></div>
          </div>
        </Win>
      ))}
      <EqSplit x={780} y={620} size={74} parts={[[T`21 - 3 =`, wf(scene, 1, 'minus')], [T`18`, t18]]} lastColor={OK} />
    </>
  );
};

const SOLFOUR_STATES: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const prev: Record<number, Partial<TRow>> = {
    10: { left: [0, -1], ways: [[1, -1, 'g']] }, 9: { left: [1, -1], ways: [[3, -1, 'g']] }, 8: { left: [2, -1], ways: [[6, -1, 'g']] },
    7: { left: [3, -1], ways: [[10, -1, 'g']] }, 6: { left: [4, -1], ways: [[15, -1, 'g']] }, 5: { left: [5, -1], ways: [[18, -1, 'g']] },
  };
  const t28 = wf(scene, 0, 'twenty-eight'), t10 = wf(scene, 3, 'ten');
  prev[4] = { hl: [wf(scene, 0, 'gets four'), INF], left: [6, wf(scene, 0, 'are left')], ways: [[28, t28, 'n'], [10, t10, 'g']] };
  const give = wf(scene, 1, 'give him four', 2);
  const hopStart = wf(scene, 1, 'then share');
  const six = wf(scene, 1, 'six ways');
  const vals: KidVal[] = [f < L2 ? 4 : null, f >= give && f < L3 ? 4 : null, null, null];
  const st = Math.min(5, Math.max(0, Math.floor((f - hopStart) / 17)));
  const [c1, c2] = SOLFOUR_STATES[st];
  const slot = (i: number) => 770 + i * 370;
  const lastTwo = wf(scene, 1, 'last two');
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={vals} ring={f < L3 ? { i: 1, at: give, label: 'given first' } : null} />
      <Table x={80} y={290} rows={rowsA(prev)} leftHeadAt={-1} />
      <Lookup x={LK_X} y={LK_Y} end={L4} hot={[[2, lastTwo]]} />
      <Chip x={780} y={350} start={wf(scene, 0, 'with four', 1)} end={L2} color={RED} soft size={54}>a kid with 4 or more = trouble</Chip>
      <Win from={wf(scene, 1, 'give him')} to={L3}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: slot(i - 1), top: 330, width: 330, height: 200, boxSizing: 'border-box', background: '#fff', border: `5px solid ${i === 1 ? VIO : C.line}`, borderRadius: 26 }}>
            <div style={{ position: 'absolute', left: 0, top: 12, width: 330, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{NAMES[i]}{i === 1 ? ' 4' : ''}</div>
            <div style={{ position: 'absolute', left: 0, top: 112, width: 330, display: 'flex', justifyContent: 'center', gap: 16 }}>
              {[c1, c2].map((c, d) => (f >= hopStart && c === i - 1 ? <div key={d} style={{ width: 52, height: 52, borderRadius: '50%', background: CANDY[d], border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }} /> : null))}
            </div>
          </div>
        ))}
        <Label x={780} y={570} center={false} size={56} start={six} color={OK}>Ben ≥ 4: 6 ways</Label>
      </Win>
      <EqSplit x={780} y={400} size={62} end={INF} parts={[[W('Ben 4 + Cy 4 ='), wf(scene, 2, 'both have four', 2)], [W('8'), wf(scene, 2, 'eight')], [W('> 6'), wf(scene, 2, 'eight', 0, 10)]]} color={C.ink} />
      <Chip x={1420} y={396} start={wf(scene, 2, 'eight', 0, 16)} color={RED} soft size={50}>impossible</Chip>
      <EqSplit x={780} y={500} size={66} parts={[[T`3 \times 6 =`, wf(scene, 2, 'so three')], [T`18`, wf(scene, 2, 'eighteen')]]} lastColor={RED} />
      <Label x={1290} y={512} center={false} size={50} color={RED} start={wf(scene, 2, 'bad ways')}>bad ways</Label>
      <EqSplit x={780} y={620} size={72} parts={[[T`28 - 18 =`, at(scene, 3)], [T`10`, t10]]} lastColor={OK} />
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const ws = sq(scene, 0, 'ten eighteen fifteen ten six three one', 'cases');
  const vals = [10, 18, 15, 10, 6, 3, 1];
  const rows: Record<number, Partial<TRow>> = {};
  FULL_A.forEach((a, k) => { rows[a] = { left: [6 - k, -1], ways: [[vals[k], -1, 'g']], hot: ws[k] }; });
  const s63 = wf(scene, 1, 'sixty-three');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Table x={80} y={290} rows={rowsA(rows)} leftHeadAt={-1} />
      <Chip x={780} y={330} start={wf(scene, 0, 'seven cases')} color={VIO} soft size={52}>7 cases</Chip>
      <EqSplit x={780} y={430} size={66} parts={[[T`10`, ws[0]], [T`+ 18`, ws[1]], [T`+ 15`, ws[2]], [T`+ 10`, ws[3]], [T`+ 6`, ws[4]], [T`+ 3`, ws[5]], [T`+ 1`, ws[6]]]} />
      <EqSplit x={780} y={540} size={110} parts={[[T`= 63`, s63]]} lastColor={OK} />
      <ChoiceRow x={780} y={720} size={48} greenAt={s63} />
      <Confetti x={1640} y={250} start={end} seed={63} />
      <Badge x={1640} y={250} value="63" start={end} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const LX = 100, RX = 1000;
  const lp = sq(scene, 1, 'three three zero three two one two two two', 'fewer each');
  const rp = sq(scene, 3, 'four one zero three two zero', 'fewer each');
  const rp2 = sq(scene, 4, 'three one one two two one');
  const fan = wf(scene, 2, 'three orders', 1), fanEnd = wf(scene, 2, 'in one');
  const sum = sq(scene, 4, 'six six three three eighteen', 'orders each');
  const ten = wf(scene, 2, 'ten');
  return (
    <>
      <Label x={LX} y={125} center={false} size={58} weight={900} color={GRN} start={wf(scene, 0, 'four')} end={L6}>Ann gets 4</Label>
      <EqSplit x={LX} y={200} size={62} end={L6} parts={[[W('others share 6,'), wf(scene, 1, 'share six', 1)], [W('each ≤ 3'), wf(scene, 1, 'three or fewer')]]} />
      <Label x={RX} y={125} center={false} size={58} weight={900} color={VIO} start={wf(scene, 0, 'five')} end={L6}>Ann gets 5</Label>
      <EqSplit x={RX} y={200} size={62} end={L6} parts={[[W('others share 5,'), wf(scene, 3, 'share five', 1)], [W('each ≤ 4'), wf(scene, 3, 'four or fewer')]]} />
      {[[3, 3, 0], [3, 2, 1], [2, 2, 2]].map((d, k) => (
        <PatRow key={k} x={LX} y={300 + k * 90} digits={d} starts={lp.slice(k * 3, k * 3 + 3)} color={GRN} end={L6} />
      ))}
      <Chip x={LX + 280} y={304} start={wf(scene, 2, 'three orders', 1)} end={L6} color={GRN} soft size={48}>3 orders</Chip>
      <Chip x={LX + 280} y={394} start={wf(scene, 2, 'in six', 1)} end={L6} color={GRN} soft size={48}>6 orders</Chip>
      <Chip x={LX + 280} y={484} start={wf(scene, 2, 'in one', 1)} end={L6} color={GRN} soft size={48}>1 order</Chip>
      <Win from={fan} to={fanEnd}>
        {['Ben', 'Cy', 'Dee'].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 660 + i * 105, top: 300, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{n}</div>
        ))}
        {[[3, 3, 0], [3, 0, 3], [0, 3, 3]].map((d, k) => (
          <div key={k} style={{ position: 'absolute', left: 660, top: 362 + k * 58, display: 'flex', opacity: ease(0, 0, 1) }}>
            {d.map((v, i) => (
              <div key={i} style={{ width: 100, marginRight: 5, textAlign: 'center', fontSize: 52, fontWeight: 900, color: v === 0 ? '#9aa2b4' : GRN }}>{v}</div>
            ))}
          </div>
        ))}
      </Win>
      <EqSplit x={LX} y={600} size={62} end={L6} parts={[[T`3 + 6 + 1 =`, wf(scene, 2, 'in one', 0, 8)], [T`\textcolor{#21c45d}{10}`, ten], [W('✓'), ten + 8]]} lastColor={OK} />
      {[[4, 1, 0], [3, 2, 0]].map((d, k) => (
        <PatRow key={k} x={RX} y={300 + k * 90} digits={d} starts={rp.slice(k * 3, k * 3 + 3)} color={VIO} end={L6} />
      ))}
      {[[3, 1, 1], [2, 2, 1]].map((d, k) => (
        <PatRow key={k} x={RX} y={480 + k * 90} digits={d} starts={rp2.slice(k * 3, k * 3 + 3)} color={VIO} end={L6} />
      ))}
      <Chip x={RX + 280} y={304} start={wf(scene, 3, 'six orders')} end={L6} color={VIO} soft size={48}>6 orders</Chip>
      <Chip x={RX + 280} y={394} start={wf(scene, 3, 'six orders')} end={L6} color={VIO} soft size={48}>6 orders</Chip>
      <Chip x={RX + 280} y={484} start={wf(scene, 4, 'three orders', 1)} end={L6} color={VIO} soft size={48}>3 orders</Chip>
      <Chip x={RX + 280} y={574} start={wf(scene, 4, 'three orders', 1)} end={L6} color={VIO} soft size={48}>3 orders</Chip>
      <EqSplit x={RX} y={670} size={62} end={L6} parts={[[T`6`, sum[0]], [T`+ 6`, sum[1]], [T`+ 3`, sum[2]], [T`+ 3 =`, sum[3]], [T`18`, sum[4]]]} lastColor={OK} />
      <Chip x={RX} y={750} start={wf(scene, 4, 'matches')} end={L6} color={OK} soft size={50}>matches ✓</Chip>
      <Chip x={960} y={330} center start={wf(scene, 5, 'when would')} color={VIO} size={60}>When to use it</Chip>
      <Chip x={960} y={450} center start={wf(scene, 5, 'only a few')} color={GRN} soft size={52}>Only a few candies left → a short list shows every way</Chip>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; value: string; from: number; to: number; children?: React.ReactNode }> = ({ x, y, value, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.62 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 360, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P: [number, number][] = [[60, 105], [990, 105], [60, 470], [990, 480]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 92 + k * 62];
  const five1 = wf(scene, 1, 'has five', 1), five2 = wf(scene, 1, 'all five', 1);
  const tie = wf(scene, 2, 'tie is not');
  const lastEnd = INF;
  return (
    <>
      <TrapCard x={P[0][0]} y={P[0][1]} value="286" from={wf(scene, 0, 'eighty-six')} to={L(1)}>
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={62} parts={[[W('no rule for Ann'), wf(scene, 0, 'no rule')]]} />
        <EqSplit x={row(0, 1)[0]} y={row(0, 1)[1]} size={62} parts={[[W('every way to share'), wf(scene, 0, 'every way')], [W('10'), wf(scene, 0, 'ten')]]} />
      </TrapCard>
      <TrapCard x={P[1][0]} y={P[1][1]} value="66" from={L(1)} to={L(3)}>
        <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} parts={[[W('Ann 5'), five1], [W('kid 5'), five2], [<span key="b" style={{ display: 'inline-flex', gap: 8 }}><EqBadge size={44} /><EqBadge size={44} /><EqBadge size={44} /></span>, five2 + 6]]} />
        <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={62} parts={[[T`63`, wf(scene, 2, 'sixty-three')], [T`+ 3 =`, wf(scene, 2, 'plus three')], [T`66`, wf(scene, 2, 'is sixty-six', 1)]]} />
        <Strike x={row(1, 1)[0] - 6} y={row(1, 1)[1] + 40} w={400} start={wf(scene, 2, 'not more')} />
        <Chip x={row(1, 3)[0] + 300} y={row(1, 3)[1] - 6} start={tie} color={RED} size={52} rot={-4}>tie ≠ more</Chip>
      </TrapCard>
      <TrapCard x={P[2][0]} y={P[2][1]} value="72" from={L(3)} to={L(5)}>
        <EqSplit x={row(2, 0)[0]} y={row(2, 0)[1]} size={62} parts={[[W('Ann 4:'), wf(scene, 3, 'gets four', 1)], [W('remove kids with'), wf(scene, 3, 'remove')], [W('5'), wf(scene, 3, 'with five', 1)], [W('or 6'), wf(scene, 3, 'or six')]]} />
        <EqSplit x={row(2, 1)[0]} y={row(2, 1)[1]} size={62} parts={[[W('Ben 4'), wf(scene, 4, 'exactly four', 1)], [<EqBadge key="e" size={44} />, wf(scene, 4, 'also ties')], [W('Ann 4'), wf(scene, 4, 'ties ann', 1)]]} />
        <EqSplit x={row(2, 2)[0]} y={row(2, 2)[1]} size={52} parts={[[W('other 2 share last 2: 3 ways'), wf(scene, 4, 'three ways')]]} />
        <EqSplit x={row(2, 3)[0]} y={row(2, 3)[1] + 4} size={52} parts={[[W('× 3 kids = 9,'), wf(scene, 4, 'nine in', 0)], [T`63 + 9 = 72`, wf(scene, 4, 'sixty-three')]]} />
        <Strike x={row(2, 3)[0] + 300} y={row(2, 3)[1] + 40} w={330} start={wf(scene, 4, 'plus nine', 1, 6)} />
      </TrapCard>
      <TrapCard x={P[3][0]} y={P[3][1]} value="48" from={L(5)} to={lastEnd}>
        <EqSplit x={row(3, 0)[0]} y={row(3, 0)[1]} size={62} parts={[[W('Ann ≥ everyone'), wf(scene, 5, 'beat everyone')], [W('+ 2?'), wf(scene, 5, 'at least two', 2)]]} />
        <Strike x={row(3, 0)[0] - 6} y={row(3, 0)[1] + 36} w={470} start={wf(scene, 6, 'different rule', 1)} />
        <EqSplit x={row(3, 1)[0]} y={row(3, 1)[1]} size={62} parts={[[W('Ann 4'), wf(scene, 6, 'four beats')], [<EqBadge key="g" sym=">" color={OK} size={44} />, wf(scene, 6, 'beats')], [W('Ben 3'), wf(scene, 6, 'beats three', 1)]]} />
        <Chip x={row(3, 2)[0]} y={row(3, 2)[1] + 8} start={wf(scene, 6, 'one candy')} color={OK} soft size={50}>1 more is enough</Chip>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={105} size={62} weight={900} start={at(scene, 1)}>How many ways?</Label>
    <Label x={960} y={185} size={60} weight={800} color={GRN} start={wf(scene, 1, 'ann')}>Ann &gt; each of the other three</Label>
    <Pile cx={960} cy={425} n={8} />
    <Chip x={1300} y={300} start={wf(scene, 0, 'eight')} color={AMB} soft size={56}>8 candies</Chip>
    <Chip x={1340} y={430} start={wf(scene, 0, 'four')} color={VIO} soft size={56}>4 kids</Chip>
    <KidRow cx={960} y={500} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const two = wf(scene, 0, 'gets two', 1), one = wf(scene, 0, 'get one');
  const th = wf(scene, 0, 'gets three', 1), eight = wf(scene, 0, 'to eight', 1);
  const aAts = [th - 8, th - 1, th + 5, th + 11, eight - 3, eight];
  const t3 = wf(scene, 1, 'orders', 0), t12 = wf(scene, 2, 'twelve');
  const r4 = sq(scene, 3, 'ten six three one', 'catch her');
  const hs = [wf(scene, 1, 'gets three', 1), wf(scene, 2, 'gets four', 1)];
  const rows: TRow[] = [3, 4, 5, 6, 7, 8].map((a, k) => ({
    a, aAt: aAts[k],
    hl: k === 0 ? [hs[0], hs[1]] : k === 1 ? [hs[1], L4] : [r4[k - 2], r4[k - 2] + 40],
    ways: k === 0 ? [[3, t3, 'g']] : k === 1 ? [[12, t12, 'g']] : [[[10, 6, 3, 1][k - 2], r4[k - 2], 'g']],
  }));
  const hot = sq(scene, 4, 'three twelve ten six three one');
  hot.forEach((h, k) => { rows[k].hot = h; });
  const vals: KidVal[] = f < L2 ? [f >= two ? 2 : null, f >= one ? 1 : null, f >= one ? 1 : null, f >= one ? 1 : null] : [null, null, null, null];
  const tp = sq(scene, 0, 'two plus three is only five', 'fewer');
  const pat = sq(scene, 1, 'two two one', 'only');
  const sm = sq(scene, 4, 'three twelve ten six three one');
  const s35 = wf(scene, 5, 'thirty-five');
  const end = lineEnd(scene, 5);
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={vals} end={L2} />
      <Table x={80} y={290} rows={rows} three={false} headAt={wf(scene, 0, 'ann gets', 0, -4)} />
      <EqSplit x={780} y={330} size={64} end={L2} parts={[[T`2 + 1 + 1 + 1 =`, tp[0]], [T`5`, tp[4]]]} />
      <EqSplit x={780} y={420} size={64} end={L2} parts={[[T`2 + 3 =`, tp[0] + 4], [T`5`, tp[4]]]} />
      <Chip x={780} y={520} start={wf(scene, 0, 'so', 0, 0, 0)} end={L2} color={RED} soft size={54}>5 &lt; 8</Chip>
      {/* L2: Ann gets 3 */}
      <EqSplit x={780} y={330} size={62} end={L3} parts={[[W('left 5,'), wf(scene, 1, 'five are left', 0)], [W('each ≤ 2'), wf(scene, 1, 'two or fewer')]]} />
      <PatRow x={780} y={430} digits={[2, 2, 1]} starts={pat} color={VIO} end={L3} />
      <Chip x={1070} y={434} start={wf(scene, 1, 'three orders', 1)} end={L3} color={VIO} soft size={50}>3 orders</Chip>
      {/* L3: Ann gets 4 */}
      <EqSplit x={780} y={330} size={62} end={L4} parts={[[W('left 4'), wf(scene, 2, 'four are left', 1)]]} />
      <EqSplit x={780} y={420} size={64} end={L4} parts={[[T`15`, wf(scene, 2, 'fifteen')], [T`- 3 =`, wf(scene, 2, 'minus')], [T`12`, t12]]} lastColor={OK} />
      <EqSplit x={780} y={520} size={62} end={L4} parts={[[W('Ann 4'), wf(scene, 2, 'one kid')], [<EqBadge key="e" size={46} />, wf(scene, 2, 'takes all')], [W('kid 4'), wf(scene, 2, 'all four', 1)]]} />
      {/* L4 */}
      <Chip x={780} y={350} start={wf(scene, 3, 'nobody')} end={L5} color={AMB} soft size={54}>nobody catches Ann</Chip>
      {/* L5, L6 */}
      <EqSplit x={780} y={330} size={64} parts={[[T`3`, sm[0]], [T`+ 12`, sm[1]], [T`+ 10`, sm[2]], [T`+ 6`, sm[3]], [T`+ 3`, sm[4]], [T`+ 1`, sm[5]]]} />
      <EqSplit x={780} y={440} size={120} parts={[[T`= 35`, s35]]} lastColor={OK} />
      <Confetti x={1560} y={680} start={end} seed={35} />
      <Badge x={1560} y={680} value="35" start={end} />
      <Chime start={end} />
      {void L6}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'fix')} end={L2} size={84} weight={900} color={GRN}>Fix Ann&apos;s amount first</Label>
      <Chip x={960} y={400} center start={wf(scene, 0, 'then count')} end={L2} color={VIO} soft size={54}>count how the others share the rest</Chip>
      <Chip x={960} y={510} center start={wf(scene, 0, 'each below')} end={L2} color={GRN} soft size={54}>each below Ann</Chip>
      <Label x={960} y={230} start={wf(scene, 1, 'watch')} end={L3 + 400} size={84} weight={900} color={AMB}>Watch for ties</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'when a kid')} end={L3 + 400} color={AMB} soft size={54}><EqBadge size={54} /> a kid who matches Ann</Chip>
      <Chip x={960} y={510} center start={wf(scene, 1, 'take those')} end={L3 + 400} color={RED} soft size={54}>take those ways out</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sharing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ann': SolAnn,
  'sol1-share': SolShare,
  'sol1-big': SolBig,
  'sol1-five': SolFive,
  'sol1-four': SolFour,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Ann's raised card with a "?" on her empty plate, a pile of 10. No answer, no choices, no split.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Beat All', <span key="u" style={{ color: RED }}>Three?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Pile cx={330} cy={200} n={10} scale={1.05} start={-20} />
      <KidRow cx={330} y={290} scale={0.5} start={-20} vals={['?', null, null, null]} raiseAnn={40} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
