import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-marble-gift-ratio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const ELLA = C.primary;
const FINN = C.violet;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word frames from the WAV pauses, words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const oc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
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

// ---------- jars (schematic: many small marbles, never a countable number) ----------
const JW = 230, JH = 320;
const GLASS = `M${-JW / 2},${-JH} L${-JW / 2},-36 Q${-JW / 2},0 ${-JW / 2 + 36},0 L${JW / 2 - 36},0 Q${JW / 2},0 ${JW / 2},-36 L${JW / 2},${-JH}`;
const SHADES: Record<string, string[]> = {
  [ELLA]: ['#0cc281', '#34d99d', '#079a66', '#5fe0b4'],
  [FINN]: ['#7b61ff', '#9e8bff', '#5b3fe0', '#b9acff'],
};
const rndPool = mulberry32(7);
const POOL = range(14).flatMap((r) => range(9).map((c) => ({ x: -92 + c * 23 + (r % 2) * 11 + (rndPool() - 0.5) * 5, y: -16 - r * 21 + (rndPool() - 0.5) * 4, s: Math.floor(rndPool() * 4) })));

const Jar: React.FC<{ cx: number; bottom: number; scale: number; fill: number; color: string; sq?: boolean; crown?: number }> = ({ cx, bottom, scale, fill, color, sq = false, crown = 0 }) => {
  const ys = -fill * JH;
  return (
    <g transform={`translate(${cx} ${bottom}) scale(${scale})`}>
      <defs><clipPath id="jc"><path d={`${GLASS} Z`} /></clipPath></defs>
      <path d={GLASS} fill="rgba(255,255,255,0.65)" />
      <g clipPath="url(#jc)">
        {POOL.map((m, i) => {
          const o = Math.max(0, Math.min(1, (m.y - ys) / 14));
          if (o <= 0) return null;
          const col = SHADES[color][m.s];
          return sq ? (
            <rect key={i} x={m.x - 10} y={m.y - 10} width={20} height={20} rx={4} fill={col} opacity={o} transform={`rotate(${m.s * 17} ${m.x} ${m.y})`} />
          ) : (
            <g key={i} opacity={o}>
              <circle cx={m.x} cy={m.y} r={11} fill={col} />
              <circle cx={m.x - 4} cy={m.y - 4} r={3.5} fill="#fff" opacity={0.45} />
            </g>
          );
        })}
      </g>
      <path d={GLASS} fill="none" stroke="#b4bdd2" strokeWidth={8} strokeLinejoin="round" />
      <line x1={-JW / 2 - 12} y1={-JH} x2={JW / 2 + 12} y2={-JH} stroke="#b4bdd2" strokeWidth={8} strokeLinecap="round" />
      {crown > 0 && (
        <g transform={`translate(0 ${-JH - 30}) scale(${crown})`}>
          <path d="M-52,0 L-52,-42 L-26,-20 L0,-56 L26,-20 L52,-42 L52,0 Z" fill="#f5b800" stroke="#c98f00" strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
/** Amber handful arcing from one jar to another, one marble after the other. */
const Handful: React.FC<{ start: number; x0: number; x1: number; y: number; lift: number; r?: number }> = ({ start, x0, x1, y, lift, r = 12 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(7).map((i) => {
        const t = (f - start - i * 3) / 34;
        if (t <= 0 || t >= 1) return null;
        const p = ease(f, start + i * 3, 34);
        return <circle key={i} cx={x0 + (x1 - x0) * p + (i - 3) * 5} cy={y - lift * Math.sin(Math.PI * p) + (i % 3) * 6} r={r} fill={AMB} stroke="#d98700" strokeWidth={2} />;
      })}
    </>
  );
};
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; start?: number; end?: number }> = ({ x, y, text, size = 60, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: C.ink, opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }}>{text}</div>;
};

// ---------- question card and the choice row ----------
const Mk: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = ELLA, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  const soft = color === AMB ? 'rgba(245,159,10,0.28)' : 'rgba(12,194,129,0.22)';
  return (
    <span style={{ backgroundImage: `linear-gradient(${soft}, ${soft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Ella and Finn had marbles in the <Mk on={m1}>ratio 7 : 4</Mk>. Ella gave Finn <Mk on={m2} color={AMB}>fewer than 40</Mk> marbles, and then the ratio of Ella&apos;s marbles to Finn&apos;s was <Mk on={m3}>5 : 6</Mk>. What is the <Mk on={m4}>largest possible total</Mk> number of marbles?
    </div>
  );
};
const CHOICES = ['176', '187', '198', '209', '220'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const chipX = (x: number, i: number, w: number, gap: number) => x + i * (w + gap) + w / 2;
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; gap?: number; pulses?: number[]; greenAt?: number; strikeAt?: number; greyAt?: number; redAt?: number; tags?: number; tagText?: string; start?: number; end?: number }> = ({
  x, y, size, w = 240, gap = 24, pulses = [], greenAt = INF, strikeAt = INF, greyAt = INF, redAt = INF, tags = INF, tagText = '÷ 11 ✓', start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const hh = Math.round(size * 1.45);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const grey = i < 3 && f >= greyAt;
        const red = i === 4 && f >= redAt;
        const gp = green ? pop(f, greenAt) : 1;
        const bg = green ? OK : grey ? '#e8eaf1' : C.card;
        const bc = green ? OK : red ? RED : p > 0.05 ? FINN : 'transparent';
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: hh, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap', background: bg, color: green ? '#fff' : grey ? MET : C.ink, border: `4px solid ${bc}`, borderRadius: 18, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              <span style={{ opacity: 0.55 }}>{LET[i]}</span>
              <span>{c}{green ? ' ✓' : grey ? ' ✓' : ''}</span>
            </div>
            {i === 4 && f >= strikeAt && <div style={{ position: 'absolute', left: x + i * (w + gap) - 6, top: y + hh / 2 - 5, width: (w + 12) * ease(f, strikeAt, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
            {f >= tags && (
              <div style={{ position: 'absolute', left: x + i * (w + gap), top: y + hh + 8, width: w, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, opacity: ease(f, tags + i * 3, 8) }}>{tagText}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const Pointer: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x - 24, top: y }} width={48} height={40}><polygon points="2,2 46,2 24,38" fill={FINN} /></svg>
);

// ---------- bar model ----------
const CW = 110, CHT = 90;
const Cell: React.FC<{ x: number; y: number; color: string; start: number; text?: React.ReactNode; textAt?: number; end?: number }> = ({ x, y, color, start, text, textAt = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW - 8, height: CHT, borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      <span style={{ opacity: ease(f, textAt, 10) }}>{text}</span>
    </div>
  );
};
const CellRow: React.FC<{ x?: number; y: number; n: number; color: string; starts: number[]; text?: React.ReactNode; textAt?: number; end?: number }> = ({ x = 360, y, n, color, starts, text, textAt, end }) => (
  <>{range(n).map((i) => <Cell key={i} x={x + i * CW} y={y} color={color} start={starts[i]} text={text} textAt={textAt} end={end} />)}</>
);
/** The moved parts: cells i0.. of the top row turn amber and slide down onto the end of the bottom row. */
const GiftCells: React.FC<{ x?: number; yFrom: number; yTo: number; i0: number; n: number; toIdx: number; color: string; start: number; amberAt: number; slideAt: number; text?: React.ReactNode; textAt?: number; end?: number }> = ({
  x = 360, yFrom, yTo, i0, n, toIdx, color, start, amberAt, slideAt, text, textAt, end,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, slideAt, 28);
  return (
    <>
      {range(n).map((j) => (
        <Cell key={j} x={x + (i0 + j) * CW + (toIdx - i0) * CW * p} y={yFrom + (yTo - yFrom) * p} color={f >= amberAt ? AMB : color} start={start} text={text} textAt={textAt} end={end} />
      ))}
    </>
  );
};
const Name: React.FC<{ y: number; start: number; color: string; end?: number; children: string }> = ({ y, start, color, end, children }) => (
  <Label x={60} y={y + 12} center={false} start={start} end={end} size={52} weight={900} color={color}>{children}</Label>
);
const Lock: React.FC = () => (
  <svg width={44} height={52} viewBox="0 0 44 52"><path d="M10,24 V16 a12,12 0 0 1 24,0 V24" fill="none" stroke={ELLA} strokeWidth={6} /><rect x={4} y={24} width={36} height={26} rx={6} fill={ELLA} /></svg>
);

// ---------- intro ----------
const JARS_E = 600, JARS_F = 1320, JARS_B = 770;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = wf(scene, 0, 'hands finn');
  const p = ease(f, h + 14, 50);
  const ahead = wf(scene, 0, 'ahead');
  const q = wf(scene, 0, 'how many');
  return (
    <>
      <Svg>
        <Jar cx={JARS_E} bottom={JARS_B} scale={1} fill={0.7 - 0.2 * p} color={ELLA} />
        <Jar cx={JARS_F} bottom={JARS_B} scale={1} fill={0.4 + 0.2 * p} color={FINN} crown={pop(f, ahead)} />
        <Handful start={h + 10} x0={JARS_E} x1={JARS_F} y={420} lift={190} />
      </Svg>
      <Label x={JARS_E} y={785} size={52} color={ELLA} weight={900} start={0}>Ella</Label>
      <Label x={JARS_F} y={785} size={52} color={FINN} weight={900} start={0}>Finn</Label>
      <Tag x={960} y={600} text={f < h + 40 ? '7 : 4' : '5 : 6'} size={60} />
      {f >= q && (
        <div style={{ position: 'absolute', left: 960 - 70, top: 250, width: 140, height: 140, borderRadius: '50%', background: FINN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, q)})`, boxShadow: '0 10px 28px rgba(123,97,255,0.35)' }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (a: number, b: number) => a + (b - a) * k;
  const pulses = [wf(scene, 3, 'one hundred seventy-six'), wf(scene, 3, 'one hundred eighty-seven'), wf(scene, 3, 'one hundred ninety-eight'), wf(scene, 3, 'two hundred nine'), wf(scene, 3, 'two hundred twenty')];
  return (
    <>
      <Svg>
        <Jar cx={L(JARS_E, 150)} bottom={L(JARS_B, 300)} scale={L(1, 0.42)} fill={0.5} color={ELLA} />
        <Jar cx={L(JARS_F, 330)} bottom={L(JARS_B, 300)} scale={L(1, 0.42)} fill={0.6} color={FINN} crown={1} />
      </Svg>
      <div style={{ opacity: 1 - k }}>
        <Label x={JARS_E} y={785} size={52} color={ELLA} weight={900} start={0}>Ella</Label>
        <Label x={JARS_F} y={785} size={52} color={FINN} weight={900} start={0}>Finn</Label>
      </div>
      <Tag x={L(960, 240)} y={L(600, 318)} text={f < wf(scene, 2, 'five to six') ? '7 : 4' : '5 : 6'} size={52} />
      <QCard y={400} w={1800} sz={48} m1={wf(scene, 1, 'seven to four')} m2={wf(scene, 2, 'fewer than forty')} m3={wf(scene, 2, 'five to six')} m4={wf(scene, 3, 'largest possible total')} />
      <ChoiceRow x={120} y={690} size={54} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = wf(scene, 0, 'only move');
  return (
    <>
      <Label x={100} y={140} center={false} size={64} weight={900} start={0}>What we know</Label>
      <Label x={100} y={260} center={false} size={54} start={wf(scene, 0, 'marbles only')}>Marbles only move Ella → Finn.</Label>
      <Label x={100} y={340} center={false} size={54} color={MET} start={wf(scene, 0, 'none are lost')}>None lost, none added.</Label>
      <Svg>
        <Jar cx={1250} bottom={770} scale={0.72} fill={0.6} color={ELLA} />
        <Jar cx={1650} bottom={770} scale={0.72} fill={0.5} color={FINN} />
        {f >= mv && <g opacity={ease(f, mv, 10)}><line x1={1390} y1={600} x2={1480 + 30 * ease(f, mv, 20) - 30} y2={600} stroke={AMB} strokeWidth={14} strokeLinecap="round" /><polygon points="1490,570 1530,600 1490,630" fill={AMB} /></g>}
      </Svg>
      <Label x={1250} y={780} size={52} color={ELLA} weight={900} start={mv}>Ella</Label>
      <Label x={1650} y={780} size={52} color={FINN} weight={900} start={mv}>Finn</Label>
      <Chip x={100} y={470} start={wf(scene, 1, 'biggest total')} color={ELLA} soft size={54}>Goal: the biggest total</Chip>
      <Chip x={100} y={590} start={wf(scene, 1, 'under forty')} color={AMB} soft size={54}>gift &lt; 40</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} y={150} m1={0} m2={0} m3={0} m4={0} />
    <ChoiceRow x={60} y={510} size={50} w={220} gap={16} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the parts ----------
const Y1 = 250, Y2 = 358;
const Parts: SceneComponent = ({ scene }) => {
  const e0 = wf(scene, 0, 'ella has seven');
  const f0 = wf(scene, 0, 'finn has four');
  const kAt = wf(scene, 1, 'call it k');
  const sum = wf(scene, 2, 'seven plus four');
  return (
    <>
      <Name y={Y1} start={e0} color={ELLA}>Ella</Name>
      <Name y={Y2} start={f0} color={FINN}>Finn</Name>
      <CellRow y={Y1} n={7} color={ELLA} starts={range(7).map((i) => e0 + 6 + i * 6)} text="k" textAt={kAt} />
      <CellRow y={Y2} n={4} color={FINN} starts={range(4).map((i) => f0 + 6 + i * 6)} text="k" textAt={kAt} />
      <Label x={1160} y={Y1 + 14} center={false} size={50} color={ELLA} weight={900} start={e0 + 50}>7 parts</Label>
      <Label x={830} y={Y2 + 14} center={false} size={50} color={FINN} weight={900} start={f0 + 36}>4 parts</Label>
      <Tag x={470} y={520} text="7 : 4" size={72} start={wf(scene, 1, 'seven to four')} end={at(scene, 2)} />
      <Label x={640} y={540} center={false} size={50} color={MET} weight={800} start={wf(scene, 1, "can't be simplified")} end={at(scene, 2)}>can&apos;t be simplified</Label>
      <Label x={360} y={182} center={false} size={50} color={ELLA} weight={900} start={kAt}>k marbles in each part</Label>
      <Win from={wf(scene, 2, 'eleven parts')}><div style={{ position: 'absolute', left: 340, top: Y1 - 14, width: 810, height: Y2 + CHT - Y1 + 28, border: `6px dashed ${MET}`, borderRadius: 26, boxSizing: 'border-box' }} /></Win>
      <EqSplit x={360} y={570} size={72} parts={[[T`7 + 4 =`, sum], [T`11`, wf(scene, 2, 'eleven parts')], [W('parts'), wf(scene, 2, 'eleven parts', 0, 6)]]} />
      <EqSplit x={360} y={690} size={72} parts={[[T`\text{total} =`, wf(scene, 2, 'the total is')], [oc(T`11k`), wf(scene, 2, 'eleven k')]]} />
    </>
  );
};

const Fixed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A1 = 140, B1 = 238; // before
  const A2 = 380, B2 = 478; // after
  const L4 = at(scene, 3);
  const a5 = wf(scene, 1, 'five to six');
  const slideAt = wf(scene, 3, 'she gave');
  return (
    <>
      <Name y={A1} start={0} color={ELLA}>Ella</Name>
      <Name y={B1} start={0} color={FINN}>Finn</Name>
      <CellRow y={A1} n={5} color={ELLA} starts={range(5).map(() => 0)} text="k" textAt={0} />
      <GiftCells yFrom={A1} yTo={B1} i0={5} n={2} toIdx={4} color={ELLA} start={0} amberAt={slideAt - 8} slideAt={slideAt + 14} text="k" textAt={0} />
      <CellRow y={B1} n={4} color={FINN} starts={range(4).map(() => 0)} text="k" textAt={0} />
      {[5, 6].map((i) => <div key={i} style={{ position: 'absolute', left: 360 + i * CW, top: A1, width: CW - 8, height: CHT, boxSizing: 'border-box', borderRadius: 18, border: `4px dashed ${ELLA}`, opacity: 0.25 * ease(f, slideAt + 20, 10) }} />)}
      {/* L1 */}
      <EqSplit x={1200} y={150} size={68} end={L4} parts={[[T`\text{total} =`, 0], [oc(T`11k`), 0]]} />
      <Chip x={1200} y={250} start={wf(scene, 0, 'total stays')} end={L4} color={ELLA} soft size={50}><Lock /> stays the same</Chip>
      {/* L2 */}
      <Name y={A2} start={a5} color={ELLA}>Ella</Name>
      <Name y={B2} start={a5} color={FINN}>Finn</Name>
      <CellRow y={A2} n={5} color={ELLA} starts={range(5).map((i) => a5 + 4 + i * 5)} text="k" textAt={wf(scene, 2, 'k marbles')} />
      <CellRow y={B2} n={6} color={FINN} starts={range(6).map((i) => a5 + 10 + i * 5)} text="k" textAt={wf(scene, 2, 'k marbles')} />
      <EqSplit x={1100} y={410} size={64} parts={[[T`5 + 6 =`, wf(scene, 1, 'five plus six')], [T`11`, wf(scene, 1, 'eleven parts')], [W('parts'), wf(scene, 1, 'eleven parts', 0, 6)]]} />
      {/* L3 */}
      <EqSplit x={100} y={610} size={64} parts={[[W('Same total, same'), wf(scene, 2, 'same total')], [W('11'), wf(scene, 2, 'eleven')], [W('parts: each part is still'), wf(scene, 2, 'so each')], [T`k`, wf(scene, 2, 'k marbles')]]} />
      {/* L4 */}
      <EqSplit x={1200} y={150} size={68} parts={[[T`7 - 5 =`, wf(scene, 3, 'seven minus five')], [T`2`, wf(scene, 3, 'two parts')], [W('parts'), wf(scene, 3, 'two parts', 0, 5)]]} lastColor={AMB} />
      {/* L5 */}
      <EqSplit x={1200} y={250} size={68} parts={[[T`6 - 4 =`, wf(scene, 4, 'four parts up to six')], [T`2`, wf(scene, 4, 'two parts')], [W('parts'), wf(scene, 4, 'two parts', 0, 5)], [oc(T`\checkmark`), wf(scene, 4, 'it matches')]]} lastColor={AMB} />
    </>
  );
};

const Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const e = L4 + 8;
  const end = lineEnd(scene, 3);
  return (
    <>
      <EqSplit x={100} y={160} size={84} parts={[[ac(T`\text{gift} = 2k`), wf(scene, 0, 'two parts')], [ac(T`< 40`), wf(scene, 0, 'forty')]]} />
      <EqSplit x={100} y={290} size={84} parts={[[T`k < 20`, wf(scene, 1, 'less than twenty')], [T`\rightarrow k = 19`, wf(scene, 1, 'nineteen')]]} />
      <EqSplit x={100} y={420} size={84} parts={[[T`\text{total} = 11k = 11 \times 19 =`, wf(scene, 2, 'eleven k')], [f >= e ? oc(T`209`) : T`?`, wf(scene, 2, 'nineteen', 0, 10)]]} />
      <ChoiceRow x={120} y={690} size={60} greenAt={end} start={0} />
      <Confetti x={1560} y={320} start={e} seed={3} />
      {f >= e && <Badge x={1560} y={320} value="209" start={e} />}
      <Chime start={end} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const e1 = wf(scene, 0, 'seven times nineteen');
  const f1 = wf(scene, 0, 'finn has four');
  const g = wf(scene, 1, 'two times nineteen');
  const L3 = at(scene, 2);
  const slideAt = g + 20;
  return (
    <>
      <Name y={190} start={e1} color={ELLA}>Ella</Name>
      <Name y={298} start={f1} color={FINN}>Finn</Name>
      <CellRow y={190} n={5} color={ELLA} starts={range(5).map((i) => e1 + i * 5)} text="19" textAt={e1 + 10} />
      <GiftCells yFrom={190} yTo={298} i0={5} n={2} toIdx={4} color={ELLA} start={e1 + 25} amberAt={g} slideAt={slideAt + 60} text="19" textAt={e1 + 10} />
      <CellRow y={298} n={4} color={FINN} starts={range(4).map((i) => f1 + i * 5)} text="19" textAt={f1 + 10} />
      <EqSplit x={100} y={470} size={64} parts={[[T`\text{Ella: } 7 \times 19 =`, e1], [T`133`, wf(scene, 0, 'one hundred thirty-three')]]} />
      <EqSplit x={100} y={560} size={64} parts={[[T`\text{Finn: } 4 \times 19 =`, f1], [T`76`, wf(scene, 0, 'seventy-six')]]} />
      <EqSplit x={100} y={650} size={64} parts={[[ac(T`\text{gift: } 2 \times 19 = 38 < 40`), wf(scene, 1, 'thirty-eight')], [oc(T`\checkmark`), wf(scene, 1, 'fewer than forty')]]} />
      <EqSplit x={1000} y={470} size={64} parts={[[T`133 - 38 =`, wf(scene, 2, 'now ella has')], [T`95`, wf(scene, 2, 'ninety-five')]]} />
      <EqSplit x={1000} y={560} size={64} parts={[[T`76 + 38 =`, wf(scene, 2, 'finn has')], [T`114`, wf(scene, 2, 'one hundred fourteen')]]} />
      <EqSplit x={1000} y={650} size={64} parts={[[T`95 : 114 \xrightarrow{\div 19} 5 : 6`, wf(scene, 2, 'divide both')], [oc(T`\checkmark`), wf(scene, 2, 'five to six')]]} />
    </>
  );
};

// ---------- solution 2: test from the top ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const px = (i: number) => chipX(237, i, 270, 24);
  const move = ease(f, L5, 16);
  const ptrX = px(4) + (px(3) - px(4)) * move;
  const out = wf(scene, 3, "it's out");
  return (
    <>
      <ChoiceRow x={237} y={160} size={64} w={270} tags={wf(scene, 1, 'multiple of eleven')} greenAt={wf(scene, 4, 'that works')} strikeAt={out} redAt={wf(scene, 3, 'so close')} />
      <Pointer x={ptrX} y={118} />
      {/* L2-L4: 220 */}
      <Win from={wf(scene, 1, 'try two hundred twenty')} to={L5}>
        <EqSplit x={100} y={380} size={66} parts={[[T`220 \div 11 =`, wf(scene, 1, 'try two hundred twenty')], [T`20`, wf(scene, 1, 'twenty marbles')], [W('per part'), wf(scene, 1, 'twenty marbles', 0, 6)]]} />
      </Win>
      <Win from={wf(scene, 2, 'seven parts')} to={L5}>
        <EqSplit x={100} y={470} size={66} parts={[[T`\text{Ella: } 7 \times 20 =`, wf(scene, 2, 'seven parts')], [T`140`, wf(scene, 2, 'one hundred forty')]]} />
        <EqSplit x={100} y={560} size={66} parts={[[T`5 : 6 \rightarrow 5 \times 20 =`, wf(scene, 2, 'at five to six')], [T`100`, wf(scene, 2, 'one hundred.')]]} />
      </Win>
      <Win from={wf(scene, 3, 'she gave')} to={L5}>
        <EqSplit x={100} y={650} size={66} parts={[[ac(T`\text{gift} = 140 - 100 =`), wf(scene, 3, 'she gave')], [ac(T`40`), wf(scene, 3, 'forty marbles')]]} />
        <EqSplit x={1050} y={650} size={66} parts={[[rc(T`40 < 40\,?`), wf(scene, 3, 'fewer than forty')], [rc(T`\times`), wf(scene, 3, 'so close')]]} />
      </Win>
      {/* L5: 209 */}
      <Win from={L5} to={L6}>
        <EqSplit x={100} y={400} size={66} parts={[[T`209 \div 11 =`, wf(scene, 4, 'two hundred nine')], [T`19`, wf(scene, 4, 'is nineteen')]]} />
        <EqSplit x={100} y={500} size={66} parts={[[ac(T`\text{gift} = 2 \times 19 =`), wf(scene, 4, 'two parts')], [ac(T`38`), wf(scene, 4, 'thirty-eight')], [oc(T`\checkmark`), wf(scene, 4, 'that works')]]} />
      </Win>
      {/* L6 */}
      <Win from={L6}>
        <Label x={960} y={560} size={52} weight={900} color={MET} start={L6}>When to use it</Label>
        <Chip x={960} y={635} center start={wf(scene, 5, 'largest')} color={FINN} soft size={50}>asks for the largest + choices given</Chip>
        <Label x={960} y={725} size={52} weight={900} color={FINN} start={wf(scene, 5, 'choices are right')}>→ test from the top</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 3), L3 = at(scene, 4), L4 = at(scene, 5), L5 = at(scene, 6);
  const nl = { x0: 300, dx: 300, y: 600 };
  const pt = (v: number) => nl.x0 + (v - 36) * nl.dx;
  const p = ease(f, L2, 22);
  return (
    <>
      <ChoiceRow x={312} y={150} size={54} redAt={wf(scene, 0, 'choice e')} strikeAt={wf(scene, 3, 'breaks the rule')} greyAt={L3} greenAt={wf(scene, 6, 'nineteen beats')} />
      <Card x={100} y={290} w={1700} h={540} start={0} end={L3} />
      <Card x={100} y={290} w={1700} h={540} start={L3} color={MET} />
      <Label x={150} y={330} center={false} size={56} color={RED} weight={900} start={wf(scene, 0, 'choice e')} end={L1}>Choice E: 220</Label>
      {/* E */}
      <EqSplit x={150} y={330} size={68} end={L2} parts={[[ac(T`\text{fewer than } 40`), wf(scene, 1, 'fewer than forty')], [T`\rightarrow 2k ${rc(T`\le`)} 40`, wf(scene, 1, 'exactly forty')]]} />
      <EqSplit x={150} y={440} size={68} end={L2} parts={[[T`k = 20`, wf(scene, 2, 'k could be twenty')], [T`\rightarrow 11 \times 20 =`, wf(scene, 2, 'eleven times twenty')], [T`220`, wf(scene, 2, 'two hundred twenty')]]} />
      <EqSplit x={150} y={330} size={72} end={L3} parts={[[<span style={{ color: RED }}>fewer than 40 →</span>, L2], [<span style={{ color: RED }}>at most 39</span>, wf(scene, 3, 'thirty-nine')]]} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, L2, 10) * (1 - ease(f, L3 - 7, 7)) }}>
        <div style={{ position: 'absolute', left: nl.x0, top: nl.y - 4, width: 4 * nl.dx * p, height: 8, borderRadius: 4, background: MET }} />
        {range(5).map((i) => <div key={i} style={{ position: 'absolute', left: pt(36 + i) - 2, top: nl.y - 16, width: 4, height: 32, borderRadius: 2, background: MET, opacity: ease(f, L2 + i * 4, 6) }} />)}
        <div style={{ position: 'absolute', left: pt(39) - 20, top: nl.y - 20, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${pop(f, wf(scene, 3, 'thirty-nine'))})` }} />
        <div style={{ position: 'absolute', left: pt(39) - 60, top: nl.y + 30, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, wf(scene, 3, 'thirty-nine'), 8) }}>39</div>
        <div style={{ position: 'absolute', left: pt(40) - 20, top: nl.y - 20, width: 40, height: 40, borderRadius: '50%', background: '#fff', border: `6px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, wf(scene, 3, 'a gift of forty'), 8) }} />
        <div style={{ position: 'absolute', left: pt(40) - 60, top: nl.y + 30, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 3, 'a gift of forty'), 8) }}>40</div>
      </div>
      <Strike x={pt(40) - 50} y={nl.y + 62} w={100} start={wf(scene, 3, 'breaks the rule')} end={L3} />
      {/* A B C */}
      <EqSplit x={150} y={330} size={64} parts={[[T`176 = 11 \times 16`, wf(scene, 5, 'sixteen')], [T`\rightarrow \text{gift } 32`, wf(scene, 5, 'thirty-two')]]} end={L5} />
      <EqSplit x={150} y={430} size={64} parts={[[T`187 = 11 \times 17`, wf(scene, 5, 'seventeen')], [T`\rightarrow \text{gift } 34`, wf(scene, 5, 'thirty-four')]]} end={L5} />
      <EqSplit x={150} y={530} size={64} parts={[[T`198 = 11 \times 18`, wf(scene, 5, 'eighteen')], [T`\rightarrow \text{gift } 36`, wf(scene, 5, 'thirty-six')]]} end={L5} />
      <Label x={150} y={350} center={false} size={56} color={MET} weight={900} start={L3 + 8} end={L4}>works, but smaller</Label>
      <EqSplit x={150} y={430} size={84} parts={[[T`19 > 18`, wf(scene, 6, 'nineteen beats')]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const GUS = ELLA, MIA = FINN;
const VariantJars: React.FC<{ scale: number; bottom: number; ex: number; fx: number; t: number }> = ({ scale, bottom, ex, fx, t }) => (
  <Svg>
    <Jar cx={ex} bottom={bottom} scale={scale} fill={0.56 - 0.23 * t} color={GUS} sq />
    <Jar cx={fx} bottom={bottom} scale={scale} fill={0.44 + 0.23 * t} color={MIA} sq />
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 1, 'fewer than thirty');
  const r2 = wf(scene, 1, 'one to two');
  const t = ease(f, r2, 40);
  return (
    <>
      <Chip x={60} y={140} start={0} color={ELLA} size={56}>Your turn!</Chip>
      <VariantJars scale={0.85} bottom={730} ex={560} fx={1360} t={t} />
      <Label x={560} y={750} size={52} color={GUS} weight={900} start={0}>Gus</Label>
      <Label x={1360} y={750} size={52} color={MIA} weight={900} start={0}>Mia</Label>
      <Tag x={960} y={560} text={f < r2 ? '5 : 4' : '1 : 2'} size={64} start={wf(scene, 0, 'five to four')} />
      <Chip x={960} y={400} center start={g} color={AMB} soft size={50}>fewer than 30</Chip>
      <Chip x={960} y={710} center start={wf(scene, 2, 'largest possible')} color={FINN} size={54}>Largest total?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={ELLA} size={50}>Your turn!</Chip>
    <VariantJars scale={0.7} bottom={650} ex={260} fx={760} t={1} />
    <Label x={260} y={665} size={52} color={GUS} weight={900} start={0}>Gus</Label>
    <Label x={760} y={665} size={52} color={MIA} weight={900} start={0}>Mia</Label>
    <Tag x={510} y={420} text="1 : 2" size={60} />
    <Chip x={510} y={290} center start={0} color={AMB} soft size={48}>fewer than 30</Chip>
    <Chip x={510} y={760} center start={0} color={FINN} size={50}>Largest total?</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L7 = at(scene, 6);
  const end = lineEnd(scene, 5);
  const e6 = at(scene, 5) + 8;
  const f = useCurrentFrame();
  const g0 = wf(scene, 2, 'gus goes');
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={200} size={72} parts={[[T`5 + 4 =`, wf(scene, 0, 'five plus four')], [T`9`, wf(scene, 0, 'nine parts')], [W('parts'), wf(scene, 0, 'nine parts', 0, 6)]]} />
        <EqSplit x={100} y={310} size={72} parts={[[T`1 + 2 =`, wf(scene, 0, 'one plus two')], [T`3`, wf(scene, 0, 'three parts')], [W('parts'), wf(scene, 0, 'three parts', 0, 6)]]} />
        <Chip x={1100} y={250} start={wf(scene, 0, "don't match")} color={RED} size={72}>9 ≠ 3</Chip>
        <EqSplit x={100} y={470} size={72} parts={[[T`1 : 2 \xrightarrow{\times 3} 3 : 6`, wf(scene, 1, 'one to two')]]} />
        <EqSplit x={100} y={590} size={72} parts={[[T`3 + 6 =`, wf(scene, 1, 'three plus six')], [T`9`, wf(scene, 1, 'nine parts')], [W('parts'), wf(scene, 1, 'nine parts', 0, 6)], [oc(T`\checkmark`), wf(scene, 1, 'nine parts', 0, 14)]]} />
      </Win>
      <Win from={L3} to={L7}>
        <Name y={Y1} start={g0} color={GUS}>Gus</Name>
        <Name y={Y2} start={g0} color={MIA}>Mia</Name>
        <CellRow y={Y1} n={3} color={GUS} starts={range(3).map(() => L3)} text="k" textAt={L3} />
        <GiftCells yFrom={Y1} yTo={Y2} i0={3} n={2} toIdx={4} color={GUS} start={L3} amberAt={wf(scene, 2, 'two parts', 0, -20)} slideAt={wf(scene, 2, 'two parts', 0, -10)} text="k" textAt={L3} />
        <CellRow y={Y2} n={4} color={MIA} starts={range(4).map(() => L3)} text="k" textAt={L3} />
        <EqSplit x={360} y={490} size={68} parts={[[T`5 - 3 =`, wf(scene, 2, 'five parts down to three')], [T`2`, wf(scene, 2, 'two parts')], [W('parts'), wf(scene, 2, 'two parts', 0, 5)]]} lastColor={AMB} />
        <EqSplit x={360} y={590} size={68} parts={[[ac(T`2k < 30`), wf(scene, 3, 'two k')], [T`\rightarrow k < 15`, wf(scene, 3, 'less than fifteen')], [T`\rightarrow k = 14`, wf(scene, 3, 'fourteen')]]} />
        <EqSplit x={360} y={700} size={68} parts={[[T`\text{total} = 9 \times 14 =`, wf(scene, 4, 'nine times')], [f >= e6 ? oc(T`126`) : T`?`, wf(scene, 4, 'fourteen', 0, 4)]]} />
      </Win>
      <Win from={L7}>
        <EqSplit x={160} y={240} size={70} parts={[[T`\text{Gus: } 70`, wf(scene, 6, 'seventy')], [T`- 28 =`, wf(scene, 6, 'twenty-eight')], [T`42`, wf(scene, 6, 'forty-two')]]} />
        <EqSplit x={160} y={360} size={70} parts={[[W('Mia ends with'), wf(scene, 6, 'mia ends')], [T`84`, wf(scene, 6, 'eighty-four')]]} />
        <EqSplit x={160} y={480} size={70} parts={[[T`42 : 84 = 1 : 2`, wf(scene, 6, 'one to two')], [oc(T`\checkmark`), wf(scene, 6, 'one to two', 0, 8)]]} />
      </Win>
      <Confetti x={1600} y={450} start={e6} seed={9} />
      <Win from={e6} to={L7}><Badge x={1600} y={450} value="126" start={e6} /></Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L2b = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Label x={960} y={300} start={wf(scene, 0, 'find what')} end={L2} size={74} weight={900}>Find what never changes:</Label>
      <Label x={960} y={410} start={wf(scene, 0, "here, it's the total")} end={L2} size={84} weight={900} color={ELLA}>the total</Label>
      <Label x={960} y={260} start={wf(scene, 1, 'write both')} end={L2b} size={70} weight={900}>Write both ratios with the</Label>
      <Label x={960} y={360} start={wf(scene, 1, 'same number')} end={L2b} size={70} weight={900} color={ELLA}>same number of parts</Label>
      <Label x={960} y={260} start={wf(scene, 2, 'then her gift')} end={L3} size={70} weight={900}>Then her gift is</Label>
      <Label x={960} y={360} start={wf(scene, 2, 'a count of parts')} end={L3} size={70} weight={900} color={AMB}>a count of parts</Label>
      <Label x={960} y={290} start={wf(scene, 3, 'use the limit')} end={at(scene, 4)} size={70} weight={900}>Use the limit on the gift</Label>
      <Label x={960} y={400} start={wf(scene, 3, 'biggest part')} end={at(scene, 4)} size={70} weight={900} color={FINN}>→ the biggest part size</Label>
      <SignOff start={at(scene, 4, 0.1)} text="Mind the limit!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parts': Parts,
  'sol1-fixed': Fixed,
  'sol1-cap': Cap,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two jars with an amber handful between them. No answer, no choices, no bars.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Under <span style={{ color: AMB }}>40</span></span>, 'Given']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560}>
        <Jar cx={170} bottom={450} scale={0.72} fill={0.62} color={ELLA} />
        <Jar cx={490} bottom={450} scale={0.72} fill={0.52} color={FINN} />
        {range(7).map((i) => {
          const p = (i + 0.5) / 7;
          return <circle key={i} cx={170 + 320 * p} cy={175 - 100 * Math.sin(Math.PI * p)} r={17} fill={AMB} stroke="#d98700" strokeWidth={3} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 478, width: 660, textAlign: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>
        7 : 4 <span style={{ color: AMB }}>→</span> 5 : 6
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
