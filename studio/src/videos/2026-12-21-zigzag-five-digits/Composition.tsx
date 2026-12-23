import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-zigzag-five-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const GREY = '#c3c8d6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (first word + skip), from words.json. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type PP = { t: string; s: number; tex?: boolean; c?: string; strike?: number };
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). */
const Parts: React.FC<{ x: number; y: number; parts: PP[]; size?: number; center?: boolean; end?: number; color?: string; gap?: number }> = ({
  x, y, parts, size = 60, center = false, end = INF, color = C.ink, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size, fontWeight: 900, lineHeight: 1.2, color: p.c ?? color,
          textDecoration: p.strike !== undefined && f >= p.strike ? `line-through ${RED} 8px` : 'none' }}>
          {p.tex ? <Tex tex={p.t} size={size} color={p.c ?? color} /> : p.t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A number whose digits appear one by one, each on its spoken word. */
const Digits: React.FC<{ digits: string; starts: number[]; size?: number; color?: string }> = ({ digits, starts, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex' }}>
      {digits.split('').map((d, i) => (
        <span key={i} style={{ display: 'inline-block', width: size * 0.6, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.05, color, opacity: ease(f, starts[i], 6), transform: `translateY(${(1 - ease(f, starts[i], 8)) * 10}px)` }}>{d}</span>
      ))}
    </span>
  );
};
const NumChip: React.FC<{ x: number; y: number; digits: string; starts: number[]; color?: string; size?: number; end?: number; center?: boolean }> = ({ x, y, digits, starts, color = VIO, size = 52, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < starts[0] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : 'none', background: '#fff', border: `4px solid ${color}`, borderRadius: 16, padding: '0 14px', opacity: ease(f, starts[0], 5) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Digits digits={digits} starts={starts} size={size} color={color === RED ? RED : C.ink} />
    </div>
  );
};
/** A round digit chip. */
const Dot: React.FC<{ x: number; y: number; d: string; start: number; end?: number; color?: string; dimAt?: number; size?: number }> = ({ x, y, d, start, end = INF, color = GRN, dimAt = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: (f >= dimAt ? 0.25 : 1) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</div>
  );
};

// ---------- the zigzag strip ----------
const SP = 200, TW = 130, DY = 90;
type Seq = [string, number][];
type TileSpec = string | Seq | null;
type LitSpec = [number, number, number, string?];
const isHigh = (i: number, down: boolean) => (i % 2 === 1) !== down;
const sx = (i: number, n: number) => (i - (n - 1) / 2) * SP;
const sy = (i: number, down: boolean) => (isHigh(i, down) ? -DY : DY);
/** Centre of spot i (px on the stage) for a strip at (cx, cy) scaled by s. */
const spotAt = (i: number, n: number, cx: number, cy: number, s: number, down = false): [number, number] => [cx + sx(i, n) * s, cy + sy(i, down) * s];
const cur = (spec: TileSpec | undefined, f: number): [string | null, number] => {
  if (spec == null) return [null, 0];
  if (typeof spec === 'string') return [spec, -1e6];
  let r: [string | null, number] = [null, 0];
  for (const [t, s] of spec) if (f >= s) r = [t, s];
  return r;
};

type ZP = {
  n?: number; cx: number; cy: number; scale?: number; start?: number; end?: number; tiles?: TileSpec[]; down?: boolean;
  lit?: LitSpec[]; glow?: Record<number, number>; hot?: Record<number, [number, number]>; ghosts?: Record<number, [string, number]>;
  bad?: { spot: number; from: number; to: number; d?: string }[]; dimV?: boolean; still?: boolean; noArrows?: boolean;
};
const Z: React.FC<ZP> = ({ n = 5, cx, cy, scale = 1, start = 0, end = INF, tiles = [], down = false, lit = [], glow = {}, hot = {}, ghosts = {}, bad = [], dimV = false, still = false, noArrows = false }) => {
  const f0 = useCurrentFrame();
  const f = still ? 1e6 : f0;
  if (f < start || f >= end) return null;
  const op = still ? 1 : ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: op }}>
      {!noArrows && (
        <svg style={{ position: 'absolute', left: -600, top: -250, overflow: 'visible' }} width={1200} height={500} viewBox="-600 -250 1200 500">
          {range(n - 1).map((k) => {
            const x0 = sx(k, n), y0 = sy(k, down), x1 = sx(k + 1, n), y1 = sy(k + 1, down);
            const ax = x0 + 0.34 * (x1 - x0), ay = y0 + 0.34 * (y1 - y0);
            const bx = x0 + 0.66 * (x1 - x0), by = y0 + 0.66 * (y1 - y0);
            const len = Math.hypot(bx - ax, by - ay);
            const ux = (bx - ax) / len, uy = (by - ay) / len;
            const l = lit.find(([kk, a, b]) => kk === k && f >= a && f < b);
            const col = l ? l[3] ?? AMB : GREY;
            const px = bx - 22 * ux, py = by - 22 * uy;
            return (
              <g key={k}>
                <line x1={ax} y1={ay} x2={px} y2={py} stroke={col} strokeWidth={l ? 12 : 9} strokeLinecap="round" />
                <polygon points={`${bx},${by} ${px - 13 * uy},${py + 13 * ux} ${px + 13 * uy},${py - 13 * ux}`} fill={col} />
              </g>
            );
          })}
        </svg>
      )}
      {range(n).map((i) => {
        const hi = isHigh(i, down);
        const [t, s] = cur(tiles[i], f);
        const empty = t == null || t === '?';
        const g = glow[i] !== undefined && f >= glow[i];
        const h = hot[i] && f >= hot[i][0] && f < hot[i][1];
        const b = bad.find((q) => q.spot === i && f >= q.from && f < q.to);
        const col = b ? RED : h ? AMB : hi ? VIO : GRN;
        const sc = !empty && s > -1e5 && f - s < 22 ? Math.min(1.12, 0.55 + 0.45 * pop(f, s)) : 1;
        const gh = ghosts[i] && f >= ghosts[i][1] ? ghosts[i] : null;
        const x = sx(i, n), y = sy(i, down);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - TW / 2, top: y - TW / 2, width: TW, height: TW, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 88, fontWeight: 900, background: empty ? NEU : h ? '#fff7e6' : '#fff', color: empty ? '#b7bdd0' : C.ink, border: `7px solid ${col}`, opacity: dimV && !hi ? 0.35 : 1,
              transform: `scale(${sc})`, boxShadow: g || h ? `0 0 26px ${col}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
              {empty ? '?' : t}
            </div>
            {gh && empty && (
              <div style={{ position: 'absolute', left: x - TW / 2, top: y - TW / 2, width: TW, height: TW, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 88, fontWeight: 900, color: col, background: '#f0edff', border: `7px dashed ${col}`, opacity: 0.8 * ease(f, gh[1], 8) }}>{gh[0]}</div>
            )}
            {b && (
              <>
                {b.d && (
                  <div style={{ position: 'absolute', left: x - TW / 2, top: y - TW / 2, width: TW, height: TW, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, background: '#fff', color: C.ink, border: `7px solid ${RED}` }}>{b.d}</div>
                )}
                <div style={{ position: 'absolute', left: x - 30, top: y - 44, width: 60, textAlign: 'center', fontSize: 90, fontWeight: 900, color: RED, lineHeight: 1, transform: `translate(52px, -52px) scale(${pop(f, b.from + 2)})`, textShadow: '0 0 6px #fff' }}>✗</div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card and the choices ----------
const CH: [string, string][] = [['A', '8'], ['B', '10'], ['C', '14'], ['D', '16'], ['E', '32']];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The digits {mk(m1, '1, 2, 3, 4, 5 are each used once')} to make a five-digit number whose digits {mk(m2, 'go up, down, up, down, like 14253')}. {mk(m3, 'How many such numbers are there?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([L, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{L}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const EX = ['1', '4', '2', '5', '3'];
const bigTile = (x: number, y: number, d: string, start: number, end = INF, size = 150, color = VIO) => (
  <Chip key={`${x}${y}${d}`} x={x} y={y} start={start} end={end} color={color} size={size * 0.62} center soft>{d}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eight = wf(scene, 0, 'eight');
  const check = wf(scene, 0, 'check');
  const stamp = wf(scene, 0, 'hands');
  const q = wf(scene, 0, 'zigzag');
  const m = ease(f, check, 58);
  const mx = 290 + 820 * m;
  return (
    <>
      <Z cx={700} cy={470} tiles={EX} />
      {/* Stanley's notebook */}
      <div style={{ position: 'absolute', left: 1240, top: 270, width: 600, height: 430, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, 0, 8) }}>
        <div style={{ position: 'absolute', left: 30, top: 18, fontSize: 52, fontWeight: 900 }}>Stanley's notebook</div>
        <svg style={{ position: 'absolute', left: 30, top: 130 }} width={260} height={150} viewBox="0 0 260 150">
          {range(4).map((k) => <line key={k} x1={20 + k * 40} y1={15} x2={20 + k * 40} y2={135} stroke={C.ink} strokeWidth={10} strokeLinecap="round" opacity={ease(f, eight + k * 3, 5)} />)}
          <line x1={5} y1={120} x2={185} y2={30} stroke={C.ink} strokeWidth={10} strokeLinecap="round" opacity={ease(f, eight + 12, 5)} />
          {range(3).map((k) => <line key={k} x1={215 + k * 20} y1={15} x2={215 + k * 20} y2={135} stroke={C.ink} strokeWidth={10} strokeLinecap="round" opacity={ease(f, eight + 15 + k * 3, 5)} />)}
        </svg>
        <div style={{ position: 'absolute', left: 340, top: 100, fontSize: 190, fontWeight: 900, color: RED, lineHeight: 1.1, opacity: ease(f, eight, 6), transform: `scale(${0.8 + 0.2 * pop(f, eight)})` }}>8</div>
        <div style={{ position: 'absolute', left: 475, top: 110, width: 84, height: 84, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, q))})`, opacity: f >= q ? 1 : 0 }}>?</div>
        <div style={{ position: 'absolute', left: 60, top: 310, border: `7px dashed ${RED}`, color: RED, borderRadius: 16, padding: '2px 26px', fontSize: 64, fontWeight: 900, transform: `rotate(-6deg) scale(${0.9 + 0.1 * ease(f, stamp, 10)})`, opacity: ease(f, stamp, 8) }}>DONE?</div>
      </div>
      {/* magnifying glass sweeps the strip */}
      {f >= check - 2 && (
        <svg style={{ position: 'absolute', left: mx - 110, top: 470 - 110 + 12 * Math.sin(f / 5), opacity: ease(f, check - 2, 6) * (1 - ease(f, check + 64, 10)) }} width={220} height={220} viewBox="0 0 220 220">
          <circle cx={92} cy={92} r={70} fill="rgba(255,255,255,0.28)" stroke={VIO} strokeWidth={14} />
          <line x1={142} y1={142} x2={200} y2={200} stroke={VIO} strokeWidth={22} strokeLinecap="round" />
        </svg>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 18);
  const ups = sq(scene, 1, 'up down up down');
  const pulses = sq(scene, 2, 'eight ten fourteen sixteen thirty-two');
  return (
    <>
      <Z cx={700 + 260 * k} cy={470 + 50 * k} scale={1 - 0.38 * k} tiles={EX} lit={ups.map((u, i) => [i, u, u + 26] as LitSpec)} />
      <QCard y={150} w={1800} sz={50} m1={wf(scene, 0, 'digits')} m2={wf(scene, 1, 'go')} m3={wf(scene, 2, 'how')} />
      <ChoiceRow x={140} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const pk = wf(scene, 0, 'peaks');
  const vl = wf(scene, 0, 'valleys');
  const dg = sq(scene, 1, 'one four two five three');
  const ud = sq(scene, 1, 'up down up down');
  const pos = (i: number) => spotAt(i, 5, 960, 520, 1);
  return (
    <>
      <Z cx={960} cy={520} tiles={EX} glow={{ 1: pk, 3: pk, 0: vl, 2: vl, 4: vl }}
        lit={ud.map((u, k) => [k, u, u + 34, AMB] as LitSpec)} hot={Object.fromEntries(ud.map((u, k) => [k + 1, [u, u + 34]]))} />
      <Label x={960} y={235} start={pk} end={L2} size={56} color={VIO} weight={900}>peak: bigger than both neighbors</Label>
      <Label x={pos(1)[0]} y={300} start={pk + 4} end={L2} size={52} color={VIO}>▼</Label>
      <Label x={pos(3)[0]} y={300} start={pk + 4} end={L2} size={52} color={VIO}>▼</Label>
      {[0, 2, 4].map((i) => (
        <Label key={i} x={pos(i)[0]} y={690} start={vl} end={L2} size={56} color={GRN} weight={900}>valley</Label>
      ))}
      {/* line 2: read the number off, digit by digit */}
      <div style={{ position: 'absolute', left: 960, top: 215, transform: 'translateX(-50%)' }}>
        <Digits digits="14253" starts={dg} size={96} />
      </div>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={165} />
    <ChoiceRow x={60} y={500} size={48} />
    <Z cx={470} cy={740} scale={0.6} tiles={EX} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1: place the five first ----------
const Sol1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const five = wf(scene, 0, 'five');
  const big = wf(scene, 0, 'biggest');
  const tries: [number, number, number][] = [[0, 8, 1], [2, 38, 3], [4, 66, 3]];
  const second = wf(scene, 1, 'second');
  const fourth = wf(scene, 1, 'fourth');
  const bad = tries.map(([spot, off]) => ({ spot, from: L2 + off, to: L2 + off + 26, d: '5' }));
  return (
    <>
      <Z cx={960} cy={560} bad={bad} ghosts={{ 1: ['5', second], 3: ['5', fourth] }} />
      {bigTile(960, 190, '5', five)}
      <Label x={1100} y={235} start={big} size={56} color={VIO} weight={900} center={false}>biggest</Label>
      {tries.map(([, off, nb], i) => (
        <Label key={i} x={spotAt(nb, 5, 960, 560, 1)[0]} y={345} start={L2 + off} end={L2 + off + 28} size={52} color={RED}>must be bigger</Label>
      ))}
      <Label x={960} y={745} start={second} size={60} color={VIO} weight={900}>second or fourth</Label>
    </>
  );
};

// ---------- sol1-second ----------
const Sol1Second: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [L2, L3, L4, L5] = [L(1), L(2), L(3), L(4)];
  const SC = 0.8, CX = 1160, CY = 420;
  const sp = (i: number) => spotAt(i, 5, CX, CY, SC);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const e = lineEnd(scene, 4);
  // line 4 timing
  const A = sq(scene, 3, 'one five two four three', 'then four goes fourth');
  const B = sq(scene, 3, 'one five three four two', 'or');
  const oneG = w(3, 'one', 0);
  const fourG = w(3, 'four', 0);
  const used = { 1: oneG, 4: fourG + 8, 2: A[2], 3: A[4] };
  const swapAt = B[4] - 8;
  const tiles: TileSpec[] = [
    [['1', oneG]],
    [['5', w(0, 'five')]],
    [['2', A[2]], ['3', swapAt]],
    [['4', fourG + 8]],
    [['3', A[4]], ['2', swapAt]],
  ];
  const digit = (d: number, x: number, k: number) => (
    <Dot key={d} x={x + k * 92} y={610} d={String(d)} start={w(0, 'four', 0)} color={GRN} dimAt={used[d as 1 | 2 | 3 | 4]} />
  );
  return (
    <>
      <Parts x={60} y={165} size={62} color={VIO} parts={[{ t: 'Case 1:', s: w(0, 'case') + 4 }, { t: '5', s: w(0, 'five') }, { t: 'second', s: w(0, 'second') }]} />
      <Z cx={CX} cy={CY} scale={SC} tiles={tiles} glow={{ 3: w(1, 'spot') }} />
      {/* L1: four options for spot 1 */}
      {[1, 2, 3, 4].map((d, k) => (
        <Dot key={d} x={662 + k * 92} y={610} d={String(d)} start={w(0, 'four', 0) + k * 6} color={GRN} dimAt={used[d as 1 | 2 | 3 | 4]} />
      ))}
      <Label x={840} y={700} start={w(0, 'four')} size={52} color={GRN} weight={900}>4 choices</Label>
      <Parts x={840} y={765} center size={48} color={C.muted} parts={[{ t: 'all smaller than', s: w(0, 'smaller') }, { t: '5', s: w(0, 'five', 0, 0, 1) }]} />
      {/* L2: the last three spots */}
      <Win from={L2} to={L4}>
        <div style={{ position: 'absolute', left: sp(2)[0] - 66, top: CY - 150, width: 4 * 160 / 2 + 132 + 60, height: 300, boxSizing: 'border-box', border: `6px dashed ${GRN}`, borderRadius: 30 }} />
      </Win>
      <Label x={sp(3)[0]} y={585} start={w(1, 'three')} end={L3} size={52} color={GRN} weight={900}>3 digits left</Label>
      <Label x={sp(3)[0]} y={195} start={w(1, 'beat') - 8} end={L3} size={52} color={VIO} weight={900}>beats both neighbors</Label>
      {/* L3 */}
      <Label x={sp(3)[0]} y={195} start={w(2, 'biggest')} end={L4} size={52} color={VIO} weight={900}>biggest left</Label>
      <Win from={w(2, 'swap')} to={L4}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${sp(2)[0]} 570 Q ${sp(3)[0]} 650 ${sp(4)[0]} 570`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          <polygon points={`${sp(2)[0]},560 ${sp(2)[0] - 14},590 ${sp(2)[0] + 16},586`} fill={GRN} />
          <polygon points={`${sp(4)[0]},560 ${sp(4)[0] - 16},586 ${sp(4)[0] + 14},590`} fill={GRN} />
        </svg>
      </Win>
      <Label x={sp(3)[0]} y={650} start={w(2, 'two', 0, 0, 1)} end={L4} size={56} color={GRN} weight={900}>2 ways</Label>
      {/* L4: the two numbers, digit by digit */}
      <NumChip x={1130} y={600} digits="15243" starts={A} color={VIO} />
      <NumChip x={1130} y={690} digits="15342" starts={B} color={VIO} />
      {/* L5 */}
      <Parts x={100} y={300} size={84} parts={[{ t: '4', s: w(4, 'four', 0, 0, 1), tex: true }, { t: '\\times', s: w(4, 'times'), tex: true }, { t: '2', s: w(4, 'two', 0, 0, 1), tex: true }, { t: '=', s: w(4, 'is'), tex: true }, { t: '8', s: w(4, 'eight'), tex: true, c: OK }]} />
      <Chip x={100} y={440} start={w(4, 'eight')} color={OK} size={64}>8 numbers</Chip>
      {void e}
      {void L5}
    </>
  );
};

// ---------- sol1-fourth ----------
const C1 = ['15243', '15342', '25143', '25341', '35142', '35241', '45132', '45231'];
const C2 = ['34251', '24351', '34152', '14352', '24153', '14253', '23154', '13254'];
const Sol1Fourth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const TOP: [number, number, number] = [960, 340, 0.7];
  const BOT: [number, number, number] = [960, 660, 0.7];
  const fwd = sq(scene, 1, 'one five two four three');
  const rev = sq(scene, 1, 'three four two five one', 'becomes');
  const ud = sq(scene, 1, 'up down up down', 'still');
  const topTiles: TileSpec[] = [
    [['1', fwd[0]]], [['5', fwd[1]]], [['2', fwd[2]]],
    [['5', w(0, 'five')], ['?', L2], ['4', fwd[3]]],
    [['3', fwd[4]]],
  ];
  const D = ['3', '4', '2', '5', '1'];
  const botTiles: TileSpec[] = range(5).map((k) => [[D[k], rev[k] + 14]] as Seq);
  const flyer = (k: number) => {
    const j = 4 - k;
    const p0 = spotAt(j, 5, TOP[0], TOP[1], TOP[2]);
    const p1 = spotAt(k, 5, BOT[0], BOT[1], BOT[2]);
    const t = ease(f, rev[k], 14);
    if (f < rev[k] || f >= rev[k] + 14) return null;
    const x = p0[0] + (p1[0] - p0[0]) * t;
    const y = p0[1] + (p1[1] - p0[1]) * t - Math.sin(Math.PI * t) * 40;
    return (
      <div key={k} style={{ position: 'absolute', left: x - 45, top: y - 45, width: 91, height: 91, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `6px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{D[k]}</div>
    );
  };
  const e = lineEnd(scene, 4);
  const g5 = L5 + 2;
  return (
    <>
      <Win from={0} to={L3}>
        <Z cx={TOP[0]} cy={TOP[1]} scale={TOP[2]} tiles={topTiles} />
        <Z cx={BOT[0]} cy={BOT[1]} scale={BOT[2]} start={rev[0] - 8} tiles={botTiles} lit={ud.map((u, k) => [k, u, INF, OK] as LitSpec)} />
        {range(5).map((k) => flyer(k))}
        <Parts x={60} y={290} size={54} color={VIO} end={L2} parts={[{ t: 'Case 2:', s: w(0, 'two') }, { t: '5', s: w(0, 'five') }, { t: 'fourth', s: w(0, 'fourth') }]} />
        <Parts x={60} y={290} size={54} color={GRN} parts={[{ t: 'Case 1:', s: L2 + 2 }, { t: '5', s: fwd[1] }, { t: 'second', s: L2 + 20 }]} />
        <Parts x={60} y={610} size={54} color={VIO} parts={[{ t: 'Case 2:', s: rev[0] - 8 }, { t: '5', s: rev[3] }, { t: 'fourth', s: w(1, 'fourth') }]} />
        <Label x={960} y={472} start={w(0, 'read')} size={54} color={AMB} weight={900}>↓ read backwards ↓</Label>
        <Label x={1330} y={620} start={w(1, 'fourth')} size={54} color={OK} weight={900} center={false}>5 fourth ✓</Label>
      </Win>
      {/* line 3: every case-1 number flips into its reverse */}
      <Win from={L3} to={INF}>
        <Label x={560} y={160} start={L3} size={48} color={GRN} weight={900}>Case 1: 5 second</Label>
        <Label x={1060} y={160} start={w(2, 'two', 0, 0, 0)} size={48} color={VIO} weight={900}>Case 2: 5 fourth</Label>
        {C1.map((c, k) => (
          <NumChip key={c} x={560} y={235 + 60 * k} center digits={c} starts={range(5).map(() => w(2, 'case', 0, 0, 0) + 4 * k)} color={GRN} size={48} />
        ))}
        {C2.map((c, k) => {
          const t = w(2, 'case', 0, 0, 1) + 9 * k;
          return (
            <div key={c}>
              <Label x={810} y={238 + 60 * k} start={t} size={72} color={C.ink} weight={900}>↔</Label>
              <NumChip x={1060} y={235 + 60 * k} center digits={c} starts={range(5).map(() => t)} color={VIO} size={48} />
            </div>
          );
        })}
        <Chip x={1560} y={235} center start={w(2, 'eight')} color={OK} size={60}>8 numbers</Chip>
      </Win>
      <ChoiceRow x={330} y={745} size={48} start={L4} greenAt={g5} />
      <Win from={L4} to={L5}>
        <Parts x={1560} y={400} center size={84} parts={[{ t: '8', s: w(3, 'eight'), tex: true }, { t: '+', s: w(3, 'plus'), tex: true }, { t: '8', s: w(3, 'eight', 0, 0, 1), tex: true }]} />
      </Win>
      <Win from={L5} to={INF}>
        <Parts x={1560} y={400} center size={84} parts={[{ t: '8 + 8 =', s: g5, tex: true }, { t: '16', s: g5 + 4, tex: true, c: OK }]} />
      </Win>
      <Chime start={e} />
    </>
  );
};

// ---------- sol2: pick the peaks ----------
const Sol2: SceneComponent = ({ scene }) => {
  const [L2, L3] = [at(scene, 1), at(scene, 2)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = 960, CY = 500, S = 0.85;
  const p4 = spotAt(3, 5, CX, CY, S)[0];
  const [one, two] = sq(scene, 2, 'one two');
  const [four, three] = sq(scene, 2, 'four three', 'is');
  const tiles: TileSpec[] = [null, [['5', L2 + 4]], null, null, null];
  const smaller = w(2, 'smaller');
  return (
    <>
      <Parts x={960} y={150} center size={64} color={VIO} parts={[{ t: 'pick the', s: w(0, 'decide') }, { t: '2', s: w(0, 'two') }, { t: 'peak digits first', s: w(0, 'peaks') }]} />
      <Z cx={CX} cy={CY} scale={S} tiles={tiles} dimV
        bad={[{ spot: 3, from: one, to: one + 54, d: '1' }, { spot: 3, from: one + 54, to: one + 128, d: '2' }]}
        hot={{ 2: [w(2, 'neighbors') - 4, one + 128], 4: [w(2, 'neighbors') - 4, one + 128] }} />
      <Label x={p4} y={255} start={w(1, 'other')} end={L3} size={52} color={VIO} weight={900}>other peak?</Label>
      <Label x={p4} y={255} start={w(2, 'can\'t')} end={one + 54} size={52} color={RED} weight={900}>nothing smaller</Label>
      <Label x={p4} y={255} start={smaller} end={one + 128} size={52} color={RED} weight={900}>only 1 is smaller</Label>
      {[[1, one], [2, two], [3, three], [4, four]].map(([d, s], k) => (
        <Dot key={d} x={800 + k * 100} y={655} d={String(d)} start={s} color={d >= 3 ? OK : GRN} />
      ))}
      <Parts x={960} y={745} center size={56} color={OK} parts={[{ t: 'other peak:', s: w(2, 'other') }, { t: '4', s: four, c: OK }, { t: 'or 3', s: w(2, 'or') }]} />
    </>
  );
};

// ---------- sol2-four ----------
const Sol2Four: SceneComponent = ({ scene }) => {
  const [L2, L3] = [at(scene, 1), at(scene, 2)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [a, b, c] = sq(scene, 0, 'one two three', 'valleys');
  const perms = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
  const v0 = w(1, 'valleys');
  const pv = (k: number): Seq => perms.map((p, j) => [String(p[k]), v0 + 8 + j * 22] as [string, number]);
  const tl: TileSpec[] = [pv(0), [['5', L2 + 0]], pv(1), [['4', L2 + 0]], pv(2)];
  const tr: TileSpec[] = [null, [['4', L2 + 53]], null, [['5', L2 + 53]], null];
  const m = sq(scene, 1, 'three times two times one six', 'order');
  return (
    <>
      <Win from={0} to={L2}>
        <Z cx={960} cy={470} scale={0.85} tiles={[[['1', a]], [['5', w(0, 'five')]], [['2', b]], [['4', w(0, 'four', 0, 0, 0)]], [['3', c]]]} />
        <Label x={960} y={720} start={w(0, 'all')} size={56} color={GRN} weight={900}>valleys: smaller than both peaks</Label>
      </Win>
      <Z cx={500} cy={390} scale={0.6} start={L2} tiles={tl} />
      <Z cx={1380} cy={390} scale={0.6} start={w(1, 'right') - 6} tiles={tr} />
      <Label x={940} y={330} start={w(1, 'two', 0, 0, 0)} size={60} color={VIO} weight={900}>2 ways</Label>
      <Parts x={170} y={545} size={76} parts={[{ t: '3', s: m[0], tex: true }, { t: '\\times', s: m[1], tex: true }, { t: '2', s: m[2], tex: true }, { t: '\\times', s: m[3] + 2, tex: true }, { t: '1', s: m[4], tex: true }, { t: '=', s: m[5] - 6, tex: true }, { t: '6', s: m[5], tex: true, c: OK }]} />
      <Parts x={170} y={690} size={84} parts={[{ t: '2', s: wf(scene, 2, 'two'), tex: true }, { t: '\\times', s: wf(scene, 2, 'times'), tex: true }, { t: '6', s: wf(scene, 2, 'six'), tex: true }, { t: '=', s: wf(scene, 2, 'is'), tex: true }, { t: '12', s: wf(scene, 2, 'twelve', 0, -4), tex: true, c: OK }]} />
      {void L3}
    </>
  );
};

// ---------- sol2-three ----------
const Sol2Three: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = 960, CY = 400, S = 0.8;
  const four1 = w(0, 'four');
  const gl = sq(scene, 1, 'four five valley three valley', 'end');
  const a = sq(scene, 2, 'four five one three two');
  const b = sq(scene, 2, 'four five two three one', 'and');
  const swap = b[4];
  const tiles: TileSpec[] = [
    [['4', w(1, 'sits')]],
    [['5', w(0, 'five')]],
    [['4', four1], ['?', L2], ['1', a[2]], ['2', swap]],
    [['3', w(0, 'three')]],
    [['2', a[4]], ['1', swap]],
  ];
  const lit: LitSpec[] = [[0, w(1, 'right'), w(1, 'right') + 70, AMB]];
  const hot = Object.fromEntries(range(5).map((i) => [i, [gl[i], gl[i] + 24]]));
  const [rev, e2] = [w(3, 'around'), w(3, 'more')];
  const fl = sq(scene, 3, 'twelve plus four is sixteen');
  return (
    <>
      <Win from={0} to={L5}>
        <Z cx={CX} cy={CY} scale={S} tiles={tiles} lit={lit} hot={hot} bad={[{ spot: 2, from: w(0, 'bigger'), to: L2, d: '4' }]} />
        <Parts x={960} y={205} center size={54} color={RED} parts={[{ t: "4 > 3: can't touch 3", s: w(0, 'bigger') }]} />
        <NumChip x={760} y={625} center digits="45132" starts={[a[0], a[1], a[2], a[3], a[4]]} color={VIO} />
        <NumChip x={760} y={715} center digits="45231" starts={b} color={VIO} />
        <Label x={960} y={630} start={rev} size={72} color={C.ink} weight={900}>↔</Label>
        <Label x={960} y={720} start={rev} size={72} color={C.ink} weight={900}>↔</Label>
        <NumChip x={1160} y={625} center digits="23154" starts={range(5).map(() => e2)} color={GRN} />
        <NumChip x={1160} y={715} center digits="13254" starts={range(5).map(() => e2 + 4)} color={GRN} />
        <Label x={960} y={545} start={w(1, 'sits')} end={L3} size={48} color={C.muted}>4 at the other end? Flip it (soon)</Label>
        <Chip x={1560} y={665} center start={w(3, 'numbers')} color={VIO} size={56} soft>4 numbers</Chip>
      </Win>
      <Parts x={70} y={450} size={68} parts={[{ t: '12', s: fl[0], tex: true }, { t: '+', s: fl[1] + 4, tex: true }, { t: '4', s: fl[2], tex: true }, { t: '=', s: fl[3], tex: true }, { t: '16', s: fl[4], tex: true, c: OK }]} />
      <Win from={L5} to={INF}>
        <div style={{ position: 'absolute', left: 620, top: 330, width: 1240, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '24px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 800, lineHeight: 1.35 }}>
          <div style={{ color: VIO, fontWeight: 900, fontSize: 56, marginBottom: 10 }}>When to use it</div>
          Peaks in fixed spots → pick the peak digits, then fill the valleys
        </div>
      </Win>
      {void L3}{void L4}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; children: React.ReactNode }> = ({ from, to, letter, value, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1800, height: 640, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Chip x={100} y={185} start={from} color={RED} size={72}><span>{letter}</span><span>{value}</span></Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // A
  const slide = w(0, 'fourth');
  const rx = 1400 + (1 - ease(f, slide, 18)) * 120;
  // E
  const e = sq(scene, 1, 'four one five two three', 'like');
  // C
  const cn = sq(scene, 3, 'two three one five four', 'like');
  const cs = sq(scene, 3, 'twelve plus two');
  // B
  const picked = w(4, 'picked');
  const pairs = w(4, 'ten', 0, 0, 1);
  const called = w(4, 'called');
  return (
    <>
      <TrapCard from={0} to={L2 + 30} letter="A" value="  8">
        <Z cx={540} cy={560} scale={0.62} tiles={[null, '5', null, null, null]} start={w(0, 'with')} />
        <Label x={540} y={330} start={w(0, 'eight')} size={120} color={RED} weight={900}>8</Label>
        <Parts x={540} y={710} center size={52} color={C.muted} parts={[{ t: '5', s: w(0, 'five', 0, 0, 0) }, { t: 'second', s: w(0, 'second') }]} />
        <Z cx={rx} cy={560} scale={0.62} start={slide - 4} tiles={[null, null, null, '5', null]} />
        <Label x={1400} y={330} start={w(0, 'adding')} size={96} color={OK} weight={900}>+ 8</Label>
        <Parts x={1400} y={710} center size={52} color={OK} parts={[{ t: '5', s: w(0, 'five', 0, 0, 1) }, { t: 'fourth', s: slide }]} />
      </TrapCard>
      <TrapCard from={L2 + 30} to={L4 + 30} letter="E" value="  32">
        <Z cx={600} cy={560} scale={0.75} start={e[0] - 6} down tiles={e.map((s, i) => [['41523'[i], s]] as Seq)} lit={[[0, e[0], INF, RED]]} />
        <Label x={600} y={730} start={e[0]} size={52} color={RED} weight={900}>goes down first</Label>
        <Label x={1010} y={290} start={w(2, 'up')} size={56} color={C.ink} weight={900} center={false}>
          <Mark on={w(2, 'up')}>go up, down, up, down</Mark>
        </Label>
        <Label x={1010} y={400} start={w(2, 'sixteen')} size={52} color={RED} weight={900} center={false}>16 down first: don't count</Label>
        <Parts x={1010} y={500} size={76} parts={[{ t: '16', s: w(2, 'sixteen'), tex: true }, { t: '+ 16', s: w(2, 'down', 0, 0), tex: true }, { t: '= 32', s: w(2, 'first', 0, 0, 1), tex: true }]} />
        <Strike x={100} y={228} w={290} start={w(2, 'count')} />
      </TrapCard>
      <TrapCard from={L4 + 30} to={L5 + 52} letter="C" value="  14">
        <NumChip x={120} y={320} digits="45132" starts={range(5).map(() => w(3, 'flipped'))} color={VIO} />
        <NumChip x={120} y={410} digits="45231" starts={range(5).map(() => w(3, 'flipped', 0, 6))} color={VIO} />
        <Label x={460} y={345} start={w(3, 'flipped')} size={48} color={C.muted} weight={900} center={false}>only these 2</Label>
        <NumChip x={120} y={520} digits="23154" starts={cn} color={OK} />
        <Label x={460} y={545} start={cn[0]} size={52} color={OK} weight={900} center={false}>forgotten</Label>
        <Parts x={940} y={420} size={84} parts={[{ t: '12', s: cs[0], tex: true }, { t: '+', s: cs[1], tex: true }, { t: '2', s: cs[2], tex: true }, { t: '= 14', s: cs[2], tex: true }]} />
        <Strike x={100} y={228} w={300} start={cs[2] + 14} />
      </TrapCard>
      <TrapCard from={L5 + 52} to={INF} letter="B" value="  10">
        <Parts x={100} y={330} size={56} parts={[
          { t: 'pick 2 peak digits:', s: picked },
          { t: '10 pairs', s: pairs },
          { t: '→ 10 numbers?', s: called, c: RED, strike: L6 + 4 },
        ]} />
        <Parts x={100} y={490} size={60} color={RED} parts={[{ t: 'peaks 1, 2:', s: w(5, 'two') }, { t: '0 numbers', s: w(5, 'no') }]} />
        <Parts x={100} y={620} size={60} color={OK} parts={[{ t: 'peaks 5, 4:', s: w(5, 'four') }, { t: '12 numbers', s: w(5, 'twelve') }]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const d = sq(scene, 0, 'one two three four');
  const ud = sq(scene, 1, 'up down up');
  const fill = sq(scene, 1, 'one three two four', 'like');
  const how = wf(scene, 1, 'how');
  return (
    <>
      <Chip x={60} y={165} start={wf(scene, 0, 'your')} color={GRN} size={56}>Your turn!</Chip>
      {['1', '2', '3', '4'].map((x, k) => <Dot key={x} x={780 + k * 110} y={720} d={x} start={d[k]} color={GRN} />)}
      <Z n={4} cx={960} cy={440} start={L2} tiles={fill.map((s, i) => [['1324'[i], s]] as Seq)} lit={ud.map((u, k) => [k, u, u + 30, AMB] as LitSpec)} />
      <Chip x={1560} y={440} center start={how} color={VIO} size={60}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Use 1, 2, 3, 4 once each. The digits go up, down, up, like 1324. How many such numbers are there?
    </div>
    <Z n={4} cx={500} cy={650} scale={0.7} tiles={[null, null, null, null]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const e = lineEnd(scene, 4);
  const CX = 960, CY = 460;
  const t4a = w(0, 'four', 0, 0, 0);
  const b1 = w(0, 'must') + 14, b2 = w(0, 'every') + 16;
  const second = w(0, 'second'), last = w(0, 'last');
  const c1 = sq(scene, 2, 'biggest middle');
  const sw = w(2, 'swap');
  const tl: TileSpec[] = [
    [['1', w(2, 'other')], ['2', sw]],
    [['4', L2 + 9], ['?', L3], ['3', c1[1]]],
    [['2', w(2, 'other', 0, 4)], ['1', sw]],
    [['4', w(2, 'four')]],
  ];
  return (
    <>
      <Win from={0} to={INF}>
        <Z n={4} cx={CX} cy={CY} tiles={tl} dimV={false}
          bad={[{ spot: 0, from: b1, to: b1 + 30, d: '4' }, { spot: 2, from: b2, to: b2 + 30, d: '4' }]}
          ghosts={f < L2 ? { 1: ['4', second], 3: ['4', last] } : {}} />
      </Win>
      {bigTile(960, 140, '4', t4a, L2)}
      <Label x={960} y={725} start={last} end={L2} size={60} color={VIO} weight={900}>second or last</Label>
      {/* L2: four second */}
      {[1, 2, 3].map((d, k) => <Dot key={d} x={FAN_X - 138 + k * 92} y={650} d={String(d)} start={w(1, 'three') + 4 * k} end={L3} color={GRN} />)}
      <Label x={FAN_X} y={745} start={w(1, 'three')} end={L3} size={52} color={GRN} weight={900}>3 choices</Label>
      <Label x={1160} y={650} start={w(1, 'one', 0, 0, 0)} end={L3} size={52} color={VIO} weight={900}>1 order</Label>
      {['1423', '2413', '3412'].map((c, k) => (
        <NumChip key={c} x={80} y={250 + k * 76} digits={c} starts={range(4).map(() => w(1, 'numbers') + 6 * k)} color={GRN} size={48} />
      ))}
      <Chip x={80} y={490} start={w(1, 'numbers')} color={OK} size={56} soft>3 numbers</Chip>
      {/* L3: four last */}
      {['1324', '2314'].map((c, k) => (
        <NumChip key={c} x={1480} y={250 + k * 76} digits={c} starts={range(4).map(() => sw + 8 + 6 * k)} color={VIO} size={48} />
      ))}
      <Chip x={1480} y={420} start={w(3, 'numbers')} color={OK} size={56} soft>2 numbers</Chip>
      {/* L4, L5 */}
      <Win from={L4} to={L5}>
        <Parts x={960} y={700} center size={84} parts={[{ t: '3', s: w(3, 'three'), tex: true }, { t: '+', s: w(3, 'plus'), tex: true }, { t: '2', s: w(3, 'plus', 0, 14), tex: true }]} />
      </Win>
      <Win from={L5} to={INF}>
        <Parts x={960} y={700} center size={92} parts={[{ t: '3 + 2 =', s: L5 + 2, tex: true }, { t: '5', s: L5 + 5, tex: true, c: OK }]} />
        <Chip x={1500} y={715} center start={L5 + 4} color={OK} size={68}>5 numbers</Chip>
      </Win>
      <Chime start={e} />
    </>
  );
};
const FAN_X = 660;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Label x={960} y={250} start={w(0, 'place')} end={L2} size={76} weight={900}>Place the biggest digit first</Label>
      <Label x={960} y={370} start={w(0, 'its')} end={L2} size={60} weight={800} color={C.muted}>its spot splits the count</Label>
      <Chip x={960} y={510} center start={w(0, 'cases')} end={L2} color={GRN} size={64}>into cases</Chip>
      <Label x={960} y={260} start={w(1, 'count')} end={L3 + 400} size={76} weight={900} color={GRN}>Count each case</Label>
      <Label x={960} y={380} start={w(1, 'look')} end={L3 + 400} size={62} weight={800}>look for a mirror</Label>
      <Chip x={960} y={520} center start={w(1, 'saves')} end={L3 + 400} color={VIO} soft size={62}>saves half the work</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep zigzagging!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-second': Sol1Second,
  'sol1-fourth': Sol1Fourth,
  sol2: Sol2,
  'sol2-four': Sol2Four,
  'sol2-three': Sol2Three,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the zigzag of 14253 + Stanley's tally. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stopped', <span key="u">at <span style={{ color: RED }}>8?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 580 }}>
      <Z cx={330} cy={175} scale={0.66} tiles={EX} still />
      <div style={{ position: 'absolute', left: 90, top: 355, width: 480, height: 190, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 24, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
        <svg style={{ position: 'absolute', left: 22, top: 30 }} width={220} height={130} viewBox="0 0 260 150">
          {range(4).map((k) => <line key={k} x1={20 + k * 40} y1={15} x2={20 + k * 40} y2={135} stroke={C.ink} strokeWidth={11} strokeLinecap="round" />)}
          <line x1={5} y1={120} x2={185} y2={30} stroke={C.ink} strokeWidth={11} strokeLinecap="round" />
          {range(3).map((k) => <line key={k} x1={215 + k * 20} y1={15} x2={215 + k * 20} y2={135} stroke={C.ink} strokeWidth={11} strokeLinecap="round" />)}
        </svg>
        <div style={{ position: 'absolute', left: 285, top: 0, fontSize: 150, fontWeight: 900, color: RED, lineHeight: 1.25 }}>8</div>
        <div style={{ position: 'absolute', left: 392, top: 14, width: 62, height: 62, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
