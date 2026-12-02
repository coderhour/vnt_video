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

export const SLUG = '2026-12-01-tails-get-do-over';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of every occurrence of a single word. */
const all = (s: Scene, i: number, word: string) =>
  WS(s, i).filter((w) => w[0] === word).map((w) => s.lines[i].from + w[1]);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A KaTeX label that pops in, centred on (x, y) (the centre of the box). */
const TexTag: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; bg?: string }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: bg, borderRadius: 18, padding: '2px 16px', boxShadow: bg === 'transparent' ? 'none' : '0 3px 10px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Top-right reminder under the level badge: H: 3/4   T: 1/4. */
const Summary: React.FC<{ hAt: number; tAt: number }> = ({ hAt, tAt }) => {
  const f = useCurrentFrame();
  if (f < hAt) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 112, display: 'flex', gap: 20, fontSize: 48, fontWeight: 900 }}>
      <span style={{ background: '#fff', border: `4px solid ${AMB}`, borderRadius: 999, padding: '4px 24px', ...fadeUp(f, hAt, 8) }}>H: 3/4</span>
      <span style={{ background: '#fff', border: '4px solid #9aa2ae', borderRadius: 999, padding: '4px 24px', opacity: ease(f, tAt, 8) }}>T: 1/4</span>
    </div>
  );
};

/** A straight line that draws itself from (x1,y1) to (x2,y2). */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string; w?: number; end?: number }> = ({ x1, y1, x2, y2, start, color = MET, w = 8, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </svg>
  );
};

// ---------- coins ----------
type Face = 'H' | 'T' | '?';
const FACE: Record<Face, { bg: string; bd: string; fg: string }> = {
  H: { bg: '#f5c542', bd: '#d9a520', fg: '#7a5600' },
  T: { bg: '#c9ced6', bd: '#9aa2ae', fg: '#454c5a' },
  '?': { bg: '#eef0f6', bd: '#cfd4e2', fg: '#8a91a0' },
};
const Coin: React.FC<{
  x: number; y: number; r?: number; face: Face; to?: Face; turnAt?: number; start?: number; end?: number;
  glow?: string; glowAt?: number; dashAt?: number; spin?: [number, number]; ghost?: boolean; letters?: boolean; scale?: number;
}> = ({ x, y, r = 70, face, to, turnAt = INF, start = -30, end = INF, glow, glowAt = 0, dashAt = INF, spin, ghost = false, letters = true, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, turnAt, 14);
  let sx = 1;
  let shown: Face = to && p > 0.5 ? to : face;
  if (to && p > 0 && p < 1) sx = Math.max(0.05, Math.abs(Math.cos(p * Math.PI)));
  if (spin && f >= spin[0] && f < spin[1]) {
    const a = (f - spin[0]) * 0.5;
    sx = Math.max(0.05, Math.abs(Math.cos(a)));
    shown = Math.floor(a / Math.PI + 0.5) % 2 === 0 ? face : face === 'H' ? 'T' : 'H';
  }
  const dashed = ghost || f >= dashAt;
  const c = FACE[shown];
  const gl = glow && f >= glowAt ? ease(f, glowAt, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%',
      background: dashed ? 'transparent' : c.bg, border: `${Math.max(4, r * 0.08)}px ${dashed ? 'dashed' : 'solid'} ${dashed ? MET : c.bd}`,
      color: dashed ? MET : c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r * 0.95), fontWeight: 900,
      opacity: (ghost ? 0.55 : 1) * ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start)) * scale}) scaleX(${sx})`,
      boxShadow: gl && glow ? `0 0 0 ${10 * gl}px ${glow}55, 0 0 ${30 * gl}px ${glow}` : dashed ? 'none' : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {letters ? shown : ''}
    </div>
  );
};

/** Purple loop arrow over a coin: "flip again". */
const Loop: React.FC<{ x: number; y: number; r?: number; h?: number; start: number; end?: number; crossAt?: number; crossEnd?: number }> = ({ x, y, r = 70, h = 115, start, end = INF, crossAt = INF, crossEnd = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const b = y - r - 6;
  const cx = ease(f, crossAt, 10) * (1 - ease(f, crossEnd, 8));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x - 50} ${b} C ${x - 95} ${b - h} ${x + 95} ${b - h} ${x + 50} ${b - 4}`} pathLength={1} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
      <polygon points={`${x + 50},${b + 10} ${x + 32},${b - 20} ${x + 68},${b - 20}`} fill={VIO} opacity={ease(f, start + 12, 6)} />
      {cx > 0 && (
        <g stroke={RED} strokeWidth={11} strokeLinecap="round" opacity={cx}>
          <line x1={x - 36} y1={b - h * 0.75 - 30} x2={x + 36} y2={b - h * 0.75 + 30} />
          <line x1={x - 36} y1={b - h * 0.75 + 30} x2={x + 36} y2={b - h * 0.75 - 30} />
        </g>
      )}
    </svg>
  );
};

/** A row of four (or n) coins; positions from centre cx, spacing 200*s, radius 70*s. */
const CoinRow: React.FC<{ cx: number; y: number; s?: number; faces: Face[]; start?: number; end?: number; n?: number }> = ({ cx, y, s = 1, faces, start = -30, end, n = faces.length }) => (
  <>
    {faces.map((fc, i) => <Coin key={i} x={cx + (i - (n - 1) / 2) * 200 * s} y={y} r={70 * s} face={fc} start={start} end={end} />)}
  </>
);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 160, y = 250, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Nora {mk(m1, 'flips 4 fair coins')}. Then she {mk(m2, 'flips again each coin that shows tails, one more time only')}. What is the probability that {mk(m3, 'exactly 2 coins then show heads')}?
    </div>
  );
};
const CHOICES = [T`\dfrac{27}{128}`, T`\dfrac{81}{256}`, T`\dfrac{3}{8}`, T`\dfrac{27}{64}`, T`\dfrac{9}{16}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, w, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const XS = [660, 860, 1060, 1260];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tails = wf(scene, 0, 'every tails');
  const two = wf(scene, 0, 'exactly');
  const faces: Face[] = ['H', 'T', 'H', 'T'];
  return (
    <>
      {XS.map((x, i) => <Coin key={i} x={x} y={420} r={80} face={faces[i]} spin={[2 + i * 5, 34 + i * 6]} />)}
      {[1, 3].map((i) => (
        <div key={i}>
          <Loop x={XS[i]} y={420} r={80} start={tails + (i - 1) * 6} />
          <Chip x={XS[i]} y={150} center soft color={VIO} start={tails + 14 + (i - 1) * 6}>flip again</Chip>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1450, top: 380, opacity: ease(f, two, 10), transform: `scale(${Math.min(1, pop(f, two))})`, transformOrigin: '0 50%', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>2 heads?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [
    wf(scene, 4, 'twenty-seven'), wf(scene, 4, 'eighty-one'),
    wf(scene, 5, 'three'), wf(scene, 5, 'twenty-seven'), wf(scene, 5, 'nine'),
  ];
  return (
    <>
      <CoinRow cx={960} y={420 - 270 * k} s={1 - 0.5 * k} faces={['H', 'T', 'H', 'T']} />
      <QCard x={160} y={250} w={1600} sz={52} m1={wf(scene, 1, 'nora')} m2={wf(scene, 2, 'flips again')} m3={wf(scene, 3, 'exactly')} />
      <ChoiceRow x={160} y={620} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'heads');
  const b = wf(scene, 0, 'tails');
  return (
    <>
      <Card x={160} y={280} w={760} h={220} start={a} color={AMB} />
      <Coin x={270} y={395} r={55} face="H" start={a + 2} />
      <Label x={360} y={365} center={false} start={wf(scene, 0, 'stays')} size={56}>→ stays H</Label>
      <Card x={1000} y={280} w={760} h={220} start={b} color={VIO} />
      <Coin x={1110} y={410} r={55} face="T" start={b + 2} />
      <Loop x={1110} y={410} r={55} h={60} start={b + 12} />
      <Label x={1200} y={380} center={false} start={wf(scene, 0, 'one more')} size={56}>→ one more flip</Label>
      <Chip x={960} y={545} center start={wf(scene, 0, 'exactly')} color={VIO} size={56}>Goal: exactly 2 H at the end</Chip>
      <div style={{ opacity: ease(f, 0, 10) }}>
        <ChoiceRow x={190} y={680} size={48} />
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={48} w={1000} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one coin ----------
const R_ = 60;
const OneCoin: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const half1 = wf(scene, 0, 'half');
  const half2 = wf(scene, 1, 'half');
  const half3 = wf(scene, 1, 'half', 0, 0, 1);
  const lower = wf(scene, 2, 'plus');
  return (
    <>
      <Coin x={300} y={420} r={R_} face="?" start={wf(scene, 0, 'one coin')} />
      {/* L1 */}
      <Seg x1={362} y1={395} x2={638} y2={285} start={half1} />
      <TexTag x={500} y={340} tex={T`\dfrac12`} start={half1 + 6} />
      <Coin x={700} y={260} r={R_} face="H" start={wf(scene, 0, 'lands heads')} glow={AMB} glowAt={wf(scene, 2, 'one')} />
      <Chip x={785} y={228} soft color={OK} start={wf(scene, 0, 'done')}>✓ done</Chip>
      {/* L2 */}
      <Seg x1={362} y1={445} x2={638} y2={555} start={at(scene, 1, 0.03)} />
      <TexTag x={500} y={500} tex={T`\dfrac12`} start={half2} />
      <Coin x={700} y={580} r={R_} face="T" start={wf(scene, 1, 'lands tails')} />
      <Seg x1={760} y1={560} x2={1040} y2={462} start={wf(scene, 1, 'flipped')} color={VIO} />
      <Seg x1={760} y1={600} x2={1040} y2={698} start={wf(scene, 1, 'flipped')} color={VIO} />
      <Label x={690} y={655} start={wf(scene, 1, 'flipped')} size={48} color={VIO}>flip again</Label>
      <Coin x={1100} y={440} r={R_} face="H" start={wf(scene, 1, 'again')} glow={AMB} glowAt={lower} />
      <Coin x={1100} y={720} r={R_} face="T" start={wf(scene, 1, 'again')} glow="#9aa2ae" glowAt={wf(scene, 3, 'tails')} />
      <TexTag x={956} y={491} tex={T`\dfrac12`} start={half3} />
      <TexTag x={956} y={669} tex={T`\dfrac12`} start={half3 + 8} />
      {/* L3 */}
      <TexTag x={1190} y={410} tex={T`\dfrac14`} start={wf(scene, 2, 'over', 0, 0, 1)} color={AMB} />
      <Label x={1300} y={200} center={false} start={wf(scene, 2, 'one')} color={AMB}>heads</Label>
      <EqSplit x={1300} y={262} size={60} parts={[[T`\dfrac12`, wf(scene, 2, 'one')], [T`+\,\dfrac14`, lower], [T`=\,\dfrac34`, wf(scene, 2, 'three')]]} lastColor={OK} />
      {/* L4 */}
      <Label x={1300} y={432} center={false} start={wf(scene, 3, 'tails')} color="#6b7385">tails</Label>
      <EqSplit x={1300} y={482} size={60} parts={[[T`\dfrac12`, wf(scene, 3, 'one')], [T`\times\,\dfrac12`, wf(scene, 3, 'times')], [T`=\,\dfrac14`, wf(scene, 3, 'one', 0, 0, 2)]]} />
      <Summary hAt={wf(scene, 3, 'one', 0, 0, 2)} tAt={wf(scene, 3, 'one', 0, 6, 2)} />
      <span style={{ display: 'none' }}>{L2}{L3}{L4}</span>
    </>
  );
};

// ---------- solution 1: one pattern ----------
const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const faces: Face[] = ['?', '?', '?', '?'];
  const turns = [wf(scene, 1, 'one'), wf(scene, 1, 'two'), wf(scene, 1, 'three'), wf(scene, 1, 'four')];
  const to: Face[] = ['H', 'H', 'T', 'T'];
  const fx = [wf(scene, 2, 'three'), wf(scene, 2, 'three', 0, 0, 1), wf(scene, 2, 'one'), wf(scene, 2, 'one', 0, 0, 1)];
  const tm = all(scene, 2, 'times');
  const mult = wf(scene, 0, 'multiply');
  const FR = [T`\dfrac34`, T`\dfrac34`, T`\dfrac14`, T`\dfrac14`];
  return (
    <>
      <Summary hAt={0} tAt={0} />
      {XS.map((x, i) => <Coin key={i} x={x} y={320} r={70} face={faces[i]} to={to[i]} turnAt={turns[i]} start={wf(scene, 0, 'four') + i * 4} />)}
      {XS.map((x, i) => <Label key={i} x={x} y={405} start={wf(scene, 0, 'coins') + i * 4} color={C.muted} size={48}>{i + 1}</Label>)}
      {[0, 1, 2].map((i) => (
        <Label key={i} x={(XS[i] + XS[i + 1]) / 2} y={282} start={mult + i * 5} size={64} color={C.muted}>×</Label>
      ))}
      {XS.map((x, i) => <TexTag key={i} x={x} y={555} tex={FR[i]} start={fx[i]} size={64} bg="transparent" color={i < 2 ? '#b8860b' : '#566073'} />)}
      {[0, 1, 2].map((i) => (
        <Label key={i} x={(XS[i] + XS[i + 1]) / 2} y={520} start={tm[i]} size={64} color={C.muted}>×</Label>
      ))}
      <EqSplit x={960} y={650} center size={72} parts={[[T`=\,\dfrac{9}{256}`, wf(scene, 3, 'nine')]]} lastColor={OK} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- solution 1: which two ----------
const PATS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const slot = (k: number) => ({ cx: 290 + (k % 3) * 440, cy: 270 + Math.floor(k / 3) * 270 });
const SP = 85;
const Which: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const mv = ease(f, wf(scene, 0, 'any'), 30);
  const s0 = slot(0);
  const cx = 960 + (s0.cx - 960) * mv;
  const cy = 360 + (s0.cy - 360) * mv;
  const sc = 1 - 0.5 * mv;
  const ws1 = WS(scene, 1);
  const listStart = ws1.map((w, k) => (w[0] === 'and' ? scene.lines[1].from + ws1[k - 1][1] : -1)).filter((v) => v >= 0);
  const nine = wf(scene, 2, 'nine');
  const pillAt = wf(scene, 0, 'which');
  const e = lineEnd(scene, 5);
  const gAt = wf(scene, 5, 'twenty-eight', 0, 4);
  return (
    <>
      <Summary hAt={0} tAt={0} />
      {/* slot 0: the HHTT pattern shrinks into place */}
      {(['H', 'H', 'T', 'T'] as Face[]).map((fc, i) => <Coin key={i} x={cx + (i - 1.5) * (200 - (200 - SP) * mv)} y={cy} r={70 * sc} face={fc} />)}
      <Label x={s0.cx} y={s0.cy + 60} start={listStart[0]} color={C.muted}>1 &amp; 2</Label>
      <Chip x={960} y={116} center soft color={VIO} start={pillAt} end={wf(scene, 2, 'six')}>Which two are heads?</Chip>
      <Chip x={960} y={116} center color={VIO} start={wf(scene, 2, 'six')}>6 patterns</Chip>
      {PATS.map((p, k) => {
        const { cx: sx, cy: sy } = slot(k);
        return (
          <div key={k}>
            {k > 0 && [0, 1, 2, 3].map((i) => (
              <Coin key={i} x={sx + (i - 1.5) * SP} y={sy} r={35} face={p.includes(i) ? 'H' : 'T'} start={listStart[k]} />
            ))}
            {k > 0 && <Label x={sx} y={sy + 60} start={listStart[k]} color={C.muted}>{`${p[0] + 1} & ${p[1] + 1}`}</Label>}
            <Chip x={sx} y={sy + 120} center soft color={OK} start={nine + k * 4} end={at(scene, 5)} size={48}>9/256</Chip>
          </div>
        );
      })}
      {/* right panel */}
      <EqSplit x={1420} y={250} size={60} parts={[[T`6\times 9`, wf(scene, 3, 'six')], [T`=\,54`, wf(scene, 3, 'fifty-four')]]} />
      <EqSplit x={1420} y={355} size={60} parts={[[T`\dfrac{54}{256}`, wf(scene, 3, 'fifty-four', 0, 0, 1)]]} />
      <Chip x={1620} y={345} soft color={VIO} start={wf(scene, 4, 'top')}>÷ 2</Chip>
      <Chip x={1620} y={470} soft color={VIO} start={wf(scene, 4, 'bottom')}>÷ 2</Chip>
      <EqSplit x={1420} y={575} size={88} parts={[[T`\dfrac{27}{128}`, at(scene, 5)]]} lastColor={OK} />
      <ChoiceRow x={300} y={700} size={48} start={at(scene, 5)} greenAt={gAt} />
      <Confetti x={1600} y={620} start={e} seed={4} />
      <Chime start={e} />
      <span style={{ display: 'none' }}>{L3}</span>
    </>
  );
};

// ---------- solution 2 ----------
const Pair: React.FC<{ x: number; y: number; a: Face; b: Face; r?: number; start: number; end?: number }> = ({ x, y, a, b, r = 40, start, end }) => (
  <>
    <Coin x={x} y={y} r={r} face={a} start={start} end={end} />
    <Coin x={x + 2.3 * r} y={y} r={r} face={b} start={start} end={end} />
  </>
);
const STORIES: [Face, Face][] = [['H', 'H'], ['H', 'T'], ['T', 'H'], ['T', 'T']];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const heads1 = wf(scene, 0, 'heads');
  const sl = (i: number) => [wf(scene, 1, 'heads'), wf(scene, 1, 'heads', 0, 0, 2), wf(scene, 1, 'tails', 0, 0, 1), wf(scene, 1, 'tails', 0, 0, 2)][i];
  const gx = [460, 900], gy = [270, 430];
  const cell = (i: number) => ({ x: gx[i % 2], y: gy[Math.floor(i / 2)] });
  const hd = wf(scene, 2, 'end', 0, 0, 0);
  return (
    <>
      {/* L1: the two flip slots */}
      <Win from={0} to={L2}>
        <Coin x={700} y={340} r={70} face="?" to="H" turnAt={heads1} start={wf(scene, 0, 'flipped')} />
        <Coin x={1100} y={340} r={70} face="?" start={wf(scene, 0, 'twice')} dashAt={wf(scene, 0, 'ignore')} />
        <Label x={700} y={440} start={wf(scene, 0, 'flipped')} color={C.muted}>first flip</Label>
        <Label x={1100} y={440} start={wf(scene, 0, 'twice')} color={C.muted}>second flip</Label>
        <Chip x={1100} y={530} center color={MET} soft start={wf(scene, 0, 'second')}>ignored</Chip>
      </Win>
      {/* L2-L3: the four stories */}
      <Win from={L2} to={L4}>
        <Chip x={960} y={132} center soft color={VIO} start={wf(scene, 1, 'four')}>4 equally likely stories</Chip>
        {STORIES.map(([a, b], i) => {
          const c = cell(i);
          const ends = i === 3 ? 'T' : 'H';
          const tagAt = i === 3 ? wf(scene, 2, 'ends') : hd + i * 6;
          return (
            <div key={i}>
              <Card x={c.x} y={c.y} w={400} h={140} start={sl(i)} color={i === 3 ? '#9aa2ae' : AMB} />
              <Pair x={c.x + 70} y={c.y + 70} a={a} b={b} start={sl(i) + 2} />
              <Label x={c.x + 215} y={c.y + 42} center={false} start={tagAt} color={ends === 'T' ? '#6b7385' : '#b8860b'}>{`ends ${ends}`}</Label>
            </div>
          );
        })}
        <Chip x={1360} y={290} soft color={AMB} start={wf(scene, 2, 'three')}>3 end on H</Chip>
        <Chip x={1360} y={450} soft color="#6b7385" start={wf(scene, 2, 'ends')}>1 ends on T</Chip>
      </Win>
      {/* L4: four coins, four stories each */}
      <Win from={L4} to={L5}>
        {[0, 1, 2, 3].map((i) => {
          const x0 = 150 + i * 440;
          return (
            <div key={i}>
              <Coin x={x0 + 150} y={190} r={50} face="?" start={wf(scene, 3, 'coins') + i * 6} letters={false} />
              {STORIES.map(([a, b], k) => {
                const bx = x0 + (k % 2) * 160, by = 280 + Math.floor(k / 2) * 80;
                const st = wf(scene, 3, 'stories') + i * 8;
                return (
                  <div key={k}>
                    <div style={{ position: 'absolute', left: bx, top: by, width: 140, height: 64, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `3px solid ${C.line}`, opacity: ease(f, st, 8) }} />
                    <Coin x={bx + 36} y={by + 32} r={20} face={a} letters={false} start={st} />
                    <Coin x={bx + 104} y={by + 32} r={20} face={b} letters={false} start={st} />
                  </div>
                );
              })}
            </div>
          );
        })}
        <EqSplit x={960} y={520} center size={72}
          parts={[[T`4`, wf(scene, 3, 'four', 0, 0, 2)], [T`\times 4`, wf(scene, 3, 'four', 0, 0, 3)], [T`\times 4`, wf(scene, 3, 'four', 0, 0, 4)], [T`\times 4`, wf(scene, 3, 'four', 0, 0, 5)], [T`=\,256`, wf(scene, 3, 'two')], [W('worlds'), wf(scene, 3, 'worlds')]]}
          lastColor={OK} />
      </Win>
      {/* L5-L6 */}
      <Win from={L5} to={L7}>
        {[0, 1, 2, 3].map((i) => (
          <Coin key={i} x={XS[i]} y={320} r={70} face="?" to={i < 2 ? 'H' : 'T'} turnAt={wf(scene, 4, 'heads')} start={wf(scene, 4, 'choose')} />
        ))}
        <Chip x={960} y={125} center soft color={VIO} start={wf(scene, 4, 'six')}>6 ways to choose</Chip>
        <Label x={XS[0]} y={410} start={wf(scene, 4, 'three')} size={56} color="#b8860b">3</Label>
        <Label x={XS[1]} y={410} start={wf(scene, 4, 'three', 0, 10)} size={56} color="#b8860b">3</Label>
        <Label x={XS[2]} y={410} start={wf(scene, 4, 'one')} size={56} color="#566073">1</Label>
        <Label x={XS[3]} y={410} start={wf(scene, 4, 'one', 0, 10)} size={56} color="#566073">1</Label>
        <EqSplit x={960} y={500} center size={68}
          parts={[[T`6`, wf(scene, 4, 'six')], [T`\times 3`, wf(scene, 4, 'three')], [T`\times 3`, wf(scene, 4, 'three', 0, 12)], [T`\times 1`, wf(scene, 4, 'one')], [T`\times 1`, wf(scene, 4, 'one', 0, 10)], [T`=\,54`, wf(scene, 5, 'fifty-four')]]} />
        <Chip x={1400} y={510} soft color={VIO} start={wf(scene, 5, 'out')}>out of 256</Chip>
        <EqSplit x={960} y={640} center size={76} parts={[[T`\dfrac{54}{256}`, wf(scene, 5, 'two')], [T`=\,\dfrac{27}{128}`, wf(scene, 5, 'same')]]} lastColor={OK} />
        <Chip x={1260} y={690} color={OK} start={wf(scene, 5, 'same')}>Same answer!</Chip>
      </Win>
      {/* L7 */}
      <Card x={300} y={230} w={1320} h={440} start={L7} color={VIO} />
      <Label x={960} y={270} start={L7 + 6} size={62} weight={900}>When to pick it</Label>
      <Label x={960} y={380} start={wf(scene, 6, 'outcomes')} size={56} weight={900}>Outcomes split into</Label>
      <Label x={960} y={470} start={wf(scene, 6, 'equally')} size={60} weight={900} color={VIO}>equally likely stories</Label>
      <Label x={960} y={565} start={wf(scene, 6, 'count')} size={56} weight={900} color={OK}>→ count them</Label>
      <span style={{ display: 'none' }}>{L3}{L6}</span>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{`${letter}  ${val}`}</Chip>
  );
  const row = (k: number) => XS[k];
  return (
    <>
      <Card x={100} y={165} w={1720} h={650} start={0} />
      {hdr('B', '81/256', wf(scene, 0, 'eighty-one'), L2)}
      {hdr('C', '3/8', wf(scene, 2, 'three'), L4)}
      {hdr('D', '27/64', wf(scene, 4, 'twenty-seven'), L6)}
      {hdr('E', '9/16', wf(scene, 6, 'nine'), INF)}
      {/* B: all four heads */}
      {[0, 1, 2, 3].map((i) => <Coin key={i} x={row(i)} y={400} r={60} face="H" start={wf(scene, 0, 'all')} end={L2} />)}
      <EqSplit x={330} y={520} end={L2} size={60}
        parts={[[T`\dfrac34`, wf(scene, 1, 'three')], [T`\times\dfrac34\times\dfrac34\times\dfrac34`, wf(scene, 1, 'four', 0, 0, 1)], [T`=\,\dfrac{81}{256}`, wf(scene, 1, 'times', 0, 14)]]} />
      <Chip x={1370} y={365} start={wf(scene, 1, 'not')} end={L2} color={RED} size={48}>4 heads, not 2</Chip>
      {/* C: forgot the do-over */}
      {[0, 1, 2, 3].map((i) => <Coin key={i} x={row(i)} y={400} r={60} face={i % 2 === 0 ? 'H' : 'T'} to={i === 1 ? 'H' : undefined} turnAt={i === 1 ? wf(scene, 3, 'heads') : INF} start={wf(scene, 2, 'three')} end={L4} />)}
      {[1, 3].map((i) => <Loop key={i} x={row(i)} y={400} r={60} h={90} start={wf(scene, 2, 'three') + 6} end={L4} crossAt={wf(scene, 2, 'forgot')} crossEnd={wf(scene, 3, 'turns')} />)}
      <EqSplit x={560} y={540} end={L4} size={64}
        parts={[[W('6 patterns'), wf(scene, 2, 'six')], [T`\dfrac{6}{16}`, wf(scene, 2, 'sixteen')], [T`=\,\dfrac38`, wf(scene, 2, 'sixteen', 0, 20)]]} />
      <Label x={1500} y={545} size={48} color={MET} start={wf(scene, 2, 'sixteen')} end={L4}>2×2×2×2 = 16 ways</Label>
      <Label x={960} y={740} start={wf(scene, 3, 'so')} end={L4} color={VIO} size={52}>the do-over matters</Label>
      {/* D: exactly three heads */}
      {[0, 1, 2, 3].map((i) => <Coin key={i} x={row(i)} y={330} r={60} face={i < 3 ? 'H' : 'T'} start={wf(scene, 4, 'exactly')} end={L6} glow={i === 3 ? RED : undefined} glowAt={wf(scene, 5, 'tails')} />)}
      <Chip x={1370} y={315} start={wf(scene, 4, 'heads')} end={L6} color={RED} size={48}>3 heads, not 2</Chip>
      <Label x={960} y={560} start={wf(scene, 5, 'four')} end={L6} size={48} color={RED}>4 ways to pick the tails coin</Label>
      <EqSplit x={800} y={635} center end={L6} size={64} parts={[[T`4`, wf(scene, 5, 'four')], [T`\times\dfrac{27}{256}`, wf(scene, 5, 'each')]]} />
      <EqSplit x={1170} y={635} center end={L6} size={64} parts={[[T`=\,\dfrac{27}{64}`, wf(scene, 5, 'each') + 20]]} />
      {[T`\dfrac34`, T`\dfrac34`, T`\dfrac34`, T`\dfrac14`].map((t, i) => <TexTag key={i} x={row(i)} y={485} tex={t} size={56} start={wf(scene, 5, 'each')} end={L6} />)}
      {/* E: 3/4 x 3/4 */}
      <EqSplit x={960} y={300} center size={64} parts={[[T`\dfrac34`, wf(scene, 6, 'three')], [T`\times\dfrac34`, wf(scene, 6, 'three', 0, 0, 1)], [T`=\,\dfrac{9}{16}`, wf(scene, 6, 'and')]]} />
      <Coin x={row(0)} y={540} r={60} face="H" start={wf(scene, 6, 'three')} />
      <Coin x={row(1)} y={540} r={60} face="H" start={wf(scene, 6, 'three', 0, 0, 1)} />
      <Coin x={row(2)} y={540} r={60} face="T" ghost start={wf(scene, 7, 'two')} />
      <Coin x={row(3)} y={540} r={60} face="T" ghost start={wf(scene, 7, 'two', 0, 8)} />
      <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', display: 'none' }}>{L1}{L3}{L5}{L7}</div>
      <GhostWays start={wf(scene, 7, 'six')} />
    </>
  );
};
const GhostWays: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 660, transform: `translateX(-50%) scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * 0.8, border: `5px dashed ${RED}`, borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>× 6 ways</div>
  );
};

// ---------- variant ----------
const VCOINS: Face[] = ['H', 'T', 'T'];
const VX = [760, 960, 1160];
const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const st = wf(scene, 0, 'three');
  return (
    <>
      <Chip x={60} y={118} start={0} color={GRN} size={56}>Your turn!</Chip>
      {VX.map((x, i) => <Coin key={i} x={x} y={340} r={70} face={VCOINS[i]} start={st + i * 6} />)}
      {[1, 2].map((i) => <Loop key={i} x={VX[i]} y={340} r={70} h={100} start={wf(scene, 0, 'tails') + (i - 1) * 6} />)}
      <VCard x={160} y={520} w={1600} sz={52} start={L2} mark={wf(scene, 1, 'exactly')} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start: number; mark?: number }> = ({ x, y, w, sz, start, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Nora flips 3 fair coins. Each tails is flipped once more. What is the probability that {mk(mark, 'exactly 1 coin shows heads')}?
    </div>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={48} start={0} />
    {[0, 1, 2].map((i) => <Coin key={i} x={200 + i * 200} y={620} r={60} face={VCOINS[i]} start={0} />)}
    {[1, 2].map((i) => <Loop key={i} x={200 + i * 200} y={620} r={60} h={80} start={0} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const VX2 = [330, 530, 730];
  const tm = all(scene, 1, 'times');
  const pats = [['H', 'T', 'T'], ['T', 'H', 'T'], ['T', 'T', 'H']] as Face[][];
  const three = wf(scene, 2, 'three');
  return (
    <>
      <Summary hAt={wf(scene, 0, 'three')} tAt={wf(scene, 0, 'one')} />
      <Win from={0} to={L2}>
        <Coin x={700} y={330} r={80} face="H" start={wf(scene, 0, 'heads')} />
        <Coin x={1220} y={330} r={80} face="T" start={wf(scene, 0, 'tails')} />
        <TexTag x={700} y={500} tex={T`\dfrac34`} start={wf(scene, 0, 'three')} size={72} bg="transparent" color="#b8860b" />
        <TexTag x={1220} y={500} tex={T`\dfrac14`} start={wf(scene, 0, 'one')} size={72} bg="transparent" color="#566073" />
      </Win>
      {/* L2 */}
      {VX2.map((x, i) => <Coin key={i} x={x} y={320} r={70} face={VCOINS[i]} start={wf(scene, 1, 'pattern')} end={INF} />)}
      {VX2.map((x, i) => (
        <TexTag key={i} x={x} y={485} tex={i === 0 ? T`\dfrac34` : T`\dfrac14`} size={64} bg="transparent" color={i === 0 ? '#b8860b' : '#566073'}
          start={[wf(scene, 1, 'three'), wf(scene, 1, 'one'), wf(scene, 1, 'one', 0, 0, 1)][i]} />
      ))}
      <Label x={430} y={455} start={tm[0]} size={64} color={C.muted}>×</Label>
      <Label x={630} y={455} start={tm[1]} size={64} color={C.muted}>×</Label>
      <EqSplit x={300} y={600} size={72} parts={[[T`=\,\dfrac{3}{64}`, wf(scene, 1, 'three', 0, 0, 1)]]} lastColor="#566073" />
      {/* L3: three ways */}
      {pats.map((p, k) => (
        <div key={k}>
          {p.map((fc, i) => <Coin key={i} x={1130 + i * 100} y={250 + k * 100} r={40} face={fc} start={three + k * 14} />)}
        </div>
      ))}
      <Chip x={1500} y={310} soft color={VIO} start={wf(scene, 2, 'ways')}>3 ways</Chip>
      <EqSplit x={1100} y={600} size={72} parts={[[T`3\times\dfrac{3}{64}`, wf(scene, 2, 'multiply')], [T`=\,\dfrac{9}{64}`, L4]]} lastColor={OK} />
      <Confetti x={1550} y={500} start={end} seed={9} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L2}{L3}</span>
    </>
  );
};

// ---------- recap ----------
const Step: React.FC<{ n: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ n, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, flex: 'none' }}>{n}</div>
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Step n={1} y={230} start={wf(scene, 0, 'big')} color={GRN}>One coin: its chance after the do-over</Step>
    <Step n={2} y={440} start={at(scene, 1)} color={VIO}>Pick which coins succeed, then multiply</Step>
    <SignOff start={at(scene, 2, 0.1)} text="Count all the stories. Enjoy the do-over!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-one-coin': OneCoin,
  'sol1-pattern': Pattern,
  'sol1-which': Which,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four coins H T H T, purple re-flip loops over the tails. No answer, no choices.
export const Thumb: React.FC = () => {
  const coins: Face[] = ['H', 'T', 'H', 'T'];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Second', <span key="u" style={{ color: RED }}>Chance?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 460 }}>
        {coins.map((fc, i) => {
          const c = FACE[fc];
          return (
            <div key={i} style={{ position: 'absolute', left: i * 160 + 5, top: 230, width: 130, height: 130, boxSizing: 'border-box', borderRadius: '50%', background: c.bg, border: `9px solid ${c.bd}`, color: c.fg, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{fc}</div>
          );
        })}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={460}>
          {[1, 3].map((i) => {
            const x = i * 160 + 70;
            return (
              <g key={i}>
                <path d={`M ${x - 50} 218 C ${x - 100} 80 ${x + 100} 80 ${x + 50} 214`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
                <polygon points={`${x + 50},230 ${x + 28},192 ${x + 74},192`} fill={VIO} />
              </g>
            );
          })}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
