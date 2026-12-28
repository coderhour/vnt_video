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

export const SLUG = '2026-12-28-three-dice-twelve-divides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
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
/** Shorthand: frame a phrase starts (+ off), the nth time it occurs. */
const pw = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => wf(s, i, phrase, 0, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // factor of 3
const AMB = C.amber; // factor of 4 / 2
const RED = C.red; // misses and wrong choices only
const OK = C.green; // rolls that work only
const GRN = C.primary;
const PX = 1520; // centre of the right work panel (x 1180-1860)

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const pillCss = (color: string, soft: boolean, size: number): React.CSSProperties => ({
  display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff',
  border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)',
});
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), ...pillCss(color, soft, size) }}>{children}</div>
  );
};
/** A chip that flies from one centre to another and is gone on arrival (the target shows its own copy). */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; color: string; soft?: boolean; children: React.ReactNode }> = ({
  from, to, start, dur = 26, color, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, transform: 'translate(-50%, -50%)', ...pillCss(color, soft, 48) }}>{children}</div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A dashed (or filled) slot box. */
const Slot: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = C.muted, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px ${children ? 'solid' : 'dashed'} ${color}`, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
      fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

// ---------- dice ----------
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
type Bd = 'p' | 'a'; // purple "3" / amber "2" factor badges
const BD: Record<number, Bd[]> = { 2: ['a'], 3: ['p'], 4: ['a', 'a'], 6: ['p', 'a'] };

const Die: React.FC<{ x: number; y: number; size: number; face: number; start?: number; end?: number; badges?: Bd[]; badgeAt?: number; cross?: number; ring?: string; tilt?: number }> = ({
  x, y, size, face, start = 0, end = INF, badges = [], badgeAt = INF, cross = INF, ring, tilt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const cr = ease(f, cross, 10);
  const d = Math.max(40, size * 0.42);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.17, background: '#fff', border: `4px solid ${ring ?? C.ink}`,
      opacity: p * (1 - ease(f, end - 7, 7)) * (1 - 0.55 * cr), transform: `translateY(${(1 - p) * -40}px) rotate(${tilt}deg) scale(${0.85 + 0.15 * Math.min(1.1, pop(f, start))})`, boxShadow: ring ? `0 0 0 6px ${ring}33, 0 4px 14px rgba(30,40,80,0.10)` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {face === 0 ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: C.muted }}>?</div>
      ) : (
        PIPS[face].map((k) => (
          <div key={k} style={{ position: 'absolute', left: size * (0.25 + 0.25 * (k % 3)) - size * 0.075 - 4, top: size * (0.25 + 0.25 * Math.floor(k / 3)) - size * 0.075 - 4, width: size * 0.15, height: size * 0.15, borderRadius: '50%', background: C.ink }} />
        ))
      )}
      {badges.map((b, i) => {
        const s = pop(f, badgeAt + i * 6);
        if (f < badgeAt) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: size - d * 0.75 - i * d * 0.95, top: -d * 0.72, width: d, height: d, borderRadius: '50%', background: b === 'p' ? VIO : AMB, color: '#fff', border: '3px solid #fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.62, fontWeight: 900, transform: `scale(${s})` }}>{b === 'p' ? 3 : 2}</div>
        );
      })}
      {cr > 0 && (
        <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: -4, top: -4, overflow: 'visible' }}>
          <path d="M10 10 L90 90 M90 10 L10 90" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cr} />
        </svg>
      )}
    </div>
  );
};

/** n dice with "×" between them, centred on cx. */
const DiceRow: React.FC<{ cx: number; y: number; size: number; gap: number; faces: number[]; start?: number; end?: number; times?: boolean; badge0?: [Bd[], number] }> = ({ cx, y, size, gap, faces, start = 0, end = INF, times = true, badge0 }) => {
  const f = useCurrentFrame();
  const n = faces.length;
  const x0 = cx - (n * size + (n - 1) * gap) / 2;
  const on = f >= start && f < end;
  return (
    <>
      {faces.map((d, i) => <Die key={i} x={x0 + i * (size + gap)} y={y} size={size} face={d} start={start} end={end} tilt={d === 0 ? Math.sin(f / 5 + i * 2) * 5 : 0} badges={i === 0 && badge0 ? badge0[0] : []} badgeAt={badge0?.[1] ?? INF} />)}
      {times && on && faces.slice(1).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + (i + 1) * size + i * gap, top: y, width: gap, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.4), fontWeight: 900, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>×</div>
      ))}
    </>
  );
};

/** The faces 1-6 in a row; `cross` / `badge` = frames per face. */
const Faces: React.FC<{ x: number; y: number; size?: number; faces?: number[]; start: number; end?: number; badgeAt?: Record<number, number>; badgeSet?: Record<number, Bd[]>; cross?: Record<number, number>; ring?: Record<number, [number, string]> }> = ({
  x, y, size = 90, faces = [1, 2, 3, 4, 5, 6], start, end = INF, badgeAt = {}, badgeSet = BD, cross = {}, ring = {},
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {faces.map((d, k) => (
        <Die key={d} x={x + k * (size + 20)} y={y} size={size} face={d} start={start + k * 3} end={end} badges={badgeSet[d] ?? []} badgeAt={badgeAt[d] ?? INF} cross={cross[d] ?? INF}
          ring={ring[d] && f >= ring[d][0] ? ring[d][1] : undefined} />
      ))}
    </>
  );
};

// ---------- Venn ----------
const RX = 200, RY = 190, RW = 920, RH = 600;
const LC = [520, 480], RC = [800, 480], RR = 230;
type Tot = [string, number] | undefined;
const Venn: React.FC<{
  left: string; right: string; circAt?: number; labAt?: [number, number]; lensTint?: number; lensName?: string; t3?: Tot; t4?: Tot; lens?: Tot; pulse?: [number, number];
  redAt?: number; greenAt?: number; greenTxt?: string; end?: number; all?: boolean; cl?: string; cr?: string;
}> = ({ left, right, circAt = -100, labAt = [-100, -100], lensTint = INF, lensName, t3, t4, lens, pulse, redAt = INF, greenAt = INF, greenTxt, end = INF, all = true, cl = VIO, cr = AMB }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = 1 - ease(f, end - 8, 8);
  const draw = ease(f, circAt, 24);
  const pu = pulse && f >= pulse[0] && f < pulse[1] ? 0.5 + 0.5 * Math.sin((f - pulse[0]) / 4) : 0;
  const lt = Math.max(ease(f, lensTint, 14) * 0.3, pu * 0.5);
  const red = ease(f, redAt, 14);
  const grn = ease(f, greenAt, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <clipPath id="vl"><circle cx={LC[0]} cy={LC[1]} r={RR} /></clipPath>
          <mask id="vm"><rect x={RX} y={RY} width={RW} height={RH} fill="#fff" /><circle cx={LC[0]} cy={LC[1]} r={RR} fill="#000" /><circle cx={RC[0]} cy={RC[1]} r={RR} fill="#000" /></mask>
        </defs>
        <rect x={RX} y={RY} width={RW} height={RH} rx={28} fill="#fff" stroke={C.line} strokeWidth={5} opacity={ease(f, circAt - 6, 10)} />
        <rect x={RX} y={RY} width={RW} height={RH} rx={28} fill={OK} opacity={0.22 * grn} mask="url(#vm)" />
        <g opacity={0.2 * red}><circle cx={LC[0]} cy={LC[1]} r={RR} fill={RED} /><circle cx={RC[0]} cy={RC[1]} r={RR} fill={RED} /></g>
        <circle cx={RC[0]} cy={RC[1]} r={RR} fill={cr} opacity={lt} clipPath="url(#vl)" />
        <circle cx={LC[0]} cy={LC[1]} r={RR} fill="none" stroke={cl} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${LC[0]} ${LC[1]})`} />
        <circle cx={RC[0]} cy={RC[1]} r={RR} fill="none" stroke={cr} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${RC[0]} ${RC[1]})`} />
        {lensName && <path d="M660 728 L660 600 M644 620 L660 598 L676 620" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, lensTint, 10) * (1 - ease(f, greenAt - 7, 7))} />}
      </svg>
      {all && <Lbl x={RX + 20} y={RY + 12} start={circAt} center={false} size={48} color={C.muted}>216 rolls</Lbl>}
      <Lbl x={425} y={128} start={labAt[0]} size={48} color={cl}>{left}</Lbl>
      <Lbl x={900} y={128} start={labAt[1]} size={48} color={cr}>{right}</Lbl>
      {lensName && <Lbl x={660} y={726} start={lensTint} end={greenAt} size={48} color={C.ink}>{lensName}</Lbl>}
      {t3 && <Chip x={500} y={222} start={t3[1]} color={cl} size={48}>{t3[0]}</Chip>}
      {t4 && <Chip x={820} y={222} start={t4[1]} color={cr} size={48}>{t4[0]}</Chip>}
      {lens && <Chip x={660} y={480} start={lens[1]} color={C.ink} size={48}>{lens[0]}</Chip>}
      {greenTxt && f >= greenAt && <Lbl x={1010} y={690} start={greenAt + 6} size={64} color={OK} weight={900}>{greenTxt}</Lbl>}
    </div>
  );
};
const VT3: [number, number] = [500, 222], VT4: [number, number] = [820, 222], VLENS: [number, number] = [660, 480];

/** Small unlabeled Venn for the traps and recap; each part lights at its frame. */
const MiniVenn: React.FC<{ x: number; y: number; start: number; rect?: number; l?: number; r?: number; lens?: number; lc?: string }> = ({ x, y, start, rect = INF, l = INF, r = INF, lens = INF, lc }) => {
  const f = useCurrentFrame();
  const a = (s: number) => ease(f, s, 12);
  return (
    <svg width={460} height={300} viewBox="0 0 460 300" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), overflow: 'visible' }}>
      <defs><clipPath id="ml"><circle cx={165} cy={150} r={100} /></clipPath></defs>
      <rect x={5} y={5} width={450} height={290} rx={20} fill={OK} fillOpacity={0.12 * a(rect)} stroke={C.line} strokeWidth={5} />
      <circle cx={165} cy={150} r={100} fill={lc ?? VIO} fillOpacity={0.25 * a(l)} stroke={VIO} strokeWidth={7} />
      <circle cx={295} cy={150} r={100} fill={AMB} fillOpacity={0.25 * a(r)} stroke={AMB} strokeWidth={7} />
      <circle cx={295} cy={150} r={100} fill={C.ink} fillOpacity={0.25 * a(lens)} clipPath="url(#ml)" />
    </svg>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three fair 6-sided dice')}, each numbered 1 through 6, are rolled. What is the probability that the {mk(m2, 'product')} of the three numbers rolled is {mk(m3, 'divisible by 12')}?
    </div>
  );
};
const CH = [T`\dfrac{91}{216}`, T`\dfrac{95}{216}`, T`\dfrac{133}{216}`, T`\dfrac{5}{8}`, T`\dfrac{19}{27}`];
/** ring = [choiceIndex, fromFrame, toFrame] red outline; greenAt = check on A. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; ring?: [number, number, number][]; greenAt?: number; start?: number }> = ({ x, y, size, ring = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 0 && f >= greenAt;
        const red = ring.some(([k, a, b]) => k === i && f >= a && f < b);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.04, gp)})` }}>
            <span>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size + 8} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** The intro's two equal cards. */
const Cards: React.FC<{ y: number; h?: number; rightAt: number; litLeft?: number; end?: number }> = ({ y, h = 170, rightAt, litLeft = INF, end = INF }) => {
  const f = useCurrentFrame();
  const lit = ease(f, litLeft, 12);
  const card = (cx: number, txt: string, on: number, glow: number) => (
    <div style={{ position: 'absolute', left: cx - 320, top: y, width: 640, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${glow > 0.5 ? GRN : C.line}`, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: h > 140 ? 52 : 48, fontWeight: 900, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.15, boxShadow: glow > 0.5 ? `0 0 0 8px ${C.primarySoft}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, on, 10) * (1 - ease(f, end - 7, 7)) }}>{txt}</div>
  );
  return <>{card(600, 'at least one 6', -100, lit)}{card(1320, 'product is a\nmultiple of 12', rightAt, 0)}</>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1);
  return (
    <>
      <DiceRow cx={960} y={300} size={200} gap={100} faces={[0, 0, 0]} times={false} />
      <Cards y={650} rightAt={l1} />
      <Lbl x={960} y={705} start={pw(scene, 1, 'twelve')} size={96} color={C.muted} weight={900}>?</Lbl>
      <Chip x={960} y={578} start={pw(scene, 1, 'twelve')} color={GRN} size={56}>Guess now!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={160} w={1800} sz={56} m1={at(scene, 1)} m2={pw(scene, 2, 'product')} m3={pw(scene, 2, 'divisible')} />
    <ChoiceRow x={364} y={600} size={56} start={4} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1);
  return (
    <>
      <Win to={l1}>
        <DiceRow cx={960} y={170} size={150} gap={90} faces={[3, 4, 5]} />
        <Eq x={960} y={400} start={pw(scene, 0, 'sixty')} size={84} tex={T`3 \times 4 \times 5 = 60 = 5 \times 12`} />
        <Chip x={960} y={600} start={pw(scene, 0, 'counts')} color={OK} size={64}>✓ counts</Chip>
      </Win>
      <Win from={l1}>
        <DiceRow cx={960} y={170} size={150} gap={90} faces={[6, 1, 1]} start={l1} />
        <Eq x={960} y={400} start={wf(scene, 1, 'is six', 1)} size={84} tex={T`6 \times 1 \times 1 = 6`} />
        <Chip x={960} y={600} start={pw(scene, 1, 'miss')} color={RED} size={64}>✗ miss</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1284} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Needs: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const strip: [number[], number][] = [[[3, 4, 5], 400], [[6, 6, 1], 960], [[2, 2, 3], 1520]];
  return (
    <>
      <Win to={l1}>
        <Eq x={960} y={300} start={pw(scene, 0, 'six')} size={110} tex={T`6 \times 6 \times 6 \phantom{{}= 216}`} />
        <Eq x={960} y={300} start={pw(scene, 0, 'two hundred sixteen')} size={110} tex={T`\phantom{6 \times 6 \times 6} {}= 216`} />
        <Lbl x={960} y={480} start={pw(scene, 0, 'rolls')} size={56} color={C.muted}>all the rolls</Lbl>
      </Win>
      <Win from={l1} to={l3}>
        <Eq x={960} y={170} start={l1} size={90} tex={T`12 = 3 \times 4`} />
        <div style={{ position: 'absolute', left: 280, top: 320, width: 560, height: 150, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: '#fff', borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(useCurrentFrame(), pw(scene, 1, 'factor'), 10) }}>factor of 3</div>
        <Lbl x={960} y={357} start={pw(scene, 1, 'and')} size={64}>AND</Lbl>
        <div style={{ position: 'absolute', left: 1080, top: 320, width: 560, height: 150, boxSizing: 'border-box', border: `6px solid ${AMB}`, background: '#fff', borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: AMB, opacity: ease(useCurrentFrame(), pw(scene, 1, 'factor of four'), 10) }}>factor of 4</div>
      </Win>
      <Win from={l2} to={l3}>
        {strip.map(([fs, cx], i) => <DiceRow key={i} cx={cx} y={560} size={100} gap={50} faces={fs} start={l2 + 6 + i * 12} />)}
        <Lbl x={960} y={720} start={pw(scene, 2, 'count')} size={60} color={C.muted}>Lots of ways. Count the misses!</Lbl>
      </Win>
      <Venn left="no factor of 3" right="no factor of 4" circAt={pw(scene, 3, 'miss')} labAt={[pw(scene, 3, 'no factor of three'), pw(scene, 3, 'no factor of four')]} lensTint={pw(scene, 3, 'neither')} lensName="in both groups" />
      {([[[1, 4, 5], 'no factor of three', VIO, '20: no factor of 3'], [[1, 3, 6], 'no factor of four', AMB, '18: no factor of 4'], [[1, 2, 5], 'neither', C.ink, '10: neither one']] as [number[], string, string, string][]).map(([fs, cue, col, txt], k) => (
        <Win key={k} from={pw(scene, 3, cue)}>
          <DiceRow cx={PX} y={200 + k * 210} size={90} gap={50} faces={fs} />
          <Lbl x={PX} y={302 + k * 210} start={0} size={52} color={col}>{txt}</Lbl>
        </Win>
      ))}
    </>
  );
};

const No3: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1);
  const n64 = pw(scene, 1, 'sixty four');
  const x0 = 1200;
  return (
    <>
      <Venn left="no factor of 3" right="no factor of 4" lensTint={-100} lensName="in both groups" t3={['64', n64 + 4 + 22]} />
      <Lbl x={PX} y={200} start={0} size={52} color={VIO}>3 and 6 bring a 3</Lbl>
      <Faces x={x0} y={340} start={pw(scene, 0, 'only')} badgeAt={{ 3: pw(scene, 0, 'three'), 6: pw(scene, 0, 'six') }} badgeSet={{ 3: ['p'], 6: ['p'] }}
        cross={{ 3: pw(scene, 0, "they're"), 6: pw(scene, 0, 'out') }} ring={{ 1: [l1, GRN], 2: [l1, GRN], 4: [l1, GRN], 5: [l1, GRN] }} />
      <Eq x={PX} y={520} start={n64} size={84} tex={T`4 \times 4 \times 4 = 64`} />
      <Fly from={[PX, 560]} to={VT3} start={n64 + 4} dur={22} color={VIO}>64</Fly>
    </>
  );
};

const No4: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4), l5 = at(scene, 5);
  const f = useCurrentFrame();
  const bset: Record<number, Bd[]> = { 2: ['a'], 4: ['a', 'a'], 6: ['a'] };
  const SX = [1300, 1470, 1640]; // spot centres
  const tbl = [1, 3, 5];
  const sp0 = pw(scene, 4, 'three spots');
  const spot = f < sp0 + 8 ? 0 : f < sp0 + 22 ? 1 : 2;
  const flip = f >= pw(scene, 4, 'two faces') ? 6 : 2;
  const n81 = pw(scene, 5, 'eighty one');
  return (
    <>
      <Venn left="no factor of 3" right="no factor of 4" lensTint={-100} lensName="in both groups" t3={['64', -100]} t4={['81', n81 + 12 + 26]} />
      <Win to={l3}>
        <Eq x={PX} y={185} start={0} size={72} tex={T`4 = 2 \times 2`} />
        <Slot x={PX - 150} y={290} w={130} h={110} start={wf(scene, 0, 'two times two')} color={AMB} />
        <Slot x={PX + 20} y={290} w={130} h={110} start={wf(scene, 0, 'two times two', 2)} color={AMB} />
        <Faces x={1200} y={460} start={l1 + 6} badgeAt={{ 2: pw(scene, 1, 'two', 12), 6: pw(scene, 1, 'six', 4), 4: pw(scene, 1, 'four') }} badgeSet={bset} />
        {[0, 1, 2].map((k) => <Slot key={k} x={1200 + k * 215} y={600} w={190} h={110} start={l2 + 4 + k * 6} color={C.ink}>1 3 5</Slot>)}
        <Eq x={PX} y={730} start={pw(scene, 2, 'twenty seven')} size={72} tex={T`3 \times 3 \times 3 = 27`} />
      </Win>
      <Win from={l3} to={l4}>
        <DiceRow cx={PX} y={230} size={130} gap={50} faces={[2, 3, 5]} start={l3} badge0={[['a'], pw(scene, 3, 'two')]} />
        <Eq x={PX} y={430} start={pw(scene, 3, 'two', 10)} size={72} tex={T`2 \times 3 \times 5 = 30`} />
        <Slot x={PX - 150} y={560} w={130} h={110} start={pw(scene, 3, 'or')} color={AMB}><span style={{ color: AMB }}>2</span></Slot>
        <Slot x={PX + 20} y={560} w={130} h={110} start={pw(scene, 3, 'or')} color={AMB} />
        <Lbl x={PX} y={700} start={pw(scene, 3, 'six')} size={52} color={C.muted}>or a 6 instead of the 2</Lbl>
      </Win>
      <Win from={l4} to={l5}>
        {SX.map((cx, k) => <Slot key={k} x={cx - 75} y={190} w={150} h={150} start={l4} color={C.line} />)}
        <Die x={SX[spot] - 55} y={210} size={110} face={flip} ring={AMB} badges={['a']} badgeAt={0} start={l4 + 4} />
        <Lbl x={PX} y={350} start={sp0 + 4} size={52} color={AMB}>3 spots</Lbl>
        <Lbl x={PX} y={410} start={pw(scene, 4, 'two faces')} size={52} color={AMB}>2 faces</Lbl>
        {tbl.map((r, i) => tbl.map((c, j) => (
          <div key={`${i}${j}`} style={{ position: 'absolute', left: 1200 + j * 90, top: 480 + i * 78, width: 84, height: 72, boxSizing: 'border-box', border: `3px solid ${C.line}`, borderRadius: 12, background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, pw(scene, 4, 'nine') + (i * 3 + j) * 2, 8) }}>{`${r},${c}`}</div>
        )))}
        <Lbl x={1490} y={560} start={pw(scene, 4, 'pairs')} size={52} color={C.ink} center={false}>9 odd pairs</Lbl>
        <Eq x={PX} y={730} start={pw(scene, 4, 'fifty four')} size={60} tex={T`3 \times 2 \times 9 = 54`} />
      </Win>
      <Win from={l5}>
        <Eq x={PX} y={300} start={n81} size={90} tex={T`27 + 54 = 81`} />
      </Win>
      <Fly from={[PX, 345]} to={VT4} start={n81 + 12} color={AMB}>81</Fly>
    </>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4), l5 = at(scene, 5);
  const f = useCurrentFrame();
  const fl = pw(scene, 1, 'we counted'); // both copies fly into the lens
  const t3 = pw(scene, 2, 'threes'), t6 = pw(scene, 2, 'sixes'), t4 = pw(scene, 2, 'fours');
  const sp0 = pw(scene, 4, 'three spots');
  const sp = f < sp0 + 8 ? 0 : f < sp0 + 22 ? 1 : 2;
  const e20 = pw(scene, 5, 'twenty');
  const SX = [1300, 1470, 1640];
  const o2 = [1, 5];
  return (
    <>
      <Venn left="no factor of 3" right="no factor of 4" lensTint={-100} lensName="in both groups" t3={['64', -100]} t4={['81', -100]} pulse={[0, l1]} lens={['20', e20 + 12 + 26]} />
      <Win to={l1}>
        <Eq x={PX} y={230} start={pw(scene, 0, 'sixty four')} size={84} tex={T`64 + 81 = \;?`} />
        <Chip x={PX} y={430} start={pw(scene, 0, 'careful')} color={RED} size={72}>Careful!</Chip>
      </Win>
      <Win from={l1} to={l2}>
        <DiceRow cx={PX} y={180} size={120} gap={40} faces={[1, 2, 5]} start={l1} times={false} />
        <Eq x={PX} y={350} start={pw(scene, 1, 'ten')} size={72} tex={T`1 \times 2 \times 5 = 10`} />
        <Lbl x={PX} y={470} start={pw(scene, 1, 'counted')} size={56} color={RED}>counted twice</Lbl>
      </Win>
      <Fly from={VT3} to={VLENS} start={fl} dur={24} color={VIO}>1, 2, 5</Fly>
      <Fly from={VT4} to={VLENS} start={fl} dur={24} color={AMB}>1, 2, 5</Fly>
      {f >= fl + 24 && f < l2 && <Chip x={660} y={480} start={fl + 24} color={RED} size={40}>1, 2, 5</Chip>}
      <Win from={l2}>
        <Faces x={1200} y={210} start={l2} badgeAt={{ 3: t3, 6: t6, 4: t4 }} badgeSet={{ 3: ['p'], 6: ['p'], 4: ['a', 'a'] }} cross={{ 3: t3 + 14, 6: t6 + 14, 4: t4 + 25 }} />
      </Win>
      <Win from={l2} to={l3}>
        <Lbl x={PX} y={370} start={pw(scene, 2, 'a four')} size={52} color={RED} w={640}>a 4 brings 2 × 2 already</Lbl>
      </Win>
      <Win from={l3} to={l4}>
        {[0, 1, 2].map((k) => <Slot key={k} x={1200 + k * 215} y={370} w={190} h={110} start={l3 + 4 + k * 6} color={C.ink}>1 5</Slot>)}
        <Eq x={PX} y={510} start={pw(scene, 3, 'eight')} size={72} tex={T`2 \times 2 \times 2 = 8`} />
      </Win>
      <Win from={l4} to={l5}>
        {SX.map((cx, k) => <Slot key={k} x={cx - 75} y={370} w={150} h={150} start={l4} color={C.line} />)}
        <Die x={SX[sp] - 55} y={390} size={110} face={2} ring={AMB} badges={['a']} badgeAt={0} start={l4 + 4} />
        <Lbl x={PX} y={525} start={sp0} size={52} color={AMB}>3 spots</Lbl>
        {o2.map((r, i) => o2.map((c, j) => (
          <div key={`${i}${j}`} style={{ position: 'absolute', left: 1200 + j * 100, top: 610 + i * 90, width: 90, height: 80, boxSizing: 'border-box', border: `3px solid ${C.line}`, borderRadius: 12, background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, pw(scene, 4, 'four odd pairs') + (i * 2 + j) * 3, 8) }}>{`${r},${c}`}</div>
        )))}
        <Lbl x={1560} y={620} start={pw(scene, 4, 'pairs')} size={52} center={false}>4 pairs</Lbl>
        <Eq x={1690} y={730} start={pw(scene, 4, 'twelve')} size={60} tex={T`3 \times 4 = 12`} />
      </Win>
      <Win from={l5}>
        <Eq x={PX} y={500} start={e20} size={84} tex={T`8 + 12 = 20`} />
        <Chip x={PX} y={680} start={pw(scene, 5, 'take')} color={RED} size={64}>− 20</Chip>
      </Win>
      <Fly from={[PX, 545]} to={VLENS} start={e20 + 12} color={C.ink}>20</Fly>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2);
  const n91 = pw(scene, 1, 'ninety one');
  const f91 = pw(scene, 2, 'ninety one');
  return (
    <>
      <Venn left="no factor of 3" right="no factor of 4" lensTint={-100} lensName="in both groups" t3={['64', -100]} t4={['81', -100]} lens={['20', -100]} redAt={pw(scene, 0, 'misses')} greenAt={n91} greenTxt="91" end={l2} />
      <Win to={l2}>
        <Eq x={PX} y={230} start={pw(scene, 0, 'sixty four')} size={64} tex={T`64 + 81 - 20 \phantom{{}= 125}`} />
        <Eq x={PX} y={230} start={pw(scene, 0, 'one hundred')} size={64} tex={T`\phantom{64 + 81 - 20} {}= 125`} />
        <Lbl x={PX} y={320} start={pw(scene, 0, 'misses')} size={56} color={RED}>125 misses</Lbl>
        <Eq x={PX} y={440} start={n91} size={72} tex={T`216 - 125 = 91`} />
        <Eq x={PX} y={600} start={pw(scene, 1, 'probability')} size={84} tex={T`P =\; \boxed{\phantom{000}}`} />
      </Win>
      <Win from={l2}>
        <Eq x={960} y={140} start={f91 + 4} size={160} tex={T`\dfrac{91}{216}`} color={OK} />
        <ChoiceRow x={325} y={640} size={56} greenAt={pw(scene, 2, 'choice')} />
        <Confetti x={960} y={300} start={pw(scene, 2, 'choice')} seed={7} />
      </Win>
      <Chime start={Math.min(scene.frames - 20, lineEnd(scene, 2))} />
    </>
  );
};

// ---------- solution 2 ----------
const Sixes: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const f = useCurrentFrame();
  const SX = [1090, 1260, 1430];
  const tbl = [1, 3, 5];
  const t42 = pw(scene, 4, 'three spots');
  const spot = f < t42 + 10 ? 0 : f < t42 + 22 ? 1 : 2;
  return (
    <>
      <Cards y={150} h={140} rightAt={-100} litLeft={pw(scene, 0, 'at least')} />
      <Chip x={600} y={360} start={pw(scene, 2, 'ninety one')} color={C.ink} size={56}>91 rolls</Chip>
      <Chip x={1320} y={360} start={pw(scene, 2, 'ninety one', 0, 1)} color={C.ink} size={56}>91 rolls</Chip>
      <DiceRow cx={960} y={470} size={150} gap={90} faces={[0, 6, 0]} times={false} end={l1} />
      <Win from={l1} to={l2}>
        {[0, 1, 2].map((k) => <Slot key={k} x={320 + k * 420} y={450} w={360} h={120} start={l1 + 6 + k * 8} color={C.ink}>1 2 3 4 5</Slot>)}
        <Eq x={960} y={640} start={pw(scene, 1, 'one hundred twenty five')} size={80} tex={T`5 \times 5 \times 5 = 125`} />
        <Lbl x={960} y={750} start={pw(scene, 1, 'no six')} size={52} color={C.muted}>no 6 at all</Lbl>
      </Win>
      <Win from={l2} to={l3}>
        <Eq x={960} y={470} start={pw(scene, 2, 'ninety one')} size={80} tex={T`216 - 125 = 91`} />
        <Lbl x={960} y={580} start={pw(scene, 2, 'same')} size={56} color={C.ink}>same rolls?</Lbl>
        <Chip x={960} y={720} start={pw(scene, 2, 'not quite')} color={AMB} size={60}>not quite</Chip>
      </Win>
      <Win from={l3} to={l4}>
        <Die x={250} y={490} size={200} face={6} badges={['p', 'a']} badgeAt={pw(scene, 3, 'three')} start={l3} />
        <div style={{ position: 'absolute', left: 620, top: 440, width: 560, height: 130, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: '#fff', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, pw(scene, 3, 'three', 8), 10) }}>factor of 3 <span style={{ color: OK }}>✓</span></div>
        <div style={{ position: 'absolute', left: 620, top: 620, width: 560, height: 130, boxSizing: 'border-box', border: `6px solid ${AMB}`, background: '#fff', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 52, fontWeight: 900, color: AMB, opacity: ease(f, pw(scene, 3, 'two'), 10) }}>
          factor of 4
          <span style={{ width: 54, height: 54, borderRadius: 14, background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>2</span>
          <span style={{ width: 54, height: 54, borderRadius: 14, border: `4px dashed ${AMB}`, boxSizing: 'border-box' }} />
        </div>
        <Lbl x={1520} y={620} start={pw(scene, 3, 'one more')} size={52} color={AMB}>one 2 still missing</Lbl>
      </Win>
      <Win from={l4} to={t42}>
        <DiceRow cx={480} y={440} size={120} gap={40} faces={[6, 3, 5]} start={l4} times={false} />
        <Eq x={480} y={600} start={pw(scene, 4, 'six')} size={64} tex={T`6 \times 3 \times 5 = 90`} />
        <Chip x={480} y={730} start={pw(scene, 4, 'misses')} color={RED} size={60}>✗ miss</Chip>
      </Win>
      <Win from={t42}>
        {SX.map((cx, k) => <Slot key={k} x={cx - 70} y={430} w={140} h={140} start={t42} color={C.line} />)}
        <Die x={SX[spot] - 50} y={450} size={100} face={6} ring={VIO} badges={['p', 'a']} badgeAt={0} start={t42 + 3} />
        {tbl.map((r, i) => tbl.map((c, j) => (
          <div key={`${i}${j}`} style={{ position: 'absolute', left: 1600 + j * 85, top: 430 + i * 75, width: 80, height: 70, boxSizing: 'border-box', border: `3px solid ${C.line}`, borderRadius: 12, background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, pw(scene, 4, 'nine') + (i * 3 + j) * 2, 8) }}>{`${r},${c}`}</div>
        )))}
        <Lbl x={1725} y={665} start={pw(scene, 4, 'pairs')} size={48} color={C.muted}>odd pairs</Lbl>
        <Eq x={1260} y={640} start={pw(scene, 4, 'twenty seven')} size={64} tex={T`3 \times 9 = 27`} />
      </Win>
      <Chip x={600} y={500} start={pw(scene, 4, 'rolls leave')} color={RED} size={56}>− 27 rolls</Chip>
    </>
  );
};

const Join: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4), l5 = at(scene, 5);
  const f = useCurrentFrame();
  const still = pw(scene, 4, 'is still');
  const orders = ['1, 3, 4', '1, 4, 3', '3, 1, 4', '3, 4, 1', '4, 1, 3', '4, 3, 1'];
  const orders2 = ['3, 3, 4', '3, 4, 3', '4, 3, 3'];
  return (
    <>
      <Cards y={150} h={140} rightAt={-100} litLeft={-100} />
      <Chip x={420} y={340} start={-100} end={still} color={C.ink} size={56}>91</Chip>
      <Chip x={600} y={340} start={-100} end={still} color={RED} size={56}>− 27</Chip>
      <Chip x={1320} y={340} start={-100} color={C.ink} size={56}>91</Chip>
      <Chip x={790} y={340} start={pw(scene, 3, 'twenty seven', 0, 2) + 24} end={still} color={OK} size={56}>+ 27</Chip>
      <Chip x={600} y={340} start={still} color={C.ink} size={56}>91</Chip>
      <Win to={l1}>
        <Lbl x={960} y={430} start={0} size={64} color={C.ink}>no 6, but it works</Lbl>
        <Chip x={560} y={600} start={pw(scene, 0, 'a four')} color={C.ink} soft size={60}>3 and 4</Chip>
        <Chip x={1180} y={600} start={pw(scene, 0, 'two twos')} color={C.ink} soft size={60}>3 and 2 and 2</Chip>
      </Win>
      <Win from={l1} to={l2}>
        {[[1], [2], [5]].map(([z], k) => <DiceRow key={k} cx={330} y={420 + k * 105} size={80} gap={30} faces={[3, 4, z]} start={pw(scene, 1, ['one', 'two', 'five'][k])} times={false} />)}
        {[0, 1, 2].map((k) => <Lbl key={k} x={640} y={434 + k * 105} start={pw(scene, 1, 'six orders', k * 10)} center={false} size={48} color={C.muted}>6 orders</Lbl>)}
        {orders.map((o, k) => <Chip key={k} x={1060 + (k % 3) * 250} y={460 + Math.floor(k / 3) * 105} start={pw(scene, 1, 'six orders') + k * 8} color={C.ink} soft size={48}>{o}</Chip>)}
        <Eq x={960} y={730} start={pw(scene, 1, 'eighteen')} size={72} tex={T`3 \times 6 = 18`} />
      </Win>
      <Win from={l2} to={l3}>
        {[[3, 3, 4], [3, 4, 4], [3, 2, 2]].map((fs, k) => <DiceRow key={k} cx={330} y={420 + k * 105} size={80} gap={30} faces={fs} start={pw(scene, 2, ['three three four', 'three four four', 'three two two'][k])} times={false} />)}
        {[0, 1, 2].map((k) => <Lbl key={k} x={640} y={434 + k * 105} start={pw(scene, 2, 'three orders', k * 10)} center={false} size={48} color={C.muted}>3 orders</Lbl>)}
        {orders2.map((o, k) => <Chip key={k} x={1060 + k * 250} y={455} start={pw(scene, 2, 'three orders') + k * 10} color={C.ink} soft size={48}>{o}</Chip>)}
        <Eq x={960} y={730} start={pw(scene, 2, 'nine')} size={72} tex={T`3 \times 3 = 9`} />
      </Win>
      <Win from={l3} to={l4}>
        <Eq x={960} y={520} start={pw(scene, 3, 'twenty seven')} size={96} tex={T`18 + 9 = 27`} />
      </Win>
      <Fly from={[960, 570]} to={[790, 340]} start={pw(scene, 3, 'twenty seven', 0, 2)} dur={24} color={OK}>+ 27</Fly>
      <Win from={l4} to={l5}>
        <Eq x={960} y={500} start={pw(scene, 4, 'is still')} size={84} tex={T`91 - 27 + 27 = 91`} />
        <Chip x={960} y={352} start={pw(scene, 4, 'still')} color={OK} size={72}>=</Chip>
        {f >= pw(scene, 4, 'tie') && <Chip x={960} y={680} start={pw(scene, 4, 'tie')} color={OK} size={80}>It's a tie!</Chip>}
        <Confetti x={960} y={400} start={pw(scene, 4, 'tie')} seed={11} />
      </Win>
      <Win from={l5}>
        <Lbl x={960} y={520} start={l5} size={56} w={1500} color={C.ink}>Use it when one lucky face does most of the work.</Lbl>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const ring: [number, number, number][] = [[1, l[0], l[3]], [2, l[3], l[5]], [3, l[5], l[6]], [4, l[6], INF]];
  const Job: React.FC<{ x: number; y: number; start: number; color: string; mark?: '✓' | ''; plain?: boolean; children: React.ReactNode }> = ({ x, y, start, color, mark = '', plain = false, children }) => {
    const f = useCurrentFrame();
    if (f < start) return null;
    return (
      <div style={{ position: 'absolute', left: x, top: y, width: 520, height: 120, boxSizing: 'border-box', border: `6px solid ${color}`, background: '#fff', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 52, fontWeight: 900, color, opacity: ease(f, start, 10) }}>
        {children}
        {!plain && <span style={{ width: 56, height: 56, borderRadius: 14, boxSizing: 'border-box', border: `5px solid ${mark ? OK : color}`, background: mark ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>{mark}</span>}
      </div>
    );
  };
  const f = useCurrentFrame();
  const but = pw(scene, 2, 'but a');
  const four = pw(scene, 1, 'factor of four', 6);
  const sx = [pw(scene, 4, 'a three'), pw(scene, 4, 'just one'), pw(scene, 4, 'two')];
  const six1 = pw(scene, 4, 'six one one');
  return (
    <>
      <ChoiceRow x={420} y={140} size={48} ring={ring} />
      <Win to={l[1]}>
        <Eq x={960} y={380} start={pw(scene, 0, 'ninety five')} size={190} tex={T`\dfrac{95}{216}`} />
      </Win>
      <Win from={l[1]} to={but}>
        <Eq x={380} y={380} start={pw(scene, 1, 'three', 0, 0)} size={110} tex={T`\dfrac{19}{27}`} />
        <Eq x={600} y={410} start={pw(scene, 1, 'by')} size={90} tex={T`\times`} />
        <Eq x={820} y={380} start={four - 6} size={110} tex={T`\dfrac{5}{8}`} />
        <Eq x={1030} y={410} start={four + 14} size={90} tex={T`=`} />
        <Eq x={1370} y={380} start={four + 20} size={130} tex={T`\dfrac{95}{216}`} />
        <Lbl x={380} y={690} start={pw(scene, 1, 'three')} size={52} color={VIO}>factor of 3</Lbl>
        <Lbl x={820} y={690} start={four - 6} size={52} color={AMB}>factor of 4</Lbl>
      </Win>
      <Win from={but} to={l[3]}>
        <Die x={330} y={420} size={200} face={6} badges={['p', 'a']} badgeAt={pw(scene, 2, 'six', 6)} start={but} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={C.ink} /></marker></defs>
          <path d="M560 480 L860 400" stroke={C.ink} strokeWidth={7} markerEnd="url(#ah)" opacity={ease(f, pw(scene, 2, 'helps'), 10)} />
          <path d="M560 560 L860 640" stroke={C.ink} strokeWidth={7} markerEnd="url(#ah)" opacity={ease(f, pw(scene, 2, 'with'), 10)} />
        </svg>
        <Job x={880} y={330} start={pw(scene, 2, 'helps')} color={VIO} plain>factor of 3</Job>
        <Job x={880} y={580} start={pw(scene, 2, 'with')} color={AMB} plain>factor of 4</Job>
        <Chip x={1620} y={500} start={pw(scene, 2, 'both', 6)} color={RED} size={64}>linked!</Chip>
      </Win>
      <Win from={l[3]} to={l[4]}>
        <Eq x={960} y={345} start={pw(scene, 3, 'one hundred thirty three')} size={150} tex={T`\dfrac{133}{216}`} />
        <Lbl x={960} y={775} start={pw(scene, 3, 'multiple')} size={64} color={C.ink}>a multiple of 6</Lbl>
      </Win>
      <Win from={l[4]} to={l[5]}>
        <Slot x={205} y={370} w={170} h={120} start={sx[0]} color={VIO}><span style={{ color: VIO }}>3</span></Slot>
        <Slot x={405} y={370} w={170} h={120} start={sx[1]} color={AMB}><span style={{ color: AMB }}>2</span></Slot>
        <Slot x={605} y={370} w={170} h={120} start={sx[2]} color={AMB} />
        <DiceRow cx={1310} y={340} size={130} gap={60} faces={[6, 1, 1]} start={six1} />
        <Eq x={960} y={560} start={pw(scene, 4, 'one', 0, 2)} size={84} tex={T`6 \times 1 \times 1 = 6`} />
        <Chip x={620} y={780} start={pw(scene, 4, 'counts')} color={OK} size={56}>✓ multiple of 6</Chip>
        <Chip x={1280} y={780} start={pw(scene, 4, 'not')} color={RED} size={56}>✗ multiple of 12</Chip>
      </Win>
      <Win from={l[5]} to={l[6]}>
        <Eq x={960} y={350} start={pw(scene, 5, 'five over eight')} size={100} tex={T`1-\dfrac{81}{216}=\dfrac58`} />
        <Job x={380} y={650} start={pw(scene, 5, 'factor')} color={AMB} mark="✓">factor of 4</Job>
        <Job x={1020} y={650} start={pw(scene, 5, 'forgets')} color={VIO}>factor of 3</Job>
      </Win>
      <Win from={l[6]}>
        <Eq x={960} y={350} start={pw(scene, 6, 'nineteen')} size={100} tex={T`1-\dfrac{64}{216}=\dfrac{19}{27}`} />
        <Job x={380} y={650} start={pw(scene, 6, 'factor')} color={VIO} mark="✓">factor of 3</Job>
        <Job x={1020} y={650} start={pw(scene, 6, 'forgets')} color={AMB}>factor of 4</Job>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VARQ = 'Three dice are rolled. What is the probability that the product is a multiple of 15?';
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>{VARQ}</div>
);
const VariantScene: SceneComponent = ({ scene }) => (
  <>
    <DiceRow cx={700} y={190} size={150} gap={90} faces={[0, 0, 0]} />
    <Eq x={1400} y={185} start={pw(scene, 0, 'fifteen')} size={100} tex={T`=\;15 \times \ldots`} />
    <VarCard x={110} y={470} w={1700} sz={56} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={60} y={170} w={1240} sz={48} />
    <DiceRow cx={500} y={480} size={120} gap={60} faces={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4), l5 = at(scene, 5);
  const f = useCurrentFrame();
  const jb = (y: number, start: number, color: string, txt: string) => (
    <Slot x={PX - 250} y={y} w={500} h={110} start={start} color={color}><span style={{ color }}>{txt}</span></Slot>
  );
  const n125 = pw(scene, 1, 'one hundred twenty five');
  const n64 = pw(scene, 1, 'sixty four');
  return (
    <>
      <Venn left="no 5" right="no 3 or 6" circAt={pw(scene, 0, 'so we need')} labAt={[pw(scene, 0, 'five', 0, 1), pw(scene, 0, 'a three')]} t3={['125', n125 + 14 + 26]} t4={['64', n64 + 14 + 26]} lens={['27', pw(scene, 2, 'counted')]} lensTint={l2} lensName="in both groups" />
      <Win to={l1}>
        <Eq x={PX} y={185} start={pw(scene, 0, 'fifteen')} size={80} tex={T`15 = 3 \times 5`} />
        {jb(330, pw(scene, 0, 'a five'), VIO, 'a 5')}
        {jb(480, pw(scene, 0, 'a three'), AMB, 'a 3 or a 6')}
      </Win>
      <Win from={l1} to={l2}>
        <Faces x={1280} y={230} size={80} faces={[1, 2, 3, 4, 6]} badgeSet={{}} start={l1 + 4} />
        <Eq x={PX} y={350} start={n125} size={64} tex={T`5 \times 5 \times 5 = 125`} />
        <Faces x={1330} y={480} size={80} faces={[1, 2, 4, 5]} badgeSet={{}} start={pw(scene, 1, 'no three')} />
        <Eq x={PX} y={600} start={n64} size={64} tex={T`4 \times 4 \times 4 = 64`} />
      </Win>
      <Fly from={[PX, 400]} to={VT3} start={n125 + 14} color={VIO}>125</Fly>
      <Fly from={[PX, 650]} to={VT4} start={n64 + 14} color={AMB}>64</Fly>
      <Win from={l2} to={l3}>
        <Faces x={1380} y={270} size={80} faces={[1, 2, 4]} badgeSet={{}} start={pw(scene, 2, 'ones')} />
        <Lbl x={PX} y={190} start={pw(scene, 2, 'only')} size={48} color={C.muted}>only 1, 2 and 4</Lbl>
        <Eq x={PX} y={400} start={pw(scene, 2, 'twenty seven')} size={72} tex={T`3 \times 3 \times 3 = 27`} />
      </Win>
      <Win from={l3} to={l4}>
        <Eq x={PX} y={300} start={l3 + 6} size={64} tex={T`125 + 64 - 27`} />
        <Lbl x={PX} y={410} start={pw(scene, 3, 'sixty two')} size={56} color={RED}>= 162 misses</Lbl>
      </Win>
      <Win from={l4}>
        <Eq x={PX} y={150} start={pw(scene, 4, 'fifty four')} size={72} tex={T`216 - 162 = 54`} />
        <Eq x={1330} y={400} start={pw(scene, 4, 'probability')} size={100} tex={T`\dfrac{54}{216}=`} />
        <BoxUntil start={pw(scene, 4, 'probability')} end={l5} />
      </Win>
      <Win from={l5}>
        <Eq x={1660} y={335} start={l5 + 2} size={150} tex={T`\dfrac14`} color={OK} />
        <Chip x={1266} y={325} start={l5 + 4} color={C.ink} soft size={48}>÷ 54</Chip>
        <Chip x={1266} y={715} start={l5 + 8} color={C.ink} soft size={48}>÷ 54</Chip>
      </Win>
      <Chime start={Math.min(scene.frames - 20, lineEnd(scene, 5))} />
    </>
  );
};
// the empty answer box after "=" (until the fraction lands)
const BoxUntil: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 1580, top: 465, width: 160, height: 130, boxSizing: 'border-box', border: `5px dashed ${C.muted}`, borderRadius: 18 }} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1);
  const f = useCurrentFrame();
  const part = (t: number, color: string, txt: string) => (
    <span style={{ color: f >= t ? color : C.ink, fontWeight: 900, transform: `scale(${f >= t && f < t + 20 ? 1.12 : 1})`, display: 'inline-block' }}>{txt}</span>
  );
  const t = [pw(scene, 1, 'all'), pw(scene, 1, 'add'), pw(scene, 1, 'them'), pw(scene, 1, 'overlap')];
  return (
    <>
      <Win to={l1}>
        <div style={{ position: 'absolute', left: 280, top: 250, width: 560, height: 140, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: '#fff', borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, pw(scene, 0, 'two jobs'), 10) }}>job 1</div>
        <div style={{ position: 'absolute', left: 1080, top: 250, width: 560, height: 140, boxSizing: 'border-box', border: `6px solid ${AMB}`, background: '#fff', borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: AMB, opacity: ease(f, wf(scene, 0, 'two jobs', 1), 10) }}>job 2</div>
        <Lbl x={560} y={450} start={pw(scene, 0, 'misses')} size={56} color={RED}>misses</Lbl>
        <Lbl x={1360} y={450} start={pw(scene, 0, 'each job')} size={56} color={RED}>misses</Lbl>
      </Win>
      <Win from={l1}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontSize: 60, whiteSpace: 'nowrap', opacity: ease(f, l1, 10) }}>
          {part(t[0], GRN, 'all')} − ( {part(t[1], VIO, 'misses 1')} + {part(t[2], AMB, 'misses 2')} − {part(t[3], C.ink, 'overlap')} )
        </div>
        <MiniVenn x={730} y={400} start={l1 + 6} rect={t[0]} l={t[1]} r={t[2]} lens={t[3]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-needs': Needs,
  'sol1-no3': No3,
  'sol1-no4': No4,
  'sol1-overlap': Overlap,
  'sol1-reveal': Reveal,
  'sol2-sixes': Sixes,
  'sol2-join': Join,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three dice 3, 4, 5 and a "÷ 12 ?" tag. No factors, no answer, no choices.
const TDie: React.FC<{ face: number; size: number }> = ({ face, size }) => (
  <div style={{ position: 'relative', width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: '#fff', border: '6px solid #333', boxShadow: '0 4px 12px rgba(30,40,80,0.15)' }}>
    {PIPS[face].map((k) => (
      <div key={k} style={{ position: 'absolute', left: size * (0.25 + 0.25 * (k % 3)) - size * 0.08 - 6, top: size * (0.25 + 0.25 * Math.floor(k / 3)) - size * 0.08 - 6, width: size * 0.16, height: size * 0.16, borderRadius: '50%', background: C.ink }} />
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Lucky', <span key="u" style={{ color: RED }}>Roll?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {[3, 4, 5].map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {i > 0 && <span style={{ fontSize: 64, fontWeight: 900 }}>×</span>}
            <TDie face={d} size={150} />
          </div>
        ))}
      </div>
      <div style={{ background: C.ink, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 72, fontWeight: 900 }}>÷ 12 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
