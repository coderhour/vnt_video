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

export const SLUG = '2026-12-21-lionel-uphill-numbers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // teal: the ending block
const OK = C.green;
const VIO = C.violet; // purple: the hundreds digit
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const NAVY = '#1f2a44';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken token `w` of line i (word timing, words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let n = 0;
  for (const [t, fr] of WS(s, i)) if (t === w && n++ === nth) return s.lines[i].from + fr + off;
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [React.ReactNode, number, string?];
/** Text parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; weight?: number; color?: string; gap?: number }> = ({
  x, y, parts, size = 60, center = false, end = INF, weight = 900, color = C.ink, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: weight, color: c ?? color }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A group that appears at `from` and dims to 0.4 at `dimAt` (the voiced trap card is full strength, the others dim). */
const Grp: React.FC<{ from: number; dimAt?: number; children: React.ReactNode }> = ({ from, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - 0.6 * ease(f, dimAt, 10)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const BadgeN: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 125, top: y - 125, width: 250, height: 250, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.05, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 120, fontWeight: 900 }}>{value}</div>
      <div style={{ fontSize: 50, fontWeight: 800 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Up: React.FC<{ c?: string; s?: number }> = ({ c = OK, s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><path d="M8 32 L32 8 M13 8 H32 V27" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Xm: React.FC<{ c?: string; s?: number }> = ({ c = RED, s = 40 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><path d="M9 9 L31 31 M31 9 L9 31" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);

// ---------- the uphill road: three digit tiles, each 40 px higher than the one before it ----------
const TW = 150, TG = 10, RISE = 40;
const RW = 3 * TW + 2 * TG; // 470
const RH = 280;
type TileStyle = { t: string; border?: string; bg?: string; color?: string; dy?: number; op?: number };
const RoadBase: React.FC<{ tiles: TileStyle[]; shimmer?: number }> = ({ tiles, shimmer = 0 }) => (
  <div style={{ position: 'relative', width: RW, height: RH }}>
    <svg width={RW + 40} height={RH} style={{ position: 'absolute', left: -20, top: 0, overflow: 'visible' }}>
      <polyline points={`10,${269} ${RW + 30},${144}`} stroke={MET} strokeWidth={9} strokeLinecap="round" fill="none" />
      <polyline points={`10,${269} ${RW + 30},${144}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeDasharray="22 22" fill="none" />
    </svg>
    {tiles.map((s, i) => {
      const q = s.t === '?';
      return (
        <div key={i} style={{ position: 'absolute', left: i * (TW + TG), top: (2 - i) * RISE + (s.dy ?? 0), width: TW, height: TW, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, opacity: s.op ?? 1,
          background: s.bg ?? (q ? VT : NEU), color: s.color ?? (q ? VIO : C.ink), border: `6px solid ${s.border ?? (q ? VIO : '#cfd4e2')}`, boxShadow: q ? `0 0 ${shimmer * (8 + 8 * Math.sin(i * 1.3))}px ${VIO}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
          {s.t}
        </div>
      );
    })}
  </div>
);

type Road = {
  left: number; top: number; scale?: number; tiles?: string[]; start?: number; end?: number; shimmer?: boolean;
  reveal?: Record<number, number>; // tile index -> frame its digit appears (tile text = tiles[i])
  zero?: [number, number, number]; // tile 0: a red 0 drops in at a, red x at b, leaves at c
};
const Road: React.FC<Road> = ({ left, top, scale = 1, tiles = ['?', '?', '?'], start = 0, end = INF, shimmer = false, reveal = {}, zero }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const st: TileStyle[] = tiles.map((t, i) => {
    if (t === '?' || reveal[i] === undefined || f >= reveal[i]) return { t: t === '?' || reveal[i] === undefined || f >= reveal[i] ? t : '?' };
    return { t: '?' };
  });
  const sty = tiles.map((t, i) => (reveal[i] !== undefined && f < reveal[i] ? '?' : t));
  const out: TileStyle[] = sty.map((t) => ({ t }));
  if (zero && f >= zero[0] && f < zero[2]) {
    const bad = f >= zero[1];
    out[0] = { t: '0', color: RED, border: RED, bg: '#fff', dy: -(1 - ease(f, zero[0], 12)) * 70 };
    if (bad) out[0].op = 1 - 0.25 * ease(f, zero[1], 8);
  }
  void st;
  return (
    <div style={{ position: 'absolute', left, top, width: RW, height: RH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <RoadBase tiles={out} shimmer={shimmer ? 1 : 0} />
      {zero && f >= zero[1] && f < zero[2] && (
        <div style={{ position: 'absolute', left: -6, top: 2 * RISE - 30, transform: `scale(${pop(f, zero[1])})` }}><Xm s={110} /></div>
      )}
    </div>
  );
};

const walkPt = (left: number, top: number, scale: number, t: number) => {
  const x = -10 + (RW + 20) * t;
  const y = 269 - ((269 - 144) * (x + 10)) / (RW + 20);
  return { x: left + scale * x, y: top + scale * (y + 66) };
};
const Mag: React.FC = () => (
  <svg width={44} height={44} viewBox="0 0 44 44"><circle cx={18} cy={18} r={11} stroke="#fff" strokeWidth={5} fill="none" /><path d="M27 27 L39 39" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
);
const Pencil: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 46 46"><path d="M8 38 L10 28 L30 8 L38 16 L18 36 Z" fill={AMB} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" /><path d="M28 10 L36 18" stroke={C.ink} strokeWidth={3} /></svg>
);
/** Lionel's name tag with a magnifier, placed under the road line at walk position t (0 = bottom of the road, 1 = top). */
const Lionel: React.FC<{ left: number; top: number; scale: number; t: number; start?: number }> = ({ left, top, scale, t, start = 0 }) => {
  const f = useCurrentFrame();
  const p = walkPt(left, top, scale, t);
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) rotate(${t < 1 ? -4 : 0}deg)`, opacity: ease(f, start, 8), background: VIO, color: '#fff', borderRadius: 999, padding: '4px 28px 4px 22px', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>
      <Mag /> Lionel
    </div>
  );
};
const NumPill: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${AMB}`, borderRadius: 999, padding: '8px 36px', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.05, pop(f, start))})`, transformOrigin: '0 50%', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
      Your number: <span style={{ display: 'inline-block', width: 120, borderBottom: `6px solid ${C.ink}`, height: 40 }} /> <Pencil />
    </div>
  );
};
const DivPill: React.FC<{ x: number; y: number; n: number; start: number; end?: number; size?: number }> = ({ x, y, n, start, end = INF, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      ÷ {n}
    </div>
  );
};

// ---------- number chips ----------
type NCk = 'ok' | 'bad' | 'fade' | 'plain';
const NC: React.FC<{ x: number; y: number; start: number; n: string; kind?: NCk; markAt?: number; red?: number[]; bounce?: number; strikeAt?: number; end?: number; size?: number }> = ({
  x, y, start, n, kind = 'ok', markAt, red = [], bounce, strikeAt, end = INF, size = 52,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mk = markAt ?? start;
  const marked = f >= mk;
  const b = bounce !== undefined ? 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bounce) / 20))) : 0;
  const border = kind === 'fade' ? '#c9cedb' : !marked || kind === 'plain' ? '#cfd4e2' : kind === 'ok' ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (kind === 'fade' ? 0.62 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.05, pop(f, start)) + b})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10,
      background: '#fff', border: `5px solid ${border}`, borderRadius: 18, padding: '0px 16px', fontSize: size, fontWeight: 900, color: kind === 'fade' ? MET : C.ink, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      <span>{n.split('').map((d, i) => <span key={i} style={{ color: marked && red.includes(i) ? RED : undefined }}>{d}</span>)}</span>
      {kind !== 'plain' && marked && (kind === 'ok' ? <Up /> : <Xm c={kind === 'fade' ? '#d9808a' : RED} />)}
      {strikeAt !== undefined && f >= strikeAt && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${100 * ease(f, strikeAt, 10)}% + 12px)`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};

// ---------- question card and the five lettered choices ----------
const CH = ['6', '7', '8', '9', '10'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number; text?: React.ReactNode }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {text ?? <>How many {mk(m1, 'three-digit numbers')} have {mk(m2, 'digits that increase from left to right')} ({mk(m3, 'like 158')}) and are {mk(m4, 'divisible by 8')}?</>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const IL = 300, IT = 240, IS = 1.25;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 8, 120);
  return (
    <>
      <Road left={IL} top={IT} scale={IS} shimmer />
      <Lionel left={IL} top={IT} scale={IS} t={t} start={4} />
      <DivPill x={1020} y={290} n={8} start={wd(scene, 0, 'eight')} />
      <NumPill x={1000} y={650} start={wd(scene, 0, 'haul')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const ex = wd(scene, 1, 'fifty-eight');
  const pulses = [wd(scene, 2, 'six'), wd(scene, 2, 'seven'), wd(scene, 2, 'eight', 1), wd(scene, 2, 'nine'), wd(scene, 2, 'ten')];
  return (
    <>
      <Road left={IL + (60 - IL) * k} top={IT + (115 - IT) * k} scale={IS + (0.5 - IS) * k} tiles={['1', '5', '8']} reveal={{ 0: ex, 1: ex + 6, 2: ex + 12 }} />
      <DivPill x={400} y={135} n={8} size={80} start={wd(scene, 2, 'divisible')} />
      <QCard y={300} w={1800} sz={50} start={18} m1={wd(scene, 1, 'three-digit')} m2={wd(scene, 1, 'increase')} m3={ex} m4={wd(scene, 2, 'divisible')} />
      <ChoiceRow x={120} y={520} size={56} start={26} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const z = wd(scene, 1, 'zero', 1);
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={330} size={48} />
      <Label x={100} y={440} center={false} size={50} color={C.muted} start={4}>What we know</Label>
      <Chip x={100} y={510} start={wd(scene, 0, 'increasing')} color={VIO} soft size={50}>each digit bigger than the one before</Chip>
      <Chip x={100} y={610} start={wd(scene, 0, 'no')} color={VIO} soft size={50}>so no digit repeats</Chip>
      <Chip x={100} y={710} start={wd(scene, 1, 'zero')} color={GRN} soft size={50}>no 0: it could only go first</Chip>
      <Road left={1280} top={500} scale={0.85} zero={[z, wd(scene, 1, 'start'), at(scene, 1) + scene.lines[1].frames + 40]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={450} size={48} />
    <Road left={100} top={560} scale={0.6} tiles={['?', '?', '?']} />
    <DivPill x={440} y={600} n={8} size={80} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list by hundreds digit ----------
const Odo: React.FC<{ x: number; y: number; steps: [number, number][] }> = ({ x, y, steps }) => {
  const f = useCurrentFrame();
  if (f < steps[0][0]) return null;
  let k = 0;
  steps.forEach(([s], i) => { if (f >= s) k = i; });
  const cur = String(steps[k][1]);
  const prev = String(steps[Math.max(0, k - 1)][1]);
  const p = k === 0 ? 1 : ease(f, steps[k][0], 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(f, steps[0][0], 8) }}>
      {cur.split('').map((d, i) => {
        const changing = d !== prev[i] && p < 1;
        return (
          <div key={i} style={{ width: 112, height: 150, borderRadius: 20, background: NAVY, overflow: 'hidden', position: 'relative', color: '#fff', fontSize: 112, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>
            {changing && <div style={{ position: 'absolute', left: 0, width: '100%', textAlign: 'center', lineHeight: '150px', top: -150 * p }}>{prev[i]}</div>}
            <div style={{ position: 'absolute', left: 0, width: '100%', textAlign: 'center', lineHeight: '150px', top: changing ? 150 * (1 - p) : 0 }}>{d}</div>
          </div>
        );
      })}
    </div>
  );
};

const Ones: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const GX = [860, 1170, 1480];
  const GY = [150, 320, 490];
  const cell = (k: number) => ({ x: GX[k % 3], y: GY[Math.floor(k / 3)] });
  const steps: [number, number][] = [
    [wd(scene, 1, 'twenty-eight'), 128], [wd(scene, 2, 'thirty-six'), 136], [wd(scene, 2, 'forty-four'), 144],
    [wd(scene, 3, 'fifty-two'), 152], [wd(scene, 3, 'sixty'), 160], [wd(scene, 3, 'sixty-eight'), 168],
    [wd(scene, 4, 'seventy-six'), 176], [wd(scene, 4, 'eighty-four'), 184], [wd(scene, 4, 'ninety-two'), 192],
  ];
  const c0 = cell(0), c1 = cell(1), c2 = cell(2), c3 = cell(3), c4 = cell(4), c5 = cell(5), c6 = cell(6), c7 = cell(7), c8 = cell(8);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={260} y={290} w={1400} h={260} start={0} color={VIO} />
        <Label x={960} y={330} start={4} size={72} weight={900}>Organized list</Label>
        <Label x={960} y={430} start={wd(scene, 0, 'one')} size={64} weight={800} color={VIO}>one hundreds digit at a time</Label>
      </Win>
      <Road left={60} top={125} scale={0.5} tiles={['?', '?', '?']} start={L2} />
      <Label x={100} y={285} center={false} size={60} weight={900} start={wd(scene, 1, 'hundreds')}>Hundreds digit <span style={{ color: VIO }}>1</span></Label>
      <Seq x={100} y={390} size={56} parts={[['smallest rising:', wd(scene, 1, 'smallest')], ['123', wd(scene, 1, 'twenty-three'), GRN]]} />
      <Odo x={100} y={520} steps={steps} />
      <Chip x={500} y={555} start={wd(scene, 1, 'eight', 0, 0)} color={GRN} size={56}>+8</Chip>
      {/* L3 */}
      <NC {...c0} start={wd(scene, 2, 'twenty-eight')} n="128" markAt={wd(scene, 2, 'rises')} />
      <NC {...c1} start={wd(scene, 2, 'thirty-six')} n="136" markAt={wd(scene, 2, 'rises', 1)} />
      <NC {...c2} start={wd(scene, 2, 'forty-four')} n="144" kind="bad" red={[1, 2]} markAt={wd(scene, 2, 'repeats')} />
      <Label x={c2.x} y={c2.y + 86} center={false} size={50} color={RED} start={wd(scene, 2, 'repeats')}>repeat</Label>
      {/* L4 */}
      <NC {...c3} start={wd(scene, 3, 'fifty-two')} n="152" kind="bad" red={[1, 2]} markAt={wd(scene, 3, 'go')} />
      <NC {...c4} start={wd(scene, 3, 'sixty')} n="160" kind="bad" red={[1, 2]} markAt={wd(scene, 3, 'go')} />
      <Label x={c4.x} y={c4.y + 86} center={false} size={50} color={RED} start={wd(scene, 3, 'down')}>goes down</Label>
      <NC {...c5} start={wd(scene, 3, 'sixty-eight')} n="168" markAt={wd(scene, 3, 'sixty-eight', 0, 6)} />
      {/* L5 */}
      <NC {...c6} start={wd(scene, 4, 'seventy-six')} n="176" kind="bad" red={[1, 2]} markAt={wd(scene, 4, 'go')} />
      <NC {...c7} start={wd(scene, 4, 'eighty-four')} n="184" kind="bad" red={[1, 2]} markAt={wd(scene, 4, 'go')} />
      <NC {...c8} start={wd(scene, 4, 'ninety-two')} n="192" kind="bad" red={[1, 2]} markAt={wd(scene, 4, 'go')} />
      <Label x={GX[1] + 95} y={GY[2] + 86} size={50} color={RED} start={wd(scene, 4, 'down')}>all go down</Label>
      <Chip x={860} y={690} start={wd(scene, 4, 'three')} color={OK} size={60}>1xx: 3</Chip>
    </>
  );
};

// ---------- solution 1: the other hundreds digits ----------
const Cnt: React.FC<{ y: number; n: string; start: number; pulse?: number }> = ({ y, n, start, pulse }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <div style={{ position: 'absolute', left: 1760, top: y - 2, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', background: n === '–' ? '#fff' : OK, border: `5px solid ${pl > 0.05 ? AMB : n === '–' ? '#cfd4e2' : OK}`, color: n === '–' ? MET : '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start)) * (1 + 0.22 * pl)})` }}>{n}</div>
  );
};
const Rest: SceneComponent = ({ scene }) => {
  const Y = { r1: 122, r2: 212, fade: 292, r3: 385, r4: 470, r5: 555, r67: 640, sum: 745 };
  const rl = (y: number, t: string, start: number, color = VIO) => <Label x={60} y={y} center={false} size={56} weight={900} color={color} start={start}>{t}</Label>;
  const end = lineEnd(scene, 8);
  const cp = [0, 31, 62, 89, 107].map((d) => wd(scene, 7, 'three', 0, d));
  void cp;
  const pulses = [wd(scene, 7, 'three'), wd(scene, 7, 'two'), wd(scene, 7, 'one'), wd(scene, 7, 'one', 1), wd(scene, 7, 'one', 2)];
  const rng = (y: number, a: string, sa: number, b: string, sb: number) => <Seq x={250} y={y} size={56} weight={800} color={C.muted} gap={10} parts={[[a, sa], ['– ' + b, sb]]} />;
  return (
    <>
      {/* collapsed 1xx */}
      {rl(Y.r1, '1xx', 0)}
      <NC x={700} y={Y.r1} start={0} n="128" size={50} /><NC x={910} y={Y.r1} start={0} n="136" size={50} /><NC x={1120} y={Y.r1} start={0} n="168" size={50} />
      <Cnt y={Y.r1} n="3" start={0} pulse={pulses[0]} />
      {/* L1-L2: 2xx */}
      {rl(Y.r2, '2xx', wd(scene, 0, 'two'))}
      {rng(Y.r2, '234', wd(scene, 0, 'thirty-four'), '289', wd(scene, 0, 'eighty-nine'))}
      {['240', '264', '272', '280', '288'].map((n, k) => (
        <NC key={n} x={250 + k * 205} y={Y.fade} start={wd(scene, 1, 'there') + k * 5} n={n} kind="fade" size={50} />
      ))}
      <NC x={700} y={Y.r2} start={wd(scene, 1, 'forty-eight')} n="248" markAt={wd(scene, 1, 'rise')} size={50} />
      <NC x={910} y={Y.r2} start={wd(scene, 1, 'fifty-six')} n="256" markAt={wd(scene, 1, 'rise')} size={50} />
      <Cnt y={Y.r2} n="2" start={wd(scene, 1, 'two', 2)} pulse={pulses[1]} />
      {/* L3: 3xx */}
      {rl(Y.r3, '3xx', wd(scene, 2, 'three'))}
      {rng(Y.r3, '345', wd(scene, 2, 'forty-five'), '389', wd(scene, 2, 'eighty-nine'))}
      <NC x={700} y={Y.r3} start={wd(scene, 2, 'sixty-eight')} n="368" markAt={wd(scene, 2, 'works')} size={50} />
      <Cnt y={Y.r3} n="1" start={wd(scene, 2, 'works')} pulse={pulses[2]} />
      {/* L4: 4xx */}
      {rl(Y.r4, '4xx', wd(scene, 3, 'four'))}
      {rng(Y.r4, '456', wd(scene, 3, 'fifty-six'), '489', wd(scene, 3, 'eighty-nine'))}
      <NC x={700} y={Y.r4} start={wd(scene, 3, 'fifty-six', 1)} n="456" bounce={wd(scene, 3, 'itself')} markAt={wd(scene, 3, 'itself')} size={50} />
      <Cnt y={Y.r4} n="1" start={wd(scene, 3, 'works')} pulse={pulses[3]} />
      {/* L5: 5xx */}
      {rl(Y.r5, '5xx', wd(scene, 4, 'five'))}
      {rng(Y.r5, '567', wd(scene, 4, 'sixty-seven'), '589', wd(scene, 4, 'eighty-nine'))}
      <NC x={700} y={Y.r5} start={wd(scene, 4, 'sixty-eight')} n="568" markAt={wd(scene, 4, 'sixty-eight', 0, 6)} size={50} />
      <Cnt y={Y.r5} n="1" start={wd(scene, 4, 'sixty-eight', 0, 16)} pulse={pulses[4]} />
      {/* L6-L7: 6xx / 7xx */}
      {rl(Y.r67, '6xx 7xx', wd(scene, 5, 'seven'))}
      {[['678', wd(scene, 5, 'eight')], ['679', wd(scene, 5, 'nine')], ['689', wd(scene, 5, 'nine', 1)], ['789', wd(scene, 5, 'nine', 2)]].map(([n, s], k) => (
        <NC key={n} x={420 + k * 205} y={Y.r67} start={s as number} n={n as string} kind="bad" markAt={wd(scene, 6, 'multiple')} size={50} />
      ))}
      <Label x={1260} y={Y.r67 + 4} center={false} size={54} color={RED} start={wd(scene, 6, 'eight')}>÷ 8 ✗</Label>
      <Cnt y={Y.r67} n="–" start={wd(scene, 6, 'eight')} />
      {/* L8-L9: the sum */}
      <Seq x={100} y={Y.sum} size={72} parts={[['3', wd(scene, 7, 'three')], ['+ 2', wd(scene, 7, 'two')], ['+ 1', wd(scene, 7, 'one')], ['+ 1', wd(scene, 7, 'one', 1)], ['+ 1', wd(scene, 7, 'one', 2)], ['= 8', wd(scene, 8, 'eight'), OK]]} />
      <ChoiceRow x={1010} y={Y.sum - 6} size={48} start={wd(scene, 7, 'add')} greenAt={end} />
      <Confetti x={1400} y={Y.sum + 40} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: endings first ----------
const ENDS = ['24', '28', '36', '48', '56', '68'];
const ERY = (k: number) => 340 + k * 80;
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6), L12 = at(scene, 11);
  const f = useCurrentFrame();
  const eTok = ['twenty-four', 'twenty-eight', 'thirty-six', 'forty-eight', 'fifty-six', 'sixty-eight'];
  const tabAt = eTok.map((t) => wd(scene, 2, t));
  const glow = f >= wd(scene, 1, 'last');
  const evenAt = [wd(scene, 6, 'twenty-four'), 0, 0, wd(scene, 6, 'forty-eight'), wd(scene, 6, 'fifty-six'), 0];
  const oddAt = [0, wd(scene, 7, 'twenty-eight'), wd(scene, 7, 'thirty-six'), 0, 0, wd(scene, 7, 'sixty-eight')];
  const dig: [string, number][] = [
    ['none', wd(scene, 8, 'none')], ['', 0], ['', 0], ['2', wd(scene, 8, 'two')], ['2', wd(scene, 8, 'two', 1)], ['', 0],
  ];
  const cnts: [number, string, number][] = [[3, '1', wd(scene, 10, 'one')], [4, '2', wd(scene, 10, 'two')], [1, '1', wd(scene, 10, 'one', 1)], [2, '1', wd(scene, 10, 'one', 2)], [5, '3', wd(scene, 10, 'three')]];
  void dig;
  return (
    <>
      <Road left={60} top={125} scale={0.5} tiles={['?', '?', '?']} />
      {/* the two-part number: purple hundreds tile + teal ending block */}
      <div style={{ position: 'absolute', left: 1150, top: 120, display: 'flex', gap: 14, opacity: ease(f, 6, 10) * (1 - ease(f, L12 - 7, 7)) }}>
        <div style={{ width: 130, height: 130, borderRadius: 22, background: VT, border: `6px solid ${VIO}`, color: VIO, fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 130, height: 130, borderRadius: 22, background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}`, color: GRN, fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', boxShadow: glow ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${GRN}` : 'none' }}>?</div>
        ))}
      </div>
      <Label x={1120} y={262} center={false} size={50} color={VIO} start={6} end={L12}>hundreds</Label>
      <Label x={1440} y={262} center={false} size={50} color={GRN} start={wd(scene, 1, 'last')} end={L12}>last two digits</Label>
      {/* L1-L2 */}
      <Win from={0} to={L3}>
        <Seq x={100} y={400} size={68} parts={[['multiple of', wd(scene, 0, 'multiple')], ['8', wd(scene, 0, 'eight'), VIO], ['→ multiple of', wd(scene, 0, 'also')], ['4', wd(scene, 0, 'four'), GRN]]} />
        <Label x={100} y={540} center={false} w={1700} size={58} weight={800} start={wd(scene, 1, 'multiple')}>multiple of <span style={{ color: GRN }}>4</span> exactly when its last two digits make one</Label>
      </Win>
      {/* L3: the table of endings */}
      {ENDS.map((e, k) => <Chip key={e} x={140} y={ERY(k)} start={tabAt[k]} end={L12} color={GRN} size={52}>{e}</Chip>)}
      {/* L4: 12 and 16 */}
      <Win from={L4} to={L5}>
        <NC x={720} y={340} start={wd(scene, 3, 'twelve')} n="12" kind="fade" size={56} markAt={wd(scene, 3, 'out')} />
        <NC x={960} y={340} start={wd(scene, 3, 'sixteen')} n="16" kind="fade" size={56} markAt={wd(scene, 3, 'out')} />
        <Label x={720} y={450} center={false} size={52} color={RED} start={wd(scene, 3, 'no')}>front digit would be below 1</Label>
      </Win>
      {/* L5-L6 */}
      <Seq x={700} y={330} end={L7} size={72} parts={[['200 =', wd(scene, 4, 'two')], ['25 × 8', wd(scene, 4, 'twenty-five'), GRN]]} />
      <Label x={700} y={430} center={false} size={50} color={VIO} start={wd(scene, 4, 'even')} end={L7}>even hundreds: adds a multiple of 8</Label>
      <Seq x={700} y={540} end={L7} size={72} parts={[['100 =', wd(scene, 5, 'one')], ['96 + 4', wd(scene, 5, 'ninety-six'), GRN]]} />
      <Label x={700} y={640} center={false} size={50} color={AMB} start={wd(scene, 5, 'odd')} end={L7}>odd hundreds: adds 4 past a multiple of 8</Label>
      {/* L7-L8: labels in the table */}
      {ENDS.map((e, k) => (
        <div key={e}>
          {evenAt[k] > 0 && <Label x={320} y={ERY(k) + 8} center={false} size={50} color={VIO} start={evenAt[k]} end={L12}>multiple of 8 → EVEN</Label>}
          {oddAt[k] > 0 && <Label x={320} y={ERY(k) + 8} center={false} size={50} color={AMB} start={oddAt[k]} end={L12}>4 past a multiple of 8 → ODD</Label>}
        </div>
      ))}
      {/* L9-L10: the hundreds digits that fit (only the spoken digits) */}
      <Label x={1090} y={ERY(0) + 8} center={false} size={56} weight={900} color={MET} start={wd(scene, 8, 'none')} end={L12}>none</Label>
      <Seq x={1090} y={ERY(3) + 4} size={60} end={L12} parts={[['2', wd(scene, 8, 'two'), VIO]]} />
      <Seq x={1090} y={ERY(4) + 4} size={60} end={L12} parts={[['2,', wd(scene, 8, 'two', 1), VIO], ['4', wd(scene, 8, 'four'), VIO]]} />
      <Seq x={1090} y={ERY(1) + 4} size={60} end={L12} parts={[['1', wd(scene, 9, 'one'), VIO]]} />
      <Seq x={1090} y={ERY(2) + 4} size={60} end={L12} parts={[['1', wd(scene, 9, 'one', 1), VIO]]} />
      <Seq x={1090} y={ERY(5) + 4} size={60} end={L12} parts={[['1,', wd(scene, 9, 'one', 2), VIO], ['3,', wd(scene, 9, 'three'), VIO], ['5', wd(scene, 9, 'five'), VIO]]} />
      {/* L11: the count column */}
      {cnts.map(([row, n, s]) => (
        <Win key={row} from={s - 2} to={L12}>
          <div style={{ position: 'absolute', left: 1330, top: ERY(row) - 2, width: 76, height: 76, borderRadius: '50%', background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{n}</div>
        </Win>
      ))}
      <Win from={wd(scene, 10, 'eight')} to={L12}>
        <BadgeN x={1640} y={560} value="8" sub="again!" start={wd(scene, 10, 'eight')} />
      </Win>
      {/* L12 */}
      <Card x={260} y={380} w={1400} h={330} start={L12} color={VIO} />
      <Label x={960} y={420} start={wd(scene, 11, 'counting')} size={62} weight={900}>Counting up by 8 takes too long?</Label>
      <Label x={960} y={550} start={wd(scene, 11, 'sort')} size={68} weight={900} color={GRN}>Sort by the endings.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hdr = (x: number, y: number, t: string, s: number) => <Chip x={x} y={y} start={s} color={RED} size={56}>{t}</Chip>;
  const CELLS = [{ x: 60, y: 130 }, { x: 980, y: 130 }, { x: 60, y: 490 }, { x: 980, y: 490 }];
  const [A, B, D, E] = CELLS;
  const arrow = (x: number, y: number, s: number) => {
    const f = useCurrentFrame();
    const p = ease(f, s, 14);
    return (
      <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={200} height={54}>
        <polyline points="14,46 70,8" stroke={OK} strokeWidth={7} strokeLinecap="round" fill="none" />
        <polyline points="70,8 170,40" stroke={RED} strokeWidth={7} strokeLinecap="round" fill="none" />
        <polygon points="186,46 160,24 150,50" fill={RED} />
      </svg>
    );
  };
  return (
    <>
      <Grp from={0} dimAt={L[1]}>
        <Card x={A.x} y={A.y} w={880} h={340} start={0} />
        {hdr(A.x + 30, A.y + 22, 'A  6', wd(scene, 0, 'six'))}
        {[['1xx', 'numbers'], ['2xx', 'numbers'], ['3xx', 'three']].map(([n, w], k) => (
          <Chip key={n} x={A.x + 30 + k * 150} y={A.y + 128} start={wd(scene, 0, w, 0, k * 8)} color={VIO} soft size={50}>{n}</Chip>
        ))}
        <div style={{ position: 'absolute', left: A.x + 500, top: A.y + 118, width: 9, height: 90, borderRadius: 5, background: RED, opacity: ease(useCurrentFrame(), wd(scene, 0, 'three', 0, 4), 8) }} />
        {['4xx', '5xx'].map((n, k) => (
          <Chip key={n} x={A.x + 540 + k * 150} y={A.y + 128} start={wd(scene, 0, 'three', 0, 6)} color={MET} soft size={50}>{n}</Chip>
        ))}
        <Seq x={A.x + 30} y={A.y + 235} size={64} parts={[['3', wd(scene, 0, 'three', 1)], ['+ 2', wd(scene, 0, 'two')], ['+ 1', wd(scene, 0, 'one')], ['= 6', wd(scene, 0, 'one', 0, 12), RED]]} />
      </Grp>
      <Grp from={L[1]} dimAt={L[2]}>
        <Card x={B.x} y={B.y} w={880} h={340} start={L[1]} />
        {hdr(B.x + 30, B.y + 22, 'B  7', wd(scene, 1, 'seven'))}
        <NC x={B.x + 450} y={B.y + 128} start={wd(scene, 1, 'sixty-eight')} n="168" strikeAt={wd(scene, 1, 'sixty-eight', 0, 12)} />
        <NC x={B.x + 30} y={B.y + 128} start={wd(scene, 1, 'two')} n="152" kind="bad" red={[1, 2]} />
        <NC x={B.x + 240} y={B.y + 128} start={wd(scene, 1, 'two', 0, 6)} n="160" kind="bad" red={[1, 2]} />
        <Label x={B.x + 30} y={B.y + 225} center={false} size={52} color={RED} start={wd(scene, 1, 'down')}>both go down</Label>
      </Grp>
      <Grp from={L[2]} dimAt={L[3]}>
        <Card x={D.x} y={D.y} w={880} h={340} start={L[2]} />
        {hdr(D.x + 30, D.y + 22, 'D  9', wd(scene, 2, 'nine'))}
        <NC x={D.x + 30} y={D.y + 128} start={wd(scene, 2, 'forty-four')} n="144" kind="bad" red={[1, 2]} markAt={wd(scene, 2, 'repeated')} />
        <Label x={D.x + 30} y={D.y + 225} center={false} size={52} color={RED} start={wd(scene, 2, 'repeated')}>a repeat is not an increase</Label>
      </Grp>
      <Grp from={L[3]}>
        <Card x={E.x} y={E.y} w={880} h={340} start={L[3]} />
        {hdr(E.x + 30, E.y + 22, 'E  10', wd(scene, 3, 'ten'))}
        <NC x={E.x + 30} y={E.y + 170} start={wd(scene, 3, 'eighty-four')} n="184" kind="plain" />
        <NC x={E.x + 330} y={E.y + 170} start={wd(scene, 3, 'ninety-six')} n="296" kind="plain" />
        {arrow(E.x + 22, E.y + 112, wd(scene, 3, 'up'))}
        {arrow(E.x + 322, E.y + 112, wd(scene, 3, 'up'))}
        <Label x={E.x + 600} y={E.y + 180} center={false} size={52} color={RED} start={wd(scene, 3, 'then')}>up, then down</Label>
      </Grp>
    </>
  );
};

// ---------- variant ----------
const VTXT = 'How many three-digit numbers with increasing digits are divisible by 4?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={260} w={1800} sz={56} start={4} text={<>{VTXT}</>} />
    <Road left={300} top={500} scale={1} shimmer />
    <DivPill x={1000} y={560} n={4} start={wd(scene, 0, 'divisible')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={250} w={1240} sz={52} text={<>{VTXT}</>} />
    <Road left={100} top={540} scale={0.8} />
    <DivPill x={560} y={590} n={4} start={0} size={90} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const L4 = at(scene, 3);
  const CX = (k: number) => 150 + k * 290;
  const cTok: [string, string, number][] = [
    ['1', 'one', 0], ['1', 'one', 1], ['1, 2', 'two', 0], ['1, 2, 3', 'three', 0], ['1 – 4', 'four', 0], ['1 – 5', 'five', 0],
  ];
  const cn = ['1', '1', '2', '3', '4', '5'];
  return (
    <>
      <Win from={0} to={at(scene, 1)}>
        <Label x={100} y={300} center={false} size={56} color={VIO} start={wd(scene, 0, 'hundreds')}>any hundreds digit is fine</Label>
      </Win>
      <Seq x={100} y={410} size={76} parts={[['100 =', wd(scene, 0, 'one')], ['25 × 4', wd(scene, 0, 'twenty-five'), GRN]]} end={at(scene, 1)} />
      <Label x={960} y={225} size={56} weight={900} color={GRN} start={wd(scene, 1, 'six')}>6 endings</Label>
      {ENDS.map((e, k) => (
        <div key={e}>
          <Chip x={CX(k)} y={300} start={wd(scene, 1, 'six') + k * 5} color={GRN} size={52}>{e}</Chip>
          <Label x={CX(k) + 70} y={398} size={52} weight={900} color={VIO} start={wd(scene, 2, ['one', 'one', 'two', 'three', 'four', 'five'][k], k === 1 ? 1 : 0) - 0}>{cTok[k][1] ? cTok[k][0] : ''}</Label>
          <div style={{ position: 'absolute', left: CX(k) + 70 - 38, top: 478, width: 76, height: 76, borderRadius: '50%', background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= wd(scene, 2, ['one', 'one', 'two', 'three', 'four', 'five'][k], k === 1 ? 1 : 0) + 8 ? 1 : 0, transform: `scale(${f >= wd(scene, 2, ['one', 'one', 'two', 'three', 'four', 'five'][k], k === 1 ? 1 : 0) + 8 ? Math.min(1.1, pop(f, wd(scene, 2, ['one', 'one', 'two', 'three', 'four', 'five'][k], k === 1 ? 1 : 0) + 8)) : 0})` }}>{cn[k]}</div>
        </div>
      ))}
      <Seq x={150} y={640} size={76} parts={[['1', wd(scene, 3, 'one')], ['+ 1', wd(scene, 3, 'one', 1)], ['+ 2', wd(scene, 3, 'two')], ['+ 3', wd(scene, 3, 'three')], ['+ 4', wd(scene, 3, 'four')], ['+ 5', wd(scene, 3, 'five')], ['= 16', wd(scene, 4, 'sixteen'), OK]]} />
      <BadgeN x={1690} y={720} value="16" sub="numbers" start={wd(scene, 4, 'sixteen', 0, 0)} />
      <Confetti x={1690} y={720} start={end} seed={9} />
      <Chime start={end} />
      {L4 > 0 && null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 740, top: 140, display: 'flex', gap: 14, opacity: ease(f, 4, 10) }}>
          <div style={{ width: 130, height: 130, borderRadius: 22, background: VT, border: `6px solid ${VIO}`, color: VIO, fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
          {[0, 1].map((i) => (
            <div key={i} style={{ width: 130, height: 130, borderRadius: 22, background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}`, color: GRN, fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
          ))}
        </div>
        <Label x={960} y={380} size={66} weight={900} color={GRN} start={wd(scene, 0, 'multiple')}>A multiple of 8 ends in a multiple of 4.</Label>
        <Label x={960} y={500} size={66} weight={900} color={VIO} start={wd(scene, 0, 'then')}>Then odd or even hundreds settles it.</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Road left={420} top={200} scale={1.3} shimmer={false} />
        <Lionel left={420} top={200} scale={1.3} t={1} start={L2} />
        <Chip x={1240} y={300} start={wd(scene, 1, 'eight')} color={OK} size={60}>8 uphill numbers</Chip>
        <NumPill x={1130} y={520} start={wd(scene, 1, 'did')} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ones': Ones,
  'sol1-rest': Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the uphill road with "?" tiles and a ÷ 8 badge. No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Go Uphill?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 20, top: 40, transformOrigin: '0 0', transform: 'scale(1.3)' }}>
        <RoadBase tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} shimmer={1} />
      </div>
      <div style={{ position: 'absolute', left: 150, top: 440, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 8</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Tex;
void T;
