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

export const SLUG = '2026-11-29-doubling-past-3-20';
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- helpers for this video ----------
const w2 = (t: React.ReactNode, sz = 52, color: string = C.ink) => <span style={{ fontSize: sz, fontWeight: 800, color }}>{t}</span>;

const LChip: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color: string; dim?: number; children: React.ReactNode }> = ({ x, y, w, h = 60, start, end = INF, color, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );
};

/** Right-aligned text whose right edge sits at x. */
const RTag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', right: 1920 - x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateX(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>;
};

const Bar: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; dur?: number; outline?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color, dur = 18, outline = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, dur), height: h, boxSizing: 'border-box', borderRadius: 8, overflow: 'hidden', background: outline ? VT : color, border: outline ? `5px solid ${color}` : 'none', opacity: 1 - ease(f, end - 7, 7),
      color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Dash: React.FC<{ x0: number; x1: number; y: number; start: number; flash?: number; color?: string }> = ({ x0, x1, y, start, flash = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const fl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 24)));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080}>
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * ease(f, start, 24)} y2={y} stroke={color} strokeWidth={6 + 8 * fl} strokeDasharray="22 14" strokeLinecap="round" />
    </svg>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Q_TEX = `${vc('2^{n}')} > ${gc('3^{20}')}`;
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number; m1?: number; m2?: number; tex?: string }> = ({ x = 60, y, w, sz, start = 0, m1 = INF, m2 = INF, tex = Q_TEX }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 10) }}>
      What is the smallest {mk(m1, <>whole number <Tex tex="n" size={sz + 6} /></>)} for which {mk(m2, <Tex tex={tex} size={sz + 6} />)}?
    </div>
  );
};

const CHS = ['30', '31', '32', '33', '40'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; greenAt?: number; struck?: number[]; end?: number; dim?: number }> = ({ x, y, size = 48, start = 0, pulses = [], greenAt = INF, struck = [], end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: dim * (1 - ease(f, end - 7, 7)), ...fadeUp(f, start, 10) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const st = struck.includes(i);
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, opacity: st ? 0.45 : 1 }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {st && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the hop picture (intro, then shrunk to the top of the question) ----------
const HX = [200, 420, 620, 820, 1020];
const IntroPic: React.FC<{ k: number; tOne: number; tKeep: number; tThree: number; tHow: number; tTwo?: number; showPill?: boolean }> = ({ k, tOne, tKeep, tThree, tHow, showPill = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 450px', transform: `translateY(${-285 * k}px) scale(${1 - 0.45 * k})` }}>
      <div style={{ position: 'absolute', left: HX[0] - 60, top: 390, width: 120, height: 120, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, tOne))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>1</div>
      {[0, 1, 2, 3].map((j) => {
        const s = tKeep + j * 13;
        const cx = HX[j + 1];
        const mid = (HX[j] + HX[j + 1]) / 2;
        const p = ease(f, s, 12);
        return (
          <div key={j}>
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p }} width={1920} height={1080}>
              <path d={`M ${HX[j] + (j === 0 ? 70 : 55)} 400 Q ${mid} 300 ${cx - 55} 400`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" />
              <polygon points={`${cx - 55},408 ${cx - 78},378 ${cx - 36},386`} fill={VIO} />
            </svg>
            <div style={{ position: 'absolute', left: mid - 60, top: 270, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: p }}>×2</div>
            <div style={{ position: 'absolute', left: cx - 50, top: 400, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', background: VT, border: `6px solid ${VIO}`, transform: `scale(${Math.min(1, pop(f, s + 4))})` }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1100, top: 400, fontSize: 90, fontWeight: 900, color: VIO, opacity: ease(f, tKeep + 55, 10) }}>⋯</div>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tThree, 10) }} width={1920} height={1080}>
        <line x1={1330} y1={300} x2={1330} y2={500} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        <polygon points="1334,304 1420,332 1334,360" fill={GRN} />
      </svg>
      <div style={{ position: 'absolute', left: 1370, top: 385, opacity: ease(f, tThree, 10), transform: `scale(${0.9 + 0.1 * ease(f, tThree, 14)})`, transformOrigin: '0 50%' }}>
        <Tex tex={gc('3^{20}')} size={150} />
      </div>
      {showPill && (
        <Chip x={960} y={620} center start={tHow} color={GRN} size={64}>How many?</Chip>
      )}
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 204, 26);
  const pill = f < 204;
  const tHow = wf(scene, 0, 'how many');
  return (
    <>
      <IntroPic k={k} tOne={wf(scene, 0, 'at one', 1)} tKeep={wf(scene, 0, 'keep doubling')} tThree={wf(scene, 0, 'pass three', 1)} tHow={tHow} showPill={pill} />
      <QCard y={262} w={1800} sz={54} start={212} />
      <ChoiceRow x={60} y={440} size={52} start={222} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'thirty', 0, 0), wf(scene, 3, 'thirty-one'), wf(scene, 3, 'thirty-two'), wf(scene, 3, 'thirty-three'), wf(scene, 3, 'forty')];
  return (
    <>
      <IntroPic k={1} tOne={-1000} tKeep={-1000} tThree={-1000} tHow={-1000} />
      <QCard y={262} w={1800} sz={54} start={-100} m1={wf(scene, 2, 'smallest whole number')} m2={wf(scene, 2, 'two to the n')} />
      <ChoiceRow x={60} y={440} size={52} start={-100} pulses={pulses} />
      <Label x={960} y={600} start={at(scene, 1)} size={52} color={C.muted}>an AMC 8-style puzzle</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard y={150} w={1800} sz={48} start={-100} />
      <ChoiceRow x={60} y={278} size={48} start={-100} />
      <Eq x={100} y={420} start={wf(scene, 0, 'two to the n')} tex={`${vc('2^{n}')} = ${vc('2 \\times 2 \\times \\cdots \\times 2')}`} size={64} />
      <Label x={1330} y={432} center={false} size={52} color={VIO} start={wf(scene, 0, 'n twos')}>← n twos</Label>
      <Eq x={100} y={560} start={wf(scene, 0, 'every extra')} tex={`${vc('2^{n+1}')} = 2 \\times ${vc('2^{n}')}`} size={64} />
      <Chip x={1050} y={566} start={wf(scene, 0, 'doubles')} color={VIO} soft size={52}>one more 2 = double</Chip>
      <Win from={L2} to={INF}>
        <Chip x={100} y={700} start={L2 + 2} color={GRN} size={52}>FIRST</Chip>
        <Label x={340} y={704} center={false} size={52} start={wf(scene, 1, 'first power')} color={C.ink}>power of <Tex tex={vc('2')} size={58} /> that beats <Tex tex={gc('3^{20}')} size={58} /></Label>
        <Label x={1330} y={704} center={false} size={52} start={wf(scene, 1, 'smallest n')} color={C.ink}>→ smallest <Tex tex="n" size={58} /></Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} start={-100} />
    <ChoiceRow x={60} y={500} size={48} start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: build 3^20 ----------
const LT = (k: number) => 720 - 64 * k; // left ladder chip tops (k = 0..4)
const LINE_Y = 310;
const RT = [730, 600, 470, 340, 210]; // right ladder chip tops: 2^10, 2^20, 2^30, 2^31, 2^32
const RX = 1440;

const Three: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const nums = ['3', '9', '27', '81', '243'];
  const t = [wf(scene, 0, 'start with three', 2), wf(scene, 1, 'three nine', 1), wf(scene, 1, 'twenty-seven'), wf(scene, 1, 'eighty-one'), wf(scene, 1, 'two hundred forty-three', 2)];
  return (
    <>
      {nums.map((n, k) => (
        <LChip key={n} x={100} y={LT(k)} w={200} start={t[k]} color={GRN}>{n}</LChip>
      ))}
      <Label x={330} y={LT(0) + 2} center={false} size={50} color={GRN} start={wf(scene, 0, 'multiplying by')}>×3 each step</Label>
      <Eq x={330} y={LT(4) - 8} start={wf(scene, 1, 'to the fifth', 0, 0)} tex={gc('3^{5}')} size={64} />
      <EqSplit x={620} y={105} parts={[[T`243 \times 243 =`, wf(scene, 2, 'times itself')], [`${gc('3^{10}')} =`, wf(scene, 2, 'to the tenth')], [T`59{,}049`, wf(scene, 2, 'fifty-nine')]]} size={62} end={L4 + 30} />
      <EqSplit x={620} y={185} parts={[[T`59{,}049 \times 59{,}049`, wf(scene, 3, 'times itself')], [w2('≈ 3½ billion', 56, GRN), wf(scene, 3, 'and a half')]]} size={62} end={wf(scene, 3, 'and a half') + 45} />
      <Chip x={100} y={LINE_Y - 45} start={wf(scene, 3, 'to the twentieth')} color={GRN} size={56}><Tex tex={T`3^{20}`} size={64} color="#fff" /></Chip>
      <Label x={350} y={LINE_Y - 32} center={false} size={56} color={GRN} start={wf(scene, 3, 'and a half')}>≈ 3½ billion</Label>
      <Dash x0={820} x1={1860} y={LINE_Y} start={wf(scene, 3, 'and a half', 0, 8)} />
    </>
  );
};

// ---------- solution 1: climb the twos ----------
const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const tt = L5;
  const ts = [wf(scene, 0, 'ten doublings'), wf(scene, 1, 'twenty doublings'), wf(scene, 1, 'thirty doublings'), wf(scene, 2, 'thirty-one doublings'), wf(scene, 3, 'thirty-two doublings')];
  const exp = ['10', '20', '30', '31', '32'];
  const arrows: [number, string, number][] = [[1, '×1024', ts[1] - 6], [2, '×1024', ts[2] - 6], [3, '×2', ts[3] - 6], [4, '×2', ts[4] - 6]];
  return (
    <>
      {/* left ladder + target (from the previous scene), kept as the target line */}
      {['3', '9', '27', '81', '243'].map((n, k) => (
        <LChip key={n} x={100} y={LT(k)} w={200} start={-100} color={GRN} dim={0.4}>{n}</LChip>
      ))}
      <Chip x={100} y={LINE_Y - 45} start={-100} color={GRN} size={56}><Tex tex={T`3^{20}`} size={64} color="#fff" /></Chip>
      <Label x={350} y={LINE_Y - 32} center={false} size={56} color={GRN} start={-100}>≈ 3½ billion</Label>
      <Dash x0={820} x1={1860} y={LINE_Y} start={-100} flash={ts[4] + 4} />
      {/* right ladder */}
      {exp.map((e, k) => (
        <LChip key={e} x={RX} y={RT[k]} w={200} h={70} start={ts[k]} color={VIO}>
          <Tex tex={T`2^{${e}}`} size={60} color="#fff" />
        </LChip>
      ))}
      <LChip x={RX + 210} y={RT[0]} w={200} h={70} start={wf(scene, 0, 'make one', 1)} color={VIO}><Tex tex={T`1024`} size={60} color="#fff" /></LChip>
      {arrows.map(([k, txt, s]) => (
        <div key={k} style={{ position: 'absolute', left: k === 4 ? RX + 230 : RX + 30, top: RT[k] + (k === 4 ? 96 : 76), fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', lineHeight: 1, opacity: ease(f, s, 8), background: k === 4 ? 'transparent' : C.bg, padding: k === 4 ? 0 : '0 8px', borderRadius: 8 }}>↑ {txt}</div>
      ))}
      <RTag x={1400} y={RT[0] + 10} start={wf(scene, 0, 'just over')} end={tt} color={VIO}>just over one thousand</RTag>
      <RTag x={1400} y={RT[1] + 10} start={wf(scene, 1, 'a million')} end={tt} color={VIO}>just over a million</RTag>
      <RTag x={1400} y={RT[2] + 10} start={wf(scene, 1, 'a billion')} end={tt} color={VIO}>just over a billion</RTag>
      <RTag x={1400} y={RT[3] + 10} start={wf(scene, 2, 'just over', 0)} end={tt} color={VIO}>just over 2 billion</RTag>
      <RTag x={1400} y={RT[4] + 10} start={wf(scene, 3, 'just over')} end={tt} color={VIO}>just over 4 billion</RTag>
      <Label x={1260} y={LINE_Y - 66} size={48} color={RED} start={wf(scene, 2, 'still below')} end={L4}>below ≈ 3½ billion</Label>
      {/* answer */}
      <Eq x={420} y={430} start={L5} end={L6} tex={T`\text{smallest } n = \,?`} size={68} />
      <Eq x={420} y={400} start={wf(scene, 5, 'thirty-two')} tex={'n = \\textcolor{#21c45d}{32}'} size={120} />
      <ChoiceRow x={420} y={600} size={48} start={L5} greenAt={wf(scene, 5, 'thirty-two')} />
      <Confetti x={1000} y={560} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: near twins ----------
const SliverFly: React.FC<{ x1: number; y1: number; w1: number; x2: number; y2: number; w2: number; h: number; show: number; fly: number }> = ({ x1, y1, w1, x2, y2, w2, h, show, fly }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const p = ease(f, fly, 26);
  return <div style={{ position: 'absolute', left: x1 + (x2 - x1) * p, top: y1 + (y2 - y1) * p, width: w1 + (w2 - w1) * p, height: h, borderRadius: 4, background: RED, opacity: ease(f, show, 6), boxShadow: '0 0 0 2px #fff' }} />;
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L6 = at(scene, 5), L7 = at(scene, 6), L9 = at(scene, 8), L10 = at(scene, 9), L11 = at(scene, 10);
  const L5 = at(scene, 4);
  const cx = [420, 670, 920, 1170];
  const Y1 = 330, Y2 = 540;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const c3 = [0, 1, 2, 3].map((i) => wf(scene, 2, 'four copies', 1) + i * 10);
  const c4 = [0, 1, 2, 3].map((i) => wf(scene, 3, 'four copies', 1) + i * 10);
  const lt = [0, 1, 2, 3].map((i) => wf(scene, 4, 'a bit smaller') + i * 9);
  const COPX = [150, 560, 970, 1380];
  const slv = w(8, 'lose');
  const fly = w(8, 'less than');
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Label x={960} y={300} start={4} size={76} weight={900} color={C.ink}>Near-twin powers</Label>
      </Win>
      {/* L2: the twins */}
      <Win from={L2} to={L3}>
        <Chip x={480} y={190} center start={w(1, 'three to the fifth')} color={GRN} size={60}><Tex tex={T`3^{5} = 243`} size={64} color="#fff" /></Chip>
        <Chip x={1240} y={190} center start={w(1, 'two to the eighth')} color={VIO} size={60}><Tex tex={T`2^{8} = 256`} size={64} color="#fff" /></Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(1, 'near twins'), 12) }} width={1920} height={1080}>
          <path d="M 480 290 V 330 H 1240 V 290" stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Label x={860} y={345} start={w(1, 'near twins')} size={64} weight={900} color={AMB}>near twins!</Label>
      </Win>
      {/* L3-L5: four copies each */}
      <Win from={L3} to={L6}>
        {cx.map((x, i) => (
          <div key={i}>
            <Eq x={x} y={Y1} center start={c3[i]} tex={gc('243')} size={72} />
            <Eq x={x} y={Y2} center start={c4[i]} tex={vc('256')} size={72} />
            {i < 3 && <Eq x={x + 125} y={Y1 + 2} center start={c3[i + 1] - 4} tex={T`\times`} size={64} />}
            {i < 3 && <Eq x={x + 125} y={Y2 + 2} center start={c4[i + 1] - 4} tex={T`\times`} size={64} />}
            <Eq x={x} y={435} center start={lt[i]} tex={T`<`} size={72} color={AMB} />
          </div>
        ))}
        <Eq x={1330} y={Y1} start={w(2, 'to the twentieth')} tex={`= ${gc('3^{20}')}`} size={72} />
        <EqSplit x={1330} y={Y1 + 85} parts={[[T`5 \times 4 =`, w(2, 'five times')], [T`20`, w(2, 'is twenty', 1)]]} size={60} />
        <Eq x={1330} y={Y2} start={w(3, 'that makes', 1)} tex={`= ${vc('2^{32}')}`} size={72} />
        <EqSplit x={1330} y={Y2 + 85} parts={[[T`8 \times 4 =`, w(3, 'eight times')], [T`32`, w(3, 'thirty-two')]]} size={60} />
        <Eq x={700} y={710} center start={w(4, 'so three')} tex={`${gc('3^{20}')} < ${vc('2^{32}')}`} size={80} />
        <Chip x={1010} y={722} start={w(4, 'thirty-two works')} color={OK} size={56}>32 works</Chip>
      </Win>
      {/* L6: could 31 work */}
      <Win from={L6} to={L7}>
        <Chip x={300} y={200} start={w(5, 'could thirty-one')} color={AMB} size={64}>31?</Chip>
        <EqSplit x={300} y={380} parts={[[`${vc('2^{31}')} =`, w(5, 'two to the thirty-first')], [`\\dfrac{1}{2} \\times ${vc('2^{32}')}`, w(5, 'half of')]]} size={80} />
      </Win>
      {/* L7-L8: to-scale bars and the gap */}
      <Win from={L7} to={L9}>
        <Bar x={400} y={340} w={972} h={60} color={GRN} start={w(6, 'forty-three')}>243</Bar>
        <Bar x={400} y={420} w={1024} h={60} color={VIO} start={w(6, 'fifty-six')}>256</Bar>
        <Bar x={1372} y={340} w={52} h={60} color={RED} start={w(6, 'thirteen')} dur={10} />
        <Label x={1398} y={262} size={60} weight={900} color={RED} start={w(6, 'thirteen')}>13</Label>
        <Bar x={1360} y={494} w={64} h={16} color={AMB} start={w(6, 'sixteen is')} dur={10} />
        <RTag x={1424} y={520} start={w(6, 'sixteen is', 0, 6)} color={AMB} size={52}>16 = 1/16 of 256</RTag>
        <EqSplit x={400} y={640} parts={[[T`13 < 16`, w(7, 'thirteen')], [`\\Rightarrow \\dfrac{243}{256} >`, w(7, 'each copy')], [`\\dfrac{15}{16}`, w(7, 'fifteen')]]} size={72} />
      </Win>
      {/* L9: four copies, four slivers */}
      <Win from={L9} to={L10}>
        {COPX.map((x, i) => (
          <div key={i}>
            <Bar x={x} y={300} w={384} h={56} color={VIO} outline start={w(8, 'four copies') + i * 6} dur={10} />
            <Bar x={x + 5} y={305} w={364.5 - 5} h={46} color={GRN} start={w(8, 'four copies') + i * 6 + 4} dur={10} />
            <SliverFly x1={x + 364.5} y1={305} w1={19.5} x2={420 + 39 * i} y2={525} w2={39} h={46} show={slv + i * 5} fly={fly + i * 5} />
          </div>
        ))}
        <Bar x={420} y={520} w={768} h={56} color={VIO} outline start={fly - 6} dur={12} />
        <div style={{ position: 'absolute', left: 420 + 192 - 3, top: 500, width: 6, height: 96, background: AMB, opacity: ease(f, w(8, 'one quarter'), 8) }} />
        <EqSplit x={1230} y={496} parts={[[T`< \dfrac{4}{16}`, w(8, 'four sixteenths')], [T`= \dfrac{1}{4}`, w(8, 'one quarter')]]} size={68} />
      </Win>
      {/* L10: the chain */}
      <Win from={L10} to={L11}>
        <EqSplit x={170} y={330} parts={[[gc('3^{20}'), w(9, 'so three')], [`> \\dfrac{3}{4} \\times ${vc('2^{32}')}`, w(9, 'three quarters')], [`> \\dfrac{1}{2} \\times ${vc('2^{32}')} = ${vc('2^{31}')}`, w(9, 'half of it')]]} size={68} />
        <Label x={1330} y={470} start={w(9, 'falls short')} size={60} weight={900} color={RED}>↑ falls short</Label>
      </Win>
      {/* L11 */}
      <Card x={260} y={250} w={1400} h={400} start={L11} color={VIO} />
      <Label x={960} y={290} start={L11 + 8} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={410} start={w(10, 'too big')} size={60} weight={800}>numbers too big to build</Label>
      <Label x={960} y={520} start={w(10, 'look for')} size={60} weight={900} color={VIO}>→ look for near-twin powers</Label>
      <div style={{ display: 'none' }}>{L5}</div>
    </>
  );
};

// ---------- traps ----------
const TC: React.FC<{ x: number; y: number; start: number; active: number; head: string; children: React.ReactNode }> = ({ x, y, start, active, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (f < active ? 1 : 0.4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <Chip x={24} y={14} start={start} color={RED} size={52}>{head}</Chip>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const X0 = 60, X1 = 980, Y0 = 140, Y1 = 484;
  return (
    <>
      {/* B 31 */}
      <TC x={X0} y={Y0} start={0} active={a(2)} head="B  31">
        <EqSplit x={24} y={100} parts={[[`${vc('2^{31}')} \\approx`, w(0, 'two to the')], [w2('2 billion', 52), w(0, 'just over')], [`< ${gc('3^{20}')}`, w(0, 'too small')]]} size={56} />
        <EqSplit x={24} y={185} parts={[[`${vc('2^{31}')} < ${gc('3^{20}')} < ${vc('2^{32}')}`, w(1, 'between')]]} size={56} />
        <Strike x={20} y={218} w={110} start={w(1, 'lower one')} />
        <Label x={24} y={262} center={false} size={50} color={AMB} start={w(1, 'lower one')}>round down?</Label>
      </TC>
      {/* A 30 */}
      <TC x={X1} y={Y0} start={a(2)} active={a(4)} head="A  30">
        <Chip x={250} y={14} start={w(2, 'nine as eight')} color={AMB} soft size={52}>9 → 8?</Chip>
        <EqSplit x={24} y={100} parts={[[`${gc('3^{20}')} = ${gc('9^{10}')}`, w(2, 'is nine to the tenth')]]} size={56} />
        <EqSplit x={450} y={100} parts={[[`8^{10} = ${vc('2^{30}')}`, w(2, 'eight to the tenth')]]} size={56} />
        <EqSplit x={24} y={200} parts={[[T`9 > 8 \Rightarrow`, w(3, 'but nine')], [`${gc('3^{20}')} > ${vc('2^{30}')}`, w(3, 'bigger than two')]]} size={56} />
        <Strike x={22} y={50} w={140} start={w(3, 'falls short')} />
      </TC>
      {/* E 40 */}
      <TC x={X0} y={Y1} start={a(4)} active={a(5)} head="E  40">
        <Chip x={250} y={14} start={w(4, 'three as four')} color={AMB} soft size={52}>3 → 4?</Chip>
        <EqSplit x={24} y={100} parts={[[`4^{20} = ${vc('2^{40}')}`, w(4, 'four to the twentieth')]]} size={56} />
        <EqSplit x={24} y={190} parts={[[T`4 > 3 \Rightarrow`, w(4, 'four is bigger')], [w2('overshoots', 52, RED), w(4, 'overshoots')]]} size={56} />
        <Strike x={22} y={50} w={140} start={w(4, 'overshoots')} />
      </TC>
      {/* D 33 */}
      <TC x={X1} y={Y1} start={a(5)} active={INF} head="D  33">
        <EqSplit x={24} y={100} parts={[[`${vc('2^{33}')} > ${gc('3^{20}')}`, w(5, 'two to the thirty-third')], [w2('✓', 52, C.muted), w(5, 'does beat')]]} size={56} />
        <EqSplit x={24} y={180} parts={[[`${vc('2^{32}')} > ${gc('3^{20}')}`, w(5, 'already wins', -0)], [w2('✓', 52, OK), w(5, 'already wins')]]} size={56} />
        <Label x={24} y={250} center={false} size={50} color={AMB} start={w(5, 'smallest')}>not the smallest</Label>
      </TC>
    </>
  );
};

// ---------- variant ----------
const V_TEX = `${vc('2^{n}')} > ${gc('5^{9}')}`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 160, top: 290, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 70, fontWeight: 700, lineHeight: 1.5, textAlign: 'center', ...fadeUp(f, 6, 10) }}>
        What is the smallest whole number <Tex tex="n" size={80} /> for which <Tex tex={V_TEX} size={80} />?
      </div>
      <Chip x={960} y={640} center start={wf(scene, 1, 'near twins')} color={AMB} size={60}>Look for near twins!</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={50} start={-100} tex={V_TEX} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cx = [520, 820, 1120];
  const Y1 = 380, Y2 = 580;
  const c1 = [0, 1, 2].map((i) => wf(scene, 1, 'three copies', 1) + i * 12);
  const lt = [0, 1, 2].map((i) => wf(scene, 2, 'five side') + i * 10);
  const U = 6; // px per unit in the 128-bar
  return (
    <>
      {/* L1-L3 */}
      <Win from={0} to={L4}>
        <Chip x={420} y={150} center start={w(0, 'five cubed')} color={GRN} size={60}><Tex tex={T`5^{3} = 125`} size={64} color="#fff" /></Chip>
        <Chip x={1180} y={150} center start={w(0, 'two to the seventh')} color={VIO} size={60}><Tex tex={T`2^{7} = 128`} size={64} color="#fff" /></Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(0, 'near twins'), 12) }} width={1920} height={1080}>
          <path d="M 420 246 V 266 H 1180 V 246" stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Label x={800} y={274} start={w(0, 'near twins')} size={52} weight={900} color={AMB}>near twins again!</Label>
        {cx.map((x, i) => (
          <div key={i}>
            <Eq x={x} y={Y1} center start={c1[i]} tex={gc('125')} size={72} />
            <Eq x={x} y={Y2} center start={c1[i] + 4} tex={vc('128')} size={72} />
            {i < 2 && <Eq x={x + 150} y={Y1 + 2} center start={c1[i + 1] - 4} tex={T`\times`} size={64} />}
            {i < 2 && <Eq x={x + 150} y={Y2 + 2} center start={c1[i + 1]} tex={T`\times`} size={64} />}
            <Eq x={x} y={480} center start={lt[i] + 0} tex={T`<`} size={72} color={AMB} />
          </div>
        ))}
        <Eq x={1300} y={Y1} start={w(1, 'five to the ninth')} tex={`= ${gc('5^{9}')}`} size={72} />
        <Eq x={1300} y={Y2} start={w(1, 'twenty-first')} tex={`= ${vc('2^{21}')}`} size={72} />
        <Eq x={700} y={720} center start={w(2, 'so two')} tex={`${gc('5^{9}')} < ${vc('2^{21}')}`} size={80} />
      </Win>
      {/* L4-L5: half, and the gap */}
      <Win from={L4} to={L6}>
        <EqSplit x={400} y={160} parts={[[`${vc('2^{20}')} = \\dfrac{1}{2} \\times ${vc('2^{21}')}`, w(3, 'two to the twentieth')]]} size={68} />
        <Bar x={400} y={330} w={125 * U} h={56} color={GRN} start={w(3, 'one hundred')}>125</Bar>
        <Bar x={400} y={406} w={128 * U} h={56} color={VIO} start={w(3, 'one hundred', 0, 0, 1)}>128</Bar>
        <Bar x={400 + 125 * U} y={330} w={3 * U} h={56} color={RED} start={w(3, 'three short')} dur={8} />
        <Label x={400 + 125 * U + 9} y={262} size={60} weight={900} color={RED} start={w(3, 'three short')}>3</Label>
        {/* L5 */}
        <Bar x={400 + 120 * U} y={474} w={8 * U} h={16} color={AMB} start={w(4, 'eight is')} dur={10} />
        <RTag x={400 + 128 * U} y={500} start={w(4, 'eight is', 0, 6)} color={AMB} size={52}>8 = 1/16 of 128</RTag>
        <Eq x={400} y={570} start={w(4, 'three is less')} tex={T`3 < 8`} size={72} />
        {[0, 1, 2].map((i) => {
          const x = 60 + 300 * i;
          return (
            <div key={i}>
              <Bar x={x} y={680} w={288} h={44} color={VIO} outline start={w(4, 'three copies') + i * 6} dur={10} />
              <Bar x={x + 4} y={684} w={281.25 - 4} h={36} color={GRN} start={w(4, 'three copies') + i * 6 + 4} dur={10} />
              <SliverFly x1={x + 281.25} y1={684} w1={6.75} x2={1050 + 14 * i} y2={684} w2={14} h={36} show={w(4, 'lose') + i * 5} fly={w(4, 'less than', 0, 0, 1) + i * 5} />
            </div>
          );
        })}
        <Bar x={1050} y={680} w={600} h={44} color={VIO} outline start={w(4, 'three copies', 0, 40)} dur={10} />
        <div style={{ position: 'absolute', left: 1050 + 112 + 1 - 3, top: 660, width: 6, height: 84, background: AMB, opacity: ease(f, w(4, 'three sixteenths'), 8) }} />
        <Eq x={1670} y={630} start={w(4, 'three sixteenths')} tex={T`< \dfrac{3}{16}`} size={68} />
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <EqSplit x={120} y={330} parts={[[`${gc('5^{9}')} > \\dfrac{13}{16} \\times ${vc('2^{21}')}`, w(5, 'thirteen sixteenths')], [`> \\dfrac{1}{2} \\times ${vc('2^{21}')} =`, w(5, 'more than half')], [vc('2^{20}'), w(5, 'two to the twentieth')]]} size={68} />
        <Label x={1280} y={470} start={w(5, 'falls short')} size={60} weight={900} color={RED}>↑ falls short</Label>
      </Win>
      {/* L7-L8 */}
      <Eq x={560} y={400} start={L7} tex={T`\text{smallest } n = \,?`} size={90} end={w(7, 'twenty-one')} />
      <Eq x={560} y={380} start={w(7, 'twenty-one')} tex={'n = \\textcolor{#21c45d}{21}'} size={150} />
      <Confetti x={1100} y={480} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'the big idea')} end={L2} size={72} weight={900}>Compare giant powers</Label>
      <Chip x={960} y={400} center start={wf(scene, 0, 'find small')} end={L2} color={GRN} size={64}>find small near-twin powers</Chip>
      <Label x={960} y={250} start={wf(scene, 1, 'stretch')} end={L3 + 400} size={72} weight={900} color={VIO}>Stretch the twins up</Label>
      <Chip x={960} y={410} center start={wf(scene, 1, 'check how')} end={L3 + 400} color={VIO} soft size={64}>then check how much the gap grows</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Next time two powers face off, look for twins. Happy comparing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-three': Three,
  'sol1-two': Two,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 2^n > 3^20 with a doubling hop chain. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: VIO }}>Doublings?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <Tex tex={vc('2^{n}')} size={150} />
        <span style={{ fontSize: 120, fontWeight: 900, color: AMB }}>&gt;</span>
        <Tex tex={gc('3^{20}')} size={150} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {['1', '2', '4', '…'].map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {i > 0 && <span style={{ fontSize: 44, fontWeight: 900, color: VIO }}>→</span>}
            <div style={{ width: 96, height: 96, borderRadius: '50%', background: i < 3 ? VIO : VT, color: i < 3 ? '#fff' : VIO, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void RED;
void MET;
void NEU;
void rc;
