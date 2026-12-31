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

export const SLUG = '2026-12-24-pump-teams-one-tank';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const TEAL = '#0a9fb0'; // large pump
const AMB = C.amber; // small pump
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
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
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the perimeter strip ----------
type Kind = '0' | '1' | '2' | '2+' | 'x';
// ---------- pumps ----------
const PWD: Record<string, number> = { L: 110, S: 70 };
const pxs = (kinds: string, s = 1, gap = 14) => {
  const out: number[] = [];
  let x = 0;
  for (const k of kinds) { out.push(x); x += PWD[k] * s + gap * s; }
  return out;
};
type PR = {
  x: number; y: number; kinds: string; start?: number | number[]; end?: number; s?: number; letters?: [string, string];
  vals?: Record<number, [string, number]>; cancel?: Record<number, number>; pulseL?: number; pulseS?: number; minFs?: number;
};
/** A row of pump icons (large = teal block, small = amber block). Icons only: not to scale. */
const PumpRow: React.FC<PR> = ({ x, y, kinds, start = 0, end = INF, s = 1, letters = ['L', 'S'], vals = {}, cancel = {}, pulseL, pulseS, minFs = 48 }) => {
  const f = useCurrentFrame();
  const xs = pxs(kinds, s);
  const hRow = 110 * s;
  return (
    <>
      {[...kinds].map((k, i) => {
        const st = Array.isArray(start) ? start[i] : start;
        if (f < st || f >= end) return null;
        const cs = cancel[i];
        const ct = cs === undefined ? 0 : ease(f, cs, 16);
        if (ct >= 1) return null;
        const w = PWD[k] * s;
        const pu = k === 'L' ? pulseL : pulseS;
        const pv = pu === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pu) / 26)));
        const sc = Math.min(1.1, pop(f, st)) * (1 + 0.14 * pv) * (1 - 0.5 * ct);
        const col = ct > 0.01 ? RED : k === 'L' ? TEAL : AMB;
        const fs = Math.max(minFs, (k === 'L' ? 0.58 : 0.7) * w);
        const v = vals[i];
        return (
          <div key={i} style={{ opacity: (1 - ct) * (1 - ease(f, end - 7, 7)) }}>
            <div style={{ position: 'absolute', left: x + xs[i], top: y + hRow - w, width: w, height: w, borderRadius: 18 * s, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${sc})`, boxShadow: pv > 0.05 ? `0 0 ${26 * pv}px ${col}` : '0 5px 12px rgba(30,40,80,0.16)' }}>
              {letters[k === 'L' ? 0 : 1]}
            </div>
            {v && f >= v[1] && (
              <div style={{ position: 'absolute', left: x + xs[i] - 10, top: y + hRow + 4, width: w + 20, textAlign: 'center', fontSize: 52, fontWeight: 900, color: INK, opacity: ease(f, v[1], 6), transform: `scale(${Math.min(1.12, pop(f, v[1]))})` }}>{v[0]}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Tank: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; water?: number }> = ({ x, y, w, h, start = 0, end = INF, water = 0.62 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, border: '10px solid #6f8fb8', borderTop: 'none', borderRadius: '8px 8px 34px 34px', background: '#fff', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${water * 100}%`, background: 'rgba(60,131,246,0.22)', borderTop: '6px solid rgba(60,131,246,0.55)' }} />
      </div>
    </div>
  );
};

/** One tile = one pump running for one hour (large: teal, small: amber). Flips in and out. */
const Tile: React.FC<{ x: number; y: number; c: string; start: number; end?: number; sz?: number }> = ({ x, y, c, start, end = INF, sz = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sx = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (sx <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: 10, background: c, transform: `scaleX(${sx})` }} />;
};

const CHVAL = ['10', '15', '20', '30', '40'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHVAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>{mk(m1, '2 big hoses and 1 small hose fill a kiddie pool in 6 hours.')} {mk(m2, '1 big hose and 3 small hoses fill it in 7 hours.')} {mk(m3, 'How many hours would 1 big hose take alone?')}</>
      ) : (
        <>{mk(m1, '3 large pumps and 2 small pumps empty a tank in 4 hours.')} {mk(m2, '1 large pump and 4 small pumps empty it in 6 hours.')} {mk(m3, 'How many hours would 1 large pump take alone?')}</>
      )}
    </div>
  );
};

const Stamp: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) rotate(-6deg) scale(${Math.min(1.1, pop(f, start))})`, whiteSpace: 'nowrap', border: `8px solid ${RED}`, borderRadius: 22, color: RED, background: 'rgba(255,255,255,0.92)', padding: '6px 30px', fontSize: 72, fontWeight: 900 }}>{children}</div>
  );
};

const Clock: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 170 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="-85 -85 170 170">
      <circle r={76} fill="#fff" stroke={VIO} strokeWidth={10} />
      <text textAnchor="middle" dominantBaseline="central" y={6} fontSize={110} fontWeight={900} fill={RED}>?</text>
    </svg>
  );
};

const STAG = (t: number, n: number, d = 3) => Array.from({ length: n }, (_, i) => t + i * d);
const R1 = 'LLLSS';
const R2 = 'LSSSS';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tTeams = wf(scene, 0, 'two pump teams');
  const tOne = wf(scene, 0, 'one large pump');
  return (
    <>
      <Tank x={120} y={290} w={340} h={380} start={4} />
      <Label x={290} y={700} start={20} size={48} color={C.muted}>pumps not to scale</Label>
      <PumpRow x={620} y={310} kinds={R1} start={STAG(tTeams, 5)} />
      <PumpRow x={620} y={480} kinds={R2} start={STAG(tTeams + 18, 5)} />
      <PumpRow x={1350} y={390} kinds="L" start={tOne} s={1.3} />
      <Clock x={1560} y={380} start={wf(scene, 0, 'how long')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const tL1 = wf(scene, 1, 'three large');
  const tS1 = wf(scene, 1, 'two small');
  const tL2 = wf(scene, 2, 'one large');
  const tS2 = wf(scene, 2, 'four small');
  const pulses = ['ten', 'fifteen', 'twenty', 'thirty', 'forty'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard w={1800} sz={48} m1={tL1} m2={tL2} m3={wf(scene, 3, 'how many')} />
      <ChoiceRow x={60} y={410} size={52} pulses={pulses} />
      <PumpRow x={100} y={540} kinds={R1} start={[...STAG(tL1, 3, 4), ...STAG(tS1, 2, 4)]} />
      <Chip x={720} y={555} start={wf(scene, 1, 'four hours')} color={INK} soft size={52}>4 hours</Chip>
      <PumpRow x={100} y={690} kinds={R2} start={[tL2, ...STAG(tS2, 4, 4)]} />
      <Chip x={720} y={705} start={wf(scene, 2, 'six hours')} color={INK} soft size={52}>6 hours</Chip>
      <PumpRow x={1250} y={620} kinds="L" start={wf(scene, 3, 'one large')} />
      <Chip x={1400} y={635} start={wf(scene, 3, 'how many')} color={RED} size={52}>? hours</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} />
    <ChoiceRow x={60} y={410} size={48} />
    <Chip x={60} y={545} start={wf(scene, 1, 'team one')} color={TEAL} size={52}>Team 1</Chip>
    <Chip x={60} y={695} start={wf(scene, 1, 'team two')} color={AMB} size={52}>Team 2</Chip>
    <PumpRow x={400} y={520} kinds={R1} pulseL={wf(scene, 0, 'large pumps')} pulseS={wf(scene, 0, 'small pumps')} />
    <PumpRow x={400} y={670} kinds={R2} pulseL={wf(scene, 0, 'large pumps')} pulseS={wf(scene, 0, 'small pumps')} />
    <PumpRow x={1250} y={600} kinds="L" start={wf(scene, 1, 'large pump')} />
    <Chip x={1400} y={615} start={wf(scene, 1, 'alone')} color={RED} size={52}>? hours</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={520} size={48} />
    <PumpRow x={60} y={630} kinds={R1} s={0.8} />
    <Chip x={520} y={635} start={0} color={INK} soft size={48}>4 hours</Chip>
    <PumpRow x={60} y={740} kinds={R2} s={0.8} />
    <Chip x={520} y={745} start={0} color={INK} soft size={48}>6 hours</Chip>
    <PumpRow x={960} y={690} kinds="L" s={0.8} />
    <Chip x={1070} y={695} start={0} color={RED} size={48}>? hours</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pick a tank size ----------
const Liters: SceneComponent = ({ scene }) => {
  const tFour = wf(scene, 1, 'four');
  const tSix = wf(scene, 1, 'six');
  const t120 = wf(scene, 1, 'one hundred twenty');
  return (
    <>
      <Tank x={70} y={230} w={340} h={380} />
      <Label x={240} y={380} start={t120} size={56} weight={900}>120 liters</Label>
      <Label x={520} y={170} center={false} start={0} size={52} color={TEAL}>Team 1</Label>
      <PumpRow x={520} y={230} kinds={R1} start={STAG(2, 5)} />
      <Chip x={1090} y={245} start={tFour} color={INK} soft size={52}>4 hours</Chip>
      <EqSplit x={520} y={360} parts={[[T`120 \div 4 =`, wf(scene, 2, 'four')], [T`30`, wf(scene, 2, 'thirty')], [W('liters per hour'), wf(scene, 2, 'liters')]]} size={64} />
      <Label x={520} y={460} center={false} start={0} size={52} color={AMB}>Team 2</Label>
      <PumpRow x={520} y={520} kinds={R2} start={STAG(2, 5)} />
      <Chip x={1090} y={535} start={tSix} color={INK} soft size={52}>6 hours</Chip>
      <EqSplit x={520} y={650} parts={[[T`120 \div 6 =`, wf(scene, 3, 'six')], [T`20`, wf(scene, 3, 'twenty')], [W('liters per hour'), wf(scene, 3, 'liters')]]} size={64} />
    </>
  );
};

const X0 = 100;
const K10 = 'LLLLLLSSSS';
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tD = wf(scene, 0, 'doubling');
  const tT2 = wf(scene, 0, 'team two');
  const tSl = wf(scene, 2, 'take away');
  const tCL = wf(scene, 2, 'one large');
  const tCS = wf(scene, 2, 'four small');
  const t20 = wf(scene, 2, 'twenty');
  const t40 = wf(scene, 3, 'forty');
  const tEach = wf(scene, 3, 'eight');
  const tEq = wf(scene, 4, 'one hundred twenty');
  const t15 = wf(scene, 5, 'fifteen');
  const X2 = X0 + pxs(K10)[5];
  const x2 = X0 + (X2 - X0) * ease(f, tSl, 24);
  const c1: Record<number, number> = { 5: tCL };
  const c2: Record<number, number> = { 0: tCL };
  [6, 7, 8, 9].forEach((k, j) => { c1[k] = tCS + j * 4; c2[j + 1] = tCS + j * 4; });
  const vals: Record<number, [string, number]> = {};
  [0, 1, 2, 3, 4].forEach((k, j) => { vals[k] = ['8', tEach + j * 4]; });
  return (
    <>
      <PumpRow x={X0} y={250} kinds={R1} end={tD} />
      <PumpRow x={X0} y={250} kinds={K10} start={[tD, tD, tD, tD + 6, tD + 10, tD + 14, tD, tD, tD + 18, tD + 22]} cancel={c1} vals={vals} />
      <PumpRow x={x2} y={450} kinds={R2} start={tT2} cancel={c2} />
      <Chip x={1230} y={265} start={wf(scene, 1, 'sixty')} end={t40} color={INK} soft size={52}>60 liters per hour</Chip>
      <Chip x={1230} y={465} start={t20} end={at(scene, 3)} color={INK} soft size={52}>20 liters per hour</Chip>
      <Chip x={1230} y={265} start={t40} color={OK} size={52}>40 liters per hour</Chip>
      <EqSplit x={100} y={540} parts={[[T`60 - 20 =`, t20], [T`40`, t40]]} size={64} />
      <EqSplit x={100} y={630} parts={[[T`120 \div 8 = ?`, tEq]]} size={64} />
      <ChoiceRow x={100} y={745} size={48} start={at(scene, 5)} greenAt={t15} />
      <Badge x={1450} y={620} value="15" start={t15} />
      <Label x={1720} y={585} start={t15} size={72} weight={900}>hours</Label>
      <Confetti x={1450} y={620} start={t15} seed={15} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const t3 = wf(scene, 1, 'three large');
  const tEach = wf(scene, 1, 'three each');
  const t8 = wf(scene, 2, 'eight');
  const t3b = wf(scene, 2, 'three');
  const tWorks = wf(scene, 2, 'works');
  const lv: Record<number, [string, number]> = { 0: ['8', t3], 1: ['8', t3 + 4], 2: ['8', t3 + 8], 3: ['3', tEach], 4: ['3', tEach + 4] };
  const lv2: Record<number, [string, number]> = { 0: ['8', t8], 1: ['3', t3b], 2: ['3', t3b + 4], 3: ['3', t3b + 8], 4: ['3', t3b + 12] };
  return (
    <>
      <PumpRow x={100} y={200} kinds={R1} start={0} vals={lv} />
      <EqSplit x={720} y={185} parts={[[T`3 \times 8 =`, t3], [T`24`, wf(scene, 1, 'twenty four')]]} size={64} />
      <EqSplit x={720} y={280} parts={[[T`30 - 24 =`, wf(scene, 1, 'leaves')], [T`6`, wf(scene, 1, 'six')]]} size={64} />
      <PumpRow x={100} y={450} kinds={R2} start={0} vals={lv2} />
      <EqSplit x={720} y={465} parts={[[T`8 + 4 \times 3 =`, t8], [T`20`, wf(scene, 2, 'twenty')]]} size={64} />
      <Dot x={1500} y={505} value="✓" start={tWorks} color={OK} size={130} />
      <ChoiceRow x={100} y={735} size={48} greenAt={wf(scene, 0, 'choice b')} />
    </>
  );
};

// ---------- solution 2: pump hours ----------
const PITCH = 64;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const T1X = 130, T2X = 760, TY = 270;
  const tTrade = wf(scene, 5, 'trade');
  const tTeal1 = wf(scene, 1, 'twelve');
  const tAmb1 = wf(scene, 1, 'eight');
  const tTeal2 = wf(scene, 2, 'six large');
  const tAmb2 = wf(scene, 2, 'twenty');
  const grid = (x: number, rows: ('T' | 'A')[], cols: number, s: number[], flipAmber?: number) =>
    rows.flatMap((k, r) =>
      Array.from({ length: cols }, (_, c) => (
        <Tile key={`${x}-${r}-${c}`} x={x + c * PITCH} y={TY + r * PITCH} c={k === 'T' ? TEAL : AMB} start={s[r] + c * 2}
          end={flipAmber !== undefined && k === 'A' ? flipAmber + c * 2 + (r - 3) * 8 : INF} />
      )),
    );
  const blk = (to: number) => (
    <>
      <Chip x={T1X} y={180} start={wf(scene, 1, 'team one')} end={to} color={TEAL} size={52}>Team 1</Chip>
      <Chip x={T1X + 270} y={180} start={wf(scene, 1, 'four hours')} end={to} color={INK} soft size={52}>4 hours</Chip>
      <Chip x={T2X} y={180} start={wf(scene, 2, 'team two')} end={to} color={AMB} size={52}>Team 2</Chip>
      <Chip x={T2X + 270} y={180} start={wf(scene, 2, 'six hours')} end={to} color={INK} soft size={52}>6 hours</Chip>
      {grid(T1X, ['T', 'T', 'T', 'A', 'A'], 4, [tTeal1, tTeal1 + 8, tTeal1 + 16, tAmb1, tAmb1 + 8], tTrade)}
      {grid(T2X, ['T', 'A', 'A', 'A', 'A'], 6, [tTeal2, tAmb2, tAmb2 + 6, tAmb2 + 12, tAmb2 + 18])}
      {[0, 1, 2].map((k) => <Tile key={`n${k}`} x={T1X + k * PITCH} y={TY + 3 * PITCH} c={TEAL} start={tTrade + 22 + k * 6} />)}
      <EqSplit x={T1X} y={600} end={L[5]} parts={[[T`3 \times 4 =`, tTeal1], [T`12`, tTeal1 + 8]]} size={64} color={TEAL} />
      <EqSplit x={T1X} y={690} end={L[5]} parts={[[T`2 \times 4 =`, tAmb1], [T`8`, tAmb1 + 8]]} size={64} color="#b97800" />
      <EqSplit x={T2X} y={600} parts={[[T`1 \times 6 =`, tTeal2], [T`6`, tTeal2 + 8]]} size={64} color={TEAL} end={L[6]} />
      <EqSplit x={T2X} y={690} parts={[[T`4 \times 6 =`, tAmb2], [T`24`, wf(scene, 2, 'twenty four', 0, 6)]]} size={64} color="#b97800" end={L[6]} />
      {/* L4 brackets */}
      <div style={{ position: 'absolute', left: 1170, top: TY, width: 0, height: PITCH - 8, borderLeft: `8px solid ${TEAL}`, opacity: ease(f, wf(scene, 3, 'six'), 8) * (f < L[4] ? 1 : 0) }} />
      <div style={{ position: 'absolute', left: 1170, top: TY + PITCH, width: 0, height: 4 * PITCH - 8, borderLeft: `8px solid ${AMB}`, opacity: ease(f, wf(scene, 3, 'sixteen'), 8) * (f < L[4] ? 1 : 0) }} />
      <Chip x={1200} y={TY + 16} start={wf(scene, 3, 'six')} end={L[4]} color={TEAL} size={52}>6 fewer</Chip>
      <Chip x={1200} y={TY + 130} start={wf(scene, 3, 'sixteen')} end={L[4]} color={AMB} size={52}>16 more</Chip>
      {/* L5 */}
      <EqSplit x={1230} y={TY} parts={[[T`16 \text{ small} =`, wf(scene, 4, 'sixteen')], [T`6 \text{ large}`, wf(scene, 4, 'six')]]} size={64} />
      <EqSplit x={1230} y={TY + 130} parts={[[T`8 \text{ small} =`, wf(scene, 4, 'eight')], [T`3 \text{ large}`, wf(scene, 4, 'three')]]} size={64} />
      <EqSplit x={T1X} y={620} parts={[[T`12 + 3 =`, wf(scene, 5, 'twelve')], [T`15`, wf(scene, 5, 'fifteen')]]} size={64} />
    </>
  );
  const t15 = wf(scene, 6, 'fifteen');
  const run = wf(scene, 6, 'run');
  return (
    <>
      {/* L1 legend */}
      <Win from={0} to={L[1]}>
        <Tile x={420} y={330} c={TEAL} start={wf(scene, 0, 'pump hours')} sz={100} />
        <Label x={560} y={345} center={false} start={wf(scene, 0, 'pump hours')} size={60}>1 large pump, 1 hour</Label>
        <Tile x={420} y={500} c={AMB} start={wf(scene, 0, 'one pump')} sz={100} />
        <Label x={560} y={515} center={false} start={wf(scene, 0, 'one pump')} size={60}>1 small pump, 1 hour</Label>
      </Win>
      <Win from={L[1] - 2} to={L[6]}>{blk(L[6])}</Win>
      {/* L7 one pump, 15 tiles */}
      <PumpRow x={130} y={420} kinds="L" start={L[6] + 6} />
      {Array.from({ length: 15 }, (_, k) => <Tile key={`r${k}`} x={330 + k * PITCH} y={447} c={TEAL} start={run + k * 3} />)}
      <Label x={810} y={540} start={t15} size={72} weight={900} color={OK}>15 hours</Label>
      <Label x={960} y={640} start={wf(scene, 7, 'trade')} size={56}>Pick it when the trade comes out whole</Label>
      <EqSplit x={960} y={740} center parts={[[T`8 \text{ small} = 3 \text{ large}`, wf(scene, 7, 'eight')]]} size={64} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number, x = 100) => (
    <>
      <Chip x={x} y={180} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={x + 100} y={180} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const t3 = wf(scene, 0, 'three');
  return (
    <>
      <Card x={60} y={150} w={1800} h={650} start={0} end={L[3]} />
      {/* E 40 */}
      {hdr('E', '40', wf(scene, 0, 'choice e'), wf(scene, 0, 'forty'), L[1])}
      <PumpRow x={160} y={380} kinds="S" start={wf(scene, 0, 'small pump')} end={L[1]} s={1.4} />
      <Chip x={380} y={410} start={wf(scene, 0, 'alone')} end={L[1]} color={INK} soft size={52}>1 small pump alone</Chip>
      <EqSplit x={160} y={600} end={L[1]} parts={[[T`120 \div`, wf(scene, 0, 'one hundred twenty')], [T`3 =`, t3], [T`40`, t3 + 8]]} size={72} />
      {/* A 10 */}
      {hdr('A', '10', wf(scene, 1, 'choice a'), wf(scene, 1, 'ten'), L[3])}
      <EqSplit x={160} y={300} end={L[3]} parts={[[T`4 + 6 =`, wf(scene, 1, 'four')], [T`10`, wf(scene, 1, 'six', 0, 8)]]} size={64} />
      <EqSplit x={160} y={420} end={L[3]} parts={[[T`120 \div 10 =`, wf(scene, 2, 'then')], [T`12`, wf(scene, 2, 'twelve')]]} size={64} />
      <Label x={780} y={436} center={false} start={wf(scene, 2, 'large')} end={L[3]} size={52} color={TEAL}>liters per hour, each large pump</Label>
      <EqSplit x={160} y={540} end={L[3]} parts={[[T`3 \times 12 =`, wf(scene, 2, 'three of them')], [T`36`, wf(scene, 2, 'beat')], [T`> 30`, wf(scene, 2, 'thirty')]]} size={64} />
      <Label x={160} y={660} center={false} start={wf(scene, 2, 'thirty')} end={L[3]} size={52} color={RED}>more than all of team 1 makes</Label>
      {/* C 20 and D 30 */}
      {hdr('C', '20', wf(scene, 3, 'choices c'), wf(scene, 3, 'twenty'), INF, 100)}
      {hdr('D', '30', wf(scene, 3, 'and d'), wf(scene, 3, 'thirty'), INF, 900)}
      <Chip x={100} y={330} start={wf(scene, 3, 'liters per hour')} color={INK} soft size={52}>20 liters per hour</Chip>
      <Chip x={900} y={330} start={wf(scene, 3, 'liters per hour', 0, 12)} color={INK} soft size={52}>30 liters per hour</Chip>
      <Stamp x={960} y={540} start={wf(scene, 4, 'speeds')}>speed, not hours</Stamp>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={250} w={1800} sz={48} variant m1={wf(scene, 0, 'two big')} m2={wf(scene, 1, 'one big')} m3={wf(scene, 1, 'how many')} />
    <PumpRow x={100} y={560} kinds="LLS" letters={['B', 'S']} start={STAG(wf(scene, 0, 'two big'), 3, 5)} />
    <Chip x={600} y={575} start={wf(scene, 0, 'six hours')} color={INK} soft size={52}>6 hours</Chip>
    <PumpRow x={100} y={700} kinds="LSSS" letters={['B', 'S']} start={STAG(wf(scene, 1, 'one big'), 4, 5)} />
    <Chip x={600} y={715} start={wf(scene, 1, 'seven hours')} color={INK} soft size={52}>7 hours</Chip>
    <PumpRow x={1250} y={640} kinds="L" letters={['B', 'S']} start={wf(scene, 1, 'how many')} />
    <Chip x={1400} y={655} start={wf(scene, 1, 'how many')} color={RED} size={52}>? hours</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={250} w={1240} sz={48} variant />
    <PumpRow x={60} y={600} kinds="LLS" letters={['B', 'S']} s={0.8} />
    <Chip x={400} y={605} start={0} color={INK} soft size={48}>6 hours</Chip>
    <PumpRow x={60} y={710} kinds="LSSS" letters={['B', 'S']} s={0.8} />
    <Chip x={400} y={715} start={0} color={INK} soft size={48}>7 hours</Chip>
    <PumpRow x={860} y={660} kinds="L" letters={['B', 'S']} s={0.8} />
    <Chip x={970} y={665} start={0} color={RED} size={48}>? hours</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const KV = 'LLLLLLSSS';
  const XV2 = X0 + pxs(KV)[5];
  const tTr = wf(scene, 2, 'triple');
  const t210 = wf(scene, 2, 'two hundred ten');
  const tTake = wf(scene, 3, 'take away');
  const t150 = wf(scene, 3, 'one hundred fifty');
  const t30 = wf(scene, 3, 'thirty');
  const t14 = wf(scene, 5, 'fourteen');
  const c1: Record<number, number> = { 5: tTake, 6: tTake + 4, 7: tTake + 8, 8: tTake + 12 };
  const c2: Record<number, number> = { 0: tTake, 1: tTake + 4, 2: tTake + 8, 3: tTake + 12 };
  const vals: Record<number, [string, number]> = {};
  [0, 1, 2, 3, 4].forEach((k, j) => { vals[k] = ['30', t30 + j * 4]; });
  return (
    <>
      <Chip x={100} y={140} start={wf(scene, 0, 'four hundred twenty')} color={VIO} size={52}>Pool: 420 liters</Chip>
      <PumpRow x={X0} y={250} kinds="LLS" letters={['B', 'S']} end={tTr} />
      <PumpRow x={X0} y={250} kinds={KV} letters={['B', 'S']} start={[tTr, tTr, tTr + 6, tTr + 10, tTr + 14, tTr + 18, tTr, tTr + 22, tTr + 26]} cancel={c1} vals={vals} />
      <PumpRow x={XV2} y={450} kinds="LSSS" letters={['B', 'S']} cancel={c2} />
      <Chip x={1230} y={265} start={wf(scene, 0, 'six')} end={at(scene, 1)} color={INK} soft size={52}>6 hours</Chip>
      <Chip x={1230} y={465} start={wf(scene, 0, 'seven')} end={at(scene, 1)} color={INK} soft size={52}>7 hours</Chip>
      <Chip x={1230} y={265} start={wf(scene, 1, 'seventy')} end={tTr} color={INK} soft size={52}>70 liters per hour</Chip>
      <Chip x={1230} y={465} start={wf(scene, 1, 'sixty')} end={tTake} color={INK} soft size={52}>60 liters per hour</Chip>
      <Chip x={1230} y={265} start={t210} end={tTake} color={INK} soft size={52}>210 liters per hour</Chip>
      <Chip x={1230} y={265} start={t150} color={OK} size={52}>150 liters per hour</Chip>
      <EqSplit x={100} y={570} parts={[[T`210 - 60 =`, tTake], [T`150`, t150]]} size={64} />
      <EqSplit x={100} y={680} parts={[[T`420 \div 30 = ?`, wf(scene, 4, 'four hundred twenty')]]} size={64} />
      <Badge x={1450} y={640} value="14" start={t14} />
      <Label x={1720} y={605} start={t14} size={72} weight={900}>hours</Label>
      <Confetti x={1450} y={640} start={t14} seed={14} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const tSub = wf(scene, 0, 'subtract');
  const c1: Record<number, number> = {};
  const c2: Record<number, number> = {};
  [6, 7, 8, 9].forEach((k, j) => { c1[k] = tSub + j * 4; c2[j + 1] = tSub + j * 4; });
  const XR = X0 + pxs(K10)[5];
  return (
    <>
      <Win from={0} to={L1}>
        <PumpRow x={X0} y={300} kinds={K10} cancel={c1} />
        <PumpRow x={XR} y={480} kinds={R2} cancel={c2} />
        <Label x={960} y={680} start={wf(scene, 0, 'disappears')} size={72} weight={900} color={OK}>The small pumps disappear!</Label>
      </Win>
      <Tank x={700} y={230} w={340} h={380} start={wf(scene, 1, 'no tank')} end={L2} />
      <Chip x={870} y={360} center start={wf(scene, 1, 'no tank')} end={L2} color={VIO} soft size={56}>? liters</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-liters': Liters,
  'sol1-match': Match,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tank, both teams with their hours, one large pump with "?". No liters, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Pump,', <span key="u" style={{ color: RED }}>Alone?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tank x={0} y={90} w={190} h={330} water={0.55} start={-99} />
      <PumpRow x={230} y={50} kinds={R1} s={0.62} minFs={0} start={-99} />
      <Chip x={230} y={124} start={-99} color={INK} soft size={44}>4 hours</Chip>
      <PumpRow x={230} y={262} kinds={R2} s={0.62} minFs={0} start={-99} />
      <Chip x={230} y={338} start={-99} color={INK} soft size={44}>6 hours</Chip>
      <PumpRow x={230} y={452} kinds="L" s={0.9} minFs={0} start={-99} />
      <Label x={450} y={442} center={false} start={-99} size={120} weight={900} color={RED}>?</Label>
    </div>
  </ThumbFrame>
);

export type { Scene };
