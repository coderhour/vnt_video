import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-self-powers-thousand-end-six';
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
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json, from the WAV). */
const wd = (s: Scene, i: number, w: string, nth = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) if (t === w && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, pad = 28, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transformOrigin: '50% 50%' }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the number board (columns = last digit, rows = 1-10 ... 31-40, "⋮", 991-1000) ----------
type Kind = 'ok' | 'dim' | 'hot' | 'amber' | 'xr';
type Ent = [number, Kind, number, number?];
const DOTS = 10000; // cell code of the "⋮" row: DOTS + digit
const d0 = (d: number) => (d === 0 ? 10 : d);
/** The six cells of a column: 4 first rows, the "⋮" cell, then the 991-1000 row. */
const colN = (d: number) => [d0(d), d0(d) + 10, d0(d) + 20, d0(d) + 30, DOTS + d, 990 + d0(d)];
const ents = (ns: number[], kind: Kind, start: number | number[], end?: number): Ent[] => ns.map((n, i) => [n, kind, Array.isArray(start) ? start[i] : start, end]);
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const ODDS = [1, 3, 5, 7, 9];

const Cell: React.FC<{ x: number; y: number; w: number; h: number; fs: number; label: string; st?: Ent; t: number; muted?: boolean }> = ({ x, y, w, h, fs, label, st, t, muted }) => {
  const f = useCurrentFrame();
  const kind = st?.[1];
  const sp = st ? pop(f, st[2]) : 1;
  const base = { bg: '#fff', bd: '#dfe3ee', col: muted ? C.muted : C.ink, op: 1, line: false, sc: 1 };
  if (kind === 'ok') Object.assign(base, { bg: OK, bd: OK, col: '#fff', sc: 0.9 + 0.1 * Math.min(1.12, sp) });
  if (kind === 'dim') Object.assign(base, { bg: '#eceef4', op: 0.3 });
  if (kind === 'hot') Object.assign(base, { bg: VT, bd: VIO });
  if (kind === 'amber') Object.assign(base, { bg: 'rgba(245,159,10,0.18)', bd: AMB });
  if (kind === 'xr') Object.assign(base, { bd: RED, col: RED, line: true });
  return (
    <div style={{ position: 'absolute', left: x + 3, top: y + 3, width: w - 6, height: h - 6, boxSizing: 'border-box', borderRadius: 14, border: `3px solid ${base.bd}`, background: base.bg, color: base.col,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: label.length > 3 ? 700 : 900, letterSpacing: label.length > 3 ? -5 : 0, whiteSpace: 'nowrap', opacity: base.op * ease(f, t, 8), transform: `scale(${base.sc})`, textDecoration: base.line ? 'line-through' : 'none', textDecorationThickness: 5 }}>
      {label}
    </div>
  );
};
const stOf = (es: Ent[], n: number, f: number) => {
  let st: Ent | undefined;
  for (const e of es) if (e[0] === n && f >= e[2] && (e[3] === undefined || f < e[3])) st = e;
  return st;
};

const Board: React.FC<{ g: { x: number; y: number; cw: number; ch: number; fs: number; cols: number[] }; ents?: Ent[]; t0?: number; heads?: Record<number, number>; end?: number }> = ({
  g, ents: es = [], t0 = -100, heads = {}, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Object.entries(heads).map(([d, s]) => (
        <div key={d} style={{ position: 'absolute', left: g.x + g.cols.indexOf(Number(d)) * g.cw, top: g.y - g.fs * 1.25, width: g.cw, textAlign: 'center', fontSize: g.fs, fontWeight: 900, color: VIO, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>{d}</div>
      ))}
      {g.cols.flatMap((d, ci) => colN(d).map((n, r) => (
        <Cell key={n} x={g.x + ci * g.cw} y={g.y + r * g.ch} w={g.cw - 6} h={g.ch} fs={g.fs} label={n >= DOTS ? '⋮' : String(n)} st={stOf(es, n, f)} t={t0 + (r + ci) * 1.5} muted={n >= DOTS} />
      )))}
    </div>
  );
};
/** Full board centred, and the narrow board (columns 2, 4, 6, 8) beside a right-hand panel. */
const FULL = { x: 380, y: 200, cw: 116, ch: 76, fs: 48, cols: ALL };
const NAR = { x: 200, y: 200, cw: 116, ch: 80, fs: 48, cols: [2, 4, 6, 8] };
const FOUR_COLS = [2, 4, 6, 8];
const tallyPos = (d: number) => NAR.x + NAR.cols.indexOf(d) * NAR.cw + NAR.cw / 2;
const TY = NAR.y + 6 * NAR.ch + 14;
const Tally: React.FC<{ d: number; v: number; start: number; end?: number }> = ({ d, v, start, end }) => (
  <Chip x={tallyPos(d)} y={TY} center start={start} end={end} color={OK} size={48} pad={10}>{v}</Chip>
);
const HEADS: Record<number, number> = { 2: 0, 4: 0, 6: 0, 8: 0 };
const BASE_RULE: Ent[] = FOUR_COLS.flatMap((d) => ents(colN(d), 'hot', 0));
const SIX_OK = ents(colN(6), 'ok', 0);
const FOUR_OKS = ents(colN(4), 'ok', 0);
// ---------- the cycle wheel ----------
const Wheel: React.FC<{ cx: number; cy: number; digits: number[]; appear: number[]; R?: number; r?: number; exps?: string[]; hi?: [number, number]; end?: number }> = ({
  cx, cy, digits, appear, R = 130, r = 46, exps, hi, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = digits.length;
  const step = 360 / n;
  const a0 = n === 4 ? -90 : n === 2 ? 180 : 90;
  const rad = (d: number) => (d * Math.PI) / 180;
  const P = (th: number, rr = R) => [cx + rr * Math.cos(rad(th)), cy + rr * Math.sin(rad(th))];
  const gap = ((r + 20) / R) * (180 / Math.PI); // degrees; keeps the arrowhead clear of the station
  const sw = 6;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {digits.map((_, i) => {
          const t1 = i + 1 < n ? appear[i + 1] : appear[n - 1] + 10;
          if (f < t1) return null;
          const th0 = a0 + i * step + gap, th1 = a0 + (i + 1) * step - gap;
          const [x0, y0] = P(th0), [x1, y1] = P(th1);
          const p = ease(f, t1 - 8, 10);
          const tx = -Math.sin(rad(th1)), ty = Math.cos(rad(th1));
          const nx = -ty, ny = tx;
          const head = `${x1 + tx * 18},${y1 + ty * 18} ${x1 - tx * 6 + nx * 16},${y1 - ty * 6 + ny * 16} ${x1 - tx * 6 - nx * 16},${y1 - ty * 6 - ny * 16}`;
          return (
            <g key={i} opacity={p}>
              <path d={`M ${x0} ${y0} A ${R} ${R} 0 ${th1 - th0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={MET} strokeWidth={sw} strokeLinecap="round" />
              <polygon points={head} fill={MET} />
            </g>
          );
        })}
      </svg>
      {digits.map((d, i) => {
        const th = a0 + i * step;
        const [px, py] = P(th);
        const on = hi && hi[0] === i && f >= hi[1];
        const s = pop(f, appear[i]);
        const lab = exps?.[i];
        const [lx, ly] = n === 4 ? P(th, R + r + 44) : [px, py + r + 40];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px - r, top: py - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: on ? OK : '#fff', border: `5px solid ${on ? OK : VIO}`, color: on ? '#fff' : C.ink,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r >= 46 ? 58 : 50, fontWeight: 900, transform: `scale(${Math.min(1.1, s) * (on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - hi![1]) / 20)) : 1)})`, opacity: ease(f, appear[i], 6), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{d}</div>
            {lab && (
              <div style={{ position: 'absolute', left: lx - 90, top: ly - 30, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, appear[i] + 4, 8) }}>{lab}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};


// ---------- question card + choices ----------
const CHOICES = ['200', '250', '300', '350', '400'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      For how many integers <V>n</V> with <Tex tex={T`1 \le n \le 1000`} size={sz} /> does {mk(m1, <Tex tex={T`n^{n}`} size={sz} />)} have {mk(m2, 'units digit 6')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slot + answer drop ----------
const Slot: React.FC<{ x: number; y: number; start: number; value?: string; at?: number; d?: number }> = ({ x, y, start, value, at: dropAt = INF, d = 130 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  const dp = pop(f, dropAt);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${MET}`, opacity: p * (f >= dropAt ? 0.4 : 1) }} />
      {value && f >= dropAt && (
        <div style={{ position: 'absolute', left: x - 8, top: y - 8 - (1 - Math.min(1, dp)) * 90, width: d + 16, height: d + 16, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1.1, dp)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{value}</div>
      )}
    </>
  );
};

// ---------- intro: the row of powers ----------
const TILE_TEX = [T`1^{1}`, T`2^{2}`, T`3^{3}`, T`4^{4}`];
const Tiles: React.FC<{ cy: number; scale: number }> = ({ cy, scale }) => (
  <div style={{ position: 'absolute', left: 0, top: cy, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `translateY(-50%) scale(${scale})`, transformOrigin: '50% 50%' }}>
    {TILE_TEX.map((t) => (
      <div key={t} style={{ background: '#fff', border: '5px solid #cfd4e2', borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><Tex tex={t} size={84} /></div>
    ))}
    <span style={{ fontSize: 84, fontWeight: 900, color: C.muted }}>…</span>
    <div style={{ background: '#fff', border: '5px solid #cfd4e2', borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><Tex tex={T`1000^{1000}`} size={84} /></div>
  </div>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wd(scene, 0, 'six');
  const pulse = 1 + 0.06 * Math.sin(Math.max(0, f - six) / 4);
  return (
    <>
      <Tiles cy={450} scale={1} />
      <div style={{ position: 'absolute', left: 960, top: 640, transform: `translateX(-50%) scale(${ease(f, six, 10) * pulse})`, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 56px', fontSize: 84, fontWeight: 900, opacity: ease(f, six, 8), whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(123,97,255,0.35)' }}>ends in 6?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 12);
  const pulses = [wd(scene, 2, 'a'), wd(scene, 2, 'b'), wd(scene, 2, 'c'), wd(scene, 3, 'd'), wd(scene, 3, 'e')];
  return (
    <>
      <Tiles cy={450 - 320 * k} scale={1 - 0.4 * k} />
      <QCard x={110} y={250} w={1700} sz={56} m1={wd(scene, 1, 'power')} m2={wd(scene, 1, 'units')} />
      <ChoiceRow x={150} y={560} size={68} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const DIG = '1' + '0'.repeat(120);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const rs = wd(scene, 0, 'has');
  const re = L2 - 10;
  const BW = 64;
  const total = DIG.length;
  const shift = ease(f, rs, re - rs) * (total * BW - 1760);
  const boxS = (hot: boolean): React.CSSProperties => ({ width: BW - 6, height: 84, boxSizing: 'border-box', borderRadius: 12, background: hot ? VT : '#e8eaf1', border: `4px solid ${hot ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: hot ? VIO : C.muted, flex: 'none' });
  return (
    <>
      <QCard x={60} y={126} w={1800} sz={50} />
      <ChoiceRow x={60} y={254} size={50} />
      <Chip x={960} y={366} center start={wd(scene, 0, 'units')} color={VIO} soft size={52}>units digit = last digit</Chip>
      <Label x={960} y={480} start={wd(scene, 0, 'one')} end={L2} size={64}><Tex tex={T`1000^{1000}`} size={64} /></Label>
      {f >= rs && f < L2 && (
        <div style={{ position: 'absolute', left: 80, top: 590, width: 1760, overflow: 'hidden', opacity: ease(f, rs, 8) * (1 - ease(f, L2 - 8, 8)) }}>
          <div style={{ display: 'flex', transform: `translateX(${-shift}px)` }}>
            {DIG.split('').map((d, i) => <div key={i} style={boxS(i === total - 1)}>{d}</div>)}
          </div>
        </div>
      )}
      <Label x={960} y={700} start={wd(scene, 0, 'three')} end={L2} size={60}>over 3000 digits</Label>
      <div style={{ position: 'absolute', left: 960 - 49, top: 540, opacity: ease(f, L2 + 8, 10), transform: `scale(${pop(f, L2 + 8)})` }}>
        <div style={boxS(true)}>?</div>
      </div>
      <Chip x={960} y={690} center start={wd(scene, 1, 'count')} color={GRN} size={52}>
        <span>count the n with</span><Tex tex={T`n^{n}`} size={52} color="#fff" /><span>ending in</span>
        <span style={{ display: 'inline-block', width: 56, textAlign: 'center', opacity: ease(f, wd(scene, 1, 'six'), 8), background: '#fff', color: GRN, borderRadius: 12 }}>6</span>
      </Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={52} />
    <ChoiceRow x={60} y={430} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const W = (t: string) => <span>{t}</span>;
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const mul = wd(scene, 0, 'multiply');
  const last = wd(scene, 0, 'last', 1);
  const odd2 = wd(scene, 2, 'odd', 1);
  const oddCols: Ent[] = ODDS.flatMap((d, i) => ents(colN(d), 'dim', odd2 + i * 5));
  const zero = wd(scene, 3, 'zero');
  const heads: Record<number, number> = { 2: wd(scene, 3, 'two'), 4: wd(scene, 3, 'four'), 6: wd(scene, 3, 'six'), 8: wd(scene, 3, 'eight') };
  const hotCols: Ent[] = FOUR_COLS.flatMap((d) => ents(colN(d), 'hot', heads[d]));
  const bx = (g: boolean, s: number) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ fontSize: 64, fontWeight: 900 }}>…</span>
      <span style={{ display: 'inline-block', width: 76, height: 88, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${g ? VIO : '#cfd4e2'}`, background: g ? VT : '#fff', boxShadow: g ? `0 0 ${10 + 8 * Math.sin(Math.max(0, f - s) / 5)}px ${VIO}` : 'none' }} />
    </span>
  );
  return (
    <>
      <Board g={FULL} t0={L3 - 2} heads={heads} ents={[...oddCols, ...ents(colN(0), 'dim', zero), ...hotCols]} />
      <Label x={200} y={420} start={L3} size={56} weight={900} color={C.muted}><Tex tex={T`n \to n^{n}`} size={56} color={C.muted} /></Label>
      {f >= mul && f < L2 && (
        <div style={{ position: 'absolute', left: 960, top: 400, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, opacity: ease(f, mul, 10) * (1 - ease(f, L2 - 7, 7)) }}>
          {bx(f >= last, last)}<span>×</span>{bx(f >= last, last)}<span>→</span>{bx(f >= last, last)}
        </div>
      )}
      <EqSplit x={960} y={400} center end={L3} parts={[[T`16^{\textcolor{#7b61ff}{k}}`, wd(scene, 1, 'sixteen')], [W('ends like'), wd(scene, 1, 'ends')], [T`6^{\textcolor{#7b61ff}{k}}`, wd(scene, 1, 'six')]]} />
      <Label x={960} y={700} start={wd(scene, 2, 'odd')} end={L4} size={64} weight={900} color={MET}>odd ⇒ odd</Label>
      <Label x={960} y={700} start={zero} end={wd(scene, 3, 'that')} size={64} weight={900} color={MET}>ends in 0</Label>
      <Label x={960} y={672} start={wd(scene, 4, 'one')} size={56} weight={900} color={VIO}>1 in every 10</Label>
      <EqSplit x={960} y={742} center size={64} parts={[[T`1000 \div 10 =`, wd(scene, 4, 'every')], [T`100`, wd(scene, 4, 'hundred')]]} />
    </>
  );
};

// ---------- solution 1: counting columns ----------
const Six: SceneComponent = ({ scene }) => {
  const g: Ent[] = ents(colN(6), 'ok', [wd(scene, 1, 'six'), wd(scene, 1, 'sixteen'), wd(scene, 1, 'twenty-six'), wd(scene, 1, 'all'), wd(scene, 1, 'way'), wd(scene, 1, 'ninety-six')]);
  return (
    <>
      <Board g={NAR} heads={HEADS} ents={[...BASE_RULE, ...g]} />
      <Tally d={6} v={100} start={wd(scene, 1, 'hundred', 1)} />
      <EqSplit x={1370} y={560} center parts={[[T`6 \times 6 =`, wd(scene, 0, 'six')], [T`36`, wd(scene, 0, 'thirty-six')]]} />
      <Wheel cx={1370} cy={330} digits={[6]} appear={[wd(scene, 0, 'again')]} hi={[0, wd(scene, 0, 'again') + 6]} R={80} />
      <Label x={1370} y={460} start={wd(scene, 0, 'ends')} size={56} color={GRN}>6 → 6 → 6 …</Label>
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const g = ents(colN(4), 'ok', [wd(scene, 2, 'four'), wd(scene, 2, 'fourteen'), wd(scene, 2, 'twenty-four'), wd(scene, 2, 'and'), wd(scene, 2, 'all'), wd(scene, 2, 'rest')]);
  return (
    <>
      <Board g={NAR} heads={HEADS} ents={[...BASE_RULE, ...SIX_OK, ...ents(colN(4), 'amber', wd(scene, 1, 'every')), ...g]} />
      <Tally d={6} v={100} start={0} />
      <Chip x={tallyPos(4) - 24} y={TY} center start={wd(scene, 1, 'is')} end={wd(scene, 2, 'hundred') - 2} color={AMB} size={48} pad={10}>even!</Chip>
      <Tally d={4} v={100} start={wd(scene, 2, 'hundred')} />
      <Wheel cx={1370} cy={330} digits={[4, 6]} appear={[wd(scene, 0, 'four', 1), wd(scene, 0, 'six')]} R={150} />
      <Label x={1230} y={540} start={wd(scene, 1, 'odd')} size={52} color={C.muted}>odd</Label>
      <Label x={1510} y={540} start={wd(scene, 1, 'even')} size={52} color={C.muted}>even</Label>
      <Label x={1370} y={620} start={wd(scene, 1, 'odd')} size={60} weight={900}>odd power → 4</Label>
      <Label x={1370} y={700} start={wd(scene, 1, 'even')} size={60} weight={900} color={GRN}>even power → 6</Label>
    </>
  );
};

const Two8: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const col2 = colN(2), col8 = colN(8);
  const twoOk = ents([col2[1], col2[3], col2[5]], 'ok', [wd(scene, 2, 'twelve'), wd(scene, 2, 'thirty-two'), wd(scene, 4, 'half')]);
  const twoNo = ents([col2[0], col2[2]], 'xr', [wd(scene, 2, 'two'), wd(scene, 2, 'twenty-two')]);
  const eiOk = ents([col8[0], col8[2]], 'ok', [wd(scene, 6, 'eight'), wd(scene, 6, 'twenty-eight')]);
  const eiNo = ents([col8[1], col8[3], col8[5]], 'xr', [wd(scene, 6, 'eighteen'), wd(scene, 6, 'half'), wd(scene, 6, 'again')]);
  const w2 = [wd(scene, 0, 'two', 1), wd(scene, 0, 'four'), wd(scene, 0, 'eight'), wd(scene, 0, 'six')];
  const w8 = [wd(scene, 5, 'eight', 1), wd(scene, 5, 'four'), wd(scene, 5, 'two'), wd(scene, 5, 'six')];
  const hops = [wd(scene, 3, 'no'), wd(scene, 3, 'yes', 1), wd(scene, 3, 'no', 1)];
  return (
    <>
      <Board g={NAR} heads={HEADS} ents={[...BASE_RULE, ...SIX_OK, ...FOUR_OKS, ...twoOk, ...twoNo, ...eiOk, ...eiNo]} />
      <Tally d={6} v={100} start={0} />
      <Tally d={4} v={100} start={0} />
      <Tally d={2} v={50} start={wd(scene, 4, 'fifty')} />
      <Tally d={8} v={50} start={wd(scene, 6, 'fifty')} />
      <Wheel cx={1370} cy={330} digits={[2, 4, 8, 6]} appear={w2} exps={['1', '2', '3', '4']} hi={[3, w2[3]]} end={L5} />
      <Wheel cx={1370} cy={330} digits={[8, 4, 2, 6]} appear={w8} exps={['1', '2', '3', '4']} hi={[3, w8[3]]} />
      <Label x={1370} y={615} start={wd(scene, 0, 'every')} end={L5} size={56} weight={900} color={OK}>6 every 4th step</Label>
      <Label x={1370} y={615} start={wd(scene, 5, 'every')} size={56} weight={900} color={OK}>6 every 4th step</Label>
      <EqSplit x={700} y={740} end={L3} parts={[[T`\text{power} = n`, wd(scene, 1, 'power')], [T`\Rightarrow n \text{ is a multiple of}`, wd(scene, 1, 'must')], [T`4`, wd(scene, 1, 'four')]]} size={56} />
      <EqSplit x={700} y={740} end={L4} parts={[[T`10 = 2 \times 4 + 2`, wd(scene, 3, 'ten')]]} size={64} />
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={100} y={NAR.y + (i + 1) * NAR.ch - 34} center start={hops[i]} end={L4} color={AMB} size={48} pad={12}>+10</Chip>
      ))}
      <EqSplit x={700} y={740} end={wd(scene, 5, 'again')} parts={[[T`100 \div 2 =`, wd(scene, 4, 'half')], [T`50`, wd(scene, 4, 'fifty')]]} size={64} />
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const thr = wd(scene, 1, 'three');
  const end = lineEnd(scene, 1);
  const w = [wd(scene, 0, 'hundred'), wd(scene, 0, 'hundred', 1), wd(scene, 0, 'fifty'), wd(scene, 0, 'fifty', 1)];
  return (
    <>
      <Board g={NAR} heads={HEADS} ents={[...BASE_RULE, ...SIX_OK, ...FOUR_OKS, ...ents([colN(2)[1], colN(2)[3], colN(2)[5]], 'ok', 0), ...ents([colN(2)[0], colN(2)[2]], 'xr', 0), ...ents([colN(8)[0], colN(8)[2]], 'ok', 0), ...ents([colN(8)[1], colN(8)[3], colN(8)[5]], 'xr', 0)]} />
      <Tally d={6} v={100} start={0} end={w[0] + 14} />
      <Tally d={4} v={100} start={0} end={w[1] + 14} />
      <Tally d={2} v={50} start={0} end={w[2] + 14} />
      <Tally d={8} v={50} start={0} end={w[3] + 14} />
      <EqSplit x={700} y={266} size={72} parts={[[T`100`, w[0]], [T`{+}\;100`, w[1] - 4], [T`{+}\;50`, w[2] - 4], [T`{+}\;50 =`, w[3] - 4]]} />
      <Slot x={1600} y={235} start={w[3]} value="300" at={thr} d={150} />
      <ChoiceRow x={740} y={520} size={50} greenAt={wd(scene, 1, 'choice')} />
      {f >= thr && <Confetti x={1650} y={330} start={end + 8} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: blocks of twenty ----------
const STRIP = { x: 383, y: 250, cw: 116, ch: 90, fs: 56 };
const stripN = (n: number) => ({ c: n % 10 === 0 ? 9 : (n % 10) - 1, r: n > 10 ? 1 : 0 });
const colStrip = (d: number) => [d0(d), d0(d) + 10];
const Strip: React.FC<{ ents?: Ent[]; t0?: number; end?: number; y?: number }> = ({ ents: es = [], t0 = 0, end = INF, y = STRIP.y }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {range(20).map((k) => {
        const n = k + 1;
        const { c, r } = stripN(n);
        return <Cell key={n} x={STRIP.x + c * STRIP.cw} y={y + r * STRIP.ch} w={STRIP.cw - 6} h={STRIP.ch} fs={STRIP.fs} label={String(n)} st={stOf(es, n, f)} t={t0 + (r + c) * 1.5} />;
      })}
    </div>
  );
};
const BLOCKS = ['1–20', '21–40', '41–60', '⋯', '981–1000'];
const Sol2: SceneComponent = ({ scene }) => {
  const [L2, L3, L5, L6] = [2, 3, 5, 6].map((i) => at(scene, i));
  const one = wd(scene, 3, 'one');
  const dimNs: Ent[] = [...ODDS.flatMap((d, i) => ents(colStrip(d), 'dim', wd(scene, 3, 'odd') + i * 4)), ...ents([10, 20], 'dim', [wd(scene, 3, 'ten'), wd(scene, 3, 'twenty', 1)])];
  const gr = [...ents([4, 6, 14, 16], 'ok', [wd(scene, 4, 'four'), wd(scene, 4, 'six'), wd(scene, 4, 'fourteen'), wd(scene, 4, 'sixteen')]), ...ents([8, 12], 'ok', [wd(scene, 5, 'eight'), wd(scene, 5, 'twelve')]), ...ents([2, 18], 'xr', [wd(scene, 5, 'two'), wd(scene, 5, 'eighteen')])];
  return (
    <>
      <EqSplit x={960} y={130} center end={L3} size={72} parts={[[T`n \to n + 20`, wd(scene, 0, 'add')]]} />
      {/* L1 */}
      <Label x={960} y={290} start={wd(scene, 1, 'last')} end={L2} size={64} weight={900} color={VIO}>same last digit</Label>
      <EqSplit x={960} y={380} center end={L2} size={72} parts={[[T`20 =`, wd(scene, 1, 'twenty')], [T`5 \times 4`, wd(scene, 1, 'five')]]} />
      <Label x={960} y={480} start={wd(scene, 1, 'leftover')} end={L2} size={64} weight={900} color={VIO}>same leftover after fours</Label>
      <Chip x={960} y={590} center start={wd(scene, 1, 'stays', 1)} end={L2} color={VIO} soft size={64}><Tex tex={T`12 \to 32`} size={64} color={VIO} /></Chip>
      {/* L2: the repeating blocks */}
      <Label x={960} y={340} start={wd(scene, 2, 'repeat')} end={L3} size={60} weight={900} color={VIO}>the same endings in every block</Label>
      {BLOCKS.map((b, i) => (
        <Chip key={b} x={170 + i * 320 + 150} y={480} center start={wd(scene, 2, 'repeat') + i * 8} end={L3} color={i === 3 ? MET : VIO} soft size={52}>{b}</Chip>
      ))}
      {/* L3-L5: the strip 1..20 */}
      <Strip t0={one} ents={[...dimNs, ...gr]} />
      <Label x={960} y={480} start={wd(scene, 4, 'because')} end={L5} size={56} weight={900} color={OK}>endings 4 and 6 always work</Label>
      <Label x={960} y={480} start={wd(scene, 5, 'multiples')} end={L6} size={56} weight={900} color={VIO}>8 and 12: multiples of 4</Label>
      <Chip x={960} y={600} center start={wd(scene, 5, 'six')} end={L6} color={OK} size={64}>6 in each block</Chip>
      {/* L6 */}
      <EqSplit x={960} y={500} center size={72} parts={[[T`1000 \div 20 =`, wd(scene, 6, 'one')], [T`50 \text{ blocks}`, wd(scene, 6, 'fifty')]]} />
      <EqSplit x={960} y={605} center size={80} lastColor={OK} parts={[[T`50 \times 6 =`, wd(scene, 6, 'fifty', 1)], [T`300`, wd(scene, 6, 'three')]]} />
      <Chip x={960} y={725} center start={wd(scene, 7, 'long')} color={VIO} size={56}>long list, even blocks</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; label: string; chipAt: number; strikeAt: number }> = ({ start, end, label, chipAt, strikeAt }) => (
  <>
    <Card x={260} y={140} w={1400} h={640} start={start} end={end} />
    <Chip x={310} y={175} start={chipAt} end={end} color={RED} soft size={64}>{label}</Chip>
    <Strike x={305} y={235} w={300} start={Math.max(chipAt + 20, strikeAt)} end={end} />
  </>
);
const rc4 = () => <Tex tex={T`\textcolor{#ef4343}{4}`} size={64} />;
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3), L5 = at(scene, 5);
  // the card stays until the next choice's number is spoken, so the last digit can be read
  const L2 = wd(scene, 2, 'four'), L4 = wd(scene, 4, 'two');
  return (
    <>
      {/* A: endings 4 and 6 only */}
      <TrapCard start={0} end={L2} label="A · 200" chipAt={wd(scene, 0, 'hundred')} strikeAt={wd(scene, 0, 'six') + 20} />
      <Label x={310} y={330} center={false} start={wd(scene, 0, 'only')} end={L1} size={56} weight={800}>only the endings 4 and 6</Label>
      <EqSplit x={310} y={430} end={L1} size={72} parts={[[T`100`, wd(scene, 0, 'four')], [T`{+}\;100 = 200`, wd(scene, 0, 'six')]]} />
      <Label x={310} y={330} center={false} start={wd(scene, 1, 'some')} end={L2} size={56} weight={800}>some 2s and 8s work too</Label>
      <EqSplit x={310} y={430} end={L2} size={72} lastColor={OK} parts={[[T`12^{12}`, wd(scene, 1, 'twelve')], [T`\text{ends in}`, wd(scene, 1, 'ends')], [T`6`, wd(scene, 1, 'in')]]} />
      {/* E: every ending 2, 4, 6, 8 */}
      <TrapCard start={L2} end={L4} label="E · 400" chipAt={wd(scene, 2, 'hundred')} strikeAt={wd(scene, 2, 'eight')} />
      <Label x={310} y={330} center={false} start={wd(scene, 2, 'counted')} end={L3} size={56} weight={800}>every n ending in</Label>
      <EqSplit x={310} y={430} end={L3} size={72} parts={[[T`2,`, wd(scene, 2, 'two')], [T`4,`, wd(scene, 2, 'four', 1)], [T`6,`, wd(scene, 2, 'six')], [T`8`, wd(scene, 2, 'eight')]]} />
      <EqSplit x={310} y={560} end={L3} size={72} parts={[[T`4 \times 100 = 400`, wd(scene, 2, 'eight')]]} />
      <Label x={310} y={330} center={false} start={wd(scene, 3, 'multiple')} end={L4} size={56} weight={800}>2s and 8s need a multiple of 4</Label>
      <EqSplit x={310} y={430} end={L4} size={72} parts={[[T`22^{22}`, wd(scene, 3, 'twenty-two')], [T`\text{ends in}`, wd(scene, 3, 'ends')], [rc4(), wd(scene, 3, 'in')]]} />
      {/* B */}
      <TrapCard start={L4} end={L5} label="B · 250" chipAt={wd(scene, 4, 'fifty')} strikeAt={wd(scene, 4, 'skipped')} />
      <Label x={310} y={330} center={false} start={wd(scene, 4, 'found')} end={L5} size={56} weight={800}>the good 2s, but no 8s</Label>
      <EqSplit x={310} y={430} end={L5} size={72} parts={[[T`100 + 100`, wd(scene, 4, 'found')], [T`{+}\;50 = 250`, wd(scene, 4, 'twos')]]} />
      <Label x={310} y={560} center={false} start={wd(scene, 4, 'skipped')} end={L5} size={60} weight={900} color={RED}>eights skipped</Label>
      {/* D */}
      <TrapCard start={L5} end={INF} label="D · 350" chipAt={wd(scene, 5, 'fifty')} strikeAt={wd(scene, 5, 'not')} />
      <Label x={310} y={330} center={false} start={wd(scene, 5, 'halved')} size={56} weight={800}>the 2s halved, the 8s not</Label>
      <EqSplit x={310} y={430} size={72} parts={[[T`100 + 100`, wd(scene, 5, 'halved')], [T`{+}\;50`, wd(scene, 5, 'twos')], [T`{+}\;100 = 350`, wd(scene, 5, 'eights')]]} />
      <Label x={310} y={560} center={false} start={wd(scene, 5, 'not')} size={60} weight={900} color={RED}>eights not halved</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; at?: number[] }> = ({ x, y, w, sz, at: t }) => {
  const f = useCurrentFrame();
  const segs: [React.ReactNode, number][] = [
    ['For how many ', t?.[0] ?? 0], [<V key="n">n</V>, t?.[1] ?? 0], [' from ', t?.[2] ?? 0], ['1', t?.[3] ?? 0], [' to ', t?.[3] ?? 0], ['240', t?.[4] ?? 0], [' does ', t?.[5] ?? 0],
    [<Tex key="nn" tex={T`n^{n}`} size={sz} />, t?.[6] ?? 0], [' end in ', t?.[7] ?? 0], [<span key="f" style={{ color: VIO, fontWeight: 900 }}>THREE</span>, t?.[8] ?? 0], ['?', t?.[8] ?? 0],
  ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', ...fadeUp(f, Math.min(...(t ?? [0])), 8) }}>
      {segs.map(([c, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), whiteSpace: 'pre-wrap' }}>{c}</span>)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VarCard x={160} y={300} w={1600} sz={68}
    at={[wd(scene, 0, 'for'), wd(scene, 0, 'n'), wd(scene, 0, 'from'), wd(scene, 0, 'one'), wd(scene, 0, 'forty'), wd(scene, 0, 'does'), wd(scene, 0, 'n', 1), wd(scene, 0, 'end'), wd(scene, 0, 'three')]} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={60} y={300} w={1240} sz={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const N = (i: number) => at(scene, i);
  const evenCols = [2, 4, 6, 8, 0];
  const ev = wd(scene, 0, 'even');
  const pre: Ent[] = [
    ...evenCols.flatMap((d, i) => ents(colStrip(d), 'dim', ev + i * 5)),
    ...ents(colStrip(1), 'dim', wd(scene, 0, 'one')), ...ents(colStrip(5), 'dim', wd(scene, 0, 'five')),
    ...ents(colStrip(9), 'dim', wd(scene, 1, 'never')),
    ...ents([3], 'xr', wd(scene, 3, 'three')), ...ents([13], 'ok', wd(scene, 3, 'thirteen')),
    ...ents([7], 'ok', wd(scene, 5, 'seven')), ...ents([17], 'xr', wd(scene, 5, 'seventeen')),
  ];
  const w9 = [wd(scene, 1, 'nine', 1), wd(scene, 1, 'one')];
  const w3 = [wd(scene, 2, 'three', 1), wd(scene, 2, 'nine'), wd(scene, 2, 'seven'), wd(scene, 2, 'one')];
  const w7 = [wd(scene, 4, 'seven', 1), wd(scene, 4, 'nine'), wd(scene, 4, 'three'), wd(scene, 4, 'one')];
  const end = lineEnd(scene, 7);
  return (
    <>
      <Strip y={160} t0={0} ents={pre} />
      <Wheel cx={560} cy={600} digits={[9, 1]} appear={w9} R={120} end={N(2)} />
      <Label x={860} y={566} center={false} start={wd(scene, 1, 'never')} end={N(2)} size={56} weight={900} color={RED}>never ends in 3</Label>
      <Wheel cx={560} cy={600} digits={[3, 9, 7, 1]} appear={w3} R={120} exps={['1', '2', '3', '4']} hi={[0, wd(scene, 2, 'must')]} end={N(4)} />
      <EqSplit x={810} y={540} size={56} parts={[[T`n =`, wd(scene, 2, 'n')], [T`\text{one more than a multiple of } 4`, wd(scene, 2, 'one', 1)]]} end={N(4)} />
      <EqSplit x={810} y={660} end={N(4)} size={64} parts={[[T`13 = 12 + 1`, wd(scene, 3, 'thirteen')]]} />
      <Wheel cx={560} cy={600} digits={[7, 9, 3, 1]} appear={w7} R={120} exps={['1', '2', '3', '4']} hi={[2, wd(scene, 4, 'must')]} />
      <EqSplit x={810} y={540} size={56} parts={[[T`n =`, wd(scene, 4, 'n')], [T`\text{three more than a multiple of } 4`, wd(scene, 4, 'three', 1)]]} end={N(6)} />
      <EqSplit x={810} y={660} size={64} end={N(6)} parts={[[T`7 = 4 + 3`, wd(scene, 5, 'seven')]]} />
      <Label x={1380} y={400} start={wd(scene, 5, 'two')} end={N(6)} size={56} weight={900} color={OK}>2 in each block</Label>
      <EqSplit x={810} y={460} size={72} parts={[[T`240 \div 20 =`, wd(scene, 6, 'two')], [T`12 \text{ blocks}`, wd(scene, 6, 'twelve')]]} />
      <EqSplit x={810} y={600} size={80} end={N(7)} parts={[[T`12 \times 2 =`, wd(scene, 6, 'twelve', 1)], [T`?`, wd(scene, 6, 'gives')]]} />
      <EqSplit x={810} y={600} size={80} lastColor={OK} parts={[[T`12 \times 2 =`, N(7) - 8], [T`24`, wd(scene, 7, 'twenty-four')]]} />
      <Confetti x={1300} y={700} start={end + 8} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ws = [wd(scene, 0, 'big'), wd(scene, 0, 'idea') + 6, wd(scene, 0, 'short'), wd(scene, 0, 'loop')];
  const defs: { d: number[]; cx: number; t: number; name: string }[] = [
    { d: [2, 4, 8, 6], cx: 270, t: ws[0], name: '2' }, { d: [4, 6], cx: 700, t: ws[1], name: '4' }, { d: [6], cx: 1130, t: ws[2], name: '6' }, { d: [8, 4, 2, 6], cx: 1570, t: ws[3], name: '8' },
  ];
  const find = wd(scene, 1, 'find'), one = wd(scene, 1, 'count');
  return (
    <>
      {defs.map((w) => (
        <div key={w.name}>
          <Label x={w.cx} y={140} start={w.t} end={L2} size={56} weight={900} color={VIO}>ends in {w.name}</Label>
          <Wheel cx={w.cx} cy={w.d.length === 1 ? 350 : 420} digits={w.d} appear={w.d.map((_, i) => w.t + i * 6)} R={w.d.length === 1 ? 80 : 130} r={42} end={L2} hi={[w.d.length - 1, w.t + 30]} />
        </div>
      ))}
      <Label x={960} y={640} start={wd(scene, 0, 'ride', 0)} end={L2} size={64} weight={900}>ride the loop</Label>
      {range(8).map((i) => (
        <Chip key={i} x={110 + i * 210 + 100} y={400} center start={find + i * 5} end={i === 0 ? one + 6 : L3} color={MET} soft size={56}>20</Chip>
      ))}
      <Chip x={110 + 100} y={400} center start={one} end={L3} color={VIO} size={56}>20</Chip>
      <Label x={960} y={560} start={one} end={L3} size={60} weight={900} color={VIO}>one block is enough</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Rule,
  'sol1-six': Six,
  'sol1-four': Four,
  'sol1-two-eight': Two8,
  'sol1-add': Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three giant powers, each with a "?" last-digit box. No answer, no choices.
const TILES = ['12^{12}', '347^{347}', '998^{998}'];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Too Big', 'to', <span key="c" style={{ color: RED }}>Write?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 580, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      {TILES.map((t) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: '#fff', border: '5px solid #cfd4e2', borderRadius: 22, padding: '12px 24px', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <Tex tex={t} size={72} />
          <span style={{ width: 76, height: 92, boxSizing: 'border-box', borderRadius: 14, background: VT, border: `5px solid ${VIO}`, color: VIO, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
