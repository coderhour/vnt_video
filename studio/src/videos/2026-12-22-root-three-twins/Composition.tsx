import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-root-three-twins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G = C.primary; // plus twin = green
const P = C.violet; // minus twin = purple
const GD = '#f59e0b'; // pulled-out 2s = gold
const RED = C.red;
const OK = C.green;
const GREY = '#aab2c5';

// ---------- building blocks ----------
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; bad?: boolean }> = ({ x, y, start, size = 56, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};
const InlineIcon: React.FC<{ bad?: boolean; size?: number }> = ({ bad = false, size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
    {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tex helpers ----------
const g = (s: string) => T`\textcolor{${G}}{${s}}`;
const p = (s: string) => T`\textcolor{${P}}{${s}}`;
const gd = (s: string) => T`\textcolor{${GD}}{${s}}`;
const rd = (s: string) => T`\textcolor{${RED}}{${s}}`;
/** (1+√d)^n + (1−√d)^n with the twin colours */
const twins = (d: number, n: string) => T`${g(T`(1+\sqrt${d})^{${n}}`)}+${p(T`(1-\sqrt${d})^{${n}}`)}`;
const BR = (m: string) => T`${g(T`(2+\sqrt3)^{${m}}`)}+${p(T`(2-\sqrt3)^{${m}}`)}`;

/** Row of tex parts, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; parts: [number, string][]; size?: number; center?: boolean; end?: number; gap?: number }> = ({ x, y, parts, size = 60, center = false, end = INF, gap = 12 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][0] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([s, tex], i) => (
        <div key={i} style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` }}>
          <Tex tex={tex} size={size} />
        </div>
      ))}
    </div>
  );
};

/** A table / term cell. */
const Cell: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; text?: React.ReactNode; color?: string; fill?: string; fs?: number; glow?: number; dim?: boolean; bw?: number }> = ({
  x, y, w, h, start, end = INF, text, color = C.line, fill = '#fff', fs = 64, glow, dim = false, bw = 5,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pulse = glow !== undefined && f >= glow ? 0.5 + 0.5 * Math.sin((f - glow) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: fill, border: `${bw}px solid ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (dim ? 0.6 : 1),
      boxShadow: pulse > 0 ? `0 0 ${12 + 18 * pulse}px ${color}` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

/** The gold "twos counter", top right. `items` = [frame, text], the latest one at or before now is shown. */
const Counter: React.FC<{ items: [number, string][]; end?: number }> = ({ items, end = INF }) => {
  const f = useCurrentFrame();
  let cur: [number, string] | null = null;
  for (const it of items) if (f >= it[0]) cur = it;
  if (!cur || f >= end) return null;
  const s = items[0][0] === cur[0] ? pop(f, cur[0]) : 1 + 0.12 * Math.max(0, 1 - (f - cur[0]) / 10);
  return (
    <div style={{ position: 'absolute', right: 60, top: 108, transform: `scale(${s})`, transformOrigin: '100% 0', background: GD, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(245,158,11,0.35)', opacity: 1 - ease(f, end - 7, 7) }}>
      {cur[1]}
    </div>
  );
};

/** Sketchy strike line across a box (x,y,w,h). */
const Strike: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; end?: number; sw?: number }> = ({ x, y, w, h = 0, start, color = RED, end = INF, sw = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p0 = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: x, top: y - 12, overflow: 'visible', opacity: 1 - ease(f, end - 7, 7) }} width={w} height={h + 24}>
      <path d={`M0 ${12 + h} Q ${w * 0.3} ${4 + h * 0.6} ${w * 0.55} ${14 + h * 0.4} T ${w} 12`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={w * 1.3} strokeDashoffset={w * 1.3 * (1 - p0)} />
    </svg>
  );
};

const MARK = (on: number, color = G) => `rgba(${color === G ? '12,194,129' : '245,158,11'},${0.22 * on})`;

// ---------- shared question pieces ----------
const CHOICES = ['1011', '1012', '1013', '1014', '2024'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number; fs?: number }> = ({ x, y, start, hi, hiAt = INF, fs = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: fs, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: fs * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const AskLine: React.FC<{ x: number; y: number; start: number; markAt?: number; size?: number; n?: string }> = ({ x, y, start, markAt = INF, size = 54, n = '' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: size, fontWeight: 700, ...fadeUp(f, start) }}>
      <span>Largest whole number</span>
      <Tex tex="k" size={size + 8} />
      <span>such that</span>
      <span style={{ background: MARK(ease(f, markAt, 14), GD), borderRadius: 12, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <Tex tex={T`2^{k}`} size={size + 8} />
        <span>divides it{n}</span>
      </span>
    </div>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Parts x={60} y={150} size={62} parts={[[0, twins(3, '2024')]]} />
    <AskLine x={60} y={290} start={0} size={52} n="?" />
    <ChoiceRow x={60} y={430} start={() => 0} fs={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const row2 = (c: boolean) => (c ? T`(${g(T`4+\cancel{2\sqrt3}`)})+(${p(T`4-\cancel{2\sqrt3}`)})` : T`(${g(T`4+2\sqrt3`)})+(${p(T`4-2\sqrt3`)})`);
  const cancelAt = L(0) + 100;
  return (
    <>
      <Eq x={880} y={190} start={-12} end={L(1) + 4} center size={92} tex={twins(3, '2')} />
      <Eq x={880} y={190} start={L(1) + 2} center size={92} tex={twins(3, '2024')} />
      <Eq x={960} y={420} start={L(0) + 40} end={cancelAt} center size={80} tex={row2(false)} />
      <Eq x={960} y={420} start={cancelAt} end={L(1) + 14} center size={80} tex={row2(true)} />
      <Label x={1480} y={402} start={L(0) + 160} end={L(1) + 14} size={110} weight={900} color={OK}>= 8</Label>
      <Label x={960} y={600} start={L(1) + 4} size={68} weight={900} color={G} center>Every √3 cancels!</Label>
      <Label x={1640} y={110} start={L(1) + 40} size={230} weight={900} color={GD}>?</Label>
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const fr = [0.22, 0.34, 0.48, 0.62, 0.78];
  return (
    <>
      <Box x={60} y={130} w={1800} h={470} start={L(1) - 6} />
      <Eq x={960} y={170} start={0} center size={86} tex={twins(3, '2024')} />
      <div style={{ position: 'absolute', left: 150, top: 160, width: 1620, height: 110, borderRadius: 24, background: MARK(ease(f, L(1) + 30, 16)) }} />
      <AskLine x={150} y={330} start={L(0) + 10} markAt={L(2) + 10} n="?" />
      <ChoiceRow x={150} y={470} start={(i) => L(3) + Math.round(scene.lines[3].frames * fr[i])} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Box x={90} y={140} w={1740} h={190} start={4} color={G} />
      <Label x={130} y={200} start={10} size={84} weight={900} color={G}>N =</Label>
      <Eq x={1000} y={186} start={10} center size={78} tex={twins(3, '2024')} />
      <Label x={130} y={355} start={L(0) + 30} size={50} weight={800} color={C.muted}>a whole number: the √3s cancel</Label>
      <Chip x={1560} y={352} start={L(0) + 90} color={GD} size={44} center>count the 2s</Chip>
      <Eq x={400} y={500} start={L(1) + 30} size={84} tex={T`2^{k}\mid N`} />
      <Tick x={840} y={510} start={L(1) + 50} size={74} />
      <Label x={950} y={512} start={L(1) + 50} size={52} weight={800} color={C.muted}>divides</Label>
      <Eq x={400} y={660} start={L(1) + 100} size={84} tex={T`2^{k+1}\nmid N`} />
      <div style={{ position: 'absolute', left: 840, top: 672, opacity: ease(f, L(1) + 120, 8) }}>
        <svg width={74} height={74} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GREY} /><path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
      </div>
      <Label x={950} y={674} start={L(1) + 120} size={52} weight={800} color={C.muted}>does not divide</Label>
    </>
  );
};

// ---------- sol1-square ----------
const Square: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Chip x={80} y={200} start={L(0) + 20} color={G} size={52}>1+√3</Chip>
      <Chip x={80} y={540} start={L(3)} color={P} size={52}>1−√3</Chip>
      <Label x={480} y={120} start={L(0) + 40} size={48} weight={800} color={C.muted}>square the base</Label>
      <Parts x={480} y={200} size={66} parts={[[L(1), g(T`(1+\sqrt3)^2`) + '='], [L(1) + 30, '1'], [L(1) + 60, T`+\,2\sqrt3`], [L(1) + 90, T`+\,3`]]} />
      <Parts x={480} y={360} size={66} parts={[[L(2), T`=\,4+2\sqrt3`], [L(2) + 70, T`=\,${gd('2')}(2+\sqrt3)`]]} />
      <Parts x={480} y={530} size={66} parts={[[L(3) + 6, p(T`(1-\sqrt3)^2`) + '='], [L(3) + 50, T`4-2\sqrt3`], [L(3) + 100, T`=\,${gd('2')}(2-\sqrt3)`]]} />
    </>
  );
};

// ---------- sol1-pull ----------
const Pull: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hl = ease(f, L(3) + 10, 14);
  return (
    <>
      <Counter items={[[L(2) + 40, '2s found: 1012']]} />
      <Parts x={140} y={150} size={60} parts={[[L(0) + 10, T`2024 = 2 \times 1012`]]} />
      <Parts x={140} y={265} size={58} parts={[[L(1), T`(1\pm\sqrt3)^{2024}=`], [L(1) + 40, T`\big((1\pm\sqrt3)^{2}\big)^{1012}`]]} />
      <Label x={1500} y={282} start={L(1) + 50} size={42} weight={800} color={C.muted}>power of a power</Label>
      <Parts x={140} y={380} size={58} parts={[[L(1) + 90, T`=\,\big(${gd('2')}(2\pm\sqrt3)\big)^{1012}`]]} />
      <Parts x={140} y={495} size={58} parts={[[L(1) + 130, T`=\,${gd(T`2^{1012}`)}(2\pm\sqrt3)^{1012}`]]} />
      {/* N row */}
      <div style={{ position: 'absolute', left: 140, top: 610, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, L(2), 12), whiteSpace: 'nowrap' }}>
        <Tex tex="N=" size={60} />
        <div style={{ background: GD, borderRadius: 18, padding: '2px 22px', color: '#fff' }}><Tex tex={T`2^{1012}`} size={64} /></div>
        <Tex tex={T`\times`} size={60} />
        <div style={{ position: 'relative', padding: '6px 18px', borderRadius: 20, background: `rgba(123,97,255,${0.14 * hl})`, boxShadow: hl > 0.5 ? `0 0 0 5px rgba(12,194,129,${0.5 * hl})` : 'none' }}>
          <Tex tex={T`\Big[${BR('1012')}\Big]`} size={56} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: -170, textAlign: 'center', fontSize: 170, fontWeight: 900, color: GD, opacity: ease(f, L(4) + 4, 10), lineHeight: 1 }}>?</div>
        </div>
      </div>
      <Label x={140} y={745} start={L(4) + 10} size={56} weight={900} color={GD}>How many 2s are in the bracket?</Label>
    </>
  );
};

// ---------- table pieces ----------
const TX = 640, TP = 230, TW = 200;
const BRK = ['2', '4', '14', '52', '194'];
const HALF = ['1', '2', '7', '26', '97'];

// ---------- sol1-small ----------
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const fr = scene.lines[1].frames, f3 = scene.lines[3].frames;
  const bAt = [L(1) + Math.round(fr * 0.3), L(1) + Math.round(fr * 0.7), L(2) + 200, L(3) + Math.round(f3 * 0.25), L(3) + Math.round(f3 * 0.7)];
  const hAt = (i: number) => L(4) + 40 + i * 50;
  return (
    <>
      <Counter items={[[0, '2s found: 1012']]} />
      <Parts x={140} y={150} size={54} parts={[[L(0), T`\text{bracket at }m:\ ${BR('m')}`]]} />
      <Label x={140} y={266} start={4} size={52} weight={800} color={C.muted}>m</Label>
      <Label x={140} y={392} start={4} size={52} weight={800} color={C.muted}>bracket</Label>
      <Label x={140} y={578} start={L(4)} size={52} weight={800} color={C.muted}>half</Label>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i}>
          <Cell x={TX + i * TP} y={250} w={TW} h={90} start={6 + i * 4} fs={56} text={String(i)} color={C.muted} fill="transparent" bw={3} />
          <Cell x={TX + i * TP} y={365} w={TW} h={110} start={bAt[i]} text={BRK[i]} color={C.ink} />
          <Label x={TX + i * TP + TW / 2} y={490} start={hAt(i)} size={46} weight={900} color={C.muted} center>÷2 ↓</Label>
          <Cell x={TX + i * TP} y={560} w={TW} h={110} start={hAt(i) + 12} text={HALF[i]}
            color={f >= L(5) + 20 + i * 30 ? (i % 2 === 0 ? OK : GREY) : C.line} fill={f >= L(5) + 20 + i * 30 && i % 2 === 0 ? 'rgba(33,196,93,0.14)' : '#fff'} />
          <Label x={TX + i * TP + TW / 2} y={684} start={L(5) + 24 + i * 30} size={46} weight={900} color={i % 2 === 0 ? OK : C.muted} center>{i % 2 === 0 ? 'odd' : 'even'}</Label>
        </div>
      ))}
      {/* side working for m = 2 */}
      <Parts x={TX} y={565} size={52} end={L(3)} parts={[[L(2) + 20, T`(${g(T`7+4\sqrt3`)})+(${p(T`7-4\sqrt3`)})`]]} />
      <Eq x={TX} y={565} start={L(2) + 85} end={L(3)} size={52} tex={T`(${g(T`7+\cancel{4\sqrt3}`)})+(${p(T`7-\cancel{4\sqrt3}`)})=14`} />
      <Chip x={960} y={750} start={L(5) + 150} color={OK} size={50} center soft>even m → odd half</Chip>
    </>
  );
};

// ---------- sol1-why ----------
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const early = L(4); // the algebra fades when the rule row arrives
  const cx = (i: number) => TX + i * TP + TW / 2;
  const arc = (a: number, b: number, up: boolean, col: string, st: number) => {
    const x1 = cx(a), x2 = cx(b), y0 = up ? 515 : 635, dy = up ? -60 : 45;
    const len = 700;
    return (
      <svg key={`${a}-${b}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, st, 6) }} width={1920} height={1080}>
        <path d={`M${x1} ${y0} Q ${(x1 + x2) / 2} ${y0 + dy * 2} ${x2} ${y0}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ease(f, st, 18))} />
      </svg>
    );
  };
  return (
    <>
      <Label x={960} y={380} start={L(0) + 10} end={L(1)} size={76} weight={900} color={C.muted} center>Why does it last forever?</Label>
      {/* a, b panel */}
      <Parts x={140} y={150} size={62} end={early} parts={[[L(1) + 10, g('a=2+\\sqrt3')]]} />
      <Parts x={140} y={250} size={62} end={early} parts={[[L(1) + 20, p('b=2-\\sqrt3')]]} />
      <Parts x={860} y={150} size={62} end={early} parts={[[L(1) + 60, T`a+b=4`]]} />
      <Parts x={860} y={250} size={62} end={early} parts={[[L(1) + 100, T`ab=4-3=1`]]} />
      <Parts x={140} y={400} size={62} end={early} parts={[[L(2) + 10, T`(a+b)\,(a^{m}+b^{m})`]]} />
      <Parts x={140} y={500} size={58} end={early} parts={[[L(3), T`=\,a^{m+1}+ab^{m}+ba^{m}+b^{m+1}`]]} />
      <div style={{ position: 'absolute', left: 140, top: 620, display: 'flex', alignItems: 'flex-start', gap: 24, opacity: ease(f, L(3) + 60, 12) * (1 - ease(f, early - 8, 8)), whiteSpace: 'nowrap' }}>
        <div style={{ paddingTop: 4 }}><Tex tex="=" size={58} /></div>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`a^{m+1}+b^{m+1}`} size={58} />
          <div style={{ fontSize: 40, fontWeight: 800, color: G, marginTop: 6 }}>next term</div>
        </div>
        <div style={{ paddingTop: 4 }}><Tex tex="+" size={58} /></div>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`ab\,(a^{m-1}+b^{m-1})`} size={58} />
          <div style={{ fontSize: 40, fontWeight: 800, color: GD, marginTop: 6 }}>ab × the term before</div>
        </div>
      </div>
      {/* rule + checks */}
      <Parts x={960} y={140} size={64} center parts={[[early + 6, T`4\times s_{m}=s_{m+1}+s_{m-1}`]]} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 226, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, early + 20) }}>
        <Tex tex={T`s_{m}`} size={56} /><span>= the bracket at power m</span>
      </div>
      <Label x={140} y={330} start={early + 30} end={L(6)} size={46} weight={800} color={C.muted}>bracket</Label>
      <Label x={140} y={540} start={early + 30} size={46} weight={800} color={C.muted}>half</Label>
      {[0, 1, 2, 3, 4].map((i) => {
        const hb = f >= L(4) + 100 && i >= 1 && i <= 3 && f < L(5) ? GD : C.line;
        const hh = f >= L(5) + 40 && f < L(6) && i >= 1 && i <= 3 ? GD : C.line;
        return (
          <div key={i}>
            <Cell x={TX + i * TP} y={310} w={TW} h={100} start={early + 24 + i * 4} end={L(6)} text={BRK[i]} color={hb} bw={f >= L(4) + 100 && i >= 1 && i <= 3 && f < L(5) ? 8 : 5} />
            <Cell x={TX + i * TP} y={520} w={TW} h={100} start={early + 40 + i * 4} text={HALF[i]} color={hh} bw={hh === GD ? 8 : 5} />
          </div>
        );
      })}
      <Eq x={960} y={425} start={L(4) + 100} end={L(5)} center size={64} tex={T`4\times${gd('14')}=${gd('52')}+${gd('4')}`} />
      <Eq x={960} y={640} start={L(5) + 40} end={L(6)} center size={64} tex={T`4\times${gd('7')}=${gd('26')}+${gd('2')}`} />
      {/* parity arcs */}
      {arc(0, 2, true, OK, L(6) + 100)}
      {arc(2, 4, true, OK, L(6) + 125)}
      {arc(1, 3, false, GREY, L(6) + 150)}
      <Label x={cx(2)} y={400} start={L(6) + 175} size={44} weight={900} color={OK} center>same parity</Label>
      <Eq x={960} y={690} start={L(6) + 10} center size={52} tex={T`\text{next half}=4\times\text{half}-\text{half two back}`} />\n      <Label x={960} y={780} start={L(6) + 40} size={52} weight={900} color={OK} center>4 × half is always even</Label>
    </>
  );
};

// ---------- sol1-finish ----------
const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const pos: [string, number][] = [['0', 0], ['2', 1], ['4', 2], ['6', 3], ['8', 4], ['…', 5], ['1012', 6]];
  const endAns = L(3) + scene.lines[3].frames - 6;
  return (
    <>
      <Counter items={[[0, '2s found: 1012'], [L(1) + 60, '2s found: 1012 +1'], [L(3) + 60, '2s found: 1013']]} />
      <Win from={0} to={L(2)}>
        <Label x={130} y={140} start={4} size={46} weight={800} color={C.muted}>even positions m</Label>
        {pos.map(([t, i]) => {
          const dots = t === '…';
          return (
            <div key={t}>
              <Cell x={130 + i * 250} y={200} w={dots ? 130 : 220} h={100} start={L(0) + 12 + i * 14} fs={56} text={t} color={dots ? C.line : OK} fill={dots ? 'transparent' : 'rgba(33,196,93,0.14)'} />
              {!dots && <Label x={130 + i * 250 + 110} y={316} start={L(0) + 24 + i * 14} size={48} weight={900} color={OK} center>odd half</Label>}
            </div>
          );
        })}
        <Parts x={130} y={440} size={72} parts={[[L(1) + 20, T`\text{bracket}=${gd('2')}\times\text{(odd)}`]]} />
        <Chip x={1240} y={440} start={L(1) + 70} color={GD} size={56}>+1</Chip>
      </Win>
      <Box x={110} y={215} w={1700} h={210} start={L(2)} color={GD} />
      <Eq x={960} y={245} start={L(2) + 20} center size={64} tex={T`${g('(1+\\sqrt3)^4')}+${p('(1-\\sqrt3)^4')}=56=8\times7=2^{3}\times7`} />
      <Eq x={960} y={335} start={L(2) + 110} center size={58} tex={T`\text{power }4\ \to\ m=2\ \to\ 2+1=3`} />
      <Tick x={1590} y={339} start={L(2) + 170} size={62} />
      <Parts x={140} y={475} size={84} parts={[[L(3) + 60, T`k=${gd('1012')}`], [L(3) + 100, T`+\,1`], [L(3) + 150, T`=\,1013`]]} />
      <ChoiceRow x={140} y={650} start={(i) => L(3) + 10 + i * 4} hi={2} hiAt={endAns} fs={58} />
      <Answer x={1640} y={640} value="C" start={endAns} chime={CHIME} />
    </>
  );
};

// ---------- sol2 ----------
const TERMS: [number, number, string][] = [
  [100, 130, T`2^{1012}`],
  [300, 460, T`\dbinom{1012}{1}2^{1011}\sqrt3`],
  [830, 440, T`\dbinom{1012}{2}2^{1010}\!\cdot\!3`],
  [1340, 70, T`\cdots`],
  [1500, 260, T`(\sqrt3)^{1012}`],
];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const A = L(4); // phase B starts
  const strip = (y: number, col: string, st: number, neg: boolean) =>
    TERMS.map(([x, w, tex], i) => (
      <div key={i}>
        <Eq x={x + w / 2} y={y} start={st + i * 8} end={A} center size={58} tex={col === G ? g(tex) : p(tex)} />
        {i > 0 && (
          <div style={{ position: 'absolute', left: x - 40, top: y + 4, opacity: ease(f, st + i * 8, 8) * (f < A ? 1 : 0), fontSize: 56, fontWeight: 900, color: neg && i === 1 ? P : C.ink }}>{neg && i === 1 ? '−' : '+'}</div>
        )}
      </div>
    ));
  const flyT = L(3) + 120;
  const fly = ease(f, flyT, 26);
  const evens = [0, 2, 4];
  return (
    <>
      <Counter items={[[0, '2s found: 1012'], [flyT + 28, '2s found: 1012 +1'], [L(6) + 120, '2s found: 1013']]} />
      <Parts x={140} y={140} size={56} end={A} parts={[[L(0) + 20, T`${BR('1012')}`]]} />
      <Parts x={140} y={225} size={50} end={A} parts={[[L(1), T`\text{term }j:\ \dbinom{1012}{j}\,2^{1012-j}(\sqrt3)^{j}`]]} />
      {strip(375, G, L(1) + 60, false)}
            {strip(520, P, L(2) + 4, true)}
            <Label x={380} y={675} start={L(2) + 30} end={A} size={42} weight={800} color={P}>odd j: minus sign</Label>
      {/* add them: odd terms strike out, even terms x2 */}
      <Strike x={300} y={445} w={460} start={L(3) + 20} end={A} />
      <Strike x={300} y={590} w={460} start={L(3) + 30} end={A} />
      <Label x={1150} y={675} start={L(3) + 40} end={A} size={44} weight={900} color={RED} center>odd terms cancel</Label>
      {evens.map((i, k) => {
        const [x, w] = TERMS[i];
        return <Chip key={i} x={x + w / 2} y={730} start={L(3) + 70 + k * 12} end={A} color={GD} size={44} center>×2</Chip>;
      })}
      {f >= flyT && f < flyT + 30 && (
        <div style={{ position: 'absolute', left: 1000 + (1560 - 1000) * fly, top: 640 + (140 - 640) * fly, transform: `scale(${1.3 - 0.3 * fly})`, background: GD, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, opacity: 1 - ease(f, flyT + 22, 8) }}>2</div>
      )}
      <Label x={960} y={790} start={L(3) + 150} end={A} size={52} weight={900} color={GD} center>that doubling = our extra 2</Label>
      {/* phase B: the half */}
      <Win from={A} to={L(7)}>
        <Parts x={140} y={215} size={58} parts={[[A + 6, T`\text{bracket}=${gd('2')}\times\Big[`]]} />
        {[[710, TERMS[0][2]], [1030, TERMS[2][2]], [1570, TERMS[4][2]]].map(([xc, tex], k) => (
          <div key={k}>
            <Eq x={xc as number} y={215} start={A + 14 + k * 8} center size={54} tex={g(tex as string)} />
            {k < 2 && <Label x={xc as number} y={375} start={A + 70 + k * 16} size={44} weight={900} color={GD} center>has a 2</Label>}
          </div>
        ))}
        <Eq x={800} y={215} start={A + 14} size={54} tex="+" center />
        <Eq x={1330} y={215} start={A + 40} size={54} tex={T`+\cdots+`} center />
        <Eq x={1790} y={205} start={A + 40} size={60} tex={T`\Big]`} />
        <div style={{ position: 'absolute', left: 1445, top: 200, width: 250, height: 100, borderRadius: 20, border: `6px solid ${OK}`, opacity: ease(f, L(4) + 190, 10) * (0.6 + 0.4 * Math.sin(f / 5)) }} />
        <Label x={1570} y={375} start={L(4) + 190} size={44} weight={900} color={OK} center>no 2!</Label>
        <Label x={960} y={430} start={A + 80} size={44} weight={800} color={C.muted} center>j is even, so 1012 − j ≥ 2: those powers of 2 are even</Label>
        <Parts x={960} y={485} size={68} center parts={[[L(5) + 20, T`(\sqrt3)^{1012}=3^{506}`]]} />
        <Parts x={960} y={580} size={54} center parts={[[L(5) + 110, T`3^{506}\ \text{is odd}`]]} />
        <Parts x={140} y={660} size={52} parts={[[L(6) + 20, T`\text{even}+\text{even}+\cdots+\text{odd}=\text{odd}`]]} />
        <Parts x={140} y={740} size={56} parts={[[L(6) + 100, T`\text{bracket}=${gd('2')}\times\text{odd}\ \Rightarrow\ k=1012+1=1013`]]} />
      </Win>
      <Win from={L(7)} to={INF}>
        <Box x={260} y={200} w={1400} h={400} start={L(7)} color={GD} />
        <Chip x={960} y={170} start={L(7) + 4} color={GD} size={52} center>When to pick it</Chip>
        <Label x={960} y={290} start={L(7) + 20} size={74} weight={900} center w={1300}>Spot the one term with no 2</Label>
        <Eq x={960} y={460} start={L(7) + 60} center size={72} tex={g(T`(\sqrt3)^{1012}=3^{506}`)} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; children: React.ReactNode }> = ({ from, to, letter, value, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', left: 90, top: 140, width: 1740, height: 700, boxSizing: 'border-box', borderRadius: 36, border: `7px solid ${RED}`, background: '#fff', boxShadow: '0 8px 30px rgba(239,67,67,0.16)', opacity: o }}>
      <div style={{ position: 'absolute', left: 40, top: -34, background: RED, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900 }}>{letter} · {value}</div>
      <div style={{ position: 'absolute', inset: 0 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Ls = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {/* E: idx 0-1 */}
      <TrapCard from={L(0)} to={L(2)} letter="E" value="2024">
        <Eq x={880} y={190} start={L(0) + 40} center size={70} tex={T`2024\ \text{factors}\times\text{one 2 each}`} />
        <Strike x={170} y={218} w={1420} h={20} start={L(0) + 120} sw={10} />
        <Label x={900} y={300} start={L(0) + 140} size={56} weight={900} color={RED} center>not one 2 per factor!</Label>
        <Eq x={900} y={400} start={L(1) + 30} center size={70} tex={T`${g('(1+\\sqrt3)^4')}+${p('(1-\\sqrt3)^4')}=56=2^{3}\times7`} />
        <Label x={900} y={520} start={L(1) + 110} size={64} weight={900} color={RED} center>3 twos, not 4</Label>
      </TrapCard>
      {/* B: idx 2 */}
      <TrapCard from={L(2)} to={L(3)} letter="B" value="1012">
        <div style={{ position: 'absolute', left: 150, top: 200, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, L(2) + 20, 10) }}>
          <Tex tex={T`N=`} size={72} />
          <div style={{ background: GD, borderRadius: 18, padding: '2px 22px', color: '#fff' }}><Tex tex={T`2^{1012}`} size={72} /></div>
          <Tex tex={T`\times\ \Big[`} size={72} />
          <div style={{ position: 'relative', padding: '2px 26px', borderRadius: 40, border: f >= L(2) + 90 ? `7px solid ${RED}` : '7px solid transparent' }}><Tex tex={T`2`} size={78} /></div>
          <Tex tex={T`\times\,\text{odd}\ \Big]`} size={72} />
        </div>
        <Label x={870} y={400} start={L(2) + 100} size={64} weight={900} color={RED} center>missed this 2</Label>
      </TrapCard>
      {/* D: idx 3-4 */}
      <TrapCard from={L(3)} to={L(5)} letter="D" value="1014">
        <Label x={140} y={150} start={L(3) + 30} size={54} weight={900} color={C.muted}>What if the half were even?</Label>
        <Label x={140} y={250} start={L(3) + 40} size={46} weight={800} color={C.muted}>m</Label>
        <Label x={140} y={366} start={L(3) + 40} size={46} weight={800} color={C.muted}>half</Label>
        {[0, 1, 2, 3, 4].map((i) => {
          const odd = i % 2 === 1;
          const hot = f >= L(3) + 70 + (i === 3 ? 25 : 0) && odd;
          return (
            <div key={i}>
              <Cell x={430 + i * 230} y={230} w={200} h={80} start={L(3) + 40 + i * 4} fs={52} text={String(i)} color={C.muted} fill="transparent" bw={3} />
              <Cell x={430 + i * 230} y={340} w={200} h={110} start={L(3) + 46 + i * 4} text={HALF[i]} color={hot ? RED : C.line} bw={hot ? 8 : 5} />
            </div>
          );
        })}
        <Label x={1060} y={470} start={L(3) + 100} size={46} weight={900} color={RED} center>even only at odd m</Label>
        <Eq x={870} y={560} start={L(4) + 30} center size={72} tex={T`1012\ \text{is even}\ \Rightarrow\ \text{half is odd}`} />
      </TrapCard>
      {/* A: idx 5 */}
      <TrapCard from={L(5)} to={INF} letter="A" value="1011">
        <Eq x={560} y={220} start={L(5) + 30} center size={110} tex={T`1011<1012`} />
        <div style={{ position: 'absolute', left: 1080, top: 210, background: GD, borderRadius: 24, padding: '4px 34px', color: '#fff', opacity: ease(f, L(5) + 90, 10) }}><Tex tex={T`2^{1012}`} size={100} /></div>
        <Label x={870} y={440} start={L(5) + 110} size={56} weight={900} color={RED} center>we already have 1012 twos</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Eq x={960} y={230} start={-12} center size={110} tex={twins(7, '100')} />
      <Label x={960} y={470} start={L(1) + 4} size={72} weight={900} center>largest k with</Label>
      <Eq x={960} y={580} start={L(1) + 20} center size={96} tex={T`2^{k}\ \text{dividing it?}`} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Parts x={60} y={170} size={72} parts={[[0, twins(7, '100')]]} />
    <AskLine x={60} y={330} start={0} size={52} n="?" />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const B = L(2);
  const endAns = L(4) + scene.lines[4].frames - 6;
  const cells: [number, number, string][] = [[360, 110, T`4^{50}`], [640, 350, T`\dbinom{50}{2}4^{48}\!\cdot\!7`], [1130, 90, T`\cdots`], [1330, 120, T`7^{25}`]];
  return (
    <>
      <div style={{ position: 'absolute', right: 60, top: 108, background: GD, borderRadius: 24, padding: '2px 30px', color: '#fff', opacity: ease(f, L(1) + 80, 10) }}><Tex tex={T`2^{50}`} size={64} /></div>
      <Parts x={140} y={160} size={62} end={B} parts={[[L(0) + 10, g(T`(1+\sqrt7)^2`) + T`=1+2\sqrt7+7=8+2\sqrt7`]]} />
      <Parts x={140} y={280} size={62} end={B} parts={[[L(1) + 10, T`=\,${gd('2')}(4+\sqrt7)`]]} />
      <Parts x={140} y={400} size={62} end={B} parts={[[L(1) + 70, T`(1\pm\sqrt7)^{100}=${gd(T`2^{50}`)}(4\pm\sqrt7)^{50}`]]} />
      <Win from={B} to={INF}>
        <Parts x={140} y={150} size={58} parts={[[B + 4, T`\text{bracket}=${BR2()}`]]} />
        <Label x={140} y={240} start={B + 30} size={46} weight={800} color={C.muted}>odd powers cancel, even powers double</Label>
        <Parts x={140} y={320} size={58} parts={[[B + 50, T`${gd('2')}\times\Big[`]]} />
        <Eq x={1540} y={318} start={B + 90} center size={64} tex={T`\Big]`} />
        {cells.map(([x, w, tex], i) => (
          <div key={i}>
            <Eq x={x + w / 2} y={330} start={B + 60 + i * 10} center size={64} tex={g(tex)} />
            {i < 2 && <Label x={x + w / 2} y={515} start={B + 100 + i * 14} size={44} weight={900} color={GD} center>has a 4</Label>}
            {i > 0 && <div style={{ position: 'absolute', left: x - 50, top: 334, fontSize: 56, fontWeight: 900, opacity: ease(f, B + 60 + i * 10, 8) }}>+</div>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1305, top: 300, width: 170, height: 110, borderRadius: 20, border: `6px solid ${OK}`, opacity: ease(f, L(3) + 20, 10) * (0.6 + 0.4 * Math.sin(f / 5)) }} />
        <Label x={1390} y={515} start={L(3) + 30} size={44} weight={900} color={OK} center>no 4: odd</Label>
        <Parts x={140} y={585} size={64} parts={[[L(3) + 50, T`7^{25}\ \text{is odd}`]]} />
        <Parts x={140} y={665} size={64} parts={[[L(4) + 20, T`\text{bracket}=${gd('2')}\times\text{odd}`]]} />
        <Parts x={140} y={745} size={80} parts={[[L(4) + 70, T`k=50+1`], [L(4) + 110, T`=\,51`]]} />
      </Win>
      <Answer x={1620} y={640} value="51" start={endAns} chime={CHIME} />
      <Confetti x={1620} y={640} start={endAns} seed={7} />
    </>
  );
};
function BR2() {
  return T`${g(T`(4+\sqrt7)^{50}`)}+${p(T`(4-\sqrt7)^{50}`)}`;
}

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Box x={200} y={150} w={1520} h={340} start={L(0)} color={G} />
      <Label x={260} y={180} start={L(0) + 10} size={64} weight={900}>1. Square first → pull out the 2s</Label>
      <Label x={260} y={320} start={L(0) + 90} size={64} weight={900}><span>2. Is the bracket </span><span style={{ color: GD }}>2 × odd</span><span>?</span></Label>
      <Label x={960} y={560} start={L(1) + 10} size={60} weight={900} color={C.muted} center>the one term with no 2 decides odd or even</Label>
      <div style={{ position: 'absolute', left: 960, top: 690, transform: 'translateX(-50%)', opacity: ease(f, L(1) + 70, 10) }}>
        <div style={{ padding: '6px 34px', borderRadius: 24, border: `6px solid ${OK}`, boxShadow: `0 0 ${14 + 12 * Math.sin(f / 5)}px ${OK}` }}><Tex tex={g(T`(\sqrt3)^{1012}=3^{506}`)} size={66} /></div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause1,
  'sol1-square': Square,
  'sol1-pull': Pull,
  'sol1-small': Small,
  'sol1-why': Why,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the huge expression, a sketchy strike through each √3, and 2^? below. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Roots', 'Cancel?']}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
        <Tex tex={g(T`(1+\sqrt3)^{2024}`)} size={92} />
        <svg style={{ position: 'absolute', left: 236, top: 6, overflow: 'visible' }} width={150} height={110}><path d="M-4 104 Q 40 66 75 56 T 156 4" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" /></svg>
      </div>
      <Tex tex="+" size={80} />
      <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
        <Tex tex={p(T`(1-\sqrt3)^{2024}`)} size={92} />
        <svg style={{ position: 'absolute', left: 236, top: 6, overflow: 'visible' }} width={150} height={110}><path d="M-4 104 Q 40 66 75 56 T 156 4" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" /></svg>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 14 }}>
        <div style={{ background: GD, borderRadius: 30, padding: '0 32px', color: '#fff', boxShadow: '0 8px 24px rgba(245,158,11,0.4)' }}><Tex tex={T`2^{\,?}`} size={110} /></div>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.muted, lineHeight: 1 }}>divides ↑</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
