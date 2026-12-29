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

export const SLUG = '2026-12-24-friend-leaves-mean-age';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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
    const toks = tok(after);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tok(words).map((w) => {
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
const Tk = <span style={{ color: OK, fontWeight: 900 }}>✓</span>;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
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

/** Fades out over the 8 frames AFTER `to`, so back-to-back windows cross-fade instead of blinking. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to + 8) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to, 8));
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

/** Bracket under a run of tiles. */
const Br: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, start, 14), height: 18, boxSizing: 'border-box', borderBottom: `7px solid ${color}`, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderRadius: '0 0 12px 12px', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** Text that reads "?" until `at`, then the value in green. */
const Rev: React.FC<{ at: number; value: string; size?: number }> = ({ at: a, value, size = 64 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  return <span style={{ fontSize: size, fontWeight: 900, color: done ? OK : VIO, display: 'inline-block', transform: `scale(${done ? 0.8 + 0.2 * pop(f, a) : 1})` }}>{done ? value : '?'}</span>;
};

// ---------- people: violet = leaves first, amber = leaves second, green = everyone else ----------
const PersonSvg: React.FC<{ h: number; color: string; ghost?: boolean; hat?: boolean; wave?: number }> = ({ h, color, ghost = false, hat = false, wave }) => (
  <svg width={h / 2} height={h} viewBox="0 0 100 200" style={{ overflow: 'visible', flex: 'none' }}>
    <g fill={ghost ? 'none' : color} stroke={color} strokeWidth={ghost ? (h < 100 ? 10 : 6) : 0} strokeDasharray={ghost ? (h < 100 ? '20 13' : '14 10') : undefined}>
      {wave !== undefined && !ghost && <path d="M18 120 L-14 78" stroke={color} strokeWidth={20} strokeLinecap="round" transform={`rotate(${wave} 18 120)`} />}
      <path d="M10 194 V130 a40 40 0 0 1 80 0 V194 Z" strokeLinejoin="round" />
      <circle cx={50} cy={48} r={34} />
    </g>
    {!ghost && (
      <>
        <circle cx={39} cy={46} r={4.5} fill="#fff" />
        <circle cx={61} cy={46} r={4.5} fill="#fff" />
        <path d="M38 60 q12 10 24 0" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {hat && <path d="M6 28 H94 M24 26 q26 -34 52 0 Z" stroke="#8a5a2b" fill="#8a5a2b" strokeWidth={9} strokeLinecap="round" />}
      </>
    )}
  </svg>
);
/** One person standing at (cx, base). `out` 0→1: gone, only a dashed outline is left. */
const Person: React.FC<{ cx: number; base: number; h: number; color: string; out?: number; dx?: number; hat?: boolean; wave?: number; scale?: number }> = ({ cx, base, h, color, out = 0, dx = 0, hat, wave, scale = 1 }) => (
  <>
    {out > 0.01 && <div style={{ position: 'absolute', left: cx - h / 4, top: base - h, opacity: out }}><PersonSvg h={h} color={color} ghost /></div>}
    {(dx !== 0 || out < 0.99) && (
      <div style={{ position: 'absolute', left: cx - h / 4 + dx, top: base - h + (dx ? 0 : out * 24), opacity: dx ? 1 : 1 - out, transform: `scale(${scale})` }}><PersonSvg h={h} color={color} hat={hat} wave={wave} /></div>
    )}
  </>
);

const fadeMask = (from: number): React.CSSProperties => {
  const m = `linear-gradient(to right, #000 ${from}%, transparent 100%)`;
  return { maskImage: m, WebkitMaskImage: m };
};
const STEP = 0.62;
/** The group: two who may leave, one green friend, one fading out, "…" and "?". Only 4 heads ever show, so it can't be counted. */
const Crowd: React.FC<{ x: number; base: number; h: number; v?: number; a?: number; vdx?: number; wave?: number; swap?: boolean; badge?: number; hat?: boolean }> = ({ x, base, h, v = 0, a = 0, vdx = 0, wave, swap = false, badge = 1, hat }) => {
  const cx = (i: number) => x + h / 4 + i * h * STEP;
  const r = h * 0.21;
  return (
    <>
      <Person cx={cx(swap ? 1 : 0)} base={base} h={h} color={VIO} out={v} dx={vdx} wave={wave} hat={hat} />
      <Person cx={cx(swap ? 0 : 1)} base={base} h={h} color={AMB} out={a} hat={hat} />
      <Person cx={cx(2)} base={base} h={h} color={GRN} hat={hat} />
      <div style={{ position: 'absolute', left: cx(3) - h * 0.29, top: base - h * 1.1, width: h * 0.5, height: h * 1.1, ...fadeMask(25) }}>
        <Person cx={h * 0.29} base={h * 1.1} h={h} color={GRN} hat={hat} />
      </div>
      <div style={{ position: 'absolute', left: cx(3) + h * 0.26, top: base - h * 0.62, fontSize: Math.max(60, h * 0.4), lineHeight: 1, height: h * 0.4, fontWeight: 900, color: GRN }}>…</div>
      {badge > 0 && (
        <div style={{ position: 'absolute', left: cx(3) + h * 0.72, top: base - h * 0.65, width: 2 * r, height: 2 * r, borderRadius: '50%', background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r * 1.4), fontWeight: 900, transform: `scale(${badge})` }}>?</div>
      )}
    </>
  );
};

/** Equal (or uneven) age bars for the others, the last one fading into "…". `extra` = the part on top. */
const Bars: React.FC<{ x: number; base: number; hs: number[]; w?: number; gap?: number; text?: string; extra?: number; tag?: string; tagOn?: number; tagUp?: number; color?: string }> = ({ x, base, hs, w = 84, gap = 12, text, extra = 0, tag, tagOn = 0, tagUp = 4, color = GRN }) => {
  const top = Math.max(...hs) + extra + tagUp + 66;
  const n = hs.length;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: base - top, width: n * (w + gap), height: top, ...fadeMask(((n - 0.85) / n) * 100) }}>
        {hs.map((h, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: i * (w + gap), bottom: 0, width: w, height: h, borderRadius: extra > 0 ? 0 : '14px 14px 0 0', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900 }}>{text}</div>
            {extra > 0 && <div style={{ position: 'absolute', left: i * (w + gap), bottom: h, width: w, height: extra, borderRadius: '14px 14px 0 0', background: C.blue }} />}
            {tag && tagOn > 0 && <div style={{ position: 'absolute', left: i * (w + gap) - 10, bottom: h + extra + tagUp, width: w + 20, textAlign: 'center', fontSize: 50, lineHeight: '56px', fontWeight: 900, color: C.blue, opacity: tagOn }}>{tag}</div>}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: x + n * (w + gap) - 4, top: base - 90, fontSize: 72, lineHeight: 1, fontWeight: 900, color }}>…</div>
    </>
  );
};
const same = (h: number) => [h, h, h, h];

// ---------- question card, chips, choices ----------
type Q = { group: string; one: string; two: string; ask: string; m: string; m1: string; m2: string; gap: string; hat: boolean };
const Q1: Q = { group: 'A group of friends', one: 'If one friend leaves', two: 'If a different friend leaves instead', ask: 'How many friends are in the group?', m: '11', m1: '10', m2: '12', gap: '12', hat: false };
const Q2: Q = { group: 'A hiking club', one: 'If one hiker leaves', two: 'If a different hiker leaves instead', ask: 'How many hikers are in the club?', m: '20', m1: '18', m2: '21', gap: '24', hat: true };
const mk = (f: number, on: number, children: React.ReactNode) => (f < on ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ q: Q; w?: number; sz?: number; y?: number; m?: number[] }> = ({ q, w = 1800, sz = 50, y = 130, m = [INF, INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 12) }}>
      {q.group} has a {mk(f, m[0], `mean age of ${q.m}`)}. {q.one}, the mean age of the others is {mk(f, m[1], q.m1)}. {q.two}, the mean age of the others is {mk(f, m[2], q.m2)}. These two {q.hat ? 'hikers’' : 'friends’'} ages {mk(f, m[3], `differ by ${q.gap} years`)}. {mk(f, m[4], q.ask)}
    </div>
  );
};
/** "everyone: mean 11", "violet gone: mean 10", "amber gone: mean 12", "ages differ by 12" */
const Facts: React.FC<{ q: Q; x: number; y: number; at: number[] }> = ({ q, x, y, at: t }) => (
  <>
    <Chip x={x} y={y} start={t[0]} color={C.ink} soft>everyone: mean {q.m}</Chip>
    <Chip x={x} y={y + 94} start={t[1]} color={VIO} soft><PersonSvg h={58} color={VIO} ghost />gone: mean {q.m1}</Chip>
    <Chip x={x} y={y + 188} start={t[2]} color="#b86e00" soft><PersonSvg h={58} color={AMB} ghost />gone: mean {q.m2}</Chip>
    <Chip x={x + 515} y={y + 94} start={t[3]} color={C.ink} soft><PersonSvg h={58} color={VIO} /><PersonSvg h={58} color={AMB} />{q.gap} years apart</Chip>
  </>
);
const CHOICES = ['6', '7', '8', '12', '13'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number> }> = ({ x, y, size, pulses = [], greenAt = INF, redAt = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * (green ? Math.min(1.08, pop(f, greenAt)) : 1)})`, textDecoration: red ? 'line-through' : 'none', textDecorationThickness: 5 }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const go = wf(scene, 0, 'leaves');
  const drop = wf(scene, 0, 'drops');
  const many = wf(scene, 0, 'many');
  const walk = ease(f, go, 40);
  const ang = -20 - 45 * ease(f, drop - 4, 22); // needle: middle-high → low, no numbers
  return (
    <>
      <Crowd x={250} base={690} h={330} v={walk} vdx={f < go ? 0 : -560 * walk - 0.01} wave={f < go + 40 ? 16 * Math.sin(f / 3) : undefined} badge={1 + 0.35 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - many) / 24)))} />
      <svg style={{ position: 'absolute', left: 1400, top: 250 }} width={460} height={270} viewBox="-230 -240 460 270">
        <path d="M-190 0 A190 190 0 0 1 190 0" fill="none" stroke={C.line} strokeWidth={34} strokeLinecap="round" />
        <path d="M-190 0 A190 190 0 0 1 190 0" fill="none" stroke={C.blue} strokeWidth={34} strokeLinecap="round" pathLength={1} strokeDasharray={`${(ang + 90) / 180} 2`} />
        <line x1={0} y1={0} x2={0} y2={-150} stroke={C.ink} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ang})`} />
        <circle r={18} fill={C.ink} />
      </svg>
      <Label x={1630} y={535} start={0} size={60}>average age</Label>
      <Label x={1630} y={605} start={drop} size={72} color={C.blue}><Tex tex={T`\downarrow`} size={90} /></Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const vOut = wf(scene, 2, 'leaves');
  const aOut = wf(scene, 3, 'leaves');
  const t = [wf(scene, 1, 'eleven'), wf(scene, 2, 'ten'), wf(scene, 3, 'twelve'), wf(scene, 4, 'twelve')];
  return (
    <>
      <QCard q={Q1} m={[...t, wf(scene, 4, 'how')]} />
      <Crowd x={90} base={715} h={215} v={ease(f, vOut, 16) * (1 - ease(f, L4, 14))} a={ease(f, aOut, 16) * (1 - ease(f, at(scene, 4), 14))} />
      <Facts q={Q1} x={850} y={445} at={t} />
      <ChoiceRow x={60} y={742} size={52} pulses={['six', 'seven', 'eight', 'twelve', 'thirteen'].map((w) => wf(scene, 5, w))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lv = ease(f, wf(scene, 0, 'split'), 40);
  const L2 = at(scene, 1);
  const hs = [90, 165, 125, 160].map((h) => h + (135 - h) * lv); // off-scale, unlabelled
  return (
    <>
      <QCard q={Q1} />
      <Bars x={90} base={718} hs={hs} />
      <Chip x={90} y={446} start={wf(scene, 0, 'fair')} color={GRN} soft>mean = fair share</Chip>
      <Crowd x={800} base={715} h={200} v={ease(f, 0, 1) * (1 - ease(f, wf(scene, 1, 'comes'), 18))} a={ease(f, wf(scene, 1, 'only'), 16)} />
      <Label x={1480} y={600} start={L2 + 4} end={wf(scene, 1, 'only') - 2} center={false} size={50} color={VIO}>comes back</Label>
      <Label x={1480} y={600} start={wf(scene, 1, 'only')} center={false} size={50} color="#b86e00">only 1 missing</Label>
      <ChoiceRow x={60} y={742} size={52} />
    </>
  );
};

// ---------- pauses ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q1} w={1260} sz={48} />
    <ChoiceRow x={60} y={520} size={50} />
    <Crowd x={330} base={810} h={170} />
    <Countdown scene={scene} seconds={5} x={1610} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q2} w={1260} sz={48} />
    <Trail y={835} x2={1300} />
    <Crowd x={330} base={835} h={210} hat />
    <Countdown scene={scene} seconds={5} x={1610} y={590} tick={TICK} />
  </>
);
const Trail: React.FC<{ y: number; x2: number }> = ({ y, x2 }) => <div style={{ position: 'absolute', left: 60, top: y - 6, width: x2 - 60, height: 12, borderRadius: 6, background: '#d9b88a' }} />;

// ---------- solution 1: the two leftover groups ----------
const U = 26; // px per year in the panels
const Compare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const miss = wf(scene, 0, 'missing');
  const oth = wf(scene, 1, 'others');
  const H = 150;
  const side = (x: number, right: boolean, val: string, h: number, total: number, mean: number) => (
    <>
      <div style={{ position: 'absolute', left: x, top: 128, width: 890, height: 704, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `5px solid ${right ? AMB : VIO}`, ...fadeUp(f, 0, 12) }} />
      <Crowd x={x + 40} base={300} h={H} swap={right} v={right ? 0 : ease(f, miss, 16)} a={right ? ease(f, miss, 16) : 0} badge={0} />
      <Label x={x + 500} y={195} start={miss} center={false} size={50} color={right ? '#b86e00' : VIO}>{right ? 'second' : 'first'} is gone</Label>
      <Br x1={x + 40 + H * STEP} x2={x + 455} y={312} start={wf(scene, 1, 'same')} color={GRN} />
      <Label x={x + 40 + H * STEP} y={344} center={false} start={oth} size={50} color={GRN}>the others: same number</Label>
      <Win from={total}>
        <Bars x={x + 40} base={814} hs={same(h)} text={val} />
      </Win>
      <Chip x={x + 530} y={510} start={mean} color={C.ink} soft>mean {val}</Chip>
      <Label x={x + 535} y={612} w={330} center={false} start={total} size={50}>total: as if everyone were {val}</Label>
    </>
  );
  return (
    <>
      {side(50, false, '10', 10 * U, wf(scene, 2, 'everyone'), wf(scene, 2, 'ten'))}
      {side(980, true, '12', 12 * U, wf(scene, 3, 'everyone'), wf(scene, 3, 'twelve'))}
    </>
  );
};

/** The full group's total, and what is left of it when each friend is missing. Pieces are not to scale (the ages aren't known yet). */
const Totals: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 470, WD = 1360, V = 420, A = 210, h = 82;
  const y = [140, 258, 376];
  const cut = wf(scene, 2, 'totals');
  const gap = wf(scene, 2, 'gap');
  const tw = wf(scene, 2, 'twelve');
  const bar = (top: number, w: number, bg: string, left = x0, extra: React.CSSProperties = {}) => <div style={{ position: 'absolute', left, top, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 14, ...extra }} />;
  const row = (i: number, piece: number, col: string, label: string) => (
    <Win from={cut + (i - 1) * 10}>
      <div style={{ position: 'absolute', left: 60, top: y[i] + 9, display: 'flex', alignItems: 'center', gap: 16, fontSize: 50, fontWeight: 800 }}><PersonSvg h={70} color={col} ghost />{label}</div>
      {bar(y[i], WD - piece, GRN)}
      {bar(y[i], piece - 8, 'transparent', x0 + WD - piece + 8, { border: `6px dashed ${col}` })}
    </Win>
  );
  return (
    <>
      <Label x={60} y={y[0] + 10} start={at(scene, 2)} center={false} size={50}>full group</Label>
      {bar(y[0], WD, C.ink)}
      <div style={{ position: 'absolute', left: x0, top: y[0], width: WD, height: h, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800 }}>total of all the ages</div>
      {row(1, V, VIO, 'gone')}
      {row(2, A, AMB, 'gone')}
      {f >= gap && bar(y[2], (V - A) * ease(f, gap, 14), C.blue, x0 + WD - V, { display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900 })}
      <Label x={x0 + WD - V + (V - A) / 2} y={y[2] + 8} start={tw} size={56} color="#fff" weight={900}>12</Label>
      <Label x={x0 + WD - V / 2} y={466} start={cut} size={48} color={C.muted}>not to scale</Label>
    </>
  );
};

const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const more = wf(scene, 0, 'two');
  const six = wf(scene, 3, 'six');
  const add = wf(scene, 4, 'add');
  const seven = wf(scene, 5, 'seven');
  const end = lineEnd(scene, 5);
  const u = 20;
  const px = (i: number) => 420 + i * 180;
  return (
    <>
      <Win from={0} to={L3}>
        <Label x={90} y={135} center={false} start={0} size={52} color={VIO}>first gone: mean 10</Label>
        <Bars x={90} base={495} hs={same(10 * u)} text="10" />
        <Label x={780} y={135} center={false} start={0} size={52} color="#b86e00">second gone: mean 12</Label>
        {f < more ? <Bars x={780} base={495} hs={same(12 * u)} text="12" /> : <Bars x={780} base={495} hs={same(10 * u)} text="10" extra={2 * u} tag="+2" tagOn={ease(f, more, 10)} />}
        <Label x={1340} y={245} w={480} center={false} start={more} size={52} color={C.blue}>2 more years for each of the others</Label>
        <Chip x={1340} y={400} start={wf(scene, 1, 'why')} color={RED} size={56}>Why a gap?</Chip>
      </Win>
      <Win from={L3} to={six}><Totals scene={scene} /></Win>
      <Win from={six}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Person key={i} cx={px(i + 1)} base={450} h={250} color={i === 0 ? AMB : GRN} scale={0.8 + 0.2 * pop(f, six + i * 3)} />)}
        <Br x1={px(1) - 65} x2={px(6) + 65} y={462} start={six} color={GRN} />
        {f >= add && <Person cx={px(0)} base={450} h={250} color={VIO} out={1 - ease(f, seven, 14)} />}
        <Label x={px(0) - 110} y={290} start={add} size={72} color={VIO} weight={900}>+1</Label>
      </Win>
      <EqSplit x={90} y={530} parts={[[W('gap between the totals ='), wf(scene, 0, 'totals')], [T`2 \times`, wf(scene, 0, 'two', 0, 0, 1)], [W('others'), wf(scene, 0, 'others')]]} />
      <EqSplit x={90} y={625} parts={[[W('gap between the totals ='), wf(scene, 2, 'gap')], [T`12`, wf(scene, 2, 'twelve')]]} />
      <EqSplit x={90} y={720} parts={[[T`2 \times`, L4], [W('others ='), wf(scene, 3, 'makes')], [T`12`, wf(scene, 3, 'twelve')], [T`\to`, wf(scene, 3, 'so')], [W('others ='), wf(scene, 3, 'so')], [T`6`, six]]} />
      <EqSplit x={1080} y={600} size={68} parts={[[T`6`, add], [T`+ 1`, wf(scene, 4, 'one')], [T`=`, wf(scene, 4, 'group')], [<Rev key="r" at={seven} value="7" size={72} />, wf(scene, 4, 'group')]]} />
      <ChoiceRow x={1010} y={742} size={48} greenAt={wf(scene, 5, 'choice')} />
      <Confetti x={1650} y={602} start={end} seed={5} />
      <Win from={L6}><Badge x={1650} y={602} value="7" start={seven} /></Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the two ages ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 5), L8 = at(scene, 7);
  const dn = wf(scene, 1, 'loses'), up = wf(scene, 3, 'gains');
  const u = 17;
  const lvl = 11 - ease(f, dn, 16) + ease(f, L4, 14) + ease(f, up, 16);
  const base = 500;
  const tag = f >= up ? '+1' : f >= dn && f < L4 ? '−1' : undefined;
  const val = f >= up + 8 ? '12' : f >= dn + 8 && f < L4 ? '10' : '11';
  const has1 = wf(scene, 2, 'eleven'), has2 = wf(scene, 4, 'eleven');
  const amt = wf(scene, 5, 'amount');
  const PX = 58, nx = (v: number) => 960 + (v - 11) * PX, ny = 680;
  const a17 = wf(scene, 6, 'seventeen'), a5 = wf(scene, 6, 'five');
  const arrow = (dir: number, color: string, s: number) => {
    const p = ease(f, s, 18);
    if (p <= 0) return null;
    const e = 960 + dir * (6 * PX - 14) * p;
    return <g stroke={color} strokeWidth={9} strokeLinecap="round" fill="none"><line x1={960} y1={ny - 30} x2={e} y2={ny - 30} /><path d={`M${e - dir * 20} ${ny - 46} L${e} ${ny - 30} L${e - dir * 20} ${ny - 14}`} strokeLinejoin="round" /></g>;
  };
  return (
    <>
      <Win from={0} to={L8}>
        <Bars x={90} base={base} hs={same(lvl * u)} text={val} tag={tag} tagOn={tag ? 1 : 0} tagUp={tag === '−1' ? 24 : 4} />
        <div style={{ position: 'absolute', left: 60, top: base - 11 * u - 3, width: 440, borderTop: `6px dashed ${C.ink}`, opacity: ease(f, wf(scene, 0, 'share'), 10) }} />
        <Label x={510} y={base - 11 * u - 32} start={wf(scene, 0, 'eleven')} center={false} size={52}>11</Label>
        <Label x={90} y={135} start={0} center={false} size={50} color={GRN}>each of the others</Label>
      </Win>
      <Win from={wf(scene, 1, 'first')} to={L8}>
        <div style={{ position: 'absolute', left: 700, top: 160 }}><PersonSvg h={130} color={VIO} ghost={f < has1} /></div>
        <Label x={800} y={193} start={wf(scene, 1, 'ten')} end={has1 + 2} center={false} size={52}>gone: mean 10, each loses 1</Label>
      </Win>
      <EqSplit x={800} y={185} end={L8} parts={[[T`11`, has1], [T`+`, wf(scene, 2, 'plus')], [W('1 for each of the others'), wf(scene, 2, 'one')]]} />
      <Win from={wf(scene, 3, 'second')} to={L8}>
        <div style={{ position: 'absolute', left: 700, top: 340 }}><PersonSvg h={130} color={AMB} ghost={f < has2} /></div>
        <Label x={800} y={373} start={up} end={has2 + 2} center={false} size={52}>gone: mean 12, each gains 1</Label>
      </Win>
      <EqSplit x={800} y={365} end={L8} parts={[[T`11`, has2], [T`-`, wf(scene, 4, 'minus')], [W('1 for each of the others'), wf(scene, 4, 'one')]]} />

      <Win from={L6}>
        <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
          <line x1={nx(3)} x2={nx(19)} y1={ny} y2={ny} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          <line x1={960} x2={960} y1={ny - 20} y2={ny + 16} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {arrow(1, VIO, wf(scene, 5, 'above'))}
          {arrow(-1, AMB, wf(scene, 5, 'below'))}
        </svg>
        <Label x={960} y={ny + 18} start={L6} size={56}>11</Label>
        <Label x={nx(14)} y={ny - 102} start={amt} end={wf(scene, 5, 'six')} size={52} color={VIO}>same</Label>
        <Label x={nx(8)} y={ny - 102} start={amt} end={wf(scene, 5, 'six')} size={52} color="#b86e00">same</Label>
        <Label x={nx(14)} y={ny - 102} start={wf(scene, 5, 'six')} size={56} color={VIO}>6</Label>
        <Label x={nx(8)} y={ny - 102} start={wf(scene, 5, 'six')} size={56} color="#b86e00">6</Label>
        <Br x1={nx(5)} x2={nx(17)} y={ny + 80} start={wf(scene, 5, 'gap')} color={C.ink} />
        <Label x={960} y={ny + 98} start={wf(scene, 5, 'twelve')} size={50}>12 years apart</Label>
      </Win>
      {([[17, a17, VIO], [5, a5, AMB]] as const).map(([v, s, c]) => f >= s && (
        <div key={v}>
          <Person cx={nx(v) + (v > 11 ? 24 : -24)} base={ny - 6} h={100} color={c} scale={pop(f, s)} />
          <Label x={nx(v)} y={ny + 18} start={s} size={56} color={v > 11 ? VIO : '#b86e00'}>{v}</Label>
        </div>
      ))}
      <EqSplit x={960} y={500} center end={at(scene, 8)} parts={[[T`1 \times`, wf(scene, 6, 'one')], [W('others = 6'), wf(scene, 6, 'six')], [T`\to`, wf(scene, 6, 'seven')], [T`6 + 1 = 7`, wf(scene, 6, 'seven')], [W('friends'), wf(scene, 6, 'friends')]]} />

      <Win from={L8}>
        <EqSplit x={250} y={140} parts={[[T`7 \times 11 =`, wf(scene, 7, 'seven')], [T`77`, wf(scene, 7, 'seventy-seven')], [W('for everyone'), wf(scene, 7, 'seventy-seven', 0, 8)]]} />
        <div style={{ position: 'absolute', left: 180, top: 232, opacity: ease(f, wf(scene, 7, 'take'), 8) }}><PersonSvg h={84} color={VIO} ghost /></div>
        <EqSplit x={250} y={235} parts={[[T`77 - 17 =`, wf(scene, 7, 'seventeen')], [T`60`, wf(scene, 7, 'sixty')], [T`= 6 \times 10`, wf(scene, 7, 'six')], [Tk, wf(scene, 7, 'tens')], [W('mean 10'), wf(scene, 7, 'tens', 0, 6)]]} />
        <div style={{ position: 'absolute', left: 180, top: 327, opacity: ease(f, wf(scene, 8, 'take'), 8) }}><PersonSvg h={84} color={AMB} ghost /></div>
        <EqSplit x={250} y={330} parts={[[T`77 - 5 =`, wf(scene, 8, 'five')], [T`72`, wf(scene, 8, 'seventy-two')], [T`= 6 \times 12`, wf(scene, 8, 'six')], [Tk, wf(scene, 8, 'twelves')], [W('mean 12'), wf(scene, 8, 'twelves', 0, 6)]]} />
      </Win>
      <Chip x={960} y={455} center start={wf(scene, 9, 'when', 0, 0, 1)} color={GRN} size={52}>Need the ages? Use this one</Chip>
    </>
  );
};

// ---------- traps ----------
const Strike: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', color: f >= on ? RED : C.ink }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '50%', height: 7, borderRadius: 4, background: RED, width: `calc(${ease(f, on, 14) * 100}% + ${f >= on ? 12 : 0}px)` }} />
    </span>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4);
  const add = wf(scene, 0, 'left');
  const one = wf(scene, 2, 'one'), t12 = wf(scene, 3, 'twelve'); // bars: the wrong +1, then the true +2
  const px = (i: number) => 330 + i * 145;
  return (
    <>
      <ChoiceRow x={60} y={135} size={52} greenAt={0} redAt={{ 0: 0, 3: L2, 4: L3, 2: L5 }} />
      <Card x={60} y={250} w={1800} h={580} start={0} />
      <Win from={0} to={L2}>
        <Label x={px(2.5)} y={280} start={wf(scene, 0, 'only')} size={56} color={RED}>6 = only the others</Label>
        {[0, 1, 2, 3, 4, 5].map((i) => <Person key={i} cx={px(i)} base={650} h={220} color={i === 0 ? AMB : GRN} />)}
        <div style={{ position: 'absolute', left: px(0) - 95, top: 385, width: 145 * 5 + 190, height: 300, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 30, opacity: ease(f, wf(scene, 0, 'only'), 12) }} />
        {f >= add && <Person cx={1420} base={650} h={220} color={VIO} scale={0.8 + 0.2 * pop(f, add)} />}
        <Label x={1215} y={485} start={add} size={80} color={VIO} weight={900}>+</Label>
        <Label x={1420} y={690} start={wf(scene, 0, 'group')} size={56} color={VIO}>in the group too!</Label>
      </Win>
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 860, top: 285, display: 'flex', gap: 40 }}><PersonSvg h={160} color={VIO} /><PersonSvg h={160} color={AMB} /></div>
        <Label x={960} y={480} start={wf(scene, 1, 'gap')} size={64}>age gap = 12 years</Label>
        <Label x={960} y={620} start={wf(scene, 1, 'number')} size={64}><Strike on={wf(scene, 1, 'friends')}>12 friends</Strike></Label>
      </Win>
      <Win from={L3} to={L5}>
        <Label x={130} y={290} start={wf(scene, 2, 'one')} center={false} size={60}><Strike on={wf(scene, 3, 'two')}>1 year per person</Strike></Label>
        <EqSplit x={130} y={400} size={64} parts={[[T`1 \times 12 = 12`, wf(scene, 2, 'twelve')], [W('others'), wf(scene, 2, 'others')]]} />
        <EqSplit x={130} y={510} size={64} parts={[[T`12 + 1 =`, wf(scene, 2, 'added')], [T`13`, wf(scene, 2, 'one', 0, 0, 1)]]} />
        <EqSplit x={130} y={660} size={68} color={OK} parts={[[T`12 - 10 =`, wf(scene, 3, 'ten')], [T`2`, wf(scene, 3, 'two')], [W('years per person'), wf(scene, 3, 'years')]]} />
        <Bars x={1200} base={790} hs={same(10 * 26)} text="10" extra={26 * (ease(f, one, 12) + ease(f, t12, 12))} tag={f < t12 ? '+1' : '+2'} tagOn={f < t12 ? ease(f, one, 8) : ease(f, wf(scene, 3, 'two'), 8)} />
      </Win>
      <Win from={L5}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Person key={i} cx={420 + i * 180} base={545} h={200} color={i === 0 ? AMB : GRN} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Label key={i} x={420 + i * 180} y={555} start={wf(scene, 4, 'two') + i * 2} size={50} color={C.blue}>+2</Label>)}
        <Label x={960} y={272} start={wf(scene, 4, 'seven')} size={50}>7 others</Label>
        <EqSplit x={960} y={660} center size={72} parts={[[T`2 \times 7 =`, wf(scene, 4, 'gap')], [T`14`, wf(scene, 4, 'fourteen')], [<span key="n" style={{ color: RED }}>not 12</span>, wf(scene, 4, 'not')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 0, 'twenty'), wf(scene, 0, 'eighteen'), wf(scene, 1, 'twenty-one'), wf(scene, 2, 'twenty-four')];
  return (
    <>
      <QCard q={Q2} m={[...t, wf(scene, 2, 'how')]} />
      <Trail y={800} x2={640} />
      <Crowd x={90} base={800} h={215} hat v={ease(f, wf(scene, 0, 'leaves'), 16) * (1 - ease(f, at(scene, 1), 14))} a={ease(f, wf(scene, 1, 'leaves'), 16) * (1 - ease(f, at(scene, 2), 14))} />
      <Facts q={Q2} x={850} y={510} at={t} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three');
  const eight = wf(scene, 1, 'eight');
  const add = wf(scene, 2, 'add');
  const nine = wf(scene, 3, 'nine');
  const end = lineEnd(scene, 3);
  const u = 11;
  const px = (i: number) => 300 + i * 160;
  return (
    <>
      <Win from={0} to={eight}>
        <Label x={90} y={135} center={false} start={0} size={52} color={VIO}>first gone: mean 18</Label>
        <Bars x={90} base={495} hs={same(18 * u)} text="18" />
        <Label x={780} y={135} center={false} start={wf(scene, 0, 'twenty-one')} size={52} color="#b86e00">second gone: mean 21</Label>
        <Win from={wf(scene, 0, 'twenty-one')}><Bars x={780} base={495} hs={same(18 * u)} text={f >= three ? '18' : '21'} extra={3 * u} tag="+3" tagOn={ease(f, three, 10)} /></Win>
        <EqSplit x={1340} y={330} size={64} parts={[[T`21 - 18 =`, wf(scene, 0, 'twenty-one')], [T`3`, three]]} />
      </Win>
      <Win from={eight}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Person key={i} cx={px(i + 1)} base={440} h={230} color={i === 0 ? AMB : GRN} hat scale={0.8 + 0.2 * pop(f, eight + i * 3)} />)}
        <Br x1={px(1) - 60} x2={px(8) + 60} y={458} start={eight} color={GRN} />
        {f >= add && <Person cx={px(0)} base={440} h={230} color={VIO} hat out={1 - ease(f, nine, 14)} />}
        <Label x={px(0) - 110} y={290} start={add} size={72} color={VIO} weight={900}>+1</Label>
      </Win>
      <EqSplit x={90} y={540} size={64} parts={[[T`3 \times`, wf(scene, 1, 'three')], [W('others ='), wf(scene, 1, 'makes')], [T`24`, wf(scene, 1, 'twenty-four')]]} />
      <EqSplit x={90} y={640} size={64} parts={[[W('others ='), wf(scene, 1, 'so')], [T`8`, eight]]} />
      <EqSplit x={90} y={740} size={68} parts={[[T`8`, add], [T`+ 1 =`, wf(scene, 2, 'hiker')], [<Rev key="r" at={nine} value="9" size={72} />, wf(scene, 2, 'club')], [W('hikers'), nine]]} />
      <Confetti x={1400} y={670} start={end} seed={9} />
      <Badge x={1400} y={670} value="9" start={nine} />
      <Chime start={end} />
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
        <Chip x={400} y={380} center start={wf(scene, 0, 'mean')} color={VIO} size={72}>mean</Chip>
        <Label x={640} y={370} start={wf(scene, 0, 'into')} size={80} color={C.muted}><Tex tex={T`\to`} size={100} /></Label>
        <Chip x={880} y={380} center start={wf(scene, 0, 'total')} color={GRN} size={72}>total</Chip>
        <Label x={1120} y={370} start={wf(scene, 0, 'then')} size={80} color={C.muted}><Tex tex={T`\to`} size={100} /></Label>
        <Chip x={1440} y={380} center start={wf(scene, 0, 'compare')} color={C.blue} size={72}>compare</Chip>
      </Win>
      <Win from={L2} to={L3 + 12}>
        <Crowd x={520} base={600} h={320} badge={0} v={ease(f, wf(scene, 1, 'leaves'), 16) * (1 - ease(f, wf(scene, 1, 'back'), 14))} />
        <Label x={600} y={180} start={wf(scene, 1, 'count')} size={88} color={VIO} weight={900}>+1</Label>
        <Label x={960} y={680} start={wf(scene, 1, 'count')} size={64}>count them back in</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy your meal!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-compare': Compare,
  'sol1-gap': Gap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: a cropped row with one dotted outline. No ages, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'Just', <span key="l" style={{ color: RED }}>Left?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Crowd x={0} base={360} h={240} v={1} badge={0} />
      <div style={{ position: 'absolute', left: 310, top: 430, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 84, fontWeight: 900 }}>mean 11 <Tex tex={T`\to`} size={84} /> 10</div>
    </div>
  </ThumbFrame>
);
