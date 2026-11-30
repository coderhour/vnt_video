import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-knights-liars-clues';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: 10, top: '50%', width: `${(100 - 5) * ease(f, strike, 12)}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Inline parts on one baseline, each fading in at its own frame (a number shows only when said). */
const Say: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; center?: boolean; end?: number; color?: string }> = ({
  x, y, parts, size = 56, center = false, end = INF, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', fontSize: size, fontWeight: 800, color, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 12, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{t}</span>
      ))}
    </div>
  );
};

/** K / L badge as inline text. */
const KL: React.FC<{ t: 'K' | 'L' }> = ({ t }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 66, height: 66, borderRadius: 18, background: t === 'K' ? OK : RED, color: '#fff', fontSize: 48, fontWeight: 900 }}>{t}</span>
);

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Contra: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <Chip x={x} y={y} center start={start} end={end} color={RED} size={60}>✗ Contradiction</Chip>
);

// ---------- the four cards ----------
const NAMES = ['Ann', 'Bob', 'Cat', 'Dan'];
const VNAMES = ['Eve', 'Finn', 'Gus', 'Hal'];
const QUOTES = ['Bob and Cat are the same type.', 'Dan is a liar.', 'Ann is a knight.', 'Exactly one of us four is a knight.'];
const VQUOTES = ['Finn and Gus are the same type.', 'Hal is a liar.', 'Eve is a knight.', 'Exactly three of us four are knights.'];
const AVC = [C.blue, AMB, VIO, '#ec6aa0'];
const CW = 420, PITCH = 450, X0 = 75;
const cxOf = (i: number) => X0 + i * PITCH + CW / 2;
const RY0 = 125; // top of the row
const BUB_H = 200, AV = 96;
const ROW_BOT = RY0 + BUB_H + 12 + AV + 62; // bottom of names (full row)

type Bd = { t: 'K' | 'L'; from: number; to?: number; hyp?: boolean };
type Tg = { v: 'true' | 'false'; from: number; to?: number; mark?: '✓' | '✗' };
type PS = { badges?: Bd[]; tags?: Tg[]; flash?: [number, number]; glow?: [number, number]; pulse?: number[]; dashed?: boolean; bub?: number; dim?: number; ring?: [number, number] };

const BadgeDot: React.FC<{ b: Bd; x: number; y: number }> = ({ b, x, y }) => {
  const f = useCurrentFrame();
  if (f < b.from || (b.to !== undefined && f >= b.to)) return null;
  const col = b.t === 'K' ? OK : RED;
  const o = (b.hyp ? 0.85 : 1) * (b.to !== undefined ? 1 - ease(f, b.to - 10, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: 20, boxSizing: 'border-box', background: b.hyp ? '#fff' : col, color: b.hyp ? col : '#fff', border: b.hyp ? `5px dashed ${col}` : '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o, transform: `scale(${Math.min(1.1, pop(f, b.from))})`, boxShadow: b.hyp ? 'none' : '0 4px 12px rgba(30,40,80,0.25)' }}>{b.t}</div>
  );
};

const TagPill: React.FC<{ g: Tg; x: number; y: number }> = ({ g, x, y }) => {
  const f = useCurrentFrame();
  if (f < g.from || (g.to !== undefined && f >= g.to)) return null;
  const col = g.v === 'true' ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: `4px solid ${col}`, borderRadius: 999, padding: '0 18px', height: 66, boxSizing: 'border-box', fontSize: 48, fontWeight: 900, color: col, transform: `scale(${pop(f, g.from)})`, transformOrigin: '0 50%', opacity: g.to !== undefined ? 1 - ease(f, g.to - 8, 8) : 1, whiteSpace: 'nowrap' }}>
      {g.v}
      {g.mark && <span style={{ color: g.mark === '✓' ? OK : RED }}>{g.mark}</span>}
    </div>
  );
};

const Row: React.FC<{ y?: number; vari?: boolean; ps?: PS[]; compact?: boolean; start?: number; end?: number }> = ({ y = RY0, vari = false, ps = [], compact = false, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const names = vari ? VNAMES : NAMES;
  const quotes = vari ? VQUOTES : QUOTES;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {names.map((nm, i) => {
        const p = ps[i] ?? {};
        const pulse = (p.pulse ?? []).reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)))), 0);
        const flashing = p.flash !== undefined && f >= p.flash[0] && f < p.flash[1];
        const glowing = p.glow !== undefined && f >= p.glow[0] && f < p.glow[1];
        const ringing = p.ring !== undefined && f >= p.ring[0] && f < p.ring[1];
        const bub = p.bub ?? 0;
        const avY = compact ? 0 : BUB_H + 12;
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + i * PITCH, top: y, width: CW, opacity: p.dim ?? 1 }}>
            {!compact && (
              <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: BUB_H, boxSizing: 'border-box', background: flashing ? '#fde8e8' : '#fff', border: `5px ${p.dashed ? 'dashed' : 'solid'} ${flashing ? RED : pulse > 0.05 ? VIO : LINE}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 20px', fontSize: 48, fontWeight: 700, lineHeight: 1.2, opacity: ease(f, bub, 10), transform: `scale(${1 + 0.04 * pulse})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
                {quotes[i]}
              </div>
            )}
            {(glowing || ringing) && <div style={{ position: 'absolute', left: -12, top: avY - 12, width: AV + 24, height: AV + 24, borderRadius: '50%', border: `8px solid ${AMB}`, boxSizing: 'border-box', opacity: 0.55 + 0.45 * Math.sin(f / 4) }} />}
            <div style={{ position: 'absolute', left: 0, top: avY, width: AV, height: AV, borderRadius: '50%', background: AVC[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>{nm[0]}</div>
            <div style={{ position: 'absolute', left: compact ? AV + 18 : 4, top: compact ? avY + 18 : avY + AV + 2, fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}>{nm}</div>
            {(p.badges ?? []).map((b, k) => <BadgeDot key={k} b={b} x={AV - 34} y={avY - 22} />)}
            {(p.tags ?? []).map((g, k) => <TagPill key={k} g={g} x={AV + 44} y={avY + 15} />)}
          </div>
        );
      })}
    </div>
  );
};

/** U-shaped pair bracket under the row, joining cards a and b, with a pill at its bottom. */
const Bracket: React.FC<{ a: number; b: number; depth: number; color: string; sym: string; label: string; start: number; end?: number; pill?: number }> = ({ a, b, depth, color, sym, label, start, end = INF, pill = 0.5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const y0 = ROW_BOT + 4;
  const xa = cxOf(a), xb = cxOf(b);
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${xa} ${y0} V ${y0 + depth} H ${xb} V ${y0}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      <div style={{ position: 'absolute', left: xa + (xb - xa) * pill, top: y0 + depth - 33, transform: `translateX(-50%) scale(${pop(f, start + 6)})`, background: color, color: '#fff', borderRadius: 999, height: 66, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>
        <span style={{ fontSize: 60 }}>{sym}</span>{label}
      </div>
    </div>
  );
};

// ---------- the question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 60, y = 255, w, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Ann, Bob, Cat and Dan are each {mk(q(0), 'a knight, who always tells the truth')}, or {mk(q(1), 'a liar, who always lies')}. Ann says, {mk(q(2), '“Bob and Cat are the same type.”')} Bob says, {mk(q(3), '“Dan is a liar.”')} Cat says, {mk(q(4), '“Ann is a knight.”')} Dan says, {mk(q(5), '“Exactly one of us four is a knight.”')} How many of them are knights?
    </div>
  );
};
const CVAL = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; strike?: Record<number, number>; start?: number; end?: number; center?: boolean }> = ({
  x, y, size = 54, pulses = [], greenAt = INF, redAt = {}, strike = {}, start = 0, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7), ...(center ? { opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) } : fadeUp(f, start, 8)) }}>
      {CVAL.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? '#fde8e8' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: size * 0.9, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {strike[i] !== undefined && f >= strike[i] && <div style={{ position: 'absolute', left: 6, top: '50%', width: `${96 * ease(f, strike[i], 12)}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Mini cards for the case panels: avatar + name + optional K/L badge. */
type St = { t: 'K' | 'L'; from: number } | null;
const Mini: React.FC<{ x: number; y: number; st: St[]; start: number; end?: number }> = ({ x, y, st, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {NAMES.map((nm, i) => {
        const s = st[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 215, top: y, width: 200, opacity: ease(f, start, 8) }}>
            <div style={{ position: 'relative', width: 88, height: 88, borderRadius: '50%', background: AVC[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, margin: '0 auto', border: '4px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
              {nm[0]}
              {s && f >= s.from && (
                <div style={{ position: 'absolute', right: -38, top: -22, width: 62, height: 62, borderRadius: 18, background: s.t === 'K' ? OK : RED, border: '4px solid #fff', boxSizing: 'border-box', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, s.from))})` }}>{s.t}</div>
              )}
            </div>
            <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, marginTop: 6 }}>{nm}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0, n = 0) => wf(scene, 0, p, sk, 0, n);
  const q = w('count');
  return (
    <>
      <Row y={165} ps={[0, 1, 2, 3].map(() => ({}))} />
      <Chip x={470} y={590} center start={w('knights')} color={OK} soft size={54}><KL t="K" /> never lies</Chip>
      <Chip x={1190} y={590} center start={w('lying')} color={RED} soft size={54}><KL t="L" /> always lies</Chip>
      <div style={{ position: 'absolute', left: 960, top: 705, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, q, 12)})`, opacity: ease(f, q, 10), background: C.card, border: `5px solid ${LINE}`, borderRadius: 999, padding: '0 56px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        <span style={{ color: VIO }}>?</span> knights
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const t = [w(1, 'who never lies', 1), w(1, 'who always lies', 1), w(2, 'bob and cat'), w(2, 'dan is a liar'), w(3, 'ann is a knight'), w(3, 'exactly one')];
  const pulses = ['zero', 'one', 'two', 'three', 'four'].map((x) => wf(scene, 4, x, 0, 0, x === 'one' ? 0 : 0));
  // 'one' also appears... "how many of them are knights zero one two three or four": each word occurs once
  const g = (s: number): [number, number] => [s, s + 45];
  return (
    <>
      <Row compact ps={[{ glow: g(t[2]) }, { glow: g(t[3]) }, { glow: g(t[4]) }, { glow: g(t[5]) }]} />
      <QCard w={1800} y={255} m={t} />
      <ChoiceRow x={60} y={590} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  return (
    <>
      <Row />
      <Chip x={420} center y={530} start={w("knight's sentence")} color={OK} soft size={54}><KL t="K" /> Knight → TRUE</Chip>
      <Chip x={960} center y={530} start={w("liar's must")} color={RED} soft size={54}><KL t="L" /> Liar → FALSE</Chip>
      <Chip x={1500} center y={530} start={w('all four')} color={VIO} size={54}>All 4 must fit</Chip>
      <ChoiceRow x={60} y={680} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1240} />
    <ChoiceRow x={60} y={680} size={54} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Dan: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const sup = w(0, 'suppose');
  const oth = w(0, 'other three');
  const fadeAt = w(2, 'dan is a liar', 2);
  const contra = w(2, 'contradiction');
  const hyp = (t: 'K' | 'L', from: number): Bd => ({ t, from, to: fadeAt + 6, hyp: true });
  return (
    <>
      <Row ps={[
        { badges: [hyp('L', oth)], tags: [{ v: 'true', from: w(1, 'sentence true', 1) }], flash: [w(2, 'but ann'), fadeAt] },
        { badges: [hyp('L', oth)], glow: [w(1, 'bob and cat'), w(1, 'the same', 0) + 40] },
        { badges: [hyp('L', oth)], glow: [w(1, 'bob and cat'), w(1, 'the same', 0) + 40] },
        { badges: [hyp('K', sup), { t: 'L', from: fadeAt }] },
      ]} />
      <Chip x={cxOf(3)} y={520} center start={sup} end={fadeAt + 6} soft color={VIO} size={52}>Suppose</Chip>
      <Chip x={cxOf(1)} y={520} center start={oth} end={L1} soft color={RED} size={52}>the other 3 are liars</Chip>
      <Chip x={960} y={620} center start={w(1, 'same type')} end={L2} soft color={GRN} size={52}>Bob and Cat: same type</Chip>
      <Contra x={960} y={730} start={contra} />
    </>
  );
};

const Sol1Bob: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  return (
    <Row ps={[{}, { tags: [{ v: 'true', from: w("that's true", 1) }], badges: [{ t: 'K', from: w('so bob is', 3) }] }, {}, { badges: [{ t: 'L', from: 0 }] }]} />
  );
};

const Sol1Twins: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const r1 = w(0, "if she's");
  const r2 = w(1, 'if she lies');
  const bc = w(0, 'bob and cat');
  return (
    <>
      <Row ps={[{ pulse: [w(0, 'test ann')] }, { badges: [{ t: 'K', from: 0 }], glow: [bc, bc + 45] }, {}, { badges: [{ t: 'L', from: 0 }] }]} />
      <Say x={cxOf(0)} y={670} center start={r1} parts={[[<span key="a">Ann <KL t="K" /></span>, r1], ['→', r1 + 4], [<span key="b">Cat <KL t="K" /></span>, w(0, 'cat is a knight')]]} />
      <Say x={cxOf(0)} y={760} center start={r2} parts={[[<span key="a">Ann <KL t="L" /></span>, r2], ['→', r2 + 4], [<span key="b">Cat <KL t="L" /></span>, w(1, 'cat is a liar')]]} />
      <Bracket a={0} b={2} depth={40} color={GRN} sym="=" label="match" pill={0.25} start={w(2, 'ann and cat match', 3)} />
      <Chip x={cxOf(3)} y={620} center start={w(2, 'two cases')} color={VIO} size={56}>2 cases</Chip>
    </>
  );
};

const Sol1Cases: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const c1 = w(0, 'case one');
  const c2 = w(2, 'case two');
  const cross = w(1, 'case one breaks', 2);
  const f = useCurrentFrame();
  const px = 60, qx = 980, pw = 880, py = 130, ph = 700;
  const dim = 1 - 0.55 * ease(f, cross, 12);
  return (
    <>
      {/* case 1 */}
      <Win from={c1}>
        <div style={{ opacity: dim }}>
          <Card x={px} y={py} w={pw} h={ph} start={c1} color={LINE} />
          <Label x={px + 36} y={py + 20} center={false} start={c1} size={60} weight={900} color={VIO}>Case 1</Label>
          <Mini x={px + 30} y={py + 130} start={c1} st={[{ t: 'L', from: w(0, 'are liars', 1) }, { t: 'K', from: w(0, 'then bob') }, { t: 'L', from: w(0, 'are liars', 1) }, { t: 'L', from: c1 }]} />
          <Chip x={px + 36} y={py + 310} start={w(0, 'only knight', 1)} color={OK} size={56}>knights: 1</Chip>
          <Say x={px + 36} y={py + 430} start={w(1, 'sentence true', 1) - 20} size={52} parts={[["Dan's sentence:", w(1, "dan's sentence true")], [<span key="t" style={{ color: OK }}>true</span>, w(1, 'sentence true', 1)]]} />
          <Chip x={px + 36} y={py + 540} start={w(1, 'but dan')} color={RED} size={54}>✗ Dan is a liar</Chip>
        </div>
        {f >= cross && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={px + 20} y1={py + 20} x2={px + pw - 20} y2={py + ph - 20} stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, cross, 14)} />
            <line x1={px + pw - 20} y1={py + 20} x2={px + 20} y2={py + ph - 20} stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, cross + 8, 14)} />
          </svg>
        )}
      </Win>
      {/* case 2 */}
      <Win from={c2}>
        <Card x={qx} y={py} w={pw} h={ph} start={c2} color={OK} />
        <Label x={qx + 36} y={py + 20} center={false} start={c2} size={60} weight={900} color={OK}>Case 2</Label>
        <Mini x={qx + 30} y={py + 130} start={c2} st={[{ t: 'K', from: w(2, 'are knights', 1) }, { t: 'K', from: c2 }, { t: 'K', from: w(2, 'are knights', 1) }, { t: 'L', from: c2 }]} />
      </Win>
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, 0, n);
  const three = w(3, 'three');
  const end = lineEnd(scene, 3);
  const fit = w(2, 'every sentence');
  const glow: [number, number] = [fit, L4];
  return (
    <>
      <Row ps={[
        { badges: [{ t: 'K', from: 0 }], tags: [{ v: 'true', mark: '✓', from: w(0, 'true', 0, 0) }], glow },
        { badges: [{ t: 'K', from: 0 }], tags: [{ v: 'true', mark: '✓', from: w(0, 'true', 0, 1) }], glow },
        { badges: [{ t: 'K', from: 0 }], tags: [{ v: 'true', mark: '✓', from: w(1, 'true', 0, 0) }], glow },
        { badges: [{ t: 'L', from: 0 }], tags: [{ v: 'false', mark: '✓', from: w(1, 'false', 0, 0) }], glow },
      ]} />
      <Chip x={960} y={535} center start={fit} end={three - 4} color={OK} soft size={58}>✓ Every sentence fits</Chip>
      <Chip x={960} y={525} center start={three} color={OK} size={90}>3 knights</Chip>
      <ChoiceRow x={960} y={700} center size={56} start={L3} greenAt={w(3, 'choice d', 1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, 0, n);
  const b1 = w(2, 'if bob is');
  const b2 = w(2, 'if bob lies');
  const t0 = w(4, 'twins add');
  return (
    <>
      <Row ps={[{ pulse: [w(1, "cat's clue")] }, { pulse: [w(2, "bob's clue")] }, {}, {}]} />
      <Chip x={960} y={620} center start={w(0, 'pairs')} end={w(1, "cat's clue")} color={VIO} size={60}>pairs?</Chip>
      <Bracket a={0} b={2} depth={40} color={GRN} sym="=" label="twins" pill={0.25} start={w(1, 'twins')} />
      <Say x={cxOf(1)} y={610} center end={L3} start={b1} parts={[[<span key="a">Bob <KL t="K" /></span>, b1], ['→', b1 + 4], [<span key="b">Dan <KL t="L" /></span>, w(2, 'dan is a liar')]]} />
      <Say x={cxOf(1)} y={700} center end={L3} start={b2} parts={[[<span key="a">Bob <KL t="L" /></span>, b2], ['→', b2 + 4], [<span key="b">Dan <KL t="K" /></span>, w(2, 'dan is a knight')]]} />
      <Bracket a={1} b={3} depth={120} color={VIO} sym="≠" label="opposites" start={w(3, 'opposites')} />
      <Label x={cxOf(3) - 20} y={ROW_BOT + 4 + 120 - 33 + 80} start={w(3, 'exactly one')} size={54} color={VIO}>1 knight</Label>
      <Say x={960} y={750} center start={t0} end={INF} parts={[
        [<span key="a" style={{ color: GRN }}>twins:</span>, t0],
        [<span key="b" style={{ color: GRN }}>0</span>, w(4, 'zero')],
        [<span key="c" style={{ color: GRN }}>or 2</span>, w(4, 'two')],
        ['+', w(4, 'opposites')],
        [<span key="d" style={{ color: VIO }}>opposites: 1</span>, w(4, 'add one', 1)],
        ['=', w(4, 'is one')],
        [<span key="e" style={{ color: OK }}>1 or 3</span>, w(4, 'one or three', 2)],
      ]} size={52} />
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const contra = w(1, 'contradiction');
  const three = w(1, "it's three", 1);
  const hy = (t: 'K' | 'L', from: number): Bd => ({ t, from, hyp: true });
  const lies = w(0, 'bob and cat lie');
  return (
    <>
      <Row ps={[
        { badges: [hy('L', lies)], tags: [{ v: 'true', from: w(1, "ann's sentence is true", 3) }], flash: [w(1, "ann's sentence"), contra + 40] },
        { badges: [hy('L', lies)], glow: [w(1, 'bob and cat'), w(1, 'match', 0) + 40] },
        { badges: [hy('L', lies)], glow: [w(1, 'bob and cat'), w(1, 'match', 0) + 40] },
        { badges: [hy('K', w(0, 'dan is the knight'))], tags: [{ v: 'true', from: w(0, "dan's sentence is true", 3) }] },
      ]} />
      <Chip x={60} y={540} start={w(0, "if it's one", 2)} color={VIO} soft size={56} strike={contra}>Try 1</Chip>
      <Contra x={960} y={615} start={contra} />
      <div style={{ position: 'absolute', left: 1640, top: 560, width: 150, height: 150, borderRadius: '50%', border: `10px solid ${OK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: OK, background: '#fff', opacity: ease(f, three, 8), transform: `scale(${pop(f, three)})` }}>3</div>
      <Chip x={960} y={725} center start={w(2, 'use this way')} color={AMB} soft size={56}>Use it when clues link pairs</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, 0, n);
  const hy = (t: 'K' | 'L', from: number): Bd => ({ t, from, hyp: true });
  const rows = (i: number, ps: PS[]) => <Row y={255} ps={ps} start={L[i] - 1} end={L[i + 1] ?? INF} />;
  const card = (i: number) => <Card x={50} y={240} w={1820} h={600} start={L[i]} end={i < 3 ? L[i + 1] : L[4]} color={RED} />;
  const redAt: Record<number, number> = { 0: w(0, 'zero'), 1: w(1, 'one comes'), 2: w(2, 'two counts'), 4: w(3, 'four counts') };
  return (
    <>
      <ChoiceRow x={960} y={125} center size={52} start={0} redAt={redAt} strike={{ 0: w(4, 'zero', 0), 2: w(4, 'zero two', 1), 4: w(4, 'two and four', 2) }} />
      {[0, 1, 2, 3].map((i) => <div key={i}>{card(i)}</div>)}
      {/* L1: zero */}
      {rows(0, [
        { badges: [hy('L', w(0, 'zero'))], tags: [{ v: 'true', mark: '✗', from: w(0, "ann's sentence") }], flash: [w(0, "ann's sentence"), L[1]] },
        { badges: [hy('L', w(0, 'zero'))], glow: [w(0, 'bob and cat'), w(0, 'both liars') + 40] },
        { badges: [hy('L', w(0, 'zero'))], glow: [w(0, 'bob and cat'), w(0, 'both liars') + 40] },
        { badges: [hy('L', w(0, 'zero'))] },
      ])}
      {/* L2: one */}
      {rows(1, [
        { badges: [hy('L', L[1] + 40)], tags: [{ v: 'true', mark: '✗', from: w(1, "ann's sentence true", 2) }], flash: [w(1, "ann's sentence"), L[2]] },
        { badges: [hy('L', L[1] + 40)] },
        { badges: [hy('L', L[1] + 40)] },
        { badges: [hy('K', w(1, 'believing dan', 1))], tags: [{ v: 'true', from: w(1, 'a truthful dan', 2) }] },
      ])}
      {/* L3: two */}
      {rows(2, [
        { badges: [hy('K', w(2, 'ann and cat', 2))] },
        { dashed: true },
        { badges: [hy('K', w(2, 'ann and cat', 2))] },
        { dim: 0.5 },
      ])}
      {/* L4: four */}
      {rows(3, [
        { badges: [hy('K', L[3] + 30)] },
        { badges: [hy('K', L[3] + 30)] },
        { badges: [hy('K', L[3] + 30)] },
        { badges: [hy('K', w(3, 'dan as a knight', 2))], tags: [{ v: 'false', mark: '✗', from: w(3, 'one is false', 2) }] },
      ])}
      <Label x={960} y={650} start={w(0, 'zero')} end={L[1]} size={54} color={RED}>0 knights means all 4 are liars</Label>
      <Label x={960} y={650} start={w(1, 'believing dan')} end={L[2]} size={54} color={RED}>Believe Dan: only 1 knight</Label>
      <Label x={cxOf(1)} y={ROW_BOT + 20} start={w(2, 'leaves out')} end={L[3]} size={54} color={AMB}>left out</Label>
      <Label x={960} y={650} start={w(2, 'only the twins')} end={L[3]} size={54} color={RED}>Counts only Ann and Cat</Label>
      <Label x={960} y={650} start={w(3, 'four knights')} end={L[4]} size={54} color={RED}>4 knights: “exactly one” is false</Label>
      {/* L5 */}
      <Win from={L[4]} to={INF}>
        <Say x={960} y={330} center start={w(4, 'zero')} size={64} color={RED} parts={[
          ['even:', w(4, 'zero')],
          ['0', w(4, 'zero')],
          [',', w(4, 'zero')],
          ['2', w(4, 'two', 0)],
          [',', w(4, 'two', 0)],
          ['4', w(4, 'four', 0)],
        ]} />
        <Chip x={960} y={500} center start={w(4, 'has to be')} color={OK} size={80}>total is odd</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const bs = [w(1, 'eve says'), w(1, 'finn says'), w(2, 'gus says'), w(2, 'exactly')];
  return (
    <>
      <Row vari ps={bs.map((b) => ({ bub: b, pulse: [b + 6] }))} />
      <Chip x={960} y={620} center start={w(3, 'how many')} color={GRN} size={64}>How many knights?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Row vari ps={[{}, {}, {}, {}]} />
    <Label x={80} y={620} center={false} start={0} size={56} weight={900}>How many of them are knights?</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={760} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, 0, n);
  const hy = (t: 'K' | 'L', from: number, to = L4): Bd => ({ t, from, to, hyp: true });
  const lie = w(1, 'finn lies');
  const kn = w(2, 'are knights', 1);
  const diff = w(2, 'differ');
  const falseAt = w(2, 'something false', 1);
  const one = w(1, 'one or three');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Row vari ps={[
        { badges: [hy('K', kn), { t: 'L', from: w(5, 'everything fits'), }], tags: [], flash: [falseAt, L4] },
        { badges: [hy('L', lie), { t: 'K', from: w(5, 'only finn', 1) }], glow: [diff, L4] },
        { badges: [hy('K', kn), { t: 'L', from: w(5, 'everything fits') }], glow: [diff, L4] },
        { badges: [hy('K', w(1, 'hal tells', 1)), { t: 'L', from: w(5, 'hal lies') }], tags: [{ v: 'false', mark: '✓', from: w(5, 'is false', 1) }] },
      ].map((p, i) => (i === 0 ? { ...p, tags: [{ v: 'false' as const, from: falseAt, to: L4 }] } : p))} />
      <Bracket a={0} b={2} depth={40} color={GRN} sym="=" label="twins" pill={0.25} start={w(0, 'twins')} end={L4} />
      <Bracket a={1} b={3} depth={120} color={VIO} sym="≠" label="opposites" start={w(0, 'opposites')} end={L4} />
      <Say x={960} y={665} center start={one} end={L4} parts={[
        [<span key="1" style={{ color: OK }}>1</span>, w(1, 'one or three')],
        ['or', w(1, 'one or three', 1)],
        [<span key="3" style={{ color: OK, textDecoration: f >= falseAt + 8 ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8 }}>3</span>, w(1, 'one or three', 2)],
      ]} size={72} />
      <Contra x={1450} y={665} start={falseAt} end={L4} />
      <Chip x={960} y={520} center start={L5} color={OK} size={100}>1 knight</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const step = (n: number, text: string, y: number, start: number) => (
    <Chip key={n} x={960} y={y} center start={start} end={L2} color={[GRN, VIO, RED][n - 1]} soft size={64}>
      <span style={{ background: [GRN, VIO, RED][n - 1], color: '#fff', borderRadius: '50%', width: 76, height: 76, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
      {text}
    </Chip>
  );
  return (
    <>
      {step(1, 'Assume a type', 200, w('assume'))}
      {step(2, 'Follow every claim', 360, w('follow'))}
      {step(3, 'Cross out the case that breaks', 520, w('cross'))}
      <SignOff start={at(scene, 1, 0.1)} text="Challenge a friend with a knights-and-liars puzzle of your own. Stay truthful!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-dan': Sol1Dan,
  'sol1-bob': Sol1Bob,
  'sol1-twins': Sol1Twins,
  'sol1-cases': Sol1Cases,
  'sol1-check': Sol1Check,
  'sol2-pairs': Sol2Pairs,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the four speakers with "?" avatars. No answer, no choices.
const TH = [
  { c: C.blue, q: 'Same type.' },
  { c: AMB, q: 'Dan lies.' },
  { c: VIO, q: "Ann's a knight." },
  { c: '#ec6aa0', q: 'Exactly one knight!' },
];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Trust', <span key="u" style={{ color: RED }}>Anyone?</span>]}>
    <div style={{ width: 660, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
      {TH.map((t, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ width: '100%', height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${LINE}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 14px', fontSize: 48, fontWeight: 800, lineHeight: 1.1 }}>{t.q}</div>
          <div style={{ width: 120, height: 120, borderRadius: '50%', background: t.c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, border: '6px solid #fff', boxSizing: 'border-box', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
