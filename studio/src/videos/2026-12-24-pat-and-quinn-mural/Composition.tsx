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

export const SLUG = '2026-12-24-pat-and-quinn-mural';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const PAT = C.violet;
const QUINN = C.amber;
const QUINNT = '#b86f00';
const INF = 1e9;
const soft = (c: string) => (c === PAT ? 'rgba(123, 97, 255, 0.16)' : c === QUINN ? 'rgba(245, 159, 10, 0.2)' : 'rgba(12, 194, 129, 0.16)');
const txt = (c: string) => (c === QUINN ? QUINNT : c);

// ---------- timing ----------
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- layout helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: React.ReactNode; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, center = true, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 56, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ background: C.card, border: `4px solid ${color}`, borderRadius: 22, padding: '8px 28px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
        {children}
      </div>
    </div>
  );
};

/** A card of wrapped text (several lines). */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = C.red, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: 800, lineHeight: 1.25, color, ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Avatar: React.FC<{ x: number; y: number; r: number; letter: string; color: string; start: number; end?: number }> = ({ x, y, r, letter, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.2, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {letter}
    </div>
  );
};

// ---------- the three time bars (always off-scale) ----------
const Seg: React.FC<{ x: number; y: number; w: number; h: number; color: string; soft?: boolean; start: number; scale?: number; fs?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, soft: isSoft, start, scale = 1, fs = 48, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p < 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: h, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 16, background: isSoft ? soft(color) : color, border: isSoft ? `5px solid ${color}` : 'none', transform: `scale(${scale})` }}>
      <div style={{ position: 'absolute', left: isSoft ? -5 : 0, top: isSoft ? -5 : 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: isSoft ? txt(color) : '#fff', opacity: ease(f, start + 8, 8), whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

type GapNote = { text: string; start: number; end?: number } | null;
const Bars: React.FC<{
  start?: number; end?: number; k?: number; x0?: number; ys: number[]; h?: number; tw?: number; gaps?: number[];
  names?: string[]; gapText?: string[]; rowStart?: number[]; q?: number; rightAt?: number[]; rightTex?: string[];
  pulseAt?: number[]; notes?: GapNote[]; fs?: number; scaleNote?: boolean;
}> = ({ start = -30, end = INF, k = 1, x0 = 280, ys, h = 90, tw = 520, gaps = [170, 330], names = ['Together', 'Pat', 'Quinn'], gapText = ['+3 h', '+12 h'], rowStart = [0, 6, 12], q = -30, rightAt, rightTex = ['t + 3', 't + 12'], pulseAt = [INF, INF], notes = [null, null], fs = 48, scaleNote = true }) => {
  const f = useCurrentFrame();
  const W0 = tw * k;
  const cols = [C.primary, PAT, QUINN];
  const out = 1 - ease(f, end - 7, 7);
  if (out <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      {ys.map((y, i) => {
        const sx = start + rowStart[i];
        const g = i > 0 ? gaps[i - 1] * k : 0;
        const pl = i > 0 ? 1 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt[i - 1]) / 26))) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x0 - 18 - 230, top: y, width: 230, height: h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 800, color: txt(cols[i]), opacity: ease(f, sx, 10) }}>{names[i]}</div>
            <Seg x={x0} y={y} w={W0} h={h} color={cols[i]} start={sx} fs={fs}>
              <span style={{ position: 'absolute', opacity: 1 - ease(f, q, 8) }}>{i === 0 ? '? h' : '?'}</span>
              <span style={{ position: 'absolute', opacity: ease(f, q + 4, 8), fontStyle: 'italic' }}>t</span>
            </Seg>
            {i > 0 && (
              <Seg x={x0 + W0} y={y} w={g} h={h} color={cols[i]} soft start={sx + 10} scale={pl} fs={fs}>
                {gapText[i - 1]}
              </Seg>
            )}
            {i > 0 && rightAt && <Eq x={x0 + W0 + g + 26} y={y + h / 2 - 34} start={rightAt[i - 1]} tex={rightTex[i - 1]} size={56} color={txt(cols[i])} />}
            {i > 0 && notes[i - 1] && (
              <Label x={x0 + W0 + g / 2} y={y + h + 4} start={notes[i - 1]!.start} end={notes[i - 1]!.end ?? INF} size={48} color={txt(cols[3 - i])}>
                {notes[i - 1]!.text}
              </Label>
            )}
          </div>
        );
      })}
      {scaleNote && (
        <div style={{ position: 'absolute', left: x0 + W0 + 36, top: ys[0] + h / 2 - 33, fontSize: 48, fontWeight: 700, fontStyle: 'italic', color: C.muted, opacity: ease(f, start + 30, 12), whiteSpace: 'nowrap' }}>not to scale</div>
      )}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- job bar (one whole job, drawn to scale: shares are fractions of a job) ----------
type JSeg = { frac: number; color: string; at: number };
const JobBar: React.FC<{ x: number; y: number; w: number; h?: number; segs: JSeg[]; start?: number; end?: number; half?: number; one?: number; oneLabel?: boolean; flash?: number; red?: boolean }> = ({ x, y, w, h = 80, segs, start = -30, end = INF, half = INF, one = INF, oneLabel = true, flash = INF, red = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (o <= 0.01) return null;
  let acc = 0;
  const full = f >= flash;
  const pulse = 1 + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 20)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `scale(${pulse})`, transformOrigin: 'left center' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${full ? C.green : red && segs.reduce((a, b) => a + b.frac, 0) > 1 ? C.red : C.ink}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: full ? '0 0 0 8px rgba(33,196,93,0.25)' : undefined }} />
      {segs.map((s, i) => {
        const x0 = acc * w;
        acc += s.frac;
        const p = ease(f, s.at, 20);
        if (p <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: x0, top: 0, width: s.frac * w * p, height: h, background: s.color, borderRadius: i === 0 ? '16px 0 0 16px' : acc > 1.001 ? '0 16px 16px 0' : 0 }} />;
      })}
      {f >= half && (
        <>
          <div style={{ position: 'absolute', left: w / 2 - 3, top: -34, height: h + 48, borderLeft: `6px dashed ${C.ink}`, opacity: ease(f, half, 10) }} />
          <div style={{ position: 'absolute', left: w / 2, top: -70, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, opacity: ease(f, half, 10) }}>half</div>
        </>
      )}
      {f >= one && (
        <>
          <div style={{ position: 'absolute', left: w - 3, top: -34, height: h + 48, borderLeft: `6px dashed ${C.ink}`, opacity: ease(f, one, 10) }} />
          {oneLabel && <div style={{ position: 'absolute', left: w, top: -104, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, opacity: ease(f, one, 10), whiteSpace: 'nowrap' }}>1 job</div>}
        </>
      )}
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A window that fades its children in at `a` and out at `b`. */
function Win({ a, b = INF, children }: { a: number; b?: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
}

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; value: string; start: number; end?: number }> = ({ x, y, w, h, letter, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 18, display: 'flex', alignItems: 'center', gap: 20, fontWeight: 900, fontSize: 76, color: C.red }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '0 22px', fontSize: 60 }}>{letter}</span>
        {value}
        <span style={{ marginLeft: 10, fontSize: 70 }}>✗</span>
      </div>
    </div>
  );
};
/** One "hours alone" row: the worker's initial and the sum. */
const HoursRow: React.FC<{ x?: number; y: number; letter: string; color: string; parts: Part[]; start: number; end?: number }> = ({ x = PX, y, letter, color, parts, start, end = INF }) => (
  <>
    <Avatar x={x + 40} y={y + 40} r={40} letter={letter} color={color} start={start} end={end} />
    <EqSplit x={x + 100} y={y} parts={parts} end={end} size={56} color={txt(color)} />
  </>
);

/** Answer badge that pops on the spoken word; the chime waits for the end of the line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; chimeAt: number }> = ({ x, y, value, start, chimeAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; pulseAt?: number }> = ({ x, y, pulseAt = INF }) => {
  const f = useCurrentFrame();
  const p = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - pulseAt) / 24)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: `scale(${p})` }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '6px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

// ---------- the mural (1000×450): painted up to `p`, pencil outline after it ----------
const MuralArt: React.FC<{ on: boolean }> = ({ on }) => {
  const s = (c: string) => ({ fill: on ? c : '#fff', stroke: on ? 'none' : '#c3c8d4', strokeWidth: 5 });
  return (
    <>
      <rect width={1000} height={450} fill={on ? '#bfe6ff' : '#fff'} />
      <circle cx={170} cy={110} r={62} {...s('#ffd34d')} />
      <circle cx={800} cy={120} r={40} {...s('#ffffff')} />
      <circle cx={850} cy={105} r={52} {...s('#ffffff')} />
      <circle cx={905} cy={122} r={38} {...s('#ffffff')} />
      {['#ef6b6b', '#ffb84d', '#ffe27a', '#6fd3a0', '#7fb2ff'].map((c, i) => <circle key={i} cx={500} cy={370} r={260 - i * 32} {...s(c)} />)}
      <circle cx={500} cy={370} r={100} {...s('#bfe6ff')} />
      <path d="M-10 460 V330 Q230 190 520 360 T1010 320 V460 Z" {...s('#5cc98a')} />
      <path d="M-10 460 V400 Q300 320 600 410 T1010 390 V460 Z" {...s('#2fa866')} />
      {[90, 260, 420, 640, 790, 920].map((x, i) => (
        <g key={x}>
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + 17 * Math.cos((a * Math.PI) / 180)} cy={408 + 17 * Math.sin((a * Math.PI) / 180)} r={12} {...s(['#ff8fb3', '#ffffff', '#ffd34d'][i % 3])} strokeWidth={3} />)}
          <circle cx={x} cy={408} r={10} {...s('#f59f0a')} strokeWidth={3} />
        </g>
      ))}
    </>
  );
};
const Mural: React.FC<{ p: number }> = ({ p }) => (
  <>
    <rect x={-14} y={-14} width={1028} height={478} rx={16} fill="#b9866a" />
    <svg x={0} y={0} width={1000} height={450}><MuralArt on={false} /></svg>
    {p > 0 && <svg x={0} y={0} width={1000 * p} height={450}><MuralArt on /></svg>}
    <line x1={1000 * p} y1={0} x2={1000 * p} y2={450} stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" />
  </>
);

const Treehouse: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 400 400" width={w} height={w} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <path d="M175 400 L185 200 H225 L235 400 Z" fill="#9a6a4b" />
      {[[110, 130, 85], [205, 90, 90], [300, 135, 80]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill="#5cc98a" />)}
      <rect x={90} y={250} width={230} height={16} rx={6} fill="#7a4f35" />
      <rect x={120} y={160} width={170} height={90} fill="#e0a872" stroke="#7a4f35" strokeWidth={5} />
      <path d="M100 164 L205 90 L310 164 Z" fill="#ef6b6b" stroke="#7a4f35" strokeWidth={5} strokeLinejoin="round" />
      <rect x={140} y={184} width={40} height={36} fill="#bfe6ff" stroke="#7a4f35" strokeWidth={4} />
      <rect x={220} y={184} width={42} height={66} fill="#7a4f35" />
      <path d="M285 266 V400 M325 266 V400 M285 300 H325 M285 335 H325 M285 370 H325" stroke="#7a4f35" strokeWidth={7} />
    </svg>
  );
};

// ---------- question text ----------
const CHOICES = ['4', '6', '8', '9', '15'];
const VB = { gaps: [160, 280], gapText: ['+8 h', '+18 h'], names: ['Together', 'Ivy', 'Omar'] };
const SB = { k: 0.8, ys: [170, 310, 490] }; // solution scenes, left half
const PX = 1030; // right panel left edge

const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
const Prompt: React.FC<{ marks?: number[] }> = ({ marks = [] }) => (
  <>
    <M on={marks[0]}>Pat and Quinn paint a mural together.</M> Working alone, Pat would need <M on={marks[1]}>3 more hours</M> than the two of them need together. Working alone, Quinn would need <M on={marks[2]}>12 more hours</M> than the two of them need together.<br /><M on={marks[3]}>How many hours do they need together?</M>
  </>
);
const VarPrompt: React.FC<{ marks?: number[] }> = ({ marks = [] }) => (
  <>
    <M on={marks[0]}>Ivy and Omar build a treehouse.</M> Alone, Ivy would take <M on={marks[1]}>8 hours longer</M> than together. Alone, Omar would take <M on={marks[2]}>18 hours longer</M> than together. <M on={marks[3]}>How many hours do they take together?</M>
  </>
);
const TextCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 60, top: 124, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.25 }}>{children}</div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg viewBox="-20 -20 1040 490" width={1040} height={490} style={{ position: 'absolute', left: 440, top: 140 }}>
        <Mural p={0.5 * ease(f, wf(scene, 0, 'paint'), 50)} />
      </svg>
      <Chip x={620} y={690} start={0} color={PAT} size={60} center>Pat</Chip>
      <Chip x={900} y={690} start={wf(scene, 0, 'quinn')} color={QUINNT} size={60} center>Quinn</Chip>
      <Chip x={1240} y={690} start={wf(scene, 0, 'how long')} color={C.primary} size={60} center>? hours</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <TextCard><Prompt marks={[wf(scene, 0, 'pat and quinn'), wf(scene, 1, 'three more'), wf(scene, 2, 'twelve more'), wf(scene, 3, 'how many')]} /></TextCard>
        <ChoiceRow x={490} y={420} pulseAt={wf(scene, 4, 'the choices')} />
      </div>
      <svg viewBox="-20 -20 1040 490" width={636} height={300} style={{ position: 'absolute', left: 642, top: 535, opacity: ease(f, 6, 10) }}>
        <Mural p={0.5} />
      </svg>
      <Chip x={420} y={640} start={wf(scene, 1, 'pat would')} color={PAT} center>Pat: +3 h</Chip>
      <Chip x={1510} y={640} start={wf(scene, 2, 'quinn would')} color={QUINNT} center>Quinn: +12 h</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <TextCard><Prompt /></TextCard>
    <ChoiceRow x={490} y={420} />
    <Bars
      ys={[518, 618, 718]} h={88} k={0.95}
      q={wf(scene, 1, 't hours')}
      rightAt={[wf(scene, 1, 't plus three'), wf(scene, 1, 't plus twelve')]}
      pulseAt={[wf(scene, 0, 'three hours for'), wf(scene, 0, 'twelve for')]}
    />
    <Chip x={1560} y={612} start={wf(scene, 0, 'the gaps')} end={at(scene, 1)} color={C.red} center>only the gaps</Chip>
    <Chip x={1560} y={612} start={wf(scene, 1, 't hours')} color={C.primary} center>together = t</Chip>
  </>
);

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 124, width: 1240, fontSize: 48, fontWeight: 700, lineHeight: 1.2, ...fadeUp(f, 0) }}>{variant ? <VarPrompt /> : <Prompt />}</div>
      {!variant && <ChoiceRow x={60} y={436} />}
      {variant ? <Bars {...VB} ys={[450, 580, 710]} k={0.95} q={INF} /> : <Bars ys={[536, 632, 728]} h={82} k={0.95} />}
      <Countdown scene={scene} seconds={5} x={1590} y={500} tick={TICK} />
    </>
  );
};

// ----- Solution 1: test the choices -----
const Sol1: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const t = (i: number) => at(scene, i);
  const jobAt = w(0, 'each friend');
  return (
    <>
      <Bars {...SB} />
      <Label x={PX} y={132} start={jobAt} center={false} color={C.muted}>the whole job</Label>
      <JobBar x={PX} y={216} w={780} h={70} start={jobAt} segs={[{ frac: 4 / 7, color: PAT, at: w(4, 'four over seven') }, { frac: 1 / 4, color: QUINN, at: w(4, 'four over sixteen') }]} />
      <EqSplit
        x={930} y={330} size={56} end={t(2)}
        parts={[[T`\text{Pat's share} =`, w(1, "pat's share")], [T`\dfrac{\text{together time}}{\text{Pat's alone time}}`, w(1, 'the together time')]]}
      />
      <Label x={PX} y={510} start={w(1, 'same for')} end={t(2) + 30} color={QUINNT} center={false}>same for Quinn</Label>
      <Eq x={PX} y={330} start={w(2, 'the two shares')} end={t(3)} tex={T`\text{Pat's share} + \text{Quinn's share}`} />
      <Eq x={PX} y={430} start={w(2, 'exactly one')} end={t(3)} tex={T`= 1 \text{ whole job}`} size={64} color={C.green} />
      <Chip x={1510} y={112} size={48} start={w(3, 'try four')}>Try t = 4 h</Chip>
      <HoursRow y={340} letter="P" color={PAT} start={w(3, 'pat alone')} parts={[[T`4 + 3`, w(3, 'four plus three')], [T`= 7 \text{ h}`, w(3, 'seven hours')]]} />
      <HoursRow y={510} letter="Q" color={QUINN} start={w(3, 'quinn takes')} parts={[[T`4 + 12`, w(3, 'four plus twelve')], [T`= 16 \text{ h}`, w(3, 'sixteen')]]} />
      <EqSplit x={1550} y={312} size={56} color={PAT} parts={[[T`\dfrac{4}{7}`, w(4, 'four over seven')]]} />
      <EqSplit x={1550} y={482} size={56} color={QUINNT} parts={[[T`\dfrac{4}{16}`, w(4, 'four over sixteen')], [T`= \dfrac{1}{4}`, w(4, 'one fourth')]]} />
      <EqSplit
        x={PX} y={660} size={56}
        parts={[[T`\dfrac{16}{28}`, w(5, 'sixteen')], [T`+\; \dfrac{7}{28}`, w(5, 'plus seven')], [T`= \dfrac{23}{28}`, w(5, 'twenty three')], [T`< 1`, w(5, 'less than')]]}
      />
      <Chip x={500} y={690} start={w(5, 'four is too')} color={C.red} size={60} center>✗ 4 h: too short</Chip>
    </>
  );
};

const Sol1Six: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const e = at(scene, 4);
  return (
    <>
      <Bars {...SB} />
      <Label x={PX} y={132} start={-30} end={e} color={C.muted} center={false}>the whole job</Label>
      <JobBar x={PX} y={216} w={780} h={70} end={e} flash={w(2, 'one whole')} segs={[{ frac: 2 / 3, color: PAT, at: w(1, 'two thirds') }, { frac: 1 / 3, color: QUINN, at: w(1, 'one third') }]} />
      <Chip x={1510} y={112} size={48} start={w(0, 'six')} end={e}>Try t = 6 h</Chip>
      <HoursRow y={340} letter="P" color={PAT} start={w(0, 'pat alone')} end={e} parts={[[T`6 + 3`, w(0, 'six plus three')], [T`= 9 \text{ h}`, w(0, 'nine hours')]]} />
      <HoursRow y={510} letter="Q" color={QUINN} start={w(0, 'quinn takes')} end={e} parts={[[T`6 + 12`, w(0, 'six plus twelve')], [T`= 18 \text{ h}`, w(0, 'eighteen')]]} />
      <EqSplit x={1550} y={312} size={56} color={PAT} end={e} parts={[[T`\dfrac{6}{9}`, w(1, 'six over nine')], [T`= \dfrac{2}{3}`, w(1, 'two thirds')]]} />
      <EqSplit x={1550} y={482} size={56} color={QUINNT} end={e} parts={[[T`\dfrac{6}{18}`, w(1, 'six over eighteen')], [T`= \dfrac{1}{3}`, w(1, 'one third')]]} />
      <EqSplit x={PX} y={660} size={56} end={e} parts={[[T`\dfrac{2}{3}`, w(2, 'two thirds')], [T`+\; \dfrac{1}{3}`, w(2, 'plus one third')], [T`= 1`, w(2, 'one whole')]]} />
      <Tick x={1420} y={704} start={w(2, 'one whole')} end={e} />
      <Confetti x={340} y={716} start={w(3, 'six hours')} seed={11} />
      <Badge x={340} y={716} value="B" start={w(3, 'choice b')} chimeAt={lineEnd(scene, 3)} />
      <Label x={490} y={664} start={w(3, 'six hours')} size={76} weight={900} color={C.green} center={false}>6 hours</Label>
      {/* L5: only t = 6 works */}
      <Label x={PX} y={150} start={e} color={C.muted} center={false}>shorter t</Label>
      <JobBar x={PX} y={250} w={580} start={e} segs={[{ frac: 4 / 7, color: PAT, at: e }, { frac: 1 / 4, color: QUINN, at: e }]} one={e} />
      <Label x={PX} y={400} start={w(4, 'longer')} color={C.muted} center={false}>longer t</Label>
      <JobBar x={PX} y={500} w={580} start={w(4, 'longer')} segs={[{ frac: 12 / 15, color: PAT, at: w(4, 'both shares') }, { frac: 12 / 24, color: QUINN, at: w(4, 'both shares') }]} one={w(4, 'longer')} red />
      <Eq x={PX} y={680} start={w(4, 'six is the')} tex={T`\text{only } t = 6`} size={76} color={C.green} />
    </>
  );
};

// ----- Solution 2: swap the work -----
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const t = (i: number) => at(scene, i);
  const card = (title: string, y: number, color: string, start: number, a: [React.ReactNode, number], b: [React.ReactNode, number]) => (
    <Win a={start} b={t(6)}>
      <div style={{ position: 'absolute', left: PX, top: y, width: 780, height: 146, boxSizing: 'border-box', background: C.card, border: `4px solid ${color}`, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
      <Label x={PX + 28} y={y + 8} start={start} center={false} color={txt(color)}>{title}</Label>
      <Label x={PX + 28} y={y + 72} start={a[1]} center={false}>{a[0]}</Label>
      <Label x={PX + 400} y={y + 72} start={b[1]} center={false}>{b[0]}</Label>
    </Win>
  );
  const it = <span style={{ fontStyle: 'italic' }}>t</span>;
  return (
    <>
      <Bars
        {...SB}
        q={w(0, 'call the')}
        pulseAt={[w(1, 'three extra'), w(3, 'twelve hours')]}
        notes={[{ text: "Quinn's share", start: w(1, "quinn's share") }, { text: "Pat's share", start: w(3, "pat's share") }]}
      />
      {card("Quinn's share", 130, QUINN, w(2, "quinn's share"), ['Pat: 3 h', w(2, 'three hours')], [<>Quinn: {it} h</>, w(2, 't hours')])}
      {card("Pat's share", 296, PAT, w(3, "pat's share"), ['Quinn: 12 h', w(3, 'twelve hours')], [<>Pat: {it} h</>, w(3, 't hours')])}
      <Eq x={PX} y={470} start={w(4, 'so pat is')} end={t(6)} tex={T`\text{Pat is } \dfrac{t}{3} \text{ times as fast}`} />
      <Eq x={PX} y={640} start={w(5, 'so pat is')} end={t(6)} tex={T`\text{Pat is } \dfrac{12}{t} \text{ times as fast}`} />
      <Eq x={PX} y={140} start={w(6, 't over three')} end={t(8)} tex={T`\dfrac{t}{3} = \dfrac{12}{t}`} size={60} />
      <Label x={PX} y={310} start={w(6, 'multiply')} end={t(8)} color={PAT} center={false}>both sides × 3, × t</Label>
      <EqSplit x={PX} y={400} size={64} end={t(8)} parts={[[T`t \times t`, w(6, 't times t')], [T`= 3 \times 12`, w(6, 'equals three times')]]} />
      <EqSplit x={PX} y={510} size={64} end={t(8)} parts={[[T`t \times t`, w(7, 't times t')], [T`= 36`, w(7, 'thirty six')]]} />
      <Eq x={PX} y={650} start={w(7, 't is six')} end={t(9)} tex={T`t = 6`} size={80} color={C.green} />
      <EqSplit x={PX} y={140} size={60} end={t(9)} parts={[[T`\dfrac{6}{3}`, w(8, 'six over three')], [T`= 2`, w(8, 'is two')]]} />
      <Tick x={PX + 260} y={180} start={w(8, 'is two')} end={t(9)} />
      <EqSplit x={PX} y={334} size={60} end={t(9)} parts={[[T`\dfrac{12}{6}`, w(8, 'twelve over six')], [T`= 2`, wf(scene, 8, 'is two', 0, 0, 1)]]} />
      <Tick x={PX + 260} y={374} start={wf(scene, 8, 'is two', 0, 0, 1)} end={t(9)} />
      <Chip x={PX} y={510} start={w(8, 'pat is twice')} end={t(9)} color={PAT}>Pat is twice as fast</Chip>
      <Chip x={PX} y={200} start={w(9, 'when would')} color={C.primary}>When? To skip guessing</Chip>
      <Eq x={PX} y={350} start={w(9, 'the together time')} tex={T`\text{together} \times \text{together}`} size={64} />
      <Eq x={PX} y={460} start={w(9, 'three times twelve')} tex={T`= 3 \times 12`} size={64} />
    </>
  );
};

// ----- Common traps -----
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const t = (i: number) => at(scene, i);
  const toE = t(3) + 8; // the last result of trap D stays 2 s
  const card = { x: 330, y: 190, w: 1260, h: 530 };
  return (
    <>
      <TrapCard {...card} letter="A" value="4" start={t(0)} end={t(1)} />
      <EqSplit x={400} y={350} size={68} end={t(1)} parts={[[T`12 \div 3 = 4`, w(0, 'twelve divided')], [<span style={{ color: C.red, fontSize: 60 }}>← not this</span>, w(0, 'but swapping')]]} />
      <EqSplit x={400} y={520} size={68} end={t(1)} color={C.primary} parts={[[T`\text{Swap the work: }`, w(0, 'swapping the work')], [T`t \times t = 3 \times 12`, w(0, 'three times twelve')]]} />

      <TrapCard {...card} letter="C" value="8" start={t(1)} end={t(2)} />
      <EqSplit x={400} y={350} size={68} end={t(2)} parts={[[T`8 \times 8`, w(1, 'eight times eight')], [T`= 64`, w(1, 'sixty four')]]} />
      <EqSplit x={400} y={520} size={68} end={t(2)} color={C.primary} parts={[[T`\text{It must be } 3 \times 12 = 36`, w(1, 'three times twelve')]]} />

      <TrapCard {...card} letter="D" value="9" start={t(2)} end={toE} />
      <EqSplit x={400} y={350} size={68} end={toE} color={PAT} parts={[[T`\text{Pat alone: }`, w(2, "pat's time alone")], [T`6 + 3 = 9`, w(2, 'six plus three')]]} />
      <Eq x={400} y={520} start={w(2, 'from twelve')} end={toE} tex={T`12 - 3 = 9`} size={68} />

      <TrapCard x={60} y={124} w={1800} h={712} letter="E" value="15" start={toE} />
      <EqSplit x={640} y={160} size={64} parts={[[T`3 + 12 = 15`, w(3, 'three plus twelve')]]} />
      <HoursRow x={110} y={300} letter="P" color={PAT} start={w(3, 'then pat')} parts={[[T`15 + 3 = 18 \text{ h}`, w(3, 'eighteen hours')]]} />
      <HoursRow x={110} y={470} letter="Q" color={QUINN} start={w(3, 'and quinn')} parts={[[T`15 + 12 = 27 \text{ h}`, w(3, 'twenty seven')]]} />
      <EqSplit x={690} y={272} size={56} color={PAT} parts={[[T`\dfrac{15}{18}`, w(4, 'fifteen over eighteen')], [T`> \dfrac{1}{2}`, w(4, 'both are')]]} />
      <EqSplit x={690} y={442} size={56} color={QUINNT} parts={[[T`\dfrac{15}{27}`, w(4, 'fifteen over twenty seven')], [T`> \dfrac{1}{2}`, w(4, 'both are')]]} />
      <JobBar x={110} y={690} w={880} start={w(4, 'pat does')} segs={[{ frac: 15 / 18, color: PAT, at: w(4, 'pat does') }, { frac: 15 / 27, color: QUINN, at: w(4, 'and quinn') }]} one={w(5, 'more than')} red />
      <Label x={1390} y={700} start={w(5, 'too long')} size={60} color={C.red} center={false}>too long</Label>
      <Note x={1130} y={320} w={680} start={w(5, 'three and twelve')} color={C.ink} size={60}>3 and 12 are <span style={{ color: C.primary }}>gaps</span>,<br />not times</Note>
    </>
  );
};

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <TextCard><VarPrompt marks={[w(0, 'ivy and omar'), w(0, 'eight hours'), w(1, 'eighteen hours'), w(1, 'how many')]} /></TextCard>
      </div>
      <Bars {...VB} ys={[430, 565, 700]} start={0} q={INF} rowStart={[0, w(0, 'ivy would'), w(1, 'omar would')]} />
      <Treehouse x={1370} y={420} w={410} start={w(0, 'treehouse')} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const got = w(2, 'twelve hours');
  return (
    <>
      <Bars {...VB} {...SB} q={w(0, 'the together')} />
      <EqSplit x={PX} y={112} size={60} parts={[[T`t \times t`, w(0, 'the together')], [T`= 8 \times 18`, w(0, 'eight times')], [T`= 144`, w(0, 'one hundred')]]} />
      <Eq x={PX} y={196} start={w(1, 'which number')} end={got} tex={T`{?} \times {?} = 144`} size={60} />
      <Eq x={PX} y={196} start={got} tex={T`12 \times 12 = 144`} size={60} color={C.green} />
      <Confetti x={340} y={716} start={got} seed={5} />
      <Badge x={340} y={716} value="12" start={got} chimeAt={lineEnd(scene, 2)} />
      <Label x={490} y={664} start={got} size={76} weight={900} color={C.green} center={false}>hours</Label>
      <HoursRow y={318} letter="I" color={PAT} start={w(3, 'ivy alone')} parts={[[T`12 + 8`, w(3, 'twelve plus eight')], [T`= 20 \text{ h}`, w(3, 'twenty hours')]]} />
      <HoursRow y={470} letter="O" color={QUINN} start={w(3, 'omar takes')} parts={[[T`12 + 18`, w(3, 'twelve plus eighteen')], [T`= 30 \text{ h}`, w(3, 'thirty')]]} />
      <EqSplit x={1590} y={290} size={56} color={PAT} parts={[[T`\dfrac{12}{20}`, w(4, 'twelve over twenty')], [T`= \dfrac{3}{5}`, w(4, 'three fifths')]]} />
      <EqSplit x={1590} y={442} size={56} color={QUINNT} parts={[[T`\dfrac{12}{30}`, w(4, 'twelve over thirty')], [T`= \dfrac{2}{5}`, w(4, 'two fifths')]]} />
      <EqSplit x={PX} y={596} size={56} parts={[[T`\dfrac{3}{5} + \dfrac{2}{5} = 1`, w(4, 'one whole')]]} />
      <Tick x={1420} y={641} start={w(4, 'one whole')} />
      <JobBar x={PX} y={758} w={780} h={70} start={w(4, 'ivy does')} segs={[{ frac: 3 / 5, color: PAT, at: w(4, 'three fifths') }, { frac: 2 / 5, color: QUINN, at: w(4, 'two fifths') }]} flash={w(4, 'one whole')} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const [a, b] = [at(scene, 1), at(scene, 2)];
  const card: React.CSSProperties = { position: 'absolute', left: 160, top: 190, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '30px 44px', fontSize: 60, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
  return (
    <>
      <Win a={-30} b={a}><div style={card}>In the together time, the two shares add up to <span style={{ color: C.green, whiteSpace: 'nowrap' }}>1 whole job</span>.</div></Win>
      <JobBar x={460} y={540} w={1000} h={100} start={0} end={a} segs={[{ frac: 2 / 3, color: PAT, at: w(0, 'the two') }, { frac: 1 / 3, color: QUINN, at: w(0, "workers' shares") }]} flash={w(0, 'one whole')} />
      <Label x={793} y={660} start={w(0, 'the two')} end={a} size={52} color={PAT}>Pat's share</Label>
      <Label x={1293} y={660} start={w(0, "workers' shares")} end={a} size={52} color={QUINNT}>Quinn's share</Label>
      <Win a={a} b={b}>
        <div style={{ ...card, top: 260 }}>
          <Tex tex={T`\text{together} \times \text{together}`} size={68} />
          <div style={{ height: 24 }} />
          <Tex tex={T`= \text{one's extra hours} \times \text{the other's}`} size={68} color={C.primary} />
        </div>
      </Win>
      <SignOff start={b} text="Grab a brush!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  'sol1-six': Sol1Six,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the half-painted mural and the gaps, no answer.
const thumbChip = (c: string): React.CSSProperties => ({ background: C.card, border: `5px solid ${c}`, color: c, borderRadius: 22, padding: '4px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' });
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Faster', 'as a', <span key="t" style={{ color: C.red }}>Team?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <svg viewBox="-20 -20 1040 490" width={650} height={306}><Mural p={0.5} /></svg>
      <div style={{ display: 'flex', gap: 20 }}><div style={thumbChip(PAT)}>Pat: +3 h</div><div style={thumbChip(QUINNT)}>Quinn: +12 h</div></div>
      <div style={thumbChip(C.primary)}>Together: ? h</div>
    </div>
  </ThumbFrame>
);
