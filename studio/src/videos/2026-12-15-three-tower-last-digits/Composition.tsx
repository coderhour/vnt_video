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

export const SLUG = '2026-12-15-three-tower-last-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GREY = '#b8bdca';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset inside the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gy = (s: string | number) => T`\textcolor{#b8bdca}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;

const ladder = (b: number) => {
  const r = [b % 1000];
  for (let k = 0; k < 11; k++) r.push((r[k] * r[k]) % 1000);
  return r; // r[k] = b^(2^k) mod 1000
};
const G = ladder(3); // 3, 9, 81, 561, 721, 841, 281, 961, 521, 441, 481, 361
const P = ladder(13); // 13, 169, 561, 721, ...
const pad3 = (n: number) => String(n).padStart(3, '0');
const TOWER = T`3^{(4^{5})}`;
const TOWER13 = T`13^{(4^{5})}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Parts on one baseline, each fading in at its own frame; optional third value = frame where that part dims. Strings are KaTeX. */
type Part = [string | React.ReactNode, number, number?];
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 72, center = false, color = C.ink, end = INF, gap = 16,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, d], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) * (d === undefined ? 1 : 1 - 0.72 * ease(f, d, 10)), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 56, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 70, height: 70, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>✗</div>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', fontSize: size * 0.72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>✓</div>
  );
};

// ---------- the tower and the ending tiles ----------
const Tower: React.FC<{ cx: number; y: number; scale?: number; tex?: string; start?: number; end?: number; hl?: number }> = ({ cx, y, scale = 1, tex = TOWER, start = 0, end = INF, hl }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = hl !== undefined && f >= hl ? T`3^{(${ac('4^{5}')})}` : tex;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, whiteSpace: 'nowrap', transform: `translateX(-50%) scale(${scale})`, transformOrigin: '50% 0', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={t} size={200} />
    </div>
  );
};

type TEntry = { at: number; d: string[]; green?: boolean };
/** Three ending tiles (centre `cx`) with grey "…" tiles for the hidden rest to their left. */
const Tiles: React.FC<{ cx: number; y: number; s?: number; entries: TEntry[]; grey?: number; stretchAt?: number; pulse?: number; shake?: number; start?: number; end?: number; hot?: number; greyOp?: number }> = ({
  cx, y, s = 120, entries, grey = 2, stretchAt, pulse, shake, start = 0, end = INF, hot, greyOp = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = 12;
  const gw = s * 0.8;
  const triple = 3 * s + 2 * gap;
  const left = cx - triple / 2;
  let j = 0;
  entries.forEach((e, i) => { if (f >= e.at) j = i; });
  const cur = entries[j];
  const prev = j > 0 ? entries[j - 1] : undefined;
  const lead = (() => { const k = cur.d.findIndex((d) => d !== '0'); return k < 0 ? 0 : k; })();
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const sh = shake !== undefined && f >= shake && f < shake + 30 ? Math.sin((f - shake) * 1.5) * 12 * (1 - (f - shake) / 30) : 0;
  const hotP = hot !== undefined && f >= hot;
  const nGrey = stretchAt === undefined ? grey : 16;
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: s * 1.15, opacity: op }}>
      {Array.from({ length: nGrey }, (_, i) => {
        const x = left - (i + 1) * (gw + gap);
        if (x < -gw) return null;
        const vis = stretchAt === undefined || i < grey ? 1 : ease(f, stretchAt + (i - grey) * 2, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 0, width: gw, height: s * 1.15, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: '5px solid #cfd4e2', color: GREY, fontSize: s * 0.5, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: vis * greyOp }}>
            …
          </div>
        );
      })}
      {cur.d.map((d, i) => {
        const changed = prev && prev.d[i] !== d;
        const q = changed ? ease(f, cur.at, 10) : 1;
        const green = cur.green;
        return (
          <div key={i} style={{ position: 'absolute', left: left + i * (s + gap) + sh, top: 0, width: s, height: s * 1.15, boxSizing: 'border-box', borderRadius: 20, background: green ? 'rgba(33,196,93,0.16)' : '#fff', border: `6px solid ${green ? OK : hotP ? AMB : GRN}`,
            boxShadow: hotP ? `0 0 22px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: `scale(${1 + 0.12 * pl})` }}>
            <span style={{ fontSize: s * 0.62, fontWeight: 900, color: green ? OK : i < lead ? GREY : d === '?' ? GRN : C.ink, transform: `translateY(${(1 - q) * -50}px) scale(${0.8 + 0.2 * q})`, opacity: 0.3 + 0.7 * q }}>{d}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; tex?: string; m1?: number; m2?: number; start?: number }> = ({ x = 60, y, w, sz, tex = TOWER, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      What are the {mk(m1, 'last three digits')} of {mk(m2, <Tex tex={tex} size={96} />)}?
    </div>
  );
};
const CHOICES = [241, 281, 481, 521, 841];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- odometer of three digit wheels ----------
type WSeq = { at: number; d: number };
const Odo: React.FC<{ cx: number; y: number; wheels: WSeq[][]; dashed?: boolean; green?: number; start?: number; end?: number }> = ({ cx, y, wheels, dashed = false, green = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ww = 140, wh = 180, gap = 16;
  const left = cx - (3 * ww + 2 * gap) / 2;
  const isG = f >= green;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: wh, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {wheels.map((w, i) => {
        let j = 0;
        w.forEach((e, k) => { if (f >= e.at) j = k; });
        const cur = w[j];
        const prev = j > 0 ? w[j - 1] : undefined;
        const p = prev && prev.d !== cur.d ? ease(f, cur.at, 12) : 1;
        const dig: React.CSSProperties = { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: isG ? OK : C.ink };
        return (
          <div key={i} style={{ position: 'absolute', left: left + i * (ww + gap), top: 0, width: ww, height: wh, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 24, background: isG ? 'rgba(33,196,93,0.14)' : '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${isG ? OK : dashed ? MET : GRN}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            {prev && p < 1 && <div style={{ ...dig, transform: `translateY(${p * 110}px)`, opacity: 1 - p }}>{prev.d}</div>}
            <div style={{ ...dig, transform: `translateY(${(p - 1) * 110}px)`, opacity: p }}>{cur.d}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const can = wf(scene, 0, 'last three');
  const dg = wf(scene, 0, 'four hundred eighty-nine');
  return (
    <>
      <Chip x={960} y={125} center start={2} color={VIO} size={52}>Gita's dare</Chip>
      <Tower cx={960} y={235} scale={1.1} />
      <Tiles cx={1090} y={600} s={130} entries={[{ at: 0, d: ['?', '?', '?'] }]} pulse={can} />
      <Label x={1090} y={760} start={dg} size={52} color={GREY}>489 digits</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const mix = (a: number, b: number) => a + (b - a) * k;
  const pulses = [
    wf(scene, 2, 'two hundred forty-one'), wf(scene, 2, 'two hundred eighty-one'), wf(scene, 2, 'four hundred eighty-one'),
    wf(scene, 2, 'five hundred twenty-one'), wf(scene, 2, 'eight hundred forty-one'),
  ];
  return (
    <>
      <QCard y={170} w={1800} sz={60} m1={wf(scene, 1, 'last three digits')} m2={wf(scene, 1, 'three raised')} />
      <ChoiceRow x={60} y={380} size={56} pulses={pulses} />
      <Tower cx={mix(960, 520)} y={mix(210, 540)} scale={mix(1.1, 0.8)} />
      <Tiles cx={mix(1090, 1380)} y={mix(590, 600)} s={mix(130, 120)} entries={[{ at: 0, d: ['?', '?', '?'] }]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const hl = wf(scene, 0, 'four to the fifth');
  const eq = wf(scene, 0, 'one thousand twenty-four');
  const morph = wf(scene, 1, 'three to the power');
  const strip = wf(scene, 1, 'far too big');
  const toP = at(scene, 1);
  return (
    <>
      <Tower cx={960} y={180} scale={1.1} end={morph} hl={hl} />
      <Eq x={960} y={190} center start={morph} tex={T`3^{1024}`} size={220} />
      <Label x={1290} y={215} start={hl} end={toP} size={52} color={AMB} center={false}>← top first</Label>
      <Eq x={960} y={470} center start={eq} tex={T`4^{5} = 1024`} size={88} />
      <Tiles cx={1380} y={650} s={120} entries={[{ at: 0, d: ['?', '?', '?'] }]} stretchAt={strip} start={0} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={170} w={1250} sz={52} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={170} w={1250} sz={52} tex={TOWER13} />
    <Tiles cx={900} y={560} s={130} entries={[{ at: 0, d: ['?', '?', '?'] }]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: keep three digits ----------
const Keep: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const lastThree = wf(scene, 0, 'last three digits');
  const th = wf(scene, 1, 'whole thousands');
  const times = wf(scene, 1, 'times');
  const stay = wf(scene, 1, 'stay whole thousands');
  const never = wf(scene, 1, 'never touch');
  const ten = wf(scene, 2, 'ten twos');
  const tenth = wf(scene, 2, 'two to the tenth');
  return (
    <>
      <Eq x={960} y={170} center start={0} end={L1} tex={T`3^{1024}`} size={150} />
      <Tiles cx={1180} y={440} s={130} entries={[{ at: 0, d: ['?', '?', '?'] }]} grey={3} greyOp={0.55} hot={lastThree} />
      <Label x={1180} y={620} start={lastThree} end={L1} size={56} color={AMB}>the last three digits</Label>
      <Win from={th - 4} to={L2}>
        <Label x={960} y={150} start={th} size={64} weight={900}>whole thousands × any whole number</Label>
        <Label x={960} y={240} start={stay} size={72} weight={900} color={GRN}>= whole thousands</Label>
        <Label x={650} y={350} start={th} size={56} color={MET}>thousands</Label>
        <div style={{ position: 'absolute', left: 962, top: 430, width: 10, height: 190, borderRadius: 5, background: RED, opacity: ease(useCurrentFrame(), never, 10) }} />
        <Label x={800} y={640} start={never} size={56} color={RED}>never touch</Label>
      </Win>
      <Seq x={960} y={180} center parts={[[T`1024 =`, wf(scene, 2, 'one thousand twenty-four')], [T`\underbrace{2\times 2\times\cdots\times 2}_{10\text{ twos}}`, ten], [T`= 2^{10}`, tenth]]} />
    </>
  );
};

// ---------- solution 1: the squaring ladder ----------
const LX0 = 150, LX1 = 650, LY0 = 185, LP = 110;
const Rung: React.FC<{ k: number; start: number; val: string; valAt?: number; ok?: boolean }> = ({ k, start, val, valAt = start, ok = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const x = k < 6 ? LX0 : LX1;
  const y = LY0 + (k % 6) * LP;
  return (
    <>
      {k > 0 && <div style={{ position: 'absolute', left: x - 70, top: y + 18, fontSize: 52, fontWeight: 900, color: MET, opacity: p }}>↓²</div>}
      <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 40, width: 420, height: 96, boxSizing: 'border-box', opacity: p, background: '#fff', border: `4px solid ${ok ? OK : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <Tex tex={`3^{${2 ** k}}`} size={72} />
        <span style={{ fontSize: 56, color: MET }}>→</span>
        <span style={{ fontSize: 60, fontWeight: 900, color: ok ? OK : GRN, minWidth: 120, textAlign: 'right', opacity: ease(f, valAt, 8) }}>{val}</span>
      </div>
    </>
  );
};

const PX = 1100;
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const r = [
    wf(scene, 0, 'start with'),
    wf(scene, 1, 'is nine', 1),
    wf(scene, 1, 'is eighty-one', 1),
    wf(scene, 1, 'six thousand five hundred sixty-one'),
    wf(scene, 2, 'seven hundred twenty-one'),
    wf(scene, 3, 'eight hundred forty-one'),
    wf(scene, 4, 'two hundred eighty-one'),
    wf(scene, 4, 'nine hundred sixty-one'),
    wf(scene, 5, 'five hundred twenty-one'),
    wf(scene, 5, 'four hundred forty-one'),
    wf(scene, 6, 'number ten'),
  ];
  const drop = L(7) + 8;
  const filled = r.filter((s, k) => k > 0 && f >= s).length;
  const lab: [number, string][] = [
    [wf(scene, 0, 'ten times'), '0 / 10'], [wf(scene, 3, 'five squarings'), '5 / 10'],
    [wf(scene, 5, 'nine squarings'), '9 / 10'], [wf(scene, 6, 'number ten', 1), '10 / 10'],
  ];
  const cur = [...lab].reverse().find(([s, t]) => f >= s && parseInt(t, 10) === filled);
  const tiles: TEntry[] = [
    { at: 0, d: ['?', '?', '?'] },
    { at: r[0], d: ['0', '0', '3'] }, { at: r[1], d: ['0', '0', '9'] }, { at: r[2], d: ['0', '8', '1'] }, { at: r[3], d: ['5', '6', '1'] },
    { at: r[4], d: ['7', '2', '1'] }, { at: r[5], d: ['8', '4', '1'] }, { at: r[6], d: ['2', '8', '1'] }, { at: r[7], d: ['9', '6', '1'] },
    { at: r[8], d: ['5', '2', '1'] }, { at: r[9], d: ['4', '4', '1'] }, { at: drop, d: ['4', '8', '1'], green: true },
  ];
  const sqz = wf(scene, 0, 'squaring');
  const rowY = 295;
  return (
    <>
      {/* the ladder */}
      {r.map((s, k) => (
        <Rung key={k} k={k} start={s} val={k === 10 ? (f >= drop ? String(G[10]) : '?') : k === 0 ? '3' : String(G[k])} ok={k === 10 && f >= drop} />
      ))}
      <Chip x={650} y={98} start={wf(scene, 4, 'halfway')} end={L(5)} color={AMB} size={52}>Halfway!</Chip>
      {/* right panel */}
      <Chip x={PX} y={rowY} start={sqz} end={L(1)} color={VIO} soft size={50}>square → exponent doubles</Chip>
      <Win from={lab[0][0]}>
        <div style={{ position: 'absolute', left: PX, top: 175, fontSize: 52, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{cur ? <>squarings: <span style={{ color: GRN, fontWeight: 900 }}>{cur[1]}</span></> : null}</div>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: PX + i * 58, top: 245, width: 40, height: 40, borderRadius: '50%', background: i < filled ? GRN : NEU, border: `3px solid ${i < filled ? GRN : '#cfd4e2'}` }} />
        ))}
      </Win>
      {/* L2 */}
      <Seq x={PX} y={rowY} end={L(2)} parts={[[T`3^{2} =`, wf(scene, 1, 'three squared')], ['9', r[1]]]} />
      <Seq x={PX} y={rowY + 88} end={L(2)} parts={[[T`9^{2} =`, wf(scene, 1, 'nine squared')], ['81', r[2]]]} />
      <Seq x={PX} y={rowY + 176} end={L(2)} parts={[[T`81^{2} =`, wf(scene, 1, 'eighty-one squared')], [`${gy('6')}{,}561`, r[3] - 4]]} />
      {/* L3 */}
      <Seq x={PX} y={rowY} end={L(3)} parts={[[T`561^{2} =`, wf(scene, 2, 'squared')], [`${gy('314{,}')}721`, wf(scene, 2, 'three hundred fourteen')]]} />
      {/* L4 */}
      <Seq x={PX} y={rowY} end={L(4)} parts={[[T`721^{2} =`, wf(scene, 3, 'its square')], [T`\ldots 841`, r[5]]]} />
      {/* L5 */}
      <Seq x={PX} y={rowY} end={L(5)} parts={[[T`841^{2} = \ldots 281`, r[6]]]} />
      <Seq x={PX} y={rowY + 100} end={L(5)} parts={[[T`281^{2} = \ldots 961`, r[7]]]} />
      {/* L6 */}
      <Seq x={PX} y={rowY} end={L(6)} parts={[[T`961^{2} = \ldots 521`, r[8]]]} />
      <Seq x={PX} y={rowY + 100} end={L(6)} parts={[[T`521^{2} = \ldots 441`, r[9]]]} />
      {/* L7 */}
      <Seq x={PX} y={rowY} end={L(7)} parts={[[T`441^{2} = ?`, wf(scene, 6, 'square four hundred forty-one')]]} />
      {/* L8 */}
      <Seq x={PX} y={rowY} parts={[[`441^{2} = ${gy('194{,}')}481`, L(7)]]} />
      <Tiles cx={1520} y={595} s={120} entries={tiles} grey={0} shake={wf(scene, 6, 'keep the last three digits')} start={r[0] - 2} />
      <Confetti x={1520} y={660} start={drop} seed={7} />
      <Chime start={lineEnd(scene, 7)} />
      <ChoiceRow x={700} y={748} size={52} greenAt={drop + 4} start={r[0]} />
    </>
  );
};

// ---------- solution 1: two-digit check ----------
const TINT: Record<number, string> = { 81: GRN, 61: AMB, 21: VIO, 41: BLU };
const CK = [81, 61, 21, 41, 81, 61, 21, 41, 81];
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [
    wf(scene, 0, 'from eighty-one on', 1), wf(scene, 0, 'sixty-one'), wf(scene, 0, 'twenty-one'), wf(scene, 0, 'forty-one'), wf(scene, 0, 'eighty-one', 0, 1),
    wf(scene, 1, 'eight more'), wf(scene, 1, 'eight more') + 9, wf(scene, 1, 'eight more') + 18, wf(scene, 1, 'two full loops'),
  ];
  const X0 = 140, PXC = 190, CY = 440;
  const cx = (i: number) => X0 + i * PXC + 80;
  const loopS = wf(scene, 1, 'loop of four');
  const more = wf(scene, 1, 'eight more');
  const fits = wf(scene, 1, 'it fits');
  const brace = (a: number, b: number, s: number, o: number) => (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s, 10) * o }} width={1920} height={1080}>
      <path d={`M ${cx(a)} ${CY + 125} L ${cx(a)} ${CY + 150} L ${cx(b)} ${CY + 150} L ${cx(b)} ${CY + 125}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
  return (
    <>
      <Label x={960} y={200} start={wf(scene, 0, 'last two digits')} size={64} weight={900}>the last 2 digits of each ending</Label>
      {CK.map((v, i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + i * PXC, top: CY, width: 160, height: 120, boxSizing: 'border-box', borderRadius: 24, background: TINT[v], color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, p)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.15)' }}>{v}</div>
        );
      })}
      {brace(0, 4, loopS, 1)}
      {brace(4, 8, wf(scene, 1, 'two full loops'), 1)}
      <Label x={cx(2)} y={CY + 165} start={loopS} end={more} size={56} color={VIO}>loop of 4</Label>
      <Label x={cx(2)} y={CY + 165} start={more} size={64} color={VIO} weight={900}>+4</Label>
      <Label x={cx(6)} y={CY + 165} start={wf(scene, 1, 'two full loops')} size={64} color={VIO} weight={900}>+4</Label>
      <Label x={960} y={CY + 235} start={more} size={56} color={VIO}>+8 = 2 loops</Label>
      <Label x={cx(0)} y={CY - 80} start={wf(scene, 1, 'after two squarings', 1)} size={52} color={MET}>rung 2</Label>
      <Label x={cx(8)} y={CY - 80} start={fits} size={52} color={OK}>rung 10</Label>
      <Tick x={cx(8) - 35} y={CY + 215} start={fits} />
    </>
  );
};

// ---------- solution 2 ----------
const Find: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const A = vc('A'), Bb = vc('B'), Cc = vc('C');
  const abc = `${A}${Bb}${Cc}`;
  const w3 = (i: number, ph: string) => wf(scene, i, ph);
  const e243 = w3(2, 'two hundred forty-three');
  const zero = w3(3, 'keep zero');
  const nine = w3(3, 'then nine', 1);
  const f401 = w3(4, 'four hundred one');
  const odo: WSeq[][] = [
    [{ at: 0, d: 0 }, { at: e243, d: 2 }, { at: zero, d: 0 }, { at: f401, d: 4 }],
    [{ at: 0, d: 0 }, { at: e243 + 8, d: 4 }, { at: f401 + 6, d: 0 }],
    [{ at: 0, d: 1 }, { at: e243 + 16, d: 3 }, { at: nine, d: 9 }, { at: f401 + 12, d: 1 }],
  ];
  const dashedUntil = L2;
  return (
    <>
      <Label x={960} y={400} start={wf(scene, 0, 'power of three')} end={L1} size={64} weight={900}>a power of 3 that ends in</Label>
      <OdoSwitch odo={odo} dashedUntil={dashedUntil} start={wf(scene, 0, 'zero')} />
      {/* L2 */}
      <Seq x={960} y={190} center end={L2} parts={[[T`\ldots\,${abc}`, w3(1, 'a number')], [T`\times\ \ldots 001`, w3(1, 'zero')], [T`\Rightarrow\ \text{ends in}\ ${abc}`, w3(1, 'last three digits')]]} size={64} />
      {/* L3 */}
      <Seq x={960} y={170} center end={L3} parts={[[T`3^{5} =`, w3(2, 'three to the fifth')], ['243', e243]]} />
      <Seq x={960} y={290} center end={L3} parts={[[T`243^{2} =`, w3(2, 'square it')], [T`3^{10} =`, w3(2, 'three to the tenth')], [T`59{,}049`, w3(2, 'fifty-nine')]]} />
      {/* L4 */}
      <Seq x={960} y={230} center end={L4} parts={[[T`49^{2} =`, w3(3, 'forty-nine squared')], [T`2{,}401`, w3(3, 'two thousand four hundred one')]]} />
      {/* L5 */}
      <Seq x={960} y={230} center parts={[[T`3^{20}`, w3(4, 'twentieth')], [T`\text{ends in}\ 401`, w3(4, 'four hundred one')], [T`=\ 1`, w3(4, "that's one", 1)], [T`+\ 400`, w3(4, 'plus')]]} />
    </>
  );
};
/** Odometer whose frame is dashed while it is only a target. */
const OdoSwitch: React.FC<{ odo: WSeq[][]; dashedUntil: number; start: number }> = ({ odo, dashedUntil, start }) => (
  <>
    <Odo cx={960} y={540} wheels={odo} dashed start={start} end={dashedUntil} />
    <Odo cx={960} y={540} wheels={odo} start={dashedUntil} />
  </>
);

const Laps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, n);
  const w0 = w;
  const grn = w(3, 'zero');
  const addS = w(2, 'add four hundred');
  const odo: WSeq[][] = [
    [{ at: 0, d: 4 }, { at: w(3, 'zero'), d: 0 }],
    [{ at: 0, d: 0 }],
    [{ at: 0, d: 1 }],
  ];
  return (
    <>
      {/* L1a, L1b */}
      <Seq x={960} y={120} center end={L(2)} parts={[[T`N \times 401 = N + N \times 400`, w0(0, 'times')]]} size={72} />
      <Seq x={960} y={230} center end={L(2)} parts={[[T`\ldots 01`, w0(1, 'zero')], [T`\times 400`, w0(1, 'extra part')], [T`= \ldots 400`, w0(1, 'ends in four hundred', 2)]]} />
      <Seq x={960} y={380} center end={L(2)} parts={[[T`\times 401\ \to\ \text{ending}`, w0(1, 'four hundred one')], [T`+\ 400`, w0(1, 'adds')]]} />
      {/* L2 */}
      <Seq x={150} y={200} end={L(3)} parts={[[T`3^{100} =`, w(2, 'three to the hundredth')], ...[0, 1, 2, 3, 4].map((i): Part => [(i ? T`\times\,` : '') + T`3^{20}`, w(2, 'twentieth') + i * 6])]} size={72} gap={10} />
      <Label x={960} y={320} start={w(2, 'five copies', 0)} end={L(3)} size={52} color={MET}>5 copies</Label>
      <Chip x={160} y={420} start={w(2, 'start at one', 2)} end={L(3)} color={VIO} soft size={56}>start: 1</Chip>
      {[0, 1, 2, 3, 4].map((i) => (
        <Chip key={i} x={520 + i * 250} y={420} start={addS + i * 9 - 4} end={L(3)} color={GRN} size={56}>+ 400</Chip>
      ))}
      {/* L3 */}
      <Seq x={960} y={190} center end={L(4)} parts={[[T`1 + 400 \times 5 =`, w(3, "that's")], [T`2{,}001`, w(3, 'two thousand one')]]} />
      <Win from={w(3, 'last three')} to={L(6)}>
        <Eq x={560} y={560} start={0} end={w(4, 'thousandth')} tex={T`3^{100}`} size={96} />
        <Eq x={560} y={560} start={w(4, 'thousandth')} tex={T`3^{1000}`} size={96} />
      </Win>
      <Odo cx={1160} y={540} wheels={odo} green={w(3, 'then one', 1)} start={w(3, 'digits')} end={L(6)} />
      {/* L4 */}
      <Seq x={960} y={190} center end={L(5)} parts={[[T`3^{1000}`, w(4, 'thousandth')], [T`= (3^{100})^{10}`, w(4, 'hundredth')]]} />
      <Label x={960} y={340} start={w(4, 'ends in')} end={L(5)} size={60} color={OK}>ends in 001</Label>
      {/* L5 */}
      <Seq x={960} y={180} center end={L(6)} parts={[[T`1024 =`, w(5, 'one thousand')], [T`1000`, w(5, 'one thousand', 0, 1)], [T`+\ 24`, w(5, 'plus')]]} />
      <Seq x={960} y={310} center end={L(6)} parts={[[T`3^{1024} =`, w(5, 'so only')], [T`3^{1000}`, w(5, 'so only'), w(5, 'only', 0) + 30], [T`\times 3^{24}`, w(5, 'twenty-fourth')]]} />
      <Label x={960} y={420} start={w(5, 'only') + 30} end={L(6)} size={52} color={MET}>ends in 001, changes nothing</Label>
      {/* L6 */}
      <Seq x={960} y={190} center end={L(8)} parts={[[T`3^{24} =`, w(6, 'twenty-fourth')], [T`3^{20}`, w(6, 'twentieth')], [T`\times 3^{4}`, w(6, 'fourth')], [T`= \ldots 401 \times 81`, w(6, 'eighty-one')]]} size={72} gap={12} />
      {/* L7 */}
      <Seq x={960} y={320} center end={L(8)} parts={[[T`401 \times 81 =`, w(7, 'four hundred one')], [`32{,}${gc('481')}`, w(7, 'thirty-two')]]} />
      <Label x={960} y={430} start={w(7, 'same answer')} end={L(8)} size={56} color={OK}>same answer ✓</Label>
      {/* L8 */}
      <Label x={960} y={190} start={L(8)} size={64} weight={900}>When to use it</Label>
      <Chip x={960} y={300} center start={w(8, 'once a power')} color={VIO} size={56}>Find a power ending in 001</Chip>
      <Chip x={960} y={400} center start={w(8, 'skip whole')} color={GRN} size={56}>→ skip whole laps</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; on: [number, number]; head: string; ex: number }> = ({ x, y, w, h, start, on, head, ex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const act = f >= on[0] && f < on[1];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (act ? 1 : 0.4) }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 18, fontSize: 68, fontWeight: 900, color: RED, opacity: ease(f, start, 8) * (act ? 1 : 0.4), whiteSpace: 'nowrap' }}>{head}</div>
      <Cross x={x + w - 100} y={y + 20} start={ex} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, n);
  const dim = (a: number, b: number) => (f >= a && f < b ? 1 : 0.4);
  const E = { x: 50, y: 150, w: 880, h: 280 };
  const Bc = { x: 990, y: 150, w: 880, h: 280 };
  const D = { x: 50, y: 450, w: 880, h: 350 };
  const A = { x: 990, y: 450, w: 880, h: 350 };
  const ends = [L(1), L(2), L(3), L(4), 1e9];
  const sweep = w(4, "isn't on our ladder");
  const ladderVals = [3, 9, 81, 561, 721, 841, 281, 961, 521, 441, 481];
  return (
    <>
      <TCard {...E} start={0} on={[0, ends[1]]} head="E  841" ex={w(0, 'only five')} />
      <TCard {...Bc} start={L(2)} on={[L(2), L(3)]} head="B  281" ex={w(2, 'after')} />
      <TCard {...D} start={L(3)} on={[L(3), L(4)]} head="D  521" ex={w(3, 'as the power')} />
      <TCard {...A} start={L(4)} on={[L(4), 1e9]} head="A  241" ex={w(4, 'rules')} />
      {/* E */}
      <div style={{ opacity: dim(0, L(2)) }}>
        <Eq x={E.x + 34} y={E.y + 95} start={w(0, 'with only five')} tex={T`3^{32} \to 841`} size={72} />
        <Label x={E.x + 34} y={E.y + 190} start={w(0, 'squarings')} size={56} color={RED} center={false}>5 squarings</Label>
        <Strike x={E.x + 30} y={E.y + 222} w={290} start={w(1, 'ten squarings', 0)} />
        <Seq x={E.x + 340} y={E.y + 12} parts={[[T`4^{5}`, w(1, 'four to the fifth')], [T`= 2^{10}`, w(1, 'two to the tenth')]]} size={72} gap={10} />
        <Label x={E.x + 440} y={E.y + 190} start={w(1, 'ten squarings', 0)} size={56} color={OK} center={false}>10 squarings</Label>
      </div>
      {/* B */}
      <div style={{ opacity: dim(L(2), L(3)) }}>
        <Eq x={Bc.x + 34} y={Bc.y + 95} start={w(2, 'sixty-fourth')} tex={T`3^{64} \to 281`} size={72} />
        <Label x={Bc.x + 34} y={Bc.y + 190} start={w(2, 'after six squarings', 2)} size={56} color={RED} center={false}>6 squarings</Label>
      </div>
      {/* D */}
      <div style={{ opacity: dim(L(3), L(4)) }}>
        <Seq x={D.x + 34} y={D.y + 105} parts={[[T`4^{4}`, w(3, 'fourth')], [T`= 256`, w(3, 'two hundred fifty-six')]]} size={72} />
        <Eq x={D.x + 34} y={D.y + 220} start={w(3, 'as the power')} tex={T`3^{256} \to 521`} size={72} />
      </div>
      {/* A */}
      <div style={{ opacity: dim(L(4), 1e9) }}>
        {ladderVals.map((v, i) => {
          const row = i < 6 ? 0 : 1;
          const col = i < 6 ? i : i - 6;
          const hit = f >= sweep + i * 5 && f < sweep + i * 5 + 8;
          return (
            <Win key={i} from={sweep - 6}>
              <div style={{ position: 'absolute', left: A.x + 34 + col * 136, top: A.y + 98 + row * 74, width: 120, height: 66, boxSizing: 'border-box', borderRadius: 14, background: hit ? 'rgba(245,159,10,0.25)' : NEU, border: `3px solid ${hit ? AMB : '#cfd4e2'}`, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
            </Win>
          );
        })}
        <Label x={A.x + 34 + 5 * 136} y={A.y + 172} start={sweep + 62} size={56} color={RED} center={false}>241?</Label>
        <Seq x={A.x + 34} y={A.y + 245} parts={[[T`241 \to \ldots ${rcs('41')}`, w(4, 'forty-one', 0, 1)], [T`\ne\ \ldots 81`, w(4, 'two-digit')]]} size={72} />
      </div>
    </>
  );
};
const rcs = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Eq x={960} y={210} center start={wf(scene, 0, 'thirteen')} tex={TOWER13} size={220} />
    <Tiles cx={1090} y={590} s={130} entries={[{ at: 0, d: ['?', '?', '?'] }]} start={wf(scene, 0, 'last three digits')} />
  </>
);

// ---------- variant answer: two ladders ----------
const SLOT = 136, SX0 = 170, GY = 250, PY = 470;
const VChip: React.FC<{ x: number; y: number; val: string; tone: string; start: number; hl?: number; q?: boolean }> = ({ x, y, val, tone, start, hl, q = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  const on = hl !== undefined && f >= hl;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 128, height: 86, boxSizing: 'border-box', borderRadius: 18, background: q ? '#fff' : on ? 'rgba(245,159,10,0.18)' : '#fff', border: `${q ? 4 : 5}px ${q ? 'dashed' : 'solid'} ${on ? AMB : tone}`, color: q ? tone : C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, p)})`, whiteSpace: 'nowrap' }}>{val}</div>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, n = 0) => wf(scene, i, p, sk, n);
  const slide = ease(f, w(2, 'squaring ahead'), 24);
  const link = w(1, 'five hundred sixty-one');
  const fin = L(4);
  const pStart = [0, w(0, 'sixty-nine'), w(0, 'sixty-one'), ...[3, 4, 5, 6, 7, 8, 9].map((k) => w(2, 'after ten squarings') + (k - 3) * 6)];
  const sx = (slot: number) => SX0 + slot * SLOT;
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: GY + 12, fontSize: 64, fontWeight: 900, color: GRN, opacity: 0.8 }}>3</div>
      <div style={{ position: 'absolute', left: 50, top: PY + 12, fontSize: 64, fontWeight: 900, color: VIO }}>13</div>
      {G.slice(0, 11).map((v, k) => <VChip key={k} x={sx(k)} y={GY} val={String(v)} tone={GRN} start={0} hl={k === 3 ? link : k === 10 ? w(2, 'four hundred eighty-one') : undefined} />)}
      <VChip x={sx(11)} y={GY} val={f >= fin ? String(G[11]) : '?'} tone={f >= fin ? OK : MET} q={f < fin} start={w(2, 'one rung past') - 20} />
      {P.slice(0, 10).map((v, k) => (
        <VChip key={k} x={SX0 + (k + slide) * SLOT} y={PY} val={String(v)} tone={VIO} start={pStart[k]} hl={k === 2 ? link : undefined} />
      ))}
      <VChip x={SX0 + (10 + 1) * SLOT} y={PY} val={f >= fin ? String(P[10]) : '?'} tone={f >= fin ? OK : VIO} q={f < fin} start={w(2, 'one rung past')} />
      {/* L1: arrow + label */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, link, 10) * (1 - ease(f, L(2), 8)) }} width={1920} height={1080}>
        <path d={`M ${sx(2) + 64} ${PY - 6} C ${sx(2) + 64} ${PY - 80}, ${sx(3) + 64} ${GY + 170}, ${sx(3) + 64} ${GY + 92}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={sx(3) + 64} y={GY - 70} start={w(1, 'after three squarings', 1)} end={L(2)} size={52} color={GRN}>3 squarings</Label>
      {/* L2 labels */}
      <Label x={sx(11) + 64} y={GY - 70} start={w(2, 'one rung past')} size={52} color={MET}>rung 11</Label>
      <Label x={sx(11) + 64} y={PY + 100} start={w(2, 'after ten squarings', 1)} size={52} color={VIO}>rung 10</Label>
      {/* calc rows */}
      <Seq x={150} y={650} end={L(2)} parts={[[T`13^{2} =`, w(0, 'thirteen squared')], ['169', pStart[1]]]} size={64} />
      <Seq x={850} y={650} end={L(2)} parts={[[T`169^{2} =`, w(0, 'squared again')], [`${gy('28{,}')}561`, w(0, 'twenty-eight')]]} size={64} />
      <Seq x={150} y={650} end={L(4)} parts={[[T`481^{2} = ?`, w(3, 'four hundred eighty-one')]]} size={72} />
      <Win from={L(4) - 1}>
        <Eq x={150} y={650} start={L(4)} tex={`481^{2} = ${gy('231{,}')}361`} size={72} />
      </Win>
      <Tick x={850} y={655} start={L(4) + 6} />
      <Confetti x={sx(11) + 64} y={PY + 40} start={L(4) + 4} seed={13} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const cards: { s: number; head: string; sub: string; icon: React.ReactNode }[] = [
    { s: wf(scene, 0, 'keep three digits'), head: 'Keep 3 digits', sub: 'only the ending matters', icon: (
      <div style={{ display: 'flex', gap: 8 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 70, height: 84, borderRadius: 14, border: `5px solid ${GRN}`, background: '#fff' }} />)}</div>) },
    { s: wf(scene, 0, 'square to jump'), head: 'Square to jump', sub: 'the exponent doubles', icon: <Tex tex={T`x \xrightarrow{\ {}^{2}\ } x^{2}`} size={84} color={VIO} /> },
    { s: wf(scene, 0, 'skip whole laps'), head: 'Skip whole laps', sub: '(… 001)', icon: <span style={{ fontSize: 110, fontWeight: 900, color: AMB, lineHeight: 1 }}>↻</span> },
  ];
  return (
    <>
      <Win to={L2}>
        {cards.map((c, i) => {
          const q = ease(f, c.s, 12);
          return (
            <div key={i} style={{ position: 'absolute', left: 80 + i * 600, top: 230, width: 560, height: 470, boxSizing: 'border-box', background: '#fff', borderRadius: 32, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, textAlign: 'center' }}>
              <div style={{ height: 120, display: 'flex', alignItems: 'center' }}>{c.icon}</div>
              <div style={{ fontSize: 60, fontWeight: 900 }}>{c.head}</div>
              <div style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>{c.sub}</div>
            </div>
          );
        })}
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Keep your towers tidy, and happy squaring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-keep': Keep,
  'sol1-square': Square,
  'sol1-check': Check,
  'sol2-find': Find,
  'sol2-laps': Laps,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the tower and three glowing "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Can You', <span key="u" style={{ color: RED }}>Crack It?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Tex tex={TOWER} size={250} />
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ width: 90, height: 130, borderRadius: 18, background: NEU, border: '5px solid #cfd4e2', color: GREY, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>…</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 130, height: 160, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `7px solid ${GRN}`, boxShadow: `0 0 28px ${GRN}`, color: GRN, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
