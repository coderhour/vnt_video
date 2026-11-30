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

export const SLUG = '2026-11-29-smudged-league-score';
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

const TEAM_COLOR: Record<string, string> = { '7': GRN, '5': VIO, '4': AMB, '2': TEAL, '?': GREY };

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

/** Straight arrow with a head, drawn from (x1,y1) to (x2,y2) between `start` and `end`. */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (r: number) => ex - Math.cos(a + r) * 34;
  const hy = (r: number) => ey - Math.sin(a + r) * 34;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.6 ? 1 : 0} />
    </svg>
  );
};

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

/** A team badge: a coloured disc with the team's number (or ?). */
const TD: React.FC<{ id: string; size?: number; style?: React.CSSProperties }> = ({ id, size = 76, style }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: TEAM_COLOR[id], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxSizing: 'border-box', flex: 'none', ...style }}>{id}</div>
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
const ROW_H = 96, HEAD = 70, X0 = 20, TEAM_W = 230, PTS_W = 170, COL_W = 110, DOT_W = 150;
type Cell = [string, number];
type Row = {
  id: string; at?: number; pts?: string; ptsAt?: number; blot?: boolean; revealAt?: number; reveal?: string;
  wtl?: Cell[]; tickAt?: number; dots?: number;
};
const tableW = (wtl: boolean, dots: boolean) => X0 + TEAM_W + PTS_W + (wtl ? 3 * COL_W : 0) + (dots ? DOT_W : 0) + X0;
const tableH = (n: number) => HEAD + n * ROW_H + 10;
/** Centre of the points cell of row i, in the frame's own pixels. */
const ptsCell = (x: number, y: number, i: number, scale = 1) => [x + (X0 + TEAM_W + PTS_W / 2) * scale, y + (HEAD + i * ROW_H + ROW_H / 2) * scale];

const e0 = (f: number, st: number, d: number) => (st <= 0 ? 1 : ease(f, st, d));
const LT: React.FC<{
  x: number; y: number; scale?: number; rows: Row[]; wtl?: boolean; wtlAt?: number; dots?: boolean; splat?: boolean; start?: number;
  hl?: [number, number, number][]; hlCols?: [number, number, number][]; pulses?: number[];
}> = ({ x, y, scale = 1, rows, wtl = false, wtlAt = 0, dots = false, splat = false, start = 0, hl = [], hlCols = [], pulses = [] }) => {
  const f = useCurrentFrame();
  const Wd = tableW(wtl, dots);
  const colX = (i: number) => X0 + TEAM_W + PTS_W + i * COL_W;
  const pulse = pulses.reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)))), 0);
  const letterColor = [OK, AMB, SLATE];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: Wd, height: tableH(rows.length), transform: `scale(${scale})`, transformOrigin: '0 0', boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: `0 0 0 4px ${C.line}, 0 6px 24px rgba(30,40,80,0.08)`, opacity: e0(f, start, 10) }}>
      <div style={{ position: 'absolute', left: X0 + 8, top: 10, fontSize: 48, fontWeight: 800, color: C.muted }}>Team</div>
      <div style={{ position: 'absolute', left: X0 + TEAM_W, width: PTS_W, top: 10, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>Pts</div>
      {wtl && ['W', 'T', 'L'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: colX(i), width: COL_W, top: 10, textAlign: 'center', fontSize: 48, fontWeight: 800, color: letterColor[i], opacity: ease(f, wtlAt, 10) }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 16, right: 16, top: HEAD - 4, height: 4, borderRadius: 2, background: C.line }} />
      {hlCols.map(([c, a, b], k) => f >= a && f < b && (
        <div key={k} style={{ position: 'absolute', left: colX(c) + 4, top: HEAD, width: COL_W - 8, height: rows.length * ROW_H, borderRadius: 18, border: `6px solid ${AMB}`, background: 'rgba(245,165,36,0.14)', opacity: ease(f, a, 8) * (1 - ease(f, b - 7, 7)), boxSizing: 'border-box' }} />
      ))}
      {rows.map((r, i) => {
        const a = r.at ?? 0;
        if (f < a - 1) return null;
        const top = HEAD + i * ROW_H;
        const color = TEAM_COLOR[r.id];
        const pa = r.ptsAt ?? a;
        const wipe = r.revealAt === undefined ? 0 : ease(f, r.revealAt, 16);
        const h = hl.find(([ri, s, e]) => ri === i && f >= s && f < e);
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top, width: '100%', height: ROW_H, opacity: e0(f, a, 8) }}>
            {h && <div style={{ position: 'absolute', left: 8, right: 8, top: 4, height: ROW_H - 8, borderRadius: 22, border: `5px solid ${color}`, background: `${color}1f`, boxSizing: 'border-box' }} />}
            <div style={{ position: 'absolute', left: X0, top: 12, width: TEAM_W - 10, height: 72, borderRadius: 36, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Team {r.id}</div>
            {r.pts !== undefined && f >= pa && (
              <div style={{ position: 'absolute', left: X0 + TEAM_W, width: PTS_W, top: 0, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: e0(f, pa, 8) }}>{r.pts}</div>
            )}
            {r.blot && (
              <>
                {r.reveal !== undefined && f >= (r.revealAt ?? INF) && (
                  <div style={{ position: 'absolute', left: X0 + TEAM_W, width: PTS_W, top: 0, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 72, fontWeight: 900, color: OK, transform: `scale(${pop(f, r.revealAt ?? 0)})` }}>{r.reveal}</div>
                )}
                {wipe < 1 && (
                  <div style={{ position: 'absolute', left: X0 + TEAM_W + PTS_W / 2 - 78, top: ROW_H / 2 - 62, width: 156, height: 124, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(-30px -30px -30px ${wipe * 100}%)` }}>
                    <Blot w={156} scale={(splat ? pop(f, 2) : 1) * (1 + 0.12 * pulse)} />
                  </div>
                )}
              </>
            )}
            {r.tickAt !== undefined && f >= r.tickAt && (
              <div style={{ position: 'absolute', left: X0 + TEAM_W + PTS_W - 62, top: 0, lineHeight: `${ROW_H}px`, fontSize: 52, fontWeight: 900, color: OK, transform: `scale(${pop(f, r.tickAt)})` }}>✓</div>
            )}
            {wtl && r.wtl && r.wtl.map(([t, s], c) => f >= s && (
              <div key={c} style={{ position: 'absolute', left: colX(c), width: COL_W, top: 0, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 60, fontWeight: 900, color: letterColor[c], ...fadeUp(f, s, 10) }}>{t}</div>
            ))}
            {dots && r.dots !== undefined && [0, 1, 2].map((d) => f >= r.dots! + d * 8 && (
              <div key={d} style={{ position: 'absolute', left: X0 + TEAM_W + PTS_W + 16 + d * 44, top: ROW_H / 2 - 16, width: 32, height: 32, borderRadius: '50%', background: color, transform: `scale(${pop(f, r.dots! + d * 8)})` }} />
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
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Same league, same rules. Three teams finish with {mk(m(0), '7, 5 and 2')} points. How many points does the {mk(m(1), 'fourth team')} have?</>
      ) : (
        <>
          Four teams {mk(m(0), 'each play every other team once')}. {mk(m(1), 'A win gives 3 points, a loss gives 0, and a tie gives each team 1 point')}. Three of the teams finished with {mk(m(2), '7, 5 and 4')} points. How many points did the {mk(m(3), 'fourth team')} have?
        </>
      )}
    </div>
  );
};
const CHOICES = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- three game slots: W / T / L ----------
const SLOT_COLOR: Record<string, string> = { W: OK, T: AMB, L: SLATE };
const Slots: React.FC<{ x: number; y: number; size?: number; from: number; to?: number; states: { from: number; items: Cell[] }[] }> = ({ x, y, size = 130, from, to = INF, states }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const st = [...states].reverse().find((s) => f >= s.from) ?? states[0];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>
      {[0, 1, 2].map((k) => {
        const it = st.items[k];
        const on = it && f >= it[1];
        const col = on ? SLOT_COLOR[it[0]] : C.line;
        return (
          <div key={k} style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${col}`, background: on ? `${col}22` : '#fff', color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: on ? `scale(${Math.min(1.1, pop(f, it[1]))})` : 'none' }}>
            {on ? it[0] : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a game tile (pool) ----------
const Tile: React.FC<{ x: number; y: number; a: string; b: string; start: number; vals?: { t: React.ReactNode; from: number; to?: number }[]; glow?: number }> = ({ x, y, a, b, start, vals = [], glow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 280, height: 150, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${glow !== undefined && f >= glow ? AMB : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 8, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
        <TD id={a} size={60} style={{ fontSize: 48 }} /><TD id={b} size={60} style={{ fontSize: 48 }} />
      </div>
      {vals.map((v, i) => f >= v.from && f < (v.to ?? INF) && (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', ...fadeUp(f, v.from, 8) }}>{v.t}</div>
      ))}
    </div>
  );
};

// =================== scenes ===================
const MAIN = (extra: Partial<Record<string, Partial<Row>>> = {}): Row[] => [
  { id: '7', pts: '7', ...extra['7'] },
  { id: '5', pts: '5', ...extra['5'] },
  { id: '4', pts: '4', ...extra['4'] },
  { id: '?', blot: true, ...extra['?'] },
];
const TX = 60, TY = 150;
const FULL = (z: number): Row[] => [
  { id: '7', pts: '7', wtl: [['2', z], ['1', z], ['0', z]] },
  { id: '5', pts: '5', wtl: [['1', z], ['2', z], ['0', z]] },
  { id: '4', pts: '4', wtl: [['1', z], ['1', z], ['1', z]] },
];

const Intro: SceneComponent = ({ scene }) => {
  const bring = wf(scene, 0, 'bring it back');
  return <LT x={687} y={190} scale={1.3} rows={MAIN()} splat pulses={[bring, bring + 30]} />;
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const pulses = [wf(scene, 4, 'zero'), wf(scene, 4, 'one'), wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four')];
  const marks = [wf(scene, 1, 'each play'), wf(scene, 2, 'a win'), wf(scene, 3, 'seven'), wf(scene, 3, 'fourth')];
  return (
    <>
      <LT x={687 + 543 * k} y={190 - 40 * k} scale={1.3 - 0.3 * k} rows={MAIN()} />
      <QCard w={1120} sz={48} marks={marks} />
      <Chip x={1455} y={650} center start={wf(scene, 2, 'a win')} color={GRN} soft size={48}>W = 3 · L = 0 · T = 1</Chip>
      <ChoiceRow x={60} y={650} size={54} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'exactly three', 1);
  const mys = wf(scene, 1, 'mystery team');
  return (
    <>
      <Label x={60} y={130} start={0} size={48} weight={800}>How many points did the fourth team have?</Label>
      <LT x={60} y={210} dots rows={MAIN({ '7': { dots: three }, '5': { dots: three + 6 }, '4': { dots: three + 12 }, '?': { dots: three + 18 } })} pulses={[mys]} />
      <Chip x={800} y={250} start={three} color={GRN} soft size={56}>Each team: 3 games</Chip>
      <Chip x={800} y={390} start={wf(scene, 1, 'points')} color={GRN} soft size={56}>Known: 7, 5, 4</Chip>
      <Chip x={1340} y={390} start={wf(scene, 1, 'want')} color={VIO} size={56}>want: ?</Chip>
      <Arrow x1={1150} y1={540} x2={420} y2={650} start={mys} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={135} />
    <ChoiceRow x={60} y={650} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: read each record ----------
const Records: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 900;
  const rows: Row[] = [
    { id: '7', pts: '7', wtl: [['2', w(2, 'twice')], ['1', w(2, 'tie')], ['0', w(2, 'tie', 0, 4)]] },
    { id: '5', pts: '5', wtl: [['1', w(3, 'one win')], ['2', w(3, 'two ties')], ['0', w(3, 'two ties', 1, 6)]] },
    { id: '4', pts: '4', wtl: [['1', w(4, 'one win')], ['1', w(4, 'one tie')], ['1', w(4, 'one loss')]] },
  ];
  const [s3a, s3b, s3c] = sq(scene, 1, 'three plus plus');
  return (
    <>
      <LT x={TX} y={TY} wtl wtlAt={0} rows={[...rows, { id: '?', blot: true }]} hl={[[0, 0, L4], [1, L4, L5], [2, L5, INF]]} />
      {/* team 7 */}
      <Win from={0} to={L4}>
        <Chip x={RX} y={150} start={0} color={GRN} size={56}>Team 7</Chip>
        <Label x={RX + 290} y={158} start={w(0, 'seven points')} size={52}>7 points, 3 games</Label>
        <Slots x={RX} y={270} from={w(0, 'three games', 0, -6)} states={[
          { from: 0, items: [] },
          { from: L2, items: [['W', s3a], ['T', s3b], ['T', s3c]] },
          { from: L3, items: [['W', w(2, 'won')], ['W', w(2, 'twice')], ['T', w(2, 'last point')]] },
        ]} />
        <Win from={L2} to={L3}>
          <EqSplit x={RX} y={450} parts={[[T`3 + 1 + 1 =`, s3a], [T`5`, w(1, 'five')]]} />
          <Chip x={RX} y={560} start={w(1, 'five', 0, 10)} color={RED} size={52}>5 &lt; 7, not enough</Chip>
        </Win>
        <Win from={L3} to={L4}>
          <EqSplit x={RX} y={450} parts={[[T`3 + 3 =`, w(2, 'three', 0, 0, 0)], [T`6`, w(2, 'six')]]} />
          <Chip x={RX + 500} y={470} start={w(2, 'last point')} color={OK} size={52}>+1 tie</Chip>
        </Win>
      </Win>
      {/* team 5 */}
      <Win from={L4} to={L5}>
        <Chip x={RX} y={150} start={L4} color={VIO} size={56}>Team 5</Chip>
        <EqSplit x={RX} y={250} parts={[[T`3 + 3 =`, w(3, 'two wins')], [T`6`, w(3, 'six')]]} />
        <Chip x={RX + 460} y={262} start={w(3, 'too many')} color={RED} size={48}>too many</Chip>
        <EqSplit x={RX} y={350} parts={[[T`1 + 1 + 1 =`, w(3, 'no wins')], [T`3`, w(3, 'three')]]} />
        <Chip x={RX + 560} y={362} start={w(3, 'tops')} color={RED} size={48}>tops out at 3</Chip>
        <Slots x={RX} y={480} from={w(3, 'so')} states={[{ from: 0, items: [['W', w(3, 'one win', 1)], ['T', w(3, 'two ties')], ['T', w(3, 'two ties', 1)]] }]} />
      </Win>
      {/* team 4 */}
      <Win from={L5} to={INF}>
        <Chip x={RX} y={150} start={L5} color={AMB} size={56}>Team 4</Chip>
        <EqSplit x={RX} y={240} parts={[[T`1 + 1 + 1 =`, w(4, 'no wins')], [T`3`, w(4, 'three')]]} />
        <Chip x={RX + 520} y={252} start={w(4, 'tops')} color={RED} size={48}>no wins</Chip>
        <EqSplit x={RX} y={330} parts={[[T`3 + 3 =`, w(4, 'two wins')], [T`6`, w(4, 'six')]]} />
        <Chip x={RX + 460} y={342} start={w(4, 'six')} color={RED} size={48}>two wins</Chip>
        <Slots x={RX} y={450} from={w(4, 'so')} states={[{ from: 0, items: [['W', w(4, 'one win', 1)], ['T', w(4, 'one tie')], ['L', w(4, 'one loss')]] }]} />
        <EqSplit x={RX} y={620} parts={[[T`3 + 1 + 0 =`, w(4, 'one tie')], [T`4`, w(4, 'one loss', 0, 8)]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: the whole league ----------
const PAIRS: [string, string][] = [['7', '5'], ['7', '4'], ['7', '?'], ['5', '4'], ['5', '?'], ['4', '?']];
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 900;
  const end = lineEnd(scene, 7);
  const t6a = w(0, 'six games');
  const f = useCurrentFrame();
  const tx = (k: number) => RX + (k % 3) * 305;
  const ty = (k: number) => 425 + Math.floor(k / 3) * 165;
  const three = sq(scene, 2, 'six times three');
  const [o1, o2, o3, o4] = sq(scene, 3, 'one two one four', 'records');
  const spots = [[RX + 40, '7'], [RX + 130, '5'], [RX + 250, '5'], [RX + 340, '4']] as const;
  return (
    <>
      <LT x={TX} y={TY} wtl rows={[...FULL(-100), { id: '?', blot: true, revealAt: L8, reveal: '0' }]} hlCols={[[1, o1 - 6, L5]]} pulses={[]} />
      {/* L1: twelve team-games -> six games */}
      <EqSplit x={RX} y={150} end={L3} parts={[[T`4 \times 3 =`, w(0, 'four')], [T`12`, w(0, 'twelve')]]} />
      <EqSplit x={RX} y={240} end={L3} parts={[[T`12 \div 2 =`, w(0, 'two teams', 0)], [T`6`, w(0, 'six')], [W('games'), w(0, 'six', 1, 4)]]} />
      {PAIRS.map(([a, b], k) => (
        <Tile key={k} x={tx(k)} y={ty(k)} a={a} b={b} start={t6a + k * 4} glow={k === 0 || k === 3 ? w(5, 'eighteen') : undefined} vals={
          k === 0 ? [{ t: <Tex tex={T`1 + 1 = 2`} size={56} />, from: w(1, 'one plus one'), to: three[0] + 8 }, { t: '3', from: three[0] + 8, to: w(5, 'eighteen') }, { t: <Tex tex={T`1 + 1`} size={56} />, from: w(5, 'eighteen') }] :
          k === 1 ? [{ t: '3', from: w(1, 'three points') }] :
          k === 3 ? [{ t: '3', from: three[0] + k * 6, to: w(5, 'eighteen') }, { t: <Tex tex={T`1 + 1`} size={56} />, from: w(5, 'eighteen') }] :
          [{ t: '3', from: three[0] + k * 6 }]
        } />
      ))}
      <Win from={L3} to={L4}>
        <EqSplit x={RX} y={150} parts={[[T`6 \times 3 =`, three[0]], [T`18`, w(2, 'eighteen')]]} />
        <Chip x={RX} y={240} start={w(2, 'tie')} color={AMB} size={52}>each tie: −1</Chip>
      </Win>
      <EqSplit x={RX} y={150} end={L6} parts={[[T`1`, o1], [T`{}+ 2`, o2], [T`{}+ 1 =`, o3], [T`4`, o4], [W('tie spots'), w(3, 'tie spots')]]} />
      {/* L5: spots pair up into tied games */}
      <Win from={L5} to={L6}>
        {spots.map(([sx, id], k) => (
          <div key={k} style={{ position: 'absolute', left: sx, top: 245, transform: `scale(${pop(f, L5 + k * 4)})` }}><TD id={id} size={70} /></div>
        ))}
        <PairBox x={RX + 18} y={236} w={190} start={w(4, 'fills')} />
        <PairBox x={RX + 228} y={236} w={190} start={w(4, 'fills', 0, 14)} />
        <Chip x={RX} y={330} start={w(4, 'at least')} color={VIO} soft size={52}>at least 2 tied games</Chip>
      </Win>
      {/* L6: the two sixteens */}
      <Win from={L6} to={INF}>
        <EqSplit x={RX} y={150} parts={[[T`18 - 2 =`, w(5, 'eighteen')], [T`16`, w(5, 'sixteen')]]} />
        <EqSplit x={RX} y={240} parts={[[T`7 + 5 + 4 =`, w(5, 'seven')], [T`16`, w(5, 'sixteen', 0, 0, 1)]]} />
        <GlowBox x={1172} y={150} h={84} w={104} start={w(5, 'sixteen')} />
        <GlowBox x={1262} y={240} h={84} w={104} start={w(5, 'sixteen', 0, 0, 1)} />
      </Win>
      <Win from={L7} to={INF}>
        <PolyArrow pts={[[885, 282], [855, 282], [855, 556], [488, 556]]} start={L7 + 4} end={L8 + 20} />
        <Chip x={RX} y={330} start={w(6, 'nothing left')} color={AMB} size={52}>nothing left over</Chip>
      </Win>
      <ChoiceRow x={RX} y={765} size={52} start={L8} greenAt={L8 + 6} />
      <Confetti x={RX + 90} y={790} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

const PairBox: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 88, borderRadius: 44, border: `6px solid ${AMB}`, boxSizing: 'border-box', opacity: ease(f, start, 6) }} />;
};
const GlowBox: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, border: `6px solid ${AMB}`, background: 'rgba(245,165,36,0.14)', boxSizing: 'border-box', opacity: ease(f, start, 8) }} />;
};

// ---------- solution 1: check a real season ----------
const Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 900;
  const tick = w(1, 'every score');
  const games: { a: string; b: string; t: string; s: number }[] = [
    { a: '7', b: '5', t: 'tie', s: w(0, 'ties') },
    { a: '5', b: '4', t: 'tie', s: w(0, 'ties', 0, 0, 1) },
    { a: '7', b: '4', t: '7 wins', s: w(1, 'beats') },
    { a: '7', b: '?', t: '7 wins', s: w(1, 'all three') },
    { a: '5', b: '?', t: '5 wins', s: w(1, 'beat', 0, 0) },
    { a: '4', b: '?', t: '4 wins', s: w(1, 'mystery') },
  ];
  const rows: Row[] = [
    { id: '7', pts: '7', tickAt: tick, wtl: [['2', 0], ['1', 0], ['0', 0]] },
    { id: '5', pts: '5', tickAt: tick + 8, wtl: [['1', 0], ['2', 0], ['0', 0]] },
    { id: '4', pts: '4', tickAt: tick + 16, wtl: [['1', 0], ['1', 0], ['1', 0]] },
    { id: '?', blot: true, revealAt: w(1, 'mystery'), reveal: '0', tickAt: tick + 24 },
  ];
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} />
      {games.map((g, k) => (
        <Tile key={k} x={RX + (k % 2) * 480} y={190 + Math.floor(k / 2) * 190} a={g.a} b={g.b} start={g.s} vals={[{ t: g.t, from: g.s + 8 }]} />
      ))}
    </>
  );
};

// ---------- solution 2: wins and losses ----------
const Scale: React.FC<{ cx: number; cy: number; start: number; tip: [number, number]; leftT: Cell[]; rightT: Cell[]; mid?: number }> = ({ cx, cy, start, tip, leftT, rightT }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const deg = 13 * ease(f, tip[0], 18) * (1 - ease(f, tip[1], 18));
  const a = (deg * Math.PI) / 180;
  const L = 280;
  const lx = cx - L * Math.cos(a), ly = cy + L * Math.sin(a);
  const rx = cx + L * Math.cos(a), ry = cy - L * Math.sin(a);
  const pan = (px: number, py: number, items: Cell[], label: string, color: string) => (
    <>
      <div style={{ position: 'absolute', left: px - 3, top: py, width: 6, height: 60, background: SLATE }} />
      <div style={{ position: 'absolute', left: px - 110, top: py + 60, width: 220, height: 110, borderRadius: 24, background: '#fff', border: `6px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color }}>
        {(() => { const cur = [...items].reverse().find(([, s]) => f >= s); return cur ? <span style={{ position: 'absolute', transform: `scale(${pop(f, cur[1])})` }}>{cur[0]}</span> : null; })()}
      </div>
      <div style={{ position: 'absolute', left: px - 110, top: py + 178, width: 220, textAlign: 'center', fontSize: 48, fontWeight: 800, color }}>{label}</div>
    </>
  );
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
  const RX = 900;
  const rows: Row[] = [
    { id: '7', pts: '7', wtl: [['2', 0], ['1', 0], ['0', 0]] },
    { id: '5', pts: '5', wtl: [['1', 0], ['2', 0], ['0', 0]] },
    { id: '4', pts: '4', wtl: [['1', 0], ['1', 0], ['1', 0]] },
    { id: '?', blot: true, revealAt: w(4, 'zero'), reveal: '0', wtl: [['0', w(4, 'lost')], ['0', w(4, 'lost', 0, 8)], ['3', w(4, 'all three', 1)]] },
  ];
  const [e1, e2, e3, e4, e5] = sq(scene, 2, 'two plus one plus one four', 'have');
  const pivot: [number, number] = [1390, 520];
  const f = useCurrentFrame();
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} hlCols={[[0, e1 - 6, L4], [2, w(2, 'only one'), L4]]} />
      {/* L1: one game, one winner, one loser */}
      <Win from={0} to={L3}>
        <Label x={RX} y={165} start={w(0, 'winner')} size={48} color={OK}>winner</Label>
        <Label x={RX + 440} y={165} start={w(0, 'loser')} size={48} color={SLATE}>loser</Label>
        <div style={{ position: 'absolute', left: RX, top: 235, width: 150, height: 130, borderRadius: 26, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, ...fadeUp(f, w(0, 'winner'), 10) }}>W</div>
        <div style={{ position: 'absolute', left: RX + 150, top: 291, width: 290, height: 18, background: AMB, opacity: ease(f, w(0, 'also'), 10) }} />
        <div style={{ position: 'absolute', left: RX + 440, top: 235, width: 150, height: 130, borderRadius: 26, background: SLATE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, w(0, 'loser'), 10) }}>L</div>
      </Win>
      <Scale cx={pivot[0]} cy={pivot[1]} start={L2} tip={[L4 + 20, L5 + 10]} leftT={[['4', e5], ['4', L5 + 10]]} rightT={[['1', w(2, 'only one')], ['4', L5 + 10]]} />
      <Win from={L2} to={L3}>
        <Label x={1390} y={390} center start={w(1, 'equals')} size={56} color={C.ink}>wins = losses</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={RX} y={150} parts={[[T`2 + 1 + 1 =`, e1], [T`4`, e5], [W('wins'), w(2, 'wins')]]} />
        <EqSplit x={RX} y={240} parts={[[T`1`, w(2, 'only one')], [W('loss'), w(2, 'loss')]]} />
      </Win>
      <Win from={L4} to={L6}>
        <Eq x={RX} y={150} start={w(3, 'three more')} tex={T`L - W = 3`} size={64} />
        <Label x={RX} y={250} start={w(3, 'three games')} size={52}>3 games</Label>
      </Win>
      <Win from={L6} to={INF}>
        <Chip x={RX} y={150} start={L6} color={VIO} size={56}>When to use it</Chip>
        <Label x={RX} y={250} start={w(5, 'when you')} w={940} size={52}>You know every team's wins and losses but one</Label>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; full: [number, number]; head: string; value: string; children?: React.ReactNode }> = ({ x, y, w, h, start, full, head, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= full[0] && f < full[1] ? 1 : 0.4;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 14, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 70, height: 70, borderRadius: 18, background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{head}</div>
        <div style={{ fontSize: 64, fontWeight: 900 }}>{value}</div>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CW = 580, CY = 140, CH = 320;
  const cx = [60, 670, 1280];
  const D = 740;
  return (
    <>
      {/* C */}
      <TrapCard x={cx[0]} y={CY} w={CW} h={CH} start={L(0)} full={[L(0), L(1)]} head="C" value="2">
        <EqSplit x={24} y={110} size={56} parts={[[T`18 - 16 =`, w(0, 'eighteen')], [T`2`, w(0, 'minus', 1, 10)]]} />
        <Chip x={24} y={205} start={w(0, 'forgot')} color={RED} size={48}>ties ignored</Chip>
      </TrapCard>
      {/* B */}
      <TrapCard x={cx[1]} y={CY} w={CW} h={CH} start={L(1)} full={[L(1), L(2)]} head="B" value="1">
        <EqSplit x={24} y={110} size={56} parts={[[T`17 - 16 =`, w(1, 'seventeen')], [T`1`, w(1, 'sixteen', 0, 6)]]} />
        <Label x={24} y={200} start={w(1, 'we need')} size={48} color={RED}>1 tie, but we need 2</Label>
      </TrapCard>
      {/* E */}
      <TrapCard x={cx[2]} y={CY} w={CW} h={CH} start={L(2)} full={[L(2), L(4)]} head="E" value="4">
        <Label x={24} y={100} start={w(2, 'counted')} w={520} size={48} color={RED}>+2 tie points, not −2</Label>
        <EqSplit x={24} y={215} size={56} parts={[[T`20 - 16 =`, w(2, 'twenty')], [T`4`, w(2, 'sixteen', 0, 6)]]} />
      </TrapCard>
      {/* L4: a tie hands out fewer */}
      <Win from={L(3)} to={L(4)}>
        <div style={{ position: 'absolute', left: 60, top: 500, width: 340, height: 170, borderRadius: 26, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box' }}>
          <Label x={20} y={8} start={w(3, 'tie')} size={48} color={C.muted}>tie</Label>
          <Eq x={20} y={80} start={w(3, 'two points')} tex={T`1 + 1 = 2`} size={60} />
        </div>
        <div style={{ position: 'absolute', left: 430, top: 500, width: 220, height: 170, borderRadius: 26, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box' }}>
          <Label x={20} y={8} start={w(3, 'win')} size={48} color={C.muted}>win</Label>
          <Label x={20} y={78} start={w(3, 'win')} size={72} weight={900}>3</Label>
        </div>
        <Chip x={60} y={700} start={w(3, 'one fewer')} color={RED} size={48}>a tie gives 1 fewer</Chip>
      </Win>
      {/* D */}
      <TrapCard x={D} y={490} w={1120} h={350} start={L(4)} full={[L(4), INF]} head="D" value="3">
        <Chip x={300} y={14} start={w(4, 'one win')} color={AMB} size={48}>mystery: 1 win</Chip>
        <Slots x={24} y={110} size={84} from={w(4, 'one win')} states={[{ from: 0, items: [['W', w(4, 'one win')], ['L', w(4, 'one win', 0, 8)], ['L', w(4, 'one win', 0, 16)]] }]} />
        <Label x={340} y={118} start={w(4, 'one win', 0, 24)} size={56} color={RED}>→ 3 points</Label>
        <Label x={24} y={200} start={w(5, 'five wins')} size={52} color={RED}>wins 5, losses 3 ✗</Label>
        <Label x={24} y={268} start={w(5, 'three ties')} size={52} color={RED}>3 ties: wins 4, losses 1 ✗</Label>
      </TrapCard>
      <Strike x={D + 24} y={520} w={230} start={lineEnd(scene, 5) - 20} />
    </>
  );
};

// ---------- your turn ----------
const VARROWS = (extra: Partial<Record<string, Partial<Row>>> = {}): Row[] => [
  { id: '7', pts: '7', ...extra['7'] },
  { id: '5', pts: '5', ...extra['5'] },
  { id: '2', pts: '2', ...extra['2'] },
  { id: '?', blot: true, ...extra['?'] },
];
const Variant: SceneComponent = ({ scene }) => {
  const [s7, s5, s2] = sq(scene, 0, 'seven five two', 'finish');
  const t3 = wf(scene, 0, 'three teams');
  const L2 = at(scene, 1);
  return (
    <>
      <LT x={708} y={160} scale={1.2} rows={VARROWS({ '7': { at: t3, ptsAt: s7 }, '5': { at: t3, ptsAt: s5 }, '2': { at: t3, ptsAt: s2 }, '?': { at: L2 } })} pulses={[wf(scene, 1, 'how many'), wf(scene, 1, 'how many', 0, 30)]} />
      <Chip x={960} y={760} center start={wf(scene, 1, 'how many')} color={VIO} size={56}>How many points?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard w={1240} sz={52} y={235} variant />
    <div style={{ position: 'absolute', left: 60, top: 540, display: 'flex', gap: 26 }}>
      {['7', '5', '2', '?'].map((id) => (
        <div key={id} style={{ width: 280, height: 220, borderRadius: 26, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <div style={{ background: TEAM_COLOR[id], color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900 }}>Team {id}</div>
          {id === '?' ? <div style={{ height: 100, display: 'flex', alignItems: 'center' }}><Blot w={130} /></div> : <div style={{ fontSize: 84, fontWeight: 900, lineHeight: '100px' }}>{id}</div>}
        </div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 900;
  const end = lineEnd(scene, 6);
  const rows: Row[] = [
    { id: '7', pts: '7', wtl: [['2', w(0, 'two wins')], ['1', w(0, 'tie')], ['0', w(0, 'tie', 0, 6)]] },
    { id: '5', pts: '5', wtl: [['1', w(0, 'one win')], ['2', w(0, 'two ties')], ['0', w(0, 'two ties', 1, 6)]] },
    { id: '2', pts: '2', wtl: [['0', w(1, 'include')], ['2', w(1, 'twice')], ['1', w(1, 'once')]] },
    { id: '?', blot: true, revealAt: L7, reveal: '1' },
  ];
  const [q1, q2, q3, q4] = sq(scene, 2, 'one two two five', 'spots');
  const dots: [string, number][] = [['7', 0], ['5', 1], ['5', 2], ['2', 3], ['2', 4]];
  const bx = (k: number) => RX + 40 + k * 100;
  const mx = bx(5);
  const f = useCurrentFrame();
  return (
    <>
      <LT x={TX} y={TY} wtl rows={rows} hlCols={[[1, q1 - 6, L4]]} hl={[[2, L2, L3]]} pulses={[w(5, 'at most'), w(5, 'at least')]} />
      <Chip x={RX} y={170} start={w(0, 'still')} end={L2} color={GRN} soft size={52}>same records as before</Chip>
      <Chip x={RX} y={170} start={w(1, 'include')} end={L3} color={RED} size={52}>no win</Chip>
      {/* L3-L4: tie spots */}
      <Win from={L3} to={L5}>
        <EqSplit x={RX} y={150} parts={[[T`1 + 2 + 2 =`, q1], [T`5`, q4], [W('tie spots'), w(2, 'tie')]]} />
        {dots.map(([id, k]) => (
          <div key={k} style={{ position: 'absolute', left: bx(k), top: 250, transform: `scale(${pop(f, q4 + k * 3)})`, boxShadow: k === 4 && f >= w(2, 'pairs') ? `0 0 0 8px ${AMB}` : 'none', borderRadius: '50%' }}><TD id={id} size={76} /></div>
        ))}
        <PairBox x={bx(0) - 12} y={244} w={190} start={w(2, 'pairs', 0, -20)} />
        <PairBox x={bx(2) - 12} y={244} w={190} start={w(2, 'pairs', 0, -8)} />
        <Chip x={RX} y={350} start={w(2, 'odd')} end={L4} color={AMB} size={52}>odd!</Chip>
        <div style={{ position: 'absolute', left: mx, top: 250, transform: `scale(${pop(f, w(3, 'mystery'))})` }}><TD id="?" size={76} /></div>
        <PairBox x={bx(4) - 12} y={244} w={190} start={w(3, 'tied')} />
        <Chip x={RX} y={350} start={w(3, 'at least', 1)} color={VIO} soft size={52}>at least 3 tied games</Chip>
        <PolyArrow pts={[[885, 390], [855, 390], [855, 556], [488, 556]]} start={w(3, 'mystery', 0, 6)} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={INF}>
        <EqSplit x={RX} y={150} parts={[[T`18 - 3 =`, w(4, 'eighteen')], [T`15`, w(4, 'fifteen')]]} />
        <EqSplit x={RX} y={240} parts={[[T`7 + 5 + 2 =`, w(4, 'seven')], [T`14`, w(4, 'fourteen')]]} />
      </Win>
      <Win from={L6} to={INF}>
        <Chip x={RX} y={350} start={w(5, 'at most')} color={VIO} size={52}>at most 1</Chip>
        <Chip x={RX} y={450} start={w(5, 'at least')} color={GRN} size={52}>at least 1</Chip>
        <PolyArrow pts={[[885, 440], [855, 440], [855, 556], [488, 556]]} start={w(5, 'at most', 0, 8)} />
      </Win>
      <Confetti x={1500} y={520} start={end} seed={9} />
      <Win from={L7} to={INF}>
        <div style={{ position: 'absolute', left: 1500 - 120, top: 520 - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, L7 + 4)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>1</div>
      </Win>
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the league table with the ragged blot. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Under the', <span key="u" style={{ color: RED }}>Smudge?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 640 }}>
      <LT x={10} y={10} scale={1.35} rows={MAIN()} />
    </div>
  </ThumbFrame>
);

export type { Scene };
