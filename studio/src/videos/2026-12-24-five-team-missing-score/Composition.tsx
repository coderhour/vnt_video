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

export const SLUG = '2026-12-24-five-team-missing-score';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const TEAL = '#2b9fd9';
const GREY = '#9aa3ad';
const SLATE = '#8d9ab3';
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const TEAM_COLOR: Record<string, string> = { A: GRN, B: VIO, C: AMB, D: TEAL, E: GREY, P: GRN, Q: VIO, R: AMB, S: TEAL, T: GREY };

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Arrow along a polyline (elbows), drawn progressively, head at the end. */
const PolyArrow: React.FC<{ pts: [number, number][]; start: number; end?: number; color?: string }> = ({ pts, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = lens.reduce((x, y) => x + y, 0);
  let left = total * ease(f, start, 28);
  const drawn: [number, number][] = [pts[0]];
  let ang = 0;
  for (let i = 0; i < lens.length; i++) {
    const a = pts[i], b = pts[i + 1];
    ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (left >= lens[i]) { drawn.push(b); left -= lens[i]; } else { drawn.push([a[0] + (b[0] - a[0]) * (left / lens[i]), a[1] + (b[1] - a[1]) * (left / lens[i])]); break; }
  }
  const tip = drawn[drawn.length - 1];
  const hx = (r: number) => tip[0] - Math.cos(ang + r) * 34;
  const hy = (r: number) => tip[1] - Math.sin(ang + r) * 34;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <polyline points={drawn.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={`${hx(0.5)},${hy(0.5)} ${tip[0]},${tip[1]} ${hx(-0.5)},${hy(-0.5)}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A team badge: a coloured disc with the team's letter (variant teams P–T: no letter). */
const TD: React.FC<{ id: string; size?: number; style?: React.CSSProperties }> = ({ id, size = 76, style }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: TEAM_COLOR[id], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxSizing: 'border-box', flex: 'none', ...style }}>{'ABCDE'.includes(id) ? id : ''}</div>
);

// ---------- the ink blot (ragged: never round, never an empty cell) ----------
const BLOT_R = [84, 56, 40, 78, 62, 34, 70, 90, 46, 38, 74, 58, 36, 66];
const BLOT_A = [0, 0.1, -0.05, 0.12, 0, -0.08, 0.06, 0, 0.1, -0.1, 0.05, 0, -0.06, 0.04];
const blotPath = (() => {
  const n = BLOT_R.length;
  const pts = BLOT_R.map((r, i) => {
    const a = (i / n) * Math.PI * 2 + BLOT_A[i];
    return [Math.cos(a) * r, Math.sin(a) * r * 0.8];
  });
  const mid = (a: number[], b: number[]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M ${mid(pts[n - 1], pts[0])}`;
  for (let i = 0; i < n; i++) d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mid(pts[i], pts[(i + 1) % n])}`;
  return `${d} Z`;
})();
const Blot: React.FC<{ w?: number; scale?: number }> = ({ w = 160, scale = 1 }) => (
  <svg width={w} height={(w * 180) / 220} viewBox="-110 -90 220 180" style={{ overflow: 'visible', transform: `scale(${scale})` }}>
    <g transform="rotate(-14)">
      <path d={blotPath} fill="#2f3440" />
      <circle cx={92} cy={-52} r={9} fill="#2f3440" />
      <circle cx={64} cy={46} r={24} fill="#2f3440" />
      <circle cx={-58} cy={-38} r={20} fill="#2f3440" />
      <circle cx={104} cy={10} r={6} fill="#2f3440" />
      <circle cx={-98} cy={34} r={7} fill="#2f3440" />
      <circle cx={52} cy={72} r={8} fill="#2f3440" />
      <circle cx={-34} cy={-80} r={6} fill="#2f3440" />
      <ellipse cx={-20} cy={-22} rx={20} ry={9} fill="rgba(255,255,255,0.16)" transform="rotate(-25 -20 -22)" />
    </g>
  </svg>
);

// ---------- the league table ----------
const ROW_H = 96, HEAD = 70, X0 = 20, TEAM_W = 170, PTS_W = 170, COL_W = 110, DOT_W = 200;
type Cell = [string, number];
type Row = {
  id: string; pts?: string; ptsAt?: number; at?: number; blot?: boolean; revealAt?: number; reveal?: string;
  wtl?: Cell[]; wtl2?: Cell[]; tickAt?: number; dots?: number;
};
const tableW = (wtl: boolean, dots: boolean) => X0 + TEAM_W + PTS_W + (wtl ? 3 * COL_W : 0) + (dots ? DOT_W : 0) + X0;
const tableH = (n: number) => HEAD + n * ROW_H + 10;

const e0 = (f: number, st: number, d: number) => (st <= 0 ? 1 : ease(f, st, d));
const LT: React.FC<{
  x: number; y: number; scale?: number; rows: Row[]; wtl?: boolean; dots?: boolean; splat?: boolean;
  hl?: [number, number, number][]; pulses?: number[];
}> = ({ x, y, scale = 1, rows, wtl = false, dots = false, splat = false, hl = [], pulses = [] }) => {
  const f = useCurrentFrame();
  const Wd = tableW(wtl, dots);
  const colX = (i: number) => X0 + TEAM_W + PTS_W + i * COL_W;
  const pulse = pulses.reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)))), 0);
  const letterColor = [OK, AMB, SLATE];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: Wd, height: tableH(rows.length), transform: `scale(${scale})`, transformOrigin: '0 0', boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: `0 0 0 4px ${C.line}, 0 6px 24px rgba(30,40,80,0.08)` }}>
      <div style={{ position: 'absolute', left: X0 + 8, top: 2, fontSize: 48, fontWeight: 800, color: C.muted }}>Team</div>
      <div style={{ position: 'absolute', left: X0 + TEAM_W, width: PTS_W, top: 2, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>Pts</div>
      {wtl && ['W', 'T', 'L'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: colX(i), width: COL_W, top: 2, textAlign: 'center', fontSize: 48, fontWeight: 800, color: letterColor[i] }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 16, right: 16, top: HEAD - 4, height: 4, borderRadius: 2, background: C.line }} />
      {rows.map((r, i) => {
        const a = r.at ?? 0;
        if (f < a - 1) return null;
        const top = HEAD + i * ROW_H;
        const color = TEAM_COLOR[r.id];
        const pa = r.ptsAt ?? a;
        const wipe = r.revealAt === undefined ? 0 : ease(f, r.revealAt, 16);
        const h = hl.find(([ri, s, e]) => ri === i && f >= s && f < e);
        const cells = r.wtl2 && f >= r.wtl2[0][1] ? r.wtl2 : r.wtl;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top, width: '100%', height: ROW_H, opacity: e0(f, a, 8) }}>
            {h && <div style={{ position: 'absolute', left: 8, right: 8, top: 4, height: ROW_H - 8, borderRadius: 22, border: `5px solid ${color}`, background: `${color}1f`, boxSizing: 'border-box' }} />}
            <TD id={r.id} size={76} style={{ position: 'absolute', left: X0 + 26, top: 10 }} />
            {r.pts !== undefined && f >= pa && (
              <div style={{ position: 'absolute', left: X0 + TEAM_W, width: PTS_W, top: 0, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: e0(f, pa, 8) }}>{r.pts}</div>
            )}
            {r.blot && (
              <>
                {r.reveal !== undefined && f >= (r.revealAt ?? INF) && (
                  <div style={{ position: 'absolute', left: X0 + TEAM_W, width: PTS_W, top: 0, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 72, fontWeight: 900, color: OK, transform: `scale(${pop(f, r.revealAt ?? 0)})` }}>{r.reveal}</div>
                )}
                {wipe < 1 && (
                  <div style={{ position: 'absolute', left: X0 + TEAM_W + PTS_W / 2 - 62, top: ROW_H / 2 - 50, width: 124, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(-30px -30px -30px ${wipe * 100}%)` }}>
                    <Blot w={120} scale={(splat ? pop(f, 2) : 1) * (1 + 0.12 * pulse)} />
                  </div>
                )}
              </>
            )}
            {r.tickAt !== undefined && f >= r.tickAt && (
              <div style={{ position: 'absolute', left: X0 + TEAM_W + PTS_W - 46, top: 0, lineHeight: `${ROW_H}px`, fontSize: 52, fontWeight: 900, color: OK, transform: `scale(${pop(f, r.tickAt)})` }}>✓</div>
            )}
            {wtl && cells && cells.map(([t, s], c) => f >= s && (
              <div key={`${c}${t}`} style={{ position: 'absolute', left: colX(c), width: COL_W, top: 0, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 60, fontWeight: 900, color: letterColor[c], ...fadeUp(f, s, 10) }}>{t}</div>
            ))}
            {dots && r.dots !== undefined && [0, 1, 2, 3].map((d) => f >= r.dots! + d * 6 && (
              <div key={d} style={{ position: 'absolute', left: X0 + TEAM_W + PTS_W + 16 + d * 44, top: ROW_H / 2 - 16, width: 32, height: 32, borderRadius: '50%', background: color, transform: `scale(${pop(f, r.dots! + d * 6)})` }} />
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; marks?: number[]; variant?: boolean }> = ({ x = 60, y = 135, w, sz, marks = [], variant = false }) => {
  const f = useCurrentFrame();
  const m = (i: number) => marks[i] ?? INF;
  const br = marks.length ? <br /> : null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Same rules, five new teams. Four of them finish with {mk(m(0), '9, 8, 7 and 0')} points. How many points does the {mk(m(1), 'fifth team')} have?</>
      ) : (
        <>
          {/* fixed line breaks: the marks turn bold, which would re-wrap the card */}
          Five teams {mk(m(0), 'each play every other team once')}. {br}{mk(m(1), <>A win gets 3 points, a tie gets 1 point for each {br}team, and a loss gets 0</>)}. {br}Teams A, B, C and D have {mk(m(2), '10, 7, 5 and 4')} points. {br}How many points did {mk(m(3), 'team E')} get?
        </>
      )}
    </div>
  );
};
const CHOICES = ['0', '1', '2', '3', '4'];
const ANSWER = 1;
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === ANSWER && f >= greenAt;
        return (
          <div key={i} style={{ width: 170, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ fontSize: 68, fontWeight: 900 }}>{c}</span>
            <span style={{ fontSize: 48, fontWeight: 800, color: green ? '#fff' : C.muted }}>{green ? '✓' : 'ABCDE'[i]}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- game slots: W / T / L ----------
const SLOT_COLOR: Record<string, string> = { W: OK, T: AMB, L: SLATE };
const Slots: React.FC<{ x: number; y: number; size?: number; from: number; states: { from: number; items: Cell[] }[]; flash?: number[]; flashAt?: number; ring?: string }> = ({ x, y, size = 130, from, states, flash = [], flashAt = INF, ring = RED }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const st = [...states].reverse().find((s) => f >= s.from) ?? states[0];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, from, 10) }}>
      {[0, 1, 2, 3].map((k) => {
        const it = st.items[k];
        const on = it && f >= it[1];
        const col = on ? SLOT_COLOR[it[0]] : C.line;
        const fl = flash.includes(k) && f >= flashAt;
        const p = fl ? 1 + 0.14 * Math.abs(Math.sin((f - flashAt) / 9)) * Math.max(0, 1 - (f - flashAt) / 80) : 1;
        return (
          <div key={k} style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: 22, border: `6px ${on ? 'solid' : 'dashed'} ${col}`, background: on ? `${col}22` : '#fff', color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.56), fontWeight: 900, transform: on ? `scale(${Math.min(1.1, pop(f, it[1])) * p})` : 'none', boxShadow: fl ? `0 0 0 8px ${ring}` : 'none' }}>
            {on ? it[0] : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a game tile ----------
const PAIRS: [string, string][] = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['B', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'D'], ['C', 'E'], ['D', 'E']];
const RX = 820;
const tileX = (k: number) => RX + (k % 5) * 214;
const Tile: React.FC<{ k: number; y: number; start: number; vals?: { t: React.ReactNode; from: number; to?: number; size?: number; color?: string }[] }> = ({ k, y, start, vals = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [a, b] = PAIRS[k];
  return (
    <div style={{ position: 'absolute', left: tileX(k), top: y + Math.floor(k / 5) * 160, width: 200, height: 144, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.06, pop(f, start))})`, opacity: ease(f, start, 6) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 6, display: 'flex', justifyContent: 'center', gap: 14 }}>
        <TD id={a} size={62} /><TD id={b} size={62} />
      </div>
      {vals.map((v, i) => f >= v.from && f < (v.to ?? INF) && (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, bottom: 2, textAlign: 'center', fontSize: Math.max(48, v.size ?? 56), fontWeight: 900, color: v.color ?? C.ink, whiteSpace: 'nowrap', ...fadeUp(f, v.from, 8) }}>{v.t}</div>
      ))}
    </div>
  );
};

/** A tie spot (team badge) that pops at `start` and can slide to a new place at `move`. */
const Spot: React.FC<{ id: string; x: number; y: number; start: number; move?: number; to?: [number, number] }> = ({ id, x, y, start, move = INF, to }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = to ? ease(f, move, 20) : 0;
  return <div style={{ position: 'absolute', left: x + ((to?.[0] ?? x) - x) * p, top: y + ((to?.[1] ?? y) - y) * p, transform: `scale(${pop(f, start)})` }}><TD id={id} size={76} /></div>;
};
/** Outline around one tied game (two spots). */
const PairBox: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 184 * ease(f, start, 10), height: 96, borderRadius: 48, border: `6px solid ${AMB}`, boxSizing: 'border-box', opacity: ease(f, start, 6) }} />;
};

// =================== scenes ===================
const PTS: Record<string, string> = { A: '10', B: '7', C: '5', D: '4' };
const MAIN = (extra: Partial<Record<string, Partial<Row>>> = {}): Row[] => ['A', 'B', 'C', 'D', 'E'].map((id) => ({ id, pts: PTS[id], blot: id === 'E', ...extra[id] }));
const rec = (w: string, t: string, l: string, a = -100, b = a, c = a): Cell[] => [[w, a], [t, b], [l, c]];
/** A, B, C filled in; D and E as given. */
const KNOWN = (d: Partial<Row> = {}, e: Partial<Row> = {}): Row[] => MAIN({ A: { wtl: rec('3', '1', '0') }, B: { wtl: rec('2', '1', '1') }, C: { wtl: rec('1', '2', '1') }, D: d, E: e });
const TX = 60, TY = 150;

const Intro: SceneComponent = ({ scene }) => {
  const miss = wf(scene, 0, 'missing');
  return <LT x={696} y={160} scale={1.2} rows={MAIN()} splat pulses={[miss, miss + 30]} />;
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const pulses = [wf(scene, 4, 'zero'), wf(scene, 4, 'one'), wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four')];
  const marks = [wf(scene, 1, 'each play'), wf(scene, 2, 'a win'), wf(scene, 3, 'ten'), wf(scene, 4, 'team e')];
  const rows = ['a', 'b', 'c', 'd'].map((t, i): [number, number, number] => {
    const s = wf(scene, 3, `team ${t}`);
    return [i, s, i === 3 ? at(scene, 4) : wf(scene, 3, `team ${'abcd'[i + 1]}`)];
  });
  return (
    <>
      <LT x={696 + 654 * k} y={160 - 10 * k} scale={1.2 - 0.2 * k} rows={MAIN()} hl={rows} />
      <QCard w={1220} sz={48} marks={marks} />
      <Chip x={1570} y={750} center start={wf(scene, 2, 'a win')} color={GRN} soft size={48}>W 3 · T 1 · L 0</Chip>
      <ChoiceRow x={60} y={650} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const four = wf(scene, 0, 'exactly four', 1);
  return (
    <>
      <LT x={60} y={150} dots rows={MAIN({ A: { dots: four }, B: { dots: four + 4 }, C: { dots: four + 8 }, D: { dots: four + 12 }, E: { dots: four + 16 } })} />
      <Chip x={800} y={300} start={four} color={GRN} soft size={64}>Each team: 4 games</Chip>
      <Label x={800} y={450} start={wf(scene, 0, 'other four')} size={56} color={C.muted}>one against each other team</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={840} sz={48} y={135} />
    <LT x={925} y={135} rows={MAIN()} />
    <ChoiceRow x={60} y={722} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: read each record ----------
const Records: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rows = MAIN({
    A: { wtl: rec('3', '1', '0', w(2, 'three'), w(2, 'tie'), w(2, 'tie', 0, 6)) },
    B: { wtl: rec('2', '1', '1', w(3, 'two wins'), w(3, 'one tie'), w(3, 'one loss')) },
    C: { wtl: rec('1', '2', '1', w(4, 'one win'), w(4, 'two ties'), w(4, 'one loss')) },
  });
  const [a1, a2, a3, a4] = sq(scene, 1, 'three plus plus one');
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} hl={[[0, 0, L4], [1, L4, L5], [2, L5, L6], [3, L6, INF]]} />
      <Win from={0} to={L4}>
        <Chip x={RX} y={150} start={0} color={GRN} size={56}>Team A</Chip>
        <Label x={RX + 300} y={158} start={w(0, 'ten points')} size={52}>10 points, 4 games</Label>
        <Slots x={RX} y={270} from={w(0, 'four games', 0, -6)} states={[
          { from: 0, items: [] },
          { from: L2, items: [['W', a1], ['W', a2], ['T', a3], ['T', a4]] },
          { from: L3, items: [['W', w(2, 'won')], ['W', w(2, 'three')], ['W', w(2, 'games')], ['T', w(2, 'last point')]] },
        ]} />
        <Win from={L2} to={L3}>
          <EqSplit x={RX} y={460} parts={[[T`3 + 3 + 1 + 1 =`, a1], [T`8`, w(1, 'eight')]]} />
          <Chip x={RX} y={580} start={w(1, 'not')} color={RED} size={52}>only 2 wins: not enough</Chip>
        </Win>
        <Win from={L3} to={L4}>
          <EqSplit x={RX} y={460} parts={[[T`9 + 1 =`, w(2, 'nine')], [T`10`, w(2, 'last point', 0, 6)]]} lastColor={OK} />
        </Win>
      </Win>
      <Win from={L4} to={L5}>
        <Chip x={RX} y={150} start={L4} color={VIO} size={56}>Team B: 7</Chip>
        <EqSplit x={RX} y={260} parts={[[T`3 + 1 + 1 + 1 =`, w(3, 'one win')], [T`6`, w(3, 'six')]]} />
        <Chip x={RX + 560} y={270} start={w(3, 'six', 0, 8)} color={RED} size={48}>too few</Chip>
        <EqSplit x={RX} y={370} parts={[[T`3 \times 3 =`, w(3, 'three wins')], [T`9`, w(3, 'nine')]]} />
        <Chip x={RX + 560} y={380} start={w(3, 'nine', 0, 8)} color={RED} size={48}>too many</Chip>
        <Slots x={RX} y={520} from={w(3, 'so')} states={[{ from: 0, items: [['W', w(3, 'two wins')], ['W', w(3, 'two wins', 1)], ['T', w(3, 'one tie')], ['L', w(3, 'one loss')]] }]} />
      </Win>
      <Win from={L5} to={L6}>
        <Chip x={RX} y={150} start={L5} color={AMB} size={56}>Team C: 5</Chip>
        <EqSplit x={RX} y={260} parts={[[T`1 + 1 + 1 + 1 =`, w(4, 'no wins')], [T`4`, w(4, 'four')]]} />
        <Chip x={RX + 560} y={270} start={w(4, 'four', 0, 8)} color={RED} size={48}>too few</Chip>
        <EqSplit x={RX} y={370} parts={[[T`3 + 3 =`, w(4, 'two wins')], [T`6`, w(4, 'six')]]} />
        <Chip x={RX + 560} y={380} start={w(4, 'six', 0, 8)} color={RED} size={48}>too many</Chip>
        <Slots x={RX} y={520} from={w(4, 'so')} states={[{ from: 0, items: [['W', w(4, 'one win')], ['T', w(4, 'two ties')], ['T', w(4, 'two ties', 1)], ['L', w(4, 'one loss')]] }]} />
      </Win>
      <Win from={L6}>
        <Chip x={RX} y={150} start={L6} color={TEAL} size={56}>Team D: 4</Chip>
        <Label x={RX + 400} y={158} start={w(5, 'two ways')} size={56}>two ways</Label>
        <Slots x={RX} y={300} size={108} from={w(5, 'one win', 0, -6)} states={[{ from: 0, items: [['W', w(5, 'one win')], ['T', w(5, 'one tie')], ['L', w(5, 'two losses')], ['L', w(5, 'two losses', 1)]] }]} />
        <Label x={RX} y={440} start={w(5, 'or', 0, 0)} size={56} color={C.muted}>or</Label>
        <Slots x={RX} y={540} size={108} from={w(5, 'or')} states={[{ from: 0, items: [['T', w(5, 'a tie')], ['T', w(5, 'all')], ['T', w(5, 'all four', 1)], ['T', w(5, 'games')]] }]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the whole league ----------
const Pool: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ten = w(0, 'ten games');
  const all3 = w(2, 'ten times three');
  return (
    <>
      <LT x={TX} y={TY} wtl rows={KNOWN()} hl={[0, 1, 2, 3].map((i): [number, number, number] => [i, w(3, 'ten', 0, i * 6), INF])} />
      <Win to={L3}>
        <EqSplit x={RX} y={150} parts={[[T`5 \times 4 =`, w(0, 'five')], [T`20`, w(0, 'twenty')]]} />
        <EqSplit x={RX} y={240} parts={[[T`20 \div 2 =`, w(0, 'two teams')], [T`10`, ten], [W('games'), w(0, 'ten games', 1)]]} />
      </Win>
      {PAIRS.map((_, k) => (
        <Tile key={k} k={k} y={370} start={ten + k * 3} vals={
          k === 0 ? [{ t: '3', from: w(1, 'three'), to: w(1, 'tied') }, { t: <Tex tex={T`1 + 1`} size={56} />, from: w(1, 'one plus one'), to: all3 }, { t: '3', from: all3 }] :
          [{ t: '3', from: k === 1 ? w(1, 'three') : all3 + k * 3 }]
        } />
      ))}
      <Win from={L2} to={L3}>
        <Chip x={RX} y={700} start={w(1, 'winner')} color={OK} size={52}>a winner: 3</Chip>
        <Chip x={RX + 450} y={700} start={w(1, 'just')} color={AMB} size={52}>a tie: 1 + 1 = 2</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={RX} y={150} parts={[[T`10 \times 3 =`, all3], [T`30`, w(2, 'thirty')]]} />
        <Chip x={RX} y={700} start={w(2, 'every tie')} color={AMB} size={52}>each tie: −1</Chip>
      </Win>
      <Win from={L4}>
        <EqSplit x={RX} y={150} parts={[[T`10 + 7 + 5 + 4 =`, w(3, 'ten')], [T`26`, w(3, 'twenty-six')]]} />
        <EqSplit x={RX} y={245} parts={[[T`30 - 26 =`, w(3, 'so')], [T`4`, w(3, 'four ties')]]} />
        <Chip x={RX} y={700} start={w(3, 'at most')} color={VIO} size={52}>at most 4 ties</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: could D tie all four? ----------
const TeamD: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const sx = (k: number) => RX + 40 + k * 100;
  const [p1, p2, p3, p4, p5] = sq(scene, 1, 'one one two four one', 'spots');
  const spots: [string, number][] = [['A', p1], ['B', p2], ['C', p3], ['C', p3 + 5], ['D', p4], ['D', p4 + 4], ['D', p4 + 8], ['D', p4 + 12], ['E', p5]];
  const move = L3 + 4;
  // five tied games: A-D, B-D, C-D, E-D, C-?
  const bx = [0, 250, 500, 0, 250].map((x) => RX + 100 + x);
  const by = [470, 470, 470, 600, 600];
  const slot = (g: number, s: number): [number, number] => [bx[g] + 12 + s * 84, by[g] + 10];
  const dest = [slot(0, 0), slot(1, 0), slot(2, 0), slot(4, 0), slot(0, 1), slot(1, 1), slot(2, 1), slot(3, 1), slot(3, 0)];
  return (
    <>
      <LT x={TX} y={TY} wtl rows={KNOWN()} hl={[[3, 0, L2], [4, w(0, 'team e'), L2]]} />
      <Label x={RX} y={145} start={0} size={52} color={TEAL}>If D tied all four…</Label>
      <Slots x={RX} y={220} size={104} from={w(0, 'tie')} states={[{ from: 0, items: [['T', w(0, 'tie')], ['T', w(0, 'tie', 0, 5)], ['T', w(0, 'all four')], ['T', w(0, 'all four', 1)]] }]} />
      <Strike x={RX - 10} y={268} w={500} start={w(2, 'tied games', 1, 8)} />
      <Win to={L2}>
        <Spot id="D" x={RX + 100} y={460} start={w(0, 'team e')} />
        <Spot id="E" x={RX + 500} y={460} start={w(0, 'team e', 1)} />
        <div style={{ position: 'absolute', left: RX + 186, top: 494, width: 304 * ease(f, w(0, 'tied'), 14), height: 10, borderRadius: 5, background: AMB }} />
        <Label x={RX + 338} y={420} center start={w(0, 'tied')} size={56} color={AMB}>tie</Label>
      </Win>
      <Win from={L2}>
        <Win to={L3}>
          <EqSplit x={RX} y={360} parts={[[T`1`, p1], [T`{}+ 1`, p2], [T`{}+ 2`, p3], [T`{}+ 4`, p4], [T`{}+ 1 =`, p5], [T`9`, w(1, 'nine')], [W('spots'), w(1, 'nine', 0, 6)]]} />
          <Chip x={RX} y={610} start={w(1, 'at least', 0, 0, 1)} color={VIO} soft size={52}>at least 9</Chip>
        </Win>
        {spots.map(([id, s], k) => <Spot key={k} id={id} x={sx(k)} y={480} start={s} move={move + k * 2} to={dest[k]} />)}
        {bx.map((x, g) => <PairBox key={g} x={x} y={by[g]} start={w(2, 'nine', 0, -10) + g * 7} />)}
        <Chip x={RX + 620} y={240} start={w(2, 'five')} color={VIO} size={52}>5 games</Chip>
        <Chip x={RX + 560} y={620} start={w(2, 'tied games', 1, 8)} color={RED} size={56}>5 &gt; 4</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const [p1, p2, p3, p4] = sq(scene, 0, 'one one two one', 'far');
  const land = w(4, 'one');
  // real pairs: A-B, C-D, C-E
  const bx = [RX + 100, RX + 350, RX + 600];
  const slot = (g: number, s: number): [number, number] => [bx[g] + 12 + s * 84, 440];
  const spots: [string, number, [number, number]][] = [['A', p1, slot(0, 0)], ['B', p2, slot(0, 1)], ['C', p3, slot(1, 0)], ['C', p3 + 6, slot(2, 0)], ['D', p4, slot(1, 1)]];
  const d = w(0, 'one win');
  return (
    <>
      <LT x={TX} y={TY} wtl rows={KNOWN({ wtl: rec('1', '1', '2', d, w(0, 'one tie'), w(0, 'one tie', 0, 8)) }, { revealAt: land, reveal: '1' })} hl={[[3, 0, L2], [4, w(1, 'team e'), L3]]} />
      <Win to={L3}>
        <EqSplit x={RX} y={160} parts={[[T`1`, p1], [T`{}+ 1`, p2], [T`{}+ 2`, p3], [T`{}+ 1 =`, p4], [T`5`, w(0, 'five')], [W('tie spots'), w(0, 'five', 0, 6)]]} />
        <Chip x={RX} y={300} start={w(1, 'odd')} color={AMB} size={56}>5 is odd</Chip>
        {spots.map(([id, s, to], k) => <Spot key={k} id={id} x={RX + 80 + k * 110} y={440} start={s} move={w(1, 'tied games', 0, k * 2)} to={to} />)}
        {bx.map((x, g) => <PairBox key={g} x={x} y={430} start={w(1, 'pairs', 0, -24 + g * 8)} />)}
        <Spot id="E" x={slot(2, 1)[0]} y={slot(2, 1)[1]} start={w(1, 'team e')} />
        <Chip x={RX} y={600} start={w(1, 'at least')} color={GRN} size={52}>E tied at least once</Chip>
        <PolyArrow pts={[[RX + 694, 540], [RX + 694, 730], [800, 730], [800, 652], [416, 652]]} start={w(1, 'at least', 0, 6)} />
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={RX} y={180} start={w(2, 'at least')} color={VIO} soft size={56}>at least 3 tied games</Chip>
        <EqSplit x={RX} y={330} size={72} parts={[[T`30 - 3 =`, w(2, 'thirty')], [T`27`, w(2, 'twenty-seven')]]} />
        <Label x={RX} y={450} start={w(2, 'twenty-seven', 0, 6)} size={52} color={C.muted}>the most the league can score</Label>
      </Win>
      <Win from={L4}>
        <EqSplit x={RX} y={180} size={72} parts={[[T`27 - 26 =`, w(3, 'twenty-six')], [<span style={{ display: 'inline-block', width: 90, height: 84, border: `6px dashed ${C.muted}`, borderRadius: 18 }} />, w(3, 'twenty-six', 0, 6)]]} end={land} />
        <Chip x={RX} y={330} start={w(3, 'at most')} color={VIO} size={52}>E: at most the rest</Chip>
        <Chip x={RX} y={450} start={w(3, 'at least')} color={GRN} size={52}>E: at least its tie</Chip>
        <Label x={RX} y={180} start={land} size={80} weight={900} color={OK}>Team E: 1 point</Label>
      </Win>
      <ChoiceRow x={RX} y={640} start={L5} greenAt={L5 + 6} />
      <Confetti x={RX + 280} y={690} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: one full set of results ----------
const Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tie = (s: number) => ({ t: 'tie', from: s, color: AMB });
  const win = (id: string, s: number) => ({ t: `${id} wins`, from: s, size: 48, color: OK });
  const [ad, ae] = [w(1, 'beats c', 0, 0), w(1, 'beats c', 0, 0)];
  const bd = w(1, 'beats d');
  // tile order = PAIRS
  const res = [
    tie(w(0, 'ties')),
    win('A', ad), win('A', ae + 8), win('A', ae + 16),
    win('C', w(1, 'beats b')), win('B', bd), win('B', bd + 8),
    tie(w(0, 'ties', 0, 0, 1)), tie(w(0, 'ties', 0, 14, 1)),
    win('D', w(1, 'beats e', 0, 0, 0)),
  ];
  const tick = lineEnd(scene, 1) - 6;
  const rows = KNOWN({ wtl: rec('1', '1', '2') }, { blot: false, pts: '1', wtl: rec('0', '1', '3') }).map((r, i) => ({ ...r, tickAt: tick + i * 6 }));
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} />
      {PAIRS.map((_, k) => <Tile key={k} k={k} y={260} start={4 + k * 3} vals={[res[k]]} />)}
      <Label x={RX} y={150} start={0} size={56}>One set of results that fits</Label>
      <Chip x={RX} y={640} start={tick} color={GRN} size={56}>10, 7, 5, 4, 1</Chip>
    </>
  );
};

// ---------- solution 2: wins and losses ----------
const Scale: React.FC<{ cx: number; cy: number; start: number; tips: [number, number, number][]; leftT: Cell[]; rightT: Cell[] }> = ({ cx, cy, start, tips, leftT, rightT }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const deg = tips.reduce((m, [a, b, d]) => m + d * ease(f, a, 18) * (1 - ease(f, b, 18)), 0);
  const a = (deg * Math.PI) / 180;
  const L = 280;
  const lx = cx - L * Math.cos(a), ly = cy + L * Math.sin(a);
  const rx = cx + L * Math.cos(a), ry = cy - L * Math.sin(a);
  const pan = (px: number, py: number, items: Cell[], label: string, color: string) => {
    const cur = [...items].reverse().find(([, s]) => f >= s);
    return (
      <>
        <div style={{ position: 'absolute', left: px - 3, top: py, width: 6, height: 40, background: SLATE }} />
        <div style={{ position: 'absolute', left: px - 110, top: py + 40, width: 220, height: 100, borderRadius: 24, background: '#fff', border: `6px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color }}>
          {cur && <span style={{ transform: `scale(${pop(f, cur[1])})` }}>{cur[0]}</span>}
        </div>
        <div style={{ position: 'absolute', left: px - 110, top: py + 146, width: 220, textAlign: 'center', fontSize: 48, fontWeight: 800, color }}>{label}</div>
      </>
    );
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={`${cx},${cy} ${cx - 44},${cy + 120} ${cx + 44},${cy + 120}`} fill={C.line} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={SLATE} strokeWidth={14} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={16} fill={C.ink} />
      </svg>
      {pan(lx, ly, leftT, 'wins', OK)}
      {pan(rx, ry, rightT, 'losses', RED)}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const d1 = w(2, 'won once');
  const eFill = w(3, 'three losses and');
  const onePt = w(3, 'one point');
  const d4 = w(4, 'tied all');
  const lost = w(4, 'lost all');
  const [a, b, c, d] = sq(scene, 2, 'three two one one', 'have');
  const seven = w(2, 'seven');
  const fourL = w(2, 'four losses');
  const f = useCurrentFrame();
  const clash = w(4, 'but');
  const eRow: Partial<Row> = {
    revealAt: onePt, reveal: '1',
    wtl: rec('0', '1', '3', eFill + 14, eFill + 14, eFill),
    wtl2: rec('0', '0', '4', lost, lost, lost),
  };
  const rows = KNOWN({ wtl: rec('1', '1', '2', d1), wtl2: rec('0', '4', '0', d4) }, eRow);
  // the "D ties all four" case: E's cells are empty until it is said to lose all four; the last line goes back to the true records
  if (f >= L6) {
    rows[3] = { ...rows[3], wtl: rec('1', '1', '2'), wtl2: undefined };
    rows[4] = { ...rows[4], revealAt: -100, wtl: rec('0', '1', '3'), wtl2: undefined };
  } else if (f >= d4) rows[4] = { ...rows[4], revealAt: undefined, reveal: undefined, wtl: rec('0', '0', '4', lost), wtl2: undefined };
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} hl={[[3, L3, L4], [4, L4, L5], [3, L5, L6], [4, L5, L6]]} />
      <Win to={L2}>
        <Label x={RX + 60} y={150} start={w(0, 'winner')} size={52} color={OK}>winner</Label>
        <Label x={RX + 700} y={150} start={w(0, 'loser')} size={52} color={SLATE}>loser</Label>
        <div style={{ position: 'absolute', left: RX + 60, top: 230, width: 160, height: 130, borderRadius: 26, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, ...fadeUp(f, w(0, 'winner'), 10) }}>W</div>
        <div style={{ position: 'absolute', left: RX + 220, top: 286, width: 480, height: 18, background: AMB, opacity: ease(f, w(0, 'also'), 10) }} />
        <div style={{ position: 'absolute', left: RX + 700, top: 230, width: 160, height: 130, borderRadius: 26, background: SLATE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, w(0, 'loser'), 10) }}>L</div>
      </Win>
      <Scale cx={1340} cy={490} start={L2} tips={[[seven, eFill + 14, 12], [d4 + 20, lost + 8, 12]]}
        leftT={[['7', seven], ['6', w(4, 'six')], ['7', L6]]} rightT={[['4', fourL], ['7', eFill + 14], ['2', w(4, 'two')], ['6', lost + 8], ['7', L6]]} />
      <Win from={L2} to={L3}>
        <Label x={1340} y={300} center start={w(1, 'equals')} size={64}>wins = losses</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={RX} y={150} parts={[[T`3 + 2 + 1 + 1 =`, a], [T`7`, seven], [W('wins'), w(2, 'wins')]]} />
        <EqSplit x={RX} y={240} parts={[[T`0 + 1 + 1 + 2 =`, w(2, 'but')], [T`4`, fourL], [W('losses'), w(2, 'four losses', 1)]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={RX} y={150} start={w(3, 'three more')} tex={T`L - W = 3`} size={64} />
        <Label x={RX + 440} y={160} start={w(3, 'four games')} size={56}>in 4 games</Label>
        <Chip x={RX} y={260} start={eFill} color={GRN} soft size={52}>E: 3 losses, 1 tie</Chip>
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={RX} y={150} parts={[[T`3 + 2 + 1 + 0 =`, w(4, 'six')], [T`6`, w(4, 'six')], [W('wins'), w(4, 'wins')]]} />
        <EqSplit x={RX} y={240} parts={[[T`0 + 1 + 1 + 0 =`, w(4, 'two')], [T`2`, w(4, 'two')], [W('losses'), w(4, 'losses')]]} />
        <Chip x={RX + 110} y={340} start={clash} color={RED} size={52}>but D–E was a tie!</Chip>
      </Win>
      <Win from={L6}>
        <Chip x={RX} y={150} start={L6} color={VIO} size={56}>When to use it</Chip>
        <Label x={RX} y={250} start={w(5, 'when you')} w={1000} size={56}>You know every team's wins and losses but one</Label>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; full: [number, number]; value: string; letter: string; tag: React.ReactNode; tagAt: number; children?: React.ReactNode }> = ({ x, y, start, full, value, letter, tag, tagAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= full[0] && f < full[1] ? 1 : 0.45;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 14, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ height: 80, borderRadius: 18, background: RED, color: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 64, fontWeight: 900 }}>{value}<span style={{ fontSize: 48, opacity: 0.8 }}>{letter}</span></div>
      </div>
      <Chip x={230} y={16} start={tagAt} color={RED} soft size={48}>{tag}</Chip>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <TrapCard x={60} y={130} start={L(0)} full={[L(0), L(1)]} value="4" letter="E" tag="ties ignored" tagAt={w(0, 'forgot')}>
        <EqSplit x={24} y={140} size={64} parts={[[T`30 - 26 =`, w(0, 'thirty')], [T`4`, w(0, 'twenty-six', 0, 8)]]} />
      </TrapCard>
      <TrapCard x={970} y={130} start={L(1)} full={[L(1), L(2)]} value="3" letter="D" tag="only one tie" tagAt={w(1, 'just one')}>
        <EqSplit x={24} y={120} size={64} parts={[[T`30 - 1 - 26 =`, w(1, 'took')], [T`3`, w(1, 'one tie', 0, 6)]]} />
        <Label x={24} y={232} start={w(1, 'team c')} size={56}>C:</Label>
        <Slots x={130} y={220} size={92} from={w(1, 'team c')} flash={[1, 2]} flashAt={w(1, 'twice')} states={[{ from: 0, items: rec4('W', 'T', 'T', 'L', w(1, 'team c')) }]} />
      </TrapCard>
      <TrapCard x={60} y={490} start={L(2)} full={[L(2), L(3)]} value="2" letter="C" tag="two ties" tagAt={w(2, 'stopped')}>
        <EqSplit x={24} y={120} size={64} parts={[[T`30 - 2 - 26 =`, w(2, 'two tied')], [T`2`, w(2, 'two tied', 0, 16)]]} />
        <Label x={24} y={232} start={w(2, 'team d')} size={56}>D:</Label>
        <Slots x={130} y={220} size={92} from={w(2, 'team d')} flash={[1]} flashAt={w(2, 'tied too')} states={[{ from: 0, items: rec4('W', 'T', 'L', 'L', w(2, 'team d')) }]} />
        <Chip x={590} y={232} start={w(2, 'tied too')} color={RED} size={48}>left out</Chip>
      </TrapCard>
      <TrapCard x={970} y={490} start={L(3)} full={[L(3), INF]} value="0" letter="A" tag="four ties" tagAt={w(3, 'four')}>
        <EqSplit x={24} y={110} size={60} parts={[[T`30 - 4 - 26 =`, w(3, 'four', 0, 8)], [T`0`, w(3, 'tied games', 0, 10)]]} />
        <Slots x={24} y={210} size={92} from={w(3, 'all of')} states={[{ from: 0, items: rec4('T', 'T', 'T', 'T', w(3, 'all of')) }]} />
        <Chip x={480} y={222} start={w(3, 'tied d', 0, 0)} color={GRN} size={48}>E gets a point</Chip>
      </TrapCard>
    </>
  );
};
const rec4 = (a: string, b: string, c: string, d: string, s: number): Cell[] => [[a, s], [b, s + 4], [c, s + 8], [d, s + 12]];

// ---------- your turn ----------
const VIDS = ['P', 'Q', 'R', 'S', 'T'];
const VPTS = ['9', '8', '7', '0'];
const VROWS = (extra: Partial<Row>[] = []): Row[] => VIDS.map((id, i) => ({ id, pts: VPTS[i], blot: i === 4, ...extra[i] }));
const Variant: SceneComponent = ({ scene }) => {
  const s = sq(scene, 0, 'nine eight seven zero', 'with');
  const t = wf(scene, 0, 'new teams');
  const L2 = at(scene, 1);
  return (
    <>
      <LT x={756} y={160} scale={1.1} rows={VROWS([0, 1, 2, 3, 4].map((i) => (i < 4 ? { at: t, ptsAt: s[i] } : { at: L2 })))} pulses={[wf(scene, 1, 'how many'), wf(scene, 1, 'how many', 0, 30)]} />
      <Chip x={1520} y={440} center start={wf(scene, 1, 'how many')} color={VIO} size={56}>How many points?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard w={830} sz={52} y={235} variant />
    <LT x={920} y={150} rows={VROWS()} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5);
  const z = w(1, 'lost');
  const rows = VROWS([
    { wtl: rec('3', '0', '1', w(0, 'three wins'), w(0, 'three wins', 1), w(0, 'loss')) },
    { wtl: rec('2', '2', '0', w(0, 'two wins'), w(0, 'two ties'), w(0, 'two ties', 1)) },
    { wtl: rec('2', '1', '1', w(0, 'two wins', 0, 0, 1), w(0, 'a tie'), w(0, 'loss', 0, 0, 1)) },
    { wtl: rec('0', '0', '4', z, z, z) },
    { revealAt: L6, reveal: '4' },
  ]);
  const win = w(1, 'beat');
  const tied = w(2, 'also tied');
  const glow = w(4, 'a win');
  const [t1, t2] = sq(scene, 2, 'two one', 'spots');
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} hl={[[3, L2, L3], [4, w(1, 'fifth'), L3]]} />
      <Win to={w(1, 'fifth', 0, -6)}>
        <EqSplit x={RX} y={232} parts={[[T`3 + 3 + 3 + 0 = 9`, w(0, 'loss')]]} />
        <EqSplit x={RX} y={328} parts={[[T`3 + 3 + 1 + 1 = 8`, w(0, 'two ties', 1)]]} />
        <EqSplit x={RX} y={424} parts={[[T`3 + 3 + 1 + 0 = 7`, w(0, 'loss', 0, 0, 1)]]} />
      </Win>
      <Win from={w(1, 'fifth', 0, -6)}>
        <Label x={RX} y={150} start={w(1, 'fifth')} size={52}>Fifth team</Label>
        <Slots x={RX} y={230} from={w(1, 'fifth')} flash={[0, 1]} flashAt={glow} ring={GRN} states={[{ from: 0, items: [['W', win]] }, { from: tied, items: [['W', win], ['T', tied]] }]} />
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={RX} y={420} start={win} color={OK} size={56}>beat the 0 team</Chip>
        <Label x={RX} y={530} start={w(1, 'three points')} size={56}>at least 3 points</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={RX} y={420} parts={[[T`2 + 1 =`, t1], [T`3`, w(2, 'three')], [W('tie spots'), w(2, 'three', 0, 6)]]} />
        <Spot id="Q" x={RX} y={540} start={t1} />
        <Spot id="Q" x={RX + 90} y={540} start={t1 + 5} />
        <Spot id="R" x={RX + 180} y={540} start={t2} />
        <Spot id="T" x={RX + 270} y={540} start={tied} />
        <Chip x={RX + 420} y={550} start={w(2, 'odd')} color={AMB} size={56}>odd!</Chip>
      </Win>
      <Win from={L4}>
        <Win to={L5}>
          <EqSplit x={RX} y={420} parts={[[T`30 - 2 =`, w(3, 'at least')], [T`28`, w(3, 'twenty-eight')]]} />
          <EqSplit x={RX} y={520} parts={[[T`9 + 8 + 7 + 0 =`, w(3, 'four scores')], [T`24`, w(3, 'twenty-four')]]} />
        </Win>
        <Win from={L5}>
          <EqSplit x={RX} y={420} size={72} end={L6} parts={[[T`28 - 24 =`, w(4, 'twenty-eight')], [<span style={{ display: 'inline-block', width: 90, height: 84, border: `6px dashed ${C.muted}`, borderRadius: 18 }} />, w(4, 'twenty-four', 0, 8)]]} />
          <Chip x={RX} y={560} start={glow} color={GRN} soft size={56}>a win and a tie</Chip>
        </Win>
      </Win>
      <Win from={L6}>
        <div style={{ position: 'absolute', left: 1600 - 120, top: 560 - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, L6 + 4)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>4</div>
      </Win>
      <Confetti x={1600} y={560} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} center start={wf(scene, 0, 'every game')} end={L2} size={74} weight={900}>Every game hands out</Label>
      <Chip x={620} y={350} center start={wf(scene, 0, 'three points')} end={L2} color={GRN} size={64}>3 points</Chip>
      <Chip x={1320} y={350} center start={wf(scene, 0, 'two')} end={L2} color={AMB} size={64}>2 for a tie</Chip>
      <Chip x={960} y={200} center start={wf(scene, 1, 'read')} end={L3 + 400} color={GRN} size={62}>Read each record</Chip>
      <Label x={960} y={300} center start={wf(scene, 1, 'count', 0, -10)} end={L3 + 400} size={62} color={C.muted}>↓</Label>
      <Chip x={960} y={390} center start={wf(scene, 1, 'count')} end={L3 + 400} color={VIO} size={62}>Count the tied games</Chip>
      <Label x={960} y={490} center start={wf(scene, 1, 'total', 0, -10)} end={L3 + 400} size={62} color={C.muted}>↓</Label>
      <Chip x={960} y={580} center start={wf(scene, 1, 'total')} end={L3 + 400} color={AMB} soft size={62}>The total tells you what's left</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you next season!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-records': Records,
  'sol1-pool': Pool,
  'sol1-teamd': TeamD,
  'sol1-total': Total,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the five-team table with E's ragged blot. No records, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill the', <span key="u" style={{ color: RED }}>Gap?</span>]}>
    <div style={{ position: 'relative', width: 540, height: 640 }}>
      <LT x={30} y={6} scale={1.11} rows={MAIN()} />
    </div>
  </ThumbFrame>
);

export type { Scene };
