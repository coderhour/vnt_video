import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-remainder-6-beats-4';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const RED = C.red;
const V6 = C.violet; // remainder by 6 (variant: by 5)
const A4 = C.amber; // remainder by 4 (variant: by 3)
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
const NEVER = 1e9;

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


/** Word-cue shorthand for one scene: w(line, phrase, nth). */
const cue = (s: Scene) => (i: number, phrase: string, nth = 0) => wf(s, i, phrase, 0, 0, nth);
const pulseAt = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

// ---------- helpers ----------
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10) * (out === undefined ? 1 : fadeTo(f, out, 0, 8));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 8));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
/** Centred one-line text. */
const Tag: React.FC<{ x?: number; y: number; t: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x = 960, y, t, out, color = INK, size = 56, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.15 }}>{children}</div>
  </H>
);
const Box: React.FC<{ x: number; y: number; w: number; t?: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, t = 0, out, border = C.line, size = 56, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 30, padding: '16px 24px', textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number }> = ({ x, y, text, color = INK, size = 56, anchor = 'middle', opacity = 1 }) => (
  <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" opacity={opacity}>
    {text}
  </text>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the question ----------
const CHOICES = [24, 48, 49, 50, 60];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[] }> = ({ x, y, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const pl = pulses ? pulseAt(f, pulses[i]) : 0;
        return (
          <div key={i} style={{ background: C.card, border: `4px solid rgba(12,194,129,${pl})`, borderRadius: 22, padding: '10px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * pl})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number }> = ({ x = 90, y = 165, w = 1740, m1 = NEVER, m2 = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 54, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    For how many whole numbers <i>n</i> <Mark on={m1}>from 1 to 100</Mark> is <Mark on={m2}>the remainder when <i>n</i> is divided by 6 larger than the remainder when <i>n</i> is divided by 4</Mark>?
  </div>
);
const VCard: React.FC<{ w?: number }> = ({ w = 1200 }) => (
  <div style={{ position: 'absolute', left: 90, top: 185, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 38px', fontSize: 56, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    From 1 to 50, for how many is the remainder when divided by 5 greater than the remainder when divided by 3?
  </div>
);
const Duel: React.FC<{ y: number; t?: number; a?: number; b?: number }> = ({ y, t = -100, a = 6, b = 4 }) => {
  const f = useCurrentFrame();
  const chip = (cx: number, text: string, col: string) => (
    <div style={{ position: 'absolute', left: cx - 230, top: y, width: 460, height: 130, boxSizing: 'border-box', background: C.card, border: `6px solid ${col}`, borderRadius: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 74, fontWeight: 900, color: col }}>{text}</div>
  );
  return (
    <div style={{ opacity: ease(f, t, 12) }}>
      {chip(630, `n ÷ ${a}`, V6)}
      {chip(1290, `n ÷ ${b}`, A4)}
      <div style={{ position: 'absolute', left: 900, top: y + 8, width: 120, textAlign: 'center', fontSize: 100, fontWeight: 900, color: INK }}>?</div>
    </div>
  );
};

// ---------- Figure A: the strip ----------
type Kind = 'win' | 'lose' | 'tie';
const kindOf = (n: number, a: number, b: number): Kind => (n % a > n % b ? 'win' : n % a < n % b ? 'lose' : 'tie');
const FILL: Record<Kind, string> = { win: 'rgba(12,194,129,0.6)', lose: 'rgba(239,67,67,0.22)', tie: '#d9d9d9' };
const STROKE: Record<Kind, string> = { win: '#0aa36c', lose: C.red, tie: '#b9b9b9' };
const SIGN: Record<Kind, string> = { win: '>', lose: '<', tie: '=' };
const SIGNC: Record<Kind, string> = { win: '#0a8f5e', lose: C.red, tie: C.muted };

type StripProps = {
  a?: number; b?: number; n0?: number; cols?: number; x0?: number; pitch?: number; y: number;
  nT?: (n: number) => number; // n cell appears
  aT?: (n: number) => number; // remainder by a appears
  bT?: (n: number) => number;
  vT?: (n: number) => number; // cell gets its win/lose/tie colour and sign
  pulse?: (n: number) => number; // frame a pulse starts
  sign?: boolean; // show the > < = row
  rems?: boolean;
  dim?: (n: number) => number; // frame the column dims
};
const Strip: React.FC<StripProps> = ({ a = 6, b = 4, n0 = 1, cols = 12, x0 = 350, pitch = 124, y, nT = () => -100, aT = () => -100, bT = () => -100, vT = () => -100, pulse, sign = true, rems = true, dim }) => {
  const f = useCurrentFrame();
  const cw = pitch - (pitch > 110 ? 12 : 8);
  const h = 96;
  const first = Math.min(...rng(cols).map((i) => nT(n0 + i)));
  return (
    <g>
      <G t={first}>
        <Lbl x={x0 - 24} y={y + h / 2} text="n" anchor="end" />
        {rems && <Lbl x={x0 - 24} y={y + 110 + h / 2} text={`÷ ${a} leaves`} color={V6} size={48} anchor="end" />}
        {rems && <Lbl x={x0 - 24} y={y + 220 + h / 2} text={`÷ ${b} leaves`} color={A4} size={48} anchor="end" />}
      </G>
      {rng(cols).map((i) => {
        const n = n0 + i;
        const x = x0 + pitch * i;
        const k = kindOf(n, a, b);
        const v = ease(f, vT(n), 10);
        const pl = pulse ? pulseAt(f, pulse(n)) : 0;
        const o = ease(f, nT(n), 8) * (dim ? 1 - 0.72 * ease(f, dim(n), 10) : 1);
        if (o <= 0) return null;
        const cx = x + cw / 2;
        return (
          <g key={n} opacity={o} transform={`translate(${cx} ${y + 160}) scale(${1 + 0.06 * pl}) translate(${-cx} ${-(y + 160)})`}>
            <rect x={x} y={y} width={cw} height={h} rx={16} fill="#fff" stroke={INK} strokeWidth={2} />
            {v > 0 && <rect x={x} y={y} width={cw} height={h} rx={16} fill={FILL[k]} stroke={STROKE[k]} strokeWidth={4} opacity={v} />}
            <Lbl x={cx} y={y + h / 2 + 2} text={String(n)} />
            {rems && [[a, V6, aT, 110], [b, A4, bT, 220]].map((r) => {
              const [d, col, t, dy] = r as [number, string, (n: number) => number, number];
              const q = ease(f, t(n), 8);
              return (
                <g key={dy}>
                  <rect x={x} y={y + dy} width={cw} height={h} rx={16} fill="#fff" stroke={C.line} strokeWidth={4} />
                  {q > 0 && <Lbl x={cx} y={y + dy + h / 2 + 2} text={String(n % d)} color={col} opacity={q} />}
                </g>
              );
            })}
            {sign && v > 0 && (
              <g opacity={v}>
                <rect x={x} y={y + 330} width={cw} height={h} rx={16} fill={FILL[k]} stroke={STROKE[k]} strokeWidth={4} />
                <Lbl x={cx} y={y + 330 + h / 2} text={SIGN[k]} color={k === 'tie' ? INK : SIGNC[k]} size={64} />
              </g>
            )}
            {pl > 0.02 && <rect x={x - 5} y={y - 5} width={cw + 10} height={(rems ? (sign && v > 0 ? 426 : 316) : h) + 10} rx={20} fill="none" stroke={INK} strokeWidth={5} opacity={pl} />}
          </g>
        );
      })}
    </g>
  );
};
const colX = (i: number) => 350 + 124 * i + 56; // centre of 12-strip column i
/** Small chip above a strip column. */
const Chip: React.FC<{ x: number; y: number; t: number; text: string; out?: number; win?: number; cw?: number }> = ({ x, y, t, text, out, win = NEVER, cw = 112 }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 14);
  const g = ease(f, win, 10);
  return (
    <G t={t} out={out}>
      <g transform={`translate(0 ${-(1 - q) * 40})`}>
        <rect x={x - cw / 2} y={y} width={cw} height={70} rx={20} fill="#fff" stroke={INK} strokeWidth={4} />
        {g > 0 && <rect x={x - cw / 2} y={y} width={cw} height={70} rx={20} fill={FILL.win} stroke={STROKE.win} strokeWidth={5} opacity={g} />}
        <Lbl x={x} y={y + 37} text={text} size={52} />
      </g>
    </G>
  );
};

// ---------- intro / question ----------
const Heading = () => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: 585, textAlign: 'center', fontSize: 70, fontWeight: 900, color: INK }}>Which leaves more left over?</div>
);
const Intro: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={90} y={450} />
    <Heading />
    <Duel y={705} t={at(scene, 0, 0.45)} />
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  return (
    <>
      <QCard m1={w(1, 'from one')} m2={w(2, 'remainder')} />
      <ChoiceRow x={90} y={450} pulses={[w(3, 'twenty four'), w(3, 'forty eight'), w(3, 'forty nine'), w(3, 'fifty'), w(3, 'sixty')]} />
      <Heading />
      <Duel y={705} />
    </>
  );
};

// ---------- asked ----------
const Example: React.FC<{ x: number; n: string; a: number; b: number; rel: string; col: string; verdict: string; tn: number; ta: number; tb: number; tr: number; tv: number }> = ({ x, n, a, b, rel, col, verdict, tn, ta, tb, tr, tv }) => (
  <>
    <H t={tn}>
      <div style={{ position: 'absolute', left: x, top: 190, width: 530, height: 600, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: x, top: 210, width: 530, textAlign: 'center', fontSize: 120, fontWeight: 900, color: INK }}>{n}</div>
    </H>
    <Tag x={x + 265} y={380} t={ta} color={V6} size={52}>÷ 6 leaves <span style={{ fontSize: 68 }}>{a}</span></Tag>
    <Tag x={x + 265} y={475} t={tb} color={A4} size={52}>÷ 4 leaves <span style={{ fontSize: 68 }}>{b}</span></Tag>
    <Tag x={x + 265} y={575} t={tr} color={col} size={80}>{rel}</Tag>
    <Tag x={x + 265} y={690} t={tv} color={col} size={56}>{verdict}</Tag>
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  return (
    <>
      <Example x={80} n="10" a={4} b={2} rel="4 > 2" col="#0a8f5e" verdict="✓ counts" tn={w(0, 'ten')} ta={w(0, 'four')} tb={w(0, 'two')} tr={w(1, 'bigger')} tv={w(1, 'counts')} />
      <Example x={695} n="7" a={1} b={3} rel="1 < 3" col={RED} verdict="✗ doesn't count" tn={w(2, 'seven')} ta={w(2, 'one')} tb={w(2, 'three')} tr={w(2, 'so it')} tv={w(2, 'count')} />
      <Example x={1310} n="2" a={2} b={2} rel="2 = 2" col={C.muted} verdict="tie ✗" tn={w(2, 'two')} ta={w(2, 'both')} tb={w(2, 'both') + 6} tr={w(2, 'tie')} tv={w(2, 'count', 1)} />
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} />
    <ChoiceRow x={90} y={640} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

// ---------- sol1-strip ----------
const SolStrip: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  const t = (i: number, p: string, n = 0) => w(i, p, n);
  // [÷6 value, ÷4 value, verdict] cue per n
  const cues: Record<number, [number, number, number]> = {
    1: [t(1, 'one'), t(1, 'one'), t(1, 'all ties')],
    2: [t(1, 'two'), t(1, 'two'), t(1, 'all ties')],
    3: [t(1, 'three'), t(1, 'three'), t(1, 'all ties')],
    4: [t(2, 'four', 1), t(2, 'zero'), t(2, 'win')],
    5: [t(2, 'five', 1), t(2, 'one'), t(2, 'another win')],
    6: [t(3, 'zero'), t(3, 'two'), t(3, 'behind')],
    7: [t(3, 'seven'), t(3, 'seven'), t(3, 'behind', 1)],
    8: [t(4, 'two'), t(4, 'zero'), t(4, 'ahead')],
    9: [t(5, 'three'), t(5, 'one'), t(5, 'one')],
    10: [t(5, 'four'), t(5, 'two'), t(5, 'two')],
    11: [t(5, 'five'), t(5, 'three', 1), t(5, 'three', 1)],
    12: [t(6, 'zero'), t(6, 'zero'), t(6, 'tie')],
  };
  const out = t(6, 'twelve');
  return (
    <>
      <Stage>
        <Strip y={250} nT={(n) => t(0, 'write') + n * 3} aT={(n) => cues[n][0]} bT={(n) => cues[n][1]} vT={(n) => cues[n][2]} />
        <G t={t(3, 'starts over')} out={out}>
          <rect x={colX(5) - 52} y={364} width={104} height={88} rx={14} fill="none" stroke={V6} strokeWidth={8} />
          <Lbl x={colX(5) - 14} y={728} anchor="start" text="↑ ÷ 6 starts over" color={V6} size={48} />
        </G>
        <G t={t(4, 'starts over')} out={out}>
          <rect x={colX(7) - 52} y={474} width={104} height={88} rx={14} fill="none" stroke={A4} strokeWidth={8} />
          <Lbl x={colX(7) - 14} y={800} anchor="start" text="↑ ÷ 4 starts over" color={A4} size={48} />
        </G>
      </Stage>
      <H t={t(6, 'sixes')}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 730, textAlign: 'center' }}>
          <Tex tex="12=2\times6=3\times4" size={72} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-repeat ----------
const Blocks: React.FC<{ t: (i: number) => number; y: number; label?: boolean }> = ({ t, y }) => (
  <>
    {rng(8).map((i) => (
      <G key={i} t={t(i)}>
        <rect x={108 + 215 * i} y={y} width={200} height={150} rx={22} fill="#fff" stroke={STROKE.win} strokeWidth={5} />
        <Lbl x={208 + 215 * i} y={y + 46} text="12" color={C.muted} size={48} />
        <Lbl x={208 + 215 * i} y={y + 108} text="6 wins" color="#0a8f5e" size={52} />
      </G>
    ))}
  </>
);
const SolRepeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const winT: Record<number, number> = { 4: w(1, 'four'), 5: w(1, 'five'), 8: w(1, 'eight'), 9: w(1, 'nine'), 10: w(1, 'ten'), 11: w(1, 'eleven') };
  const blocks = w(2, 'eight blocks');
  const back = w(3, 'four');
  const l5 = w(4, 'one');
  const eq = w(5, 'forty eight');
  const answer = w(6, 'forty nine');
  const done = w(6, 'choice');
  const pulse = (n: number) => {
    if (f >= l5) return n === 1 ? l5 : n === 2 ? w(4, 'two') : n === 3 ? w(4, 'three') : n === 4 ? w(4, 'four') : NEVER;
    if (f >= w(1, 'the wins')) return winT[n] ?? NEVER;
    return n === 1 ? w(0, 'just like') : NEVER;
  };
  return (
    <>
      <Confetti x={1620} y={750} start={done} seed={7} />
      <Stage>
        {(f < blocks || f >= back) && (
          <G t={f >= back ? back : -100}>
            <Strip y={250} pulse={pulse} dim={(n) => (n > 4 ? back : NEVER)} />
          </G>
        )}
        <G t={w(0, 'thirteen')} out={w(1, 'the pattern')}>
          <Chip x={colX(0)} y={165} t={w(0, 'thirteen')} text="13" />
          <Lbl x={colX(0) + 90} y={202} text="13 = 1 + 12" anchor="start" size={52} />
        </G>
        <G t={w(1, 'six')} out={blocks}>
          <path d={`M${colX(0) - 56} 696 L${colX(0) - 56} 720 L${colX(11) + 56} 720 L${colX(11) + 56} 696`} stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <Lbl x={colX(5) + 62} y={768} text="block of 12 · 6 wins" size={56} />
        </G>
        {f < back && <Blocks y={270} t={(i) => blocks + i * 4} />}
        {f >= back && rng(4).map((i) => <Chip key={i} x={colX(i)} y={165} t={w(3, 'ninety seven') + i * 6} text={String(97 + i)} win={i === 3 ? w(4, 'so one hundred') : NEVER} />)}
        <G t={w(4, 'one more')} out={eq}>
          <Lbl x={colX(3) + 90} y={202} text="+ 1" color="#0a8f5e" anchor="start" size={64} />
        </G>
      </Stage>
      <H t={w(2, 'ninety six')} out={back}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 480, textAlign: 'center' }}><Tex tex="8\times12=96" size={96} /></div>
      </H>
      <H t={w(2, 'times')} out={back}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center', opacity: ease(f, w(2, 'forty eight'), 8) }}><Tex tex="8\times6=48\ \text{wins}" size={96} color="#0a8f5e" /></div>
      </H>
      <Tag y={740} t={back} out={eq} size={52} color={C.muted}>8 blocks: 48 wins · 4 numbers left</Tag>
      <H t={eq}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 720, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Tex tex="48+1" size={104} />
          <span style={{ opacity: ease(f, answer, 8) }}><Tex tex="=49" size={112} color="#0a8f5e" /></span>
        </div>
      </H>
      <H t={done}>
        <div style={{ position: 'absolute', left: 1460, top: 725, background: OK, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, done)})` }}>C ✓</div>
      </H>
      <Chime at={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- sol2: pairs ----------
const PairTile: React.FC<{ i: number; y: number; t: number; fillT: number; pulse?: number }> = ({ i, y, t, fillT, pulse = NEVER }) => {
  const f = useCurrentFrame();
  const n = 2 * i;
  const k = kindOf(n, 6, 4);
  const q = ease(f, fillT, 10);
  const x = 350 + 248 * i;
  const cx = x + 118;
  const pl = pulseAt(f, pulse);
  return (
    <G t={t}>
      <g transform={`translate(${cx} ${y + 48}) scale(${1 + 0.08 * pl}) translate(${-cx} ${-(y + 48)})`}>
        <rect x={x} y={y} width={236} height={96} rx={20} fill="#fff" stroke={INK} strokeWidth={3} strokeDasharray={q > 0 ? undefined : '12 10'} />
        {q > 0 && (
          <g opacity={q}>
            <rect x={x} y={y} width={236} height={96} rx={20} fill={FILL[k]} stroke={STROKE[k]} strokeWidth={5} />
            <Lbl x={cx} y={y + 50} text={k === 'lose' ? 'loss' : k} size={56} />
          </g>
        )}
      </g>
    </G>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const l3 = w(2, 'an even');
  const l4 = w(3, 'so one');
  const l5 = w(4, 'the gap');
  const l6 = w(5, 'start');
  const l7 = w(6, 'three');
  const l8 = w(7, 'ninety six');
  const fill = [w(5, 'zero', 1), w(5, 'two'), w(5, 'win'), w(5, 'loss'), w(5, 'wins'), w(5, 'wins')];
  const brackets = [w(1, 'four'), w(1, 'six'), w(1, 'and so'), w(1, 'so on'), w(1, 'so on') + 6, w(1, 'so on') + 6]; // pairs 4, 6, 8, 10, 0, 2
  return (
    <>
      <H t={w(0, 'second')} out={l8}>
        <div style={{ position: 'absolute', left: 90, top: 165, background: V6, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900 }}>Test in pairs</div>
      </H>
      {f < l8 + 10 && (
        <Stage>
          <G t={-100} out={l8}>
            <Strip y={300} n0={0} sign={false} vT={() => NEVER} />
            {brackets.map((t, i) => (
              <G key={i} t={t}>
                <path d={`M${colX((4 + 2 * i) % 12) - 40} 290 L${colX((4 + 2 * i) % 12) - 40} 266 L${colX((5 + 2 * i) % 12) + 40} 266 L${colX((5 + 2 * i) % 12) + 40} 290`} stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
              </G>
            ))}
            <G t={w(2, 'zero')} out={l4}>
              {rng(6).map((i) => <rect key={i} x={colX(2 * i) - 52} y={414} width={104} height={88} rx={14} fill="none" stroke={V6} strokeWidth={7} />)}
            </G>
            <G t={w(2, 'by four')} out={l4}>
              {rng(6).map((i) => <rect key={i} x={colX(2 * i) - 52} y={524} width={104} height={88} rx={14} fill="none" stroke={A4} strokeWidth={7} />)}
            </G>
            <G t={w(3, 'one more')} out={l5}>
              {[[V6, 458], [A4, 568]].map(([c, y]) => (
                <g key={String(y)}>
                  <rect x={colX(4) - 52} y={(y as number) - 44} width={228} height={88} rx={14} fill="none" stroke={c as string} strokeWidth={7} />
                  <rect x={colX(4) + 18} y={(y as number) - 72} width={88} height={56} rx={26} fill={c as string} />
                  <Lbl x={colX(4) + 62} y={(y as number) - 43} text="+1" color="#fff" size={48} />
                </g>
              ))}
            </G>
            {rng(6).map((i) => (
              <PairTile key={i} i={i} y={630} t={l5 + i * 5} fillT={f >= l6 ? fill[i] : NEVER} pulse={f >= l7 && kindOf(2 * i, 6, 4) === 'win' ? l7 : NEVER} />
            ))}
          </G>
        </Stage>
      )}
      <Tag y={750} t={w(2, 'leaves')} out={l4} size={52}>even <i>n</i>:&nbsp; <span style={{ color: V6 }}>÷ 6 leaves 0, 2, 4</span><span style={{ opacity: ease(f, w(2, 'by four'), 8) }}>&nbsp; · &nbsp;<span style={{ color: A4 }}>÷ 4 leaves 0, 2</span></span></Tag>
      <Tag y={750} t={w(3, 'both')} out={l5} size={56}>one step more: both remainders + 1</Tag>
      <Tag y={750} t={w(4, 'partners')} out={l6} size={56}>partners share one result</Tag>
      <Tag y={750} t={w(6, 'eight blocks')} out={w(7, 'forty nine')} size={64}>
        <Tex tex="8\times3" size={68} />
        <span style={{ opacity: ease(f, w(6, 'twenty four'), 8) }}><Tex tex="\;=24" size={68} /></span>
        <span style={{ opacity: ease(f, w(6, 'twenty four'), 8) }}> pairs</span>
        <span style={{ opacity: ease(f, w(6, 'forty eight'), 8), color: '#0a8f5e' }}> → 48 numbers</span>
      </Tag>
      {[
        { x: 180, label: '96 · 97', kind: 'tie' as Kind, t: l8 },
        { x: 750, label: '98 · 99', kind: 'tie' as Kind, t: w(7, 'ninety nine') },
        { x: 1320, label: '100', kind: 'win' as Kind, t: w(7, 'one hundred') },
      ].map((p, i) => (
        <H key={i} t={p.t}>
          <div style={{ position: 'absolute', left: p.x, top: 280, width: 420, height: 230, boxSizing: 'border-box', background: FILL[p.kind], border: `7px solid ${STROKE[p.kind]}`, borderRadius: 36, textAlign: 'center', fontSize: 80, fontWeight: 900, color: INK, paddingTop: 18 }}>
            {p.label}
            <div style={{ fontSize: 60, opacity: ease(f, i < 2 ? w(7, 'tied') : w(7, 'win'), 8) }}>{p.kind}</div>
          </div>
        </H>
      ))}
      <H t={w(7, 'forty nine')}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center' }}><Tex tex="48+1=49" size={120} color="#0a8f5e" /></div>
      </H>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; val: string; t: number; out: number }> = ({ letter, val, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 160, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, background: '#fff6f6', border: `6px solid ${RED}`, borderRadius: 30, padding: '6px 40px', fontSize: 72, fontWeight: 900 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 24px' }}>{letter}</span>
        <span>{val}</span>
        <span style={{ color: RED }}>✗</span>
      </div>
    </div>
  </H>
);
/** A row of numbered cells coloured win / tie. */
const Mini: React.FC<{ from: number; count: number; y: number; t: number; x0?: number }> = ({ from, count, y, t, x0 = 222 }) => (
  <G t={t}>
    {rng(count).map((i) => {
      const k = kindOf(from + i, 6, 4);
      return (
        <g key={i}>
          <rect x={x0 + 124 * i} y={y} width={112} height={92} rx={16} fill={FILL[k]} stroke={STROKE[k]} strokeWidth={4} />
          <Lbl x={x0 + 124 * i + 56} y={y + 48} text={String(from + i)} size={52} />
        </g>
      );
    })}
  </G>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const d = w(1, 'choice');
  const d2 = w(2, 'but');
  const a = w(3, 'choice');
  const e = w(5, 'choice');
  const end = w(6, 'so');
  const B = f < d;
  return (
    <>
      <TrapHead letter="B" val="48" t={w(0, 'choice')} out={d} />
      <TrapHead letter="D" val="50" t={d} out={a} />
      <TrapHead letter="A" val="24" t={a} out={e} />
      <TrapHead letter="E" val="60" t={e} out={end} />
      {B && (
        <>
          <Stage>
            <Blocks y={330} t={(i) => w(0, 'stopped') + i * 3} />
            <G t={w(0, 'forgot')}>
              {rng(4).map((i) => (
                <g key={i}>
                  <rect x={720 + 124 * i} y={620} width={112} height={92} rx={16} fill="#fff" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
                  <Lbl x={776 + 124 * i} y={668} text={String(97 + i)} size={52} />
                </g>
              ))}
            </G>
          </Stage>
          <Tag y={510} t={w(0, 'ninety six')} size={56}>stopped at 96</Tag>
          <Tag y={750} t={w(0, 'last')} size={56} color={RED}>4 numbers forgotten</Tag>
        </>
      )}
      {f >= d && f < a && (
        <>
          <H t={w(1, 'half')} out={d2}>
            <div style={{ position: 'absolute', left: 0, width: 1920, top: 310, textAlign: 'center' }}><Tex tex="100\div2=50" size={88} /></div>
          </H>
          <Stage>
            <G t={-100} out={d2}><Mini from={1} count={12} y={520} t={w(1, 'since')} /></G>
            {f >= d2 && <Mini from={97} count={4} y={520} t={w(2, 'leftover')} x0={722} />}
          </Stage>
          <Tag y={670} t={w(1, 'each')} out={d2} size={56}>half of each block wins</Tag>
          <Tag y={330} t={w(2, 'full blocks')} size={64}>full blocks: half win</Tag>
          <Tag y={670} t={w(2, 'one win')} size={64} color={RED}>leftover 4: 1 win, not 2</Tag>
        </>
      )}
      {f >= a && f < e && (
        <>
          <H t={w(3, 'blocks')} out={w(4, 'but')}>
            <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, textAlign: 'center' }}><Tex tex="6\times4=24\text{ long?}" size={88} /></div>
          </H>
          <Tag y={540} t={w(3, 'six', 1)} out={w(4, 'four')} size={72} color={RED}>6 wins each?</Tag>
          <H t={w(4, 'four')} out={w(4, 'but')}>
            <div style={{ position: 'absolute', left: 0, width: 1920, top: 530, textAlign: 'center' }}><Tex tex="4\text{ blocks}\times6\text{ wins}=24" size={88} color={RED} /></div>
          </H>
          <Stage>
            <Mini from={1} count={12} y={320} t={w(4, 'twenty four')} />
            <Mini from={13} count={12} y={440} t={w(4, 'twice')} />
          </Stage>
          <Tag y={590} t={w(4, 'twelve')} size={72}>24 numbers: <span style={{ color: '#0a8f5e' }}>12 wins</span><span style={{ opacity: ease(f, w(4, 'not six'), 8) }}>, <span style={{ color: RED }}>not 6</span></span></Tag>
        </>
      )}
      {f >= e && f < end && (
        <>
          <H t={w(5, 'ten blocks')}>
            <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center' }}>
              <Tex tex="10\text{ blocks}" size={80} />
              <span style={{ opacity: ease(f, w(5, 'six'), 8) }}><Tex tex="{}\times6\text{ wins}" size={80} /></span>
              <span style={{ opacity: ease(f, w(5, 'six'), 8) }}><Tex tex="\;=60" size={80} color={RED} /></span>
            </div>
          </H>
          <Stage>
            <Mini from={1} count={12} y={530} t={w(5, 'ten', 1)} />
            <G t={w(5, 'ten', 1)}>
              <path d="M222 515 L222 490 L1450 490 L1450 515" stroke={RED} strokeWidth={6} fill="none" strokeDasharray="16 10" />
              <Lbl x={836} y={452} text="block of 10?" color={RED} size={52} />
            </G>
            <G t={w(5, 'twelve')}>
              <path d="M222 637 L222 662 L1698 662 L1698 637" stroke={STROKE.win} strokeWidth={7} fill="none" />
              <Lbl x={960} y={710} text="the pattern is 12 long" color="#0a8f5e" size={60} />
            </G>
          </Stage>
        </>
      )}
      {f >= end && (
        <>
          <Duel y={220} t={end} />
          <Box x={270} y={410} w={660} t={w(6, 'dividing')} border={V6} size={56}>
            <span style={{ color: V6 }}>÷ 6 leaves more</span>
            <div style={{ fontSize: 140, color: '#0a8f5e', opacity: ease(f, w(6, 'forty nine'), 8) }}>49</div>
            <div style={{ fontSize: 56, color: C.muted }}>times</div>
          </Box>
          <Box x={990} y={410} w={660} t={w(6, 'dividing', 1)} border={A4} size={56}>
            <span style={{ color: A4 }}>÷ 4 leaves more</span>
            <div style={{ fontSize: 140, opacity: ease(f, w(6, 'sixteen'), 8) }}>16</div>
            <div style={{ fontSize: 56, color: C.muted, opacity: ease(f, w(6, 'twice'), 8) }}>8 blocks × 2</div>
          </Box>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const VSTRIP = { a: 5, b: 3, cols: 15, x0: 350, pitch: 100 };
const vx = (i: number) => 350 + 100 * i + 46;
const Variant: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  return (
    <>
      <VCard />
      <Duel y={705} t={w(0, 'remainder')} a={5} b={3} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Duel y={705} a={5} b={3} />
    <Countdown scene={scene} seconds={5} x={1600} y={430} tick={TICK} />
  </>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const winT: Record<number, number> = {
    3: w(1, 'three'), 4: w(1, 'four'), 6: w(1, 'six'), 7: w(1, 'seven'), 8: w(1, 'eight'),
    9: w(1, 'nine'), 12: w(1, 'twelve'), 13: w(1, 'thirteen'), 14: w(1, 'fourteen'),
  };
  const rest = w(1, 'nine per');
  const l3 = w(2, 'three');
  const l4 = w(3, 'three');
  const total = w(4, 'twenty nine');
  const pulse = (n: number) => {
    if (f >= l4) return n === 3 ? l4 : n === 4 ? w(3, 'four') : NEVER;
    return winT[n] ?? NEVER;
  };
  return (
    <>
      <Confetti x={1500} y={780} start={total} seed={11} />
      <Stage>
        <Strip {...VSTRIP} y={300} nT={() => -100} aT={(n) => w(0, 'fifteen') + n * 4} bT={(n) => w(0, 'five threes') + n * 3} vT={(n) => winT[n] ?? rest} pulse={pulse} />
        {rng(5).map((i) => <Chip key={i} x={vx(i)} y={200} t={w(2, 'forty six') + i * 5} cw={92} text={String(46 + i)} win={i === 2 ? l4 : i === 3 ? w(3, 'four') : NEVER} />)}
      </Stage>
      <H t={w(0, 'three fives')} out={l3}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 165, textAlign: 'center' }}><Tex tex="15=3\times5=5\times3" size={76} /></div>
      </H>
      <Tag y={755} t={w(1, 'nine per')} out={w(2, 'forty five')} size={64} color="#0a8f5e">9 wins per block</Tag>
      <H t={w(2, 'forty five')} out={w(3, 'twenty seven')}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 740, textAlign: 'center' }}>
          <Tex tex="1\text{ to }45:\ \ 3\times9" size={64} />
          <span style={{ opacity: ease(f, w(2, 'twenty seven'), 8) }}><Tex tex="\;=27" size={64} color="#0a8f5e" /></span>
        </div>
      </H>
      <H t={w(3, 'twenty seven')}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 725, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Tex tex="27+2" size={96} />
          <span style={{ opacity: ease(f, total, 8) }}><Tex tex="=29" size={112} color="#0a8f5e" /></span>
        </div>
      </H>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  return (
    <>
      <Stage><Strip y={250} /></Stage>
      <Tag y={160} t={w(0, 'one full')} size={60}>one full block, counted carefully</Tag>
      <Box x={320} y={720} w={600} t={w(1, 'every')} border={V6} size={56}>× every full block</Box>
      <Box x={980} y={720} w={620} t={w(1, 'leftover')} border={A4} size={56}>+ the leftover part</Box>
      <SignOff start={w(2, 'keep')} text="Keep dividing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-strip': SolStrip,
  'sol1-repeat': SolRepeat,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two remainders in a duel. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Remainder', <span key="w" style={{ color: V6 }}>Race</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 640 }}>
      {[['n ÷ 6', V6], ['n ÷ 4', A4]].map(([t, c], i) => (
        <div key={t} style={{ display: 'contents' }}>
          {i === 1 && <div style={{ fontSize: 88, fontWeight: 900, color: INK, lineHeight: 1 }}>VS</div>}
          <div style={{ width: 600, boxSizing: 'border-box', background: C.card, border: `8px solid ${c}`, borderRadius: 36, padding: '16px 0', textAlign: 'center', fontSize: 108, fontWeight: 900, color: c, lineHeight: 1.1 }}>
            {t}
            <div style={{ fontSize: 56, color: C.muted }}>remainder ?</div>
          </div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);
