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

export const SLUG = '2026-12-14-socks-in-the-dark';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const OUT = '#2b2f3a';
const SOCK = { red: '#e0533d', blue: '#3b82f6', green: '#0cc281', yellow: '#f5b700', grey: '#c3c8d6' };
type Col = keyof typeof SOCK;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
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
const W = (t: string, color?: string) => <span style={color ? { color } : undefined}>{t}</span>;

// ---------- building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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

// ---------- socks ----------
const SockSvg: React.FC<{ h: number; color: string; sil?: boolean }> = ({ h, color, sil = false }) => (
  <svg width={h * 0.875} height={h} viewBox="0 0 70 80" style={{ display: 'block', overflow: 'visible' }}>
    <path d="M14 10 H40 V46 H58 Q68 48 68 60 Q68 74 54 74 H24 Q14 74 14 62 Z" fill={sil ? '#454f7e' : color} stroke={sil ? '#454f7e' : OUT} strokeWidth={3} strokeLinejoin="round" />
    <rect x={12} y={2} width={30} height={14} rx={4} fill={sil ? '#454f7e' : '#fff'} stroke={sil ? '#454f7e' : OUT} strokeWidth={3} />
  </svg>
);

type SockP = { x: number; y: number; h?: number; col: Col; start?: number; end?: number; fx?: number; fy?: number; turn?: number; col2?: Col; dim?: number; q?: boolean; glow?: string; dur?: number };
const Sock: React.FC<SockP> = ({ x, y, h = 84, col, start = 0, end = INF, fx, fy, turn, col2, dim = 0, q = false, glow, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = fx !== undefined ? ease(f, start, dur) : 1;
  const px = fx !== undefined ? fx + (x - fx) * t : x;
  const py = fy !== undefined ? fy + (y - (fy ?? y)) * t : y;
  const color = SOCK[turn !== undefined && f >= turn && col2 ? col2 : col];
  const w = h * 0.875;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: h, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), filter: glow ? `drop-shadow(0 0 10px ${glow})` : undefined }}>
      <SockSvg h={h} color={color} />
      {dim > 0 && <div style={{ position: 'absolute', inset: 0, opacity: dim }}><SockSvg h={h} color={color} sil /></div>}
      {q && <div style={{ position: 'absolute', left: 0, top: h * 0.2, width: w, textAlign: 'center', fontSize: 48, fontWeight: 900, color: '#fff', textShadow: '0 0 6px #2b2f3a, 0 0 3px #2b2f3a' }}>?</div>}
    </div>
  );
};

// ---------- the drawer ----------
const ROWS3: [Col, number][] = [['red', 3], ['blue', 5], ['green', 9]];
const ROWS4: [Col, number][] = [['red', 4], ['blue', 6], ['green', 8], ['yellow', 2]];
const DW = 600;
const DH = 440;
const Drawer: React.FC<{ x: number; y: number; s?: number; rows?: [Col, number][]; dark?: number; pulses?: number[]; start?: number; end?: number; half?: boolean }> = ({
  x, y, s = 1, rows = ROWS3, dark = 0, pulses = [], start = 0, end = INF, half = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = rows.length;
  const pitch = n === 3 ? 130 : 100;
  const bg = dark > 0.5 ? '#1d2340' : '#ecd9b6';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: DW, height: DH, transform: `scale(${s})`, transformOrigin: '0 0', opacity: (start > 0 ? ease(f, start, 10) : 1) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 40, boxSizing: 'border-box', background: bg, border: `10px solid ${dark > 0.5 ? '#2d3560' : '#b88f5a'}`, boxShadow: '0 8px 28px rgba(30,40,80,0.18)' }} />
      {rows.map(([c, cnt], r) => {
        const p = pulses[r] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[r]) / 30)));
        const ry = 28 + r * pitch;
        return (
          <div key={r}>
            {p > 0.02 && <div style={{ position: 'absolute', left: 14, top: ry - 10, width: DW - 28, height: 90, borderRadius: 28, border: `6px solid ${VIO}`, opacity: p }} />}
            {Array.from({ length: cnt }, (_, j) => (
              <div key={j} style={{ position: 'absolute', left: 24 + j * 62, top: ry }}>
                <div style={{ position: 'relative' }}>
                  <SockSvg h={70} color={SOCK[c]} />
                  {dark > 0 && <div style={{ position: 'absolute', inset: 0, opacity: dark }}><SockSvg h={70} color={SOCK[c]} sil /></div>}
                </div>
              </div>
            ))}
          </div>
        );
      })}
      {half && <div style={{ position: 'absolute', left: 0, top: 0, width: DW / 2, height: DH, borderRadius: '40px 0 0 40px', background: 'rgba(29,35,64,0.9)' }} />}
    </div>
  );
};

// ---------- the tray ----------
const TY = 300;
const capX = (k: number, ox = 0) => 860 + ox + k * 210;
const slotW = (n: number) => (n === 4 ? 80 : 110);
const slotX = (i: number, n: number, ox = 0) => 1500 + ox + i * (n === 4 ? 84 : 124);
const SOCK_H = (n: number) => (n === 4 ? 70 : 88);
const capSockXY = (k: number, j: number, ox = 0, oy = 0) => ({ x: capX(k, ox) + 14 + j * 89, y: TY + oy + 18 });
const slotSockXY = (i: number, n: number, ox = 0, oy = 0) => {
  const h = SOCK_H(n);
  return { x: slotX(i, n, ox) + (slotW(n) - h * 0.875) / 2, y: TY + oy + (120 - h) / 2 };
};

const Cap: React.FC<{ k: number; start: number; end?: number; tone?: 'ghost' | 'ok' | 'bad' | 'glow'; ox?: number; oy?: number; q?: boolean }> = ({ k, start, end = INF, tone = 'ghost', ox = 0, oy = 0, q = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = tone === 'bad' ? RED : tone === 'glow' ? OK : tone === 'ok' ? GRN : '#b9bfd0';
  return (
    <div style={{ position: 'absolute', left: capX(k, ox), top: TY + oy, width: 190, height: 120, boxSizing: 'border-box', borderRadius: 60, border: `${tone === 'ghost' ? 5 : 6}px ${tone === 'ghost' ? 'dashed' : 'solid'} ${col}`, background: tone === 'ghost' ? 'rgba(255,255,255,0.6)' : tone === 'bad' ? 'rgba(239,67,67,0.10)' : 'rgba(12,194,129,0.12)', boxShadow: tone === 'glow' ? `0 0 26px ${OK}` : undefined, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: '#b9bfd0' }}>
      {q ? '?' : ''}
    </div>
  );
};

const Slot: React.FC<{ i: number; n?: number; col: Col; start: number; end?: number; glow?: number; ox?: number; oy?: number }> = ({ i, n = 3, col, start, end = INF, glow = INF, ox = 0, oy = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 40)));
  return (
    <div style={{ position: 'absolute', left: slotX(i, n, ox), top: TY + oy, width: slotW(n), height: 120, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${SOCK[col]}`, background: 'rgba(255,255,255,0.6)', boxShadow: g > 0.02 ? `0 0 ${30 * g}px ${SOCK[col]}` : undefined, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />
  );
};

const Slots: React.FC<{ cols: Col[]; start: number; end?: number; glow?: number[]; ox?: number; oy?: number }> = ({ cols, start, end = INF, glow = [], ox = 0, oy = 0 }) => (
  <>
    {cols.map((c, i) => <Slot key={i} i={i} n={cols.length} col={c} start={start} end={end} glow={glow[i] ?? INF} ox={ox} oy={oy} />)}
  </>
);

/** A sock sitting in capsule k, position j. */
const CS: React.FC<{ k: number; j: number } & Omit<SockP, 'x' | 'y'> & { ox?: number; oy?: number }> = ({ k, j, ox = 0, oy = 0, ...p }) => {
  const { x, y } = capSockXY(k, j, ox, oy);
  return <Sock x={x} y={y} {...p} />;
};
/** A sock sitting in single slot i of n. */
const SS: React.FC<{ i: number; n?: number } & Omit<SockP, 'x' | 'y' | 'h'> & { ox?: number; oy?: number }> = ({ i, n = 3, ox = 0, oy = 0, ...p }) => {
  const { x, y } = slotSockXY(i, n, ox, oy);
  return <Sock x={x} y={y} h={SOCK_H(n)} {...p} />;
};

const PAIRS_CX = 860 + 305;
const singlesCx = (n: number) => slotX(0, n) + (n * (n === 4 ? 84 : 124) - 14) / 2;
const TrayHead: React.FC<{ pairsAt: number; singlesAt?: number; n?: number; end?: number }> = ({ pairsAt, singlesAt, n = 3, end = INF }) => (
  <>
    <Label x={PAIRS_CX} y={218} start={pairsAt} end={end} size={52} weight={900} color={C.muted}>Pairs</Label>
    {singlesAt !== undefined && <Label x={singlesCx(n)} y={218} start={singlesAt} end={end} size={52} weight={900} color={C.muted}>Singles</Label>}
  </>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz = 48, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      A drawer has {mk(m1, '3 red, 5 blue and 9 green')} socks. A pair is 2 socks of the same color, and {mk(m2, 'no sock is in 2 pairs')}. In the dark, what is the {mk(m3, 'fewest')} socks Omar must take to be {mk(m4, 'sure')} he has {mk(m5, '3 pairs')}?
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; start: number; s2: number }> = ({ x = 60, y = 150, w, start, s2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      A drawer has 4 red, 6 blue, 8 green and 2 yellow socks.{' '}
      <span style={{ opacity: ease(f, s2, 10) }}>In the dark, what is the fewest socks you must take to be sure of 4 pairs?</span>
    </div>
  );
};
const CHOICES = ['7', '8', '9', '10', '11'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Cloud: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={200} height={130} viewBox="0 0 200 130" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <g fill="#8a91a0">
        <circle cx={60} cy={62} r={38} />
        <circle cx={108} cy={44} r={44} />
        <circle cx={150} cy={68} r={34} />
        <rect x={60} y={62} width={92} height={40} rx={20} />
      </g>
      <g stroke="#3b82f6" strokeWidth={6} strokeLinecap="round">
        <line x1={70} y1={112} x2={62} y2={128} />
        <line x1={105} y1={112} x2={97} y2={128} />
        <line x1={140} y1={112} x2={132} y2={128} />
      </g>
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  return (
    <>
      <Drawer x={160} y={190} dark={1} />
      <Label x={460} y={660} start={w('total darkness')} size={56} weight={900} color={C.muted}>no lights</Label>
      {[0, 1, 2].map((k) => <Cap key={k} k={k} start={w('sure')} tone="ghost" q />)}
      <Chip x={1165} y={170} center start={w('three matching')} color={VIO} size={60}>3 pairs</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const pulses = [w(1, 'three red'), w(1, 'five blue'), w(1, 'nine green')];
  const cp = [w(4, 'seven'), w(4, 'eight'), w(4, 'nine'), w(4, 'ten'), w(4, 'eleven')];
  return (
    <>
      <Drawer x={160 - 100 * k} y={190 - 40 * k} s={1 - 0.3 * k} dark={1 - ease(f, 0, 30)} pulses={pulses} />
      <QCard x={560} y={140} w={1300} start={14} m1={w(1, 'three red')} m2={w(2, 'no sock')} m3={w(3, 'fewest')} m4={w(3, 'sure')} m5={w(3, 'three pairs')} />
      <ChoiceRow x={560} y={520} start={16} pulses={cp} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const fx = 400, fy = 420;
  const g = (j: number) => capSockXY(j < 2 ? 0 : 1, j % 2);
  return (
    <>
      <Drawer x={100} y={280} s={0.75} />
      <TrayHead pairsAt={0} />
      {/* L1: two green socks, then four */}
      <Cap k={0} start={w(0, 'two green')} tone="glow" />
      <Sock {...g(0)} col="green" start={w(0, 'green')} fx={fx} fy={fy} />
      <Sock {...g(1)} col="green" start={w(0, 'socks')} fx={fx} fy={fy} />
      <Cap k={1} start={w(0, 'four green')} end={L2} tone="glow" />
      <Sock {...g(2)} col="green" start={w(0, 'green', 0, 1)} end={L2} fx={fx} fy={fy} />
      <Sock {...g(3)} col="green" start={w(0, 'socks', 0, 1)} end={L2} fx={fx} fy={fy} />
      <EqSplit x={PAIRS_CX} y={450} center end={w(0, 'four')} parts={[[W('2 socks'), w(0, 'two')], [W('= 1 pair'), w(0, 'one pair')]]} />
      <EqSplit x={PAIRS_CX} y={450} center end={L2} parts={[[W('4 socks'), w(0, 'four')], [W('= 2 pairs'), w(0, 'two pairs')]]} />
      {/* L2: three green socks, one waits */}
      <Slot i={2} col="green" start={w(1, 'extra')} />
      <SS i={2} col="green" start={w(1, 'sock')} fx={fx} fy={fy} />
      <EqSplit x={PAIRS_CX} y={450} center end={L3} parts={[[W('3 socks'), w(1, 'three')], [W('= still 1 pair'), w(1, 'just')]]} />
      <Label x={1760} y={440} start={w(1, 'waits')} size={52} color={C.muted}>waiting…</Label>
      {/* L3 */}
      <Cloud x={880} y={470} start={w(2, 'worst')} />
      <Chip x={1290} y={620} center start={w(2, 'sure')} color={VIO} soft size={56}>Sure = no grab beats it</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={150} />
    <ChoiceRow x={60} y={600} />
    <Drawer x={900} y={540} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the unluckiest hand ----------
const Worst: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const fx = 250, fy = 300;
  const cap = (k: number, j: number) => capSockXY(k, j);
  const six = (turn: number | undefined) => ({ col: 'grey' as Col, col2: 'green' as Col, turn });
  const tg = w(5, 'five green');
  return (
    <>
      <Drawer x={60} y={150} s={0.5} />
      <EqSplit x={880} y={125} size={60} parts={[[W('Most socks,'), w(0, 'many socks')], [W('only 2 pairs'), w(0, 'two pairs')]]} />
      <TrayHead pairsAt={w(0, 'two pairs')} singlesAt={w(1, 'single')} />
      {/* L1-L2: two pairs, four socks */}
      <Cap k={0} start={w(0, 'two pairs')} tone="ghost" end={w(1, 'four socks')} />
      <Cap k={1} start={w(0, 'two pairs')} tone="ghost" end={w(1, 'four socks')} />
      <Cap k={0} start={w(1, 'four socks')} tone="ok" />
      <Cap k={1} start={w(1, 'four socks')} tone="ok" />
      <CS k={0} j={0} {...six(tg)} start={w(1, 'four')} fx={fx} fy={fy} />
      <CS k={0} j={1} {...six(tg)} start={w(1, 'four') + 4} fx={fx} fy={fy} />
      <CS k={1} j={0} {...six(tg)} start={w(1, 'socks')} fx={fx} fy={fy} />
      <CS k={1} j={1} {...six(tg)} start={w(1, 'socks') + 4} fx={fx} fy={fy} />
      <EqSplit x={880} y={450} size={60} end={L3} parts={[[W('2 pairs'), w(1, 'two pairs')], [W('= 4 socks'), w(1, 'four socks')]]} />
      <Slots cols={['red', 'blue', 'green']} start={w(1, 'single')} glow={[w(1, 'single'), w(1, 'single'), w(1, 'single')]} />
      {/* L3: two of one color make a pair */}
      <Cap k={0} oy={170} start={w(2, 'make a pair')} end={w(2, 'so')} tone="bad" />
      <CS k={0} j={0} oy={170} col="green" start={w(2, 'two')} end={w(2, 'so')} fx={fx} fy={fy} />
      <CS k={0} j={1} oy={170} col="green" start={w(2, 'same')} end={w(2, 'so')} fx={fx} fy={fy} />
      <Label x={1090} y={500} center={false} start={w(2, 'make a pair')} end={w(2, 'so')} size={56} color={RED} weight={900}>✗ a pair!</Label>
      <Label x={1660} y={470} start={w(2, 'one single')} end={L4} size={52} color={C.ink}>max 1 per color</Label>
      {/* L4: at most three singles */}
      <Label x={1690} y={470} start={w(3, 'three singles')} end={L5 + 60} size={56} weight={900} color={VIO}>≤ 3 singles</Label>
      {/* L5: 4 + 3 = 7 */}
      <SS i={0} col="grey" start={w(4, 'three')} fx={fx} fy={fy} turn={w(5, 'one red')} col2="red" />
      <SS i={1} col="grey" start={w(4, 'three') + 4} fx={fx} fy={fy} turn={w(5, 'blue')} col2="blue" />
      <SS i={2} col="grey" start={w(4, 'three') + 8} fx={fx} fy={fy} turn={tg} col2="green" />
      <EqSplit x={880} y={560} size={64} end={L6} parts={[[T`4`, w(4, 'four')], [T`+ 3`, w(4, 'three')], [T`= 7`, w(4, 'seven')]]} />
      <EqSplit x={880} y={650} size={60} end={L6} parts={[[W('7 socks,'), w(4, 'seven', 0, 0)], [W('2 pairs'), w(4, 'two pairs')]]} />
      {/* L6: real colors */}
      <Chip x={880} y={610} start={tg} color={GRN} size={52}>5 green</Chip>
      <Chip x={1150} y={610} start={w(5, 'one red')} color={SOCK.red} size={52}>1 red</Chip>
      <Chip x={1390} y={610} start={w(5, 'blue')} color={SOCK.blue} size={52}>1 blue</Chip>
      {/* L7: brackets */}
      <Label x={PAIRS_CX - 100} y={445} start={w(6, 'two pairs')} size={52} weight={900} color={GRN}>2 pairs</Label>
      <Label x={slotX(1, 3) + 55} y={470} start={w(6, 'one single')} size={52} weight={800} color={VIO}>3 singles</Label>
      <EqSplit x={880} y={720} size={64} parts={[[W('5 green'), L7], [W('= 2 pairs'), w(6, 'two pairs')], [W('+ 1 single'), w(6, 'one single')]]} />
    </>
  );
};

// ---------- solution 1: one more sock ----------
const Plus1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const panels: [Col, number][] = [['red', 0], ['blue', 1], ['green', 2]];
  const land = [w(0, 'color'), w(0, 'single'), w(0, 'waiting')];
  const third = [w(1, 'third'), w(1, 'every'), w(1, 'time')];
  return (
    <>
      <Win from={0} to={L3}>
        {panels.map(([c, i]) => {
          const px = 60 + i * 620;
          const t0 = land[i];
          return (
            <div key={c} style={{ opacity: ease(f, w(0, 'whatever'), 10) }}>
              <div style={{ position: 'absolute', left: px, top: 150, width: 560, height: 380, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${third[i] <= f ? OK : '#d9dce8'}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
              <Label x={px + 280} y={166} start={w(0, 'whatever')} size={56} weight={900} color={SOCK[c]}>+ {c}</Label>
              <Sock x={px + 90} y={290} h={110} col={c} start={w(0, 'whatever')} />
              <Sock x={px + 330} y={290} h={110} col="grey" col2={c} turn={t0} start={t0 - 14} fx={px + 330} fy={190} dur={14} />
              {f >= third[i] && (
                <div style={{ position: 'absolute', left: px + 50, top: 270, width: 470, height: 150, boxSizing: 'border-box', borderRadius: 75, border: `6px solid ${OK}`, boxShadow: `0 0 26px ${OK}`, opacity: ease(f, third[i], 8) }} />
              )}
              <Label x={px + 280} y={440} start={third[i]} size={52} weight={900} color={OK}>3rd pair ✓</Label>
            </div>
          );
        })}
        <Sock x={900} y={560} h={110} col="grey" q start={w(0, 'one more')} end={w(0, 'whatever')} />
      </Win>
      <EqSplit x={960} y={300} size={120} center end={L4} parts={[[T`7 + 1 =`, w(2, 'fewest')], [T`?`, w(2, 'fewest')]]} />
      <Chip x={960} y={500} center start={w(2, 'three pairs')} end={L4 + 200} color={VIO} size={72}>3 pairs</Chip>
      <Eq x={960} y={300} center start={L4} tex={T`7 + 1 = ${gc(8)}`} size={120} />
      <ChoiceRow x={540} y={700} start={0} greenAt={L4} />
      <Confetti x={1500} y={420} start={lineEnd(scene, 3)} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: count the singles ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const fx = 960, fy = 80;
  const pairBox = { x: 100, w: 840 };
  return (
    <>
      <Win from={0} to={w(2, 'eight')}>
        <div style={{ position: 'absolute', left: pairBox.x, top: 130, width: pairBox.w, height: 270, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${GRN}`, opacity: ease(f, w(0, 'pairs'), 12) }} />
        <div style={{ position: 'absolute', left: 980, top: 130, width: 880, height: 270, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${VIO}`, opacity: ease(f, w(0, 'singles'), 12) }} />
        <Label x={520} y={140} start={w(0, 'pairs')} size={56} weight={900} color={GRN}>paired</Label>
        <Label x={1420} y={140} start={w(0, 'leftover')} size={56} weight={900} color={VIO}>singles</Label>
        {/* generic hand sorted */}
        {[0, 1].map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: 130 + k * 220, top: 240, width: 190, height: 120, boxSizing: 'border-box', borderRadius: 60, border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.12)', opacity: ease(f, w(0, 'pairs'), 8) }} />
            <Sock x={144 + k * 220} y={258} col="green" start={w(0, 'sort')} fx={960} fy={fy} />
            <Sock x={233 + k * 220} y={258} col="green" start={w(0, 'sort')} fx={960} fy={fy} dur={20} />
          </div>
        ))}
        <Slots cols={['red', 'blue', 'green']} start={w(1, 'at most')} ox={-460} oy={-60} />
        <SS i={0} ox={-460} oy={-60} col="red" start={w(0, 'leftover')} fx={960} fy={fy} />
        <SS i={1} ox={-460} oy={-60} col="blue" start={w(0, 'singles')} fx={960} fy={fy} />
        <Label x={1640} y={265} start={w(1, 'three')} size={80} weight={900} color={VIO}>≤ 3</Label>
        <Label x={1700} y={140} start={w(1, 'one of each')} size={48} weight={800} color={C.muted}>1 per color</Label>
      </Win>
      {/* 8 socks */}
      <Win from={w(2, 'with')} to={L5}>
        <EqSplit x={160} y={430} size={72} parts={[[T`8`, w(2, 'eight')], [T`- 3`, w(2, 'at least')], [T`= 5`, w(2, 'five')]]} />
        <Label x={160} y={540} start={w(2, 'in pairs')} center={false} size={56} weight={900} color={GRN}>≥ 5 paired</Label>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 100 + k * 190, top: 640, width: 170, height: 100, boxSizing: 'border-box', borderRadius: 50, border: `5px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', opacity: ease(f, w(3, 'twos'), 10) }} />
        ))}
        {[0, 1, 2, 3, 4].map((j) => (
          <Sock key={j} x={116 + Math.floor(j / 2) * 190 + (j % 2) * 72} y={654} h={72} col="grey" start={w(3, 'five') + j * 3} />
        ))}
        <Sock x={116 + 2 * 190 + 72} y={654} h={72} col="grey" glow={AMB} start={w(3, 'six')} />
        <EqSplit x={160} y={750} size={48} center={false} parts={[[W('5 is odd', RED), w(3, 'really')], [W('→ 6', GRN), w(3, 'six')]]} />
        <EqSplit x={1020} y={640} size={72} parts={[[T`6 \div 2`, w(3, 'six')], [T`= 3`, w(3, 'three')]]} />
        <Chip x={1020} y={740} start={w(3, 'pairs', 0, 0)} color={OK} size={56}>3 pairs ✓</Chip>
      </Win>
      {/* 7 socks */}
      <Win from={L5} to={L6}>
        <EqSplit x={160} y={430} size={72} parts={[[T`7`, w(4, 'seven')], [T`- 3`, w(4, 'three')], [T`= 4`, w(4, 'four')]]} />
        <EqSplit x={160} y={540} size={72} parts={[[T`4 \div 2`, w(4, 'paired')], [T`= 2`, w(4, 'two')]]} />
        {[0, 1].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 100 + k * 190, top: 650, width: 170, height: 100, boxSizing: 'border-box', borderRadius: 50, border: `5px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', opacity: ease(f, w(4, 'paired'), 10) }} />
        ))}
        {[0, 1, 2, 3].map((j) => (
          <Sock key={j} x={116 + Math.floor(j / 2) * 190 + (j % 2) * 72} y={664} h={72} col="grey" start={w(4, 'paired') + j * 3} />
        ))}
        <Chip x={1020} y={540} start={w(4, 'only')} color={AMB} size={64}>only 2 pairs</Chip>
      </Win>
      {/* L6: counts barely matter */}
      <Win from={L6} to={L7}>
        <Drawer x={140} y={200} s={0.8} start={0} />
        {([['red', '3', 'three'], ['blue', '5', 'five'], ['green', '9', 'nine']] as [Col, string, string][]).map(([c, n, wd], i) => {
          const gAt = w(5, 'just leave');
          return (
            <div key={c}>
              <ColorNum x={820} y={190 + i * 150} col={c} n={n} start={w(5, wd)} greyAt={gAt} />
            </div>
          );
        })}
        <Label x={1290} y={650} start={w(5, 'room')} size={56} weight={900} color={C.muted}>just room for the unlucky hand</Label>
      </Win>
      {/* L7 */}
      <Chip x={960} y={300} center start={w(6, 'huge')} color={VIO} size={80}>Huge drawer?</Chip>
      <Chip x={960} y={470} center start={w(6, 'count')} color={GRN} size={80}>Count the colors.</Chip>
    </>
  );
};

const ColorNum: React.FC<{ x: number; y: number; col: Col; n: string; start: number; greyAt: number }> = ({ x, y, col, n, start, greyAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = ease(f, greyAt, 14);
  const c = g > 0.5 ? '#b5bacb' : SOCK[col];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      <div style={{ width: 110, height: 110, borderRadius: '50%', background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900 }}>{n}</div>
      <SockSvg h={90} color={g > 0.5 ? SOCK.grey : SOCK[col]} />
    </div>
  );
};

// ---------- traps ----------
const TC: React.FC<{ x: number; y: number; start: number; on: [number, number][]; gone?: [number, number]; w?: number; h?: number; children: React.ReactNode }> = ({ x, y, start, on, w = 880, h = 340, gone = [INF, INF], children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const act = on.some(([a, b]) => f >= a && f < b) ? 1 : 0;
  const k = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: k * (act ? 1 : 0.55) * (f >= gone[0] && f < gone[1] ? 0 : 1), transform: `scale(${act ? 1.03 : 0.97})` }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const E = (i: number) => at(scene, i);
  const gx = [50, 990];
  const gy = [120, 480];
  const hdr = (c: string, v: string, s: number) => (
    <div style={{ position: 'absolute', left: 30, top: 8, opacity: ease(f, s, 8), fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: VIO }}>{c}</span> {v} <span style={{ color: RED }}>✗</span>
    </div>
  );
  const fx = 400, fy = 300;
  const miniOx = -420;
  return (
    <>
      {/* card A */}
      <TC x={gx[0]} y={gy[0]} start={w(0, 'seven')} on={[[E(0), E(1)]]} gone={[E(2), E(3)]}>
        {hdr('A', '7', w(0, 'seven'))}
        <EqSplit x={30} y={100} size={60} parts={[[W('biggest hand, only'), w(0, 'biggest')], [W('2 pairs'), w(0, 'two')]]} />
        <Label x={30} y={200} center={false} start={w(0, 'one sock')} size={52} color={C.muted}>one sock short</Label>
      </TC>
      {/* card C */}
      <TC x={gx[1]} y={gy[0]} start={w(1, 'nine')} on={[[E(1), E(3)]]} gone={[E(2), E(3)]}>
        {hdr('C', '9', w(1, 'nine'))}
        <Label x={30} y={96} center={false} start={w(1, 'two', 0, 0)} size={52} color={C.ink}>a new pair = 2 new socks?</Label>
        <Strike x={20} y={132} w={650} start={w(2, 'but')} />
        <EqSplit x={30} y={200} size={64} parts={[[T`7`, w(1, 'seven')], [T`+ 2`, w(1, 'two', 0, 1)], [T`= 9`, w(1, 'two', 0, 1) + 10]]} />
      </TC>
      {/* card D */}
      <TC x={gx[0]} y={gy[1]} start={w(3, 'ten')} on={[[E(3), E(5)]]} gone={[E(2), E(3)]}>
        {hdr('D', '10', w(3, 'ten'))}
        <EqSplit x={30} y={82} size={60} parts={[[T`6`, w(3, 'six')], [T`+ 3`, w(3, 'one')], [T`= 9`, w(3, 'color')]]} />
        <Label x={420} y={92} center={false} start={w(3, 'pairs')} size={48} color={GRN}>pairs + one each</Label>
        <EqSplit x={30} y={172} size={60} parts={[[T`9`, w(3, 'plus', 0, 1)], [T`+ 1`, w(3, 'one', 0, 1)], [T`= 10`, w(3, 'one', 0, 1) + 14]]} />
        <Label x={420} y={182} center={false} start={w(3, 'one', 0, 1)} size={48} color={VIO}>one more</Label>
        <Label x={30} y={262} center={false} start={w(4, 'seven')} size={48} color={C.muted}>worst hand = 7</Label>
        <div style={{ position: 'absolute', right: 24, top: 222, opacity: ease(f, w(4, 'sure'), 8), transform: 'rotate(-4deg)', border: `5px solid ${RED}`, borderRadius: 16, padding: '2px 18px', color: RED, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', background: '#fff' }}>sure, not fewest</div>
      </TC>
      {/* card E */}
      <TC x={gx[1]} y={gy[1]} start={w(5, 'eleven')} on={[[E(5), E(7)]]} gone={[E(2), E(3)]}>
        {hdr('E', '11', w(5, 'eleven'))}
        <Win from={0} to={E(6)}>
          <EqSplit x={30} y={84} size={60} parts={[[T`9`, w(5, 'nine')], [T`+ 2`, w(5, 'two')], [T`= 11`, w(5, 'took') + 8]]} />
        </Win>
        {Array.from({ length: 9 }, (_, j) => {
          const g = ease(f, w(6, 'four pairs'), 24);
          const rowX = 30 + j * 60;
          const gx2 = 30 + Math.floor(j / 2) * 150 + (j % 2) * 56 + (j === 8 ? 0 : 0);
          const x = rowX + (gx2 - rowX) * g;
          return <Sock key={j} x={x} y={175} h={64} col="green" start={w(5, 'nine') + j * 2} end={INF} />;
        })}
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 20 + k * 150, top: 163, width: 130, height: 88, boxSizing: 'border-box', borderRadius: 44, border: `5px solid ${OK}`, opacity: ease(f, w(6, 'four pairs'), 12) }} />
        ))}
        <Label x={30} y={262} center={false} start={w(6, 'four')} size={52} weight={900} color={OK}>already 4 pairs: lucky!</Label>
      </TC>
      {/* mini tray over card C, L3 */}
      <Win from={E(2)} to={E(3)}>
        <div style={{ position: 'absolute', left: 280, top: 120, width: 1360, height: 560, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 12px 40px rgba(30,40,80,0.18)' }} />
        <div style={{ position: 'absolute', left: 310, top: 128, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>C</span> 9 <span style={{ color: RED }}>✗</span></div>
        <Cap k={0} ox={miniOx} oy={20} start={w(2, 'but')} tone="ok" />
        <Cap k={1} ox={miniOx} oy={20} start={w(2, 'but')} tone="ok" />
        {[0, 1, 2, 3].map((j) => (
          <CS key={j} k={Math.floor(j / 2)} j={j % 2} ox={miniOx} oy={20} col="green" start={w(2, 'but') + j} fx={fx} fy={fy} />
        ))}
        <Slots cols={['red', 'blue', 'green']} start={w(2, 'but')} ox={miniOx} oy={20} />
        <SS i={1} col="blue" ox={miniOx} oy={20} start={w(2, 'but')} />
        <SS i={2} col="green" ox={miniOx} oy={20} start={w(2, 'but')} />
        <SS i={0} col="red" ox={miniOx} oy={20} start={w(2, 'but')} end={w(2, 'pairs')} />
        <Sock x={slotSockXY(0, 3, miniOx, 20).x + 80} y={TY + 20 + 150} h={88} col="red" start={w(2, 'it')} fx={slotSockXY(0, 3, miniOx, 20).x + 200} fy={TY - 100} glow={OK} />
        <Sock x={slotSockXY(0, 3, miniOx, 20).x} y={TY + 20 + 150} h={88} col="red" start={w(2, 'pairs')} fx={slotSockXY(0, 3, miniOx, 20).x} fy={slotSockXY(0, 3, miniOx, 20).y} dur={14} />
        <div style={{ position: 'absolute', left: slotSockXY(0, 3, miniOx, 20).x - 18, top: TY + 20 + 138, width: 190, height: 112, boxSizing: 'border-box', borderRadius: 56, border: `6px solid ${OK}`, background: 'rgba(12,194,129,0.12)', boxShadow: `0 0 26px ${OK}`, opacity: ease(f, w(2, 'pairs'), 8) }} />
        <Label x={slotSockXY(0, 3, miniOx, 20).x + 80} y={TY + 20 + 265} start={w(2, 'pairs')} size={52} weight={900} color={OK}>3rd pair ✓</Label>
        <Label x={700} y={590} start={w(2, 'enough')} size={64} weight={900} color={OK}>+1 is enough</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const pulses = [w(0, 'red'), w(0, 'blue'), w(0, 'green'), w(0, 'yellow')];
  return (
    <>
      <Drawer x={100} y={170} s={0.9} rows={ROWS4} pulses={pulses} />
      <QCardV x={720} y={170} w={1140} start={w(0, 'drawer')} s2={at(scene, 1)} />
      <Chip x={720} y={540} start={w(1, 'four pairs')} color={VIO} size={60}>sure of 4 pairs?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1240} y={160} start={0} s2={0} />
    <Drawer x={60} y={450} s={0.7} rows={ROWS4} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const fx = 250, fy = 300;
  const cols: Col[] = ['red', 'blue', 'green', 'yellow'];
  const sg = w(2, 'seven green');
  const grn = { col: 'grey' as Col, col2: 'green' as Col, turn: sg };
  const end = lineEnd(scene, 4);
  return (
    <>
      <Drawer x={60} y={150} s={0.5} rows={ROWS4} />
      <EqSplit x={880} y={125} parts={[[W('Most socks, only'), w(0, 'hold')], [W('3 pairs'), w(0, 'three')]]} />
      <TrayHead pairsAt={w(0, 'three')} singlesAt={w(1, 'singles')} n={4} />
      {/* L2 */}
      {[0, 1, 2].map((k) => <Cap key={k} k={k} start={w(1, 'three')} tone="ok" />)}
      {[0, 1, 2, 3, 4, 5].map((j) => (
        <CS key={j} k={Math.floor(j / 2)} j={j % 2} {...grn} start={w(1, 'six') + j * 2} fx={fx} fy={fy} />
      ))}
      <Slots cols={cols} start={w(1, 'four colors')} glow={[w(1, 'four colors'), w(1, 'four colors') + 6, w(1, 'four colors') + 12, w(1, 'four colors') + 18]} />
      <EqSplit x={880} y={450} size={60} end={L3} parts={[[W('3 pairs'), w(1, 'three')], [W('= 6 socks'), w(1, 'six')]]} />
      <Label x={1668} y={450} start={w(1, 'four', 0, 1)} end={L3} size={52} color={VIO} weight={900}>4 singles</Label>
      {/* L3 */}
      <EqSplit x={880} y={560} size={64} end={L4} parts={[[T`6`, w(2, 'six')], [T`+ 4`, w(2, 'four')], [T`= 10`, w(2, 'ten')]]} />
      <SS i={0} n={4} col="red" start={w(2, 'one', 0, 0)} fx={fx} fy={fy} />
      <SS i={1} n={4} col="blue" start={w(2, 'one', 0, 1)} fx={fx} fy={fy} />
      <SS i={2} n={4} col="green" start={sg} fx={fx} fy={fy} />
      <SS i={3} n={4} col="yellow" start={w(2, 'one', 0, 2)} fx={fx} fy={fy} />
      <Chip x={880} y={650} start={sg} end={L5} color={GRN} size={48}>7 green</Chip>
      <Chip x={1125} y={650} start={w(2, 'one', 0, 0)} end={L5} color={SOCK.red} size={48}>1 red</Chip>
      <Chip x={1325} y={650} start={w(2, 'one', 0, 1)} end={L5} color={SOCK.blue} size={48}>1 blue</Chip>
      <Chip x={1540} y={650} start={w(2, 'one', 0, 2)} end={L5} color={SOCK.yellow} size={48}>1 yellow</Chip>
      {/* L4 */}
      <Sock {...slotSockXY(0, 4)} h={70} col="grey" q start={w(3, 'one more')} fx={slotSockXY(0, 4).x} fy={150} glow={AMB} />
      <Slot i={0} n={4} col="red" start={w(3, 'finds')} end={L5} glow={w(3, 'finds')} />
      <EqSplit x={880} y={560} size={64} end={L5} parts={[[T`10`, L4], [T`+ 1 =`, w(3, 'one more')], [T`?`, w(3, 'one more')]]} />
      {/* L5 */}
      <Eq x={880} y={560} start={L5} tex={T`10 + 1 = ${gc(11)}`} size={64} />
      <Confetti x={1500} y={640} start={end} seed={11} />
      <Badge x={1500} y={700} value="11" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L3 = at(scene, 2);
  return (
    <>
      <EqSplit x={960} y={210} center size={76} end={L3} parts={[[W('Biggest hand,', GRN), w(0, 'biggest')], [W('one pair short', RED), w(0, 'one')], [W('→ + 1 sock', VIO), w(0, 'add')]]} />
      <EqSplit x={960} y={400} center size={72} end={L3} parts={[[W('that hand = 2 per pair'), w(1, 'two')], [W('+ 1 single per color', VIO), w(1, 'plus')]]} />
      <Label x={960} y={540} start={w(1, 'enough')} end={L3} size={52} color={C.muted}>(if the drawer has enough socks)</Label>
      <SignOff start={at(scene, 2, 0.1)} text="On laundry day, grab socks with your eyes shut and test it. Happy matching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-worst': Worst,
  'sol1-plus1': Plus1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): half-dark drawer + three empty pair capsules. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lights Off.', <span key="u" style={{ color: RED, whiteSpace: 'nowrap' }}>How Many?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 50, top: 10, width: DW, height: DH, transform: 'scale(1)', transformOrigin: '0 0' }}>
        <Drawer x={0} y={0} rows={ROWS3} half />
      </div>
      <div style={{ position: 'absolute', left: 40, top: 460, display: 'flex', gap: 16 }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 190, height: 110, boxSizing: 'border-box', borderRadius: 55, border: `7px dashed ${AMB}`, background: 'rgba(245,159,10,0.14)', boxShadow: `0 0 22px ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: AMB }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
