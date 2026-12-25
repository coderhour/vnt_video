import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-coins-second-chance';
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

// No word timings: a phrase's frame is estimated from its position in the line's text.
const clean = (s: Scene, i: number) => s.lines[i].text.toLowerCase().replace(/<[^>]*>/g, '');
const hits = (s: Scene, i: number, phrase: string) => {
  const t = clean(s, i);
  const p = phrase.toLowerCase();
  const out: number[] = [];
  const ok = (c: string | undefined) => !c || !/[a-z0-9'-]/.test(c);
  for (let k = t.indexOf(p); k >= 0; k = t.indexOf(p, k + 1)) if (ok(t[k - 1]) && ok(t[k + p.length])) out.push(k);
  if (!out.length) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return out.map((k) => s.lines[i].from + Math.round(s.lines[i].frames * (0.04 + 0.86 * (k / t.length))));
};
/** Scene-relative frame of a spoken phrase in line i (nth occurrence, +off frames). */
const wf = (s: Scene, i: number, phrase: string, _skip = 0, off = 0, nth = 0) => hits(s, i, phrase)[nth] + off;
/** Frames of every occurrence of a single word. */
const all = (s: Scene, i: number, word: string) => hits(s, i, word);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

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

/** Top-right reminder under the level badge: H: 3/4. */
const Summary: React.FC<{ hAt: number }> = ({ hAt }) => {
  const f = useCurrentFrame();
  if (f < hAt) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 112, display: 'flex', gap: 20, fontSize: 48, fontWeight: 900 }}>
      <span style={{ background: '#fff', border: `4px solid ${AMB}`, borderRadius: 999, padding: '4px 24px', ...fadeUp(f, hAt, 8) }}>H: 3/4</span>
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number; start?: number }> = ({ x = 160, y = 250, w, sz, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Four fair coins are flipped. Every coin that lands tails is then {mk(m2, 'flipped one more time')}. What is the probability that {mk(m3, 'all four coins end up heads')}?
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{16}`, T`\dfrac{1}{4}`, T`\dfrac{81}{256}`, T`\dfrac{27}{64}`, T`\dfrac{3}{4}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, w, greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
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
  const tails = wf(scene, 0, 'tails');
  const four = wf(scene, 0, 'all four');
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
      <div style={{ position: 'absolute', left: 1450, top: 380, opacity: ease(f, four, 10), transform: `scale(${Math.min(1, pop(f, four))})`, transformOrigin: '0 50%', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>all 4 heads?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 26);
  return (
    <>
      <CoinRow cx={960} y={420 - 270 * k} s={1 - 0.5 * k} faces={['H', 'T', 'H', 'T']} />
      <QCard x={160} y={250} w={1600} sz={52} m2={wf(scene, 1, 'flipped one more time')} m3={wf(scene, 2, 'all four coins end up heads')} />
      <ChoiceRow x={160} y={620} size={56} start={wf(scene, 2, 'here are')} />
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
      <Chip x={960} y={545} center start={wf(scene, 0, 'four heads')} color={VIO} size={56}>Goal: 4 H at the end</Chip>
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
      <TexTag x={1225} y={410} tex={T`\dfrac14`} start={wf(scene, 2, 'over', 0, 0, 1)} color={AMB} />
      <Label x={1300} y={200} center={false} start={wf(scene, 2, 'one')} color={AMB}>heads</Label>
      <EqSplit x={1300} y={262} size={60} end={L3} parts={[[T`\dfrac12\times\dfrac12`, half3], [T`=\,\dfrac14`, half3 + 10]]} />
      <EqSplit x={1300} y={262} size={60} parts={[[T`\dfrac12`, wf(scene, 2, 'one')], [T`+\,\dfrac14`, lower], [T`=\,\dfrac34`, wf(scene, 2, 'three')]]} lastColor={OK} />
      {/* L4 */}
      <Label x={1300} y={420} center={false} start={wf(scene, 3, 'tails')} color="#6b7385">tails</Label>
      <EqSplit x={1300} y={498} size={60} parts={[[T`\dfrac12`, wf(scene, 3, 'one')], [T`\times\,\dfrac12`, wf(scene, 3, 'times')], [T`=\,\dfrac14`, wf(scene, 3, 'one', 0, 0, 2)]]} />
      <Summary hAt={wf(scene, 3, 'one', 0, 0, 2)} />
      <span style={{ display: 'none' }}>{L2}{L3}{L4}</span>
    </>
  );
};

// ---------- solution 1: all four coins ----------
const Sol1All: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const e = lineEnd(scene, 5);
  const gl = [L2, L2, L3, L4];
  const tagAt = [wf(scene, 0, 'multiply', 0, -20), wf(scene, 0, 'multiply', 0, -12), wf(scene, 0, 'multiply', 0, -4), wf(scene, 0, 'multiply', 0, 4)];
  return (
    <>
      <Summary hAt={0} />
      {XS.map((x, i) => <Coin key={i} x={x} y={190} r={60} face="H" start={wf(scene, 0, 'four') + i * 4} glow={AMB} glowAt={gl[i]} />)}
      {XS.map((x, i) => <TexTag key={i} x={x} y={345} tex={T`\dfrac34`} start={tagAt[i]} size={64} bg="transparent" color="#b8860b" />)}
      <EqSplit x={960} y={460} center end={L3} size={72} parts={[[T`\dfrac34`, wf(scene, 1, 'three')], [T`\times\dfrac34`, wf(scene, 1, 'three', 0, 0, 1)], [T`=\,\dfrac{9}{16}`, wf(scene, 1, 'nine')]]} />
      <EqSplit x={960} y={460} center end={L4} size={72} parts={[[T`\dfrac{9}{16}`, wf(scene, 2, 'nine')], [T`\times\dfrac34`, wf(scene, 2, 'three', 0, 0, 1)], [T`=\,\dfrac{27}{64}`, wf(scene, 2, 'twenty-seven')]]} />
      <EqSplit x={960} y={460} center end={L5} size={72} parts={[[T`\dfrac{27}{64}`, L4], [T`\times\dfrac34`, wf(scene, 3, 'times')]]} />
      <EqSplit x={960} y={460} center end={L6} size={72} parts={[[T`\dfrac{27}{64}\times\dfrac34`, L5], [T`=\,\dfrac{27\times 3}{64\times 4}`, wf(scene, 4, 'top')]]} />
      <EqSplit x={960} y={460} center size={88} parts={[[T`\dfrac{27\times 3}{64\times 4}`, L6], [T`=\,\dfrac{81}{256}`, L6 + 10]]} lastColor={OK} />
      <ChoiceRow x={300} y={730} size={48} start={L6} greenAt={wf(scene, 5, 'choice')} />
      <Confetti x={1600} y={560} start={e} seed={4} />
      <Chime start={e} />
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
        <Chip x={1100} y={530} center color={MET} soft start={wf(scene, 0, 'second', 0, 0, 1)}>ignored</Chip>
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
      {/* L5-L6: three good stories per coin */}
      <Win from={L5} to={L7}>
        {[0, 1, 2, 3].map((i) => (
          <Coin key={i} x={XS[i]} y={300} r={70} face="?" to="H" turnAt={wf(scene, 4, 'heads')} start={wf(scene, 4, 'every coin')} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Label key={i} x={XS[i]} y={390} start={wf(scene, 4, 'three', 0, 8 * i)} size={64} color="#b8860b">3</Label>
        ))}
        <EqSplit x={960} y={460} center size={72}
          parts={[[T`3`, wf(scene, 5, 'three')], [T`\times 3`, wf(scene, 5, 'three', 0, 0, 1)], [T`\times 3`, wf(scene, 5, 'three', 0, 0, 2)], [T`\times 3`, wf(scene, 5, 'three', 0, 0, 3)], [T`=\,81`, wf(scene, 5, 'eighty-one')]]} lastColor={OK} />
        <EqSplit x={960} y={650} center size={76} parts={[[T`\dfrac{81}{256}`, wf(scene, 5, 'same')]]} lastColor={OK} />
        <Chip x={1300} y={660} color={OK} start={wf(scene, 5, 'same')}>✓ Same answer!</Chip>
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
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{`${letter}  ${val}`}</Chip>
  );
  const row = (k: number) => XS[k];
  return (
    <>
      <Card x={100} y={165} w={1720} h={650} start={0} />
      {hdr('A', '1/16', wf(scene, 0, 'one over sixteen'), L2)}
      {hdr('B', '1/4', wf(scene, 2, 'one over four'), L4)}
      {hdr('D', '27/64', wf(scene, 4, 'twenty-seven'), L5)}
      {hdr('E', '3/4', wf(scene, 5, 'three over four'), L6)}
      <Chip x={150} y={185} start={L6} color={VIO} size={60}>Habit</Chip>
      {/* A: forgot the second flip */}
      {[0, 1, 2, 3].map((i) => <Coin key={i} x={row(i)} y={330} r={60} face={i % 2 === 0 ? 'H' : 'T'} start={wf(scene, 0, 'forgot')} end={L2} />)}
      {[1, 3].map((i) => <Loop key={i} x={row(i)} y={330} r={60} h={55} start={wf(scene, 0, 'forgot') + 6} end={L2} crossAt={wf(scene, 0, 'second')} />)}
      {[0, 1, 2, 3].map((i) => <TexTag key={i} x={row(i)} y={462} tex={T`\dfrac12`} size={56} start={wf(scene, 1, 'one over two') + i * 8} end={L2} />)}
      <EqSplit x={960} y={535} center end={L2} size={64}
        parts={[[T`\dfrac12\times\dfrac12\times\dfrac12\times\dfrac12`, wf(scene, 1, 'one over two', 0, 20)], [T`=\,\dfrac{1}{16}`, wf(scene, 1, 'each coin')]]} />
      <Chip x={960} y={715} center soft color={VIO} start={wf(scene, 1, 'bigger')} end={L2} size={48}>tails flip again: bigger</Chip>
      {/* B: one coin ends on tails */}
      {[0, 1].map((i) => <Coin key={i} x={760 + i * 400} y={380} r={60} face="T" start={wf(scene, 2, 'tails')} end={L4} />)}
      <Label x={960} y={365} start={wf(scene, 2, 'then')} end={L4} size={64} color={C.muted}>→</Label>
      <Loop x={760} y={380} r={60} h={90} start={wf(scene, 2, 'tails')} end={L4} />
      <EqSplit x={960} y={470} center end={L4} size={64} parts={[[T`\dfrac12\times\dfrac12`, wf(scene, 2, 'then')], [T`=\,\dfrac14`, wf(scene, 2, 'again')]]} />
      <Chip x={1330} y={185} start={wf(scene, 2, 'one coin')} end={L4} color={RED} size={48}>that is T, not H</Chip>
      <Chip x={960} y={700} center soft color={OK} start={wf(scene, 3, 'heads')} end={L4} size={52}>we want H on all 4 coins</Chip>
      {/* D: only three coins */}
      {[0, 1, 2].map((i) => <Coin key={i} x={row(i)} y={300} r={60} face="H" start={wf(scene, 4, 'three coins')} end={L5} />)}
      <Coin x={row(3)} y={300} r={60} face="?" ghost start={wf(scene, 4, 'fourth')} end={L5} glow={RED} glowAt={wf(scene, 4, 'fourth')} />
      {[0, 1, 2].map((i) => <TexTag key={i} x={row(i)} y={432} tex={T`\dfrac34`} size={56} start={wf(scene, 4, 'three coins') + i * 6} end={L5} />)}
      <EqSplit x={960} y={525} center end={L5} size={64} parts={[[T`\dfrac34\times\dfrac34\times\dfrac34`, wf(scene, 4, 'twenty-seven')], [T`=\,\dfrac{27}{64}`, wf(scene, 4, 'only')]]} />
      <Chip x={960} y={715} center start={wf(scene, 4, 'fourth')} end={L5} color={RED} size={48}>4th coin must be H too</Chip>
      {/* E: one coin only */}
      <Coin x={row(0)} y={330} r={60} face="H" start={wf(scene, 5, 'just one')} end={L6} />
      {[1, 2, 3].map((i) => <Coin key={i} x={row(i)} y={330} r={60} face="?" ghost start={wf(scene, 5, 'together')} end={L6} />)}
      <TexTag x={row(0)} y={465} tex={T`\dfrac34`} size={56} start={wf(scene, 5, 'just one')} end={L6} />
      <Chip x={960} y={640} center soft color={RED} start={wf(scene, 5, 'harder')} end={L6} size={52}>one coin only</Chip>
      {/* habit: four coins, four chances */}
      {[0, 1, 2, 3].map((i) => <Coin key={i} x={row(i)} y={330} r={60} face="H" start={wf(scene, 6, 'four coins') + i * 4} />)}
      {[0, 1, 2, 3].map((i) => <TexTag key={i} x={row(i)} y={465} tex={T`\dfrac34`} size={56} start={wf(scene, 6, 'four chances') + i * 8} />)}
      <Chip x={960} y={640} center soft color={VIO} start={wf(scene, 6, 'four chances')} size={52}>4 coins → 4 factors of 3/4</Chip>
      <span style={{ display: 'none' }}>{L1}{L3}</span>
    </>
  );
};

// ---------- variant ----------
const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const st = wf(scene, 0, 'two fair coins');
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      {[860, 1060].map((x, i) => <Coin key={i} x={x} y={360} r={70} face="T" start={st + i * 6} />)}
      {[860, 1060].map((x, i) => <Loop key={i} x={x} y={360} r={70} h={90} start={wf(scene, 0, 'tails') + i * 6} />)}
      {[860, 1060].map((x, i) => <Loop key={i} x={x} y={360} r={70} h={190} start={wf(scene, 0, 'two more') + i * 6} />)}
      <Chip x={1280} y={250} start={wf(scene, 0, 'two more')} soft color={VIO} size={52}>up to 2 more tries</Chip>
      <Chip x={1280} y={365} start={wf(scene, 1, 'stops')} soft color={OK} size={52}>stops at H</Chip>
      <VCard x={160} y={540} w={1600} sz={52} start={L2} mark={wf(scene, 1, 'both coins end up heads')} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start: number; mark?: number }> = ({ x, y, w, sz, start, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Flip 2 fair coins. A tails gets up to 2 more tries and stops at heads. What is the probability that {mk(mark, 'both coins end up heads')}?
    </div>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={48} start={0} />
    {[0, 1].map((i) => <Coin key={i} x={200 + i * 200} y={660} r={60} face="T" start={0} />)}
    {[0, 1].map((i) => <Loop key={i} x={200 + i * 200} y={660} r={60} h={70} start={0} />)}
    {[0, 1].map((i) => <Loop key={i} x={200 + i * 200} y={660} r={60} h={150} start={0} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const X3 = [660, 960, 1260];
  const tm = all(scene, 1, 'times');
  return (
    <>
      <Win from={0} to={L4}>
        {X3.map((x, i) => <Coin key={i} x={x} y={250} r={70} face="T" start={wf(scene, 0, 'tails') + i * 10} />)}
        {X3.map((x, i) => <Label key={i} x={x} y={325} start={wf(scene, 0, 'tails') + i * 10} size={48} color={C.muted}>{`flip ${i + 1}`}</Label>)}
        {[0, 1].map((i) => <Label key={i} x={(X3[i] + X3[i + 1]) / 2} y={225} start={wf(scene, 0, 'in a row') + i * 6} size={64} color={C.muted}>→</Label>)}
        {X3.map((x, i) => <TexTag key={i} x={x} y={485} tex={T`\dfrac12`} size={60} start={[wf(scene, 1, 'one over two'), wf(scene, 1, 'one over two', 0, 0, 1), wf(scene, 1, 'one over two', 0, 0, 2)][i]} />)}
        {[0, 1].map((i) => <Label key={i} x={(X3[i] + X3[i + 1]) / 2} y={470} start={tm[i]} size={64} color={C.muted}>×</Label>)}
        <EqSplit x={1400} y={425} size={68} parts={[[T`=\,\dfrac18`, wf(scene, 1, 'one over eight')]]} />
        <EqSplit x={960} y={650} center size={68} parts={[[T`1-\dfrac18`, wf(scene, 2, 'rest')], [T`=\,\dfrac78`, wf(scene, 2, 'seven over eight')]]} lastColor={OK} />
      </Win>
      <Win from={L4}>
        {[760, 1160].map((x, i) => <Coin key={i} x={x} y={260} r={80} face="H" start={wf(scene, 3, 'two coins') + i * 6} />)}
        {[760, 1160].map((x, i) => <TexTag key={i} x={x} y={450} tex={T`\dfrac78`} size={72} bg="transparent" color="#b8860b" start={wf(scene, 3, 'seven over eight', 0, 0, i)} />)}
        <EqSplit x={960} y={610} center size={80} parts={[[T`\dfrac78`, wf(scene, 3, 'seven over eight')], [T`\times\dfrac78`, wf(scene, 3, 'seven over eight', 0, 0, 1)], [T`=\,\dfrac{49}{64}`, L5]]} lastColor={OK} />
      </Win>
      <Confetti x={1550} y={560} start={end} seed={9} />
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
    <Step n={1} y={230} start={wf(scene, 0, 'big idea')} color={GRN}>One coin: its chance after the do-over</Step>
    <Step n={2} y={440} start={at(scene, 1)} color={VIO}>Multiply it once for every coin</Step>
    <SignOff start={at(scene, 2, 0.1)} text="Here's to second chances!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-one-coin': OneCoin,
  'sol1-all': Sol1All,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four coins H T T H, purple re-flip loops over the tails. No answer, no choices.
export const Thumb: React.FC = () => {
  const coins: Face[] = ['H', 'T', 'T', 'H'];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Got', <span key="u" style={{ color: RED }}>Lucky?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 460 }}>
        {coins.map((fc, i) => {
          const c = FACE[fc];
          return (
            <div key={i} style={{ position: 'absolute', left: i * 160 + 5, top: 230, width: 130, height: 130, boxSizing: 'border-box', borderRadius: '50%', background: c.bg, border: `9px solid ${c.bd}`, color: c.fg, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{fc}</div>
          );
        })}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={460}>
          {[1, 2].map((i) => {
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
