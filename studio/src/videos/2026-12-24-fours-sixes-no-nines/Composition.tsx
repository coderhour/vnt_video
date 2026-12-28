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

export const SLUG = '2026-12-24-fours-sixes-no-nines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const AMD = '#b86e00'; // amber for text
const RED = C.red;
const OK = C.green;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

/** A number popping into the Venn (local coordinates, centre of the Venn = 0,0). */
const Cnt: React.FC<{ x: number; y: number; at: number; end?: number; size?: number; color: string; children: React.ReactNode }> = ({ x, y, at: a, end = INF, size = 84, color, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, a)})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), textShadow: '0 2px 0 rgba(255,255,255,0.7)' }}>
      {children}
    </div>
  );
};

/** The red rubber stamp. */
const Stamp: React.FC<{ x: number; y: number; start?: number; end?: number; text?: string; size?: number; rot?: number; opacity?: number; slam?: boolean }> = ({
  x, y, start = 0, end = INF, text = '× 9', size = 72, rot = -8, opacity = 1, slam = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = slam ? 1 + (1 - Math.min(1, pop(f, start))) * 1.2 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${p})`, opacity: ease(f, start, 6) * opacity * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      border: `9px solid ${RED}`, color: RED, background: 'rgba(255,255,255,0.88)', borderRadius: 22, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 18px rgba(239,67,67,0.25)' }}>
      {text}
    </div>
  );
};

// ---------- the Venn: two equal circles (never sized by their counts) ----------
const LONG: [string, string] = ['multiples of 4', 'multiples of 6'];
/** The kicked out region (× 18 / × 50): inside the right circle, over about a third of the lens (that piece = × 36 / × 100). */
const BLOB = { cx: 118, cy: 85, rx: 150, ry: 100 };
type VennProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number;
  labels?: [React.ReactNode, React.ReactNode]; labAt?: [number, number];
  lensAt?: number; flashes?: number[]; ringAt?: number; ringText?: string;
  dimR?: number; blobAt?: number; piece?: number[]; children?: React.ReactNode;
};
const Venn: React.FC<VennProps> = ({
  cx, cy, s = 1, start = 0, end = INF, labels, labAt, lensAt = INF, flashes = [], ringAt = INF, ringText, dimR = 1, blobAt = INF, piece = [], children,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const wave = (ts: number[], d: number) => ts.reduce((a, t) => a + (f >= t && f < t + d ? Math.sin((Math.PI * (f - t)) / d) : 0), 0);
  const lensP = ease(f, lensAt, 14);
  const fl = wave(flashes, 16);
  const pc = wave(piece, 34);
  const ringP = ease(f, ringAt, 14);
  const blobP = ease(f, blobAt, 24);
  const la = labAt ?? [start, start];
  const lab = labels ?? ['× 4', '× 6'];
  const off = labels === LONG ? 60 * s : 0;
  const ly = cy - s * 230 - 74 - (ringText ? 26 : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, opacity: o }}>
        <svg width={1160} height={640} viewBox="-580 -320 1160 640" style={{ position: 'absolute', left: -580, top: -320, overflow: 'visible' }}>
          <defs>
            <clipPath id="vcL"><circle cx={-160} cy={0} r={230} /></clipPath>
          </defs>
          <circle cx={-160} cy={0} r={230} fill={GRN} fillOpacity={0.17} stroke={GRN} strokeWidth={9} />
          <circle cx={160} cy={0} r={230} fill={VIO} fillOpacity={0.17 * dimR} stroke={VIO} strokeOpacity={dimR < 1 ? 0.35 : 1} strokeWidth={9} />
          <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.34 * lensP + 0.6 * Math.min(1, fl)} clipPath="url(#vcL)" />
          {blobP > 0 && (
            <g opacity={blobP} transform={`translate(${BLOB.cx} ${BLOB.cy}) scale(${0.5 + 0.5 * blobP}) translate(${-BLOB.cx} ${-BLOB.cy})`}>
              <ellipse {...BLOB} fill={RED} fillOpacity={0.22} stroke={RED} strokeWidth={9} strokeDasharray="22 12" />
            </g>
          )}
          {pc > 0 && <ellipse {...BLOB} fill={RED} fillOpacity={0.7 * pc} clipPath="url(#vcL)" />}
          <rect x={-414} y={-254} width={828} height={508} rx={254} fill="none" stroke={OK} strokeWidth={9} strokeDasharray="26 16" opacity={ringP} />
        </svg>
        {ringText && ringP > 0.01 && (
          <div style={{ position: 'absolute', left: 414, top: 0, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * ringP})`, opacity: ringP, background: OK, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 18px rgba(33,196,93,0.35)' }}>{ringText}</div>
        )}
        {children}
      </div>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: cx + (k === 0 ? -1 : 1) * (s * 160 + off), top: ly, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: k === 0 ? GRN : VIO, opacity: ease(f, la[k], 10) * o }}>
          {lab[k]}
        </div>
      ))}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const RM: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
  );
};
const GM = 'rgba(12, 194, 129, 0.2)';
const RMc = 'rgba(239, 67, 67, 0.2)';
const CardBox: React.FC<{ w: number; sz: number; children: React.ReactNode }> = ({ w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <CardBox w={w} sz={sz}>
    How many whole numbers from <RM on={m1} color={GM}>1 to 2000</RM> are multiples of <RM on={m2} color={GM}>4 or 6</RM>, but <RM on={m3} color={RMc}>not multiples of 9</RM>?
  </CardBox>
);
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <CardBox w={w} sz={sz}>How many whole numbers from 1 to 600 are multiples of 4 or 10, but not multiples of 25?</CardBox>
);
const CHOICES = ['445', '500', '556', '562', '667'];
type Lit = { i: number; from: number; to?: number };
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; lit?: Lit[]; okAt?: number }> = ({ x, y, pulses = [], lit = [], okAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const l = lit.find((q) => q.i === i && f >= q.from && f < (q.to ?? INF));
        const green = i === 2 && f >= okAt;
        const col = green ? OK : l ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: green ? OK : l ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${col}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? pop(f, okAt) : 1})` }}>
            <span style={{ opacity: 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={920} cy={540} labels={LONG} labAt={[wf(scene, 0, 'fours'), wf(scene, 0, 'sixes')]} />
    <Stamp x={1520} y={330} start={wf(scene, 0, 'nines')} slam />
    <Chip x={60} y={160} start={wf(scene, 0, 'who')} color={VIO}>Who stays?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['a', 'b', 'c', 'd', 'e'].map((w) => wf(scene, 3, `choice ${w}`, 2));
  return (
    <>
      <QCard w={1240} sz={52} m1={wf(scene, 1, 'from one')} m2={wf(scene, 1, 'four or six')} m3={wf(scene, 2, 'not multiples')} />
      <ChoiceRow x={60} y={480} pulses={pulses} />
      <Venn cx={1560} cy={380} s={0.55} />
      <Stamp x={1560} y={600} size={56} />
    </>
  );
};

// ---------- asked ----------
const Tick: React.FC<{ y: number; start: number; color: string; mark: string; children: React.ReactNode }> = ({ y, start, color, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 68, height: 68, borderRadius: 34, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark}</div>
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} />
    <ChoiceRow x={60} y={380} />
    <Tick y={520} start={wf(scene, 0, 'gets in')} color={GRN} mark="✓">4 or 6 divides it → in</Tick>
    <Tick y={630} start={wf(scene, 0, 'kicked out')} color={RED} mark="✗">9 divides it → out</Tick>
    <Tick y={740} start={wf(scene, 1, 'both')} color={AMD} mark="1">4 and 6 both → counts once</Tick>
    <Venn cx={1330} cy={690} s={0.55} flashes={[wf(scene, 1, 'both'), wf(scene, 1, 'once')]} />
    <Stamp x={1710} y={690} size={56} />
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} />
    <ChoiceRow x={60} y={380} />
    <Venn cx={600} cy={690} s={0.55} />
    <Stamp x={1070} y={700} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={586} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} />
    <Venn cx={600} cy={640} s={0.6} labels={['× 4', '× 10']} />
    <Stamp x={1070} y={650} size={56} text="× 25" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const VX = 740;
const VY = 540;
const RX = 1300; // right column
const LeftN: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = -100, children }) => <Cnt x={-235} y={-20} at={a} color={GRN}>{children}</Cnt>;
const RightN: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = -100, children }) => <Cnt x={235} y={-85} at={a} color={VIO}>{children}</Cnt>;
const LensX: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = -100, children }) => <Cnt x={0} y={-65} at={a} size={48} color={AMD}>{children}</Cnt>;
const LensN: React.FC<{ a?: number; end?: number; children: React.ReactNode }> = ({ a = -100, end, children }) => <Cnt x={0} y={15} at={a} end={end} size={60} color={AMD}>{children}</Cnt>;
const BlobX: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = -100, children }) => <Cnt x={155} y={40} at={a} size={52} color={RED}>{children}</Cnt>;
const BlobN: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = -100, children }) => <Cnt x={155} y={110} at={a} size={76} color={RED}>{children}</Cnt>;
/** "6 and 9 → × 18": the multiple shows only when it is spoken. */
const Meet: React.FC<{ x: number; y: number; a: string; aAt: number; b: string; bAt: number }> = ({ x, y, a, aAt, b, bAt }) => (
  <EqSplit x={x} y={y} parts={[[<span key="a">{a} →</span>, aAt], [<span key="b" style={{ color: RED }}>{b}</span>, bAt]]} />
);

const Four: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={LONG}>
      <LeftN a={wf(scene, 1, 'five hundred')}>500</LeftN>
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`4`, wf(scene, 0, 'four times')], [T`{}\times 500`, wf(scene, 0, 'five hundred')], [T`= 2000`, wf(scene, 0, 'two thousand')]]} />
  </>
);

const Six: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={LONG} lensAt={wf(scene, 1, 'middle')}>
      <LeftN>500</LeftN>
      <RightN a={wf(scene, 0, 'three hundred', 0, 0, 1)}>333</RightN>
      <LensX a={wf(scene, 1, 'multiples of twelve')}>× 12</LensX>
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`6`, wf(scene, 0, 'six times')], [T`{}\times 333`, wf(scene, 0, 'three hundred')], [T`= 1998`, wf(scene, 0, 'one thousand')]]} />
    <Label x={RX} y={440} center={false} start={wf(scene, 1, 'first')} end={wf(scene, 1, 'twelve')} color={AMD} size={56}>first in both: ?</Label>
    <Label x={RX} y={440} center={false} start={wf(scene, 1, 'twelve')} color={AMD} size={56}>first in both: 12</Label>
  </>
);

const Both: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 1, 'twice');
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} flashes={[tw, tw + 18]}>
        <LeftN>500</LeftN>
        <RightN>333</RightN>
        <LensX>× 12</LensX>
        <LensN a={wf(scene, 0, 'one hundred', 0, 0, 1)}>166</LensN>
      </Venn>
      <EqSplit x={RX} y={300} parts={[[T`12`, wf(scene, 0, 'twelve times')], [T`{}\times 166`, wf(scene, 0, 'one hundred')], [T`= 1992`, wf(scene, 0, 'one thousand')]]} />
      <EqSplit x={RX} y={430} parts={[[T`500`, wf(scene, 1, 'five hundred')], [T`{}+ 333`, wf(scene, 1, 'plus')], [T`= 833`, wf(scene, 1, 'eight hundred')]]} />
      <EqSplit x={RX} y={560} parts={[[T`833`, wf(scene, 2, 'take')], [T`{}- 166`, wf(scene, 2, 'one hundred')], [T`= 667`, wf(scene, 2, 'six hundred')]]} />
    </>
  );
};

const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'kick');
  const blob = wf(scene, 1, 'eighteen');
  const p36 = wf(scene, 2, 'thirty-six');
  const p36End = at(scene, 3);
  const sx = interpolate(f, [a1, a1 + 26], [1790, 1500], clamp);
  const chipAt = wf(scene, 4, 'nine');
  // the "9" chip bounces off the outside of the right circle, then off the left one
  const k = [chipAt, chipAt + 24, chipAt + 36, chipAt + 56, chipAt + 68, chipAt + 92];
  const cxp = interpolate(f, k, [1400, 1098, 1130, 730, 690, 450], clamp);
  const cyp = interpolate(f, k, [800, 730, 815, 815, 800, 815], clamp);
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} blobAt={blob} piece={[p36, p36 + 36, p36 + 72]}>
        <LeftN>500</LeftN>
        <RightN>333</RightN>
        <LensX>× 12</LensX>
        <LensN end={blob + 8}>166</LensN>
        <BlobX a={blob + 14}>× 18</BlobX>
        <BlobN a={wf(scene, 3, 'one hundred', 0, 0, 1)}>111</BlobN>
      </Venn>
      <Win from={p36} to={p36End}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={745} y1={765} x2={758} y2={650} stroke={RED} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <Label x={740} y={768} start={p36} size={56} color={RED} weight={900}>× 36</Label>
      </Win>
      <Stamp x={sx} y={200} start={a1} text="× 9" />
      <Label x={1680} y={150} start={a1 + 20} end={wf(scene, 1, 'if six')} size={96} color={RED}>?</Label>
      <Meet x={RX} y={310} a="6 and 9" aAt={wf(scene, 1, 'six and nine')} b="× 18" bAt={blob} />
      <Meet x={RX} y={400} a="4 and 9" aAt={wf(scene, 1, 'four and nine')} b="× 36" bAt={wf(scene, 1, 'thirty-six')} />
      <Label x={RX} y={485} center={false} start={wf(scene, 1, 'thirty-six')} color={AMD} size={52}>first in both: 18, 36</Label>
      <EqSplit x={RX} y={580} parts={[[T`18`, wf(scene, 3, 'eighteen times')], [T`{}\times 111`, wf(scene, 3, 'one hundred')], [T`= 1998`, wf(scene, 3, 'one thousand')]]} />
      {f >= chipAt && (
        <div style={{ position: 'absolute', left: cxp, top: cyp, transform: 'translate(-50%, -50%)', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '0 28px', lineHeight: 1.2, fontSize: 56, fontWeight: 900, opacity: ease(f, chipAt, 6) }}>9</div>
      )}
      <Label x={RX} y={680} center={false} start={wf(scene, 4, "don't")} size={56} color={RED}>4 ✗   6 ✗</Label>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} blobAt={-100}>
        <LeftN>500</LeftN>
        <RightN>333</RightN>
        <LensX>× 12</LensX>
        <BlobX>× 18</BlobX>
        <BlobN>111</BlobN>
      </Venn>
      <EqSplit x={RX} y={320} size={72} parts={[[T`667`, 0], [T`{}- 111 =`, wf(scene, 0, 'minus')]]} />
      <EqSplit x={RX} y={440} size={96} parts={[[T`556`, wf(scene, 1, 'five hundred')]]} color={OK} />
      <Chip x={RX} y={620} start={wf(scene, 2, 'choice c')} color={OK} size={64}>C ✓</Chip>
      <Confetti x={1600} y={500} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: blocks of 36 ----------
/** A number tile: grey, green from `inAt`, red and struck from `outAt`. */
const Tile: React.FC<{ x: number; y: number; s: number; n: number; inAt?: number; outAt?: number; size?: number }> = ({ x, y, s, n, inAt = INF, outAt = INF, size = 56 }) => {
  const f = useCurrentFrame();
  const out = f >= outAt, on = f >= inAt;
  const last = out ? outAt : on ? inAt : -100;
  const col = out ? RED : on ? OK : '#d5d9e2';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
      background: out ? 'rgba(239,67,67,0.16)' : on ? OK : '#fff', color: out ? RED : on ? '#fff' : '#8a90a0', border: `4px solid ${col}`, transform: `scale(${1 + 0.12 * (1 - ease(f, last, 12))})` }}>
      {n}
      {out && <div style={{ position: 'absolute', left: '4%', top: '50%', width: `${92 * ease(f, outAt, 10)}%`, height: 7, marginTop: -3, borderRadius: 4, background: RED, transform: 'rotate(-35deg)' }} />}
    </div>
  );
};

const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t36 = wf(scene, 0, 'thirty-six');
  const L2 = at(scene, 1);
  const add = wf(scene, 1, 'adding');
  const inn = wf(scene, 1, 'gets in');
  const out = wf(scene, 1, 'gets kicked');
  const strip = (from: number, y: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const n = from + i;
      const listed = n % 4 === 0 || n % 6 === 0;
      return <Tile key={n} x={360 + i * 136} y={y} s={120} n={n} inAt={listed ? inn : INF} outAt={listed && n % 9 === 0 ? out : INF} />;
    });
  return (
    <>
      <Win to={L2}>
        {([['4', T`{}\times 9`, 'four'], ['6', T`{}\times 6`, 'six'], ['9', T`{}\times 4`, 'nine']] as const).map(([a, b, w], i) => (
          <EqSplit key={a} x={780} y={250 + i * 160} size={88} parts={[[a, wf(scene, 0, w)], [b, wf(scene, 0, w, 0, 10)], [T`= 36`, t36]]} lastColor={VIO} />
        ))}
      </Win>
      <Win from={L2}>
        {strip(12, 230)}
        <div style={{ opacity: ease(f, add, 12) }}>
          {strip(48, 610)}
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            {[0, 4, 8].map((i) => {
              const x = 420 + i * 136, y2 = 390 + 180 * ease(f, add, 24);
              return <g key={i} stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none"><line x1={x} y1={375} x2={x} y2={y2} /><path d={`M${x - 20} ${y2 - 20} L${x} ${y2} L${x + 20} ${y2 - 20}`} /></g>;
            })}
          </svg>
        </div>
        <Chip x={692} y={435} center start={wf(scene, 1, 'thirty-six')} color={VIO}>+ 36</Chip>
        <Chip x={1236} y={435} center start={wf(scene, 1, 'thirty-six')} color={VIO}>+ 36</Chip>
      </Win>
    </>
  );
};

const WORD: Record<number, [number, string]> = {
  4: [0, 'four'], 6: [0, 'six'], 8: [0, 'eight'], 12: [0, 'twelve'], 16: [0, 'sixteen'], 18: [0, 'eighteen'],
  20: [1, 'twenty'], 24: [1, 'twenty-four'], 28: [1, 'twenty-eight'], 30: [1, 'thirty'], 32: [1, 'thirty-two'], 36: [1, 'thirty-six'],
};
const Block: SceneComponent = ({ scene }) => {
  const outAt: Record<number, number> = { 18: wf(scene, 2, 'eighteen'), 36: wf(scene, 2, 'thirty-six') };
  return (
    <>
      <Label x={960} y={160} start={0} size={60} weight={900} color={VIO}>First block: 1 to 36</Label>
      {Array.from({ length: 36 }, (_, i) => {
        const w = WORD[i + 1];
        return <Tile key={i} x={163 + (i % 12) * 134} y={260 + Math.floor(i / 12) * 134} s={120} n={i + 1} inAt={w ? wf(scene, w[0], w[1]) : INF} outAt={outAt[i + 1]} />;
      })}
      <Chip x={420} y={710} center start={wf(scene, 1, 'twelve')} color={OK} soft size={64}>12 in</Chip>
      <Stamp x={960} y={760} start={wf(scene, 2, 'nine')} text="× 9" slam />
      <Chip x={1500} y={710} center start={wf(scene, 2, 'ten')} color={OK} size={64}>10 stay</Chip>
    </>
  );
};

const REST: Record<number, string> = { 4: 'four', 6: 'six', 8: 'eight', 12: 'twelve', 16: 'sixteen', 20: 'and twenty' };
const Answer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={160} y={170} size={64} parts={[[T`36`, wf(scene, 0, 'thirty-six')], [T`{}\times 55`, wf(scene, 0, 'fifty-five')], [T`= 1980`, wf(scene, 0, 'one thousand')]]} />
      <EqSplit x={1000} y={170} size={64} parts={[[T`55`, wf(scene, 0, 'fifty-five blocks')], [T`{}\times 10`, wf(scene, 0, 'keep')], [T`= 550`, wf(scene, 0, 'five hundred')]]} />
      <EqSplit x={160} y={290} size={64} parts={[[T`2000 - 1980 = 20`, wf(scene, 1, 'twenty numbers')], [<span key="l">left over</span>, wf(scene, 1, 'left over')]]} />
      <Label x={960} y={405} start={wf(scene, 1, 'they act')} size={56} color={VIO} weight={900}>1981 to 2000 act like 1 to 20</Label>
      <div style={{ opacity: ease(f, L2, 12) }}>
        {Array.from({ length: 20 }, (_, i) => (
          <Tile key={i} x={65 + i * 90} y={490} s={80} n={i + 1} size={48} inAt={REST[i + 1] ? wf(scene, 1, REST[i + 1], i === 19 ? 1 : 0) : INF} outAt={i === 17 ? wf(scene, 1, 'stay') : INF} />
        ))}
      </div>
      <EqSplit x={640} y={605} size={80} parts={[[T`550`, wf(scene, 2, 'five hundred')], [T`{}+ 6 =`, wf(scene, 2, 'plus')]]} />
      <EqSplit x={1088} y={605} size={80} color={OK} parts={[[T`556`, wf(scene, 3, 'five hundred')]]} />
      <Confetti x={1560} y={600} start={end} seed={11} />
      <Chime start={end} />
      <Chip x={960} y={742} center start={wf(scene, 4, 'one block')} color={GRN} soft size={56}>Short block → list it</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const lit: Lit[] = [
    { i: 4, from: wf(scene, 0, 'choice'), to: L(1) },
    { i: 1, from: L(1) + 8, to: L(2) },
    { i: 0, from: L(2) + 8, to: L(4) },
    { i: 3, from: L(4) + 8 },
  ];
  const VXt = 420, VYt = 600;
  const BX = 860;
  const R = (from: number, to: number, children: React.ReactNode) => (
    <Win from={from} to={to}>
      <Card x={60} y={270} w={1800} h={560} start={from} end={to} />
      {children}
    </Win>
  );
  return (
    <>
      <ChoiceRow x={60} y={150} lit={lit} />
      {R(L(0), L(1), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(0)} end={L(1)} lensAt={L(0)} blobAt={wf(scene, 0, 'forgets')} />
        <EqSplit x={BX} y={390} size={72} parts={[[T`500 + 333 - 166 = 667`, wf(scene, 0, 'six hundred')]]} />
        <Label x={BX} y={540} center={false} start={wf(scene, 0, 'forgets')} color={RED} size={60} weight={900}>the nines are still in</Label>
      </>)}
      {R(L(1), L(2), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(1)} end={L(2)} dimR={0.3}>
          <Cnt x={235} y={0} at={wf(scene, 1, 'six')} size={96} color={VIO}>6</Cnt>
          <Cnt x={0} y={0} at={wf(scene, 1, 'thirty-six')} size={84} color={RED}>36</Cnt>
        </Venn>
        <Label x={BX} y={380} center={false} start={wf(scene, 1, 'counts only')} size={60} weight={900}>only the × 4 circle</Label>
        <Label x={BX} y={510} center={false} start={wf(scene, 1, 'six')} color={VIO} size={60} weight={900}>6: missed</Label>
        <Label x={BX} y={640} center={false} start={wf(scene, 1, 'thirty-six')} color={RED} size={60} weight={900}>36: should go (4 × 9)</Label>
      </>)}
      {R(L(2), L(4), <>
        <Venn cx={VXt} cy={VYt - 60} s={0.6} start={L(2)} end={L(4)} lensAt={L(2)} />
        <Label x={BX} y={330} center={false} start={wf(scene, 2, 'took away')} color={RED} size={56} weight={900}>take away all 222 multiples of 9</Label>
        <Strike x={BX} y={376} w={870} start={wf(scene, 3, "can't")} />
        <EqSplit x={BX} y={430} size={64} parts={[[T`445 =`, wf(scene, 2, 'four hundred')], [T`667 - 222`, wf(scene, 2, 'two hundred')]]} />
        <EqSplit x={BX} y={540} size={64} parts={[[T`9 \times 222 = 1998`, wf(scene, 2, 'multiples')]]} />
        <Chip x={200} y={696} start={wf(scene, 3, 'nine')} color={RED} soft size={56}>9 ✗</Chip>
        <Chip x={430} y={696} start={wf(scene, 3, 'twenty-seven')} color={RED} soft size={56}>27 ✗</Chip>
        <Label x={BX} y={670} center={false} start={wf(scene, 3, 'never')} color={RED} size={60} weight={900}>9 and 27: never on the list</Label>
      </>)}
      {R(L(4), INF, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(4)} lensAt={L(4)} blobAt={L(4)}>
          <Cnt x={155} y={85} at={wf(scene, 5, 'one hundred')} size={84} color={RED}>111</Cnt>
        </Venn>
        <EqSplit x={BX} y={360} size={72} parts={[[T`562 =`, wf(scene, 4, 'five hundred')], [T`667 - 105`, wf(scene, 4, 'one hundred')]]} />
        <EqSplit x={BX} y={490} size={72} parts={[[T`111`, wf(scene, 5, 'one hundred')], [T`{}- 105`, wf(scene, 5, 'kick')], [T`= 6`, wf(scene, 5, 'six')]]} />
        <Label x={BX} y={640} center={false} start={wf(scene, 5, 'still')} color={RED} size={60} weight={900}>6 multiples of 9 still hiding</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={52} />
    <Venn cx={760} cy={600} s={0.8} labels={['× 4', '× 10']} />
    <Stamp x={1400} y={600} start={wf(scene, 1, 'not')} text="× 25" slam />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const blob = wf(scene, 3, 'kick out');
  const list = wf(scene, 1, 'so the list');
  const L3 = at(scene, 2);
  const X = 1262; // the longest row must end before x = 1880
  return (
    <>
      <Venn cx={VX - 40} cy={VY} labels={['× 4', '× 10']} lensAt={wf(scene, 1, 'four')} blobAt={blob} ringAt={wf(scene, 1, 'one hundred')} ringText="180">
        <LeftN a={wf(scene, 0, 'one hundred')}>150</LeftN>
        <RightN a={wf(scene, 0, 'sixty')}>60</RightN>
        <LensX a={wf(scene, 1, 'twenty')}>× 20</LensX>
        <LensN a={wf(scene, 1, 'thirty')} end={blob + 8}>30</LensN>
        <BlobX a={wf(scene, 3, 'fifty')}>× 50</BlobX>
        <BlobN a={wf(scene, 3, 'twelve')}>12</BlobN>
      </Venn>
      <Stamp x={1560} y={200} text="× 25" />
      <Win to={L3}>
        <EqSplit x={X} y={300} parts={[[T`600 \div 4 = 150`, wf(scene, 0, 'one hundred')]]} />
        <EqSplit x={X} y={400} parts={[[T`600 \div 10 = 60`, wf(scene, 0, 'sixty')]]} />
        <EqSplit x={X} y={500} parts={[[<span key="a" style={{ color: AMD }}>first meet: 20,</span>, wf(scene, 1, 'twenty')], [<span key="b" style={{ color: RED }}>not 40</span>, wf(scene, 1, 'not forty')]]} />
        <EqSplit x={X} y={600} parts={[[T`600 \div 20 = 30`, wf(scene, 1, 'thirty')]]} />
        <EqSplit x={X} y={700} parts={[[T`150 + 60 - 30`, list], [T`= 180`, wf(scene, 1, 'one hundred')]]} />
      </Win>
      <Meet x={X} y={320} a="10 and 25" aAt={wf(scene, 2, 'ten with')} b="× 50" bAt={wf(scene, 2, 'fifty')} />
      <Meet x={X} y={420} a="4 and 25" aAt={wf(scene, 2, 'four with')} b="× 100" bAt={wf(scene, 2, 'one hundred')} />
      <EqSplit x={X} y={520} parts={[[T`600 \div 50 = 12`, wf(scene, 3, 'twelve')]]} />
      <EqSplit x={X} y={605} size={72} parts={[[T`180`, wf(scene, 3, 'one hundred')], [T`{}- 12 =`, wf(scene, 3, 'minus')]]} />
      <EqSplit x={X} y={695} size={96} color={OK} parts={[[T`168`, wf(scene, 4, 'one hundred')]]} />
      <Confetti x={1640} y={720} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win to={L2}>
        <Venn cx={460} cy={560} s={0.6} lensAt={wf(scene, 0, 'overlap')} />
        <Label x={1300} y={420} start={wf(scene, 0, 'count')} size={64} weight={900} color={GRN}>Count each group,</Label>
        <Label x={1300} y={540} start={wf(scene, 0, 'take')} size={64} weight={900} color={AMD}>take the overlap away once.</Label>
      </Win>
      <Win from={L2} to={INF}>
        <Venn cx={460} cy={560} s={0.6} lensAt={0} blobAt={wf(scene, 1, 'kicked out')} />
        <Label x={1300} y={420} start={wf(scene, 1, 'ask')} size={56} weight={900} color={VIO}>Take away only the kicked out</Label>
        <Label x={1300} y={540} start={wf(scene, 1, 'really')} size={56} weight={900} color={RED}>numbers on your list.</Label>
      </Win>
      <SignOff start={L3} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-four': Four,
  'sol1-six': Six,
  'sol1-both': Both,
  'sol1-nine': Nine,
  'sol1-answer': Answer1,
  'sol2-idea': Idea,
  'sol2-block': Block,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the Venn with the red stamp beside it. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nines,', <span key="s" style={{ color: RED }}>Out!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg width={660} height={620} viewBox="0 0 660 620" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={225} cy={270} r={165} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={12} />
        <circle cx={435} cy={270} r={165} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={12} />
      </svg>
      <div style={{ position: 'absolute', left: 190, top: 0, fontSize: 84, fontWeight: 900, color: GRN, transform: 'translateX(-50%)' }}>× 4</div>
      <div style={{ position: 'absolute', left: 470, top: 0, fontSize: 84, fontWeight: 900, color: VIO, transform: 'translateX(-50%)' }}>× 6</div>
      <div style={{ position: 'absolute', left: 480, top: 530, transform: 'translate(-50%, -50%) rotate(-8deg)', border: `13px solid ${RED}`, color: RED, background: '#fff', borderRadius: 28, padding: '0 34px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(239,67,67,0.3)' }}>× 9</div>
    </div>
  </ThumbFrame>
);
