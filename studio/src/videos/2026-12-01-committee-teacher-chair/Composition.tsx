import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-committee-teacher-chair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GOLD = '#f5a524';
const TEAL = '#14a3b8';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json); skip = word within the phrase, nth = which occurrence. */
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

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

/** Step through values at the given frames with a short slide (and a hop arc 0..1 while moving). */
const stepPos = (f: number, times: number[], vals: number[], dur = 6): [number, number] => {
  let v = vals[0];
  let arc = 0;
  for (let k = 1; k < vals.length; k++) {
    if (f >= times[k]) v = vals[k];
    else if (f > times[k] - dur) {
      const p = ease(f, times[k] - dur, dur);
      v = vals[k - 1] + (vals[k] - vals[k - 1]) * p;
      arc = Math.sin(Math.PI * p);
      break;
    } else break;
  }
  return [v, arc];
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === 0 && typeof t !== 'string' ? color : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Bdg: React.FC<{ x: number; y: number; value: string; start: number; d?: number; end?: number }> = ({ x, y, value, start, d = 190, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? d * 0.4 : d * 0.5, fontWeight: 900, transform: `scale(${s})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 12px 30px rgba(33, 196, 93, 0.30)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- people tokens, seats, crown ----------
type Kind = 'T' | 'P' | 'B' | 'G';
const COLK: Record<Kind, string> = { T: GRN, P: VIO, B: TEAL, G: AMB };
const Tok: React.FC<{ x: number; y: number; k: Kind; size?: number; start?: number; end?: number; grey?: boolean; ring?: string; glyph?: number; txt?: string; op?: number }> = ({
  x, y, k, size = 76, start = 0, end = INF, grey = false, ring, glyph = 1, txt, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  const col = COLK[k];
  const outline = k === 'B';
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box',
      background: grey ? '#d9dce6' : outline ? '#fff' : col, border: outline ? `6px solid ${grey ? '#b3b9c8' : col}` : 'none',
      color: grey ? '#9aa1b3' : outline ? col : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1,
      transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * op,
      boxShadow: ring ? `0 0 0 7px ${ring}` : '0 3px 10px rgba(30,40,80,0.16)' }}>
      <span style={{ opacity: glyph }}>{txt ?? k}</span>
    </div>
  );
};

const Seat: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number; color?: string }> = ({ x, y, size = 96, start = 0, end = INF, color = '#b3b9c8' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${color}`, background: 'rgba(255,255,255,0.7)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Crown: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number; color?: string; op?: number; strike?: boolean }> = ({ x, y, size = 72, start = 0, end = INF, color = GOLD, op = 1, strike = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.375, width: size, height: size * 0.75, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * op }}>
      <svg width={size} height={size * 0.75} viewBox="0 0 64 48">
        <path d="M4 42 L4 12 L19 25 L32 6 L45 25 L60 12 L60 42 Z" fill={color} stroke="#c47f0a" strokeWidth={2} strokeLinejoin="round" />
        <circle cx={4} cy={11} r={4} fill={color} /><circle cx={32} cy={5} r={4} fill={color} /><circle cx={60} cy={11} r={4} fill={color} />
        {strike && <line x1={0} y1={44} x2={64} y2={4} stroke={RED} strokeWidth={6} strokeLinecap="round" />}
      </svg>
    </div>
  );
};

const Star: React.FC<{ x: number; y: number; size?: number; start: number; end?: number }> = ({ x, y, size = 80, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? 30 : 13;
    return `${32 + r * Math.cos(a)},${32 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
      <svg width={size} height={size} viewBox="0 0 64 64"><polygon points={pts} fill={GOLD} stroke="#c47f0a" strokeWidth={2} strokeLinejoin="round" /></svg>
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, 'committee of 5')} is chosen from {mk(m2, '6 teachers')} and {mk(m3, '4 parents')}. It must include {mk(m4, 'at least 2 parents')}, and {mk(m5, 'one of the teachers on it is named chair')}. How many ways can this be done?
    </div>
  );
};
const CHOICES = ['186', '336', '480', '486', '930'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.9, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const POOL: Kind[] = ['T', 'T', 'T', 'T', 'T', 'T', 'P', 'P', 'P', 'P'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'one teacher');
  const b = wf(scene, 0, 'show');
  const bob = ease(f, a, 18);
  const wob = Math.sin((f - a) / 5) * 8 * (f >= a ? 1 - ease(f, b + 10, 20) : 0);
  const cx = lerp(960, 760, bob);
  const cy = lerp(440, 405, bob) + wob;
  return (
    <>
      {POOL.map((k, i) => <Tok key={i} x={510 + 100 * i} y={290} k={k} start={i * 2} />)}
      {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={720 + 120 * i} y={590} start={4} />)}
      <Crown x={cx} y={cy} size={110} start={6} />
      <Label x={1090} y={400} start={8} end={b + 20} size={90} color={GOLD} weight={900}>?</Label>
      <Chip x={960} y={700} center start={wf(scene, 0, 'five')} color={VIO} soft size={56}>5 helpers</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const sz = lerp(76, 44, k);
  const pulses = [wf(scene, 3, 'one'), wf(scene, 3, 'three'), wf(scene, 3, 'four'), wf(scene, 3, 'four', 0, 0, 1), wf(scene, 3, 'nine')];
  return (
    <>
      {POOL.map((kd, i) => <Tok key={i} x={960 + (i - 4.5) * lerp(100, 56, k)} y={lerp(290, 150, k)} k={kd} size={sz} glyph={Math.max(0, Math.min(1, (sz - 58) / 12))} start={-20} />)}
      <QCard y={215} w={1800} sz={50}
        m1={wf(scene, 1, 'committee of five')} m2={wf(scene, 1, 'six teachers')} m3={wf(scene, 1, 'four parents')}
        m4={wf(scene, 2, 'at least two parents')} m5={wf(scene, 2, 'one of the teachers')} />
      <ChoiceRow x={120} y={510} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={392} size={48} />
      <Label x={100} y={545} center={false} start={wf(scene, 0, 'at least two')} size={54}>At least 2 parents → 2 or more of the 4</Label>
      {[0, 1, 2, 3].map((i) => <Tok key={i} x={1380 + 110 * i} y={572} k="P" start={wf(scene, 0, 'four parents', 0, i * 5)} />)}
      <Tok x={140} y={690} k="T" start={wf(scene, 1, 'the chair must')} />
      <Crown x={140} y={642} size={64} start={wf(scene, 1, 'chair must', 0, 8)} />
      <Label x={230} y={660} center={false} start={wf(scene, 1, 'chair must')} size={54}>Chair = a teacher ON the committee</Label>
      <Label x={100} y={765} center={false} start={wf(scene, 1, 'so we pick')} size={54} color={VIO}>pick members, then the chair</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    {POOL.map((k, i) => <Tok key={i} x={140 + 100 * i} y={700} k={k} start={i * 2} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: cases ----------
const CaseCard: React.FC<{ x: number; y: number; w?: number; h?: number; title: string; nP: number; nT: number; start: number; pStart: number; tStart: number; labelOn?: boolean; end?: number; dim?: number; struck?: number; sl?: number }> = ({
  x, y, w = 540, h = 330, title, nP, nT, start, pStart, tStart, labelOn = true, end = INF, dim = 1, struck = INF, sl = -60,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const step = 98;
  const sx = (i: number) => x + w / 2 + (i - 2) * step;
  const slide = (1 - ease(f, start, 14)) * sl;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * dim, transform: `translateX(${slide}px)` }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Label x={x + w / 2} y={y + 20} start={start} size={58} weight={900} color={VIO}>{title}</Label>
      {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={sx(i)} y={y + 175} size={86} start={start} />)}
      {Array.from({ length: nP }, (_, i) => <Tok key={'p' + i} x={sx(i)} y={y + 175} k="P" size={70} start={pStart + i * 6} />)}
      {Array.from({ length: nT }, (_, i) => <Tok key={'t' + i} x={sx(nP + i)} y={y + 175} k="T" size={70} start={tStart + i * 6} />)}
      {labelOn && (
        <div style={{ position: 'absolute', left: x, width: w, top: y + 245, textAlign: 'center', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ color: VIO, opacity: ease(f, pStart, 8) }}>{nP} P</span>
          <span style={{ opacity: ease(f, tStart, 8) }}> + <span style={{ color: GRN }}>{nT} T</span></span>
        </div>
      )}
      <Strike x={x + 60} y={y + 64} w={w - 120} start={struck} rot={-3} />
    </div>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w1 = wf(scene, 0, 'two'), w2 = wf(scene, 0, 'three'), w3 = wf(scene, 0, 'four');
  return (
    <>
      <CaseCard x={120} y={160} title="2 parents" nP={2} nT={3} start={w1} pStart={wf(scene, 2, 'two parents')} tStart={wf(scene, 2, 'leave three', 1)} />
      <CaseCard x={690} y={160} title="3 parents" nP={3} nT={2} start={w2} pStart={wf(scene, 2, 'three leave')} tStart={wf(scene, 2, 'leave two', 1)} />
      <CaseCard x={1260} y={160} title="4 parents" nP={4} nT={1} sl={60} start={w3} pStart={wf(scene, 2, 'four leave')} tStart={wf(scene, 2, 'leave one', 1)} />
      <CaseCard x={690} y={560} h={240} title="5 parents" nP={5} nT={0} labelOn={false} start={L2 + 2} pStart={L2 + 8} tStart={INF} end={L3} dim={0.55} struck={wf(scene, 1, "can't")} />
      <Chip x={1250} y={650} start={wf(scene, 1, 'only four')} end={L3} color={RED} size={54}>only 4 parents</Chip>
    </>
  );
};

/** Header for a case scene: tag + the case's seats. */
const CaseHead: React.FC<{ tag: string; nP: number; nT: number; start: number }> = ({ tag, nP, nT, start }) => (
  <>
    <Chip x={60} y={135} start={start} color={VIO} size={54}>{tag}</Chip>
    {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={960 + (i - 2) * 92} y={168} size={76} start={start} />)}
    {[0, 1, 2, 3, 4].map((i) => <Tok key={'k' + i} x={960 + (i - 2) * 92} y={168} k={i < nP ? 'P' : 'T'} size={64} start={start + 4 + i * 3} />)}
  </>
);

const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number }> = ({ x, y, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 100, top: y - 40, width: 200, height: 80, borderRadius: 999, background: '#fff', border: `4px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{a}</div>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{b}</div>
    </div>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const PAIRS: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
  const six = wf(scene, 0, 'six');
  const l1 = (p: string, sk = 0, n = 0) => wf(scene, 1, p, sk, 0, n);
  const hop = [wf(scene, 2, 'any of'), wf(scene, 2, 'the three', 1), wf(scene, 2, 'be chair')];
  const seatX = [700, 820, 940];
  return (
    <>
      <CaseHead tag="2 parents" nP={2} nT={3} start={0} />
      {/* L1: the parents and their 6 pairs */}
      {[1, 2, 3, 4].map((n, i) => <Tok key={n} x={640 + 110 * i} y={330} k="P" txt={String(n)} start={wf(scene, 0, 'four parents', 0, i * 5)} end={L2} />)}
      <Label x={1170} y={305} center={false} start={wf(scene, 0, 'four parents')} end={L2} color={VIO}>4 parents</Label>
      {PAIRS.map(([a, b], i) => <PairChip key={i} x={300 + 266 * i} y={470} a={a} b={b} start={six + i * 8} end={L2} />)}
      <Label x={960} y={560} start={wf(scene, 0, 'different pairs')} end={L2} size={60} weight={900}>6 different pairs</Label>
      {/* L2-L4: the three teachers */}
      {[0, 1, 2, 3, 4, 5].map((i) => <Tok key={i} x={560 + 110 * i} y={300} k="T" start={wf(scene, 1, 'the six teachers', 1, i * 4)} end={L4} />)}
      <Label x={1290} y={280} center={false} start={l1('three of')} end={L4} color={GRN}>pick 3 of the 6</Label>
      <Label x={190} y={385} center={false} start={l1('in order')} end={L3} size={50} color={C.muted}>teachers in order</Label>
      <Eq x={190} y={450} end={L4} parts={[['6', l1('six', 0, 1)], [T`\times 5`, l1('five')], [T`\times 4`, l1('four')], [T`= 120`, l1('one hundred twenty')]]} lastColor={VIO} />
      <Label x={190} y={535} center={false} start={wf(scene, 2, 'group of three')} end={L4} size={50} color={C.muted}>groups of 3</Label>
      <Eq x={190} y={600} end={L4} parts={[[T`120 \div 6`, wf(scene, 2, 'in six orders', 1)], [T`= 20`, wf(scene, 2, 'twenty groups')]]} lastColor={VIO} />
      {/* L3: crown hops over 3 spots */}
      {[0, 1, 2].map((i) => <Seat key={i} x={seatX[i] + 520} y={730} size={96} start={wf(scene, 2, 'any of')} end={L4} />)}
      {[0, 1, 2].map((i) => <Tok key={'c' + i} x={seatX[i] + 520} y={730} k="T" start={wf(scene, 2, 'any of')} end={L4} />)}
      <CrownHop hop={hop} xs={seatX.map((x) => x + 520)} y={665} end={L4} />
      {/* L4 */}
      <Eq x={960} y={420} center parts={[['6', wf(scene, 3, 'six')], [T`\times 20`, wf(scene, 3, 'twenty')], [T`\times 3`, wf(scene, 3, 'three')], [T`= 360`, wf(scene, 3, 'three hundred sixty')]]} size={96} lastColor={OK} />
      <Bdg x={1560} y={640} value="360" start={wf(scene, 3, 'three hundred sixty')} />
    </>
  );
};

/** A crown that hops between x positions at the given frames, leaving faint ghosts. */
const CrownHop: React.FC<{ hop: number[]; xs: number[]; y: number; end?: number; size?: number }> = ({ hop, xs, y, end = INF, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < hop[0] - 6 || f >= end) return null;
  const [x, arc] = stepPos(f, hop, xs, 8);
  return (
    <>
      {xs.map((gx, i) => (i < xs.length && f >= hop[i] + 8 && gx !== x ? <Crown key={i} x={gx} y={y} size={size} op={0.25} /> : null))}
      <Crown x={x} y={y - arc * 36} size={size} start={hop[0] - 6} end={end} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const home = wf(scene, 0, 'pick which');
  const gs = [home, home + 12, home + 24, home + 36];
  return (
    <>
      <CaseHead tag="3 parents" nP={3} nT={2} start={wf(scene, 0, 'three parents')} />
      {[1, 2, 3, 4].map((n, i) => {
        const g = f >= gs[i] && f < gs[i] + 12;
        return <Tok key={n} x={560 + 200 * i} y={400} k="P" txt={String(n)} size={96} start={wf(scene, 0, 'pick which')} end={L2} grey={g} />;
      })}
      <Label x={960} y={480} start={wf(scene, 0, 'stays home')} end={L2} size={56} color={C.muted}>one stays home</Label>
      <Chip x={960} y={600} center start={wf(scene, 0, 'four ways')} end={L2} color={VIO} size={60}>4 ways</Chip>
      {/* L2 */}
      {[0, 1, 2, 3, 4, 5].map((i) => <Tok key={i} x={560 + 110 * i} y={300} k="T" start={wf(scene, 1, 'six teachers', 0, i * 4)} />)}
      <Eq x={95} y={325} center={false} parts={[['6', wf(scene, 1, 'six times')], [T`\times 5`, wf(scene, 1, 'five')], [T`\div 2`, wf(scene, 1, 'halved')], [T`= 15`, wf(scene, 1, 'halved', 0, 12)]]} size={72} color={GRN} />
      <Label x={190} y={445} center={false} start={wf(scene, 1, 'either one')} size={56}>chair: either one → 2</Label>
      <Eq x={190} y={560} center={false} parts={[['4', wf(scene, 1, 'four times')], [T`\times 15`, wf(scene, 1, 'fifteen', 0, 0, 1)], [T`\times 2`, wf(scene, 1, 'two')], [T`= 120`, wf(scene, 1, 'one hundred twenty')]]} size={96} lastColor={OK} />
      <Bdg x={1560} y={640} value="120" start={wf(scene, 1, 'one hundred twenty')} />
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = wf(scene, 1, 'that one');
  const e = ease(f, drop, 22);
  const chairIdx = 2;
  const tx = (i: number) => 600 + 130 * i;
  // seat row (5 seats): 4 parents + 1 empty at x = 560..1080
  const sx = (i: number) => 560 + 130 * i;
  return (
    <>
      <Chip x={60} y={135} start={0} color={VIO} size={54}>4 parents</Chip>
      {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={sx(i)} y={290} size={100} start={0} />)}
      {[0, 1, 2, 3].map((i) => <Tok key={i} x={sx(i)} y={290} k="P" start={wf(scene, 0, 'all four parents', 0, i * 5)} />)}
      <Label x={sx(4)} y={205} start={wf(scene, 0, 'one seat')} end={wf(scene, 1, 'chair')} size={52} color={AMB} weight={900}>?</Label>
      <Chip x={1280} y={255} start={wf(scene, 0, 'one seat')} color={AMB} soft size={54}>1 seat</Chip>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const chair = i === chairIdx;
        return <Tok key={i} x={chair ? lerp(tx(i), sx(4), e) : tx(i)} y={chair ? lerp(540, 290, e) : 540} k="T" start={wf(scene, 0, 'six teachers', 0, i * 5)} op={chair ? 1 : 1 - 0.7 * e} />;
      })}
      <Label x={960} y={625} start={wf(scene, 0, 'six teachers')} color={GRN} size={56}>6 teachers could take it</Label>
      <Crown x={sx(4)} y={lerp(170, 205, ease(f, wf(scene, 1, 'chair'), 12))} size={72} start={wf(scene, 1, 'chair')} />
      <Eq x={190} y={720} parts={[['6', wf(scene, 1, 'six')], [T`\times 1`, wf(scene, 1, 'times one')], [T`= 6`, wf(scene, 1, 'is six')]]} size={80} lastColor={OK} />
      <Bdg x={1560} y={640} value="6" start={wf(scene, 1, 'is six')} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = ease(f, wf(scene, 0, 'the total'), 24);
  const tIs = wf(scene, 0, 'the total');
  const bx = [lerp(360, 560, sl), lerp(960, 960, sl), lerp(1560, 1360, sl)];
  const t360 = wf(scene, 0, 'three hundred sixty'), t120 = wf(scene, 0, 'one hundred twenty'), t6 = wf(scene, 0, 'six');
  return (
    <>
      <Bdg x={bx[0]} y={300} value="360" start={t360} d={200} />
      <Bdg x={bx[1]} y={300} value="120" start={t120} d={200} />
      <Bdg x={bx[2]} y={300} value="6" start={t6} d={200} />
      <Label x={360} y={420} start={t360} size={50} color={C.muted} end={tIs + 8}>2 parents</Label>
      <Label x={960} y={420} start={t120} size={50} color={C.muted} end={tIs + 8}>3 parents</Label>
      <Label x={1560} y={420} start={t6} size={50} color={C.muted} end={tIs + 8}>4 parents</Label>
      <Label x={760} y={255} start={tIs} size={96} weight={900}>+</Label>
      <Label x={1160} y={255} start={tIs} size={96} weight={900}>+</Label>
      <Label x={1620} y={255} start={tIs + 8} size={96} weight={900}>=</Label>
      <Eq x={960} y={500} center parts={[[T`= 486`, at(scene, 1)]]} size={140} color={OK} />
      <ChoiceRow x={150} y={720} size={52} greenAt={at(scene, 1) + 4} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const px = (i: number) => 510 + 100 * i;
  const crownAt = wf(scene, 0, 'crown the');
  const hop = [0, 0, 0, 0, 0, 0].map((_, i) => wf(scene, 0, 'any of') + 7 * i);
  const [hx, harc] = stepPos(f, hop, [0, 1, 2, 3, 4, 5].map(px), 7);
  const mv = L1 + 6;
  const e = ease(f, mv, 24);
  const chairX = lerp(px(5), 480, e), chairY = lerp(300, 560, e);
  const crownX = f < mv ? hx : chairX;
  const crownY = (f < mv ? 232 - harc * 36 : lerp(232, chairY - 70, e)) - (1 - ease(f, crownAt, 10)) * 120;
  const ghosts = [0, 1, 2, 3, 4].filter((i) => f >= hop[i] + 8 && f < mv - 6 && Math.abs(hx - px(i)) > 4);
  const seatsAt = L1 + 4;
  return (
    <>
      {/* L1: seats */}
      <Seat x={480} y={560} size={110} start={mv} end={L3} color={GOLD} />
      <Label x={480} y={640} start={mv + 8} end={L3} size={52} color={GOLD} weight={900}>chair</Label>
      {[0, 1, 2, 3].map((i) => <Seat key={i} x={700 + 120 * i} y={560} start={seatsAt} end={L3} />)}
      {POOL.map((k, i) => {
        if (i === 5) return <Tok key={i} x={chairX} y={chairY} k="T" start={i * 2} end={L3} />;
        const m = i < 5 ? i : i - 1;
        return <Tok key={i} x={lerp(px(i), 960 + (m - 4) * 100, e)} y={300} k={k} start={i * 2} end={L3} />;
      })}
      {ghosts.map((i) => <Crown key={i} x={px(i)} y={232} size={64} op={0.28} />)}
      <Crown x={crownX} y={crownY} size={76} start={crownAt} end={L3} />
      <Chip x={1500} y={255} start={wf(scene, 0, 'six')} end={L1 + 4} color={GOLD} size={64}>× 6</Chip>
      <Chip x={1250} y={535} start={wf(scene, 1, 'four more seats')} end={L3} color={VIO} soft size={54}>4 more seats</Chip>
      <Label x={760} y={190} start={wf(scene, 1, 'five teachers')} end={L2} color={GRN} size={52}>5 teachers</Label>
      <Label x={1210} y={190} start={wf(scene, 1, 'four parents')} end={L2} color={VIO} size={52}>4 parents</Label>
      <Chip x={1500} y={255} start={wf(scene, 1, 'nine people')} end={L2} color={AMB} soft size={54}>9 left</Chip>
      {/* L2-L6: header */}
      <Label x={800} y={140} start={wf(scene, 2, 'two or more')} end={L7} size={54}>need 2 or more parents in 4 seats</Label>
      <Chip x={1420} y={122} start={wf(scene, 2, 'subtract')} end={L7} color={VIO} size={56}>all − bad</Chip>
      {/* L3: any 4 of 9 */}
      <Win from={L3} to={L7}>
        <Eq x={120} y={250} parts={[[W('any 4 of 9:'), wf(scene, 3, 'any four')], ['9', wf(scene, 3, 'nine times')], [T`\times 8`, wf(scene, 3, 'eight')], [T`\times 7`, wf(scene, 3, 'seven')], [T`\times 6`, wf(scene, 3, 'six')], [T`\div 24`, wf(scene, 3, 'twenty-four')], [T`= 126`, wf(scene, 3, 'one hundred twenty-six')]]} size={68} />
        <Label x={1330} y={265} center={false} start={wf(scene, 3, 'orders')} size={50} color={C.muted}>24 = orders of 4</Label>
      </Win>
      {/* L4: no parents */}
      <Win from={L4} to={L7}>
        <Eq x={120} y={360} parts={[[W('no parents: 4 of 5 teachers ='), wf(scene, 4, 'no parents')], ['5', wf(scene, 4, 'five ways')]]} size={68} color={RED} />
        <Chip x={1560} y={355} start={wf(scene, 4, 'no parents')} color={RED} soft size={56}>bad</Chip>
      </Win>
      {/* L5: exactly one parent */}
      <Win from={L5} to={L7}>
        <Eq x={120} y={470} parts={[[W('1 parent:'), wf(scene, 5, 'exactly one')], ['4', wf(scene, 5, 'four choices')], [T`\times 10`, wf(scene, 5, 'ten')], [T`= 40`, wf(scene, 5, 'forty')]]} size={68} color={RED} />
        <Label x={850} y={485} center={false} start={wf(scene, 5, 'leaving out')} size={50} color={C.muted}>10 = pairs left out</Label>
        <Chip x={1560} y={465} start={wf(scene, 5, 'forty')} color={RED} soft size={56}>bad</Chip>
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <Eq x={120} y={600} parts={[['126', wf(scene, 6, 'one hundred twenty-six')], [T`- 5`, wf(scene, 6, 'five')], [T`- 40`, wf(scene, 6, 'forty')], [T`= 81`, wf(scene, 6, 'eighty-one')]]} size={68} />
        <Eq x={120} y={710} parts={[['6', wf(scene, 6, 'six chairs')], [T`\times 81`, wf(scene, 6, 'eighty-one', 0, 0, 1)], [T`= 486`, wf(scene, 6, 'four hundred eighty-six')]]} size={72} color={OK} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
      {/* L7 */}
      <Win from={L7} to={INF}>
        <Chip x={960} y={330} center start={wf(scene, 7, 'when would')} color={VIO} size={60}>When to use it</Chip>
        <Label x={960} y={460} start={wf(scene, 7, 'when one role')} size={68} weight={900}>A forced role? Fill it first,</Label>
        <Label x={960} y={560} start={wf(scene, 7, 'then count')} size={68} weight={900} color={GRN}>then count the rest.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const trapSpan: [number, number][] = [[0, L(2)], [L(2), L(4)], [L(4), L(6)], [L(6), INF]];
  const hdrs = ['C 480', 'A 186', 'E 930', 'B 336'];
  const hdrAt = [0, L(2), L(4), L(6)];
  const sx = (i: number) => 960 + (i - 2) * 120;
  const kinds: Kind[] = ['P', 'P', 'T', 'T', 'T'];
  const chairHop = [wf(scene, 3, 'of chair'), wf(scene, 3, 'each choice'), wf(scene, 3, 'different way')];
  const allHop = [0, 1, 2, 3, 4].map((i) => wf(scene, 4, 'five choices') + 12 * i);
  const p5 = wf(scene, 5, 'a parent');
  const [e5x] = stepPos(f, [0, p5 + 10], [sx(4), sx(0)], 10);
  const [allX, allArc] = stepPos(f, allHop, [0, 1, 2, 3, 4].map(sx), 8);
  const crownX = f < p5 ? allX : e5x;
  const crownY = 405 - (f < p5 ? allArc * 36 : 0);
  const redAt = wf(scene, 5, "can't");
  const six = wf(scene, 6, 'two parents');
  const pool8: Kind[] = ['T', 'T', 'T', 'T', 'T', 'T', 'P', 'P'];
  const fl = wf(scene, 6, 'others', 0, 10);
  const fly = ease(f, fl, 22);
  const tri = wf(scene, 7, 'counts a');
  return (
    <>
      <Card x={100} y={165} w={1700} h={660} start={0} />
      {hdrs.map((h, i) => {
        const on = f >= trapSpan[i][0] && f < trapSpan[i][1];
        return f >= hdrAt[i] ? (
          <div key={i} style={{ position: 'absolute', left: 150 + i * 280, top: 185, opacity: on ? 1 : 0.3, background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${on ? 1 : 0.92})` }}>{h}</div>
        ) : null;
      })}
      {/* C 480 */}
      <Win from={0} to={L(2)}>
        <Chip x={150} y={310} start={wf(scene, 0, 'stop at')} color={RED} soft size={52}>stop at 3 parents</Chip>
        <Eq x={150} y={420} parts={[['360', wf(scene, 0, 'three hundred sixty')], [T`+ 120`, wf(scene, 0, 'one hundred twenty')], [T`= 480`, wf(scene, 0, 'one hundred twenty', 0, 18)]]} size={72} />
        <div style={{ position: 'absolute', left: 150 + (1 - ease(f, wf(scene, 1, 'all four'), 14)) * 700, top: 570, width: 640, height: 210, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 26, background: '#fff', opacity: ease(f, wf(scene, 1, 'all four'), 10) }}>
          <div style={{ position: 'absolute', left: 36, top: 56, fontSize: 60, fontWeight: 900, color: VIO }}>4 parents</div>
        </div>
        <Bdg x={620} y={675} value="6" start={wf(scene, 1, 'six ways')} d={150} />
        <Chip x={830} y={640} start={wf(scene, 1, 'six ways', 0, 10)} color={OK} size={56}>forgot!</Chip>
      </Win>
      {/* A 186 */}
      <Win from={L(2)} to={L(4)}>
        <Chip x={150} y={310} start={wf(scene, 2, 'forgot the chair')} color={RED} soft size={52}>no chair</Chip>
        <Eq x={150} y={410} end={L(3)} parts={[[T`6 \times 20`, wf(scene, 2, 'one hundred twenty')], [T`= 120`, wf(scene, 2, 'one hundred twenty')]]} size={68} />
        <Eq x={150} y={510} end={L(3)} parts={[[T`4 \times 15`, wf(scene, 2, 'sixty')], [T`= 60`, wf(scene, 2, 'sixty')]]} size={68} />
        <Eq x={150} y={610} end={L(3)} parts={[[T`120 + 60 + 6`, wf(scene, 2, 'plus', 0, 0, 1)], [T`= 186`, wf(scene, 2, 'six')]]} size={72} />
        {/* L3: one committee, the crown hops over its teachers */}
        {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={sx(i)} y={470} start={L(3)} end={L(4)} />)}
        {kinds.map((k, i) => <Tok key={i} x={sx(i)} y={470} k={k} start={L(3) + 2 + i * 3} end={L(4)} />)}
        <CrownHop hop={chairHop} xs={[sx(2), sx(3), sx(4)]} y={395} end={L(4)} />
        <Label x={960} y={600} start={wf(scene, 3, 'different way')} end={L(4)} color={C.ink}>each chair = a different way</Label>
      </Win>
      {/* E 930 */}
      <Win from={L(4)} to={L(6)}>
        {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={sx(i)} y={470} start={L(4)} end={L(6)} />)}
        {kinds.map((k, i) => <Tok key={i} x={sx(i)} y={470} k={k} start={L(4) + 2 + i * 3} end={L(6)} />)}
        <Crown x={crownX} y={crownY} size={76} start={allHop[0] - 6} end={L(6)} color={f >= redAt ? RED : GOLD} strike={f >= wf(scene, 5, 'be chair')} />
        <Label x={960} y={600} start={wf(scene, 4, 'five choices')} end={L(5)}>5 choices in every case</Label>
        <Label x={960} y={600} start={redAt} end={L(6)} color={RED}>a parent can't be chair</Label>
        <Eq x={960} y={690} center end={L(5)} parts={[['186', wf(scene, 4, 'eighty-six')], [T`\times 5`, wf(scene, 4, 'times five')], [T`= 930`, wf(scene, 4, 'times five', 1, 6)]]} size={72} />
        <Label x={960} y={690} start={wf(scene, 5, 'only the')} end={L(6)} color={OK}>only teachers on the committee</Label>
      </Win>
      {/* B 336 */}
      <Win from={L(6)} to={INF}>
        <Win from={L(6)} to={L(7)}>
          {[0, 1, 2, 3, 4].map((i) => <Seat key={i} x={sx(i)} y={340} start={six} />)}
          <Tok x={sx(0)} y={340} k="P" start={six} />
          <Tok x={sx(1)} y={340} k="P" start={six + 6} />
          {pool8.map((k, i) => {
            const go = i < 3;
            return <Tok key={i} x={lerp(610 + 100 * i, sx(2 + i), go ? fly : 0)} y={lerp(560, 340, go ? fly : 0)} k={k} start={wf(scene, 6, 'then', 0, i * 3)} />;
          })}
          <Label x={960} y={650} start={wf(scene, 6, 'then')} color={C.ink}>8 others</Label>
          <Chip x={1330} y={310} start={fl} color={VIO} soft size={52}>3 seats</Chip>
        </Win>
        <Eq x={150} y={310} parts={[['6', wf(scene, 7, 'six times')], [T`\times 56`, wf(scene, 7, 'fifty-six')], [T`= 336`, wf(scene, 7, 'fifty-six', 0, 16)]]} size={72} />
        <Chip x={1180} y={300} start={wf(scene, 7, 'never names')} color={RED} soft size={52}>no chair</Chip>
        {[0, 1, 2].map((c) => {
          const cx = 360 + 600 * c;
          const st = tri + c * 14;
          const pair = [[0, 1], [0, 2], [1, 2]][c];
          return (
            <div key={c}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Tok key={i} x={cx + (i - 2) * 82} y={520} k={i < 3 ? 'P' : 'T'} size={68} start={st} ring={pair.includes(i) ? AMB : undefined} />
              ))}
            </div>
          );
        })}
        <Chip x={960} y={650} center start={wf(scene, 7, 'three times')} color={AMB} size={60}>counted 3 times</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VPOOL: Kind[] = ['B', 'B', 'B', 'B', 'B', 'G', 'G', 'G', 'G'];
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={54}>Your turn!</Chip>
      {VPOOL.map((k, i) => <Tok key={i} x={560 + 100 * i} y={330} k={k} start={wf(scene, 0, 'chosen from', 0, i * 4)} />)}
      <Label x={760} y={215} start={wf(scene, 0, 'five boys')} color={TEAL} size={54}>5 boys</Label>
      <Label x={1210} y={215} start={wf(scene, 0, 'four girls')} color={AMB} size={54}>4 girls</Label>
      {[0, 1, 2, 3].map((i) => <Seat key={i} x={720 + 120 * i} y={520} start={wf(scene, 0, 'team of four')} />)}
      <Chip x={1250} y={495} start={wf(scene, 0, 'team of four')} color={VIO} soft size={54}>4 seats</Chip>
      <Star x={840} y={425} size={84} start={wf(scene, 1, 'captain')} />
      <Chip x={100} y={620} start={wf(scene, 1, 'at least two')} color={AMB} size={54}>at least 2 girls</Chip>
      <Chip x={640} y={620} start={wf(scene, 1, 'one of the boys')} color={TEAL} size={54}>captain = a boy on the team</Chip>
      <Chip x={960} y={725} center start={wf(scene, 1, 'how many')} color={GRN} size={58}>How many ways?</Chip>
    </>
  );
};

const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A team of 4 is chosen from 5 boys and 4 girls. It needs at least 2 girls, and one of the boys on it is captain. How many ways?
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    {VPOOL.map((k, i) => <Tok key={i} x={140 + 100 * i} y={600} k={k} start={i * 2} />)}
    {[0, 1, 2, 3].map((i) => <Seat key={i} x={240 + 120 * i} y={760} />)}
    <Star x={140} y={760} size={64} start={4} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const sx = (i: number) => 190 + 120 * i;
  return (
    <>
      <Win from={0} to={L3}>
        <Eq x={120} y={170} parts={[[W('2 girls:'), wf(scene, 0, 'two girls')], ['6', wf(scene, 0, 'six pairs')], [T`\times 10`, wf(scene, 0, 'ten pairs')], [T`\times 2`, wf(scene, 0, 'two choices')], [T`= 120`, wf(scene, 0, 'one hundred twenty')]]} size={72} />
        <Eq x={120} y={290} parts={[[W('3 girls:'), wf(scene, 1, 'three girls')], ['4', wf(scene, 1, 'four ways')], [T`\times 5`, wf(scene, 1, 'five choices')], [T`\times 1`, wf(scene, 1, 'must be')], [T`= 20`, wf(scene, 1, 'twenty', 0, 0, 0)]]} size={72} />
        {/* L2: 4 girls, no boy */}
        <Card x={100} y={430} w={1100} h={330} start={wf(scene, 2, 'four girls')} color={RED} />
        <Label x={150} y={450} center={false} start={wf(scene, 2, 'four girls')} size={58} weight={900} color={AMB}>4 girls</Label>
        {[0, 1, 2, 3].map((i) => <Seat key={i} x={sx(i) + 60} y={620} start={wf(scene, 2, 'four girls')} />)}
        {[0, 1, 2, 3].map((i) => <Tok key={i} x={sx(i) + 60} y={620} k="G" start={wf(scene, 2, 'four girls', 0, 4 + i * 4)} />)}
        <Chip x={700} y={500} start={wf(scene, 2, 'no boy')} color={RED} soft size={52}>no boy left</Chip>
        <Star x={1010} y={650} size={90} start={wf(scene, 2, 'captain')} />
        <Strike x={960} y={650} w={100} start={wf(scene, 2, 'captain', 0, 10)} rot={-30} />
        <Label x={1420} y={560} start={wf(scene, 2, 'zero')} size={150} weight={900} color={RED}>0</Label>
      </Win>
      <Eq x={960} y={330} center parts={[['120', wf(scene, 3, 'one hundred twenty')], [T`+ 20`, wf(scene, 3, 'plus twenty', 1)], [T`+ 0`, wf(scene, 3, 'plus zero', 1)], [T`=`, L3 + 112]]} size={120} />
      <Bdg x={960} y={700} value="140" start={L4 + 2} d={250} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'one case')} end={L2} size={72} weight={900}>One case for each</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'one case')} end={L2} size={72} weight={900}>number of parents</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'then count')} end={L2} color={VIO} soft size={64}>→ count each case's role choices too</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'watch for')} end={L3 + 400} size={72} weight={900} color={RED}>Watch for impossible cases</Label>
      <Chip x={960} y={420} center start={wf(scene, 1, 'leave nobody')} end={L3 + 400} color={GOLD} soft size={64}>no one left for the role</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next meeting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cases': Cases,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-four': Four,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pool of 6 teachers + 4 parents, 5 empty seats, the crown with "?". No answer, no choices.
const ThumbTok: React.FC<{ k: Kind }> = ({ k }) => (
  <div style={{ width: 88, height: 88, borderRadius: '50%', background: COLK[k], color: '#fff', fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{k}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Runs', <span key="u" style={{ color: RED }}>It?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width={150} height={112} viewBox="0 0 64 48"><path d="M4 42 L4 12 L19 25 L32 6 L45 25 L60 12 L60 42 Z" fill={GOLD} stroke="#c47f0a" strokeWidth={2} strokeLinejoin="round" /></svg>
        <div style={{ fontSize: 130, fontWeight: 900, color: GOLD, lineHeight: 1 }}>?</div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>{(['T', 'T', 'T', 'T', 'T', 'T'] as Kind[]).map((k, i) => <ThumbTok key={i} k={k} />)}</div>
      <div style={{ display: 'flex', gap: 10 }}>{(['P', 'P', 'P', 'P'] as Kind[]).map((k, i) => <ThumbTok key={i} k={k} />)}</div>
      <div style={{ display: 'flex', gap: 14, marginTop: 14 }}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 98, height: 98, boxSizing: 'border-box', borderRadius: 20, border: '6px dashed #b3b9c8', background: 'rgba(255,255,255,0.7)' }} />)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
