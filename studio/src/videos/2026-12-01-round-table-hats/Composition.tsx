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

export const SLUG = '2026-12-01-round-table-hats';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const TEAL = '#14a3a8';
const HR = '#f2555a';
const HB = '#4a7cf6';
const HG = '#2fb36b';
const HY = '#f5b82e';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the spoken word `word` (nth occurrence) in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, from = 0) => {
  const ws = WS(s, i);
  let k = 0;
  while (k < ws.length && s.lines[i].from + ws[k][1] < from) k++;
  return words.split(' ').map((w) => {
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k++][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the round table ----------
type SeatSpec = {
  hat?: string; hatAt?: number; hatEnd?: number;
  q?: boolean;
  num?: string | number; numAt?: number;
  ring?: string; ringAt?: number;
  opts?: string[]; optsAt?: number; optsEnd?: number;
  pos?: [number, number]; op?: number;
  tag?: string; tagColor?: string; tagAt?: number;
};
type LinkSpec = { a: number; b: number; at?: number; end?: number; color?: string; w?: number; dash?: boolean; pulse?: number[]; op?: number };

const ringPos = (i: number, n: number, c: [number, number], sr: number): [number, number] => {
  const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
  return [c[0] + sr * Math.cos(a), c[1] + sr * Math.sin(a)];
};
const lerp2 = (p: [number, number], q: [number, number], t: number): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

const Cone: React.FC<{ x: number; y: number; r: number; color?: string; dashed?: boolean; k?: number }> = ({ x, y, r, color, dashed = false, k = 1 }) => {
  // base sits on top of the face circle
  const bw = r * 0.78, h = r * 1.05;
  const by = y - r * 0.82;
  return (
    <g transform={`translate(${x} ${by}) scale(${k})`}>
      <polygon points={`${-bw},0 ${bw},0 0,${-h}`} fill={dashed ? 'none' : color} stroke={dashed ? VIO : 'rgba(0,0,0,0.22)'} strokeWidth={dashed ? 5 : 3} strokeDasharray={dashed ? '9 8' : undefined} strokeLinejoin="round" />
      {!dashed && <circle cx={0} cy={-h} r={r * 0.2} fill="#fff" stroke="rgba(0,0,0,0.15)" strokeWidth={2} />}
      {!dashed && <rect x={-bw} y={-r * 0.14} width={bw * 2} height={r * 0.14} fill="rgba(255,255,255,0.45)" />}
    </g>
  );
};

const Table: React.FC<{
  c: [number, number]; tr: number; sr: number; r: number; n?: number; seats: SeatSpec[]; links?: LinkSpec[];
  disc?: boolean; discOp?: number; outward?: [number, number]; vb?: [number, number, number, number]; numSize?: number;
}> = ({ c, tr, sr, r, n = 6, seats, links = [], disc = true, discOp = 1, outward, vb = [0, 0, 1920, 1080], numSize = 48 }) => {
  const f = useCurrentFrame();
  const P = seats.map((s, i) => s.pos ?? ringPos(i, n, c, sr));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox={vb.join(' ')}>
      {disc && discOp > 0 && (
        <g opacity={discOp}>
          <circle cx={c[0]} cy={c[1]} r={tr} fill="#ecdcc0" stroke="#cdb48c" strokeWidth={8} />
          <circle cx={c[0]} cy={c[1]} r={tr * 0.62} fill="#f6ecd8" stroke="#dcc9a4" strokeWidth={4} strokeDasharray="3 14" strokeLinecap="round" />
        </g>
      )}
      {links.map((l, k) => {
        const at0 = l.at ?? -30;
        if (f < at0 || f >= (l.end ?? INF)) return null;
        const A = P[l.a], B = P[l.b];
        const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
        const ux = (B[0] - A[0]) / d, uy = (B[1] - A[1]) / d;
        const rr = r + 4;
        const pu = Math.max(0, ...(l.pulse ?? []).map((p0) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p0) / 30)))));
        const op = (l.op ?? 1) * ease(f, at0, 8) * (1 - ease(f, (l.end ?? INF) - 8, 8));
        return (
          <line key={k} x1={A[0] + ux * rr} y1={A[1] + uy * rr} x2={B[0] - ux * rr} y2={B[1] - uy * rr}
            stroke={pu > 0.05 ? '#f59f0a' : l.color ?? '#c9b894'} strokeWidth={(l.w ?? 14) + 12 * pu} strokeLinecap="round" strokeDasharray={l.dash ? '2 22' : undefined} opacity={op} />
        );
      })}
      {seats.map((s, i) => {
        const [x, y] = P[i];
        const op = s.op ?? 1;
        if (op <= 0) return null;
        const hatOn = s.hat && f >= (s.hatAt ?? -30) && f < (s.hatEnd ?? INF);
        const hk = s.hat ? pop(f, s.hatAt ?? -30) : 1;
        const out: [number, number] = outward ?? (() => {
          const dx = x - c[0], dy = y - c[1], d = Math.hypot(dx, dy) || 1;
          return [dx / d, dy / d];
        })();
        const tg: [number, number] = [-out[1], out[0]];
        const showNum = s.num !== undefined && f >= (s.numAt ?? -30);
        const ringOn = s.ring && f >= (s.ringAt ?? 0);
        const optOn = s.opts && f >= (s.optsAt ?? 0) && f < (s.optsEnd ?? INF);
        return (
          <g key={i} opacity={op}>
            {ringOn && <circle cx={x} cy={y} r={r + 11} fill="none" stroke={s.ring} strokeWidth={9} opacity={ease(f, s.ringAt ?? 0, 8)} />}
            <circle cx={x} cy={y} r={r} fill={s.q ? '#fff' : '#fff4e1'} stroke={s.q ? VIO : '#9aa3b5'} strokeWidth={5} strokeDasharray={s.q ? '10 8' : undefined} />
            {s.q && <text x={x} y={y + numSize * 0.36} textAnchor="middle" fontSize={numSize} fontWeight={900} fill={VIO}>?</text>}
            {showNum && !s.q && (
              <text x={x} y={y + numSize * 0.36} textAnchor="middle" fontSize={numSize} fontWeight={900} fill={C.ink} opacity={ease(f, s.numAt ?? -30, 6)}>{s.num}</text>
            )}
            {hatOn && s.hat && <Cone x={x} y={y} r={r} color={s.hat} k={hk} />}
            {s.q && <Cone x={x} y={y} r={r} dashed />}
            {optOn && s.opts && s.opts.map((oc, k) => {
              const m = s.opts!.length;
              const off = (k - (m - 1) / 2) * 52;
              const ox = x + out[0] * (r + 40) + tg[0] * off;
              const oy = y + out[1] * (r + 40) + tg[1] * off;
              return <circle key={k} cx={ox} cy={oy} r={22} fill={oc} stroke="rgba(0,0,0,0.2)" strokeWidth={3} opacity={ease(f, (s.optsAt ?? 0) + k * 4, 8)} />;
            })}
            {s.tag && f >= (s.tagAt ?? 0) && (
              <text x={x} y={y + r + 60} textAnchor="middle" fontSize={48} fontWeight={900} fill={s.tagColor ?? C.ink} opacity={ease(f, s.tagAt ?? 0, 8)}>{s.tag}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const BIG = { c: [560, 495] as [number, number], tr: 170, sr: 280, r: 58 };
const SM = { c: [420, 470] as [number, number], tr: 120, sr: 210, r: 48 };
const nums = (n = 6, at = 0): SeatSpec[] => Array.from({ length: n }, (_, i) => ({ num: i + 1, numAt: at }));
const mkSeats = (n: number, f?: (i: number) => SeatSpec): SeatSpec[] => Array.from({ length: n }, (_, i) => ({ num: i + 1, numAt: 0, ...(f ? f(i) : {}) }));
const ring6 = (extra: Partial<LinkSpec> = {}): LinkSpec[] => Array.from({ length: 6 }, (_, i) => ({ a: i, b: (i + 1) % 6, ...extra }));
void nums;

/** A mini hat glyph (decoration). */
const MiniHats: React.FC<{ x: number; y: number; colors: string[]; start: number; end?: number }> = ({ x, y, colors, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: ease(f, start, 8) }} viewBox="0 0 1920 1080">
      {colors.map((col, i) => (
        <g key={i} transform={`translate(${x + i * 66} ${y})`}>
          <circle r={26} fill="#fff4e1" stroke="#9aa3b5" strokeWidth={4} />
          <Cone x={0} y={0} r={26} color={col} />
        </g>
      ))}
    </svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Six seats around a round table are numbered 1 to 6.')} Each person wears a {mk(m2, 'red, blue or green')} hat, and {mk(m3, 'no two people in neighboring seats wear the same color')}. How many ways can the hats be chosen?
    </div>
  );
};
const CHOICES = ['48', '64', '66', '96', '729'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${(1 + 0.12 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14, fontWeight: 900 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const HatLegend: React.FC<{ x: number; y: number; starts: number[]; cols?: string[] }> = ({ x, y, starts, cols = [HR, HB, HG] }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
      {cols.map((col, i) => f >= starts[i] && (
        <g key={i} transform={`translate(${x + i * 170} ${y})`} opacity={ease(f, starts[i], 6)}>
          <circle r={50} fill="#fff4e1" stroke="#9aa3b5" strokeWidth={5} />
          <Cone x={0} y={0} r={50} color={col} k={pop(f, starts[i])} />
        </g>
      ))}
    </svg>
  );
};

// ---------- intro ----------
const SAMPLE = [HR, HB, HG, HR, HB, HG];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wd(scene, 0, 'how');
  return (
    <>
      <Table {...BIG} seats={SAMPLE.map((h, i) => ({ hat: h, hatAt: i * 3 }))} links={ring6({ color: '#f7d78b', w: 18 })} />
      <Label x={1380} y={330} start={wd(scene, 0, "odile's")} size={72} weight={900}>Odile's table</Label>
      <div style={{ position: 'absolute', left: 1380, top: 470, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, g, 12)})`, opacity: ease(f, g, 10), background: VIO, color: '#fff', borderRadius: 999, padding: '10px 48px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.18)' }}>How many ways?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const nm = wd(scene, 1, 'one');
  const nb = wd(scene, 2, 'neighbors');
  const pulses = [wd(scene, 3, 'forty-eight'), wd(scene, 3, 'sixty-four'), wd(scene, 3, 'sixty-six'), wd(scene, 3, 'ninety-six'), wd(scene, 3, 'seven')];
  return (
    <>
      <Table {...BIG} seats={mkSeats(6, (i) => ({ numAt: nm + Math.round(i * 4.5) }))} links={ring6({ at: nb })} />
      <QCard x={900} y={140} w={960} sz={48} m1={wd(scene, 1, 'six')} m2={wd(scene, 2, 'red')} m3={wd(scene, 2, 'no')} />
      <ChoiceRow x={900} y={585} size={54} start={22} pulses={pulses} />
      <HatLegend x={1000} y={800} starts={[wd(scene, 2, 'red'), wd(scene, 2, 'blue'), wd(scene, 2, 'green')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const six = wd(scene, 1, 'six');
  const nb = wd(scene, 1, 'one');
  return (
    <>
      <Table {...BIG} seats={mkSeats(6, (i) => (i === 0 ? { hat: HR, hatAt: wd(scene, 0, 'touch') } : i === 1 ? { hat: HB, hatAt: wd(scene, 0, 'touch') + 6 } : {}))}
        links={ring6().map((l) => (l.a === 5 ? { ...l, pulse: [six, six + 40, nb + 20] } : l))} />
      <Label x={1400} y={150} start={0} size={64} weight={900}>What we know</Label>
      <Chip x={960} y={280} start={wd(scene, 0, 'three')} color={GRN} soft size={52}>each seat: 1 of 3 colors</Chip>
      <HatLegend x={1060} y={500} starts={[wd(scene, 0, 'three'), wd(scene, 0, 'three') + 6, wd(scene, 0, 'three') + 12]} />
      <Chip x={960} y={610} start={wd(scene, 0, 'touch')} color={VIO} soft size={52}>touching seats must differ</Chip>
      <Label x={681} y={228} start={wd(scene, 0, 'differ')} size={72} weight={900} color={RED}>≠</Label>
      <Chip x={960} y={730} start={six} color={RED} size={52}>seat 6 touches seat 1 too!</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Table c={[270, 570]} tr={100} sr={150} r={44} numSize={48} seats={mkSeats(6)} links={ring6()} />
    <QCard x={500} y={130} w={860} sz={48} />
    <ChoiceRow x={500} y={640} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const OD = [0, 2, 4];
const EV = [1, 3, 5];
const SplitScene: SceneComponent = ({ scene }) => {
  const o = sq(scene, 0, 'one three five');
  const e = sq(scene, 1, 'two four six');
  const two = wd(scene, 1, 'two'), four = wd(scene, 1, 'four'), six = wd(scene, 1, 'six');
  const L2 = at(scene, 1);
  return (
    <>
      <Table {...SM} seats={mkSeats(6, (i) => (OD.includes(i)
        ? { ring: VIO, ringAt: o[OD.indexOf(i)] }
        : { ring: TEAL, ringAt: e[EV.indexOf(i)] }))}
        links={[
          { a: 0, b: 2, dash: true, at: wd(scene, 0, 'never'), color: VIO, w: 10, end: L2 },
          { a: 2, b: 4, dash: true, at: wd(scene, 0, 'never'), color: VIO, w: 10, end: L2 },
          { a: 4, b: 0, dash: true, at: wd(scene, 0, 'never'), color: VIO, w: 10, end: L2 },
          { a: 0, b: 1, at: two, color: TEAL, w: 18 }, { a: 1, b: 2, at: two, color: TEAL, w: 18 },
          { a: 2, b: 3, at: four, color: TEAL, w: 18 }, { a: 3, b: 4, at: four, color: TEAL, w: 18 },
          { a: 4, b: 5, at: six, color: TEAL, w: 18 }, { a: 5, b: 0, at: six, color: TEAL, w: 18 },
        ]} />
      <Chip x={900} y={280} start={wd(scene, 0, 'first')} color={VIO} soft size={56}>odd seats 1, 3, 5</Chip>
      <Chip x={900} y={400} start={wd(scene, 0, 'never')} color={VIO} soft size={52}>no two of them touch</Chip>
      <Chip x={900} y={560} start={wd(scene, 1, 'then')} color={TEAL} soft size={56}>even seats 2, 4, 6</Chip>
    </>
  );
};

const evenDots = (cols: string[], at: number, end?: number): SeatSpec => ({ opts: cols, optsAt: at, optsEnd: end });

const SameScene: SceneComponent = ({ scene }) => {
  const hs = wd(scene, 0, 'wear');
  const oc = wd(scene, 1, 'two', 1);
  const t = sq(scene, 2, 'three two two two twenty-four');
  return (
    <>
      <Table {...SM} seats={mkSeats(6, (i) => (OD.includes(i) ? { hat: HR, hatAt: hs + OD.indexOf(i) * 6 } : evenDots([HB, HG], oc)))} links={ring6()} />
      <Label x={900} y={220} start={wd(scene, 0, 'case')} center={false} size={60} weight={900}>Case 1: all the same</Label>
      <Chip x={900} y={330} start={wd(scene, 0, 'three', 1)} color={OK} size={56}>3 ways</Chip>
      <MiniHats x={1230} y={365} colors={[HR, HR, HR]} start={wd(scene, 0, 'three', 1)} />
      <MiniHats x={1470} y={365} colors={[HB, HB, HB]} start={wd(scene, 0, 'three', 1) + 6} />
      <MiniHats x={1710} y={365} colors={[HG, HG, HG]} start={wd(scene, 0, 'three', 1) + 12} />
      <Label x={900} y={450} start={wd(scene, 1, 'each')} center={false} size={52} color={C.muted}>each even seat: 2 colors</Label>
      <EqSplit x={900} y={620} size={64} parts={[[T`3`, t[0]], [T`\times 2`, t[1]], [T`\times 2`, t[2]], [T`\times 2`, t[3]], [T`= 24`, t[4]]]} lastColor={OK} />
    </>
  );
};

const TwoScene: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const r1 = wd(scene, 1, 'repeated'), t3 = wd(scene, 1, 'three'), ot = wd(scene, 1, 'other'), tw = wd(scene, 1, 'two');
  const wh = wd(scene, 1, 'which'), t32 = wd(scene, 1, 'three', 1), th = wd(scene, 1, "that's");
  const d2 = wd(scene, 2, 'two'), d1 = wd(scene, 2, 'just');
  const hs = wd(scene, 0, 'odd');
  return (
    <>
      <Table {...SM} links={ring6()} seats={mkSeats(6, (i) => {
        if (i === 0) return { hat: HR, hatAt: hs };
        if (i === 2) return { hat: HR, hatAt: hs + 6 };
        if (i === 4) return { hat: HB, hatAt: hs + 12 };
        if (i === 1) return evenDots([HB, HG], d2);
        return evenDots([HG], d1);
      })} />
      <Label x={900} y={160} start={wd(scene, 0, 'case')} center={false} size={60} weight={900}>Case 2: exactly 2 colors</Label>
      <Win from={r1 - 4} to={L3}>
        <EqSplit x={900} y={260} size={64} parts={[[W('repeated color:'), r1], [T`3`, t3]]} />
        <EqSplit x={900} y={350} size={64} parts={[[W('other color:'), ot], [T`2`, tw]]} />
        <EqSplit x={900} y={440} size={64} parts={[[W('which odd seat:'), wh], [T`3`, t32]]} />
      </Win>
      <EqSplit x={900} y={540} size={64} parts={[[T`3 \times 2 \times 3 =`, th], [T`18`, wd(scene, 1, 'eighteen')]]} />
      <Label x={900} y={250} start={d2} end={L4} center={false} size={52} color={TEAL}>matching hats: 2 choices</Label>
      <Label x={900} y={340} start={d1} end={L4} center={false} size={52} color={TEAL}>different hats: 1 choice</Label>
      <EqSplit x={900} y={660} size={64} parts={[[T`18 \times 2 =`, wd(scene, 3, 'times')], [T`36`, wd(scene, 3, 'thirty-six')]]} lastColor={OK} />
    </>
  );
};

const ThreeScene: SceneComponent = ({ scene }) => {
  const hs = wd(scene, 0, 'differ');
  const f1 = wd(scene, 1, 'one');
  const t = sq(scene, 0, 'three two one six', wd(scene, 0, "that's"));
  return (
    <>
      <Table {...SM} links={ring6()} seats={mkSeats(6, (i) => {
        if (i === 0) return { hat: HR, hatAt: hs };
        if (i === 2) return { hat: HB, hatAt: hs + 6 };
        if (i === 4) return { hat: HG, hatAt: hs + 12 };
        return { hat: [HG, HR, HB][EV.indexOf(i)], hatAt: f1 + EV.indexOf(i) * 8 };
      })} />
      <Label x={900} y={180} start={wd(scene, 0, 'case')} center={false} size={60} weight={900}>Case 3: all different</Label>
      <EqSplit x={900} y={340} size={64} parts={[[T`3`, t[0]], [T`\times 2`, t[1]], [T`\times 1`, t[2]], [T`= 6`, t[3]]]} lastColor={OK} />
      <Chip x={900} y={500} start={f1} color={TEAL} soft size={52}>1 choice each → still 6</Chip>
    </>
  );
};

const TotalScene: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'twenty-four plus thirty-six plus six');
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const s66 = wd(scene, 1, 'sixty-six');
  const f = useCurrentFrame();
  const fo = s66 + 10;
  return (
    <>
      <Eq x={420} y={190} start={t[0]} end={fo} tex={T`24`} size={72} />
      <Eq x={420} y={290} start={t[2]} end={fo} tex={T`+\ 36`} size={72} />
      <Eq x={420} y={390} start={t[4]} end={fo} tex={T`+\ \ 6`} size={72} />
      <div style={{ position: 'absolute', left: 400, top: 485, width: 210, height: 6, background: C.ink, borderRadius: 3, opacity: 0.6 * (1 - ease(f, fo - 7, 7)) }} />
      <Eq x={420} y={510} start={t[4] + 6} end={L2} tex={T`=\ ?`} size={72} />
      <Eq x={900} y={200} start={L2} tex={T`24 + 36 + 6 = 66`} size={84} />
      <Confetti x={1500} y={540} start={s66} seed={3} />
      <Badge x={1500} y={540} value="66" start={s66} />
      <ChoiceRow x={560} y={740} size={56} start={L2 - 20} greenAt={wd(scene, 1, 'c')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const rowPos = (k: number): [number, number] => [560 + 150 * k, 300];
const RowScene: SceneComponent = ({ scene }) => {
  const st = wd(scene, 0, 'straighten');
  const nl = wd(scene, 0, 'longer');
  const k = ease(useCurrentFrame(), st, 36);
  const c1 = sq(scene, 1, 'three each', wd(scene, 1, 'has'))[0];
  const two = wd(scene, 1, 'two');
  const eq = sq(scene, 1, 'three times ninety-six', wd(scene, 1, 'two') + 4);
  const seats: SeatSpec[] = mkSeats(6, (i) => ({
    pos: lerp2(ringPos(i, 6, SM.c, SM.sr), rowPos(i), k),
    tag: i === 0 ? undefined : undefined,
  }));
  const counts = ['3', '2', '2', '2', '2', '2'];
  void c1;
  return (
    <>
      <Table c={SM.c} tr={SM.tr} sr={SM.sr} r={k > 0 ? 52 : 48} seats={seats} discOp={1 - k}
        links={[
          ...Array.from({ length: 5 }, (_, i) => ({ a: i, b: i + 1 })),
          { a: 5, b: 0, end: nl + 10, color: '#c9b894' },
        ]} outward={[0, 1]} />
      <Label x={935} y={170} start={nl + 4} size={52} color={C.muted}>seat 6 not touching seat 1</Label>
      {counts.map((cn, i) => {
        const s = i === 0 ? wd(scene, 1, 'three') : two + (i - 1) * 7;
        return <Label key={i} x={rowPos(i)[0]} y={400} start={s} size={64} weight={900} color={i === 0 ? VIO : GRN}>{cn}</Label>;
      })}
      <EqSplit x={560} y={560} size={64} parts={[[T`3 \times 2^{5}`, eq[0]], [T`= 96`, eq[2]]]} />
      <Chip x={1330} y={560} start={eq[2] + 6} color={VIO} soft size={52}>rows</Chip>
    </>
  );
};

const P5 = (k: number): [number, number] => ringPos(k, 5, [420, 470], 200);
const GlueScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const g0 = wd(scene, 1, 'glue');
  const g1 = wd(scene, 1, 'leaves');
  const m = ease(f, g0, 30); // seat 6 travels to seat 1
  const cur = ease(f, g1, 36); // row curls into a pentagon
  const cols = [HR, HB, HG, HB, HG, HR];
  const hat = (i: number) => ({ hat: cols[i], hatAt: 0 });
  const pos = (i: number): [number, number] => {
    if (i < 5) return lerp2(rowPos(i), P5(i), cur);
    // seat 6 arcs below the row to seat 1's place, then rides with seat 1
    const base = lerp2(rowPos(5), rowPos(0), m);
    const hump: [number, number] = [base[0], base[1] + 140 * Math.sin(Math.PI * m)];
    return lerp2(hump, P5(0), cur);
  };
  const seats: SeatSpec[] = mkSeats(6, (i) => ({
    ...hat(i),
    pos: pos(i),
    op: i === 5 ? 1 - ease(f, g0 + 26, 8) : 1,
    ring: (i === 0 || i === 5) ? RED : undefined,
    ringAt: wd(scene, 0, 'matches'),
    ...(i === 0 ? {} : {}),
  }));
  const linkEnd = g0 + 4;
  const wmove = pos(0);
  return (
    <>
      <Win from={0} to={INF}>
        <Table c={[420, 470]} tr={110} sr={200} r={52} outward={[0, 1]} seats={seats} discOp={ease(f, g1 + 22, 14)}
          links={[
            { a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 },
            { a: 4, b: 5, end: linkEnd },
            { a: 4, b: 0, at: g1 + 30 },
          ]} />
      </Win>
      <Chip x={1010} y={500} start={wd(scene, 0, 'not')} end={L2} color={RED} size={52}>not allowed at the table</Chip>
      <Label x={420} y={745} start={g1} size={48} color={TEAL}>seat 5 ≠ seat 6, seat 2 ≠ seat 1</Label>
      <Label x={wmove[0] - 150} y={wmove[1] - 40} start={g0 + 28} size={56} weight={900} color={VIO}>1 = 6</Label>
      <EqSplit x={900} y={250} size={64} parts={[[T`\mathrm{table}(6)`, wd(scene, 2, 'six')], [T`= \mathrm{row}(6)`, wd(scene, 2, 'equals')]]} />
      <Eq x={1190} y={360} start={wd(scene, 2, 'minus')} tex={T`-\ \mathrm{table}(5)`} size={64} />
    </>
  );
};

const ChainScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const t0 = sq(scene, 0, 'three times two times one six', wd(scene, 0, 'so'));
  const p1 = sq(scene, 1, 'four twenty-four six eighteen');
  const r4 = sq(scene, 1, 'three twenty-four');
  const r5 = sq(scene, 2, 'three forty-eight');
  const p2 = sq(scene, 2, 'five forty-eight eighteen thirty');
  const p3 = sq(scene, 3, 'six ninety-six thirty');
  const a66 = wd(scene, 4, 'sixty-six');
  const n = f < L[1] ? 3 : f < L[2] ? 4 : f < L[3] ? 5 : 6;
  const colsFor: Record<number, string[]> = { 3: [HR, HB, HG], 4: [HR, HB, HR, HG], 5: [HR, HB, HR, HB, HG], 6: [HR, HB, HG, HR, HB, HG] };
  const lab = (k: number, s: number, y: number) => (
    <Label x={760} y={y} start={s} center={false} size={56} weight={900} color={VIO}>{`table(${k})`}</Label>
  );
  return (
    <>
      <Table c={[320, 520]} tr={96} sr={140} r={44} n={n} links={Array.from({ length: n }, (_, i) => ({ a: i, b: (i + 1) % n }))}
        seats={Array.from({ length: n }, (_, i) => ({ hat: colsFor[n][i], hatAt: n === 3 ? L[0] + i * 6 : n === 4 ? L[1] + i * 6 : n === 5 ? L[2] + i * 6 : L[3] + i * 6 }))} />
      {lab(3, L[0] + 4, 160)}
      <EqSplit x={1060} y={150} size={60} parts={[[T`3 \times 2 \times 1`, t0[0]], [T`= 6`, t0[4]]]} />
      {lab(4, L[1] + 4, 265)}
      <EqSplit x={1060} y={255} size={60} parts={[[T`\mathrm{row}(4) = 3 \times 2^{3}`, r4[0]], [T`= 24`, r4[1]]]} />
      <EqSplit x={1060} y={340} size={60} parts={[[T`24 - 6 =`, p1[2] - 4], [T`18`, p1[3]]]} />
      {lab(5, L[2] + 4, 455)}
      <EqSplit x={1060} y={445} size={60} parts={[[T`\mathrm{row}(5) = 3 \times 2^{4}`, r5[0]], [T`= 48`, r5[1]]]} />
      <EqSplit x={1060} y={530} size={60} parts={[[T`48 - 18 =`, p2[2] - 4], [T`30`, p2[3]]]} />
      {lab(6, L[3] + 4, 645)}
      <EqSplit x={1060} y={635} size={60} end={a66} parts={[[T`96 - 30 =`, p3[1]], [T`?`, p3[2] + 6]]} />
      <EqSplit x={1060} y={635} size={60} parts={[[T`96 - 30 =`, a66], [T`66`, a66]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

const WhenScene: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={330} center start={wd(scene, 0, 'when')} color={GRN} size={64}>When to use it</Chip>
    <Chip x={960} y={470} center start={wd(scene, 0, 'big')} color={VIO} soft size={60}>big tables</Chip>
    <Chip x={960} y={600} center start={wd(scene, 0, 'odd')} color={VIO} soft size={60}>an odd number of seats</Chip>
  </>
);

// ---------- traps ----------
const MiniStrip: React.FC<{ x: number; y: number; start: number; label?: string; labelStart?: number; first?: string; broken?: boolean }> = ({ x, y, start, label, labelStart = start, first, broken }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: ease(f, start, 8) }} viewBox="0 0 1920 1080">
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          {i < 5 && <line x1={x + i * 92 + 36} y1={y} x2={x + (i + 1) * 92 - 36} y2={y} stroke="#c9b894" strokeWidth={10} strokeLinecap="round" />}
          <circle cx={x + i * 92} cy={y} r={34} fill="#fff4e1" stroke={i === 0 && first ? first : '#9aa3b5'} strokeWidth={i === 0 && first ? 7 : 5} />
          {label && f >= labelStart && <text x={x + i * 92} y={y + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={i === 0 && first ? first : C.ink}>{label}</text>}
        </g>
      ))}
      {broken && <path d={`M ${x} ${y - 44} Q ${x + 230} ${y - 110} ${x + 460} ${y - 44}`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />}
    </svg>
  );
};

const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const L5 = L[4];
  const CW = 900, CH = 330;
  const pos = [[40, 130], [980, 130], [40, 490], [980, 490]];
  const dimOf = (k: number) => (f >= L[k + 1] ? 0.45 : 1);
  const hd = (k: number, txt: string) => (
    <Label x={pos[k][0] + 32} y={pos[k][1] + 14} start={L[k] + 2} end={L5} center={false} size={56} weight={900} color={RED}>{txt}</Label>
  );
  const dm = (k: number, el: React.ReactNode) => (<div style={{ position: 'absolute', inset: 0, opacity: dimOf(k) }}>{el}</div>);
  // card contents
  const dRow = wd(scene, 0, 'row');
  const eT = sq(scene, 1, 'three sixth');
  const bTwo = wd(scene, 2, 'two');
  const aLast = wd(scene, 3, 'last');
  const aOne = wd(scene, 3, 'one');
  return (
    <>
      <Win from={0} to={L5}>
        {[0, 1, 2, 3].map((k) => <Card key={k} x={pos[k][0]} y={pos[k][1]} w={CW} h={CH} start={L[k]} end={L5} dim={dimOf(k)} />)}
        {dm(0, <>
          {hd(0, 'D  96')}
          <MiniStrip x={pos[0][0] + 80} y={pos[0][1] + 130} start={dRow} broken />
          <EqSplit x={pos[0][0] + 32} y={pos[0][1] + 185} size={60} end={L5} parts={[[T`3 \times 2^{5} = 96`, dRow]]} />
          <Label x={pos[0][0] + 32} y={pos[0][1] + 262} start={wd(scene, 0, 'seat', 1)} end={L5} center={false} size={48} weight={800} color={RED}>seat 6 could match seat 1</Label>
        </>)}
        {dm(1, <>
          {hd(1, 'E  729')}
          <EqSplit x={pos[1][0] + 32} y={pos[1][1] + 130} size={64} end={L5} parts={[[T`3^{6}`, eT[0]], [T`= 729`, eT[1] + 4]]} />
          <Label x={pos[1][0] + 32} y={pos[1][1] + 250} start={wd(scene, 1, 'ignores')} end={L5} center={false} size={52} weight={800} color={RED}>no neighbor rule</Label>
        </>)}
        {dm(2, <>
          {hd(2, 'B  64')}
          <MiniStrip x={pos[2][0] + 80} y={pos[2][1] + 130} start={wd(scene, 2, 'every')} label="2" labelStart={bTwo} first={RED} />
          <EqSplit x={pos[2][0] + 32} y={pos[2][1] + 175} size={60} end={L5} parts={[[T`2^{6} = 64`, bTwo + 4]]} />
          <Label x={pos[2][0] + 32} y={pos[2][1] + 262} start={wd(scene, 2, 'one')} end={L5} center={false} size={48} weight={800} color={RED}>seat 1 really has 3</Label>
        </>)}
        {dm(3, <>
          {hd(3, 'A  48')}
          <EqSplit x={pos[3][0] + 32} y={pos[3][1] + 130} size={56} end={L5} parts={[[T`3 \times 2 \times 2 \times 2 \times 2`, aLast], [T`\textcolor{#ef4343}{\times 1}`, aOne], [T`= 48`, aOne + 6]]} />
          <Label x={pos[3][0] + 32} y={pos[3][1] + 250} start={aOne} end={L5} center={false} size={52} weight={800} color={RED}>seat 6: always 1?</Label>
        </>)}
      </Win>
      {/* L5: seats 1 and 5 match, so seat 6 has two options */}
      <Win from={L5} to={INF}>
        <Table {...SM} links={ring6()} seats={mkSeats(6, (i) => (i === 0 || i === 4
          ? { hat: HR, hatAt: L5 + 8 + (i === 4 ? 8 : 0) }
          : i === 5 ? { q: true, opts: [HB, HG], optsAt: wd(scene, 4, 'two') } : {}))} />
        <Chip x={900} y={230} start={wd(scene, 4, 'whenever')} color={VIO} soft size={52}>seats 1 and 5 match</Chip>
        <Label x={900} y={340} start={wd(scene, 4, 'two')} center={false} size={52} weight={800} color={TEAL}>seat 6: 2 choices</Label>
        <EqSplit x={900} y={470} size={60} parts={[[T`3 \times 2 \times 2 \times 2 \times 2 \ \cancel{\times 1}`, wd(scene, 4, 'has')]]} />
        <Label x={900} y={560} start={wd(scene, 4, 'two')} center={false} size={52} weight={800} color={TEAL}>× 1 → sometimes × 2</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const SQ4 = { c: [560, 495] as [number, number], tr: 150, sr: 230, r: 58 };
const DOTS4 = [HR, HB, HG, HY];
const Dots4: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
      {DOTS4.map((col, i) => f >= start + i * 6 && (
        <g key={i} transform={`translate(${x + i * 110} ${y}) scale(${pop(f, start + i * 6)})`}>
          <circle r={42} fill={col} stroke="rgba(0,0,0,0.2)" strokeWidth={4} />
        </g>
      ))}
    </svg>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const q = wd(scene, 1, 'no');
  return (
    <>
      <Table {...SQ4} n={4} seats={mkSeats(4, (i) => ({ numAt: wd(scene, 0, 'four') + i * 6 }))} links={Array.from({ length: 4 }, (_, i) => ({ a: i, b: (i + 1) % 4 }))} />
      <Chip x={1000} y={160} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Chip x={1000} y={300} start={wd(scene, 0, 'four')} color={VIO} soft size={60}>4 seats</Chip>
      <Chip x={1000} y={430} start={wd(scene, 0, 'four', 1)} color={VIO} soft size={60}>4 hat colors</Chip>
      <Dots4 x={1050} y={575} start={wd(scene, 0, 'four', 1) + 4} />
      <Chip x={1000} y={650} start={q} color={RED} size={56}>no neighbors match</Chip>
      <Chip x={1000} y={755} start={wd(scene, 1, 'how')} color={GRN} size={56}>how many ways?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Table c={[400, 520]} tr={110} sr={170} r={50} n={4} seats={mkSeats(4)} links={Array.from({ length: 4 }, (_, i) => ({ a: i, b: (i + 1) % 4 }))} />
    <Chip x={760} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={760} y={320} start={0} center={false} size={56} weight={800}>4 seats, 4 colors</Label>
    <Dots4 x={800} y={470} start={0} />
    <Label x={760} y={560} start={0} center={false} size={52} weight={800} color={RED}>no neighbors match</Label>
    <Label x={760} y={650} start={0} center={false} size={52} weight={800} color={OK}>how many ways?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const t1 = sq(scene, 1, 'four three three thirty-six');
  const t3 = sq(scene, 2, 'one three four twelve', wd(scene, 2, 'if'));
  const t4 = sq(scene, 3, 'twelve two two forty-eight');
  const s5 = sq(scene, 4, 'thirty-six plus forty-eight');
  const m1 = wd(scene, 0, 'match');
  const d2 = wd(scene, 0, 'two');
  return (
    <>
      <Table {...SM} n={4} links={Array.from({ length: 4 }, (_, i) => ({ a: i, b: (i + 1) % 4 }))}
        seats={mkSeats(4, (i) => {
          if (i === 0) return { hat: HR, hatAt: wd(scene, 0, 'one') };
          if (i === 2) return f < wd(scene, 2, 'differ') ? { hat: HR, hatAt: m1 - 8 } : { hat: HB, hatAt: wd(scene, 2, 'differ') };
          if (f < L[2]) return { opts: [HB, HG, HY], optsAt: d2 };
          return { opts: [HG, HY], optsAt: wd(scene, 3, 'two') };
        })} />
      <Label x={900} y={170} start={wd(scene, 0, 'match')} center={false} size={56} weight={900}>1 and 3 match: 4 ways</Label>
      <EqSplit x={900} y={265} size={64} parts={[[T`4`, t1[0]], [T`\times 3`, t1[1]], [T`\times 3`, t1[2]], [T`= 36`, t1[3]]]} lastColor={OK} />
      <Label x={900} y={395} start={wd(scene, 2, 'differ')} center={false} size={56} weight={900}>1 and 3 differ:</Label>
      <EqSplit x={900} y={470} size={64} parts={[[T`4 \times 3`, t3[2]], [T`= 12`, t3[3]]]} />
      <EqSplit x={900} y={570} size={64} parts={[[T`12 \times 2 \times 2`, t4[1] - 10], [T`= 48`, t4[3]]]} lastColor={OK} />
      <EqSplit x={900} y={690} size={72} end={wd(scene, 5, 'eighty-four')} parts={[[T`36 + 48 =`, s5[1]], [T`?`, s5[2] + 6]]} />
      <EqSplit x={900} y={690} size={72} parts={[[T`36 + 48 =`, wd(scene, 5, 'eighty-four')], [T`84`, wd(scene, 5, 'eighty-four')]]} lastColor={OK} />
      <Chip x={1450} y={700} start={wd(scene, 5, 'eighty-four')} color={OK} size={56}>84 ways</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Table c={[360, 520]} tr={96} sr={175} r={44} seats={SAMPLE.map((h) => ({ hat: h, hatAt: 0 }))} links={ring6({ color: '#f7d78b', w: 16 })} />
      <Label x={1220} y={240} start={wd(scene, 0, 'at')} end={L2 + 20} size={64} weight={900} w={1050} center>Round table: the first and last seats are neighbors too</Label>
      <Chip x={1220} y={520} center start={wd(scene, 0, 'split')} end={L2 + 20} color={VIO} soft size={56}>odd seats first</Chip>
      <Chip x={1220} y={650} center start={wd(scene, 0, 'fix')} end={L2 + 20} color={GRN} soft size={56}>row, fix the ends</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Hats off to you!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SplitScene,
  'sol1-same': SameScene,
  'sol1-two': TwoScene,
  'sol1-three': ThreeScene,
  'sol1-total': TotalScene,
  'sol2-row': RowScene,
  'sol2-glue': GlueScene,
  'sol2-chain': ChainScene,
  'sol2-when': WhenScene,
  traps: TrapsScene,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the round table with hats and "?" seats. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: HR }}>Red</span>, <span style={{ color: HB }}>Blue</span></span>, <span key="b">or <span style={{ color: HG }}>Green</span>?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Table c={[0, 0]} tr={130} sr={228} r={52} vb={[-330, -340, 660, 620]} numSize={64}
        seats={[{ hat: HR }, { hat: HB }, { q: true }, { hat: HG }, { q: true }, { q: true }]}
        links={[...Array.from({ length: 5 }, (_, i) => ({ a: i, b: i + 1, w: 16 })), { a: 5, b: 0, color: '#f5b82e', w: 26 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
