import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-two-ferries-river';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // ferry A
const VIO = C.violet; // ferry B
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3b2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = gc('A');
const B_ = vc('B');

// ---------- generic building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 58, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 50, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; sub?: string }> = ({ x, y, value, start, sub }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, lineHeight: 1, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      {sub && <div style={{ fontSize: 48, fontWeight: 800, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the river ----------
const WATER = '#dbeafe';
const BANK = '#cfe6c4';
const PIER = '#b08457';
/** x of a ferry lane inside a river drawn at (x, w): A on the left lane, B on the right. */
const laneX = (x: number, w: number, who: 'A' | 'B') => x + w * (who === 'A' ? 0.33 : 0.67);

const Boat: React.FC<{ cx: number; cy: number; color: string; letter: string; dir: number; bs?: number; glow?: number }> = ({ cx, cy, color, letter, dir, bs = 1, glow = 0 }) => {
  const down = dir >= 0;
  const w = 76 * bs, h = 112 * bs;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${1 + 0.16 * glow})`, filter: `drop-shadow(0 ${3 + 6 * glow}px ${5 + 12 * glow}px rgba(30,40,80,${0.3 + 0.2 * glow}))` }}>
      <div style={{ position: 'absolute', inset: 0, background: color, clipPath: down ? 'polygon(0 0, 100% 0, 100% 68%, 50% 100%, 0 68%)' : 'polygon(0 32%, 50% 0, 100% 32%, 100% 100%, 0 100%)' }} />
      <div style={{ position: 'absolute', left: 8 * bs, right: 8 * bs, top: down ? 8 * bs : '38%', height: down ? '56%' : '56%', background: 'rgba(255,255,255,0.22)', borderRadius: 10 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: down ? 0 : '32%', height: '68%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48 * Math.max(1, bs * 0.9), fontWeight: 900 }}>{letter}</div>
    </div>
  );
};

type RiverProps = { x: number; y: number; w: number; h: number; bank?: number; a?: number; b?: number; aDir?: number; bDir?: number; aGlow?: number; bGlow?: number; bs?: number; dim?: boolean; labels?: boolean; start?: number };
/** Water band with the north bank on top and the south bank below; `a`/`b` = ferry position 0 (north) … 1 (south). */
const River: React.FC<RiverProps> = ({ x, y, w, h, bank = 70, a = 0, b = 1, aDir = 1, bDir = -1, aGlow = 0, bGlow = 0, bs = 1, labels = true, start = -20 }) => {
  const f = useCurrentFrame();
  const wh = h - 2 * bank;
  const half = 56 * bs;
  const cy = (p: number) => bank + half + p * (wh - 2 * half);
  const pierW = w * 0.46;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 0, top: bank, width: w, height: wh, background: `repeating-linear-gradient(0deg, transparent 0 46px, rgba(60,131,246,0.13) 46px 50px), ${WATER}` }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: bank, background: BANK, borderRadius: '22px 22px 0 0' }} />
      <div style={{ position: 'absolute', left: 0, top: h - bank, width: w, height: bank, background: BANK, borderRadius: '0 0 22px 22px' }} />
      <div style={{ position: 'absolute', left: (w - pierW) / 2, top: bank - 22, width: pierW, height: 22, background: PIER, borderRadius: 6 }} />
      <div style={{ position: 'absolute', left: (w - pierW) / 2, top: h - bank, width: pierW, height: 22, background: PIER, borderRadius: 6 }} />
      {labels && (
        <>
          <div style={{ position: 'absolute', left: 18, top: (bank - 58) / 2, fontSize: 48, fontWeight: 800, color: '#4b5d45', lineHeight: '58px' }}>North</div>
          <div style={{ position: 'absolute', left: 18, top: h - bank + (bank - 58) / 2, fontSize: 48, fontWeight: 800, color: '#4b5d45', lineHeight: '58px' }}>South</div>
        </>
      )}
      <Boat cx={w * 0.33} cy={cy(a)} color={GRN} letter="A" dir={aDir} bs={bs} glow={aGlow} />
      <Boat cx={w * 0.67} cy={cy(b)} color={VIO} letter="B" dir={bDir} bs={bs} glow={bGlow} />
    </div>
  );
};
/** Absolute y of a ferry centre for a river drawn at (y, h) (same maths as River). */
const riverCy = (y: number, h: number, p: number, bank = 70, bs = 1) => y + bank + 56 * bs + p * (h - 2 * bank - 112 * bs);

/** A little U-turn arrow. */
const UTurn: React.FC<{ x: number; y: number; start: number; color: string; flip?: boolean }> = ({ x, y, start, color, flip = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <svg width={90} height={90} viewBox="0 0 90 90" style={{ position: 'absolute', left: x - 45, top: y - 45, opacity: p, transform: `scale(${0.7 + 0.3 * p}) ${flip ? 'scaleY(-1)' : ''}` }}>
      <path d="M 18 76 L 18 40 A 27 27 0 0 1 72 40 L 72 52" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d="M 54 48 L 72 70 L 90 48 Z" fill={color} transform="translate(-9 0)" />
    </svg>
  );
};

// ---------- question card and the five value chips (no letters: A and B are the ferries) ----------
const Hl: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>{children}</span>
  );
};
type QM = { m20?: number; m30?: number; m2?: number; m3?: number; m4a?: number; m4b?: number; m5?: number };
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: QM }> = ({ x = 60, y = 150, w, sz = 48, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Ferry A crosses a river in <Hl on={m.m20}>20 minutes</Hl> and ferry B crosses it in <Hl on={m.m30}>30 minutes</Hl>. <Hl on={m.m2}>Neither one ever waits, and each turns around at once at a dock.</Hl>{' '}
      <Hl on={m.m3}>At time 0, A leaves the north dock and B leaves the south dock.</Hl> In the <Hl on={m.m4a}>first 170 minutes</Hl>, how many times do the ferries pass each other <Hl on={m.m4b}>on the water</Hl>?{' '}
      <Hl on={m.m5}>Two ferries at the same dock at the same moment do not count.</Hl>
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wave = wf(scene, 0, 'wave');
  const bob = Math.sin(f / 7);
  return (
    <>
      <River x={210} y={150} w={1500} h={640} bank={90} bs={1.3} a={0} b={1} aDir={1} bDir={-1} />
      <div style={{ position: 'absolute', left: 1500 * 0.33 + 210 + 110, top: 150 + 90 + 20, ...(f >= wave ? {} : { display: 'none' }), fontSize: 110, transform: `rotate(${bob * 14}deg) scale(${pop(f, wave)})`, transformOrigin: '50% 80%' }}>👋</div>
      <div style={{ position: 'absolute', left: 960, top: 380, transform: `translateX(-50%) scale(${pop(f, wave + 6)})`, opacity: f >= wave + 6 ? 1 : 0, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 999, padding: '0 54px', fontSize: 140, fontWeight: 900, color: VIO, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>?</div>
    </>
  );
};

// ---------- question ----------
const RX = 40, RW = 640, RY = 150, RH = 450;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = sq(scene, 5, 'three four five six seven', 'is it');
  const aY = riverCy(RY, RH, 0), bY = riverCy(RY, RH, 1);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const pulse = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 40)));
  const mid = RY + RH / 2 - 29;
  const m: QM = {
    m20: wf(scene, 0, 'twenty minutes'), m30: wf(scene, 0, 'thirty minutes'), m2: at(scene, 1, 0.05),
    m3: at(scene, 2, 0.05), m4a: wf(scene, 3, 'the first'), m4b: wf(scene, 3, 'on the water'), m5: at(scene, 4, 0.05),
  };
  return (
    <>
      <River x={RX} y={RY} w={RW} h={RH} a={0} b={1}
        aGlow={f >= L3 && f < L4 ? pulse(L3) : 0} bGlow={f >= L3 && f < L4 ? pulse(L3 + 6) : 0} />
      <QCard x={710} y={130} w={1180} m={m} />
      <ChoiceRow x={710} y={738} pulses={pulses} />
      {/* L1 tags */}
      <Chip x={laneX(RX, RW, 'A') + 60} y={aY - 29} start={wf(scene, 0, 'twenty minutes')} color={GRN} soft size={48}>20 min</Chip>
      <Chip x={laneX(RX, RW, 'B') - 54 - 214} y={bY - 29} start={wf(scene, 0, 'thirty minutes')} color={VIO} soft size={48}>30 min</Chip>
      {/* L2 U-turns */}
      <UTurn x={RX + RW * 0.9} y={RY + 70 + 50} start={wf(scene, 1, 'turns around')} color={GRN} />
      <UTurn x={RX + RW * 0.1} y={RY + RH - 70 - 50} start={wf(scene, 1, 'at once')} color={VIO} flip />
      {/* L3 clock zero, L4 clock range */}
      <Chip x={RX + RW / 2} y={mid} center start={wf(scene, 2, 'time zero')} end={L4} color={C.blue} size={48}>time 0</Chip>
      <Chip x={RX + RW / 2} y={mid} center start={wf(scene, 3, 'first one')} end={INF} color={C.blue} size={48}>0 → 170 min</Chip>
      {/* L5 the dock rule */}
      <Win from={wf(scene, 4, 'two ferries')} to={INF}>
        <div style={{ position: 'absolute', left: 70, top: 640, width: 300, height: 24, background: PIER, borderRadius: 6 }} />
        <Boat cx={140} cy={730} color={GRN} letter="A" dir={1} />
        <Boat cx={250} cy={730} color={VIO} letter="B" dir={1} />
        <div style={{ position: 'absolute', left: 195 - 60, top: 686, width: 120, textAlign: 'center', fontSize: 110, fontWeight: 900, color: GREY, lineHeight: '110px', opacity: 0.9 }}>✕</div>
        <div style={{ position: 'absolute', left: 380, top: 700, fontSize: 48, fontWeight: 800, color: GREY, whiteSpace: 'nowrap' }}>no count</div>
      </Win>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'both ferries');
  const t2 = wf(scene, 1, 'every pass');
  const aPos = interpolate(f, [t1, t1 + 70], [0, 0.6], clamp);
  const bPos = interpolate(f, [t1, t1 + 70], [1, 0.4], clamp);
  const lane = (who: 'A' | 'B') => laneX(60, 680, who);
  return (
    <>
      <River x={60} y={170} w={680} h={470} a={f >= t1 ? aPos : 0} b={f >= t1 ? bPos : 1} aDir={1} bDir={-1} />
      <Win from={t1 + 40} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${lane('A') + 70} 330 L ${lane('A') + 70} 470 L ${lane('A') + 40} 440 M ${lane('A') + 70} 470 L ${lane('A') + 100} 440`} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M ${lane('B') - 70} 480 L ${lane('B') - 70} 340 L ${lane('B') - 100} 370 M ${lane('B') - 70} 340 L ${lane('B') - 40} 370`} stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" />
        </svg>
      </Win>
      <Label x={860} y={190} center={false} w={1000} start={0} size={56} weight={900} color={GRN}>What we know</Label>
      <Label x={860} y={280} center={false} w={1000} start={t1} size={50} weight={700}>Both shuttle nonstop, from opposite banks</Label>
      <Label x={860} y={450} center={false} w={1000} start={t2} size={50} weight={700}>Count passes <span style={{ color: GRN }}>ON THE WATER</span>, time <span style={{ color: VIO }}>0</span> to <span style={{ color: VIO }}>170</span> min</Label>
      <Win from={wf(scene, 1, 'zero')} to={INF}>
        <div style={{ position: 'absolute', left: 870, top: 660, width: 220, height: 22, background: PIER, borderRadius: 6 }} />
        <div style={{ position: 'absolute', left: 870 + 110 - 55, top: 590, width: 110, textAlign: 'center', fontSize: 100, fontWeight: 900, color: GREY, lineHeight: '110px' }}>✕</div>
        <div style={{ position: 'absolute', left: 1120, top: 610, fontSize: 48, fontWeight: 800, color: GREY, whiteSpace: 'nowrap' }}>at a dock: skip</div>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={720} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- the graph (solution 1) ----------
const GX0 = 180, GPX = 9.5, GN = 215, GS = 735;
const gx = (t: number) => GX0 + t * GPX;
const gy = (p: number) => GN + p * (GS - GN);
type Pt = [number, number];
const A_PTS: Pt[] = [[0, 0], [20, 1], [40, 0], [60, 1], [80, 0], [100, 1], [120, 0], [140, 1], [160, 0], [170, 0.5]];
const B_PTS: Pt[] = [[0, 1], [30, 0], [60, 1], [90, 0], [120, 1], [150, 0], [170, 2 / 3]];
const clipPts = (pts: Pt[], tm: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][0] <= tm) out.push(pts[i]);
    else {
      const p = pts[i - 1];
      const k = (tm - p[0]) / (pts[i][0] - p[0]);
      out.push([tm, p[1] + k * (pts[i][1] - p[1])]);
      break;
    }
  }
  return out;
};
const poly = (pts: Pt[]) => pts.map(([t, p]) => `${gx(t)},${gy(p)}`).join(' ');
// meeting points: time, position from the north (verify.py), dock?
const MEETS: { t: number; p: number }[] = [{ t: 12, p: 0.6 }, { t: 36, p: 0.2 }, { t: 60, p: 1 }, { t: 84, p: 0.2 }, { t: 108, p: 0.6 }, { t: 132, p: 0.6 }, { t: 156, p: 0.2 }];

const GraphBase: React.FC<{ axisAt?: number; ticks: [number, number, boolean?][]; dim?: number }> = ({ axisAt = 0, ticks, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      <div style={{ position: 'absolute', left: GX0, top: GN, width: 1620, height: GS - GN, background: `repeating-linear-gradient(0deg, transparent 0 46px, rgba(60,131,246,0.13) 46px 50px), ${WATER}`, opacity: ease(f, axisAt, 12) }} />
      <div style={{ position: 'absolute', left: GX0, top: GN - 22, width: 1620, height: 22, background: BANK, opacity: ease(f, axisAt, 12) }} />
      <div style={{ position: 'absolute', left: GX0, top: GS, width: 1620, height: 22, background: BANK, opacity: ease(f, axisAt, 12) }} />
      <div style={{ position: 'absolute', left: 14, top: GN - 24, fontSize: 48, fontWeight: 800, color: '#4b5d45', opacity: ease(f, axisAt, 12) }}>North</div>
      <div style={{ position: 'absolute', left: 14, top: GS - 32, fontSize: 48, fontWeight: 800, color: '#4b5d45', opacity: ease(f, axisAt, 12) }}>South</div>
      {ticks.map(([t, at_, hot]) => (
        <div key={t} style={{ position: 'absolute', left: gx(t) - 40, top: GS + 24, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: hot && f >= at_ ? AMB : C.muted, opacity: ease(f, at_, 8), transform: `scale(${hot && f >= at_ ? 1 + 0.2 * Math.sin(Math.PI * Math.min(1, (f - at_) / 24)) : 1})` }}>
          {t}
          <div style={{ position: 'absolute', left: 38, top: -22, width: 4, height: 20, background: hot && f >= at_ ? AMB : C.muted }} />
        </div>
      ))}
    </div>
  );
};
const Zig: React.FC<{ pts: Pt[]; tmax: number; color: string; dim?: number }> = ({ pts, tmax, color, dim = 1 }) => {
  const c = clipPts(pts, Math.max(0, tmax));
  if (c.length < 2) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: dim }}>
      <polyline points={poly(c)} fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

const Graph1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t20] = [wf(scene, 1, 'minute twenty', 1)];
  const t40 = wf(scene, 1, 'forty');
  const e2 = at(scene, 1, 0.97);
  const tA = interpolate(f, [at(scene, 1), t20, t40, e2], [0, 20, 40, 170], clamp);
  const t30 = wf(scene, 2, 'minute thirty', 1);
  const t60 = wf(scene, 2, 'sixty');
  const e3 = at(scene, 2, 0.97);
  const tB = interpolate(f, [at(scene, 2), t30, t60, e3], [0, 30, 60, 170], clamp);
  const every = wf(scene, 1, 'every twenty');
  const L4 = at(scene, 3);
  return (
    <>
      <GraphBase axisAt={0} ticks={[[0, 0], [20, t20 - 4], [40, t40 - 4], [30, t30 - 4], [60, t60 - 4]]} />
      <Label x={GX0} y={125} center={false} start={wf(scene, 0, 'minutes go')} size={48} color={C.muted}>time (min) →</Label>
      <Zig pts={A_PTS} tmax={f >= at(scene, 1) ? tA : 0} color={GRN} />
      <Zig pts={B_PTS} tmax={f >= at(scene, 2) ? tB : 0} color={VIO} />
      <Chip x={1050} y={GN - 75} start={every} end={at(scene, 2)} color={GRN} soft size={48}>A: every 20 min</Chip>
      <Chip x={1050} y={GN - 75} start={wf(scene, 2, 'gently')} end={L4} color={VIO} soft size={48}>B: gentler slope</Chip>
      {f >= L4 && MEETS.map((m, i) => {
        const s = L4 + 8 + i * 6;
        const g = Math.max(0, Math.sin(Math.PI * Math.min(1, (f - s) / 40)));
        return <div key={i} style={{ position: 'absolute', left: gx(m.t) - 30, top: gy(m.p) - 30, width: 60, height: 60, borderRadius: '50%', border: `6px solid ${AMB}`, opacity: g * 0.9, transform: `scale(${0.6 + 0.6 * g})` }} />;
      })}
    </>
  );
};

// ---------- solution 1: count ----------
const DOT = 34;
const Dot: React.FC<{ m: { t: number; p: number }; n: number; start: number; greenAt?: number; dockAt?: number; ringAt?: number; dim?: number }> = ({ m, n, start, greenAt = INF, dockAt = INF, ringAt = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dock = f >= dockAt;
  const col = dock ? AMB : f >= greenAt ? OK : C.blue;
  const p = pop(f, start);
  const ring = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ringAt) / 50))));
  return (
    <div style={{ position: 'absolute', left: gx(m.t) - DOT, top: gy(m.p) - DOT, width: 2 * DOT, height: 2 * DOT, opacity: dim, transform: `scale(${Math.min(1.1, p)})` }}>
      <div style={{ position: 'absolute', inset: -12 - 10 * ring, borderRadius: '50%', border: `7px solid ${AMB}`, opacity: ring * 0.9 }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: col, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>
        {dock ? '✕' : n}
      </div>
    </div>
  );
};
const Arrowhead: React.FC<{ t: number; p: number; dx: number; dy: number; color: string; start: number }> = ({ t, p, dx, dy, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <svg width={60} height={60} viewBox="-30 -30 60 60" style={{ position: 'absolute', left: gx(t) - 30, top: gy(p) - 30, opacity: ease(f, start, 8), transform: `rotate(${ang}deg) scale(${0.7 + 0.3 * ease(f, start, 10)})` }}>
      <path d="M -18 -18 L 22 0 L -18 18 Z" fill={color} stroke="#fff" strokeWidth={3} />
    </svg>
  );
};

const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ticks: [number, number, boolean?][] = [[0, 0], [20, 0], [30, 0], [40, 0], [60, 0, true]];
  const t60 = wf(scene, 2, 'sixty');
  const hot = ticks.map(([t, a, h]) => (h ? ([t, t60 - 4, true] as [number, number, boolean]) : ([t, a] as [number, number])));
  const nums = sq(scene, 1, 'one two three four five six seven', 'seventy');
  const dock = wf(scene, 3, "doesn't");
  const green = wf(scene, 3, 'the rest');
  const six = wf(scene, 5, 'six');
  const end = lineEnd(scene, 5);
  const l6 = at(scene, 5);
  const dim = f >= six ? 0.4 : 1;
  const e170 = wf(scene, 1, 'hundred seventy');
  return (
    <>
      <GraphBase axisAt={0} ticks={hot} dim={dim} />
      <Zig pts={A_PTS} tmax={INF} color={GRN} dim={dim} />
      <Zig pts={B_PTS} tmax={INF} color={VIO} dim={dim} />
      {/* L1: first meeting, arrows, face to face */}
      <Arrowhead t={9} p={0.45} dx={1} dy={9.5 / GPX * 0 + (1 / 20) * (GS - GN) / 9.5} color={GRN} start={wf(scene, 0, 'heads south')} />
      <Arrowhead t={7} p={1 - 7 / 30} dx={1} dy={-((1 / 30) * (GS - GN)) / 9.5} color={VIO} start={wf(scene, 0, 'heads north')} />
      <Chip x={gx(12) + 40} y={gy(0.6) + 50} start={wf(scene, 0, 'face to face')} end={at(scene, 1)} color={C.ink} soft size={48}>face to face</Chip>
      {/* the 170 end line */}
      <Win from={e170} to={INF}>
        <div style={{ position: 'absolute', left: gx(170) - 2, top: GN - 20, width: 0, height: GS - GN + 40, borderLeft: `6px dashed ${C.ink}`, opacity: dim }} />
        <div style={{ position: 'absolute', left: gx(170) - 60, top: GS + 24, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, opacity: dim }}>170</div>
      </Win>
      {MEETS.map((m, i) => (
        <Dot key={i} m={m} n={i + 1} start={i === 0 ? wf(scene, 0, 'first meeting') : nums[i]} greenAt={i === 2 ? INF : green} dockAt={i === 2 ? dock : INF} ringAt={i === 2 ? t60 : INF} dim={dim} />
      ))}
      {/* L3 tag, L4 tag */}
      <Chip x={gx(60) + 70} y={GS - 130} start={wf(scene, 2, 'touch')} end={dock} color={C.ink} soft size={48}>both at the bottom</Chip>
      <Chip x={gx(60) + 70} y={GS - 130} start={dock} end={green + 60} color={AMB} size={48}>South dock: no count</Chip>
      {/* L6 answer */}
      <Win from={l6} to={INF}>
        <ChoiceRow x={620} y={105} greenAt={six} />
      </Win>
      <Confetti x={960} y={480} start={six} seed={4} />
      <Badge x={960} y={480} value="6" start={six} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: widths number line ----------
type MarkSpec = { k: number; at: number; amber?: number };
const NumberLine: React.FC<{ y: number; x0: number; unit: number; max: number; start?: number; marks: MarkSpec[]; endAt?: number; endVal?: number; endLabel?: string; label?: string; labelAt?: number }> = ({
  y, x0, unit, max, start = 0, marks, endAt = INF, endVal = 0, endLabel = '', label, labelAt = 0,
}) => {
  const f = useCurrentFrame();
  const X = (k: number) => x0 + k * unit;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: max * unit, height: 8, borderRadius: 4, background: C.line }} />
      {Array.from({ length: max + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: X(k) - 2, top: y - 14, width: 4, height: 28, background: GREY }} />
      ))}
      <div style={{ position: 'absolute', left: X(0) - 30, top: y + 22, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>0</div>
      {label && <div style={{ position: 'absolute', left: (x0 + (max * unit) / 2), top: y + 66, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 12) }}>{label}</div>}
      {marks.map(({ k, at: a, amber }) => {
        if (f < a) return null;
        const am = amber !== undefined && f >= amber;
        const p = pop(f, am ? amber! : a);
        const col = am ? AMB : OK;
        return (
          <div key={k} style={{ position: 'absolute', left: X(k) - 38, top: y - 38 - 6 * (p - 1), width: 76, height: 76, borderRadius: '50%', background: col, border: '5px solid #fff', boxSizing: 'border-box', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${14 + 8 * Math.sin(f / 6)}px ${col}`, transform: `scale(${Math.min(1.15, p)})` }}>{k}</div>
        );
      })}
      {f >= endAt && (
        <>
          <div style={{ position: 'absolute', left: X(endVal) - 3, top: y - 96, width: 0, height: 192, borderLeft: `7px solid ${RED}`, opacity: ease(f, endAt, 10) }} />
          <div style={{ position: 'absolute', left: X(endVal), top: y - 170, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, endAt, 10) }}>{endLabel}</div>
        </>
      )}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 10), L11 = at(scene, 11);
  const LY = 660, X0 = 160, U = 107;
  const X = (k: number) => X0 + k * U;
  const odd = sq(scene, 6, 'one three five seven nine eleven thirteen', 'fourteen are');
  const five = sq(scene, 4, 'one three five', 'come at');
  const marks: MarkSpec[] = [
    { k: 1, at: w(2, 'one width') },
    { k: 3, at: w(3, 'two more widths', 1) },
    { k: 5, at: five[2], amber: w(7, 'five widths') },
    { k: 7, at: odd[3] }, { k: 9, at: odd[4] }, { k: 11, at: odd[5] }, { k: 13, at: odd[6] },
  ];
  // mini river (L4): after a pass they ride out to the docks and back
  const rs = w(3, 'ride'), bk = Math.max(w(3, 'and back'), rs + 26);
  const aP = interpolate(f, [L4, rs, rs + 22, bk, bk + 36], [0.5, 0.5, 1, 1, 0.5], clamp);
  const bP = interpolate(f, [L4, rs, rs + 22, bk, bk + 36], [0.5, 0.5, 0, 0, 0.5], clamp);
  const aDir = f < bk + 4 ? 1 : -1;
  const bDir = -aDir;
  const end = w(11, 'again', 0, 14);
  return (
    <>
      <NumberLine y={LY} x0={X0} unit={U} max={15} marks={marks} endAt={w(5, 'fourteen')} endVal={170 / 12} endLabel="170 min" label="river widths, together" labelAt={w(0, 'river widths')} />
      {/* L1 */}
      <Label x={960} y={190} start={w(0, 'count river widths')} end={L2} size={64} weight={900}>count widths, not minutes</Label>
      {/* L2 */}
      <Win from={L2} to={L3}>
        <EqSplit x={160} y={180} parts={[[T`${A_}:\; 60 \div 20 =`, w(1, 'sixty')], [T`3`, w(1, 'three times')], [W('crossings'), w(1, 'three times')]]} />
        <EqSplit x={160} y={290} parts={[[T`${B_}:\; 60 \div 30 =`, w(1, 'b crosses')], [T`2`, w(1, 'two times')], [W('crossings'), w(1, 'two times')]]} />
        <EqSplit x={160} y={400} parts={[[T`3 + 2 =`, w(1, 'together')], [T`5`, w(1, 'five river')], [W('widths per 60 min'), w(1, 'five river')]]} lastColor={OK} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={160} y={180} parts={[[T`\dfrac{60}{5} =`, w(2, 'sixty over')], [T`12`, w(2, 'twelve minutes')], [W('minutes per width'), w(2, 'twelve minutes', 1)]]} lastColor={OK} />
        <Chip x={X(1)} y={LY - 190} center start={w(2, 'first pass')} color={OK} size={48}>first pass: minute 12</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <River x={640} y={170} w={760} h={420} a={aP} b={bP} aDir={aDir} bDir={bDir} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${X(1)} ${LY - 50} Q ${X(2)} ${LY - 190} ${X(3)} ${LY - 50}`} fill="none" stroke={C.blue} strokeWidth={9} strokeLinecap="round" opacity={ease(f, w(3, 'two more'), 14)} />
        </svg>
        <Label x={X(2)} y={LY - 250} start={w(3, 'two more')} size={48} color={C.blue}>+2 widths</Label>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Label x={960} y={190} start={w(4, 'passes come')} size={60} weight={900} color={OK}>passes at 1, 3, 5, … widths</Label>
        <Label x={X(7)} y={LY - 120} start={w(4, 'and so on')} size={48} color={C.muted}>…and so on</Label>
        <EqSplit x={160} y={330} parts={[[T`2 \times 12 =`, w(4, 'every')], [T`24`, w(4, 'twenty-four')], [W('minutes between passes'), w(4, 'twenty-four', 1)]]} lastColor={OK} />
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <EqSplit x={160} y={180} parts={[[T`\dfrac{170}{12}`, w(5, 'one hundred')], [W('= just over 14 widths'), w(5, 'just over')]]} />
      </Win>
      {/* L7 */}
      <Chip x={1330} y={400} center start={w(6, 'seven meetings')} end={L8} color={OK} size={56}>7 meetings</Chip>
      <Win from={L7} to={L8}>
        <Label x={960} y={190} start={w(6, 'the odd')} size={60} weight={900}>the odd numbers up to 14</Label>
      </Win>
      {/* L8 */}
      <Win from={L8} to={L9}>
        <EqSplit x={160} y={170} parts={[[T`5 \text{ widths} = \text{minute } 60`, w(7, 'five widths')]]} />
        <EqSplit x={160} y={270} parts={[[T`${A_}:\; 3 \text{ crossings} \to \text{South}`, w(7, 'a has')]]} />
        <EqSplit x={160} y={370} parts={[[T`${B_}:\; 2 \text{ crossings} \to \text{South}`, w(7, 'b two')]]} />
        <Chip x={1000} y={250} start={w(7, 'south dock')} color={AMB} size={48}>both at the South dock</Chip>
      </Win>
      {/* L9 */}
      <Win from={L9} to={L10}>
        <Label x={160} y={170} center={false} start={w(8, 'could a')} size={52} weight={800}>Can A catch B from behind?</Label>
        <Label x={160} y={260} center={false} start={w(8, 'gains')} size={52} weight={800} color={GRN}>A gains 1 width per hour</Label>
        <Label x={160} y={350} center={false} start={w(8, 'from one')} size={52} weight={800}>and starts 1 width back</Label>
        <Label x={160} y={440} center={false} start={w(9, 'minute sixty')} size={52} weight={900} color={AMB}>first catch: minute 60, the dock</Label>
        <Label x={160} y={530} center={false} start={w(9, 'eighty')} size={52} weight={800} color={GREY}>next catch: minute 180 {'>'} 170</Label>
      </Win>
      {/* L10 / L11 */}
      <Win from={L10} to={INF}>
        <EqSplit x={960} y={230} center size={84} parts={[[T`7 -`, w(10, 'seven')], [T`1`, w(10, 'dock')], [f >= w(11, 'six again') ? T`= \textcolor{#21c45d}{6}` : T`= ?`, w(10, 'leaves')]]} />
      </Win>
      <Win from={w(11, 'six again')} to={INF}>
        <Chip x={960} y={400} center start={w(11, 'pick this')} color={C.blue} size={52}>When to use it</Chip>
        <Label x={960} y={500} start={w(11, 'clock runs')} size={56} weight={900}>when the clock runs long</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TC: React.FC<{ x: number; y: number; w: number; h: number; head: string; start: number; dimAt?: number; full?: boolean; children: React.ReactNode }> = ({ x, y, w, h, head, start, dimAt = INF, full = false, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const dim = full ? 1 : 1 - 0.6 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim }}>
      <div style={{ position: 'absolute', left: 20, top: 18, width: 96, height: 96, borderRadius: 22, background: RED, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{head}</div>
      {children}
    </div>
  );
};
const MiniDots: React.FC<{ x: number; y: number; n: number; starts: number[]; colors: string[]; sp?: number; xmark?: number; xAt?: number }> = ({ x, y, n, starts, colors, sp = 92, xmark = -1, xAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        if (f < starts[i]) return null;
        const isX = i === xmark && f >= xAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * sp, top: y, width: 60, height: 60, borderRadius: '50%', background: isX ? AMB : colors[i], border: '4px solid #fff', boxSizing: 'border-box', boxShadow: '0 2px 8px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1.1, pop(f, starts[i]))})`, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{isX ? '✕' : ''}</div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const CW = 880, CH = 250;
  const X1 = 50, X2 = 990, Y1 = 130, Y2 = 400;
  const h7 = wf(scene, 0, 'seven'), h5 = wf(scene, 1, 'five'), h4 = wf(scene, 2, 'four'), h3 = wf(scene, 4, 'three');
  const dots7 = Array.from({ length: 7 }, (_, i) => h7 + 8 + i * 5);
  const w1 = (p: string, sk = 0) => wf(scene, 0, p, sk);
  return (
    <>
      <TC x={X1} y={Y1} w={CW} h={CH} head="7" start={h7} dimAt={L(1)}>
        <MiniDots x={150} y={30} n={7} starts={dots7} colors={Array(7).fill(C.blue)} sp={96} xmark={2} xAt={w1('south dock')} />
        <div style={{ position: 'absolute', left: 150, top: 104, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>3rd = <span style={{ color: AMB }}>minute 60, South dock</span></div>
        <div style={{ position: 'absolute', left: 150, top: 166, fontSize: 48, fontWeight: 800, color: RED, opacity: ease(useCurrentFrame(), w1('dock meetings'), 10), whiteSpace: 'nowrap' }}>dock meetings don't count</div>
      </TC>
      <TC x={X2} y={Y1} w={CW} h={CH} head="5" start={h5} dimAt={L(2)} full={false}>
        <div style={{ position: 'absolute', left: 150, top: 30 }}><Row5 scene={scene} /></div>
      </TC>
      <TC x={X1} y={Y2} w={CW} h={CH} head="4" start={h4} dimAt={L(4)}>
        <div style={{ position: 'absolute', left: 150, top: 18 }}><Row4 scene={scene} /></div>
      </TC>
      <TC x={X2} y={Y2} w={CW} h={CH} head="3" start={h3}>
        <MiniDots x={150} y={44} n={6} starts={Array.from({ length: 6 }, (_, i) => h3 + 6 + i * 5)} colors={[OK, OK, OK, '#a9d9bd', '#a9d9bd', '#a9d9bd']} sp={86} />
        <Chip x={690} y={40} start={wf(scene, 4, 'half', 0, 0, 0)} color={AMB} size={56}>½</Chip>
        <div style={{ position: 'absolute', left: 150, top: 140, fontSize: 48, fontWeight: 800, lineHeight: 1.2, width: 700 }}>only while <span style={{ color: GRN }}>A</span> heads south</div>
      </TC>
      {/* L4 */}
      <Win from={L(3)} to={INF}>
        <EqSplit x={60} y={680} size={58} parts={[[W('passes every'), wf(scene, 3, 'every')], [T`24`, wf(scene, 3, 'twenty-four')], [W('min = every'), wf(scene, 3, 'every', 0, 0, 1)], [T`2`, wf(scene, 3, 'two river')], [W('river widths together'), wf(scene, 3, 'widths')]]} lastColor={OK} />
      </Win>
      <Win from={L(3)} to={INF}>
        <Strike x={X2 + 150} y={Y1 + 70} w={440} start={wf(scene, 3, "passes don't")} />
        <Strike x={X1 + 150} y={Y2 + 114} w={620} start={wf(scene, 3, "passes don't", 0, 8)} />
      </Win>
    </>
  );
};
const Row5: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'relative' }}>
    <EqSplit x={0} y={0} parts={[[T`170 \div 30 \to 5`, wf(scene, 1, 'one hundred')]]} lastColor={C.ink} />
    <Label x={0} y={118} center={false} start={wf(scene, 1, 'five full')} size={48} weight={800}>full crossings of B</Label>
  </div>
);
const Row4: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'relative' }}>
    <EqSplit x={0} y={0} parts={[[T`\dfrac{170}{40} =`, wf(scene, 2, 'one hundred')], [T`4,`, wf(scene, 2, 'is four')], [W('10 left over'), wf(scene, 2, 'ten left')]]} />
    <Label x={0} y={150} center={false} start={wf(scene, 2, 'one pass')} size={48} weight={800} color={C.muted}>one pass per round trip of A?</Label>
  </div>
);

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; h: number; t6: number; t12: number; t40: number; pause?: boolean }> = ({ x, y, w, h, t6, t12, t40, pause = false }) => {
  const aY = riverCy(y, h, 0), bY = riverCy(y, h, 1);
  return (
    <>
      <River x={x} y={y} w={w} h={h} a={0} b={1} />
      <Chip x={laneX(x, w, 'A') + 60} y={aY - 29} start={t6} color={GRN} soft>6 min</Chip>
      <Chip x={laneX(x, w, 'B') - 54 - 214} y={bY - 29} start={t12} color={VIO} soft>12 min</Chip>
      <Label x={x + w + 60} y={y + 20} center={false} w={pause ? 620 : 1000} start={0} size={50} weight={700}>
        A crosses in <span style={{ color: GRN }}>6</span> min, B in <span style={{ color: VIO }}>12</span> min. They start from opposite docks again.
      </Label>
      <Label x={x + w + 60} y={y + (pause ? 270 : 230)} center={false} w={pause ? 620 : 1000} start={t40} size={50} weight={900}>First <span style={{ color: C.blue }}>40</span> minutes: how many passes on the water?</Label>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={230} w={700} h={470} t6={wf(scene, 0, 'six minutes')} t12={wf(scene, 0, 'twelve')} t40={wf(scene, 1, 'forty')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={230} w={600} h={440} t6={0} t12={0} t40={0} pause />
    <Countdown scene={scene} seconds={5} x={1640} y={570} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 5);
  const LY = 700, X0 = 160, U = 160;
  const odd = sq(scene, 1, 'one three five seven nine', 'up to ten');
  const marks: MarkSpec[] = [
    { k: 1, at: odd[0] }, { k: 3, at: odd[1], amber: w(2, 'three widths') }, { k: 5, at: odd[2] }, { k: 7, at: odd[3] }, { k: 9, at: odd[4], amber: w(3, 'at nine') },
  ];
  const six = w(6, 'three');
  const end = lineEnd(scene, 6);
  return (
    <>
      <NumberLine y={LY} x0={X0} unit={U} max={10} marks={marks} endAt={w(1, 'ten widths')} endVal={10} endLabel="40 min" label="river widths, together" labelAt={0} />
      <Win from={0} to={L2}>
        <EqSplit x={100} y={150} parts={[[T`${A_}:\; 12 \div 6 =`, w(0, 'twelve minutes')], [T`2`, w(0, 'twice')]]} />
        <EqSplit x={100} y={250} parts={[[T`${B_}:\; 12 \div 12 =`, w(0, 'b once')], [T`1`, w(0, 'b once', 1)]]} />
        <EqSplit x={100} y={350} parts={[[T`2 + 1 =`, w(0, 'together')], [T`3`, w(0, 'three widths')], [W('widths per 12 min'), w(0, 'three widths')]]} />
        <EqSplit x={100} y={450} parts={[[T`12 \div 3 =`, w(0, 'one width')], [T`4`, w(0, 'four minutes')], [W('min per width'), w(0, 'four minutes')]]} lastColor={OK} />
      </Win>
      <Chip x={1180} y={480} center start={w(1, 'five meetings')} end={L5} color={OK} size={56}>5 meetings</Chip>
      <Win from={L3} to={L5}>
        <Label x={100} y={160} center={false} start={w(2, 'at three')} size={50} weight={800}>minute <span style={{ color: AMB }}>12</span>: A crossed 2, B crossed 1</Label>
        <Label x={100} y={225} center={false} start={w(2, 'both')} size={50} weight={900} color={AMB}>both at the North dock!</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Label x={100} y={315} center={false} start={w(3, 'at nine')} size={50} weight={800}>minute <span style={{ color: AMB }}>36</span>: A crossed 6, B crossed 3</Label>
        <Label x={100} y={380} center={false} start={w(3, 'the north dock')} size={50} weight={900} color={AMB}>the North dock again</Label>
      </Win>
      <Win from={at(scene, 4)} to={L5}>
        <Label x={100} y={560} center={false} start={w(4, 'nothing')} size={48} weight={800} color={VIO}>catch from behind: also 12, 36</Label>
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={240} center size={84} parts={[[T`5 -`, w(5, 'five')], [T`2`, w(5, 'two')], [f >= six ? T`= \textcolor{#21c45d}{3}` : T`= ?`, w(5, 'leaves')]]} />
      </Win>
      <Confetti x={1500} y={430} start={six} seed={7} />
      <Badge x={1500} y={430} value="3" sub="passes" start={six} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const nums = sq(scene, 0, 'one three five', 'face to face');
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={190} start={wf(scene, 0, 'from opposite')} size={64} weight={900}>From opposite docks: face to face at</Label>
        {[1, 3, 5].map((k, i) => <Chip key={k} x={640 + i * 170} y={330} center start={nums[i]} color={OK} size={72}>{k}</Chip>)}
        <Label x={1080} y={330} center={false} start={nums[2] + 6} size={56} weight={800}>… widths together</Label>
      </Win>
      <Win from={L2} to={INF}>
        <Label x={960} y={190} start={wf(scene, 1, 'then check')} size={64} weight={900}>Then check each meeting</Label>
        <Chip x={560} y={330} center start={wf(scene, 1, 'a dock')} color={AMB} soft size={56}>a dock?</Chip>
        <Chip x={1180} y={330} center start={wf(scene, 1, 'a catch')} color={VIO} soft size={56}>a catch from behind?</Chip>
      </Win>
      <Win from={0} to={L3}>
        <River x={560} y={440} w={800} h={400} a={0.4} b={0.6} aDir={1} bDir={-1} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Bon voyage!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-graph': Graph1,
  'sol1-count': Count1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the river, both ferries heading for each other, "?" between. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wave', <span key="u" style={{ color: RED }}>Mid-River?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 640 }}>
      <River x={0} y={0} w={620} h={640} bank={90} bs={1.5} a={0.18} b={0.82} aDir={1} bDir={-1} />
      <div style={{ position: 'absolute', left: 345, top: 275, transform: 'translate(-50%, -50%)', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 999, padding: '0 34px', fontSize: 100, fontWeight: 900, color: VIO, lineHeight: 1.1, boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }}>?</div>
      <div style={{ position: 'absolute', left: 620 * 0.33 + 74, top: 90 + 30, background: '#fff', border: `5px solid ${GRN}`, color: GRN, borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>20 min</div>
      <div style={{ position: 'absolute', left: 620 * 0.67 - 74 - 200, top: 640 - 90 - 30 - 56 - 70, background: '#fff', border: `5px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>30 min</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void fadeUp;
