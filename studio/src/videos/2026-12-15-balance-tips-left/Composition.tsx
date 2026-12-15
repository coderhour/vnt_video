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

export const SLUG = '2026-12-15-balance-tips-left';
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
const VT = 'rgba(123, 97, 255, 0.14)';
const GT = 'rgba(33, 196, 93, 0.16)';
const AT = 'rgba(245, 159, 10, 0.16)';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` = frames added, `nth` = which match). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- small building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row whose pieces are revealed by swapping strings (hidden numbers are \phantom, so nothing moves). */
const Prog: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; center?: boolean; end?: number; color?: string }> = ({ x, y, steps, size = 60, center = false, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < steps[0][0] || f >= end) return null;
  let cur = steps[0];
  for (const st of steps) if (f >= st[0]) cur = st;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, steps[0][0], 12)) * 14}px)`, opacity: ease(f, steps[0][0], 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : `4px solid ${color}`, borderRadius: 999, padding: '4px 22px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- the balance ----------
type Loc = 'L' | 'R' | 'S';
type Step = [number, Loc];
type Plan = Step[][];
type Item = { label: string; w: number; m: number };
const BH = 58;
const mkItems = (ms: number[]): Item[] => ms.map((m, i) => ({ label: `${m} g`, w: 96 + 16 * i, m }));
const IT6 = mkItems([1, 3, 9, 27, 81, 243]);
const IT4 = mkItems([1, 2, 4, 8]);

/** plan: every weight starts on the shelf unless `init` says otherwise; `steps[i]` = later moves of weight i. */
const mkPlan = (n: number, init: Record<number, Loc> = {}, steps: Record<number, Step[]> = {}): Plan =>
  Array.from({ length: n }, (_, i) => [[-99999, init[i] ?? 'S'] as Step, ...(steps[i] ?? [])]);
const locAt = (p: Step[], f: number): Loc => {
  let l = p[0][1];
  for (const [s, x] of p) if (f >= s) l = x;
  return l;
};
/** Beam angle (deg, + = left down) that follows the plan: the heavier pan goes down, a little after each move lands. */
const autoTilt = (plan: Plan, items: Item[], f: number) => {
  const tgt = (t: number) => {
    let d = 0;
    plan.forEach((p, i) => {
      const l = locAt(p, t);
      if (l === 'L') d += items[i].m;
      if (l === 'R') d -= items[i].m;
    });
    return Math.sign(d) * 8;
  };
  const starts = Array.from(new Set(plan.flatMap((p) => p.slice(1).map((s) => s[0])))).sort((a, b) => a - b);
  let cur = tgt(-1e9);
  for (const s of starts) cur = cur + (tgt(s) - cur) * ease(f, s + 8, 24);
  return cur;
};
/** Piecewise beam angle from [frame, deg] keys. */
const tiltKeys = (f: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f >= keys[i][0]) v = keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * ease(f, keys[i][0], 22);
  return v;
};

const PW = 230; // pan width
const Balance: React.FC<{
  cx: number; cy: number; s: number; plan: Plan; items?: Item[]; tilt?: number; hot?: number; pulses?: Record<number, number>; tag?: string;
  stand?: boolean; shelfBar?: boolean; shelfCx?: number; shelfY?: number; rodK?: number; opacity?: number;
}> = ({ cx, cy, s, plan, items = IT6, tilt, hot = -1, pulses = {}, tag, stand = true, shelfBar = true, shelfCx, shelfY, rodK = 330, opacity = 1 }) => {
  const f = useCurrentFrame();
  const n = items.length;
  const tl = tilt ?? autoTilt(plan, items, f);
  const th = (tl * Math.PI) / 180;
  const H = 300 * s;
  const Lx = cx - H * Math.cos(th), Ly = cy + H * Math.sin(th);
  const Rx = cx + H * Math.cos(th), Ry = cy - H * Math.sin(th);
  const rod = rodK * s;
  const totalW = items.reduce((a, b) => a + b.w, 0) + 10 * (n - 1);
  const x0 = (shelfCx ?? cx) - totalW / 2;
  const sTop = shelfY ?? cy + 460 * s;
  const locs = plan.map((p) => locAt(p, f));
  const pos = (loc: Loc, i: number): [number, number] => {
    if (loc === 'S') {
      let x = x0;
      for (let j = 0; j < i; j++) x += items[j].w + 10;
      return [x + items[i].w / 2, sTop - 4 - BH / 2];
    }
    let slot = 0;
    for (let j = i + 1; j < n; j++) if (locs[j] === loc) slot++;
    const ex = loc === 'L' ? Lx : Rx;
    const ey = (loc === 'L' ? Ly : Ry) + rod;
    return [ex, ey - 4 - BH / 2 - slot * (BH + 3)];
  };
  const postBottom = shelfBar ? sTop : cy + 400 * s;
  const panY = (e: number) => e + rod;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
        {stand && <line x1={cx} y1={cy} x2={cx} y2={postBottom} stroke={MET} strokeWidth={16} strokeLinecap="round" />}
        {stand && shelfBar && <rect x={x0 - 20} y={sTop} width={totalW + 40} height={16} rx={8} fill={MET} />}
        {stand && !shelfBar && <rect x={cx - 110 * (s + 0.2)} y={postBottom} width={220 * (s + 0.2)} height={16} rx={8} fill={MET} />}
        <line x1={Lx} y1={Ly} x2={Rx} y2={Ry} stroke={MET} strokeWidth={14} strokeLinecap="round" />
        {[[Lx, Ly], [Rx, Ry]].map(([ex, ey], k) => (
          <g key={k}>
            <line x1={ex} y1={ey} x2={ex - PW / 2} y2={panY(ey)} stroke="#b9c0d4" strokeWidth={5} />
            <line x1={ex} y1={ey} x2={ex + PW / 2} y2={panY(ey)} stroke="#b9c0d4" strokeWidth={5} />
            <rect x={ex - PW / 2} y={panY(ey)} width={PW} height={14} rx={7} fill="#b9c0d4" />
            <circle cx={ex} cy={ey} r={9} fill={MET} />
          </g>
        ))}
        <circle cx={cx} cy={cy} r={18} fill="#6b7893" />
      </svg>
      {tag && (
        <div style={{ position: 'absolute', left: cx, top: cy + 190 * s, transform: 'translateX(-50%)', background: C.card, border: `4px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{tag}</div>
      )}
      {items.map((it, i) => {
        const p = plan[i];
        let k = 0;
        for (let q = 0; q < p.length; q++) if (f >= p[q][0]) k = q;
        const loc = p[k][1];
        const prev = k > 0 ? p[k - 1][1] : loc;
        const e = k > 0 ? ease(f, p[k][0], 20) : 1;
        const [x1, y1] = pos(loc, i);
        const [x2, y2] = pos(prev, i);
        const lift = prev !== loc ? 70 * Math.sin(Math.PI * e) : 0;
        const x = x2 + (x1 - x2) * e;
        const y = y2 + (y1 - y2) * e - lift;
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isHot = hot === i;
        return (
          <div key={i} style={{ position: 'absolute', left: x - it.w / 2, top: y - BH / 2, width: it.w, height: BH, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
            fontSize: 48, fontWeight: 900, lineHeight: 1, color: C.ink, background: isHot ? '#fff' : pl > 0.05 ? VT : NEU,
            border: `${isHot ? 6 : 4}px solid ${isHot ? GRN : pl > 0.05 ? VIO : '#cfd4e2'}`, transform: `scale(${1 + 0.14 * pl})`, boxShadow: '0 3px 8px rgba(30,40,80,0.12)' }}>
            {it.label}
          </div>
        );
      })}
    </div>
  );
};

// ---------- mini pictures: where do the small weights sit? ----------
type PicItem = [string, Loc, boolean?];
const Pic: React.FC<{ x: number; y: number; w?: number; h?: number; items: PicItem[]; start: number; end?: number; border?: string; fill?: string; mark?: 'ok' | 'bad'; deg?: number; scale?: number }> = ({
  x, y, w = 270, h = 210, items, start, end = INF, border = '#cfd4e2', fill = '#fff', mark, deg = 0, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bar = h - 72;
  const cnt: Record<string, number> = { L: 0, R: 0, S: 0 };
  const nS = items.filter((it) => it[1] === 'S').length;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const flipped = deg > 90;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `perspective(1200px) rotateY(${deg}deg) scale(${scale})` }}>
      <div style={{ position: 'absolute', inset: 0, transform: flipped ? 'rotateY(180deg)' : 'none', boxSizing: 'border-box', background: fill, border: `5px solid ${border}`, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <div style={{ position: 'absolute', left: 14, top: bar, width: w / 2 - 30, height: 9, borderRadius: 5, background: '#b9c0d4' }} />
        <div style={{ position: 'absolute', left: w / 2 + 6, top: bar, width: w / 2 - 30, height: 9, borderRadius: 5, background: '#b9c0d4' }} />
        {items.map(([lab, loc, hot], i) => {
          const k = cnt[loc]++;
          const cxp = loc === 'L' ? w * 0.27 : loc === 'R' ? w * 0.73 : w / 2 + (k - (nS - 1) / 2) * 68;
          const cyp = loc === 'S' ? bar + 14 + 32 : bar - 4 - 30 - k * 62;
          return (
            <div key={i} style={{ position: 'absolute', left: cxp - 30 - 5, top: cyp - 30 - 5, width: 60, height: 60, boxSizing: 'border-box', borderRadius: '50%', background: hot ? '#fff' : NEU, border: `${hot ? 6 : 4}px solid ${hot ? GRN : '#b9c0d4'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1, color: C.ink }}>{lab}</div>
          );
        })}
        {mark && (
          <div style={{ position: 'absolute', right: -16, top: -22, width: 56, height: 56, borderRadius: '50%', background: mark === 'ok' ? OK : RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1 }}>{mark === 'ok' ? '✓' : '✗'}</div>
        )}
      </div>
    </div>
  );
};

// ---------- the table ----------
type TCell = { t: React.ReactNode; at: number; color?: string; hl?: number; bold?: boolean };
const ROW_H = 84;
const Table: React.FC<{ x: number; y?: number; cols: { label: string; w: number }[]; head: number; rows: (TCell | null)[][]; end?: number; rowBg?: Record<number, string> }> = ({ x, y = 125, cols, head, rows, end = INF, rowBg = {} }) => {
  const f = useCurrentFrame();
  if (f < head || f >= end) return null;
  const xs: number[] = [];
  let acc = 0;
  cols.forEach((c) => { xs.push(acc); acc += c.w; });
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + xs[i], top: y, width: c.w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, head, 10), whiteSpace: 'nowrap' }}>{c.label}</div>
      ))}
      <div style={{ position: 'absolute', left: x, top: y + 66, width: acc, height: 5, borderRadius: 3, background: C.line, opacity: ease(f, head, 10) }} />
      {rows.map((row, r) => {
        const ats = row.filter((c): c is TCell => !!c).map((c) => c.at);
        const rs = ats.length ? Math.min(...ats) - 4 : INF;
        const ty = y + 82 + r * ROW_H;
        return (
          <div key={r}>
            <div style={{ position: 'absolute', left: x, top: ty, width: acc, height: ROW_H - 10, borderRadius: 16, background: rowBg[r] && f >= rs ? rowBg[r] : '#fff', border: `3px solid ${C.line}`, boxSizing: 'border-box', opacity: ease(f, rs, 8) }} />
            {row.map((c, i) => {
              if (!c) return null;
              const hl = c.hl !== undefined && f >= c.hl;
              return (
                <div key={i} style={{ position: 'absolute', left: x + xs[i] + 6, top: ty + 4, width: cols[i].w - 12, height: ROW_H - 18, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1, color: c.color ?? C.ink, background: hl ? AT : 'transparent', whiteSpace: 'nowrap', opacity: ease(f, c.at, 8), transform: `scale(${hl ? 1.06 : 1})` }}>{c.t}</div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
const TBL_X = 940;
const COLS3 = [{ label: 'heaviest', w: 210 }, { label: 'placements', w: 300 }, { label: 'good', w: 190 }];

// ---------- the question card and the five choices ----------
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = GT, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', margin: '0 -4px' }}>{children}</span>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      A balance has six weights of <Hl on={m[0]}>1, 3, 9, 27, 81 and 243 grams</Hl>. Each weight is <Hl on={m[1]}>put on the left pan, put on the right pan, or left off</Hl>. In how many of these placements is <Hl on={m[2]} color={VT}>the left pan heavier</Hl> than the right pan and also <Hl on={m[3]} color={AT}>holding more weights</Hl> than the right pan?
    </div>
  );
};
const CHOICES = ['141', '182', '223', '264', '364'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, lineHeight: 1.15, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// the balance as it sits in the solution scenes
const BX = 490, BY = 300, BS = 0.8;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const land = wf(scene, 0, 'balance');
  const plan = mkPlan(6, {}, { 3: [[land, 'L']] });
  const tilt = tiltKeys(f, [[0, 0], [land + 8, 11], [land + 24, -3], [land + 40, 6], [land + 58, 8]]);
  return (
    <>
      <Balance cx={960} cy={270} s={1} plan={plan} tilt={tilt} tag="Odette" />
      <Chip x={960} y={120} center start={wf(scene, 0, 'tip left')} color={VIO} size={56}>Tip left?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w9 = [wf(scene, 2, 'left'), wf(scene, 2, 'right'), wf(scene, 2, 'off')];
  const plan = mkPlan(6, { 3: 'L' }, { 3: [[10, 'S']], 2: [[w9[0], 'L'], [w9[1], 'R'], [w9[2], 'S']] });
  const pulses: Record<number, number> = {
    0: wf(scene, 1, 'one'), 1: wf(scene, 1, 'three'), 2: wf(scene, 1, 'nine'), 3: wf(scene, 1, 'twenty-seven'), 4: wf(scene, 1, 'eighty-one'), 5: wf(scene, 1, 'two'),
  };
  const cp = [wf(scene, 4, 'one hundred forty-one'), wf(scene, 4, 'one hundred eighty-two'), wf(scene, 4, 'two hundred twenty-three'), wf(scene, 4, 'two hundred sixty-four'), wf(scene, 4, 'three hundred sixty-four')];
  return (
    <>
      <Balance cx={960 - 470 * k} cy={270 + 30 * k} s={1 - 0.2 * k} plan={plan} pulses={pulses} />
      <QCard x={950} y={130} w={930} m={[wf(scene, 1, 'one', 0, -6), wf(scene, 2, 'left', 0, -6), wf(scene, 3, 'left'), wf(scene, 3, 'holding')]} />
      <ChoiceRow x={950} y={720} pulses={cp} />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1290} />
    <ChoiceRow x={60} y={545} />
    <Balance cx={300} cy={680} s={0.5} plan={mkPlan(6)} tilt={0} stand={false} shelfBar={false} shelfCx={1050} shelfY={826} rodK={190} />
    <Countdown scene={scene} seconds={5} x={1690} y={520} tick={TICK} />
  </>
);

// ---------- solution 1: the heaviest weight decides ----------
const Key: SceneComponent = ({ scene }) => {
  const t = { one: wf(scene, 0, 'one'), three: wf(scene, 0, 'three'), nine: wf(scene, 0, 'nine'), tw: wf(scene, 0, 'twenty-seven') };
  const A = wf(scene, 2, 'matter');
  const B = wf(scene, 2, 'rest', 0, 12);
  const plan = mkPlan(6, {}, {
    4: [[wf(scene, 0, 'eighty-one'), 'L']],
    0: [[t.one, 'R'], [A, 'L'], [B, 'S']],
    1: [[t.three, 'R'], [A, 'R'], [B, 'L']],
    2: [[t.nine, 'R'], [A, 'R'], [B, 'S']],
    3: [[t.tw, 'R'], [A, 'S'], [B, 'R']],
  });
  const f = useCurrentFrame();
  const tilt = tiltKeys(f, [[0, 0], [wf(scene, 1, 'than'), 8]]);
  const L1 = at(scene, 1);
  return (
    <>
      <Balance cx={BX} cy={BY} s={BS} plan={plan} tilt={tilt} hot={f >= wf(scene, 2, 'heaviest') ? 4 : -1} />
      <EqSplit x={960} y={150} size={64} parts={[[T`1`, t.one], [T`{}+ 3`, t.three], [T`{}+ 9`, t.nine], [T`{}+ 27 =`, t.tw], [T`40`, wf(scene, 0, 'forty')]]} lastColor={GRN} />
      <EqSplit x={960} y={290} size={64} parts={[[T`40`, wf(scene, 1, 'forty')], [T`<`, wf(scene, 1, 'less')], [T`81`, wf(scene, 1, 'eighty-one')]]} lastColor={GRN} />
      <Card x={940} y={440} w={940} h={250} start={wf(scene, 1, 'each')} color={VIO} />
      <Label x={980} y={470} center={false} w={860} start={wf(scene, 1, 'each')} size={52} weight={900} color={VIO}>Each weight is bigger than all the smaller ones together</Label>
      <Label x={980} y={620} center={false} w={860} start={wf(scene, 1, 'smaller')} size={48} weight={800} color={C.muted}>1 + 3 + 9 + 27 &lt; 81</Label>
      <Win from={L1 + 130} to={INF}>
        <Chip x={1410} y={740} center start={wf(scene, 2, 'no')} color={GRN} soft size={52}>81 stays on the left</Chip>
      </Win>
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const plan = mkPlan(6, { 4: 'L' });
  return (
    <>
      <Balance cx={BX} cy={BY} s={BS} plan={plan} hot={4} />
      <Chip x={252} y={420} center start={wf(scene, 0, 'extra', 0, -20)} color={VIO} size={56}>+1</Chip>
      <Label x={1410} y={200} start={wf(scene, 0, 'heaviest')} size={52} weight={900} color={GRN}>heaviest weight → left pan</Label>
      <Label x={1410} y={300} start={wf(scene, 0, 'extra', 0, -14)} size={52} weight={900} color={VIO}>left pan has +1 weight</Label>
      <Card x={940} y={440} w={940} h={330} start={at(scene, 1)} color={VIO} />
      <Label x={980} y={470} center={false} start={at(scene, 1, 0.1)} size={52} weight={900} color={C.muted}>small weights:</Label>
      <Label x={980} y={555} center={false} start={wf(scene, 1, 'right')} size={56} weight={900} color={VIO}>right count ≤ left count</Label>
      <Chip x={980} y={660} start={wf(scene, 1, 'tie')} color={OK} soft size={52}>tie OK</Chip>
    </>
  );
};

// ---------- the 3 x 3 grid of the 1 g and 3 g placements ----------
const LOCS: Loc[] = ['L', 'S', 'R'];
const mirror = (l: Loc): Loc => (l === 'L' ? 'R' : l === 'R' ? 'L' : 'S');
const cellItems = (r: number, c: number, flip = false): PicItem[] => {
  const a = flip ? mirror(LOCS[r]) : LOCS[r];
  const b = flip ? mirror(LOCS[c]) : LOCS[c];
  return [['3', b], ['1', a]];
};
const isTie = (r: number, c: number) => {
  const a = LOCS[r], b = LOCS[c];
  const nl = (a === 'L' ? 1 : 0) + (b === 'L' ? 1 : 0);
  const nr = (a === 'R' ? 1 : 0) + (b === 'R' ? 1 : 0);
  return nl === nr;
};
const leftAhead = (r: number, c: number, flip = false) => {
  const a = flip ? mirror(LOCS[r]) : LOCS[r];
  const b = flip ? mirror(LOCS[c]) : LOCS[c];
  const nl = (a === 'L' ? 1 : 0) + (b === 'L' ? 1 : 0);
  const nr = (a === 'R' ? 1 : 0) + (b === 'R' ? 1 : 0);
  return nl - nr;
};
const GX = (c: number) => 60 + c * 285;
const GY = (r: number) => 125 + r * 225;

const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const plan = mkPlan(6, {}, { 0: [[wf(scene, 0, 'alone'), 'L']] });
  const tHead = wf(scene, 0, 'table');
  const cells = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
  const tieStart = (r: number, c: number) => (r === 1 && c === 1 ? wf(scene, 2, 'both') : wf(scene, 2, 'one on each'));
  const pStart = wf(scene, 2, 'placements', 0, -6);
  return (
    <>
      <Win from={0} to={L1}>
        <Balance cx={BX} cy={BY} s={BS} plan={plan} hot={f >= wf(scene, 0, 'one gram') ? 0 : -1} />
      </Win>
      {/* L2: the three places for the 1 g */}
      <Win from={L1} to={L2}>
        <Pic x={60} y={150} items={[['3', 'L', true], ['1', 'L']]} start={wf(scene, 1, 'left')} border={OK} mark="ok" />
        <Pic x={345} y={150} items={[['3', 'L', true], ['1', 'S']]} start={wf(scene, 1, 'off')} border={OK} mark="ok" />
        <Pic x={630} y={150} items={[['3', 'L', true], ['1', 'R']]} start={wf(scene, 1, 'right')} border={RED} mark="bad" />
        <Label x={480} y={410} start={wf(scene, 1, 'one weight each')} size={48} weight={800} color={RED}>1 weight each: not more</Label>
        <Label x={480} y={500} start={wf(scene, 1, 'the one')} size={48} weight={800} color={C.muted}>3 g is on the left in all three</Label>
      </Win>
      {/* L3: the nine placements of 1 g and 3 g */}
      <Win from={L2} to={INF}>
        {cells.map(([r, c], k) => (
          <Pic key={k} x={GX(c)} y={GY(r)} items={cellItems(r, c)} start={pStart + k * 3}
            border={isTie(r, c) && f >= tieStart(r, c) ? AMB : '#cfd4e2'} fill={isTie(r, c) && f >= tieStart(r, c) ? AT : '#fff'} />
        ))}
        <Chip x={1410} y={560} center start={wf(scene, 2, 'heaviest nine') + 4} color={GRN} soft size={52}>9 g sits on the left</Chip>
        <Chip x={1410} y={660} center start={wf(scene, 2, 'three are')} color={AMB} size={52}>3 ties</Chip>
      </Win>
      <Table x={TBL_X} head={tHead} cols={COLS3} rows={[
        [{ t: '1 g', at: wf(scene, 0, 'one gram') }, { t: '—', at: wf(scene, 0, 'one gram') }, { t: '1', at: wf(scene, 0, 'one way'), color: GRN }],
        [{ t: '3 g', at: wf(scene, 1, 'three') }, { t: '3', at: wf(scene, 2, 'nine placements') }, { t: '2', at: wf(scene, 1, 'two ways'), color: GRN }],
        [{ t: '9 g', at: wf(scene, 2, 'nine') }, { t: '9', at: wf(scene, 2, 'nine placements') }, null],
      ]} />
    </>
  );
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 1, 'six');
  const la = wf(scene, 1, 'left ahead');
  const ra = wf(scene, 1, 'right ahead');
  const flipAt = wf(scene, 1, 'turns');
  const cells = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
  const pairCol = (r: number, c: number) => {
    const key = Math.min(r * 3 + c, (2 - r) * 3 + (2 - c));
    return key === 0 ? C.blue : key === 1 ? VIO : '#e05fa0';
  };
  return (
    <>
      {cells.map(([r, c], k) => {
        const tie = isTie(r, c);
        const e = tie ? 0 : ease(f, flipAt, 32);
        const mir = e > 0.5;
        const shown = leftAhead(r, c, mir);
        const paired = !tie && f >= six;
        const showFill = f >= la && !tie;
        const fill = tie ? AT : showFill ? (shown > 0 ? GT : VT) : '#fff';
        const border = tie ? AMB : paired ? pairCol(r, c) : '#cfd4e2';
        return <Pic key={k} x={GX(c)} y={GY(r)} items={cellItems(r, c, mir)} start={0} border={border} fill={fill} deg={e * 180} scale={1 + 0.06 * Math.sin(Math.PI * e)} />;
      })}
      <Table x={TBL_X} head={0} cols={COLS3} rows={[
        [{ t: '1 g', at: 0 }, { t: '—', at: 0 }, { t: '1', at: 0, color: GRN }],
        [{ t: '3 g', at: 0 }, { t: '3', at: 0 }, { t: '2', at: 0, color: GRN }],
        [{ t: '9 g', at: 0 }, { t: '9', at: 0 }, { t: '6', at: wf(scene, 2, 'makes six'), color: GRN }],
      ]} />
      <Chip x={940} y={520} start={six} color={C.muted} soft size={48}>6 not ties</Chip>
      <Chip x={1280} y={520} start={la} color={OK} soft size={48}>left has more</Chip>
      <Chip x={940} y={600} start={ra} color={VIO} soft size={48}>right has more</Chip>
      <EqSplit x={940} y={700} size={60} parts={[[T`6 \div 2 =`, wf(scene, 2, 'half')], [T`3`, wf(scene, 2, 'three')]]} />
      <EqSplit x={1400} y={700} size={60} parts={[[T`3`, wf(scene, 2, 'three plus')], [T`{}+ 3 =`, wf(scene, 2, 'three ties')], [T`6`, wf(scene, 2, 'makes six', 1)]]} lastColor={GRN} />
    </>
  );
};

// ---------- the ties ----------
const FormulaCard: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Card x={60} y={130} w={840} h={205} start={start} color={VIO} />
    <Eq x={480} y={150} center start={start + 4} tex={T`\text{good} = \dfrac{\text{total} + \text{ties}}{2}`} size={58} />
  </>
);
const Ties: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const g = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 940;
  const row = (y: number, text: string, at0: number) => <Label x={RX} y={y} center={false} start={at0} size={48} weight={800} color={C.muted}>{text}</Label>;
  return (
    <>
      <FormulaCard start={g(0, 'total')} />
      <Prog x={480} y={360} center steps={[[g(0, 'over'), T`\dfrac{9 + 3}{2} = 6`]]} size={64} />
      {/* k = 3 */}
      <Win from={L1} to={L2}>
        <Label x={RX} y={130} center={false} start={L1} size={56} weight={900} color={VIO}>3 small weights</Label>
        {row(215, 'all off:', g(1, 'all off'))}
        <Eq x={RX + 330} y={208} start={g(1, 'one way')} tex={T`1`} size={60} />
        {row(305, 'one on each pan:', g(1, 'one on each'))}
        <Prog x={RX + 520} y={298} steps={[[g(1, 'three times'), T`3 \times \phantom{2} =\phantom{6}`], [g(1, 'two'), T`3 \times 2 =\phantom{6}`], [g(1, 'six'), T`3 \times 2 = 6`]]} size={60} />
        <Prog x={RX} y={420} steps={[[g(1, 'seven', 0, -34), T`1 + 6 =\phantom{7}`], [g(1, 'seven', 0, 2), T`1 + 6 = 7`]]} size={64} />
      </Win>
      {/* k = 4 */}
      <Win from={L2} to={L3}>
        <Label x={RX} y={130} center={false} start={L2} size={56} weight={900} color={VIO}>4 small weights</Label>
        {row(215, 'all off:', g(2, 'one'))}
        <Eq x={RX + 330} y={208} start={g(2, 'one')} tex={T`1`} size={60} />
        {row(305, 'one on each pan:', g(2, 'four times'))}
        <Prog x={RX + 520} y={298} steps={[[g(2, 'four times'), T`4 \times 3 =\phantom{12}`], [g(2, 'twelve'), T`4 \times 3 = 12`]]} size={60} />
        {row(395, 'two on each pan:', g(2, 'two on each'))}
        <Eq x={RX + 520} y={388} start={g(2, 'six')} tex={T`6`} size={60} />
        <Prog x={RX} y={510} steps={[[g(2, 'nineteen', 0, -30), T`1 + 12 + 6 =\phantom{19}`], [g(2, 'nineteen', 0, 2), T`1 + 12 + 6 = 19`]]} size={64} />
      </Win>
      {/* k = 5 */}
      <Win from={L3} to={INF}>
        <Label x={RX} y={130} center={false} start={L3} size={56} weight={900} color={VIO}>5 small weights</Label>
        {row(215, 'all off:', g(3, 'one'))}
        <Eq x={RX + 330} y={208} start={g(3, 'one')} tex={T`1`} size={60} />
        {row(305, 'one on each pan:', g(3, 'five times'))}
        <Prog x={RX + 520} y={298} steps={[[g(3, 'five times'), T`5 \times 4 =\phantom{20}`], [g(3, 'twenty'), T`5 \times 4 = 20`]]} size={60} />
        {row(395, 'two on each pan:', g(3, 'ten'))}
        <Prog x={RX + 520} y={388} steps={[[g(3, 'ten'), T`10 \times 3 =\phantom{30}`], [g(3, 'thirty'), T`10 \times 3 = 30`]]} size={60} />
        <Label x={RX} y={480} center={false} start={g(3, 'ten')} size={48} weight={700} color={C.muted}>10 ways to pick the left pair</Label>
        <Label x={RX} y={540} center={false} start={g(3, 'times three')} size={48} weight={700} color={C.muted}>3 ways to pick the right pair</Label>
        <Prog x={RX} y={620} steps={[[g(3, 'fifty-one', 0, -34), T`1 + 20 + 30 =\phantom{51}`], [g(3, 'fifty-one', 0, 2), T`1 + 20 + 30 = 51`]]} size={64} />
      </Win>
      {/* tally */}
      <Chip x={60} y={745} start={g(1, 'seven')} color={AMB} soft size={48}>3 small: 7 ties</Chip>
      <Chip x={500} y={745} start={g(2, 'nineteen')} color={AMB} soft size={48}>4 small: 19 ties</Chip>
      <Chip x={960} y={745} start={g(3, 'fifty-one')} color={AMB} soft size={48}>5 small: 51 ties</Chip>
    </>
  );
};

// ---------- the table, filled ----------
const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4);
  const ans = L4;
  const end = lineEnd(scene, 4);
  const hl = [g(3, 'one'), g(3, 'two'), g(3, 'six'), g(3, 'seventeen'), g(3, 'fifty'), g(3, 'one hundred forty-seven')];
  return (
    <>
      <FormulaCard start={0} />
      <Prog x={60} y={355} steps={[[g(0, 'plus', 0, -14), T`\dfrac{27 + \phantom{7}}{\phantom{2}} = \phantom{17}`], [g(0, 'seven'), T`\dfrac{27 + 7}{\phantom{2}} = \phantom{17}`], [g(0, 'two', 0, -4), T`\dfrac{27 + 7}{2} = \phantom{17}`], [g(0, 'seventeen', 0, -4), T`\dfrac{27 + 7}{2} = 17`]]} size={56} />
      <Prog x={480} y={355} steps={[[g(1, 'plus', 0, -14), T`\dfrac{81 + \phantom{19}}{\phantom{2}} = \phantom{50}`], [g(1, 'nineteen', 0, -4), T`\dfrac{81 + 19}{\phantom{2}} = \phantom{50}`], [g(1, 'two', 0, -4), T`\dfrac{81 + 19}{2} = \phantom{50}`], [g(1, 'fifty', 0, -4), T`\dfrac{81 + 19}{2} = 50`]]} size={56} />
      <Prog x={60} y={530} steps={[[g(2, 'plus', 0, -14), T`\dfrac{243 + \phantom{51}}{\phantom{2}} = \phantom{147}`], [g(2, 'fifty-one', 0, -4), T`\dfrac{243 + 51}{\phantom{2}} = \phantom{147}`], [g(2, 'half', 0, -4), T`\dfrac{243 + 51}{2} = \phantom{147}`], [g(2, 'forty-seven', 0, -10), T`\dfrac{243 + 51}{2} = 147`]]} size={56} />
      <ChoiceRow x={60} y={720} start={L4} greenAt={ans + 8} />
      <Table x={TBL_X} head={0} cols={COLS3} rowBg={{ 6: f >= ans ? GT : '#fff' }} rows={[
        [{ t: '1 g', at: 0 }, { t: '—', at: 0 }, { t: '1', at: 0, color: GRN, hl: hl[0] }],
        [{ t: '3 g', at: 0 }, { t: '3', at: 0 }, { t: '2', at: 0, color: GRN, hl: hl[1] }],
        [{ t: '9 g', at: 0 }, { t: '9', at: 0 }, { t: '6', at: 0, color: GRN, hl: hl[2] }],
        [{ t: '27 g', at: g(0, 'twenty-seven') }, { t: '27', at: g(0, 'twenty-seven', 0, 0, 1) }, { t: '17', at: g(0, 'seventeen'), color: GRN, hl: hl[3] }],
        [{ t: '81 g', at: g(1, 'eighty-one') }, { t: '81', at: g(1, 'eighty-one', 0, 0, 1) }, { t: '50', at: g(1, 'fifty'), color: GRN, hl: hl[4] }],
        [{ t: '243 g', at: g(2, 'two hundred forty-three') }, { t: '243', at: g(2, 'two hundred forty-three', 0, 0, 1) }, { t: '147', at: g(2, 'one hundred forty-seven'), color: GRN, hl: hl[5] }],
        [{ t: 'total', at: g(3, 'that') }, null, f >= ans ? { t: '223', at: ans, color: OK } : { t: '?', at: g(3, 'that'), color: C.muted }],
      ]} />
      <Confetti x={1400} y={430} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const BARX = 60, BARW = 800, BARY = 380;
  const scale = BARW / 364;
  const tW = 82 * scale, hW = 141 * scale;
  const tot = g(0, 'three hundred sixty-four');
  const T1 = [g(1, 'one'), g(1, 'one', 0, 0, 1), g(1, 'three'), g(1, 'seven'), g(1, 'nineteen'), g(1, 'fifty-one')];
  const sp = g(2, 'swapping');
  return (
    <>
      <Prog x={60} y={130} steps={[
        [g(0, 'one', 0, 0), T`1 +\phantom{3 + 9 + \dots + 243 = 364}`], [g(0, 'three'), T`1 + 3 +\phantom{9 + \dots + 243 = 364}`], [g(0, 'nine'), T`1 + 3 + 9 + \dots +\phantom{243 = 364}`],
        [g(0, 'two hundred forty-three'), T`1 + 3 + 9 + \dots + 243 =\phantom{364}`], [tot, T`1 + 3 + 9 + \dots + 243 = 364`]]} size={56} />
      <Prog x={60} y={215} steps={[
        [T1[0], T`1 +\phantom{1 + 3 + 7 + 19 + 51 = 82}`], [T1[1], T`1 + 1 +\phantom{3 + 7 + 19 + 51 = 82}`], [T1[2], T`1 + 1 + 3 +\phantom{7 + 19 + 51 = 82}`], [T1[3], T`1 + 1 + 3 + 7 +\phantom{19 + 51 = 82}`],
        [T1[4], T`1 + 1 + 3 + 7 + 19 +\phantom{51 = 82}`], [T1[5], T`1 + 1 + 3 + 7 + 19 + 51 =\phantom{82}`], [g(1, 'eighty-two'), T`1 + 1 + 3 + 7 + 19 + 51 = 82`]]} size={56} />
      <Label x={60} y={300} center={false} start={T1[0]} end={g(2, 'take', 0, -4)} size={48} weight={700} color={MET}>1 g row: nothing to place (0 vs 0)</Label>
      <Label x={60} y={360} center={false} start={T1[1]} end={g(2, 'take', 0, -4)} size={48} weight={700} color={MET}>3 g row: the 1 g stays off</Label>
      {/* the bar */}
      <Win from={g(2, 'take', 0, -4)} to={L4}>
        <div style={{ position: 'absolute', left: BARX, top: BARY, width: tW, height: 84, background: AMB, borderRadius: '16px 0 0 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff' }}>82</div>
        <div style={{ position: 'absolute', left: BARX + tW, top: BARY, width: hW, height: 84, background: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff', opacity: 0.9 }}>
          <BarNum a={g(2, 'one hundred forty-one')} />
        </div>
        <div style={{ position: 'absolute', left: BARX + tW + hW, top: BARY, width: hW, height: 84, background: VIO, borderRadius: '0 16px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff', opacity: 0.9 }}>
          <BarNum a={g(2, 'one hundred forty-one')} />
        </div>
        <Label x={BARX + tW / 2} y={BARY + 96} start={g(2, 'take')} size={48} color={AMB}>ties</Label>
        <Label x={BARX + tW + hW / 2} y={BARY + 96} start={g(2, 'swapping')} size={48} color={GRN}>left ahead</Label>
        <Label x={BARX + tW + hW * 1.5} y={BARY + 96} start={g(2, 'swapping')} size={48} color={VIO}>right ahead</Label>
        <Label x={BARX + tW + hW} y={BARY - 66} start={g(2, 'swapping')} size={56} color={C.ink}>⇄</Label>
      </Win>
      <Prog x={60} y={530} steps={[[g(2, 'take'), T`364 - 82 =\phantom{282}`], [g(2, 'two hundred eighty-two'), T`364 - 82 = 282`]]} size={60} end={L4} />
      <Prog x={60} y={615} steps={[[sp, T`282 \div 2 =\phantom{141}`], [g(2, 'one hundred forty-one'), T`282 \div 2 = 141`]]} size={60} end={L4} />
      <Prog x={60} y={700} steps={[[g(3, 'one hundred forty-one'), T`141 +\phantom{82 = 223}`], [g(3, 'eighty-two'), T`141 + 82 =\phantom{223}`], [g(3, 'two hundred twenty-three'), T`141 + 82 = ${gc(223)}`]]} size={64} end={L4} />
      <Win from={L4} to={INF}>
        <Card x={60} y={350} w={840} h={410} start={L4} color={VIO} />
        <Label x={480} y={375} start={L4 + 6} size={52} weight={900} color={VIO}>When to use it</Label>
        <Label x={100} y={460} center={false} w={760} start={g(4, 'swapping')} size={52} weight={800}>Swapping sides pairs up the cases</Label>
        <Label x={100} y={610} center={false} w={760} start={g(4, 'count')} size={52} weight={800} color={GRN}>→ count the ties, halve the rest</Label>
      </Win>
      <Table x={TBL_X} head={0} cols={[{ label: 'heaviest', w: 200 }, { label: 'total', w: 200 }, { label: 'ties', w: 200 }]} rows={[
        [{ t: '1 g', at: 0 }, { t: '1', at: g(0, 'one'), hl: g(0, 'one') }, { t: '1', at: T1[0], color: AMB }],
        [{ t: '3 g', at: 0 }, { t: '3', at: g(0, 'three'), hl: g(0, 'three') }, { t: '1', at: T1[1], color: AMB }],
        [{ t: '9 g', at: 0 }, { t: '9', at: g(0, 'nine'), hl: g(0, 'nine') }, { t: '3', at: T1[2], color: AMB }],
        [{ t: '27 g', at: 0 }, { t: '…', at: g(0, 'up'), color: C.muted }, { t: '7', at: T1[3], color: AMB }],
        [{ t: '81 g', at: 0 }, { t: '…', at: g(0, 'up'), color: C.muted }, { t: '19', at: T1[4], color: AMB }],
        [{ t: '243 g', at: 0 }, { t: '243', at: g(0, 'two hundred forty-three'), hl: g(0, 'two hundred forty-three') }, { t: '51', at: T1[5], color: AMB }],
      ]} />
    </>
  );
};
// bar helpers (text only appears once its number is spoken)
const BarNum: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) }}>141</span>;
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const f = useCurrentFrame();
  const hdr = (txt: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={56}>{txt}</Chip>;
  const BX0 = 150, BW = 1300, BYY = 540;
  const sc = BW / 364;
  const t82 = 82 * sc, h141 = 141 * sc, h182 = 182 * sc;
  // B: the tie piece slides from the right half to the left half
  const slide = ease(f, g(3, 'ties'), 24);
  return (
    <>
      <Card x={100} y={160} w={1700} h={660} start={0} end={L4} />
      <Card x={100} y={160} w={1700} h={660} start={L4} end={L5} />
      <Card x={100} y={160} w={1700} h={660} start={L5} />
      {/* A: 141 */}
      {hdr('A  141', g(0, 'one hundred forty-one'), L2)}
      <Label x={150} y={300} center={false} start={g(0, 'left ahead')} end={L2} size={56} weight={800}>141 = the left-ahead pile only</Label>
      <Win from={g(0, 'left ahead')} to={L2}>
        <div style={{ position: 'absolute', left: BX0, top: BYY, width: t82, height: 84, background: AT, border: `4px dashed ${AMB}`, boxSizing: 'border-box', borderRadius: '16px 0 0 16px' }} />
        <div style={{ position: 'absolute', left: BX0 + t82, top: BYY, width: h141, height: 84, background: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff' }}>141</div>
        <div style={{ position: 'absolute', left: BX0 + t82 + h141, top: BYY, width: h141, height: 84, background: NEU, borderRadius: '0 16px 16px 0' }} />
        <Label x={BX0 + t82 / 2} y={BYY + 96} start={g(0, 'no')} size={48} color={AMB}>ties</Label>
        <Label x={BX0 + t82 + h141 / 2} y={BYY + 96} start={g(0, 'left ahead')} size={48} color={GRN}>left ahead</Label>
        <Label x={BX0 + t82 + h141 * 1.5} y={BYY + 96} start={g(0, 'left ahead')} size={48} color={C.muted}>right ahead</Label>
      </Win>
      <Chip x={1100} y={185} start={g(0, 'no ties')} end={L2} color={AMB} size={52}>no ties</Chip>
      <Chip x={150} y={400} start={g(1, 'forgot')} end={L2} color={VIO} size={60}>+1</Chip>
      <Strike x={140} y={427} w={140} start={g(1, 'forgot', 0, 8)} end={L2} />
      <Label x={330} y={402} center={false} start={g(1, 'forgot')} end={L2} size={52} weight={800} color={RED}>forgotten</Label>
      {/* B: 182 */}
      {hdr('B  182', g(2, 'one hundred eighty-two'), L4)}
      <Prog x={150} y={300} end={L4} steps={[[g(2, 'half'), T`\text{half of }\phantom{364} = 182`], [g(2, 'three hundred sixty-four'), T`\text{half of } 364 = 182`]]} size={64} />
      <Win from={g(3, 'counts')} to={L4}>
        <div style={{ position: 'absolute', left: BX0, top: BYY, width: h182, height: 84, background: NEU, borderRadius: '16px 0 0 16px' }} />
        <div style={{ position: 'absolute', left: BX0 + h182, top: BYY, width: h182, height: 84, background: NEU, borderRadius: '0 16px 16px 0' }} />
        <div style={{ position: 'absolute', left: BX0 + h182 + (1 - slide) * 20 - slide * (h182 - 0), top: BYY, width: t82, height: 84, background: AMB, borderRadius: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }} />
        <Label x={BX0 + h182 / 2} y={BYY + 96} start={g(3, 'counts')} size={48} color={C.muted}>left</Label>
        <Label x={BX0 + h182 * 1.5} y={BYY + 96} start={g(3, 'counts')} size={48} color={C.muted}>right</Label>
      </Win>
      <Label x={150} y={400} center={false} start={g(3, 'but')} end={L4} size={52} weight={800} color={RED}>ties count for the left</Label>
      {/* D: 264 */}
      {hdr('D  264', g(4, 'two hundred sixty-four'), L5)}
      <Prog x={150} y={300} end={L5} steps={[
        [g(4, 'three hundred sixty-four'), T`\dfrac{364 + \phantom{2 \times 82}}{\phantom{2}} = 264`],
        [g(4, 'two', 0, 0, 1), T`\dfrac{364 + 2 \times \phantom{82}}{\phantom{2}} = 264`],
        [g(4, 'eighty-two'), T`\dfrac{364 + 2 \times 82}{\phantom{2}} = 264`],
        [g(4, 'over'), T`\dfrac{364 + 2 \times 82}{2} = 264`]]} size={64} />
      <Chip x={150} y={500} start={g(4, 'twice')} end={L5} color={RED} soft size={52}>ties counted twice</Chip>
      {/* E: 364 */}
      {hdr('E  364', g(5, 'three hundred sixty-four'), INF)}
      <Eq x={150} y={300} start={g(5, 'three hundred sixty-four')} tex={T`364`} size={96} />
      <Label x={150} y={470} center={false} start={g(5, 'every')} size={52} weight={800}>left pan heavier</Label>
      <Label x={150} y={560} center={false} start={g(5, 'every')} size={52} weight={800} color={VIO}>more weights than the right</Label>
      <Strike x={140} y={597} w={720} start={g(5, 'any')} />
      <Chip x={150} y={660} start={g(5, 'any')} color={RED} soft size={52}>any weight count</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const pulses: Record<number, number> = { 0: g(0, 'one'), 1: g(0, 'two'), 2: g(0, 'four'), 3: g(0, 'eight') };
  return (
    <>
      <Balance cx={BX} cy={BY} s={BS} plan={mkPlan(4)} items={IT4} tilt={0} pulses={pulses} />
      <Card x={940} y={200} w={940} h={330} start={g(1, 'how')} color={GRN} />
      <Label x={980} y={225} center={false} w={860} start={g(1, 'how')} size={52} weight={800}>Left pan heavier, <span style={{ color: VIO }}>AND</span> at least as many weights as the right.</Label>
      <Label x={980} y={430} center={false} w={860} start={g(1, 'how')} size={52} weight={900} color={GRN}>How many placements?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={125} w={1290} h={190} start={0} color={GRN} />
    <Label x={100} y={145} center={false} w={1220} start={0} size={52} weight={800}>Left pan heavier, <span style={{ color: VIO }}>AND</span> at least as many weights as the right. How many placements?</Label>
    <Balance cx={380} cy={470} s={0.6} plan={mkPlan(4)} items={IT4} tilt={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const plan2 = mkPlan(4, {}, {
    3: [[g(0, 'eight'), 'L'], [L2, 'S'], [g(3, 'eight'), 'L']],
    0: [[g(0, 'one'), 'R'], [L2 - 2, 'S'], [g(2, 'one'), 'R'], [L3 - 2, 'S'], [g(3, 'two', 0, 6), 'R']],
    1: [[g(0, 'two'), 'R'], [L2 - 2, 'S'], [g(2, 'two'), 'R'], [L3 - 2, 'S'], [g(3, 'two', 0, 14), 'R']],
    2: [[g(0, 'four'), 'R'], [L2 - 2, 'S'], [g(2, 'four'), 'L'], [L3 - 2, 'S'], [g(3, 'three', 0, 0, 1), 'R']],
  });
  const f = useCurrentFrame();
  const PY = 160;
  return (
    <>
      <Balance cx={BX} cy={BY} s={BS} plan={plan2} items={IT4} hot={f >= L3 ? 3 : f >= L2 ? 2 : -1} />
      {/* L1-L2 */}
      <Win from={0} to={L2}>
        <EqSplit x={960} y={150} size={64} parts={[[T`1`, g(0, 'one')], [T`{}+ 2`, g(0, 'two')], [T`{}+ 4 =`, g(0, 'four')], [T`7`, g(0, 'seven')]]} lastColor={GRN} />
        <EqSplit x={960} y={270} size={64} parts={[[T`7 <`, g(0, 'so', 0, -2)], [T`8`, g(0, 'so', 0, 2)]]} />
        <EqSplit x={960} y={420} size={60} parts={[[T`1`, g(1, 'one')], [T`{}+ 3`, g(1, 'three')], [T`{}+ 9`, g(1, 'nine')], [T`{}+ 27 =`, g(1, 'twenty-seven')], [T`40`, g(1, 'forty')]]} lastColor={GRN} />
      </Win>
      <Label x={900} y={600} center={false} w={950} start={g(1, 'placements')} end={L2} size={48} weight={700} color={MET}>heaviest 1, 2, 4, 8 g: 1, 3, 9, 27 placements</Label>
      {/* L3: a bad placement */}
      <Win from={L2} to={L3}>
        <Card x={940} y={150} w={940} h={440} start={L2} color={RED} />
        <Label x={980} y={175} center={false} w={860} start={L2 + 4} size={52} weight={900} color={RED}>bad: more weights on the right</Label>
        <Label x={980} y={290} center={false} w={860} start={g(2, 'with')} size={52} weight={800}>left: 1 weight (the 4 g)</Label>
        <Label x={980} y={380} center={false} w={860} start={g(2, 'one', 0, 0, 1)} size={52} weight={800}>right: 2 weights (1 g, 2 g)</Label>
        <Chip x={980} y={490} start={g(2, 'one way')} color={RED} soft size={52}>1 way</Chip>
      </Win>
      {/* L4: heaviest eight */}
      <Win from={L3} to={INF}>
        <Pic x={940} y={PY} w={220} h={268} items={[['8', 'L', true], ['1', 'R'], ['2', 'R'], ['4', 'S']]} start={g(3, 'ones', 0, 0)} border={OK} />
        <Pic x={1175} y={PY} w={220} h={268} items={[['8', 'L', true], ['1', 'R'], ['4', 'R'], ['2', 'S']]} start={g(3, 'ones', 0, 20)} border={OK} />
        <Pic x={1410} y={PY} w={220} h={268} items={[['8', 'L', true], ['2', 'R'], ['4', 'R'], ['1', 'S']]} start={g(3, 'ones', 0, 40)} border={OK} />
        <Pic x={1645} y={PY} w={220} h={268} items={[['8', 'L', true], ['1', 'R'], ['2', 'R'], ['4', 'R']]} start={g(3, 'all')} border={RED} />
        <Chip x={1175} y={450} center start={g(3, 'three')} color={OK} soft size={52}>3 ways</Chip>
        <Chip x={1755} y={450} center start={g(3, 'one way')} color={RED} soft size={52}>1 way</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={940} y={560} size={76} parts={[[T`40 -`, g(4, 'forty')], [T`5`, g(4, 'five')], [T`=`, L5 - 2], [T`35`, L5 + 2]]} lastColor={OK} />
      </Win>
      <Confetti x={1700} y={680} start={end} seed={9} />
      <Badge x={1700} y={690} value="35" start={L5 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={160} y={190} w={1600} h={470} start={0} end={L2} color={GRN} />
      <Label x={960} y={235} start={wf(scene, 0, 'each')} end={L2} size={64} weight={900} color={GRN}>Each weight beats all the smaller ones together</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'heaviest')} end={L2} size={72} weight={900}>→ the heaviest one decides</Label>
      <Card x={160} y={190} w={1600} h={470} start={L2} end={INF} color={VIO} />
      <Label x={960} y={235} start={wf(scene, 1, 'swap')} size={64} weight={900} color={VIO}>Swap the sides for the rest</Label>
      <Label x={960} y={400} start={wf(scene, 1, 'count')} size={72} weight={900}>and count the ties on their own</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep your balance, and keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  try1: Pause1,
  'sol1-key': Key,
  'sol1-setup': Setup,
  'sol1-small': Small,
  'sol1-swap': Swap,
  'sol1-ties': Ties,
  'sol1-table': TableScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the balance tipped left with FEWER weights on the left pan. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Heavier', <span key="u">AND <span style={{ color: RED }}>More?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Balance cx={330} cy={150} s={0.62} plan={mkPlan(6, { 0: 'L', 5: 'L', 2: 'R', 3: 'R', 4: 'R' })} tilt={8} shelfCx={330} shelfY={575} rodK={420} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
void rc;
void W;
