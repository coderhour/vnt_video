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

export const SLUG = '2026-12-14-prime-square-plus-prime';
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
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- machine ----------
const GREY = '#c4c9d6';
const SW = 150;
const Slot: React.FC<{ w?: number; color: string; on: number; children?: React.ReactNode }> = ({ w = SW, color, on, children }) => {
  const f = useCurrentFrame();
  const col = f >= on;
  const glow = col ? 26 * Math.max(0, 1 - (f - on) / 45) : 0;
  return (
    <div style={{ width: w, height: 140, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap',
      border: `7px solid ${col ? color : '#cfd4e2'}`, background: col ? '#fff' : '#f1f3f8', color: col ? color : GREY, boxShadow: `0 0 ${glow}px ${color}` }}>
      {children}
    </div>
  );
};
const Machine: React.FC<{ cx: number; y: number; scale?: number; q?: React.ReactNode; r?: React.ReactNode; o?: React.ReactNode; exp?: string; exp2?: [string, number]; qOn?: number; rOn?: number; ow?: number; outAt?: number }> = ({
  cx, y, scale = 1, q = 'q', r = 'r', o, exp = '²', exp2, qOn = 0, rOn = 0, ow = 170, outAt = 0,
}) => {
  const f = useCurrentFrame();
  const Wd = 56 + SW + 60 + 70 + SW + 70 + ow;
  const e = exp2 && f >= exp2[1] ? exp2[0] : exp;
  const ep = exp2 && f >= exp2[1] ? pop(f, exp2[1]) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: 200, boxSizing: 'border-box', transform: `scale(${scale})`, transformOrigin: '0 0', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 40, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Slot color={GRN} on={qOn}>{q}</Slot>
      <div style={{ width: 60, alignSelf: 'flex-start', marginTop: 26, fontSize: 96, fontWeight: 900, color: GRN, lineHeight: 1, transform: `scale(${Math.min(1.2, ep)})` }}>{e}</div>
      <div style={{ width: 70, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.muted }}>+</div>
      <Slot color={VIO} on={rOn}>{r}</Slot>
      <div style={{ width: 70, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.muted }}>=</div>
      <Slot w={ow} color={C.ink} on={outAt}>{f >= outAt ? <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.25, pop(f, outAt))})` }}>{o}</span> : null}</Slot>
    </div>
  );
};
const SMALL = { cx: 1500, y: 105, scale: 0.55 };

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m3, 'prime numbers less than 100')} can be written as {mk(m1, <Tex tex={T`${gc('q')}^2 + ${vc('r')}`} size={sz} />)}, where <Tex tex={gc('q')} size={sz} /> and <Tex tex={vc('r')} size={sz} /> are {mk(m2, 'both prime')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many primes less than 100 can be written as <Tex tex={T`${gc('q')}^3 + ${vc('r')}`} size={sz} />, with <Tex tex={gc('q')} size={sz} /> and <Tex tex={vc('r')} size={sz} /> both prime?
    </div>
  );
};
const CHOICES = ['5', '6', '7', '8', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- table rows: r -> result ----------
const TRow: React.FC<{ x: number; y: number; r: string | number; res: string | number; rAt: number; resAt: number; end?: number; hl?: number }> = ({ x, y, r, res, rAt, resAt, end = INF, hl = INF }) => {
  const f = useCurrentFrame();
  if (f < rAt || f >= end) return null;
  const pl = f >= hl ? 0.5 + 0.5 * Math.sin((f - hl) / 4) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', height: 64, boxSizing: 'border-box', borderRadius: 18, padding: '0 14px', opacity: ease(f, rAt, 8) * (1 - ease(f, end - 7, 7)),
      background: f >= hl ? `rgba(245,159,10,${0.12 + 0.18 * pl})` : 'transparent', border: f >= hl ? `4px solid ${AMB}` : '4px solid transparent' }}>
      <span style={{ width: 90, textAlign: 'right', color: VIO }}>{r}</span>
      <span style={{ width: 80, textAlign: 'center', color: C.muted, opacity: ease(f, resAt - 4, 8) }}>→</span>
      <span style={{ width: 90, color: OK, opacity: ease(f, resAt, 8) }}>{res}</span>
      <span style={{ color: OK, opacity: ease(f, resAt + 6, 8) }}>✓</span>
    </div>
  );
};
const HITS: [number, number][] = [[3, 7], [7, 11], [13, 17], [19, 23], [37, 41], [43, 47], [67, 71], [79, 83]];
const TY = (k: number) => 270 + k * 70;
const TX = 120;
const TableHead: React.FC<{ start: number; second?: string; x?: number }> = ({ start, second = '4 + r', x = TX }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 188, display: 'flex', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <span style={{ width: 104, textAlign: 'right', color: VIO, fontStyle: 'italic' }}>r</span>
      <span style={{ width: 80 }} />
      <span style={{ color: C.ink }}>{second.split(' ')[0]} + <span style={{ color: VIO, fontStyle: 'italic' }}>r</span></span>
    </div>
  );
};
const Q2Table: React.FC<{ rs: number[]; ress: number[]; hl?: number }> = ({ rs, ress, hl }) => (
  <>
    {HITS.map(([r, res], k) => <TRow key={k} x={TX} y={TY(k)} r={r} res={res} rAt={rs[k]} resAt={ress[k]} hl={k === 1 ? hl : INF} />)}
  </>
);
const STATIC8 = HITS.map(() => -1000);

const Sx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} center={false}>{children}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const sq0 = wf(scene, 0, 'squares');
  const ad = wf(scene, 0, 'adds');
  const gu = wf(scene, 0, 'guess');
  return (
    <>
      <Chip x={100} y={170} start={0} color={VIO} soft size={64}>Cosmo</Chip>
      <Machine cx={960} y={320} scale={1.15} q="?" r="?" o="?" qOn={sq0} rOn={ad} outAt={gu} />
      <Label x={960} y={620} start={wf(scene, 0, 'cosmo')} size={56} color={C.muted}>square-and-add machine</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['five', 'six', 'seven', 'eight', 'nine'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Machine cx={960 + 540 * k} y={320 - 215 * k} scale={1.15 - 0.6 * k} o="?" />
      <QCard y={250} w={1800} sz={52} m1={wf(scene, 1, 'square')} m2={wf(scene, 1, 'prime', 0, 0, 1)} m3={wf(scene, 2, 'prime')} />
      <ChoiceRow x={60} y={540} size={68} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Machine {...SMALL} o="?" />
      <EqSplit x={100} y={250} parts={[[T`\text{prime} < 100`, wf(scene, 0, 'below')]]} />
      <EqSplit x={100} y={350} parts={[[T`\text{prime} = ${gc('q')}^2 + ${vc('r')}`, wf(scene, 0, 'equal')]]} />
      <Chip x={100} y={500} start={wf(scene, 1, 'same')} color={VIO} soft size={52}><span><i style={{ color: GRN }}>q</i> and <i style={{ color: VIO }}>r</i>: same or different</span></Chip>
      <Chip x={100} y={620} start={wf(scene, 1, 'any')} color={GRN} soft size={52}>any prime under 100 we can make counts</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={130} />
    <ChoiceRow x={60} y={430} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: parity ----------
const PRIMES_ROW = [2, 3, 5, 7, 11, 13];
const PX = 100, PY0 = 400;
const PCell: React.FC<{ i: number; j: number; children?: React.ReactNode; color?: string; glow?: number }> = ({ i, j, children, color = '#cfd4e2', glow = INF }) => {
  const f = useCurrentFrame();
  const g = f >= glow;
  return (
    <div style={{ position: 'absolute', left: PX + 240 + 330 * j, top: PY0 + 80 + 120 * i, width: 320, height: 110, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${g ? color : '#cfd4e2'}`, background: g ? `${color}22` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: g ? `0 0 20px ${color}66` : 'none' }}>
      {children}
    </div>
  );
};
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const tStart = w(0, 'prime', 0, 0);
  const two = w(0, 'two');
  const odd = w(0, 'odd');
  return (
    <>
      <Machine {...SMALL} o="?" />
      {PRIMES_ROW.map((p, k) => {
        const s = tStart + k * 4;
        if (f < s) return null;
        const even = p === 2 && f >= two;
        return (
          <div key={p} style={{ position: 'absolute', left: PX + k * 130, top: 140, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: even ? C.violetSoft : NEU, border: `6px solid ${even ? VIO : '#cfd4e2'}`, transform: `scale(${pop(f, s)})`, color: C.ink }}>{p}</div>
        );
      })}
      <Label x={PX + 55} y={262} center start={two + 2} size={52} color={VIO}>even</Label>
      <Label x={PX + 130 + 55} y={262} center start={odd} size={52} color={C.muted}>odd</Label>
      <Label x={PX + 260 + 55} y={262} center start={odd + 4} size={52} color={C.muted}>odd</Label>
      <Label x={PX + 390 + 55} y={262} center start={odd + 8} size={52} color={C.muted}>odd</Label>
      <Label x={PX + 520 + 55} y={262} center start={odd + 12} size={52} color={C.muted}>odd</Label>
      <Label x={PX + 650 + 55} y={262} center start={odd + 16} size={52} color={C.muted}>odd</Label>
      {/* table */}
      <Win from={L2 - 4}>
        <Label x={PX + 240 + 160} y={PY0 + 6} center size={52} color={VIO}>r odd</Label>
        <Label x={PX + 570 + 160} y={PY0 + 6} center size={52} color={VIO}>r = 2</Label>
        <Label x={PX} y={PY0 + 105} center={false} size={52} color={GRN}>q odd</Label>
        <Label x={PX} y={PY0 + 225} center={false} size={52} color={GRN}>q = 2</Label>
        <PCell i={0} j={0}>{f >= w(1, 'even') ? <span style={{ opacity: ease(f, w(1, 'even'), 8) }}>even</span> : null}</PCell>
        <PCell i={1} j={1}>{f >= w(3, 'six') ? <span style={{ opacity: ease(f, w(3, 'six'), 8) }}>6</span> : null}</PCell>
        <PCell i={1} j={0} color={GRN} glow={w(4, 'q')}><span style={{ color: GRN }}>{f >= w(4, 'q') ? 'q = 2' : ''}</span></PCell>
        <PCell i={0} j={1} color={VIO} glow={w(4, 'r')}><span style={{ color: VIO }}>{f >= w(4, 'r') ? 'r = 2' : ''}</span></PCell>
      </Win>
      {/* red marks */}
      <Label x={PX + 240 + 275} y={PY0 + 80 + 28} center={false} size={64} color={RED} start={w(2, 'prime')}>✗</Label>
      <Label x={PX + 570 + 275} y={PY0 + 80 + 120 + 28} center={false} size={64} color={RED} start={w(3, 'not')}>✗</Label>
      {/* right rows */}
      <Win from={L2 - 4} to={L3 + 45}>
        <EqSplit x={1020} y={310} parts={[[T`${gc('q')}^2 =`, w(1, 'squared')], [T`\text{odd}`, w(1, 'odd', 0, 0)]]} />
        <EqSplit x={1020} y={410} parts={[[T`\text{odd} + \text{odd} =`, w(1, 'odd', 0, 1)], [T`\text{even}`, w(1, 'even')]]} />
      </Win>
      <Win from={L3 - 4} to={L4}>
        <EqSplit x={1020} y={420} parts={[[T`3^2 + 3 =`, w(2, 'nine')], [T`12`, w(2, 'twelve')]]} />
        <Label x={1020} y={520} center={false} size={52} color={RED} start={w(2, 'never')}>even and big: never prime</Label>
      </Win>
      <Win from={L4 - 4} to={L5}>
        <EqSplit x={1020} y={310} parts={[[T`2^2 + 2 =`, w(3, 'four')], [rc('6'), w(3, 'six')]]} />
        <Label x={1020} y={410} center={false} size={52} color={RED} start={w(3, 'not')}>not prime either</Label>
      </Win>
      <Win from={L5 - 4}>
        <Chip x={1020} y={310} start={w(4, 'q')} color={GRN} size={64}><span><i>q</i> = 2</span></Chip>
        <Label x={1020} y={415} center={false} size={52} color={C.muted} start={w(4, 'or')}>or</Label>
        <Chip x={1020} y={490} start={w(4, 'r')} color={VIO} size={64}><span><i>r</i> = 2</span></Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: q = 2 ----------
const ODD_PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89];
const Q2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = sq(scene, 2, 'three seven seven eleven thirteen seventeen nineteen twenty-three');
  const s3 = sq(scene, 3, 'thirty-seven forty-one forty-three forty-seven');
  const s4 = sq(scene, 4, 'sixty-seven seventy-one seventy-nine eighty-three');
  const all = [...s2, ...s3, ...s4];
  const rs = HITS.map((_, k) => all[2 * k]);
  const ress = HITS.map((_, k) => all[2 * k + 1]);
  const qAt = wf(scene, 0, 'two');
  const fourAt = wf(scene, 0, 'four');
  const nine = wf(scene, 5, 'nine'), fifteen = wf(scene, 5, 'fifteen'), t35 = wf(scene, 5, 'thirty-five');
  const dimAt = wf(scene, 5, 'not');
  const qStart = wf(scene, 1, 'odd', 0, 0);
  const misses: [number, number, number][] = [[5, 9, nine], [11, 15, fifteen], [31, 35, t35]];
  return (
    <>
      <Machine {...SMALL} q={f >= qAt ? '2' : 'q'} o={f >= fourAt ? '4 + r' : '?'} ow={300} />
      <TableHead start={wf(scene, 1, 'add')} />
      <Q2Table rs={rs} ress={ress} />
      {ODD_PRIMES.map((p, i) => {
        if (f < qStart + 4) return null;
        const hk = HITS.findIndex(([r]) => r === p);
        const hit = hk >= 0 && f >= rs[hk];
        const ms = misses.find((m) => m[0] === p);
        const red = ms && f >= ms[2] - 10;
        const dim = hk < 0 && !ms && f >= dimAt;
        const col = hit ? OK : red ? RED : '#9aa3b8';
        return (
          <div key={p} style={{ position: 'absolute', left: 1000 + (i % 8) * 110, top: 290 + Math.floor(i / 8) * 76, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, qStart + 4 + i, 8) * (dim ? 0.3 : 1), textDecoration: dim ? 'line-through' : 'none', transform: `scale(${hit ? 1 + 0.15 * Math.max(0, 1 - (f - rs[hk]) / 12) : 1})` }}>{p}</div>
        );
      })}
      {misses.map(([r, res, s], k) => (
        <EqSplit key={r} x={1000} y={560 + k * 90} end={dimAt + 40} parts={[[T`${vc(r)} + 4 =`, s - 8], [rc(String(res)), s]]} />
      ))}
    </>
  );
};

// ---------- solution 1: r = 2 ----------
const R2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rAt = wf(scene, 0, 'two', 0, 0, 1);
  const eleven = wf(scene, 1, 'eleven');
  const slide = wf(scene, 3, 'already');
  const pulse = wf(scene, 3, 'seven');
  const RX = 1100;
  const u = Math.min(1, Math.max(0, (f - slide) / 24));
  const e = u * u * (3 - 2 * u);
  const sx = 1390, sy = 478, tx = 330, ty = TY(1) + 4;
  return (
    <>
      <Machine {...SMALL} r={f >= rAt ? '2' : 'r'} o="?" />
      <TableHead start={-1000} />
      <Q2Table rs={STATIC8} ress={STATIC8} hl={pulse} />
      <Sx x={RX} y={250} start={wf(scene, 0, 'odd')} size={52}><span><i style={{ color: GRN }}>q</i> is odd</span></Sx>
      <EqSplit x={RX} y={335} parts={[[T`${gc('q')}^2 < 100`, wf(scene, 0, 'under')]]} />
      <EqSplit x={RX} y={450} parts={[[T`3^2 + 2 =`, wf(scene, 1, 'three')]]} />
      {f < slide && <Chip x={sx} y={470} start={eleven} color={OK} size={52}>11</Chip>}
      {f >= slide && f < slide + 60 && (
        <div style={{ position: 'absolute', left: sx + (tx - sx) * e, top: sy + (ty - sy) * e - 8, background: OK, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.2)', whiteSpace: 'nowrap', opacity: f > slide + 40 ? 1 - (f - slide - 40) / 20 : 1 }}>11</div>
      )}
      <Label x={1560} y={463} center={false} size={52} color={OK} start={wf(scene, 1, 'prime')}>✓ prime</Label>
      <Label x={520} y={TY(1) + 4} center={false} size={52} color={AMB} start={pulse + 18}>already there</Label>
      <EqSplit x={RX} y={560} parts={[[T`5^2 + 2 =`, wf(scene, 2, 'five')], [rc('27'), wf(scene, 2, 'twenty-seven')]]} />
      <EqSplit x={RX} y={650} parts={[[T`7^2 + 2 =`, wf(scene, 2, 'seven')], [rc('51'), wf(scene, 2, 'fifty-one')]]} />
      <Label x={1660} y={575} center={false} size={52} color={RED} start={wf(scene, 2, 'multiples')}>= 3 × 9</Label>
      <Label x={1660} y={665} center={false} size={52} color={RED} start={wf(scene, 2, 'multiples', 0, 6)}>= 3 × 17</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const start = wf(scene, 0, 'count');
  const ans = at(scene, 1);
  const end = lineEnd(scene, 1);
  const chips = [7, 11, 17, 23, 41, 47, 71, 83];
  return (
    <>
      {chips.map((c, k) => {
        const s = start + 2 + k * 9;
        return (
          <div key={c}>
            <Chip x={170 + k * 195} y={200} start={s} color={OK} size={60}>{c}</Chip>
            <Sequence from={s} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.15} /></Sequence>
          </div>
        );
      })}
      <Badge x={960} y={490} value="8" start={ans} />
      <Confetti x={960} y={490} start={ans} seed={4} />
      <ChoiceRow x={470} y={710} size={64} greenAt={ans + wf(scene, 1, 'd') - at(scene, 1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: grid ----------
const PRIME_SET = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
const GX = 1150, GY = 170, GC = 68;
const Grid: React.FC<{ start: number; boldAt: number; rings: [number, number][]; dbl: number }> = ({ start, boldAt, rings, dbl }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 12) }}>
      {Array.from({ length: 99 }, (_, i) => i + 1).map((n) => {
        const prime = PRIME_SET.has(n);
        const bold = prime && f >= boldAt;
        return (
          <div key={n} style={{ position: 'absolute', left: GX + ((n - 1) % 10) * GC, top: GY + Math.floor((n - 1) / 10) * GC, width: GC, height: GC, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: bold ? 900 : 600, letterSpacing: 0, color: bold ? C.ink : '#cfd4e2' }}>{n}</div>
        );
      })}
      {rings.map(([n, s]) => {
        if (f < s) return null;
        const p = pop(f, s);
        return <div key={n} style={{ position: 'absolute', left: GX + ((n - 1) % 10) * GC + 1, top: GY + Math.floor((n - 1) / 10) * GC + 1, width: GC - 2, height: GC - 2, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${OK}`, transform: `scale(${p})` }} />;
      })}
      {f >= dbl && (
        <div style={{ position: 'absolute', left: GX + 0 * GC - 7, top: GY + 1 * GC - 7, width: GC + 14, height: GC + 14, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${VIO}`, transform: `scale(${pop(f, dbl)})` }} />
      )}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sweep = [7, 11, 17, 23, 41, 47, 71, 83].map((n, k) => [n, L2 + 84 + k * 11] as [number, number]);
  return (
    <>
      <Grid start={wf(scene, 0, 'targets')} boldAt={wf(scene, 0, 'twenty-five')} rings={sweep} dbl={wf(scene, 3, 'eleven')} />
      <Chip x={100} y={190} start={wf(scene, 0, 'twenty-five')} color={GRN} soft size={56}>25 primes</Chip>
      <Win from={L2 - 2}>
        <Chip x={100} y={310} start={L2} color={GRN} size={52}>Test 1</Chip>
        <EqSplit x={360} y={304} parts={[[T`p - 4 \text{ prime?}`, wf(scene, 1, 'subtract')]]} />
      </Win>
      <Win from={L3 - 2}>
        <Chip x={100} y={420} start={L3} color={VIO} size={52}>Test 2</Chip>
        <EqSplit x={360} y={414} parts={[[T`p - 2 = \text{prime}^2 ?`, wf(scene, 2, 'subtract')]]} />
        <EqSplit x={100} y={520} size={56} parts={[[T`9 = 3^2`, wf(scene, 2, 'nine')]]} />
        <EqSplit x={400} y={520} size={56} parts={[[T`25 = 5^2`, wf(scene, 2, 'twenty-five')]]} />
        <EqSplit x={740} y={520} size={56} parts={[[T`49 = 7^2`, wf(scene, 2, 'forty-nine')]]} />
      </Win>
      <Label x={100} y={640} center={false} size={56} color={GRN} start={wf(scene, 3, 'eight')} end={L5}>8 circled, each once</Label>
      <Win from={L5 - 2}>
        <Chip x={100} y={640} start={wf(scene, 4, 'when', 0, 0, 1)} color={VIO} soft size={52}>short list: test each target</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const SlideChip: React.FC<{ x0: number; x1: number; y: number; start: number; move: number; end?: number; children: React.ReactNode }> = ({ x0, x1, y, start, move, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = Math.min(1, Math.max(0, (f - move) / 16));
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * u, top: y, transform: `scale(${pop(f, start)})`, background: '#fff', color: RED, border: `5px solid ${RED}`, borderRadius: 999, padding: '4px 30px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const RLIST = [3, 7, 13, 19, 37, 43, 67, 79];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const merge = w(2, 'one', 0, 0, 0);
  const trying = w(4, 'trying');
  return (
    <>
      <Card x={60} y={150} w={860} h={270} start={0} />
      <Label x={100} y={165} center={false} size={72} weight={900} color={RED} start={w(0, 'e')}>E · 9</Label>
      <SlideChip x0={140} x1={235} y={300} start={w(0, 'eleven')} move={merge}>11</SlideChip>
      <SlideChip x0={330} x1={235} y={300} start={w(0, 'both')} move={merge} end={merge + 16}>11</SlideChip>
      <Win from={L2 - 2} to={L4}>
        <EqSplit x={1000} y={170} parts={[[T`2^2 + 7 =`, w(1, 'two')], [T`11`, w(1, 'seven', 0, 8)]]} />
        <EqSplit x={1000} y={260} parts={[[T`3^2 + 2 =`, w(1, 'three')], [T`11`, w(1, 'two', 0, 8, 1)]]} />
        <EqSplit x={1000} y={350} parts={[[T`8 + 1 =`, w(1, 'count')], [rc('9'), w(1, 'nine')]]} />
      </Win>
      <Label x={300} y={180} center={false} size={48} color={OK} start={w(2, 'primes')}>primes, not ways</Label>
      <Card x={60} y={450} w={860} h={290} start={w(3, 'choice')} />
      <Label x={100} y={465} center={false} size={72} weight={900} color={RED} start={w(3, 'seven')}>C · 7</Label>
      <Label x={100} y={550} center={false} size={52} color={RED} start={w(3, 'missed')}>missed one pair</Label>
      <Eq x={100} y={625} start={w(3, 'seventy-nine')} tex={T`79 + 4`} size={60} />
      <Card x={980} y={450} w={880} h={370} start={w(4, 'choices')} />
      <Label x={1010} y={465} center={false} size={64} weight={900} color={RED} start={w(4, 'five')}>A · 5</Label>
      <Label x={1300} y={465} center={false} size={64} weight={900} color={RED} start={w(4, 'six')}>B · 6</Label>
      {RLIST.map((r, k) => (
        f >= trying + k * 2 ? <div key={r} style={{ position: 'absolute', left: 1010 + k * 104, top: 570, fontSize: 48, fontWeight: 900, color: VIO, background: C.violetSoft, borderRadius: 14, padding: '2px 12px', opacity: ease(f, trying + k * 2, 8) }}>{r}</div> : null
      ))}
      {f >= w(4, 'forty') && <div style={{ position: 'absolute', left: 1010 + 5 * 104 - 11, top: 550, width: 7, height: 100, borderRadius: 4, background: RED, transform: `scaleY(${ease(f, w(4, 'forty'), 8)})` }} />}
      {f >= w(4, 'fifty') && <div style={{ position: 'absolute', left: 1010 + 6 * 104 - 11, top: 550, width: 7, height: 100, borderRadius: 4, background: RED, transform: `scaleY(${ease(f, w(4, 'fifty'), 8)})` }} />}
      <Label x={1519} y={650} center size={48} color={RED} start={w(4, 'forty')}>stop at 40</Label>
      <Label x={1680} y={725} center size={48} color={RED} start={w(4, 'fifty')}>stop at 50</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const cube = wf(scene, 0, 'cube');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Machine cx={960} y={290} scale={1.1} o="?" exp2={['³', cube]} />
      <Win from={at(scene, 1) - 2}>
        <div style={{ position: 'absolute', left: 0, top: 560, width: 1920, height: 300 }}><VCard x={60} y={0} w={1800} sz={52} /></div>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1240} sz={50} y={250} />
    <Machine cx={680} y={600} scale={0.8} o="?" exp="³" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s1 = sq(scene, 1, 'three five eleven twenty-three eleven thirteen nineteen thirty-one', 'eight');
  const A = [[3, 11], [5, 13], [11, 19], [23, 31]];
  const s2 = sq(scene, 2, 'twenty-nine fifty-three fifty-nine seventy-one eighty-nine thirty-seven sixty-one sixty-seven seventy-nine ninety-seven');
  const B = [[29, 37], [53, 61], [59, 67], [71, 79], [89, 97]];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Machine {...SMALL} exp="³" q={f >= L2 ? '2' : 'q'} o={f >= L2 ? '8 + r' : '?'} ow={300} outAt={0} />
      <EqSplit x={100} y={230} end={L2} parts={[[T`\text{odd}^3 + \text{odd} =`, w(0, 'odd')], [T`\text{even}`, w(0, 'even')]]} />
      <EqSplit x={100} y={330} end={L2} parts={[[T`2^3 + 2`, w(0, 'two')]]} />
      <Label x={420} y={338} center={false} size={52} color={RED} start={w(0, 'prime', 0, 0, 0)} end={L2}>✗ not prime</Label>
      <Chip x={100} y={450} start={w(0, 'one', 0, 0, 0)} end={L2} color={GRN} soft size={56}>one of them is 2</Chip>
      {A.map(([r, res], k) => <TRow key={r} x={90} y={250 + k * 80} r={r} res={res} rAt={s1[k]} resAt={s1[4 + k]} />)}
      {B.map(([r, res], k) => <TRow key={r} x={620} y={250 + k * 80} r={r} res={res} rAt={s2[k]} resAt={s2[5 + k]} />)}
      <Win from={L4 - 2}>
        <EqSplit x={1130} y={250} parts={[[T`3^3 + 2 =`, w(3, 'three')], [T`29`, w(3, 'twenty-nine')]]} lastColor={OK} />
        <Chip x={1620} y={254} start={w(3, 'new')} color={OK} size={48}>NEW</Chip>
        <EqSplit x={1130} y={350} parts={[[T`5^3 = 125`, w(3, 'five')]]} color={C.muted} />
        <Label x={1130} y={430} center={false} size={52} color={RED} start={w(3, 'too')}>✗ too big</Label>
      </Win>
      <Win from={L5 - 2}>
        <EqSplit x={1130} y={540} size={80} parts={[[T`9`, w(4, 'nine')], [T`+ 1`, w(4, 'plus')]]} />
      </Win>
      <Win from={L6 - 2}>
        <Confetti x={1620} y={690} start={L6} seed={9} />
        <Badge x={1620} y={690} value="10" start={L6} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  return (
    <>
      <Chip x={960} y={200} center start={w(0, 'odd')} end={w(1, 'split')} color={GRN} soft size={64}>odd prime result</Chip>
      <Label x={960} y={320} start={w(0, 'needs')} end={w(1, 'split')} size={64} color={C.muted}>↓</Label>
      <Chip x={960} y={410} center start={w(0, 'even')} end={w(1, 'split')} color={VIO} soft size={64}>one piece is even</Chip>
      <Label x={960} y={530} start={w(0, 'only')} end={w(1, 'split')} size={64} color={C.muted}>↓</Label>
      <Chip x={960} y={620} center start={w(0, 'even', 1)} end={w(1, 'split')} color={GRN} size={72}>it's 2</Chip>
      <Chip x={960} y={250} center start={w(1, 'split')} end={L3 + 400} color={GRN} size={72}>split into cases</Chip>
      <Chip x={960} y={420} center start={w(1, 'count')} end={L3 + 400} color={VIO} soft size={72}>count each result once</Chip>
      <Label x={960} y={580} start={w(1, 'even')} end={L3 + 400} size={56} color={C.muted}>even when two cases make it</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Square a few primes over breakfast, and see which sums stay prime. Take care!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parity': Parity,
  'sol1-q2': Q2,
  'sol1-r2': R2,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the machine with q² + r. No answer, no choices.
export const Thumb: React.FC = () => {
  const box = (color: string, t: string) => (
    <div style={{ width: 170, height: 170, boxSizing: 'border-box', borderRadius: 30, border: `9px solid ${color}`, background: '#fff', color, fontSize: 120, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>{t}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Under 100?</span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fff', borderRadius: 44, padding: '36px 36px', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', border: `5px solid ${C.line}` }}>
          {box(GRN, 'q')}
          <div style={{ fontSize: 100, fontWeight: 900, color: GRN, marginTop: -6 }}>2</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: C.muted, alignSelf: 'center', margin: '0 14px' }}>+</div>
          {box(VIO, 'r')}
        </div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 56px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>= prime ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void MET;
void Strike;
